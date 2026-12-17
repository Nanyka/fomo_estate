"""Reconstruct the first season of threats from the supplied Athens records."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import struct
from story import save_record, TEXT_HEADER, TEXT_BASE

ROOT=Path(__file__).resolve().parents[1]
SCREENS={
    'knossos': ('094-bribe-hover.png','Knossos demands payment','The July letter appears as August begins. Compare the three choices and the 525-drachma price.'),
    'minotaur': ('events/006-minotaur-aug800.png','Minotaur in city','The August letter includes the locator. Open the live screen to jump to the beast.')
}

def extract(game):
    text=(game/'Zeus_Text.eng').read_bytes()
    def entry(group,index):
        start,count=struct.unpack_from('<II',text,TEXT_HEADER+8*group)
        return text[TEXT_BASE+start:].split(b'\0',count)[index].decode('cp1252').strip()
    phrases=dict(re.findall(r'(?m)^PHRASE_(\w+)\s+"([^"]+)"',(game/'Model/Zeus eventmsg.txt').read_text('cp1252')))
    save=(game/'Save/Kleon/A12may799.sav').read_bytes()
    pack=(game/'Adventures/@Athens through the Ages.pak').read_bytes()
    cities=save_record(save,7)
    letters=save_record(save,54)
    # Message list is newest first. Keep native dates and event indices.
    rows=[struct.unpack_from('<30h',letters,i) for i in range(0,len(letters),60) if letters[i+8]]
    rows.reverse()
    def message(id,slot=None):
        row,=[r for r in rows if r[8]==id and (slot is None or r[28]==slot)]
        return row
    def date(r):
        return (800+r[4])*12+(r[7]>>8)
    def render(key,city=6):
        params=dict(greeting=entry(32,11),city_name=entry(21,cities[572*city+3]),
                    leader_name=entry(139,cities[572*city+208]),nationality=entry(37,0),
                    a_foreign_army=entry(37,22),reason_phrase=phrases['invasion_no_reason'],
                    item=entry(98,14),itemshort=entry(23,14))
        return re.sub(r'\[(\w+)\]',lambda m:params.get(m[1],m[0]),phrases[key])
    raids=[]
    for warning,invasion,slot,prefix in [(3403,3404,0,'invasion_lastchance'),(728,729,17,'invasion')]:
        alert,attack=message(warning,slot),message(invasion,slot)
        if date(attack)!=date(alert)+1 or attack[11]!=6:
            raise ValueError('Unexpected Knossos warning')
        raids.append(dict(title=render(prefix+'_title'),warning=render(prefix+'_1month_Warning'),
                          body=render(prefix+'_city_attacked_alert'),month=date(attack),
                          price=attack[27],strength=attack[12]))
    if [(r['month'],r['price']) for r in raids]!=[(6,525),(15,75)]:
        raise ValueError('Different recorded bribes')
    monster=message(1901,1)
    if pack[38874]!=2 or pack[38872+124+2]!=26 or pack[38872+124+3]!=date(monster):
        raise ValueError('Unexpected adventure events')
    units=save_record(save,28)
    actor,=[units[i:i+388] for i in range(0,len(units),388) if units[i+10]==68 and units[i+13]]
    x,y=struct.unpack_from('<hh',actor,44)
    site=(x+1)+(y+1)*228
    if site!=20802 or site!=monster[2]:
        raise ValueError('Minotaur home and saved event location must agree')
    def pair(key,body='initial_announcement'):
        return dict(title=render(key+'_title'),body=render(key+'_'+body))
    return dict(raids=raids,choices=[entry(44,id) for id in (282,281,283)],locate=entry(12,1),
                monster=dict(**pair('minotaur_in_city'),month=date(monster),site=site,
                             summary=render('CONDENSED_minotaur_in_city_initial_announcement')),
                hostile=dict(**pair('rival_hostile'),month=date(message(1029,17))),
                fleece=dict(title=render('supply_change_title_I',3),body=render('supply_change_initial_announcement_I',3),
                            month=date(message(792,8))),
                paid=dict(**pair('players_city_saved_bribery','init_announcment_comm_monument'),
                          summary=render('CONDENSED_players_city_saved_init_announcment_comm_monument')),
                saved=pair('players_city_saved'),lost=pair('players_city_conquered'),
                population=pair('population_100'))

def freeze(game,folder):
    def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
    sources=['Zeus_Text.eng','Model/Zeus eventmsg.txt','Save/Kleon/A12may799.sav','Adventures/@Athens through the Ages.pak',
             'DATA/zeus_minotaur.sg3','DATA/zeus_minotaur.555']
    data={'game':{p:sha(game/p) for p in sources},'frames':{},'letters':{}}
    for path in sorted((folder/'events').glob('0*.*')):
        data['letters'][path.name]=sha(path)
    for k,(name,label,hint) in SCREENS.items():
        path=folder/name
        raw=path.read_bytes()
        if struct.unpack_from('>2I',raw,16)!=(1024,768):raise ValueError(name)
        (ROOT/'reference'/(k+'.png')).write_bytes(raw)
        data['frames'][k]=dict(original=name,sha256=sha(path),label=label,hint=hint)
    (ROOT/'reference/events.json').write_text(json.dumps(data,indent=2)+'\n')

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game',type=Path)
    parser.add_argument('frames',type=Path)
    args=parser.parse_args()
    data=extract(args.game)
    (ROOT/'data/events.js').write_text('const EVENTS='+json.dumps(data,separators=(',',':'))+';\n',encoding='ascii')
    freeze(args.game,args.frames)
