#!/usr/bin/env python3
"""Read the supplied industrial worker and freight sequences into one local atlas."""
import argparse
import base64
import json
from pathlib import Path

import atlas
import safetyart
import walkers


# Sheet, name, then (role, zero-based sequence, first record, poses, facings).
# Validate both sheet names and the animation table before following offsets.
MAIN = (
    (2, 'Ox', (('ox', 4, 209, 12, 8),)),
    (7, 'SnD_OxLeader', (('oxLeader', 18, 1337, 12, 8),)),
    (9, 'Artisan', (
        ('artisan', 22, 1545, 12, 8),
        ('artisanWork', 24, 1649, 9, 8),
        ('artisanHammer', 25, 1721, 9, 8),
    )),
    (16, 'CopperMiner', (
        ('copperMiner', 42, 2595, 12, 8),
        ('copperMinerUnload', 44, 2699, 12, 1),
        ('copperMinerLoaded', 45, 2711, 12, 8),
        ('copperMinerWork', 46, 2807, 10, 8),
    )),
    # These are level-road carts. The second frame is the larger load.
    # The uncut block is a separate cart from the slabs for storage.
    (18, 'OxCart', (
        ('emptyOxCart', 49, 2991, 1, 8),
        ('woodCart', 50, 2999, 2, 8),
        ('marbleCart', 51, 3015, 2, 8),
        ('sculptureCart', 52, 3031, 1, 8),
        ('rawMarbleCart', 53, 3039, 2, 8),
    )),
    (22, 'SilverMiner', (
        ('silverMiner', 75, 3741, 12, 8),
        ('silverMinerUnload', 77, 3845, 12, 1),
        ('silverMinerLoaded', 78, 3857, 12, 8),
        ('silverMinerWork', 79, 3953, 10, 8),
    )),
    (24, 'WoodCutter', (
        ('woodcutter', 84, 4329, 12, 8),
        ('woodcutterWork', 86, 4433, 12, 8),
        ('woodcutterLoaded', 87, 4529, 12, 8),
    )),
    (45, 'Cart', (
        ('bronzeCart', 159, 8604, 2, 8),
        ('armorCart', 163, 8684, 2, 8),
        ('oilCart', 164, 8700, 2, 8),
    )),
    (53, 'Stonecutter', (
        ('stonecutter', 222, 11044, 12, 8),
        ('stonecutterWork', 224, 11148, 10, 8),
    )),
)

# The outbound woodcutter has no standard red shadow mask. On his return
# the log casts its own shadow. Keep his feet on the same tile in all three
# phases, using the estimated standing offset from the native pivot.
CONTACTS = dict.fromkeys(('woodcutter', 'woodcutterWork', 'woodcutterLoaded'), (0, -7))


def extract(folder):
    main = safetyart.read(folder, 'SprMain')
    sprites, roles, cycles, anchors, contacts = [], {}, [], {}, {}
    for bitmap, name, sequences in MAIN:
        for role, group, first, frames, facings in sequences:
            safetyart.sequence(main, group, first, frames, facings, bitmap, name)
            variant = roles[role] = len(cycles)
            cycles.append(frames)
            contacts[role] = []
            for direction in range(8):
                # Settlement directions begin at N. SprMain begins at NE.
                facing = (direction - 1) % facings
                sx = sy = count = 0
                for frame in range(frames):
                    number = first + frame * facings + facing
                    w, h, ax, ay, rgb = walkers.decode(*main[:2], number)
                    key = f'{variant}:{direction}:{frame}'
                    anchors[key] = (ax, ay)
                    sprites.append((key, w, h, rgb))
                    if role in CONTACTS:
                        continue
                    for i in range(w * h):
                        if rgb[3*i:3*i+3] == walkers.SHADOW:
                            sx += i % w - ax
                            sy += i // w - ay
                            count += 1
                if role in CONTACTS:
                    contact = CONTACTS[role]
                elif count:
                    contact = (round(sx / count), round(sy / count))
                else:
                    raise ValueError(f'No contact pixels in {role} facing {direction}')
                contacts[role].append(contact)
    w, h, rows, rects = atlas.pack(sprites)
    png = walkers.rgba_png(w, h, rows)
    return {
        'src': 'data:image/png;base64,' + base64.b64encode(png).decode('ascii'),
        'roles': roles, 'cycles': cycles, 'contacts': contacts, 'directions': walkers.FACINGS,
        'rects': {k: rects[k] + pivot for k, pivot in anchors.items()},
    }


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game', type=Path)
    data = extract(parser.parse_args().game / 'DATA')
    file = Path(__file__).resolve().parents[1] / 'data' / 'industrywalk.js'
    file.parent.mkdir(parents=True, exist_ok=True)
    file.write_text('const INDUSTRYWALK=' + json.dumps(data, separators=(',', ':')) + ';\n', encoding='ascii')
    print(f'{file.name}: {len(data["roles"])} industry actions, {len(data["rects"])} poses, '
          f'{file.stat().st_size:,} bytes')
