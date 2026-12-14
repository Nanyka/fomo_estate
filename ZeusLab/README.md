# ZeusLab

The research lab for FOMO Estate / Sold Out. It is a modified build of eZeus (an open-source version of *Zeus: Master of Olympus*), used to cut Zeus down step by step and prototype Sold Out mechanics inside it. It sits inside the fomo_estate repository but stands on its own: `Game/` runs without the eZeus source, and nothing here goes into the production game (`game/`).

## Folders

| Path | What it holds | In git? |
|---|---|---|
| `Launchers/` | Double-click these in Finder | yes |
| `run.sh` | Starts the lab in a phase and writes a CSV log to `logs/` | yes |
| `build.sh` | Builds the lab program into `Game/eZeus/Bin`, with all its libraries bundled | yes |
| `patches/` | Our changes to eZeus, as patches on upstream commit 4a52021 | yes |
| `LABLOG.md` | Log of each lab change and session | yes |

"In git" means committed in fomo_estate; the rest is ignored by `ZeusLab/.gitignore`.
| `Game/` | The runnable game: the eZeus runtime and the program, plus your own GOG Zeus + Poseidon files | **no** (licensed game files) |
| `source/` | Working copy of our eZeus fork (branch `lab`) | **no** (rebuilt on demand) |
| `logs/` | Raw CSV logs from experiments | **no** |

`Game/` runs on its own. It needs neither `source/` nor Homebrew. `source/` can be deleted at any time: `bash build.sh` re-clones upstream eZeus at the pinned commit and applies `patches/`.

## Playing

- **Play Zeus - original game (no lab):** normal Zeus, with no lab panel, filters or logging.
- **Zeus Lab 0–3:** the research phases. They are cumulative:
  - 0: baseline
  - 1: no scheduled invasions
  - 2: also no mythology events
  - 3: also no scheduled market events
- In the game, the LAB panel sits at the top left. Click it, or press F8 (fn+F8), to switch between compact, expanded and hidden.
- Custom mixes from Terminal: `./run.sh 0 "mythology=off"`. The switches are `invasions`, `mythology` and `marketEvents`.
- The protocol is in fomo_estate's `docs/research/LAB_PROTOCOL.md`.

## Changing the lab

1. Edit and commit in `source/` (branch `lab`).
2. Run `bash build.sh`. It refreshes `patches/`, rebuilds, and installs into `Game/eZeus/Bin` by swapping the folder in, so a running game is not disturbed.
3. Commit `ZeusLab/patches/` in fomo_estate.

`bash build.sh --clean` deletes the build folder (about 2 GB) afterwards.

Build requirements: Apple Silicon, the Xcode command-line tools, CMake, and Homebrew `freetype`, `libpng` and `brotli`. These are only needed to build. Players don't need them.

## Game data

`Game/` holds the extracted GOG installer: `innoextract -d tmp setup_zeus_and_poseidon_*.exe`, then the contents of `tmp/app` go into `Game/`. It also holds the eZeus runtime in `Game/eZeus`: `interface.e`, `i15.e`/`i30.e`, XML, Adventures and Bin. To check the data, run `python3 -I source/lab/check.py Game`.

## License

eZeus is GPL-3.0, and so are the patches in `patches/`. They are the only GPL material in fomo_estate and stay in this folder. The Zeus game files belong to their owners and are never committed.
