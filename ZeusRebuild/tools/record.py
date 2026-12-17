"""Record a new numerical checkpoint, refusing to replace past builds."""
import argparse, datetime, json, shutil, subprocess, tempfile, os
from pathlib import Path
root=Path(__file__).resolve().parents[1]
stages=root/'milestones'
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('title')
parser.add_argument('summary')
args=parser.parse_args()
existing=[int(f.name) for f in stages.iterdir() if f.is_dir() and len(f.name)==3 and f.name.isdigit()]
index=max(existing,default=0)+1
if index>999:parser.error('Build number is outside the three-digit naming scheme')
dest=stages/f'{index:03d}'
def run(*args):subprocess.run(args,cwd=root,check=True)
cache=Path.home()/'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules'
if (cache/'@napi-rs/canvas').is_dir():
    os.environ['NODE_PATH']=os.pathsep.join(filter(None,(os.getenv('NODE_PATH'),str(cache))))
run('python3','tools/history.py','--check')
run('node','tests/check.cjs')
run('node','tests/settlement.cjs')
run('node','tests/walkers.cjs')
run('node','tests/services.cjs')
run('node','tests/culture.cjs')
run('node','tests/opening.cjs')
run('node','tests/events.cjs')
run('node','tests/minotaur.cjs')
run('node','tests/theseus.cjs')
run('node','tests/trade.cjs')
run('node','tests/housing.cjs')
run('node','tests/supplies.cjs')
run('node','tests/buildings.cjs')
run('node','tests/sandbox.cjs')
run('node','tests/safety.cjs')
run('node','tests/pillars.cjs')
run('node','tests/husbandry.cjs')
run('node','tests/industry.cjs')
run('node','tests/sea.cjs')
run('node','tests/distribution.cjs')
run('node','tests/residential.cjs')
run('node','tests/coverage.cjs')
run('node','tests/festival.cjs')
run('node','tests/military.cjs')
run('node','tests/shrines.cjs')
run('node','tests/champions.cjs')
run('node','tests/defense.cjs')
run('node','tests/interaction.cjs')
with tempfile.TemporaryDirectory(dir=root) as tmp:
    folder=Path(tmp)/'checkpoint'
    run('node','tools/measure.cjs',str(folder))
    notes=dict(date=str(datetime.date.today()),title=args.title,notes=args.summary)
    (folder/'notes.json').write_text(json.dumps(notes,indent=2)+'\n')
    for section,pattern in (('src','*.js'),('tools','*.json'),('data','buildings.js'),('data','residential.js'),('data','homeart.js'),('data','gamewords.js'),('data','festart.js'),('data','champions.js'),('data','forces.js'),('data','warart.js'),('data','godart.js'),('data','shrineart.js'),('data','distribution.js'),('data','market*.js'),('data','seaart.js'),('data','industry*.js'),('data','guildart.js'),('data','cropart.js'),('data','farmwalk.js'),('data','husbandry.js'),('data','interface.js'),('data','safety*.js'),('data','prices.js'),('data','levels.js'),('data','civic.js'),('data','building-plates.png'),('tools','*.py'),('tools','*.cjs'),('tools','*.sh'),('tests','*.cjs')):
        for f in (root/section).glob(pattern):
            path=folder/'source'/section/f.name
            path.parent.mkdir(parents=True,exist_ok=True)
            shutil.copyfile(f,path)
    for name in ('play.html','city.html','style.css','mark.svg','index.html','README.md','buildings.html','buildings.css','buildings.csv'):
        shutil.copyfile(root/name,folder/'source'/name)
    if dest.exists():raise FileExistsError(dest)
    folder.rename(dest)
    try:run('python3','tools/history.py')
    except BaseException:
        dest.rename(folder)
        raise
print('Recorded',dest)
