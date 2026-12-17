"""Decode the Industry economy and English labels from the supplied local game."""
import argparse
import json
from pathlib import Path
import struct
from buildings import model
from housing import MODELS
from story import TEXT_BASE, TEXT_HEADER

ROOT = Path(__file__).resolve().parents[1]
SITES = dict(mint=48, masonry=49, foundry=50, timber=51, winery=53,
             press=54, studio=55, guild=56, armory=135)
GOODS = dict(wood=9, bronze=10, marble=11, grapes=12, olives=13,
             armor=18, sculpture=19, oil=20, wine=21)
ROLES = dict(delivery=4, ox=28, lumberjack=55, artisan=58, miner=62)


def difficulty(game, name):
    rows, _ = model(game/'Model'/f'Zeus_Model_{name}.txt')
    # Slot 50 in all supplied models has printed ID 10. Use the actual slot.
    if 'FOUNDRY' not in rows[50][0]:
        raise ValueError(f'Check the Foundry row for {name}')
    return {key:dict(cost=rows[n][1][0], staff=rows[n][1][5]) for key,n in SITES.items()}


def extract(game):
    data = (game/'Zeus_Text.eng').read_bytes()

    def labels(group, names):
        start, count = struct.unpack_from('<II', data, TEXT_HEADER+8*group)
        rows = data[TEXT_BASE+start:].split(b'\0', count)[:count]
        return {key:rows[n].decode('cp1252').strip() for key,n in names.items()}

    levels = [difficulty(game, name) for name in MODELS]
    if [v['staff'] for v in levels[1].values()] != [15,15,15,12,12,12,18,25,18]:
        raise ValueError('Check the supplied Industry models')

    # Workshop input, work and output thresholds in this edition:
    # 0x485310, 0x485360, 0x4855d0, 0x485610, 0x48cfb0, 0x4f8050.
    # A full crew makes 10 points each of the 16 updates per month.
    recipes = {
        key:dict(input=material, output=result, batch=batch, capacity=capacity, work=320)
        for key,material,result,batch,capacity in (
            ('winery', 'grapes', 'wine', 100, 300),
            ('press', 'olives', 'oil', 100, 300),
            ('studio', 'bronze', 'sculpture', 400, 400),
            ('armory', 'bronze', 'armor', 100, 300))
    }
    # 0x48cfb0. Crew limits and silver processing speed indexed by staffing
    # quartile, floor(4 * employed / staff). A closed site sends no workers.
    raw = dict(mint=dict(resource='silver', capacity=300, crew=[0,1,1,2,3]),
               foundry=dict(resource='copper', capacity=500, crew=[0,1,1,2,3]),
               masonry=dict(resource='marble', capacity=800, crew=[0,1,1,1,1]),
               timber=dict(resource='wood', capacity=500, crew=[1,1,2,2,3]))
    mint = dict(rate=[0,1,3,4,6], work=100, input=200, drachmas=100)
    return dict(levels=levels, names=labels(28, SITES), items=labels(23, GOODS),
                units=labels(98, GOODS), roles=labels(64, ROLES), recipes=recipes,
                raw=raw, mint=mint)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game', type=Path)
    rules = extract(parser.parse_args().game)
    out = ROOT/'data/industry.js'
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text('const INDUSTRY='+json.dumps(rules, separators=(',', ':'))+';\n', encoding='ascii')
    print(f"{out.name}: {len(SITES)} tools, {len(MODELS)} difficulty levels, {len(GOODS)} products")
