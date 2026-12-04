#!/usr/bin/env sh
# Copy the engine (Cutaway.js) into lib/cutaway/: its runtime (src/) and the Node tools the game uses
# (validate, solve, play, graph, handoff, build-atlas, cutout, shot, render-music, studio, check_pixels, music-lab, graph.html).
# Never edit lib/cutaway/ here: fix the engine in its own repo, then sync again.
# Usage: sh tools/sync-engine.sh [path to the engine repo, default ../cutaway]
set -e
cd "$(dirname "$0")/.."
ENGINE="${1:-../cutaway}"  # on Windows give a drive path (B:/Github_my/cutaway): node reads it
[ -f "$ENGINE/src/core.js" ] || { echo "no engine at $ENGINE"; exit 1; }
# into a folder beside it first, then swapped: a copy that fails half way leaves the engine there as it was
NEW=lib/cutaway.new
rm -rf "$NEW"
mkdir -p "$NEW/tools/lib"
cp -r "$ENGINE"/src/. "$NEW/"
cp "$ENGINE/LICENSE" "$NEW/LICENSE"
for t in validate solve play graph handoff build-atlas cutout shot render-music studio; do cp "$ENGINE/tools/$t.mjs" "$NEW/tools/"; done
cp "$ENGINE/tools/check_pixels.py" "$ENGINE/tools/plot_audio.py" "$ENGINE/tools/music-lab.html" "$ENGINE/tools/graph.html" "$NEW/tools/"
cp "$ENGINE"/tools/lib/*.mjs "$NEW/tools/lib/"
version=$(node -p "require('$ENGINE/package.json').version")
commit=$(git -C "$ENGINE" rev-parse --short HEAD 2>/dev/null || echo "none")
dirty=$(git -C "$ENGINE" status --porcelain 2>/dev/null | grep -q . && echo " (with uncommitted changes)" || true)
printf 'Cutaway.js %s, commit %s%s, synced %s\n' "$version" "$commit" "$dirty" "$(date +%Y-%m-%d)" > "$NEW/VERSION.txt"
rm -rf lib/cutaway
mv "$NEW" lib/cutaway
cat lib/cutaway/VERSION.txt
