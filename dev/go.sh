#!/bin/bash
# dev/go.sh plan... : builds, runs every plan at once, one contact sheet for each. SP = output folder
SP=${SP:-${TMPDIR:-/tmp}/ravana}; [ -n "$NB" ] || node build.mjs || exit 1; for j in "$@"; do mkdir -p "$SP/$j"; rm -f "$SP/$j"/*.jpg; SLOT=${SL:-$j} MS=${MS:-80000} node dev/shot.mjs "$SP/$j" dev/$j.json "${U:-http://localhost:5230/?dev}" > "$SP/$j.log" 2>&1 & done; wait
for j in "$@"; do echo "== $j"; cut -c1-1500 "$SP/$j.log" | grep -vE '^\s+[0-9]+:|^$|^> ' | head -${N:-14}; ls "$SP/$j"/*.jpg >/dev/null 2>&1 && ls "$SP/$j"/*.jpg | xargs python tools/sheet.py "$SP/$j.png" ${COLS:-3} ${W:-620}; done
