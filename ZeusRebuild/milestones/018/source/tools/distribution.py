"""Read the supplied edition's vendor, storage, price and trade records."""
import argparse
import json
from pathlib import Path
import struct
from buildings import model
from housing import MODELS
from tradedata import CITY_SIZE, TEXT_HEADER, TEXT_BASE, save_record

ROOT = Path(__file__).resolve().parents[1]
TOOLS = dict(pier=60, great=64, oil=70, arms=72, horse=73, ranch=133)
GOODS = dict(urchin=1, fish=2, meat=3, cheese=4, carrots=5, onions=6, wheat=7,
             wood=9, bronze=10, marble=11, grapes=12, olives=13, fleece=14,
             horse=15, armor=18, sculpture=19, oil=20, wine=21)


def extract(game):
    text = (game/'Zeus_Text.eng').read_bytes()

    def group(n):
        pos, count = struct.unpack_from('<II', text, TEXT_HEADER + 8*n)
        return [s.decode('cp1252').strip() for s in text[TEXT_BASE+pos:].split(b'\0', count)[:count]]

    cities, labels, buildings, agora, orders = map(group, (21, 23, 28, 97, 130))
    levels = []
    for name in MODELS:
        rows, _ = model(game/'Model'/f'Zeus_Model_{name}.txt')
        levels.append({k: dict(cost=rows[n][1][0], staff=rows[n][1][5]) for k,n in TOOLS.items()})
        if rows[133][1][8] != 10:
            raise ValueError('Different ranch feed requirement')
    # Unrestricted exercises can use the two original overland partners'
    # additional goods plus the Delos and Odessos maritime records.
    snapshot = (game/'Save/Kleon/A12may799.sav').read_bytes()
    slots = save_record(snapshot, 7)
    idx = {i:k for k,i in GOODS.items()}
    prices = struct.unpack('<36I', save_record(snapshot, 8))
    partners = []
    for number in (3, 4, 5, 7):
        record = slots[number*CITY_SIZE:(number+1)*CITY_SIZE]
        rows = []
        for selling, offset in ((False,196), (True,188)):
            for product in record[offset:offset+8]:
                if not product or not record[96+product]:
                    continue
                rows.append(dict(kind=idx[product], label=labels[product], price=prices[product],
                                 yearly=record[96+product], export=selling, **{'from': 0}))
        partners.append(dict(id=number, name=cities[record[3]], month=0, sea=number in (5,7), rows=rows))
    if [p['name'] for p in partners] != ['Thermopylai', 'Marathon', 'Odessos', 'Delos']:
        raise ValueError('Different trade records')
    return dict(levels=levels, names={k:buildings[i] for k,i in TOOLS.items()},
                items={k:labels[i] for k,i in GOODS.items()},
                prices={k:prices[i] for k,i in GOODS.items() if prices[i]}, partners=partners,
                market=agora, orders=orders[:39], feed=10)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game', type=Path)
    result = extract(parser.parse_args().game)
    out = ROOT/'data/distribution.js'
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text('const DISTRIBUTION='+json.dumps(result, separators=(',', ':'))+';\n', encoding='ascii')
    print(f"{out.name} · {len(result['prices'])} prices · {len(result['partners'])} partners")
