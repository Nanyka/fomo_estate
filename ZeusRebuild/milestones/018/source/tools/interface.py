#!/usr/bin/env python3
"""Extract the front end and city interface into an offline canvas atlas."""
import argparse
import base64
import json
from pathlib import Path
import struct
import atlas


def unpack(record, stream, number):
    offset, length, _, w, h = struct.unpack_from('<III8xHH', record)
    if not 0 < w <= 1024 or not 0 < h <= 768 or record[52] or offset + length > len(stream):
        raise ValueError(f'Invalid bounds for interface frame {number}')
    data = stream[offset:offset+length]
    if record[51] == 1:
        pixels = bytearray(b'\x1f\x7c' * w * h)
        source = target = 0
        while source < length:
            count = data[source]
            source += 1
            if count == 255:
                if source == length:
                    raise ValueError(f'Truncated skip in frame {number}')
                count = data[source]
                source += 1
                skip = True
            else:
                skip = False
            if not count or target + count > w*h or target % w + count > w:
                raise ValueError(f'Run exceeds frame {number}')
            if not skip:
                if source+count*2 > length:
                    raise ValueError(f'Truncated pixels in frame {number}')
                pixels[target*2:(target+count)*2] = data[source:source+count*2]
                source += count*2
            target += count
        if target != w*h:
            raise ValueError(f'Incomplete frame {number}')
    elif record[51] == 0 and length == 2*w*h:
        pixels = data
    else:
        raise ValueError(f'Unsupported encoding in frame {number}')
    image = b''.join(atlas.RGB[v & 0x7fff] for v, in struct.iter_unpack('<H', pixels))
    return str(number), w, h, image


# Numeric frame indices match the user's supplied release. Include adjacent
# normal, rollover, pressed and unavailable frames where the group has them.
FRAMES = (
    *range(205,229), *range(231,240), *range(264,272), *range(317,340),
    *range(340,545), *range(548,564), *range(576,586), *range(604,609), *range(625,644),
    *range(1076,1080), 1231, 1232, *range(1235,1377), *range(1441,1447), *range(1493,1600)
)


def extract(folder):
    index = (folder / 'Zeus_Interface.sg3').read_bytes()
    pixels = memoryview((folder / 'Zeus_Interface.555').read_bytes())
    sprites = []
    for number in FRAMES:
        pos = 40680 + number * 64
        record = index[pos:pos+64]
        if len(record) != 64:
            raise ValueError(f'Missing interface frame {number}')
        sprites.append(unpack(record, pixels, number))
    # General stores the goods icons in graphic order, not resource ID order.
    # G947 is the jar of olives. The wine amphora is G953.
    index = (folder / 'Zeus_General.sg3').read_bytes()
    pixels = memoryview((folder / 'Zeus_General.555').read_bytes())
    icons = (
        ('urchin', 936), ('fish', 937), ('meat', 938), ('cheese', 939),
        ('carrots', 940), ('onions', 941), ('wheat', 942), ('wood', 943), ('bronze', 944), ('marble', 945),
        ('grapes', 946), ('olives', 947), ('fleece', 948), ('horse', 949),
        ('armor', 950), ('sculpture', 951), ('oil', 952), ('wine', 953),
        ('home', 962), ('price', 1003), ('cash', 1004), ('population', 1005),
    )
    for name, number in icons:
        pos = 40680 + number * 64
        sprites.append(unpack(index[pos:pos+64], pixels, name))
    w,h,rows,rects = atlas.pack(sprites)
    encoded = base64.b64encode(atlas.png(w,h,rows)).decode('ascii')
    return {'src':'data:image/png;base64,'+encoded, 'rects':rects}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game', type=Path)
    args = parser.parse_args()
    sheet = extract(args.game / 'DATA')
    atlas.OUTPUT.mkdir(parents=True, exist_ok=True)
    file = atlas.OUTPUT / 'interface.js'
    file.write_text('const INTERFACE='+json.dumps(sheet,separators=(',',':'))+';\n', encoding='ascii')
    print(f"{file.name}: {len(sheet['rects'])} frames, {file.stat().st_size:,} bytes")


if __name__ == '__main__':
    main()
