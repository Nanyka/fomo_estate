#!/bin/bash
# Double-click in Finder to start the Zeus research lab, Zeus Lab 2 - No scheduled invasions or mythology events.
"$(cd "$(dirname "$0")/.." && pwd)/run.sh" 2
echo
read -n 1 -s -r -p "Press any key to close this window."
