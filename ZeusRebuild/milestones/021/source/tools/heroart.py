#!/usr/bin/env python3
"""Read the Hall, Theseus and the falling Minotaur from the supplied SG3 pairs."""
import argparse
import base64
import json
from pathlib import Path
import struct

import atlas
import interface
import walkers


def extract(folder):
    # Zeus_Religion.bmp. The single 4x4 Hall uses a diamond footprint
    # and literal upper runs, just like the other Zeus_General buildings.
    general = (folder / 'Zeus_General.sg3').read_bytes()
    hall = struct.unpack_from('<H', general, 80 + 134 * 2)[0]
    if hall != 1460 or not general.startswith(b'Zeus_Religion.bmp\0', 680 + 14 * 200):
        raise ValueError('Different Hall of Heroes sheet')
    sprites = list(atlas.read_sheet(folder, 'General', [hall]))
    if len(sprites) != 1 or sprites[0][:3] != ('G1460', 238, 160):
        raise ValueError('Unexpected Hall dimensions')

    # Each hero has a different statue on the shared base. The Theseus
    # entry is number 5 in the first group. Native offsets are measured
    # from the leftmost diamond, 85 pixels below the top of this frame.
    statue = struct.unpack_from('<H', general, 82)[0] + 5
    start = 40680 + statue * 64
    pixels = memoryview((folder / 'Zeus_General.555').read_bytes())
    _, w, h, figure = interface.unpack(general[start:start+64], pixels, statue)
    if (statue, w, h) != (1466, 62, 122):
        raise ValueError('Different Theseus statue')
    key, width, height, image = sprites[0]
    combined = bytearray(image)
    for i in range(w * h):
        color = figure[i*3:i*3+3]
        if color != atlas.TRANSPARENT:
            at = ((85 - 72 + i//w) * width + 43 + i%w) * 3
            combined[at:at+3] = color
    sprites[0] = (key, width, height, bytes(combined))

    # The brazier animates independently in front of the Hall.
    index = (folder / 'SprAmbient.sg3').read_bytes()
    pixels = memoryview((folder / 'SprAmbient.555').read_bytes())
    first, end = struct.unpack_from('<2H', index, 80 + 68 * 2)
    if (first, end) != (2105, 2117) or walkers.record(index, first)[5:7] != (12, 1):
        raise ValueError('Different Hall fire sequence')
    fire = {}
    for number in range(first, end):
        w, h, ax, ay, rgb = walkers.decode(index, pixels, number)
        key = f'fire:{number}'
        sprites.append((key, w, h, rgb))
        fire[key] = (ax, ay)

    # Preserve the independent opacity plane and registration of every
    # cropped pose. Native ordering starts at northeast, the city at north.
    actions, masks = {}, {}
    sheets = {
        'zeus_theseus': [('walk', 0, 1, 23), ('death', 1, 185, 28),
                         ('attack', 2, 409, 22), ('idle', 3, 585, 1)],
        'zeus_minotaur': [('minotaurDeath', 1, 161, 20)]
    }
    for name, sequences in sheets.items():
        index = (folder / (name + '.sg3')).read_bytes()
        pixels = memoryview((folder / (name + '.555')).read_bytes())
        starts = struct.unpack_from('<300H', index, 80)
        for action, group, expected, poses in sequences:
            first = starts[group]
            if first != expected or walkers.record(index, first)[5:7] != (poses, 8):
                raise ValueError(f'Unexpected {action} sequence in {name}')
            cycle = actions[action] = []
            for frame in range(poses):
                row = []
                for facing in range(8):
                    number = first + frame * 8 + (facing - 1) % 8
                    w, h, ax, ay, rgb, alpha = walkers.decode(index, pixels, number, True)
                    key = f'{action}:{frame}:{facing}'
                    sprites.append((key, w, h, rgb))
                    masks[key] = (rgb, alpha)
                    row.append((key, (ax, ay)))
                cycle.append(row)

    width, height, rows, rects = atlas.pack(sprites)
    layers = {}
    for key, layer in masks.items():
        if layers.setdefault(rects[key], layer) != layer:
            raise ValueError(f'Inconsistent alpha planes in {key}')
    png = walkers.rgba_png(width, height, rows, ((r, *layer) for r, layer in layers.items()))
    return {
        'src': 'data:image/png;base64,' + base64.b64encode(png).decode('ascii'),
        'hall': rects['G1460'],
        'fire': [rects[key] + anchor for key, anchor in fire.items()],
        **{name: [[rects[key] + anchor for key, anchor in row] for row in cycle]
           for name, cycle in actions.items()},
    }


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game', type=Path)
    data = extract(parser.parse_args().game / 'DATA')
    file = Path(__file__).resolve().parents[1] / 'data' / 'heroart.js'
    file.parent.mkdir(parents=True, exist_ok=True)
    file.write_text('const HEROART=' + json.dumps(data, separators=(',', ':')) + ';\n', encoding='ascii')
    print(f'{file.name}: Hall, {sum(8*len(data[k]) for k in ("walk","death","attack","idle"))} Theseus poses, '
          f'{8*len(data["minotaurDeath"])} Minotaur poses, {file.stat().st_size:,} bytes')
