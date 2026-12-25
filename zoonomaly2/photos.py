"""Crops the in-game pictures for the cards out of public YouTube thumbnails into photos/ (not committed)."""
import io, os, urllib.request
from PIL import Image, ImageEnhance
# name: (video id, frame, x, y, width) in a 1000-wide space; aspect 520:292
CROP = {
    'SLIME': ('_DjowgOGWrg', 'maxresdefault', 95, 5, 235), 'MONSTER HIPPO': ('NPgjz5xnGkg', 'maxres3', 125, 122, 412), 'FROG ZOOKEEPER': ('SSfabqEZrmg', 'maxres3', 255, 62, 560),
    'MONSTER GORILLA': ('SSfabqEZrmg', 'maxresdefault', 262, 78, 200), 'GIGANTIC OCTOPUS': ('q_lDJhn_qIQ', 'maxresdefault', 812, 262, 184), 'HOOK': ('lM6GYGRnQeg', 'maxres3', 0, 0, 1000)}
os.makedirs('photos', exist_ok=True); cache = {}
for n, (v, f, x, y, w) in CROP.items():
    u = f'https://i.ytimg.com/vi/{v}/{f}.jpg'
    if u not in cache: cache[u] = Image.open(io.BytesIO(urllib.request.urlopen(u).read())).convert('RGB')
    im = cache[u]; k = im.width / 1000; h = w * 292 / 520
    im = im.crop([round(q * k) for q in (x, y, x + w, y + h)]).resize((1040, 584), Image.LANCZOS)
    if n == 'MONSTER GORILLA': im = ImageEnhance.Brightness(im).enhance(1.9)
    if n == 'HOOK': im = ImageEnhance.Brightness(im).enhance(2.2)
    ImageEnhance.Sharpness(im).enhance(1.5).save(f'photos/{n}.png')
