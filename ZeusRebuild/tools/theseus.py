#!/usr/bin/env python3
"""Read the supplied game's Hero's Hall settings, Theseus checklist and sounds."""
import argparse
import json
from pathlib import Path
import re
import shutil
import struct
from story import TEXT_BASE, TEXT_HEADER, save_record

ROOT = Path(__file__).resolve().parents[1]
HERO = 5
LEVELS = ('VeryEasy', 'Easy', 'Normal', 'Hard', 'Impossible')


def campaign(game):
    # This release stores each parent city's scenario in a 2032-byte slot.
    # The building permission checked when a monster unlocks a Hall is
    # at scenario + 0x43c. A monster alone does not grant permission.
    pak = (game / 'Adventures/@Athens through the Ages.pak').read_bytes()
    allowed, = struct.unpack_from('<H', pak, 7140 + 0x43c)
    following, = struct.unpack_from('<H', pak, 7140 + 2032 + 0x43c)
    if (allowed, following, pak[38872 + 124 + 2]) != (0, 1, 26):
        raise ValueError('Different Athens permissions or monster event')
    for slot in ('A12entry', 'autosave_history', 'A12may799'):
        data = (game / f'Save/Kleon/{slot}.sav').read_bytes()
        scenario = save_record(data, 9)
        heroes = save_record(data, 124)
        identity, enabled = struct.unpack_from('<IB', heroes, HERO * 28 + 8)
        if (len(scenario), struct.unpack_from('<H', scenario, 0x43c)[0], identity, enabled) != (2032, allowed, HERO, 0):
            raise ValueError(f'Unexpected Hall state in {slot}')
        if slot != 'A12entry':
            messages = {r[8] for r in struct.iter_unpack('<30h', save_record(data, 54)) if r[4]}
            if 1901 not in messages or 0xa19 in messages:
                raise ValueError(f'Different Minotaur or Hall announcement in {slot}')
    return dict(allowed=bool(allowed), nextParentAllowed=bool(following))


def model(game, file, level):
    rows = (game / f'Model/{file}_{level}.txt').read_text('cp1252').splitlines()
    result = {}
    for row in rows:
        number = row.split(',', 1)[0]
        if number.isdigit() and '{,' in row and ',}' in row:
            result.setdefault(int(number), [int(x) for x in row.split('{,')[1].split(',}')[0].split(',')])
    return result


def extract(game):
    # Read only fixed data tables. For the supplied release the .data
    # section uses file offsets equal to its addresses minus 0x400000.
    image = (game / 'Zeus.exe').read_bytes()
    def table(address, fmt):
        return struct.unpack_from('<' + fmt, image, address - 0x400000)
    text = (game / 'Zeus_Text.eng').read_bytes()
    def entry(group, n):
        pos, count = struct.unpack_from('<II', text, TEXT_HEADER + group * 8)
        if n >= count:
            raise ValueError((group, n))
        return text[TEXT_BASE + pos:].split(b'\0', count)[n].decode('cp1252').strip()
    name = entry(185, HERO)
    def hero(i):
        return entry(185, i).replace('[hero_name]', name)

    phrases = dict(re.findall(r'(?m)^PHRASE_(\w+)\s+"([^"]+)"',
                              (game / 'Model/Zeus eventmsg.txt').read_text('cp1252')))
    def letter(key):
        text = phrases[key + '_initial_announcement'].replace('[greeting]', entry(32, 11))
        body = text.replace('[reason_phrase]', phrases['minotaur_in_city_initial_reason'])
        return dict(title=phrases[key + '_title'], body=body,
                    summary=phrases['CONDENSED_' + key + '_initial_announcement'])

    # Each hero has five records. The quantity for stored goods is in
    # hundredths of a load. The palace check expands the Hall by 5,
    # including the low boundary and excluding the high boundary.
    rules = [table(0x63b3d0 + (HERO * 5 + i) * 24, '6i') for i in range(5)]
    if [r[0] for r in rules] != [12, 13, 14, 0, 0] or [r[2] for r in rules[3:]] != [11, 21]:
        raise ValueError('Different hero requirement table')
    radius, appeal = rules[0][1] + 1, rules[1][1]
    requirements = [dict(kind='palace', amount=radius, label=hero(56)),
                    dict(kind='appeal', amount=appeal, label=hero(57)),
                    dict(kind='walls', amount=1, label=hero(58))]
    for kind, row in zip(('marble', 'wine'), rules[3:]):
        amount = row[1] // 100
        requirements.append(dict(kind=kind, amount=amount, label=f'{amount} {entry(98, row[2])}'))
    if [r['amount'] for r in requirements] != [5, 60, 1, 32, 16]:
        raise ValueError('Unexpected Theseus requirements')
    size, = table(0x5f6368 + 32 * 125, 'B')
    prices = [model(game, 'Zeus_Model', level)[125][0] for level in LEVELS]
    if prices != [0]*5 or size != 4:
        raise ValueError('Unexpected Hall pricing or dimensions')
    figures = model(game, 'Figure_model', 'easy')
    def fighter(index):
        values = figures[index]
        return dict(health=values[1], attack=values[2], speed=values[8])
    rows = [table(0x642b58 + i * 28, '4h')[1] + 3 for i in range(5)]
    _, _, width, height = table(0x63b370, '4h')
    labels = dict(noPalace=hero(37), far=hero(38), near=hero(39), appeal=[hero(i) for i in range(40, 45)],
                  unprotected=hero(45), protected=hero(46), stored=hero(16), worthy=entry(19, 239),
                  call=entry(19, 242), marble=entry(23, 11), wine=entry(23, 21))
    sounds = dict(arrive='The_ev_1.mp3', attack=['H_theseus_atk1.wav', 'H_theseus_atk2.wav'],
                  hit='H_theseus_hit.wav', die='H_theseus_die.wav', monsterHit='M_minotaur_hit.wav',
                  monsterDie='M_minotaur_die.wav', slain='S_mon2.mp3')
    if table(0x6469d8 + HERO*40, '40s')[0].split(b'\0')[0].decode('ascii') != sounds['arrive'].lower():
        raise ValueError('Different arrival recording')
    return dict(**campaign(game), name=name, hall=entry(99, 0), title=hero(8+HERO), description=entry(99, 1),
                requires=hero(59), status=hero(60), send=hero(62)+' '+name, road=entry(69, 4), blocked=hero(123),
                reason=hero(82), ready=hero(64), unworthy=hero(63), travel=hero(65), fight=hero(67),
                home=hero(68), rest=hero(69), available=letter('theseus_hall_available'),
                arrives=letter('theseus_arrives'), slain=letter('minotaur_slain'),
                requirements=requirements, price=prices[1], size=size,
                range=radius, appeal=appeal, marble=requirements[3]['amount'], wine=requirements[4]['amount'],
                labels=labels, sounds=sounds, hero=fighter(69), monster=fighter(68),
                panel=dict(width=640, height=464, send=[48, 426, width, height], rows=rows))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game', type=Path)
    args = parser.parse_args()
    result = extract(args.game)
    audio = ROOT / 'data/audio'
    audio.mkdir(parents=True, exist_ok=True)
    for cue, files in result['sounds'].items():
        source = args.game / 'Audio' / dict(arrive='Voice/Walker', slain='Music').get(cue, 'Wavs')
        for filename in files if isinstance(files, list) else [files]:
            shutil.copyfile(source / filename, audio / filename)
    (ROOT / 'data/theseus.js').write_text('const THESEUS=' + json.dumps(result, separators=(',', ':')) + ';\n',
                                           encoding='ascii')
