#!/usr/bin/env python3
# SPDX-FileCopyrightText: 2026 SiENcE
# SPDX-License-Identifier: Apache-2.0

"""Verify the volume limit, the album places, and the power-off on battery.

`firmware/main/resume.c` turns each playback poll into the place where an
album stopped. This check carries that rule in Python and pins its constants
and formulas in the C source, so the two cannot drift apart. It also pins
the parts of `spotify.c`, `ui.c`, `library_view.c`, and `power.c` that the
three features depend on.
"""

from __future__ import annotations

from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent.parent
MAIN = ROOT / "firmware" / "main"
CREDENTIAL_KEYS = ("wifi_ssid", "wifi_pass", "client_id", "refresh_tok")


def read(relative: str) -> str:
    return (MAIN / relative).read_text(encoding="utf-8")


def function_body(source: str, signature: str) -> str:
    start = source.index(signature)
    end = source.index("\n}\n", start)
    return source[start:end]


def define(source: str, name: str) -> int:
    match = re.search(
        rf"^#define {name} \(?(\d+)(?:LL)? \* 1000000\)?$|^#define {name} (\d+)$", source, re.M
    )
    assert match is not None, name
    value = int(match.group(1) or match.group(2))
    return value * 1000000 if match.group(1) else value


def place(
    track_number: int,
    disc_number: int,
    progress_ms: int,
    duration_ms: int,
    rewind_ms: int,
    end_margin_ms: int,
) -> tuple[int, bool, int]:
    """Returns the track index, whether the track ID is kept, and the position."""
    track_index = track_number - 1 if disc_number == 1 and track_number > 0 else -1
    keeps_id = True
    position = progress_ms - rewind_ms if progress_ms > rewind_ms else 0
    if track_index >= 0 and duration_ms > 0 and progress_ms + end_margin_ms >= duration_ms:
        track_index += 1
        keeps_id = False
        position = 0
    return track_index, keeps_id, position


def test_place_rule() -> None:
    resume = read("resume.c")
    rewind = define(resume, "RESUME_REWIND_MS")
    margin = define(resume, "RESUME_TRACK_END_MARGIN_MS")
    assert rewind == 3000
    # The poll runs every ten seconds while music plays, so a track that ended
    # was last seen up to ten seconds before its end. The margin must cover it.
    spotify = read("spotify/spotify.c")
    assert margin > define(spotify, "PLAYING_POLL_INTERVAL_MS")

    # In the middle of track 3 the story goes on a little before the place.
    assert place(3, 1, 125_000, 300_000, rewind, margin) == (2, True, 122_000)
    # At the very start nothing is rewound below zero.
    assert place(1, 1, 1_000, 300_000, rewind, margin) == (0, True, 0)
    # Near the end of a track the next one starts.
    assert place(3, 1, 292_000, 300_000, rewind, margin) == (3, False, 0)
    # A later disc knows only its track ID.
    assert place(2, 2, 50_000, 300_000, rewind, margin) == (-1, True, 47_000)

    observe = function_body(resume, "void bop_resume_observe(")
    assert "state->disc_number == 1 && state->track_number > 0" in observe
    assert "(int16_t)(state->track_number - 1)" in observe
    assert "state->progress_ms > RESUME_REWIND_MS" in observe
    assert "state->progress_ms - RESUME_REWIND_MS" in observe
    assert "state->progress_ms + RESUME_TRACK_END_MARGIN_MS >= state->duration_ms" in observe
    assert "track_index = (int16_t)(track_index + 1);" in observe
    # Only an album played as an album has a place.
    assert "state->album_context" in observe
    assert "!state->is_episode" in observe


def test_places_stay_apart_from_credentials() -> None:
    resume = read("resume.c")
    namespace = re.search(r'#define RESUME_NAMESPACE "([^"]+)"', resume)
    key = re.search(r'#define RESUME_KEY "([^"]+)"', resume)
    assert namespace is not None and key is not None
    # The host tools find a provisioned board by these key names anywhere in
    # NVS, so a place key that contained one would look like a credential.
    for name in (namespace.group(1), key.group(1)):
        assert len(name) <= 15
        assert name != "bop"
        assert all(credential not in name for credential in CREDENTIAL_KEYS)
    # The flash is written at most once a minute while a track plays.
    assert define(resume, "RESUME_SAVE_INTERVAL_US") >= 60 * 1000000
    assert "MALLOC_CAP_SPIRAM" in resume


def test_album_start_uses_the_place() -> None:
    spotify = read("spotify/spotify.c")
    play = function_body(spotify, "static esp_err_t send_play_album(")
    assert "bop_resume_forget(request->album_id);" in play
    assert "!request->from_start && bop_resume_find(request->album_id, &place)" in play
    # A track ID from flash reaches the JSON body only after the base-62 check.
    assert "is_spotify_id(place.track_id, sizeof(place.track_id))" in play
    assert play.index("is_spotify_id(place.track_id") < play.index("spotify:track:%s")
    # A place Spotify refuses still plays the album, from the top.
    fallback = play.index("The album did not resume")
    assert play.index("start_body", fallback) > fallback
    assert "bop_resume_note_resumed(request->album_id);" in play
    task = function_body(spotify, "static void client_task(")
    assert "if (poll_error == ESP_OK) {\n            bop_resume_observe(&state);" in task


def test_volume_limit() -> None:
    kconfig = (MAIN / "Kconfig.projbuild").read_text(encoding="utf-8")
    assert "config BOP_MAX_VOLUME" in kconfig
    assert "range 10 100" in kconfig
    spotify = read("spotify/spotify.c")
    enqueue = function_body(spotify, "bool bop_spotify_enqueue_volume(")
    assert "if (volume_percent > CONFIG_BOP_MAX_VOLUME)" in enqueue
    limit = function_body(spotify, "static void enforce_volume_limit(")
    assert "send_volume(context, CONFIG_BOP_MAX_VOLUME" in limit
    assert "start_rate_limit_cooldown(retry_after_seconds);" in limit
    # A device that ignores the command is asked rarely, never every poll.
    assert define(spotify, "VOLUME_LIMIT_RETRY_MS") >= 30000
    assert "#define VOLUME_LIMIT_BACKOFF_MS (10 * 60 * 1000)" in spotify
    assert "ticks_until(context->volume_limit_next_try) > 0" in limit
    ui = read("ui/ui.c")
    calculate = function_body(ui, "static uint8_t calculate_volume_target(")
    assert "target = CONFIG_BOP_MAX_VOLUME;" in calculate


def test_power_off_after_idle() -> None:
    kconfig = (MAIN / "Kconfig.projbuild").read_text(encoding="utf-8")
    assert "config BOP_POWER_OFF_MINUTES" in kconfig
    assert "config BOP_POWER_OFF_USB_MINUTES" in kconfig
    power = read("power.c")
    off = function_body(power, "static void power_off(")
    # A request timed for one power source never switches off on the other.
    assert off.index("update_power_source();") < off.index("AXP2101_SOFTWARE_POWER_OFF_BIT")
    assert "if (atomic_load(&on_battery) != atomic_load(&requested_on_battery))" in off
    assert "#define AXP2101_COMMON_CONFIG_REGISTER 0x10" in power
    assert "#define AXP2101_SOFTWARE_POWER_OFF_BIT (1U << 0)" in power
    # The reason reaches the SD card log, which is written every two seconds.
    assert define(power, "POWER_OFF_LOG_DELAY_MS") > 2000
    ui = read("ui/ui.c")
    update = function_body(ui, "static void update_power_off(")
    assert "playing || on_battery != ui.was_on_battery" in update
    assert "? CONFIG_BOP_POWER_OFF_MINUTES\n        : CONFIG_BOP_POWER_OFF_USB_MINUTES;" in update
    assert "lv_display_get_inactive_time(NULL)" in update
    assert "bop_power_request_off(on_battery, minutes);" in update
    assert "update_power_off(now);" in function_body(ui, "static void ui_timer(")


def test_hold_restarts_an_album() -> None:
    view = read("ui/library_view.c")
    hold = define(view, "RESTART_HOLD_US")
    # Far longer than a child's tap, and shorter than the 5 s status corner.
    assert 1000000 <= hold < 5 * 1000000
    assert "view.callbacks.select(entries[index].id, false);" in view
    assert "view.callbacks.select(entries[index].id, true);" in view
    assert "lv_obj_add_event_cb(view.root, view_event, LV_EVENT_PRESSING, NULL);" in view
    ui = read("ui/ui.c")
    select = function_body(ui, "static void library_select(")
    assert "album_id, request_id, from_start);" in select


def test_covers_come_fast() -> None:
    art = read("ui/art.c")
    # A requested cover reaches the grid before its slow cache write.
    load = function_body(art, "static void load_cover(")
    assert load.index("publish_cover(cover);") < load.index("defer_store(request->album_id, copy);")
    assert "bop_cache_store_cover" not in load
    cached = function_body(art, "static bop_cover_t *load_cached_cover(")
    assert cached.index("find_pending_store(album_id)") < cached.index("bop_cache_load_cover(")
    # The art task serves the grid first, then the writes, then the preload.
    task = function_body(art, "static void art_task(")
    receive = task.index("xQueueReceive(cover_request_queue, &request, wait)")
    assert receive < task.index("store_oldest_pending();") < task.index("prefetch_cover_step()")
    # The preload runs only while nobody uses Bop, and never pushes out a
    # stored picture.
    step = function_body(art, "static bool prefetch_cover_step(")
    assert "!atomic_load(&device_idle)" in step
    assert step.index("bop_cache_cover_has_room()") < step.index("fetch_cover(")
    assert define(art, "PREFETCH_GAP_USB_MS") >= 1000
    assert define(art, "PREFETCH_GAP_BATTERY_MS") >= define(art, "PREFETCH_GAP_USB_MS")
    ui = read("ui/ui.c")
    care = function_body(ui, "static void update_display_care(")
    assert "bop_art_set_device_idle(screen_is_asleep());" in care
    view = read("ui/library_view.c")
    assert define(view, "COVER_PICKUP_MS") < 250
    assert "lv_timer_create(cover_pickup_timer, COVER_PICKUP_MS, NULL);" in view


def main() -> int:
    test_place_rule()
    test_places_stay_apart_from_credentials()
    test_album_start_uses_the_place()
    test_volume_limit()
    test_power_off_after_idle()
    test_hold_restarts_an_album()
    test_covers_come_fast()
    print("Kid care checks passed.")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except KeyboardInterrupt:
        raise SystemExit(130) from None
