"""Campaign gates for the supplied Athens PAK's first two parent episodes.

Model IDs are physical rows (the Normal file prints 10 on Foundry row 50).
first/second describe campaign permission. A live menu also tests resources,
placement, unique buildings and events. None means a live check is needed.
"""
from pathlib import Path
import struct
from story import save_record

# Native build-menu resolver 0x402b80. Addresses relative to scenario at
# 0x902928. Dock and Trading Post share the partner check at 0x5b9410.
FLAGS = {
    9:0x45e, 15:0x452, 16:0x454, 17:0x456, 18:0x458,
    48:0x40a, 53:0x424, 54:0x40e, 55:0x426, 57:0x416,
    58:0x41a, 60:0x41c, 62:0x41c, 63:0x418, 64:0x410,
    73:0x42e, 74:0x42c, 76:0x434, 77:0x42a, 78:0x430,
    79:0x422, 80:0x41e, 81:0x428, 82:0x420, 117:0x43a,
    118:0x446, 120:0x440, 121:0x432, 122:0x436, 123:0x43e,
    124:0x438, 125:0x43c, 126:0x448, 127:0x450, 128:0x444,
    129:0x442, 130:0x44a, 131:0x44e, 132:0x44c, 133:0x42e,
    135:0x45a, 136:0x45c, 145:0x442, 146:0x442,
}
NOTES = {
    53:'Requires grapes.', 54:'Requires olives.', 55:'Requires bronze.',
    60:'Requires an eligible sea trade partner.', 62:'Requires an eligible land trade partner.',
    73:'Requires wheat.', 80:'Only one stadium per city.', 117:'Only one palace per city.',
    125:'An event must also unlock a particular hero.',
    133:'Requires wheat.', 135:'Requires bronze.', 136:'Requires wood and armor.',
}
# Runtime IDs, Zeus_Text.eng group 23. Imported goods do not unlock a farm.
# Neither of these two chapters offers a sanctuary that adds local production.
LOCAL = {
    31:(7,), 32:(6,), 33:(5,), 35:(12,), 36:(13,), 37:(12,13),
    39:(4,), 40:(14,), 41:(14,), 42:(4,), 44:(2,), 45:(1,), 46:(3,),
    49:(11,), 50:(10,), 51:(9,),
}
GOODS = {1:'urchin', 2:'fish', 3:'meat', 4:'cheese', 5:'carrots', 6:'onions',
         7:'wheat', 9:'wood', 10:'bronze', 11:'marble', 12:'grapes', 13:'olives', 14:'fleece'}


def extract(game):
    game = Path(game)
    pak = (game / 'Adventures/@Athens through the Ages.pak').read_bytes()
    if (struct.unpack_from('<III', pak) != (8871, 5, 6) or
            [struct.unpack_from('<I', pak, 28 + n*356)[0] for n in range(2)] != [402, 403]):
        raise ValueError('Different Athens campaign layout')
    chapters = [pak[7140+n*2032:7140+(n+1)*2032] for n in range(2)]
    # At episode start 0x420390 transfers this list to the player city. The
    # local check at 0x460b40 searches the first 14 slots. This old PAK uses
    # legacy resource numbering. Cheese (4) retains its ID after conversion.
    local = [c[0x7a8:0x7bc] for c in chapters]
    if local != [bytes([4])+bytes(19)]*2:
        raise ValueError('Recheck Athens production and legacy resource IDs')
    for slot in ('A12entry', 'autosave_history', 'A12may799'):
        data = (game / f'Save/Kleon/{slot}.sav').read_bytes()
        scenario = save_record(data, 9)
        cities = save_record(data, 7)
        player = [cities[p+168:p+182] for p in range(0,len(cities),572)
                  if cities[p] and cities[p+2] == 0]
        if scenario[0x40a:0x460] != chapters[0][0x40a:0x460] or player != [local[0][:14]]:
            raise ValueError(f'Unexpected opening permissions or production in {slot}')

    rows = {}
    def add(model, states, kind, source, note=''):
        first, second = states
        rows[model] = dict(first=first, second=second, kind=kind, source=source, note=note)
    for model in (2, 28, 29):
        add(model, [True, True], 'base', 'Build menu 0x402b80')
    for model, offset in FLAGS.items():
        values = [struct.unpack_from('<H', c, offset)[0] for c in chapters]
        if any(v > 1 for v in values):
            raise ValueError(f'Unexpected scenario flag at {offset:#x}')
        add(model, map(bool, values), 'permission', f'Scenario +{offset:#x}', NOTES.get(model, ''))
    for model, needs in LOCAL.items():
        labels = ' or '.join(GOODS[g] for g in needs)
        add(model, [any(g in city[:14] for g in needs) for city in local], 'resource',
            'Scenario +0x7a8', f'Requires local production of {labels}.')

    # Saved myth records here are 224 bytes each, expanded to 300 in memory.
    # 0x586f70, 0x5871a0 and 0x4e6010 check friendly slots 12 through 17.
    shrines = []
    for n in range(2):
        pos = 0x8b98+n*224
        gods = struct.unpack_from('<24i', pak, pos)
        active = {gods[i] for i in range(12,18) if pak[pos+0xc4+i] and gods[i] >= 0}
        if pak[pos+0xdc] != len(active) or active != (set() if n == 0 else {7}):
            raise ValueError('Recheck Athens sanctuary permissions and production bonuses')
        shrines.append(active)
    for model in range(84,98):
        add(model, [model-84 in active for active in shrines], 'sanctuary',
            'Myth +0xc4, +0xdc', 'Subject to the sanctuary limit and existing sanctuaries.')
    add(56, list(map(bool, shrines)), 'sanctuary', 'Myth +0xdc', 'Requires an available or existing sanctuary.')
    for model, item in enumerate(('food', 'fleece', 'olive oil', 'wine', 'armor'), 68):
        add(model, [True, True] if model == 68 else [None, None], 'goods',
            'Build menu 0x402b80', f'Requires an Agora stall and access to {item}.')
    add(119, [None, None], 'award', 'City awards', 'Requires an earned monument.')
    return rows
