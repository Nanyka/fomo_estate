#!/usr/bin/env python3
"""Read the two trade routes in Unlikely Beginnings from local campaign and save data."""
import argparse
import json
from pathlib import Path
import re
import struct
from story import TEXT_HEADER, TEXT_BASE, read_story, save_record

ROOT = Path(__file__).resolve().parents[1]
# The supplied adventure predates the resource slots added for Poseidon.
# Resource numbers in a running save and Zeus_Text.eng include those slots.
RESOURCES = [i for i in range(23) if i not in (8, 16, 17)]
CITY_SIZE = 572
EVENT_SIZE = 124


def post_settings(game, may):
    models = sorted((game / 'Model').glob('Zeus_Model_*.txt'))
    staffing = []
    for model in models:
        lines = model.read_text('cp1252').splitlines()
        post = next(s for s in lines if s.startswith('62,BUILD_TRADING_POST,'))
        staffing.append(int(post.split('{,')[1].split(',')[5]))
    if len(staffing) != 5 or set(staffing) != {24}:
        raise ValueError('Trading post employment requirements differ')

    # Match the saved building to its separate orders record by building ID.
    buildings = save_record(may, 35)
    post_id, = [k // 280 for k in range(0, len(buildings), 280)
                if buildings[k] == 1 and struct.unpack_from('<H', buildings, k+16)[0] == 62]
    orders = save_record(may, 81)
    row, = [orders[k:k+268] for k in range(0, len(orders), 268)
            if orders[k+8] and struct.unpack_from('<I', orders, k+4)[0] == post_id]
    # The limits use units of 100 per load. The May save follows both clicks
    # on the purchasing buttons in the original Thermopylai recording.
    limits = set(struct.unpack_from('<23H', row, 52)) | set(struct.unpack_from('<23H', row, 124))
    if limits != {6000} or [row[196+i] for i in (2, 14, 7)] != [5, 5, 8]:
        raise ValueError('Unexpected saved order limits or buying state')
    return limits.pop() // 100, staffing[0]


def extract(game):
    episode = read_story(game)['episode']
    pak = (game / 'Adventures/@Athens through the Ages.pak').read_bytes()
    text = (game / 'Zeus_Text.eng').read_bytes()
    def group(n):
        pos, count = struct.unpack_from('<II', text, TEXT_HEADER + 8*n)
        return [s.decode('cp1252').strip() for s in text[TEXT_BASE+pos:].split(b'\0', count)[:count]]
    cities, labels = group(21), group(23)
    entry, aug, may = [(game / f'Save/Kleon/A12{slot}.sav').read_bytes()
                       for slot in ('entry', 'aug', 'may799')]
    capacity, needed = post_settings(game, may)
    prices = struct.unpack('<36I', save_record(entry, 8))
    if (tuple(prices[i] for i in RESOURCES) != struct.unpack_from('<20I', pak, 404378)
            or not save_record(entry, 8) == save_record(aug, 8) == save_record(may, 8)):
        raise ValueError('Campaign and save trade prices differ')

    # The one scheduled year-zero Supply Increase affects the fleece quota.
    events = [pak[38872+i*EVENT_SIZE:38872+(i+1)*EVENT_SIZE] for i in range(150)]
    index, = [i for i, ev in enumerate(events) if ev[2] == 21 and ev[22:24] == b'\0\0']
    source = events[index]
    month, affected, resource = source[3], source[30], RESOURCES[source[6]]
    history = save_record(may, 134)
    if not any(struct.unpack_from('<iBBxxHB', history, k) ==
               (episode['year'], month, affected, 3042, resource)
               for k in range(0, len(history), 16)):
        raise ValueError('Missing supply change in the May save')
    raw = (game / 'Model/Zeus eventmsg.txt').read_text('cp1252')
    phrase = re.search(r'(?m)^PHRASE_CONDENSED_supply_change_initial_announcement_I\s+"([^"]+)"', raw)[1]

    # The city table contains routes for later episodes as well. Choose only
    # the two cities activated in this episode and restrict them to products
    # available to Athens. The first and last saves bracket the new imports.
    before, during, after = [save_record(s, 7) for s in (entry, aug, may)]
    initial = save_record(entry, 4)[10644:10680]
    available = save_record(may, 4)[10644:10680]
    access = {i: 0 for i, flag in enumerate(initial) if flag}
    partners = []
    for activation in episode['events']:
        name, start = activation['city'], activation['month']
        offset, = [k for k in range(0, len(before), CITY_SIZE)
                   if cities[before[k+3]] == name and before[k]]
        city_id = offset // CITY_SIZE
        rows = []
        # The first list names goods bought by the partner. The second
        # names goods sold to Athens. The UI shows the imports first.
        for export, pos in ((False, 196), (True, 188)):
            for product in before[offset+pos:offset+pos+8]:
                if not product or not available[product]:
                    continue
                q = offset + 96 + product
                yearly = after[q]
                since = start
                if before[q] != yearly:
                    if (city_id, product, before[q], during[q], yearly) != (affected, resource, 0, 0, 12):
                        raise ValueError('Unrecognized trade quota change')
                    since = month
                if not yearly:
                    continue
                if not export:
                    access[product] = min(access.get(product, since), since)
                rows.append(dict(kind=labels[product].lower(), label=labels[product],
                                 price=prices[product], yearly=yearly, export=export,
                                 product=product, **{'from': since}))
        partners.append(dict(id=city_id, name=name, month=start, rows=rows))

    # Infer the first month of re-export from the opening of a source
    # route. The recordings cover August and February, not every month.
    for partner in partners:
        for row in partner['rows']:
            product = row.pop('product')
            if row['export']:
                row['from'] = max(row['from'], access[product])
    name = cities[before[affected*CITY_SIZE+3]]
    announcement = phrase.replace('[city_name]', name).replace('[itemshort]', labels[resource])
    # The college is rubble in the trade recording. Map cells in the saves
    # already use parent-grid indices, unlike building coordinates.
    flags = struct.unpack('<51984I', save_record(may, 17))
    debris = [i for i, mask in enumerate(flags) if mask & 4096 and 134 <= i // 228 <= 136]
    if len(debris) != 9:
        raise ValueError('Unexpected rubble in the Athens district')
    return dict(capacity=capacity, needed=needed, partners=partners, rubble=debris,
                news=dict(month=month, text=announcement))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game', type=Path)
    args = parser.parse_args()
    trade = extract(args.game)
    output = ROOT / 'data/trade.js'
    output.parent.mkdir(exist_ok=True, parents=True)
    output.write_text('const TRADE=' + json.dumps(trade, separators=(',', ':')) + ';\n', encoding='ascii')
    print(f"{output.name}: {len(trade['partners'])} trading partners, {trade['capacity']} loads per post")
