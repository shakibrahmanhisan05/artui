#!/bin/bash
# usage: review.sh <name> <filter> [mode]
set -e
cd /home/claude/handcraft-icons
npx esbuild src/core/browser.ts --bundle --format=iife --global-name=Articon --outfile=out/runtime.js --log-level=warning
npx tsx scripts/compile-all.ts
node scripts/sheet.mjs out/$1.html "$2" ${3:-review} >/dev/null
sed -i 's/const defs=/window.defs=/; s/for(const d of defs)/for(const d of window.defs)/' out/$1.html
python3 scripts/shot.py $PWD/out/$1.html $PWD/out/$1.png 1000 ${4:-}
