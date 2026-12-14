#!/usr/bin/env bash
# WEB-015: copy the verified web build into web/engine (tracked in git) with
# release metadata, so players need no compiler. Run when preparing a
# team-testable release, not for every experiment:
#   bash build-web.sh all && bash build-release.sh && bash publish-engine.sh
set -euo pipefail
LAB="$(cd "$(dirname "$0")" && pwd)"
B="$LAB/web/build"; E="$LAB/web/engine"; SRC="$LAB/source"
[ -f "$LAB/dist/web/version.json" ] || { echo "Run build-release.sh first (it verifies the build)."; exit 1; }
cmp -s "$B/ezeus.wasm" "$LAB/dist/web/build/ezeus.wasm" || { echo "web/build differs from the verified release; run build-release.sh again."; exit 1; }
mkdir -p "$E"
cp "$B/ezeus.js" "$B/ezeus.wasm" "$E/"
python3 - "$E" "$LAB" "$SRC" <<'PY'
import hashlib, json, os, subprocess, sys, datetime
E, LAB, SRC = sys.argv[1:]
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
patches = sorted(f for f in os.listdir(os.path.join(LAB, 'patches')) if f.endswith('.patch'))
rel = {
  "zeuslabVersion": "web-" + datetime.date.today().strftime("%Y.%m.%d"),
  "upstream": {"repository": "https://github.com/MaurycyLiebner/eZeus", "revision": "4a520211138e59215c1bfde768a80faa9f37e49b"},
  "patches": [{"file": f, "sha256": sha(os.path.join(LAB, 'patches', f))} for f in patches],
  "sourceLabCommit": subprocess.run(["git", "-C", SRC, "rev-parse", "HEAD"], capture_output=True, text=True).stdout.strip(),
  "compiler": subprocess.run(["em++", "--version"], capture_output=True, text=True).stdout.splitlines()[0],
  "wasmSha256": sha(os.path.join(E, "ezeus.wasm")),
  "jsSha256": sha(os.path.join(E, "ezeus.js")),
  "buildDate": datetime.datetime.fromtimestamp(os.path.getmtime(os.path.join(E, "ezeus.wasm"))).isoformat(timespec="seconds"),
  "resourceSchemaVersion": 1,
  "saveFormatVersion": 3,
  "reproduce": "bash prepare-source.sh && bash build-web.sh all  (produces the same wasmSha256)",
  "license": "GPL-3.0 (eZeus); source = upstream revision + patches/ in this repository",
}
json.dump(rel, open(os.path.join(E, "release.json"), "w"), indent=1)
print(json.dumps({k: rel[k] for k in ("zeuslabVersion", "wasmSha256", "compiler")}, indent=1))
PY
cp "$SRC/LICENSE.md" "$E/LICENSE-eZeus.md"
echo "Published engine to web/engine ($(du -sh "$E" | cut -f1))"
