// لعبة ترنج الحريق
'use strict';
{
const $ = id => document.getElementById(id), cv = $('cv'), cx = cv.getContext('2d');
const HALF = 4, TRACK = 34, HOP = .13;
const ZONES = [
  { at: 0, name: 'سوق المفيجر', sub: 'بيوت الطين والبسطات', g: ['#e6ba80', '#dcae6f'], road: '#b98350', edge: '#8f5f34', tint: [255, 226, 160, .10] },
  { at: 28, name: 'مهرجان الحمضيات', sub: 'انتبه من السيارات!', g: ['#dccaa2', '#d3bf93'], road: '#565459', edge: '#3d3b40', tint: [255, 250, 225, .05] },
  { at: 62, name: 'مزارع نعام', sub: 'اركب الجذوع واعبر الساقي', g: ['#8cbb56', '#80b04c'], road: '#b08050', edge: '#8d6238', tint: [255, 240, 150, .10] },
  { at: 96, name: 'شعاب الحريق', sub: 'إذا ومضت اللوحة، السيل جاك', g: ['#c3a284', '#b99777'], road: '#a3805f', edge: '#7a5a42', tint: [70, 110, 150, .24], rain: 1 },
  { at: 130, name: 'درب عجلان', sub: 'وعول وصخور ودواب', g: ['#dda777', '#d29a69'], road: '#a8714a', edge: '#80502f', tint: [255, 120, 50, .17] },
];
const CYCLE = 168;
const LEVELS = [[0, 'حالي', '#bfe08a'], [28, 'مُزّ', '#f8d12c'], [62, 'حامض', '#ffa53a'], [96, 'حامض مرّة', '#ff7a3a'], [130, 'يفقّع!', '#ff5a4a'], [168, 'ترنج أصلي!', '#ff7ab0']];
const zoneOf = r => { const k = ((r % CYCLE) + CYCLE) % CYCLE; let z = 0; ZONES.forEach((q, i) => { if (k >= q.at) z = i; }); return r < 0 ? 0 : z; };

/* ---------- الحفظ ---------- */
const save = Object.assign({ best: 0, zahr: 0, own: ['trunj'], skin: 'trunj', board: [], name: '', mute: false, cards: [], task: 0, prog: 0 }, (() => { try { return JSON.parse(localStorage.getItem('hareeq1')) || {}; } catch { return {}; } })());
const store = () => { try { localStorage.setItem('hareeq1', JSON.stringify(save)); } catch {} };

/* ---------- الأصوات: مؤثرات بس، بدون موسيقى ---------- */
let ac;
function audio() { if (!ac) try { ac = new (window.AudioContext || webkitAudioContext)(); } catch {} if (ac?.state === 'suspended') ac.resume(); if (ac) Live.init(ac, () => !save.mute); }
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
  rock: () => noise(.8, 120, 90, .8, .7), warn: () => tone(660, 640, .09, 'square', .05), zone: () => { tone(190, 120, .16, 'triangle', .3); tone(240, 150, .18, 'triangle', .25, .13); }, tap: () => tone(500, 380, .05, 'triangle', .12),
};
const buzz = p => { try { navigator.vibrate?.(p); } catch {} };

/* ---------- توليد الدرب ---------- */
const mul = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const OBST = [['house2', 'stall', 'jar', 'palm', 'man', 'qasr2', 'dallah'], ['tent2', 'crates', 'lamp', 'man', 'palm', 'crates'], ['citrus', 'citrus', 'palm', 'bush', 'well', 'citrus'], ['rock', 'fall2', 'acacia', 'khuzama', 'wabr'], ['rock', 'cliff2', 'acacia', 'wabr', 'khuzama']];
const HAZ = [
  [['cart', 2.1, 1.3, 2.3], ['goat', .95, 1.6, 2.8], ['camel', 1.4, 1, 1.7]],
  [['pickup', 2, 2, 3.4], ['sedan', 1.8, 2.6, 4.2], ['suv', 2, 2.2, 3.8], ['tanker', 2.75, 1.6, 2.5], ['bike', 1.15, 3.4, 5]],
  [['tractor', 1.5, 1.2, 2], ['pickup', 2, 2, 3.2], ['goat', .95, 1.8, 3], ['bike', 1.15, 3, 4.4]],
  [['goat', .95, 1.8, 3], ['camel', 1.4, 1.2, 2.1], ['pickup', 2, 2.2, 3.4]],
  [['ibex', 1, 2.6, 4.2], ['snake', 1.3, 1.5, 2.6], ['scorp', .8, 1.4, 2.8]],
];
const CARS = ['#c8372a', '#f7f2e6', '#e0a11c', '#3a7f8c', '#8a8f94'], SUVS = ['#2b3440', '#f7f2e6', '#7a2f24'];
let S; // حالة الجولة
function newRun(seed) {
  S = { seed, rnd: mul(seed), lanes: new Map(), top: -9, plan: [], path: 0, time: 0, cam: 0, started: false, score: 0, got: 0, shield: false, safe: 0, st: {}, light: [255, 226, 160, .1], night: 0, fx: [], shake: 0, zone: 0, dead: null, deadT: 0, buf: null, idle: 0,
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
decor(L, r < 0 ? .5 : .12, (r >= 0 && r < 2) || ZONES.some(q => q.at + 2 === k)); if (ZONES.some(q => q.at + 2 === k)) S.path = 0; const hz = ZONES.findIndex(q => q.at + 1 === k); if (hz >= 0 && r > 0) { for (const x of [-3, 3]) if (!L.blocks.has(x)) { L.boy = x; L.blocks.add(x); L.items = L.items.filter(i => i.x !== x); break; } } if (r === 1) { L.items = L.items.filter(i => Math.abs(i.x) > HALF); L.boy = 2; L.blocks.add(2); L.items.push({ k: 'hstall', x: 3, w: 1 }); L.blocks.add(3); } return;
  }
  if (!S.plan.length) {
    const n = 1 + Math.floor(S.rnd() * (1.6 + hard * 3.2)), kind = (z === 2 && S.rnd() < .55) || (z === 3 && S.rnd() < .3) ? 'water' : 'road';
    for (let i = 0; i < n; i++) S.plan.push(kind !== 'road' ? kind : z === 4 && S.rnd() < .28 ? 'boulder' : z === 3 && S.rnd() < .5 ? 'flood' : kind);
    S.plan.push('rest'); if (S.rnd() < .45 - hard * .25) S.plan.push('rest');
  }
  L.type = S.plan.shift();
  if (L.type === 'rest') { const wet = S.lanes.get(r - 1)?.type === 'water'; decor(L, wet ? .1 : .24); }
  else {
    const prev = S.lanes.get(r - 1); L.dir = prev?.type === L.type && S.rnd() < .75 ? -prev.dir : S.rnd() < .5 ? 1 : -1;
    const boost = 1 + hard * .45 + lap * .12;
    if (L.type === 'boulder' || L.type === 'flood') { L.period = rng(4, 6.2) / boost; L.phase = rng(0, 4); L.v = 15 * L.dir; }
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
    if (q < .2) L.pick = { k: 'zahr', x }; else if (q > .982 && r > 16) L.pick = { k: 'honey', x }; else if (q > .955 && r > 9) L.pick = { k: 'card', x };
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
const BW = 1.15, near = (a, b) => Math.abs(a - b);
const flood = L => { const t = (S.time + L.phase) % L.period - (L.period - 2.2 - BW) - BW; return t < 0 ? null : [L.dir * (-16.5 + 15 * t), L.dir * (-16.5 + 15 * (t - 1.05))]; };
const wet = (L, x) => { const f = flood(L); return f && x > Math.min(...f) && x < Math.max(...f); };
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
    if (to.blocks.has(a) || Math.abs(a) > HALF) { if (from.type === 'water' && Math.abs(tx - a) > .2 && !to.blocks.has(alt) && Math.abs(alt) <= HALF) a = alt; else { sfx.bump(); p.land = .6; if (to.boy === a) greet(to); else if (Math.random() < .3) talk('bump'); return; } }
    tx = a;
  }
  Object.assign(p, { fr: p.row, fx: p.x, tr, tx, t: 0, log: null, drift: from.type === 'water' && tr === p.row ? from.v : 0 });
  if (!S.started) { talk('start', 1); Live.say('yalla', 1); } S.started = true; S.idle = S.time; $('hint').classList.remove('on'); sfx.hop();
}
function greet(L) { if (L.met) return; L.met = 1; L.cheer = S.time + 3; S.got += 3; save.zahr += 3; sfx.zahr(); Live.say('hisham', 1); puff(L.boy, L.r, '#fffdf4', 12); S.hsay = { r: L.r, t: 'كفو يا ترنج! خذ 3 زهرات', e: S.time + 2.6 }; hud(); }
function talk(k, force) { const a = Live.LINES[k]; if (!a || (S.hsay && S.time < S.hsay.e) || (!force && S.time < (S.quiet || 0))) return; S.say = { t: a[Math.floor(Math.random() * a.length)], e: S.time + 1.9 }; S.quiet = S.time + 3.2; }
function count(k, n = 1) { S.st[k] = (S.st[k] || 0) + n; const q = Live.TASKS[save.task]; if (!q || q[0] !== k) return; save.prog = k === 'score' ? Math.max(save.prog, S.score) : save.prog + n; if (save.prog >= q[1]) { save.task++; save.prog = 0; save.zahr += q[3]; sfx.zone(); toast('كمّلت المهمة!', `${q[2]}، ولك ${q[3]} زهرة`); if (Live.TASKS[save.task]?.[0] === 'score' && S.score) count('score', 0); } store(); }
const KIND = k => ['sedan', 'suv', 'pickup', 'tanker', 'bike'].includes(k) ? 'car' : k;
function dodge(k) { count('near'); Live.whoosh(); talk(KIND(k)); }
function die(why) {
  if (S.dead) return; if (S.safe > 0 && why !== 'water' && why !== 'slow') return;
  if (S.shield && why !== 'slow' && why !== 'water') { S.shield = false; S.safe = 1.6; S.shake = .25; puff(S.p.x, S.p.row, '#f0a020', 14); sfx.honey(); buzz(40); hud(); return; }
  S.dead = why; S.deadT = 0; S.shake = .45; buzz([60, 40, 90]);
  if (why === 'water') { sfx.splash(); setTimeout(() => Live.say('water', 1), 250); puff(S.p.x, S.p.row, '#d5f2f5', 18); } else { sfx.squash(); if (why === 'flood') { Live.flood(); sfx.splash(); } if (['sedan', 'suv', 'pickup', 'tanker', 'bike'].includes(why)) Live.horn((S.p.x) / 6, why === 'tanker'); setTimeout(() => Live.say(['flood'].includes(why) ? 'water' : ['snake', 'scorp', 'ibex', 'goat', 'boulder'].includes(why) ? 'ah' : 'aseer', 1), 300); puff(S.p.x, S.p.row, SKINS.find(s => s.id === save.skin).col, 22); }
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
  if (S.started && S.time - S.idle > 3.4) { S.idle = S.time + 4; talk('idle'); Live.say('hurry'); }
  const L = S.lanes.get(p.row);
  if (L?.type === 'road') { for (const i of L.items) { const d = Math.abs(itemX(L, i) - p.x) - i.w / 2; if (d < .2) return die(i.k); if (d < .75) p.risk = i.k; } }
  else if (L?.type === 'flood') { if (wet(L, p.x)) return die('flood'); const f = flood(L); if (f && Math.abs(f[0] - p.x) < 5) p.risk = 'flood'; }
  else if (L?.type === 'boulder') { const x = bouldX(L); if (x !== null && Math.abs(x - p.x) < .72) return die('boulder'); if (x !== null && Math.abs(x - p.x) < 5) p.risk = 'boulder'; }
  for (let r = p.row - 1; r < p.row + 7; r++) { const q = S.lanes.get(r); if (q?.type === 'boulder' || q?.type === 'flood') { const w = bouldWarn(q); if (w && !q.w) sfx.warn(); if (!w && q.w) q.type === 'flood' ? Live.flood() : sfx.rock(); q.w = w; } if (q?.type === 'road' && r < p.row + 4) for (const i of q.items) { const x = itemX(q, i), d = (p.x - x) * q.dir; if (d > 0 && d < 1.6 && S.time > (i.snd || 0)) { i.snd = S.time + 4; Live.near(i.k, x / 6, 1 / (1 + Math.abs(r - p.row) * .55)); } } }
  if (L?.type === 'road' && KIND(L.items[0]?.k) === 'car' && S.time > (S.horn || 0)) for (const i of L.items) { const x = itemX(L, i), d = (p.x - x) * L.dir; if (d > 1.4 && d < 3) { Live.horn(x / 6, i.k === 'tanker'); S.horn = S.time + 1.8; } }
  // الكاميرا تمشي لحالها شوي شوي
  const hard = Math.min(1, S.score / 190); if (S.started) S.cam += (.28 + hard * .5) * dt;
  if (p.row > S.cam) S.cam += (p.row - S.cam) * Math.min(1, dt * 5);
  if (S.cam - p.row > V.below - .5) return die('slow');
  while (S.top < S.cam + V.above + 4) addLane();
  for (const r of S.lanes.keys()) if (r < S.cam - V.below - 6) S.lanes.delete(r); else break;
  if (S.buf && p.t >= 1) { const b = S.buf; S.buf = null; move(...b); }
}
function landed() {
  const p = S.p, L = S.lanes.get(p.tr), was = S.lanes.get(p.fr); if (p.risk && p.tr !== p.fr) dodge(p.risk); p.risk = null; p.row = p.tr; p.x = p.tx; p.land = 0;
  if (L.type === 'water') { const i = L.items.find(i => Math.abs(itemX(L, i) - p.x) < i.w / 2 + .22); if (!i) return die('water'); p.log = i; if (was?.type !== 'water') talk('log'); count('log'); const m = i.w / 2 - .25; p.off = Math.max(-m, Math.min(m, p.x - itemX(L, i))); i.dip = S.time; }
  if (L.type === 'rest' && L.z < 2 && S.time > (S.shop || 0)) { const m = L.items.find(i => ['man', 'stall', 'crates'].includes(i.k) && Math.abs(i.x - p.x) < 4); if (m) { S.shop = S.time + 9; Live.say('shop', 0, (m.x - p.x) / 5, .7); } }
  if (L.pick && Math.abs(L.pick.x - p.x) < .6) {
    const k = L.pick.k; L.pick = null; if (k === 'card') { const left = Live.CARDS.map((_, i) => i).filter(i => !save.cards.includes(i)); sfx.honey(); if (left.length) { const i = left[Math.floor(Math.random() * left.length)]; save.cards.push(i); S.newCard = i; Live.say('card', 1); toast('بطاقة: ' + Live.CARDS[i][0], 'تقراها في بطاقات الحريق'); count('card'); } else { S.got += 5; save.zahr += 5; toast('عندك كل البطاقات!', 'ولك 5 زهرات'); } store(); } else if (k === 'zahr') { S.got++; save.zahr++; sfx.zahr(); count('zahr'); if (S.got % 6 === 0) talk('zahr'); puff(p.x, p.row, '#fffdf4', 7); } else { S.shield = true; sfx.honey(); Live.say('asal', 1); count('honey'); toast('عسل الحريق!', 'يحميك من صدمة وحدة'); } hud();
  }
  if (p.row > S.score) {
    S.score = p.row; hud(); count('score', 0); if (was && ['road', 'boulder', 'flood'].includes(was.type)) count('road'); if (was?.type === 'flood') count('flood'); const z = zoneOf(S.score), n = Math.floor(S.score / CYCLE) * 5 + z; if (z === 0 && S.score === 3) { Live.say('z0'); }
    if (n > S.zone && S.score % CYCLE === ZONES[z].at + 3) { S.zone = n; sfx.zone(); Live.say('z' + z, 1); setTimeout(() => talk('z' + z, 1), 1500); if (z === 4 && !save.own.includes('hisham')) { save.own.push('hisham'); store(); setTimeout(() => toast('انفتح لك أبو شماغ!', 'تلقاه في البداية'), 2300); } toast(ZONES[z].name, ZONES[z].sub); }
    if (chal && S.score === chal.b + 1) { sfx.zone(); toast('عدّيت ' + chal.n + '!', 'كمّل لا توقف'); }
    else if (save.best > 5 && S.score === save.best + 1) { sfx.zahr(); Live.say('record', 1); toast('رقم جديد!', 'هذا أبعد مكان وصلته'); }
  }
}

/* ---------- الرسم ---------- */
const V = {}; let sprites = new Map();
function resize() {
  const w = innerWidth, h = innerHeight, d = Math.min(2.5, devicePixelRatio || 1); V.vig = null; cv.width = w * d; cv.height = h * d;
  V.w = w; V.h = h; V.d = d; V.c = Math.max(w / 30, Math.min(w / 9, h / 11.5)); V.anchor = h * .72; V.below = (h - V.anchor) / V.c; V.above = V.anchor / V.c + 2; V.bg = null; sprites.clear();
}
function sun(key, w, h, draw) { // الرسمة ومعها ظلها على الأرض
  const W = w + 1.5; return spr('S' + key, W, h, .25, c => { const k = V.c * V.d, e = document.createElement('canvas'); e.width = Math.ceil(W * k); e.height = Math.ceil((h + .25) * k); const q = e.getContext('2d'); q.scale(k, k); q.translate(W / 2, h); draw(q); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#2a1a12'; q.fillRect(-W, -h - 1, W * 2, h + 3); c.save(); c.globalAlpha = .2; c.transform(1, 0, -.62, .3, 0, 0); c.drawImage(e, -W / 2, -h, W, h + .25); c.restore(); draw(c); });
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
    if (L.type === 'flood') { f('rgba(70,120,130,.38)', 0, y + c * .1, V.w, c * .8); f('rgba(90,60,40,.3)', 0, y + c * .1, V.w, c * .06); for (let i = 0; i < 9; i++) { cx.fillStyle = i % 2 ? '#d8c3a8' : '#8d7460'; cx.beginPath(); cx.ellipse(R() * V.w, y + c * (.25 + R() * .5), c * .09, c * .055, 0, 0, 7); cx.fill(); } }
    if (L.type === 'boulder') { f('rgba(80,40,20,.28)', 0, y + c * .16, V.w, c * .66); for (let i = 0; i < 8; i++) { cx.fillStyle = '#8b5a38'; cx.beginPath(); cx.arc(R() * V.w, y + c * (.25 + R() * .5), c * .05, 0, 7); cx.fill(); } }
  }
}
const SIZE = { house: [2.2, 1.5], tent: [2.2, 1.6], cliff: [2.2, 1.5], qasr: [2.2, 1.8], fall: [2.2, 1.5], hstall: [1.5, 1.6], bike: [1.5, 1.4], camel: [2.1, 1.5], cart: [2.7, 1.3], tanker: [3, 1.3], pickup: [2.3, 1.2], suv: [2.3, 1.3], sedan: [2, 1.1], tractor: [1.9, 1.5] };
function things(L, pl) {
  const y = Y(L.r), c = V.c, vis = V.w / 2 / c + 2, near = pl && !S.dead ? S.p : null;
  if (L.gate !== undefined) {
    const z = L.gate; for (const x of L.blocks) if (Math.abs(x) > 2 && Math.abs(x) < vis) put(sun('wall' + z, 1.3, 1.4, q => Art.wall(q, z)), X(x), y);
    const hid = S.p.row > L.r && S.p.row < L.r + 3 ? .5 : 1; put(sun('gate' + z + L.lap, 5.2, 3, q => Art.gate(q, z, ZONES[z].name + (L.lap ? ' ' + (L.lap + 1) : ''))), X(0), y, 0, hid);
  }
  if (L.pick) { const k = L.pick.k, b = Math.sin(S.time * 4 + L.r) * .05; cx.fillStyle = 'rgba(42,26,18,.2)'; cx.beginPath(); cx.ellipse(X(L.pick.x), y - c * .06, c * .18, c * .06, 0, 0, 7); cx.fill(); put(spr(k, 1, 1, .2, Art[k]), X(L.pick.x), y - c * (.12 + b)); }
  if (L.boy !== undefined) { const ch = S.time < (L.cheer || 0), w = Math.abs(S.p.row - L.r) < 3, f = ch ? 2 : (w || mode === 'menu') && Math.floor(S.time * 4) % 4 < 3 && S.time % 4 < 2.6 ? 1 : 0, j = ch ? Math.abs(Math.sin(S.time * 9)) * .3 : 0; put(spr('boy' + f, 1.3, 1.5, .1, q => Art.boy(q, f)), X(L.boy), y - j * c); put(spr('tag', 1.1, .5, .1, q => Art.name(q, 'هشام')), X(L.boy), y - c * (1.2 + j)); }
  if (L.type === 'flood') { const f = flood(L), y0 = y - c * 1.34; if (f) { const a = X(Math.min(...f)), b = X(Math.max(...f)); cx.fillStyle = '#3d9db0'; cx.fillRect(a, y0, b - a, c + 1); cx.fillStyle = '#b9895f'; cx.fillRect(a, y0 + c * .86, b - a, c * .14); cx.fillStyle = '#eafcfd'; const h = X(f[0]); for (let i = 0; i < 5; i++) { cx.beginPath(); cx.arc(h - L.dir * c * .1 * (i % 2), y0 + c * (.1 + i * .2), c * (.2 + .05 * Math.sin(S.time * 20 + i)), 0, 7); cx.fill(); } cx.strokeStyle = 'rgba(234,252,253,.7)'; cx.lineWidth = c * .05; for (let i = 1; i < 14; i++) { const x = h - L.dir * i * c * 1.1; if (x < a + c * .3 || x > b - c * .3) continue; cx.beginPath(); cx.moveTo(x, y0 + c * (.2 + (i * .37) % .6)); cx.lineTo(x - L.dir * c * .5, y0 + c * (.2 + (i * .37) % .6)); cx.stroke(); } } const w = bouldWarn(L); put(spr('warn', 1, 1.2, .1, Art.warn), X(-L.dir * (HALF - .1)), y, 0, w && Math.floor(S.time * 9) % 2 ? 1 : .45); }
  else if (L.type === 'rest') for (const i of L.items) { if (Math.abs(i.x) > vis + 1) continue; const [w, h] = SIZE[i.k] || [1.3, 1.5]; const hid = S.p.row === L.r + 1 && Math.abs(S.p.x - i.x) < i.w / 2 + .1 ? .6 : 1; put(sun(i.k, w, h, Art[i.k]), X(i.x), y, 0, hid); }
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
  if (mode === 'menu') { cx.setTransform(V.d, 0, 0, V.d, 0, 0); return poster(); }
  const target = V.anchor; V.anchorNow = V.anchorNow === undefined ? target : V.anchorNow + (target - V.anchorNow) * .12;
  camY = S.cam; cx.setTransform(V.d, 0, 0, V.d, 0, 0); if (S.shake > 0) cx.translate((Math.random() - .5) * S.shake * V.c * .5, (Math.random() - .5) * S.shake * V.c * .5);
  const lo = Math.floor(camY - (V.h - V.anchorNow) / V.c) - 1, hi = Math.ceil(camY + V.anchorNow / V.c) + 2, pr = S.p.t < 1 ? Math.min(S.p.fr, S.p.tr) : S.p.row;
  for (let r = hi; r >= lo; r--) { const L = S.lanes.get(r); if (L) ground(L); else { cx.fillStyle = ZONES[0].g[Math.abs(r) % 2]; cx.fillRect(0, Y(r) - V.c * .92, V.w, V.c + 1); } }
  for (let r = hi; r >= lo; r--) { const L = S.lanes.get(r); if (L) things(L); if (r === pr) player(); }
  for (const f of S.fx) { cx.globalAlpha = 1 - f.t / f.d; cx.fillStyle = f.col; cx.beginPath(); cx.arc(X(f.x), Y(f.y), f.s * V.c, 0, 7); cx.fill(); } cx.globalAlpha = 1;
  const side = V.w / 2 - (HALF + .55) * V.c; if (side > 4) { cx.fillStyle = 'rgba(24,42,30,.34)'; cx.fillRect(0, 0, side, V.h); cx.fillRect(V.w - side, 0, side, V.h); }
  light(); if (S.say && S.time < S.say.e && !S.dead) { const p = S.p, r = p.t < 1 ? p.fr + (p.tr - p.fr) * p.t : p.row; bubble(S.say.t, X(p.x), Y(r) - V.c * 1.22); } if (S.hsay && S.time < S.hsay.e) bubble(S.hsay.t, X(S.lanes.get(S.hsay.r)?.boy ?? 2), Y(S.hsay.r) - V.c * 1.7);
  Live.ambient(zoneOf(Math.max(0, S.score)));
}

function light() {
  const Z = ZONES[zoneOf(Math.max(0, Math.round(S.cam)))], n = Math.floor(Math.max(0, S.cam) / CYCLE) % 2, L = S.light; Z.tint.forEach((v, i) => L[i] += (v - L[i]) * .03); S.night += (n - S.night) * .02; S.rain = (S.rain || 0) + ((Z.rain || 0) - (S.rain || 0)) * .03; const c = V.c;
  cx.fillStyle = `rgba(${L[0] | 0},${L[1] | 0},${L[2] | 0},${L[3].toFixed(3)})`; cx.fillRect(0, 0, V.w, V.h);
  if (S.rain > .05) { cx.strokeStyle = `rgba(220,240,250,${.42 * S.rain})`; cx.lineWidth = 1.6; cx.beginPath(); for (let i = 0; i < 70; i++) { const x = (i * 137.5 + S.time * 90) % (V.w + 60) - 30, y = (i * 83.1 + S.time * (900 + i % 5 * 90)) % (V.h + 60) - 30; cx.moveTo(x, y); cx.lineTo(x - 4, y + 19); } cx.stroke(); if (S.time > (S.bolt || 0)) { if (S.bolt) { S.flash = .16; Live.thunder(); } S.bolt = S.time + 7 + Math.random() * 7; } if (S.flash > 0) { S.flash -= .016; cx.fillStyle = `rgba(255,255,255,${S.flash * 2})`; cx.fillRect(0, 0, V.w, V.h); } }
  if (S.night > .02) { cx.save(); cx.globalCompositeOperation = 'multiply'; cx.fillStyle = `rgba(60,72,140,${.78 * S.night})`; cx.fillRect(0, 0, V.w, V.h); cx.globalCompositeOperation = 'lighter'; const glow = (x, y, r, col) => { const g = cx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); cx.fillStyle = g; cx.fillRect(x - r, y - r, r * 2, r * 2); }; const a = .55 * S.night; glow(X(S.p.x), Y(S.p.row) - c * .5, c * 2.4, `rgba(255,214,120,${a * .7})`); for (const l of S.lanes.values()) { const y = Y(l.r); if (y < -c || y > V.h + c * 2) continue; if (l.type === 'rest') { for (const i of l.items) if (['lamp', 'tent', 'house', 'stall', 'hstall'].includes(i.k) && Math.abs(i.x) < 9) glow(X(i.x), y - c * .7, c * 1.5, `rgba(255,190,90,${a})`); } else if (l.type === 'road') for (const i of l.items) if (KIND(i.k) === 'car' || i.k === 'tractor') { const x = X(itemX(l, i) + l.dir * (i.w / 2 + .6)); if (x > -c * 2 && x < V.w + c * 2) glow(x, y - c * .35, c * 1.2, `rgba(255,240,170,${a})`); } } cx.restore(); }
  if (!V.vig) { V.vig = cx.createRadialGradient(V.w / 2, V.h * .5, Math.min(V.w, V.h) * .45, V.w / 2, V.h * .5, Math.hypot(V.w, V.h) * .56); V.vig.addColorStop(0, 'rgba(40,20,10,0)'); V.vig.addColorStop(1, 'rgba(40,20,10,.34)'); } cx.fillStyle = V.vig; cx.fillRect(0, 0, V.w, V.h);
}
function bubble(t, x, y, k = 1) { const c = Math.max(30, V.c * .78) * k; cx.save(); cx.font = `800 ${c * .46}px "Baloo Bhaijaan 2", sans-serif`; cx.direction = 'rtl'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; const w = cx.measureText(t).width + c * .55, h = c * .78, bx = Math.max(w / 2 + 8, Math.min(V.w - w / 2 - 8, x)), by = y - h * .9; cx.beginPath(); cx.roundRect(bx - w / 2, by - h / 2, w, h, c * .26); cx.fillStyle = '#fffdf6'; cx.strokeStyle = INK; cx.lineWidth = c * .09; cx.lineJoin = 'round'; cx.stroke(); cx.fill(); cx.beginPath(); cx.moveTo(x - c * .13, by + h / 2 - 1); cx.lineTo(x, by + h / 2 + c * .2); cx.lineTo(x + c * .13, by + h / 2 - 1); cx.stroke(); cx.fill(); cx.fillStyle = INK; cx.fillText(t, bx, by + c * .03); cx.restore(); }
let cheer = 0, msay = null;
const HL = ['حيّاكم الله في ديرتي!', 'أنا هشام، ومعي الترنج!', 'يلا العبوا وورّوني رقمكم!', 'تقدر توصل درب عجلان؟', 'ذق ترنج الحريق وادعُ لي!'];
function poster() { // شاشة البداية
  const H = Math.min(V.h * .5, V.h - $('menu').offsetHeight + 2), t = performance.now() / 1000, u = Math.min(H * .4, V.w * .3); V.ph = H; V.pu = u;
  if (!V.bg || V.bgH !== H) { V.bgH = H; V.bg = document.createElement('canvas'); V.bg.width = V.w * V.d; V.bg.height = H * V.d; const c = V.bg.getContext('2d'); c.scale(V.d, V.d); Art.scene(c, V.w, H, 40); }
  cx.fillStyle = '#103026'; cx.fillRect(0, 0, V.w, V.h); cx.drawImage(V.bg, 0, 0, V.w, H);
  cx.strokeStyle = INK; cx.lineWidth = 2.4; cx.lineCap = 'round'; for (let i = 0; i < 4; i++) { const x = (t * 24 + i * 47 + (i > 1 ? V.w * .5 : 0)) % (V.w + 80) - 40, y = H * (.42 + (i % 2) * .045), f = Math.sin(t * 7 + i) * 4; cx.beginPath(); cx.moveTo(x - 8, y - f); cx.quadraticCurveTo(x - 3, y - 3, x, y); cx.quadraticCurveTo(x + 3, y - 3, x + 8, y - f); cx.stroke(); }
  const dr = (fn, x, y, s, r = 0, sy = 1) => { cx.save(); cx.translate(x, y); cx.rotate(r); cx.scale(s, s * sy); fn(cx); cx.restore(); }, base = H * .985, up = t < cheer, mid = V.w > 900 ? V.w * .37 : V.w / 2, hx = mid - u * .62, tx = mid + u * .55; V.mid = mid; V.hx = hx;
  dr(c => Art.char(c, save.skin, { blink: t % 3.1 < .13, step: t % 5 < .5 ? 1 : 0 }), tx, base - Math.abs(Math.sin(t * 2.4)) * u * .07, u * .95, Math.sin(t * 1.7) * .035, 1 + Math.sin(t * 4.8) * .012);
  const j = up ? Math.abs(Math.sin(t * 9)) * u * .24 : 0; dr(c => Art.boy(c, up ? 2 : t % 3.4 < 1.7 && Math.floor(t * 5) % 2 ? 1 : 0), hx, base - j, u * .86); dr(c => Art.name(c, 'هشام'), hx, base - j - u * .98, u * .62);
  if (!msay || t > msay.e + 1.6) msay = { t: HL[Math.floor(Math.random() * HL.length)], e: t + 3.2 }; if (t < msay.e && (H > 235 || V.w > 900)) bubble(msay.t, hx, base - j - u * 1.24, 1.05);
}

/* ---------- الواجهة ---------- */
let toastT; function toast(a, b) { $('toast').firstElementChild.textContent = a; $('toast').lastElementChild.textContent = b; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), 1900); }
function hud() { $('score').textContent = S.score; $('zahr').textContent = S.got; $('hon').hidden = !S.shield; const l = LEVELS.filter(q => S.score >= q[0]).pop(); $('lvl').textContent = l[1]; $('lvl').style.color = l[2]; }
const show = id => { for (const s of document.querySelectorAll('.sheet')) s.hidden = s.id !== id; $('hud').hidden = mode !== 'play'; $('title').hidden = id !== 'menu'; };
const q = new URLSearchParams(location.search); let chal = null;
if (+q.get('b') > 0 && +q.get('s')) chal = { b: Math.min(9999, Math.floor(+q.get('b'))), s: Math.floor(+q.get('s')) >>> 0, n: (q.get('n') || 'خويك').replace(/[<>]/g, '').slice(0, 14) };
let daily = false;
function menu() {
  mode = 'menu'; daily = false; newRun(1); show('menu'); $('best').textContent = save.best; $('tot').textContent = save.zahr; $('cn').textContent = `${save.cards.length} من ${Live.CARDS.length}`;
  const z = zoneOf(save.best), all = save.best >= CYCLE; document.querySelectorAll('#road li').forEach((e, i) => e.classList.toggle('on', all || (save.best > 0 && i <= z)));
  const q = Live.TASKS[save.task]; $('task').textContent = q ? `مهمتك: ${q[2]}` : 'خلّصت كل المهام، كفو!'; $('taskP').textContent = q ? `${Math.min(save.prog, q[1])} / ${q[1]}` : '';
  $('chal').hidden = !chal; if (chal) $('chal').textContent = `${chal.n} يتحداك! وصل ${chal.b}، تقدر تعدّيه؟`;
  $('skins').replaceChildren(...SKINS.map(s => {
    const own = save.own.includes(s.id), b = document.createElement('button'), k = document.createElement('canvas'), t = document.createElement('span'); k.width = k.height = 144; const c = k.getContext('2d'); c.scale(116, 116); c.translate(.62, 1.17); Art.char(c, s.id); if (!own) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(16,48,38,.62)'; c.fillRect(-2, -2, 4, 4); }
    t.textContent = own ? s.name : s.cost < 0 ? 'درب عجلان' : s.cost + ' زهرة'; b.append(k, t); b.className = save.skin === s.id ? 'on' : ''; b.setAttribute('aria-label', own ? s.name : s.cost < 0 ? `${s.name}، ينفتح إذا وصلت درب عجلان` : `${s.name}، ينفتح بـ ${s.cost} زهرة`); b.setAttribute('aria-pressed', save.skin === s.id);
    b.onclick = () => { audio(); if (own) save.skin = s.id; else if (s.cost < 0) { sfx.bump(); toast(s.name, 'وصّل درب عجلان وينفتح لك'); return; } else if (save.zahr >= s.cost) { save.zahr -= s.cost; save.own.push(s.id); save.skin = s.id; toast(s.name + ' صار معك!', 'مبروك'); } else { sfx.bump(); toast(s.name, `باقي لك ${s.cost - save.zahr} زهرة وتفتحه`); return; } sfx.zahr(); store(); menu(); }; return b;
  }));
}
function start(e, day) {
  audio(); const er = Live.nameError($('nick').value); $('nerr').textContent = er; $('nick').classList.toggle('bad', !!er); if (er) { sfx.bump(); if (mode !== 'menu') menu(); $('nick').focus(); return; }
  save.name = Live.cleanName($('nick').value); $('nick').value = save.name; if (day !== undefined) daily = day; sfx.tap(); store(); mode = 'play'; paused = false; newRun(daily ? 77000 + Live.day() : chal ? chal.s : Math.random() * 1e9 >>> 0); V.anchorNow = undefined; hud(); show(''); $('hint').classList.add('on'); document.activeElement?.blur();
  S.hsay = { r: 1, t: `يلا يا ${save.name}!`, e: 3 }; S.lanes.get(1).cheer = 1.6; if (save.name === 'هشام') setTimeout(() => Live.say('hisham', 1), 200);
}
const WHY = { water: ['طحت بالساقي!', 'الترنج ما يعرف يسبح'], slow: ['نمت بالدرب؟', 'لا توقف واجد، الدرب يمشي'], cart: ['صرت عصير!', 'عربية الحمار ما وقفت لك'], goat: ['أكلتك العنز!', 'ما خلّت إلا الورق'], camel: ['دعسك البعير!', 'هو حتى ما انتبه'], tractor: ['حراثة كاملة!', 'صرت سماد للمزرعة'], ibex: ['نطحك الوعل!', 'هذي ديرته مو ديرتك'], snake: ['قرصك الداب!', 'انتبه وين تحط رجلك'], scorp: ['لدغك العقرب!', 'صغير بس يوجع'], flood: ['شالك السيل!', 'إذا ومضت اللوحة، وقف لين يمر'], bike: ['صدمك الدباب!', 'مستعجل الأخ'], tanker: ['دعسك الوايت!', 'صرت عصير بالموية'], boulder: ['صخرة من فوق!', 'لا شفت اللوحة تومض، وقف'], car: ['صرت عصير!', 'ترنج فرش على الإسفلت'] };
function gameOver() {
  $('say').textContent = 'من أمثال أول: ' + Live.SAYING[Math.floor(Math.random() * Live.SAYING.length)]; Live.ambient(-1); Live.submit(save.name, S.score, save.skin, daily).catch(() => {});
  const s = S.score, rec = s > save.best; save.best = Math.max(s, save.best); if (s > 0) { save.board.push({ n: save.name || 'ترنج', s }); save.board.sort((a, b) => b.s - a.s); save.board.length = Math.min(10, save.board.length); } store(); mode = 'over'; show('over');
  const w = WHY[S.dead] || WHY.car; $('why').textContent = w[0]; $('why2').textContent = w[1]; $('fs').textContent = s; $('fb').textContent = save.best; $('fz').textContent = S.got; $('where').textContent = ZONES[zoneOf(s)].name; $('rec').hidden = !rec || !s; $('beat').hidden = !chal || daily; if (chal) $('beat').textContent = s > chal.b ? `عدّيت ${chal.n}! ردّ له التحدي` : `باقي لك ${chal.b - s + 1} وتعدّي ${chal.n}`;
  const k = $('juice'), c = k.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 300, 220); c.scale(150, 150); c.translate(1, 1.24); if (['water', 'slow'].includes(S.dead)) Art.char(c, save.skin, { sad: 1 }); else { c.translate(0, -.2); Art.splat(c, save.skin); }
}
function cardPic() { // بطاقة المشاركة
  const k = document.createElement('canvas'), W = 1080, H = 1350; k.width = W; k.height = H; const c = k.getContext('2d'); Art.scene(c, W, 930, 40); c.fillStyle = '#103026'; c.fillRect(0, 925, W, 430); c.fillStyle = INK; c.fillRect(0, 921, W, 8);
  c.save(); c.translate(690, 905); c.scale(430, 430); Art.char(c, save.skin); c.restore(); c.save(); c.translate(300, 905); c.scale(380, 380); Art.boy(c, 1); c.restore(); c.save(); c.translate(300, 480); c.scale(250, 250); Art.name(c, 'هشام'); c.restore();
  const T = (t, x, y, f, col, st) => { c.font = f; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'rtl'; c.lineJoin = 'round'; if (st) { c.lineWidth = st; c.strokeStyle = INK; c.strokeText(t, x, y); } c.fillStyle = col; c.fillText(t, x, y); }, B = '"Baloo Bhaijaan 2", sans-serif';
  T('ترنج الحريق', W / 2, 150, '190px Rakkas, serif', '#f8d12c', 30); T(`${save.name || 'بطل'} وصل ${S.score}`, W / 2, 1035, `800 104px ${B}`, '#fff4dc'); T(`لين ${ZONES[zoneOf(S.score)].name}. تقدر تعدّيه؟`, W / 2, 1145, `700 56px ${B}`, '#f8d12c'); T('يقظ استوديو ©', W / 2, 1290, `700 38px ${B}`, '#b9d2bf'); c.direction = 'ltr'; c.font = `700 44px ${B}`; c.fillStyle = '#fff'; c.fillText(location.host + location.pathname.replace(/\/(index.html)?$/, ''), W / 2, 1230); return k;
}
async function share() {
  sfx.tap(); const n = save.name || 'خويك', url = `${location.origin}${location.pathname}?s=${S.seed}&b=${Math.max(1, S.score)}&n=${encodeURIComponent(n)}`, text = `وصلت ${S.score} في لعبة ترنج الحريق، تقدر تعدّيني؟`; let files;
  try { const b = await new Promise(r => cardPic().toBlob(r, 'image/jpeg', .88)), f = new File([b], 'trunj.jpg', { type: 'image/jpeg' }); if (navigator.canShare?.({ files: [f] })) files = [f]; } catch {}
  try { if (navigator.share) return await navigator.share(files ? { files, text: text + '\n' + url } : { title: 'ترنج الحريق', text, url }); } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text + '\n' + url); toast('انتسخ الرابط', 'أرسله لخويك بالواتساب'); } catch { $('link').hidden = false; $('link').value = url; $('link').select(); }
}
let tab = 'w', req = 0;
async function board(t = tab) {
  tab = t; show('boardS'); document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t)); const my = ++req, row = (n, s, i, me, k) => { const l = document.createElement('li'), a = document.createElement('span'), c = document.createElement('b'), v = document.createElement('canvas'); v.width = v.height = 72; const q = v.getContext('2d'); q.scale(58, 58); q.translate(.62, 1.17); Art.char(q, SKINS.some(s => s.id === k) ? k : 'trunj'); a.textContent = `${i + 1}. ${n}`; c.textContent = s; l.append(v, a, c); if (me) l.className = 'me'; return l; }, msg = t => Object.assign(document.createElement('li'), { textContent: t });
  $('bnote').textContent = { d: 'نفس الدرب لكل الناس، ويتغير كل يوم', w: 'أفضل النتايج من بداية الأسبوع', a: 'أفضل النتايج من أول ما انفتحت اللعبة', m: 'أحسن عشر محاولات على جهازك' }[t]; if (t === 'm') { $('rows').replaceChildren(...(save.board.length ? save.board.map((b, i) => row(b.n, b.s, i, 0, save.skin)) : [msg('ما لعبت للحين')])); return; }
  $('rows').replaceChildren(msg('لحظة...')); try { const L = await Live.top(t); if (my === req) $('rows').replaceChildren(...(L.length ? L.map((b, i) => row(b.n, b.s, i, b.me, b.k)) : [msg('ما فيه أحد للحين. خلّ اسمك أول واحد!')])); } catch { if (my === req) $('rows').replaceChildren(msg('ما قدرنا نجيب اللوحة. تأكد من النت وجرّب مرة ثانية.')); }
}
function cards() { sfx.tap(); show('cardsS'); $('cards').replaceChildren(...Live.CARDS.map(([a, b], i) => { const has = save.cards.includes(i), l = document.createElement('li'), h = document.createElement('b'), p = document.createElement('p'); h.textContent = has ? a : 'بطاقة مقفلة'; p.textContent = has ? b : 'لقّها وأنت تلعب'; l.className = has ? 'has' : ''; l.append(h, p); return l; })); }
function setPause(v) { if (mode !== 'play' || S.dead) return; paused = v; $('pauseS').hidden = !v; }
const muteUI = () => { for (const b of document.querySelectorAll('.mute')) { b.setAttribute('aria-pressed', save.mute); b.setAttribute('aria-label', save.mute ? 'شغّل الصوت' : 'اقفل الصوت'); } };
document.querySelectorAll('.mute').forEach(b => b.onclick = () => { save.mute = !save.mute; store(); muteUI(); audio(); Live.mute(save.mute); sfx.tap(); }); muteUI();
$('nick').value = save.name; $('go').onclick = e => start(e, false); $('again').onclick = e => start(e); $('daily').onclick = e => start(e, true); $('openC').onclick = () => { audio(); cards(); }; $('backC').onclick = () => { sfx.tap(); menu(); }; $('overB').onclick = () => board(daily ? 'd' : 'w'); document.querySelectorAll('#tabs button').forEach(b => b.onclick = () => { sfx.tap(); board(b.dataset.t); }); $('nick').oninput = () => { $('nerr').textContent = ''; $('nick').classList.remove('bad'); }; $('home').onclick = () => { sfx.tap(); menu(); }; $('share').onclick = share; $('openB').onclick = () => { audio(); sfx.tap(); board(); }; $('backB').onclick = () => { sfx.tap(); menu(); }; $('pause').onclick = () => setPause(true); $('resume').onclick = () => setPause(false); $('quit').onclick = () => { paused = false; $('pauseS').hidden = true; menu(); };
$('nick').onkeydown = e => { if (e.key === 'Enter') start(e, false); };
const KEYS = { ArrowUp: [0, 1], KeyW: [0, 1], Space: [0, 1], ArrowDown: [0, -1], KeyS: [0, -1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (e.code === 'Escape' || e.code === 'KeyP') return setPause(!paused); const k = KEYS[e.code]; if (mode === 'play' && k) { e.preventDefault(); if (!e.repeat) move(...k); } else if (mode === 'over' && (e.code === 'Space' || e.code === 'Enter') && e.target.tagName !== 'BUTTON') { e.preventDefault(); start(e); } });
let tp = null;
cv.addEventListener('pointerdown', e => { audio(); if (mode === 'menu') { if (e.clientY < V.ph) { cheer = performance.now() / 1000 + 1.6; Live.say(e.clientX < V.mid ? 'hisham' : 'yalla', 1); sfx.hop(); } return; } tp = { x: e.clientX, y: e.clientY, id: e.pointerId, used: false }; });
addEventListener('pointermove', e => { if (!tp || tp.used || e.pointerId !== tp.id) return; const dx = e.clientX - tp.x, dy = e.clientY - tp.y; if (Math.hypot(dx, dy) < 22) return; tp.used = true; Math.abs(dx) > Math.abs(dy) ? move(Math.sign(dx), 0) : move(0, dy < 0 ? 1 : -1); });
addEventListener('pointerup', e => { if (tp && !tp.used && e.pointerId === tp.id) move(0, 1); tp = null; }); addEventListener('pointercancel', () => tp = null);
addEventListener('contextmenu', e => { if (e.target === cv) e.preventDefault(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) setPause(true); });
addEventListener('resize', resize);
let last = 0; function loop(t) { const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; if (!paused && !window.HOLD) tick(dt); draw(); requestAnimationFrame(loop); }
resize(); menu(); requestAnimationFrame(loop);
document.fonts?.load('800 20px "Baloo Bhaijaan 2"', 'ترنج').then(() => sprites.clear());
document.fonts?.ready.then(() => { sprites.clear(); V.bg = null; });
window.hareeq = { tick, move, draw, itemX, bouldX, bouldT, BW, newRun, get S() { return S; }, get mode() { return mode; }, V, zoneOf }; // للتجربة
}
