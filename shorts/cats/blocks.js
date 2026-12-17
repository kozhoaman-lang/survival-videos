// Blocky "toy-brick 3D" look: every shape is a cube/box drawn in oblique projection with
// a lit top, a shaded side and a glossy plastic highlight. Cats, fish and kitchen are all built from boxes.
const W = 1080, H = 1920;
const DX = 0.55, DY = -0.4;     // depth projection (box goes back-right and up)
const EDGE = '#1b1b1f';

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const ch = s => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * f)));
  return '#' + [16, 8, 0].map(s => ch(s).toString(16).padStart(2, '0')).join('');
}

// box: front face top-left (x,y), size w×h, depth d
function box(x, y, w, h, d, col, o = {}) {
  const dx = d * DX, dy = d * DY, sw = o.sw ?? 4, op = o.op ?? 1;
  const e = `stroke="${EDGE}" stroke-width="${sw}" stroke-linejoin="round"`;
  const shine = o.shine === false ? '' :
    `<rect x="${x + w * 0.08}" y="${y + h * 0.08}" width="${Math.max(4, w * 0.22)}" height="${Math.max(3, Math.min(h * 0.12, 14))}" rx="3" fill="#fff" opacity="${0.45 * op}"/>`;
  return `<g opacity="${op}">
    <polygon points="${x},${y} ${x + w},${y} ${x + w + dx},${y + dy} ${x + dx},${y + dy}" fill="${shade(col, 1.22)}" ${e}/>
    <polygon points="${x + w},${y} ${x + w + dx},${y + dy} ${x + w + dx},${y + h + dy} ${x + w},${y + h}" fill="${shade(col, 0.72)}" ${e}/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${col}" ${e}/>
    ${shine}</g>`;
}
// flat square detail printed on a front face
const sq = (x, y, w, h, col, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${col}" ${extra}/>`;

const CATS = {
  ryzhik: { fur: '#ff8a1c', dark: '#c85d0a', light: '#ffd9a8', iris: '#ffc400', acc: '#1f6fff', pawL: '#ffffff' },
  pushok: { fur: '#9aa6b8', dark: '#6b7689', light: '#e3e9f2', iris: '#27d97a', acc: '#ff2d4a', pawL: null },
};

// feet at (x,y). expr: neutral|sneaky|shocked|angry|happy. jaw: extra jaw drop (px)
function cat(o) {
  const { kind, x, y, s = 1, expr = 'neutral', armL = 15, armR = 15, walk = 0, face = 1, lean = 0, bob = 0, look = [0, 0], jaw = 0, sq: squash = 1 } = o;
  const c = CATS[kind], P = kind === 'pushok';
  const ls = Math.sin(walk) * 18;
  const arm = (side, ang) => `<g transform="translate(${side * 78} -212) rotate(${side === 1 ? -ang : ang})">
      ${box(-20, -8, 40, 104, 36, c.fur)}${box(-24, 92, 48, 36, 40, side === -1 && c.pawL ? c.pawL : c.fur)}</g>`;
  const leg = (dx, rot) => `<g transform="rotate(${rot} ${dx + 25} -60)">${box(dx, -56, 50, 56, 50, c.fur)}</g>`;
  // ---- face on the head's front face: head front spans x -140..140, y -500..-262
  const big = expr === 'shocked';
  const ew = big ? 78 : P ? 72 : 62, eh = big ? 84 : P ? 72 : 62;
  const eye = side => {
    const cx = side * 70, cy = -420;
    let e = sq(cx - ew / 2, cy - eh / 2, ew, eh, '#fff', `stroke="${EDGE}" stroke-width="5"`);
    if (big) e += sq(cx - 8 + look[0], cy - 8 + look[1], 16, 16, EDGE);
    else {
      const iw = ew * 0.66;
      e += sq(cx - iw / 2 + look[0], cy - iw / 2 + look[1], iw, iw, c.iris, `stroke="${EDGE}" stroke-width="3"`);
      e += sq(cx - (expr === 'angry' ? 4 : 7) + look[0], cy - iw * 0.42 + look[1], expr === 'angry' ? 8 : 14, iw * 0.84, EDGE);
      e += sq(cx + 6 + look[0], cy - iw * 0.4 + look[1], 10, 10, '#fff');
    }
    if (expr === 'sneaky') e += sq(cx - ew / 2 - 3, cy - eh / 2 - 3, ew + 6, eh * 0.55, c.fur, `stroke="${EDGE}" stroke-width="5"`);
    return e;
  };
  const sadB = `<rect x="-118" y="-478" width="84" height="18" fill="${EDGE}" transform="rotate(-14 -76 -468)"/><rect x="34" y="-478" width="84" height="18" fill="${EDGE}" transform="rotate(14 76 -468)"/>`;
  const brows = expr === 'sad' ? sadB : expr === 'angry'
    ? `<rect x="-118" y="-478" width="84" height="20" fill="${EDGE}" transform="rotate(16 -76 -468)"/><rect x="34" y="-478" width="84" height="20" fill="${EDGE}" transform="rotate(-16 76 -468)"/>`
    : big ? sq(-112, -486, 80, 14, EDGE) + sq(32, -486, 80, 14, EDGE) : '';
  const mouth = {
    neutral: sq(-24, -330, 48, 10, EDGE),
    sad: `<path d="M-34 -312 L0 -334 L34 -312" fill="none" stroke="${EDGE}" stroke-width="11"/>` + box(-112, -392 + (o.tear || 0), 18, 26, 10, '#7fd6ff', { shine: false, sw: 3 }),
    sneaky: `<rect x="-30" y="-332" width="64" height="10" fill="${EDGE}" transform="rotate(-10 0 -328)"/>`,
    happy: sq(-40, -338, 80, 44, '#7a1424', `stroke="${EDGE}" stroke-width="5"`) + sq(-20, -312, 40, 16, '#ff6f86'),
    shocked: sq(-28, -344, 56, 64 + jaw, '#7a1424', `stroke="${EDGE}" stroke-width="5"`) + (jaw > 40 ? box(-40, -290 + jaw, 80, 34, 40, c.light) : ''),
    angry: sq(-46, -340, 92, 38, '#7a1424', `stroke="${EDGE}" stroke-width="5"`) + sq(-38, -340, 16, 16, '#fff') + sq(22, -340, 16, 16, '#fff'),
  }[expr];
  const stripes = P ? '' : sq(-60, -500, 20, 44, c.dark) + sq(-10, -500, 20, 54, c.dark) + sq(40, -500, 20, 44, c.dark);
  const tufts = P ? box(-182, -380, 44, 54, 40, c.fur) + box(-196, -330, 58, 44, 40, c.fur) : '';
  const tuftsR = P ? box(140, -380, 44, 54, 40, c.fur) + box(140, -330, 58, 44, 40, c.fur) : '';
  const neck = P
    ? box(-64, -258, 50, 40, 30, c.acc) + box(14, -258, 50, 40, 30, c.acc) + box(-16, -252, 32, 28, 32, shade(c.acc, 0.8))
    : box(-84, -262, 168, 22, 116, c.acc) + box(-14, -244, 28, 28, 14, '#ffd400');
  const whisk = `<path d="M-100 -350 L-190 -362 M-100 -334 L-194 -332 M100 -350 L190 -362 M100 -334 L194 -332" stroke="${EDGE}" stroke-width="5" stroke-linecap="square"/>`;
  return `<g transform="translate(${x} ${y + bob}) scale(${s * face} ${s * squash}) rotate(${lean})">
    <ellipse cx="40" cy="2" rx="130" ry="18" fill="#000" opacity="0.18"/>
    ${box(84, -120, 34, 34, 34, c.fur)}${box(104, -170, 34, 54, 34, c.dark)}${box(110, -224, 34, 58, 34, c.fur)}
    ${leg(-74, ls)}${leg(24, -ls)}
    ${box(-84, -248, 168, 196, 116, c.fur)}
    ${sq(-50, -210, 100, 138, c.light)}
    ${neck}
    ${box(-136, -566, 76, 74, 56, c.fur)}${box(60, -566, 76, 74, 56, c.fur)}
    ${sq(-118, -548, 40, 44, '#ff9fb5')}${sq(78, -548, 40, 44, '#ff9fb5')}
    ${tufts}
    ${box(-140, -500, 280, 238, 168, c.fur)}
    ${tuftsR}
    ${stripes}
    ${sq(-74, -376, 148, 102, c.light)}
    ${eye(-1)}${eye(1)}${brows}
    ${sq(-18, -372, 36, 24, '#ff5c8a', `stroke="${EDGE}" stroke-width="4"`)}
    ${mouth}${whisk}
    ${arm(-1, armL)}${arm(1, armR)}
  </g>`;
}

// voxel fish, nose pointing left
function fish(x, y, s = 1, rot = 0, stretch = 1, glasses = 0, wiggle = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s * stretch} ${s / Math.sqrt(stretch)})">
    <g transform="rotate(${wiggle * 0.6} 60 0)">${box(54, -46, 40, 92, 26, '#1f8fe0')}</g>
    ${box(-20, -66, 48, 24, 40, '#1f8fe0')}
    ${box(-86, -38, 146, 76, 46, '#4cc4ff')}
    ${sq(-10, -38, 16, 76, '#2aa4f0')}${sq(22, -38, 16, 76, '#2aa4f0')}
    ${sq(-70, -24, 26, 26, '#fff', `stroke="${EDGE}" stroke-width="4"`)}${sq(-66, -18, 12, 12, EDGE)}
    ${sq(-86, 8, 22, 8, EDGE)}
    ${glasses ? `<g transform="translate(0 ${-(1 - glasses) * 80})">${sq(-82, -30, 44, 26, EDGE)}${sq(-32, -30, 40, 26, EDGE)}${sq(-40, -24, 12, 6, EDGE)}${sq(-76, -26, 14, 6, '#fff')}</g>` : ''}
  </g>`;
}

function kitchen(floorY = 1500, fridgeOpen = 0) {
  let bricks = '';
  const pal = ['#ffd166', '#ffc24b', '#ffdd85'];
  for (let j = 0; j < Math.ceil(floorY / 90); j++)
    for (let i = -1; i < 10; i++)
      bricks += `<rect x="${i * 130 + (j % 2) * 65}" y="${j * 90}" width="126" height="86" fill="${pal[(i + j * 2 + 9) % 3]}" stroke="#e8a93a" stroke-width="4"/>`;
  let floor = '';
  for (let j = 0; j < 6; j++)
    for (let i = -2; i < 10; i++)
      floor += `<polygon points="${i * 140 + j * 40},${floorY + j * 80} ${i * 140 + 140 + j * 40},${floorY + j * 80} ${i * 140 + 180 + j * 40},${floorY + j * 80 + 80} ${i * 140 + 40 + j * 40},${floorY + j * 80 + 80}" fill="${(i + j) % 2 ? '#3ecf8e' : '#ffffff'}" stroke="#1fa86e" stroke-width="4"/>`;
  const fy = floorY - 760;
  const fridge = box(80, fy, 300, 760, 150, '#e4f2ff') +
    (fridgeOpen > 0
      ? sq(96, fy + 16, 268, 728, '#26334f', `stroke="${EDGE}" stroke-width="4"`) + sq(96, fy + 250, 268, 16, '#bfe3ff') + sq(96, fy + 480, 268, 16, '#bfe3ff') +
        `<polygon points="380,${fy} ${380 + 210 * fridgeOpen},${fy + 60} ${380 + 210 * fridgeOpen},${floorY + 60} 380,${floorY}" fill="#cfe6ff" stroke="${EDGE}" stroke-width="5"/>`
      : sq(80, fy + 260, 300, 8, EDGE) + box(318, fy + 300, 20, 120, 16, '#ff4d6d') + box(318, fy + 100, 20, 110, 16, '#ff4d6d') +
        box(130, fy + 60, 46, 46, 14, '#ffd400') + box(196, fy + 70, 40, 40, 14, '#2f80ff'));
  return `<rect width="${W}" height="${H}" fill="#ffd166"/>${bricks}
    <rect y="${floorY}" width="${W}" height="${H - floorY}" fill="#ffffff"/>${floor}
    ${box(-20, floorY - 26, W + 40, 26, 20, '#ff9f1c', { shine: false })}
    ${box(570, floorY - 1010, 380, 320, 40, '#ffffff')}
    ${sq(592, floorY - 990, 160, 130, '#6fd8ff')}${sq(770, floorY - 990, 160, 130, '#6fd8ff')}
    ${sq(592, floorY - 846, 160, 136, '#6fd8ff')}${sq(770, floorY - 846, 160, 136, '#6fd8ff')}
    ${box(612, floorY - 976, 40, 40, 10, '#fff36b', { shine: false })}
    ${fridge}`;
}
function table(x = 600, topY = 1180, floorY = 1500) {
  return box(x + 20, topY, 44, floorY - topY, 44, '#b5651d') + box(x + 370, topY, 44, floorY - topY, 44, '#b5651d') +
    box(x, topY - 44, 440, 44, 190, '#e07a2c') + box(x + 120, topY - 64, 210, 20, 110, '#ffffff');
}
// glass cube tank with water; inner(fishSvg) drawn inside
function tank(x, y, w, h, d, waterTop, inner = '', sw = 6) {
  const dx = d * DX, dy = d * DY;
  return `<rect x="${x + dx}" y="${y + dy}" width="${w}" height="${h}" fill="#bff0ff" opacity="0.55" stroke="${EDGE}" stroke-width="${sw}"/>
    ${box(x, y + waterTop, w, h - waterTop, d, '#2fb8ff', { op: 0.7, shine: false, sw: 3 })}
    ${box(x + 30, y + h - 40, 60, 40, 40, '#2ecc71', { shine: false })}${box(x + w - 110, y + h - 60, 40, 60, 40, '#ff5e9c', { shine: false })}
    ${inner}
    <polygon points="${x},${y} ${x + w},${y} ${x + w + dx},${y + dy} ${x + dx},${y + dy}" fill="#e6fbff" opacity="0.35" stroke="${EDGE}" stroke-width="${sw}"/>
    <polygon points="${x + w},${y} ${x + w + dx},${y + dy} ${x + w + dx},${y + h + dy} ${x + w},${y + h}" fill="#9fe6ff" opacity="0.3" stroke="${EDGE}" stroke-width="${sw}"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#d9f7ff" opacity="0.18" stroke="${EDGE}" stroke-width="${sw}"/>
    <rect x="${x + 20}" y="${y + 20}" width="26" height="${h * 0.5}" fill="#fff" opacity="0.5"/>`;
}

module.exports = { box, sq, shade, cat, fish, kitchen, table, tank, CATS };
