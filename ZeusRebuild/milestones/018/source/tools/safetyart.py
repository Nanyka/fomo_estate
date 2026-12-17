#!/usr/bin/env python3
"""Read native health and safety SG3 graphics from the supplied local game."""
import argparse
import base64
import json
from pathlib import Path
import struct

import atlas
import interface
import walkers


# Zero-based SprMain group, first record, frames per facing, source sheet.
# Each gait has eight directions per frame. Native direction zero is NE.
GROUPS = (
    ('healer',           135,  7473, 12, 41, 'Healer'),
    ('watchman',          34,  2209, 12, 14, 'Watchman'),
    ('outlaw',           111,  6033, 12, 33, 'Outlaw'),
    ('plagued',          242, 12232, 12, 58, 'PlaguedWalker'),
    ('fireman',           11,   705, 12,  4, 'Superintendent'),
    ('firemanSpray',      13,   809, 40,  4, 'Superintendent'),
    ('watchmanAttack',    36,  2313,  8, 14, 'Watchman'),
    ('outlawAttack',     113,  6137,  8, 33, 'Outlaw'),
    ('healerTreat',      137,  7577, 16, 41, 'Healer'),
)


def read(folder, name):
    index = (folder / (name + '.sg3')).read_bytes()
    pixels = memoryview((folder / (name + '.555')).read_bytes())
    return index, pixels, struct.unpack_from('<300H', index, 80)


def sequence(sheet, group, expected, frames, directions, bitmap, title):
    index, _, starts = sheet
    first, end = starts[group:group+2]
    if (not index.startswith(title.encode('ascii') + b'\0', 680 + 200*bitmap)
            or (first, end-first) != (expected, frames*directions)
            or walkers.record(index, first)[5:7] != (frames, directions)):
        raise ValueError(f'Unexpected {title} sequence at group {group}')
    return first


def extract(folder):
    general, pixels, _ = read(folder, 'Zeus_General')
    sprites = list(atlas.read_sheet(folder, 'General', [1062, 1139]))
    if [r[:3] for r in sprites] != [('G1062', 238, 137), ('G1139', 118, 108)]:
        raise ValueError('Different Infirmary or Watchpost base')
    # Zeus_General stores offsets from the top left of each base. The 12
    # Infirmary frames show the treatment room. The ten Watchpost rectangles
    # at G1140 are green development labels. The actual guards use SprAmbient.
    if struct.unpack_from('<H2xhh', general, 40680+1062*64+30) != (12, 79, 43):
        raise ValueError('Different Infirmary room registration')
    for n in range(1063, 1075):
        pos = 40680+n*64
        _, w, h, rgb = interface.unpack(general[pos:pos+64], pixels, n)
        if (w, h) != (79, 62):
            raise ValueError(f'Unexpected Infirmary room dimensions in G{n}')
        sprites.append((f'G{n}', w, h, rgb))

    actors = read(folder, 'SprMain')
    anchors, roles, cycles, contacts = {}, {}, [], {}
    for variant, (role, group, expected, frames, bitmap, title) in enumerate(GROUPS):
        first = sequence(actors, group, expected, frames, 8, bitmap, title)
        roles[role] = variant
        cycles.append(frames)
        # Match the existing road renderer. A single contact centroid per
        # direction avoids shifting the walker with each change in crop.
        contacts[role] = []
        for direction in range(8):
            sx = sy = count = 0
            for frame in range(frames):
                number = first + frame*8 + (direction-1)%8
                w, h, ax, ay, rgb = walkers.decode(*actors[:2], number)
                key = f'{variant}:{direction}:{frame}'
                anchors[key] = (ax, ay)
                sprites.append((key, w, h, rgb))
                for i in range(w*h):
                    if rgb[i*3:i*3+3] == walkers.SHADOW:
                        sx += i%w-ax
                        sy += i//w-ay
                        count += 1
            if count == 0:
                raise ValueError(f'Missing contact shadow for {role}, facing {direction}')
            contacts[role].append((round(sx/count), round(sy/count)))

    # Destruction group 39 is the green cloud at diseased plots. The five
    # fire variants occupy groups 4–8. All six have separate opacity streams.
    masks = {}
    def activity(sheet, group, first, count, bitmap, title, alpha=False):
        sequence(sheet, group, first, count, 1, bitmap, title)
        poses = []
        for n in range(first, first+count):
            w, h, ax, ay, rgb, *mask = walkers.decode(*sheet[:2], n, alpha)
            key = f'{title}:{n}'
            sprites.append((key, w, h, rgb))
            poses.append((key, (ax, ay)))
            if alpha:
                masks[key] = (rgb, mask[0])
        return poses

    # A single cropped sprite contains the sentry and the ground patrol.
    watch = activity(read(folder, 'SprAmbient'), 89, 2958, 53, 46, 'Adm_WatchPost')
    effects = read(folder, 'destruction')
    flames = [activity(effects, g, n, frames, g, f'fire{g-3}', True)
              for g, n, frames in [(4,37,26), (5,63,26), (6,89,26), (7,115,18), (8,133,24)]]
    stench = activity(effects, 39, 1085, 18, 20, 'Stench', True)
    width, height, rows, rects = atlas.pack(sprites)
    layers = {}
    for key, layer in masks.items():
        if layers.setdefault(rects[key], layer) != layer:
            raise ValueError('Inconsistent opacity planes in ' + key)
    png = walkers.rgba_png(width, height, rows, ((r,*layer) for r,layer in layers.items()))
    def poses(frames):
        return [rects[k]+pivot for k,pivot in frames]
    fires = list(map(poses, flames))
    return {
        'src': 'data:image/png;base64,' + base64.b64encode(png).decode('ascii'),
        'roles': roles, 'cycles': cycles, 'contacts': contacts, 'directions': walkers.FACINGS,
        'rects': {k: rects[k]+anchors.get(k, ()) for k in rects if k in anchors or k.startswith('G')},
        'shows': {'watch': poses(watch)},
        'fire': fires[0], 'fires': fires, 'stench': poses(stench),
    }


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game', type=Path)
    data = extract(parser.parse_args().game / 'DATA')
    file = Path(__file__).resolve().parents[1] / 'data' / 'safetyart.js'
    file.parent.mkdir(parents=True, exist_ok=True)
    file.write_text('const SAFETYART=' + json.dumps(data, separators=(',', ':')) + ';\n', encoding='ascii')
    print(f'{file.name}: Infirmary, Watchpost, {8*sum(data["cycles"])} walker poses, '
          f'{sum(map(len, data["fires"]))} fire and {len(data["stench"])} disease frames, '
          f'{file.stat().st_size:,} bytes')
