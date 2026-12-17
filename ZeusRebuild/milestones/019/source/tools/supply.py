"""Freeze the original full-screen Distribution references and sprite source hashes."""
import argparse
import hashlib
import json
from pathlib import Path
import struct

ROOT=Path(__file__).resolve().parents[1]
FRAMES={
    'store':('059-store-ghost','Storehouse preview','February 800 BC. A valid Storehouse site beside the road. The green building has a three by three foundation.'),
    'agoras':('060-third-list','Agoras menu','Storehouse placed for 40 Dr. The early Agoras menu offers Common Agora, Food Vendor and Wine Vendor.'),
}

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def capture(game,frames):
    sources=['DATA/'+name+'.'+ext for name in ['Zeus_Interface','Zeus_General','Zeus_Terrain','SprMain','SprAmbient'] for ext in ['sg3','555']]
    sources+=['DATA/Zeus_Fonts.sg3','DATA/zeus_Fonts.555','Model/Zeus_Model_Easy.txt']
    sources+=['Adventures/tutorial09.sav','Adventures/@Athens through the Ages.pak','Zeus_Text.eng','Zeus_MM.eng',
              'Audio/Voice/Campaign/C5_E1_v.mp3']
    sources+=[str(p.relative_to(game)) for p in sorted((game/'Model').glob('Zeus_Model_*.txt'))]
    result={'game':{name:sha(game/name) for name in sources},'frames':{}}
    for key,(stem,label,hint) in FRAMES.items():
        src=frames/(stem+'.png')
        raw=src.read_bytes()
        if raw[:8]!=b'\x89PNG\r\n\x1a\n' or struct.unpack_from('>2I',raw,16)!=(1024,768):
            raise ValueError(src)
        (ROOT/'reference'/(key+'.png')).write_bytes(raw)
        result['frames'][key]=dict(original=src.name,sha256=sha(src),label=label,hint=hint)
    (ROOT/'reference/supply.json').write_text(json.dumps(result,indent=2)+'\n')

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game',type=Path)
    parser.add_argument('frames',type=Path)
    args=parser.parse_args()
    capture(args.game,args.frames)
