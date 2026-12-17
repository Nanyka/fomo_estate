#!/usr/bin/env python3
"""Read the supplied Pier buildings, harbor workers and sea traders."""
import argparse
import base64
import json
from pathlib import Path
import struct
import atlas
import safetyart
import walkers


def extract(game):
    folder = game / 'DATA'
    main = safetyart.read(folder, 'SprMain')
    ambient = safetyart.read(folder, 'SprAmbient')
    sprites = list(atlas.read_sheet(folder, 'General', [463, 464, 465, 466, 469]))
    heights = {k: h for k, w, h, _ in sprites}
    if list(heights.values()) != [69, 79, 88, 74, 64]:
        raise ValueError('Different Pier bases')

    # Native harbor-worker tables used by the Pier office and loading
    # platform. Their coordinates refer to the western tile's upper corner.
    tables = (game / 'Zeus.exe').read_bytes()
    anim = {}

    def activity(label, base, address, bitmap, title):
        tag, count, _, _, x, y = struct.unpack_from('<6i', tables, address)
        group = tag - 8193  # SprAmbient group numbers begin at 0x2001
        if not (4 <= group <= 13 and 30 <= count <= 39):
            raise ValueError('Different Pier worker table')
        first = ambient[2][group]
        safetyart.sequence(ambient, group, first, count, 1, bitmap, title)
        seq = []
        for n in range(first, first+count):
            w, h, ax, ay, rgb = walkers.decode(*ambient[:2], n)
            key = 'dock' + str(n)
            sprites.append((key, w, h, rgb))
            seq.append((key, x-ax, heights[base] - (15 if base == 'G469' else 45) + y-ay))
        anim[label] = seq

    activity('office', 'G469', 0x1f8984, 4, 'SnD_PierOfficeWorker')
    for facing in range(4):
        base = f'G{463+facing}'
        activity('loader'+str(facing), base, 0x1f89e4+24*facing, 6, 'SnD_DockLoader')
        activity('watch'+str(facing), base, 0x1f8a44+24*facing, 3, 'SnD_DockLooker')

    roles, cycles, anchors, contacts = {}, [], {}, {}
    for role, group, first, count, facings in (
            ('tradeShip', 211, 10420, 4, 16), ('tradeShipDocked', 213, 10580, 1, 8)):
        safetyart.sequence(main, group, first, count, facings, 49, 'TradeShip')
        variant = roles[role] = len(cycles)
        cycles.append(count)
        contacts[role] = [(0, -9)] * 8
        for direction in range(8):
            # Walking headings start at N, the 16-way sail animation at NNE.
            facing = (direction * (facings // 8) - 1) % facings
            for n in range(count):
                w, h, ax, ay, rgb = walkers.decode(*main[:2], first+n*facings+facing)
                key = f'{variant}:{direction}:{n}'
                anchors[key] = (ax, ay)
                sprites.append((key, w, h, rgb))
    w, h, rows, rects = atlas.pack(sprites)
    return dict(src='data:image/png;base64,' + base64.b64encode(walkers.rgba_png(w,h,rows)).decode('ascii'),
                roles=roles, cycles=cycles, contacts=contacts, anim=anim,
                rects={key: rect+anchors.get(key, ()) for key, rect in rects.items()})


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game', type=Path)
    result = extract(parser.parse_args().game)
    out = Path(__file__).resolve().parents[1] / 'data' / 'seaart.js'
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text('const SEAART=' + json.dumps(result, separators=(',', ':')) + ';\n', encoding='ascii')
    print(f'{out.name} · {len(result["rects"])} harbor and trade ship frames')
