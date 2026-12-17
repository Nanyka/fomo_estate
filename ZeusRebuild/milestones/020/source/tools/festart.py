#!/usr/bin/env python3
"""Convert the supplied Greek decorations, awards and ornamental road art."""
import argparse
import base64
import json
from pathlib import Path
import struct

import atlas
import interface
import safetyart
from story import TEXT_HEADER, TEXT_BASE
import walkers


# Building slot to local name. The 1-based monument choice is added to the
# 3 × 3 monument base, minus one. The individual awards use text group 198.
BASES = {15:'flowers', 16:'gazebo', 17:'maze', 18:'pond', 127:'bench',
         129:'column', 145:'ionic', 146:'corinthian'}


def road_masks(exe):
    """Expand the Avenue/Boulevard rules of 0x4193a0 at map orientation zero."""
    rules = [exe[p:p+9] for p in range(0x1e92b8,0x1e9664,20)]
    route = [next(rule[8] for rule in rules if all(
        v == 2 or v == (mask >> j) & 1 for j,v in enumerate(rule[:8])))
        for mask in range(256)]
    if len(rules) != 47 or max(route) != 48 or route[255] != 15:
        raise ValueError('Different ornamental road lookup')
    # 0x418a20 maps a subset of the road patterns to garden edges. The
    # four straight edges each have nine variations, the corners one.
    edges = {11:36,12:37,13:38,14:39,19:27,23:9,27:18,31:0,35:40,37:41,39:42,41:43}
    return route, [edges.get(i,-1) for i in range(49)]


def extract(game):
    folder = game/'DATA'
    exe = (game/'Zeus.exe').read_bytes()
    text = (game/'Zeus_Text.eng').read_bytes()
    index, pixels, starts = safetyart.read(folder,'Zeus_General')
    offset,count = struct.unpack_from('<II',text,TEXT_HEADER+198*8)
    labels = text[TEXT_BASE+offset:].split(b'\0',count)
    choices = struct.unpack_from('<9i',exe,0x1f419c+4)
    if choices != tuple(range(1,10)) or count < 10:
        raise ValueError('Different Greek award table')

    def base(slot):
        group,delta = struct.unpack_from('<ii',exe,0x1f6368+slot*32+8)
        if group >> 8 != 8:
            raise ValueError(f'Unexpected image group for slot {slot}')
        return starts[group & 255] + delta

    if ([base(slot) for slot in BASES] != [221,222,223,224,220,234,235,236] or
            [base(slot) for slot in (118,126,128,119)] != [201,201,212,225] or
            [starts[k] for k in (15,9,40,39)] != [237,238,239,288]):
        raise ValueError('Different decoration graphics')
    sprites = list(atlas.read_sheet(folder,'General',
                                   [*range(201,208),*range(212,237),*range(239,332)]))
    if len(sprites) != 125:
        raise ValueError('Missing ornamental frames')
    # Two short arch stones join columns one tile apart. The source group
    # on the left is different from the one on the right, even for a
    # column of the same style. They are cropped non-isometric overlays.
    for n in (237,238):
        p = 40680+n*64
        sprites.append(interface.unpack(index[p:p+64],pixels,f'G{n}'))

    # The pond's water and fish are a 31-frame ambient sequence. Convert
    # its pivot (0x45b500) to a stamp offset from the upper left of G224.
    ambient = safetyart.read(folder,'SprAmbient')
    first = safetyart.sequence(ambient,85,2759,31,1,44,'FishPond')
    fish = []
    for n in range(first,first+31):
        w,h,ax,ay,rgb = walkers.decode(*ambient[:2],n)
        key = f'A{n}'
        sprites.append((key,w,h,rgb))
        fish.append((key,120-ax,124-75+42-ay))
    w,h,rows,rects = atlas.pack(sprites)
    route,border = road_masks(exe)
    return dict(src='data:image/png;base64,'+base64.b64encode(walkers.rgba_png(w,h,rows)).decode('ascii'),
                rects=rects, base={name:f'G{base(slot)}' for slot,name in BASES.items()},
                awards=[f'G{base(119)+k-1}' for k in choices],
                awardNames=[labels[k].decode('cp1252').strip() for k in choices],
                parks=[f'G{base(128)+j}' for j in range(8)],
                paving=[f'G{base(118)+j}' for j in range(7)],
                fish=fish, route=route, border=border)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game',type=Path)
    result = extract(parser.parse_args().game)
    out = Path(__file__).resolve().parents[1]/'data'/'festart.js'
    out.parent.mkdir(parents=True,exist_ok=True)
    out.write_text('const FESTART='+json.dumps(result,separators=(',',':'))+';\n',encoding='ascii')
    print(f'{out.name} · {len(result["rects"])} frames including {len(result["fish"])} Fish Pond poses')
