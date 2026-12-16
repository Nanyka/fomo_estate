#!/usr/bin/env python3
"""Extract walking and building animations from the supplied SprMain and SprAmbient pairs."""
import argparse
import base64
import json
from pathlib import Path
import struct
import zlib

import atlas


# SprMain.sg3 has a 300-entry sequence table and 72-byte sprite records.
# Groups are indexed from zero. Each walking pose contains eight facings.
# Key, sheet name, group, first record, poses per facing. Cart
# groups encode payload size rather than a gait. Each variant keeps
# the registration point stored in the source, including mirrored frames.
GROUPS = (
    ("immigrant", "Immigrant", 26, 1793, 12),
    ("companion", "Immigrant_2", 73, 3637, 12),
    ("peddler", "Peddler", 0, 1, 12),
    ("foodVendor", "FoodVendor", 47, 2887, 12),
    ("assistant", "VendorsAssistant", 16, 1233, 12),
    ("water", "WaterBearer", 123, 6737, 12),
    ("cartPusher", "CartPusher", 90, 4729, 12),
    ("cheeseCart", "Cart", 155, 8508, 3),
    ("emptyCart", "Cart", 151, 8428, 1),
    ("goat", "Goat", 225, 11228, 12),
    ("goatIdle", "Goat", 228, 11396, 8),
    ("maintenance", "Superintendent", 10, 609, 12),
    ("goatherd", "Goatherd", 37, 2377, 12),
    ("goatherdLoaded", "Goatherd", 40, 2489, 12),
    ("philosopher", "Philosopher", 240, 12128, 12),
    ("actor", "Actor", 2, 105, 12),
    ("merchant", "Trader", 109, 5929, 12),
    ("donkey", "TradeDonkey", 18, 529, 12),
    ("wheatCart", "Cart", 152, 8436, 3),
    ("fishCart", "Cart", 153, 8460, 3),
    ("fleeceCart", "Cart", 162, 8668, 2),
    ("fleeceVendor", "FleeceVendor", 28, 1897, 12),
    ("wineVendor", "WineVendor", 101, 5401, 12),
    ("wineCart", "Cart", 161, 8644, 3),
)
# Key, source sheet number, sheet name, sequence number, first frame, count.
# All of these actors stay at one building and have a single facing.
SHOWS = (
    ("theatre", 12, "Cul_TheaterShow", 21, 656, 24),
    ("store", 5, "SnD_StoreOfficeWorker", 9, 269, 24),
    ("wine", 7, "SnD_WineVendor", 14, 429, 24),
    ("fleece", 39, "SnD_FleeceVendor", 80, 2639, 12),
    ("food", 40, "SnD_FoodVendor", 81, 2651, 12),
)
FACINGS = ("N", "NE", "E", "SE", "S", "SW", "W", "NW")
SHADOW = atlas.RGB[0x7C00]


def record(index, number):
    # Pixel offset and length, relative mirror reference, cropped size,
    # animation length, facings, and the original frame's registration point.
    return struct.unpack_from("<II8xiHH6xHHhh", index, 40680 + number * 72)


def decode(index, pixels, number):
    offset, length, mirror, width, height, _, _, ax, ay = record(index, number)
    if mirror:
        # Mirrored frames carry their own anchor. Only borrow the source pixels.
        if mirror >= 0 or number + mirror < 1:
            raise ValueError(f"Bad mirror reference in frame {number}")
        offset, length, ref, w, h, *_ = record(index, number + mirror)
        if ref or (width, height) != (w, h):
            raise ValueError(f"Mismatched mirror source for frame {number}")
    if not (0 < width <= 256 and 0 < height <= 256 and 0 < length <= len(pixels) - offset):
        raise ValueError(f"Bad sprite bounds in frame {number}")
    data = pixels[offset:offset + length]
    out = bytearray(atlas.TRANSPARENT * width * height)
    x = y = pos = 0
    while pos < length:
        count = data[pos]
        pos += 1
        skip = count == 255
        if skip:
            if pos == length:
                raise ValueError(f"Missing skip length in frame {number}")
            count = data[pos]
            pos += 1
        if x + count > width or y >= height:
            raise ValueError(f"Run outside frame {number}")
        if not skip:
            end = pos + 2 * count
            if end > length:
                raise ValueError(f"Truncated pixels in frame {number}")
            for j, (word,) in enumerate(struct.iter_unpack("<H", data[pos:end])):
                col = width - 1 - x - j if mirror else x + j
                start = 3 * (y * width + col)
                out[start:start + 3] = atlas.RGB[word & 0x7FFF]
            pos = end
        x += count
        if x == width:
            x = 0
            y += 1
    if y != height or x:
        raise ValueError(f"Incomplete frame {number}")
    return width, height, ax, ay, bytes(out)


def rgba_png(width, height, rows):
    """Preserve transparent runs and map the pure red shadow mask to translucent black."""
    raw = bytearray()
    for y in range(height):
        raw.append(0)
        start = (1 + width * 3) * y + 1
        for offset in range(start, start + width * 3, 3):
            pixel = rows[offset:offset + 3]
            if pixel == atlas.TRANSPARENT:
                raw.extend(b"\0\0\0\0")
            elif pixel == SHADOW:
                raw.extend(b"\0\0\0\x80")
            else:
                raw.extend(pixel)
                raw.append(255)

    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data))

    return b"".join((
        b"\x89PNG\r\n\x1a\n",
        chunk(b"IHDR", struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0)),
        chunk(b"IDAT", zlib.compress(raw, 9)),
        chunk(b"IEND", b""),
    ))


def extract(folder):
    def read_pair(name):
        index = (folder / (name + ".sg3")).read_bytes()
        pixels = memoryview((folder / (name + ".555")).read_bytes())
        return index, pixels, struct.unpack_from("<300H", index, 80)
    main = read_pair("SprMain")
    ambient, ambient_pixels, groups = other = read_pair("SprAmbient")
    sprites, anchors, cycles = [], {}, []
    roles = {}
    contacts = {}
    for variant, (role, name, group, expected, poses) in enumerate(GROUPS):
        index, pixels, starts = other if role == "donkey" else main
        names = {index[pos:pos + 64].split(b"\0", 1)[0] for pos in range(680, 40680, 200)}
        roles[role] = variant
        first = starts[group]
        if first != expected or name.encode() not in names:
            raise ValueError(f"Unexpected sprite archive version for {name}")
        frames, directions = record(index, first)[5:7]
        if (frames, directions) != (poses, 8) or starts[group + 1] - first != frames * directions:
            raise ValueError(f"Unexpected walk cycle for {name}")
        cycles.append(frames)
        # One contact per facing across the entire stride. Crops vary per
        # pose, so accumulate the shadow relative to each native pivot.
        sums = [[0, 0, 0] for _ in range(directions)]
        for frame in range(frames):
            for direction in range(directions):
                # Screen order clockwise from north. SprMain starts at northeast.
                number = first + frame * directions + (direction - 1) % directions
                w, h, ax, ay, rgb = decode(index, pixels, number)
                key = f"{variant}:{direction}:{frame}"
                sprites.append((key, w, h, rgb))
                anchors[key] = (ax, ay)
                total = sums[direction]
                for i in range(w * h):
                    if rgb[3*i:3*i+3] == SHADOW:
                        total[0] += i % w - ax
                        total[1] += i // w - ay
                        total[2] += 1
        # Goats have no shadow in SprMain. The original pasture capture
        # places their pivot ten pixels below the tile center.
        contacts[role] = []
        for x, y, count in sums:
            if not count and role not in ('goat', 'goatIdle'):
                raise ValueError(f'No contact pixels for {role}')
            contacts[role].append([round(x/count), round(y/count)] if count else [0, -10])
    # Native NE registration measured in the three-family recording.
    # A companion follows 11 steps behind (22 px left, 11 px down).
    # In 115-city the merchant and both donkeys use an 11 px anchor.
    for role, drop in [('immigrant', 18), ('companion', 11), ('merchant', 11), ('donkey', 11)]:
        contacts[role][FACINGS.index("NE")] = [0, -drop]
    # The Minotaur uses a dedicated SG3 with four groups of 20 poses.
    # The saved type 68 is walking in group zero in both later saves.
    monster, pixels, starts = read_pair("zeus_minotaur")
    if starts[:4] != (1, 161, 321, 481) or record(monster, 1)[5:7] != (20, 8):
        raise ValueError("Unexpected Minotaur sprite table")
    beast = []
    for frame in range(20):
        poses = []
        for facing in range(8):
            number = 1 + frame * 8 + (facing - 1) % 8
            w, h, ax, ay, rgb = decode(monster, pixels, number)
            key = f"minotaur:{frame}:{facing}"
            sprites.append((key, w, h, rgb))
            poses.append((key, (ax, ay)))
        beast.append(poses)
    # Cropped poses each have their own registration point.
    shows = {}
    for kind, sheet, name, group, expected, count in SHOWS:
        first, end = groups[group:group + 2]
        if (not ambient.startswith(name.encode("ascii") + b"\0", 680 + 200 * sheet)
                or (first, end - first) != (expected, count)
                or record(ambient, first)[5:7] != (count, 1)):
            raise ValueError(f"Unexpected SprAmbient sequence for {name}")
        frames = shows[kind] = {}
        for number in range(first, end):
            w, h, ax, ay, rgb = decode(ambient, ambient_pixels, number)
            key = f"{kind}:{number - first}"
            sprites.append((key, w, h, rgb))
            frames[key] = (ax, ay)

    width, height, rows, rects = atlas.pack(sprites)
    encoded = base64.b64encode(rgba_png(width, height, rows)).decode("ascii")
    return {
        "src": "data:image/png;base64," + encoded,
        "cycles": cycles,
        "roles": roles,
        "contacts": contacts,
        "directions": FACINGS,
        "minotaur": [[rects[key] + anchor for key, anchor in poses] for poses in beast],
        "rects": {k: rects[k] + anchor for k, anchor in anchors.items()},
        "shows": {kind: [rects[k] + anchor for k, anchor in frames.items()]
                  for kind, frames in shows.items()},
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("game", type=Path, help="directory containing the supplied DATA folder")
    args = parser.parse_args()
    walkers = extract(args.game / "DATA")
    atlas.OUTPUT.mkdir(parents=True, exist_ok=True)
    file = atlas.OUTPUT / "walkers.js"
    file.write_text("const WALKERS=" + json.dumps(walkers, separators=(",", ":")) + ";\n", encoding="ascii")
    print(f"{file.name}: {len(walkers['rects'])} walking frames, "
          f"{sum(map(len, walkers['shows'].values()))} building frames, {file.stat().st_size:,} bytes")


if __name__ == "__main__":
    main()
