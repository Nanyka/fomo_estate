"""Read the common housing models, validate native homes, and import the inspection text."""
import argparse
import json
from pathlib import Path
import re
import struct
from story import TEXT_HEADER, TEXT_BASE, save_record


ROOT = Path(__file__).resolve().parents[1]
MODELS = ('VeryEasy', 'Easy', 'Normal', 'Hard', 'Impossible')


def thresholds(file):
    fields = [None]
    for line in file.read_text('cp1252').splitlines():
        match = re.match(r'^([1-4]): ([^,]+),\{,(.*)', line)
        if not match:
            continue
        level, name, row = match.groups()
        if int(level) != len(fields):
            raise ValueError(f'Unexpected house levels in {file.name}')
        # Count entries by column. The model's commented enum skips 4.
        values = [int(x) for x in row.split(',')[:18]]
        fields.append(dict(name=name, capacity=values[17], food=values[8],
                           water=values[3], culture=values[2], fleece=values[9]))
    return fields


def extract(game):
    levels = [thresholds(game / 'Model' / f'Zeus_Model_{model}.txt') for model in MODELS]
    houses = levels[1]
    if len(houses) != 5 or any(row != houses for row in levels):
        raise ValueError('Common housing supply or occupancy requirements differ across models')

    # Tutorial 09 contains 13 Homesteads. In the native table 5 denotes
    # a Homestead, corresponding to row 4 of the common housing model.
    raw = (game / 'Adventures/tutorial09.sav').read_bytes()
    if struct.unpack_from('<I', raw, 16+35*20)[0] != 280:
        raise ValueError('Unexpected tutorial building format')
    buildings = save_record(raw, 35)
    homes = [buildings[p:p+280] for p in range(0, len(buildings), 280)
             if buildings[p] == 1 and struct.unpack_from('<H', buildings, p+16)[0] == 5]
    if (len(homes) != 13 or max(b[28] for b in homes) != houses[4]['capacity']
            or any(b[128] != houses[4]['culture'] for b in homes)):
        raise ValueError('Homestead data disagrees with the supplied tutorial')
    # Field 104 holds fleece, unlike olive oil at 102. These homes carry
    # six through eight units even when their populations differ.
    stock = {struct.unpack_from('<H', b, 104)[0] for b in homes}
    if stock != {6, 7, 8}:
        raise ValueError('Unexpected Homestead fleece inventory')
    text = (game / 'Zeus_Text.eng').read_bytes()

    def group(number):
        start, count = struct.unpack_from('<II', text, TEXT_HEADER+8*number)
        return [s.decode('cp1252').strip() for s in text[TEXT_BASE+start:].split(b'\0', count)[:count]]

    messages = group(127)
    keys = dict(waterLow=37, cultureLow=38, foodLow=39, fleeceLow=42, supplied=46,
                water=49, culture=50, food=51, fleece=54, growing=58, vacant=59)
    prompts = {key: messages[index] for key, index in keys.items()}
    prompts['road'] = group(128)[2]
    return dict(levels=houses, fleeceStock=max(stock), messages=prompts)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game', type=Path)
    result = extract(parser.parse_args().game)
    out = ROOT / 'data/housing.js'
    out.parent.mkdir(exist_ok=True, parents=True)
    out.write_text('const HOUSING=' + json.dumps(result, separators=(',', ':')) + ';\n', encoding='ascii')
    print(f"{out.name}: {len(result['levels'])-1} levels through Homestead, {result['fleeceStock']} fleece per stocked home")
