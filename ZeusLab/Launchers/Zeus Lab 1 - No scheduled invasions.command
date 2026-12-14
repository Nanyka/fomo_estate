#!/bin/bash
# Double-click in Finder to start the Zeus research lab, Zeus Lab 1 - No scheduled invasions.
"$(cd "$(dirname "$0")/.." && pwd)/run.sh" 1
echo
read -n 1 -s -r -p "Press any key to close this window."
