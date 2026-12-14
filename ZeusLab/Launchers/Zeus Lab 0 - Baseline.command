#!/bin/bash
# Double-click in Finder to start the Zeus research lab, Zeus Lab 0 - Baseline.
"$(cd "$(dirname "$0")/.." && pwd)/run.sh" 0
echo
read -n 1 -s -r -p "Press any key to close this window."
