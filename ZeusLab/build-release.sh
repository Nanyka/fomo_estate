#!/bin/bash
# WEB-012: build the deployable ZeusLab website into dist/web from an explicit
# inclusion list, then verify it contains no game resources, saves, personal
# paths or development endpoints. Nothing is uploaded: deployment is a separate,
# owner-approved step (docs/PRIVATE_HOSTING.md).
# Usage: bash build-release.sh   (run build-web.sh first)
set -euo pipefail
LAB="$(cd "$(dirname "$0")" && pwd)"
OUT="$LAB/dist/web"
SRC="$LAB/source"
BUILD_ID="$(git -C "$SRC" rev-parse --short HEAD 2>/dev/null || echo nosrc)-$(date +%Y%m%d%H%M%S)"

rm -rf "$OUT"; mkdir -p "$OUT/build" "$OUT/source/patches"

# --- Explicit inclusion list (nothing else enters the release) ---
python3 - "$LAB/web/index.html" "$OUT/index.html" "$BUILD_ID" <<'PY'
import re, sys
s = open(sys.argv[1]).read()
s = re.sub(r'/\*DEV\*/.*?/\*/DEV\*/', '', s, flags=re.S)       # development-only code
s = re.sub(r'<!--DEV-->.*?<!--/DEV-->', '', s, flags=re.S)
s = s.replace("'__BUILD__'.startsWith('__') ? String(Date.now()) : '__BUILD__'", repr(sys.argv[3]))
open(sys.argv[2], 'w').write(s)
PY
cp "$LAB/web/resources.js"     "$OUT/resources.js"
cp "$LAB/web/build/ezeus.js"   "$OUT/build/ezeus.js"
cp "$LAB/web/build/ezeus.wasm" "$OUT/build/ezeus.wasm"
cp "$SRC/LICENSE.md"           "$OUT/LICENSE.txt"
cp "$LAB"/patches/*.patch      "$OUT/source/patches/"
cat > "$OUT/source/README.txt" <<EOF
ZeusLab engine source (GPL-3.0)

The WebAssembly engine on this site is eZeus by Maurycy Liebner
(https://github.com/MaurycyLiebner/eZeus), licensed under GPL-3.0 (see LICENSE.txt),
built from upstream commit 4a520211138e59215c1bfde768a80faa9f37e49b with the
ZeusLab patches in this folder applied in order (git am patches/*.patch).
Build: Emscripten, see build-web.sh in the ZeusLab repository. Build id: $BUILD_ID

This site contains no Zeus or Poseidon game files. Each player supplies their own.
EOF
cat > "$OUT/_headers" <<'EOF'
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
/build/*
  Cache-Control: public, max-age=31536000, immutable
/index.html
  Cache-Control: no-cache
/resources.js
  Cache-Control: no-cache
EOF
echo "{\"build\": \"$BUILD_ID\"}" > "$OUT/version.json"

# --- Verification ---
fail=0
check() { if [ -n "$2" ]; then echo "FAIL: $1"; echo "$2" | head -5; fail=1; else echo "ok:   $1"; fi; }
allowed='^(index.html|resources.js|build/ezeus.js|build/ezeus.wasm|LICENSE.txt|_headers|version.json|source/README.txt|source/patches/[0-9]{4}-[A-Za-z0-9._-]+\.patch)$'
check "only allow-listed files" "$(cd "$OUT" && find . -type f | sed 's|^\./||' | grep -Ev "$allowed" || true)"
check "no game resources by type (.e .ez .mp3 .wav .eng .bik .xml .ttf)" \
  "$(cd "$OUT" && find . -type f \( -iname '*.e' -o -iname '*.ez' -o -iname '*.mp3' -o -iname '*.wav' -o -iname '*.eng' -o -iname '*.bik' -o -iname '*.xml' -o -iname '*.ttf' -o -iname '*.png' -o -iname '*.jpg' \) || true)"
check "release under 30 MB" "$(du -sm "$OUT" | awk '$1>30')"
check "no development endpoints in page" "$(grep -nE "manifest\.json|'game/'|bench/|/\*DEV|<!--DEV|serve\.py|devImport|devStep" "$OUT/index.html" "$OUT/resources.js" || true)"
check "no owner-specific paths" "$(grep -alE '/Users/|Desktop/Projects' "$OUT"/index.html "$OUT"/resources.js "$OUT"/build/* || true)"
# Embedded resources: the engine was linked without --preload/--embed-file; also
# look for embedded image data (PNG/JPEG signatures) and Zeus data inside the binaries.
check "no embedded data package" "$(grep -lE 'preloadPackage|loadPackage\(|\.data\b.*REMOTE_PACKAGE' "$OUT/build/ezeus.js" || true)"
# (libpng itself contains the 8-byte PNG signature constant; a real image is followed by its IHDR header)
png=$(python3 -c "import sys;d=open(sys.argv[1],'rb').read();print(d.count(b'\x89PNG\r\n\x1a\n\0\0\0\rIHDR')+d.count(b'\xff\xd8\xff\xe0\0\x10JFIF'))" "$OUT/build/ezeus.wasm")
check "no embedded PNG/JPEG images in wasm (found $png)" "$([ "$png" -gt 0 ] && echo "$png images" || true)"
check "no Zeus text database inside binaries" "$(LC_ALL=C grep -alE 'Honorable [A-Z]|<Zeus_Text|Poseidon_Text' "$OUT"/build/* || true)"
echo "Release: $OUT  ($(du -sh "$OUT" | cut -f1), build $BUILD_ID)"
[ $fail -eq 0 ] && echo "WEB-012 verification: PASS" || { echo "WEB-012 verification: FAIL"; exit 1; }
