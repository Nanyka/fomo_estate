"""Read the Zeus Culture panel, Games and milestone announcements."""
import argparse
import json
from pathlib import Path
import re
import struct
from story import TEXT_HEADER, TEXT_BASE

ROOT = Path(__file__).resolve().parents[1]
FIELDS = ('olympian', 'isthmian', 'nemean', 'pythian')


def extract(game):
    text = (game/'Zeus_Text.eng').read_bytes()
    start, count = struct.unpack_from('<II', text, TEXT_HEADER+8*58)
    labels = [s.decode('cp1252').strip() for s in
              text[TEXT_BASE+start:].split(b'\0', count)[:74]]
    if labels[67:71] != [name.title() for name in FIELDS]:
        raise ValueError('Different Games names')
    raw = (game/'Model/Zeus eventmsg.txt').read_text('cp1252')
    entries = dict(re.findall(r'(?m)^PHRASE_(\w+)\s+"([^"]+)"', raw))
    messages = {}
    def include(stem, variants=('',)):
        title = stem + '_title'
        messages[title] = entries[title]
        for suffix in variants:
            for prefix in ('', 'CONDENSED_'):
                key = prefix + stem + '_initial_announcement' + suffix
                messages[key] = entries[key].strip()
    for name in (*FIELDS, 'home'):
        home = name == 'home'
        include(name + '_games_begin', ('',) if home else ('_go',))
        include(name + '_games_' + ('cancelled' if home else 'cant_participate'))
        include(name + '_games_conclude', ('_won', '_second', '_lost'))
    include('happiness_monument')
    for threshold in (1000, 2000, 5000, 10000, 15000, 20000, 25000):
        include('population_' + str(threshold))

    # Order of the delegation and its four-year cycle, 0x641e80.
    teams = struct.unpack_from('<20i', (game/'Zeus.exe').read_bytes(), 0x241e80)
    if teams != (77,79,80,78,0, 77,0,0,0,0, 79,80,0,0,0, 78,0,0,0,0):
        raise ValueError('Different Games delegations')
    # Scenario start + 0x328 is the signed year offset. −1 disables the Games.
    offsets = {}
    for key, name in [('athens','@Athens through the Ages'), ('sandbox','}Open Play Sandbox')]:
        with (game/'Adventures'/(name+'.pak')).open('rb') as f:
            f.seek(7140+0x328)
            offsets[key], = struct.unpack('<h', f.read(2))
    if offsets != dict(athens=-1, sandbox=0):
        raise ValueError('Different Games calendar')
    return dict(labels=labels, messages=messages, offsets=offsets)


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('game', type=Path)
    data = extract(p.parse_args().game)
    out = ROOT/'data/gamewords.js'
    out.write_text('const GAMEWORDS='+json.dumps(data, separators=(',',':'))+';\n', encoding='ascii')
    print(f"gamewords.js · {len(data['labels'])} labels · {len(data['messages'])} phrases")
