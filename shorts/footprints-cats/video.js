// "Следы" (cube-cat remake) — 10 s vertical meme short (1080x1920, 30 fps). Flat 2D, thick outlines, big-head cats.
// node video.js            -> footprints_cats_silent.mp4
// node video.js 0.5,3,9.5  -> preview PNGs at those seconds
let sharp;
try { sharp = require('sharp'); } catch { sharp = require(process.env.SHARP_PATH || '/opt/npm-tools/node_modules/sharp'); }
const { spawn } = require('child_process');

const W = 1080, H = 1920, FPS = 30, DUR = 10;
const K = '#111111';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
const easeInOut = t => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const spring = t => { t = clamp(t); return 1 - Math.exp(-7 * t) * Math.cos(11 * t); };
const st = (w = 8) => `stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

// scene starts (cut every 1.2 s)
const S = [0, 1.1, 2.2, 3.4, 4.5, 5.6, 6.7, 7.8, 8.9, 10];
// freeze frames: [start, end, stamp text, stamp colour]
const FREEZES = [[3.85, 4.5, '???', '#ffd400', 420], [8.2, 8.9, 'NOOO', '#ff3b5c', 420], [9.45, 10.01, '???', '#ffd400', 380]];
const frozenTime = t => { for (const f of FREEZES) if (t >= f[0] && t < f[1]) return f[0]; return t; };

const { box, sq, cat, fish, kitchen, table, tank } = require('../cats/blocks');

// ---------------- camera / UI ----------------
function cam(lt, z0, z1, shake, inner, dx = 0, dy = 0, zoomT = 1.2) {
  const z = lerp(z0, z1, easeOut(lt / zoomT));
  const sx = Math.sin(lt * 61) * shake + Math.sin(lt * 1.9) * 8 + dx, sy = Math.cos(lt * 53) * shake * 0.8 + Math.cos(lt * 1.4) * 6 + dy;
  const rot = Math.sin(lt * 47) * shake * 0.08 + Math.sin(lt * 1.2) * 0.5;
  return `<g transform="translate(${W / 2 + sx} ${H / 2 + sy}) rotate(${rot}) scale(${z}) translate(${-W / 2} ${-H / 2})">${inner}</g>`;
}
const COLORS = ['#ffd400', '#3de0ff', '#ff5ccd', '#7dff4d', '#ff8a1f', '#ffffff'];
function word(t, t0, t1, text, ci, y) {
  if (t < t0 || t >= t1) return '';
  const k = spring((t - t0) / 0.25);
  const fs = Math.min(190, 960 / (text.length * 0.82));
  const tx = extra => `<text x="${W / 2}" y="${y}" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="${fs.toFixed(0)}" letter-spacing="3" ${extra}>${text}</text>`;
  return `<g transform="translate(${W / 2} ${y - fs * 0.35}) scale(${(0.4 + 0.6 * k).toFixed(3)}) rotate(${(1 - k) * -8}) translate(${-W / 2} ${-(y - fs * 0.35)})">
    ${tx(`fill="#000" stroke="#000" stroke-width="${(fs * 0.22).toFixed(0)}" stroke-linejoin="round" transform="translate(0 10)" opacity="0.5"`)}
    ${tx(`fill="#000" stroke="#000" stroke-width="${(fs * 0.18).toFixed(0)}" stroke-linejoin="round"`)}
    ${tx(`fill="${COLORS[ci % COLORS.length]}"`)}</g>`;
}
function stamp(t, f) {
  if (t < f[0] || t >= f[1]) return '';
  const k = spring((t - f[0]) / 0.22), fs = 260;
  return `<g transform="translate(${W / 2} ${f[4]}) rotate(-8) scale(${(2.2 - 1.2 * k).toFixed(3)})" opacity="${clamp((t - f[0]) / 0.06)}">
    <text x="0" y="${fs * 0.35}" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="${fs}" fill="#000" stroke="#000" stroke-width="54" stroke-linejoin="round">${f[2]}</text>
    <text x="0" y="${fs * 0.35}" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="${fs}" fill="${f[3]}" stroke="#fff" stroke-width="8" stroke-linejoin="round" paint-order="stroke">${f[2]}</text></g>`;
}
function speedLines(cx, cy, n, color, r0, rot = 0) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rot, w = 0.05 + (i % 3) * 0.02;
    s += `<polygon points="${cx + Math.cos(a) * 2400},${cy + Math.sin(a) * 2400} ${cx + Math.cos(a - w) * r0},${cy + Math.sin(a - w) * r0} ${cx + Math.cos(a + w) * r0},${cy + Math.sin(a + w) * r0}" fill="${color}"/>`;
  }
  return s;
}
const motionLines = (x, y, n = 3, dir = -1) => [...Array(n)].map((_, i) => `<path d="M${x} ${y + i * 50} l${dir * (100 + i * 30)} 0" ${st(9)} opacity="0.75"/>`).join('');

// ---------------- winter world, all blocks ----------------
const EDGE = '#1b1b1f';
function cloud(x, y, s) {
  return `<g transform="translate(${x} ${y}) scale(${s})">${box(-80, -30, 160, 60, 60, '#ffffff', { shine: false })}${box(-40, -70, 90, 50, 50, '#ffffff', { shine: false })}</g>`;
}
function snowBg(hz = 1400) {
  let tiles = '';
  for (let j = 0; j < Math.ceil((H - hz) / 90) + 1; j++)
    for (let i = -2; i < 10; i++)
      tiles += `<polygon points="${i * 140 + j * 40},${hz + j * 90} ${i * 140 + 140 + j * 40},${hz + j * 90} ${i * 140 + 180 + j * 40},${hz + j * 90 + 90} ${i * 140 + 40 + j * 40},${hz + j * 90 + 90}" fill="${(i + j) % 2 ? '#e4f4ff' : '#ffffff'}" stroke="#b7dcf5" stroke-width="4"/>`;
  return `<rect width="${W}" height="${H}" fill="#7fd0ff"/><rect y="${hz - 520}" width="${W}" height="520" fill="#b6e6ff"/>
    ${cloud(220, 260, 1.2)}${cloud(820, 420, 0.9)}
    ${box(-40, hz - 200, 420, 200, 120, '#d6efff', { shine: false })}${box(560, hz - 260, 560, 260, 120, '#c9e8ff', { shine: false })}
    <rect y="${hz}" width="${W}" height="${H - hz}" fill="#ffffff"/>${tiles}`;
}
function vtree(x, y, s = 1) {
  const tier = (w, h, d, yy, col) => box(-w / 2, yy - h, w, h, d, col) + box(-w / 2 - 6, yy - h - 18, w + 12, 22, d, '#ffffff', { shine: false });
  return `<g transform="translate(${x} ${y}) scale(${s})">${box(-22, -90, 44, 90, 44, '#8a5a2b')}
    ${tier(230, 100, 120, -86, '#1fae56')}${tier(170, 96, 100, -190, '#26c364')}${tier(108, 84, 80, -290, '#33d474')}</g>`;
}
function flakes(t, n = 90, wind = 260, seed = 1, size = 1) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const r1 = ((i * 9301 + 49297 * seed) % 233280) / 233280, r2 = ((i * 4271 + 1237 * seed) % 1000) / 1000, r3 = ((i * 7919) % 997) / 997;
    const yy = ((r1 * (H + 200) + t * (280 + r2 * 380)) % (H + 200)) - 100;
    const xx = (((r3 * (W + 400) + t * wind * (0.6 + r2)) % (W + 400)) + W + 400) % (W + 400) - 200;
    const z = (8 + r2 * 10) * size;
    out += `<rect x="${xx.toFixed(1)}" y="${yy.toFixed(1)}" width="${z.toFixed(1)}" height="${z.toFixed(1)}" fill="#fff" stroke="#9fd3f5" stroke-width="2"/>`;
  }
  return out;
}
// blocky paw print (pad + 4 toes). mode 'print' = dent in snow, 'sole' = the cat's own paw pads
function paw(x, y, s = 1, rot = 0, sy = 1, mode = 'print') {
  const sole = mode === 'sole';
  const f = sole ? '#ff8fb0' : '#a9d3f2', e = sole ? EDGE : '#5f97c6', w = sole ? 6 : 5;
  const r = (xx, yy, ww, hh) => `<rect x="${xx}" y="${yy}" width="${ww}" height="${hh}" fill="${f}" stroke="${e}" stroke-width="${w}"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s} ${s * sy}) rotate(${rot})">
    ${r(-36, -6, 72, 56)}${r(-14, 12, 28, 18).replace(f, sole ? '#ffd400' : '#7fb6e2')}
    ${r(-62, -48, 24, 28)}${r(-28, -70, 24, 28)}${r(6, -70, 24, 28)}${r(40, -48, 24, 28)}</g>`;
}
function snowman(x, y, s, wave) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    ${box(-110, -200, 220, 200, 150, '#ffffff')}${box(-80, -360, 160, 160, 120, '#ffffff')}${box(-60, -480, 120, 120, 100, '#ffffff')}
    ${box(-66, -450, 56, 26, 20, EDGE, { shine: false })}${box(10, -450, 56, 26, 20, EDGE, { shine: false })}${sq(-12, -440, 24, 8, EDGE)}
    ${box(-8, -416, 70, 22, 22, '#ff8a1c')}
    ${sq(-30, -386, 12, 12, EDGE)}${sq(-10, -380, 12, 12, EDGE)}${sq(10, -380, 12, 12, EDGE)}${sq(30, -386, 12, 12, EDGE)}
    ${sq(-10, -320, 20, 20, EDGE)}${sq(-10, -270, 20, 20, EDGE)}
    ${box(-70, -500, 140, 24, 110, '#ff2d4a')}${box(-46, -580, 92, 82, 80, '#ff2d4a')}
    <g transform="translate(78 -300) rotate(${-40 - wave * 35})">${box(-10, -150, 20, 150, 20, '#8a5a2b')}${box(-26, -170, 20, 40, 20, '#8a5a2b')}</g>
    <g transform="translate(-78 -300) rotate(30)">${box(-10, -130, 20, 130, 20, '#8a5a2b')}</g></g>`;
}
const blizzard = a => `<rect width="${W}" height="${H}" fill="#ffffff" opacity="${a}"/>`;
const cubePuff = (x, y, k, s = 1) => k <= 0 || k >= 1 ? '' : [-1, 0, 1].map(d =>
  box(x + d * 50 * s * (0.5 + k) - 14 * s, y - 30 * s * k - 14 * s, 28 * s * (1.2 - k), 28 * s * (1.2 - k), 20 * s, '#ffffff', { shine: false, sw: 3 })).join('');
const sparkle = (x, y, k) => box(x - 14, y - 14, 28 * (1 - k) + 6, 28 * (1 - k) + 6, 16, '#ffd400', { shine: false, sw: 3 });

// ---------------- scenes ----------------
const scenes = [
  // 1) HOOK: snap zoom on the shocked cube cat staring at paw prints
  lt => cam(lt, 1.0, 1.22, lt < 0.3 ? 18 : 4, `${snowBg(1250)}${vtree(110, 1240, 1.4)}${vtree(990, 1220, 1.2)}
    ${cat({ kind: 'ryzhik', x: 540, y: 1660, s: 2.2, expr: 'shocked', look: [0, 16], armL: 30, armR: 30 })}
    ${box(-40, 1480, 1160, 500, 120, '#ffffff', { shine: false })}
    ${paw(300, 1560, 1.9, -10, 0.55)}${paw(760, 1640, 1.9, 12, 0.55)}${paw(430, 1740, 1.9, -8, 0.55)}
    ${flakes(lt + 3, 50, 120, 2, 1.3)}`, 0, 0, 0.15),
  // 2) lost in the blizzard (wide), leaving its own prints behind
  lt => {
    const hx = lerp(140, 760, lt / 1.1), walk = lt * 13;
    let prints = '';
    for (let px = hx - 90, i = 0; px > -80; px -= 80, i++) prints += paw(px, 1800 + (i % 2 ? 18 : -14), 0.75, 90, 0.5);
    return cam(lt, 1.06, 1.0, 3, `${snowBg(1500)}${vtree(90, 1520, 1.0)}${vtree(360, 1470, 0.8)}${vtree(660, 1490, 0.9)}${vtree(960, 1520, 1.1)}
      ${prints}
      ${cat({ kind: 'ryzhik', x: hx + Math.sin(lt * 60) * 4, y: 1820, s: 0.85, expr: 'neutral', walk, armL: 20 + Math.sin(walk) * 14, armR: 20 - Math.sin(walk) * 14, bob: -Math.abs(Math.sin(walk)) * 10, look: [10, 4] })}
      ${vtree(-70, 2080, 1.5)}${vtree(1150, 2100, 1.6)}${blizzard(0.22)}${flakes(lt, 150, 520, 3, 1)}`, lerp(30, -30, lt / 1.1));
  },
  // 3) sad close-up, a snow pile of cubes grows on its head
  lt => {
    const pile = [0.15, 0.4, 0.65].map((t0, i) => lt < t0 ? '' :
      box([-110, 10, -50][i], -560 - [0, 0, 60][i] - (1 - easeOut((lt - t0) / 0.15)) * 300, [110, 110, 110][i], 60, 120, '#ffffff')).join('');
    return cam(lt, 1.0, 1.12, 2, `${snowBg(1300)}${vtree(120, 1260, 1.2)}${vtree(960, 1240, 1.1)}${blizzard(0.3)}
      ${cat({ kind: 'ryzhik', x: 540 + Math.sin(lt * 70) * 5, y: 1780, s: 2.0, expr: 'sad', look: [0, 8], armL: 10, armR: 10, tear: (lt * 140) % 90 })}
      <g transform="translate(${540 + Math.sin(lt * 70) * 5} 1780) scale(2.0)">${pile}</g>
      ${flakes(lt + 5, 90, 380, 4, 1.4)}`);
  },
  // 4) spots prints crossing in front -> ??? freeze
  lt => {
    const sh = lt > 0.25;
    let prints = '';
    for (let i = 0; i < 11; i++) {
      const u = i / 10;
      prints += paw(lerp(-40, 1120, u), lerp(1880, 1600, u) + (i % 2 ? 22 : -22), lerp(1.3, 0.75, u), 74, 0.5);
    }
    return cam(lt, sh ? 1.12 : 1.0, sh ? 1.2 : 1.03, sh && lt < 0.45 ? 14 : 2, `${snowBg(1450)}${vtree(780, 1460, 1.0)}${vtree(1010, 1500, 1.2)}${vtree(80, 1450, 0.9)}
      ${cat({ kind: 'ryzhik', x: 320, y: 1740, s: 1.0, expr: sh ? 'shocked' : 'neutral', look: [16, 20], armL: sh ? 60 : 12, armR: sh ? 60 : 12 })}
      ${prints}${flakes(lt, 70, 260, 5, 1)}`, 0, 0, 0.12);
  },
  // 5) joy jump
  lt => {
    const j = Math.max(0, Math.sin(lt * Math.PI * 2.6));
    const sp = [0, 1, 2, 3, 4, 5].map(i => { const k = (lt * 1.6 + i * 0.17) % 1, a = i * 1.05; return sparkle(540 + Math.cos(a) * (260 + k * 120), 1200 + Math.sin(a) * (240 + k * 100), k); }).join('');
    return cam(lt, 1.0, 1.08, j > 0.9 ? 6 : 2, `${snowBg(1450)}${vtree(140, 1470, 1.0)}${vtree(950, 1480, 1.1)}
      ${cat({ kind: 'ryzhik', x: 540, y: 1760, s: 1.0, expr: 'happy', armL: 150, armR: 150, bob: -j * 160, sq: 1 + j * 0.08 })}
      ${cubePuff(540, 1760, j < 0.15 ? (lt * 2.6) % 1 : 0, 1.2)}${sp}${flakes(lt, 60, 220, 6, 1)}`);
  },
  // 6) runs along the prints round the big tree
  lt => {
    const u = lt / 1.1, hx = lerp(-80, 880, u), walk = lt * 34;
    let ring = '';
    for (let i = 0; i < 16; i++) {
      const a = Math.PI * 0.95 - (i / 15) * Math.PI * 1.2;
      ring += paw(560 + Math.cos(a) * 470, 1760 - Math.sin(a) * 150 + 40, 0.8, 90 - (i / 15) * 60, 0.5);
    }
    return cam(lt, 1.0, 1.06, 6, `${snowBg(1460)}${vtree(170, 1450, 0.8)}${vtree(930, 1440, 0.9)}${vtree(560, 1690, 1.6)}
      ${ring}
      ${cat({ kind: 'ryzhik', x: hx, y: 1860, s: 0.85, expr: 'happy', walk, armL: 50 + Math.sin(walk) * 40, armR: 50 - Math.sin(walk) * 40, lean: 12, bob: -Math.abs(Math.sin(walk)) * 22, look: [12, 4] })}
      ${motionLines(hx - 150, 1500, 3)}${cubePuff(hx - 60, 1860, (lt * 3) % 1, 0.8)}${flakes(lt, 70, 300, 7, 1)}`, lerp(60, -60, u));
  },
  // 7) the paw lands in the print — perfect match
  lt => {
    const k = easeOut(lt / 0.45), landed = lt > 0.45;
    const px = lerp(780, 540, k), py = lerp(-200, 980, k), rot = lerp(30, 0, k);
    const shake = landed && lt < 0.7 ? Math.sin(lt * 90) * 16 * (0.7 - lt) / 0.25 : 0;
    const ring = landed && lt < 0.85 ? `<rect x="${540 - 170 * (1 + (lt - 0.45) * 1.5)}" y="${960 - 170 * (1 + (lt - 0.45) * 1.5)}" width="${340 * (1 + (lt - 0.45) * 1.5)}" height="${340 * (1 + (lt - 0.45) * 1.5)}" fill="none" stroke="#2ee66b" stroke-width="${16 * (1 - (lt - 0.45) / 0.4)}"/>` : '';
    return cam(lt, 1.1, 1.0, 0, `${snowBg(-10)}
      ${paw(540, 980, 4.4, 0, 1, 'print')}
      <g transform="translate(${px} ${py}) rotate(${rot})" opacity="${landed ? 0.5 : 1}">
        ${landed ? '' : box(-150, -1190, 300, 1010, 120, '#ff8a1c')}
        ${box(-230, -190, 460, 390, 60, '#ff8a1c')}
        ${paw(0, 0, 4.4, 0, 1, 'sole')}</g>
      ${ring}${cubePuff(540, 1180, landed ? (lt - 0.45) / 0.45 : 0, 3)}${flakes(lt, 30, 120, 8, 1.6)}`, shake, shake * 0.5);
  },
  // 8) snap zoom on the face — NOOO freeze
  lt => cam(lt, 1.0, 1.35, lt < 0.4 ? 16 : 4, `<rect width="${W}" height="${H}" fill="#ff3b5c"/>${speedLines(540, 840, 32, '#ff7a8f', 420, lt * 0.5)}
    ${cat({ kind: 'ryzhik', x: 540, y: 1760, s: 2.3, expr: 'shocked', look: [0, -4], armL: 160, armR: 160 })}
    ${flakes(lt + 9, 30, 100, 9, 1.6)}`, 0, 0, 0.15),
  // 9) absurd ending: the prints make a perfect circle, a snowman in shades waves
  lt => {
    let ring = '';
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      ring += paw(540 + Math.cos(a) * 430, 1240 + Math.sin(a) * 300, 0.75, (a * 180 / Math.PI) + 180, 0.55);
    }
    return cam(lt, 1.15, 1.0, 2, `${snowBg(420)}${vtree(80, 520, 0.7)}${vtree(990, 540, 0.8)}${ring}
      ${snowman(540, 1260, 1.05, Math.sin(lt * 14))}
      ${cat({ kind: 'ryzhik', x: 300, y: 1640, s: 0.72, expr: 'shocked', look: [14, -10], armL: 120, armR: 120, jaw: easeOut((lt - 0.15) / 0.25) * 200 })}
      ${flakes(lt, 60, 160, 10, 1)}`, 0, 0, 0.3);
  },
];

// one word per beat: [t0, t1, word, colorIndex, y]
const WORDS = [
  [0.05, 1.1, 'ЧЬИ?!', 0, 1330], [1.15, 2.2, 'МЕТЕЛЬ', 1, 960], [2.25, 3.4, 'ЗАБЛУДИЛСЯ', 2, 1520],
  [3.45, 4.5, 'СЛЕДЫ?!', 3, 960], [4.55, 5.6, 'УРА!', 4, 960], [5.65, 6.7, 'БЕГУ', 0, 900],
  [6.75, 7.8, 'СТОП...', 2, 1540], [7.85, 8.9, 'МОИ?!', 3, 1580], [8.95, 9.45, 'ОПЯТЬ?!', 4, 380],
];

function frame(t) {
  const ft = frozenTime(t);
  let i = 0;
  while (i < S.length - 2 && ft >= S[i + 1]) i++;
  const body = scenes[i](ft - S[i]);
  const words = WORDS.map(w => word(ft, w[0], w[1], w[2], w[3], w[4])).join('');
  const stamps = FREEZES.map(f => stamp(t, f)).join('');
  const flash = FREEZES.map(f => t >= f[0] && t < f[0] + 0.1 ? `<rect width="${W}" height="${H}" fill="#fff" opacity="${(1 - (t - f[0]) / 0.1).toFixed(2)}"/>` : '').join('');
  const frozen = FREEZES.some(f => t >= f[0] && t < f[1]);
  const tint = frozen ? `<rect width="${W}" height="${H}" fill="#000" opacity="0.12"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}${tint}${words}${stamps}${flash}</svg>`;
}

(async () => {
  const arg = process.argv[2];
  if (arg) {
    for (const s of arg.split(',').map(Number)) await sharp(Buffer.from(frame(s))).png().toFile(`prev_${s}.png`);
    return;
  }
  const out = 'footprints_cats_silent.mp4';
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'ignore', 'inherit'] });
  for (let f = 0; f < DUR * FPS; f++) {
    const buf = await sharp(Buffer.from(frame(f / FPS))).removeAlpha().raw().toBuffer();
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  console.log('done', out);
})();
