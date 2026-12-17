"""Read Athens food supply data from the native January save and verify the May outcomes."""
from pathlib import Path
import argparse, struct, json, hashlib
from terrain import read_block

ROOT = Path(__file__).resolve().parents[1]
MODEL = 'Model/Zeus_Model_Easy.txt'
JANUARY = 'Save/Kleon/autosave_history.sav'
MAY = 'Save/Kleon/A12may799.sav'
KINDS = {42:'dairy', 57:'granary', 74:'fountain', 121:'maintenance', 68:'food', 77:'college', 78:'drama', 81:'podium', 82:'theater'}
FRAMES = {
    'fountains':('050-fountains', 'Fountains', 'Two fountains beside the new 25-tile road, before residents arrive.'),
    'granary':('058-agora-list', 'Granary and maintenance', 'A Granary and Maintenance Office now face the same street.'),
    'pasture':('078-goats', 'Western meadow', 'The western Dairy before placing goats. The other district buildings are outside this isolated test.'),
}


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def records(path):
    blob = path.read_bytes()
    pos = 0
    for i in range(36):
        packed, _, width, count, _ = struct.unpack_from('<5I',blob,8+i*20)
        if packed:
            data,pos = read_block(blob,pos,width*count)
        else:
            data = blob[pos:pos+width*count]
            pos += width*count
        if i in (28,35):
            if width != (388 if i==28 else 280):
                raise ValueError('Unexpected record layout')
            yield [data[j*width:(j+1)*width] for j in range(count)]


def u16(record, start):
    return struct.unpack_from('<H',record,start)[0]


def tile(record, start):
    return [v+1 for v in struct.unpack_from('<hh',record,start)]


def capture(game, frames):
    data = {}
    lines = (game/MODEL).read_text('latin1').splitlines()
    data['staff'] = {kind:int(next(row for row in lines if row.startswith(str(i)+',BUILD_')).split('{,')[1].split(',')[5])
                     for i,kind in KINDS.items()}
    data['capacity'] = int(next(row for row in lines if row.startswith('2: Shack,')).split('{,')[1].split(',')[17])
    hovel = next(row for row in lines if row.startswith('3: Hovel,')).split('{,')[1].split(',')
    data['hovel'] = dict(capacity=int(hovel[17]),culture=int(hovel[2]),water=int(hovel[3]),food=int(hovel[8]))
    figures,buildings = records(game/JANUARY)
    _,later = records(game/MAY)
    data['sites'] = {kind:[tile(b,6) for b in buildings if b[0]==1 and u16(b,16)==i]
                     for i,kind in {**KINDS,63:'agora',2:'house'}.items()}
    data['goats'] = [tile(f,44) for f in figures if f[10]==50 and f[13]==1]
    data['stock'] = u16(buildings[24],94)
    data['limit'] = data['stock']+u16(buildings[24],86)
    data['residents'] = [u16(b,28) for b in buildings[1:21]]
    data['upgraded'] = [tile(b,6) for b in later[1:21] if u16(b,16)==3]
    buyer = next(f for f in figures if f[10]==37 and f[13]==1)
    data['buyer'] = dict(start=tile(buyer,44),end=tile(buyer,36),step=u16(buyer,60),length=u16(buyer,62),position=tile(buyer,20))
    if (len(data['sites']['house']),len(data['goats']),data['stock'],data['capacity'],sum(data['residents']),len(data['upgraded']))!=(20,8,100,16,160,7):
        raise ValueError('Expected the January and May Athens district saves')
    meta = dict(game={name:sha(game/name) for name in (JANUARY,MAY,MODEL)},frames={})
    for key,(stem,label,hint) in FRAMES.items():
        src = frames/(stem+'.png')
        raw = src.read_bytes()
        if struct.unpack_from('>2I',raw,16)!=(1024,768):
            raise ValueError('Unexpected reference frame dimensions')
        (ROOT/'reference'/(key+'.png')).write_bytes(raw)
        meta['frames'][key] = dict(original=src.name,sha256=sha(src),label=label,hint=hint)
    (ROOT/'reference/district.json').write_text(json.dumps(meta,indent=2)+'\n')
    (ROOT/'data/district.js').write_text('const DISTRICT='+json.dumps(data,separators=(',',':'))+';\n')
    print('Imported',len(data['sites']['house']),'homes,',len(data['goats']),'goats, buyer route',data['buyer'])


if __name__=='__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game',type=Path)
    parser.add_argument('frames',type=Path)
    args = parser.parse_args()
    capture(args.game,args.frames)
