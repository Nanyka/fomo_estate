# WEB-001: Browser (Emscripten/WebAssembly) feasibility audit of the ZeusLab eZeus engine

Date: 2026-12-14. Method: source reading only. No compile was run for this audit; another engineer is compiling a scratch copy separately, and their results should confirm or correct the estimates below.

Source: `ZeusLab/source/` = upstream eZeus `4a52021` plus lab commits `0c14b223`, `f40084ce`, `3f67b4b3` (patches 0001-0003). All `file:line` references are to that tree. Asset sizes were measured in `ZeusLab/Game/`.

Labels:
- **[V] Verified**: read in the source or measured on disk, with the evidence cited.
- **[E] Estimate**: an engineering judgement or knowledge of Emscripten/SDL behaviour. It was not tested here.

Status keys: **OK** = compiles/works directly. **ADAPT** = needs a code or build change. **BLOCKER** = stops a gate until fixed.

---

## 0. Executive summary

- **Main loop: favourable.** There is exactly one game loop (`emainwindow.cpp:573-723`). It polls events, paints, presents, then sleeps to a fixed 20 fps (`:568`, `:709-713`). Loading screens are **incremental**: one loader step per painted frame (`widgets/eloadingwidget.cpp:91-107`). Dialogs are **not modal loops**: `execDialog` only adds a widget (`emainwindow.cpp:487-500`). The loop can therefore become an `emscripten_set_main_loop` callback without ASYNCIFY. There is one nested blocking loop, `SDL_WaitEvent` on minimise (`:585-590`). It must be compiled out. The other blocking waits are thread-pool condition-variable waits (Section 3).
- **Threads: replaceable.** `eThreadPool` (`engine/ethreadpool.cpp`) runs pathfinding, guided patrol paths and heat maps on 2-4 `std::thread`s. Each task runs on a **private copy** of the board, and its result is applied on the main thread in `handleFinished()`. A synchronous single-threaded variant is about 40 lines. pthreads (and with it SharedArrayBuffer and COOP/COEP headers) is **not needed**.
- **Filesystem: synchronous everywhere.** Textures, sounds and music load lazily *from disk at the moment of use*. Examples: character textures when a walker is constructed (`characters/*.cpp`, 335 call sites), sounds on first play (`audio/esoundvector.cpp:32-37`). So every file the game may touch must already be in the in-memory filesystem: MEMFS preload, plus IDBFS for saves. The minimum web asset set is about **240 MB** without audio, and about **500 MB** with all audio.
- **Memory (30 px only).** Decoded textures live mostly in **WebGL/GPU memory**, not in the wasm heap. Upfront: about 150-250 MB. Worst case: about 0.9 GB, if every 30 px sprite sheet is eventually used. The wasm heap needs only a few hundred MB. **memory64 is not needed.** [E]
- **W1 compile blockers:** CMake FetchContent builds of SDL as *shared* libraries (`CMakeLists.txt:17-60`). `__unix__` is defined by Emscripten, which pulls in `libnoise` (`engine/emapgenerator.h:4`, `.cpp:3-6`, `widgets/eboardsettingsmenu.cpp:171`), but CMake links libnoise only `if(LINUX)` (`CMakeLists.txt:3361-3375`).
- **W4 runtime blocker:** with no pthreads, `std::thread` construction in `eThreadPool::initialize` (`engine/ethreadpool.cpp:27-33`) fails. It throws `std::system_error`, which aborts with exceptions disabled. This happens on every board initialise (`engine/egameboard.cpp:125,155`).

---

## 1. Rendering, images, fonts, audio libraries

### 1.1 SDL2 renderer — status: OK / small ADAPT
Verified [V]:
- Window: `SDL_CreateWindow("eZeus", ..., w, h, SDL_WINDOW_SHOWN)` (`emainwindow.cpp:47-50`). Size comes from settings, default 1280x720 (`esettings.h:13`). There is no `RESIZABLE` flag and no `ALLOW_HIGHDPI` flag.
- Renderer: `SDL_CreateRenderer(window, -1, SDL_RENDERER_ACCELERATED)`, with vsync commented out (`emainwindow.cpp:57-59`). Under Emscripten this selects SDL's `opengles2` backend on WebGL [E].
- Hint `SDL_HINT_RENDER_SCALE_QUALITY "1"` (linear) (`main.cpp:27`).
- Render targets:
  - `eTexture::create` makes `SDL_PIXELFORMAT_RGBA8888` with `SDL_TEXTUREACCESS_TARGET` (`etexture.cpp:18-24`). It is used by the minimap (`widgets/eminimap.cpp:247-253,348`).
  - Text textures are composed into `ARGB8888` target textures with `SDL_ComposeCustomBlendMode(ONE, ONE_MINUS_SRC_ALPHA, ADD)` (`etexture.cpp:162-200`, `:225-261`).
- `renderTargetsReset()` is propagated on `SDL_RENDER_TARGETS_RESET` and `SDL_RENDER_DEVICE_RESET` (`emainwindow.cpp:597-600,660-663`). This also handles WebGL context loss.
- **Not used anywhere:** `SDL_RenderReadPixels`, streaming textures, `SDL_LockTexture`, `SDL_UpdateTexture`, `SDL_RenderGeometry`, logical size or scale, or direct `SDL_GL_*` calls. A grep of the whole tree outside `build/` found none.
- Texture sizes: every image in `interface.e`, `i15.e` and `i30.e` is at most **2048 px** on its longer side. The largest 30 px sheet is `30/athena_0.png` at 2048x1009. This was measured by parsing PNG and JPEG headers at the offsets in `esplitbinary.h`. It is under WebGL's guaranteed-in-practice 4096 limit.

Estimates [E]:
- The GLES2 backend does not list RGBA8888. SDL creates a "native" texture in the closest supported format and redirects render-target calls to it. The desktop Metal backend takes the same path today. Expected OK; confirm in W2.
- The custom blend mode (ONE, ONE_MINUS_SRC_ALPHA, ADD) is supported by GLES2.
- Non-power-of-two textures are fine on WebGL1, because SDL uses CLAMP_TO_EDGE and no mipmaps.
- Newer emsdk versions may need `-sGL_ENABLE_GET_PROC_ADDRESS=1` for the SDL2 GLES2 backend. Add it if linking or renderer creation complains.

Adaptation: none required for W2. Optional: `-sMAX_WEBGL_VERSION=2`. Effort: 0-0.5 day.

### 1.2 SDL_image — status: OK with ports
- `IMG_Init(IMG_INIT_PNG)` (`main.cpp:31-32`) [V]. All game art comes from the `.e` packs, which are plain concatenations of PNG and JPEG data. Images are decoded with `IMG_Load_RW(SDL_RWFromMem(...))` (`ebinaryimageloader.cpp:35-51`) [V]. The 30 px set has 350 PNGs and 1 JPEG. The interface pack has PNG and JPEG at each UI scale [V].
- **No custom code decodes `.sg3` or `.555`.** `eGameTextures::initialize` only checks that a `DATA` directory exists (`textures/egametextures.cpp:2313-2320`). The per-file check `checkTextureFiles()` is commented out (`:2312`) [V]. An empty `DATA/` directory is enough.
- `zeus.ico` is loaded with `IMG_Load` (`emainwindow.cpp:76-78`). That needs the BMP/ICO loader, and it is optional. If it fails, the icon is `NULL`; SDL2 ignores a NULL icon [E].
- Port flags: `-sUSE_SDL_IMAGE=2 -sSDL2_IMAGE_FORMATS='["png","jpg","bmp"]'`. Effort: build flags only.

### 1.3 SDL_ttf — status: OK with port
- One font, `Fonts/Zeus.ttf` (40 KB). It is opened per point size and cached (`widgets/efonts.cpp:7-27`) [V].
- Text is rendered with `TTF_RenderUTF8_Blended[_Wrapped]` and `TTF_SizeUTF8` (`etexture.cpp:61-145`) [V].
- Port: `-sUSE_SDL_TTF=2` (FreeType + HarfBuzz) [E].

### 1.4 SDL_mixer — status: OK with port, mp3 needed
Verified [V]:
- `Mix_OpenAudio(44100, MIX_DEFAULT_FORMAT, 2, 2048)` (`main.cpp:38`).
- Music: `Mix_LoadMUS` + `Mix_PlayMusic`, loaded lazily on first play (`audio/emusicvector.cpp:5-33`, `sLoadOnAdd = false` at `:22`). Music files are `.mp3` (18 tracks in `audio/emusic.cpp:144-166`, plus `Setup.mp3` at `:173-176`) and some `.wav`.
- Sound effects: `Mix_LoadWAV` + `Mix_PlayChannel`, also lazy (`audio/esoundvector.cpp:6-37`). There are 345 `.wav` and 46 `.mp3` literal paths in `audio/` and `engine/`.
- Walker voices are **mp3 loaded as chunks** through `Mix_LoadWAV` (`audio/esounds.cpp:1958-1993`).
- Campaign voice uses mp3 as music (`engine/ecampaign.cpp:75-127`).
- Files on disk: `Game/Audio/` is 266 MB, with 929 mp3 and 703 wav files.
  - Music: 74 MB (26 mp3, 3 wav)
  - Wavs: 34 MB (455 wav)
  - Ambient: 48 MB (245 wav)
  - Voice/Walker: 42 MB (704 mp3)
  - Voice/Campaign: 69 MB (199 mp3)
- No OGG, MIDI, MOD or FLAC is used.

Adaptation [E]:
- Build flags: `-sUSE_SDL_MIXER=2 -sSDL2_MIXER_FORMATS='["mp3"]'` (WAV is built in, and mp3 comes through the mpg123 port).
- Browsers start the AudioContext suspended until a user gesture. SDL2's Emscripten audio code resumes it on the first click or keypress. A "Click to start" overlay makes this deterministic.
- Effort: about 0.5 day, including audio smoke tests.

---

## 2. Main loop and blocking loops

**Structure [V]:**
- `main()` (`main.cpp:103-191`):
  - `research::startup()` (`:104`)
  - SDL/IMG/Mix/TTF init (`main.cpp:20-51`)
  - `eGameDir::initialize()` (`:111`)
  - settings and texture-pack detection (`:148-173`)
  - stack objects `eMusic`, `eSounds`, `eMainWindow` (`:176-186`)
  - `eGameTextures::initialize` (`:183`)
  - `w.exec()` (`:185`)
- `eMainWindow::exec()` (`emainwindow.cpp:555-726`) is `while(!mQuit) { while(SDL_PollEvent) {...}; paint; SDL_RenderPresent; run mSlots; sleep_for(1000/20 ms - elapsed) }`.
- **The simulation is driven from paint.** `eGameWidget` paint calls `scheduleDataUpdate`, `handleFinishedTasks` and `incTime(mSpeed)` once per frame, or 5 times per frame at max speed (`widgets/egamewidgetpaint.cpp:382-406`). Game speed is therefore tied to the frame rate.

**Every blocking loop or wait found:**

| # | Where | What | Web impact |
|---|---|---|---|
| L1 | `emainwindow.cpp:573` | Outer `while(!mQuit)` game loop | **Must become** the `emscripten_set_main_loop` callback |
| L2 | `emainwindow.cpp:713` | `std::this_thread::sleep_for(fpsSleep)` (20 fps clamp, `:568`) | Must be removed. Use `emscripten_set_main_loop(cb, 20, 1)` to keep the 20 fps sim rate. Using rAF (fps=0) would run the sim about 3x faster, because sim steps are per frame. |
| L3 | `emainwindow.cpp:585-590` | `while(SDL_WaitEvent(&e))` until RESTORED after MINIMIZED | Hang risk. Guard with `#ifndef __EMSCRIPTEN__`. [E] SDL2-Emscripten sends HIDDEN/SHOWN on visibilitychange, not MINIMIZED, so the branch should never run anyway. |
| L4 | `engine/egameboard.cpp:966-971` `waitUntilFinished()` | `while(!finished()) { waitFinished(); handleFinished(); }`. `waitFinished` blocks on condition variables (`engine/ethreadpool.cpp:196-203`). Called from `initialize`/`resize` (`egameboard.cpp:124,154`), `addBoard`/`removeBoard` (`ethreadpool.cpp:43,50`), the autosaver (`widgets/egamewidget.cpp:147`), the Esc menu (`:1838`), max-speed iteration (`egamewidgetpaint.cpp:404`) and `emainwindow.cpp:461` | With a synchronous pool these become no-ops. With pthreads they are main-thread busy-waits, which are allowed but janky. |
| L5 | `engine/ethreadpool.cpp:12-22` | Destructor joins threads | No-op when there are no threads |

Not loops [V]: the loading screens (`widgets/eloadingwidget.cpp:91-107`, `emenuloadingwidget.cpp`, `egameloadingwidget.cpp`) run one step per `paintEvent`. Message boxes and dialogs (`emainwindow.cpp:487-500`) are ordinary widgets. No `SDL_ShowSimpleMessageBox`, `SDL_Delay` or other `SDL_PollEvent` sites exist.

Adaptation (ADAPT, about 0.5-1 day):
- Split `exec()` into `exec()` (setup) and `frame()` (one loop iteration). Move the locals `e`, `button`, `buttons`, `tooltip` and `resetRenderTargets` (`emainwindow.cpp:560-572`) into members.
- Under `__EMSCRIPTEN__`, call `emscripten_set_main_loop_arg(frame, this, 20, 1)`.
- Make `eMusic`, `eSounds` and `eMainWindow` in `main.cpp:178-180` heap or static objects. They must outlive `main()`, and `simulate_infinite_loop=1` does not run their destructors.
- **ASYNCIFY is not required.**

Research note [E]: browsers throttle timers in background tabs to about 1 Hz. A logged run then slows to 1/20 speed while the tab is hidden. This affects wall-clock time, not in-game results.

---

## 3. Threads

Verified [V]:
- `eThreadPool` creates `clamp(hardware_concurrency(), 2, 4)` `std::thread`s (`engine/ethreadpool.cpp:25-39`). They use `std::mutex`, `std::condition_variable` and `std::atomic_bool` (`engine/thread/ethreaddata.h:34-37`, `ethreadboardhandler.h:32-34`).
- Work that runs on worker threads (all `eTask` subclasses):
  - `ePathFindTask`: walkers move-to (`characters/actions/emovetoaction.cpp:95-104`) and patrol sources (`buildings/epatrolsourcebuilding.cpp:135-140`)
  - `eGuidedMovePathTask`: patrol buildings (`buildings/epatrolbuildingbase.cpp:189-190`)
  - `eHeatMapTask`: the appeal map (`engine/egameboard.cpp:292-294`) and god/monster targeting (`characters/actions/egodmonsteraction.cpp:183-185`)
  - `eFuncTask` (generic)
- **Isolation.** Before queueing, `queueTask` copies the relevant board state into the thread's `eThreadBoard` on the **main thread** (`ethreadpool.cpp:115-142` → `eThreadData::update` → `eThreadBoardHandler::update`/`updateAll`, `engine/thread/ethreadboardhandler.cpp`). The worker calls `task->run(threadBoard)` on that copy only (`ethreadpool.cpp:69-89`). `task->finish()` runs on the main thread in `handleFinished()` (`:144-154`), which is called each frame (`egamewidgetpaint.cpp:389`).
- Other mutex users: the lab code (`lab/observe.h:113-138`, `lab/filter.h:65`, `lab/elaboverlay.cpp:75,178`). Those mutexes are never contended across threads. No `SDL_CreateThread`, `std::async` or `std::future` is used. A grep found none.

Verdict: **the game can run with threads replaced by synchronous execution.** [V for structure, E for exact behaviour]
- Adaptation (ADAPT, about 0.5 day). Under `#ifdef __EMSCRIPTEN__` (or a `EZEUS_NO_THREADS` option):
  - `initialize()` creates a single `eThreadData` and no thread.
  - `queueTask()` runs `d->update(...); d->updateBoard(cid); task->run(d->board(cid));` and pushes the task to `mFinishedTasks`.
  - `finished()` returns true, and `waitFinished()` is a no-op.
- Effects [E]:
  - Path results arrive one frame sooner and in a deterministic order. This is a minor behaviour change and arguably good for research reproducibility. The desktop lab build could adopt the same switch.
  - Long pathfinds now run inside the frame and may cause hitches at 20 fps. Measure in W5/W6.
  - Board-copy memory falls from 2-4 thread copies to 1.
- **pthreads route (not recommended):** `-pthread -sPTHREAD_POOL_SIZE=4`, served with `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp`. That requires control of the hosting headers. Main-thread `condition_variable::wait` busy-waits, which works but blocks the browser event loop.
- **Must fix for W4 either way:** without `-pthread`, `std::thread` construction fails at runtime [E]. With exceptions disabled (the default), that is an abort.

---

## 4. Filesystem

### 4.1 Paths [V]
- `eGameDir::exeDir()` is `$EZEUS_HOME/Bin/` if that variable is set. Otherwise it is `SDL_GetBasePath()` (`egamedir.cpp:61-75`). [E] On Emscripten `SDL_GetBasePath()` returns `/`.
- eZeus runtime files are at `exeDir()+"../X"`: `interface.e`, `i15/30/45/60.e`, `settings.txt`, `numbers.txt`, `Zeus_Text.xml`, `Zeus_MM.xml`, `Text/language.txt`, `Fonts/Zeus.ttf`, `Sanctuaries/`, `Adventures/` and `Save/` (`egamedir.cpp:30-90`, `elanguage.cpp:34-37`, `widgets/efonts.cpp:21`, `buildings/sanctuaries/esanctuaryblueprint.cpp:184`).
- Original Zeus files come from `sPath`: from `zeus_path.txt`, which can be an absolute path (`egamedir.cpp:9-24`), and otherwise `exeDir()+"../../"`. They are `DATA/` (existence only), `Audio/...`, `Model/Zeus eventmsg.txt` (`emessages.cpp:396`), `Adventures/` (original `.pak` files, `egamedir.cpp:81-84`) and `zeus.ico`.
- Recommended web layout:
  - set `ENV.EZEUS_HOME="/zeus/eZeus"` in `Module.preRun`
  - create `/zeus/eZeus/Bin/` and put `/zeus/eZeus/zeus_path.txt` containing `/zeus/` (the absolute form is supported since patch 0003)
  - put the original game subset under `/zeus/`

  No code change is needed [E].

### 4.2 Reads and writes (complete list from grep) [V]

| Kind | Site | When |
|---|---|---|
| read `zeus_path.txt` | `egamedir.cpp:12` | startup |
| read `settings.txt` | `esettings.cpp:48` → `eloadtexthelper.cpp:7` | startup |
| read/**write** `numbers.txt` (written if empty) | `enumbers.cpp:255-266` | startup |
| exists `interface.e`, `i*.e` | `main.cpp:148,165-168`, `widgets/esettingsmenu.cpp:173-206` | startup / settings |
| exists `DATA/` | `textures/egametextures.cpp:2313` | startup |
| read `.e` slices (reopen + seek + read per image) | `ebinaryimageloader.cpp:35-44` | menu load, game load, **lazily during play** |
| read XML text | `exmlparser.cpp:70,125` (`elanguage.cpp:34-35`) | menu load |
| read font | `widgets/efonts.cpp:25` | first text draw per size |
| read/exists audio | `audio/esoundvector.cpp:7,26`, `audio/emusicvector.cpp:6`, `audio/emusic.cpp:126`, `engine/ecampaign.cpp:78,87` | game load (exists) / first play (read) |
| read `Model/Zeus eventmsg.txt` | `emessages.cpp:396` | game load |
| read `Sanctuaries/*.txt` | `buildings/sanctuaries/esanctuaryblueprint.cpp:87,184` | game load |
| list `Adventures/` (creates if missing) and read `.txt`/`.epak` | `widgets/echoosegameeditmenu.cpp:83-96`, `engine/ecampaign.cpp:138,272,295,485` | choose-game menu |
| list original `Adventures/` `.pak` recursively, **no existence check** | `widgets/echoosegameeditmenu.cpp:97-115`, `pak/qfile.cpp:6-8` | choose-game menu |
| write adventure `.epak`, create dirs, `remove_all` | `engine/ecampaign.cpp:222,512-519`, `widgets/echoosegameeditmenu.cpp:260` | editor |
| list `Save/` leaders, create/remove leader dirs | `widgets/erosterofleaders.cpp:70-71,93-94,200-205` | roster |
| list `*.ez` saves by mtime | `widgets/efilewidget.cpp:87-92` | load/save dialog |
| **write save** (`create_directories` + ofstream) | `emainwindow.cpp:251-272` | manual save (`widgets/egamewidget.cpp:1846-1848`), autosave history (`:146-151`), autosave replay (`emainwindow.cpp:149-151`) |
| read save | `emainwindow.cpp:274-301` | load |
| **write settings** | `esettings.cpp:26-45` | settings menu (`emainwindow.cpp:~405`) |
| **append lab CSV** | `lab/observe.h:129` (`EZEUS_LOG`) | every logged event |

Hazard [V]: the `pakAdventuresDir` traversal uses `fs::directory_iterator` with no existence check (`echoosegameeditmenu.cpp:97-115`). If `/zeus/Adventures/` is missing, it throws `filesystem_error`. Without exception support that is an abort. **Always create the directory**, even if it is empty.

### 4.3 Byte budget [V sizes, E selection]

| Set | Size | Needed for |
|---|---|---|
| `interface.e` | 85.2 MB | W3+ (all UI scales in one file) |
| `i30.e` | 149.6 MB | W4+ (30 px game art) |
| `i15.e` | 80.0 MB | **leave out**. If present, it is loaded too, because defaults enable all sizes (`esettings.h:8-11`) and `main.cpp:165-168` only disables missing packs. |
| XML, numbers, fonts, Text, Sanctuaries, eZeus Adventures | about 4 MB | W3/W4 |
| `Model/` | 1 MB | W4 |
| `DATA/` | **0 bytes** (empty directory) | W2 (existence check) |
| Original `Adventures/*.pak` | 62 MB, or an empty directory | optional |
| `Audio/` all | 266 MB | sound (optional for W1-W8) |
| Minimal audio (Music/Setup.mp3, mission_intro.wav, Wavs/button.wav) | under 5 MB | menu sound |

Recommendation [E]:
- **Phase 1 (W1-W8): MEMFS preload.** Use `file_packager` or `--preload-file` with `interface.e` + `i30.e` + small files, about 240 MB. Optionally use an empty `Audio/` tree with sound disabled: missing sounds only log "Missing audio file" (`audio/esoundvector.cpp:26-27`). Packaged data lives in JS ArrayBuffers, not the wasm heap. Cache it in the Cache API or IndexedDB so the second visit does not download it again. PNG/JPEG data will not compress further.
- **Saves and settings: IDBFS** mounted at `/zeus/eZeus/Save` and holding `settings.txt`. Call `FS.syncfs(false)` after `saveGame` returns: a 3-line `EM_ASM` at `emainwindow.cpp:271`. Also call it from `esettings.cpp:44` and on `visibilitychange`. Call `syncfs(true)` in preRun before `main`.
- **Later: lazy audio and art.** Synchronous reads mean you cannot `fetch` on demand without ASYNCIFY. The cheap option is to fetch audio in the background from JS, write it into MEMFS, and add one loader step in `eGameLoadingWidget` (`widgets/egameloadingwidget.cpp`) that returns `false` until the fetch completes. This fits the per-frame loader model.
- OPFS via WasmFS needs pthreads, so it is not recommended. `FS.createLazyFile` (sync XHR range reads) only works in a Worker. Running the whole app in a Worker with OffscreenCanvas is not supported by SDL2's renderer path [E].

### 4.4 Licensing note (from DIST-001, `docs/RUNTIME_AUDIT.md`)
`interface.e`/`i30.e` are repacks of the player's own Zeus data, and `Audio/` is original game audio. A public URL that serves them redistributes copyrighted assets. For a public web build, use a "bring your own Zeus folder" step. With `<input type=file webkitdirectory>`, the files go into IDBFS once, and the packer tool from DIST-001 would then be needed in JS or wasm. For a closed research deployment, serve them only behind access control.

---

## 5. Binary texture loading and memory (30 px configuration)

Loader [V]:
- `eBinaryImageLoader::load` looks up `esplitbinary.h` (147 KB of compiled-in `{fileId, offset, size}` entries). It then opens the pack with `std::ifstream`, seeks, reads `fSize` bytes into `new char[]`, and decodes with `IMG_Load_RW(SDL_RWFromMem)`. Finally `eTexture::load` calls `SDL_CreateTextureFromSurface` and frees the surface (`ebinaryimageloader.cpp:8-57`, `etexture.cpp:45-51`).
- Two minor leaks: the `SDL_RWops` is never closed (`freesrc=SDL_FALSE`), and `data` leaks if decoding fails. They are harmless.
- Sprite sheets are split into sub-rectangles of one parent texture (`textures/espriteloader.cpp:150-160`).

What loads when [V]:
- **Menu:** interface textures for the current UI scale only (`textures/egametextures.cpp:2380-2400`). The UI scale is *small* (30) for window height ≤800 and *medium* (45) for heights up to 1200 (`widgets/eresolution.cpp:25-31`).
- **Game load:** terrain and building sheets for each enabled tile size (`egametextures.cpp:2333-2357`, `2404-2424`).
- **Lazily during play:**
  - characters, on construction (335 `eGameTextures::load*()` call sites in `characters/`, `buildings/` and others)
  - gods and monsters
  - many building variants (91 `if(...Loaded) return` guards in `ebuildingtextures.cpp`)
  - map images (`textures/einterfacetextures.cpp:1396-1445`)

Decoded RGBA sizes, measured from image headers [V]:

| Group (30 px) | Decoded RGBA |
|---|---|
| `i30.e` total (350 PNG + 1 JPEG) | **790 MB** |
| of which character sheets | 442 MB (lazy) |
| god sheets | 165 MB (lazy) |
| building sheets | 115 MB (partly at load, partly lazy) |
| destruction | 24 MB |
| terrain | 21 MB (at load) |
| other | 22 MB |
| `interface.e` "30" UI (34 JPG + 34 PNG) | 103 MB (83 MB of it is full-screen JPG backgrounds) |
| `interface.e` "45" UI (if the window is taller than 800 px) | 205 MB |

Peak memory estimate (30 px, 1280x720 window, `i15.e` absent) [E]:
- **GPU / WebGL textures:**
  - upfront after game load: about 150-250 MB (UI 103 + terrain 21 + eager buildings + destruction)
  - typical mid-game: about 300-500 MB
  - theoretical maximum if every 30 px sheet is touched: about 0.9 GB
  
  Browsers keep these in the GPU process, not in wasm memory. They usually fit on desktop GPUs. On integrated or low-VRAM GPUs they may cause context loss, which the engine's `renderTargetsReset` path partly handles. Keep the window height ≤800 so the 30 px UI is used, and do not ship `i15.e`.
- **wasm heap:** short-lived decode buffers (largest surface 2048x1009x4 ≈ 8 MB, plus the compressed slice), game state, and thread-board copies (1 with the synchronous pool). Estimate 150-400 MB. Use `-sALLOW_MEMORY_GROWTH=1 -sINITIAL_MEMORY=256MB -sMAXIMUM_MEMORY=2GB`.
- **JS heap:** preloaded files of about 240 MB, or about 500 MB with audio.
- **Total tab:** about 0.7-1.5 GB. **wasm32's 4 GB limit is not at risk. memory64 is not needed.**

---

## 6. Other APIs

| Topic | Evidence [V] | Web status |
|---|---|---|
| Fonts | §1.3 | OK |
| Music streaming | `Mix_LoadMUS` per track, lazy; `eMusic::incTime()` each frame (`emainwindow.cpp:670`) | OK. The whole mp3 must be in MEMFS. |
| Sound effects | 455 wav + 704 walker mp3 + 245 ambient, all lazy chunks | OK. Chunks stay cached once loaded, which grows wasm memory (decoded PCM about 10x the mp3 size) [E]. |
| Random | `std::random_device` → `std::mt19937` (`erand.cpp:5-7`); no `srand`/`time` seeding | OK. Emscripten's `random_device` uses `crypto.getRandomValues` [E]. |
| Time | `std::chrono::high_resolution_clock` (`emainwindow.cpp:574,709`), `SDL_GetTicks`/`SDL_GetPerformanceCounter` (`lab/elaboverlay.cpp:81,113,166-175`, `lab/filter.h:73`), `system_clock` for file mtimes (`widgets/efilewidget.cpp:17-22`) | OK |
| Platform `#ifdef` | Only `__unix__` (`engine/emapgenerator.h:4`, `engine/emapgenerator.cpp:3`, `widgets/eboardsettingsmenu.cpp:171`). No `_WIN32`, `__APPLE__` or `__linux__` in the game code. `CMakeLists.txt:8-12` (MSVC), `:22-24` (MINGW), `:3361-3375` (LINUX → libnoise). | **BLOCKER W1**: Emscripten defines `__unix__` [E, high confidence]. Change the three guards to `#if defined(__unix__) && !defined(__EMSCRIPTEN__)`. This loses the editor's "generate map" button only. Effort: 15 minutes. |
| Inline asm / SIMD intrinsics | none (grep for `asm`, `_mm_`, `immintrin`, `arm_neon`) | OK |
| Exceptions | `try/catch` only in `enumbers.cpp:283-326` (bad numbers.txt values). One `throw` (`widgets/emessagebox.cpp:27`). Hidden throwers: `std::thread` (§3), `fs::directory_iterator` on a missing directory (§4.2), `std::stoi` on bad settings (`esettings.cpp:60-61`), `widgets/enumlineedit.cpp:37`, `exmlparser.cpp:59` | ADAPT: build with `-fwasm-exceptions` (or `-sDISABLE_EXCEPTION_CATCHING=0`), so these become catchable errors, not aborts. Small size cost. |
| RTTI / dynamic_cast | 125 `dynamic_cast`, no `typeid` | OK (RTTI is on by default) |
| `std::filesystem` | `exists`, `create_directories`, `directory_iterator`, `remove_all`, `last_write_time` (§4.2) | OK in Emscripten libc++ [E] |
| iostream / fstream | throughout (§4.2) | OK on MEMFS/IDBFS |
| locale | none (no `setlocale`, `imbue` or `std::locale`) | OK |
| getenv | `EZEUS_HOME` (`egamedir.cpp:66`), `EZEUS_PHASE`/`EZEUS_FLAGS`/`EZEUS_LOG` (`lab/observe.h:22-24,99,106`) | OK. Set `ENV.*` in `Module.preRun`, for example from URL query parameters. |
| Pointer size in saves | The stream writes all integer types as `int32_t` (`fileIO/ewritestream.h:92-102`), so `size_t` becomes 32-bit | Save format looks identical on wasm32 and 64-bit desktop. Cross-loading is likely but untested [E]. |

---

## 7. Third-party dependencies

Verified [V]:
- `CMakeLists.txt:14-60` uses FetchContent to fetch SDL 2.32.10, SDL_ttf 2.24.0 (vendored FreeType/HarfBuzz), SDL_image 2.8.12 (AVIF off) and SDL_mixer 2.8.2. It forces `SDL_SHARED ON` and `SDL_STATIC OFF` (`:17-18`).
- libnoise is found only on Linux (`:3361-3375`). Nothing else is used, and nothing is vendored in-tree except `pak/` (PKWare decompressor, pure C++).
- `build.sh` is macOS-only: it uses `sysctl`, `otool`, `install_name_tool`, `codesign` and an `SDL2/` header shim.

Adaptation (**BLOCKER W1**, about 0.5 day) [E]:
- Wrap the FetchContent blocks in `if(NOT EMSCRIPTEN)`. Emscripten cannot build the shared SDL that is forced on.
- For Emscripten, add compile and link options: `-sUSE_SDL=2 -sUSE_SDL_IMAGE=2 -sSDL2_IMAGE_FORMATS='["png","jpg","bmp"]' -sUSE_SDL_TTF=2 -sUSE_SDL_MIXER=2 -sSDL2_MIXER_FORMATS='["mp3"]'`. Link to nothing else: the ports' headers install as `<SDL2/SDL_image.h>` etc., which matches the source's includes, so no shim is needed.
- Suggested link flags: `-fwasm-exceptions -sALLOW_MEMORY_GROWTH=1 -sINITIAL_MEMORY=256MB -sMAXIMUM_MEMORY=2GB -sFORCE_FILESYSTEM=1 -lidbfs.js -sEXPORTED_RUNTIME_METHODS=FS,ENV --preload-file ...` and optionally `-sMAX_WEBGL_VERSION=2`.
- The source has 831 `.cpp` files, which makes compile time significant. Use `-O2` and ccache.
- The SDL ports bundled with emsdk are older than the desktop pins (around SDL 2.30 or 2.32) [E]. The API used here is SDL 2.0-era, so this is low risk.

---

## 8. Input

| Item | Evidence [V] | Web status / adaptation |
|---|---|---|
| Mouse move/press/release (L/R/M), wheel | `emainwindow.cpp:601-641` | OK |
| Right-click (used for game actions) | `:609-611,627-629` | ADAPT: the browser context menu appears. Add `canvas.addEventListener('contextmenu', e => e.preventDefault())` in the shell. Effort: 5 minutes. |
| Minimap drag uses `SDL_ShowCursor` + `SDL_WarpMouseInWindow` and does **not** update `mMouseX/Y` (`widgets/eminimap.cpp:49,64-81`) | — | ADAPT: browsers cannot warp the cursor without Pointer Lock, so the drag delta accumulates and the view runs away [E]. Under `__EMSCRIPTEN__`, update `mMouseX/mMouseY` and skip the warp. About 10 lines. |
| Keyboard: scancode-based keys, including text entry in `widgets/elineedit.cpp:36-` | arrows, P, R, `[`/`]`, keypad ±, F1-F4, Esc, F8 (`widgets/egamewidget.cpp:1787-1836`) | Mostly OK. SDL2 calls `preventDefault` on key events [E]. Esc also exits browser fullscreen. F1/F3/F5 may be taken by the browser on some OSes. On macOS, F8 is a media key unless `fn` is held, as on desktop. |
| F8 lab overlay | `widgets/egamewidget.cpp:1810-1811`; also clickable (`lab/elaboverlay.cpp:34`) | OK. Click works, so no remapping is needed. Optionally add a non-F key. |
| Fullscreen | `SDL_SetWindowFullscreen` (`emainwindow.cpp:115`), from settings | ADAPT: the browser requires a user gesture. Expected to work when toggled from the settings click [E]. Do not start in fullscreen from saved settings. |
| Window size / resizing | Fixed size from settings; resolution list from `SDL_GetCurrentDisplayMode` (`main.cpp:128-145`); `SDL_SetWindowSize` on change (`emainwindow.cpp:108`) | OK: the canvas resizes. Keep 1280x720 (≤800 high, so the 30 px UI). Scale the canvas with CSS if needed; SDL maps CSS-scaled mouse coordinates [E]. |
| High-DPI | no `SDL_WINDOW_ALLOW_HIGHDPI` | OK, but blurry on retina screens. This is acceptable. |

---

## 9. Save/load and research logging

Verified [V]:
- **Save:** `eMainWindow::saveGame` (`emainwindow.cpp:251-272`) calls `create_directories`, then a binary `ofstream`, then `eWriteStream` with format `eZeus.ez`. It writes the widget settings and the campaign. A sample save is 960 KB (`Game/eZeus/Save/bin/autosave replay.ez`).
- Save triggers: manual save via `eFileWidget` (`widgets/egamewidget.cpp:1840-1850`), the autosaver (`:146-151`), and episode introduction (`emainwindow.cpp:149-151`).
- **Load:** `eMainWindow::loadGame` (`emainwindow.cpp:274-301`), from the main menu (`:355-366`).
- **Research log:** `research::log` appends CSV lines to `EZEUS_LOG` through a function-static `ofstream` with `std::endl`, so each line is flushed (`lab/observe.h:124-141`). The header is written by the launcher, not the engine (`:9`). The config is read from env at first use (`:98-101`). `startup()` runs before SDL init (`main.cpp:104`).

Adaptation [E]:
- Saves: IDBFS + `FS.syncfs` after each save (§4.3). Effort: about 0.5 day, including a reload test.
- CSV: set `ENV.EZEUS_LOG="/zeus/eZeus/Save/run.csv"`, and have the shell write the CSV header into MEMFS/IDBFS before `main`, as the desktop launcher does. Export the file through a page button (`FS.readFile` → Blob download), or POST it to a collection endpoint. Lines flush per event, so `FS.readFile` always sees complete rows. The overlay's "Run log: …" line (`lab/elaboverlay.cpp:111`) works unchanged. Effort: about 0.5 day.

---

## 10. Gate-by-gate blocker list (prioritised)

**W1 — compiles to wasm**
1. CMake: skip FetchContent/shared SDL when `EMSCRIPTEN`; use ports flags (`CMakeLists.txt:14-60`, `3377-3380`). BLOCKER, 0.5 day.
2. `__unix__` → libnoise include (`engine/emapgenerator.h:4`, `engine/emapgenerator.cpp:3-6`, `widgets/eboardsettingsmenu.cpp:171`). BLOCKER, 15 minutes.
3. Add `-fwasm-exceptions`. This is a link-time choice; it prevents aborts later.
4. Missing standard includes. While this audit was being written, `source/` gained 5 uncommitted one-line edits, which this audit did not make. They add `#include <cmath>` to `engine/boardData/eheatmap.cpp`, `engine/boardData/eheatmapdivisor.cpp` and `widgets/eframedbuttonwithicon.cpp`, `<cfloat>` to `fileIO/ereadstream.h`, and `<vector>` to `textures/ebuildingtextures.cpp`. That is consistent with Emscripten's stricter libc++ exposing missing transitive includes. They should become a lab commit or patch. Other possible noise is unknown until the parallel compile reports: deprecated-declaration warnings (30 in the desktop `build.log`), and any `int`/`long` overload ambiguity on wasm32.

**W2 — renderer initialises**
1. Main-loop conversion (`emainwindow.cpp:555-726`, `main.cpp:176-186`). Without it the page freezes after the first frame. BLOCKER, 0.5-1 day.
2. FS layout: `ENV.EZEUS_HOME`, `zeus_path.txt`, an empty `DATA/` (`textures/egametextures.cpp:2313`), and `interface.e` present (`main.cpp:148`). Otherwise `main` returns 1. BLOCKER (packaging), 0.5 day.
3. WebGL/GLES2 backend. Expected OK; possibly needs `-sGL_ENABLE_GET_PROC_ADDRESS`.

**W3 — main menu appears**
1. `interface.e` in MEMFS. Keep the window ≤800 px high, so only the 30 px UI loads.
2. `Fonts/Zeus.ttf`, `Zeus_Text.xml`, `Zeus_MM.xml` and `Text/language.txt` present (`elanguage.cpp:34-37`).
3. Audio files referenced at menu load (`emenuloadingwidget.cpp`): files are loaded lazily, so missing ones only log errors. AudioContext unlock on first click.
4. `Save/` folder (roster listing is guarded by `exists`, `widgets/erosterofleaders.cpp:201`). OK.

**W4 — scenario loads**
1. **Thread pool:** synchronous variant (`engine/ethreadpool.cpp:25-39,115-142,186-203`). BLOCKER, 0.5 day.
2. `i30.e` in MEMFS; do not ship `i15.e`.
3. Both `Adventures/` folders must exist (`widgets/echoosegameeditmenu.cpp:83-115`). BLOCKER if missing (abort).
4. `Model/Zeus eventmsg.txt` and `Sanctuaries/` present.

**W5 — simulation advances**
1. Main loop at 20 fps (`emscripten_set_main_loop(..., 20, 1)`). Otherwise speed changes (`egamewidgetpaint.cpp:382-406`). ADAPT.
2. Background-tab throttling (wall-clock only). Document it for participants.

**W6 — roads and houses can be built**
1. Right-click context menu suppression (shell). ADAPT, 5 minutes.
2. Minimap drag warp (`widgets/eminimap.cpp:64-74`). ADAPT, 1 hour.
3. Pathfinding now runs inline (§3). Check frame time with the overlay's frame-time line (`lab/elaboverlay.cpp:113-114`).

**W7 — research overlay works**
1. `ENV.EZEUS_PHASE`/`EZEUS_FLAGS`/`EZEUS_LOG` set in preRun (`lab/observe.h:98-108`). The overlay appears only when the lab is active (`widgets/egamewidget.cpp:287-291`).
2. CSV header write and export button (§9).
3. F8 may be intercepted, but clicking the overlay is an alternative.

**W8 — save and reload**
1. IDBFS mount at `Save/`, with `syncfs` after `saveGame` (`emainwindow.cpp:251-272`) and on page hide. BLOCKER for persistence across reloads. In-session save/load works with MEMFS alone.
2. `-fwasm-exceptions`, so a bad save or settings value does not abort.

Total effort to reach W8 [E]: **about 4-6 engineer-days**, if the parallel compile hits no surprises. Add 2-4 days for lazy or background asset streaming, a polished shell, and BYO-asset import.

---

## 11. Cloud-streaming alternative (Linux build needs)

Verified [V]:
- The game code itself is already Linux-clean. The only platform switch is `__unix__`, which on Linux *enables* the map generator.
- CMake then **requires** `libnoise` (`CMakeLists.txt:3361-3375`, `find_library ... REQUIRED`).
- SDL comes from FetchContent, so the X11/Wayland, ALSA/PulseAudio and GL development packages are needed at configure time.
- `build.sh` is macOS-specific (`sysctl`, `otool`, `install_name_tool`, `codesign`). A Linux build script is needed, using `nproc` and rpath `$ORIGIN/libs` or static linking.
- `EZEUS_HOME` (`egamedir.cpp:61-75`) and absolute `zeus_path.txt` let one container image hold a read-only asset folder with a per-session `Save/` and log.

Estimates [E]:
- Headless servers need a display. Use Xvfb, or a GPU with EGL. With no GPU, `SDL_RENDER_DRIVER=software` works, because no GL-only features are used (§1.1).
- Audio: PulseAudio null sink for streaming, or `SDL_AUDIODRIVER=dummy`.
- The 20 fps fixed tick and threads work unchanged, and timers are not throttled.
- Cost: one CPU core plus about 1 GB RAM per session. Streaming stack: e.g. Selkies/WebRTC, Neko, or noVNC for a low-tech fallback.
- Cloud streaming avoids every browser blocker above and the asset-redistribution problem, because assets stay on the server. It costs per-session servers and input latency.

---

## WEB-002 prototype results (14 Dec 2026, local only)

Tested in Chrome on the owner's Apple Silicon Mac, served from `127.0.0.1` only (`web/serve.py`). Nothing was published, and no game files left this machine.

| Gate | Result | Evidence |
|---|---|---|
| W1 C++ engine compiles to WebAssembly | **Pass** | All 695 sources compile and link with Emscripten 7.0.5 (`build-web.sh`). `ezeus.wasm` is 13 MB. |
| W2 Browser renderer initialises | **Pass** | SDL2 WebGL renderer on a canvas. |
| W3 Actual Zeus main menu appears | **Pass** | "Roster of Leaders" screen; a leader was created with mouse and keyboard. |
| W4 Existing scenario loads | **Pass** | "The Founding of Athens", first episode: map, side panel, minimap. |
| W5 Simulation advances | **Pass** | After unpausing, the date went from 1 Jan to 6 Jan in about 10 s, then on to March. |
| W6 Roads and houses can be built | **Pass, with a gap** | House plots placed (cost deducted, "New residents are arriving"). Road tiles placed by single clicks. A road *drag* from the automated browser tool built nothing; this still needs a manual check. |
| W7 Research overlay works | **Pass** | Research Lab 2: the panel reads "invasions + mythology events suppressed, logging active". It expands on click, and the log file goes to browser storage. |
| W8 Save and reload | **Pass** | Saved "webtest", reloaded the page and loaded the save. The city, treasury (9,939), leader and settings were all intact; stored in IndexedDB (IDBFS). |

**Performance (first reading):** the overlay reports an average frame of 50.9 ms and a 95th percentile of 53.0 ms over 300 frames, with the overlay itself taking 31 µs. That is the engine's own 20 fps cap, so the browser keeps up on a small city. Larger cities, memory use and 30-minute runs are not measured yet (WEB-004).

**Loading:** 413 files, 693 MB (audio left out) load from localhost in about 0.5 s. A real website would have to download them, or the player would select their own copy (WEB-003).

**Engine changes** (lab commit "ZeusLab web", `patches/0004`). Native builds are unchanged except for the added includes.
- `emainwindow.cpp`: the loop body became a per-frame lambda driven by `emscripten_set_main_loop_arg(...,20,1)`. Loop state is static in the browser build, and the minimise wait and the frame sleep are skipped.
- `engine/ethreadpool.cpp`: in the browser, tasks run synchronously on their board copy, and results are still applied in `handleFinished()`. No pthreads are used, so no COOP/COEP headers are needed.
- `main.cpp`: the window and audio objects live on the heap in the browser build.
- `egamedir.cpp`: `EZEUS_HOME` is read on every call, because static initialisers run before the page sets it.
- Added `<vector>`, `<cmath>` and `<cfloat>` includes that the newer libc++ requires.
- The random map generator (Linux-only libnoise) is compiled out, as on Mac.

**Not done yet:**
- Audio: the SDL_mixer port needs mp3 support; the Audio folder is 266 MB.
- The road-drag check.
- Performance on large cities, and memory use.
- Resource preparation in the browser from the player's own files (WEB-003).
- The cloud-streaming comparison (WEB-005).
