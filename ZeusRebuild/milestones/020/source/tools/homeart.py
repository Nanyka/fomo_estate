#!/usr/bin/env python3
"""Read the supplied residence, athletics and administration sprites."""
import argparse
import base64
import json
from pathlib import Path
import struct

import atlas
import interface
import marketart
import safetyart
import walkers


# The common house pairs G1006–G1019 and empty G1020 are in ATLAS.
# SprMain group, first pose, bitmap and title. All use 12 steps × 8 facings.
GAITS = {
    'tax': (88, 4625, 25, 'Clerk'),
    'eliteImmigrant': (30, 2001, 12, 'EliteImmigrant'),
    'emigrant': (8, 505, 3, 'Emigrant'),
    'athlete': (214, 10588, 50, 'Athlete'),
    'competitor': (216, 10692, 51, 'Competitor'),
}


def walking(main, sprites):
    roles, anchors, contacts = {}, {}, {}
    for role, (group, start, bitmap, title) in GAITS.items():
        first = safetyart.sequence(main, group, start, 12, 8, bitmap, title)
        roles[role] = len(roles)
        contacts[role] = []
        for direction in range(8):
            sx = sy = count = 0
            for n in range(12):
                frame = first + n*8 + (direction-1)%8
                w, h, ax, ay, rgb = walkers.decode(*main[:2], frame)
                if role == 'eliteImmigrant':
                    # All 96 poses in this edition include a 67 × 12 label
                    # below the shadow. Leave the movement pivot unchanged.
                    if h-ay != 19 or any(sum(rgb[i:i+3] != atlas.TRANSPARENT
                            for i in range(y*w*3, (y+1)*w*3, 3)) != 67 for y in range(h-12,h)):
                        raise ValueError(f'Unexpected elite immigrant footer {frame}')
                    h -= 12
                    # This particular sheet uses a flat brown shadow instead
                    # of the other walkers' pure red contact mask.
                    rgb = rgb[:w*h*3]
                shadow = bytes.fromhex('4a4121') if role == 'eliteImmigrant' else walkers.SHADOW
                key = f'{roles[role]}:{direction}:{n}'
                sprites.append((key,w,h,rgb))
                anchors[key] = (ax,ay)
                for i in range(w*h):
                    if rgb[3*i:3*i+3] == shadow:
                        sx += i%w-ax
                        sy += i//w-ay
                        count += 1
            if count == 0:
                raise ValueError(f'No contact pixels in {role}')
            contacts[role].append((round(sx/count), round(sy/count)))
    return roles, anchors, contacts


def homes(folder, exe, starts, sprites):
    # Four two-tile blocks, in the default map orientation. The second
    # block is selected by the low variation bit. Supplied code 0x4fecf0.
    offsets = marketart.pairs(exe, 0x23b988)
    order = struct.unpack_from('<4i', exe, 0x23b9a8)
    parts = struct.unpack_from('<4i', exe, 0x23b9e8)
    groups = struct.unpack_from('<6I', exe, 0x23b934+9*4)
    bases = [starts[g & 255] for g in groups]
    if (bases != list(range(1021,1051,5)) or order != (0,1,2,3) or parts != (2,0,3,4)):
        raise ValueError('Different housing groups')
    bank = {int(k[1:]): (w,h,p) for k,w,h,p in atlas.read_sheet(folder,'General',range(1021,1051))}
    elite, horses, shields = [], {}, {}
    for base in bases:
        variants = []
        for variation in range(2):
            key = f'E{base}:{variation}'
            plan = []
            for j, part in zip(order, parts):
                x,y = offsets[j]
                w,h,pixels = bank[base + (variation if part == 0 else part)]
                plan.append((x+y, 60+30*(x-y), h+60-15*(x+y), w,h,pixels))
            width, height = 238, max(row[2] for row in plan)
            image = bytearray(atlas.TRANSPARENT*width*height)
            for _,left,rise,w,h,pixels in sorted(plan):
                for i in range(w*h):
                    dot = pixels[3*i:3*i+3]
                    if dot != atlas.TRANSPARENT:
                        dest = 3*((height-rise+i//w)*width+left+i%w)
                        image[dest:dest+3] = dot
            # Native stable anchors and armor placement 0x44c4a0, 0x44c940.
            horses[key] = [(60+x,height-105+y) for x,y in marketart.pairs(exe,0x1f8b68)]
            shields[key] = (155,height-88)
            sprites.append((key,width,height,bytes(image)))
            variants.append(key)
        elite.append(variants)
    abandoned = elite.pop(1)
    return elite,abandoned,horses,shields


def shows(ambient, sprites):
    # Fixed-location SprAmbient groups. The separate green labels G1164–
    # G1173 are not the live Palace animation.
    sequences = {
        90: (3011,24,1,47,'Adm_Palace'),
        52: (1492,18,1,24,'Cul_Wrestlers'),
        53: (1510,20,1,24,'Cul_Wrestlers'),
        54: (1530,17,1,24,'Cul_Wrestlers'),
        55: (1547,29,2,25,'Cul_Javelin'),
        59: (1677,24,1,26,'Cul_StadiumCrowd'),
        60: (1701,24,1,26,'Cul_StadiumCrowd'),
        62: (1773,40,2,28,'Cul_Discus'),
    }
    for g, settings in sequences.items():
        safetyart.sequence(ambient, g, *settings)
    result = {}
    seen = set()

    def strip(id, group, x, y, delay=0, reverse=False):
        first,count,facings,*_ = sequences[group]
        seq = []
        for n in range(count):
            frame = first + (n-delay)%count*facings
            key = 'A' + str(frame) + ('R' if reverse else '')
            w,h,ax,ay,rgb = walkers.decode(*ambient[:2], frame)
            left = x-ax
            if reverse:
                left = 298-left-w
                rgb = b''.join(rgb[3*(j*w+i):3*(j*w+i+1)] for j in range(h) for i in reversed(range(w)))
            if key not in seen:
                sprites.append((key,w,h,rgb))
                seen.add(key)
            seq.append((key,left,y-ay))
        result.setdefault(id,[]).append(seq)

    # Convert the native pivots at 0x45d41c and 0x44cdda to stamp offsets
    # measured from the top left of each base. The four crowd sections are
    # separated by a quarter-period, as in the supplied edition.
    strip('G1163',90,115,213-75+40)
    for i, j, reverse in [('G441','G442',False), ('G444','G443',True)]:
        for group,x,y,delay in [(59,126,-33,12),(53,222,-14,0),(54,171,-11,0),
                                (55,165,24,0),(60,244,15,18)]:
            strip(i,group,x,157-90+y,delay,reverse)
        for group,x,y,delay in [(59,57,2,0),(62,134,30,0),(52,67,28,0),(60,169,54,6)]:
            strip(j,group,x,175-90+y,delay,reverse)
    return result


def extract(game):
    folder = game/'DATA'
    exe = (game/'Zeus.exe').read_bytes()
    index, pixels, starts = safetyart.read(folder, 'Zeus_General')
    paving = [f'G{i}' for i in range(starts[47], starts[47]+7)]
    if paving[0] != 'G201' or starts[65] != 357 or starts[131] != 1120:
        raise ValueError('Different municipal groups')
    stadium = [[f'G{starts[g&255]}' for g in struct.unpack_from('<2I',exe,0x1e4970+56*i+16)] for i in (0,4)]
    if stadium != [['G442','G441'],['G443','G444']]:
        raise ValueError('Different Stadium layout')
    sprites = list(atlas.read_sheet(folder,'General',[*range(201,208),357,441,442,443,444,1120]))
    if len(sprites) != 13:
        raise ValueError('Missing municipal frames')
    paving_ids = [*range(915,964), *range(1052,1101)]
    roads = list(atlas.read_sheet(folder,'Terrain',paving_ids))
    if len(roads) != len(paving_ids) or any(row[1:3] != (58,30) for row in roads):
        raise ValueError('Different appeal paving')
    sprites.extend(roads)
    activity = {}
    for kind,n,native in [('tax',1120,(18,55,40)),('gym',357,(32,58,10))]:
        spec = struct.unpack_from('<H2xhh',index,40680+64*n+30)
        if spec != native:
            raise ValueError(f'Different {kind} dimensions')
        activity[kind] = [n+1,*spec]
        for j in range(n+1,n+1+spec[0]):
            pos = 40680+64*j
            sprites.append(interface.unpack(index[pos:pos+64],pixels,f'G{j}'))
    elite,abandoned,horses,shields = homes(folder,exe,starts,sprites)
    roles,anchors,contacts = walking(safetyart.read(folder,'SprMain'),sprites)
    animations = shows(safetyart.read(folder,'SprAmbient'),sprites)
    w,h,rows,rects = atlas.pack(sprites)
    for key,pivot in anchors.items():
        rects[key] += pivot
    return dict(src='data:image/png;base64,'+base64.b64encode(walkers.rgba_png(w,h,rows)).decode('ascii'),
                rects=rects, tax='G1120', gym='G357', stadium=stadium, activity=activity,
                elite=elite, abandoned=abandoned, horses=horses, shields=shields, paving=paving,
                roles=roles, cycles=[12]*len(roles), contacts=contacts, directions=walkers.FACINGS,
                shows=animations)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game', type=Path)
    result = extract(parser.parse_args().game)
    out = Path(__file__).resolve().parents[1]/'data'/'homeart.js'
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text('const HOMEART=' + json.dumps(result, separators=(',', ':')) + ';\n', encoding='ascii')
    print(f'{out.name} · {len(result["rects"])} frames including {8*sum(result["cycles"])} walker poses')
