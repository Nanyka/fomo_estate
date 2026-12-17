#!/usr/bin/env python3
"""Read the supplied industrial buildings, activity frames, warnings and raw material tiles."""
import argparse
import base64
import json
from pathlib import Path
import struct

import atlas
import interface
import safetyart
import terrain


# Zero-based General sequence, first frame and number of activity frames.
BUILDINGS = {
    'timber': (49, 598, 10),
    'masonry': (25, 609, 0),
    'mint': (23, 618, 10),
    'foundry': (21, 633, 12),
    'guild': (20, 646, 10),
    'press': (19, 657, 12),
    'winery': (80, 670, 12),
    'studio': (121, 683, 35),
    'armory': (97, 740, 18),
}


def quarry(game):
    # The Athens opening has no marble. Read a complete white-marble
    # patch from a supplied tutorial, preserving both edge and center art.
    source = terrain.landscape((game / 'Adventures' / 'bigcity.pak').read_bytes())
    cells = [x + 228*y for y in range(113, 119) for x in range(138, 144)]
    if not all(source['flags'][i] == 0x20000 and source['size'][i] == 1 for i in cells):
        raise ValueError('Different quarry layout in bigcity.pak')
    return [source['tiles'][i] for i in cells]


def extract(game):
    folder = game / 'DATA'
    index, pixels, starts = safetyart.read(folder, 'Zeus_General')
    # Planks and bronze, armor, and a single covered sculpture. G874
    # through G876 are unused. The marble, olive oil and wine bays are
    # already in the base and husbandry atlases.
    bases = [n for _, n, _ in BUILDINGS.values()] + [*range(841, 849), *range(869, 874)]
    sprites = list(atlas.read_sheet(folder, 'General', bases))
    if len(sprites) != len(bases) or any(
            w != (118 if int(k[1:]) < 800 else 58) for k, w, _, _ in sprites):
        raise ValueError('Unexpected industrial base or storage footprint')
    activity = {}
    frames = {}

    def add(n):
        pos = 40680 + 64*n
        _, w, h, rgb = interface.unpack(index[pos:pos+64], pixels, n)
        sprites.append((f'G{n}', w, h, rgb))

    for tool, (group, base, expected) in BUILDINGS.items():
        pos = 40680 + 64*base
        count, x, y = struct.unpack_from('<H2xhh', index, pos + 30)
        if starts[group] != base or count != expected:
            raise ValueError(f'Unexpected activity sequence on {tool}')
        key = frames[tool] = f'G{base}'
        if count:
            activity[key] = (base + 1, count, x, y, index[pos + 58])
            for n in range(base + 1, base + 1 + count):
                add(n)
    # Masonry has a separate eight-stage block. The warning badges
    # follow the bit order of Zeus_Text group 66, entries 5 to 16.
    for n in [*range(610, 618), *range(959, 971)]:
        add(n)
    marble = quarry(game)
    tiles = {*range(548, 562), *range(563, 577), *range(1179, 1211), *marble}
    landscape = list(atlas.read_sheet(folder, 'Terrain', sorted(tiles)))
    if len(landscape) != len(tiles):
        raise ValueError('Missing ore, marble or forest frames')
    sprites.extend(landscape)
    w, h, rows, rects = atlas.pack(sprites)
    return {
        'src': 'data:image/png;base64,' + base64.b64encode(atlas.png(w, h, rows)).decode('ascii'),
        'rects': rects,
        'frames': frames,
        'activity': activity,
        'quarry': [f'T{n}' for n in marble],
    }


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game', type=Path)
    result = extract(parser.parse_args().game)
    out = Path(__file__).resolve().parents[1] / 'data' / 'industryart.js'
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text('const INDUSTRYART=' + json.dumps(result, separators=(',', ':')) + ';\n', encoding='ascii')
    print(f'{out.name}: {len(result["rects"])} frames, {len(result["frames"])} buildings, '
          f'{out.stat().st_size:,} bytes')
