"""Extract the five local housing and appeal models and tax sentiment table."""
import argparse
import json
from pathlib import Path
import struct
from building_notes import TOOLS
from buildings import model
from housing import MODELS
from story import TEXT_HEADER, TEXT_BASE

ROOT = Path(__file__).resolve().parents[1]
ADDITIONS = {9:'elite',79:'gym',80:'stadium',122:'tax'}
DECOR = {i:TOOLS[i][0] for i in (15,16,17,18,118,119,126,127,128,129,145,146)}
FIELDS = ('low high culture water stadium soldiers maxHorses horse food fleece oil wine '
          'arms maxArms crime crimeBase unused capacity tax vacant disease').split()

def road_frames(exe):
    """Expand the eight-neighbor rules at 0x6371f0 for the default orientation."""
    rules = [exe[p:p+9] for p in range(0x2371f0, 0x2371f0+48*20, 20)]
    frames = [next(r[8] for r in rules if all(v == 2 or v == ((mask >> i) & 1)
                                            for i,v in enumerate(r[:8])))
              for mask in range(256)]
    if (frames[0], frames[17], frames[68], frames[255]) != (12, 0, 1, 48):
        raise ValueError('Different road table')
    return frames

def extract(game):
    text = (game/'Zeus_Text.eng').read_bytes()
    start, count = struct.unpack_from('<II', text, TEXT_HEADER+8*28)
    labels = [s.decode('cp1252').strip() for s in text[TEXT_BASE+start:].split(b'\0', count)[:count]]
    taxes = []
    for line in (game/'Model/Tax_Sentiment_Model.txt').read_text('cp1252').splitlines():
        if '{,' not in line:
            continue
        name, data = line.split('{,')
        rate, *sentiment = [int(x) for x in data.split(',')[:6]]
        taxes.append(dict(name=name.split(',')[0].strip(),rate=rate,sentiment=sentiment))
    if len(taxes)!=7 or taxes[3]['rate']!=9:
        raise ValueError('Different tax rates')
    levels=[]
    slots={i:v[0] for i,v in TOOLS.items() if v[0]}
    slots.update(ADDITIONS)
    slots[169]='rubble'
    for difficulty in MODELS:
        rows, houses = model(game/'Model'/f'Zeus_Model_{difficulty}.txt')
        def home(i):
            rule=dict(zip(FIELDS,houses[i-2]))
            del rule['unused'],rule['vacant']
            rule.update(name='Hut' if i==2 else labels[i],fire=rows[i][1][6],damage=rows[i][1][7])
            return rule
        def building(i):
            v=rows[i][1]
            return dict(cost=v[0],staff=v[5])
        appeal = {k:rows[i][1][1:5] for i,k in slots.items() if rows[i][1][1]}
        levels.append(dict(common=[None]+[home(i) for i in range(2,9)], vacant=home(9),
                           elite=[home(i) for i in range(10,15)], appeal=appeal,
                           decoration={k:rows[i][1][0] for i,k in DECOR.items()},
                           facilities={k:building(i) for i,k in ADDITIONS.items()}))
    return dict(levels=levels,decorNames={k:labels[i] for i,k in DECOR.items()},roadFrames=road_frames((game/'Zeus.exe').read_bytes()),taxes=taxes,names={k:labels[i] for i,k in ADDITIONS.items()})

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('game',type=Path)
    data=extract(p.parse_args().game)
    out=ROOT/'data/residential.js'
    out.write_text('const RESIDENTIAL='+json.dumps(data,separators=(',',':'))+';\n',encoding='ascii')
    print('residential.js · 5 difficulties · 13 stages · 7 tax settings')
