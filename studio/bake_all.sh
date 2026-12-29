#!/bin/bash
# Final light bakes, two at a time. ~half an hour on four cores.
S=/tmp/claude-0/s/890815648329/scratchpad; P=$S/venv/bin/python; B=$S/bake; cd "$(dirname "$0")"
printf '%s\n' "floor day 1024 64" "floor night 1024 64" "leaf day 0 24" "front day 1024 48" "front night 1024 48" "power day 1024 64" "power night 1024 64" "shell day 2048 40" "shell night 2048 40" "rooms day 2048 36" "rooms night 2048 36" "site day 2048 32" "site night 2048 32" |
xargs -P 2 -L 1 bash -c 'TH=2 '$P' bake.py '$B'/house.blend $0 $1 $2 $3 '$B'/$0-$1.npy 2>&1 | grep -E "p50|rror"'
echo ALL DONE
