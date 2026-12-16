"""Read the supplied difficulty tables, safety figures and in-game English text."""
import argparse
import json
from pathlib import Path
import struct
from building_notes import TOOLS
from buildings import model
from housing import MODELS
from story import TEXT_HEADER, TEXT_BASE

ROOT = Path(__file__).resolve().parents[1]
ROLES = dict(superintendent=8, disgruntled=22, thief=23, mugger=27, vandal=29,
             healer=32, watchman=61, plagued=66)
SPEECH = dict(vandal=206, thief=207, mugger=208, disgruntled=209, healer=239,
              superintendent=240, watchman=241)


def difficulty(folder, name):
    rows, homes = model(folder/f'Zeus_Model_{name}.txt')
    buildings = {}
    for slot, (key, *_) in sorted(TOOLS.items()):
        if not key:
            continue
        v = rows[slot][1]
        buildings[key] = dict(cost=v[0], staff=v[5], fire=v[6], damage=v[7], riskReducer=v[9])
    # Count actual columns. The comments after the fourth house column skip an index.
    # House 1 (Hut) has its own building model in physical slot 2.
    houses = [None]
    for stage, h in enumerate(homes[:7], 1):
        v = rows[stage+1][1]
        houses.append(dict(crimeBase=h[15], crime=h[14], disease=h[20], fire=v[6], damage=v[7]))

    raw = (folder/f'Figure_model_{name.lower()}.txt').read_text('cp1252')
    figures = {}
    table = raw.split('ALL FIGURES')[1].split('ALL ENEMIES')[0]
    lines = [line for line in table.splitlines() if '{,' in line]
    for role, number in ROLES.items():
        header, data = lines[number].split('{,')
        if int(header.split(',')[0]) != number or not header.split(',')[1].lower().startswith(role):
            raise ValueError(f'Check {role} in {name} figure table')
        v = [int(x) for x in data.split(',')[:10]]
        figures[role] = dict(id=number, hp=v[1], speed=v[8], frequency=v[9])
    return dict(buildings=buildings, houses=houses, figures=figures)


def messages(data):
    def group(number):
        start, count = struct.unpack_from('<II', data, TEXT_HEADER+8*number)
        return [s.decode('cp1252').strip() for s in data[TEXT_BASE+start:].split(b'\0', count)[:count]]

    # Staff messages run from full staff down to none. Infirmary omits the
    # pair of patrol messages. The supplied Watchpost description is a dot.
    inspect = {}
    titles = group(28)
    for key, slot, number, first in [('infirmary',76,76,2), ('maintenance',121,104,4), ('watch',124,164,4)]:
        lines = group(number)
        if lines[0] != titles[slot]:
            raise ValueError(f'Check {key} inspection group {number}')
        inspect[key] = dict(name=lines[0], description='' if lines[1]=='.' else lines[1],
                            patrol=lines[2:first], staff=lines[first:first+6], fire=lines[first+6])
    role_names = group(64)
    roles = {role:role_names[number] for role, number in ROLES.items()}
    speech = {role:group(number) for role, number in SPEECH.items()}
    overlay, advice, aide, labels = group(66), group(61), group(56), group(14)
    return dict(inspect=inspect, roles=roles, walkers=speech,
                views=dict(hygiene=labels[6], maintenance=labels[7], unrest=labels[8]),
                healer=overlay[22:26], food=overlay[26:28], fire=overlay[28:35],
                damage=overlay[35:41], unrest=overlay[41:47], infected=overlay[8],
                aboutToProduceCriminal=overlay[7], burning=group(111)[:2],
                hygiene=aide[2:13], cityHygiene=advice[116:127], cityUnrest=advice[138:144],
                foodCoverage=aide[46:57], healerCoverage=aide[35:46],
                plagues=aide[58:63], diseases=aide[63:68], crimes=aide[76:80])


def extract(game):
    levels = [difficulty(game/'Model', name) for name in MODELS]
    if [levels[1]['buildings'][k]['staff'] for k in ('infirmary','watch','maintenance')] != [11,6,5]:
        raise ValueError('Check the supplied safety models')
    # Static threshold tables used by this release. Rows store an exclusive
    # upper bound and the bonus or the chance in ten thousand.
    raw = (game/'Zeus.exe').read_bytes()
    def pairs(pos,n):
        return [struct.unpack_from('<ii',raw,pos+8*i) for i in range(n)]
    bonus = pairs(0x241ed0,10)
    plague = pairs(0x1f84a8,7)
    loss = struct.unpack_from('<5d',raw,0x1f8480)
    if bonus[0]!=(100,80) or plague[-2]!=(75,25) or loss[2]!=.5:
        raise ValueError('Check the supplied health and plague tables')
    crime = pairs(0x25e898,4)
    if [v for k,v in crime]!=[22,27,23,29]:
        raise ValueError('Check crime thresholds')
    return dict(levels=levels, bonus=bonus, plague=plague, loss=loss, crime=crime,
                text=messages((game/'Zeus_Text.eng').read_bytes()))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game', type=Path)
    parser.add_argument('--output', type=Path, default=ROOT/'data/safety.js')
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    result = extract(args.game)
    content = 'const SAFETY='+json.dumps(result, separators=(',',':'))+';\n'
    if args.check:
        if args.output.read_text('ascii') != content:
            raise SystemExit('Safety tables out of date')
    else:
        args.output.parent.mkdir(exist_ok=True, parents=True)
        args.output.write_text(content, encoding='ascii')
    print(f"{args.output.name} · {len(result['levels'])} difficulties · "
          f"{len(result['levels'][0]['buildings'])} buildings · {len(ROLES)} figure models")
