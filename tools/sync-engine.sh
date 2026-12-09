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
# the swap: the old copy aside first, then the new one in; on Windows a folder something holds open (an editor, a file watcher) can
# refuse a move for a moment, so each move is tried a few times, and if the new one can't go in the old one comes back
OLD=lib/cutaway.old
retry() { for i in 1 2 3 4 5; do mv "$1" "$2" 2>/dev/null && return 0; sleep 1; done; return 1; }
rm -rf "$OLD"
if [ -d lib/cutaway ] && ! retry lib/cutaway "$OLD"; then echo "lib/cutaway could not be moved aside; it is as it was, the new copy is in $NEW" >&2; exit 1; fi
if ! retry "$NEW" lib/cutaway; then
  [ -d "$OLD" ] && retry "$OLD" lib/cutaway
  echo "the new copy could not be moved in; lib/cutaway is as it was, the new copy is in $NEW" >&2; exit 1
fi
rm -rf "$OLD"
cat lib/cutaway/VERSION.txt
