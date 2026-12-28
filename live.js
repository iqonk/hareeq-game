// الأصوات الحية، كلام الترنج، ولوحة الصدارة
'use strict';
const Live = {};
{
/* ---------- أصوات المكان: كلها متولّدة، مؤثرات بدون موسيقى ---------- */
let ac, out, bus, noiseB, amb, on = () => true, busy = 0; const clips = {};
const VOICES = ['z0', 'z1', 'z2', 'z3', 'z4', 'shop', 'yalla', 'hisham', 'aseer', 'ah', 'water', 'record', 'asal', 'card', 'hurry'];
Live.init = (ctx, enabled) => {
  if (ac) return; ac = ctx; on = enabled; out = ac.createDynamicsCompressor(); out.threshold.value = -14; out.ratio.value = 5; bus = ac.createGain(); out.connect(bus).connect(ac.destination);
  noiseB = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseB; s.loop = true; f.type = 'bandpass'; g.gain.value = 0; s.connect(f).connect(g).connect(out); s.start(); amb = { f, g };
  for (const k of VOICES) fetch(`v-${k}.mp3`).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).then(b => clips[k] = b).catch(() => {});
};
Live.mute = m => { if (bus) bus.gain.setTargetAtTime(m ? 0 : 1, ac.currentTime, .03); };
let speaking = 0;
Live.say = (k, force, pan = 0, v = 1) => { if (!ac || !on() || !clips[k] || (!force && ac.currentTime < speaking)) return; if (force) Live.cur?.stop(); const s = ac.createBufferSource(), g = ac.createGain(), p = ac.createStereoPanner?.() || ac.createGain(); s.buffer = clips[k]; g.gain.value = v; if (p.pan) p.pan.value = pan; s.connect(g).connect(p).connect(out); s.start(); Live.cur = s; speaking = ac.currentTime + s.buffer.duration + .1; };
const chain = (pan, v) => { const g = ac.createGain(), p = ac.createStereoPanner?.() || ac.createGain(); if (p.pan) p.pan.value = Math.max(-.9, Math.min(.9, pan)); g.connect(p).connect(out); g.v = v; return g; };
const osc = (g, type, f, t, d, v, flt) => { const o = ac.createOscillator(), e = ac.createGain(); o.type = type; f.forEach(([at, hz], i) => i ? o.frequency.linearRampToValueAtTime(hz, t + at * d) : o.frequency.setValueAtTime(hz, t)); e.gain.setValueAtTime(.0001, t); e.gain.linearRampToValueAtTime(v, t + d * .12); e.gain.setValueAtTime(v, t + d * .7); e.gain.linearRampToValueAtTime(.0001, t + d); let n = o.connect(e); if (flt) { const b = ac.createBiquadFilter(); b.type = flt[0]; b.frequency.value = flt[1]; b.Q.value = flt[2] || 1; n = e.connect(b); } n.connect(g); o.start(t); o.stop(t + d + .02); return o; };
const hiss = (g, t, d, type, f0, f1, v, q = 1) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), e = ac.createGain(); s.buffer = noiseB; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + d); e.gain.setValueAtTime(.0001, t); e.gain.linearRampToValueAtTime(v, t + d * .3); e.gain.linearRampToValueAtTime(.0001, t + d); s.connect(b).connect(e).connect(g); s.start(t, Math.random()); s.stop(t + d); };
const vib = (o, rate, depth, t, d) => { const l = ac.createOscillator(), g = ac.createGain(); l.frequency.value = rate; g.gain.value = depth; l.connect(g).connect(o.frequency); l.start(t); l.stop(t + d); };
const car = base => (g, t, v) => { osc(g, 'sawtooth', [[0, base * 1.12], [.45, base * 1.08], [.6, base * .86], [1, base * .8]], t, 1, .26 * v, ['lowpass', 520]); hiss(g, t, 1, 'bandpass', 900, 380, .3 * v, .7); };
const SND = { // صوت كل شي يمر جنبك
  sedan: car(95), suv: car(78), pickup: car(70), tanker: car(52), bike: (g, t, v) => { osc(g, 'sawtooth', [[0, 190], [.4, 215], [.6, 165], [1, 150]], t, .9, .2 * v, ['lowpass', 1500]); osc(g, 'square', [[0, 95], [1, 74]], t, .9, .1 * v, ['lowpass', 700]); },
  tractor: (g, t, v) => { for (let i = 0; i < 9; i++) osc(g, 'square', [[0, 95], [1, 48]], t + i * .105, .075, .22 * v, ['lowpass', 420]); },
  goat: (g, t, v) => { const o = osc(g, 'sawtooth', [[0, 430], [.2, 480], [1, 390]], t, .62, .4 * v, ['bandpass', 1250, 1.6]); vib(o, 8.5, 45, t, .62); },
  camel: (g, t, v) => { const o = osc(g, 'sawtooth', [[0, 88], [.4, 128], [1, 74]], t, 1.05, .5 * v, ['bandpass', 420, 1.2]); vib(o, 21, 20, t, 1.05); hiss(g, t, .9, 'bandpass', 500, 260, .16 * v, 2); },
  cart: (g, t, v) => { if (Math.random() < .5) for (let i = 0; i < 4; i++) hiss(g, t + i * .15, .05, 'bandpass', 1500, 800, .4 * v, 3); else for (let i = 0; i < 2; i++) { osc(g, 'sawtooth', [[0, 520], [.5, 760], [1, 640]], t + i * .62, .28, .28 * v, ['bandpass', 1500, 1.4]); osc(g, 'sawtooth', [[0, 250], [1, 170]], t + i * .62 + .3, .3, .4 * v, ['bandpass', 700, 1.2]); } },
  ibex: (g, t, v) => { osc(g, 'triangle', [[0, 1500], [.3, 1900], [1, 1300]], t, .16, .16 * v); for (let i = 0; i < 3; i++) hiss(g, t + .2 + i * .11, .04, 'bandpass', 2300, 1300, .34 * v, 4); },
  snake: (g, t, v) => hiss(g, t, .7, 'highpass', 5200, 6800, .2 * v), scorp: (g, t, v) => { for (let i = 0; i < 5; i++) hiss(g, t + i * .06, .025, 'bandpass', 3800, 2600, .3 * v, 5); },
};
Live.near = (k, pan, v) => { if (!ac || !on() || !SND[k] || busy > 3) return; busy++; setTimeout(() => busy--, 700); SND[k](chain(pan, v), ac.currentTime + .01, v); };
Live.horn = (pan, big) => { if (!ac || !on()) return; const g = chain(pan, 1), t = ac.currentTime; const n = big ? [[0, .55]] : [[0, .13], [.2, .2]]; for (const [a, d] of n) for (const f of big ? [185, 233] : [415, 523]) osc(g, 'square', [[0, f], [1, f * .99]], t + a, d, .11, ['lowpass', 2100]); };
Live.flood = () => { if (ac && on()) { const g = chain(0, 1), t = ac.currentTime; hiss(g, t, 2.4, 'lowpass', 300, 1500, .9); hiss(g, t + .3, 1.8, 'bandpass', 900, 2600, .4); } };
Live.thunder = () => { if (ac && on()) { const g = chain(Math.random() - .5, 1), t = ac.currentTime; hiss(g, t, 2.6, 'lowpass', 220, 60, .9); hiss(g, t, .25, 'bandpass', 1200, 300, .3); } };
Live.whoosh = () => { if (ac && on()) hiss(chain(0, 1), ac.currentTime, .22, 'bandpass', 700, 2400, .3, 1.2); };
const bird = () => { const g = chain(Math.random() * 1.6 - .8, 1), t = ac.currentTime, f = 2300 + Math.random() * 1500; for (let i = 0; i < 2 + Math.random() * 3; i++) osc(g, 'sine', [[0, f], [.5, f * 1.28], [1, f * .95]], t + i * .13, .09, .045); };
const AMB = [[520, .5, .018], [240, .4, .05], [1700, .5, .022], [950, .5, .085], [380, .9, .06]]; let nextB = 0;
Live.ambient = z => { if (!ac) return; const [f, q, v] = z < 0 ? [600, .5, .012] : AMB[z], t = ac.currentTime; amb.f.frequency.setTargetAtTime(f, t, .8); amb.f.Q.value = q; amb.g.gain.setTargetAtTime(on() ? v : 0, t, .8); if (on() && t > nextB) { nextB = t + 1.5 + Math.random() * 4; if (z !== 1 && z !== 3) bird(); } };

/* ---------- كلام الترنج ---------- */
Live.LINES = {
  car: ['بغيت أندعس!', 'هدّ السرعة يا ولد!', 'شوي وأصير عصير!', 'يا ساتر!', 'شفت الموت بعيني!'], cart: ['وخّر حمارك!', 'بغى يدعسني الحمار!'], goat: ['لا تاكليني يا العنز!', 'أنا مو علف!'], camel: ['هدّ يا البعير!', 'رجوله أطول مني!'],
  tractor: ['بغى يحرثني!', 'مو أنا الزرع!'], ibex: ['قرونه تخوّف!', 'السموحة يا الوعل!'], snake: ['داب! داب!', 'يمّه منه!'], scorp: ['عقرب! وخّر!', 'بغى يلدغني!'], boulder: ['طاح الجبل!', 'لو تأخرت رحت فيها!'], flood: ['السيل ما يمزح!', 'نجينا من السيل!'],
  idle: ['وش تنتظر؟', 'يلا، لا توقف!', 'بنبات هنا؟'], bump: ['مسدود من هنا', 'وين رايح؟'], zahr: ['يا زين ريحته!', 'زهر الترنج، الله!'], log: ['امسكني لا أطيح!', 'يا رب ما يغرق!'], z0: ['حيّ الله أهل المفيجر!'], z1: ['ريحة الحمضيات تردّ الروح!'], z2: ['يا حلو خضرة نعام!'], z3: ['جاكم السيل، انتبهوا!'], z4: ['درب عجلان، شدّوا حيلكم!'], start: ['بسم الله، يلا!', 'توكلنا على الله!'],
};
Live.SAYING = ['النار ما ترث إلا رماد', 'مد رجلك على قد لحافك', 'ما يفل الحديد إلا الحديد', 'الكتاب من عنوانه'];

/* ---------- بطاقات الحريق ---------- */
Live.CARDS = [
  ['راعي الرماد', 'يُروى أن المطر انقطع زمن طويل، فصعد عبود خشم الحريقية وحط فوقه رماد يراقب به الهوا. يوم تحرك الرماد بشّر أهله، وجت السيول قبل الفجر.'],
  ['بداية الحريق', 'أسسها رشيد بن مسعود الهزاني سنة 1040 للهجرة، ويُروى أن اسمها جا من حرقه لأشجار الوادي عشان يعمره.'],
  ['مدينة الشلالات', 'في مواسم السيول عُرفت الحريق بهذا الاسم، وفي واديها أكثر من 360 شعيب.'],
  ['القرية التراثية', 'في المفيجر، وفيها نحو 50 بيت رُممت على الطراز النجدي القديم.'],
  ['قصر زيد آل حسين', 'قصر تاريخي وسط مزرعة نخيل في المفيجر، رممه أهله سنة 1424 للهجرة.'],
  ['درب عجلان', 'ممشى جبلي في نعام. يقال إنه باسم راعي غنم بدا يسوّي الطريق، وبعدين تعاون أهل نعام ووسّعوه.'],
  ['محمية الوعول', 'جنوب الحريق في جبال طويق، تأسست سنة 1408 للهجرة، ومساحتها نحو 1841 كيلومتر مربع.'],
  ['مهرجان الحمضيات', 'كل شتاء، ويعرضون فيه أكثر من 20 صنف من حمضيات الحريق: أبو سرة، وشموطي، ويوسفي، وترنج.'],
  ['الترنج', 'من أشهر ثمار الحريق. وفي المهرجان التاسع قدّموا الأكل على قشوره!'],
  ['عسل الحريق', 'عسل بلدي من مناحل داخل مزارع الحريق وشعابها، ينباع في المهرجان.'],
];

/* ---------- المهام ---------- */
Live.TASKS = [['score', 15, 'وصّل 15 خطوة', 5], ['zahr', 10, 'اجمع 10 زهرات', 5], ['near', 5, 'انجُ 5 مرات على الشعرة', 8], ['score', 31, 'وصّل مهرجان الحمضيات', 10], ['card', 1, 'لقّ بطاقة من بطاقات الحريق', 10], ['log', 6, 'اركب 6 جذوع بالساقي', 10], ['score', 65, 'وصّل مزارع نعام', 15], ['road', 60, 'اعبر 60 شارع ودرب', 15], ['honey', 2, 'ذق عسل الحريق مرتين', 15], ['near', 25, 'انجُ 25 مرة على الشعرة', 20], ['score', 99, 'وصّل شعاب الحريق', 25], ['flood', 5, 'اعبر مجرى السيل 5 مرات', 25], ['card', 5, 'اجمع 5 بطاقات', 30], ['score', 133, 'وصّل درب عجلان', 40], ['zahr', 150, 'اجمع 150 زهرة', 40], ['score', 171, 'كمّل لفّة كاملة على الحريق', 60]];

/* ---------- اللقب ---------- */
const BAD = ['كلب', 'حمار', 'زق', 'خرا', 'طيز', 'زب', 'كس', 'قحب', 'شرموط', 'نيك', 'منيوك', 'لوطي', 'ديوث', 'عاهر', 'خنيث', 'مخنث', 'لعن', 'حقير', 'تبن', 'fuck', 'shit', 'bitch', 'sex', 'dick', 'ass', 'porn', 'nigg'];
Live.cleanName = s => s.replace(/[ً-ْـ​-‏‪-‮]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14);
Live.nameError = raw => {
  const s = Live.cleanName(raw), k = s.toLowerCase().replace(/[^a-zء-ي]/g, '').replace(/(.)\1+/g, '$1');
  if (!s) return 'اكتب لقبك أول'; if (!/^[a-zA-Zء-ي0-9٠-٩ ]+$/.test(s)) return 'حروف وأرقام بس، بدون رموز'; if (s.replace(/[^a-zA-Zء-ي]/g, '').length < 2 || k.length < 2) return 'اكتب لقب صحيح، حرفين أو أكثر';
  const words = s.toLowerCase().split(' '); if (BAD.some(b => words.includes(b) || words.includes('ال' + b) || (b.length > 3 && k.includes(b.replace(/(.)\1+/g, '$1'))))) return 'اختر لقب ثاني'; return '';
};

/* ---------- لوحة الصدارة العامة ---------- */
const NET = window.NET || {}, day = () => Math.floor((Date.now() + 108e5) / 864e5), week = () => Math.floor((day() - 3) / 7); Live.day = day; Live.online = !!NET.key; let tok = null;
const J = async (u, o) => { const r = await fetch(u, o); if (!r.ok) throw Error(r.status); return r.json(); }, post = b => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) });
async function auth() {
  if (tok && tok.exp > Date.now()) return tok; let rt = null; try { rt = localStorage.getItem('hareeqT'); } catch {}
  if (rt) try { const r = await J('https://securetoken.googleapis.com/v1/token?key=' + NET.key, post({ grant_type: 'refresh_token', refresh_token: rt })); return tok = { id: r.id_token, uid: r.user_id, exp: Date.now() + 3e6 }; } catch (e) { if (!/^4/.test(e.message)) throw e; }
  const r = await J('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + NET.key, post({ returnSecureToken: true })); try { localStorage.setItem('hareeqT', r.refreshToken); } catch {} return tok = { id: r.idToken, uid: r.localId, exp: Date.now() + 3e6 };
}
const PATH = { d: () => 'd/' + day(), w: () => 'w/' + week(), a: () => 'a/0' };
Live.submit = async (n, s, k, daily) => { if (!Live.online || s < 1) return; const t = await auth(); await Promise.all(Object.keys(PATH).filter(b => b !== 'd' || daily).map(async b => { const u = `${NET.db}/${PATH[b]()}/${t.uid}.json?auth=${t.id}`, old = await J(u).catch(() => null); if (old && old.s >= s) return; await J(u, { method: 'PUT', body: JSON.stringify({ n, s, k, e: b === 'd' ? day() : b === 'w' ? week() : 0, t: { '.sv': 'timestamp' } }) }); })); };
Live.top = async b => { const r = await J(`${NET.db}/${PATH[b]()}.json?orderBy="s"&limitToLast=50`); return Object.entries(r || {}).map(([u, v]) => ({ ...v, me: tok?.uid === u })).filter(v => v.n && !Live.nameError(v.n)).sort((a, b) => b.s - a.s || a.t - b.t); };
}
