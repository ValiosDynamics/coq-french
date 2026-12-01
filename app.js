'use strict';
/* Coq — French for English speakers. Single-page PWA, no build step. */

const NODES = 5;               // lessons per unit (4 lessons + unit review)
const HEART_MS = 60 * 60 * 1000; // 1 heart regenerates per hour
const MAX_HEARTS = 5;
const KEY = 'coq-french-v1';

// ---------- helpers ----------
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rnd = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sample = (a, n) => shuffle(a).slice(0, n);
const uniqBy = (a, f) => { const s = new Set(); return a.filter(x => { const k = f(x); if (s.has(k)) return false; s.add(k); return true; }); };
const dayKey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const today = () => dayKey(new Date());
const addDays = (k, n) => { const d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return dayKey(d); };
const daysBetween = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

// ---------- text normalisation & grading ----------
const EN_CONTR = { "i'm": 'i am', "you're": 'you are', "he's": 'he is', "she's": 'she is', "it's": 'it is', "we're": 'we are', "they're": 'they are', "that's": 'that is', "what's": 'what is', "where's": 'where is', "here's": 'here is', "there's": 'there is', "who's": 'who is', "how's": 'how is', "i'd": 'i would', "you'd": 'you would', "we'd": 'we would', "i've": 'i have', "you've": 'you have', "we've": 'we have', "don't": 'do not', "doesn't": 'does not', "didn't": 'did not', "isn't": 'is not', "aren't": 'are not', "can't": 'cannot', "won't": 'will not', "i'll": 'i will', "let's": 'let us', "haven't": 'have not', "wasn't": 'was not', mom: 'mom', mum: 'mom', okay: 'ok' };
const EN_NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const FR_NUM = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix'];
function normBase(s) {
  return String(s).toLowerCase().replace(/[’‘`´]/g, "'").replace(/[«»"“”.,!?;:¿¡…()]/g, ' ').replace(/-/g, ' ').replace(/\s+/g, ' ').trim();
}
const stripAcc = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/œ/g, 'oe').replace(/æ/g, 'ae');
function normEn(s) {
  return normBase(s).split(' ').map(w => EN_CONTR[w] || w).join(' ')
    .replace(/\b(\d+)\b/g, (m, d) => EN_NUM[+d] || d).replace(/\bcan not\b/g, 'cannot').replace(/\bo'clock\b/g, 'oclock');
}
function normFr(s) { return normBase(s).replace(/\b(\d+)\b/g, (m, d) => FR_NUM[+d] || d); }
function lev(a, b) {
  const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}
/** grade typed/tiled text. lenient=true allows accent slips + 1-char typos */
function gradeText(input, accepted, lang, lenient = true) {
  const n = lang === 'fr' ? normFr : normEn;
  const inp = n(input);
  if (!inp) return { ok: false, solution: accepted[0] };
  for (const a of accepted) if (n(a) === inp) return { ok: true };
  if (lenient) {
    for (const a of accepted) if (stripAcc(n(a)) === stripAcc(inp)) return { ok: true, note: 'Watch the accents: ' + a };
    for (const a of accepted) { const t = stripAcc(n(a)); if (t.length >= 6 && lev(t, stripAcc(inp)) <= 1) return { ok: true, note: 'You have a typo: ' + a }; }
  }
  return { ok: false, solution: accepted[0] };
}
function similarity(a, b) {
  a = stripAcc(normFr(a)).replace(/'/g, ' '); b = stripAcc(normFr(b)).replace(/'/g, ' ');
  const L = Math.max(a.length, b.length); return L ? 1 - lev(a, b) / L : 1;
}

// ---------- course indexing ----------
const ARTICLE_RE = /^(le|la|les|un|une|des|du|je|tu|il|elle|nous|vous|mon|ma|mes|il fait|il y)\s+/;
function headOf(fr) {
  let t = normBase(fr).replace(/-/g, ' ');
  const parts = fr.toLowerCase().replace(/[!?.,]/g, '').trim().split(/\s+/);
  t = parts[parts.length - 1];
  return t.replace(/^(l'|j'|d'|s'|qu'|m'|c')/, '');
}
const ALLW = [], ALLS = [], WMAP = {}, HINTS = {};
UNITS.forEach((u, ui) => {
  u.idx = ui;
  u.words = u.words.map(([fr, en, em, alt]) => ({ fr, en, em, alt: alt || [], u: ui, id: fr, head: headOf(fr) }));
  u.sents = u.sents.map(([fr, en, alt, frAlt], i) => ({ fr, en, alt: alt || [], frAlt: frAlt || [], u: ui, i, id: ui + ':' + i }));
  u.words.forEach(w => { ALLW.push(w); WMAP[w.id] = w; });
  ALLS.push(...u.sents);
});
// tap-hints: french token -> english
ALLW.forEach(w => {
  const toks = w.fr.toLowerCase().split(/\s+/);
  const full = w.fr.toLowerCase();
  HINTS[full] = w.en.replace(/^the /, '');
  if (toks.length === 1) HINTS[toks[0].replace(/^(l'|j'|d')/, '')] = w.en.replace(/^(the|i|to) /, '');
  else HINTS[toks[toks.length - 1]] = HINTS[toks[toks.length - 1]] || w.en.replace(/^(the|i|to) /, '');
});
Object.assign(HINTS, EXTRA_HINTS);
// proper nouns (capitalised mid-sentence somewhere)
const PROPER = new Set();
ALLS.forEach(s => [s.fr, s.en].forEach(t => t.split(/\s+/).slice(1).forEach(w => { const c = w.replace(/[^\p{L}'-]/gu, ''); if (/^\p{Lu}/u.test(c)) PROPER.add(c); })));
PROPER.add('I');
function tokens(sentence) {
  return sentence.split(/\s+/).map(t => t.replace(/^[«"¿¡]+|[.,!?;:»"…]+$/g, '')).filter(Boolean)
    .map((t, i) => (i === 0 && !PROPER.has(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t));
}

// ---------- state ----------
function defaults() {
  return {
    v: 1, onboarded: false, xp: 0, gems: 300, hearts: MAX_HEARTS, heartsTs: Date.now(), boostUntil: 0, speakOffUntil: 0,
    dailyGoal: 20, xpByDay: {}, daily: { date: '' },
    streak: { count: 0, last: null, longest: 0, freezes: 1, days: [], frozen: [], milestones: [] },
    progress: {}, words: {}, mistakes: [], ach: {}, stories: {},
    stats: { lessons: 0, perfect: 0, correct: 0, answered: 0, speak: 0, listen: 0, seconds: 0 },
    settings: { sound: true, speak: true, listen: true, rate: 0.9, voice: '', heartsOn: true, unlockAll: false, autoplay: true, haptics: true },
  };
}
function deepMerge(base, over) {
  for (const k in over) {
    if (over[k] && typeof over[k] === 'object' && !Array.isArray(over[k]) && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) deepMerge(base[k], over[k]);
    else base[k] = over[k];
  }
  return base;
}
let S = load();
function load() { try { const r = JSON.parse(localStorage.getItem(KEY)); if (r) return deepMerge(defaults(), r); } catch (e) { } return defaults(); }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });

// ---------- hearts / streak / daily ----------
function regenHearts() {
  if (S.hearts >= MAX_HEARTS) { S.heartsTs = Date.now(); return; }
  const n = Math.floor((Date.now() - S.heartsTs) / HEART_MS);
  if (n > 0) { S.hearts = Math.min(MAX_HEARTS, S.hearts + n); S.heartsTs += n * HEART_MS; if (S.hearts >= MAX_HEARTS) S.heartsTs = Date.now(); }
}
function nextHeartIn() { const ms = HEART_MS - (Date.now() - S.heartsTs); const m = Math.max(0, Math.ceil(ms / 60000)); return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`; }
function loseHeart() { if (!S.settings.heartsOn) return; if (S.hearts >= MAX_HEARTS) S.heartsTs = Date.now(); S.hearts = Math.max(0, S.hearts - 1); }

function reconcileStreak() {
  const st = S.streak, t = today();
  if (!st.last || st.last === t) return;
  const gap = daysBetween(st.last, t);
  if (gap <= 1) return;
  const missed = gap - 1;
  if (st.count > 0 && st.freezes >= missed) {
    st.freezes -= missed;
    for (let i = 1; i <= missed; i++) st.frozen.push(addDays(st.last, i));
    st.last = addDays(t, -1);
    setTimeout(() => toast(`🧊 ${missed} streak freeze${missed > 1 ? 's' : ''} used — your ${st.count}-day streak is safe!`), 600);
  } else if (st.count > 0) {
    st.lost = st.count; st.count = 0;
    setTimeout(() => toast(`💔 You lost your ${st.lost}-day streak. Start a new one today!`), 600);
  }
  save();
}
const MILESTONES = [3, 7, 14, 30, 50, 100, 200, 365, 500, 1000];
function extendStreak() {
  reconcileStreak();
  const st = S.streak, t = today();
  if (st.last === t) return false;
  st.count = st.last === addDays(t, -1) ? st.count + 1 : 1;
  st.last = t;
  if (!st.days.includes(t)) st.days.push(t);
  st.longest = Math.max(st.longest, st.count);
  return true;
}
const QUEST_DEFS = {
  xp: { text: () => `Earn ${S.dailyGoal} XP`, target: () => S.dailyGoal, icon: '⚡' },
  lessons: { text: () => 'Complete 2 lessons', target: () => 2, icon: '📘' },
  bestCombo: { text: () => 'Get 10 answers in a row', target: () => 10, icon: '🎯' },
  listen: { text: () => 'Answer 6 listening exercises', target: () => 6, icon: '🎧' },
  speak: { text: () => 'Complete 3 speaking exercises', target: () => 3, icon: '🎙️' },
  acc90: { text: () => 'Score 90%+ in 2 lessons', target: () => 2, icon: '🏹' },
  perfect: { text: () => 'Finish a lesson with no mistakes', target: () => 1, icon: '💯' },
  words: { text: () => 'Practice 10 words', target: () => 10, icon: '🔤' },
};
function hashStr(s) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
function daily() {
  const t = today();
  if (S.daily.date !== t) {
    const pool = Object.keys(QUEST_DEFS).filter(k => k !== 'xp' && (k !== 'speak' || speakAvailable()));
    const h = hashStr(t); const a = pool[h % pool.length]; const rest = pool.filter(k => k !== a); const b = rest[(h >> 8) % rest.length];
    S.daily = { date: t, xp: 0, lessons: 0, bestCombo: 0, listen: 0, speak: 0, acc90: 0, perfect: 0, words: 0, done: {}, quests: ['xp', a, b] };
    save();
  }
  return S.daily;
}
function checkQuests() {
  const d = daily();
  d.quests.forEach(q => {
    const def = QUEST_DEFS[q];
    if (!d.done[q] && d[q] >= def.target()) { d.done[q] = true; S.gems += 20; toast(`${def.icon} Quest complete: ${def.text()} · +20 💎`); }
  });
  if (d.quests.every(q => d.done[q]) && !d.chest) { d.chest = true; S.gems += 30; setTimeout(() => toast('🎁 All daily quests done! Bonus chest +30 💎'), 1800); }
}
function addXp(n) {
  const t = today(); const d = daily();
  S.xp += n; d.xp += n; S.xpByDay[t] = (S.xpByDay[t] || 0) + n;
}

// ---------- achievements ----------
const ACH = [
  { id: 'first', icon: '🐣', name: 'First steps', desc: 'Complete your first lesson', test: () => S.stats.lessons >= 1 },
  { id: 's3', icon: '🔥', name: 'Warming up', desc: 'Reach a 3-day streak', test: () => S.streak.longest >= 3 },
  { id: 's7', icon: '🔥', name: 'Week warrior', desc: 'Reach a 7-day streak', test: () => S.streak.longest >= 7 },
  { id: 's30', icon: '🌋', name: 'On fire', desc: 'Reach a 30-day streak', test: () => S.streak.longest >= 30 },
  { id: 's100', icon: '☄️', name: 'Unstoppable', desc: 'Reach a 100-day streak', test: () => S.streak.longest >= 100 },
  { id: 's365', icon: '👑', name: 'Une année !', desc: 'Reach a 365-day streak', test: () => S.streak.longest >= 365 },
  { id: 'xp100', icon: '⚡', name: 'Charged', desc: 'Earn 100 XP', test: () => S.xp >= 100 },
  { id: 'xp1000', icon: '⚡', name: 'Powerhouse', desc: 'Earn 1,000 XP', test: () => S.xp >= 1000 },
  { id: 'xp5000', icon: '🌩️', name: 'Lightning', desc: 'Earn 5,000 XP', test: () => S.xp >= 5000 },
  { id: 'w50', icon: '🔤', name: 'Wordsmith', desc: 'Learn 50 words', test: () => learnedWords().length >= 50 },
  { id: 'w150', icon: '📚', name: 'Lexicon', desc: 'Learn 150 words', test: () => learnedWords().length >= 150 },
  { id: 'p5', icon: '💯', name: 'Perfectionist', desc: '5 lessons with no mistakes', test: () => S.stats.perfect >= 5 },
  { id: 'p25', icon: '🏅', name: 'Flawless', desc: '25 lessons with no mistakes', test: () => S.stats.perfect >= 25 },
  { id: 'u1', icon: '🎓', name: 'Graduate', desc: 'Finish a unit', test: () => unitsDone() >= 1 },
  { id: 'u5', icon: '🏆', name: 'Scholar', desc: 'Finish 5 units', test: () => unitsDone() >= 5 },
  { id: 'uall', icon: '🗼', name: 'Parisien', desc: 'Finish the whole course', test: () => unitsDone() >= UNITS.length },
  { id: 'speak25', icon: '🎙️', name: 'Bavard', desc: 'Complete 25 speaking exercises', test: () => S.stats.speak >= 25 },
  { id: 'listen50', icon: '🎧', name: 'All ears', desc: 'Answer 50 listening exercises', test: () => S.stats.listen >= 50 },
  { id: 'story1', icon: '📖', name: 'Storyteller', desc: 'Finish a story', test: () => Object.keys(S.stories).length >= 1 },
  { id: 'storyall', icon: '📚', name: 'Bookworm', desc: 'Finish every story', test: () => Object.keys(S.stories).length >= STORIES.length },
];
function checkAch() {
  ACH.forEach(a => { if (!S.ach[a.id] && a.test()) { S.ach[a.id] = today(); S.gems += 25; setTimeout(() => toast(`${a.icon} Achievement unlocked: ${a.name} · +25 💎`), 1200); } });
}

// ---------- progress ----------
const prog = u => S.progress[u] || 0;
const unitsDone = () => UNITS.filter((u, i) => prog(i) >= NODES).length;
function nodeState(u, n) {
  const p = prog(u);
  if (n < p) return 'done';
  const unitOpen = S.settings.unlockAll || u === 0 || prog(u - 1) >= NODES;
  if (!unitOpen) return 'locked';
  if (n === p) return 'current';
  return S.settings.unlockAll ? 'open' : 'locked';
}
function currentUnit() { for (let i = 0; i < UNITS.length; i++) if (prog(i) < NODES) return i; return UNITS.length - 1; }
function learnedUnits() { const c = currentUnit(); return UNITS.filter((u, i) => i < c || prog(i) > 0 || i === 0).map(u => u.idx); }
function learnedWords() { return ALLW.filter(w => S.words[w.id] && S.words[w.id].seen > 0); }
function markWord(id, ok) {
  const w = S.words[id] || (S.words[id] = { s: 0, seen: 0, right: 0, wrong: 0, last: 0 });
  w.seen++; w.last = Date.now();
  if (ok) { w.right++; w.s = Math.min(5, w.s + 1); } else { w.wrong++; w.s = Math.max(0, w.s - 2); }
}
function addMistake(ref) { if (!ref) return; S.mistakes = [ref, ...S.mistakes.filter(r => r !== ref)].slice(0, 60); }
function clearMistake(ref) { S.mistakes = S.mistakes.filter(r => r !== ref); }

// ---------- audio: TTS, recognition, sfx ----------
let FR_VOICES = [], frVoice = null;
function loadVoices() {
  if (!('speechSynthesis' in window)) return;
  FR_VOICES = speechSynthesis.getVoices().filter(v => /^fr/i.test(v.lang));
  frVoice = FR_VOICES.find(v => v.voiceURI === S.settings.voice) || FR_VOICES.find(v => /fr[-_]FR/i.test(v.lang) && /google/i.test(v.name)) || FR_VOICES.find(v => /fr[-_]FR/i.test(v.lang)) || FR_VOICES[0] || null;
}
if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
function say(text, opts = {}) {
  if (!('speechSynthesis' in window)) return Promise.resolve();
  return new Promise(res => {
    try {
      const busy = speechSynthesis.speaking || speechSynthesis.pending;
      if (busy) speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text.replace(/…/g, ', '));
      u.lang = 'fr-FR'; if (frVoice) u.voice = frVoice;
      u.rate = opts.slow ? 0.55 : (S.settings.rate || 0.9);
      u.pitch = opts.pitch || 1;
      u.onend = u.onerror = () => res();
      window.__utt = u; // keep a reference (Chrome GC bug drops onend)
      if (busy) setTimeout(() => speechSynthesis.speak(u), 80); else speechSynthesis.speak(u);
      setTimeout(res, 12000);
    } catch (e) { res(); }
  });
}
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const speakAvailable = () => !!SR && S.settings.speak && Date.now() > S.speakOffUntil;
let actx = null;
function tone(freqs, dur = 0.12, type = 'sine', vol = 0.18) {
  if (!S.settings.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    let t = actx.currentTime;
    freqs.forEach(f => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + dur); t += dur * 0.8;
    });
  } catch (e) { }
}
const sfx = {
  ok: () => tone([660, 880], 0.13, 'triangle'),
  bad: () => tone([200, 150], 0.18, 'sawtooth', 0.08),
  done: () => tone([523, 659, 784, 1046], 0.16, 'triangle'),
  tap: () => tone([440], 0.04, 'sine', 0.05),
};
const buzz = p => { if (S.settings.haptics && navigator.vibrate) navigator.vibrate(p); };

// ---------- exercise builders ----------
function wordsUpTo(u) { return ALLW.filter(w => w.u <= u); }
function sentsUpTo(u) { return ALLS.filter(s => s.u <= u); }
function distractWords(w, pool, n, needEmoji) {
  let c = pool.filter(x => x.id !== w.id && x.en !== w.en && x.head !== w.head && (!needEmoji || (x.em && x.em !== w.em)));
  if (c.length < n) c = ALLW.filter(x => x.id !== w.id && x.en !== w.en && (!needEmoji || (x.em && x.em !== w.em)));
  const same = shuffle(c.filter(x => x.u === w.u)); const other = shuffle(c.filter(x => x.u !== w.u));
  return uniqBy([...same, ...other], x => needEmoji ? x.em : x.en).slice(0, n);
}
function exWord(w, type, pool, isNew) {
  const ref = 'w:' + w.id;
  if (type === 'picture' && w.em) {
    const opts = shuffle([w, ...distractWords(w, pool, 3, true)]);
    return { type: 'picture', ref, word: w, isNew, opts, answer: w.id };
  }
  if (type === 'listen') {
    const opts = shuffle([w, ...distractWords(w, pool, 3)]);
    return { type: 'listenPick', ref, word: w, opts, answer: w.id, listen: true };
  }
  if (type === 'typeWord') return { type: 'typeWord', ref, word: w };
  if (type === 'mcEn' || (type === 'picture' && !w.em)) {
    const opts = shuffle([w, ...distractWords(w, pool, 3)]);
    return { type: 'mcFr2En', ref, word: w, isNew, opts, answer: w.id };
  }
  const opts = shuffle([w, ...distractWords(w, pool, 3)]);
  return { type: 'mcEn2Fr', ref, word: w, opts, answer: w.id };
}
function exMatch(words) {
  const ws = uniqBy(uniqBy(words, w => w.en), w => normFr(w.fr)).slice(0, 5);
  if (ws.length < 3) return null;
  return { type: 'match', words: ws };
}
function distractTokens(sentence, otherPool, lang, n) {
  const have = new Set(tokens(sentence).map(t => (lang === 'fr' ? normFr(t) : normEn(t))));
  const out = [];
  for (const s of shuffle(otherPool)) {
    for (const t of tokens(lang === 'fr' ? s.fr : s.en)) {
      const k = lang === 'fr' ? normFr(t) : normEn(t);
      if (!have.has(k) && !out.some(o => (lang === 'fr' ? normFr(o) : normEn(o)) === k)) out.push(i0lower(t));
      if (out.length >= n) return out;
    }
  }
  return out;
}
const i0lower = t => (PROPER.has(t) ? t : t.charAt(0).toLowerCase() + t.slice(1));
function exSent(s, type, pool) {
  const ref = 's:' + s.id;
  switch (type) {
    case 'tilesFr2En': {
      const ans = tokens(s.en);
      return { type: 'tiles', dir: 'fr2en', ref, sent: s, bank: shuffle([...ans, ...distractTokens(s.en, pool, 'en', Math.min(5, Math.max(3, ans.length - 1)))]), accepted: [s.en, ...s.alt], lang: 'en' };
    }
    case 'tilesEn2Fr': {
      const ans = tokens(s.fr);
      return { type: 'tiles', dir: 'en2fr', ref, sent: s, bank: shuffle([...ans, ...distractTokens(s.fr, pool, 'fr', Math.min(5, Math.max(3, ans.length - 1)))]), accepted: [s.fr, ...s.frAlt], lang: 'fr' };
    }
    case 'tilesListen': {
      const ans = tokens(s.fr);
      return { type: 'tiles', dir: 'listen', ref, sent: s, bank: shuffle([...ans, ...distractTokens(s.fr, pool, 'fr', 3)]), accepted: [s.fr, ...s.frAlt], lang: 'fr', listen: true };
    }
    case 'fill': return makeFill(s, pool);
    case 'speak': return { type: 'speak', ref, sent: s, speak: true };
    case 'typeEn2Fr': return { type: 'type', dir: 'en2fr', ref, sent: s, accepted: [s.fr, ...s.frAlt], lang: 'fr' };
    case 'typeFr2En': return { type: 'type', dir: 'fr2en', ref, sent: s, accepted: [s.en, ...s.alt], lang: 'en' };
    case 'typeListen': return { type: 'type', dir: 'listen', ref, sent: s, accepted: [s.fr, ...s.frAlt], lang: 'fr', listen: true };
    case 'listenMeaning': {
      const others = sample(pool.filter(o => o.id !== s.id && normEn(o.en) !== normEn(s.en)), 2);
      return { type: 'listenMeaning', ref, sent: s, opts: shuffle([s, ...others]), answer: s.id, listen: true };
    }
  }
}
function makeFill(s, pool) {
  const raw = s.fr.split(/\s+/);
  const unitHeads = UNITS[s.u].words.map(w => w.head);
  const allHeads = [...new Set(ALLW.filter(w => w.u <= s.u).map(w => w.head))];
  const cands = [];
  raw.forEach((tok, i) => {
    const core = tok.toLowerCase().replace(/[.,!?;:«»]/g, '');
    if (!core) return;
    for (const h of unitHeads) {
      if (core === h) cands.push({ i, prefix: '', ans: h });
      else if (core.endsWith("'" + h)) cands.push({ i, prefix: core.slice(0, core.length - h.length), ans: h });
    }
  });
  let pick = cands.length ? rnd(cands) : null;
  if (!pick) {
    const idxs = raw.map((t, i) => i).filter(i => raw[i].replace(/[.,!?;:']/g, '').length > 3 && !raw[i].includes("'"));
    if (!idxs.length) return exSent(s, 'tilesFr2En', pool);
    const i = rnd(idxs); pick = { i, prefix: '', ans: raw[i].toLowerCase().replace(/[.,!?;:«»]/g, '') };
  }
  const inSent = new Set(raw.map(t => t.toLowerCase().replace(/[.,!?;:«»]/g, '')));
  const sameUnit = shuffle(unitHeads.filter(h => h !== pick.ans && !inSent.has(h) && !h.includes("'")));
  const other = shuffle(allHeads.filter(h => h !== pick.ans && !inSent.has(h) && !h.includes("'")));
  const opts = shuffle([pick.ans, ...[...new Set([...sameUnit, ...other])].slice(0, 3)]);
  const trail = raw[pick.i].match(/[.,!?;:»]+$/); const lead = raw[pick.i].match(/^[«]+/);
  return { type: 'fill', ref: 's:' + s.id, sent: s, raw, at: pick.i, prefix: pick.prefix, trail: trail ? trail[0] : '', lead: lead ? lead[0] : '', answer: pick.ans, opts };
}

function lessonWords(u, n) {
  const ws = UNITS[u].words; const third = Math.ceil(ws.length / 3);
  if (n < 3) return ws.slice(n * third, (n + 1) * third);
  return ws;
}
function sentsMentioning(u, words) {
  const ss = UNITS[u].sents;
  const hit = ss.filter(s => words.some(w => normFr(s.fr).includes(w.head)));
  return hit;
}
function sentTypes(level) {
  const t = ['tilesFr2En', 'tilesEn2Fr', 'fill'];
  if (S.settings.listen) t.push('tilesListen', 'listenMeaning');
  if (speakAvailable()) t.push('speak');
  if (level >= 2) { t.push('typeEn2Fr'); if (S.settings.listen) t.push('typeListen'); }
  if (level >= 3) t.push('typeFr2En');
  return t;
}
function buildLesson(u, n) {
  const unit = UNITS[u];
  const focus = lessonWords(u, n);
  const pool = wordsUpTo(u);
  const sPool = sentsUpTo(u);
  const review = n === NODES - 1;
  const out = [];
  // new words introduced (first time only)
  const intro = [];
  if (n < 3) {
    focus.forEach(w => {
      const isNew = !(S.words[w.id] && S.words[w.id].seen);
      intro.push(exWord(w, 'picture', pool, isNew));
    });
  }
  const mid = [];
  const m = exMatch(shuffle(n < 3 ? [...focus, ...unit.words] : unit.words));
  if (m) mid.push(m);
  sample(focus, n < 3 ? 2 : 3).forEach(w => mid.push(exWord(w, rnd(['mcEn2Fr', 'mcEn2Fr', 'mcEn']), pool)));
  if (S.settings.listen) sample(focus, 1).forEach(w => mid.push(exWord(w, 'listen', pool)));
  if (n >= 2) sample(focus.filter(w => w.fr.split(' ').length <= 2), review ? 2 : 1).forEach(w => mid.push(exWord(w, 'typeWord', pool)));
  // sentences
  let sents = n < 3 ? sentsMentioning(u, focus) : unit.sents;
  if (n < 3) {
    const prev = lessonWords(u, Math.max(0, n - 1));
    const extra = sentsMentioning(u, [...focus, ...prev]).filter(s => !sents.includes(s));
    sents = [...sents, ...extra];
    if (sents.length < 3) sents = [...sents, ...sample(unit.sents.filter(s => !sents.includes(s)), 3 - sents.length)];
  }
  const nS = review ? 9 : n === 3 ? 8 : 6;
  const types = sentTypes(review ? 3 : n);
  const chosen = shuffle(sents).slice(0, nS);
  let ti = Math.floor(Math.random() * types.length);
  const order = review ? ['typeEn2Fr', 'typeListen', 'speak', 'tilesFr2En', 'fill', 'tilesEn2Fr', 'typeFr2En', 'speak', 'listenMeaning'] : null;
  chosen.forEach((s, i) => {
    let ty = order ? order[i % order.length] : types[ti++ % types.length];
    if (!types.includes(ty)) ty = rnd(types);
    mid.push(exSent(s, ty, sPool));
  });
  return [...shuffle(intro).slice(0, 4), ...shuffle(mid)].filter(Boolean);
}
function buildPractice(mode) {
  const lu = learnedUnits(); const maxU = Math.max(...lu);
  const pool = wordsUpTo(maxU); const sPool = sentsUpTo(maxU);
  const out = [];
  if (mode === 'mistakes') {
    const refs = S.mistakes.slice(0, 12);
    refs.forEach(r => {
      if (r.startsWith('w:')) { const w = WMAP[r.slice(2)]; if (w) out.push(exWord(w, rnd(['mcEn2Fr', 'typeWord', 'picture', 'mcEn']), pool)); }
      else { const [uu, ii] = r.slice(2).split(':').map(Number); const s = UNITS[uu] && UNITS[uu].sents[ii]; if (s) out.push(exSent(s, rnd(sentTypes(2).filter(t => t !== 'speak')), sPool)); }
    });
    return out.filter(Boolean);
  }
  if (mode === 'words' || mode === 'hearts') {
    let lw = learnedWords();
    if (lw.length < 5) lw = UNITS[0].words.slice(0, 6);
    const now = Date.now();
    const weak = [...lw].sort((a, b) => { const A = S.words[a.id] || { s: 0, last: 0 }, B = S.words[b.id] || { s: 0, last: 0 }; return (A.s - B.s) || (A.last - B.last); }).slice(0, 10);
    const m = exMatch(shuffle(weak)); if (m) out.push(m);
    weak.forEach((w, i) => out.push(exWord(w, ['mcEn2Fr', 'picture', 'typeWord', 'listen', 'mcEn'][i % 5], pool)));
    return shuffle(out).filter(Boolean).slice(0, 12);
  }
  const sents = sPool.filter(s => lu.includes(s.u));
  if (mode === 'listen') {
    sample(sents, 10).forEach((s, i) => out.push(exSent(s, ['tilesListen', 'typeListen', 'listenMeaning'][i % 3], sPool)));
    sample(learnedWords().length ? learnedWords() : UNITS[0].words, 2).forEach(w => out.push(exWord(w, 'listen', pool)));
    return shuffle(out);
  }
  if (mode === 'speak') { sample(sents, 8).forEach(s => out.push(exSent(s, 'speak', sPool))); return out; }
  if (mode === 'jump') return [];
  return out;
}
function buildJump(u) {
  // checkpoint: test content of units 0..u-1 to skip ahead
  const pool = wordsUpTo(u - 1), sPool = sentsUpTo(u - 1);
  const out = [];
  const types = ['tilesFr2En', 'tilesEn2Fr', 'fill', 'typeEn2Fr'];
  if (S.settings.listen) types.push('tilesListen', 'typeListen');
  sample(sPool.filter(s => s.u >= Math.max(0, u - 3)), 10).forEach((s, i) => out.push(exSent(s, types[i % types.length], sPool)));
  sample(pool, 3).forEach(w => out.push(exWord(w, 'mcEn2Fr', pool)));
  return shuffle(out);
}

// ---------- UI state ----------
const UI = { tab: 'learn', screen: 'main', scrollToCurrent: true };
let L = null;   // active lesson
let ST = null;  // active story
const app = document.getElementById('app');

function render() {
  regenHearts(); daily();
  if (!S.onboarded) return renderOnboard();
  if (UI.screen === 'lesson' && L) return renderLesson();
  if (UI.screen === 'story' && ST) return renderStory();
  renderMain();
}

// ---------- onboarding ----------
let OB = { step: 0, goal: 20, level: 'new' };
function renderOnboard() {
  const steps = [
    () => `<div class="ob-hero"><div class="mascot big">🐓</div><h1>Bonjour !</h1><p>I'm Coco. Let's learn French — a few minutes a day, every day.</p></div>
      <button class="btn primary wide" data-go="1">Get started</button>`,
    () => `<h2>How much time per day?</h2><div class="choice-list">
      ${[[10, 'Casual', '5 min / day'], [20, 'Regular', '10 min / day'], [30, 'Serious', '15 min / day'], [50, 'Intense', '20 min / day']].map(([x, n, d]) => `<button class="choice ${OB.goal === x ? 'sel' : ''}" data-goal="${x}"><b>${n}</b><span>${d} · ${x} XP</span></button>`).join('')}
      </div><button class="btn primary wide" data-go="2">Continue</button>`,
    () => `<h2>How much French do you know?</h2><div class="choice-list">
      <button class="choice ${OB.level === 'new' ? 'sel' : ''}" data-level="new"><b>🌱 I'm new to French</b><span>Start from the very first lesson</span></button>
      <button class="choice ${OB.level === 'some' ? 'sel' : ''}" data-level="some"><b>🌿 I know some words</b><span>Start at the beginning — you can jump ahead with checkpoints</span></button>
      <button class="choice ${OB.level === 'all' ? 'sel' : ''}" data-level="all"><b>🌳 Let me pick any lesson</b><span>Unlocks every unit</span></button>
      </div><button class="btn primary wide" data-go="3">Continue</button>`,
    () => `<div class="ob-hero"><div class="mascot big">🎧</div><h2>Turn your sound on</h2><p>You'll hear French spoken aloud and practice speaking into the mic. Tap below to test the voice.</p>
      <button class="btn ghost" id="ob-test">🔊 Écoutez : « Bonjour, je m'appelle Coco ! »</button>
      ${SR ? '' : '<p class="muted small">Speech recognition isn’t available in this browser — speaking exercises will be skipped. Use Chrome on Android for speaking.</p>'}</div>
      <button class="btn primary wide" data-go="done">Start my first lesson</button>`,
  ];
  app.innerHTML = `<div class="onboard"><div class="ob-bar"><div style="width:${(OB.step + 1) * 25}%"></div></div><div class="ob-body">${steps[OB.step]()}</div></div>`;
  $$('[data-goal]').forEach(b => b.onclick = () => { OB.goal = +b.dataset.goal; renderOnboard(); });
  $$('[data-level]').forEach(b => b.onclick = () => { OB.level = b.dataset.level; renderOnboard(); });
  const t = $('#ob-test'); if (t) t.onclick = () => say("Bonjour, je m'appelle Coco !");
  $$('[data-go]').forEach(b => b.onclick = () => {
    if (b.dataset.go === 'done') {
      S.onboarded = true; S.dailyGoal = OB.goal; S.settings.unlockAll = OB.level === 'all'; S.daily.date = ''; save();
      startLesson({ kind: 'lesson', unit: 0, node: 0 });
    } else { OB.step = +b.dataset.go; renderOnboard(); }
  });
}

// ---------- main shell ----------
function streakLit() { return S.streak.last === today(); }
function topbar() {
  reconcileStreak();
  const boost = S.boostUntil > Date.now();
  return `<header class="topbar">
    <button class="tb flag" data-modal="course" aria-label="Course">🇫🇷</button>
    <button class="tb streak ${streakLit() ? 'lit' : ''}" data-modal="streak" aria-label="Streak">🔥<b>${S.streak.count}</b></button>
    <button class="tb gems" data-modal="shop" aria-label="Gems">💎<b>${S.gems}</b></button>
    <button class="tb hearts" data-modal="hearts" aria-label="Hearts">${S.settings.heartsOn ? `❤️<b>${S.hearts}</b>` : '❤️<b>∞</b>'}</button>
    ${boost ? `<span class="boost-pill">2× XP</span>` : ''}
  </header>`;
}
const TABS = [['learn', '🏠', 'Learn'], ['practice', '🏋️', 'Practice'], ['stories', '📖', 'Stories'], ['words', '🔤', 'Words'], ['profile', '👤', 'Profile']];
function renderMain() {
  const views = { learn: viewLearn, practice: viewPractice, stories: viewStories, words: viewWords, profile: viewProfile };
  app.innerHTML = `${topbar()}<main class="view" id="view">${views[UI.tab]()}</main>
    <nav class="tabs">${TABS.map(([k, i, l]) => `<button class="tab ${UI.tab === k ? 'on' : ''}" data-tab="${k}"><span>${i}</span><small>${l}</small></button>`).join('')}</nav>`;
  $$('[data-tab]').forEach(b => b.onclick = () => { UI.tab = b.dataset.tab; UI.scrollToCurrent = UI.tab === 'learn'; renderMain(); window.scrollTo(0, 0); });
  $$('[data-modal]').forEach(b => b.onclick = () => openModal(b.dataset.modal));
  bindView();
  if (UI.tab === 'learn' && UI.scrollToCurrent) {
    UI.scrollToCurrent = false;
    const cur = $('.node.current'); if (cur) setTimeout(() => cur.scrollIntoView({ block: 'center' }), 0);
  }
}
function bindView() {
  $$('[data-say]').forEach(b => b.onclick = e => { e.stopPropagation(); say(b.dataset.say); });
  $$('[data-node]').forEach(b => b.onclick = () => nodePopover(b));
  $$('[data-guide]').forEach(b => b.onclick = () => guideModal(+b.dataset.guide));
  $$('[data-jump]').forEach(b => b.onclick = () => jumpModal(+b.dataset.jump));
  $$('[data-practice]').forEach(b => b.onclick = () => startLesson({ kind: 'practice', mode: b.dataset.practice }));
  $$('[data-story]').forEach(b => b.onclick = () => startStory(b.dataset.story));
  $$('[data-modal]').forEach(b => b.onclick = () => openModal(b.dataset.modal));
  const ws = $('#word-search'); if (ws) ws.oninput = () => { UI.wordQ = ws.value; const v = $('#view'); v.innerHTML = viewWords(); bindView(); const n = $('#word-search'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); };
  bindSettings();
}

// ---------- Learn tab ----------
function goalCard() {
  const d = daily(); const pct = Math.min(100, Math.round(d.xp / S.dailyGoal * 100));
  return `<section class="card goal">
    <div class="goal-row"><div class="ring" style="--p:${pct}"><span>${pct >= 100 ? '✓' : pct + '%'}</span></div>
      <div><b>Daily goal</b><div class="muted">${d.xp} / ${S.dailyGoal} XP today</div>
      <div class="muted small">${streakLit() ? `🔥 Streak extended — see you tomorrow!` : `🔥 Do a lesson to ${S.streak.count ? 'keep your ' + S.streak.count + '-day streak' : 'start a streak'}`}</div></div></div>
    <div class="quests">${d.quests.map(q => { const def = QUEST_DEFS[q]; const v = Math.min(d[q], def.target()); return `<div class="quest ${d.done[q] ? 'done' : ''}"><span>${def.icon}</span><div class="q-main"><div class="q-text">${def.text()}</div><div class="bar"><div style="width:${v / def.target() * 100}%"></div></div></div><span class="q-n">${d.done[q] ? '✓' : v + '/' + def.target()}</span></div>`; }).join('')}</div>
  </section>`;
}
function viewLearn() {
  const offs = [0, 38, 58, 38, 0, -38, -58, -38];
  let k = 0;
  return goalCard() + UNITS.map((u, ui) => {
    const p = prog(ui); const open = S.settings.unlockAll || ui === 0 || prog(ui - 1) >= NODES;
    const nodes = Array.from({ length: NODES }, (_, n) => {
      const st = nodeState(ui, n); const x = offs[k++ % offs.length];
      const icon = st === 'done' ? (n === NODES - 1 ? '🏆' : '✓') : n === NODES - 1 ? '🏆' : st === 'locked' ? '🔒' : '★';
      return `<div class="node-wrap" style="transform:translateX(${x}px)">${st === 'current' ? '<div class="start-bubble">START</div>' : ''}
        <button class="node ${st} ${n === NODES - 1 ? 'review' : ''}" style="--uc:${u.color}" data-node="${ui}:${n}" aria-label="${u.title} lesson ${n + 1}">${icon}</button></div>`;
    }).join('');
    const storyHere = STORIES.filter(s => s.req === ui);
    return `<section class="unit ${open ? '' : 'locked'}" id="unit-${ui}">
      <div class="unit-banner" style="--uc:${u.color}">
        <div><small>UNIT ${ui + 1}</small><h2>${u.icon} ${esc(u.title)}</h2><small>${p}/${NODES} complete</small></div>
        <div class="ub-btns"><button class="btn ghost light sm" data-guide="${ui}">📘 Guide</button>
        ${!open && ui > 0 ? `<button class="btn ghost light sm" data-jump="${ui}">⏩ Jump here</button>` : ''}</div>
      </div>
      <div class="path">${nodes}</div>
      ${storyHere.map(s => `<div class="path-story"><button class="btn ${p >= NODES || S.settings.unlockAll ? 'secondary' : 'locked-btn'}" data-story="${s.id}">${s.emoji} Story: ${esc(s.title)}</button></div>`).join('')}
    </section>`;
  }).join('') + `<div class="end-note">🗼 More units coming — keep your streak alive with Practice!</div>`;
}
function nodePopover(btn) {
  const [ui, n] = btn.dataset.node.split(':').map(Number);
  const st = nodeState(ui, n); const u = UNITS[ui];
  closePop();
  const pop = document.createElement('div');
  pop.className = 'pop'; pop.style.setProperty('--uc', u.color);
  const title = n === NODES - 1 ? 'Unit review' : `Lesson ${n + 1} of ${NODES - 1}`;
  const words = n < 3 ? lessonWords(ui, n).map(w => w.fr).join(', ') : n === 3 ? 'Sentences from the whole unit' : 'Harder: typing, listening & speaking';
  if (st === 'locked') pop.innerHTML = `<b>${title}</b><p>Complete all levels above to unlock this!</p><button class="btn wide" disabled>🔒 Locked</button>`;
  else pop.innerHTML = `<b>${u.title} · ${title}</b><p class="small">${esc(words)}</p><button class="btn light wide" id="pop-go">${st === 'done' ? 'Practice +5 XP' : 'Start +' + (n === NODES - 1 ? 15 : 10) + ' XP'}</button>`;
  btn.parentElement.appendChild(pop);
  const go = $('#pop-go'); if (go) go.onclick = e => { e.stopPropagation(); closePop(); startLesson({ kind: 'lesson', unit: ui, node: n }); };
  setTimeout(() => document.addEventListener('click', closePop, { once: true }), 0);
}
function closePop() { $$('.pop').forEach(p => p.remove()); }

// ---------- Practice tab ----------
function viewPractice() {
  const lw = learnedWords().length; const mc = S.mistakes.length;
  const items = [
    ['words', '🔤', 'Words', 'Review your weakest words', true],
    ['mistakes', '🩹', 'Mistakes', mc ? `${mc} item${mc > 1 ? 's' : ''} to fix` : 'Nothing to fix — nice!', mc > 0],
    ['listen', '🎧', 'Listening', 'Train your ear on sentences you know', true],
    ['speak', '🎙️', 'Speaking', SR ? 'Say sentences out loud' : 'Not supported in this browser — use Chrome', !!SR && S.settings.speak],
  ];
  return `<h1 class="page-h">Practice</h1><p class="muted">Practice earns XP, extends your streak and refills hearts. You know <b>${lw}</b> word${lw === 1 ? '' : 's'}.</p>
    <div class="grid2">${items.map(([k, i, t, d, en]) => `<button class="card pcard ${en ? '' : 'dis'}" ${en ? `data-practice="${k}"` : 'disabled'}><span class="pi">${i}</span><b>${t}</b><small>${d}</small></button>`).join('')}</div>
    <section class="card"><h3>📘 Guidebooks</h3><div class="guide-list">${UNITS.map((u, i) => `<button class="chip" data-guide="${i}">${u.icon} ${esc(u.title)}</button>`).join('')}</div></section>`;
}

// ---------- Stories tab ----------
function storyOpen(s) { return S.settings.unlockAll || prog(s.req) >= NODES; }
function viewStories() {
  return `<h1 class="page-h">Stories</h1><p class="muted">Short conversations read aloud, with questions to check you followed along. Tap any line to see the translation.</p>
  <div class="grid2">${STORIES.map(s => { const open = storyOpen(s); return `<button class="card scard ${open ? '' : 'dis'}" ${open ? `data-story="${s.id}"` : 'disabled'}><span class="pi">${open ? s.emoji : '🔒'}</span><b>${esc(s.title)}</b><small>${S.stories[s.id] ? '✓ Completed · +10 XP replay' : open ? '+20 XP' : 'Finish Unit ' + (s.req + 1) + ' to unlock'}</small></button>`; }).join('')}</div>`;
}

// ---------- Words tab ----------
function viewWords() {
  const q = (UI.wordQ || '').toLowerCase().trim();
  const lw = new Set(learnedWords().map(w => w.id));
  const sections = UNITS.map((u, ui) => {
    let ws = u.words.filter(w => lw.has(w.id));
    if (q) ws = ws.filter(w => stripAcc(w.fr.toLowerCase()).includes(stripAcc(q)) || w.en.toLowerCase().includes(q));
    if (!ws.length) return '';
    return `<h3 class="wsec">${u.icon} ${esc(u.title)}</h3>${ws.map(w => { const s = S.words[w.id] || { s: 0 }; return `<button class="wrow" data-say="${esc(w.fr)}"><span class="wem">${w.em || '🔊'}</span><span class="wfr">${esc(w.fr)}</span><span class="wen">${esc(w.en)}</span><span class="str">${[1, 2, 3, 4, 5].map(i => `<i class="${s.s >= i ? 'on' : ''}"></i>`).join('')}</span></button>`; }).join('')}`;
  }).join('');
  return `<h1 class="page-h">Words <small class="muted">${lw.size} learned</small></h1>
    <input id="word-search" class="input" placeholder="Search French or English…" value="${esc(UI.wordQ || '')}" autocomplete="off">
    ${sections || `<p class="muted center">${q ? 'No matches.' : 'Words you learn in lessons show up here.'}</p>`}
    ${lw.size ? `<button class="btn primary wide" data-practice="words" style="margin-top:16px">Practice weakest words</button>` : ''}`;
}

// ---------- Profile tab ----------
function last7() { return Array.from({ length: 7 }, (_, i) => { const k = addDays(today(), i - 6); return [k, S.xpByDay[k] || 0]; }); }
function calendarHTML(monthOffset = 0) {
  const now = new Date(); const d0 = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
  const days = new Date(d0.getFullYear(), d0.getMonth() + 1, 0).getDate();
  const lead = (d0.getDay() + 6) % 7; const set = new Set(S.streak.days), fr = new Set(S.streak.frozen); const t = today();
  let cells = '';
  for (let i = 0; i < lead; i++) cells += '<i></i>';
  for (let d = 1; d <= days; d++) { const k = dayKey(new Date(d0.getFullYear(), d0.getMonth(), d)); cells += `<i class="${set.has(k) ? 'on' : fr.has(k) ? 'fz' : ''} ${k === t ? 'today' : ''}">${set.has(k) ? '🔥' : fr.has(k) ? '🧊' : d}</i>`; }
  return `<div class="cal"><div class="cal-h">${d0.toLocaleString(undefined, { month: 'long', year: 'numeric' })}</div><div class="cal-w">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(x => `<b>${x}</b>`).join('')}</div><div class="cal-g">${cells}</div></div>`;
}
function viewProfile() {
  const w7 = last7(); const max = Math.max(S.dailyGoal, ...w7.map(x => x[1]));
  const acc = S.stats.answered ? Math.round(S.stats.correct / S.stats.answered * 100) : 0;
  const level = Math.floor(Math.sqrt(S.xp / 25)) + 1;
  const voices = FR_VOICES.map(v => `<option value="${esc(v.voiceURI)}" ${frVoice && v.voiceURI === frVoice.voiceURI ? 'selected' : ''}>${esc(v.name)} (${v.lang})</option>`).join('');
  const set = S.settings;
  return `<h1 class="page-h">Profile</h1>
  <div class="stats">
    <div class="stat-c"><span>🔥</span><b>${S.streak.count}</b><small>Day streak</small></div>
    <div class="stat-c"><span>⚡</span><b>${S.xp}</b><small>Total XP</small></div>
    <div class="stat-c"><span>🏅</span><b>${level}</b><small>Level</small></div>
    <div class="stat-c"><span>🔤</span><b>${learnedWords().length}</b><small>Words</small></div>
    <div class="stat-c"><span>📘</span><b>${S.stats.lessons}</b><small>Lessons</small></div>
    <div class="stat-c"><span>🎯</span><b>${acc}%</b><small>Accuracy</small></div>
  </div>
  <section class="card"><h3>This week</h3><div class="chart">${w7.map(([k, v]) => `<div class="col"><div class="colbar ${v >= S.dailyGoal ? 'met' : ''}" style="height:${Math.max(3, v / max * 100)}%"></div><small>${v}</small><b>${new Date(k + 'T12:00').toLocaleDateString(undefined, { weekday: 'narrow' })}</b></div>`).join('')}</div>
    <div class="muted small">Longest streak: ${S.streak.longest} days · 🧊 Freezes: ${S.streak.freezes}/2</div></section>
  <section class="card"><h3>Achievements <small class="muted">${Object.keys(S.ach).length}/${ACH.length}</small></h3><div class="ach">${ACH.map(a => `<div class="ach-i ${S.ach[a.id] ? 'got' : ''}" title="${esc(a.desc)}"><span>${a.icon}</span><b>${esc(a.name)}</b><small>${esc(a.desc)}</small></div>`).join('')}</div></section>
  <section class="card settings"><h3>Settings</h3>
    <label class="row">Daily goal<select data-set="dailyGoal">${[10, 20, 30, 50].map(x => `<option value="${x}" ${S.dailyGoal === x ? 'selected' : ''}>${x} XP</option>`).join('')}</select></label>
    <label class="row">Sound effects<input type="checkbox" data-set="sound" ${set.sound ? 'checked' : ''}></label>
    <label class="row">Vibration<input type="checkbox" data-set="haptics" ${set.haptics ? 'checked' : ''}></label>
    <label class="row">Listening exercises<input type="checkbox" data-set="listen" ${set.listen ? 'checked' : ''}></label>
    <label class="row">Speaking exercises${SR ? '' : ' <small class="muted">(unsupported here)</small>'}<input type="checkbox" data-set="speak" ${set.speak ? 'checked' : ''}></label>
    <label class="row">Auto-play audio<input type="checkbox" data-set="autoplay" ${set.autoplay ? 'checked' : ''}></label>
    <label class="row">Hearts (lose one per mistake)<input type="checkbox" data-set="heartsOn" ${set.heartsOn ? 'checked' : ''}></label>
    <label class="row">Unlock all units<input type="checkbox" data-set="unlockAll" ${set.unlockAll ? 'checked' : ''}></label>
    <label class="row col">Voice speed <input type="range" min="0.6" max="1.2" step="0.05" value="${set.rate}" data-set="rate"></label>
    <label class="row col">French voice <select data-set="voice">${voices || '<option>Default</option>'}</select></label>
    <button class="btn ghost wide" data-act="testvoice">🔊 Test voice</button>
    <button class="btn ghost wide" data-act="reminder">⏰ Add a daily reminder to my calendar</button>
    <button class="btn ghost wide" data-act="export">💾 Back up progress</button>
    <button class="btn ghost wide" data-act="import">📂 Restore from backup</button>
    <button class="btn danger wide" data-act="reset">Reset all progress</button>
    <p class="muted small center">Coq v${APP_VER} · ${FR_VOICES.length} French voice${FR_VOICES.length === 1 ? '' : 's'} on this device</p>
  </section>`;
}
function bindSettings() {
  $$('[data-set]').forEach(el => el.onchange = () => {
    const k = el.dataset.set;
    if (k === 'dailyGoal') S.dailyGoal = +el.value;
    else if (k === 'rate') S.settings.rate = +el.value;
    else if (k === 'voice') { S.settings.voice = el.value; loadVoices(); }
    else S.settings[k] = el.checked;
    save(); if (k === 'rate' || k === 'voice') say('Bonjour ! Ça va ?'); else renderMain();
  });
  $$('[data-act]').forEach(b => b.onclick = () => {
    const a = b.dataset.act;
    if (a === 'testvoice') say("Bonjour ! Je m'appelle Coco. On apprend le français ensemble ?");
    if (a === 'reminder') reminderICS();
    if (a === 'export') { const blob = new Blob([JSON.stringify(S)], { type: 'application/json' }); dl(blob, `coq-backup-${today()}.json`); }
    if (a === 'import') { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json'; i.onchange = () => { const f = i.files[0]; if (!f) return; f.text().then(t => { try { const d = JSON.parse(t); if (!d.streak || !d.settings) throw 0; S = deepMerge(defaults(), d); save(); toast('✅ Progress restored'); render(); } catch (e) { toast('❌ That file isn’t a Coq backup'); } }); }; i.click(); }
    if (a === 'reset') confirmModal('Reset everything?', 'Your streak, XP and progress will be erased. Back up first if unsure.', 'Reset', () => { localStorage.removeItem(KEY); S = defaults(); OB = { step: 0, goal: 20, level: 'new' }; render(); });
  });
}
function dl(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
function reminderICS() {
  modal(`<h2>⏰ Daily reminder</h2><p>Pick a time. This downloads a repeating calendar event — open it and add it to your calendar so your phone nudges you every day.</p>
    <input type="time" id="rem-t" class="input" value="19:00"><button class="btn primary wide" id="rem-go">Create reminder</button>`, m => {
    $('#rem-go', m).onclick = () => {
      const [hh, mm] = $('#rem-t', m).value.split(':');
      const d = new Date(); const ds = dayKey(d).replace(/-/g, '');
      const url = location.origin + location.pathname;
      const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Coq//French//EN', 'BEGIN:VEVENT', `UID:coq-${Date.now()}@coq`, `DTSTAMP:${ds}T000000`, `DTSTART:${ds}T${hh}${mm}00`, 'DURATION:PT10M', 'RRULE:FREQ=DAILY', 'SUMMARY:🔥 French practice (Coq)', `DESCRIPTION:Keep your streak alive! ${url}`, 'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:Time for French!', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      dl(new Blob([ics], { type: 'text/calendar' }), 'coq-daily-reminder.ics'); closeModal();
    };
  });
}

// ---------- modals ----------
function modal(html, bind, cls = '') {
  closeModal();
  const m = document.createElement('div'); m.className = 'modal-bg';
  m.innerHTML = `<div class="modal ${cls}" role="dialog"><button class="x" aria-label="Close">✕</button>${html}</div>`;
  document.body.appendChild(m);
  m.onclick = e => { if (e.target === m) closeModal(); };
  $('.x', m).onclick = closeModal;
  if (bind) bind(m);
  return m;
}
function closeModal() { $$('.modal-bg').forEach(m => m.remove()); }
function confirmModal(t, body, ok, fn) { modal(`<h2>${t}</h2><p>${body}</p><div class="row2"><button class="btn ghost" id="cm-no">Cancel</button><button class="btn danger" id="cm-yes">${ok}</button></div>`, m => { $('#cm-no', m).onclick = closeModal; $('#cm-yes', m).onclick = () => { closeModal(); fn(); }; }); }
function openModal(k) {
  if (k === 'streak') {
    const st = S.streak;
    modal(`<div class="center"><div class="flame ${streakLit() ? 'lit' : ''}">🔥</div><h2>${st.count} day streak</h2>
      <p class="muted">${streakLit() ? "You've practiced today. Come back tomorrow!" : st.count ? 'Do a lesson today to extend your streak!' : 'Complete a lesson to start a streak.'}</p></div>
      ${calendarHTML(0)}
      <div class="freeze-row"><span>🧊 Streak freezes equipped: <b>${st.freezes}/2</b></span><small class="muted">A freeze is used automatically if you miss a day.</small>
      <button class="btn secondary wide" id="buy-fz" ${st.freezes >= 2 || S.gems < 200 ? 'disabled' : ''}>Buy a streak freeze · 200 💎</button></div>
      <p class="muted small center">Longest streak: ${st.longest} days</p>`, m => { const b = $('#buy-fz', m); b.onclick = () => { buy('freeze'); openModal('streak'); }; });
  }
  if (k === 'shop') {
    const boost = S.boostUntil > Date.now();
    modal(`<h2>💎 Shop</h2><p class="muted">You have <b>${S.gems}</b> gems. Earn more from lessons, quests and achievements.</p>
      <div class="shop">
        <div class="shop-i"><span>🧊</span><div><b>Streak freeze</b><small>Protects your streak for one missed day (${S.streak.freezes}/2)</small></div><button class="btn secondary sm" data-buy="freeze" ${S.streak.freezes >= 2 || S.gems < 200 ? 'disabled' : ''}>200 💎</button></div>
        <div class="shop-i"><span>❤️</span><div><b>Refill hearts</b><small>Back to ${MAX_HEARTS} hearts now</small></div><button class="btn secondary sm" data-buy="hearts" ${S.hearts >= MAX_HEARTS || S.gems < 350 ? 'disabled' : ''}>350 💎</button></div>
        <div class="shop-i"><span>⚡</span><div><b>Double XP · 15 min</b><small>${boost ? 'Active now!' : 'All XP doubled'}</small></div><button class="btn secondary sm" data-buy="boost" ${S.gems < 150 ? 'disabled' : ''}>150 💎</button></div>
      </div>`, m => $$('[data-buy]', m).forEach(b => b.onclick = () => { buy(b.dataset.buy); openModal('shop'); }));
  }
  if (k === 'hearts') {
    regenHearts();
    modal(`<h2>❤️ Hearts</h2>${S.settings.heartsOn ? `<div class="hearts-big">${'❤️'.repeat(S.hearts)}${'🤍'.repeat(MAX_HEARTS - S.hearts)}</div>
      <p class="muted">${S.hearts >= MAX_HEARTS ? 'You have full hearts. Keep it up!' : `Next heart in ${nextHeartIn()}.`} You lose a heart for each mistake in a lesson.</p>
      <button class="btn primary wide" id="h-prac">Practice to earn a heart</button>
      <button class="btn secondary wide" id="h-buy" ${S.hearts >= MAX_HEARTS || S.gems < 350 ? 'disabled' : ''}>Refill for 350 💎</button>` : `<p>Hearts are off — unlimited mistakes. Turn them on in Profile → Settings for more challenge.</p>`}`,
      m => { const p = $('#h-prac', m); if (p) p.onclick = () => { closeModal(); startLesson({ kind: 'practice', mode: 'hearts' }); }; const b = $('#h-buy', m); if (b) b.onclick = () => { buy('hearts'); openModal('hearts'); }; });
  }
  if (k === 'course') {
    modal(`<h2>🇫🇷 French for English speakers</h2><p class="muted">${unitsDone()}/${UNITS.length} units complete · ${learnedWords().length}/${ALLW.length} words</p>
      <div class="bar big"><div style="width:${unitsDone() / UNITS.length * 100}%"></div></div>
      <div class="guide-list">${UNITS.map((u, i) => `<button class="chip ${prog(i) >= NODES ? 'done' : ''}" data-goto="${i}">${u.icon} ${esc(u.title)} ${prog(i) >= NODES ? '✓' : prog(i) + '/' + NODES}</button>`).join('')}</div>`,
      m => $$('[data-goto]', m).forEach(b => b.onclick = () => { closeModal(); UI.tab = 'learn'; renderMain(); const el = $('#unit-' + b.dataset.goto); if (el) el.scrollIntoView({ block: 'start' }); }));
  }
}
function buy(item) {
  if (item === 'freeze' && S.gems >= 200 && S.streak.freezes < 2) { S.gems -= 200; S.streak.freezes++; toast('🧊 Streak freeze equipped'); }
  else if (item === 'hearts' && S.gems >= 350) { S.gems -= 350; S.hearts = MAX_HEARTS; toast('❤️ Hearts refilled'); }
  else if (item === 'boost' && S.gems >= 150) { S.gems -= 150; S.boostUntil = Math.max(Date.now(), S.boostUntil) + 15 * 60000; toast('⚡ Double XP active for 15 minutes'); }
  save(); if (UI.screen === 'main') { const tb = $('.topbar'); if (tb) { tb.outerHTML = topbar(); $$('.topbar [data-modal]').forEach(b => b.onclick = () => openModal(b.dataset.modal)); } }
}
function guideModal(ui) {
  const u = UNITS[ui];
  const phrases = u.sents.slice(0, 6).map(s => `<button class="phrase" data-say="${esc(s.fr)}"><span>🔊</span><div><b>${esc(s.fr)}</b><small>${esc(s.en)}</small></div></button>`).join('');
  const vocab = u.words.map(w => `<button class="vchip" data-say="${esc(w.fr)}">${w.em ? w.em + ' ' : ''}<b>${esc(w.fr)}</b> · ${esc(w.en)}</button>`).join('');
  modal(`<div class="guide" style="--uc:${u.color}"><small>UNIT ${ui + 1} GUIDEBOOK</small><h2>${u.icon} ${esc(u.title)}</h2>${u.tip}<div class="phrases">${phrases}</div><h3>Vocabulary</h3><div class="vocab">${vocab}</div></div>`, m => $$('[data-say]', m).forEach(b => b.onclick = () => say(b.dataset.say)), 'tall');
}
function jumpModal(ui) {
  modal(`<div class="center"><div class="mascot big">⏩</div><h2>Jump to Unit ${ui + 1}?</h2><p>Pass a checkpoint covering everything before it. You can make up to 3 mistakes.</p></div>
    <button class="btn primary wide" id="j-go">Start checkpoint</button>`, m => { $('#j-go', m).onclick = () => { closeModal(); startLesson({ kind: 'jump', unit: ui }); }; });
}

// ---------- toast ----------
function toast(msg) {
  let box = $('#toasts'); if (!box) { box = document.createElement('div'); box.id = 'toasts'; document.body.appendChild(box); }
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; box.appendChild(t);
  setTimeout(() => t.classList.add('out'), 3200); setTimeout(() => t.remove(), 3700);
}

// ---------- lesson engine ----------
function usesHearts(o) { return o.kind === 'lesson' || o.kind === 'jump'; }
function startLesson(o) {
  regenHearts();
  if (usesHearts(o) && S.settings.heartsOn && S.hearts <= 0) return openModal('hearts');
  let ex;
  if (o.kind === 'lesson') ex = buildLesson(o.unit, o.node);
  else if (o.kind === 'jump') ex = buildJump(o.unit);
  else ex = buildPractice(o.mode);
  ex = ex.filter(Boolean);
  if (!ex.length) { toast(o.mode === 'mistakes' ? '🎉 No mistakes to review!' : 'Nothing to practice yet — do a lesson first.'); return; }
  L = { ...o, queue: ex.map(e => ({ ...e })), idx: 0, base: ex.length, passed: 0, mistakes: 0, correct: 0, answered: 0, combo: 0, bestCombo: 0, start: Date.now(), listen: 0, speak: 0, words: 0, state: 'answer' };
  UI.screen = 'lesson';
  renderLesson();
}
function quitLesson() {
  confirmModal('Quit this lesson?', "You'll lose the progress in this lesson.", 'Quit', () => { speechSynthesis && speechSynthesis.cancel(); L = null; UI.screen = 'main'; render(); });
}
function renderLesson() {
  const ex = L.queue[L.idx];
  const pct = Math.min(100, L.passed / L.base * 100);
  app.innerHTML = `<div class="lesson">
    <div class="l-top"><button class="x-btn" id="l-quit" aria-label="Quit">✕</button><div class="pbar"><div style="width:${pct}%"></div></div>
      ${usesHearts(L) && S.settings.heartsOn ? `<span class="l-hearts">❤️ ${S.hearts}</span>` : L.kind === 'practice' ? '<span class="l-hearts">🏋️</span>' : ''}</div>
    ${L.combo >= 3 ? `<div class="combo">🔥 ${L.combo} in a row!</div>` : '<div class="combo"></div>'}
    <div class="ex" id="ex"></div>
    <footer class="l-foot" id="foot"><div class="fb" id="fb"></div><div class="foot-btns"><button class="btn ghost" id="skip">${ex.type === 'speak' ? "Can't speak now" : ex.listen ? "Can't listen now" : 'Skip'}</button><button class="btn primary" id="check" disabled>Check</button></div></footer>
  </div>`;
  $('#l-quit').onclick = quitLesson;
  $('#skip').onclick = () => {
    if (ex.type === 'speak') { S.speakOffUntil = Date.now() + 60 * 60000; save(); toast('🎙️ Speaking exercises off for 1 hour'); L.queue = L.queue.filter((e, i) => i <= L.idx || e.type !== 'speak'); L.base = Math.max(1, L.passed + L.queue.length - L.idx); return advance(true); }
    if (ex.listen) { toast('🎧 Listening skipped for this lesson'); L.queue = L.queue.filter((e, i) => i <= L.idx || !e.listen); L.base = Math.max(1, L.passed + L.queue.length - L.idx); return advance(true); }
    finishAnswer({ ok: false, solution: solutionOf(ex) });
  };
  L.cur = { ex, ready: false, get: null };
  const box = $('#ex');
  RENDER_EX[ex.type](ex, box);
  $('#check').onclick = onCheck;
}
function setReady(v) { L.cur.ready = v; const c = $('#check'); if (c && L.state === 'answer') c.disabled = !v; }
function onCheck() {
  if (L.state === 'result') return advance();
  if (!L.cur.ready) return;
  const r = L.cur.grade();
  finishAnswer(r);
}
function solutionOf(ex) {
  switch (ex.type) {
    case 'picture': case 'mcEn2Fr': case 'listenPick': case 'typeWord': return ex.word.fr;
    case 'mcFr2En': return ex.word.en;
    case 'tiles': case 'type': return ex.accepted[0];
    case 'fill': return ex.sent.fr;
    case 'listenMeaning': return ex.sent.en;
    case 'speak': return ex.sent.fr;
    default: return '';
  }
}
function finishAnswer(r) {
  const ex = L.cur.ex;
  L.state = 'result'; L.answered++;
  S.stats.answered++;
  if (r.ok) {
    L.correct++; L.combo++; L.bestCombo = Math.max(L.bestCombo, L.combo); L.passed++; S.stats.correct++;
    if (ex.listen) { L.listen++; S.stats.listen++; }
    if (ex.type === 'speak') { L.speak++; S.stats.speak++; }
    if (ex.word) { markWord(ex.word.id, true); L.words++; }
    if (L.kind === 'practice' && ex.ref) clearMistake(ex.ref);
    sfx.ok(); buzz(20);
  } else {
    L.mistakes++; L.combo = 0;
    if (ex.word) { markWord(ex.word.id, false); L.words++; }
    addMistake(ex.ref);
    if (!ex.retry && !r.noRequeue) L.queue.push({ ...ex, retry: true }); else L.passed++;
    if (usesHearts(L) && !r.noHeart) loseHeart();
    sfx.bad(); buzz([60, 40, 60]);
  }
  if (ex.type === 'match' && r.ok) markMatchWords(ex);
  save();
  const praise = ['Nice!', 'Great job!', 'Excellent!', 'Correct!', 'Amazing!', 'Très bien !', 'Parfait !', 'Bravo !', 'Super !'];
  const foot = $('#foot'); foot.className = 'l-foot ' + (r.ok ? 'ok' : 'bad');
  const meaning = ex.sent && ex.type !== 'tiles' && ex.type !== 'type' ? `<div class="fb-mean">${esc(ex.sent.fr)} — ${esc(ex.sent.en)}</div>` : '';
  $('#fb').innerHTML = r.ok
    ? `<div class="fb-h">✓ ${rnd(praise)}</div>${r.note ? `<div class="fb-note">${esc(r.note)}</div>` : ''}${meaning}`
    : `<div class="fb-h">✗ ${r.heard !== undefined ? 'Not quite' : 'Correct solution:'}</div><div class="fb-sol">${esc(r.solution || '')}</div>${r.heard ? `<div class="fb-note">We heard: “${esc(r.heard)}”</div>` : ''}${ex.sent && ex.type === 'tiles' && ex.dir !== 'fr2en' ? `<div class="fb-mean">${esc(ex.sent.en)}</div>` : ''}`;
  const sol = r.ok ? null : (ex.type === 'mcFr2En' || ex.type === 'listenMeaning' ? null : (ex.sent ? ex.sent.fr : ex.word ? ex.word.fr : null));
  if (!r.ok && sol && S.settings.autoplay) say(sol);
  if (r.ok && ex.sent && (ex.dir === 'en2fr' || ex.type === 'fill' || ex.type === 'typeEn2Fr') && S.settings.autoplay) say(ex.sent.fr);
  $('#skip').style.visibility = 'hidden';
  const c = $('#check'); c.disabled = false; c.textContent = 'Continue'; c.className = 'btn ' + (r.ok ? 'primary' : 'danger'); c.focus();
  $$('#ex button, #ex input, #ex textarea').forEach(b => { if (!b.classList.contains('spk') && !b.classList.contains('keep')) b.disabled = true; });
  if (usesHearts(L) && S.settings.heartsOn && S.hearts <= 0) {
    c.textContent = 'Continue'; c.onclick = outOfHearts;
  }
  const lh = $('.l-hearts'); if (lh && usesHearts(L) && S.settings.heartsOn) lh.textContent = '❤️ ' + S.hearts;
  const pb = $('.pbar div'); if (pb) pb.style.width = Math.min(100, L.passed / L.base * 100) + '%';
  const cb = $('.combo'); if (cb) cb.textContent = L.combo >= 3 ? `🔥 ${L.combo} in a row!` : '';
}
function markMatchWords(ex) { ex.words.forEach(w => markWord(w.id, true)); }
function outOfHearts() {
  modal(`<div class="center"><div class="hearts-big">🤍🤍🤍🤍🤍</div><h2>You ran out of hearts!</h2><p class="muted">Next heart in ${nextHeartIn()}.</p></div>
    <button class="btn secondary wide" id="oh-buy" ${S.gems < 350 ? 'disabled' : ''}>Refill hearts · 350 💎 (you have ${S.gems})</button>
    <button class="btn primary wide" id="oh-prac">Practice to earn hearts</button>
    <button class="btn ghost wide" id="oh-quit">End lesson</button>`, m => {
    $('#oh-buy', m).onclick = () => { buy('hearts'); closeModal(); $('#check').onclick = onCheck; advance(); };
    $('#oh-prac', m).onclick = () => { closeModal(); L = null; startLesson({ kind: 'practice', mode: 'hearts' }); };
    $('#oh-quit', m).onclick = () => { closeModal(); L = null; UI.screen = 'main'; render(); };
  });
}
function advance(skipped) {
  L.state = 'answer';
  L.idx++;
  if (skipped) L.passed++;
  if (L.idx >= L.queue.length) return finishLesson();
  renderLesson();
}
function finishLesson() {
  const secs = Math.round((Date.now() - L.start) / 1000);
  const acc = L.answered ? L.correct / L.answered : 1;
  const perfect = L.mistakes === 0;
  let base = 10;
  if (L.kind === 'lesson' && L.node === NODES - 1) base = 15;
  if (L.kind === 'lesson' && L.node < prog(L.unit)) base = 5;
  if (L.kind === 'jump') base = 20;
  const combo = Math.min(5, Math.floor(L.bestCombo / 4));
  let xp = base + combo + (perfect ? 5 : 0);
  const boosted = S.boostUntil > Date.now(); if (boosted) xp *= 2;
  let passedJump = null;
  if (L.kind === 'jump') {
    passedJump = L.mistakes <= 3;
    if (passedJump) for (let i = 0; i < L.unit; i++) S.progress[i] = NODES;
    else xp = 5;
  }
  if (L.kind === 'lesson' && L.node >= prog(L.unit)) S.progress[L.unit] = Math.max(prog(L.unit), L.node + 1);
  addXp(xp);
  const gems = (perfect ? 10 : 5) + (L.kind === 'lesson' && L.node === NODES - 1 ? 20 : 0);
  S.gems += gems;
  if (L.kind === 'practice' && L.mode === 'hearts') S.hearts = Math.min(MAX_HEARTS, S.hearts + 1);
  const d = daily();
  d.lessons++; if (acc >= 0.9) d.acc90++; if (perfect) d.perfect++;
  d.bestCombo = Math.max(d.bestCombo, L.bestCombo); d.listen += L.listen; d.speak += L.speak; d.words += L.words;
  S.stats.lessons++; if (perfect) S.stats.perfect++; S.stats.seconds += secs;
  const extended = extendStreak();
  const ms = extended && MILESTONES.includes(S.streak.count) && !S.streak.milestones.includes(S.streak.count);
  if (ms) { S.streak.milestones.push(S.streak.count); S.gems += S.streak.count * 5; }
  checkQuests(); checkAch(); save();
  sfx.done();
  const summary = { xp, acc: Math.round(acc * 100), secs, perfect, gems, boosted, extended, ms, passedJump, kind: L.kind, mode: L.mode, unit: L.unit, node: L.node };
  L = null;
  renderResult(summary);
}
function renderResult(r) {
  const mm = Math.floor(r.secs / 60), ss = String(r.secs % 60).padStart(2, '0');
  const title = r.passedJump === false ? 'Not quite yet!' : r.passedJump ? `Jumped to Unit ${r.unit + 1}!` : r.perfect ? 'Perfect lesson!' : r.kind === 'practice' ? 'Practice complete!' : 'Lesson complete!';
  const unitDone = r.kind === 'lesson' && r.node === NODES - 1;
  app.innerHTML = `<div class="result">
    <div class="confetti">${Array.from({ length: 24 }, (_, i) => `<i style="--x:${Math.random() * 100}%;--d:${Math.random() * 1.2}s;--r:${Math.random() * 360}deg">${rnd(['🎉', '✨', '⭐', '🇫🇷', '🥐'])}</i>`).join('')}</div>
    <div class="mascot big bounce">${r.passedJump === false ? '🐔' : unitDone ? '🏆' : '🐓'}</div>
    <h1>${title}</h1>
    ${unitDone ? `<p class="muted">Unit ${r.unit + 1} complete! ${r.unit + 1 < UNITS.length ? 'Unit ' + (r.unit + 2) + ' unlocked.' : 'Course complete — incroyable !'}</p>` : ''}
    ${r.passedJump === false ? '<p class="muted">More than 3 mistakes. Keep going through the units and try again later.</p>' : ''}
    <div class="res-cards">
      <div class="rc xp"><small>TOTAL XP</small><b>⚡ ${r.xp}</b>${r.boosted ? '<small>2× boost</small>' : ''}</div>
      <div class="rc acc"><small>${r.acc >= 90 ? 'AMAZING' : r.acc >= 70 ? 'GOOD' : 'ACCURACY'}</small><b>🎯 ${r.acc}%</b></div>
      <div class="rc time"><small>TIME</small><b>⏱ ${mm}:${ss}</b></div>
    </div>
    <p class="muted">+${r.gems} 💎 ${r.mode === 'hearts' ? '· +1 ❤️' : ''}</p>
    <button class="btn primary wide" id="res-go">Continue</button></div>`;
  $('#res-go').onclick = () => (r.extended ? renderStreakCelebrate(r) : (UI.screen = 'main', UI.tab = r.kind === 'practice' ? 'practice' : 'learn', UI.scrollToCurrent = true, render()));
}
function renderStreakCelebrate(r) {
  const st = S.streak; const days = [];
  for (let i = 6; i >= 0; i--) { const k = addDays(today(), -i); days.push([k, st.days.includes(k), st.frozen.includes(k)]); }
  app.innerHTML = `<div class="result streak-cel">
    <div class="flame lit huge">🔥</div><h1 class="streak-num">${st.count}</h1><h2>day streak!</h2>
    ${r.ms ? `<p class="milestone">🎉 ${st.count}-day milestone! +${st.count * 5} 💎</p>` : `<p class="muted">${st.count === 1 ? 'A new streak begins. Come back tomorrow to keep it going!' : "You're on fire! Practice every day to build your streak."}</p>`}
    <div class="week">${days.map(([k, on, fz]) => `<div class="wd ${on ? 'on' : fz ? 'fz' : ''}"><small>${new Date(k + 'T12:00').toLocaleDateString(undefined, { weekday: 'short' })}</small><span>${on ? '🔥' : fz ? '🧊' : '·'}</span></div>`).join('')}</div>
    <button class="btn primary wide" id="sc-go">Continue</button></div>`;
  $('#sc-go').onclick = () => { UI.screen = 'main'; UI.tab = r.kind === 'practice' ? 'practice' : 'learn'; UI.scrollToCurrent = true; render(); };
}

// ---------- exercise renderers ----------
function spk(text, cls = '') { return `<button class="spk ${cls}" data-t="${esc(text)}" aria-label="Play audio">🔊</button>`; }
function bindSpk(box) {
  $$('.spk', box).forEach(b => b.onclick = e => { e.stopPropagation(); say(b.dataset.t, { slow: b.classList.contains('slow') }); });
}
function hintSentence(fr) {
  // each word tappable for a hint
  return fr.split(/\s+/).map(tok => {
    const core = tok.toLowerCase().replace(/^[«"]+|[.,!?;:»"…]+$/g, '');
    let h = HINTS[core];
    if (!h && core.includes("'")) { const [a, b] = [core.slice(0, core.indexOf("'") + 1), core.slice(core.indexOf("'") + 1)]; const ha = HINTS[a] || EXTRA_HINTS[a]; const hb = HINTS[b]; if (ha || hb) h = [ha, hb].filter(Boolean).join(' + '); }
    if (!h && core.includes('-')) h = core.split('-').map(p => HINTS[p] || p).join(' ');
    return `<span class="hw ${h ? 'has' : ''}" data-h="${esc(h || '')}" data-w="${esc(core)}">${esc(tok)}</span>`;
  }).join(' ');
}
function bindHints(box) {
  $$('.hw', box).forEach(s => s.onclick = e => {
    e.stopPropagation(); $$('.hint-pop').forEach(p => p.remove());
    say(s.dataset.w);
    if (!s.dataset.h) return;
    const p = document.createElement('span'); p.className = 'hint-pop'; p.textContent = s.dataset.h; s.appendChild(p);
    setTimeout(() => p.remove(), 2200);
  });
}
function choiceGrid(box, opts, labelFn, cls, onPick) {
  const grid = document.createElement('div'); grid.className = 'opts ' + cls;
  grid.innerHTML = opts.map((o, i) => `<button class="opt" data-i="${i}"><span class="k">${i + 1}</span>${labelFn(o)}</button>`).join('');
  box.appendChild(grid);
  $$('.opt', grid).forEach(b => b.onclick = () => { $$('.opt', grid).forEach(x => x.classList.remove('sel')); b.classList.add('sel'); sfx.tap(); onPick(opts[+b.dataset.i]); });
  return grid;
}
const RENDER_EX = {
  picture(ex, box) {
    box.innerHTML = `${ex.isNew ? '<div class="badge-new">NEW WORD</div>' : ''}<h2 class="ex-h">Select the correct image</h2>
      <div class="prompt-word">${spk(ex.word.fr)}<span>${esc(ex.word.fr)}</span></div>`;
    let pick = null;
    choiceGrid(box, ex.opts, o => `<span class="pic">${o.em}</span>`, 'pics', o => { pick = o; say(o.fr); setReady(true); });
    L.cur.grade = () => pick.id === ex.answer ? { ok: true } : { ok: false, solution: `${ex.word.fr} = ${ex.word.em} ${ex.word.en}` };
    bindSpk(box); if (S.settings.autoplay) say(ex.word.fr);
  },
  mcFr2En(ex, box) {
    box.innerHTML = `${ex.isNew ? '<div class="badge-new">NEW WORD</div>' : ''}<h2 class="ex-h">What does this mean?</h2>
      <div class="prompt-word">${spk(ex.word.fr)}<span>${esc(ex.word.fr)}</span></div>`;
    let pick = null;
    choiceGrid(box, ex.opts, o => esc(o.en), 'list', o => { pick = o; setReady(true); });
    L.cur.grade = () => pick.id === ex.answer ? { ok: true } : { ok: false, solution: ex.word.en };
    bindSpk(box); if (S.settings.autoplay) say(ex.word.fr);
  },
  mcEn2Fr(ex, box) {
    box.innerHTML = `<h2 class="ex-h">How do you say “${esc(ex.word.en)}”?</h2>${ex.word.em ? `<div class="prompt-emoji">${ex.word.em}</div>` : ''}`;
    let pick = null;
    choiceGrid(box, ex.opts, o => esc(o.fr), 'list', o => { pick = o; say(o.fr); setReady(true); });
    L.cur.grade = () => pick.id === ex.answer ? { ok: true } : { ok: false, solution: ex.word.fr };
  },
  listenPick(ex, box) {
    box.innerHTML = `<h2 class="ex-h">What do you hear?</h2><div class="listen-btns">${spk(ex.word.fr, 'big')}${spk(ex.word.fr, 'slow')}</div>`;
    let pick = null;
    choiceGrid(box, ex.opts, o => esc(o.fr), 'list', o => { pick = o; setReady(true); });
    L.cur.grade = () => pick.id === ex.answer ? { ok: true } : { ok: false, solution: `${ex.word.fr} (${ex.word.en})` };
    bindSpk(box); if (S.settings.autoplay) setTimeout(() => say(ex.word.fr), 250);
  },
  listenMeaning(ex, box) {
    box.innerHTML = `<h2 class="ex-h">What does this mean?</h2><div class="listen-btns">${spk(ex.sent.fr, 'big')}${spk(ex.sent.fr, 'slow')}</div><p class="muted center small">Listen — no peeking at the French!</p>`;
    let pick = null;
    choiceGrid(box, ex.opts, o => esc(o.en), 'list', o => { pick = o; setReady(true); });
    L.cur.grade = () => pick.id === ex.answer ? { ok: true } : { ok: false, solution: ex.sent.en };
    bindSpk(box); if (S.settings.autoplay) setTimeout(() => say(ex.sent.fr), 250);
  },
  typeWord(ex, box) {
    const w = ex.word;
    box.innerHTML = `<h2 class="ex-h">Type this in French</h2><div class="prompt-word">${w.em ? `<span class="pe">${w.em}</span>` : ''}<span>${esc(w.en)}</span></div>
      <input class="input big-in" id="tw" autocomplete="off" autocapitalize="off" spellcheck="false" lang="fr" placeholder="Type in French">${accentBar()}`;
    const inp = $('#tw', box); inp.oninput = () => setReady(inp.value.trim().length > 0);
    inp.onkeydown = e => { if (e.key === 'Enter' && L.cur.ready) onCheck(); };
    bindAccents(box, inp); setTimeout(() => inp.focus(), 50);
    L.cur.grade = () => {
      const r = gradeText(inp.value, [w.fr, ...ALLW.filter(x => x.en === w.en && x.id !== w.id).map(x => x.fr)], 'fr');
      if (r.ok) return r;
      // accept the bare noun without article, with a reminder
      const bare = w.fr.replace(/^(le|la|les|l')\s?/i, '');
      if (bare !== w.fr && gradeText(inp.value, [bare], 'fr').ok) return { ok: true, note: `Remember the article: ${w.fr}` };
      return r;
    };
  },
  match(ex, box) {
    box.innerHTML = `<h2 class="ex-h">Tap the matching pairs</h2><div class="match"><div class="mcol" id="mc-fr"></div><div class="mcol" id="mc-en"></div></div>`;
    const fr = shuffle(ex.words), en = shuffle(ex.words);
    $('#mc-fr', box).innerHTML = fr.map(w => `<button class="mt keep" data-id="${esc(w.id)}" data-side="fr">${esc(w.fr)}</button>`).join('');
    $('#mc-en', box).innerHTML = en.map(w => `<button class="mt keep" data-id="${esc(w.id)}" data-side="en">${esc(w.en)}</button>`).join('');
    let sel = null, left = ex.words.length, miss = 0;
    $$('.mt', box).forEach(b => b.onclick = () => {
      if (b.classList.contains('gone')) return;
      if (b.dataset.side === 'fr') say(WMAP[b.dataset.id].fr);
      if (!sel || sel.dataset.side === b.dataset.side) { if (sel) sel.classList.remove('sel'); sel = b; b.classList.add('sel'); sfx.tap(); return; }
      if (sel.dataset.id === b.dataset.id || WMAP[sel.dataset.id].en === WMAP[b.dataset.id].en) {
        [sel, b].forEach(x => { x.classList.remove('sel'); x.classList.add('right'); setTimeout(() => { x.classList.add('gone'); x.disabled = true; }, 350); });
        tone([700], 0.06, 'triangle', 0.1); left--; sel = null;
        if (left === 0) setTimeout(() => finishAnswer(miss <= 1 ? { ok: true, note: miss ? '1 mismatch' : '' } : { ok: true, note: `${miss} mismatches — keep practicing these` }), 400);
      } else {
        miss++; const a = sel; [a, b].forEach(x => { x.classList.add('wrong'); setTimeout(() => x.classList.remove('wrong', 'sel'), 450); }); sel = null; sfx.bad(); buzz(40);
      }
    });
    $('#check').style.visibility = 'hidden';
    $('#skip').style.visibility = 'hidden';
    L.cur.grade = () => ({ ok: true });
    const origFinish = $('#check');
    // when finished, restore the continue button
    const obs = new MutationObserver(() => { if (L && L.state === 'result') { origFinish.style.visibility = 'visible'; obs.disconnect(); } });
    obs.observe($('#foot'), { attributes: true });
  },
  tiles(ex, box) {
    const s = ex.sent;
    let head;
    if (ex.dir === 'fr2en') head = `<h2 class="ex-h">Translate this sentence</h2><div class="bubble-row"><div class="char">🐓</div><div class="bubble">${spk(s.fr)} <span class="frs">${hintSentence(s.fr)}</span></div></div>`;
    else if (ex.dir === 'en2fr') head = `<h2 class="ex-h">Write this in French</h2><div class="bubble-row"><div class="char">🐓</div><div class="bubble en">${esc(s.en)}</div></div>`;
    else head = `<h2 class="ex-h">Tap what you hear</h2><div class="listen-btns">${spk(s.fr, 'big')}${spk(s.fr, 'slow')}</div>`;
    box.innerHTML = `${head}<div class="answer-line" id="al"></div><div class="bank" id="bank">${ex.bank.map((t, i) => `<button class="tile" data-i="${i}">${esc(t)}</button>`).join('')}</div>`;
    const al = $('#al', box), bank = $('#bank', box); const chosen = [];
    const redraw = () => {
      al.innerHTML = chosen.map((i, k) => `<button class="tile in" data-k="${k}">${esc(ex.bank[i])}</button>`).join('');
      $$('.tile', bank).forEach(b => b.classList.toggle('used', chosen.includes(+b.dataset.i)));
      $$('.tile.in', al).forEach(b => b.onclick = () => { if (L.state !== 'answer') return; chosen.splice(+b.dataset.k, 1); sfx.tap(); redraw(); });
      setReady(chosen.length > 0);
    };
    $$('.tile', bank).forEach(b => b.onclick = () => {
      if (L.state !== 'answer') return;
      const i = +b.dataset.i; if (chosen.includes(i)) return;
      chosen.push(i); if (ex.lang === 'fr') say(ex.bank[i]); else sfx.tap(); redraw();
    });
    L.cur.grade = () => gradeText(chosen.map(i => ex.bank[i]).join(' '), ex.accepted, ex.lang, false);
    bindSpk(box); bindHints(box);
    if (ex.dir !== 'en2fr' && S.settings.autoplay) setTimeout(() => say(s.fr), 250);
  },
  type(ex, box) {
    const s = ex.sent;
    let head;
    if (ex.dir === 'fr2en') head = `<h2 class="ex-h">Write this in English</h2><div class="bubble-row"><div class="char">🐓</div><div class="bubble">${spk(s.fr)} <span class="frs">${hintSentence(s.fr)}</span></div></div>`;
    else if (ex.dir === 'en2fr') head = `<h2 class="ex-h">Write this in French</h2><div class="bubble-row"><div class="char">🐓</div><div class="bubble en">${esc(s.en)}</div></div>`;
    else head = `<h2 class="ex-h">Type what you hear</h2><div class="listen-btns">${spk(s.fr, 'big')}${spk(s.fr, 'slow')}</div>`;
    box.innerHTML = `${head}<textarea class="input ta" id="ta" rows="3" autocomplete="off" autocapitalize="sentences" spellcheck="false" lang="${ex.lang}" placeholder="${ex.lang === 'fr' ? 'Type in French' : 'Type in English'}"></textarea>${ex.lang === 'fr' ? accentBar() : ''}`;
    const ta = $('#ta', box); ta.oninput = () => setReady(ta.value.trim().length > 0);
    ta.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (L.cur.ready || L.state === 'result') onCheck(); } };
    if (ex.lang === 'fr') bindAccents(box, ta);
    L.cur.grade = () => gradeText(ta.value, ex.accepted, ex.lang, true);
    bindSpk(box); bindHints(box);
    if (ex.dir !== 'en2fr' && S.settings.autoplay) setTimeout(() => say(s.fr), 250);
    setTimeout(() => ta.focus(), 50);
  },
  fill(ex, box) {
    const parts = ex.raw.map((t, i) => i === ex.at ? `${esc(ex.lead)}${esc(ex.prefix)}<span class="blank" id="blank">&nbsp;</span>${esc(ex.trail)}` : esc(t)).join(' ');
    box.innerHTML = `<h2 class="ex-h">Complete the sentence</h2><div class="fill-s">${parts}</div><p class="muted center">${esc(ex.sent.en)}</p>`;
    let pick = null;
    choiceGrid(box, ex.opts, o => esc(o), 'chips', o => { pick = o; $('#blank').textContent = o; $('#blank').classList.add('filled'); setReady(true); });
    L.cur.grade = () => normFr(pick) === normFr(ex.answer) ? { ok: true } : { ok: false, solution: ex.sent.fr };
  },
  speak(ex, box) {
    const s = ex.sent;
    box.innerHTML = `<h2 class="ex-h">Speak this sentence</h2><div class="bubble-row"><div class="char">🐓</div><div class="bubble">${spk(s.fr)} <span class="frs" id="sp-target">${hintSentence(s.fr)}</span></div></div>
      <button class="mic keep" id="mic"><span>🎙️</span><b>Tap to speak</b></button><div class="heard" id="heard"></div>`;
    bindSpk(box); bindHints(box);
    if (S.settings.autoplay) setTimeout(() => say(s.fr), 250);
    let tries = 0; let rec = null;
    const mic = $('#mic', box), heard = $('#heard', box);
    $('#check').style.visibility = 'hidden';
    mic.onclick = () => {
      if (L.state !== 'answer') return;
      if (rec) { try { rec.stop(); } catch (e) { } return; }
      try { speechSynthesis.cancel(); } catch (e) { }
      rec = new SR(); rec.lang = 'fr-FR'; rec.interimResults = true; rec.maxAlternatives = 5; rec.continuous = false;
      let finals = [];
      mic.classList.add('on'); mic.querySelector('b').textContent = 'Listening… tap to stop'; heard.textContent = '';
      rec.onresult = e => {
        let txt = ''; for (let i = 0; i < e.results.length; i++) txt += e.results[i][0].transcript;
        heard.textContent = '“' + txt + '”';
        const last = e.results[e.results.length - 1];
        if (last.isFinal) finals = Array.from({ length: last.length }, (_, i) => last[i].transcript);
      };
      rec.onerror = e => {
        mic.classList.remove('on'); rec = null;
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { heard.innerHTML = '🎙️ Microphone blocked. Allow mic access for this site in browser settings, or tap “Can\'t speak now”.'; }
        else if (e.error === 'no-speech') heard.textContent = "Didn't catch that — tap and try again.";
        else heard.textContent = 'Speech error: ' + e.error;
        mic.querySelector('b').textContent = 'Tap to speak';
      };
      rec.onend = () => {
        mic.classList.remove('on'); rec = null; mic.querySelector('b').textContent = 'Tap to speak';
        if (!finals.length) { const t = heard.textContent.replace(/[“”]/g, ''); if (t && !/^(Didn|Speech|🎙)/.test(t)) finals = [t]; }
        if (!finals.length) return;
        let best = 0, bestT = finals[0];
        finals.forEach(f => { const sc = Math.max(similarity(f, s.fr), ...s.frAlt.map(a => similarity(f, a))); if (sc > best) { best = sc; bestT = f; } });
        colorSpoken(box, s.fr, bestT);
        if (best >= 0.72) finishAnswer({ ok: true, note: best < 0.9 ? 'Good enough! We heard: “' + bestT + '”' : '' });
        else {
          tries++;
          if (tries >= 3) finishAnswer({ ok: false, solution: s.fr, heard: bestT, noHeart: true, noRequeue: true });
          else { sfx.bad(); heard.innerHTML = `We heard “${esc(bestT)}” — ${Math.round(best * 100)}% match. Try again! (${3 - tries} left)`; }
        }
      };
      try { rec.start(); } catch (e) { heard.textContent = 'Could not start the microphone.'; mic.classList.remove('on'); rec = null; }
    };
    const obs = new MutationObserver(() => { if (L && L.state === 'result') { $('#check').style.visibility = 'visible'; obs.disconnect(); } });
    obs.observe($('#foot'), { attributes: true });
    L.cur.grade = () => ({ ok: false });
  },
};
function colorSpoken(box, target, heard) {
  const hs = new Set(stripAcc(normFr(heard)).replace(/'/g, ' ').split(' '));
  $$('#sp-target .hw', box).forEach(sp => {
    const ws = stripAcc(normFr(sp.dataset.w)).replace(/'/g, ' ').split(' ').filter(Boolean);
    sp.classList.add(ws.every(w => hs.has(w)) ? 'said' : 'missed');
  });
}
const ACCENTS = ['é', 'è', 'ê', 'à', 'â', 'ç', 'ù', 'û', 'ô', 'î', 'ï', 'ë', 'œ'];
function accentBar() { return `<div class="accents">${ACCENTS.map(a => `<button class="acc keep" data-a="${a}">${a}</button>`).join('')}</div>`; }
function bindAccents(box, inp) {
  $$('.acc', box).forEach(b => {
    b.onmousedown = e => e.preventDefault();
    b.onclick = () => {
      if (L.state !== 'answer') return;
      const s = inp.selectionStart ?? inp.value.length, e = inp.selectionEnd ?? inp.value.length;
      inp.value = inp.value.slice(0, s) + b.dataset.a + inp.value.slice(e);
      inp.setSelectionRange(s + 1, s + 1); inp.focus(); inp.dispatchEvent(new Event('input'));
    };
  });
}

// ---------- stories ----------
function startStory(id) {
  const s = STORIES.find(x => x.id === id); if (!s) return;
  if (!storyOpen(s)) return toast(`🔒 Finish Unit ${s.req + 1} to unlock this story`);
  ST = { s, i: 0, shown: [], answered: 0, wrong: 0, waiting: false };
  UI.screen = 'story'; renderStory(); storyStep();
}
function renderStory() {
  const s = ST.s;
  app.innerHTML = `<div class="story"><div class="l-top"><button class="x-btn" id="st-quit">✕</button><div class="pbar"><div style="width:${ST.i / s.lines.length * 100}%"></div></div></div>
    <h2 class="st-title">${s.emoji} ${esc(s.title)}</h2><div class="st-lines" id="stl"></div>
    <footer class="l-foot"><div class="fb" id="stfb"></div><div class="foot-btns"><button class="btn primary wide" id="st-next">Continue</button></div></footer></div>`;
  $('#st-quit').onclick = () => { try { speechSynthesis.cancel(); } catch (e) { } ST = null; UI.screen = 'main'; render(); };
  $('#st-next').onclick = () => storyStep();
}
function storyStep() {
  const s = ST.s; if (ST.waiting) return;
  if (ST.i >= s.lines.length) return finishStory();
  const line = s.lines[ST.i]; const box = $('#stl'); ST.i++;
  $('.story .pbar div').style.width = ST.i / s.lines.length * 100 + '%';
  if (Array.isArray(line)) {
    const [who, fr, en] = line; const [em, name, pitch] = s.cast[who];
    const el = document.createElement('div'); el.className = 'st-line ' + (who === 'N' ? 'narr' : '');
    el.innerHTML = `<div class="st-who">${em}<small>${esc(name)}</small></div><div class="st-bub"><button class="spk keep" data-t="${esc(fr)}" data-p="${pitch}">🔊</button> <span class="frs">${hintSentence(fr)}</span><div class="st-en">${esc(en)}</div></div>`;
    box.appendChild(el);
    el.querySelector('.st-bub').onclick = e => { if (!e.target.closest('.hw')) el.classList.toggle('show'); };
    el.querySelector('.spk').onclick = e => { e.stopPropagation(); say(fr, { pitch }); };
    bindHints(el);
    if (S.settings.autoplay) say(fr, { pitch });
  } else {
    ST.waiting = true;
    const el = document.createElement('div'); el.className = 'st-q';
    el.innerHTML = `<b>❓ ${esc(line.q)}</b>`;
    box.appendChild(el);
    let first = true;
    const grid = choiceGrid(el, line.o.map((t, i) => ({ t, i })), o => esc(o.t), 'list', o => {
      const b = $$('.opt', grid)[line.o.indexOf(o.t)];
      if (o.i === line.a) { b.classList.add('right'); sfx.ok(); ST.answered++; ST.waiting = false; $$('.opt', grid).forEach(x => x.disabled = true); $('#st-next').disabled = false; }
      else { b.classList.add('wrong'); b.disabled = true; sfx.bad(); if (first) ST.wrong++; }
      first = false;
    });
    $('#st-next').disabled = true;
  }
  setTimeout(() => box.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'end' }), 30);
}
function finishStory() {
  const s = ST.s; const first = !S.stories[s.id];
  S.stories[s.id] = today();
  let xp = first ? 20 : 10; if (S.boostUntil > Date.now()) xp *= 2;
  addXp(xp); S.gems += first ? 15 : 5;
  const d = daily(); d.lessons++;
  S.stats.lessons++;
  const extended = extendStreak();
  checkQuests(); checkAch(); save(); sfx.done();
  const secs = 0; ST = null;
  renderResult({ xp, acc: 100, secs, perfect: false, gems: first ? 15 : 5, boosted: S.boostUntil > Date.now(), extended, ms: false, passedJump: null, kind: 'practice', mode: 'story' });
}

// ---------- boot ----------
const APP_VER = '1.0.0';
document.addEventListener('keydown', e => {
  if (UI.screen !== 'lesson' || !L) return;
  if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && e.target.tagName !== 'INPUT') { e.preventDefault(); onCheck(); }
  if (/^[1-9]$/.test(e.key) && e.target.tagName !== 'TEXTAREA' && e.target.tagName !== 'INPUT') { const b = $$('#ex .opt')[+e.key - 1]; if (b && !b.disabled) b.click(); }
});
document.addEventListener('visibilitychange', () => { if (!document.hidden && UI.screen === 'main') { reconcileStreak(); render(); } });
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => { });
reconcileStreak();
render();
