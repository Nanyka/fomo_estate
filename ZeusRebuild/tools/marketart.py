#!/usr/bin/env python3
"""Read the market stalls, horse ranch and the prepared Estate from the supplied edition."""
import argparse
import base64
import json
from pathlib import Path
import struct

import atlas
import interface
import safetyart


# Stock offsets align unchanged pixels shared by each base and its overlay.
# Oil jars stand eleven pixels above the stall. The last two columns locate
# the shopkeeper's native pivot relative to the projected tile (0x45b690–
# 0x45be60). The working figures themselves are in SprAmbient.
VENDORS = {
    'food':   (445,  2,  11, 67, 20),
    'fleece': (447, 11,  17, 62,  5),
    'oil':    (449, 15, -11, 56, -4),
    'wine':   (451,  6,  23, 77, 11),
    'arms':   (453, 16,  30, 74, 11),
    'horse':  (455, 68,  35, 59,  0),
}


def pairs(exe, offset):
    return [struct.unpack_from('<ii', exe, offset + 8*i) for i in range(4)]


def estate(folder, exe, starts):
    # The Estate is assembled from four 2 × 2 sections. Follow the default
    # orientation and the first facade variant (0x4fecf0). This keeps the
    # same projection and ground contact as a single 4 × 4 city building.
    group = struct.unpack_from('<I', exe, 0x23b934 + 14*4)[0]
    offsets = pairs(exe, 0x23b988)
    order = struct.unpack_from('<4i', exe, 0x23b9a8)
    parts = struct.unpack_from('<4i', exe, 0x23b9e8)
    if (group, order, parts) != (0x821, (0, 1, 2, 3), (2, 0, 3, 4)):
        raise ValueError('Different Estate table')
    numbers = [starts[group & 255] + delta for delta in parts]
    sections = list(atlas.read_sheet(folder, 'General', numbers))
    if numbers != [1048, 1046, 1049, 1050] or len(sections) != 4:
        raise ValueError('Different Estate sections')
    plan = []
    for i, (_, w, h, pixels) in zip(order, sections):
        x, y = offsets[i]
        plan.append((x+y, 60 + 30*(x-y), h + 60 - 15*(x+y), w, h, pixels))
    width, height = 238, max(row[2] for row in plan)
    result = bytearray(atlas.TRANSPARENT*width*height)
    for _, left, rise, w, h, pixels in sorted(plan):
        for j in range(w*h):
            pixel = pixels[j*3:j*3+3]
            if pixel != atlas.TRANSPARENT:
                dest = 3*((height-rise+j//w)*width + left+j%w)
                result[dest:dest+3] = pixel
    # SprAmbient group 67 is a moving head at each occupied stall.
    heads = [(60+x, height-105+y) for x,y in pairs(exe, 0x1f8b68)]
    return ('Estate', width, height, bytes(result)), heads


def extract(game):
    folder = game/'DATA'
    exe = (game/'Zeus.exe').read_bytes()
    index, pixels, starts = safetyart.read(folder, 'Zeus_General')
    frames, workers, stock = {}, {}, {}
    for i, (kind, (n, dx, dy, x, y)) in enumerate(VENDORS.items()):
        row = struct.unpack_from('<13i', exe, 0x1e8578 + 0x34*i)
        if (row[0], row[1], starts[row[2] & 255], starts[row[5] & 255]) != (i, 68+i, n, n+1):
            raise ValueError(f'Different stall table for {kind}')
        w, h = struct.unpack_from('<HH', index, 40680 + 64*n + 20)
        if w != 118:
            raise ValueError(f'Different {kind} dimensions')
        frames[kind] = f'G{n}'
        stock[kind] = [f'G{n+1}', dx, dy]
        workers[kind] = [x, h-45+y]
    # The existing base atlas already supplies road G457–459, vacant
    # stalls G460–462 and the Food, Fleece and Wine Vendor pairs.
    bases = [449, 453, 455, 723, 759]
    sprites = list(atlas.read_sheet(folder, 'General', bases))
    if [v[1] for v in sprites] != [118, 118, 118, 178, 238]:
        raise ValueError('Different stall or ranch footprint')
    frames.update(ranch='G723', corral='G759', estate='Estate')
    pos = 40680 + 723*64
    count, x, y = struct.unpack_from('<H2xhh', index, pos + 30)
    if (starts[103], starts[104], count) != (723, 759, 16):
        raise ValueError('Different Horse Ranch frames')
    activity = {'G723': [724, count, x, y, index[pos+58]]}
    corrals = pairs(exe, 0x237e60)
    if corrals != [(3,-1), (-1,-4), (-4,0), (0,3)]:
        raise ValueError('Different corral offsets')
    composite, horses = estate(folder, exe, starts)
    sprites.append(composite)
    # The five shield groups belong to the Estate's armory.
    for n in [450, 454, 456, *range(724, 724+count), *range(924, 929)]:
        pos = 40680 + n*64
        sprites.append(interface.unpack(index[pos:pos+64], pixels, f'G{n}'))
    w, h, rows, rects = atlas.pack(sprites)
    return dict(src='data:image/png;base64,' + base64.b64encode(atlas.png(w, h, rows)).decode('ascii'),
                rects=rects, frames=frames, stock=stock, workers=workers, activity=activity,
                corrals=corrals, horses=horses)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game', type=Path)
    data = extract(parser.parse_args().game)
    out = Path(__file__).resolve().parents[1]/'data'/'marketart.js'
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text('const MARKETART=' + json.dumps(data, separators=(',', ':')) + ';\n', encoding='ascii')
    print(f'{out.name} · {len(data["rects"])} frames · {len(VENDORS)} vendor registrations')
