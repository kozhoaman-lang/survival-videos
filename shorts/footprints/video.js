// "Следы" — 10 s vertical short (1080x1920, 30 fps). Flat 2D, thick black outlines, big-head hero.
// node video.js            -> footprints_silent.mp4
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

const P = {
  sky: '#8fd6ff', skyLow: '#c9ecff', hill: '#d9f0ff', snow: '#f4fbff', snowShade: '#d3e9f8',
  tree: '#2fbf71', treeDark: '#1e9a57', trunk: '#8a5a3c',
  skin: '#f6bf96', nose: '#ef8a6c', cheek: '#ff8f8f',
  hat: '#ffcf33', hatBand: '#f2a900', jacket: '#e8453c', jacketDark: '#c23129',
  scarf: '#22c3b5', pants: '#3a55b4', boot: '#7a4a2c', bootDark: '#3b2414', pack: '#7bc043',
  yellow: '#ffd400',
};

// ---------------- hero (identical in every scene) ----------------
// feet at (x,y); s = scale; expr: neutral|worried|happy|shocked
function hero(o) {
  const { x, y, s = 1, expr = 'neutral', armL = 12, armR = 12, walk = 0, face = 1, lean = 0, bob = 0, look = [0, 0], blink = false } = o;
  const ls = Math.sin(walk) * 24;
  const leg = (dx, rot) => `<g transform="rotate(${rot} ${dx} -112)">
      <rect x="${dx - 21}" y="-122" width="42" height="104" rx="14" fill="${P.pants}" ${st()}/>
      <rect x="${dx - 30}" y="-34" width="62" height="34" rx="14" fill="${P.boot}" ${st()}/></g>`;
  const arm = (side, ang) => `<g transform="translate(${side * 66} -238) rotate(${side === 1 ? -ang : ang})">
      <rect x="-18" y="-12" width="36" height="122" rx="18" fill="${P.jacket}" ${st()}/>
      <circle cx="0" cy="118" r="25" fill="${P.scarf}" ${st()}/></g>`;
  const ex = { neutral: [26, 30], worried: [26, 30], happy: [26, 28], shocked: [34, 40] }[expr];
  const pr = expr === 'shocked' ? 9 : 13;
  const eye = side => blink && expr !== 'shocked'
    ? `<path d="M${side * 44 - 22} -385 q22 10 44 0" fill="none" ${st(7)}/>`
    : `<ellipse cx="${side * 44}" cy="-385" rx="${ex[0]}" ry="${ex[1]}" fill="#fff" ${st(7)}/>
       <circle cx="${side * 44 + look[0]}" cy="${-385 + look[1]}" r="${pr}" fill="${K}"/>
       <circle cx="${side * 44 + look[0] + 4}" cy="${-389 + look[1]}" r="4" fill="#fff"/>`;
  const brows = {
    neutral: ['M-70 -428 L-22 -428', 'M22 -428 L70 -428'],
    worried: ['M-70 -420 L-22 -436', 'M22 -436 L70 -420'],
    happy: ['M-70 -432 Q-46 -446 -22 -432', 'M22 -432 Q46 -446 70 -432'],
    shocked: ['M-72 -446 Q-46 -462 -20 -446', 'M20 -446 Q46 -462 72 -446'],
  }[expr];
  const mouth = {
    neutral: `<path d="M-20 -312 L20 -312" fill="none" ${st(8)}/>`,
    worried: `<path d="M-26 -306 q13 -14 26 0 q13 14 26 0" fill="none" ${st(7)}/>`,
    happy: `<path d="M-44 -326 Q0 -322 44 -326 Q40 -276 0 -274 Q-40 -276 -44 -326 Z" fill="#7a1f1f" ${st(7)}/><path d="M-20 -290 Q0 -304 20 -290 Q12 -278 0 -277 Q-12 -278 -20 -290Z" fill="#ff6b6b"/>`,
    shocked: `<ellipse cx="0" cy="-298" rx="26" ry="34" fill="#7a1f1f" ${st(7)}/>`,
  }[expr];
  const sweat = expr === 'shocked' ? `<path d="M108 -440 q14 24 0 34 q-14 -10 0 -34z" fill="#7fd3ff" ${st(5)}/>` : '';
  return `<g transform="translate(${x} ${y + bob}) scale(${s * face} ${s}) rotate(${lean})">
    <ellipse cx="0" cy="4" rx="90" ry="16" fill="#000" opacity="0.18"/>
    ${leg(-34, ls)}${leg(34, -ls)}
    <rect x="-94" y="-262" width="188" height="132" rx="32" fill="${P.pack}" ${st()}/>
    ${arm(-1, armL)}
    <rect x="-74" y="-276" width="148" height="172" rx="52" fill="${P.jacket}" ${st()}/>
    <path d="M0 -262 L0 -112" ${st(6)}/>
    <path d="M-52 -262 L-46 -150 M52 -262 L46 -150" stroke="#4d7a2a" stroke-width="12" stroke-linecap="round"/>
    <rect x="-80" y="-298" width="160" height="44" rx="22" fill="${P.scarf}" ${st()}/>
    <rect x="30" y="-270" width="34" height="74" rx="12" fill="${P.scarf}" ${st()}/>
    <circle cx="0" cy="-392" r="126" fill="${P.skin}" ${st(9)}/>
    <path d="M-130 -414 C-130 -568 130 -568 130 -414 Z" fill="${P.hat}" ${st(9)}/>
    <rect x="-138" y="-452" width="276" height="50" rx="24" fill="${P.hatBand}" ${st(9)}/>
    <circle cx="0" cy="-548" r="32" fill="${P.hat}" ${st(9)}/>
    <circle cx="-78" cy="-332" r="17" fill="${P.cheek}" opacity="0.55"/><circle cx="78" cy="-332" r="17" fill="${P.cheek}" opacity="0.55"/>
    ${eye(-1)}${eye(1)}
    <path d="${brows[0]}" fill="none" ${st(10)}/><path d="${brows[1]}" fill="none" ${st(10)}/>
    <ellipse cx="0" cy="-346" rx="18" ry="14" fill="${P.nose}" ${st(6)}/>
    ${mouth}${sweat}
    ${arm(1, armR)}
  </g>`;
}

// ---------------- footprint / boot sole (same tread pattern = the twist) ----------------
const SOLE = 'M0 -62 C30 -62 38 -40 36 -14 C34 10 24 18 24 30 C24 50 18 62 0 62 C-18 62 -24 50 -24 30 C-24 18 -34 10 -36 -14 C-38 -40 -30 -62 0 -62 Z';
const TREAD = 'M-24 -38 L0 -26 L24 -38 M-26 -16 L0 -4 L26 -16 M-23 6 L0 18 L23 6 M-12 34 L12 34';
function fp(x, y, s, rot = 0, sy = 1, mode = 'print', a = 1) {
  const sole = mode === 'sole';
  return `<g transform="translate(${x} ${y}) scale(${s} ${s * sy}) rotate(${rot})" opacity="${a}">
    <path d="${SOLE}" fill="${sole ? P.boot : '#c4def3'}" stroke="${sole ? K : '#6f9cc4'}" stroke-width="${sole ? 6 : 4}" stroke-linejoin="round"/>
    <path d="${TREAD}" fill="none" stroke="${sole ? P.bootDark : '#7ea9cf'}" stroke-width="${sole ? 6 : 5}" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M0 40 l3 6 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1z" fill="${sole ? P.yellow : '#7ea9cf'}" stroke="${sole ? K : 'none'}" stroke-width="2"/>
  </g>`;
}

// ---------------- world pieces ----------------
function tree(x, y, s = 1) {
  const tier = (w, top, bot) => `<polygon points="0,${top} ${w},${bot} ${-w},${bot}" fill="${P.tree}" ${st(8 / s)}/>
    <polygon points="0,${top} ${w * 0.42},${top + (bot - top) * 0.42} ${w * 0.2},${top + (bot - top) * 0.34} 0,${top + (bot - top) * 0.46} ${-w * 0.2},${top + (bot - top) * 0.34} ${-w * 0.42},${top + (bot - top) * 0.42}" fill="#fff" ${st(5 / s)}/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <rect x="-18" y="-60" width="36" height="66" fill="${P.trunk}" ${st(8 / s)}/>
    ${tier(120, -230, -40)}${tier(96, -340, -160)}${tier(70, -430, -270)}
  </g>`;
}
function sky() {
  return `<rect width="${W}" height="${H}" fill="${P.sky}"/>
    <rect y="700" width="${W}" height="${H - 700}" fill="${P.skyLow}"/>`;
}
function hills(y) {
  return `<path d="M-50 ${y} Q200 ${y - 160} 420 ${y - 40} Q640 ${y - 200} 860 ${y - 60} Q1000 ${y - 120} 1150 ${y - 30} L1150 ${H} L-50 ${H} Z" fill="${P.hill}" ${st(6)}/>`;
}
function ground(y) {
  return `<path d="M-50 ${y} Q270 ${y - 40} 540 ${y} Q810 ${y + 40} 1150 ${y - 10} L1150 ${H + 50} L-50 ${H + 50} Z" fill="${P.snow}" ${st(8)}/>`;
}
// blizzard: deterministic flakes
function snowfall(t, n = 110, wind = 260, seed = 1, size = 1) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const r1 = ((i * 9301 + 49297 * seed) % 233280) / 233280, r2 = ((i * 4271 + 1237 * seed) % 1000) / 1000, r3 = ((i * 7919) % 997) / 997;
    const sp = 260 + r2 * 380;
    const yy = ((r1 * (H + 200) + t * sp) % (H + 200)) - 100;
    const xx = (((r3 * (W + 400) + t * wind * (0.6 + r2)) % (W + 400)) + W + 400) % (W + 400) - 200 + Math.sin(t * 2 + i) * 14;
    out += `<circle cx="${xx.toFixed(1)}" cy="${yy.toFixed(1)}" r="${((4 + r2 * 7) * size).toFixed(1)}" fill="#fff" opacity="${(0.65 + r1 * 0.35).toFixed(2)}"/>`;
  }
  return out;
}
const puff = (x, y, k, s = 1) => k <= 0 || k >= 1 ? '' : [-1, 0, 1].map(d =>
  `<circle cx="${x + d * 40 * s * (0.5 + k)}" cy="${y - 18 * s * k}" r="${(16 + 26 * k) * s}" fill="#fff" opacity="${(1 - k).toFixed(2)}" ${st(4)}/>`).join('');

// camera: subtle zoom + sway around frame centre
function cam(lt, dur, z0, z1, amp = 1, inner, dx = 0, dy = 0) {
  const k = clamp(lt / dur);
  const z = lerp(z0, z1, easeInOut(k));
  const sx = Math.sin(lt * 1.7) * 10 * amp + dx, sy = Math.cos(lt * 1.3) * 7 * amp + dy, rot = Math.sin(lt * 1.1) * 0.6 * amp;
  return `<g transform="translate(${W / 2 + sx} ${H / 2 + sy}) rotate(${rot}) scale(${z}) translate(${-W / 2} ${-H / 2})">${inner}</g>`;
}

// ---------------- subtitles: 1–2 words, bold white + black outline, key word yellow ----------------
function sub(t, t0, t1, words) {
  if (t < t0 || t >= t1) return '';
  const k = spring((t - t0) / 0.35);
  const chars = words.reduce((n, w) => n + w[0].length, 0) + words.length - 1;
  const fs = Math.min(125, 900 / (chars * 0.8));
  const y = 1180;
  const tsp = words.map((w, i) => `<tspan fill="${w[1] ? P.yellow : '#fff'}">${(i ? ' ' : '') + w[0]}</tspan>`).join('');
  const tx = (extra) => `<text x="${W / 2}" y="${y}" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="${fs.toFixed(0)}" letter-spacing="2" xml:space="preserve" ${extra}>`;
  return `<g transform="translate(${W / 2} ${y - fs * 0.35}) scale(${(0.6 + 0.4 * k).toFixed(3)}) translate(${-W / 2} ${-(y - fs * 0.35)})" opacity="${clamp((t - t0) / 0.08).toFixed(2)}">
    ${tx(`fill="#000" stroke="#000" stroke-width="${(fs * 0.2).toFixed(0)}" stroke-linejoin="round" transform="translate(0 8)" opacity="0.5"`)}${words.map((w, i) => (i ? ' ' : '') + w[0]).join('')}</text>
    ${tx(`fill="#000" stroke="#000" stroke-width="${(fs * 0.17).toFixed(0)}" stroke-linejoin="round"`)}${words.map((w, i) => (i ? ' ' : '') + w[0]).join('')}</text>
    ${tx('')}${tsp}</text></g>`;
}

// ---------------- scenes ----------------
const S = [0, 2.0, 4.3, 6.5, 8.3, 9.0, 10];
const FREEZE = 9.25;

function speedLines(cx, cy, n, color, r0) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, w = 0.05 + (i % 3) * 0.02;
    const x1 = cx + Math.cos(a - w) * r0, y1 = cy + Math.sin(a - w) * r0, x2 = cx + Math.cos(a + w) * r0, y2 = cy + Math.sin(a + w) * r0;
    s += `<polygon points="${cx + Math.cos(a) * 2400},${cy + Math.sin(a) * 2400} ${x1},${y1} ${x2},${y2}" fill="${color}"/>`;
  }
  return s;
}

// 1) HOOK — close-up, shocked face over the footprints
function scene1(t) {
  const lt = t - S[0];
  const blink = false;
  const inner = `${sky()}${tree(110, 900, 1.6)}${tree(980, 860, 1.4)}${ground(1180)}
    ${hero({ x: 540, y: 1600, s: 2.05, expr: 'shocked', look: [0, 14], armL: 26, armR: 26, bob: Math.sin(lt * 20) * 3 })}
    <path d="M-50 1380 Q300 1300 540 1360 Q800 1420 1150 1340 L1150 2000 L-50 2000 Z" fill="${P.snow}" ${st(10)}/>
    ${fp(330, 1560, 2.3, -12, 0.55)}${fp(720, 1760, 2.3, 10, 0.55)}${fp(420, 1950, 2.3, -10, 0.55)}
    ${snowfall(lt + 3, 70, 120, 2, 1.4)}`;
  return cam(lt, 2.0, 1.0, 1.12, 1, inner, 0, lerp(0, -40, easeInOut(lt / 2)));
}

// 2) Lost in the blizzard (wide)
function scene2(t) {
  const lt = t - S[1];
  const hx = lerp(120, 760, lt / 2.3), walk = lt * Math.PI * 2 * 1.1;
  let prints = '';
  for (let px = hx - 70, i = 0; px > -80; px -= 72, i++) prints += fp(px, 1790 + (i % 2 ? 18 : -12), 0.7, 90, 0.45);
  const inner = `${sky()}${hills(1300)}
    ${tree(80, 1470, 1.0)}${tree(330, 1400, 0.8)}${tree(640, 1430, 0.9)}${tree(950, 1460, 1.1)}
    ${ground(1560)}${prints}
    ${hero({ x: hx, y: 1810, s: 0.9, expr: 'worried', walk, armL: 14 + Math.sin(walk) * 16, armR: 14 - Math.sin(walk) * 16, bob: -Math.abs(Math.sin(walk)) * 8, look: [8, 4], lean: 4 })}
    ${tree(-60, 2050, 1.5)}${tree(1140, 2080, 1.6)}
    <rect width="${W}" height="${H}" fill="#fff" opacity="0.18"/>
    ${snowfall(lt, 150, 420, 3, 1)}`;
  return cam(lt, 2.3, 1.06, 1.0, 1.2, inner, lerp(30, -30, lt / 2.3));
}

// 3) Spots footprints — joy
function scene3(t) {
  const lt = t - S[2];
  const walking = lt < 0.5;
  const happy = lt > 0.9;
  const jump = happy ? Math.max(0, Math.sin((lt - 0.9) * Math.PI * 2.4)) : 0;
  const hx = lerp(150, 330, easeOut(lt / 0.5));
  let prints = '';
  for (let i = 0; i < 12; i++) {
    const u = i / 11, px = lerp(-40, 1120, u), py = lerp(1880, 1600, u) + (i % 2 ? 22 : -22);
    prints += fp(px, py, lerp(1.25, 0.65, u), 70, 0.5);
  }
  const excl = lt > 0.55 && lt < 1.0 ? `<g transform="translate(${hx + 230} 1420) scale(${spring((lt - 0.55) / 0.3)})"><text x="0" y="0" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="170" fill="${P.yellow}" ${st(9)} paint-order="stroke">!</text></g>` : '';
  const sparkles = happy ? [0, 1, 2, 3, 4].map(i => {
    const k = ((lt - 0.9) * 1.4 + i * 0.2) % 1, a = i * 1.26;
    return `<path d="M0 -26 L7 -7 L26 0 L7 7 L0 26 L-7 7 L-26 0 L-7 -7Z" transform="translate(${hx + Math.cos(a) * (220 + k * 90)} ${1450 + Math.sin(a) * (200 + k * 80)}) scale(${1 - k})" fill="${P.yellow}" ${st(4)}/>`;
  }).join('') : '';
  const inner = `${sky()}${hills(1300)}${tree(760, 1470, 0.95)}${tree(1000, 1520, 1.15)}${tree(90, 1460, 0.85)}
    ${ground(1540)}
    ${hero({ x: hx, y: 1770, s: 1.0, expr: happy ? 'happy' : (lt > 0.55 ? 'shocked' : 'worried'), walk: walking ? lt * 14 : 0,
      armL: happy ? 150 + jump * 20 : 14, armR: happy ? 150 + jump * 20 : 14, bob: -jump * 120, look: [10, 18] })}
    ${prints}${puff(hx, 1770, happy ? ((lt - 0.9) * 2.4) % 1 * (jump < 0.1 ? 1 : 0) : 0, 1)}
    ${excl}${sparkles}
    ${snowfall(lt, 90, 300, 4, 1)}`;
  return cam(lt, 2.2, 1.0, 1.07, 1, inner);
}

// 4) Runs along the prints around the big tree
function scene4(t) {
  const lt = t - S[3];
  const u = lt / 1.8, hx = lerp(-60, 860, u), walk = lt * Math.PI * 2 * 2.6;
  let prints = '';
  for (let i = 0; i < 16; i++) {
    const a = Math.PI * 0.95 - (i / 15) * Math.PI * 1.2;
    const px = 560 + Math.cos(a) * 470, py = 1760 - Math.sin(a) * 150 + 40;
    prints += fp(px, py, 0.75, 90 - (i / 15) * 60, 0.45);
  }
  const lines = [0, 1, 2].map(i => `<path d="M${hx - 120 - i * 30} ${1520 + i * 70} l-${90 + i * 20} 0" ${st(8)} opacity="0.7"/>`).join('');
  const inner = `${sky()}${hills(1280)}${tree(160, 1440, 0.8)}${tree(930, 1420, 0.9)}
    ${ground(1500)}
    ${tree(560, 1700, 1.4)}
    ${prints}
    ${hero({ x: hx, y: 1860, s: 0.9, expr: 'happy', walk, armL: 40 + Math.sin(walk) * 45, armR: 40 - Math.sin(walk) * 45, lean: 10, bob: -Math.abs(Math.sin(walk)) * 22, look: [10, 6] })}
    ${lines}${puff(hx - 50, 1860, (lt * 2.6) % 1, 0.8)}
    ${snowfall(lt, 90, 300, 5, 1)}`;
  return cam(lt, 1.8, 1.0, 1.06, 1.3, inner, lerp(60, -60, u));
}

// 5) HARD CUT — boot sole lands exactly in the print
function scene5(t) {
  const lt = t - S[4];
  const k = easeOut(lt / 0.42), landed = lt > 0.42;
  const bx = lerp(820, 540, k), by = lerp(-150, 800, k), rot = lerp(35, 0, k), sc = lerp(5.2, 4.2, k);
  const shake = landed && lt < 0.6 ? Math.sin(lt * 90) * 14 * (0.6 - lt) / 0.18 : 0;
  const ring = landed ? `<path d="${SOLE}" transform="translate(540 800) scale(${4.2 + (lt - 0.42) * 2.2})" fill="none" stroke="#4cd964" stroke-width="${3 * (1 - clamp((lt - 0.42) / 0.3))}" opacity="${(1 - clamp((lt - 0.42) / 0.3)).toFixed(2)}"/>` : '';
  const inner = `<rect width="${W}" height="${H}" fill="${P.snow}"/>
    ${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${-50 + i * 60} ${200 + i * 320} q300 -60 600 0 t600 0" fill="none" stroke="${P.snowShade}" stroke-width="10" stroke-linecap="round"/>`).join('')}
    ${fp(540, 800, 4.2, 0, 1, 'print')}
    ${landed ? '' : `<rect x="${bx - 110}" y="${by - 900}" width="220" height="700" fill="${P.pants}" ${st(10)} transform="rotate(${rot} ${bx} ${by})"/>`}
    <g opacity="${landed ? 0.9 : 1}">${fp(bx, by, sc, rot, 1, 'sole')}</g>
    ${ring}${puff(540, 1040, landed ? (lt - 0.42) / 0.4 : 0, 3)}
    ${snowfall(lt, 40, 150, 6, 1.6)}`;
  return cam(lt, 0.7, 1.1, 1.0, 0.5, inner, shake, shake * 0.5);
}

// 6) Twist close-up — freezes at FREEZE
function scene6(t) {
  const lt = Math.min(t, FREEZE) - S[5];
  const z = lt < 0.25 ? lerp(1.2, 1.0, easeOut(lt / 0.25)) : 1.0;
  const inner = `<rect width="${W}" height="${H}" fill="${P.hat}"/>
    ${speedLines(540, 700, 36, '#ffffff', 520)}
    ${hero({ x: 540, y: 1600, s: 2.25, expr: 'shocked', look: [0, -4], armL: 160, armR: 160, bob: Math.sin(lt * 50) * 4 * (lt < 0.25 ? 1 : 0) })}
    ${snowfall(lt + 7, 30, 80, 7, 1.6)}`;
  return cam(lt, 1, z, z, 0, inner);
}

function frame(t) {
  let body;
  if (t < S[1]) body = scene1(t);
  else if (t < S[2]) body = scene2(t);
  else if (t < S[3]) body = scene3(t);
  else if (t < S[4]) body = scene4(t);
  else if (t < S[5]) body = scene5(t);
  else body = scene6(t);
  const tt = t >= FREEZE ? FREEZE : t; // subtitles freeze too
  const subs = sub(tt, 0.1, 1.0, [['ЧЬИ', 0]]) + sub(tt, 1.0, 2.0, [['СЛЕДЫ?!', 1]]) +
    sub(tt, 2.1, 3.2, [['ЗАБЛУДИЛСЯ', 1]]) + sub(tt, 3.2, 4.3, [['В', 0], ['МЕТЕЛИ', 1]]) +
    sub(tt, 4.4, 5.4, [['СЛЕДЫ!', 1]]) + sub(tt, 5.4, 6.5, [['Я', 0], ['СПАСЁН!', 1]]) +
    sub(tt, 6.55, 7.4, [['БЕГУ', 0]]) + sub(tt, 7.4, 8.3, [['ЗА', 0], ['НИМИ', 1]]) +
    sub(tt, 8.33, 9.0, [['ТОТ ЖЕ', 0], ['УЗОР?!', 1]]) + sub(tt, 9.03, 10.1, [['МОИ', 1], ['СЛЕДЫ?!', 0]]);
  const flash = t >= FREEZE && t < FREEZE + 0.2 ? `<rect width="${W}" height="${H}" fill="#fff" opacity="${(1 - (t - FREEZE) / 0.2).toFixed(2)}"/>` : '';
  const cutFlash = [S[4], S[5]].map(c => t >= c && t < c + 0.07 ? `<rect width="${W}" height="${H}" fill="#fff" opacity="0.6"/>` : '').join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}${subs}${cutFlash}${flash}</svg>`;
}

(async () => {
  const arg = process.argv[2];
  if (arg) {
    for (const s of arg.split(',').map(Number)) await sharp(Buffer.from(frame(s))).png().toFile(`prev_${s}.png`);
    return;
  }
  const out = 'footprints_silent.mp4';
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'ignore', 'inherit'] });
  let frozen = null;
  for (let f = 0; f < DUR * FPS; f++) {
    const t = f / FPS;
    let buf;
    if (t >= FREEZE + 0.2 && frozen) buf = frozen;
    else {
      buf = await sharp(Buffer.from(frame(t))).removeAlpha().raw().toBuffer();
      if (t >= FREEZE + 0.2) frozen = buf;
    }
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  console.log('done', out);
})();
