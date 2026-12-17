#!/usr/bin/env python3
"""Read storage, market and goal data for the opening Athens episode."""
import argparse
import json
from pathlib import Path
import re
import struct
from story import TEXT_HEADER, TEXT_BASE, read_story, save_record

ROOT = Path(__file__).resolve().parents[1]
FACILITIES = {'store': 58, 'fleece': 69, 'wine': 71}
# These are the resource slots in Zeus_Text.eng, including the expansion slots.
RESOURCES = {'fish': 2, 'cheese': 4, 'wheat': 7, 'fleece': 14, 'wine': 21, 'marble': 11}


def workers(game):
    staffing = []
    for model in sorted((game / 'Model').glob('Zeus_Model_*.txt')):
        rows = model.read_text('cp1252').splitlines()
        staffing.append({
            key: int(next(r for r in rows if r.startswith(f'{n},BUILD_')).split('{,')[1].split(',')[5])
            for key, n in FACILITIES.items()
        })
    if len(staffing) != 5 or any(row != staffing[0] for row in staffing):
        raise ValueError('Different facility staffing rules across difficulty levels')
    return staffing[0]


def storage(game, messages):
    # Storehouse help specifies eight item types and 32 loads. The same
    # number of food loads fits the Granary (manual p. 66).
    desc = messages[10]
    spec = re.search(r'up to (\w+) different items - (\d+) loads in total', desc)
    if not spec or spec[1] != 'eight' or 'except for urchins, fish' not in desc:
        raise ValueError('Unrecognized Storehouse capacity or food rules')
    capacity, bays = int(spec[2]), 8
    # The January district has a single Granary with 3,100 free units
    # and one delivery of cheese. Check against its empty state in May.
    def granary(name):
        buildings = save_record((game / 'Save/Kleon' / name).read_bytes(), 35)
        offset, = (i for i in range(0, len(buildings), 280)
                   if buildings[i] == 1 and struct.unpack_from('<H', buildings, i+16)[0] == 57)
        return struct.unpack_from('<H6xH', buildings, offset+86)
    free, cheese = granary('autosave_history.sav')
    if granary('A12may799.sav') != (free + cheese, 0) or capacity * cheese != free + cheese:
        raise ValueError('Inconsistent saved Granary capacity')
    return capacity, bays, cheese


def extract(game):
    data = (game / 'Zeus_Text.eng').read_bytes()
    mm = (game / 'Zeus_MM.eng').read_bytes()
    def group(n):
        pos, count = struct.unpack_from('<II', data, TEXT_HEADER + 8*n)
        return [s.decode('cp1252').strip() for s in data[TEXT_BASE+pos:].split(b'\0', count)[:count]]
    def message(n):
        offset, = struct.unpack_from('<I', mm, 24 + 80*n + 76)
        pos = 24 + 80*1000 + offset
        return mm[pos:mm.index(b'\0', pos)].decode('cp1252')
    messages = {n: message(n) for n in (10, 90, 864)}
    capacity, bays, load = storage(game, messages)
    # Review Goals help and the colony tutorial are separate from the
    # monument dispatch text. The tutorial uses a whole threshold.
    if ('set aside goods for a colony' not in messages[90] or
            'at least 8 amphorae of wine in a Storehouse' not in messages[864]):
        raise ValueError('Unexpected colony goal instructions')
    episode = read_story(game)['episode']
    if any(goal['kind'] not in RESOURCES for goal in episode['goals'] if goal['type'] == 14):
        raise ValueError('Unknown colony goods in this adventure')
    prompt, common, buttons, goods, buildings = map(group, (5, 8, 18, 23, 28))
    episode_ui, work, market, units, orders, goals = map(group, (44, 69, 97, 98, 130, 194))
    labels = dict(
        store=buildings[58], fleece=buildings[69], wine=buildings[71],
        granary=buildings[57], food=buildings[68], post=buildings[62], agora=buildings[63],
        goals=episode_ui[45], goal=episode_ui[276], status=episode_ui[277],
        qualify=goals[58], stock=goals[60], setAside=goals[61], done=goals[62],
        swapBuy=prompt[172], swapSell=prompt[174], setGoods=prompt[28], confirm=prompt[29], short=prompt[30], missing=prompt[31],
        completed=prompt[32], housingMet=goals[91], housingLost=goals[92],
        goodsMet=goals[95], goodsLost=goals[96],
        no=buttons[0], yes=buttons[1], cancel=buttons[2], ok=buttons[3],
        stockpiling=orders[25], notStockpiling=orders[26],
        buying=market[18], notBuying=market[11], noGoods=market[12],
        noSupply=market[14], tooDistant=market[15], stockpiled=market[16],
        distributing=market[17], noLabor=market[19],
        storing=orders[5], space=orders[6], loads=orders[7], quantity=orders[8],
        orders=orders[9], limit=orders[10], waiting=orders[30],
        employee=common[12], employees=common[13], needed=work[0],
        noRoad=work[4], labor=work[3], fullStaff=work[15],
    )
    return dict(staff=workers(game), capacity=capacity, bays=bays, load=load,
                orders=[orders[i] for i in (0, 2, 3, 1)],
                items={kind: goods[i] for kind, i in RESOURCES.items()},
                units={kind: units[i] for kind, i in RESOURCES.items()}, labels=labels)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game', type=Path)
    args = parser.parse_args()
    goods = extract(args.game)
    output = ROOT / 'data/goods.js'
    output.parent.mkdir(exist_ok=True, parents=True)
    output.write_text('const GOODS=' + json.dumps(goods, separators=(',', ':')) + ';\n', encoding='ascii')
    print(f"{output.name}: {goods['bays']} bays, {goods['capacity']} loads, {goods['load']} units per load")
