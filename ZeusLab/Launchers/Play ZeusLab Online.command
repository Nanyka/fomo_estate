#!/bin/bash
# Play ZeusLab in your web browser.
# Starts a private local web server (this Mac only) and opens the game page.
# On first use the page asks for your own Zeus + Poseidon folder; the files stay on
# this computer, in the browser's storage. Saves are kept by the browser.
LAB="$(cd "$(dirname "$0")/.." && pwd)"
PORT=8765
URL="http://127.0.0.1:$PORT/"

fail() { echo; echo "ZeusLab Online could not start:"; echo "  $1"; echo; read -n 1 -s -r -p "Press any key to close."; exit 1; }

[ -f "$LAB/web/build/ezeus.wasm" ] || fail "The browser engine is not built yet. Run: bash build-web.sh all  (needs: brew install emscripten)"
command -v python3 >/dev/null || fail "python3 is not installed."

if curl -s -o /dev/null -m 2 "$URL"; then
  echo "ZeusLab Online is already running."
else
  echo "Starting ZeusLab Online..."
  nohup python3 "$LAB/web/serve.py" "$PORT" > "$LAB/web/serve.log" 2>&1 &
  for i in $(seq 1 20); do curl -s -o /dev/null -m 1 "$URL" && break; sleep 0.5; done
  curl -s -o /dev/null -m 2 "$URL" || fail "The local server did not start. Details: $LAB/web/serve.log"
fi

# Same address every time, so the browser keeps your saves.
open "$URL"
echo
echo "ZeusLab is open in your browser at $URL"
echo "First time: select your Zeus + Poseidon folder. Then choose a mode and press Start."
echo "You can close this window; the game keeps running in the browser."
