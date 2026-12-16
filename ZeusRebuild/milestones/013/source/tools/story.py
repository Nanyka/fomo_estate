#!/usr/bin/env python3
"""Read the Zeus adventure catalogue and the first Athens briefing from local files."""
import argparse
import json
from pathlib import Path
import re
import struct
from terrain import read_block

ROOT = Path(__file__).resolve().parents[1]
# This release reserves 1,000 group slots for both text resources.
TEXT_HEADER = 28
TEXT_BASE = TEXT_HEADER + 1000 * 8
MESSAGE_HEADER = 24
MESSAGE_BASE = MESSAGE_HEADER + 1000 * 80


def save_record(data, number):
    """Walk the save directory without decoding unrelated grids."""
    offset = 0
    for i in range(number + 1):
        packed, _, width, count, _ = struct.unpack_from('<5I', data, 8 + 20 * i)
        size = width * count
        if i == number:
            if packed:
                return read_block(data, offset, size)[0]
            return data[offset:offset + size]
        if packed:
            length, = struct.unpack_from('<I', data, offset)
            offset += 4
            if length != 0x80000000:
                size = length
        offset += size


def activations(game, pak, group, year):
    """City activations verified against both the event log and saved letters."""
    entry = (game / 'Save/Kleon/A12entry.sav').read_bytes()
    august = (game / 'Save/Kleon/A12aug.sav').read_bytes()
    cities = save_record(entry, 7)
    before, after = save_record(entry, 13), save_record(august, 13)
    letters, history = save_record(august, 54), save_record(august, 134)
    city_names, leaders = group(21), group(139)
    messages = (game / 'Model/Zeus eventmsg.txt').read_text('cp1252')
    phrases = dict(re.findall(r'(?m)^PHRASE_city_active_(\w+)\s+"([^"]+)"', messages))
    result = []
    # Type 19 = city status, subtype 18 = active, from groups 156 and 35.
    # Exclude triggered and variable-year slots, even if they reuse the same text.
    for index in range(150):
        offset = index * 124
        source = pak[38872 + offset:38872 + offset + 124]
        if source[2] != 19 or source[96] != 18 or source[22:24] != b'\0\0':
            continue
        month, city_id = source[3], source[30]
        if (before[offset + 40], after[offset + 40]) != (0, 4):
            raise ValueError('City activation status changed')
        if not any(struct.unpack_from('<iBB2xi', history, k) == (year, month, city_id, 3223)
                   for k in range(0, len(history), 16)):
            raise ValueError('Missing city activation in the August log')
        if not any(struct.unpack_from('<8xh5xBhh2xh', letters, k) == (year, month, 3200, 3199, city_id)
                   and letters[k + 56] == index for k in range(0, len(letters), 60)):
            raise ValueError('The August message list differs from the event schedule')
        city = city_names[cities[572 * city_id + 3]]
        ruler = leaders[cities[572 * city_id + 208]]
        title = phrases['title'].replace('[city_name]', city)
        body = (phrases['initial_announcement'].replace('[greeting]', group(32)[11])
                .replace('[leader_name]', ruler).replace('[city_name]', city))
        result.append(dict(month=month, city=city, title=title, body=body))
    if [(e['month'], e['city']) for e in result] != [(3, 'Thermopylai'), (6, 'Marathon')]:
        raise ValueError('Unexpected opening city activations')
    return result


def read_story(game):
    text = (game / 'Zeus_Text.eng').read_bytes()
    mm = (game / 'Zeus_MM.eng').read_bytes()
    if not text.startswith(b'Zeus textfile.') or not mm.startswith(b'Zeus MM file.'):
        raise ValueError('Expected the English Zeus message and interface banks')

    def group(number):
        start, count = struct.unpack_from('<II', text, TEXT_HEADER + 8 * number)
        entries = text[TEXT_BASE + start:].split(b'\0', count)
        if len(entries) != count + 1:
            raise ValueError(f'Truncated text group {number}')
        return [s.decode('cp1252').strip() for s in entries[:count]]

    def message(number):
        if not 0 <= number < 1000:
            raise ValueError(f'Bad message number {number}')
        title, _, body = struct.unpack_from('<3I', mm, MESSAGE_HEADER + 80 * number + 68)
        def field(offset):
            pos = MESSAGE_BASE + offset
            if not offset or pos >= len(mm):
                raise ValueError(f'Missing message {number}')
            return mm[pos:mm.index(b'\0', pos)].decode('cp1252').strip()
        return field(title), field(body)

    adventures = []
    # The punctuation prefixes set the list order. Zeus and Poseidon packs
    # are interleaved in this installation, with different version fields.
    for path in sorted((game / 'Adventures').glob('*.pak')):
        if path.name[0] not in '#&@[]^{}':
            continue
        with path.open('rb') as f:
            if struct.unpack('<II', f.read(8)) != (8871, 5):
                continue
            f.seek(35648)
            number, = struct.unpack('<I', f.read(4))
        heading, description = message(number)
        adventures.append(dict(title=path.stem[1:], heading=heading,
                               description=description, messageId=number))
    if [a['messageId'] for a in adventures] != [498,495,497,494,493,499,496,510,516,518]:
        raise ValueError('Expected the ten shipped Zeus adventures in filename order')

    pak = (game / 'Adventures' / '@Athens through the Ages.pak').read_bytes()
    episode_id, = struct.unpack_from('<I', pak, 28)
    title, narrative = message(episode_id)
    year, = struct.unpack_from('<h', pak, 7140)
    treasury, = struct.unpack_from('<I', pak, 7172)
    # The goal table immediately before the parent MAPS block has ten
    # counts followed by ten sets of six 76-byte slots. An unused fourth
    # slot duplicates goal three in this release, so respect the count.
    base = pak.index(b'MAPS', 800000) - 10 * 6 * 76
    count, = struct.unpack_from('<I', pak, base - 10 * 4)
    if count != 3 or episode_id != 402 or year != -800 or treasury != 15000:
        raise ValueError('Unexpected Athens opening state')
    specs = {(14, 13): ('fleece', 14), (14, 2): ('fish', 2), (9, 5): ('homestead', 5)}
    goals = []
    goal_text, units, buildings = group(194), group(98), group(28)
    for i in range(count):
        code, subject, target = struct.unpack_from('<3i', pak, base + i * 76)
        kind, entry = specs[code, subject]
        # The resource ID and the index into the plural names are
        # different for fleece. The briefing confirms plural label 14.
        if code == 14:
            label = goal_text[36].replace('[item]', units[entry])
        else:
            label = goal_text[33].replace('[house_level]', buildings[entry])
        goals.append(dict(type=code, subject=subject, target=target, kind=kind,
                          label=label.replace('[amount]', str(target))))
    episode = dict(title=title, year=year, treasury=treasury, goals=goals,
                   events=activations(game, pak, group, year),
                   paragraphs=[p.strip() for p in narrative.split('@P') if p.strip()])
    victory_id, = struct.unpack_from('<I', pak, 40)
    if victory_id != 416:
        raise ValueError('Unexpected Athens victory message')
    heading, text_end = message(victory_id)
    episode['victory'] = dict(title=heading, body=text_end, messageId=victory_id)
    start, main, choices, setup = group(30), group(293), group(13), group(44)
    ui = dict(zeus=start[0], poseidon=start[1], website=start[2], editor=start[3],
              quit=start[4], leader=group(31)[0], chooseName=choices[8],
              adventures=main[9], custom=main[5], tutorials=main[1],
              chooseAdventure=group(287)[5], begin=group(287)[6], goal=setup[276],
              level=setup[219], city=group(62)[5])
    ui['continue'], ui['return'] = choices[5], main[6]
    return dict(adventures=adventures, athens=2, episode=episode, ui=ui,
                difficulties=group(153)[1:6], names=group(139))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game', type=Path)
    args = parser.parse_args()
    story = read_story(args.game)
    output = ROOT / 'data/story.js'
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text('const STORY=' + json.dumps(story, separators=(',', ':')) + ';\n', encoding='ascii')
    print(f"{output.name}: {len(story['adventures'])} adventures, {len(story['episode']['goals'])} opening goals")
