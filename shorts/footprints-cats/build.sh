#!/bin/sh
# Renders footprints_cats.mp4 (1080x1920, 30 fps, 10 s): cube-cat remake of "Следы" + procedural meme audio.
set -e
cd "$(dirname "$0")"
node video.js
python3 sound.py
ffmpeg -y -loglevel error -i footprints_cats_silent.mp4 -i footprints_cats_audio.wav -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart footprints_cats.mp4
echo "done footprints_cats.mp4"
