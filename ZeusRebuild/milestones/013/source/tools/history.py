"""Generate an offline index. No local server or fetch calls are needed."""
import json, hashlib, re, sys, os
from pathlib import Path
root=Path(__file__).resolve().parents[1]
from html import escape
def read(path):return json.loads(path.read_text())
def digest(path):return hashlib.sha256(path.read_bytes()).hexdigest()
original=read(root/'reference/origin.json')
for key,entry in original['frames'].items():
 if digest(root/'reference'/(key+'.png'))!=entry['sha256']:
  raise ValueError(f'The original {key} image changed')
extra=read(root/'reference/arrivals.json')['frames']
for key,entry in extra.items():
 if digest(root/'reference'/entry['file'])!=entry['sha256']:
  raise ValueError(f'The original {key} image changed')
district=read(root/'reference/district.json')['frames']
for key,entry in district.items():
 if digest(root/'reference'/(key+'.png'))!=entry['sha256']:
  raise ValueError(f'The original {key} image changed')
culture=read(root/'reference/culture.json')['frames']
for key,entry in culture.items():
 if digest(root/'reference'/(key+'.png'))!=entry['sha256']:
  raise ValueError(f'The original {key} image changed')
supply=read(root/'reference/supply.json')['frames']
events=read(root/'reference/events.json')['frames']
threats=read(root/'reference/threats.json')['frames']
for key,entry in {**supply,**events,**threats}.items():
 if digest(root/'reference'/(key+'.png'))!=entry['sha256']:
  raise ValueError(f'The original {key} image changed')
opening=read(root/'reference/opening.json')['frames']
for key,entry in opening.items():
 if digest(root/'reference'/(key+'.png'))!=entry['sha256']:
  raise ValueError(f'The original {key} image changed')
builds=[]
for folder in sorted((root/'milestones').iterdir()):
 if not folder.is_dir() or not re.fullmatch('[0-9]{3}',folder.name):continue
 notes=read(folder/'notes.json')
 scores=read(folder/'scores.json')
 for key in ('title','date','notes'):notes[key]=escape(notes[key])
 for record in scores:
  key=record['id']
  if key not in original['frames'] and key not in extra and key not in district and key not in culture and key not in threats and key not in events and key not in supply and key not in opening and key!="athens":raise ValueError(key)
  record['hash']=digest(folder/(key+'.png'))
  if not 0<=record['exact']<=record['close']<=record['pixels']:raise ValueError(record)
 manifest=folder/'files.json'
 files={p.relative_to(folder).as_posix():digest(p) for p in sorted(folder.rglob('*')) if p.is_file() and p!=manifest and not p.name.startswith('.') and '__pycache__' not in p.parts}
 files['@original']=digest(root/'reference/origin.json')
 if any(s['id'] in extra for s in scores):
  files['@arrivals']=digest(root/'reference/arrivals.json')
 if any(s['id'] in district for s in scores):
  files['@district']=digest(root/'reference/district.json')
 if any(s['id'] in culture for s in scores):
  files['@culture']=digest(root/'reference/culture.json')
 if any(s['id'] in threats for s in scores):
  files['@threats']=digest(root/'reference/threats.json')
 if any(s['id'] in events for s in scores):
  files['@events']=digest(root/'reference/events.json')
 if any(s['id'] in supply for s in scores):
  files['@supply']=digest(root/'reference/supply.json')
 if any(s['id'] in opening for s in scores):
  files['@opening']=digest(root/'reference/opening.json')
 if manifest.exists() and read(manifest)!=files:raise ValueError('Frozen checkpoint changed in '+folder.name)
 if not manifest.exists() and '--check' in sys.argv:raise ValueError('Missing manifest for '+folder.name)
 if not manifest.exists():manifest.write_text(json.dumps(files,indent=2)+'\n')
 builds.append(dict(id=folder.name,**notes,results={s['id']:s for s in scores}))
scenes=read(root/'reference/checkpoints.json')
if set(s['id'] for s in scenes)!=set(original['frames']):raise ValueError('Review the list of screenshots')
where=next(i for i,s in enumerate(scenes) if s['id']=='trade')
for i,(key,f) in enumerate(extra.items()):
 scenes.insert(where+i,dict(id=key,kind='Population',label=f['label'],hint=f"{f['seconds']} s · "+f['hint'],file=f['file']))
where=next(i for i,s in enumerate(scenes) if s['id']=='trade')
for i,(key,f) in enumerate(district.items()):
 scenes.insert(where+i,dict(id=key,kind='Distribution',label=f['label'],hint=f['hint']))
where=next(i for i,s in enumerate(scenes) if s['id']=='orders')
for i,(key,f) in enumerate(culture.items()):
 scenes.insert(where+i,dict(id=key,kind='Culture',label=f['label'],hint=f['hint'],hud=True))
for i,(key,f) in enumerate(opening.items()):
 scenes.insert(1+i,dict(id=key,kind='Front end',label=f['label'],hint=f['hint']))
for s in scenes:
 if s['kind']=='Front end':s.update(hud=True,opening=True)
 if s['id']=='orders':s.update(hud=True,hint='Thermopylai buys wheat and sells fish and fleece. Close the orders, press R and connect the single missing road tile beside the tower.')
where=next(i for i,s in enumerate(scenes) if s['id']=='entry')
scenes.insert(where,dict(id='athens',kind='Athens',label='Enter Athens',source='entry',hud=True,
 hint='The full opening city with the Population panel. Press P in the running city to match the paused recording.'))
where=next(i for i,s in enumerate(scenes) if s['id']=='pasture')
for i,(key,f) in enumerate(supply.items()):
 scenes.insert(where+i,dict(id=key,kind='Distribution',label=f['label'],hint=f['hint'],hud=True))
for key,f in events.items():
 scenes.append(dict(id=key,kind='Campaign',label=f['label'],hint=f['hint'],hud=True))
for key,f in threats.items():
 scenes.append(dict(id=key,kind='Mythology',label=f['label'],hint=f['hint'],hud=True))
payload={'builds':builds,'scenes':scenes}
output=root/'milestones/history.js'
body='const HISTORY='+json.dumps(payload,separators=(',',':'))+';\n'
if '--check' in sys.argv:
 if not output.exists() or output.read_text()!=body:raise ValueError('History index is out of date')
elif not output.exists() or output.read_text()!=body:
 dest=output.with_suffix('.tmp')
 dest.write_text(body)
 os.replace(dest,output)
print(f"{len(builds)} builds, {len(scenes)} reference screens, {sum(len(b['results']) for b in builds)} measured comparisons")
