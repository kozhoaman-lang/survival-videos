// "Рыба" — 12 s vertical meme short (1080x1920, 30 fps). Flat 2D, thick outlines, big-head cats.
// node video.js            -> cats_silent.mp4
// node video.js 0.5,3,9.5  -> preview PNGs at those seconds
let sharp;
try { sharp = require('sharp'); } catch { sharp = require(process.env.SHARP_PATH || '/opt/npm-tools/node_modules/sharp'); }
const { spawn } = require('child_process');

const W = 1080, H = 1920, FPS = 30, DUR = 12;
const K = '#111111';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
const easeInOut = t => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const spring = t => { t = clamp(t); return 1 - Math.exp(-7 * t) * Math.cos(11 * t); };
const st = (w = 8) => `stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

// scene starts (cut every 1.2 s)
const S = [0, 1.2, 2.4, 3.6, 4.8, 6.0, 7.2, 8.4, 9.6, 10.8, 12];
// freeze frames: [start, end, stamp text, stamp colour]
const FREEZES = [[2.85, 3.6, '???', '#ffd400', 1450], [8.75, 9.6, 'NOOO', '#ff3b5c', 420], [11.35, 12.01, '???', '#ffd400', 1090]];
const frozenTime = t => { for (const f of FREEZES) if (t >= f[0] && t < f[1]) return f[0]; return t; };

const { box, sq, cat, fish, kitchen, table, tank } = require('./blocks');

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

// ---------------- scenes ----------------
const scenes = [
  // 1) HOOK: snap zoom on Ryzhik's face, fish in his eyes
  lt => cam(lt, 1.0, 1.4, lt < 0.35 ? 18 : 4,
    `<rect width="${W}" height="${H}" fill="#ffd98a"/>${speedLines(540, 820, 32, '#ffe9b5', 420)}
     ${cat({ kind: 'ryzhik', x: 540, y: 1700, s: 2.3, expr: 'shocked', look: [0, 0], armL: 30, armR: 30 })}
     `, 0, 0, 0.15),
  // 2) sneaking to the table
  lt => {
    const x = lerp(160, 520, lt / 1.2);
    return cam(lt, 1.0, 1.04, 0, `${kitchen()}${table()}${fish(820, 1112, 0.9, 0, 1, 0, Math.sin(lt * 8) * 6)}
      ${cat({ kind: 'ryzhik', x, y: 1580, s: 0.95, expr: 'sneaky', walk: lt * 9, armL: 70, armR: 70, bob: -Math.abs(Math.sin(lt * 9)) * 16, look: [10, 0], lean: 6 })}`);
  },
  // 3) the jump (freezes mid-air with ???)
  lt => {
    const u = clamp(lt / 0.75), x = lerp(520, 780, u), y = lerp(1580, 1140, u) - Math.sin(u * Math.PI) * 420;
    return cam(lt, 1.05, 1.15, 3, `${kitchen()}${table()}${fish(820, 1112, 0.9)}
      ${cat({ kind: 'ryzhik', x, y, s: 0.95, expr: 'happy', armL: 160, armR: 160, lean: 20 - u * 30, sq: 1 + Math.sin(u * Math.PI) * 0.12 })}
      ${motionLines(x - 140, y - 360, 3)}`);
  },
  // 4) grabs the fish — Pushok tumbles out of the fridge
  lt => {
    const open = easeOut(lt / 0.25), fall = easeOut((lt - 0.2) / 0.5);
    return cam(lt, 1.0, 1.03, lt > 0.2 && lt < 0.55 ? 16 : 2, `${kitchen(1500, open)}${table()}
      ${cat({ kind: 'ryzhik', x: 820, y: 1140, s: 0.85, expr: 'happy', armL: 120, armR: 120, look: [-12, 0] })}
      ${fish(820, 800, 0.8, -10)}
      ${cat({ kind: 'pushok', x: lerp(230, 330, fall), y: lerp(1160, 1580, fall), s: 0.95, expr: lt > 0.6 ? 'angry' : 'shocked', lean: lerp(-40, 0, fall), armL: 140, armR: 140, look: [12, 0] })}`);
  },
  // 5) zoom on Pushok's angry face
  lt => cam(lt, 1.0, 1.35, 14 * (1 - clamp(lt / 0.8)) + 3,
    `<rect width="${W}" height="${H}" fill="#ff5d5d"/>${speedLines(540, 820, 30, '#ff8a8a', 420, lt * 0.4)}
     ${cat({ kind: 'pushok', x: 540, y: 1700, s: 2.3, expr: 'angry', armL: 40, armR: 40, look: [0, 0] })}`, 0, 0, 0.18),
  // 6) tug of war
  lt => {
    const pull = Math.sin(lt * 14);
    return cam(lt, 1.0, 1.06, 10, `${kitchen()}
      ${cat({ kind: 'ryzhik', x: 820 + pull * 20, y: 1640, s: 0.85, expr: 'angry', armL: 95, armR: 95, face: -1, lean: -14 })}
      ${cat({ kind: 'pushok', x: 260 + pull * 20, y: 1640, s: 0.85, expr: 'angry', armL: 95, armR: 95, lean: 14 })}
      ${fish(540 + pull * 20, 1450, 1.0, 0, 1.6 + 0.35 * Math.abs(pull))}`);
  },
  // 7) fish slips and flies up, cats fall back
  lt => {
    const u = easeOut(lt / 0.8);
    return cam(lt, 1.06, 1.0, lt < 0.3 ? 14 : 3, `${kitchen()}
      ${cat({ kind: 'ryzhik', x: 860 + u * 60, y: 1640, s: 0.85, expr: 'shocked', armL: 130, armR: 130, face: -1, lean: -u * 50 })}
      ${cat({ kind: 'pushok', x: 220 - u * 60, y: 1640, s: 0.85, expr: 'shocked', armL: 130, armR: 130, lean: u * 50 })}
      ${fish(540, lerp(1450, -200, u), 1.0, lt * 900)}${motionLines(480, lerp(1650, 0, u) + 120, 3, 0)}
      ${[0, 1, 2].map(i => `<path d="M${490 + i * 50} ${lerp(1560, 100, u) + 60} l0 ${120 + i * 30}" ${st(9)} opacity="0.7"/>`).join('')}`);
  },
  // 8) both look up — NOOO freeze
  lt => cam(lt, 1.0, 1.2, lt < 0.35 ? 12 : 3,
    `<rect width="${W}" height="${H}" fill="#6a5cff"/>${speedLines(540, 300, 34, '#8a7dff', 300)}
     ${cat({ kind: 'pushok', x: 300, y: 1900, s: 1.45, expr: 'shocked', look: [6, -12], armL: 150, armR: 150 })}
     ${cat({ kind: 'ryzhik', x: 790, y: 1900, s: 1.45, expr: 'shocked', look: [-6, -12], armL: 150, armR: 150, face: -1 })}`, 0, 0, 0.3),
  // 9) lands in the fish bowl — alive!
  lt => {
    const u = clamp(lt / 0.35), fy = u < 1 ? lerp(-150, 1000, u) : 1000 + Math.sin(lt * 6) * 20;
    const fx = u < 1 ? 540 : 540 + Math.sin((lt - 0.35) * 4) * 90;
    const splash = u >= 1 && lt < 0.9 ? [...Array(7)].map((_, i) => {
      const a = -Math.PI * (0.15 + i * 0.12), k = (lt - 0.35) / 0.55;
      return box(540 + Math.cos(a) * 300 * k - 14, 880 + Math.sin(a) * 300 * k + k * k * 220, 28 * (1 - k) + 10, 28 * (1 - k) + 10, 20, '#4cc4ff', { shine: false, sw: 3 });
    }).join('') : '';
    return cam(lt, 1.0, 1.08, u >= 1 && lt < 0.6 ? 14 : 2, `<rect width="${W}" height="${H}" fill="#ffd166"/>
      ${box(40, 1320, 1000, 50, 120, '#e07a2c')}
      ${tank(250, 760, 560, 560, 160, 140 + Math.sin(lt * 10) * 8, fish(fx, fy, 1.1, u < 1 ? 90 : 0, 1, 0, Math.sin(lt * 20) * 10))}
      ${splash}`);
  },
  // 10) absurd ending: fish in shades, cats' jaws hit the floor
  lt => {
    const g = easeOut((lt - 0.1) / 0.35), jaw = easeOut((lt - 0.3) / 0.25) * 330;
    return cam(lt, 1.12, 1.0, 2, `<rect width="${W}" height="${H}" fill="#ff5ccd"/>${speedLines(540, 700, 34, '#ff8be0', 260, 0.1)}
      ${tank(320, 470, 400, 420, 120, 90, fish(500, 690, 1.25, 0, 1, g))}
      ${cat({ kind: 'pushok', x: 250, y: 1880, s: 1.2, expr: 'shocked', jaw, look: [10, -6], armL: 20, armR: 20 })}
      ${cat({ kind: 'ryzhik', x: 830, y: 1880, s: 1.2, expr: 'shocked', jaw, look: [-10, -6], armL: 20, armR: 20, face: -1 })}`, 0, 0, 0.25);
  },
];

// one word per beat: [t0, t1, word, colorIndex]
const WORDS = [
  [0.05, 1.2, 'РЫБА?!', 0, 1580], [1.25, 2.4, 'ТИХО...', 1, 960], [2.45, 3.6, 'ПРЫЖОК', 2, 960], [3.65, 4.8, 'ПУШОК?!', 3, 960],
  [4.85, 6.0, 'МОЯ!', 4, 1580], [6.05, 7.2, 'ТЯНИ!', 0, 960], [7.25, 8.4, 'ОЙ', 2, 960], [8.45, 9.6, 'ВЕРНИСЬ', 1, 900],
  [9.65, 10.8, 'ЖИВАЯ?!', 3, 1580], [10.85, 11.35, 'ЧТО', 4, 1090],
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
  const out = 'cats_silent.mp4';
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
