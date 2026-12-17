"""Read the supplied Husbandry model, calendar and English labels for the sandbox."""
import argparse
import json
from pathlib import Path
import struct
from buildings import model
from housing import MODELS
from story import TEXT_BASE, TEXT_HEADER

ROOT = Path(__file__).resolve().parents[1]
SITES = dict(wheat=31, onion=32, carrot=33, vine=35, olive=36, grower=37,
             sheep=40, carder=41, fishery=44, urchin=45, hunter=46)
GOODS = dict(urchin=1, fish=2, meat=3, carrots=5, onions=6, wheat=7,
             grapes=12, olives=13, fleece=14)
FIGURES = dict(grower=5, boat=25, shepherd=30, urchin=44, sheep=49, boar=51, hunter=53)


def level(folder, name):
    rows, _ = model(folder/f'Zeus_Model_{name}.txt')
    return {key:dict(cost=rows[n][1][0], staff=rows[n][1][5]) for key,n in SITES.items()}


def figures(folder, name):
    table = (folder/f'Figure_model_{name.lower()}.txt').read_text('cp1252')
    rows = [line for line in table.split('ALL FIGURES')[1].split('ALL ENEMIES')[0].splitlines()
            if '{,' in line]
    result = {}
    for key, n in FIGURES.items():
        header, data = rows[n].split('{,')
        if int(header.split(',')[0]) != n:
            raise ValueError(f'Check figure {n} in {name}')
        v = [int(x) for x in data.split(',')[:9]]
        result[key] = dict(hp=v[1], attack=v[2], armor=v[3], missile=v[5],
                           range=v[6], cooldown=v[7], speed=v[8])
    return result


def harvest(game):
    # This release stores four zero-based month slots per crop, padded with -1.
    # Row six (oranges) belongs to Poseidon. Emit one-based months for the HUD.
    raw = (game/'Zeus.exe').read_bytes()
    months = struct.unpack_from('<24i', raw, 0x1d9288)
    if list(months[::4]) != [9,0,6,3,3,10] or any(m != -1 for i,m in enumerate(months) if i%4):
        raise ValueError('Different harvest table in supplied game')
    return dict(zip(('vine', 'olive', 'wheat', 'onion', 'carrot'), (m+1 for m in months[::4])))


def extract(game):
    data = (game/'Zeus_Text.eng').read_bytes()
    def labels(group, names):
        start, count = struct.unpack_from('<II', data, TEXT_HEADER+8*group)
        rows = data[TEXT_BASE+start:].split(b'\0', count)[:count]
        return {key:rows[n].decode('cp1252').strip() for key,n in names.items()}

    levels = [level(game/'Model', name) for name in MODELS]
    if [v['staff'] for v in levels[1].values()] != [10,10,10,0,0,12,0,8,10,10,8]:
        raise ValueError('Check the supplied Husbandry models')
    # 0x4a97d0 caps growth at 1920. 0x4a9a30 scales whole percents to
    # eight loads per field. 0x4aa780, 0x4ab6f0 govern orchard care.
    # 0x4ab210 limits picking staff and available space for each fruit.
    growth = dict(max=1920, updates=16, full=8, fast=19, slow=8, care=160,
                  window=3, team=4, limit=500)
    return dict(levels=levels, names=labels(28, SITES), items=labels(23, GOODS),
                units=labels(98, GOODS), figures=[figures(game/'Model', name) for name in MODELS],
                roles=labels(64, FIGURES), harvest=harvest(game), growth=growth)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game', type=Path)
    rules = extract(parser.parse_args().game)
    out = ROOT/'data/husbandry.js'
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text('const HUSBANDRY='+json.dumps(rules, separators=(',', ':'))+';\n', encoding='ascii')
    print(f"{out.name}: {len(SITES)} tools, {len(MODELS)} difficulty levels, {len(GOODS)} products")
