#!/usr/bin/env bash
# Fill gaps in a plate sequence rendered with --step 2 by averaging each missing frame's neighbours.
# The plate's camera and light move far less than a pixel per frame, so a blended in-between is
# visually identical to a rendered one at half the render time.
set -euo pipefail
dir="${1:-public/plate}"
last="${2:-168}"
filled=0
for n in $(seq 1 "$last"); do
  f=$(printf "%s/%04d.png" "$dir" "$n")
  [ -f "$f" ] && continue
  a=$(printf "%s/%04d.png" "$dir" $((n - 1)))
  b=$(printf "%s/%04d.png" "$dir" $((n + 1)))
  if [ -f "$a" ] && [ -f "$b" ]; then
    ffmpeg -loglevel error -y -i "$a" -i "$b" -filter_complex "blend=all_mode=average" -frames:v 1 "$f"
    filled=$((filled + 1))
  else
    echo "cannot fill $f: neighbour missing" >&2
    exit 1
  fi
done
echo "filled $filled frame(s) in $dir"
