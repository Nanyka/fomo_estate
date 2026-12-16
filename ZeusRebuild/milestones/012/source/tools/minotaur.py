"""Read the resident Minotaur's Athens rules, saved patrol legs and sound effects."""
import argparse
import hashlib
import json
from pathlib import Path
import shutil
import struct
from story import save_record, TEXT_HEADER, TEXT_BASE

ROOT=Path(__file__).resolve().parents[1]
def extract(game):
    adventure=(game/'Adventures/@Athens through the Ages.pak').read_bytes()
    event=adventure[38872+124:38872+248]
    targets=struct.unpack_from('<3H',event,56)
    aggression=event[62]
    if (event[2],event[6],targets,aggression)!=(26,2,(10,10,10),0):
        raise ValueError('Different Athens monster or aggression level')
    ranges=[]
    for level in ['Veryeasy','Easy','Normal','Hard','VeryHard']:
        text=(game/'Model'/f'monster_behavior_{level}.txt').read_text('cp1252')
        line,=[v for v in text.splitlines() if v.startswith('Minotaur,')]
        ranges.append(int(line.split(',')[11]))
    rows=(game/'Model/Figure_model_easy.txt').read_text('cp1252').splitlines()
    def figure(id):
        row=next(r for r in rows if r.startswith(str(id)+','))
        return [int(n) for n in row.split(',')[3:12]]
    if figure(68)[8]!=7 or figure(1)[8]!=6:
        raise ValueError('Different figure speed table')
    legs=[]
    for name in ['autosave_history','A12may799']:
        save=(game/f'Save/Kleon/{name}.sav').read_bytes()
        monster,index,slot=struct.unpack_from('<3i',save_record(save,123),4*32)
        actor=save_record(save,28)[388*index:388*(index+1)]
        if (monster,slot,actor[10],actor[11],actor[56],actor[123],tuple(actor[277:280]))!=(4,1,68,4,7,aggression,targets):
            raise ValueError('Invalid saved Minotaur')
        path,pos,length=struct.unpack_from('<3H',actor,58)
        if struct.unpack_from('<H',save_record(save,29),path*2)[0]!=index:
            raise ValueError('Wrong owner of saved route')
        moves=save_record(save,30)[path*500:path*500+length]
        def tile(offset):
            x,y=struct.unpack_from('<hh',actor,offset)
            return (x+1)+(y+1)*228
        end=tile(36)
        route=[end]
        for direction in reversed(moves):
            route.insert(0,route[0]-[-228,-227,1,229,228,227,-1,-229][direction])
        if tile(20) not in route[max(0,pos-1):pos+1] or tile(44)!=20802 or 20802 not in (route[0],end):
            raise ValueError((name,route,list(moves),pos,tile(20),tile(44)))
        legs.append(route)
    text=(game/'Zeus_Text.eng').read_bytes()
    def entry(group,index):
        start,count=struct.unpack_from('<II',text,TEXT_HEADER+8*group)
        return text[TEXT_BASE+start:].split(b'\0',count)[index].decode('cp1252').strip()
    return dict(name=entry(190,4),rubble=entry(140,0),description=entry(140,1),aggression=aggression,rangeByLevel=ranges,legs=legs,attack=figure(68)[2],
                health=dict(civilian=figure(1)[1],herd=figure(31)[1],actor=figure(18)[1],goat=figure(50)[1]))

def freeze(game,folder):
    def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
    sources=['Save/Kleon/autosave_history.sav','Save/Kleon/A12may799.sav',
             'Adventures/@Athens through the Ages.pak','Zeus_Text.eng','Zeus.exe',
             'Model/Figure_model_easy.txt','DATA/destruction.sg3','DATA/destruction.555',
             'DATA/zeus_minotaur.sg3','DATA/zeus_minotaur.555']
    sources+=[str(p.relative_to(game)) for p in sorted((game/'Model').glob('monster_behavior_*.txt'))]
    sources+=['Audio/Wavs/collapse.wav']+[f'Audio/Wavs/M_minotaur_atk{n}.wav' for n in range(1,5)]
    data={'game':{name:sha(game/name) for name in sources},
          'terrain':{'111-minotaur-site.png':sha(folder/'111-minotaur-site.png')},'frames':{}}
    for key,name,label,hint in [
        ('patrol','112-tab342.png','Minotaur patrol','The paused creature in September. Grass placement is calibrated from the earlier empty meadow. Press P in the playable view to resume.'),
        ('rubble','116-rubble-info.png','Inspect the ruins','The original College collapsed before the Minotaur arrived. This compares the same inspection panel used for new ruins.')]:
        file=folder/name
        shutil.copyfile(file,ROOT/'reference'/(key+'.png'))
        data['frames'][key]=dict(original=name,sha256=sha(file),label=label,hint=hint)
    (ROOT/'reference/threats.json').write_text(json.dumps(data,indent=2)+'\n')

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game',type=Path)
    parser.add_argument('frames',type=Path)
    args=parser.parse_args()
    game=args.game
    freeze(game,args.frames)
    rules=extract(game)
    (ROOT/'data/minotaur.js').write_text('const MINOTAUR='+json.dumps(rules,separators=(',',':'))+';\n')
    for name in ['collapse']+[f'M_minotaur_atk{n}' for n in range(1,5)]:
        shutil.copyfile(game/'Audio/Wavs'/(name+'.wav'),ROOT/'data/audio'/(name+'.wav'))
