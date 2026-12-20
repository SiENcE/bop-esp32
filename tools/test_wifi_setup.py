#!/usr/bin/env python3
# SPDX-FileCopyrightText: 2026 SiENcE
# SPDX-License-Identifier: Apache-2.0

"""Verify the WiFi setup fallback, the status screen, and the USB log copy."""

from __future__ import annotations

from pathlib import Path
import struct
import sys
import zlib

ROOT = Path(__file__).resolve().parent.parent
FIRMWARE = ROOT / "firmware"
sys.path.insert(0, str(ROOT / "tools"))

import logs  # noqa: E402


def read(relative: str) -> str:
    return (FIRMWARE / relative).read_text(encoding="utf-8")


def function_body(source: str, signature: str) -> str:
    start = source.index(signature)
    end = source.index("\n}\n", start)
    return source[start:end]


def test_only_a_lasting_fault_a_parent_can_fix_opens_the_setup() -> None:
    app = read("main/app_main.c")
    check = function_body(app, "static void check_wifi(")
    assert "if (status.connected || status.offline_since_us == 0)" in check
    assert "fault != BOP_WIFI_FAULT_NOT_FOUND && fault != BOP_WIFI_FAULT_REFUSED" in check
    assert "< WIFI_SETUP_AFTER_US" in check
    assert check.index("< WIFI_SETUP_AFTER_US") < check.index("bop_portal_request_setup(")
    wifi = read("main/wifi.c")
    fault = function_body(wifi, "bop_wifi_fault_t bop_wifi_fault(")
    not_found = fault[: fault.index("return BOP_WIFI_FAULT_NOT_FOUND;")]
    assert "case WIFI_REASON_NO_AP_FOUND:" in not_found
    # A dropped beacon is a passing fault and never opens the setup.
    assert "WIFI_REASON_BEACON_TIMEOUT" not in fault
    # The switch can be turned off, and the check starts only when provisioned.
    assert "if (CONFIG_BOP_WIFI_SETUP_AFTER_MINUTES == 0)" in function_body(
        app, "static void start_wifi_check("
    )
    main = function_body(app, "void app_main(")
    assert "if (provisioned) {\n        start_wifi_check();" in main


def test_the_setup_request_survives_only_a_software_restart() -> None:
    portal = read("main/provisioning/portal.c")
    assert "static RTC_NOINIT_ATTR uint32_t setup_request;" in portal
    take = function_body(portal, "bool bop_portal_take_setup_request(")
    assert "setup_request == BOP_PORTAL_SETUP_MAGIC" in take
    assert "esp_reset_reason() == ESP_RST_SW" in take
    # Read once: the next restart runs the player again.
    assert take.index("setup_request = 0;") > take.index("BOP_PORTAL_SETUP_MAGIC")
    callback = function_body(portal, "static void setup_restart_callback(")
    assert callback.index("setup_request = BOP_PORTAL_SETUP_MAGIC;") < callback.index(
        "esp_restart();"
    )


def test_the_setup_of_a_provisioned_bop_keeps_its_data() -> None:
    app = read("main/app_main.c")
    main = function_body(app, "void app_main(")
    assert "bool wifi_setup = provisioned && bop_portal_take_setup_request();" in main
    # The setup runs instead of the player, and before the startup task.
    assert main.index("if (wifi_setup) {\n        create_portal_screen(") < main.index(
        "} else if (provisioned) {"
    )
    assert main.index("wifi_setup_task,") < main.index("startup_task,")
    setup = function_body(app, "static void wifi_setup_task(")
    for erase in ("bop_cache_clear", "bop_sdcard_erase_private_data", "nvs_"):
        assert erase not in setup, erase
    # The log says why the saved network failed, from the portal's own scan.
    assert setup.index("bop_portal_start(") < setup.index("bop_portal_log_saved_network(")
    # Without a phone the setup gives the saved network another chance.
    assert "bop_portal_client_count() > 0" in setup
    assert "now - idle_since >= WIFI_SETUP_PORTAL_US" in setup


def test_the_status_screen_cannot_be_opened_or_used_by_chance() -> None:
    ui = read("main/ui/ui.c")
    assert "#define STATUS_HOLD_US (5LL * 1000000)" in ui
    update = function_body(ui, "static void update_status(")
    # The press that opened the screen must not start an album on release.
    assert update.index("lv_indev_wait_release(input);") < update.index("show_status();")
    assert "screen_is_asleep()" in update
    create = function_body(ui, "static void create_status_screen(")
    assert "request_wifi_setup, LV_EVENT_LONG_PRESSED" in create
    assert "request_wifi_setup, LV_EVENT_CLICKED" not in create
    assert "update_status(now);" in function_body(ui, "static void ui_timer(")


def test_the_log_answer_never_logs_and_stays_bounded() -> None:
    screenshot = read("main/screenshot.c")
    chunk = function_body(screenshot, "static bool send_log_chunk(")
    assert "ESP_LOG" not in chunk
    assert "MALLOC_CAP_SPIRAM" in chunk
    assert "heap_caps_free(answer);" in chunk
    header = read("main/screenshot.h")
    assert "#define BOP_USB_READ_LOG_COMMAND 3U" in header
    assert "#define BOP_USB_LOG_CHUNK_SIZE 8192U" in header
    assert logs.USB_READ_LOG_COMMAND == 3
    assert logs.LOG_CHUNK_SIZE == 8192
    sdcard = read("main/sdcard.c")
    reader = function_body(sdcard, "esp_err_t bop_sdcard_read_log(")
    assert "bop_sdcard_acquire()" in reader and "bop_sdcard_release();" in reader
    assert "O_RDONLY" in reader
    assert "O_WRONLY" not in reader and "O_RDWR" not in reader


def answer(status: int, payload: bytes = b"") -> bytes:
    header = logs.USB_HEADER.pack(
        logs.USB_MAGIC,
        logs.USB_PROTOCOL_VERSION,
        status,
        logs.USB_HEADER_LENGTH,
        len(payload),
        zlib.crc32(payload) & 0xFFFFFFFF,
    )
    return header + payload


class FakeBoard:
    """Answers log requests from in-memory files, with log noise in front."""

    def __init__(self, files: dict[int, bytes], damage_first: bool = False) -> None:
        self.files = files
        self.damage_first = damage_first
        self.pending = b""
        self.requests: list[tuple[int, int]] = []

    def reset_input_buffer(self) -> None:
        self.pending = b""

    def flush(self) -> None:
        pass

    def write(self, data: bytes) -> int:
        assert data[:1] == logs.USB_START_BYTE
        frame = data[1:]
        payload = frame[logs.USB_HEADER_LENGTH :]
        index, offset = struct.unpack("<BI", payload)
        self.requests.append((index, offset))
        content = self.files.get(index)
        if content is None:
            reply = answer(logs.USB_STATUS_NOT_FOUND)
        else:
            piece = content[offset : offset + logs.LOG_CHUNK_SIZE]
            reply = answer(logs.USB_STATUS_OK, struct.pack("<I", len(content)) + piece)
            if self.damage_first:
                self.damage_first = False
                reply = reply[:-1] + bytes([reply[-1] ^ 0xFF])
        self.pending = b"I (12) bop: noise\n" + reply
        return len(data)

    def read(self, size: int = 1) -> bytes:
        data, self.pending = self.pending[:size], self.pending[size:]
        return data


def test_a_file_arrives_whole_in_pieces_and_a_damaged_piece_is_asked_again() -> None:
    content = bytes(range(256)) * 70
    board = FakeBoard({0: content, 2: b"older"}, damage_first=True)
    assert logs.read_file(board, 0) == content
    assert board.requests[0] == board.requests[1] == (0, 0)
    assert board.requests[2] == (0, logs.LOG_CHUNK_SIZE)
    assert logs.read_file(board, 1) is None
    assert logs.read_file(board, 2) == b"older"
    assert logs.file_name(0) == "log.txt" and logs.file_name(9) == "log9.txt"


def test_old_firmware_names_the_fix() -> None:
    class OldBoard(FakeBoard):
        def write(self, data: bytes) -> int:
            self.pending = answer(logs.USB_STATUS_UNSUPPORTED_COMMAND)
            return len(data)

    try:
        logs.read_file(OldBoard({}), 0)
    except RuntimeError as error:
        assert "mise run flash" in str(error)
    else:
        raise AssertionError("old firmware was not reported")


def main() -> int:
    test_only_a_lasting_fault_a_parent_can_fix_opens_the_setup()
    test_the_setup_request_survives_only_a_software_restart()
    test_the_setup_of_a_provisioned_bop_keeps_its_data()
    test_the_status_screen_cannot_be_opened_or_used_by_chance()
    test_the_log_answer_never_logs_and_stays_bounded()
    test_a_file_arrives_whole_in_pieces_and_a_damaged_piece_is_asked_again()
    test_old_firmware_names_the_fix()
    print("WiFi setup, status screen, and log copy checks passed.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
