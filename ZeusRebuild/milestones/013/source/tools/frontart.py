#!/usr/bin/env python3
"""Read the original front end artwork without sampling any captured screen."""
import argparse
import base64
import json
from pathlib import Path
import struct
import zlib

import atlas
import walkers


SCENES = {
    'title': 'Poseidon_FE_MainMenu.JPG',
    'leader': 'Zeus_FE_Registry.jpg',
    'menu': 'Zeus_FE_ChooseGame.jpg',
    'campaign': 'Zeus_FE_CampaignSelection.JPG',
    'briefing': 'Zeus_FE_MissionIntroduction.jpg',
}
# The order in the original adventure picker.
ADVENTURES = (
    '#Zeus and Europa', '&Perseus and Medusa', '@Athens through the Ages',
    '[The Voyages of Jason', ']Hercules Labors', '^The Peloponnesian War',
    '{The Trojan War', '}Open Play Economic', '}Open Play Military', '}Open Play Sandbox',
)
# The JPEG backgrounds use RGB565 on the original display.
GREEN6 = [0,1,6,13,15,20,24,28,32,35,40,44,48,52,56,61,
          65,70,73,77,81,85,89,92,97,101,105,109,113,117,121,125,
          130,134,138,142,146,150,154,158,162,166,170,174,178,182,186,190,
          195,199,203,207,211,215,219,223,227,231,235,239,243,247,251,255]


def logo(index, pixels, frame):
    w, h, _, _, rgb = walkers.decode(index, pixels, frame)
    # A second stream following the image contains five-bit opacity runs.
    offset, length = walkers.record(index, frame)[:2]
    size = struct.unpack_from('<I', index, 40680 + 72*frame + 68)[0]
    channel = pixels[offset+length:offset+length+size]
    rgba = bytearray(w*h*4)
    for k in range(3):
        rgba[k::4] = rgb[k::3]
    src = dst = 0
    while src < size:
        count = channel[src]
        src += 1
        skip = count == 255
        if skip:
            count = channel[src]
            src += 1
        if not count or dst % w + count > w or dst + count > w*h:
            raise ValueError(f'Bad opacity run in logo frame {frame}')
        if not skip:
            for a in range(count):
                alpha = channel[src+a]
                if alpha > 31:
                    raise ValueError(f'Bad opacity in logo frame {frame}')
                # The native software blend truncates each channel at
                # five-bit opacity before combining it with the backdrop.
                start = 4*(dst+a)
                if alpha == 31:
                    for k in (0,2):
                        v = atlas.RB.index(rgba[start+k])
                        rgba[start+k] = atlas.RB[v*alpha>>5]
                    v = atlas.GREEN.index(rgba[start+1])
                    rgba[start+1] = GREEN6[v*alpha>>4]
                else:
                    for k in (0,1,2):
                        rgba[start+k] = max(0, rgba[start+k]-(7 if k==1 else 12))
                rgba[start+3] = round(alpha*255/31)
            src += count
        dst += count
    if dst != w*h or src != size:
        raise ValueError(f'Incomplete logo frame {frame}')
    return w, h, rgba


def encoded(data):
    return base64.b64encode(data).decode('ascii')


def sheet(folder):
    # Nine full-colour RGB555 paintings stored in a separate external bank.
    meta = (folder/'Zeus_Interface.sg3').read_bytes()
    paintings = (folder/'CampaignIllustrations.555').read_bytes()
    # Full rectangles use all colours, including the sprite transparency keys.
    rgba = [bytes((atlas.RB[i >> 10], atlas.GREEN[(i>>5)&31], atlas.RB[i&31], 255))
            for i in range(32768)]
    width, height = 1200, 964
    stride = 4*width + 1
    rows = bytearray(stride*height)
    rects = {}

    def add(name,x,y,w,h,raw):
        if len(raw) != 4*w*h or x+w > width or y+h > height:
            raise ValueError(f'Invalid front end frame {name}')
        for j in range(h):
            dest = (j+y)*stride+1+4*x
            rows[dest:dest+4*w] = raw[4*w*j:4*w*(j+1)]
        rects[name] = [x,y,w,h]

    for n in range(9):
        pos = 40680 + (1743+n)*64
        start, length, w, h = struct.unpack_from('<II12xHH',meta,pos)
        if (w,h,length,meta[pos+56]) != (400,300,240000,12):
            raise ValueError('Different adventure illustration archive')
        data = paintings[start-1:start-1+length]
        raw = b''.join(rgba[v & 0x7fff] for v, in struct.iter_unpack('<H',data))
        add(f'C{n+1}',n%3*w,n//3*h,w,h,raw)

    index = (folder/'PoseidonImps.sg3').read_bytes()
    pixels = memoryview((folder/'PoseidonImps.555').read_bytes())
    x = 0
    for name, first, count in [('zeus',8531,4), ('poseidon',8528,3)]:
        for i in range(count):
            w,h,raw = logo(index,pixels,first+i)
            add(f'{name}{i}',x,900,w,h,raw)
            x += w+1

    def chunk(tag, data):
        return struct.pack('>I',len(data)) + tag + data + struct.pack('>I',zlib.crc32(tag+data))

    png = b''.join((
        b'\x89PNG\r\n\x1a\n',
        chunk(b'IHDR',struct.pack('>IIBBBBB',width,height,8,6,0,0,0)),
        chunk(b'IDAT',zlib.compress(rows,9)),chunk(b'IEND',b''),
    ))
    return {'src':'data:image/png;base64,'+encoded(png), 'rects':rects}


def extract(game):
    folder = game/'DATA'
    art = sheet(folder)
    art['images'] = {key:'data:image/jpeg;base64,'+encoded((folder/file).read_bytes())
                     for key,file in SCENES.items()}
    keys = []
    for stem in ADVENTURES:
        with (game/'Adventures'/(stem+'.pak')).open('rb') as f:
            f.seek(835185)
            number, = struct.unpack('<I',f.read(4))
        # Open Play archives supply zero. Use the general Zeus painting.
        key = 'C'+str(number or 8)
        if key not in art['rects']:
            raise ValueError(f'Unknown painting in {stem}')
        keys.append(key)
    art.update(illustrations=keys,rb=atlas.RB,green=GREEN6)
    return art


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game',type=Path)
    args = parser.parse_args()
    art = extract(args.game)
    atlas.OUTPUT.mkdir(parents=True,exist_ok=True)
    file = atlas.OUTPUT/'frontart.js'
    file.write_text('const FRONTART='+json.dumps(art,separators=(',',':'))+';\n',encoding='ascii')
    print(f"{file.name}: {len(art['images'])} backdrops, {len(art['rects'])} frames, {file.stat().st_size:,} bytes")


if __name__ == '__main__':
    main()
