# DIST-001: eZeus runtime provenance and dependency audit

Date: 2026-12-14. Scope: `ZeusLab/Game/eZeus/` (the runtime from the eZeus 0.8.2-beta Windows release, plus files made on this machine). `Bin/` is in scope only as the program that reads these files.

Source checked: upstream `https://github.com/MaurycyLiebner/eZeus` at the pinned commit `4a520211138e59215c1bfde768a80faa9f37e49b` (cloned into the session scratchpad), all of its history (2,335 commits), its branches (`main`, `ai_opponent`) and tags (0.8.0 to 0.8.2-beta.5). Also checked: the author's other public repos (`enve`, `eSlayer`, `MaurycyLiebner.github.io`), the fork `MacThings/eZeus`, upstream issues #1, #15, #23 and #36, release metadata from the GitHub API (no archives were downloaded), and `bvschaik/citybuilding-tools`.

Line references such as `main.cpp:146` point to the pinned upstream commit. ZeusLab's `source/` is that commit plus `patches/0001`–`0003`. Patch 0003 adds `EZEUS_HOME` and an absolute `zeus_path.txt`. It moves the runtime folder but does not change which files are needed.

Labels used below:
- **Verified**: checked in this audit, with the evidence named.
- **Unknown**: no evidence was found. It is not assumed either way.

---

## 1. Summary

| Resource | Class | One-line verdict |
|---|---|---|
| `interface.e` | **B** (today it is also **E** as a shipped file) | Verified: a repack of the player's own `DATA/*.sg3/.555/.jpg`. The tool that packs it is **not public**, so we would have to write one. |
| `i15.e` | **B** / E | Same as above. The 15 px images are rescaled from 30 px, and the rescaling method is unknown. |
| `i30.e` | **B** / E | Same as above. Sprites are pixel-identical to the decoded SG3 data (sample checked). |
| `i45.e`, `i60.e` (not present) | **F** (B if we want them) | Optional: the program needs only one of i15/i30/i45/i60 (`main.cpp:157-172`). |
| `Zeus_Text.xml` | **B** | Verified: made from the player's `Zeus_Text.eng` by EngConverter, which is MIT-licensed with public source. |
| `Zeus_MM.xml` | **B** | Same as above, from `Zeus_MM.eng`. |
| `Fonts/Zeus.ttf` | **E** (could be replaced, so not essential) | It is in the eZeus repo, but the font itself says "Made by Pecunia Maxima", 2001. No licence was found. |
| `Text/language.txt` | **A** | It is in the eZeus repo (GPL-3.0). It matches `text/language.txt` apart from CRLF line endings. |
| `Sanctuaries/*.txt` (14) | **A** | It is in the eZeus repo (GPL-3.0). It matches `sanctuaries/` apart from CRLF line endings. |
| `Adventures/` (2 eZeus adventures) | **A** and **F** | Byte-identical to the repo's `Adventures/`. They are eZeus's own adventures, not original ones. Optional. |
| `numbers.txt` | **A** | The program writes it with default values when it is missing (`enumbers.cpp:259-266`). Verified: all 191 values equal the source defaults. |
| `README.txt` | **F** | The release instructions. The program never reads it. |
| `Save/` | **F** | Player data that the program creates. |

**Can we generate the `.e` packs from the player's own installation? Yes in principle. The evidence is strong, but no tool exists yet.**
- Every image in the packs comes from a template that names an original SG3 bitmap.
- The atlas layout (the exact rectangles) is stored in the GPL source.
- The 30 px JPGs are byte-identical to the player's DATA files.
- Sampled 30 px sprites match the decoded `.555` pixels exactly.
- The packer and rescaler were never published (Section 3).

---

## 2. Per-resource inventory

Sizes are in bytes. Checksums are SHA-256, computed with `shasum -a 256` on the files in `ZeusLab/Game/eZeus/`.

### 2.1 Texture packs

| File | Size | SHA-256 |
|---|---|---|
| `interface.e` | 85,183,673 | `6db35a64026d4d30b1542ed08281a6352676022dae20bba2ab2c12a6560473c2` |
| `i15.e` | 79,984,857 | `a89a71feedee1b505fbeeebde61d7d36f16d4094e47a75b6ed7e69a5bd5fbdeb` |
| `i30.e` | 149,612,257 | `6cd351f5622098e6f4b31c3097628a99bb6582cd3b5be21682180fe302d58a0b` |
| `i45.e` | absent (release asset is 569,185,243) | n/a |
| `i60.e` | absent (release asset is 880,187,864) | n/a |

**Format (verified).** A `.e` file is a plain concatenation of PNG and JPEG files. It has no header, no index and no compression of its own.
- The index is compiled into the program as `esplitbinary.h`. It maps each name, such as `"30/agora_0.png"`, to a `{fileId, offset, size}` triple (`esplitbinary.h:4-14`).
- `eBinaryImageLoader::load` looks up the name, seeks to the offset, reads the bytes and decodes them with `IMG_Load_RW` (`ebinaryimageloader.cpp:10-57`).
- For each fileId, the largest offset plus size in the pinned index equals the local file size exactly. This also holds for i45 and i60 against the sizes of the release assets. So the local packs belong to the pinned index.
- The index last changed in upstream `8f9f8df7` (2026-02-12, "Change textures."). The packs' modification times are 12 Feb 2026.
- Consequence: a regenerated pack would have different byte offsets. It cannot reuse the compiled index. It needs either a regenerated `esplitbinary.h` and a rebuild, or a loader patch (see E2).

**Contents (verified by parsing every entry):**

| Pack | Entries | PNG atlases | JPEGs |
|---|---|---|---|
| `interface.e` | 250 | 126 (UI atlases for all four sizes 15/30/45/60: 54+68+64+64 entries) | 124 (`<size>/Zeus_Data_Images/*.jpg`: menu, load, map and victory screens) |
| `i15.e` | 341 | 340 | 1 (`Zeus_Title.jpg`) |
| `i30.e` | 351 | 350 | 1 (`Zeus_Title.jpg`) |

There are 398 distinct base names across all sizes: 35 JPEG names and 363 atlas names such as `agora`, `deer`, `hydra` and `zeusTrees`.

**Where the contents come from (verified evidence):**

1. **JPEGs.** All 35 JPEG entries at 30 px (`30/Zeus_Data_Images/*` in `interface.e`, plus `Zeus_Title.jpg` in `i30.e`) are byte-identical to files in the player's `Game/DATA/`.
   - The 15, 45 and 60 px JPEG entries (31 each) are rescaled. How they were rescaled is unknown.
2. **Atlas recipes are in the source.**
   - `textureTemplates/` has 364 one-line recipes in the form `<name>,<sg3 folder>/<bitmap prefix>,<first>,<last>`. For example: `agora,Zeus_General/Zeus_StorNDist_,1,19` and `deer,PoseidonImps/PoseidonImps_,531,955`.
   - Every one of the 363 atlas names in the packs has a template. Only `foodCart` has a template but is not packed.
   - The naming `<SG3 basename>/<bitmap>_<NNNNN>.png` is exactly what SGReader writes. SGReader is MIT-licensed, at `bvschaik/citybuilding-tools`, `sgreader/gui/extractthread.cpp:57-89`.
   - `spriteData/<name>{15,30,45,60}.h` (1,461 files) give each frame's atlas texture id and rectangle.
   - `offsets/*.h` (55 files) give the draw offsets. Their names are the SG3 file names, for example `Poseidon_Atalanta.h`.
   - Template support was added in `da922e52` (2024-05-27, "Add texture templates."). Packing into `.e` files was added in `1fc9a87f` (2024-08-12) and split per size in `2c9f7f01` (2025-01-04).
   - Before 2024 the program loaded loose PNGs from `../ZeusTextures/<tileH>/Zeus_General/Zeus_Housing_NNNNN.png`. See `textures/ebuildingtextures.cpp` at `6080c0c9^`, lines 215-226. That is SGReader output, already at four sizes.
3. **The 30 px atlases repack the SG3 sprites.** Two checks were run against the player's DATA files with a small SG3 reader written for this audit (in the scratchpad, not in the repo):
   - Dimensions: `Zeus_General.sg3`, bitmap `Zeus_StorNDist`, images 445-462 have sizes 118×84, 106×55, 118×83 and so on. These are identical, in order, to `spriteData/agora30.h`. At the other sizes the same frames measure 59×42 (15 px, half), 177×126 (45 px, 1.5×) and 236×168 (60 px, 2×).
   - Pixels: `PoseidonImps.sg3/.555` images 531-534 (deer) were RLE-decoded. All 1,357 non-transparent pixels match atlas `30/deer_0.png` in `i30.e`, under one rule. Ordinary colours are 555→888 within ±8. The pure-red shadow colour 0x7C00 becomes black with alpha 127.
   - Images 535-537 are not in the atlas because they are mirror images that eZeus flips at runtime (`textures/espriteloader.cpp:31-49`).
4. **Unknown parts.**
   - The rescaling for 15, 45 and 60 px is unknown. Scale factors of 0.5, 1.5 and 2 were verified, but not the filter.
   - It is unknown whether any atlas was retouched by hand. The commit history suggests some could have been: `009a163c` "Replace pyramid textures to fix black spots", and the 0.8.2-beta release note "Improves textures".
   - No packer, rescaler or index writer exists in any commit on any branch or tag, in `MacThings/eZeus`, or in the author's other public repos. A search of all added files for scripts or tools found only `compile_apple.sh`. Upstream issue #15: the author tells users to download the pack files; the packs are never explained as something users can build.

**Licence or permission.**
- The packs are derived from original Zeus/Poseidon artwork.
- Verified: no licence or redistribution permission for the packs was found in the repo, its README, the release notes or the issues.
- The upstream GPL-3.0 `LICENSE.md` (added after issue #1) covers the repo. The packs are not in the repo. They are separate release assets.
- **Permission to redistribute: unknown.**

**Required at startup?**
- `interface.e`: **yes**. `main.cpp:146-151` exits with "Could not find interface textures!" if it is missing.
- At least one of `i15.e`, `i30.e`, `i45.e`, `i60.e`: **yes**. `main.cpp:157-172` exits if none of the sizes enabled in the settings exists. All four are enabled by default (`esettings.h:8-11`).

**Required during gameplay?**
- Yes. Menu and UI textures come from `interface.e`, chosen by UI scale (`textures/egametextures.cpp:2310-2400`, `loadNextMenu`). The UI scale is `eResolution` and depends on screen height (`widgets/eresolution.cpp:20-31`).
- World textures come from the i-packs that are enabled.

**Can it be generated from player-owned files?**
- Yes, in principle, for every entry. The only inputs are `DATA/*.sg3`, `DATA/*.555` and `DATA/*.jpg` plus the GPL templates, spriteData and offsets.
- No tool exists today (see E2).
- Byte-identical regeneration is not expected, because of PNG encoding and unknown rescaling. Pixel-identical output is expected for the 30 px size.

**Replace with an original implementation?** Yes. Section 5, E2, describes a ZeusLab pack generator.

**Optional features without it?**
- `i15.e` can be dropped if `i30.e` exists. Only the zoomed-out view is lost.
- `i45.e` and `i60.e` are already absent. They are only for zooming in (release note for 0.8.2-beta).
- `interface.e` cannot be dropped.

**Loose-PNG mode already exists.**
- `textures/espriteloader.cpp:165-175` contains a path that loads `../Textures/<size>/<name>_<i>.png` from disk. It is turned off by `const bool binary = true`.
- `textures/einterfacetextures.cpp:1182-1203` does the same for the JPEGs.
- This is the shortest route to using locally generated images without regenerating `esplitbinary.h`.
- The startup check `main.cpp:146-172` would also need a patch.
- Not verified: the map-image loader path (`einterfacetextures.cpp:1386-1398`) uses only the packed path today.

### 2.2 Text: `Zeus_Text.xml`, `Zeus_MM.xml`

| File | Size | SHA-256 |
|---|---|---|
| `Zeus_Text.xml` | 538,203 | `577ec188882fc4c6512138c6182f806467a5b0953ad7e91f7458db04997468d4` |
| `Zeus_MM.xml` | 685,405 | `cb5e23ef3eba55be46fdd27c8696494a4d43f8afb76c6dfebc7ccd9f82600f2f` |

**Source (verified).**
- The release ships neither file. The release note says: "Use engconverter-0.5.exe to convert original game's Zeus_Text.eng file to Zeus_Text.xml, and Zeus_MM.eng file to Zeus_MM.xml".
- EngConverter is part of **`bvschaik/citybuilding-tools`** by Bianca van Schaik. Upstream issue #15 links it directly.
- Releases: `engconverter-v0.5` (2023-05-15) and `v0.5.1` (2025-07-12).
- The source is public: `engconverter/src/*.cpp`, built with Qt and CMake.
- The output format matches.
  - `textfilexmlstream.cpp` writes `<strings … indexWithCounts=…>`.
  - `messagefilexmlstream.cpp` writes `<messages … entries=…>`.
  - The local files start with `<strings name="Zeus textfile." indexWithCounts="true">` and `<messages name="Zeus MM file." entries="1000">`.
- The player's `Game/Zeus_Text.eng` starts with the magic string `Zeus textfile.`. Sample strings such as "New adventure" and "Copyright Sierra On-line 2001" appear in the matching `.eng` files.
- The local XML copies are dated 14 Dec 07:09. No record says which EngConverter build made them. This is unknown but does not matter.

**Licence.**
- EngConverter: **MIT, verified** (`LICENSE`, "Copyright (c) 2017 Bianca van Schaik").
- The XML text itself is the original game's text and belongs to the player's copy. Redistributing the XML: not permitted as far as we know (unknown). Making it locally avoids the question.

**Required at startup?**
- Not for the program to start. `eLanguage::loadImpl` (`elanguage.cpp:34-35`) reads both files during menu loading (`widgets/emenuloadingwidget.cpp:19`). If a file is missing, `exmlparser.cpp:70-73` only prints "File missing" and carries on.
- **Required for usable gameplay**: all original game strings and messages (`eLanguage::zeusText`, `zeusMM`) would be empty. Not run without the files, so the exact effect is not verified.

**Can it be generated from player-owned files?** **Yes (verified tool and format).**

**Replace with an original implementation?**
- Yes, either way:
  - port the `.eng` parser to a small CLI, or
  - have eZeus read `.eng` directly.
- The parser logic is MIT and can be reused with attribution.

### 2.3 `Fonts/Zeus.ttf`

- Size: 38,240 bytes.
- SHA-256: `35deacce49446beb8a8a929ae81ffe1134c8953cfed5759eff4f8fdfe27361bb`.
- It is byte-identical to `fonts/Zeus.ttf` in the eZeus repo. It was added in `4da01b58` (2022-06-12, "Use original zeus font.") together with a `Zeus_original.ttf`.
- The font's name table says: "Made by Pecunia Maxima *pecuniamaxima@hotmail.com*", "Version 1.01; May 19, 2001", FontLab export, 191 glyphs. It has no licence or licence-URL entry.
- It is a fan-made TrueType font in the style of the game. It is not a file from the GOG install.
- **Licence: unknown.** It sits in a GPL-3.0 repo, but nothing shows that the third-party author licensed it under GPL. A web search found no licence page.
- Required at startup or gameplay: it is used for all TrueType text (`widgets/efonts.cpp:21`, `TTF_OpenFont` at `:25`). Without it, `TTF_OpenFont` returns null. The effect was not tested, but in practice no text would render.
- Generated from player files: no. The original game draws text with bitmap fonts. Whether those can be extracted from the player's SG3 files was not checked.
- Replaceable: yes, with any font that has an open licence. Upstream issue #36: the author says "You can do it yourself by replacing Fonts/Zeus.ttf". Expect visual and text-width differences.

### 2.4 `Text/language.txt`

- Size: 3,267 bytes, CRLF line endings.
- SHA-256: `cec555a3993937bdbae9d9104a919690fa24893a50a83b4f6a45079c01950da3`.
- It matches the repo's `text/language.txt` (SHA-256 `24d187de…f18234`, LF line endings) after removing CR characters. It is eZeus's own UI strings.
- Licence: in the GPL-3.0 repo (verified that it is there).
- Read by `elanguage.cpp:37-38` and is that loader's return value. It holds the eZeus-specific UI labels (settings, editor and so on), so it is needed for gameplay.
- **A**: copy it from the source tree when building.

### 2.5 `Sanctuaries/` (14 files, 56 KB)

- These are sanctuary layout blueprints read by `buildings/sanctuaries/esanctuaryblueprint.cpp:181-` (dir `../Sanctuaries/`, line 184). They are loaded while the game loads (`widgets/egameloadingwidget.cpp:31`).
- All 14 match the repo's `sanctuaries/*.txt` once CRLF line endings are ignored.
- Licence: in the GPL-3.0 repo.
- Required for gameplay (temple building). **A.**

| File | Size | SHA-256 |
|---|---|---|
| aphrodite.txt | 560 | 972a4cbb6c07a02bcfc571b79993c480d9059a64a6f16ab3f54724b1c58bd456 |
| apollo.txt | 1103 | 6db65012a8f8fb170166ab045c0ae29fb7979d5f44ee95c89468e49093d255fb |
| ares.txt | 701 | 4d7f6b2d581f9dbb3160b1bbef5c5abb8ece91d9931fc95536f344341f7ed0b0 |
| artemis.txt | 1086 | 9652ba38bb9fa1276d87d2e5af9b431253bcbc6a3e504e50e59bb73c9978e379 |
| athena.txt | 1310 | 925daa3ab861e9ef3db5f71e4cc90efbb5acaf172dfae04ba6c4435d77d03982 |
| atlas.txt | 1342 | bbe4d6011fda5af8b35fc29b7e273f49db7ec46f04ceb77387d83bbdb391816c |
| demeter.txt | 1557 | d8feb7bd2dd143eab078df3fd1749442dbc23a8a919b1309263d26d7e98a06c1 |
| dionysus.txt | 394 | 0858ba13993499dc0b354c1c20a6abf8c299e1819f77eec0d1c430a5de2da44c |
| hades.txt | 2014 | acff0ac02363b737c792fa7943ac18b9ded9a03b177ff151f624da30c58bfc1e |
| hephaestus.txt | 711 | 5d662a70a0371ff643ef9bd7bf32e0e66d10e548008e3d442a1a285b1a658b2e |
| hera.txt | 1658 | a4883ed9db39dff0026f6c030c5062a75c231355eb539a6873b117ba19789b81 |
| hermes.txt | 478 | d1bf210d1d4149c039279b019419697b5da5fdf0deca3981fdca6183758b4c4a |
| poseidon.txt | 2014 | e5d3e6e939f9ec722bb0df121babeb586427317f9362fd176ce74244f814a7ca |
| zeus.txt | 2662 | ffd83b636ab4ff9d4958ea9c2c05bebce6cdbca994ae869da3291979dc0170f2 |

### 2.6 `Adventures/` (2.8 MB)

| File | Size | SHA-256 |
|---|---|---|
| The Founding of Athens/The Founding of Athens.epak | 959,922 | 09fe003b783bc626a4160862bdebf0270a85d1ef2da4d646fea8d9f73b63fed8 |
| The Founding of Athens/The Founding of Athens.txt | 4,861 | 898a52213dc22abad240f9d19822eb795f31c2e386849b2ecf23e1fca6508bd3 |
| The Sands of Betrayal/The Sands of Betrayal.epak | 1,925,172 | 12e2e2d09fd9d7e757244bb18aaf7865967431ccc63f59978519f230defcdf67 |
| The Sands of Betrayal/The Sands of Betrayal.txt | 3,215 | 8212e32cf64a86f5fb877aa439c1c60786222dfea48924a37703498b817de207 |

- All four are byte-identical to the repo's `Adventures/`. "The Founding of Athens" was added in `6294450b` (2024-07-17).
- The `.epak` files start with the `eZeus.epak` magic string. They are eZeus's own adventures and are not in the player's original adventure list (`Game/Adventures/*.pak`).
- Licence: in the GPL-3.0 repo.
- Optional. The program creates the folder if it is missing and lists whatever it finds there (`widgets/echoosegameeditmenu.cpp:82-93`).
- The original adventures are read from the player's install (`eGameDir::pakAdventuresDir()` gives `<zeus>/Adventures/`, `egamedir.cpp:61-64`).
- **A and F.**

### 2.7 `numbers.txt`

- Size: 6,649 bytes.
- SHA-256: `9ee52cf25b93ee052952f36c8863128f2a02126e4ac15c820e0aca1a336d808b`.
- Not in the repo. `eNumbers::sLoad` (`enumbers.cpp:254-266`) writes the file with defaults when it is missing or empty.
- Verified: all 191 keys and values equal the `loadI`/`loadD` defaults in the source.
- Called at startup (`main.cpp:153`). Not needed in a distribution. **A.**

### 2.8 Other

- `README.txt`: 641 bytes, SHA-256 `ecf341f40b0d9d360733a51f3a13881ab993c9f76f1bbf290c4f30de9dbbd7dd`. Release instructions. **F.**
- `Save/`: contains `Save/bin/autosave replay.ez` (SHA-256 `910e6b5d…6a4`). Player data written by the program (`egamedir.cpp:66`). Do not distribute. **F.**
- The `settings.txt` file is written by the program (`esettings.cpp:27,48`).

---

## 3. Key questions answered

1. **What is inside the `.e` packs, and how were they produced?**
   - Inside: concatenated PNG sprite atlases and JPEG screens, indexed by the compiled `esplitbinary.h`.
   - Produced by: SGReader-style extraction of the original SG3/555 frames, then an unpublished step. That step rescales to 15/45/60, packs the atlases following `textureTemplates/`, writes `spriteData/*.h`, turns red shadow pixels into black at alpha 127, and concatenates the files while writing `esplitbinary.h`.
   - **No generator or converter exists** in the source, its history, the `ai_opponent` branch, the tags, `MacThings/eZeus` or the author's other public repos.
2. **Are i45/i60 optional?** Yes (`main.cpp:157-172`, `ebinaryimageloader.cpp:27-32`, and the release note "If you want to zoom in you can also download i45…/i60…"). Likewise only one of i15/i30 is needed.
3. **Can the XML be made locally?** Yes, with EngConverter (MIT, public source) from the player's `.eng` files. This is the upstream-documented method.
4. **Origins of the other files.**
   - `Zeus.ttf`: a third-party fan font, licence unknown.
   - `Text/` and `Sanctuaries/`: eZeus repo files.
   - `Adventures/`: eZeus's own adventures, in the repo.
   - `numbers.txt`: generated by the program.

---

## 4. Classification

| Resource | A | B | C | D | E | F |
|---|---|---|---|---|---|---|
| interface.e | | ● (needs a new tool) | | | ● (the release copy) | |
| i15.e | | ● (rescaling unknown) | | | ● | ○ (optional if i30 exists) |
| i30.e | | ● (pixel parity expected) | | | ● | |
| i45.e / i60.e | | ○ | | | ● | ● |
| Zeus_Text.xml / Zeus_MM.xml | | ● | | | | |
| Fonts/Zeus.ttf | | | | | ● | ○ (can be replaced) |
| Text/language.txt | ● | | | | | |
| Sanctuaries/ | ● | | | | | |
| Adventures/ (eZeus) | ● | | | | | ● |
| numbers.txt | ● | | | | | |
| README.txt, Save/ | | | | | | ● |
| Player's GOG install (DATA, Audio, Adventures/*.pak, *.eng, Model) | | | | ● | | |

- ● marks the main class. ○ marks a secondary class.
- A means building from the GPL source (copy the files from the source tree; `numbers.txt` is made by the program).
- No resource qualifies as **C** (redistributable with verified conditions). The GPL repo files fall under A.

---

## 5. Minimal playable set and engineering estimates

### Minimal playable set (what a teammate's install needs)

1. The player's GOG Zeus + Poseidon folder (D). `DATA/` is checked at `textures/egametextures.cpp:2313-2320`. `Audio/` and `Adventures/*.pak` are used for campaigns.
2. Our `Bin/`.
3. From our build (A): `Text/language.txt`, `Sanctuaries/*.txt`, and optionally `Adventures/`.
4. Made on first run from the player's files (B):
   - `Zeus_Text.xml` and `Zeus_MM.xml`, through E1;
   - `interface.e` and `i30.e`, or loose PNGs, through E2.
5. A font: `Zeus.ttf` (E) only after its licence is resolved. Otherwise an OFL replacement (E3).
6. Optional: `i15.e` (zooming out), `i45.e` and `i60.e` (zooming in).

### E1: EngConverter equivalent (`.eng` to XML)

- Effort: 1–2 days, low uncertainty. Either build `citybuilding-tools/engconverter` (Qt5/6; issue #15 shows a Linux build) or port its parser to a small Python/C++ CLI. MIT attribution required.
- Compatibility: verifiable by byte-comparing against the current XML (SHA-256 above).
- Non-English `.eng` files need code-page handling, as EngConverter does.
- Maintenance: low. The format is frozen.

### E2: pack generator from the player's DATA

- Pieces:
  - an SG3/555 decoder covering plain, RLE sprite and isometric images, plus the alpha masks of version 0xD6;
  - the shadow rule;
  - template walking, including the flipped frames that are skipped;
  - placing frames at the `spriteData` rectangles;
  - rescaling for 15/45/60;
  - JPEG copy and resize;
  - output.
- Two output options:
  - (a) loose PNGs plus a patch turning on the existing `binary=false` paths and relaxing `main.cpp:146-172`; or
  - (b) `.e` files plus a runtime index file, which needs a loader patch.
- Effort: 6–12 days for i30 plus interface. Uncertainty is medium-high: the isometric decoder, template edge cases, and possible hand edits upstream. Add 1–2 days for i15/45/60.
- Visual and gameplay compatibility:
  - 30 px: expected pixel-identical. A test is available: compare against our local `i30.e` and `interface.e`.
  - Other sizes: close but not identical, because the filter is unknown.
  - Gameplay is unaffected, since the layout comes from the source.
- Maintenance: medium. Each upstream texture change to `textureTemplates/` or `spriteData/` needs the generator re-run and re-checked. Any hand-retouched atlases upstream would not be reproduced.

### E3: font

- Use an OFL font with similar metrics: 0.5–1 day. Some visual difference, and text widths need checking.
- Rendering the original bitmap font from the player's files: 3–5 days. High uncertainty, not investigated.
- Maintenance: low.

---

## 6. Unresolved items

1. **Permission to redistribute `interface.e` and `i*.e`**: unknown. No statement exists from the eZeus author or from the rights holder of the original art. Until it is resolved, do not ship them. Generate them locally (E2).
2. **Licence of `Fonts/Zeus.ttf`** ("Pecunia Maxima", 2001): unknown. That it sits in a GPL repo does not establish its licence.
3. **Rescaling method for 15/45/60 px** and whether any upstream atlas was hand-edited: unknown. The upstream tool is unpublished, and asking the author is outside this task (no contact was made).
4. The pixel check covered a sample: one bitmap's dimensions and four RLE sprites. Isometric building images and alpha-masked images were not checked at pixel level.
5. The exact runtime behaviour when the XML or the TTF is missing was not observed. It was inferred from the code.
6. The map-image loader (`einterfacetextures.cpp:1386-1398`) has no loose-file branch. E2 option (a) must patch it.
7. The rights position of making XML locally from the player's `.eng`, and of distributing derived packs inside the team, has not been reviewed legally. This audit makes no claim about it.
