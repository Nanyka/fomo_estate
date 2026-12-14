# Lab log

One entry per lab change or session. Findings ready to share go in `docs/research/GAMEPLAY_FINDINGS.md`.

## 2026-12-14: lab set up, Sprint 1 engineering

**Setup**
- Unpacked ChatGPT's ZeusLab.zip into `lab/ZeusLab/`.
- Applied its `engine.patch` to `lab/eZeus` (branch `lab`, upstream 4a52021). Not committed.
- Extracted the GOG installer `setup_zeus_and_poseidon_2.1.0.10.exe` with innoextract into `lab/gog/app` and symlinked it into `lab/ZeusGame`. `check.py` reports 231 of 231 graphics files.

**First baseline launch.** Phase 0 run `logs/phase-0-20261214-104112.csv`: 4 months recorded. At 1500 BC month 5: population 56, drachmas 9391.

**Owner feedback:** "I only see the game, not the lab." This led to LAB-001.

**LAB-001, the in-game panel**
- Code: `eZeus/lab/elaboverlay.{h,cpp}`.
- Hooked into `widgets/egamewidget.{h,cpp}`: created after the top bar; F8 handled.
- `widgets/egamewidgetpaint.cpp`: the panel is left out of the child-widget count that pauses time (`nc < 6`), so showing it can't stop the simulation.

**LAB-004, named switches**
- `eZeus/lab/observe.h`: configuration, run state and CSV.
- `eZeus/lab/filter.h`: maps each event type to a switch.
- `main.cpp`: exits with code 2 and a readable message on an invalid configuration.
- `lab/test.cpp` passes: all 8 switch combinations, the 4 presets, and the invalid cases.

**LAB-002, launchers**
- `Launchers/*.command` call `run.sh`.
- `run.sh` checks the program, `interface.e`, `DATA` and the number of DATA files.
- Tested: a bad phase, a missing program, a missing `interface.e`, and an unknown switch. Each prints a clear message.

**Still unverified:** how the panel looks during actual play (screenshots), and the event counts reconciled against the CSV.

## 2026-12-14: ZeusLab made standalone

- Moved out of `fomo_estate/lab` into a standalone ZeusLab folder. At the owner's request it now lives at `fomo_estate/ZeusLab`, committed in fomo_estate (no separate repo).
- `Game/` is self-contained:
  - The GOG files are real files now, not symlinks.
  - All 8 non-system libraries are bundled in `Bin/libs` (SDL2, SDL2_image, SDL2_mixer, SDL2_ttf, freetype, libpng, brotlidec, brotlicommon).
  - The rpaths that pointed into the build folder are removed.
  - Checked with DYLD_PRINT_LIBRARIES: every library loads from `Bin/libs` or macOS.
- `source/` can be deleted. Checked: re-cloning upstream at 4a52021 and applying `patches/` reproduces `source/` exactly (only `.DS_Store` differs).
- Added the launcher "Play Zeus - original game (no lab)".
