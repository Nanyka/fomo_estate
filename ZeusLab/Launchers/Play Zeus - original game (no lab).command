#!/bin/bash
# Double-click in Finder to play Zeus normally: no lab panel, no event filters, no logging.
GAME="$(cd "$(dirname "$0")/.." && pwd)/Game"
if [ ! -x "$GAME/eZeus/Bin/eZeus" ] || [ ! -d "$GAME/DATA" ]; then
  echo "Cannot start: the game program or Zeus DATA folder is missing under $GAME"
  read -n 1 -s -r -p "Press any key to close this window."; exit 1
fi
unset EZEUS_PHASE EZEUS_FLAGS EZEUS_LOG
cd "$GAME/eZeus/Bin" && ./eZeus
