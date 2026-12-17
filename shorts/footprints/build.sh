#!/bin/sh
# Renders footprints.mp4 (1080x1920, 30 fps, 10 s): silent video + procedural audio, then muxes them.
set -e
cd "$(dirname "$0")"
node video.js
python3 sound.py
ffmpeg -y -loglevel error -i footprints_silent.mp4 -i footprints_audio.wav -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart footprints.mp4
echo "done footprints.mp4"
