// لعبة ترنج الحريق
'use strict';
{
const $ = id => document.getElementById(id), cv = $('cv'), cx = cv.getContext('2d');
const HALF = 4, TRACK = 34, HOP = .13;
const ZONES = [
  { at: 0, name: 'سوق المفيجر', sub: 'بيوت الطين والبسطات', g: ['#e0b277', '#d9a869'], road: '#b98350', edge: '#8f5f34' },
  { at: 28, name: 'مهرجان الحمضيات', sub: 'انتبه من السيارات!', g: ['#d8c39a', '#d0b98c'], road: '#565459', edge: '#3d3b40' },
  { at: 62, name: 'مزارع نعام', sub: 'اركب الجذوع واعبر الساقي', g: ['#86b552', '#7bab49'], road: '#b08050', edge: '#8d6238' },
  { at: 98, name: 'درب عجلان', sub: 'وعول وصخور ودواب', g: ['#d7a172', '#cd9565'], road: '#a8714a', edge: '#80502f' },
];
const CYCLE = 136;
const LEVELS = [[0, 'حالي', '#bfe08a'], [28, 'مُزّ', '#f8d12c'], [62, 'حامض', '#ffa53a'], [98, 'حامض مرّة', '#ff7a3a'], [136, 'ترنج!', '#ff5a4a']];
const zoneOf = r => { const k = ((r % CYCLE) + CYCLE) % CYCLE; let z = 0; ZONES.forEach((q, i) => { if (k >= q.at) z = i; }); return r < 0 ? 0 : z; };

/* ---------- الحفظ ---------- */
const save = Object.assign({ best: 0, zahr: 0, own: ['trunj'], skin: 'trunj', board: [], name: '', mute: false, reach: 0 }, (() => { try { return JSON.parse(localStorage.getItem('hareeq1')) || {}; } catch { return {}; } })());
const store = () => { try { localStorage.setItem('hareeq1', JSON.stringify(save)); } catch {} };

/* ---------- الأصوات: مؤثرات بس، بدون موسيقى ---------- */
let ac;
function audio() { if (!ac) try { ac = new (window.AudioContext || webkitAudioContext)(); } catch {} if (ac?.state === 'suspended') ac.resume(); }
function tone(f0, f1, d, type = 'sine', v = .16, at = 0) {
  if (!ac || save.mute) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d);
}
function noise(d, f0, f1, v = .3, q = 1) {
  if (!ac || save.mute) return; const t = ac.currentTime, b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), a = b.getChannelData(0);
  for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.Q.value = q;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
  s.connect(f).connect(g).connect(ac.destination); s.start(t);
}
const sfx = {
  hop: () => tone(300 + Math.random() * 40, 520, .08, 'triangle', .14), bump: () => tone(140, 90, .07, 'square', .05),
  zahr: () => { tone(900, 1300, .07, 'sine', .13); tone(1350, 1700, .1, 'sine', .1, .06); }, honey: () => { tone(300, 620, .2, 'sine', .18); noise(.15, 900, 500, .1); },
  squash: () => { noise(.28, 1100, 160, .55, .8); tone(220, 50, .25, 'sawtooth', .13); }, splash: () => { noise(.5, 700, 2200, .4, .6); tone(420, 90, .3, 'sine', .16); },
  rock: () => noise(.8, 120, 90, .8, .7), warn: () => tone(660, 640, .09, 'square', .05), zone: () => { tone(190, 120, .16, 'triangle', .3); tone(240, 150, .18, 'triangle', .25, .13); }, horn: () => { tone(410, 405, .22, 'square', .035); tone(515, 510, .22, 'square', .03); }, tap: () => tone(500, 380, .05, 'triangle', .12),
};
const buzz = p => { try { navigator.vibrate?.(p); } catch {} };

/* ---------- توليد الدرب ---------- */
const mul = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const OBST = [['house2', 'stall', 'jar', 'palm', 'jar'], ['tent2', 'crates', 'lamp', 'crates', 'palm'], ['citrus', 'citrus', 'palm', 'bush', 'well'], ['rock', 'cliff2', 'acacia', 'rock', 'acacia']];
const HAZ = [
  [['cart', 2.1, 1.3, 2.3], ['goat', .95, 1.6, 2.8], ['camel', 1.4, 1, 1.7]],
  [['pickup', 2, 2, 3.4], ['sedan', 1.8, 2.6, 4.2], ['suv', 2, 2.2, 3.8], ['tanker', 2.75, 1.6, 2.5]],
  [['tractor', 1.5, 1.2, 2], ['pickup', 2, 2, 3.2], ['goat', .95, 1.8, 3]],
  [['ibex', 1, 2.6, 4.2], ['snake', 1.3, 1.5, 2.6], ['scorp', .8, 1.4, 2.8]],
];
const CARS = ['#c8372a', '#f7f2e6', '#e0a11c', '#3a7f8c', '#8a8f94'], SUVS = ['#2b3440', '#f7f2e6', '#7a2f24'];
let S; // حالة الجولة
function newRun(seed) {
  S = { seed, rnd: mul(seed), lanes: new Map(), top: -9, plan: [], path: 0, time: 0, cam: 0, started: false, score: 0, got: 0, shield: false, safe: 0, fx: [], shake: 0, zone: 0, dead: null, deadT: 0, buf: null, idle: 0,
    p: { row: 0, x: 0, fr: 0, fx: 0, tr: 0, tx: 0, t: 1, face: 1, log: null, off: 0, land: 1 } };
  while (S.top < 24) addLane();
}
const pick = a => a[Math.floor(S.rnd() * a.length)];
const rng = (a, b) => a + S.rnd() * (b - a);
function addLane() {
  const r = ++S.top, z = zoneOf(r), k = r < 0 ? -1 : r % CYCLE, L = { r, z, type: 'rest', items: [], blocks: new Set(), pick: null, seed: S.rnd() * 1e4 };
  S.lanes.set(r, L);
  const gate = ZONES.findIndex(q => q.at + 3 === k), hard = Math.min(1, Math.max(0, r) / 190), lap = Math.floor(Math.max(0, r) / CYCLE);
  if (gate >= 0) {
    L.gate = gate; L.lap = lap; for (let x = -HALF - 14; x <= HALF + 14; x++) if (Math.abs(x) > 1) L.blocks.add(x);
    S.path = 0; S.plan = ['rest']; return;
  }
  if (r < 3 || ZONES.some(q => q.at === k + 1 || q.at === k || q.at + 1 === k || q.at + 2 === k)) {
decor(L, r < 0 ? .5 : .12, (r >= 0 && r < 2) || ZONES.some(q => q.at + 2 === k)); if (ZONES.some(q => q.at + 2 === k)) S.path = 0; return;
  }
  if (!S.plan.length) {
    const n = 1 + Math.floor(S.rnd() * (1.6 + hard * 3.2)), kind = z === 2 && S.rnd() < .55 ? 'water' : 'road';
    for (let i = 0; i < n; i++) S.plan.push(kind === 'road' && z === 3 && S.rnd() < .28 ? 'boulder' : kind);
    S.plan.push('rest'); if (S.rnd() < .45 - hard * .25) S.plan.push('rest');
  }
  L.type = S.plan.shift();
  if (L.type === 'rest') { const wet = S.lanes.get(r - 1)?.type === 'water'; decor(L, wet ? .1 : .24); }
  else {
    const prev = S.lanes.get(r - 1); L.dir = prev?.type === L.type && S.rnd() < .75 ? -prev.dir : S.rnd() < .5 ? 1 : -1;
    const boost = 1 + hard * .45 + lap * .12;
    if (L.type === 'boulder') { L.period = rng(4, 6.2) / boost; L.phase = rng(0, 4); L.v = 15 * L.dir; }
    else if (L.type === 'water') {
      L.v = rng(.8, 1.7) * Math.min(1.4, boost) * L.dir; let x = 0; const raft = S.rnd() < .35;
      while (x < TRACK - 3.5) { const w = raft ? 2 + Math.floor(S.rnd() * 2) : rng(2.2, 3.6 - hard * .8); L.items.push({ k: raft ? 'raft' : 'log', w: Math.round(w * 2) / 2, x0: x + w / 2 }); x += w + rng(1.1, 2.1 + hard * .5); }
    } else {
      const h = pick(HAZ[z]); L.v = rng(h[2], h[3]) * boost * L.dir; let x = rng(0, 2);
      while (x < TRACK - h[1] - 2.4) { L.items.push({ k: h[0], w: h[1], x0: x + h[1] / 2, col: h[0] === 'sedan' ? pick(CARS) : h[0] === 'suv' ? pick(SUVS) : undefined }); x += h[1] + rng(3 - hard * .5, 7 - hard * 2.4) + Math.abs(L.v) * .25; }
    }
  }
  if (r > 3 && L.type !== 'water') {
    const q = S.rnd(), x = L.type === 'rest' ? S.path : Math.round(rng(-HALF, HALF));
    if (q < .2) L.pick = { k: 'zahr', x }; else if (q > .982 && r > 16) L.pick = { k: 'honey', x };
  }
}
function decor(L, dens, clear) {
  const old = S.path; let np = Math.max(-HALF, Math.min(HALF, old + Math.round(rng(-2, 2)))); if (L.r < 3) np = 0; S.path = np;
  const lo = Math.min(old, np), hi = Math.max(old, np), free = x => x < lo || x > hi, put = (x, k, w) => { L.items.push({ k, x: x + (w - 1) / 2, w }); for (let i = 0; i < w; i++) L.blocks.add(x + i); };
  for (let x = -HALF - 13; x <= HALF + 13; x++) {
    const out = Math.abs(x) > HALF; if (L.blocks.has(x) || (!out && (clear || !free(x)))) continue;
    if (S.rnd() > (out ? .62 : dens)) continue;
    let k = pick(OBST[L.z]), w = 1; if (k.endsWith('2')) { if (x + 1 <= HALF + 13 && (free(x + 1) || Math.abs(x + 1) > HALF) && !(x < -HALF && x + 1 >= -HALF && clear)) w = 2; else k = OBST[L.z][2]; }
    put(x, k.replace('2', ''), w);
  }
}
const wrap = x => ((x + TRACK / 2) % TRACK + TRACK) % TRACK - TRACK / 2;
const itemX = (L, i) => wrap(i.x0 - TRACK / 2 + L.v * S.time);
const bouldT = L => ((S.time + L.phase) % L.period); // 0..period
const BW = 1.15;
const bouldX = L => { const t = bouldT(L) - (L.period - 2.2 - BW); return t < BW ? null : L.dir * (-16.5 + 15 * (t - BW)); };
const bouldWarn = L => { const t = bouldT(L) - (L.period - 2.2 - BW); return t > 0 && t < BW; };

/* ---------- الحركة ---------- */
let mode = 'menu', paused = false;
function move(dx, dy) {
  if (mode !== 'play' || S.dead || paused) return;
  const p = S.p; if (p.t < 1) { S.buf = [dx, dy]; return; }
  const from = S.lanes.get(p.row), tr = p.row + dy, to = S.lanes.get(tr); if (!to || tr < -2) return;
  let tx = p.x + dx; if (dx) p.face = dx;
  if (to.type !== 'water') {
    let a = Math.round(tx); const alt = tx > a ? a + 1 : a - 1;
    if (to.blocks.has(a) || Math.abs(a) > HALF) { if (from.type === 'water' && Math.abs(tx - a) > .2 && !to.blocks.has(alt) && Math.abs(alt) <= HALF) a = alt; else { sfx.bump(); p.land = .6; return; } }
    tx = a;
  }
  Object.assign(p, { fr: p.row, fx: p.x, tr, tx, t: 0, log: null, drift: from.type === 'water' && tr === p.row ? from.v : 0 });
  S.started = true; S.idle = 0; $('hint').classList.remove('on'); sfx.hop();
}
function die(why) {
  if (S.dead) return; if (S.safe > 0 && why !== 'water' && why !== 'slow') return;
  if (S.shield && why !== 'slow' && why !== 'water') { S.shield = false; S.safe = 1.6; S.shake = .25; puff(S.p.x, S.p.row, '#f0a020', 14); sfx.honey(); buzz(40); hud(); return; }
  S.dead = why; S.deadT = 0; S.shake = .45; buzz([60, 40, 90]);
  if (why === 'water') { sfx.splash(); puff(S.p.x, S.p.row, '#d5f2f5', 18); } else { sfx.squash(); puff(S.p.x, S.p.row, SKINS.find(s => s.id === save.skin).col, 22); }
}
function puff(x, r, col, n) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = 1 + Math.random() * 3; S.fx.push({ x, y: r + .3, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .6 + 2, t: 0, d: .4 + Math.random() * .4, col, s: .05 + Math.random() * .08 }); } }
function tick(dt) {
  S.time += dt; S.safe = Math.max(0, S.safe - dt); S.shake = Math.max(0, S.shake - dt);
  S.fx = S.fx.filter(f => (f.t += dt) < f.d); for (const f of S.fx) { f.x += f.vx * dt; f.y += f.vy * dt; f.vy -= 9 * dt; }
  const p = S.p; p.land = Math.min(1, p.land + dt * 6);
  if (S.dead) { S.deadT += dt; if (S.deadT > 1 && mode === 'play') gameOver(); return; }
  if (mode !== 'play') return;
  if (p.t < 1) {
    p.t = Math.min(1, p.t + dt / HOP); if (p.drift) p.tx += p.drift * dt;
    p.x = p.fx + (p.tx - p.fx) * p.t; p.row = p.t < .5 ? p.fr : p.tr;
    if (p.t >= 1) landed();
  } else if (p.log) { p.x = itemX(S.lanes.get(p.row), p.log) + p.off; if (Math.abs(p.x) > HALF + .7) return die('water'); }
  if (S.dead) return;
  const L = S.lanes.get(p.row);
  if (L?.type === 'road') { for (const i of L.items) if (Math.abs(itemX(L, i) - p.x) < i.w / 2 + .2) return die(i.k); }
  else if (L?.type === 'boulder') { const x = bouldX(L); if (x !== null && Math.abs(x - p.x) < .72) return die('boulder'); }
  for (let r = p.row - 1; r < p.row + 7; r++) { const q = S.lanes.get(r); if (q?.type === 'boulder') { const w = bouldWarn(q); if (w && !q.w) sfx.warn(); if (!w && q.w) sfx.rock(); q.w = w; } }
  if (L?.type === 'road' && ['sedan', 'suv', 'pickup', 'tanker'].includes(L.items[0]?.k) && S.time > (S.horn || 0)) for (const i of L.items) { const d = (p.x - itemX(L, i)) * L.dir; if (d > 1.5 && d < 2.6) { sfx.horn(); S.horn = S.time + 2.5; } }
  // الكاميرا تمشي لحالها شوي شوي
  const hard = Math.min(1, S.score / 190); if (S.started) S.cam += (.28 + hard * .5) * dt;
  if (p.row > S.cam) S.cam += (p.row - S.cam) * Math.min(1, dt * 5);
  if (S.cam - p.row > V.below - .5) return die('slow');
  while (S.top < S.cam + V.above + 4) addLane();
  for (const r of S.lanes.keys()) if (r < S.cam - V.below - 6) S.lanes.delete(r); else break;
  if (S.buf && p.t >= 1) { const b = S.buf; S.buf = null; move(...b); }
}
function landed() {
  const p = S.p, L = S.lanes.get(p.tr); p.row = p.tr; p.x = p.tx; p.land = 0;
  if (L.type === 'water') { const i = L.items.find(i => Math.abs(itemX(L, i) - p.x) < i.w / 2 + .22); if (!i) return die('water'); p.log = i; const m = i.w / 2 - .25; p.off = Math.max(-m, Math.min(m, p.x - itemX(L, i))); i.dip = S.time; }
  if (L.pick && Math.abs(L.pick.x - p.x) < .6) {
    const k = L.pick.k; L.pick = null; if (k === 'zahr') { S.got++; save.zahr++; sfx.zahr(); puff(p.x, p.row, '#fffdf4', 7); } else { S.shield = true; sfx.honey(); toast('عسل الحريق!', 'يحميك من صدمة وحدة'); } hud();
  }
  if (p.row > S.score) {
    S.score = p.row; hud(); const z = zoneOf(S.score), n = Math.floor(S.score / CYCLE) * 4 + z;
    if (n > S.zone && S.score % CYCLE === ZONES[z].at + 3) { S.zone = n; save.reach = Math.max(save.reach, Math.min(3, n)); sfx.zone(); toast(ZONES[z].name, ZONES[z].sub); }
    if (chal && S.score === chal.b + 1) { sfx.zone(); toast('عدّيت ' + chal.n + '!', 'كمّل لا توقف'); }
    else if (save.best > 5 && S.score === save.best + 1) { sfx.zahr(); toast('رقم جديد!', 'هذا أبعد مكان وصلته'); }
  }
}

/* ---------- الرسم ---------- */
const V = {}; let sprites = new Map();
function resize() {
  const w = innerWidth, h = innerHeight, d = Math.min(2.5, devicePixelRatio || 1); cv.width = w * d; cv.height = h * d;
  V.w = w; V.h = h; V.d = d; V.c = Math.max(w / 30, Math.min(w / 9, h / 11.5)); V.anchor = h * .72; V.below = (h - V.anchor) / V.c; V.above = V.anchor / V.c + 2; sprites.clear();
}
function spr(key, w, h, dn, draw) { // يرسم مرة وحدة ويحفظ الصورة
  let s = sprites.get(key); if (!s) { const k = V.c * V.d, e = document.createElement('canvas'); e.width = Math.ceil(w * k); e.height = Math.ceil((h + dn) * k); const c = e.getContext('2d'); c.scale(k, k); c.translate(w / 2, h); draw(c); s = { e, w, h: h + dn, up: h }; if (sprites.size > 260) sprites.clear(); sprites.set(key, s); } return s;
}
function put(s, x, y, flip, a = 1, sx = 1, sy = 1, rot = 0) { const c = V.c; cx.save(); cx.globalAlpha = a; cx.translate(x, y); if (rot) cx.rotate(rot); cx.scale((flip ? -1 : 1) * sx * c, sy * c); cx.drawImage(s.e, -s.w / 2, -s.up, s.w, s.h); cx.restore(); }
let camY = 0;
const X = x => V.w / 2 + x * V.c, Y = r => V.anchorNow - (r - camY) * V.c + V.c * .42;
function ground(L) {
  const c = V.c, y = Y(L.r) - c * .92, Z = ZONES[L.z], h = c + 1, R = mul(L.seed * 1000);
  const f = (col, a, b, w, hh) => { cx.fillStyle = col; cx.fillRect(a, b, w, hh); };
  if (L.type === 'rest') {
    f(Z.g[((L.r % 2) + 2) % 2], 0, y, V.w, h);
    for (let i = 0; i < 9; i++) { const x = R() * V.w, yy = y + R() * c * .8, q = R(); if (L.z === 2) { cx.strokeStyle = '#4f8a35'; cx.lineWidth = c * .035; cx.beginPath(); cx.moveTo(x, yy + c * .1); cx.lineTo(x - c * .05, yy); cx.moveTo(x, yy + c * .1); cx.lineTo(x + c * .05, yy - c * .02); cx.stroke(); } else { cx.fillStyle = q > .5 ? 'rgba(90,50,20,.18)' : 'rgba(255,240,205,.35)'; cx.beginPath(); cx.ellipse(x, yy, c * (.03 + q * .05), c * .025, 0, 0, 7); cx.fill(); } }
  } else if (L.type === 'water') {
    f('#2f9bb0', 0, y, V.w, h); const up = S.lanes.get(L.r + 1), dn = S.lanes.get(L.r - 1);
    cx.strokeStyle = 'rgba(215,246,248,.6)'; cx.lineWidth = c * .045; cx.lineCap = 'round'; for (let i = 0; i < 7; i++) { const x = X(wrap(R() * TRACK + L.v * S.time * 1.1)), yy = y + (.15 + R() * .7) * c, w = c * (.25 + R() * .4); cx.beginPath(); cx.moveTo(x, yy); cx.quadraticCurveTo(x + w / 2, yy - c * .06, x + w, yy); cx.stroke(); }
    if (up?.type !== 'water') { f('#8d6238', 0, y, V.w, c * .16); f('#216f80', 0, y + c * .16, V.w, c * .07); } if (dn?.type !== 'water') f('#b98a5c', 0, y + h - c * .09, V.w, c * .1);
  } else {
    f(Z.road, 0, y, V.w, h); const up = S.lanes.get(L.r + 1), dn = S.lanes.get(L.r - 1), same = q => q && q.type !== 'rest' && q.type !== 'water';
    if (L.z === 1) { if (same(up)) for (let x = -16; x < 16; x += 1.6) f('#f3ead2', X(x), y - c * .03, c * .75, c * .06); else f('#f8d12c', 0, y + c * .05, V.w, c * .05); if (!same(dn)) f(Z.edge, 0, y + h - c * .08, V.w, c * .08); }
    else { for (const k of [.3, .68]) f('rgba(80,45,20,.17)', 0, y + c * k, V.w, c * .07); for (let i = 0; i < 6; i++) f('rgba(255,235,200,.25)', R() * V.w, y + R() * c * .85, c * .1, c * .04); if (!same(up)) f(Z.edge, 0, y, V.w, c * .06); if (!same(dn)) f(Z.edge, 0, y + h - c * .06, V.w, c * .06); }
    if (L.type === 'boulder') { f('rgba(80,40,20,.28)', 0, y + c * .16, V.w, c * .66); for (let i = 0; i < 8; i++) { cx.fillStyle = '#8b5a38'; cx.beginPath(); cx.arc(R() * V.w, y + c * (.25 + R() * .5), c * .05, 0, 7); cx.fill(); } }
  }
}
const SIZE = { house: [2.2, 1.5], tent: [2.2, 1.6], cliff: [2.2, 1.5], camel: [2.1, 1.5], cart: [2.7, 1.3], tanker: [3, 1.3], pickup: [2.3, 1.2], suv: [2.3, 1.3], sedan: [2, 1.1], tractor: [1.9, 1.5] };
function things(L, pl) {
  const y = Y(L.r), c = V.c, vis = V.w / 2 / c + 2, near = pl && !S.dead ? S.p : null;
  if (L.gate !== undefined) {
    const z = L.gate; for (const x of L.blocks) if (Math.abs(x) > 2 && Math.abs(x) < vis) put(spr('wall' + z, 1.3, 1.4, .15, q => Art.wall(q, z)), X(x), y);
    const hid = S.p.row > L.r && S.p.row < L.r + 3 ? .5 : 1; put(spr('gate' + z + L.lap, 5.2, 3, .2, q => Art.gate(q, z, ZONES[z].name + (L.lap ? ' ' + (L.lap + 1) : ''))), X(0), y, 0, hid);
  }
  if (L.pick) { const k = L.pick.k, b = Math.sin(S.time * 4 + L.r) * .05; cx.fillStyle = 'rgba(42,26,18,.2)'; cx.beginPath(); cx.ellipse(X(L.pick.x), y - c * .06, c * .18, c * .06, 0, 0, 7); cx.fill(); put(spr(k, 1, 1, .2, Art[k]), X(L.pick.x), y - c * (.12 + b)); }
  if (L.type === 'rest') for (const i of L.items) { if (Math.abs(i.x) > vis + 1) continue; const [w, h] = SIZE[i.k] || [1.3, 1.5]; const hid = S.p.row === L.r + 1 && Math.abs(S.p.x - i.x) < i.w / 2 + .1 ? .6 : 1; put(spr(i.k, w, h, .2, Art[i.k]), X(i.x), y, 0, hid); }
  else if (L.type === 'boulder') {
    const w = bouldWarn(L), sx = X(-L.dir * (HALF - .1)); if (w && Math.floor(S.time * 9) % 2) put(spr('warn', 1, 1.2, .1, Art.warn), sx, y); else if (!w) put(spr('warn', 1, 1.2, .1, Art.warn), sx, y, 0, .4);
    const x = bouldX(L); if (x !== null && Math.abs(x) < vis + 1) { put(spr('boulder', 1.2, .6, .6, Art.boulder), X(x), y - c * .5, 0, 1, 1, 1, x * 2); if (Math.random() < .5) S.fx.push({ x: x - L.dir * .5, y: L.r, vx: 0, vy: 1.5, t: 0, d: .4, col: '#e3bd92', s: .1 }); }
  } else for (const i of L.items) {
    const x = itemX(L, i); if (Math.abs(x) > vis + 1) continue; const fl = L.type === 'water', f = fl ? 0 : Math.floor(S.time * (i.k === 'ibex' ? 5 : 6) + i.x0) % 2; const [w, h] = fl ? [i.w + .15, .7] : SIZE[i.k] || [1.7, 1.5];
    const dip = fl ? (Math.sin(S.time * 2 + i.x0) * .025 + (S.p.log === i ? .06 : 0)) * c : 0; put(spr(i.k + f + i.w + (i.col || ''), w, h, .2, q => fl ? Art[i.k](q, f, i.w) : Art[i.k](q, f, i.col)), X(x), y - (fl ? c * .14 : 0) + dip, L.dir < 0);
  }
  const fl = (r, col, t) => { if (r !== L.r || r < 4) return; const x = X(-HALF - .1); put(spr('flag' + col, 1.4, 1.3, .1, q => Art.flag(q, col)), x, y); cx.font = `700 ${c * .27}px "Baloo Bhaijaan 2"`; cx.textAlign = 'left'; cx.textBaseline = 'middle'; cx.direction = 'rtl'; cx.lineWidth = c * .1; cx.strokeStyle = INK; cx.lineJoin = 'round'; cx.strokeText(t, x + c * .62, y - c * .92); cx.fillStyle = '#fff6d6'; cx.fillText(t, x + c * .62, y - c * .92); };
  if (mode !== 'menu') { if (chal) fl(chal.b, '#f2641f', chal.n); if (save.best && save.best !== chal?.b) fl(save.best, '#2f7d3b', 'رقمك'); }
}
function player() {
  const p = S.p, c = V.c, r = p.t < 1 ? p.fr + (p.tr - p.fr) * p.t : p.row, y = Y(r), hop = p.t < 1 ? Math.sin(p.t * Math.PI) * .42 : 0, L = S.lanes.get(p.row), ly = L?.type === 'water' && p.t >= 1 ? c * .3 : 0;
  if (S.dead === 'water') { const k = Math.min(1, S.deadT * 2.5); if (k < 1) put(spr('sad' + save.skin, 1.3, 1.4, .1, q => Art.char(q, save.skin, { sad: 1 })), X(p.x), y + k * c * .3, 0, 1 - k); cx.strokeStyle = '#eafaff'; cx.lineWidth = c * .05; for (const o of [0, .35]) { const q = S.deadT * 1.6 - o; if (q > 0 && q < 1) { cx.globalAlpha = 1 - q; cx.beginPath(); cx.ellipse(X(p.x), y - c * .3, c * q * .9, c * q * .35, 0, 0, 7); cx.stroke(); cx.globalAlpha = 1; } } return; }
  if (S.dead && S.dead !== 'slow') { const k = Math.min(1, S.deadT * 9); put(spr('splat' + save.skin, 1.7, .8, .5, q => Art.splat(q, save.skin)), X(p.x), y, 0, 1, .5 + k * .5, .5 + k * .5); return; }
  cx.fillStyle = 'rgba(42,26,18,.26)'; cx.beginPath(); cx.ellipse(X(p.x), y - c * .03 - ly, c * (.3 - hop * .2), c * .09, 0, 0, 7); cx.fill();
  const st = p.t < 1 ? 1 : 0, bl = !st && S.time % 3.1 < .13, l = Math.min(1, p.land), sq = p.t < 1 ? 1.1 : 1 - Math.sin(l * Math.PI) * .18 + Math.sin(S.time * 3.4) * .012;
  if (S.shield || S.safe > 0) { cx.globalAlpha = S.safe > 0 ? .3 + .3 * Math.sin(S.time * 25) : .45; cx.fillStyle = '#ffc13a'; cx.beginPath(); cx.ellipse(X(p.x), y - c * (.55 + hop) - ly, c * .6, c * .68, 0, 0, 7); cx.fill(); cx.globalAlpha = 1; }
  put(spr('ch' + save.skin + st + (bl ? 'b' : ''), 1.4, 1.5, .1, q => Art.char(q, save.skin, { step: st, blink: bl })), X(p.x), y - hop * c - ly, p.face < 0, S.safe > 0 && Math.sin(S.time * 30) > .4 ? .5 : 1, 2 - sq, sq, p.t < 1 ? (p.tx - p.fx) * .12 * Math.sin(p.t * 3.14) : 0);
}
function draw() {
  const target = mode === 'menu' ? V.h * .39 : V.anchor; V.anchorNow = V.anchorNow === undefined ? target : V.anchorNow + (target - V.anchorNow) * .12;
  camY = S.cam; cx.setTransform(V.d, 0, 0, V.d, 0, 0); if (S.shake > 0) cx.translate((Math.random() - .5) * S.shake * V.c * .5, (Math.random() - .5) * S.shake * V.c * .5);
  const lo = Math.floor(camY - (V.h - V.anchorNow) / V.c) - 1, hi = Math.ceil(camY + V.anchorNow / V.c) + 2, pr = S.p.t < 1 ? Math.min(S.p.fr, S.p.tr) : S.p.row;
  for (let r = hi; r >= lo; r--) { const L = S.lanes.get(r); if (L) ground(L); else { cx.fillStyle = ZONES[0].g[Math.abs(r) % 2]; cx.fillRect(0, Y(r) - V.c * .92, V.w, V.c + 1); } }
  for (let r = hi; r >= lo; r--) { const L = S.lanes.get(r); if (L) things(L); if (r === pr) player(); }
  for (const f of S.fx) { cx.globalAlpha = 1 - f.t / f.d; cx.fillStyle = f.col; cx.beginPath(); cx.arc(X(f.x), Y(f.y), f.s * V.c, 0, 7); cx.fill(); } cx.globalAlpha = 1;
  const side = V.w / 2 - (HALF + .55) * V.c; if (side > 4) { cx.fillStyle = 'rgba(24,42,30,.34)'; cx.fillRect(0, 0, side, V.h); cx.fillRect(V.w - side, 0, side, V.h); }
}

/* ---------- الواجهة ---------- */
let toastT; function toast(a, b) { $('toast').firstElementChild.textContent = a; $('toast').lastElementChild.textContent = b; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), 1900); }
function hud() { $('score').textContent = S.score; $('zahr').textContent = S.got; $('hon').hidden = !S.shield; const l = LEVELS.filter(q => S.score >= q[0]).pop(); $('lvl').textContent = l[1]; $('lvl').style.color = l[2]; }
const show = id => { for (const s of document.querySelectorAll('.sheet')) s.hidden = s.id !== id; $('hud').hidden = mode !== 'play'; $('title').hidden = id !== 'menu'; };
const q = new URLSearchParams(location.search); let chal = null;
if (+q.get('b') > 0 && +q.get('s')) chal = { b: Math.min(9999, Math.floor(+q.get('b'))), s: Math.floor(+q.get('s')) >>> 0, n: (q.get('n') || 'خويك').replace(/[<>]/g, '').slice(0, 14) };
function menu() {
  mode = 'menu'; newRun(chal ? chal.s : Math.random() * 1e9 >>> 0); show('menu'); $('best').textContent = save.best; $('tot').textContent = save.zahr;
  document.querySelectorAll('#road li').forEach((e, i) => e.classList.toggle('on', save.best > 0 && i <= save.reach));
  $('chal').hidden = !chal; if (chal) $('chal').textContent = `${chal.n} يتحداك! وصل ${chal.b}، تقدر تعدّيه؟`;
  $('skins').replaceChildren(...SKINS.map(s => {
    const own = save.own.includes(s.id), b = document.createElement('button'), k = document.createElement('canvas'), t = document.createElement('span'); k.width = k.height = 144; const c = k.getContext('2d'); c.scale(118, 118); c.translate(.61, 1.14); Art.char(c, s.id); if (!own) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(16,48,38,.62)'; c.fillRect(-2, -2, 4, 4); }
    t.textContent = own ? s.name : s.cost + ' زهرة'; b.append(k, t); b.className = save.skin === s.id ? 'on' : ''; b.setAttribute('aria-label', own ? s.name : `${s.name}، يفتح بـ ${s.cost} زهرة`); b.setAttribute('aria-pressed', save.skin === s.id);
    b.onclick = () => { audio(); if (own) save.skin = s.id; else if (save.zahr >= s.cost) { save.zahr -= s.cost; save.own.push(s.id); save.skin = s.id; toast(s.name + ' صار معك!', 'مبروك'); } else { sfx.bump(); toast(s.name, `باقي لك ${s.cost - save.zahr} زهرة وتفتحه`); return; } sfx.zahr(); store(); menu(); }; return b;
  }));
}
function start() { audio(); sfx.tap(); save.name = $('nick').value.trim().slice(0, 14); store(); mode = 'play'; paused = false; newRun(chal ? chal.s : Math.random() * 1e9 >>> 0); hud(); show(''); $('hint').classList.add('on'); document.activeElement?.blur(); }
const WHY = { water: ['طحت بالساقي!', 'الترنج ما يعرف يسبح'], slow: ['نمت بالدرب؟', 'لا توقف واجد، الدرب يمشي'], cart: ['صرت عصير!', 'عربية الحمار ما وقفت لك'], goat: ['أكلتك العنز!', 'ما خلّت إلا الورق'], camel: ['دعسك البعير!', 'هو حتى ما انتبه'], tractor: ['حراثة كاملة!', 'صرت سماد للمزرعة'], ibex: ['نطحك الوعل!', 'هذي ديرته مو ديرتك'], snake: ['قرصك الداب!', 'انتبه وين تحط رجلك'], scorp: ['لدغك العقرب!', 'صغير بس يوجع'], boulder: ['صخرة من فوق!', 'لا شفت اللوحة تومض، وقف'], car: ['صرت عصير!', 'ترنج فرش على الإسفلت'] };
function gameOver() {
  const s = S.score, rec = s > save.best; save.best = Math.max(s, save.best); if (s > 0) { save.board.push({ n: save.name || 'ترنج', s }); save.board.sort((a, b) => b.s - a.s); save.board.length = Math.min(10, save.board.length); } store(); mode = 'over'; show('over');
  const w = WHY[S.dead] || WHY.car; $('why').textContent = w[0]; $('why2').textContent = w[1]; $('fs').textContent = s; $('fb').textContent = save.best; $('fz').textContent = S.got; $('where').textContent = ZONES[zoneOf(s)].name; $('rec').hidden = !rec || !s; $('beat').hidden = !chal; if (chal) $('beat').textContent = s > chal.b ? `عدّيت ${chal.n}! ردّ له التحدي` : `باقي لك ${chal.b - s + 1} وتعدّي ${chal.n}`;
  const k = $('juice'), c = k.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 300, 220); c.scale(150, 150); c.translate(1, 1.24); if (['water', 'slow'].includes(S.dead)) Art.char(c, save.skin, { sad: 1 }); else { c.translate(0, -.2); Art.splat(c, save.skin); }
}
async function share() {
  sfx.tap(); const n = save.name || 'خويك', url = `${location.origin}${location.pathname}?s=${S.seed}&b=${Math.max(1, S.score)}&n=${encodeURIComponent(n)}`, text = `وصلت ${S.score} في لعبة ترنج الحريق، تقدر تعدّيني؟`;
  try { if (navigator.share) return await navigator.share({ title: 'ترنج الحريق', text, url }); } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text + '\n' + url); toast('انتسخ الرابط', 'أرسله لخويك بالواتساب'); } catch { $('link').hidden = false; $('link').value = url; $('link').select(); }
}
function board() { sfx.tap(); show('boardS'); $('rows').replaceChildren(...(save.board.length ? save.board.map((b, i) => { const l = document.createElement('li'), a = document.createElement('span'), c = document.createElement('b'); a.textContent = `${i + 1}. ${b.n}`; c.textContent = b.s; l.append(a, c); return l; }) : [Object.assign(document.createElement('li'), { textContent: 'ما فيه أحد للحين. العب وخلّ اسمك أول واحد.' })])); }
function setPause(v) { if (mode !== 'play' || S.dead) return; paused = v; $('pauseS').hidden = !v; }
const muteUI = () => { for (const b of document.querySelectorAll('.mute')) { b.setAttribute('aria-pressed', save.mute); b.setAttribute('aria-label', save.mute ? 'شغّل الصوت' : 'اقفل الصوت'); } };
document.querySelectorAll('.mute').forEach(b => b.onclick = () => { save.mute = !save.mute; store(); muteUI(); audio(); sfx.tap(); }); muteUI();
$('nick').value = save.name; $('go').onclick = start; $('again').onclick = start; $('home').onclick = () => { sfx.tap(); menu(); }; $('share').onclick = share; $('openB').onclick = () => { audio(); board(); }; $('backB').onclick = () => { sfx.tap(); menu(); }; $('pause').onclick = () => setPause(true); $('resume').onclick = () => setPause(false); $('quit').onclick = () => { paused = false; $('pauseS').hidden = true; menu(); };
$('nick').onkeydown = e => { if (e.key === 'Enter') start(); };
const KEYS = { ArrowUp: [0, 1], KeyW: [0, 1], Space: [0, 1], ArrowDown: [0, -1], KeyS: [0, -1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (e.code === 'Escape' || e.code === 'KeyP') return setPause(!paused); const k = KEYS[e.code]; if (mode === 'play' && k) { e.preventDefault(); if (!e.repeat) move(...k); } else if (mode === 'over' && (e.code === 'Space' || e.code === 'Enter') && e.target.tagName !== 'BUTTON') { e.preventDefault(); start(); } });
let tp = null;
cv.addEventListener('pointerdown', e => { audio(); tp = { x: e.clientX, y: e.clientY, id: e.pointerId, used: false }; });
addEventListener('pointermove', e => { if (!tp || tp.used || e.pointerId !== tp.id) return; const dx = e.clientX - tp.x, dy = e.clientY - tp.y; if (Math.hypot(dx, dy) < 22) return; tp.used = true; Math.abs(dx) > Math.abs(dy) ? move(Math.sign(dx), 0) : move(0, dy < 0 ? 1 : -1); });
addEventListener('pointerup', e => { if (tp && !tp.used && e.pointerId === tp.id) move(0, 1); tp = null; }); addEventListener('pointercancel', () => tp = null);
addEventListener('contextmenu', e => { if (e.target === cv) e.preventDefault(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) setPause(true); });
addEventListener('resize', resize);
let last = 0; function loop(t) { const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; if (!paused && !window.HOLD) tick(dt); draw(); requestAnimationFrame(loop); }
resize(); menu(); requestAnimationFrame(loop);
document.fonts?.load('800 20px "Baloo Bhaijaan 2"', 'ترنج').then(() => sprites.clear());
document.fonts?.ready.then(() => sprites.clear());
window.hareeq = { tick, move, draw, itemX, bouldX, bouldT, BW, newRun, get S() { return S; }, get mode() { return mode; }, V, zoneOf }; // للتجربة
}
