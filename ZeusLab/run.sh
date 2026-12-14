#!/bin/bash
# Launch the lab build in a research configuration, logging to logs/*.csv.
# Usage: run.sh <phase 0-3> [flags]   e.g. run.sh 0 "mythology=off"
# Presets are cumulative: 0 baseline, 1 no scheduled invasions, 2 + no mythology events,
# 3 + no scheduled market events. Flags: invasions, mythology, marketEvents = on|off.
set -u
LAB="$(cd "$(dirname "$0")" && pwd)"
GAME="$LAB/Game"
BIN="$GAME/eZeus/Bin"
phase="${1:-0}"
case "$phase" in 0|1|2|3) ;; *) echo "Use phase 0, 1, 2 or 3 (got '$phase')"; exit 1;; esac

fail() { echo; echo "ZEUS LAB CANNOT START: $1"; echo; exit 1; }
[ -x "$BIN/eZeus" ] || fail "game program missing at $BIN/eZeus. Rebuild with: bash \"$LAB/build.sh\""
[ -s "$GAME/eZeus/interface.e" ] || fail "eZeus interface file missing: $GAME/eZeus/interface.e"
[ -d "$GAME/DATA" ] || fail "Zeus game data missing: $GAME/DATA (see README.md, 'Game data')."
n=$(ls "$GAME/DATA" | wc -l | tr -d ' ')
[ "$n" -ge 200 ] || fail "Zeus DATA folder has only $n files (expected about 231); the installation looks incomplete. For a full check run: python3 -I \"$LAB/source/lab/check.py\" \"$GAME\""

mkdir -p "$LAB/logs" || fail "cannot create $LAB/logs"
export EZEUS_PHASE="$phase"
export EZEUS_FLAGS="${2:-}"
run="phase-$phase$( [ -n "$EZEUS_FLAGS" ] && echo "-custom")-$(date +%Y%m%d-%H%M%S)"
export EZEUS_LOG="$LAB/logs/$run.csv"
echo 'phase,year,month,day,kind,id,label,population,drachmas' > "$EZEUS_LOG" || fail "cannot write $EZEUS_LOG"
echo "Zeus lab run: $run"
echo "Log: $EZEUS_LOG"
cd "$BIN"
./eZeus
code=$?
echo "Game closed (exit code $code). Log saved: $EZEUS_LOG"
exit $code
