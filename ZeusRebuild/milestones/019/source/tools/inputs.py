"""Copy only original Windows captures. Record the native file identities and construction prices."""
from pathlib import Path
import sys, hashlib, json, struct

ROOT=Path(__file__).resolve().parents[1]
PICTURES={
 'title':'001-main-menu-fresh', 'campaign':'015-athens-selected',
 'briefing':'016b-briefing-full', 'entry':'021-entry-native',
 'ghost':'031-house-ghost', 'drag':'032-house-drag-mid',
 'row':'033-houses-placed', 'rows':'035-two-rows',
 'trade':'104-closed', 'orders':'122-tp-fleece'
}
FILES=['Zeus.exe','Adventures/@Athens through the Ages.pak','Model/Zeus_Model_Easy.txt',
 *['DATA/Zeus_'+bank+'.'+ext for bank in ('General','Terrain') for ext in ('555','sg3')]]
def digest(path):
 return hashlib.sha256(path.read_bytes()).hexdigest()
def write(path,content):
 if not path.exists() or path.read_bytes()!=content:
  path.parent.mkdir(parents=True,exist_ok=True)
  path.write_bytes(content)
def read_prices(model):
 prices={}
 lines=(model).read_text('latin1').splitlines()
 for key,label in dict(house='HOUSE1_HUT',road='ROAD',post='TRADING_POST',agora='AGORA_SMALL',food='FOOD_VENDOR',store='STOREHOUSE',fleece='FLEECE_VENDOR',wine='WINE_VENDOR',granary='GRANARY',fountain='FOUNTAIN',maintenance='SUPER_OFFICE',infirmary='INFIRMARY',watch='GUARDPOST',dairy='GOAT_FARM',goat='GOAT',college='COLLEGE',podium='PODIUM',drama='DRAMA_SCHOOL',theater='THEATRE').items():
  row=next(row for row in lines if ',BUILD_'+label+',{' in row)
  prices[key]=int(row.split('{,')[1].split(',')[0])
 return prices
def run(game,captures):
 inputs={f:digest(game/f) for f in FILES}
 if inputs['Zeus.exe']!='382bcd286192a06eb8fdc45f5c37390a19999f5db9c940c3ce2dfcd775e90a57':
  raise ValueError('Different game version. Use a separate reference set.')
 prices=read_prices(game/FILES[2])
 write(ROOT/'data/prices.js',('const PRICES='+json.dumps(prices)+';\n').encode())
 native={}
 for slug,name in PICTURES.items():
  shot=captures/(name+'.png')
  raw=shot.read_bytes()
  if raw[:8]!=b'\x89PNG\r\n\x1a\n' or struct.unpack_from('>2I',raw,16)!=(1024,768):raise ValueError(shot)
  native[slug]={'original':shot.name,'sha256':digest(shot)}
  write(ROOT/('reference/'+slug+'.png'),raw)
 write(ROOT/'reference/origin.json',(json.dumps(dict(game=inputs,frames=native),indent=2)+'\n').encode())
 print('Identified',len(inputs),'game files and',len(native),'frames.',prices)
if __name__=='__main__':run(Path(sys.argv[1]),Path(sys.argv[2]))
