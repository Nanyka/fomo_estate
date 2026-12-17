"""Read the five construction price tables, briefing audio and intermediate reference screens."""
from pathlib import Path
import argparse
import hashlib
import json
import struct
from inputs import read_prices, write

ROOT=Path(__file__).resolve().parents[1]
MODELS=['VeryEasy','Easy','Normal','Hard','Impossible']
CAPTURES={
 'leader':('011-name-typed','Leader registration','Kleon entered in the leader name field. Choose a name or enter your own.'),
 'menu':('012-after-continue','Adventure menu','The chosen leader appears over the Adventures, Custom Adventures, Tutorials and Return to Roster buttons.')
}
AUDIO={'button.wav':'Audio/Wavs/button.wav','athens.mp3':'Audio/Voice/Campaign/C5_E1_i.mp3'}

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def extract(game,frames):
    models=[f'Model/Zeus_Model_{name}.txt' for name in MODELS]
    prices=[read_prices(game/f) for f in models]
    assert [level['house'] for level in prices]==[10,15,20,25,30]
    write(ROOT/'data/levels.js',('const LEVELS='+json.dumps(prices,separators=(',',':'))+';\n').encode())
    write(ROOT/'data/audio/victory.mp3',(game/'Audio/Voice/Campaign/C5_E1_v.mp3').read_bytes())
    for name,file in AUDIO.items():
        write(ROOT/'data/audio'/name,(game/file).read_bytes())
    files=[*models,*AUDIO.values(),'Zeus_MM.eng','Zeus_Text.eng','Adventures/@Athens through the Ages.pak',
           'DATA/CampaignIllustrations.555','DATA/PoseidonImps.sg3','DATA/PoseidonImps.555','DATA/Zeus_Interface.sg3',
           'Model/Zeus eventmsg.txt','Save/Kleon/A12entry.sav','Save/Kleon/A12aug.sav']
    files+=['DATA/'+f for f in ('Poseidon_FE_MainMenu.JPG','Zeus_FE_Registry.jpg','Zeus_FE_ChooseGame.jpg',
              'Zeus_FE_CampaignSelection.JPG','Zeus_FE_MissionIntroduction.jpg')]
    metadata={'game':{name:sha(game/name) for name in files},'frames':{}}
    for key,(stem,label,hint) in CAPTURES.items():
        path=frames/(stem+'.png')
        raw=path.read_bytes()
        if raw[:8]!=b'\x89PNG\r\n\x1a\n' or struct.unpack_from('>2I',raw,16)!=(1024,768):
            raise ValueError(path)
        write(ROOT/'reference'/(key+'.png'),raw)
        metadata['frames'][key]=dict(original=path.name,sha256=sha(path),label=label,hint=hint)
    write(ROOT/'reference/opening.json',(json.dumps(metadata,indent=2)+'\n').encode())

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game',type=Path)
    parser.add_argument('frames',type=Path)
    args=parser.parse_args()
    extract(args.game,args.frames)
