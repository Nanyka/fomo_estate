"""Read the civic structures used in the Theseus exercise."""
from pathlib import Path
import re, json, argparse, struct
from story import save_record
ROOT=Path(__file__).resolve().parents[1]
def extract(game):
    folder=game/'Model'
    kinds=dict(palace=117,park=128,column=129,wall=130,gate=131,flowers=15,hall=125,
               dairy=42,granary=57,store=58,agora=63,fountain=74,maintenance=121,infirmary=76,watch=124,
               college=77,drama=78,podium=81,theater=82)
    levels=[]
    for level in ('VeryEasy','Easy','Normal','Hard','Impossible'):
        table=(folder/('Zeus_Model_'+level+'.txt')).read_text('cp1252').splitlines()
        def row(n):
            line=next(v for v in table if v.startswith(str(n)+',BUILD_'))
            return list(map(int,line.split('{,')[1].split(',')[:5]))
        levels.append(dict(rubble=[0,-2,1,1,2],**{key:row(n) for key,n in kinds.items()}))
    palace=[[int(v) for v in m] for m in re.findall(r'\{(\d+),(\d+),\s*(\d+),',(folder/'palace.txt').read_text('cp1252'))]
    if len(palace)!=24 or any(t[2] not in range(3,7) for t in palace):raise ValueError('Different palace layout')
    episode=save_record((game/'Save/Kleon/A12may799.sav').read_bytes(),9)
    points=zip(struct.unpack_from('<8h',episode,0x2e8),struct.unpack_from('<8h',episode,0x308))
    return dict(levels=levels,palace=palace,incursions=[[x+1,y+1] for x,y in points if min(x,y)>=0])
if __name__=='__main__':
    args=argparse.ArgumentParser(description=__doc__)
    args.add_argument('game',type=Path)
    (ROOT/'data/civic.js').write_text('const CIVIC='+json.dumps(extract(args.parse_args().game),separators=(',',':'))+';\n')
