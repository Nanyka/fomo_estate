#!/bin/bash
# Double-click in Finder to start the Zeus research lab, Zeus Lab 3 - No scheduled invasions, mythology or market events.
"$(cd "$(dirname "$0")/.." && pwd)/run.sh" 3
echo
read -n 1 -s -r -p "Press any key to close this window."
