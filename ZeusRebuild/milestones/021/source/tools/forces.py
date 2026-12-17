"""Export combat and movement values from all five supplied figure models."""
import argparse
from pathlib import Path
import json
from housing import MODELS

ROOT=Path(__file__).resolve().parents[1]
FIELDS='type hp attack armor shield missile range interval speed frequency morale special reach spare'.split()
ROLES={'rabble':'Rabble/Archer','hoplite':'Hoplite/Spearman','horseman':'Horseman/Chariot',
       'sparti':'Ares Warriors','amazon':'Amazon Warrior','priest':'Priest',
       'sentry':'Wall Sentry','tower':'Tower Sentry','trireme':'Trireme',
       'enemyRabble':'Non Player Greek Rabble','enemyHoplite':'Non Player Greek Hoplite',
       'enemyHorseman':'Non Player Greek Horsemen','enemyTrireme':'Non Player Greek Trireme'}

def read(path):
    speeds={}
    figures={}
    for line in path.read_text('cp1252').splitlines():
        if '{,' in line:
            label=line.split(',')[1].strip()
            if label in ROLES.values():
                figures[label]=dict(zip(FIELDS,map(int,line.split('{,')[1].split(',')[:14])))
        elif line.startswith('\t') and len(line.split())>=2 and line.split()[-1].isdigit():
            from fractions import Fraction
            parts=line.split()
            try:speeds.setdefault(int(parts[-1]),float(sum(map(Fraction,parts[:-1]))))
            except ValueError:pass
    rows={}
    for k,label in ROLES.items():
        v=figures[label]
        v['stride']=round(15/speeds[v['speed']],4) if v['speed'] else 0
        rows[k]=v
    if not (rows['hoplite']['stride']==15 and rows['horseman']['stride']==7.5):
        raise ValueError('Different speed model')
    return rows

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game',type=Path)
    folder=parser.parse_args().game/'Model'
    tables=[read(folder/('Figure_model_'+name.lower()+'.txt')) for name in MODELS]
    (ROOT/'data/forces.js').write_text('const FORCES='+json.dumps(tables,separators=(',',':'))+';\n')
