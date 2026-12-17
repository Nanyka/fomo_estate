#!/usr/bin/env python3
"""Convert the supplied Greek military buildings, standards and moving units."""
import argparse
import base64
import json
from pathlib import Path
import struct
import atlas
import interface
import safetyart
import walkers


# Zero-based animation groups. Each cycle has eight facings and separate
# registration points even when the underlying pixels use a mirror.
COMPANIES = {
    'Zeus_AresWarriors': [
        ('sparti', 0, 'Ares_Warrior', 0, 1, 11),
        ('spartiAttack', 0, 'Ares_Warrior', 1, 89, 19),
    ],
    'Zeus_amazon': [
        ('amazon', 0, 'amazon_warriors', 0, 1, 15),
        ('amazonAttack', 0, 'amazon_warriors', 1, 121, 15),
    ],
    'SprMain': [
        ('priest', 44, 'Priest', 145, 8105, 12),
        ('priestFlock', 44, 'Priest', 148, 8227, 12),
        ('priestFood', 44, 'Priest', 150, 8332, 12),
        ('sentry', 23, 'WallSentry', 80, 4033, 12),
        ('sentryAttack', 23, 'WallSentry', 82, 4137, 12),
        ('sentryIdle', 23, 'WallSentry', 83, 4233, 12),
        ('rabble', 38, 'Rabble', 125, 6841, 12),
        ('rabbleAttack', 38, 'Rabble', 127, 6945, 12),
        ('rabbleMelee', 38, 'Rabble', 128, 7041, 8),
        ('hoplite', 39, 'Hoplite', 129, 7105, 12),
        ('hopliteAttack', 39, 'Hoplite', 131, 7209, 8),
        ('horseman', 40, 'Horseman', 132, 7273, 12),
        ('horsemanAttack', 40, 'Horseman', 134, 7377, 12),
    ],
    'Zeus_Greek': [
        ('enemyHoplite', 0, 'greek_hoplites', 0, 1, 12),
        ('enemyHopliteAttack', 0, 'greek_hoplites', 2, 105, 8),
        ('enemyHorseman', 1, 'greek_horsemen', 3, 169, 12),
        ('enemyHorsemanAttack', 1, 'greek_horsemen', 5, 273, 12),
        ('enemyRabble', 2, 'greek_rabble', 6, 369, 12),
        ('enemyRabbleAttack', 2, 'greek_rabble', 8, 473, 12),
        ('enemyRabbleMelee', 2, 'greek_rabble', 9, 569, 8),
    ],
}


def fortifications(exe, starts):
    # Wall selector 0x49f950, neighbors in order N, NE, E, SE, S, SW,
    # W, NW on the unprojected map. This lookup tests *empty* neighbors.
    rules = [exe[p:p+14] for p in range(0x236820,0x236be0,20)]
    base = starts[95]
    def wall(mask):
        return next(r[8] for r in rules if all(value == 2 or value != (mask >> i & 1)
                                               for i,value in enumerate(r[:8])))
    walls = [wall(mask) for mask in range(256)]
    if base != 777 or [walls[m] for m in (0,17,68,255)] != [26,4,1,0]:
        raise ValueError('Different wall tile rules')
    # 0x49f8a0 joins toward the gate west (1) or north (2) of a wall.
    joins = [{}, {0:33,1:32,3:30,8:30,20:33,21:30,22:35},
             {0:33,2:29,4:31,9:29,19:29,20:33,22:34}]
    variants = [[f'G{base+fix.get(n,n)}' for n in walls] for fix in joins]

    # 0x4e5190 places four pieces. Slots 1 and 2 allow the road down
    # the middle between two 2 × 2 end structures (0x4e5480).
    groups = struct.unpack_from('<4I',exe,0x23a780)
    gate = []
    for direction in (0,1):
        plan = []
        order = struct.unpack_from('<4i',exe,0x23a7c8+16*direction)
        for group,j in zip(groups,order):
            allow,size,x,y = struct.unpack_from('<4i',exe,0x23a848+16*j)
            if (bool(allow),size) != ((True,1) if j in (1,2) else (False,2)):
                raise ValueError('Different Gatehouse layout')
            if not direction:
                x,y = y,x
            plan.append((x,y,f'G{starts[group&255]+1-direction}'))
        gate.append(plan)
    if gate[0][0][2]!='G769' or gate[1][2][2]!='G770' or starts[135]!=774:
        raise ValueError('Different fortification sprites')
    return dict(walls=variants[0],joins=variants,gate=gate,tower='G774')


def shipyard(folder, sprites, starts):
    if starts[94]!=719:
        raise ValueError('Different Trireme Wharf frames')
    ambient = safetyart.read(folder,'SprAmbient')
    # 0x45b060 selects the carpenter, ship under construction, or repair
    # crew. Offsets refer to the upper corner of the westernmost cell.
    activities = {
        'build': [(49,122,25),(47,67,19),(46,61,-14),(48,115,-19)],
        'work': [(45,95,3),(43,114,11),(42,76,17),(44,64,24)],
        'repair': [(37,103,10),(35,110,14),(34,62,19),(36,75,5)],
    }
    bases=[f'G{n}' for n in range(719,723)]
    sizes={k:h for k,w,h,_ in sprites}
    shows={}
    for name,gaits in activities.items():
        shows[name]=[]
        for facing,(group,x,y) in enumerate(gaits):
            strip=[]
            count=24 if name=='work' else 10
            first=ambient[2][group]
            if walkers.record(ambient[0],first)[5:7]!=(28 if name=='work' else 10,1):
                raise ValueError('Different shipwright animation')
            for n in range(first,first+count):
                w,h,ax,ay,rgb=walkers.decode(*ambient[:2],n)
                key=f'wharf{n}'
                sprites.append((key,w,h,rgb))
                strip.append((key,x-ax,sizes[bases[facing]]-60+y-ay))
            shows[name].append(strip)
    return dict(wharf=bases,shows=shows)


def combine(layers):
    # All parts of the vessel, including its marines and the outboard
    # helmsman, share a pivot but have independently cropped bounds.
    x=max(p[2] for p in layers)
    y=max(p[3] for p in layers)
    width=x+max(p[0]-p[2] for p in layers)
    height=y+max(p[1]-p[3] for p in layers)
    pixels=bytearray(atlas.TRANSPARENT*width*height)
    for w,h,ax,ay,rgb in layers:
        for i in range(w*h):
            dot=rgb[3*i:3*i+3]
            if dot!=atlas.TRANSPARENT:
                k=3*((y-ay+i//w)*width+x-ax+i%w)
                pixels[k:k+3]=dot
    return width,height,x,y,bytes(pixels)


def pack(sprites):
    # The combined sheet exceeds the standard 2048 × 4096 shelf limit.
    # Place the two individually packed banks side by side. Small unit
    # poses stay in one half and the large vessel frames in the other.
    banks = [atlas.pack([s for s in sprites if (s[1] > 100) == large]) for large in [False, True]]
    width = sum(w for w,*_ in banks)
    height = max(h for w,h,*_ in banks)
    stride = 1 + width*3
    rows = bytearray((b'\x00' + atlas.TRANSPARENT*width)*height)
    rects = {}
    offset = 0
    for w,h,src,layout in banks:
        for i in range(h):
            at = i*stride+1+offset*3
            j = i*(1+3*w)+1
            rows[at:at+3*w] = src[j:j+3*w]
        rects.update({k:(x+offset,y,d,e) for k,(x,y,d,e) in layout.items()})
        offset += w
    return width,height,rows,rects


def extract(game):
    folder=game/'DATA'
    index,pixels,starts=safetyart.read(folder,'Zeus_General')
    data=fortifications((game/'Zeus.exe').read_bytes(),starts)
    sprites=list(atlas.read_sheet(folder,'General',[*range(719,723),*range(768,775),*range(777,813)]))
    data.update(shipyard(folder,sprites,starts))
    roles,cycles,contacts,pivots={},{},{},{}
    banks={k:safetyart.read(folder,k) for k in [*COMPANIES,'SprAmbient','PoseidonImps']}

    def pose(sheet,group,direction,frame):
        bank=banks[sheet]
        start=bank[2][group]
        n,facings=walkers.record(bank[0],start)[5:7]
        facing=(direction*(facings//8)-1)%facings
        return walkers.decode(*bank[:2],start+(frame%n)*facings+facing)

    def motion(role,frames,get,anchor=None):
        variant=roles[role]=len(roles)
        cycles[variant]=frames
        contacts[role]=[]
        for d in range(8):
            sx=sy=count=0
            for n in range(frames):
                w,h,ax,ay,rgb=get(d,n)
                key=f'{variant}:{d}:{n}'
                sprites.append((key,w,h,rgb))
                pivots[key]=(ax,ay)
                if anchor is None:
                    for i in range(w*h):
                        if rgb[3*i:3*i+3]==walkers.SHADOW:
                            sx+=i%w-ax
                            sy+=i//w-ay
                            count+=1
            if anchor is None and not count:
                raise ValueError(f'No contact pixels for {role}')
            contacts[role].append(anchor or (round(sx/count),round(sy/count)))

    for sheet,sequences in COMPANIES.items():
        for role,bitmap,title,group,start,count in sequences:
            safetyart.sequence(banks[sheet],group,start,count,8,bitmap,title)
            motion(role,count,lambda d,n:pose(sheet,group,d,n))

    # Sailing and moored hulls use 16 and 8 facings respectively.
    # Group 121 and Greek group 11 are sinking sequences, not strikes.
    def vessel(d,n,docked=False,attack=False):
        still=docked or attack
        parts=[pose('SprMain',122 if still else 120,d,n),
               pose('PoseidonImps',132 if still else 131,d,n)]
        if not docked:
            parts.append(pose('PoseidonImps',135 if attack else 133,d,n))
        return combine(parts)
    motion('trireme',4,vessel,(0,-9))
    motion('triremeAttack',12,lambda d,n:vessel(d,n,attack=True),(0,-9))
    motion('triremeDocked',1,lambda d,n:vessel(d,n,docked=True),(0,-9))
    motion('enemyTrireme',4,lambda d,n:pose('Zeus_Greek',10,d,n),(0,-9))
    motion('enemyTriremeAttack',1,lambda d,n:pose('Zeus_Greek',12,d,n),(0,-9))

    def missile(group,d):
        w,h,_,_,rgb=pose('SprAmbient',group,d,0)
        return w,h,w//2,h//2,rgb
    for name,group in [('rock',51),('javelin',71),('arrow',79)]:
        motion(name,1,lambda d,n:missile(group,d),(0,0))

    # The first six frames of each seven-frame standard show the flag
    # waving. The last is the folded form. Keep the pole at the ground
    # contact, independent of the direction the company faces.
    for i in range(23):
        seq=[]
        for n in range(7):
            frame=1231+7*i+n
            pos=40680+frame*64
            _,w,h,rgb=interface.unpack(index[pos:pos+64],pixels,frame)
            seq.append((w,h,7,35,rgb))
        motion(f'banner{i}',6,lambda d,n:seq[n],(0,0))
    width,height,rows,rects=pack(sprites)
    data.update(src='data:image/png;base64,'+base64.b64encode(walkers.rgba_png(width,height,rows)).decode('ascii'),
                roles=roles,cycles=list(cycles.values()),contacts=contacts,directions=walkers.FACINGS,
                rects={key:rect+pivots.get(key,()) for key,rect in rects.items()})
    return data


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('game',type=Path)
    result=extract(p.parse_args().game)
    out=Path(__file__).resolve().parents[1]/'data'/'warart.js'
    out.parent.mkdir(parents=True,exist_ok=True)
    out.write_text('const WARART='+json.dumps(result,separators=(',',':'))+';\n',encoding='ascii')
    print(f'{out.name} · {len(result["rects"])} frames including {sum(result["cycles"])*8} mobile poses')
