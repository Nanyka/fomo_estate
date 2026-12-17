#!/usr/bin/env python3
"""Import the supplied buyers, horses, stall keepers and post workers."""
import argparse
import base64
import json
from pathlib import Path

import atlas
import safetyart
import walkers


# Role, zero-based sequence, first sprite, frames, facings, source sheet, title.
WALKERS = (
    ('horseVendor', 14, 1129, 12, 8, 5, 'HorseTrainer'),
    ('armsVendor', 32, 2105, 12, 8, 13, 'ArmsVendor'),
    ('horse', 95, 5001, 12, 8, 28, 'Horse'),
    ('horseIdle', 96, 5097, 8, 1, 28, 'Horse'),
    ('oilVendor', 99, 5297, 12, 8, 29, 'OilVendor'),
)
SHOWS = (
    ('post', 2, 43, 39, 1, 2, 'SnD_TradeOfficeWorker'),
    ('postTrade', 3, 82, 20, 1, 2, 'SnD_TradeOfficeWorker'),
    ('stable', 67, 2097, 8, 1, 30, 'Stable'),
    ('horse', 82, 2663, 16, 1, 41, 'SnD_HorseVendor'),
    ('oil', 83, 2679, 40, 1, 42, 'SnD_OilVendor'),
    ('arms', 84, 2719, 40, 1, 43, 'SnD_ArmsVendor'),
)


def extract(folder):
    main, ambient = [safetyart.read(folder, name) for name in ('SprMain', 'SprAmbient')]
    sprites, roles, cycles, anchors, contacts = [], {}, [], {}, {}
    shows = {}
    for role, *args in WALKERS:
        first = safetyart.sequence(main, *args)
        frames, facings = args[2:4]
        variant = roles[role] = len(cycles)
        cycles.append(frames)
        contacts[role] = []
        for direction in range(8):
            facing = (direction - 1) % facings
            sx = sy = count = 0
            for frame in range(frames):
                w, h, ax, ay, rgb = walkers.decode(*main[:2], first+frame*facings+facing)
                key = f'{variant}:{direction}:{frame}'
                anchors[key] = (ax, ay)
                sprites.append((key, w, h, rgb))
                for i in range(w*h):
                    if rgb[3*i:3*i+3] == walkers.SHADOW:
                        sx += i%w-ax
                        sy += i//w-ay
                        count += 1
            if not count:
                raise ValueError(f'Missing contact pixels for {role}')
            contacts[role].append((round(sx/count), round(sy/count)))
    for role, *args in SHOWS:
        first = safetyart.sequence(ambient, *args)
        shows[role] = {}
        for frame in range(args[2]):
            w, h, ax, ay, rgb = walkers.decode(*ambient[:2], first+frame)
            key = f'{role}:{frame}'
            shows[role][key] = ax, ay
            sprites.append((key, w, h, rgb))
    w, h, rows, rects = atlas.pack(sprites)
    return dict(src='data:image/png;base64,' + base64.b64encode(walkers.rgba_png(w,h,rows)).decode('ascii'),
                roles=roles, cycles=cycles, contacts=contacts, directions=walkers.FACINGS,
                rects={k:rects[k]+pivot for k,pivot in anchors.items()},
                shows={role:[rects[k]+pivot for k,pivot in poses.items()] for role,poses in shows.items()})


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game', type=Path)
    data = extract(parser.parse_args().game/'DATA')
    out = Path(__file__).resolve().parents[1]/'data'/'marketwalk.js'
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text('const MARKETWALK=' + json.dumps(data, separators=(',', ':')) + ';\n', encoding='ascii')
    print(f'{out.name} · {len(data["rects"])} directed poses · {sum(map(len,data["shows"].values()))} stationary poses')
