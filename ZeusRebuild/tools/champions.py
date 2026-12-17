#!/usr/bin/env python3
"""Read the supplied Hall challenges, statues, quests and hero/monster animation pairs."""
import argparse
import base64
import json
from pathlib import Path
import re
import struct
import shutil
import zlib

import atlas
import interface
import walkers
from story import TEXT_HEADER, TEXT_BASE

ROOT = Path(__file__).resolve().parents[1]
HEROES = 'achilles hercules jason odysseus perseus theseus atalanta bellerophon'.split()
FOES = 'hector maenads cerberus hydra dragon talos cyclops scylla kraken medusa calydonianboar minotaur sphinx harpies chimera echidna'.split()
GODS = 'zeus poseidon hades demeter athena artemis apollo ares hephaestus aphrodite hermes dionysus'.split()


def read_text(game):
    b = (game / 'Zeus.exe').read_bytes()
    text = (game / 'Zeus_Text.eng').read_bytes()
    def group(n):
        pos, count = struct.unpack_from('<II', text, TEXT_HEADER + n * 8)
        return [s.decode('cp1252').strip() for s in text[TEXT_BASE+pos:].split(b'\0', count)[:count]]
    words = group(185)
    if [k.lower() for k in words[:8]] != HEROES:
        raise ValueError('Different Hall order')
    source = (game / 'Model/Zeus eventmsg.txt').read_text('cp1252')
    phrases = dict(re.findall(r'(?m)^PHRASE_(\w+)\s+"([^"]+)"', source))
    def letter(k):
        title = phrases[k+'_title']
        body = phrases[k+'_initial_announcement'].replace('[greeting]', group(32)[11])
        body = body.replace('[reason_phrase]', phrases.get(k+'_no_reason', ''))
        return dict(title=title, body=body, summary=phrases.get('CONDENSED_'+k+'_initial_announcement', title))
    heroes = {}
    for i, key in enumerate(HEROES):
        # 0x4faa40 reads five records of six signed ints per Hall.
        rules = [struct.unpack_from('<6i', b, 0x23b3d0 + (5*i+j)*24) for j in range(5)]
        if any(r[0] not in (*range(15), 17, 18) for r in rules):
            raise ValueError('Unexpected hero challenge')
        foes = [dict(id=k, reason=words[71+n], slain=letter(k+'_slain'))
                for n,k in enumerate(FOES) if n//2 == i]
        heroes[key] = dict(name=words[i], title=words[8+i], rules=rules, foes=foes,
                          available=letter(key+'_hall_available'), arrives=letter(key+'_arrives'))
    quests = [dict(god=k, reason=words[i+87], request=letter(k+'_quest'),
                   fulfilled=letter(k+'_quest_fulfilled')) for i,k in enumerate(GODS)]
    return dict(heroes=heroes, quests=quests, words=words, amounts=group(98)[:26])


def hall(folder, idx):
    # The two expansion statues are on a separate sheet.
    sheet = 'Zeus_General' if idx<6 else 'Poseidon_Loaded'
    data = (folder/(sheet+'.sg3')).read_bytes()
    pixel = memoryview((folder/(sheet+'.555')).read_bytes())
    n = 1461 + idx if idx<6 else 1016 + idx-6
    offset = 40680 + 64*n
    _, w, h, fig = interface.unpack(data[offset:offset+64], pixel, n)
    if (w, h) != (62,122):
        raise ValueError('Wrong Hall statue')
    _,width,height,base = next(iter(atlas.read_sheet(folder,'General',[1460])))
    image = bytearray(base)
    for i in range(w*h):
        rgb = fig[3*i:3*i+3]
        if rgb != atlas.TRANSPARENT:
            off = 3*((13+i//w)*width+43+i%w)
            image[off:off+3] = rgb
    return width,height,bytes(image),bytes(0 if image[j:j+3]==atlas.TRANSPARENT else 255 for j in range(0,len(image),3))


def pack(sprites):
    # All figures use source alpha. Write directly into a padded RGBA sheet
    # because the older RGB atlas has a 2048-pixel width limit.
    shelves, height, rects = [], 0, {}
    width = 4096
    for i,(w,h,_,_) in sorted(enumerate(sprites),key=lambda p:-p[1][1]):
        shelf = next((s for s in shelves if s[0]+w+2<=width),None)
        if not shelf:
            shelf = [0,height]
            shelves.append(shelf)
            height += h+2
        rects[i] = [shelf[0]+1,shelf[1]+1,w,h]
        shelf[0] += w+2
    if height>8192:
        raise ValueError('Atlas too large')
    stride = 4*width+1
    out = bytearray(stride*height)
    for i,(w,h,rgb,alpha) in enumerate(sprites):
        x,y = rects[i][:2]
        rgba = bytearray(4*w*h)
        for channel in range(3):
            rgba[channel::4]=rgb[channel::3]
        rgba[3::4]=alpha
        for j in range(h):
            dst=(y+j)*stride+1+4*x
            out[dst:dst+4*w]=rgba[4*w*j:4*w*(j+1)]
    def chunk(key,payload):
        return struct.pack('>I',len(payload))+key+payload+struct.pack('>I',zlib.crc32(key+payload))
    png = (b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',width,height,8,6,0,0,0))+
           chunk(b'IDAT',zlib.compress(out,7))+chunk(b'IEND',b''))
    print(f'{len(sprites)} frames, {width} x {height}')
    return rects, 'data:image/png;base64,'+base64.b64encode(png).decode('ascii')


def art(game):
    folder=game/'DATA'
    sheets={p.stem.split('_',1)[-1].lower():p for p in folder.iterdir() if p.suffix.lower()=='.sg3'}
    sprites,poses,halls=[],{},{}
    for i,k in enumerate(HEROES):
        if k!='theseus':
            halls[k]=len(sprites)
            sprites.append(hall(folder,i))
    for k in HEROES+FOES:
        if k in ('theseus','minotaur'):
            continue
        path=sheets[{'hercules':'heracles','harpies':'harpie'}.get(k,k)]
        index=path.read_bytes()
        pixels=memoryview(path.with_suffix('.555').read_bytes())
        groups=struct.unpack_from('<3H',index,80)
        # Keep all headings and native timing, sampling long sequences to
        # limit the memory footprint on browsers loading every district.
        poses[k]={}
        for action,g in [('walk',0),('attack',2)]+([] if k in HEROES else [('death',1)]):
            first=groups[g]
            count,facings=walkers.record(index,first)[5:7]
            if facings not in (1,8):
                raise ValueError('Unknown animation')
            frames=[]
            stride=3 if k in HEROES else 6
            ids=list(range(0,count,stride))
            if action=='death' and ids[-1]!=count-1:
                ids.append(count-1)
            for frame in ids:
                row=[]
                for direction in range(facings):
                    n=first+frame*facings+(direction-1)%facings
                    w,h,x,y,rgb,mask=walkers.decode(index,pixels,n,True)
                    row.append([len(sprites),x,y])
                    sprites.append((w,h,rgb,mask))
                frames.append(row)
            poses[k][action]=dict(frames=frames,count=count,step=stride)
    rects,src=pack(sprites)
    for p in poses.values():
        for group in p.values():
            group['frames']=[[rects[i]+[ax,ay] for i,ax,ay in row] for row in group['frames']]
    return dict(src=src,halls={k:rects[n] for k,n in halls.items()},poses=poses)


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game',type=Path)
    folder=parser.parse_args().game
    data={**read_text(folder),**art(folder)}
    output=ROOT/'data/champions.js'
    output.write_text('const CHAMPIONS='+json.dumps(data,separators=(',',':'))+';\n',encoding='ascii')
    audio = ROOT/'data/audio'
    audio.mkdir(exist_ok=True)
    for k in HEROES:
        if k!='theseus':
            f = ('Hec' if k=='hercules' else k[:3].title())+'_ev_1.mp3'
            shutil.copyfile(folder/'Audio/Voice/Walker'/f,audio/f)
            for cue in ('atk1','atk2','hit'):
                f = f'H_{k}_{cue}.wav'
                shutil.copyfile(folder/'Audio/Wavs'/f,audio/f)
    for k in FOES:
        if k!='minotaur':
            k = 'calydonian' if k=='calydonianboar' else k
            for cue in ('atk1','atk2','atk3','atk4','hit','die'):
                f = f'M_{k}_{cue}.wav'
                shutil.copyfile(folder/'Audio/Wavs'/f,audio/f)
    print(f'{output.name}: {output.stat().st_size:,} bytes')
