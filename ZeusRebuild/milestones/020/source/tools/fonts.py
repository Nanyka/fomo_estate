"""Generate an offline bitmap font bank from the supplied Zeus city lettering."""
import argparse
import base64
import json
from pathlib import Path
import struct
import atlas


# Glyphs in each native group are in drawing order, not ASCII order.
GLYPHS = ("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890"
          "!\"%*()-+=:;'?\\/,._")
STYLES = {
    # (first sprite ID, space advance)
    'orderWhite': (2345, 6), 'display': (871, 8), 'advisor': (1139, 6), 'list': (1273, 6),
    'bar': (335, 6), 'title': (335, 6), 'button': (1675, 6),
    'white': (2077, 6), 'small': (2479, 4), 'gold': (2211, 6),
    'largeWhite': (469, 6), 'largeGold': (603, 6),
}


def glyph(index, data, number):
    pos = 40680 + number * 64
    start, size, w, h = struct.unpack_from('<II12xHH', index, pos)
    end = start + size
    if not w or not h or not size or end > len(data):
        raise ValueError(f'Invalid glyph {number}')
    if not index[pos + 51]:
        # Narrow glyphs like i are stored uncompressed. This bank uses
        # F81F as a transparent mask in the uncompressed records.
        if size != w*h*2:
            raise ValueError(f'Invalid bitmap length for glyph {number}')
        pixels = b''.join(atlas.TRANSPARENT if word == 0xf81f else atlas.RGB[word & 0x7fff]
                          for word, in struct.iter_unpack('<H', data[start:end]))
        return str(number), w, h, pixels

    frame = bytearray()
    while start < end:
        n = data[start]
        start += 1
        if n == 255:
            if start == end:
                raise ValueError(f'Missing run length for glyph {number}')
            frame.extend(atlas.TRANSPARENT * data[start])
            start += 1
        else:
            if start + n*2 > end:
                raise ValueError(f'Invalid run for glyph {number}')
            for word, in struct.iter_unpack('<H', data[start:start + n*2]):
                frame.extend(atlas.RGB[word & 0x7fff])
            start += n*2
    if len(frame) != w*h*3:
        raise ValueError(f'Invalid decoded size for glyph {number}')
    return str(number), w, h, bytes(frame)


def extract(folder):
    index = (folder / 'Zeus_Fonts.sg3').read_bytes()
    data = (folder / 'zeus_Fonts.555').read_bytes()
    groups = struct.unpack_from('<300H', index, 80)
    starts = sorted({base for base, _ in STYLES.values()})
    if not all(base in groups for base in starts):
        raise ValueError('Missing expected Zeus lettering groups')
    frames = [glyph(index, data, base+i) for base in starts for i in range(len(GLYPHS))]
    width, height, rows, rects = atlas.pack(frames)
    encoded = base64.b64encode(atlas.png(width, height, rows)).decode('ascii')
    return dict(src='data:image/png;base64,'+encoded, chars=GLYPHS, styles=STYLES, rects=rects)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game', type=Path)
    args = parser.parse_args()
    fonts = extract(args.game / 'DATA')
    atlas.OUTPUT.mkdir(parents=True, exist_ok=True)
    file = atlas.OUTPUT / 'fonts.js'
    file.write_text('const FONTS='+json.dumps(fonts, separators=(',', ':'))+';\n', encoding='ascii')
    print(f"{file.name}: {len(fonts['rects'])} glyphs, {file.stat().st_size:,} bytes")


if __name__ == '__main__':
    main()
