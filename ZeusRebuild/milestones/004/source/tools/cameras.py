"""Extract native Zeus camera coordinates and clock values from selected saves.

Run python3 tools/cameras.py /path/to/Game to rebuild reference/cameras.json.
Use --check to compare those values and source hashes without writing anything.
"""

import argparse
import hashlib
import json
from pathlib import Path
import struct


REFERENCE = Path(__file__).resolve().parents[1] / "reference" / "cameras.json"
SAVES = (
    "Save/Kleon/A12entry.sav",
    "Save/Kleon/A12entryA12setup.sav",
    "Save/Reften/Run01.sav",
    "Save/Reften/Wheat11town.sav",
    "Save/Kleon/A12aug.sav",
    "Save/Kleon/A12may799.sav",
)
RECORD = struct.Struct("<5I")
U32 = struct.Struct("<I")
I32 = struct.Struct("<i")
RAW = 0x80000000
FIELDS = {
    0xDA2F64: ("x", U32),
    0xDA2F68: ("y", U32),
    0x91EC04: ("year", I32),
    0x91EC08: ("month", U32),
    0x91EC0C: ("day", U32),
    0x91EC14: ("tick", U32),
}


def decode(data):
    """Scan only the first 46 records. The directory itself is record 2."""
    directory_end = 8 + 46 * RECORD.size
    if len(data) < directory_end:
        raise ValueError("truncated save directory")
    values = {}
    offset = 0
    for index in range(46):
        compressed, address, size, count, _ = RECORD.unpack_from(
            data, 8 + index * RECORD.size
        )
        span = size * count
        if compressed not in (0, 1):
            raise ValueError(f"unknown compression flag at record {index}")
        if compressed:
            if offset + 4 > len(data):
                raise ValueError(f"missing block length at record {index}")
            length = U32.unpack_from(data, offset)[0]
            offset += 4
            if length != RAW:
                if address in FIELDS:
                    raise ValueError(f"compressed scalar at {address:#x}")
                span = length
        if offset + span > len(data):
            raise ValueError(f"truncated block at record {index}")
        if address in FIELDS:
            name, fmt = FIELDS[address]
            if size != fmt.size or count != 1 or name in values:
                raise ValueError(f"unexpected scalar record for {name}")
            values[name] = fmt.unpack_from(data, offset)[0]
        offset += span
    missing = [key for key, _ in FIELDS.values() if key not in values]
    if missing:
        raise ValueError(f"missing fields {', '.join(missing)}")
    return {
        "camera": {key: values[key] for key in ("x", "y")},
        "time": {key: values[key] for key in ("year", "month", "day", "tick")},
    }


def extract(game, relative):
    data = (game / relative).read_bytes()
    try:
        fields = decode(data)
    except ValueError as exc:
        raise ValueError(f"{relative} — {exc}") from exc
    return {"path": relative, "sha256": hashlib.sha256(data).hexdigest(), **fields}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("game", type=Path, help="original Game directory")
    parser.add_argument("--check", action="store_true", help="verify the existing reference")
    args = parser.parse_args()
    try:
        result = {"saves": [extract(args.game, relative) for relative in SAVES]}
        if args.check:
            if json.loads(REFERENCE.read_text(encoding="utf-8")) != result:
                parser.error("camera reference differs from the original saves")
            print(f"Verified {len(SAVES)} original saves")
        else:
            REFERENCE.parent.mkdir(parents=True, exist_ok=True)
            REFERENCE.write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")
            print(f"Wrote {REFERENCE}")
    except (OSError, ValueError) as exc:
        parser.error(str(exc))


if __name__ == "__main__":
    main()
