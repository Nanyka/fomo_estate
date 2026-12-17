#!/usr/bin/env python3
"""Build a self-contained atlas of husbandry actors from the supplied local game."""
import argparse
import base64
import json
from pathlib import Path

import atlas
import safetyart
import walkers


# Each source sheet names one actor. The entries are the zero-based sequence,
# first sprite record, frame count and number of facings, in source order.
MAIN = (
    (19, 'Sheep', (
        ('sheep', 64, 3183, 12, 8),
        ('sheepIdle', 66, 3287, 8, 8),
    )),
    (20, 'Shepherd', (
        ('shepherd', 68, 3415, 12, 8),
        ('shepherdWork', 70, 3519, 12, 1),  # includes the sheep
        ('shepherdLoaded', 71, 3531, 12, 8),
    )),
    (31, 'Grower', (
        ('grower', 103, 5505, 12, 8),
        ('growerWork', 105, 5609, 10, 8),
        ('growerPick', 106, 5689, 10, 8),
        ('growerLoaded', 107, 5769, 10, 8),
        ('growerShake', 108, 5849, 10, 8),
    )),
    (43, 'SheepEmpty', (
        ('sheepEmpty', 141, 7873, 12, 8),
        ('sheepEmptyIdle', 143, 7977, 8, 8),
    )),
    # These are load levels. Match the payload to the General inventory
    # icons, including wheat sheaves (G942) and the red olive jar (G947).
    (45, 'Cart', (
        ('urchinCart', 152, 8436, 3, 8),
        ('meatCart', 154, 8484, 3, 8),
        ('carrotsCart', 156, 8532, 3, 8),
        ('onionsCart', 157, 8556, 3, 8),
        ('wheatCart', 158, 8580, 3, 8),
        ('grapesCart', 160, 8620, 3, 8),
        ('olivesCart', 161, 8644, 3, 8),
        ('wineCart', 165, 8716, 2, 8),
    )),
    (47, 'UrchinCollector', (
        ('urchinCollector', 199, 9508, 12, 8),
        ('urchinWork', 200, 9604, 12, 8),  # dive
        ('urchinWork', 201, 9700, 12, 8),  # underwater
        ('urchinWork', 202, 9796, 16, 8),  # surface
        ('urchinLoaded', 203, 9924, 12, 8),
    )),
    (48, 'Boar', (
        ('boar', 206, 10124, 12, 8),
        ('boarDeath', 207, 10220, 8, 1),
        ('boarAttack', 208, 10228, 8, 8),
        ('boarIdle', 209, 10292, 8, 8),
    )),
    (52, 'FishingBoat', (
        ('boat', 218, 10796, 4, 16),
        ('boatFish', 219, 10860, 10, 8),
        ('boatIdle', 220, 10940, 1, 8),
    )),
    (56, 'BoarHunter', (
        ('hunter', 235, 11820, 12, 8),
        ('hunterDeath', 236, 11916, 8, 1),
        ('hunterAttack', 237, 11924, 12, 8),
        ('hunterWork', 238, 12020, 12, 1),  # includes the boar
        ('hunterLoaded', 239, 12032, 12, 8),
    )),
)
AMBIENT = (
    (8, 'Fish_Jumping', (('fishJump', 15, 453, 40, 1),)),
    (48, 'UrchinLocator', (('urchinSpot', 91, 3035, 16, 1),)),
)

# Water effects and unshorn sheep lack road-contact masks. The swimmer's
# ripples and the fishing boat's net move separately from their pivots.
# Use one approximate waterline per family across each change of action.
OFFSETS = {
    'sheep': -8, 'sheepIdle': -8, 'fishJump': 0, 'urchinSpot': -27,
    'urchinCollector': -8, 'urchinWork': -8, 'urchinLoaded': -8,
    'boat': -19, 'boatFish': -19, 'boatIdle': -19,
}


def extract(folder):
    sprites, roles, cycles, anchors, contacts = [], {}, [], {}, {}
    for archive, sheets in [('SprMain', MAIN), ('SprAmbient', AMBIENT)]:
        sheet = safetyart.read(folder, archive)
        for bitmap, name, sequences in sheets:
            for role, group, first, frames, facings in sequences:
                safetyart.sequence(sheet, group, first, frames, facings, bitmap, name)
                if role not in roles:
                    roles[role] = len(cycles)
                    cycles.append(0)
                variant = roles[role]
                contacts[role] = []
                for direction in range(8):
                    # The 8-way walks begin at NE. The 16-way craft starts
                    # at NNE. Use matching headings for the same map path.
                    facing = (direction * (facings // 8) - 1) % facings
                    sx = sy = count = 0
                    for frame in range(frames):
                        record = first + frame * facings + facing
                        w, h, ax, ay, rgb = walkers.decode(*sheet[:2], record)
                        key = f'{variant}:{direction}:{cycles[variant] + frame}'
                        anchors[key] = (ax, ay)
                        sprites.append((key, w, h, rgb))
                        if role in OFFSETS:
                            continue
                        for i in range(w * h):
                            if rgb[3*i:3*i+3] == walkers.SHADOW:
                                sx += i % w - ax
                                sy += i // w - ay
                                count += 1
                    if role in OFFSETS:
                        contact = (0, OFFSETS[role])
                    elif count:
                        contact = (round(sx / count), round(sy / count))
                    else:
                        raise ValueError(f'No contact pixels in {role} facing {direction}')
                    contacts[role].append(contact)
                cycles[variant] += frames

    # atlas.pack reuses identical rectangles for single-facing activities.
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
    file = Path(__file__).resolve().parents[1] / 'data' / 'farmwalk.js'
    file.parent.mkdir(parents=True, exist_ok=True)
    file.write_text('const FARMWALK=' + json.dumps(data, separators=(',', ':')) + ';\n', encoding='ascii')
    print(f'{file.name}: {len(data["roles"])} husbandry actions, {len(data["rects"])} poses, '
          f'{file.stat().st_size:,} bytes')
