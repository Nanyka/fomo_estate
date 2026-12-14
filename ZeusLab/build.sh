#!/usr/bin/env bash
# Build the lab version of eZeus for Apple Silicon and install it into Game/eZeus/Bin
# as a self-contained program (all non-system libraries bundled in Bin/libs).
#
# Source: source/ (our eZeus fork, branch "lab"). If source/ is missing it is recreated
# from upstream eZeus at the pinned commit plus patches/*.patch, so source/ can be deleted
# at any time. If source/ exists, patches/ is refreshed from its commits.
#   bash build.sh          build (keeps source/build for fast rebuilds, ~2 GB)
#   bash build.sh --clean  build, then delete source/build
set -euo pipefail
LAB="$(cd "$(dirname "$0")" && pwd)"
SRC="$LAB/source"
BUILD="$SRC/build"
BIN="$LAB/Game/eZeus/Bin"
UPSTREAM=https://github.com/MaurycyLiebner/eZeus.git
BASE=4a520211138e59215c1bfde768a80faa9f37e49b   # upstream commit the patches apply to

if [ ! -d "$SRC/.git" ]; then
  echo "source/ missing: cloning upstream eZeus at ${BASE:0:7} and applying patches/"
  git clone -q "$UPSTREAM" "$SRC"
  git -C "$SRC" checkout -q -b lab "$BASE"
  git -C "$SRC" -c user.name="ZeusLab" -c user.email="zeuslab@localhost" am -q "$LAB"/patches/*.patch
else
  rm -f "$LAB"/patches/*.patch
  git -C "$SRC" format-patch -q -o "$LAB/patches" "$BASE..lab"
fi

cmake -S "$SRC" -B "$BUILD" -DCMAKE_BUILD_TYPE=Release -DCMAKE_OSX_ARCHITECTURES=arm64 \
  -DSDL2MIXER_OPUS=OFF -DSDL2MIXER_MOD=OFF -DSDL2MIXER_FLAC=OFF -DSDL2MIXER_WAVPACK=OFF \
  -DSDL2MIXER_GME=OFF -DSDL2MIXER_MIDI_FLUIDSYNTH=OFF -DSDL2MIXER_VENDORED=OFF \
  -DCMAKE_CXX_FLAGS="-I$BUILD/shim" -DCMAKE_BUILD_RPATH="@executable_path/libs" >/dev/null
# eZeus includes <SDL2/SDL_image.h> etc.; the fetched libraries don't use that folder layout.
mkdir -p "$BUILD/shim/SDL2"
ln -sf "$BUILD/_deps/sdl2_image-src/include/SDL_image.h" "$BUILD/shim/SDL2/"
ln -sf "$BUILD/_deps/sdl2_mixer-src/include/SDL_mixer.h" "$BUILD/shim/SDL2/"
ln -sf "$BUILD/_deps/sdl2_ttf-src/SDL_ttf.h" "$BUILD/shim/SDL2/"
cmake --build "$BUILD" -j"$(sysctl -n hw.ncpu)"

# Install: copy program + SDL libs, then bundle every non-system dependency recursively.
STAGE="$BIN.new"; rm -rf "$STAGE"; mkdir -p "$STAGE/libs"
cp "$BUILD/eZeus" "$STAGE/eZeus"
for d in sdl2-build sdl2_image-build sdl2_mixer-build sdl2_ttf-build; do
  cp -L "$BUILD/_deps/$d"/lib*-2.0.0.dylib "$STAGE/libs/"
done
# Drop rpaths pointing into the build folder; keep @executable_path/libs.
for r in $(otool -l "$STAGE/eZeus" | awk '/LC_RPATH/{getline;getline;print $2}' | grep "^/" || true); do
  install_name_tool -delete_rpath "$r" "$STAGE/eZeus"
done
resolve() {  # path of a dependency named in $2, as seen from library $1
  case "$2" in
    @rpath/*) local n="${2#@rpath/}"
      for dir in "$(dirname "$1")" /opt/homebrew/lib /opt/homebrew/opt/*/lib; do
        [ -f "$dir/$n" ] && { echo "$dir/$n"; return; }; done ;;
    *) echo "$2" ;;
  esac
}
changed=1
while [ $changed = 1 ]; do
  changed=0
  for lib in "$STAGE"/libs/*.dylib; do
    chmod u+w "$lib"
    install_name_tool -id "@rpath/$(basename "$lib")" "$lib" 2>/dev/null
    for dep in $(otool -L "$lib" | tail -n +2 | awk '{print $1}'); do
      case "$dep" in /usr/lib/*|/System/*) continue;; esac
      name=$(basename "$dep")
      [ "$name" = "$(basename "$lib")" ] && continue
      if [ ! -f "$STAGE/libs/$name" ]; then
        src=$(resolve "$lib" "$dep")
        [ -n "$src" ] && [ -f "$src" ] || { echo "Cannot find dependency $dep of $lib"; exit 1; }
        cp -L "$src" "$STAGE/libs/$name"; changed=1
      fi
      [ "$dep" != "@rpath/$name" ] && install_name_tool -change "$dep" "@rpath/$name" "$lib"
    done
    otool -l "$lib" | grep -q "path @loader_path " || install_name_tool -add_rpath @loader_path "$lib" 2>/dev/null || true
  done
done
for f in "$STAGE"/libs/*.dylib "$STAGE/eZeus"; do codesign -f -s - "$f" 2>/dev/null; done
# Fail if anything outside the bundle or the system is still referenced.
if otool -L "$STAGE/eZeus" "$STAGE"/libs/*.dylib | grep -E "^\s+/" | grep -vE "/usr/lib/|/System/"; then
  echo "Bundle still references external libraries (above)"; exit 1
fi
# Swap in atomically (safe while a game is running).
rm -rf "$BIN.old"; [ -d "$BIN" ] && mv "$BIN" "$BIN.old"; mv "$STAGE" "$BIN"; rm -rf "$BIN.old"
echo "Installed self-contained build: $BIN"
[ "${1:-}" = "--clean" ] && rm -rf "$BUILD" && echo "Removed $BUILD"
exit 0
