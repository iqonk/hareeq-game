// رسم كل شي في اللعبة: الشخصيات، البيوت، السيارات، الحيوانات.
// كل رسمة بوحدة "خانة": العرض 1 = خانة وحدة، والأرض عند y=0 وفوقها بالسالب.
'use strict';
const INK = '#2a1a12';
const Art = {};

/* ---------- أدوات الخط اليدوي ---------- */
const wob = (a, b) => Math.sin(a * 91.7 + b * 47.3) * .014;
function ink(c, fill, lw = .05, stroke = INK) {
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (lw) { c.lineWidth = lw; c.strokeStyle = stroke; c.lineJoin = c.lineCap = 'round'; c.stroke(); }
}
function poly(c, p, fill, lw, stroke) {
  c.beginPath();
  p.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x + wob(x, y), y + wob(y, x)));
  c.closePath(); ink(c, fill, lw, stroke);
}
const box = (c, x, y, w, h, fill, lw, stroke) => poly(c, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, lw, stroke);
function blob(c, p, fill, lw, stroke) {
  const n = p.length, m = i => [(p[i % n][0] + p[(i + 1) % n][0]) / 2, (p[i % n][1] + p[(i + 1) % n][1]) / 2];
  c.beginPath(); c.moveTo(...m(0));
  for (let i = 1; i <= n; i++) c.quadraticCurveTo(...p[i % n], ...m(i));
  c.closePath(); ink(c, fill, lw, stroke);
}
function dot(c, x, y, rx, fill, lw = 0, ry = rx, rot = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); ink(c, fill, lw); }
function line(c, p, lw = .05, col = INK) { c.beginPath(); p.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); ink(c, null, lw, col); }
function curve(c, a, q, b, lw = .05, col = INK) { c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(...q, ...b); ink(c, null, lw, col); }
function shadow(c, w, x = 0) { dot(c, x, 0, w / 2, 'rgba(42,26,18,.24)', 0, .1); }
function leaf(c, x, y, len, ang, col = '#3f8f3a') {
  c.save(); c.translate(x, y); c.rotate(ang);
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * .5, -len * .42, len, 0); c.quadraticCurveTo(len * .5, len * .36, 0, 0);
  ink(c, col, .035); line(c, [[len * .12, 0], [len * .72, -.005]], .022, '#25602a'); c.restore();
}

/* ---------- الشخصيات ---------- */
const SKINS = [
  { id: 'trunj', name: 'ترنج', cost: 0, col: '#f8d12c', sh: '#dfa114', hi: '#fff0a0', rx: .33, ry: .42, bump: .055, tip: .1 },
  { id: 'orange', name: 'أبو سرة', cost: 40, col: '#ff8f1f', sh: '#dd6410', hi: '#ffd08a', rx: .38, ry: .36, bump: 0, tip: 0, navel: 1 },
  { id: 'lemon', name: 'ليمون', cost: 90, col: '#c3d938', sh: '#8fae1d', hi: '#f0f8a8', rx: .33, ry: .33, bump: 0, tip: .07 },
  { id: 'yusufi', name: 'يوسفي', cost: 160, col: '#ff6a26', sh: '#cf4413', hi: '#ffb98f', rx: .42, ry: .31, bump: .012, tip: 0, twin: 1 },
  { id: 'grape', name: 'قريب فروت', cost: 250, col: '#ff9f8a', sh: '#ea6d64', hi: '#ffe0cf', rx: .41, ry: .4, bump: 0, tip: 0, brow: 1 },
];
Art.char = (c, id, o = {}) => {
  const s = SKINS.find(k => k.id === id) || SKINS[0], { blink = 0, sad = 0, step = 0 } = o;
  const cy = -s.ry - .13;
  // رجلين
  for (const d of [-1, 1]) {
    line(c, [[d * .12, -.2], [d * .13, -.06 - (step * d > 0 ? .06 : 0)]], .06);
    dot(c, d * .15, -.045 - (step * d > 0 ? .06 : 0), .085, '#7a4a2a', .035, .05);
  }
  // يدين
  for (const d of [-1, 1]) curve(c, [d * s.rx * .9, cy + .05], [d * (s.rx + .13), cy + .1], [d * (s.rx + .1), cy + (step ? -.12 : .19)], .06);
  // الجسم
  const pts = [], N = 26;
  for (let i = 0; i < N; i++) {
    const a = i / N * Math.PI * 2, up = Math.max(0, -Math.sin(a)) ** 9 * s.tip, k = 1 + (s.bump ? (i % 2 ? s.bump : -s.bump) + Math.sin(i * 2.7) * s.bump * .5 : 0);
    pts.push([Math.cos(a) * s.rx * 1.03 * k, cy + Math.sin(a) * s.ry * 1.03 * k - up]);
  }
  blob(c, pts, s.col, .055);
  c.save(); c.clip();
  c.beginPath(); c.rect(-1, cy - 1, 2, 2); c.moveTo(-.07 + s.rx * 1.02, cy - .07); c.ellipse(-.07, cy - .07, s.rx * 1.02, s.ry * 1.02, 0, 0, 7, true); c.fillStyle = s.sh; c.fill('evenodd');
  dot(c, -s.rx * .5, cy - s.ry * .5, .1, s.hi, 0, .055, -.7);
  if (s.bump > .02) for (const [x, y] of [[.2, -.26], [-.24, .06], [.23, .1], [-.1, -.3], [.02, .3], [-.16, .24], [.15, .27]]) curve(c, [x - .035, cy + y], [x, cy + y + .035], [x + .035, cy + y], .024, s.sh);
  if (s.navel) { dot(c, .16, cy + .22, .045, s.sh); dot(c, .16, cy + .22, .02, INK); }
  c.restore(); blob(c, pts, null, .055);
  // ورق
  const ty = cy - s.ry - s.tip * .8;
  line(c, [[0, ty + .04], [.02, ty - .08]], .06, '#5b3a1c');
  leaf(c, .02, ty - .06, .27, -.35); if (s.twin || s.tip > .08) leaf(c, .01, ty - .05, .2, -2.7, '#5aa845');
  // وجه
  const ey = cy - .04;
  for (const d of [-1, 1]) {
    if (sad) { line(c, [[d * .13 - .045, ey - .045], [d * .13 + .045, ey + .045]], .035); line(c, [[d * .13 + .045, ey - .045], [d * .13 - .045, ey + .045]], .035); }
    else if (blink) curve(c, [d * .13 - .06, ey], [d * .13, ey + .05], [d * .13 + .06, ey], .035);
    else { dot(c, d * .13, ey, .078, '#fffdf4', .03, .09); dot(c, d * .13 + .012, ey + .012, .042, INK, 0, .05); dot(c, d * .13 - .006, ey - .012, .015, '#fff'); }
    dot(c, d * .22, ey + .11, .042, 'rgba(226,84,48,.42)', 0, .026);
  }
  if (s.brow) for (const d of [-1, 1]) line(c, [[d * .06, ey - .1], [d * .2, ey - .14]], .04);
  if (sad) dot(c, 0, ey + .15, .04, INK, 0, .05);
  else { c.beginPath(); c.moveTo(-.07, ey + .1); c.quadraticCurveTo(0, ey + .22, .07, ey + .1); c.closePath(); ink(c, '#8c2a1c', .03); }
};
Art.splat = (c, id) => {
  const s = SKINS.find(k => k.id === id) || SKINS[0], p = [];
  for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, r = i % 2 ? .62 : .4 + Math.sin(i * 5) * .06; p.push([Math.cos(a) * r, -.12 + Math.sin(a) * r * .42]); }
  blob(c, p, s.col, .045, s.sh);
  dot(c, -.12, -.2, .13, s.hi, 0, .05);
  for (const [x, y, r] of [[.62, -.28, .06], [-.66, -.05, .07], [.5, .12, .05], [-.45, -.38, .045]]) dot(c, x, y, r, s.col, .03);
  leaf(c, .05, -.2, .28, -.5); leaf(c, 0, -.18, .22, -2.6, '#5aa845');
  for (const d of [-1, 1]) { const x = d * .15; line(c, [[x - .05, -.13], [x + .05, -.05]], .035); line(c, [[x + .05, -.13], [x - .05, -.05]], .035); }
};

/* ---------- أشياء ثابتة ---------- */
const MUD = '#d29a62', MUDD = '#b67c47', MUDL = '#e6b985', TEAL = '#1f8a86';
function crenel(c, x, y, w, col = MUD) {
  const n = Math.max(2, Math.round(w / .24)), s = w / n;
  for (let i = 0; i < n; i++) poly(c, [[x + i * s + .02, y + .02], [x + i * s + s / 2, y - .15], [x + (i + 1) * s - .02, y + .02]], col, .035);
}
function tris(c, x, y, n, s = .13) { for (let i = 0; i < n; i++) poly(c, [[x + i * s, y], [x + i * s + .035, y - .06], [x + i * s + .07, y]], '#5d3317', 0); }
Art.house = c => {
  shadow(c, 2);
  box(c, -.92, -1.12, 1.84, 1.1, MUD); box(c, .5, -1.1, .4, 1.07, MUDD, 0);
  crenel(c, -.92, -1.12, 1.84); line(c, [[-.9, -.94], [.9, -.95]], .025, MUDD); tris(c, -.78, -.78, 5); tris(c, .2, -.78, 4);
  box(c, -.2, -.66, .42, .64, TEAL); line(c, [[0, -.64], [0, -.04]], .03);
  for (const y of [-.52, -.34, -.16]) for (const x of [-.11, .1]) dot(c, x, y, .024, '#f6d22f');
  box(c, -.72, -.56, .22, .26, '#6b3f20'); line(c, [[-.61, -.55], [-.61, -.31]], .025, MUDL);
  box(c, .48, -.56, .22, .26, '#6b3f20'); line(c, [[.59, -.55], [.59, -.31]], .025, MUDL);
};
Art.stall = c => { // بسطة سعف
  shadow(c, 1); for (const x of [-.38, .38]) line(c, [[x, -.02], [x, -.9]], .07, '#6b3f20');
  box(c, -.42, -.42, .84, .38, '#a86a35');
  for (let i = 0; i < 5; i++) dot(c, -.3 + i * .15, -.46, .085, ['#ff8f1f', '#f8d12c', '#ff8f1f', '#c3d938', '#ff8f1f'][i], .03);
  poly(c, [[-.52, -.84], [-.36, -1.14], [.36, -1.14], [.52, -.84]], '#d8b45a');
  for (let i = 0; i < 8; i++) line(c, [[-.42 + i * .12, -.86], [-.32 + i * .092, -1.12]], .022, '#97742c');
};
Art.jar = c => {
  shadow(c, .7); blob(c, [[-.12, -.7], [.12, -.7], [.36, -.48], [.3, -.1], [.1, 0], [-.1, 0], [-.3, -.1], [-.36, -.48]], '#c96f3e');
  dot(c, 0, -.66, .15, '#8c4322', .045, .05); c.beginPath(); curve(c, [-.27, -.36], [0, -.27], [.27, -.36], .035, '#f3d9a6'); line(c, [[-.2, -.22], [-.12, -.28], [-.04, -.2], [.04, -.27], [.12, -.2], [.2, -.26]], .03, '#f3d9a6');
};
Art.palm = c => {
  shadow(c, .8); poly(c, [[-.1, 0], [-.05, -.85], [.07, -.85], [.13, 0]], '#8d6238'); for (let i = 0; i < 5; i++) line(c, [[-.07, -.12 - i * .15], [.09, -.17 - i * .15]], .03, '#5e3d20');
  const f = (a, l, col) => { c.save(); c.translate(0, -.88); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * .5, -.24, l, .1); c.quadraticCurveTo(l * .5, .04, 0, .07); ink(c, col, .04); c.restore(); };
  f(-2.75, .56, '#33753a'); f(-.4, .56, '#33753a'); f(-3.3, .55, '#4a9a45'); f(.16, .55, '#4a9a45'); c.save(); c.scale(1, 1); f(-1.95, .44, '#5bb04e'); f(-1.15, .44, '#5bb04e'); c.restore();
  for (const x of [-.1, .1]) blob(c, [[x - .07, -.84], [x + .07, -.84], [x + .06, -.62], [x - .06, -.62]], '#a5461f', .03);
};
Art.citrus = c => {
  shadow(c, .9); box(c, -.07, -.35, .14, .34, '#7a5030');
  blob(c, [[-.42, -.36], [-.5, -.66], [-.33, -.95], [-.1, -1.12], [.16, -1.1], [.4, -.92], [.5, -.62], [.4, -.34], [.14, -.26], [-.14, -.27]], '#2f7d3b');
  blob(c, [[-.36, -.62], [-.26, -.9], [0, -1.03], [.2, -.96], [.02, -.78], [-.16, -.62]], '#479b48', 0);
  for (const [x, y, k] of [[-.26, -.5, 0], [.05, -.55, 1], [.28, -.7, 0], [-.12, -.83, 1], [.18, -.4, 0], [.15, -.93, 0]]) dot(c, x, y, .078, k ? '#f8d12c' : '#ff8f1f', .032);
};
Art.bush = c => { shadow(c, .8); blob(c, [[-.4, 0], [-.44, -.3], [-.2, -.52], [.08, -.46], [.34, -.48], [.44, -.22], [.36, 0]], '#4a9a45'); for (const [x, y] of [[-.2, -.28], [.1, -.22], [.25, -.34]]) { dot(c, x, y, .05, '#fff', .025); dot(c, x, y, .018, '#f8d12c'); } };
Art.well = c => {
  shadow(c, 1); box(c, -.4, -.4, .8, .38, '#b9a58c'); for (const [x, y] of [[-.38, -.2], [-.1, -.2], [.18, -.2]]) line(c, [[x, y], [x + .2, y]], .025, '#7b6a55'); dot(c, 0, -.4, .4, '#8f7d68', .05, .12); dot(c, 0, -.39, .29, '#2d7f98', .035, .07);
  for (const x of [-.36, .36]) line(c, [[x, -.38], [x * .85, -1]], .07, '#6b3f20'); line(c, [[-.4, -.98], [.4, -.98]], .08, '#6b3f20'); dot(c, 0, -.95, .1, '#a86a35', .04); line(c, [[0, -.85], [0, -.62]], .025); poly(c, [[-.08, -.64], [.08, -.64], [.06, -.48], [-.06, -.48]], '#c96f3e', .035);
};
Art.tent = c => {
  shadow(c, 2); poly(c, [[-.9, 0], [-.78, -.66], [.78, -.66], [.9, 0]], '#fff4dc'); poly(c, [[-.28, 0], [-.05, -.6], [.05, -.6], [.28, 0]], '#7e2d1b', .04);
  for (let i = 0; i < 6; i++) poly(c, [[-.96 + i * .32, -.56], [-.64 + i * .32, -.56], [-.46 + i * .15, -1.16], [-.46 + i * .15 + .15, -1.16]].sort((a, b) => a[1] - b[1]).map((p, k, a) => k < 2 ? a[k] : a[5 - k]), i % 2 ? '#fff4dc' : '#f2641f', .035);
  for (let i = 0; i < 6; i++) dot(c, -.8 + i * .32, -.55, .1, i % 2 ? '#fff4dc' : '#f2641f', .035, .08);
  line(c, [[0, -1.16], [0, -1.4]], .04); poly(c, [[0, -1.4], [.26, -1.33], [0, -1.25]], '#2f7d3b', .035);
};
Art.crates = c => {
  shadow(c, .95); for (const [x, y, w] of [[-.42, -.34, .84], [-.3, -.72, .6]]) {
    for (let i = 0; i < w / .17 - .5; i++) dot(c, x + .1 + i * .165, y - .02, .09, (i + (w > .7)) % 2 ? '#ff8f1f' : '#f8d12c', .03);
    box(c, x, y, w, .32, '#c58a4b'); line(c, [[x + .02, y + .16], [x + w - .02, y + .16]], .03, '#7d4f24');
  }
};
Art.lamp = c => { shadow(c, .5); box(c, -.12, -.12, .24, .12, '#4d5a5c'); line(c, [[0, -.1], [0, -1.2]], .075, '#4d5a5c'); curve(c, [0, -1.2], [.02, -1.34], [.24, -1.3], .06, '#4d5a5c'); dot(c, .26, -1.26, .1, '#ffe88a', .035, .07); poly(c, [[-.02, -1.05], [-.3, -1], [-.3, -.62], [-.02, -.66]], '#2f7d3b', .035); dot(c, -.16, -.83, .08, '#f8d12c', .025); };
Art.rock = c => { shadow(c, .95); poly(c, [[-.44, 0], [-.38, -.4], [-.1, -.66], [.22, -.58], [.44, -.24], [.42, 0]], '#c08a5e'); poly(c, [[.22, -.58], [.44, -.24], [.42, 0], [.12, 0], [.06, -.3]], '#98653f', 0); line(c, [[-.1, -.62], [.06, -.3], [.12, -.02]], .03); line(c, [[-.32, -.26], [-.16, -.22]], .025); };
Art.cliff = c => { shadow(c, 2); poly(c, [[-.95, 0], [-.9, -.62], [-.62, -.7], [-.56, -1.18], [.12, -1.24], [.2, -.86], [.68, -.8], [.92, -.3], [.94, 0]], '#c98f60'); for (const y of [-.24, -.5, -.92]) line(c, [[-.8 + (y < -.6 ? .3 : 0), y], [.05, y + .03], [y < -.6 ? .1 : .7, y]], .035, '#94603a'); poly(c, [[.2, -.86], [.68, -.8], [.92, -.3], [.94, 0], [.42, 0], [.34, -.5]], '#a06a42', 0); blob(c, [[-.5, -1.16], [-.2, -1.32], [.02, -1.2]], '#6f9440', .03); };
Art.acacia = c => { shadow(c, .7); line(c, [[0, 0], [-.02, -.45], [-.24, -.8]], .09, '#6e4a2c'); line(c, [[-.02, -.42], [.24, -.8]], .08, '#6e4a2c'); blob(c, [[-.52, -.78], [-.38, -1.02], [0, -1.12], [.38, -1.02], [.54, -.78], [.2, -.7], [-.2, -.7]], '#6f9440'); blob(c, [[-.36, -.88], [-.1, -1.04], [.16, -.98], [-.06, -.86]], '#8db455', 0); };

/* ---------- بوابات المراحل ---------- */
function sign(c, t, y, w, bg, fg) { box(c, -w / 2, y - .29, w, .58, bg, .06); c.fillStyle = fg; c.font = '800 .42px "Baloo Bhaijaan 2", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'rtl'; c.fillText(t, 0, y + .02, w - .2); }
Art.gate = (c, z, title) => {
  if (z === 0) {
    for (const d of [-1, 1]) { const x = d * 2.05; poly(c, [[x - .5, 0], [x - .38, -2.3], [x + .38, -2.3], [x + .5, 0]], MUD, .06); poly(c, [[x + .1, 0], [x + .1, -2.28], [x + .37, -2.28], [x + .49, 0]], MUDD, 0); crenel(c, x - .4, -2.3, .8); tris(c, x - .24, -1.9, 4); tris(c, x - .18, -1.3, 3); tris(c, x - .24, -.7, 4); }
    box(c, -1.62, -2, 3.24, .2, '#6b3f20', .05); sign(c, title, -1.72, 3, '#7a4a24', '#ffe9b8');
  } else if (z === 1) {
    for (const d of [-1, 1]) { const x = d * 1.85; box(c, x - .16, -2, .32, 2, '#2f7d3b', .06); for (const y of [-.4, -.95, -1.5]) dot(c, x, y, .11, '#ff8f1f', .035); }
    sign(c, title, -1.98, 3.9, '#f2641f', '#fff6d6'); for (let i = 0; i < 9; i++) { const x = -1.6 + i * .4; poly(c, [[x - .13, -1.67], [x + .13, -1.67], [x, -1.42]], ['#f8d12c', '#fff4dc', '#2f7d3b'][i % 3], .03); }
    dot(c, -1.95, -2.25, .24, '#f8d12c', .05); leaf(c, -1.95, -2.45, .3, -.5); dot(c, 1.95, -2.25, .24, '#ff8f1f', .05); leaf(c, 1.95, -2.45, .3, -.5);
  } else if (z === 2) {
    for (const d of [-1, 1]) { const x = d * 1.85; box(c, x - .15, -2.1, .3, 2.1, '#8d6238', .06); for (let i = 0; i < 7; i++) line(c, [[x - .13, -.2 - i * .28], [x + .13, -.27 - i * .28]], .035, '#5e3d20'); }
    box(c, -2.2, -2.2, 4.4, .2, '#8d6238', .05); sign(c, title, -1.78, 3, '#f0dcae', '#25602a');
    for (let i = 0; i < 12; i++) leaf(c, -2.1 + i * .37, -2.17, .32, i % 2 ? -.7 : -2.3, i % 3 ? '#479b48' : '#2f7d3b'); for (const x of [-1.5, -.6, .4, 1.3]) dot(c, x, -2.12, .13, x > 0 ? '#ff8f1f' : '#f8d12c', .035);
  } else if (z === 3) {
    for (const d of [-1, 1]) { const x = d * 1.95; poly(c, [[x - .5, 0], [x - .46, -1.1], [x - .3, -2.05], [x + .28, -2.1], [x + .44, -1], [x + .5, 0]], '#b98a68', .06); for (const y of [-.4, -.9, -1.45]) line(c, [[x - .36, y], [x + .32, y + .03]], .035, '#8a6248'); poly(c, [[x - .14, -2.06], [x + .12, -2.07], [x + .2, 0], [x - .2, 0]], '#4bb7cc', .04); line(c, [[x - .04, -1.9], [x - .05, -1.1]], .04, '#e4fafc'); line(c, [[x + .06, -1.2], [x + .07, -.4]], .04, '#e4fafc'); dot(c, x, -.05, .3, '#f4fdfd', .035, .13); }
    sign(c, title, -1.72, 3, '#1d6f86', '#eafaff');
  } else {
    for (const d of [-1, 1]) { const x = d * 1.95; let w = .5; for (let i = 0; i < 5; i++, w -= .045) blob(c, [[x - w, -.02 - i * .4], [x - w + .04, -.4 - i * .4], [x + w - .05, -.42 - i * .4], [x + w, -.05 - i * .4]], i % 2 ? '#b98258' : '#cc9566', .05); }
    sign(c, title, -1.7, 3, '#5a3826', '#ffd98a');
    for (const d of [-1, 1]) { c.save(); c.scale(d, 1); c.beginPath(); c.moveTo(.1, -2); c.quadraticCurveTo(.3, -2.75, 1.05, -2.5); c.quadraticCurveTo(.45, -2.55, .32, -2); c.closePath(); ink(c, '#4a372b', .05); for (let i = 0; i < 4; i++) line(c, [[.22 + i * .13, -2.3 - i * .08], [.32 + i * .13, -2.22 - i * .1]], .03, '#8a7058'); c.restore(); }
  }
};
Art.wall = (c, z) => {
  if (z === 3) return Art.khuzama(c);
  if (z === 0) { box(c, -.55, -.95, 1.1, .97, MUD, 0); line(c, [[-.55, 0], [.55, 0]], .05); crenel(c, -.5, -.95, 1); line(c, [[-.5, -.7], [.5, -.7]], .025, MUDD); tris(c, -.32, -.42, 5); }
  else if (z === 1) { shadow(c, 1); for (const x of [-.4, 0, .4]) box(c, x - .06, -.62, .12, .6, '#fff4dc', .04); line(c, [[-.5, -.44], [.5, -.44]], .08, '#f2641f'); line(c, [[-.5, -.2], [.5, -.2]], .08, '#2f7d3b'); }
  else if (z === 2) { blob(c, [[-.58, 0], [-.55, -.5], [-.3, -.74], [0, -.64], [.3, -.76], [.56, -.5], [.58, 0]], '#2f7d3b'); for (const [x, y] of [[-.3, -.4], [.05, -.3], [.3, -.48]]) dot(c, x, y, .07, '#ff8f1f', .03); }
  else Art.rock(c);
};

/* ---------- المتحركات (كلها تطالع يمين) ---------- */
const wheel = (c, x, r = .16) => { dot(c, x, -r, r, '#2f2a2a', .04); dot(c, x, -r, r * .45, '#c9c4b8', .025); };
const legs = (c, xs, y, f, col, w = .08) => xs.forEach((x, i) => line(c, [[x, y], [x + ((i + f) % 2 ? .07 : -.07), -.02]], w, col));
Art.goat = (c, f) => { shadow(c, .9); legs(c, [-.24, -.12, .14, .24], -.25, f, '#3b2a22', .065); blob(c, [[-.38, -.52], [-.1, -.62], [.26, -.56], [.32, -.34], [.1, -.2], [-.28, -.2], [-.4, -.34]], '#f7efe0'); blob(c, [[-.36, -.46], [-.1, -.6], [0, -.4], [-.2, -.26]], '#8a5a38', 0); blob(c, [[.22, -.56], [.28, -.8], [.44, -.82], [.58, -.64], [.5, -.54], [.36, -.5]], '#8a5a38', .045); curve(c, [.32, -.8], [.22, -.98], [.1, -.94], .055, '#5a4638'); dot(c, .41, -.7, .028, INK); poly(c, [[.44, -.52], [.52, -.54], [.46, -.4]], '#f7efe0', .03); line(c, [[-.38, -.48], [-.48, -.58]], .06); };
Art.camel = (c, f) => { shadow(c, 1.5); legs(c, [-.42, -.28, .26, .4], -.5, f, '#d1a567', .1); blob(c, [[-.6, -.62], [-.42, -.88], [-.14, -1.2], [.14, -.9], [.44, -.84], [.52, -.58], [.3, -.42], [-.4, -.42]], '#f3d9a8'); poly(c, [[-.38, -.92], [-.16, -1.16], [.14, -.92], [.16, -.58], [-.36, -.58]], '#b5321f', .04); line(c, [[-.36, -.72], [.15, -.72]], .05, '#f8d12c'); blob(c, [[.4, -.84], [.56, -.78], [.68, -1.1], [.92, -1.12], [.94, -1.28], [.66, -1.34], [.52, -1.08]], '#f3d9a8'); dot(c, .74, -1.24, .03, INK); line(c, [[-.6, -.74], [-.7, -.5]], .05); };
Art.cart = (c, f) => { // عربية حمار
  shadow(c, 2.1); legs(c, [.38, .5, .78, .9], -.34, f, '#5f5a5a', .075); blob(c, [[.28, -.62], [.6, -.72], [.92, -.66], [.96, -.42], [.7, -.3], [.34, -.32]], '#918a86'); blob(c, [[.8, -.64], [.9, -.92], [1.02, -.98], [1.2, -.76], [1.1, -.66], [.96, -.6]], '#918a86', .045); for (const x of [.92, 1]) line(c, [[x, -.92], [x - .06, -1.16]], .06, '#6d6663'); dot(c, 1.03, -.82, .028, INK);
  line(c, [[-.1, -.36], [.62, -.46]], .06, '#6b3f20'); for (let i = 0; i < 6; i++) dot(c, -.88 + i * .165, -.68 - (i % 2) * .05, .11, i % 3 ? '#ff8f1f' : '#f8d12c', .035); poly(c, [[-1.05, -.66], [.05, -.66], [-.04, -.34], [-.96, -.34]], '#b0723a'); line(c, [[-.98, -.5], [0, -.5]], .03, '#6b3f20');
  dot(c, -.5, -.24, .24, '#8a562b', .05); dot(c, -.5, -.24, .13, '#d9a566', .03); for (let i = 0; i < 4; i++) { const a = i * .785 + f * .4; line(c, [[-.5 + Math.cos(a) * .2, -.24 + Math.sin(a) * .2], [-.5 - Math.cos(a) * .2, -.24 - Math.sin(a) * .2]], .03); }
};
Art.pickup = (c, f, col = '#f7f2e6') => {
  shadow(c, 2.1); if (f) c.translate(0, -.015); for (let i = 0; i < 6; i++) dot(c, -.84 + i * .14, -.72 - (i % 2) * .07, .11, i % 4 === 1 ? '#f8d12c' : '#ff8f1f', .035);
  poly(c, [[-.02, -.62], [.12, -.98], [.5, -.98], [.68, -.62]], col); poly(c, [[.06, -.62], [.17, -.9], [.46, -.9], [.58, -.62]], '#8fcbd6', .035); line(c, [[.31, -.9], [.31, -.62]], .04);
  poly(c, [[-1, -.66], [-.02, -.64], [1, -.6], [1.02, -.24], [-1, -.22]], col); box(c, -.94, -.44, 1.9, .09, '#f2641f', 0); line(c, [[-.02, -.62], [-.02, -.26]], .035); dot(c, .95, -.5, .05, '#ffe88a', .03); wheel(c, -.6); wheel(c, .62);
};
Art.sedan = (c, f, col = '#c8372a') => { shadow(c, 1.8); if (f) c.translate(0, -.015); poly(c, [[-.52, -.54], [-.32, -.86], [.24, -.88], [.5, -.54]], col); poly(c, [[-.4, -.55], [-.26, -.78], [.2, -.8], [.38, -.55]], '#8fcbd6', .035); line(c, [[-.02, -.79], [-.02, -.55]], .04); poly(c, [[-.88, -.5], [-.5, -.56], [.52, -.56], [.88, -.46], [.9, -.2], [-.88, -.2]], col); line(c, [[-.84, -.33], [.86, -.32]], .03); dot(c, .82, -.4, .045, '#ffe88a', .028); box(c, -.88, -.45, .07, .1, '#7e1510', .02); wheel(c, -.52, .15); wheel(c, .54, .15); };
Art.suv = (c, f, col = '#2b3440') => { shadow(c, 2.1); if (f) c.translate(0, -.015); poly(c, [[-.98, -.6], [-.94, -1.06], [.36, -1.06], [.58, -.62]], col); for (const [a, b] of [[-.86, -.5], [-.42, -.06], [.02, .4]]) box(c, a, -.96, b - a, .3, '#8fcbd6', .035); poly(c, [[-1, -.64], [.58, -.64], [1, -.58], [1.02, -.22], [-1, -.22]], col); line(c, [[-.96, -.42], [.98, -.4]], .04, '#d8d2c2'); dot(c, .95, -.48, .05, '#ffe88a', .03); wheel(c, -.6, .18); wheel(c, .62, .18); };
Art.tanker = (c, f) => { shadow(c, 2.8); if (f) c.translate(0, -.015); c.beginPath(); c.roundRect(-1.36, -1.1, 1.86, .72, .3); ink(c, '#3b93b5', .055); box(c, -1.2, -.98, 1.5, .1, '#8fd0e2', 0); c.beginPath(); c.moveTo(-.45, -.92); c.quadraticCurveTo(-.24, -.66, -.45, -.56); c.quadraticCurveTo(-.66, -.66, -.45, -.92); ink(c, '#eafaff', .035); box(c, -1.36, -.38, 2.6, .12, '#4a4444'); poly(c, [[.6, -.3], [.6, -1.02], [1.04, -1.02], [1.2, -.64], [1.36, -.6], [1.36, -.26]], '#f8d12c'); poly(c, [[.72, -.64], [.72, -.92], [.98, -.92], [1.1, -.64]], '#8fcbd6', .035); dot(c, 1.29, -.44, .05, '#fff', .03); for (const x of [-1, -.62, .96]) wheel(c, x, .18); };
Art.tractor = (c, f) => { shadow(c, 1.7); if (f) c.translate(0, -.02); line(c, [[.42, -.6], [.42, -1.02]], .07, '#444'); box(c, -.02, -.66, .78, .34, '#2f7d3b'); for (const y of [-.56, -.46]) line(c, [[.46, y], [.7, y]], .03, '#174a20'); poly(c, [[-.62, -.44], [-.58, -1.16], [.02, -1.16], [.06, -.44]], '#2f7d3b'); box(c, -.48, -1.02, .4, .36, '#8fcbd6', .035); box(c, -.7, -1.24, .82, .1, '#f8d12c', .04); dot(c, -.4, -.34, .34, '#2f2a2a', .045); for (let i = 0; i < 8; i++) { const a = i * .785 + f * .35; line(c, [[-.4 + Math.cos(a) * .24, -.34 + Math.sin(a) * .24], [-.4 + Math.cos(a) * .31, -.34 + Math.sin(a) * .31]], .04, '#6b6464'); } dot(c, -.4, -.34, .15, '#f8d12c', .035); wheel(c, .56, .19); };
Art.ibex = (c, f) => { shadow(c, 1.1); c.translate(0, f ? -.1 : 0); const k = f ? .16 : 0; for (const [x, d] of [[-.26, -1], [-.14, -1], [.16, 1], [.28, 1]]) line(c, [[x, -.34], [x + d * k, -.02]], .075, '#5a3f2b'); blob(c, [[-.44, -.58], [-.1, -.7], [.3, -.66], [.38, -.42], [.1, -.28], [-.34, -.28], [-.48, -.42]], '#b98a5c'); blob(c, [[-.3, -.34], [.1, -.42], [.26, -.34], [.04, -.27]], '#f4e4c6', 0); blob(c, [[.24, -.62], [.34, -.9], [.52, -.94], [.68, -.76], [.58, -.66], [.42, -.56]], '#b98a5c', .045); c.beginPath(); c.moveTo(.4, -.9); c.quadraticCurveTo(.34, -1.38, -.16, -1.2); c.quadraticCurveTo(.2, -1.22, .28, -.86); c.closePath(); ink(c, '#4a372b', .04); for (const [x, y] of [[.32, -1.06], [.2, -1.18], [.06, -1.21]]) line(c, [[x - .03, y + .04], [x + .04, y - .03]], .025, '#a58a6e'); dot(c, .5, -.82, .028, INK); poly(c, [[.5, -.62], [.6, -.66], [.52, -.46]], '#4a372b', .025); line(c, [[-.46, -.54], [-.54, -.62]], .06); };
Art.snake = (c, f) => { shadow(c, 1.3); const p = f ? 1 : -1; const S = (w, col) => { c.beginPath(); c.moveTo(-.68, -.08); c.bezierCurveTo(-.4, -.08 - .4 * p - .1, -.2, .1 + .1 * p, .02, -.12); c.bezierCurveTo(.2, -.32 - .1 * p, .3, -.02, .46, -.3); ink(c, null, w, col); }; S(.24, INK); S(.15, '#f2e27a'); c.setLineDash([.06, .1]); S(.1, '#3f6b2c'); c.setLineDash([]); dot(c, .52, -.36, .15, '#f2e27a', .045, .11, -.2); dot(c, .57, -.4, .03, INK); if (f) { line(c, [[.66, -.34], [.8, -.32]], .03, '#d1261c'); } };
Art.scorp = (c, f) => { shadow(c, .9); for (let i = 0; i < 3; i++) line(c, [[-.12 + i * .12, -.18], [-.2 + i * .16 + (f ? .04 : -.04), 0]], .04); for (const [x, y, r] of [[-.24, -.26, .1], [-.36, -.4, .085], [-.38, -.57, .075], [-.28, -.7, .065]]) dot(c, x, y, r, '#5b4634', .04); poly(c, [[-.26, -.76], [-.1, -.68], [-.22, -.64]], '#f2641f', .03); dot(c, 0, -.2, .23, '#5b4634', .05, .14); for (const y of [-.12, -.3]) { line(c, [[.18, y], [.34, y - .04]], .05); dot(c, .42, y - .05, .09, '#7a5e45', .04, .065); } dot(c, .14, -.25, .025, '#fff'); };
Art.boulder = c => { poly(c, Array.from({ length: 9 }, (_, i) => { const a = i * .698, r = i % 2 ? .52 : .46; return [Math.cos(a) * r, Math.sin(a) * r]; }), '#b07a50', .06); line(c, [[-.3, -.1], [-.05, .02], [.05, .28]], .04); line(c, [[.1, -.32], [.24, -.1]], .035); dot(c, -.16, -.24, .08, '#cf9d72', 0, .05); };
Art.log = (c, f, w) => { c.beginPath(); c.roundRect(-w / 2, -.5, w, .5, .22); ink(c, '#8d6238', .055); c.beginPath(); c.roundRect(-w / 2 + .1, -.46, w - .4, .13, .06); ink(c, '#ab7d4b', 0); for (let x = -w / 2 + .3; x < w / 2 - .3; x += .24) line(c, [[x, -.4], [x + .07, -.24], [x, -.08]], .03, '#5e3d20'); dot(c, w / 2 - .14, -.25, .15, '#d9b07a', .045, .22); dot(c, w / 2 - .14, -.25, .07, null, .025, .11); };
Art.raft = (c, f, w) => { const n = Math.round(w); for (let i = 0; i < n; i++) { const x = -w / 2 + i * w / n; box(c, x + .02, -.5, w / n - .04, .5, i % 2 ? '#c58a4b' : '#d39a5a', .05); for (const y of [-.34, -.17]) line(c, [[x + .06, y], [x + w / n - .06, y]], .028, '#7d4f24'); } line(c, [[-w / 2 + .1, -.25], [w / 2 - .1, -.25]], .05, '#f0dcae'); };

/* ---------- الأشياء اللي تنلقط ---------- */
Art.zahr = c => { for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57; dot(c, Math.cos(a) * .13, -.3 + Math.sin(a) * .13, .115, '#fffdf4', .035, .085, a); } dot(c, 0, -.3, .075, '#f8d12c', .03); };
Art.honey = c => { c.beginPath(); c.roundRect(-.22, -.5, .44, .48, .11); ink(c, '#f0a020', .05); box(c, -.2, -.36, .4, .2, '#fff4dc', .03); for (const x of [-.09, .05]) { c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(x + Math.cos(i * 1.047) * .06, -.26 + Math.sin(i * 1.047) * .06); c.closePath(); ink(c, '#f8b72c', .02); } box(c, -.2, -.6, .4, .13, '#b5321f', .04); };
Art.flag = (c, col) => { line(c, [[0, 0], [0, -1.15]], .06, '#5b3a1c'); poly(c, [[0, -1.13], [.58, -1.0], [0, -.72]], col, .045); };
Art.warn = c => { line(c, [[0, 0], [0, -.4]], .06, '#5b3a1c'); poly(c, [[0, -1.02], [.36, -.4], [-.36, -.4]], '#f8d12c', .055); line(c, [[0, -.8], [0, -.62]], .07); dot(c, 0, -.5, .04, INK); };

/* ---------- هشام: ترنج بشماغ ---------- */
SKINS.push({ id: 'hisham', name: 'أبو شماغ', cost: -1, col: '#ffd93a', sh: '#e2a51a', hi: '#fff3b0', rx: .34, ry: .4, bump: .05, tip: 0, shem: 1 });
{
  const base = Art.char;
  Art.char = (c, id, o) => {
    base(c, id, o); if (id !== 'hisham') return;
    // شماغ وعقال
    blob(c, [[-.38, -.62], [-.36, -.86], [-.16, -1.02], [.16, -1.02], [.36, -.86], [.38, -.62], [.42, -.34], [.3, -.36], [.28, -.7], [0, -.78], [-.28, -.7], [-.3, -.36], [-.42, -.34]], '#fff8ee', .05);
    for (const [x, y] of [[-.26, -.84], [-.13, -.93], [0, -.96], [.13, -.93], [.26, -.84], [-.34, -.66], [.34, -.66], [-.36, -.5], [.36, -.5], [-.18, -.82], [0, -.86], [.18, -.82]]) poly(c, [[x, y - .035], [x + .035, y], [x, y + .035], [x - .035, y]], '#d1322a', 0);
    curve(c, [-.31, -.85], [0, -1.0], [.31, -.85], .055, '#1d1412'); curve(c, [-.3, -.79], [0, -.94], [.3, -.79], .05, '#1d1412');
  };
}

/* ---------- ناس وأشياء من الديرة ---------- */
Art.man = c => { // راعي البسطة
  shadow(c, .7); poly(c, [[-.2, -.74], [.2, -.74], [.3, -.04], [-.3, -.04]], '#fffaf0'); line(c, [[0, -.7], [0, -.4]], .025, '#cdbf9f');
  curve(c, [-.2, -.66], [-.38, -.62], [-.4, -.84], .085, '#fffaf0'); curve(c, [-.2, -.68], [-.4, -.6], [-.4, -.86], .03); dot(c, -.4, -.9, .055, '#b9794c', .03); curve(c, [.2, -.66], [.36, -.5], [.26, -.36], .06);
  dot(c, 0, -.92, .17, '#b9794c', .045, .18); poly(c, [[-.1, -.86], [.1, -.86], [.07, -.74], [-.07, -.74]], '#3a2a20', 0); for (const d of [-1, 1]) dot(c, d * .06, -.94, .022, INK);
  blob(c, [[-.22, -.72], [-.24, -1], [-.1, -1.16], [.1, -1.16], [.24, -1], [.22, -.72], [.15, -.76], [.15, -.98], [0, -1.04], [-.15, -.98], [-.15, -.76]], '#fff8ee', .04);
  for (const [x, y] of [[-.18, -.9], [.18, -.9], [-.1, -1.08], [.1, -1.08], [0, -1.1]]) dot(c, x, y, .022, '#d1322a'); curve(c, [-.19, -1.02], [0, -1.12], [.19, -1.02], .045, '#1d1412');
};
Art.dallah = c => { // دلة وفناجيل على زولية
  poly(c, [[-.46, -.02], [-.34, -.32], [.34, -.32], [.46, -.02]], '#b5321f', .045); for (let i = 0; i < 6; i++) poly(c, [[-.3 + i * .12, -.17], [-.24 + i * .12, -.25], [-.18 + i * .12, -.17], [-.24 + i * .12, -.09]], i % 2 ? '#f8d12c' : '#fff4dc', 0);
  blob(c, [[-.14, -.16], [-.2, -.34], [-.08, -.52], [-.1, -.7], [.08, -.7], [.06, -.52], [.18, -.34], [.12, -.16]], '#dfae3a', .045); poly(c, [[-.1, -.7], [0, -.92], [.08, -.7]], '#dfae3a', .04); curve(c, [.1, -.6], [.34, -.56], [.16, -.28], .05, '#8a641a'); poly(c, [[-.1, -.62], [-.34, -.7], [-.12, -.5]], '#dfae3a', .04);
  for (const x of [-.3, .3]) { poly(c, [[x - .07, -.2], [x + .07, -.2], [x + .04, -.08], [x - .04, -.08]], '#fffdf4', .03); }
};
Art.hstall = c => { Art.stall(c); box(c, -.62, -1.44, 1.24, .3, '#2f7d3b', .05); c.fillStyle = '#fff6d6'; c.font = '800 .22px "Baloo Bhaijaan 2", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'rtl'; c.fillText('بسطة هشام', 0, -1.28); };
Art.qasr = c => { // قصر طين ببرج
  shadow(c, 2); box(c, -.92, -1, 1.84, .98, MUD); poly(c, [[.3, 0], [.38, -1.5], [.84, -1.5], [.92, 0]], MUDL); poly(c, [[.66, 0], [.66, -1.48], [.83, -1.48], [.91, 0]], MUDD, 0); crenel(c, -.92, -1, 1.24); crenel(c, .36, -1.5, .5, MUDL);
  tris(c, .46, -1.2, 3, .11); tris(c, .46, -.9, 3, .11); tris(c, -.76, -.72, 7); box(c, -.44, -.56, .38, .54, '#6b3f20'); for (const y of [-.44, -.28, -.13]) line(c, [[-.42, y], [-.08, y]], .025, '#d9a566'); for (const x of [-.78, .02]) poly(c, [[x, -.3], [x, -.44], [x + .07, -.52], [x + .14, -.44], [x + .14, -.3]], '#3b2416', .03);
};
Art.fall = c => { // شلال من الشعيب
  Art.cliff(c); poly(c, [[-.42, -1.2], [-.1, -1.22], [0, -.02], [-.56, -.02]], '#4bb7cc', .04); for (const x of [-.34, -.24, -.14]) line(c, [[x, -1.12], [x - .02, -.7]], .035, '#e4fafc'); for (const x of [-.4, -.2, -.06]) line(c, [[x, -.55], [x - .02, -.16]], .035, '#e4fafc'); for (const [x, r] of [[-.56, .13], [-.34, .16], [-.08, .14], [.08, .1]]) dot(c, x, -.05, r, '#f4fdfd', .03, r * .6);
};
Art.khuzama = c => { shadow(c, .7); for (const [x, h, l] of [[-.26, .4, -.05], [-.12, .56, -.02], [.04, .48, .02], [.18, .6, .04], [.3, .42, .07]]) { line(c, [[x, 0], [x + l, -h]], .035, '#4a8a3f'); for (let i = 0; i < 4; i++) dot(c, x + l, -h - .02 + i * .075, .055 - i * .004, i % 2 ? '#a77bd0' : '#8a5bbd', .02, .045); } leaf(c, -.1, -.03, .2, -2.5, '#5aa845'); leaf(c, .12, -.03, .2, -.6, '#5aa845'); };
Art.wabr = c => { Art.rock(c); blob(c, [[-.18, -.6], [-.2, -.82], [0, -.92], [.16, -.86], [.3, -.74], [.2, -.58]], '#8d6a4a', .04); dot(c, .16, -.78, .022, INK); dot(c, .02, -.9, .05, '#6f5038', .03); };
Art.bike = (c, f) => { // دباب
  shadow(c, 1.2); wheel(c, -.36, .2); wheel(c, .38, .2); line(c, [[-.36, -.2], [-.02, -.32], [.38, -.2]], .06, '#444'); poly(c, [[-.34, -.42], [.02, -.4], [.24, -.54], [.3, -.36], [-.06, -.28]], '#d1322a', .045); line(c, [[.38, -.2], [.24, -.66]], .055, '#444'); line(c, [[.2, -.68], [.34, -.68]], .05);
  poly(c, [[-.26, -.44], [-.2, -.86], [.02, -.86], [.02, -.42]], '#fffaf0', .045); line(c, [[0, -.76], [.24, -.66]], .075, '#fffaf0'); line(c, [[0, -.72], [.24, -.63]], .025); dot(c, -.06, -1, .15, '#2f7d3b', .045); poly(c, [[-.02, -1.05], [.09, -1.04], [.09, -.94], [0, -.94]], '#8fcbd6', .025); dot(c, .46, -.5, .045, '#ffe88a', .025);
};
Art.card = c => { box(c, -.21, -.56, .42, .54, '#fff4dc', .05); box(c, -.15, -.5, .3, .26, '#2f9bb0', .025); poly(c, [[-.15, -.24], [-.03, -.42], [.05, -.32], [.1, -.38], [.15, -.24]], '#d29a62', .02); for (const y of [-.17, -.1]) line(c, [[-.13, y], [.13, y]], .025, '#a87443'); };

/* ---------- ملصق البداية: الحريق تحت جبال طويق ---------- */
Art.scene = (c, W, H, t, dusk) => { // بوحدة البكسل، الأرض عند H
  const g = c.createLinearGradient(0, 0, 0, H); (dusk ? ['#3f4d8f', '#e8785a', '#ffd08a'] : ['#59b8cf', '#a9dfe0', '#ffe9b8']).forEach((k, i) => g.addColorStop(i * .42, k)); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const u = H / 5.4, sx = W * .8, sy = H * .3; const r = c.createRadialGradient(sx, sy, 0, sx, sy, u * 2.4); r.addColorStop(0, 'rgba(255,244,190,.95)'); r.addColorStop(.2, 'rgba(255,232,150,.5)'); r.addColorStop(1, 'rgba(255,232,150,0)'); c.fillStyle = r; c.fillRect(0, 0, W, H); c.fillStyle = '#fff4c0'; c.beginPath(); c.arc(sx, sy, u * .42, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,255,255,.75)'; for (const [x, y, s] of [[.1, .16, 1], [.46, .1, .7], [.95, .2, .9]]) { const X = ((x * W + t * 6 * s) % (W + u * 3)) - u * 1.2; c.beginPath(); for (const [a, b, q] of [[0, 0, .3], [.35, -.12, .38], [.75, 0, .32], [1.05, .06, .2]]) { c.moveTo(X + a * u * s + q * u * s, y * H + b * u * s); c.arc(X + a * u * s, y * H + b * u * s, q * u * s, 0, 7); } c.fill(); }
  const ridge = (y, h, col, lineC, seed, step) => { // حافة طويق: جبال مسطحة الراس
    c.beginPath(); c.moveTo(-9, H); let x = -9, i = 0; const tops = []; while (x < W + 40) { const q = Math.abs(Math.sin(seed + i * 2.3)), top = y - h * (.45 + q * .55), w = step * (.7 + Math.abs(Math.sin(seed * 3 + i)) * .8); c.lineTo(x, y - h * .12); c.lineTo(x + w * .13, top + h * .18); c.lineTo(x + w * .18, top); c.lineTo(x + w * .74, top + h * .03); c.lineTo(x + w * .8, top + h * .22); c.lineTo(x + w, y - h * .12); tops.push([x + w * .2, x + w * .76, top]); x += w; i++; }
    c.lineTo(W + 9, H); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = u * .045; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); c.strokeStyle = lineC; c.lineWidth = u * .035; for (const [a, b, p] of tops) for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(a - k * u * .03, p + k * h * .13); c.lineTo(b - (k % 2) * u * .25, p + k * h * .13 + u * .02); c.stroke(); }
  };
  ridge(H * .72, H * .42, dusk ? '#a8637a' : '#cfa98d', dusk ? '#8a4c66' : '#b48b70', 1.7, u * 3.1); ridge(H * .8, H * .27, dusk ? '#c0704f' : '#c98f60', '#94603a', 4.1, u * 2.3);
  const at = (k, x, y, s, fl) => { c.save(); c.translate(x, y); c.scale(fl ? -s : s, s); Art[k](c, 0); c.restore(); };
  c.fillStyle = '#3d8a40'; c.strokeStyle = INK; c.lineWidth = u * .045; c.beginPath(); c.moveTo(-9, H); for (let x = -9; x < W + u; x += u * .55) c.quadraticCurveTo(x + u * .27, H * .77 - Math.abs(Math.sin(x * 3)) * u * .22, x + u * .55, H * .83); c.lineTo(W + 9, H); c.fill(); c.stroke();
  const n = Math.ceil(W / (u * 1.02)), K = ['palm', 'house', 'palm', 'citrus', 'qasr', 'palm', 'citrus', 'house', 'palm']; for (let i = -1; i <= n; i++) at(K[((i % 9) + 9) % 9], i * u * 1.02 + u * .3, H * .9 - (i % 2) * u * .05, u * .92);
  c.fillStyle = '#e0b277'; c.fillRect(0, H * .895, W, H); c.fillStyle = INK; c.fillRect(0, H * .893, W, u * .045); c.fillStyle = '#cf9a5c'; for (let i = 0; i < W / u * 2; i++) c.fillRect((i * 97.3) % W, H * .92 + (i * 31 % 10) / 10 * H * .07, u * .16, u * .035);
};

/* ---------- هشام: ثوب وطاقية ---------- */
Art.boy = (c, f = 0) => { // f: 0 واقف، 1 يلوّح، 2 ينط
  shadow(c, .62); const up = f === 2 ? -.12 : 0; c.save(); c.translate(0, up);
  for (const d of [-1, 1]) { dot(c, d * .11, -.03, .1, '#7a4a2a', .035, .05); }
  poly(c, [[-.17, -.6], [.17, -.6], [.26, -.06], [-.26, -.06]], '#fffdf6', .05); line(c, [[0, -.58], [0, -.36]], .025, '#c9bb9a'); poly(c, [[.08, -.58], [.17, -.6], [.25, -.08], [.14, -.08]], '#e9dfc8', 0); poly(c, [[-.17, -.6], [.17, -.6], [.26, -.06], [-.26, -.06]], null, .05);
  const arm = (d, a) => { const p = a ? [[d * .16, -.52], [d * .34, -.6], [d * (f === 1 ? .42 : .36), -.86]] : [[d * .16, -.52], [d * .3, -.42], [d * .28, -.26]]; curve(c, ...p, .13); curve(c, ...p, .08, '#fffdf6'); dot(c, p[2][0], p[2][1], .055, '#c98b5c', .03); };
  arm(-1, f === 2); arm(1, f > 0);
  dot(c, -.235, -.78, .05, '#c98b5c', .035); dot(c, .235, -.78, .05, '#c98b5c', .035); dot(c, 0, -.8, .235, '#d79a6a', .05, .225);
  // الطاقية
  c.beginPath(); c.moveTo(-.215, -.875); c.quadraticCurveTo(-.2, -1.09, 0, -1.09); c.quadraticCurveTo(.2, -1.09, .215, -.875); c.quadraticCurveTo(0, -.95, -.215, -.875); c.closePath(); ink(c, '#fffdf6', .045);
  for (const [x, y] of [[-.12, -.96], [0, -.98], [.12, -.96], [-.07, -1.03], [.07, -1.03]]) poly(c, [[x, y - .025], [x + .025, y], [x, y + .025], [x - .025, y]], '#c9b98e', 0);
  for (const d of [-1, 1]) { if (f === 2) curve(c, [d * .09 - .045, -.78], [d * .09, -.83], [d * .09 + .045, -.78], .032); else { dot(c, d * .09, -.79, .038, INK, 0, .046); dot(c, d * .09 - .012, -.805, .013, '#fff'); } line(c, [[d * .05, -.865], [d * .14, -.87]], .03); dot(c, d * .15, -.725, .035, 'rgba(226,84,48,.4)', 0, .022); }
  c.beginPath(); c.moveTo(-.07, -.715); c.quadraticCurveTo(0, -.63, .07, -.715); c.closePath(); ink(c, '#8c2a1c', .025); c.restore();
};
Art.name = (c, t) => { box(c, -.44, -.36, .88, .34, '#f8d12c', .045); c.fillStyle = INK; c.font = '800 .27px "Baloo Bhaijaan 2", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'rtl'; c.fillText(t, 0, -.175); };
