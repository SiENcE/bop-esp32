// SPDX-FileCopyrightText: 2026 SiENcE
// SPDX-License-Identifier: Apache-2.0

#include "resume.h"

#include <string.h>

#include "esp_heap_caps.h"
#include "esp_log.h"
#include "esp_timer.h"
#include "nvs.h"

// Its own namespace keeps the places apart from the credentials in "bop". The
// host tools look for the credential key names only, so these keys must never
// contain one of them.
#define RESUME_NAMESPACE "bop_resume"
#define RESUME_KEY "places"
// A new layout needs a new version, so an older blob reads as empty.
#define RESUME_VERSION 1
// While a track plays, the poll moves its place every ten seconds. Flash takes
// the place at most once a minute, and at once when the track changes or the
// playback stops, so a power-off loses no more than the last minute.
#define RESUME_SAVE_INTERVAL_US (60LL * 1000000)
// The poll runs every ten seconds, so a track that ended was last seen up to
// ten seconds before its end. A place this close to the end counts as the
// start of the next track.
#define RESUME_TRACK_END_MARGIN_MS 15000
// A story resumes a few seconds before the place where it stopped, so the
// child finds the sentence again.
#define RESUME_REWIND_MS 3000
// A resumed start that no poll shows within this time did not play, for
// example a place past the last track.
#define RESUME_CHECK_US (20LL * 1000000)

typedef struct {
    char album_id[BOP_ALBUM_ID_CAPACITY];
    char track_id[BOP_ALBUM_ID_CAPACITY];
    uint32_t position_ms;
    // Larger is more recent. The least recent place makes room for a new one.
    uint32_t used;
    int16_t track_index;
    uint16_t reserved;
} resume_entry_t;

typedef struct {
    uint32_t version;
    uint32_t used_counter;
    resume_entry_t entries[BOP_RESUME_CAPACITY];
} resume_store_t;

static const char *TAG = "bop_resume";
// In PSRAM. Internal RAM is kept for WiFi and TLS.
static resume_store_t *store;
static bool loaded;
static bool dirty;
static int64_t saved_at_us;
// The album and track of the last poll, to save at once when either changes.
static char last_album_id[BOP_ALBUM_ID_CAPACITY];
static char last_track_id[BOP_ALBUM_ID_CAPACITY];
static bool last_playing;
static char resumed_album_id[BOP_ALBUM_ID_CAPACITY];
static int64_t resumed_at_us;

static bool ensure_loaded(void)
{
    if (loaded) {
        return store != NULL;
    }
    loaded = true;
    store = heap_caps_calloc(1, sizeof(*store), MALLOC_CAP_SPIRAM | MALLOC_CAP_8BIT);
    if (store == NULL) {
        ESP_LOGW(TAG, "No memory for album places; albums start from the top");
        return false;
    }
    nvs_handle_t handle;
    esp_err_t error = nvs_open(RESUME_NAMESPACE, NVS_READONLY, &handle);
    if (error == ESP_OK) {
        size_t size = sizeof(*store);
        error = nvs_get_blob(handle, RESUME_KEY, store, &size);
        nvs_close(handle);
        if (error == ESP_OK && (size != sizeof(*store) || store->version != RESUME_VERSION)) {
            error = ESP_ERR_INVALID_VERSION;
        }
    }
    if (error != ESP_OK) {
        if (error != ESP_ERR_NVS_NOT_FOUND) {
            ESP_LOGW(TAG, "Album places are unreadable (%s); starting empty", esp_err_to_name(error));
        }
        memset(store, 0, sizeof(*store));
        store->version = RESUME_VERSION;
    }
    for (size_t index = 0; index < BOP_RESUME_CAPACITY; ++index) {
        // Terminated whatever the flash held, so no lookup reads past an ID.
        store->entries[index].album_id[BOP_ALBUM_ID_CAPACITY - 1] = '\0';
        store->entries[index].track_id[BOP_ALBUM_ID_CAPACITY - 1] = '\0';
    }
    return true;
}

static void save(void)
{
    nvs_handle_t handle;
    esp_err_t error = nvs_open(RESUME_NAMESPACE, NVS_READWRITE, &handle);
    if (error == ESP_OK) {
        error = nvs_set_blob(handle, RESUME_KEY, store, sizeof(*store));
        if (error == ESP_OK) {
            error = nvs_commit(handle);
        }
        nvs_close(handle);
    }
    // A failed write keeps nothing dirty: the next change tries again, and a
    // failing flash is not written once a minute for nothing.
    dirty = false;
    saved_at_us = esp_timer_get_time();
    if (error != ESP_OK) {
        ESP_LOGW(TAG, "Album places were not saved: %s", esp_err_to_name(error));
    }
}

static int find_entry(const char *album_id)
{
    if (album_id == NULL || album_id[0] == '\0') {
        return -1;
    }
    for (size_t index = 0; index < BOP_RESUME_CAPACITY; ++index) {
        if (strcmp(store->entries[index].album_id, album_id) == 0) {
            return (int)index;
        }
    }
    return -1;
}

static int claim_entry(const char *album_id)
{
    int found = find_entry(album_id);
    if (found >= 0) {
        return found;
    }
    size_t oldest = 0;
    for (size_t index = 0; index < BOP_RESUME_CAPACITY; ++index) {
        if (store->entries[index].album_id[0] == '\0') {
            oldest = index;
            break;
        }
        if (store->entries[index].used < store->entries[oldest].used) {
            oldest = index;
        }
    }
    memset(&store->entries[oldest], 0, sizeof(store->entries[oldest]));
    strlcpy(store->entries[oldest].album_id, album_id, BOP_ALBUM_ID_CAPACITY);
    return (int)oldest;
}

static void check_resumed_start(const playback_state_t *state, bool album_playing)
{
    if (resumed_album_id[0] == '\0') {
        return;
    }
    if (album_playing && strcmp(state->album_id, resumed_album_id) == 0) {
        resumed_album_id[0] = '\0';
        return;
    }
    if (esp_timer_get_time() - resumed_at_us < RESUME_CHECK_US) {
        return;
    }
    ESP_LOGW(TAG, "An album did not play from its saved place; it starts from the top next time");
    char album_id[BOP_ALBUM_ID_CAPACITY];
    strlcpy(album_id, resumed_album_id, sizeof(album_id));
    resumed_album_id[0] = '\0';
    bop_resume_forget(album_id);
}

void bop_resume_observe(const playback_state_t *state)
{
    if (state == NULL || !ensure_loaded()) {
        return;
    }
    bool album_playing = state->available
        && state->album_context
        && !state->is_episode
        && state->album_id[0] != '\0'
        && state->album_track_id[0] != '\0';
    check_resumed_start(state, album_playing);
    if (!album_playing) {
        // The album stopped or something else plays: keep where it got to.
        if (dirty) {
            save();
        }
        last_album_id[0] = '\0';
        last_track_id[0] = '\0';
        last_playing = false;
        return;
    }

    // Spotify counts the offset position across all discs, and the poll names
    // only the number within the disc, so a position is known on disc 1 only.
    int16_t track_index = state->disc_number == 1 && state->track_number > 0
        ? (int16_t)(state->track_number - 1)
        : -1;
    char track_id[BOP_ALBUM_ID_CAPACITY];
    strlcpy(track_id, state->album_track_id, sizeof(track_id));
    uint32_t position_ms = state->progress_ms > RESUME_REWIND_MS
        ? state->progress_ms - RESUME_REWIND_MS
        : 0;
    if (track_index >= 0
        && state->duration_ms > 0
        && state->progress_ms + RESUME_TRACK_END_MARGIN_MS >= state->duration_ms) {
        // Past the last track this position does not exist. Spotify then
        // refuses the start or plays nothing, and both start the album over.
        track_index = (int16_t)(track_index + 1);
        track_id[0] = '\0';
        position_ms = 0;
    }

    bool album_changed = strcmp(last_album_id, state->album_id) != 0;
    bool track_changed = strcmp(last_track_id, state->album_track_id) != 0;
    bool play_changed = last_playing != state->is_playing;
    strlcpy(last_album_id, state->album_id, sizeof(last_album_id));
    strlcpy(last_track_id, state->album_track_id, sizeof(last_track_id));
    last_playing = state->is_playing;

    resume_entry_t *entry = &store->entries[claim_entry(state->album_id)];
    if (album_changed || entry->used == 0) {
        entry->used = ++store->used_counter;
        dirty = true;
    }
    if (entry->track_index != track_index
        || strcmp(entry->track_id, track_id) != 0
        || entry->position_ms != position_ms) {
        entry->track_index = track_index;
        strlcpy(entry->track_id, track_id, sizeof(entry->track_id));
        entry->position_ms = position_ms;
        dirty = true;
    }
    if (dirty
        && (album_changed || track_changed || play_changed
            || esp_timer_get_time() - saved_at_us >= RESUME_SAVE_INTERVAL_US)) {
        save();
    }
}

bool bop_resume_find(const char *album_id, bop_resume_point_t *point)
{
    if (point == NULL || !ensure_loaded()) {
        return false;
    }
    int index = find_entry(album_id);
    if (index < 0) {
        return false;
    }
    const resume_entry_t *entry = &store->entries[index];
    // The first track from its start is the same as no place at all.
    if (entry->track_index <= 0 && entry->track_id[0] == '\0') {
        return false;
    }
    if (entry->track_index == 0 && entry->position_ms == 0) {
        return false;
    }
    point->track_index = entry->track_index;
    strlcpy(point->track_id, entry->track_id, sizeof(point->track_id));
    point->position_ms = entry->position_ms;
    return true;
}

void bop_resume_forget(const char *album_id)
{
    if (!ensure_loaded()) {
        return;
    }
    int index = find_entry(album_id);
    if (index < 0) {
        return;
    }
    memset(&store->entries[index], 0, sizeof(store->entries[index]));
    save();
}

void bop_resume_note_resumed(const char *album_id)
{
    if (album_id == NULL) {
        return;
    }
    strlcpy(resumed_album_id, album_id, sizeof(resumed_album_id));
    resumed_at_us = esp_timer_get_time();
}
