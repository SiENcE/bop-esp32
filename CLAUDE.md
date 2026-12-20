# AGENTS

This file provides guidance to coding agents when working with code in this repository.

## What this is

Bop is a Spotify remote for children on the Waveshare ESP32-S3 Touch AMOLED 1.8
board. A child picks albums from a picture grid of the artists the account
follows and the albums it saved, so parents curate it in the Spotify app. The
board also shows the current track and sends touch commands to the Spotify Web
API. It plays no audio.

The repository holds two halves:

- `firmware/` — C firmware for ESP-IDF 5.5, built with `idf.py`.
- `tools/` — host-side Python that installs the toolchain, backs up flash,
  provisions credentials, and runs the host checks. `mise` starts every tool.

One name runs through every layer. The product is "Bop", the repository is
`bop-esp32`, the ESP-IDF project is `bop`, and every environment variable Bop
defines starts with `BOP_`. Public firmware functions use the `bop_` prefix,
and the capacity macros use `BOP_`. The name Spotify is the one exception, and
it stays wherever it means Spotify.

## Commands

```
mise install            # install Python, esptool, gitleaks, ruff, cmake, ninja, ESP-IDF
mise run build          # build firmware into firmware/build
mise run flash          # back up the factory image, then flash the firmware
mise run flash -- --force   # flash without taking a backup; it warns and takes none
mise run monitor        # open the serial monitor
mise run screenshot -- shot.png   # save the live Bop screen as a PNG; close the monitor first
mise run logs           # copy the SD card logs over USB to reports/logs; close the monitor first
mise run test-host      # run every host check, no board necessary
mise run format         # Ruff format over every Python file
mise run format-check   # Ruff format check that changes no file
mise run lint           # Ruff lint
mise run licenses       # REUSE lint: every file needs a license and a holder
mise run secrets        # gitleaks over tracked files and all branches and tags
```

Run one host check alone with `python tools/test_provision.py`. Each check is a
plain script with a `main()` function and bare `assert` statements. There is no
pytest, and there are no third-party test dependencies.

The performance build is a second build directory, not a flag. `BOP_PERF_MONITOR=1`
makes `tools/run_idf.py` add `sdkconfig.perf.defaults` and use `firmware/build-perf`:
use `mise run build-perf`, `flash-perf`, and `monitor-perf`.

`tools/run_idf.py` adds the untracked `firmware/sdkconfig.local.defaults` after
the other defaults when it exists. It holds settings of one board, such as
`CONFIG_BOP_TIMEZONE` (Kconfig in `firmware/main/Kconfig.projbuild`, default
`UTC0`) and `CONFIG_BOP_WIFI_COUNTRY` (default empty: world-safe mode, which
scans 2.4 GHz channels 1 to 11 only), `CONFIG_BOP_MAX_VOLUME` (default 100,
no limit), `CONFIG_BOP_POWER_OFF_MINUTES` (default 15, on battery), and
`CONFIG_BOP_POWER_OFF_USB_MINUTES` (default 90, on USB; zero keeps Bop on).
Defaults reach only options that `firmware/sdkconfig` lacks, so delete
that file after a change.

Set `BOP_PORT` when more than one Espressif board is connected. Set
`BOP_IDF_PATH` to move the ESP-IDF checkout away from `~/.local/share/esp-idf`.
`BOP_SKIP_IDF=1` makes the `mise install` hook skip the ESP-IDF install. CI sets
it for every job, because no job there installs ESP-IDF from this checkout. In
that environment, no firmware build is possible.

The firmware needs the real board. There is no host build and no emulator, so
`mise run test-host`, the firmware compile, and a careful read are the only
checks available without hardware.

## Continuous integration

`.github/workflows/ci.yml` is the only workflow. It runs five required checks
when a pull request changes a non-Markdown path: `firmware`, `host-tools
(linux)`, `python-style`, `secrets`, and `licenses`. A change that contains only
`**/*.md` files does not start the workflow. Each host job runs the matching
local `mise` task, from the versions that `mise.toml` pins. The `firmware` job
is the exception: it runs `idf.py` inside the official ESP-IDF container, whose
release must stay equal to `IDF_TAG` in `tools/setup_idf.py`. No check holds
those two together, so move both when you move one. CI is Linux only. macOS is
tested locally on the board, and Windows is not tested.

## Firmware architecture

`app_main` (`firmware/main/app_main.c`) sets the time zone from
`CONFIG_BOP_TIMEZONE`, starts the SD card log, then starts the display,
screenshot state, power monitor, and motion sensor, and opens the flash cache
before it reads credentials. It then selects one of three startup states:

- With no credentials, Bop prepares the **Bop setup AP** before WiFi starts.
  It starts the **captive portal** and shows the AP values and QR code.
- In the **WiFi-only state**, Bop tries the saved network for 15 seconds. A
  failed connection starts the captive portal. A successful connection shows
  the USB provisioning command, `mise run provision`.
- With complete credentials, Bop starts the current UI, WiFi, time sync, and
  Spotify tasks. The UI opens on the kid-mode album grid.

A provisioned Bop has a fourth start, the **WiFi setup**. The `check_wifi`
timer in `app_main.c` watches `bop_wifi_status_t`. When the station stays off
its network for `CONFIG_BOP_WIFI_SETUP_AFTER_MINUTES` (5) with a fault a parent
can fix (`bop_wifi_fault`: not found or refused), it calls
`bop_portal_request_setup`. So does the long press on the status screen. That
function sets an `RTC_NOINIT_ATTR` flag and restarts after 2.5 s, so the SD log
keeps the reason. `bop_portal_take_setup_request` honors the flag only after a
software reset. `app_main` then shows the portal screen instead of the UI and
runs `wifi_setup_task`, which neither clears the cache nor the SD card, and
restarts after `CONFIG_BOP_WIFI_SETUP_PORTAL_MINUTES` (10) without a phone on
the AP. After the portal starts, `bop_portal_log_saved_network` compares the
saved name with the portal scan and logs channel, signal, and security, or
every network Bop hears. The portal stores a new network and restarts as before. The portal
runs in its own start, never beside the player, because the player's memory
leaves it no room.

The status screen in `ui/ui.c` opens when a finger stays on the top-left
72 x 72 pixels for 5 s. `update_status` polls the touch state from `ui_timer`
instead of taking events, and calls `lv_indev_wait_release` before it opens, so
the release starts no album. It shows the WiFi fault, network, signal, channel,
address, country, counters, uptime, internal RAM, and firmware version, and
hides when the screensaver comes.

`provisioning/portal.c` owns AP preparation, network scanning, HTTP requests,
and the embedded phone page. `provisioning/dns_hijack.c` owns the bounded DNS
parser and responder. `wifi.c` owns shared ESP-IDF service and driver lifetime.
The portal supports open, WPA2-Personal, and WPA3-Personal networks. It marks
WEP and enterprise networks as unsupported.

Work is divided across the two cores:

- Core 1 runs the LVGL task and the 250 ms `ui_timer` in `ui/ui.c`.
- Core 0 runs WiFi, the Spotify client task, the album-art task, the
  `bop_sdcard` log writer (PSRAM stack, so it must never write flash), and the
  `bop_screenshot` serial task in `screenshot.c`. That task starts even when
  the mirror buffers failed to allocate, and even on an unprovisioned board,
  because the host still reaches it. A serial path that never came up is the
  exception:
  `bop_screenshot_start` refuses when either mutex is NULL, because every
  response path takes them.
- The AXP2101 power monitor uses an unpinned task. FreeRTOS can schedule this
  task on either core. So does the `bop_motion` task in `motion.c`, which polls
  the QMI8658 accelerometer every 100 ms from a PSRAM stack and counts moves.
  `ui_timer` turns a new count into `lv_display_trigger_activity`, so a move
  resets the same inactivity clock as a touch: 30 s start the screensaver
  clock on `lv_layer_top`, 2 min turn the display off.
  The same task reports which edge of the screen points up
  (`bop_motion_orientation`). A 250 ms LVGL timer in `app_main.c`
  (`follow_board_orientation`) then turns the screen below LVGL, which keeps
  rotation 0: `lv_display_set_rotation` would make esp_lvgl_port send MADCTL
  mirror commands, and `sw_rotate` costs a third DMA buffer in internal RAM.
  Upside down, `flush_display` reverses each chunk in place. Sideways,
  `flush_sideways` turns it into strips through a 4 KB DMA buffer, the timer
  sets the LVGL resolution to 448 x 368, and `bop_ui_set_landscape` moves the
  player and the grid to their landscape layouts (`apply_layout`,
  `bop_library_view_set_landscape`). The touch driver's
  `process_coordinates` hook (`turn_touch`) maps points the inverse way. The
  setup screens have no landscape layout, so they only turn upside down.

Data moves one way. The Spotify task polls `GET /v1/me/player` every 10
seconds while playback is active and every 60 seconds while it is paused or
idle. A completed normal or volume command causes an immediate poll. The task
publishes a `playback_state_t` snapshot behind a mutex. Each real change
increments `change_counter`. The UI timer copies that snapshot with
`bop_spotify_get_state` and redraws only when the counter moves.

Normal commands move through a request queue, never through direct calls.
Without WiFi the UI enqueues nothing and shows WAIT, and the client drops a
command that waited more than 5 s (`drop_if_stale`), so no tap starts music
late. A
gesture calls `bop_spotify_enqueue_command`, the client task sends the request,
and a result queue returns accepted tap results to `process_command_results`.
The serial task also produces normal command requests: the `n`, `b`, and `t`
keys enqueue with request ID zero, so they do not produce UI result messages.
The UI shows a new play state immediately. The next snapshot corrects it. The
`optimistic_*` fields in `ui_context_t` hold that short window.

Volume uses a separate one-slot overwrite queue. The newest unsent target
replaces the older one. The client sends `PUT /v1/me/player/volume`, then the
next playback snapshot carries the processed request generation. The UI uses
that generation to reconcile its temporary volume target with Spotify state.
A valid integer `device.volume_percent` enables the gesture. Bop intentionally
ignores `device.supports_volume`.

A Spotify 429 response starts a cooldown from a positive numeric `Retry-After`
value, or 60 seconds when that value is invalid. The client stops all requests
during the cooldown. New normal commands are rejected. The newest volume
target remains pending and retries after the cooldown. A 429 on a list request
is the exception: `list_pause_end` pauses only the library reads or only the
artist lists, because Spotify refused artist album requests for 18 hours while
it still answered everything else.

The art pipeline (`ui/art.c`) is a third producer. It downloads the JPEG into
PSRAM, decodes it with `esp_jpeg`, scales it to 368 pixels, and averages the
pixels for the background color. It passes one `bop_album_art_t *` through a
one-slot queue. The UI owns that pointer after it arrives and frees the old one
with `bop_album_art_free`.

Kid mode (`ui/library_view.c`) adds a fourth flow. Its first level shows the
followed artists and one albums tile, a `BOP_LIBRARY_ENTRY_FOLDER` entry that
only the grid makes (`rebuild_home`), which opens `LEVEL_ALBUMS`. The library
reader leaves out a saved regular album of a followed artist, so each album
has one place. The Spotify task reads the
followed artists and the saved albums into a `bop_library_t`, and an opened
artist's regular albums into a `bop_artist_albums_t`, ten per request as the
grid asks for more. After the library read, `prefetch_artist_step` loads every
followed artist's list in the background, one page every 20 seconds, and
stores it; a list is checked again once a week. A faster pace got the app
refused for 18 hours. The grid loads a stored list itself in
`open_artist`, so an artist opens without WiFi, and `take_artist_list` never
lets a loading or failed list replace a ready one. Both are published behind the state mutex with generation
counters. These lists stream through `spotify/json_stream.c` instead of the
fixed response buffer, because a saved album arrives with its whole track
list. The response sink receives only HTTP 200 bodies. The grid asks the art
task for 172-pixel pictures with `bop_cover_request`, and the art task serves
them only while the now-playing art is idle. A downloaded cover reaches the
grid first; its cache write waits in `pending_stores` until no request waits,
because a flash write takes longer than a download. While the screen sleeps
(`bop_art_set_device_idle`), `prefetch_cover_step` walks the library and every
stored artist list and downloads each missing cover into the cache, one every
second on USB and every 5 s on battery, only while `bop_cache_cover_has_room`
(a free flash slot or room on the SD card), and again half an hour after a
pass. `cover_pickup_timer` in `library_view.c` takes finished covers every
30 ms instead of on the 250 ms UI tick. An album tap enqueues
`SPOTIFY_COMMAND_PLAY_ALBUM` through `bop_spotify_enqueue_play_album`, which
shares the cooldown gate with `bop_spotify_enqueue_command`. Its result returns
through the normal result queue and is handled apart from tap feedback. The
grid marks the playing album by `playback_state_t.album_id`, which
`parse_playback` takes from a `spotify:album:` `context.uri` when one exists,
because Spotify relinks `item.album.id` to another album version. Kid
mode needs the `user-library-read` and `user-follow-read` scopes that
`tools/provision.py` requests. `cache.c` keeps the library list, 48 artist
lists, and the decoded grid pictures in the `cache` partition that follows the
application in `partitions.csv` and reaches the end of the 16 MB flash. The
application partition stays 8 MB, because `deprovision.py` checks that size
on the board. It holds no credential, and `startup_task`
erases it whenever the board starts without complete credentials.

An album plays on from where it stopped, because children's audio plays tell
one story across many tracks. After each successful poll the client task
passes the snapshot to `bop_resume_observe` (`resume.c`), which keeps the
place of the last 16 albums played from an album context: the track position
on disc 1 (Spotify counts the offset across discs, and the poll names only
the number within one), else the album's own track ID from
`item.linked_from`, and the progress minus 3 s. Within 15 s of a track's end
the place is the next track. The places are one blob in the NVS namespace
`bop_resume`, written at most once a minute while a track plays and at once on
a track change or stop. `send_play_album` builds the offset from the place,
and starts the album from the top when Spotify refuses it, or when no poll
shows the album within 20 s (`bop_resume_note_resumed`). A cover held still
for 2 s shows a green round arrow, and lifting the finger then starts the
album from the first track (`from_start`, which also forgets the place).

`CONFIG_BOP_MAX_VOLUME` limits the volume. The drag stops there
(`calculate_volume_target`), `bop_spotify_enqueue_volume` clamps to it, and
`enforce_volume_limit` turns a device that a poll finds louder back down, at
most every 30 s, and every 10 minutes after three corrections that did not
hold. `update_power_off` in `ui.c` asks `bop_power_request_off` to switch the
board off through the AXP2101 (register 0x10, bit 0) after
`CONFIG_BOP_POWER_OFF_MINUTES` on battery, or `CONFIG_BOP_POWER_OFF_USB_MINUTES`
on USB, without a touch, a move, or playback. A plug or unplug restarts the
clock. The request names the power source it was timed for; the power task
re-reads the source, cancels when it changed, and waits 3 s so the reason
reaches the SD log. The power button starts the board again.

`sdcard.c` owns the optional FAT32 microSD card. `app_main` calls
`bop_sdcard_start` first: a log hook copies Bop lines and every warning and
error into a PSRAM ring, and the `bop_sdcard` task mounts the card once and
writes `bop/log.txt` every two seconds. The hook stays installed for the whole
run, because `screenshot.c` chains its own hook to it. Once every flash slot is
used, `cache.c` stores further pictures in `bop/covers` on the card. Any code
that touches the card holds `bop_sdcard_acquire`. `startup_task` calls
`bop_sdcard_erase_private_data` next to `bop_cache_clear`. Bop never formats a
card.

Rules that the structure depends on:

- Every LVGL call outside the LVGL task must hold the lock
  (`bsp_display_lock` or `lvgl_port_lock`). Code inside `ui_timer` and inside
  LVGL event callbacks already runs in that task, so it must not lock again.
- The `bop_sdcard` and `bop_motion` tasks run on PSRAM stacks. A flash write
  (`esp_partition_*`, NVS) turns off the cache that PSRAM access needs, so
  neither task may write flash. `test_sdcard.py` checks this for `sdcard.c`.
- `flush_display` sends a QSPI NOP after each color transfer. That parameter
  transfer is what makes DMA complete before LVGL reuses the buffer. Do not
  remove it.
- `start_display` calls `recover_display_panel` before `lvgl_port_add_disp`.
  This off-reset-init-on sequence recovers the AMOLED panel after a warm reset.
- `round_display_area` aligns every invalidated area to even pixels, because
  the panel needs it.

## Credentials and secrets

The four NVS keys are `wifi_ssid`, `wifi_pass`, `client_id`, and `refresh_tok`
in the `bop` namespace. The firmware names them in
`firmware/main/credentials.c`, and the host tools name them in
`tools/device.py` as `CREDENTIAL_KEYS`. A change to one list needs the same
change in the other, or the host safety checks stop finding credentials.

`credentials.c` is the only firmware module that writes WiFi credentials. The
captive portal calls `bop_credentials_store_wifi` after a verified connection.
Spotify token rotation also writes through `credentials.c`. The USB provisioning
command sends only the Spotify Client ID and refresh token through the bounded USB
protocol. It never reads or replaces the portal WiFi values.

The board holds no Spotify client secret. Provisioning uses PKCE on the host,
and the board exchanges the refresh token for short-lived access tokens. It
stores a rotated refresh token when Spotify returns one.

Firmware conventions for secret data:

- Clear token buffers with `mbedtls_platform_zeroize`, and free them with
  `secure_free` or `secure_free_string` in `spotify/spotify.c`.
- Free a parsed token response with `delete_token_response`, never with a bare
  `cJSON_Delete`.
- Log the fact, never the value. No token, password, or client ID reaches a log
  line.

Host tools obey the same rule. They print credential key names, which are
public constants, and never key values.

## Safety gates in the host tools

These gates are the design, not extra caution. Do not weaken one to make a task
easier.

- `backup_flash.py` reads the 24 KB NVS region first and refuses a full-flash
  backup of a provisioned device. No flag turns the refusal off.
- `provision` depends on `backup` in `mise.toml`, because provisioning is the
  last moment a credential-free factory image can be taken.
- `flash` and `flash-perf` run `tools/flash.py`, which takes that backup itself
  and then flashes. `mise run flash -- --force` skips the backup step and warns
  in one line. `--force` relaxes recoverability only: the forced path never
  enters `backup_flash.py`, so it cannot reach the refusal above, and the
  unforced path calls `backup_flash.main()` with no arguments, so nothing a
  user types reaches that refusal either. Skipping a backup is never taking
  one. No flag makes a provisioned device produce one.
  The docstrings in `tools/flash.py` hold the rest: why the backup step left
  `mise.toml`, and how the tool splits its own two arguments from the ones it
  forwards to `idf.py`.
- `restore.py` checks size, digest, and a credential-free NVS region, then
  re-checks the file digest and the device MAC address inside
  `WRITE_VERIFIED_FLASH_COMMAND` after the user approves. Nothing between the
  approval and the write is trusted.
- `deprovision.py` needs typed approvals, then erases NVS and reads it back.
- `logs.py` (`mise run logs`) only reads. `BOP_USB_READ_LOG_COMMAND` returns
  one 8 KB piece of `bop/log.txt` or `log1.txt` to `log9.txt` with the file
  size, and `send_log_chunk` never logs, because a line would land in the
  file being read. The logs name tracks, so they go to the ignored `reports/`.
- `leak_scan.py` scans the tracked files and the whole history, and writes its
  findings to `reports/secrets`. Run it before you publish anything.

The esptool helpers run as inline Python source strings in `tools/device.py`
(`PROBE_NVS_COMMAND`, `READ_IDENTITY_COMMAND`, `WRITE_VERIFIED_FLASH_COMMAND`).
They run under the esptool interpreter, which the mise pipx install owns, and
not under the project interpreter. The long comments above each string record
esptool behavior that the code depends on. Read them before you edit a string.

## Conventions

C code uses full words for identifiers, `static` for everything that is not in a
header, `esp_err_t` returns with an `error` variable, and a `bop_` prefix on
public functions. Comments explain why, not what.

Python code uses `from __future__ import annotations`, the standard library
only, `RuntimeError` messages that name the fix, and exit code 130 on
`KeyboardInterrupt`. Ruff owns the format and the lint rules, from
`pyproject.toml`. Run `mise run format` before you send a change.

Some host checks assert on the text of other sources.
`test_display_recovery.py` reads `app_main.c`. `test_playback_feedback.py`
reads `ui.c`, `spotify.c`, `spotify.h`, `library_view.c`, and
`tools/provision.py`. Its mutation checks replace the first match of a line,
so a rate-limit or feedback line must appear only once in its file. `test_deprovision.py` reads `app_main.c`,
`firmware/CMakeLists.txt`, and `firmware/partitions.csv`. `test_provision.py`
reads `credentials.c`. `test_portal.py` reads the portal, DNS, WiFi,
credential, application, page, and build sources. `test_screenshot.py` reads `screenshot.c`,
`app_main.c`, and `spotify.c`. It slices `screenshot.c` by function name, so it
also pins the order of those
functions. `test_sdcard.py` reads `sdcard.c`, `cache.c`, `app_main.c`, and
`sdkconfig.defaults`. `test_offline.py` reads `ui.c`, `spotify.c`, `cache.c`,
`library_view.c`, and `partitions.csv`. `test_rotation.py` reads `app_main.c`,
`motion.c`, `ui.c`, and `library_view.c`. It carries the turn formulas of
`flush_sideways` and `turn_touch` in Python and pins them in the C source. `test_wifi_setup.py` reads `app_main.c`, `portal.c`, `wifi.c`, `ui.c`,
`screenshot.c`, `screenshot.h`, and `sdcard.c`, and runs `tools/logs.py`
against a fake board. `test_kid_care.py` reads `resume.c`, `spotify.c`,
`ui.c`, `library_view.c`, `power.c`, and `Kconfig.projbuild`. It carries the
place rule of `bop_resume_observe` in Python and pins it in the C source.
`test_backup.py` and `test_task_cancellation.py`
read `mise.toml` and assert on the task definitions. An edit to those files can
turn the checks red even when the code is correct. Read the failing assertion,
then decide whether the check or the code is wrong.

Every new file needs an SPDX header, or an entry in `REUSE.toml` when a header
is impossible. `mise run licenses` is the check.
