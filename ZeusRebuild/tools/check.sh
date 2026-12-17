#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
cache="$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules"
if [ -d "$cache/@napi-rs/canvas" ]; then
  export NODE_PATH="${NODE_PATH:+$NODE_PATH:}$cache"
fi
python3 tools/history.py --check
node tests/check.cjs
node tests/settlement.cjs
node tests/walkers.cjs
node tests/services.cjs
node tests/culture.cjs
node tests/opening.cjs
node tests/events.cjs
node tests/minotaur.cjs
node tests/theseus.cjs
node tests/trade.cjs
node tests/housing.cjs
node tests/supplies.cjs
node tests/buildings.cjs
node tests/sandbox.cjs
node tests/safety.cjs
node tests/pillars.cjs
node tests/husbandry.cjs
node tests/industry.cjs
node tests/sea.cjs
node tests/distribution.cjs
node tests/residential.cjs
node tests/coverage.cjs
node tests/festival.cjs
node tests/military.cjs
node tests/shrines.cjs
node tests/champions.cjs
node tests/defense.cjs
node tests/interaction.cjs
