#!/usr/bin/env python3
# SPDX-FileCopyrightText: 2026 SiENcE
# SPDX-License-Identifier: Apache-2.0

"""Copy the SD card logs of Bop to this computer over USB.

The board keeps `bop/log.txt` for the current run and `log1.txt` to
`log9.txt` for earlier runs, newest first. This tool asks for each file in
pieces through the bounded USB protocol, checks every piece, and writes the
files to `reports/logs/<time>/`, which git ignores. The logs name the tracks
that played, so they stay on this computer.
"""

from __future__ import annotations

from datetime import datetime
import importlib.util
import os
from pathlib import Path
import struct
import sys
import time
from typing import Any
import zlib

import screenshot as screenshot_serial

USB_MAGIC = b"P0PU"
USB_START_BYTE = b"\x7f"
USB_PROTOCOL_VERSION = 1
USB_HEADER = struct.Struct("<4sBBHII")
USB_HEADER_LENGTH = USB_HEADER.size
USB_READ_LOG_COMMAND = 3
USB_STATUS_OK = 0
USB_STATUS_INVALID_LENGTH = 4
USB_STATUS_STORAGE = 6
USB_STATUS_UNSUPPORTED_COMMAND = 7
USB_STATUS_NOT_FOUND = 8
LOG_CHUNK_SIZE = 8192
# The file size in front of each piece.
LOG_ANSWER_LIMIT = 4 + LOG_CHUNK_SIZE
LOG_FILES = 10
USB_NOISE_LIMIT = 65536
USB_RESPONSE_TIMEOUT = 8
CHUNK_ATTEMPTS = 4
REEXEC_GUARD = "BOP_LOGS_PYSERIAL_REEXEC"


class ChunkError(RuntimeError):
    """A piece that arrived damaged or not at all, which a new request may fix."""


def project_root() -> Path:
    return Path(__file__).resolve().parent.parent


def serial_factory(arguments: list[str]) -> Any:
    """Import pyserial, restarting under the esptool interpreter when needed."""
    if importlib.util.find_spec("serial") is None:
        python = screenshot_serial.detect_port.esptool_python()
        if python is None or os.environ.get(REEXEC_GUARD) == "1":
            raise RuntimeError("pyserial is unavailable. Run `mise install` to install esptool.")
        environment = os.environ.copy()
        environment[REEXEC_GUARD] = "1"
        os.execve(
            str(python),
            [str(python), str(Path(__file__).resolve()), *arguments],
            environment,
        )
        raise AssertionError("The esptool Python re-execution returned")
    import serial  # pyright: ignore[reportMissingModuleSource]

    return serial.Serial


def file_name(index: int) -> str:
    return "log.txt" if index == 0 else f"log{index}.txt"


def read_response(connection: Any) -> tuple[int, bytes]:
    """Read one protocol answer and skip the log lines in front of it."""
    deadline = time.monotonic() + USB_RESPONSE_TIMEOUT
    buffer = bytearray()
    while time.monotonic() < deadline:
        chunk = connection.read(4096)
        if chunk:
            buffer.extend(chunk)
        position = buffer.find(USB_MAGIC)
        if position < 0:
            if len(buffer) > USB_NOISE_LIMIT:
                raise ChunkError("The device sent too much output before its answer")
            continue
        if position > USB_NOISE_LIMIT:
            raise ChunkError("The device sent too much output before its answer")
        if position:
            del buffer[:position]
        if len(buffer) < USB_HEADER_LENGTH:
            continue
        magic, version, status, header_length, payload_length, expected_crc = USB_HEADER.unpack(
            buffer[:USB_HEADER_LENGTH]
        )
        if version != USB_PROTOCOL_VERSION:
            raise RuntimeError(
                f"The device speaks USB protocol version {version}. Run `mise run flash`."
            )
        if magic != USB_MAGIC or header_length != USB_HEADER_LENGTH:
            raise ChunkError("The device sent an invalid answer header")
        if payload_length > LOG_ANSWER_LIMIT:
            raise ChunkError("The device sent an answer longer than one log piece")
        frame_length = USB_HEADER_LENGTH + payload_length
        if len(buffer) < frame_length:
            continue
        payload = bytes(buffer[USB_HEADER_LENGTH:frame_length])
        if zlib.crc32(payload) & 0xFFFFFFFF != expected_crc:
            raise ChunkError("A log piece arrived damaged")
        return status, payload
    raise ChunkError("The device did not answer in time")


def request_piece(connection: Any, index: int, offset: int) -> tuple[int, bytes]:
    request = struct.pack("<BI", index, offset)
    header = USB_HEADER.pack(
        USB_MAGIC,
        USB_PROTOCOL_VERSION,
        USB_READ_LOG_COMMAND,
        USB_HEADER_LENGTH,
        len(request),
        zlib.crc32(request) & 0xFFFFFFFF,
    )
    connection.reset_input_buffer()
    connection.write(USB_START_BYTE + header + request)
    connection.flush()
    return read_response(connection)


def read_piece(connection: Any, index: int, offset: int) -> tuple[int, bytes] | None:
    """One piece of a file: its total size and bytes, or None without that file."""
    last_error: ChunkError | None = None
    for _ in range(CHUNK_ATTEMPTS):
        try:
            status, payload = request_piece(connection, index, offset)
        except ChunkError as error:
            last_error = error
            time.sleep(0.2)
            continue
        if status == USB_STATUS_NOT_FOUND:
            return None
        if status == USB_STATUS_UNSUPPORTED_COMMAND:
            raise RuntimeError(
                "This firmware cannot send its logs over USB. Run `mise run flash` first."
            )
        if status == USB_STATUS_STORAGE:
            raise RuntimeError("The board could not read its SD card. Check the card.")
        if status != USB_STATUS_OK or len(payload) < 4:
            raise RuntimeError(f"The board refused the log request with status {status}")
        (size,) = struct.unpack("<I", payload[:4])
        return size, payload[4:]
    raise RuntimeError(f"{last_error}. Close the serial monitor and try again.")


def read_file(connection: Any, index: int) -> bytes | None:
    data = bytearray()
    size: int | None = None
    while size is None or len(data) < size:
        piece = read_piece(connection, index, len(data))
        if piece is None:
            return None if size is None else bytes(data)
        size, chunk = piece
        if not chunk:
            # The current log can stop short of the size read first.
            break
        data.extend(chunk)
    return bytes(data)


def copy_logs(arguments: list[str], destination: Path) -> list[tuple[str, int]]:
    connection = screenshot_serial.open_serial(serial_factory(arguments))
    copied: list[tuple[str, int]] = []
    try:
        for index in range(LOG_FILES):
            data = read_file(connection, index)
            if data is None:
                if index == 0:
                    raise RuntimeError(
                        "The board has no SD card log. Insert a FAT32 card and restart Bop."
                    )
                continue
            destination.mkdir(parents=True, exist_ok=True)
            (destination / file_name(index)).write_bytes(data)
            copied.append((file_name(index), len(data)))
    finally:
        connection.close()
    return copied


def main(arguments: list[str] | None = None) -> int:
    arguments = sys.argv[1:] if arguments is None else arguments
    if arguments:
        print("usage: logs.py", file=sys.stderr)
        return 2
    stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
    destination = project_root() / "reports" / "logs" / stamp
    try:
        copied = copy_logs(arguments, destination)
    except (OSError, RuntimeError) as error:
        print(f"logs failed: {error}", file=sys.stderr)
        return 1
    for name, size in copied:
        print(f"  {name}: {size} bytes")
    print(f"Saved {len(copied)} log files to {destination}")
    print("log.txt is the current run; log1.txt is the run before it, and so on.")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except KeyboardInterrupt:
        print("Canceled.", file=sys.stderr)
        raise SystemExit(130)
