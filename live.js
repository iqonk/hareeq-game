// الأصوات الحية، كلام الترنج، ولوحة الصدارة
'use strict';
const Live = {};
{
/* ---------- أصوات طبيعية مسجّلة، قليلة ومتباعدة ---------- */
const BASE = (document.currentScript?.src || '').replace(/[^/]*$/, ''), FILES = ['horn1', 'horn2', 'horn3', 'car', 'truck', 'sheep1', 'sheep2', 'step1', 'step2', 'step3', 'drop1', 'drop2', 'splash', 'flood', 'thunder1', 'thunder2', 'rock', 'bird1', 'bird2', 'cock', 'knock', 'thud'];
let ac, bus, on = () => true; const clips = {}, last = {}, prev = {};
Live.init = (ctx, enabled) => {
  if (ac) return; ac = ctx; on = enabled; bus = ac.createGain(); bus.gain.value = on() ? .8 : 0; bus.connect(ac.destination);
  for (const k of FILES) fetch(`${BASE}s-${k}.mp3`).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).then(b => { clips[k] = b; }).catch(() => {});
};
Live.mute = m => { if (bus) bus.gain.setTargetAtTime(m ? 0 : .8, ac.currentTime, .03); };
// gap: أقل عدد ثواني بين كل مرة ومرة لنفس الصوت
Live.play = (names, v = .5, gap = 0, pan = 0) => {
  if (!ac || !on()) return; const id = names[0], t = ac.currentTime; if (t < (last[id] || 0)) return; let c = names.filter(k => clips[k]); if (!c.length) return; if (c.length > 1) c = c.filter(k => k !== prev[id]);
  const k = c[Math.floor(Math.random() * c.length)]; prev[id] = k; last[id] = t + gap; const s = ac.createBufferSource(), g = ac.createGain(), p = ac.createStereoPanner?.() || ac.createGain(); s.buffer = clips[k]; s.playbackRate.value = .94 + Math.random() * .12; g.gain.value = v; if (p.pan) p.pan.value = Math.max(-.8, Math.min(.8, pan)); s.connect(g).connect(p).connect(bus); s.start(); live.add(s); s.onended = () => live.delete(s);
};
const live = new Set();
// يسكّت كل شي: القائمة والإيقاف والخروج من الصفحة
Live.hush = () => { if (!ac) return; for (const s of live) try { s.stop(); } catch {} live.clear(); for (const k in beds) { const g = beds[k].g.gain; g.cancelScheduledValues(0); g.value = 0; beds[k].v = -1; } wasZ = -1; };
let quiet = 0; const NEAR = { sedan: [['car'], .22, 9], suv: [['car'], .22, 9], pickup: [['car'], .22, 9], bike: [['car'], .2, 9], tanker: [['truck'], .25, 12], tractor: [['truck'], .22, 14], goat: [['sheep1', 'sheep2'], .22, 18] };
Live.near = (k, pan, v) => { const n = NEAR[k]; if (!n || !ac || ac.currentTime < quiet) return; quiet = ac.currentTime + 4; Live.play(n[0], n[1] * v, n[2], pan); };
Live.horn = (pan, big) => Live.play(big ? ['horn2'] : ['horn1', 'horn3'], .3, 10, pan);
Live.flood = () => Live.play(['flood'], .4, 6); Live.thunder = () => Live.play(['thunder1', 'thunder2'], .35, 14); Live.whoosh = () => {};
let nextB = 0, wasZ = -1;
const beds = {};
const loadBed = k => { beds[k] = { g: ac.createGain(), v: -1 }; beds[k].g.gain.value = 0; beds[k].g.connect(bus); fetch(`${BASE}b-${k}.mp3`).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).then(b => { const s = ac.createBufferSource(), c = 1 / 16; s.buffer = b; s.loop = true; s.loopStart = c; s.loopEnd = b.duration - c; s.connect(beds[k].g); s.start(); }).catch(() => { setTimeout(() => delete beds[k], 15000); }); };
Live.ambient = (z, water, night) => {
  if (!ac) return; const t = ac.currentTime; if (z === 0 && wasZ !== 0 && clips.cock) { wasZ = 0; Live.play(['cock'], .16, 90); } else if (z !== 0) wasZ = z;
  // خلفية هادية مستمرة لكل منطقة، تدخل وتطلع بنعومة
  const want = { market: 0, town: 0, farm: 0, water: 0, rain: 0, mount: 0, night: 0 }; want[['market', 'town', 'farm', 'rain', 'mount'][z]] = night ? .1 : .2; if (night) want.night = .16; if (z === 2 || z === 3) want.water = water ? .16 : .03;
  for (const k in want) { const b = beds[k]; if (!b) { if (want[k]) loadBed(k); } else if (b.g && b.v !== want[k]) { b.v = want[k]; b.g.gain.setTargetAtTime(want[k], t, k === 'water' ? .6 : 1.2); } }
  if (t > nextB) { if (nextB && (z === 0 || z === 2 || z === 4)) Live.play(['bird1', 'bird2'], .14, 15, Math.random() * 1.4 - .7); nextB = t + 16 + Math.random() * 16; }
};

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
// كلمات تنمنع وين ما جت داخل اللقب
const HARD = 'فحلك قحلك فحلي فحلها فحلكم فحولت شرموط شرمط شراميط قحب قحاب كحبه منيوك منيك متناك نياك ينيك انيك تنيك نيكك نيكه نيكني نايك طيز طياز زبوب قضيب خصاوي خصيت مكوت مكوه بعص مبعوص ممحون ممحونه جلخ جلق لوطي لواط ديوث ديوس عاهر عاهره دعاره قواد معرص عرصه خنيث مخنث خكري سكس بورن اباحي نهود بزاز بزوز زانيه كسمك كسامك كسم كساخت كسخت يلعن ملعون لعنه زقك حقير نجس قذر وسخ حيوان ابنكلب ولدكلب يامعفن انتحر اغتصاب مغتصب'.split(' ');
// كلمات قصيرة تنمنع إذا جت لحالها أو مع زيادة بسيطة، عشان ما نظلم أسماء مثل زبير وكساب
const SOFT = 'فحل فحيل زب زبر خرا شاذ شواذ كس نيك عير اير مص لحس خصي زق كلب كلاب حمار بقره خنزير تبن بول براز ضراط فسو نهد صدرك زنا زاني لعن كافر غبي معفن حشيش مخدرات'.split(' ');
const LATIN = 'fuck fuk shit bitch dick cock pussy porn sex nigg cunt whore slut rape boob penis anal kosomk kosom kusom sharmo sharmu qahba gahba manyok manyak mnyok mnywk neek naik zebi zeby zobr teez tiz9 fa7l f7l f7lk t7n 5ra kalb 7mar'.split(' ');
const NUM = { 2: 'ا', 3: 'ع', 5: 'خ', 6: 'ط', 7: 'ح', 8: 'ق', 9: 'ص' };
const flat = s => s.toLowerCase().normalize('NFKC').replace(/[\u064B-\u065F\u0670\u0640\u200B-\u200F\u202A-\u202E]/g, '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[أإآٱ]/g, 'ا').replace(/[ىئی]/g, 'ي').replace(/ؤ/g, 'و').replace(/ة/g, 'ه').replace(/[گک]/g, 'ك').replace(/ڤ/g, 'ف').replace(/پ/g, 'ب');
const bad = raw => {
  const s = flat(raw), ar = (/[ء-ي]/.test(s) ? s.replace(/[235-9]/g, d => NUM[d]) : s), one = ar.replace(/[^a-zء-ي0-9]/g, ''), tight = [one, one.replace(/[0-9]/g, '').replace(/(.)\1+/g, '$1'), one.replace(/(.)\1+/g, '$1')];
  if (tight.some(t => HARD.some(w => t.includes(w)) || LATIN.some(w => w.length < 5 ? t.startsWith(w) || s.split(/[^a-z0-9]+/).includes(w) : t.includes(w)))) return true;
  const word = new RegExp('^(?:وال|بال|ال|يا|ابو|بو|ام|ابن|ولد|و|ب|ل)?(?:ال)?(?:' + SOFT.join('|') + ')(?:ي|ك|ه|كم|ها|هم|ين|ات|ام.*|اخت.*)?$'); return [...ar.replace(/(.)\1+/g, '$1').split(/[^a-zء-ي]+/), tight[1]].some(w => word.test(w));
};
Live.cleanName = s => s.replace(/[\u064B-\u0652\u0640\u200B-\u200F\u202A-\u202E]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14);
Live.nameError = raw => {
  const s = Live.cleanName(raw), k = s.toLowerCase().replace(/[^a-zء-ي]/g, '').replace(/(.)\1+/g, '$1');
  if (!s) return 'اكتب لقبك أول'; if (!/^[a-zA-Zء-ي0-9٠-٩ ]+$/.test(s)) return 'حروف وأرقام بس، بدون رموز'; if (k.length < 2) return 'اكتب لقب صحيح، حرفين أو أكثر'; return bad(s) ? 'هذا اللقب ما ينفع، اختر لقب محترم' : '';
};

/* ---------- لوحة الصدارة العامة ---------- */
const NET = window.NET || {}, day = () => Math.floor((Date.now() + 108e5) / 864e5), week = () => Math.floor((day() - 3) / 7); Live.day = day; Live.online = !!NET.key; let tok = null;
const J = async (u, o) => { const r = await fetch(u, o); if (!r.ok) throw Error(r.status); return r.json(); }, post = b => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) });
async function auth() {
  if (tok && tok.exp > Date.now()) return tok; let rt = null; try { rt = localStorage.getItem('hareeqT'); } catch {}
  if (rt) try { const r = await J('https://securetoken.googleapis.com/v1/token?key=' + NET.key, post({ grant_type: 'refresh_token', refresh_token: rt })); return tok = { id: r.id_token, uid: r.user_id, exp: Date.now() + 3e6 }; } catch (e) { if (!/^4/.test(e.message)) throw e; }
  const r = await J('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + NET.key, post({ returnSecureToken: true })); try { localStorage.setItem('hareeqT', r.refreshToken); } catch {} return tok = { id: r.idToken, uid: r.localId, exp: Date.now() + 3e6 };
}
/* ---------- عدّاد الأرقام: أعداد فقط، بدون أي معلومة عن الشخص ---------- */
Live.hit = (...keys) => { if (!Live.online || !/web\.app$|github\.io$/.test(location.hostname)) return; try { if (localStorage.getItem('hareeq_me')) return; } catch {} const now = new Date(Date.now() + 108e5).toISOString(), d = now.slice(0, 10), b = {}; if (keys.includes('زيارات')) b[`${d}/س${now.slice(11, 13)}`] = { '.sv': { increment: 1 } }; for (const k of keys) for (const p of [d, 'المجموع']) b[`${p}/${k}`] = { '.sv': { increment: 1 } }; fetch(NET.db + '/st.json?print=silent', { method: 'PATCH', body: JSON.stringify(b), keepalive: true }).catch(() => {}); };
Live.once = k => { try { if (localStorage.getItem('hareeq_' + k) === '' + day()) return false; const first = !localStorage.getItem('hareeq_' + k); localStorage.setItem('hareeq_' + k, day()); return first ? 2 : 1; } catch { return false; } };
const PATH = { d: () => 'd/' + day(), w: () => 'w/' + week(), a: () => 'a/0' };
Live.submit = async (n, s, k, daily) => { if (!Live.online || s < 1) return; const t = await auth(); await Promise.all(Object.keys(PATH).filter(b => b !== 'd' || daily).map(async b => { const u = `${NET.db}/${PATH[b]()}/${t.uid}.json?auth=${t.id}`, old = await J(u).catch(() => null); if (old && old.s >= s) return; await J(u, { method: 'PUT', body: JSON.stringify({ n, s, k, e: b === 'd' ? day() : b === 'w' ? week() : 0, t: { '.sv': 'timestamp' } }) }); })); };
Live.top = async b => { const r = await J(`${NET.db}/${PATH[b]()}.json?orderBy="s"&limitToLast=50`); return Object.entries(r || {}).map(([u, v]) => ({ ...v, me: tok?.uid === u })).filter(v => v.n && !Live.nameError(v.n)).sort((a, b) => b.s - a.s || a.t - b.t); };
}
