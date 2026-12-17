#!/bin/sh
# Renders cats.mp4 (1080x1920, 30 fps, 12 s): silent video + procedural meme audio, then muxes them.
set -e
cd "$(dirname "$0")"
node video.js
python3 sound.py
ffmpeg -y -loglevel error -i cats_silent.mp4 -i cats_audio.wav -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart cats.mp4
echo "done cats.mp4"
