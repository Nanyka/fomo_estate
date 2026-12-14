#!/usr/bin/env bash
# WEB-002: experimental WebAssembly build of our modified eZeus (Emscripten).
# Compiles the same source/ as build.sh; output goes to web/build (not in git).
# Usage: bash build-web.sh [compile|link|all]   (default: all)
set -euo pipefail
LAB="$(cd "$(dirname "$0")" && pwd)"
SRC="$LAB/source"; OUT="$LAB/web/build"; OBJ="$OUT/obj"
STEP="${1:-all}"
command -v em++ >/dev/null || { echo "Emscripten not found (brew install emscripten)"; exit 1; }
bash "$LAB/prepare-source.sh"   # fresh checkout: clone upstream + apply patches
mkdir -p "$OBJ"

PORTS=(-sUSE_SDL=2 -sUSE_SDL_IMAGE=2 "-sSDL2_IMAGE_FORMATS=[\"png\",\"jpg\"]" -sUSE_SDL_TTF=2 -sUSE_SDL_MIXER=2)
CXXFLAGS=(-std=c++17 -O2 -I"$SRC" "${PORTS[@]}" -Wno-everything -ffile-prefix-map="$SRC"=source)  # no local paths in the binary

if [ "$STEP" = all ] || [ "$STEP" = compile ]; then
  # Source list = the .cpp files CMakeLists.txt builds (keeps both builds in step).
  sed -n '/^add_executable(eZeus/,/^)/p' "$SRC/CMakeLists.txt" | grep -E '\.cpp$' | sed 's/^[[:space:]]*//' > "$OUT/sources.txt"
  echo "Compiling $(wc -l < "$OUT/sources.txt") files..."
  export SRC OBJ; export CXXFLAGS_STR="${CXXFLAGS[*]}"
  # Prime the SDL ports once, serially, so parallel jobs don't race on the port cache.
  echo 'int main(){}' > "$OUT/prime.cpp"; em++ "${CXXFLAGS[@]}" "$OUT/prime.cpp" -o "$OUT/prime.js" >/dev/null
  cat > "$OUT/cc1.sh" <<'CC'
#!/usr/bin/env bash
f="$1"; o="$OBJ/${f//\//__}.o"
[ "$o" -nt "$SRC/$f" ] && exit 0
case "$f" in engine/emapgenerator.cpp|widgets/eboardsettingsmenu.cpp) extra="-U__unix__";; *) extra="";; esac  # random map generator needs Linux-only libnoise; off as on Mac
em++ $CXXFLAGS_STR $extra -c "$SRC/$f" -o "$o" 2>"$o.err" || { echo "FAIL $f"; exit 1; }
CC
  chmod +x "$OUT/cc1.sh"
  xargs -P "$(sysctl -n hw.ncpu)" -n 1 "$OUT/cc1.sh" < "$OUT/sources.txt"
  echo "W1 compile: OK"
fi

if [ "$STEP" = all ] || [ "$STEP" = link ]; then
  em++ "${CXXFLAGS[@]}" "$OBJ"/*.o -o "$OUT/ezeus.js" \
    -sALLOW_MEMORY_GROWTH=1 -sMAXIMUM_MEMORY=4GB -sINITIAL_MEMORY=512MB \
    -sSTACK_SIZE=8MB -sEXIT_RUNTIME=0 \
    -sFORCE_FILESYSTEM=1 -lidbfs.js -sEXPORTED_RUNTIME_METHODS=FS \
    -sENVIRONMENT=web,worker --pre-js "$LAB/web/prejs.js"
  echo "Linked $OUT/ezeus.js + ezeus.wasm ($(du -h "$OUT/ezeus.wasm" | cut -f1))"
fi
