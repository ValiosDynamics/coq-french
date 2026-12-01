// Headless sanity test: builds every lesson many times and verifies each exercise is answerable.
// Run: node tools/selftest.js
const vm = require('vm'), fs = require('fs'), path = require('path');
const el = () => ({ innerHTML: '', style: {}, classList: { add() {}, remove() {}, toggle() {} }, appendChild() {}, querySelector: () => null, addEventListener() {} });
const store = {};
const ctx = {
  console, setTimeout: () => 0, Date, Math, JSON, Promise, Blob: function () {}, URL,
  localStorage: { getItem: k => store[k] || null, setItem: (k, v) => (store[k] = v), removeItem: k => delete store[k] },
  navigator: {}, location: { protocol: 'file:', origin: '', pathname: '/' },
  document: { getElementById: el, querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, createElement: el, body: el(), documentElement: { style: {} } },
};
ctx.window = ctx; vm.createContext(ctx);
const root = path.join(__dirname, '..');
vm.runInContext(fs.readFileSync(path.join(root, 'data.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'app.js'), 'utf8'), ctx);
ctx.__test = function () {
  const errs = [], warn = []; let count = 0; const types = {};
  const { ALLW, ALLS, UNITS, NODES, S } = ctx.__g;
  const { gradeText, tokens, normFr, normEn, buildLesson, buildPractice, buildJump, markWord, reconcileStreak, extendStreak, today, addDays, similarity } = ctx.__g;
  const seen = {};
  ALLW.forEach(w => { if (seen[w.id]) errs.push('dup word ' + w.id); seen[w.id] = 1; });
  UNITS.forEach(u => { const em = {}; u.words.forEach(w => { if (w.em) { if (em[w.em]) errs.push('dup emoji in ' + u.id + ': ' + w.em); em[w.em] = 1; } }); });
  ALLS.forEach(s => {
    if (!gradeText(s.fr, [s.fr], 'fr').ok) errs.push('self-grade fr ' + s.fr);
    [s.en, ...s.alt].forEach(a => { if (!gradeText(a, [s.en, ...s.alt], 'en').ok) errs.push('alt ' + a); });
    if (!gradeText(tokens(s.en).join(' '), [s.en], 'en', false).ok) errs.push('en tiles ' + s.en);
    if (!gradeText(tokens(s.fr).join(' '), [s.fr], 'fr', false).ok) errs.push('fr tiles ' + s.fr);
  });
  S.settings.speak = true; S.settings.listen = true;
  for (let rep = 0; rep < 25; rep++) for (let u = 0; u < UNITS.length; u++) for (let n = 0; n < NODES; n++) {
    const ex = buildLesson(u, n);
    if (ex.length < 8) warn.push('short lesson ' + u + ':' + n + ' = ' + ex.length);
    ex.forEach(e => {
      count++; const tk = e.type + (e.dir ? '/' + e.dir : ''); types[tk] = (types[tk] || 0) + 1;
      if (e.type === 'tiles') {
        const need = tokens(e.accepted[0]); const bank = [...e.bank];
        need.forEach(t => { const i = bank.indexOf(t); if (i < 0) errs.push('tile missing ' + t + ' in ' + e.accepted[0]); else bank.splice(i, 1); });
        if (!gradeText(need.join(' '), e.accepted, e.lang, false).ok) errs.push('tiles ungradable ' + e.accepted[0]);
        const nk = t => (e.lang === 'fr' ? normFr(t) : normEn(t));
        const ansK = need.map(nk); const extra = e.bank.map(nk).filter(k => !ansK.includes(k));
        if (new Set(extra).size !== extra.length) warn.push('dup distractor ' + e.accepted[0]);
      }
      if (e.type === 'fill') {
        if (!e.opts.includes(e.answer)) errs.push('fill answer missing ' + e.sent.fr);
        if (new Set(e.opts).size !== e.opts.length) errs.push('fill dup opts ' + e.sent.fr + ' ' + e.opts);
        if (e.opts.length < 3) warn.push('fill few opts ' + e.sent.fr);
        const rebuilt = e.raw.map((t, i) => (i === e.at ? e.lead + e.prefix + e.answer + e.trail : t)).join(' ');
        if (normFr(rebuilt) !== normFr(e.sent.fr)) errs.push('fill rebuild ' + rebuilt + ' vs ' + e.sent.fr);
      }
      if (e.type === 'picture') { const em = e.opts.map(o => o.em); if (new Set(em).size !== em.length || em.some(x => !x)) errs.push('picture opts ' + e.word.fr); }
      if (['mcEn2Fr', 'mcFr2En', 'listenPick', 'picture'].includes(e.type)) {
        if (e.opts.filter(o => o.id === e.answer).length !== 1) errs.push('mc answer ' + e.word.fr);
        if (e.type === 'mcFr2En' && new Set(e.opts.map(o => o.en)).size !== e.opts.length) errs.push('mc dup en ' + e.word.fr);
        if (e.type !== 'mcFr2En' && new Set(e.opts.map(o => normFr(o.fr))).size !== e.opts.length) errs.push('mc dup fr ' + e.word.fr);
        if (e.opts.length < 3) warn.push('mc few opts ' + e.word.fr);
      }
      if (e.type === 'match' && new Set(e.words.map(w => w.en)).size !== e.words.length) errs.push('match dup');
      if (e.type === 'type' && !gradeText(e.accepted[0], e.accepted, e.lang).ok) errs.push('type ' + e.accepted[0]);
    });
  }
  S.progress = { 0: 5, 1: 5, 2: 5, 3: 2 }; UNITS.slice(0, 4).forEach(u => u.words.forEach(w => markWord(w.id, true)));
  ['words', 'listen', 'speak', 'hearts'].forEach(m => { if (!buildPractice(m).length) errs.push('empty practice ' + m); });
  S.mistakes = ['w:le chat', 's:2:1']; if (buildPractice('mistakes').length !== 2) errs.push('mistakes practice');
  for (let u = 1; u < UNITS.length; u++) if (buildJump(u).length < 8) warn.push('short jump ' + u);
  const t = today();
  Object.assign(S.streak, { count: 5, last: addDays(t, -3), longest: 5, freezes: 2, days: [], frozen: [], milestones: [] });
  reconcileStreak(); if (S.streak.count !== 5 || S.streak.freezes !== 0 || S.streak.last !== addDays(t, -1)) errs.push('freeze logic ' + JSON.stringify(S.streak));
  extendStreak(); if (S.streak.count !== 6) errs.push('extend after freeze');
  Object.assign(S.streak, { count: 5, last: addDays(t, -3), longest: 5, freezes: 1, days: [], frozen: [], milestones: [] });
  reconcileStreak(); if (S.streak.count !== 0) errs.push('streak should reset');
  extendStreak(); if (S.streak.count !== 1) errs.push('new streak');
  if (extendStreak() !== false) errs.push('double extend');
  const g = (a, acc, l) => gradeText(a, acc, l).ok;
  if (!g('je bois de l eau', ["Je bois de l'eau."], 'fr')) warn.push('apostrophe-less fr rejected');
  if (!g('Il fait beau aujourdhui', ["Il fait beau aujourd'hui."], 'fr')) warn.push('aujourdhui rejected');
  if (!g('je suis tres fatigue', ['Je suis très fatigué.'], 'fr')) errs.push('accent leniency');
  if (!g("I'm fine, thanks", ['I am fine, thanks.'], 'en')) errs.push('contraction');
  if (!g('He is 10 years old', ['He is ten years old.'], 'en')) errs.push('digits');
  if (g('the cat is white', ['The cat is black.'], 'en')) errs.push('false positive');
  if (similarity('je mange une pomme', 'Je mange une pomme.') < 0.99) errs.push('similarity');
  if (similarity('il a 10 ans', 'Il a dix ans.') < 0.99) errs.push('sim digits');
  return { count, types, errs: [...new Set(errs)], warn: [...new Set(warn)].slice(0, 40) };
};
vm.runInContext(`__g = { ALLW, ALLS, UNITS, NODES, get S() { return S; }, gradeText, tokens, normFr, normEn, buildLesson, buildPractice, buildJump, markWord, reconcileStreak, extendStreak, today, addDays, similarity };`, ctx);
const r = ctx.__test();
console.log('exercises built:', r.count);
console.log('types:', r.types);
console.log('WARN', r.warn.length, r.warn);
console.log('ERR', r.errs.length, r.errs);
process.exit(r.errs.length ? 1 : 0);
