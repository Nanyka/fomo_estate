"""Freeze the original full-screen Culture references and sprite source hashes."""
import argparse
import hashlib
import json
from pathlib import Path
import struct

ROOT=Path(__file__).resolve().parents[1]
FRAMES={
    'philosophy':('089-philosophy','Philosophy menu','March 800 BC. The city is paused with the Philosophy menu open. The College costs 50 Dr and the Podium costs 24 Dr.'),
    'venues':('093-culture-placed','College and Podium','Both buildings are in place. The treasury has fallen by 74 Dr. The full window includes the radar and the Culture overlay.'),
}

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def capture(game,frames):
    sources=['DATA/'+name+'.'+ext for name in ['Zeus_Interface','Zeus_General','Zeus_Terrain','SprMain','SprAmbient'] for ext in ['sg3','555']]
    sources+=['DATA/Zeus_Fonts.sg3','DATA/zeus_Fonts.555','Model/Zeus_Model_Easy.txt']
    result={'game':{name:sha(game/name) for name in sources},'frames':{}}
    for key,(stem,label,hint) in FRAMES.items():
        src=frames/(stem+'.png')
        raw=src.read_bytes()
        if raw[:8]!=b'\x89PNG\r\n\x1a\n' or struct.unpack_from('>2I',raw,16)!=(1024,768):
            raise ValueError(src)
        (ROOT/'reference'/(key+'.png')).write_bytes(raw)
        result['frames'][key]=dict(original=src.name,sha256=sha(src),label=label,hint=hint)
    (ROOT/'reference/culture.json').write_text(json.dumps(result,indent=2)+'\n')

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game',type=Path)
    parser.add_argument('frames',type=Path)
    args=parser.parse_args()
    capture(args.game,args.frames)
