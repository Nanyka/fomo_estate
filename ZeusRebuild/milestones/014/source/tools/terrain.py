#!/usr/bin/env python3
"""Read the first Athens landscape from a local Zeus installation."""

import argparse
import json
from pathlib import Path
import struct

ADVENTURE = Path("Adventures") / "@Athens through the Ages.pak"
GRID = 228
CELLS = GRID * GRID
RAW = 0x80000000
LENGTHS = (3, 2, 4, 5, 6, 7, 8, 9, 10, 12, 16, 24, 40, 72, 136, 264)


def codebook(counts):
    """Assign the complemented canonical codes used by PKWARE implode."""
    code = 0
    table = {}
    for width, count in enumerate(counts, 1):
        code <<= 1
        for _ in range(count):
            table[width, code ^ ((1 << width) - 1)] = len(table)
            code += 1
    return table


LENGTH_CODES = codebook((0, 1, 3, 3, 4, 3, 2))
DISTANCE_CODES = codebook((0, 1, 0, 2, 4, 15, 26, 16))


def explode(payload, expected_size):
    """Decode a binary-literal implode stream, enforcing its declared size."""
    if len(payload) < 2 or payload[0] != 0 or payload[1] not in (4, 5, 6):
        raise ValueError("Invalid binary implode header")
    window_bits = payload[1]
    pos = 2
    buffer = available = 0

    def bits(n):
        nonlocal pos, buffer, available
        while available < n:
            if pos == len(payload):
                raise ValueError("Truncated implode stream")
            buffer |= payload[pos] << available
            available += 8
            pos += 1
        value = buffer & ((1 << n) - 1)
        buffer >>= n
        available -= n
        return value

    def symbol(table):
        code = 0
        for width in range(1, 9):
            code = (code << 1) | bits(1)
            key = (width, code)
            if key in table:
                return table[key]
        raise ValueError("Invalid implode prefix code")

    result = bytearray()
    while True:
        if bits(1) == 0:
            result.append(bits(8))
        else:
            index = symbol(LENGTH_CODES)
            length = LENGTHS[index] + bits(max(0, index - 7))
            if length == 519:
                break
            extra = 2 if length == 2 else window_bits
            distance = (symbol(DISTANCE_CODES) << extra) + bits(extra) + 1
            if distance > len(result):
                raise ValueError("Implode match points before start of block")
            # A match can extend into the bytes it is currently producing.
            for _ in range(length):
                result.append(result[-distance])
        if len(result) > expected_size:
            raise ValueError("Implode output exceeds its declared size")
    if len(result) != expected_size:
        raise ValueError(f"Expected {expected_size} bytes, got {len(result)}")
    return result


def read_block(data, offset, expected_size):
    length, = struct.unpack_from("<I", data, offset)
    start = offset + 4
    end = start + (expected_size if length == RAW else length)
    if end > len(data):
        raise ValueError(f"Truncated block at {offset}")
    payload = data[start:end]
    return (payload if length == RAW else explode(payload, expected_size)), end


def landscape(data):
    """Use the archive's MAPS descriptors to walk to both elevation grids."""
    marker = data.find(b"MAPS", 800000)
    if marker < 0:
        raise ValueError("Missing MAPS table in the Athens adventure")
    entries, = struct.unpack_from("<I", data, marker + 8)
    if not 25 <= entries <= 300:
        raise ValueError("Incomplete MAPS table")

    # The first four entries are the header and its fixed 300-slot table.
    # Each descriptor is (compressed, unused address, width, count, unused).
    pos = marker + 12 + 300 * 20
    fields = {}
    widths = {4: 4, 5: 1, 6: 4, 7: 1, 8: 1, 9: 1, 15: 1, 22: 1, 23: 1, 24: 1}
    for index in range(4, 25):
        compressed, _, width, count, _ = struct.unpack_from(
            "<5I", data, marker + 12 + index * 20
        )
        if index in widths and (width, count) != (widths[index], CELLS):
            raise ValueError(f"Unexpected grid dimensions in MAPS entry {index}")
        expected = width * count
        if compressed:
            block, pos = read_block(data, pos, expected)
        else:
            block = data[pos:pos + expected]
            pos += expected
            if len(block) != expected:
                raise ValueError(f"Short MAPS entry {index}")
        if index in widths:
            fields[index] = list(block) if width == 1 else struct.unpack(f"<{CELLS}I", block)
        elif index in (12, 13):
            fields[index], = struct.unpack("<I", block)

    # Bank 0xc000 starts at sprite 201 in Zeus_Terrain.sg3. A zero is void.
    if any(v and not 0xc000 <= v < 0xd000 for v in fields[4]):
        raise ValueError("Unexpected sprite bank in the Athens landscape")
    return {
        "tiles": [v - 0xc000 + 201 if v else 0 for v in fields[4]],
        "flags": fields[6],
        "heights": fields[23],
        "variation": fields[8],
        # Draw bit 6 marks the left corner of the current footprint. The
        # lower two 3-bit fields are local x and y coordinates in that square.
        "draw": fields[5],
        "size": [1 + (v & 7) for v in fields[7]],
        # This second plane locates the tile behind a projected screen cell.
        "projected": fields[24],
        "camera": [fields[12], fields[13]],
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("game", type=Path, help="directory containing Adventures/")
    args = parser.parse_args()
    try:
        terrain = landscape((args.game / ADVENTURE).read_bytes())
        out = Path(__file__).resolve().parents[1] / "data" / "terrain.js"
        out.parent.mkdir(parents=True, exist_ok=True)
        text = json.dumps(terrain, separators=(",", ":"))
        out.write_text(f"const ATHENS={text};\n", encoding="utf-8")
    except (OSError, ValueError, struct.error) as error:
        parser.error(str(error))
    print(f"Wrote {out} ({GRID}x{GRID}, camera {terrain['camera']})")


if __name__ == "__main__":
    main()
