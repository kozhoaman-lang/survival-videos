#!/bin/bash
# usage: build.sh OUT.mp4
set -e
cd "$(dirname "$0")"; W=$(mktemp -d)
[ -f photos/meta.json ] || { python3 cutouts_1_segment.py; python3 cutouts_2_silhouettes.py; python3 photos.py; }
python3 audio.py "$W/mix.wav"
pids=(); for k in 0 1 2 3; do python3 video.py part $k 4 "$W/p$k.mp4" & pids+=($!); done
for p in "${pids[@]}"; do wait "$p"; done
for k in 0 1 2 3; do echo "file '$W/p$k.mp4'"; done > "$W/list.txt"
ffmpeg -y -loglevel error -f concat -safe 0 -i "$W/list.txt" -i "$W/mix.wav" -map 0:v -map 1:a -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 256k -ar 48000 -shortest -movflags +faststart "$1"
