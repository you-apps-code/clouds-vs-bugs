// Vector artwork in local coordinates. Reuse the same characters at every scale.
const INK = '#101b46', ICE = '#95f6ff', GOLD = '#ffe74b';
const COL = { ray: GOLD, snow: ICE, wind: '#77ffbc' };
const BUG = { tank: '#c19aff', fast: '#ffac50', normal: '#ff6383' };
const paths = new Map();
function path(d, fill, stroke, width = 3) {
  if (!paths.has(d)) paths.set(d, new Path2D(d));
  const p = paths.get(d);
  if (fill) { g.fillStyle = fill; g.fill(p, 'evenodd'); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = width; g.stroke(p); }
}
function dot(x, y, r, color, ry = r) {
  g.fillStyle = color; g.beginPath(); g.ellipse(x, y, r, ry, 0, 0, Math.PI * 2); g.fill();
}
function box(x, y, w, h, r, fill, stroke, width = 3) {
  g.beginPath(); g.roundRect(x, y, w, h, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = width; g.stroke(); }
}
function gradient(top, bottom, ...colors) {
  const paint = g.createLinearGradient(0, top, 0, bottom);
  colors.forEach((c, i) => paint.addColorStop(i / (colors.length - 1), c));
  return paint;
}
function spark(x, y, r, color) {
  g.save(); g.translate(x, y); g.scale(r, r);
  path('M0 -1 Q.1 -.1 .75 0 Q.1 .1 0 1 Q-.1 .1 -.75 0 Q-.1 -.1 0 -1', color);
  g.restore();
}
function cloud(type, x, y, scale, level = 1, alpha = 1, tilt = 0) {
  const shade = { ray: '#ff9d21', snow: '#5085ff', wind: '#0dbb97' }[type];
  g.save(); g.translate(x, y); g.rotate(tilt); g.scale(scale, scale); g.globalAlpha *= alpha;
  const body = 'M-25 21C-47 21 -49 -8 -29 -10C-27 -20 -20 -22 -14 -21C-4 -38 22 -32 23 -13C44 -14 49 17 27 20Q22 26 10 23Q0 29 -12 23Q-21 26 -25 21Z';
  path(body, shade, INK, 4);
  path('M-28 15C-44 12 -43 -8 -27 -8Q-23 -20 -13 -18C-3 -35 19 -30 20 -10C39 -13 45 12 27 14Q20 21 9 17Q0 24 -11 17Q-24 21 -28 15', COL[type]);
  path('M-35 -1Q-34 -6 -26 -6Q-23 -19 -12 -16Q-3 -33 12 -23Q-3 -27 -8 -12Q-21 -15 -23 -3Q-31 -5 -35 -1', '#fffce5');
  path('M-24 4C-24 -7 -12 -6 0 -5C13 -5 26 -9 26 4Q26 16 15 15L-14 15Q-24 15 -24 4', INK);
  const blink = Math.sin(clock * 2 + x * 0.04) > 0.993;
  for (const m of [-1, 1]) {
    g.save(); g.translate(3 + 10 * m, 5); g.scale(m, 1);
    if (blink) box(-4, 0, 8, 2, 1, '#fff');
    else if (type === 'ray') path('M-5 -2L5 -5L4 2Q3 6 -3 4Z', '#fff');
    else if (type === 'wind') path('M-4 2Q0 -6 4 2', null, COL.wind, 2.7);
    else dot(0, 0, 3.2, ICE, 5);
    g.restore();
  }
  if (type === 'ray') path('M2 -37L-9 -18H-2L-5 -8L10 -25H3L8 -37Z', '#fff7b2', INK, 2.6);
  if (type === 'snow') {
    g.save(); g.translate(1, -18); g.scale(0.82, 0.82);
    for (let i = 0; i < 3; i++) {
      path('M0 -10V10M-3 -8L0 -5L3 -8M-3 8L0 5L3 8', null, INK, 2.3); g.rotate(Math.PI / 3);
    }
    g.restore();
  }
  if (type === 'wind') path('M-10 -21H3C9 -21 6 -27 3 -24M-14 -16H10C16 -16 15 -22 12 -21M-7 -11H4', null, INK, 2.6);
  if (level > 1) for (let i = 0; i < level; i++) {
    const dx = (i - (level - 1) / 2) * 13;
    box(dx - 5, 28, 10, 7, 3, '#fff', INK, 2);
  }
  g.restore();
}
function bug(type, x, y, scale, phase, state = {}, tilt = 0) {
  const tank = type === 'tank', fast = type === 'fast';
  const base = BUG[type], dark = tank ? '#793ce6' : fast ? '#f65427' : '#dc1954';
  const stride = Math.sin(phase), shell = state.hit > 0 ? '#fff' : base;
  g.save(); g.translate(x, y); g.rotate(tilt); g.scale(scale, scale);
  if (state.slow) {
    dot(0, 0, 37, '#76eaff77', 28);
    spark(23, -18, 12, ICE); spark(-24, 13, 9, ICE);
  }
  if (fast) {
    g.save(); g.translate(1, -8); g.rotate(stride * 0.24);
    path('M0 0Q15 -30 34 -20Q31 -8 0 0', '#ddfbff', INK);
    g.restore();
    path('M18 -6L40 0L17 7Z', GOLD, INK);
  }
  for (let i = -1; i <= 1; i++) {
    g.save(); g.translate(10 * i, 10); g.rotate(0.35 * Math.sin(phase + 2 * i));
    path('M0 0L4 9L0 13', null, INK, 5);
    g.restore();
  }
  path('M-20 1C-21 -24 10 -30 24 -14Q31 -6 30 9L24 15H-11Z', dark, INK, 4);
  path('M-16 -5C-10 -27 24 -27 27 1Q14 9 -10 6Z', shell);
  path('M-8 -14Q4 -22 14 -14Q5 -16 -4 -10Z', '#fff9');
  if (tank) {
    path('M1 -20L11 -29L15 -18M16 -16L27 -21L26 -8', '#e4d7ff', INK, 3);
    path('M5 -17L13 -7L9 10L18 8L22 -5L14 -15', dark, INK, 2);
  } else if (fast) path('M5 -17Q16 -13 11 8M16 -13Q26 -7 20 7', null, INK, 5);
  else { dot(9, -9, 4.5, INK); dot(21, -2, 3, INK); }
  g.save(); g.translate(state.eating ? 3 * stride : 0, 0);
  path('M-17 -5L-24 -20L-31 -21M-8 -6L-7 -21L-3 -25', null, INK, 3);
  dot(-31, -21, 3.5, INK); dot(-3, -25, 3.5, INK);
  path('M-29 1Q-28 -11 -15 -11L-6 -11Q8 -11 5 5Q4 17 -10 17H-20Q-32 16 -29 1', INK);
  path('M-26 -3L-16 1L-19 6Q-26 7 -26 -3M-12 1L0 -4Q0 7 -9 6Z', state.slow ? ICE : '#fff3aa');
  path('M-23 10L-20 16L-17 10M-14 10L-11 16L-8 10', '#fff');
  g.restore();
  if (state.hp < state.max) {
    box(-21, -35, 42, 5, 2.5, INK);
    box(-20, -34, 40 * state.hp / state.max, 3, 1.5, state.slow ? ICE : '#fff');
  }
  g.restore();
}

// Hand-lettered arcade sign. Each glyph fits an 80 by 100 grid.
const letters = {
  C: 'M0 17L17 0H64L80 16V36H51V25H29V75H51V64H80V84L64 100H17L0 83Z',
  D: 'M0 0H60L80 20V80L60 100H0ZM29 25V75H46L51 70V30L46 25Z',
  G: 'M0 17L17 0H64L80 16V33H51V25H29V75H51V65H41V45H80V84L64 100H17L0 83Z',
  V: 'M-2 0H28L40 60L52 0H82L57 100H23Z',
  N: 'M0 100V0H26L53 49V0H80V100H54L27 52V100Z',
  I: 'M9 0H69V23H54V77H69V100H9V77H24V23H9Z',
  M: 'M0 100V0H25L40 35L55 0H80V100H55V52L40 81L25 52V100Z',
  B: 'M0 0H64L78 14V40L68 49L80 60V85L65 100H0ZM28 22V39H49V22ZM28 60V78H51V60Z',
  U: 'M0 0H29V74H51V0H80V82L62 100H18L0 82Z',
  S: 'M0 15L15 0H80V24H29V37L66 42L80 56V84L64 100H0V76H51V63L15 58L0 44Z',
  P: 'M0 100V0H63L80 17V54L64 70H29V100ZM29 24V46H51V24Z',
  A: 'M-2 100L17 0H64L83 100H53L51 83H29L26 100ZM32 61H48L40 21Z',
  T: 'M-2 0H82V26H54V100H26V26H-2Z',
  R: 'M0 100V0H64L79 15V51L65 65L83 100H51L36 68H28V100ZM28 23V45H51V23Z',
  O: 'M0 17L17 0H63L80 17V83L63 100H17L0 83ZM29 25V75H51V25Z',
  L: 'M0 0H29V74H80V100H0Z'
};
function logo(x, y, scale) {
  g.save(); g.translate(x, y); g.rotate(-0.066); g.scale(scale, scale); g.transform(1, 0, -0.14, 1, 0, 0);
  for (const [row, word] of ['CLOUDS', 'VS BUGS'].entries()) {
    g.save(); g.translate(row ? -282 : -260, row * 109 - 111);
    const face = gradient(0, 101, ...(row ? ['#fff8a5', '#ffe634', '#ffab18'] : ['white', 'white', '#8ee7ff']));
    for (const [dy, color, outline, weight] of [[11, INK, INK, 22], [0, INK, INK, 22], [6, row ? '#e55a23' : '#2771ea', null], [0, face, null]]) {
      g.save(); g.translate(0, dy);
      for (const letter of word) { if (letter === ' ') { g.translate(44, 0); continue; } path(letters[letter], color, outline, weight); g.translate(88, 0); }
      g.restore();
    }
    g.restore();
  }
  g.restore();
}

// Static on purpose: small moving stars flicker on phones. See backdrop() in index.html.
function sky(left, top, width, height, playing) {
  g.save(); g.translate(left, top);
  g.fillStyle = gradient(0, height, '#192779', '#175dec', '#17c2ff', '#a8feff');
  g.fillRect(0, 0, width, height);
  if (!playing) {
    g.save(); g.translate(width / 2, height * 0.53); g.scale(width, height);
    for (let i = 0; i < 32; i++) {
      g.rotate(Math.PI / 16);
      path('M0 0L1 -.08V.01Z', i % 2 ? '#8dfbff14' : '#8dfbff09');
    }
    g.restore();
  }
  for (let i = 0; i < 40; i++) {
    const x = (i * 371.4) % width, y = height * ((i * 0.618) % 0.83);
    spark(x, y, (i % 5 + 2) * (1 + Math.sin(i) * 0.35), '#cffaffaa');
  }
  // Scalloped cloud banks and distant server towers.
  g.save(); g.translate(width / 2, height); g.scale(width / BASE_W, height / H);
  for (const m of [-1, 1]) {
    g.save(); g.scale(m, 1);
    path('M0 -48Q2 -123 106 -113Q135 -208 241 -192Q295 -318 411 -279Q455 -420 566 -390V2H0Z', '#a8f4ff77');
    for (let i = 0; i < 9; i++) {
      const x = i * 62, h = 74 + (i * 91 + m * 28) % 114 + i * 10;
      box(x, -h, 52, h, 5, '#3776df99');
      box(x + 10, -h - 12, 32, 14, 3, '#3776df99');
      box(x + 22, -h - 37, 4, 27, 1, '#3776df99');
      dot(x + 24, -h - 38, 4, '#ffec74');
      for (let j = 0; j < 5; j++) box(x + 9, -h + j * 15 + 10, j % 2 ? 20 : 34, 5, 2, '#91faff99');
    }
    path('M-3 -37Q25 -83 154 -63Q167 -128 270 -112Q294 -194 390 -157Q406 -245 475 -216Q504 -286 555 -270V4H-3Z', '#fff');
    path('M-3 -31Q25 -77 164 -52Q207 -106 277 -96Q306 -163 400 -142Q431 -220 489 -198Q520 -241 555 -240V4H-3Z', '#b7f4ff');
    path('M-3 -12Q93 -63 220 -30Q248 -89 357 -76Q399 -159 483 -120Q512 -178 555 -161V4H-3Z', '#66c4ff');
    path('M110 3Q227 -39 363 -23Q423 -95 481 -65Q507 -107 557 -107V4Z', '#427df0');
    g.restore();
  }
  g.restore(); g.restore();
}
