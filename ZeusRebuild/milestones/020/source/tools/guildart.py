#!/usr/bin/env python3
"""Read the supplied Hermes sanctuary plan and the component graphics for its guild exercise."""
import argparse
import base64
import collections
import json
from pathlib import Path
import re

import atlas
import safetyart
import walkers


# Construction codes in the supplied Hermes model. The two small bronzes
# and the large statue are distinct assets, all oriented toward the stairs.
COMPONENTS = {
    110: ('temple', 4, ['S201', 'S202', 'S203']),
    2: ('altar', 2, ['S1459']),
    58: ('floor', 1, ['S1450']),
    111: ('floor', 1, ['S1447']),
    55: ('floor', 1, ['S1447']),
    103: ('statue', 2, ['S204', 'S205']),
    49: ('sculpture', 1, ['S1441']),
}


def stairs(x, y):
    if y == 0:
        return 1483 if x == 0 else 1485 if x == 5 else 1484
    if y == 11:
        return 1489 if x == 0 else 1487 if x == 5 else 1488
    if x == 0:
        return 1490
    if x == 5:
        return 1486
    raise ValueError(f'Unexpected interior step at {x},{y}')


def plan(game):
    text = (game/'Model'/'Sanctuary_HERMES.txt').read_text('cp1252')
    records = re.findall(r'\{\s*(-?\d+)\s*,\s*(-?\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*\}', text)
    parts, occupied = [], set()
    for entry in records:
        x, y, code, elevation = map(int, entry)
        # Model coordinates begin at the top corner of the 4x4 temple.
        x += 1
        y += 1
        if code == 1000:
            kind, size, frames = 'stairs', 1, [f'S{stairs(x, y)}']
        else:
            kind, size, frames = COMPONENTS[code]
        if elevation != int(kind != 'stairs'):
            raise ValueError('Different Hermes platform height')
        for u in range(x, x+size):
            for v in range(y, y+size):
                if (u, v) in occupied:
                    raise ValueError('Overlapping sanctuary components')
                occupied.add((u, v))
        parts.append(dict(x=x, y=y, size=size, kind=kind, frames=frames, fire=code == 111))
    if occupied != {(x, y) for y in range(12) for x in range(6)}:
        raise ValueError('Expected the 6 x 12 Hermes site')
    if collections.Counter(p['kind'] for p in parts) != dict(stairs=32, floor=14, temple=1, statue=1, altar=1, sculpture=2):
        raise ValueError('Different Hermes component counts')
    return parts


def firepots(folder, sprites):
    # The Hermes model uses type 111 on four tiles. The sanctuary model
    # legend for Atlas identifies this shared code as FIREPOT_TILE0.
    # Place the animated brazier over the raised floor using its shadow
    # centroid, preserving a single standard isometric anchor per frame.
    ambient = safetyart.read(folder, 'SprAmbient')
    safetyart.sequence(ambient, 68, 2105, 12, 1, 31, 'Rel_SanctuaryFire')
    _, _, _, floor = next(atlas.read_sheet(folder, 'General', [1447]))
    keys = []
    for n in range(2105, 2117):
        w, h, ax, ay, rgb = walkers.decode(*ambient[:2], n)
        pixels = bytearray(atlas.TRANSPARENT*58*30 + floor + atlas.TRANSPARENT*58*30)
        for i in range(w*h):
            color = rgb[i*3:i*3+3]
            if color == atlas.TRANSPARENT:
                continue
            x, y = 30-ax+i%w, 59-ay+i//w
            if not (0 <= x < 58 and 0 <= y < 90):
                raise ValueError(f'Firepot outside template in {n}')
            pos = (y*58+x)*3
            if color == walkers.SHADOW:
                color = bytes(c//2 for c in pixels[pos:pos+3])
            pixels[pos:pos+3] = color
        keys.append(f'S{n}')
        sprites.append((keys[-1], 58, 90, bytes(pixels)))
    return keys


def extract(game):
    folder = game/'DATA'
    parts = plan(game)
    sprites = []

    def sprite(sheet, number, label=None, raised=False):
        _, w, h, pixels = next(atlas.read_sheet(folder, sheet, [number]))
        # The renderer anchors sprites at the bottom of their tile. An
        # empty strip lifts the interior to the elevation of the marble steps.
        if raised:
            pixels += atlas.TRANSPARENT * (30*w)
            h += 30
        sprites.append((f'S{label or number}', w, h, pixels))

    for step in (1483, 1484, 1485, 1486, 1487, 1488, 1489, 1490):
        sprite('Terrain', step)
    sprite('General', 1453)
    for n in (1441, 1447, 1450, 1459):
        sprite('General', n, raised=True)
    for phase in range(1, 4):
        sprite('Sanctuary'+str(phase), 201, 200+phase, True)
    sprite('statcon1', 201, 204, True)
    sprite('God11', 203, 205, True)
    fire = firepots(folder, sprites)
    w, h, rows, rects = atlas.pack(sprites)
    for p in parts:
        for key in p['frames']:
            if rects[key][2] != 60*p['size']-2:
                raise ValueError(f'Wrong footprint for {key}')
    src = 'data:image/png;base64,' + base64.b64encode(walkers.rgba_png(w, h, rows)).decode('ascii')
    return dict(src=src, rects=rects, width=6, height=12, base='S1453', floor='S1447', fire=fire, parts=parts)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game', type=Path)
    data = extract(parser.parse_args().game)
    file = Path(__file__).resolve().parents[1] / 'data' / 'guildart.js'
    file.parent.mkdir(parents=True, exist_ok=True)
    file.write_text('const GUILDART=' + json.dumps(data, separators=(',', ':')) + ';\n', encoding='ascii')
    print(f'{file.name}: {len(data["parts"])} site components, {len(data["rects"])} frames, '
          f'{file.stat().st_size:,} bytes')
