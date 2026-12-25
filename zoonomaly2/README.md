# Zoonomaly size comparison, part 2 (Short)
Needs `pip install skia-python numpy scipy`, `ffmpeg`, `libegl1`.
- `cutouts_1_segment.py`, `cutouts_2_silhouettes.py`: cut the monsters out of public game frames, make silhouettes and card pictures (needs `rembg[cpu]`)
- `photos.py`: card pictures cropped straight from frames
- `monsters.py`: names, heights (metres, estimates) and the human figure
- `video.py`: camera, cards, captions. `python3 video.py OUTDIR 1.0 20` writes stills, `python3 video.py part K N out.mp4` renders a segment
- `audio.py`: synthesised music and effects, `python3 audio.py mix.wav`
- `build.sh OUT.mp4`: full build
