"""Generate the standalone building inventory from the supplied local game."""
import argparse
import collections
import csv
import hashlib
import io
import json
from pathlib import Path
import struct
import atlas
import interface
import athens_flags
import building_notes as notes
from housing import MODELS
from story import TEXT_HEADER, TEXT_BASE

ROOT = Path(__file__).resolve().parents[1]
DIFFICULTY = ['Beginner','Mortal','Hero','Titan','Olympian']
EXPANSION = {*range(19,26),*range(96,115),*range(148,153),164,*range(199,221)}
ICONS = dict(zip(['Housing','Husbandry','Industry','Distribution','Hygiene & safety',
                  'Administration','Culture','Mythology','Military','Aesthetics'],range(1323,1360,4)))
COMPOUND = {58:'3 × 3 with bays',60:'Shoreline assembly',62:'4 × 4 with bays',
            63:'3 stalls + road',64:'6 stalls + road',80:'5 × 10 paired sections',117:'6 × 9 assembly',
            118:'Road + verge',120:'Variable span',126:'Road + verges',133:'Ranch + corral',
            199:'Circuit',201:'Track crossing'}
ALIASES = {2:'hut common homes houses',9:'elite homes houses residence mansion manor estate',29:'clear land',31:'wheat fame grain cereal',
           32:'onions vegetables',33:'carrots vegetables',35:'grapes vineyard orchards',
           36:'olive grove orchards',37:'olive growers lodge grapes orchard',39:'cheese milk goats',
           40:'wool fleece fleeces fleeve',41:'wool sheep fleece fleeve shepherd',
           42:'cheese milk goats',44:'fishing boat',45:'urchins gathering',46:'boar hunter meat pork',
           48:'silver drachmas treasury ore',49:'marble quarry stonecutters',50:'bronze copper ore',
           51:'wood lumberjack forest',53:'wine grapes',54:'olive oil olives',55:'bronze casting statue',
           56:'sanctuary artisan',135:'armour armor bronze',60:'dock harbour harbor sea ship maritime',
           57:'storage orders food',58:'storage orders warehouse',62:'caravan land trade',
           63:'market common',64:'market great',73:'horse vendor',133:'horse stables corral',
           69:'wool fleeve sheep',70:'olive oil',72:'armour armor',76:'health plague disease healer',
           79:'athlete athletics',80:'competitor athletics',82:'theatre',
           117:'administration',122:'clerk taxation tax collector',121:'fire collapse superintendent',124:'watch post unrest outlaws',125:'hero theseus minotaur'}
COLUMNS = ['cost','appeal','step tiles','step change','range','staff','fire','damage','resource','risk reducer']

def model(path):
    body, homes = path.read_text('cp1252').split('ALL BUILDINGS')[1].split('ALL HOUSES')
    rows = []
    for line in body.splitlines():
        if '{,' not in line:
            continue
        header, data = line.split('{,')
        printed, name = header.split(',')[:2]
        row = len(rows)
        if int(printed) != (10 if row == 50 else row):
            raise ValueError(f'Unexpected slot number in {path.name} at row {row}')
        values = [int(x) for x in data.split(',')[:10]]
        rows.append((name.strip(' "'),values))
    houses = [[int(x) for x in line.split('{,')[1].split(',')[:21]]
              for line in homes.splitlines() if '{,' in line]
    if len(rows) != 221 or len(houses) != 13 or rows[50][0] != 'BUILD_FOUNDRY':
        raise ValueError(f'Unknown building model layout in {path.name}')
    return rows, houses

def housing(i, h):
    base = 2 if i < 9 else 9
    links = [28] if i == base else [base]
    if i < (8 if base == 2 else 14):
        links.append(i+1)
    req = []
    for index,name,targets in [(2,'culture or science',[81,82,79,202]),(3,'water',[74]),
                               (4,'Stadium or Museum',[80,207]),(7,'horses',[73]),(8,'food',[68]),
                               (9,'fleece',[69]),(10,'olive oil',[70]),(11,'wine',[71]),(12,'armor',[72])]:
        if h[index]:
            req.append(name)
            links.extend(targets)
    needs = {2:'Connect a 2 × 2 plot to the entrance for new arrivals.',
             9:'A 4 × 4 plot with sufficient appeal and access to services.',
             10:'A residence whose living conditions have deteriorated.'}.get(i)
    return dict(needs=needs or 'Model requirements include '+', '.join(req)+'.',
                effect='Common housing progression.' if base == 2 else 'Elite housing progression.',
                links=links,source='Zeus model · ALL HOUSES, row '+str(i-1))

def plates(game,rows):
    data = game/'DATA'
    index = (data/'Zeus_General.sg3').read_bytes()
    executable = (game/'Zeus.exe').read_bytes()
    pictures = {}
    for row in rows:
        i = row['id']
        # Base dimension and graphics group. Multi-part layouts have their own bounds.
        p = 0x1f6368 + i*32
        side = executable[p]
        row['base'] = side
        row.setdefault('size',COMPOUND.get(i, f'{side} × {side}' if side else '—'))
        group,delta = struct.unpack_from('<ii',executable,p+8)
        if row['kind'] not in ('Construction','Housing stage','Component'):
            continue
        n = None
        if group >> 8 == 8 and i != 9:
            n = struct.unpack_from('<H',index,80+2*(group & 255))[0]+delta
        if 2 <= i <= 8:
            n = 1006+2*(i-2)
        if i in (63,64,66):
            n = 460
        if i == 117:
            n = 1163
        if n is not None:
            pictures[i] = n
    sprites = list(atlas.read_sheet(data,'General',sorted(set(pictures.values()))))
    index = (data/'Zeus_Interface.sg3').read_bytes()
    pixels = memoryview((data/'Zeus_Interface.555').read_bytes())
    for n in [1319,*ICONS.values()]:
        pos = 40680+64*n
        sprites.append(interface.unpack(index[pos:pos+64],pixels,n))
    width,height,pixels,rects = atlas.pack(sprites)
    for row in rows:
        key = 'G'+str(pictures.get(row['id']))
        if key not in rects:
            key = str(ICONS.get(row['category'],1319))
        row['image'] = key
    return atlas.png(width,height,pixels),dict(rects=rects,width=width,height=height)

def catalog(game):
    paths = [game/'Model'/f'Zeus_Model_{m}.txt' for m in MODELS]
    models = [model(f) for f in paths]
    raw = (game/'Zeus_Text.eng').read_bytes()
    off,count = struct.unpack_from('<II',raw,TEXT_HEADER+8*28)
    names = [s.decode('cp1252').strip() for s in raw[TEXT_BASE+off:].split(b'\0',count)[:count]]
    if len(names)!=221 or names[50]!='Foundry' or names[10]!='Abandoned Residence':
        raise ValueError('Check building names in text group 28')
    permissions = athens_flags.extract(game)
    details = notes.more()
    for file in ('economy','monuments'):
        for k,v in json.loads((ROOT/'tools'/(file+'.json')).read_text()).items():
            if int(k) in details:
                raise ValueError(f'Duplicate notes for {k}')
            details[int(k)] = v
    groups = {i:g for g,members in notes.GROUPS for i in members}
    rows = []
    for i, label in enumerate(names):
        model_name = models[0][0][i][0]
        if any(m[0][i][0]!=model_name for m in models):
            raise ValueError(f'Difficulty tables disagree at {i}')
        kind = notes.kind(i,model_name)
        build = kind == 'Construction'
        edition = 'Poseidon' if i in EXPANSION else 'Zeus'
        if build and (i not in groups or (edition=='Zeus' and i not in permissions)):
            raise ValueError(f'Unclassified choice {i}')
        record = dict(id=i,name=notes.PARTS.get(i,label or model_name),label=label,model=model_name,
                      printed=10 if i==50 else i,kind=kind,edition=edition,category=groups.get(i,kind),
                      alias=ALIASES.get(i,''),stats=[m[0][i][1] for m in models])
        if 2<=i<=14:
            record['housing'] = [m[1][i-2] for m in models]
            details[i] = housing(i,record['housing'][1])
        if build or kind in ('Component','Housing stage','Variant'):
            record.update(details[i])
            if not all(0<=idx<len(names) and idx!=i for idx in record['links']):
                raise ValueError(f'Check related slots for {i}')
        if build:
            tool,status,note,tests = notes.TOOLS.get(i,(None,'Missing',notes.SCOPE.get(i,
                'Expansion content outside the current Zeus scope.' if edition=='Poseidon' else
                'Construction and simulation are absent from this build.'),''))
            record.update(tool=tool,status=status,note=note,tests=tests.split())
            if edition=='Zeus':
                # Current Athens menu state is checked against CityView.items in tests/buildings.cjs.
                opening = 'Absent'
                if tool:
                    opening = 'On menu'
                    if i in (62,69,119):
                        opening = 'Later by event'
                    elif (84<=i<=95 or i in (132,136,9,15,17,18,60,64,70,72,73,79,80,117,118,122,125,126,127,129,130,131,133,135,145,146) or groups[i]=='Industry'
                          or (groups[i]=='Husbandry' and not permissions[i]['first'])):
                        opening = 'Sandbox only'
                elif status=='Icon only':
                    opening = status
                record.update(phase=notes.phase(i),gate=permissions[i],opening=opening)
        else:
            note = notes.PART_STATUS.get(i,'This record is not a separate construction choice.')
            if kind=='Housing stage':
                note = ('Reached through common housing.' if i<9 else
                        'An elite plot may lose its residents as conditions decline.' if i==10 else
                        'Reached through elite housing in the sandbox.')
            record.update(status='Reference',note=note)
        rows.append(record)
    png, atlas_info = plates(game,rows)
    paths += [game/'Zeus.exe',game/'Zeus_Text.eng',game/'Adventures/@Athens through the Ages.pak']
    hashes = {f.name:hashlib.sha256(f.read_bytes()).hexdigest() for f in paths}
    return dict(rows=rows,levels=DIFFICULTY,atlas=atlas_info,sha256=hashes),png

def export(rows):
    out = io.StringIO(newline='')
    writer = csv.writer(out)
    writer.writerow(['Slot','Printed ID','Name','Model','Edition','Type','Category','Rebuild','Sandbox tool','Rebuild opening menu',
                     'Review build','Athens 1','Athens 2','Condition','Layout or base','Base side',
                     'Needs','Effect','Related slots','Rebuild details','Reference','Gate reference','Tests']+
                    [d+' '+c for d in DIFFICULTY for c in COLUMNS])
    for r in rows:
        g = r.get('gate',{})
        gates = [{True:'Enabled',False:'Locked',None:'Conditional'}[g[k]] if g else '' for k in ('first','second')]
        writer.writerow([r['id'],r['printed'],r['name'],r['model'],r['edition'],r['kind'],r['category'],
                         r['status'],r.get('tool'),r.get('opening'),r.get('phase'),*gates,g.get('note'),r['size'],r['base'],
                         r.get('needs'),r.get('effect'),' '.join(map(str,r.get('links',[]))),r['note'],
                         r.get('source'),g.get('source'),' '.join(r.get('tests',[]))]+
                        [v for level in r['stats'] for v in level])
    return out.getvalue().encode('utf-8-sig')

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game',type=Path)
    parser.add_argument('--check',action='store_true')
    args = parser.parse_args()
    data,png = catalog(args.game)
    rows = data['rows']
    files = {'data/buildings.js':('const BUILDINGS='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n').encode(),
             'data/building-plates.png':png,'buildings.csv':export(rows)}
    for path,content in files.items():
        dest = ROOT/path
        if args.check:
            if dest.read_bytes()!=content:
                raise SystemExit('Inventory out of date in '+path)
        else:
            dest.write_bytes(content)
    for edition in ('Zeus','Poseidon'):
        selected = [r for r in rows if r['edition']==edition and r['kind']=='Construction']
        print(edition,len(selected),dict(collections.Counter(r['status'] for r in selected)))
    print('Model slots',len(rows),'· base sprite previews',sum(r['image'].startswith('G') for r in rows))
if __name__ == '__main__':
    main()
