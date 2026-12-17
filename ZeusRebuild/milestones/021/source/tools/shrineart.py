"""Decode the twelve supplied Greek sanctuary plans, models and SG3 artwork."""
import argparse
import base64
import collections
import json
from pathlib import Path
import re
import struct
import atlas
import guildart
import walkers
from buildings import model
from housing import MODELS
from story import TEXT_HEADER, TEXT_BASE

KEYS = 'zeus poseidon demeter apollo artemis ares aphrodite hermes athena hephaestus dionysus hades'.split()
# Native platform cost, 0x53fdf0. The stored quantities are hundredths of a load.
BASES = [4800,3700,2700,2000,2000,1300,1100,900,2400,1300,800,3700]
DIMS = [(16,24),(14,21),(12,18),(10,16),(10,16),(8,13),(6,14),(6,12),(12,16),(8,13),(6,10),(14,21)]


def read_plan(game, key, index):
    name = key.upper().replace('HEPHAESTUS','HEPHAISTOS')
    text = (game/'Model'/f'Sanctuary_{name}.txt').read_text('cp1252')
    # The supplied Artemis altar at (3,9) has whitespace instead of a comma.
    rows = [list(map(int, x)) for x in re.findall(
        r'\{\s*(-?\d+)\s*,\s*(-?\d+)\s*,\s*(\d+)(?:\s*,\s*|\s+)(\d+)\s*,\s*\}', text)]
    xmin = min(r[0] for r in rows)
    ymin = min(r[1] for r in rows)
    parts, occupied = [], set()
    for x,y,code,z in rows:
        x -= xmin
        y -= ymin
        n = 4 if code in (0,1,110) else 2 if code==2 or 61<=code<=108 else 1
        for a in range(n):
            for b in range(n):
                if (x+a,y+b) in occupied:
                    raise ValueError(f'Overlapping {key} components')
                occupied.add((x+a,y+b))
        parts.append([x,y,code,z,n])
    w,h = DIMS[index]
    if occupied != {(x,y) for y in range(h) for x in range(w)}:
        raise ValueError(f'Unexpected {key} boundary')
    return dict(w=w,h=h,base=BASES[index],parts=parts)


def extract(game):
    folder = game/'DATA'
    plans = {k:read_plan(game,k,i) for i,k in enumerate(KEYS)}
    data = (game/'Zeus_Text.eng').read_bytes()
    start, count = struct.unpack_from('<II',data,TEXT_HEADER+8*28)
    labels = data[TEXT_BASE+start:].split(b'\0',count)
    names = {k:labels[i].decode('cp1252').strip() for i,k in enumerate(KEYS,84)}
    levels = []
    for difficulty in MODELS:
        rows, _ = model(game/'Model'/f'Zeus_Model_{difficulty}.txt')
        levels.append({k:dict(cost=rows[i][1][0],staff=rows[i][1][5],appeal=rows[i][1][1:5])
                       for i,k in enumerate(KEYS,84)})
    sprites = []

    def add(key,w,h,pixels,z):
        sprites.append((f'R{key}_{z}',w,h+30*z,pixels+atlas.TRANSPARENT*(30*w*z)))

    def read(sheet,number,key,heights):
        _,w,h,pixels=next(atlas.read_sheet(folder,sheet,[number]))
        # The back half of the 4x8 roof has a yellow cut-out where the
        # front half interlocks. Preserve the underlying temple there.
        if sheet.startswith('Sanctuary'):
            pixels = pixels.replace(bytes([255,251,0]),atlas.TRANSPARENT)
        for z in heights:
            add(key,w,h,pixels,z)

    used = collections.defaultdict(set)
    for plan in plans.values():
        for _,_,code,z,_ in plan['parts']:
            if code<1000:
                used['ground'].add(z)
            if code in (0,1,110):
                used['temple'].add(z)
            elif 7<=code<=54:
                for n in range(4):
                    used[1399+4*((code-7)//4)+n].add(z)
            elif 61<=code<=108:
                used[f'god{1+(code-61)//4}'].add(z)
                used['block'].add(z)
            elif code==1000:
                used['steps'].add(z)
            elif code==2:
                used[1459].add(z)
            elif code==109:
                used[1187].add(z)
            elif 111<=code<=116:
                used['fire'].add(z)
                used[1447+code-111].add(z)
            elif 55<=code<=60:
                used[1447+code-55].add(z)
            elif code not in (1001,1002,1003,1004):
                raise ValueError(f'Unexpected component {code}')
    # Freestanding quest gifts use the same statues at street level.
    for i in range(12):
        used[1401+4*i].add(0)
        used[f'god{i+1}'].add(0)
    for number,heights in used.items():
        if isinstance(number,int):
            read('General',number,number,sorted(heights))
    for n in (1447,1453,1454,1455,1456,1457,1458):
        read('General',n,n,sorted(used['ground']-used[n]))
    for n in range(1483,1495):
        read('Terrain',n,'s'+str(n),sorted(used['steps']))
    for i in range(1,13):
        for j in range(4):
            read('God%02d'%i,201+j,f'g{i}_{j}',sorted(used[f'god{i}']))
    for k in range(1,4):
        for j in range(4):
            read('Sanctuary'+str(k),201+j,f't{k}_{j}',sorted(used['temple']))
    read('statcon1',201,'block',sorted(used['block']))
    fire=[]
    guildart.firepots(folder,fire)
    for i,(_,w,h,pixels) in enumerate(fire):
        for z in sorted(used['fire']):
            add('f'+str(i),w,h-30,pixels[:-30*w*3],z)
    width,height,rows,rects=atlas.pack(sprites)
    src='data:image/png;base64,'+base64.b64encode(walkers.rgba_png(width,height,rows)).decode('ascii')
    return dict(names=names,levels=levels,plans=plans,rects=rects,src=src)


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game',type=Path)
    result=extract(parser.parse_args().game)
    out=Path(__file__).resolve().parents[1]/'data'/'shrineart.js'
    out.write_text('const SHRINEART='+json.dumps(result,separators=(',',':'))+';\n',encoding='ascii')
    print(f'{out.name} · {len(result["plans"])} sanctuaries · {len(result["rects"])} sprites')
