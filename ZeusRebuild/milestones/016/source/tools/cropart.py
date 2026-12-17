#!/usr/bin/env python3
"""Extract husbandry buildings, crops, resource markers and coastal work from local SG3 files."""
import argparse
import base64
import json
from pathlib import Path
import struct

import atlas
import interface
import safetyart
import walkers


# Each entry is (zero-based group, native X, native Y) in order of water
# edge NE, SE, SW, NW. Dock activity is registered to the western tile's
# upper corner, while the browser draws relative to the whole building.
FISH_IDLE = ((69, 62, 7), (69, 65, 31), (69, 45, 33), (69, 54, 4))
QUAY_IDLE = ((69, 65, -1), (69, 72, 23), (69, 48, 20), (69, 48, 4))
FISH_BUILD = ((33, 74, 19), (32, 47, 14), (33, 52, 7), (32, 71, 3))
FISH_UNLOAD = ((28, 78, -3), (30, 72, 13), (29, 41, 14), (27, 45, 0))
QUAY_UNLOAD = ((23, 61, 20), (25, 61, 32), (24, 44, 25), (22, 64, 14))


def extract(folder):
    general, pixels, starts = safetyart.read(folder, 'Zeus_General')
    groups = {60: 497, 58: 503, 24: 509, 50: 510, 96: 516, 55: 522,
              118: 528, 53: 544, 115: 548, 100: 552, 13: 587, 106: 813}
    if any(starts[group] != first for group, first in groups.items()):
        raise ValueError('Different husbandry or storage groups in Zeus_General')

    # Six stages each for olives and grapes, farmstead, Hunt, Fishery,
    # Urchin Quay and Carding Shed, then Growers’ Lodge. The existing base
    # atlas already carries the urchin, fish, olive, marble and fleece bays.
    bases = [*range(497, 510), 528, *range(544, 553), 587,
             *range(821, 841), *range(853, 857), *range(877, 885)]
    sprites = list(atlas.read_sheet(folder, 'General', bases))
    heights = {name: h for name, w, h, rgb in sprites}
    if len(heights) != len(bases):
        raise ValueError('Missing husbandry buildings or bays')
    for key, w, _, _ in sprites:
        n = int(key[1:])
        if w != (178 if n == 509 else 118 if 528 <= n <= 587 else 58):
            raise ValueError(f'Unexpected footprint for {key}')

    def frame(n):
        pos = 40680 + n*64
        _, w, h, rgb = interface.unpack(general[pos:pos+64], pixels, n)
        sprites.append((f'G{n}', w, h, rgb))

    # The five field tiles use a shared bank of six transparent stages
    # per crop, wheat first, then carrots and onions.
    for n in range(510, 528):
        frame(n)
    activity = {}
    for base, expected in ((528, 15), (552, 12), (587, 10)):
        count, x, y = struct.unpack_from('<H2xhh', general, 40680 + base*64 + 30)
        if count != expected:
            raise ValueError(f'Unexpected activity count on G{base}')
        activity[f'G{base}'] = (base + 1, count, x, y)
        for n in range(base + 1, base + count + 1):
            frame(n)

    ambient = safetyart.read(folder, 'SprAmbient')
    poses = {}

    def sequence(group, first, count, bitmap, title, facings=1):
        safetyart.sequence(ambient, group, first, count, facings, bitmap, title)
        for facing in range(facings):
            if facings == 8 and facing % 2:
                continue
            frames = []
            for n in range(first + facing, first + count*facings, facings):
                w, h, ax, ay, rgb = walkers.decode(*ambient[:2], n)
                key = f'A{n}'
                sprites.append((key, w, h, rgb))
                frames.append((key, ax, ay))
            poses[group, facing] = frames

    sequence(15, 453, 40, 8, 'Fish_Jumping')
    sequence(91, 3035, 16, 48, 'UrchinLocator')
    sequence(69, 2117, 12, 32, 'Dockdude', 8)
    for i in range(4):
        sequence(22+i, 680 + i*50, 50, 13, 'UrchinUnload')
        sequence(27+i, 890 + i*20, 20, 15, 'FisheryUnload')
    for i in range(2):
        sequence(32+i, 982 + i*10, 10, 17, 'BoatBuilder')

    width, height, rows, rects = atlas.pack(sprites)
    png = walkers.rgba_png(width, height, rows)

    def marker(group):
        return [rects[key] + (ax, ay) for key, ax, ay in poses[group, 0]]

    def dock(first, table):
        result = {}
        for direction, (group, x, y) in enumerate(table):
            base = f'G{first+direction}'
            facing = 2*direction if group == 69 else 0
            result[base] = [rects[key] + (x-ax, heights[base]-45+y-ay)
                            for key, ax, ay in poses[group, facing]]
        return result

    return {
        'src': 'data:image/png;base64,' + base64.b64encode(png).decode('ascii'),
        'rects': {k: rect for k, rect in rects.items() if k.startswith('G')},
        'activity': activity,
        'shows': {'fish': marker(15), 'urchin': marker(91)},
        'idle': {**dock(544, FISH_IDLE), **dock(548, QUAY_IDLE)},
        'build': dock(544, FISH_BUILD),
        'unload': {**dock(544, FISH_UNLOAD), **dock(548, QUAY_UNLOAD)},
    }


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game', type=Path)
    data = extract(parser.parse_args().game / 'DATA')
    file = Path(__file__).resolve().parents[1] / 'data' / 'cropart.js'
    file.parent.mkdir(parents=True, exist_ok=True)
    file.write_text('const CROPART=' + json.dumps(data, separators=(',', ':')) + ';\n', encoding='ascii')
    print(f'{file.name}: {len(data["rects"])} building, crop and bay frames, '
          f'{sum(len(v) for k in ("shows", "idle", "build", "unload") for v in data[k].values())} '
          f'coastal poses, {file.stat().st_size:,} bytes')
