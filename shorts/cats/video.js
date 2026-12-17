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

const CATS = {
  ryzhik: { fur: '#ff9a2e', furDark: '#d9701a', belly: '#ffe0b8', iris: '#ffb000', acc: '#2f7bff', pawL: '#ffffff' },
  pushok: { fur: '#a3adbb', furDark: '#7b8594', belly: '#e6ebf2', iris: '#3ddc84', acc: '#ff3b3b', pawL: null },
};

// ---------------- cat (identical look in every scene) ----------------
// feet at (x,y). expr: neutral|sneaky|shocked|angry|happy. jaw: extra jaw drop in px
function cat(o) {
  const { kind, x, y, s = 1, expr = 'neutral', armL = 15, armR = 15, walk = 0, face = 1, lean = 0, bob = 0, look = [0, 0], jaw = 0, sq = 1 } = o;
  const c = CATS[kind], P = kind === 'pushok';
  const ls = Math.sin(walk) * 20;
  const arm = (side, ang) => `<g transform="translate(${side * 72} -190) rotate(${side === 1 ? -ang : ang})">
      <rect x="-18" y="-10" width="36" height="112" rx="18" fill="${c.fur}" ${st()}/>
      <circle cx="0" cy="104" r="24" fill="${side === -1 && c.pawL ? c.pawL : c.fur}" ${st()}/></g>`;
  const foot = (dx, rot) => `<g transform="rotate(${rot} ${dx} -60)"><ellipse cx="${dx}" cy="-22" rx="36" ry="26" fill="${c.fur}" ${st()}/></g>`;
  const er = P ? [38, 44] : [30, 36];
  const big = expr === 'shocked';
  const eye = side => {
    const cx = side * 52, cy = -368, rx = big ? er[0] + 8 : er[0], ry = big ? er[1] + 10 : er[1];
    let e = `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff" ${st(7)}/>`;
    if (big) e += `<circle cx="${cx + look[0]}" cy="${cy + look[1]}" r="8" fill="${K}"/>`;
    else e += `<circle cx="${cx + look[0]}" cy="${cy + look[1]}" r="${rx * 0.72}" fill="${c.iris}" ${st(4)}/>
      <ellipse cx="${cx + look[0]}" cy="${cy + look[1]}" rx="${expr === 'angry' ? 4 : 8}" ry="${rx * 0.6}" fill="${K}"/>
      <circle cx="${cx + look[0] + 8}" cy="${cy + look[1] - 10}" r="6" fill="#fff"/>`;
    if (expr === 'sneaky') e += `<path d="M${cx - rx - 4} ${cy - 2} Q${cx} ${cy - ry - 30} ${cx + rx + 4} ${cy - 2} Z" fill="${c.fur}" ${st(7)}/>`;
    return e;
  };
  const brows = expr === 'angry' ? `<path d="M-92 -428 L-24 -402 M92 -428 L24 -402" ${st(12)}/>`
    : big ? `<path d="M-90 -436 Q-52 -456 -18 -436 M18 -436 Q52 -456 90 -436" fill="none" ${st(10)}/>` : '';
  const mouth = {
    neutral: `<path d="M-26 -300 Q-13 -288 0 -302 Q13 -288 26 -300" fill="none" ${st(6)}/>`,
    sneaky: `<path d="M-30 -302 Q0 -282 34 -310" fill="none" ${st(7)}/>`,
    happy: `<path d="M-36 -306 Q0 -300 36 -306 Q30 -262 0 -260 Q-30 -262 -36 -306Z" fill="#8a1f2a" ${st(6)}/><path d="M-16 -276 Q0 -288 16 -276 Q8 -264 0 -263 Q-8 -264 -16 -276Z" fill="#ff7b8a"/>`,
    shocked: `<rect x="-26" y="-306" width="52" height="${50 + jaw}" rx="26" fill="#8a1f2a" ${st(7)}/>${jaw > 40 ? `<rect x="-30" y="${-262 + jaw}" width="60" height="22" rx="10" fill="${c.belly}" ${st(6)}/>` : ''}`,
    angry: `<path d="M-40 -300 L40 -300 L30 -270 L-30 -270 Z" fill="#8a1f2a" ${st(6)}/><path d="M-30 -300 L-22 -286 L-14 -300 M14 -300 L22 -286 L30 -300" fill="#fff" ${st(3)}/>`,
  }[expr];
  const stripes = P ? '' : `<path d="M-30 -470 L-22 -440 M0 -476 L0 -444 M30 -470 L22 -440" stroke="${c.furDark}" stroke-width="9" stroke-linecap="round"/>`;
  const tufts = P ? `<path d="M-128 -350 L-158 -340 L-134 -322 L-160 -306 L-128 -298 Z M128 -350 L158 -340 L134 -322 L160 -306 L128 -298 Z" fill="${c.fur}" ${st(7)}/>` : '';
  const neck = P
    ? `<path d="M0 -250 L-44 -272 L-44 -228 Z M0 -250 L44 -272 L44 -228 Z" fill="${c.acc}" ${st(6)}/><circle cx="0" cy="-250" r="12" fill="${c.acc}" ${st(6)}/>`
    : `<rect x="-78" y="-262" width="156" height="26" rx="13" fill="${c.acc}" ${st(6)}/><circle cx="0" cy="-228" r="15" fill="#ffd400" ${st(5)}/>`;
  const whisk = `<path d="M-70 -320 L-150 -334 M-70 -306 L-152 -306 M-70 -292 L-148 -278 M70 -320 L150 -334 M70 -306 L152 -306 M70 -292 L148 -278" ${st(4)}/>`;
  return `<g transform="translate(${x} ${y + bob}) scale(${s * face} ${s * sq}) rotate(${lean})">
    <ellipse cx="0" cy="4" rx="100" ry="16" fill="#000" opacity="0.18"/>
    <path d="M60 -60 C170 -70 190 -220 130 -280" fill="none" stroke="${K}" stroke-width="48" stroke-linecap="round"/>
    <path d="M60 -60 C170 -70 190 -220 130 -280" fill="none" stroke="${c.fur}" stroke-width="32" stroke-linecap="round"/>
    ${arm(-1, armL)}
    <ellipse cx="0" cy="-130" rx="96" ry="118" fill="${c.fur}" ${st()}/>
    <ellipse cx="0" cy="-110" rx="56" ry="78" fill="${c.belly}"/>
    ${foot(-46, ls)}${foot(46, -ls)}
    ${neck}
    <path d="M-128 -390 L-110 -520 L-40 -462 Z" fill="${c.fur}" ${st(8)}/><path d="M-108 -420 L-98 -490 L-62 -460 Z" fill="#ff9fb0"/>
    <path d="M128 -390 L110 -520 L40 -462 Z" fill="${c.fur}" ${st(8)}/><path d="M108 -420 L98 -490 L62 -460 Z" fill="#ff9fb0"/>
    ${tufts}
    <ellipse cx="0" cy="-360" rx="140" ry="122" fill="${c.fur}" ${st(9)}/>
    ${stripes}
    <ellipse cx="0" cy="-304" rx="62" ry="40" fill="${c.belly}"/>
    ${eye(-1)}${eye(1)}${brows}
    <path d="M-14 -330 L14 -330 L0 -314 Z" fill="#ff6f91" ${st(5)}/>
    ${mouth}${whisk}
    ${arm(1, armR)}
  </g>`;
}

// ---------------- props ----------------
function fish(x, y, s = 1, rot = 0, stretch = 1, glasses = 0, wiggle = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s * stretch} ${s / Math.sqrt(stretch)})">
    <path d="M58 0 L112 ${-40 + wiggle} L104 0 L112 ${40 + wiggle} Z" fill="#3aa0e8" ${st(7)}/>
    <ellipse cx="0" cy="0" rx="78" ry="40" fill="#6fd0ff" ${st(8)}/>
    <path d="M-10 -38 Q10 -70 34 -36" fill="#3aa0e8" ${st(6)}/>
    <path d="M10 -30 Q20 0 10 30 M30 -26 Q40 0 30 26" fill="none" stroke="#3aa0e8" stroke-width="7" stroke-linecap="round"/>
    <circle cx="-44" cy="-8" r="13" fill="#fff" ${st(5)}/><circle cx="-47" cy="-8" r="6" fill="${K}"/>
    <path d="M-76 10 Q-64 16 -58 10" fill="none" ${st(5)}/>
    ${glasses ? `<g transform="translate(0 ${-(1 - glasses) * 70})"><rect x="-74" y="-22" width="38" height="24" rx="8" fill="${K}"/><rect x="-32" y="-22" width="34" height="24" rx="8" fill="${K}"/><path d="M-36 -14 L-32 -14" ${st(5)}/><path d="M-70 -16 L-58 -16" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>` : ''}
  </g>`;
}
function kitchen(floorY = 1500, fridgeOpen = 0) {
  let tiles = '';
  for (let i = 0; i < 10; i++) for (let j = 0; j < 3; j++) tiles += `<rect x="${i * 120 - 20 + (j % 2) * 60}" y="${floorY - 420 + j * 90}" width="110" height="80" rx="10" fill="#ffffff" opacity="0.55"/>`;
  const fridge = fridgeOpen > 0
    ? `<rect x="80" y="${floorY - 760}" width="300" height="760" rx="30" fill="#2b3a55" ${st(10)}/>
       <rect x="110" y="${floorY - 520}" width="240" height="14" fill="#cfe6ff"/><rect x="110" y="${floorY - 300}" width="240" height="14" fill="#cfe6ff"/>
       <polygon points="380,${floorY - 760} ${380 + 200 * fridgeOpen},${floorY - 820} ${380 + 200 * fridgeOpen},${floorY + 60} 380,${floorY}" fill="#e9f6ff" ${st(10)}/>`
    : `<rect x="80" y="${floorY - 760}" width="300" height="760" rx="30" fill="#e9f6ff" ${st(10)}/>
       <path d="M80 ${floorY - 500} L380 ${floorY - 500}" ${st(8)}/><rect x="330" y="${floorY - 460}" width="18" height="120" rx="9" fill="#9fb3c8" ${st(6)}/>
       <rect x="330" y="${floorY - 700}" width="18" height="120" rx="9" fill="#9fb3c8" ${st(6)}/>
       <circle cx="160" cy="${floorY - 640}" r="22" fill="#ff5d73" ${st(6)}/><rect x="200" y="${floorY - 660}" width="40" height="40" rx="6" fill="#ffd400" ${st(6)}/>`;
  return `<rect width="${W}" height="${H}" fill="#ffd98a"/>
    ${tiles}
    <rect x="560" y="${floorY - 1000}" width="420" height="340" rx="20" fill="#8fe3ff" ${st(10)}/>
    <path d="M770 ${floorY - 1000} L770 ${floorY - 660} M560 ${floorY - 830} L980 ${floorY - 830}" ${st(10)}/>
    <circle cx="660" cy="${floorY - 920}" r="34" fill="#fff59a"/>
    <rect y="${floorY}" width="${W}" height="${H - floorY}" fill="#d0874a" ${st(10)}/>
    ${[1, 2, 3, 4].map(i => `<path d="M0 ${floorY + i * 100} L${W} ${floorY + i * 100}" stroke="#a9652f" stroke-width="6"/>`).join('')}
    ${fridge}`;
}
function table(x = 600, topY = 1180, floorY = 1500) {
  return `<rect x="${x + 30}" y="${topY}" width="34" height="${floorY - topY}" fill="#9b5a2c" ${st(8)}/>
    <rect x="${x + 376}" y="${topY}" width="34" height="${floorY - topY}" fill="#9b5a2c" ${st(8)}/>
    <rect x="${x}" y="${topY - 40}" width="440" height="56" rx="14" fill="#c97a3c" ${st(9)}/>
    <ellipse cx="${x + 220}" cy="${topY - 46}" rx="120" ry="20" fill="#fff" ${st(7)}/>`;
}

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
     ${fish(420, 860, 0.18)}${fish(660, 860, 0.18)}`, 0, 0, 0.15),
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
      return `<circle cx="${540 + Math.cos(a) * 260 * k}" cy="${820 + Math.sin(a) * 260 * k + k * k * 200}" r="${18 * (1 - k) + 4}" fill="#6fd0ff" ${st(5)}/>`;
    }).join('') : '';
    return cam(lt, 1.0, 1.08, u >= 1 && lt < 0.6 ? 14 : 2, `<rect width="${W}" height="${H}" fill="#ffd98a"/>
      <rect x="60" y="1300" width="960" height="60" rx="14" fill="#c97a3c" ${st(9)}/>
      <circle cx="540" cy="1010" r="300" fill="#bdf0ff" ${st(10)} opacity="0.95"/>
      <path d="M262 900 Q540 ${860 + Math.sin(lt * 10) * 14} 818 900 L818 1150 Q540 1400 262 1150 Z" fill="#4fc3ff" opacity="0.8"/>
      <path d="M300 1220 Q400 1180 460 1240 M600 1240 Q680 1190 780 1230" fill="none" stroke="#2fbf71" stroke-width="16" stroke-linecap="round"/>
      ${fish(fx, fy, 1.1, u < 1 ? 90 : 0, 1, 0, Math.sin(lt * 20) * 10)}
      <rect x="360" y="690" width="360" height="40" rx="14" fill="#bdf0ff" ${st(9)}/>
      ${splash}`);
  },
  // 10) absurd ending: fish in shades, cats' jaws hit the floor
  lt => {
    const g = easeOut((lt - 0.1) / 0.35), jaw = easeOut((lt - 0.3) / 0.25) * 330;
    return cam(lt, 1.12, 1.0, 2, `<rect width="${W}" height="${H}" fill="#ff5ccd"/>${speedLines(540, 700, 34, '#ff8be0', 260, 0.1)}
      <circle cx="540" cy="700" r="230" fill="#bdf0ff" ${st(10)}/>
      <path d="M318 640 Q540 610 762 640 L762 820 Q540 1000 318 820 Z" fill="#4fc3ff" opacity="0.8"/>
      ${fish(540, 720, 1.25, 0, 1, g)}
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
