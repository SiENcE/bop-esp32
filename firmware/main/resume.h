// SPDX-FileCopyrightText: 2026 SiENcE
// SPDX-License-Identifier: Apache-2.0

#pragma once

#include <stdbool.h>
#include <stdint.h>

#include "spotify/spotify.h"

// Where each album stopped, so a tap on its cover plays on from there instead
// of from the first track. Children's audio plays are stories told across
// many tracks, and a child who stops in the middle wants to hear the rest.
// The places of the last BOP_RESUME_CAPACITY albums stay in NVS, also across
// a power-off. They name albums and tracks by Spotify ID, never a credential.
//
// Only the Spotify client task calls these functions, so they take no lock.

#define BOP_RESUME_CAPACITY 16

typedef struct {
    // The zero-based position of the track in the album, or -1 when only the
    // track ID is known.
    int16_t track_index;
    char track_id[BOP_ALBUM_ID_CAPACITY];
    uint32_t position_ms;
} bop_resume_point_t;

// Takes each parsed playback poll. A track played from an album context moves
// that album's place.
void bop_resume_observe(const playback_state_t *state);
// Finds the place where the album stopped. False means start from the top.
bool bop_resume_find(const char *album_id, bop_resume_point_t *point);
// Drops the album's place, so its next start is from the first track.
void bop_resume_forget(const char *album_id);
// The album started at a saved place. When the polls that follow never show it
// playing, the place was not playable, and the next tap starts from the top.
void bop_resume_note_resumed(const char *album_id);
