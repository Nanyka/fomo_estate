#!/usr/bin/env python3
"""Read the walking cycles of the twelve Greek gods from the supplied SG3 pairs."""
import argparse
import base64
import json
from pathlib import Path

import atlas
import safetyart
import walkers


# Group zero in each sheet contains the complete eight-direction gait.
GAITS = {
    'Zeus': ('zeus', 23), 'Poseidon': ('poseidon', 17), 'Demeter': ('Demeter', 28),
    'Apollo': ('apollo', 23), 'Artemis': ('artemis', 13), 'Ares': ('Ares', 31),
    'Aphrodite': ('Aphrodite', 26), 'Hermes': ('Hermes', 23), 'Athena': ('Athena', 15),
    'Hephaestus': ('Hephaistos', 17), 'Dionysus': ('Dionysus', 24), 'Hades': ('Hades', 23),
}


def extract(folder):
    roles, cycles, contacts, sizes = {}, [], {}, {}
    for variant, (name, (title, frames)) in enumerate(GAITS.items()):
        bank = safetyart.read(folder, 'Zeus_' + name)
        safetyart.sequence(bank, 0, 1, frames, 8, 0, title)
        roles[name.lower()] = variant
        cycles.append(frames)
        # Each crop's native anchor already refers to the feet, including
        # flying or mounted gods. Retain the renderer's contact convention.
        contacts[name.lower()] = [(0, 0)] * 8
        for n in range(1, 1 + 8*frames):
            sizes[variant, n] = walkers.record(bank[0], n)[3:5]

    # At full resolution these poses need a wider sheet than atlas.pack.
    # Preserve a one-pixel transparent gutter around every frame.
    shelves, slots, height = [], {}, 0
    for key, (w, h) in sorted(sizes.items(), key=lambda p: (-p[1][1], -p[1][0])):
        shelf = next((s for s in shelves if s[0] + w + 2 <= 4096), None)
        if shelf is None:
            shelf = [0, height]
            shelves.append(shelf)
            height += h + 2
        slots[key] = (shelf[0] + 1, shelf[1] + 1, w, h)
        shelf[0] += w + 2
    if height > 4096:
        raise ValueError('God atlas is too tall')
    width = max(s[0] for s in shelves)
    rects = {}

    def layers():
        for variant, name in enumerate(GAITS):
            index, pixels, _ = safetyart.read(folder, 'Zeus_' + name)
            for n in range(1, 1 + 8*cycles[variant]):
                frame, face = divmod(n-1, 8)
                _, _, ax, ay, rgb, alpha = walkers.decode(index, pixels, n, True)
                rect = slots[variant, n]
                rects[f'{variant}:{(face+1)%8}:{frame}'] = rect + (ax, ay)
                yield rect, rgb, alpha

    rows = (b'\x00' + atlas.TRANSPARENT*width)*height
    png = walkers.rgba_png(width, height, rows, layers())
    return dict(src='data:image/png;base64,' + base64.b64encode(png).decode('ascii'),
                roles=roles, cycles=cycles, contacts=contacts, directions=walkers.FACINGS, rects=rects)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game', type=Path)
    result = extract(parser.parse_args().game / 'DATA')
    out = Path(__file__).resolve().parents[1] / 'data' / 'godart.js'
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text('const GODART=' + json.dumps(result, separators=(',', ':')) + ';\n', encoding='ascii')
    print(f'{out.name} · {len(result["roles"])} gods, {len(result["rects"])} walking poses')
