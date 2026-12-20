#!/bin/sh
# uso: scripts/run.sh scripts/calib.ts args
out=/tmp/run-$(basename $1 .ts).mjs
npx esbuild "$1" --bundle --platform=node --format=esm --outfile=$out --log-level=error && shift && node $out "$@"
