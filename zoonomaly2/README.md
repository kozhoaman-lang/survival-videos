# Zoonomaly size comparison, part 2 (Short)
Needs `pip install skia-python numpy scipy`, `ffmpeg`, `libegl1`.
- `monsters.py`: hand-drawn silhouettes and heights (metres, estimates)
- `video.py`: camera, cards, captions. `python3 video.py OUTDIR 1.0 20` writes stills, `python3 video.py part K N out.mp4` renders a segment
- `audio.py`: synthesised music and effects, `python3 audio.py mix.wav`
- `build.sh OUT.mp4`: full build
