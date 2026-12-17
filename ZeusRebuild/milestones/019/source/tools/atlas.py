#!/usr/bin/env python3
"""Build a local PNG sprite sheet from Zeus game files using only Python 3."""
import argparse
import base64
import json
from pathlib import Path
import struct
import zlib


OUTPUT = Path(__file__).resolve().parents[1] / "data"
# Civic buildings for the Theseus scenario, palace pieces and marble bays.
GENERAL = (*range(212,216), 221, 234, 770, 771, 778, 779, 781, 782, 789, 792, 793,
           803, *range(849,853), 1163, 1174, 1175, 1176, 1187, 1188, 239, 332, 390, 415, 440, 445, 447, 451, *range(457, 463), 467, 471, 473, 565, 934,
           *range(813, 821), *range(857, 865),
           *range(1006, 1021), 1055, 1075, 1150)
# College, drama school and podium each have a 24-frame sequence. The theatre
# performance is a separate ambient sprite sequence extracted by walkers.py.
# The food, fleece and wine stalls pair their empty base with the next frame as a stocked overlay.
# The Storehouse uses G467, empty bays G934 and separate frames for each stock level.
OVERLAYS = (*range(333, 357), *range(391, 415), *range(416, 440), 446, 448, 452,
            *range(474, 497), *range(566, 587), *range(1056, 1062), *range(1076, 1120))
# T637–646 form the grey building footprints on the Culture overview.
EXTRA_TERRAIN = {479, *range(615, 623), 631, *range(637, 647), *range(897, 915), 1530, 1688, 1696}
TRANSPARENT = b"\xff\x00\xff"  # Reserved PNG key, the magenta mask in the original.
# Display response measured from RGB555 values in the recorded Windows session.
# These 32-entry transfer curves apply uniformly to every sprite in this build.
# The reference captures carry a display ICC profile. The coefficients below
# are in the comparison canvas's sRGB color space, after profile conversion.
RB = [0,6,15,24,33,42,49,57,66,74,82,90,99,107,115,123,132,140,148,156,165,173,181,189,198,206,214,222,231,239,247,255]
GREEN = [0,6,15,24,32,40,48,56,65,73,81,89,97,105,113,121,130,138,146,154,162,170,178,186,195,203,211,219,227,235,243,251]
RGB = tuple(
    TRANSPARENT if pixel in (0x7C1F, 0x03E0) else
    bytes((RB[pixel >> 10], GREEN[pixel >> 5 & 31], RB[pixel & 31]))
    for pixel in range(32768)
)


def terrain_ids():
    ids = set(range(201, 1530))
    path = OUTPUT / "terrain.js"
    if path.exists():
        payload = path.read_text(encoding="utf-8").split("=", 1)[1].strip().rstrip(";")
        ids = {tile for tile in json.loads(payload)["tiles"] if 201 <= tile <= 1696}
    return sorted(ids | EXTRA_TERRAIN)


def decode(payload, base, width, height):
    side, remainder = divmod(width + 2, 60)
    if remainder or not 1 <= side <= 5 or base != 1800 * side**2 or not side * 30 <= height <= 2048:
        raise ValueError(f"unexpected isometric footprint {width}x{height}, {base} base bytes")
    frame = bytearray(TRANSPARENT * (width * height))
    cursor = 0

    def span(x, y, count):
        nonlocal cursor
        end = cursor + count * 2
        if end > len(payload) or x + count > width or y >= height:
            raise ValueError("span outside sprite")
        words = struct.iter_unpack("<H", payload[cursor:end])
        start = (y * width + x) * 3
        frame[start:start + count * 3] = b"".join(RGB[value & 0x7FFF] for value, in words)
        cursor = end

    # Diamond groups run from the back corner to the front, then left to right.
    # Green base pixels in the elevated terrain group expose the ground below.
    for depth in range(2 * side - 1):
        across = min(depth + 1, 2 * side - depth - 1)
        top = height - 30 * side + depth * 15
        for column in range(across):
            center = (side - across) * 30 + column * 60 + 29
            for row in range(30):
                half = 1 + 2 * min(row, 29 - row)
                span(center - half, top + row, 2 * half)

    # The upper portion is encoded as literal runs and skips starting at (0, 0).
    # Runs stop just above the horizontal center of the base diamond.
    if cursor < len(payload):
        x = y = 0
        while cursor < len(payload):
            count = payload[cursor]
            cursor += 1
            if count == 255:
                if cursor == len(payload):
                    raise ValueError("missing skip count")
                count = payload[cursor]
                cursor += 1
            else:
                span(x, y, count)
            x += count
            if x > width:
                raise ValueError("run crosses a row boundary")
            if x == width:
                x = 0
                y += 1
        if x or y != height - side * 15 - 1:
            raise ValueError("incomplete or overlong overlay")
    return bytes(frame)


def read_sheet(folder, name, ids):
    path = folder / ("Zeus_" + name)
    index = path.with_suffix(".sg3").read_bytes()
    pixels = memoryview(path.with_suffix(".555").read_bytes())
    for number in ids:
        pos = 40680 + number * 64
        record = index[pos:pos + 64]
        if len(record) < 64 or record[50] != 30:
            continue
        offset, size, base, width, height = struct.unpack_from("<III8xHH", record)
        if not width or not height:
            continue
        label = f"{name[0]}{number}"
        if offset + size > len(pixels) or base > size:
            raise ValueError(f"{label} points outside {path.name}.555")
        if label == "T631":
            # The house drag preview draws the paving diamond without its raised rim.
            size, height = base, 30
        try:
            image = decode(pixels[offset:offset + size], base, width, height)
        except ValueError as exc:
            raise ValueError(f"{label} cannot be decoded: {exc}") from exc
        yield label, width, height, image


def read_overlays(folder):
    """Decode rectangular RGB555 frames, independent of the isometric bases."""
    index = (folder / "Zeus_General.sg3").read_bytes()
    pixels = memoryview((folder / "Zeus_General.555").read_bytes())
    for number in OVERLAYS:
        pos = 40680 + number * 64
        start, length, _, width, height = struct.unpack_from("<III8xHH", index, pos)
        mode, compressed = index[pos + 50:pos + 52]
        block = pixels[start:start + length]
        if len(block) != length or not 1 <= width <= 256 or not 1 <= height <= 256:
            raise ValueError(f"Bad dimensions or bounds for overlay G{number}")
        if (mode, compressed) == (1, 0):
            raw = block
        elif (mode, compressed) == (0, 1):
            # In a run-length encoded rectangle 0xff introduces a transparent skip.
            raw = bytearray(b"\x1f\x7c" * (width * height))
            src = dst = 0
            while src < length:
                count = block[src]
                src += 1
                skip = count == 255
                if skip:
                    if src == length:
                        raise ValueError(f"Short skip in overlay G{number}")
                    count = block[src]
                    src += 1
                if dst // 2 % width + count > width or dst + count * 2 > len(raw):
                    raise ValueError(f"Run outside overlay G{number}")
                if not skip:
                    if src + count * 2 > length:
                        raise ValueError(f"Short run in overlay G{number}")
                    raw[dst:dst + count * 2] = block[src:src + count * 2]
                    src += count * 2
                dst += count * 2
            if dst != len(raw):
                raise ValueError(f"Incomplete overlay G{number}")
        else:
            raise ValueError(f"Unsupported overlay type G{number}")
        if len(raw) != width * height * 2:
            raise ValueError(f"Unexpected pixel count for G{number}")
        image = b"".join(RGB[value & 0x7FFF] for value, in struct.iter_unpack("<H", raw))
        yield f"G{number}", width, height, image


def pack(sprites):
    # First-fit shelves with one clear pixel on each side to avoid edge bleed.
    # Identical frames share their rectangle without altering logical IDs.
    rects, seen, shelves = {}, {}, []
    height = 0
    for label, w, h, pixels in sorted(sprites, key=lambda item: (-item[2], -item[1])):
        key = w, h, pixels
        if key in seen:
            rects[label] = seen[key]
            continue
        shelf = next((s for s in shelves if s[0] + w + 2 <= 2048), None)
        if shelf is None:
            shelf = [0, height]
            shelves.append(shelf)
            height += h + 2
        rects[label] = seen[key] = (shelf[0] + 1, shelf[1] + 1, w, h)
        shelf[0] += w + 2
    if not shelves or height > 4096:
        raise ValueError("atlas is empty or too tall")
    width = max(s[0] for s in shelves)
    stride = 1 + width * 3
    # PNG scanlines each start with filter byte zero.
    scanlines = bytearray((b"\x00" + TRANSPARENT * width) * height)
    for (_, _, pixels), (x, y, w, h) in seen.items():
        row_bytes = w * 3
        dest = y * stride + 1 + 3 * x
        for src in range(0, h * row_bytes, row_bytes):
            scanlines[dest:dest + row_bytes] = pixels[src:src + row_bytes]
            dest += stride
    return width, height, scanlines, rects


def png(width, height, scanlines):
    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data))

    return b"".join((
        b"\x89PNG\r\n\x1a\n",
        chunk(b"IHDR", struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0)),
        chunk(b"tRNS", struct.pack(">HHH", *TRANSPARENT)),
        chunk(b"IDAT", zlib.compress(scanlines, 9)),
        chunk(b"IEND", b""),
    ))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("game", type=Path, help="directory containing the original DATA folder")
    args = parser.parse_args()
    folder = args.game / "DATA"
    sprites = list(read_sheet(folder, "Terrain", terrain_ids()))
    sprites.extend(read_sheet(folder, "General", GENERAL))
    sprites.extend(read_overlays(folder))
    width, height, rows, rects = pack(sprites)
    encoded = base64.b64encode(png(width, height, rows)).decode("ascii")
    atlas = {"src": "data:image/png;base64," + encoded, "rects": rects}
    OUTPUT.mkdir(parents=True, exist_ok=True)
    file = OUTPUT / "atlas.js"
    file.write_text("const ATLAS=" + json.dumps(atlas, separators=(",", ":")) + ";\n", encoding="ascii")
    print(f"{file.name}: {len(rects)} sprites, {width}x{height}, {file.stat().st_size:,} bytes")


if __name__ == "__main__":
    main()
