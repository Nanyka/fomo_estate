"""Reproduce the short Athens immigration test from the supplied model, save and captures."""
import argparse
import hashlib
import json
from pathlib import Path
import struct
from terrain import read_block

ROOT = Path(__file__).resolve().parents[1]
MODEL = 'Model/Zeus_Model_Easy.txt'
SAVE = 'Save/Reften/Run01.sav'


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def read_test(game):
    lines = (game / MODEL).read_text('latin1').splitlines()
    hut = next(line for line in lines if line.startswith('1: Hut,{,'))
    capacity = int(hut.split('{,')[1].split(',')[17])
    data = (game / SAVE).read_bytes()
    pos = 0
    plots = []
    for i in range(36):
        packed, _, width, count, _ = struct.unpack_from('<5I', data, 8 + 20*i)
        if packed:
            block, pos = read_block(data, pos, width*count)
        else:
            block = data[pos:pos + width*count]
            pos += width*count
        if i == 9:
            # The save omits the perimeter on each side of the 228-square grid.
            entry = [v+1 for v in struct.unpack_from('<hh', block, 908)]
        if i == 35:
            if (width, count) != (280, 4000):
                raise ValueError('Unexpected building record layout')
            for n in range(count):
                row = block[n*width:(n+1)*width]
                if row[0] and struct.unpack_from('<H', row, 16)[0] == 2:
                    coords = [v+1 for v in struct.unpack_from('<hh', row, 6)]
                    if coords[0]+228*coords[1] != struct.unpack_from('<I', row, 12)[0]:
                        raise ValueError('Inconsistent saved plot index')
                    plots.append(coords)
    if len(plots) != 3 or capacity != 8 or entry != [157, 181]:
        raise ValueError('Expected the three-plot Athens save at Mortal difficulty')
    return dict(entry=entry, plots=plots, capacity=capacity)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game', type=Path)
    parser.add_argument('run', type=Path, help='reference10/original/run2')
    args = parser.parse_args()
    trial = read_test(args.game)
    times = dict(line.split()[:2] for line in (args.run/'times.txt').read_text().splitlines())
    inputs = {f: digest(args.game / f) for f in (SAVE, MODEL, 'DATA/SprMain.sg3', 'DATA/SprMain.555')}
    frames = {}
    for key, f, label, hint in [
        ('arrivals', 12, 'First arrivals', 'Three families approach the plots. No one has moved in yet.'),
        ('huts', 16, 'Occupied huts', 'Three huts house twelve people. One more family can move into each hut.'),
    ]:
        original = args.run / f'f{f:04d}.jpg'
        file = key + '.jpg'
        raw = original.read_bytes()
        if not raw.startswith(b'\xff\xd8'):
            raise ValueError(original)
        (ROOT/'reference'/file).write_bytes(raw)
        frames[key] = dict(file=file, original='reference10/original/run2/'+original.name,
                           sha256=digest(original), seconds=float(times[str(f)]),
                           label=label, hint=hint)
    meta = dict(game=inputs, frames=frames)
    (ROOT/'reference/arrivals.json').write_text(json.dumps(meta, indent=2)+'\n')
    trial['times'] = {k: v['seconds'] for k, v in frames.items()}
    (ROOT/'data/arrival.js').write_text('const ARRIVAL='+json.dumps(trial)+';\n')
    print(trial)


if __name__ == '__main__':
    main()
