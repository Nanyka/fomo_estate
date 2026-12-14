#!/bin/bash
# Double-click to play ZeusLab in your browser (Mac). No installs needed beyond
# what git already brought (python3). First time: select your own Zeus + Poseidon
# folder in the page. Keep this window open while you play.
cd "$(dirname "$0")"
command -v python3 >/dev/null || { echo "python3 is missing. Install Apple's command line tools: xcode-select --install"; read -n 1 -s -r -p "Press any key to close."; exit 1; }
python3 web/play.py || read -n 1 -s -r -p "Press any key to close."
