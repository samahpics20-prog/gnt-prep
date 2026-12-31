/* GNT Prep flashcards: spaced repetition with FSRS (ts-fsrs, MIT licence, loaded from fsrs.js only when reviewing).
   Cards come from f-<slug>.json (built from each lecture's Flashcards doc). A lecture's cards join the daily review only
   after "Add to my daily review". Everything is kept in this browser under gntp_fc_* keys, which sync.js backs up:
   gntp_fc_add  {slug: {on, at, p}}               lectures in the review; p: 1 while its first review in Past isn't finished (its unseen cards wait there)
   gntp_fc_st   {cardId: {due, s, d, sd, r, l, ls, st, lr, at, e}}   FSRS memory state of each card seen; e: 1 when it was only marked Already reviewed
   gntp_fc_hide {cardId: {h, at}}                 cards hidden with "I know this"
   gntp_fc_log  {YYYY-MM-DD: {n, r, ok}}           per study day: new cards seen, review cards rated, review cards remembered; p, pl: first looks and lectures finished in Past
   gntp_fc_cfg  {n, c, ls, rls, ret, max, mix, sort, at}   the person's settings, named as in Anki's deck options:
                n New cards/day · c Maximum reviews/day · ls Learning steps · rls Relearning steps · ret Desired retention
                pg Past lectures a day · max Maximum interval (days) · mix New/review order · sort Review sort order */
window.GNTCards = (function () {
  const K_ADD = 'gntp_fc_add', K_ST = 'gntp_fc_st', K_HIDE = 'gntp_fc_hide', K_LOG = 'gntp_fc_log', K_CFG = 'gntp_fc_cfg';
  const DEF = { n: 10, c: 60, pg: 2, ls: '1m 10m', rls: '10m', ret: 0.9, max: 36500, mix: 'mix', sort: 'due' };   // Anki's defaults (FSRS on)
  const STEP = /^\d+(\.\d+)?[smhd]$/;
  const steps = s => String(s || '').trim().split(/[\s,]+/).filter(Boolean);
  const stepsOk = s => steps(s).every(x => STEP.test(x));
  const ls = (k, d) => { try { const v = localStorage.getItem(k), x = v ? JSON.parse(v) : d; return x === null || d && typeof d === 'object' && (typeof x !== 'object' || Array.isArray(x) !== Array.isArray(d)) ? d : x; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const cache = {};
  async function load(slug) {
    if (!cache[slug]) cache[slug] = fetch('f-' + slug + '.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(slug); return r.json(); })
      .then(d => { d.slug = slug; d.cards.forEach(c => { c.slug = slug; c.lec = d.lecture; c.subj = d.subject; }); return d; })
      .catch(e => { delete cache[slug]; throw e; });
    return cache[slug];
  }
  // a study day ends in the night, when the person said it does (day.js)
  const dayKey = t => GNTDay.key(t || Date.now());
  const dayEnd = () => GNTDay.ends();
  // the day a card comes back: so many days after the day it was seen on, whatever the hour. Seen at 1 a.m. with "1 day" it comes later the same date, and never twice in one day of study.
  // A card that was brought forward (a wrong answer in a quiz), or is still being learned, goes by its time
  const dueDay = s => s.st === 2 && s.sd >= 1 && s.lr && Math.abs(s.due - s.lr - s.sd * 864e5) < 2 * 3600e3 ? GNTDay.plus(GNTDay.of(s.lr), Math.round(s.sd)) : GNTDay.of(s.due);
  const cfg = () => Object.assign({}, DEF, ls(K_CFG, {}));
  function setCfg(p) {   // p: any of the settings; anything invalid keeps its old value
    const o = cfg(); p = p || {};
    if (p.n !== undefined) o.n = Math.max(0, Math.min(500, p.n | 0));
    if (p.c !== undefined) o.c = Math.max(5, Math.min(9999, p.c | 0));
    if (p.pf !== undefined) o.pf = p.pf ? 1 : 0;   // Past switched off: nothing of it shows, and a lecture half way through it goes on in Daily
    if (p.pg !== undefined) o.pg = Math.max(1, Math.min(20, p.pg | 0));
    if (p.ls !== undefined && stepsOk(p.ls)) o.ls = steps(p.ls).join(' ');
    if (p.rls !== undefined && stepsOk(p.rls)) o.rls = steps(p.rls).join(' ');
    if (p.ret !== undefined && +p.ret >= 0.7 && +p.ret <= 0.99) o.ret = Math.round(+p.ret * 100) / 100;
    if (p.max !== undefined && (p.max | 0) >= 1) o.max = Math.min(36500, p.max | 0);
    if (['mix', 'after', 'before'].includes(p.mix)) o.mix = p.mix;
    if (['due', 'lecture', 'random'].includes(p.sort)) o.sort = p.sort;
    o.at = Date.now(); lsSet(K_CFG, o); fsrsP = null;
  }
  function resetSched() { const o = cfg(); ['ls', 'rls', 'ret', 'max', 'mix', 'sort'].forEach(k => o[k] = DEF[k]); o.at = Date.now(); lsSet(K_CFG, o); fsrsP = null; }
  const addMap = () => ls(K_ADD, {});
  const added = () => Object.entries(addMap()).filter(([, v]) => v && v.on).sort((a, b) => a[1].at - b[1].at).map(([s]) => s);
  const isAdded = slug => !!(addMap()[slug] || {}).on;
  const inPast = slug => { const e = addMap()[slug] || {}; return !!(e.on && e.p) && !cfg().pf; };   // its first review in Past is under way
  function setAdded(slug, on) { const m = addMap(); m[slug] = { on: on ? 1 : 0, at: Date.now() }; lsSet(K_ADD, m); }
  // an undone first look leaves a {del, at} marker (so sync can't bring the old state back); it counts as never seen
  const rawStates = () => ls(K_ST, {});
  const states = () => { const S = rawStates(), o = {}; for (const k in S) if (S[k] && !S[k].del) o[k] = S[k]; return o; };
  const hidden = () => { const h = ls(K_HIDE, {}); const o = {}; for (const k in h) if (h[k] && h[k].h) o[k] = 1; return o; };
  const today = () => (ls(K_LOG, {})[dayKey()] || { n: 0, r: 0, ok: 0 });
  function logAdd(kind, ok) {
    const L = ls(K_LOG, {}), k = dayKey(), e = L[k] || { n: 0, r: 0, ok: 0 };
    e[kind] = (e[kind] || 0) + 1; if (ok) e.ok++; L[k] = e;
    const keys = Object.keys(L).sort(); while (keys.length > 120) delete L[keys.shift()]; // keep about 4 months
    lsSet(K_LOG, L);
  }

  // ---- FSRS (loaded on demand) ----
  let fsrsP = null, fsrsKey = '';
  function fsrs() {
    const c = cfg(), key = [c.ls, c.rls, c.ret, c.max].join('|'); if (key !== fsrsKey) { fsrsP = null; fsrsKey = key; }
    if (!fsrsP) fsrsP = new Promise((res, rej) => {
      if (window.FSRS) return res(window.FSRS);
      const s = document.createElement('script'); s.src = 'fsrs.js?v=6.0.1'; s.onload = () => res(window.FSRS); s.onerror = () => { fsrsP = null; rej(new Error('fsrs')); };
      document.head.appendChild(s);
    }).then(F => ({ F, f: F.fsrs(F.generatorParameters({ enable_fuzz: true, request_retention: c.ret, maximum_interval: c.max, enable_short_term: true,
      learning_steps: steps(c.ls), relearning_steps: steps(c.rls) })) }));
    return fsrsP;
  }
  // a card caught mid-learning when the steps were shortened goes on the last step, as in Anki (otherwise every button skips to days)
  const stepIx = x => { const c = cfg(), n = steps(x.st === 3 ? c.rls : c.ls).length, i = x.ls || 0; return (x.st === 1 || x.st === 3) && n && i >= n ? n - 1 : i; };
  const toCard = (F, x, now) => x ? { due: new Date(x.due), stability: x.s, difficulty: x.d, elapsed_days: 0, scheduled_days: x.sd, reps: x.r, lapses: x.l,
    learning_steps: stepIx(x), state: x.st, last_review: x.lr ? new Date(x.lr) : undefined } : F.createEmptyCard(now);
  // all four outcomes, kept in order like Anki: when Hard, Good and Easy go to days, Good is at least a day after Hard and Easy a day after Good
  // (the library only does this for cards already in review; learning cards could show Hard 2d, Good 2d)
  function outcomes(F, f, x, now, c0) {
    const r = f.repeat(toCard(F, x, now), now), c = c0 || cfg(), day = 864e5;
    let prev = 0;
    [2, 3, 4].forEach(g => {
      const k = r[g].card, inDays = k.state === 2 && k.scheduled_days >= 1;
      if (!inDays) { prev = 0; return; }
      if (prev && k.scheduled_days <= prev) { const d = Math.min(c.max, prev + 1); if (d > k.scheduled_days) { k.scheduled_days = d; k.due = new Date(+now + d * day); } }
      prev = k.scheduled_days;
    });
    return r;
  }
  const fromCard = c => ({ due: +c.due, s: c.stability, d: c.difficulty, sd: c.scheduled_days, r: c.reps, l: c.lapses, ls: c.learning_steps || 0, st: c.state,
    lr: c.last_review ? +c.last_review : Date.now(), at: Date.now() });
  const fmtIv = ms => { const m = ms / 60000; return m < 60 ? Math.max(1, Math.round(m)) + 'm' : m < 1440 ? Math.round(m / 60) + 'h' : m < 43200 ? Math.round(m / 1440) + 'd' : m < 525600 ? (m / 43200).toFixed(m < 129600 ? 1 : 0).replace('.0', '') + 'mo' : (m / 525600).toFixed(1).replace('.0', '') + 'y'; };
  async function preview(card) {   // the interval each button would give (no card: a brand-new one)
    const { F, f } = await fsrs(), now = new Date(), st = card ? states()[card.id] : null;
    const r = outcomes(F, f, st, now);
    return [1, 2, 3, 4].map(g => fmtIv(r[g].card.due - now));
  }
  async function previewFor(o) {   // a brand-new card with settings that aren't saved yet: {ls, rls, ret, max}
    const { F } = await fsrs(), now = new Date(), c = Object.assign(cfg(), o);
    const f = F.fsrs(F.generatorParameters({ enable_fuzz: true, request_retention: c.ret, maximum_interval: c.max, enable_short_term: true, learning_steps: steps(c.ls), relearning_steps: steps(c.rls) })), r = outcomes(F, f, null, now, c);
    return [1, 2, 3, 4].map(g => fmtIv(r[g].card.due - now));
  }
  async function rate(card, grade, past) {   // grade 1 Forgot, 2 Hard, 3 Good, 4 Easy; past: a first look in Past. Returns the new state and an undo token
    const { F, f } = await fsrs(), now = new Date(), S = rawStates(), prev = S[card.id] && !S[card.id].del ? S[card.id] : null;
    const L = ls(K_LOG, {}), day = dayKey(), logPrev = L[day] ? Object.assign({}, L[day]) : null;
    const next = outcomes(F, f, prev, now)[grade].card;
    S[card.id] = fromCard(next); GNTDay.touch(); lsSet(K_ST, S);
    const A = addMap(), addPrev = past && !prev ? A[card.slug] || null : undefined; let fin = false;
    if (!prev && past) { const left = (await load(card.slug)).cards.some(x => !S[x.id] || S[x.id].del ? !hidden()[x.id] : false); logAdd('p'); if (!left) { logAdd('pl'); fin = true; } A[card.slug] = Object.assign({ on: 1, at: Date.now() }, left ? { p: 1 } : {}); lsSet(K_ADD, A); }   // the last new card moves the lecture to Daily
    else if (!prev) logAdd('n'); else if (prev.st === 2) logAdd('r', grade > 1);
    return { st: S[card.id], fin, undo: { id: card.id, prev, day, logPrev, slug: card.slug, addPrev } };
  }
  function undo(t) {   // put a card back exactly as it was before the last rating
    if (!t) return; const now = Date.now();
    if (t.hid) { hide(t.hid, false); if (t.addPrev !== undefined) { const A = addMap(); A[t.slug] = Object.assign({}, t.addPrev || { on: 0 }, { at: now }); lsSet(K_ADD, A); } return; }   // a card hidden in the review
    const S = rawStates();
    S[t.id] = t.prev ? Object.assign({}, t.prev, { at: now }) : { del: 1, at: now }; lsSet(K_ST, S);
    const L = ls(K_LOG, {}); if (t.logPrev) L[t.day] = t.logPrev; else delete L[t.day]; lsSet(K_LOG, L);
    if (t.addPrev !== undefined) { const A = addMap(); A[t.slug] = Object.assign({}, t.addPrev || { on: 0 }, { at: now }); lsSet(K_ADD, A); }
  }

  // ---- today's queue ----
  async function lectures() { return (await Promise.all(added().map(s => load(s).catch(() => null)))).filter(Boolean); }   // all at once, in the same order
  async function queue() {
    const ds = await lectures(), S = states(), H = hidden(), c = cfg(), t = today(), T0 = GNTDay.of();
    const learn = [], rev = [], fresh = [];
    ds.forEach(d => d.cards.forEach(x => {
      if (H[x.id]) return; const s = S[x.id];
      if (!s) { if (!inPast(d.slug)) fresh.push(x); }
      else if (dueDay(s) <= T0) (s.st === 2 ? rev : learn).push(x);
    }));
    const byDue = (a, b) => S[a.id].due - S[b.id].due, R = {}, rnd = x => R[x.id] === undefined ? (R[x.id] = Math.random()) : R[x.id];
    const lecIx = {}; ds.forEach((d, k) => lecIx[d.slug] = k);
    learn.sort(byDue);
    if (c.sort === 'random') rev.sort((a, b) => rnd(a) - rnd(b));
    else if (c.sort === 'lecture') rev.sort((a, b) => lecIx[a.slug] - lecIx[b.slug] || byDue(a, b));
    else rev.sort((a, b) => dueDay(S[a.id]) - dueDay(S[b.id]) || rnd(a) - rnd(b));   // due date, then random (Anki's default)
    const revLeft = Math.max(0, c.c - t.r), reviews = rev.slice(0, revLeft);
    const paused = rev.length + t.r >= c.c;          // keeping up comes first: no new cards on a day the reviews fill the cap
    const news = paused ? [] : fresh.slice(0, Math.max(0, c.n - t.n));
    let ordered;                                      // New/review order
    if (c.mix === 'before') ordered = news.concat(reviews);
    else if (c.mix === 'after') ordered = reviews.concat(news);
    else { ordered = []; const a = reviews.slice(), b = news.slice(), tot = a.length + b.length;   // mix: spread the new cards evenly
      for (let k = 0; k < tot; k++) { const placed = news.length - b.length, target = Math.round((k + 1) * news.length / tot);
        ordered.push(b.length && (placed < target || !a.length) ? b.shift() : a.shift()); } }
    return { learn, reviews, news, ordered, dueAll: rev.length, behind: rev.length > revLeft, paused, fresh: fresh.length, cfg: c, today: t };
  }
  // ---- Past: lectures ticked in My lectures whose cards were never reviewed here. One goes through at a time; after its first look it is in Daily
  async function past() {
    if (cfg().pf || !window.GNTTrk || !window.GNTTrackMatch) return { left: [], done: today().pl || 0, goal: cfg().pg, off: !!cfg().pf };
    const L = await fetch('lectures.json').then(r => r.json()).then(j => Array.isArray(j) ? j : j.lectures).catch(() => []), M = GNTTrackMatch(GNTTrk.ordered(false), L), x = GNTTrk.read().x, seen = new Set(), out = [], S = states(), H = hidden();
    GNTTrk.ordered(true).forEach(r => { if (!(x[r.id] || {}).s) return; (M[r.id] || []).forEach(k => { const l = L.find(q => q.slug === k); if (!l || !l.fc || l.rv || seen.has(k)) return; seen.add(k); if (!isAdded(k) || inPast(k)) out.push({ slug: k, subject: l.subject, lecture: l.lecture, n: l.fc, open: inPast(k) }); }); });
    // a lecture that was never in the review has none of its cards seen: lectures.json knows how many it has. Only the others are looked at card by card.
    const A = addMap(); await Promise.all(out.map(async o => { o.left = o.n; if (!A[o.slug]) return; try { const d = await load(o.slug); o.left = d.cards.filter(c => !S[c.id] && !H[c.id]).length; o.n = d.cards.length; } catch (e) { if (!o.open) o.left = 0; } }));
    const live = out.filter(o => o.left);
    live.sort((a, b) => b.open - a.open); return { left: live, done: today().pl || 0, goal: cfg().pg, cards: live.reduce((a, o) => a + o.left, 0) };
  }
  async function pastCards(slug) { const S = states(), H = hidden(); return (await load(slug)).cards.filter(c => !S[c.id] && !H[c.id]).sort((a, b) => (b.g ? 1 : 0) - (a.g ? 1 : 0) || (a.p || 9) - (b.p || 9)); }

  // ---- "Already reviewed": the unseen cards of these lectures count as answered Easy now. A new Easy card comes back in about a week; the days
  // are chosen so that no day gets more than its share: half of the daily limit, less what is already due then. Past-exam cards come back first.
  async function easyPlan(slugs) {
    const { F, f } = await fsrs(), now = new Date(), k = outcomes(F, f, null, now)[4].card, day = 864e5, base = Math.max(3, Math.min(14, Math.round((k.due - now) / day))), S = states(), H = hidden(), end = dayEnd(), load0 = {}, room = Math.max(10, Math.min(100, Math.round(cfg().c / 2)));
    const D = [], T = []; for (const s of slugs) { try { D.push(await load(s)); } catch (e) { } } const mine = new Set(added()); for (const id in S) { const n = Math.max(0, Math.ceil((S[id].due - end) / day)); load0[n] = (load0[n] || 0) + 1; }
    D.forEach((d, i) => d.cards.forEach((c, j) => { if (!S[c.id] && !H[c.id]) T.push({ c, r: (c.g ? 0 : (c.p || 9) < 2 ? 1 : 2), j, i }); })); T.sort((a, b) => a.r - b.r || a.j - b.j || a.i - b.i);
    const order = []; for (let d = 0; d < 400; d++) { if (base + d >= 2) order.push(base + d); if (d && base - d >= 2) order.push(base - d); }
    const per = Math.max(4, Math.ceil(T.length / 5)), slots = []; for (const n of order) { if (slots.length >= T.length) break; const free = Math.min(per, room - (load0[n] || 0)); for (let q = 0; q < free && slots.length < T.length; q++) slots.push(n); }
    while (slots.length < T.length) slots.push(400); slots.sort((a, b) => a - b); const C = slots.reduce((o, n) => { o[n] = (o[n] || 0) + 1; return o; }, {}), K = Object.keys(C).map(Number);
    return { cards: T.map((t, i) => ({ id: t.c.id, slug: t.c.slug, n: slots[i] })), slugs: D.map(d => d.slug), s: k.stability, d: k.difficulty, from: end + (Math.min(...K) - 1) * day + 1, to: end + (Math.max(...K) - 1) * day + 1, most: Math.max(0, ...Object.values(C)), days: K.length, end };
  }
  function easyDo(p) {
    const S = rawStates(), A = addMap(), now = Date.now(), day = 864e5; p.cards.forEach((c, i) => { S[c.id] = { due: p.end + (c.n - 1) * day + 3600e3 + (i % 60) * 60e3, s: p.s, d: p.d, sd: c.n, r: 1, l: 0, ls: 0, st: 2, lr: now, at: now, e: 1 }; });
    const was = {}; p.slugs.forEach(s => { was[s] = A[s] || null; A[s] = { on: 1, at: now, e: now }; }); lsSet(K_ST, S); lsSet(K_ADD, A); return { ids: p.cards.map(c => c.id), was };
  }
  const easyAt = slug => (addMap()[slug] || {}).e || 0;
  async function easyUndo(slugs) {   // only the cards not reviewed since; what was really answered stays
    const S = rawStates(), A = addMap(), now = Date.now(); for (const s of slugs) { const d = await load(s); let kept = 0; d.cards.forEach(c => { const x = S[c.id]; if (x && !x.del) { if (x.e) S[c.id] = { del: 1, at: now }; else kept++; } }); A[s] = kept ? { on: 1, p: 1, at: now } : { on: 0, at: now }; } lsSet(K_ST, S); lsSet(K_ADD, A);
  }
  async function summary(q) {
    if (!added().length) return { empty: true };
    q = q || await queue(); const n = q.learn.length + q.reviews.length + q.news.length;
    return { n, minutes: Math.max(1, Math.round(n / 3)), behind: q.behind, paused: q.paused, newCount: q.news.length, dueCount: q.learn.length + q.reviews.length };
  }
  async function tomorrow() {   // cards falling due by the end of tomorrow (reviews only)
    const ds = await lectures(), S = states(), H = hidden(), T1 = GNTDay.plus(GNTDay.of(), 1); let n = 0;
    ds.forEach(d => d.cards.forEach(x => { const s = S[x.id]; if (s && !H[x.id] && dueDay(s) <= T1) n++; }));
    return Math.min(n, cfg().c);
  }
  async function nextDays() {   // cards that fall due on each of the days 2 to 6 from today (tomorrow has its own count above)
    const ds = await lectures(), S = states(), H = hidden(), T0 = GNTDay.of(), o = [0, 0, 0, 0, 0], cap = cfg().c;
    ds.forEach(d => d.cards.forEach(x => { const s = S[x.id]; if (!s || H[x.id]) return; const n = Math.round((dueDay(s) - T0) / 864e5); if (n >= 2 && n <= 6) o[n - 2]++; }));
    return o.map(n => Math.min(n, cap));
  }
  async function lectureInfo(slug) {
    const d = await load(slug), S = states(), H = hidden();
    let learned = 0, seen = 0, hid = 0;
    d.cards.forEach(x => { if (H[x.id]) hid++; const s = S[x.id]; if (s) { seen++; if (s.st === 2) learned++; } });
    return { total: d.cards.length, learned, seen, hidden: hid, toCome: d.cards.length - seen - hid, added: isAdded(slug) };
  }
  function hide(id, on) { const h = ls(K_HIDE, {}); h[id] = { h: on === false ? 0 : 1, at: Date.now() }; lsSet(K_HIDE, h); }
  async function hideNow(card, past) {   // hide a card in a review; in Past, hiding the last new card moves the lecture to Daily, as rating it does. Gives an undo token
    const prev = addMap()[card.slug] || null, t = { hid: card.id, slug: card.slug }; hide(card.id);
    if (past && !(await pastCards(card.slug)).length && inPast(card.slug)) { setAdded(card.slug, true); t.addPrev = prev; }
    return t;
  }
  const hiddenCount = () => Object.keys(hidden()).length;
  function unhideAll() { const h = ls(K_HIDE, {}), now = Date.now(); Object.keys(h).forEach(k => { if (h[k].h) h[k] = { h: 0, at: now }; }); lsSet(K_HIDE, h); }
  async function bump(slug, wrongIds) {   // a wrong quiz answer brings its linked flashcard back today (only cards already in the review)
    if (!wrongIds || !wrongIds.length) return;
    let d; try { d = await load(slug); } catch (e) { return; }
    const w = new Set(wrongIds), S = rawStates(), now = Date.now(); let ch = false;
    const hit = (id, src) => { const s = S[id]; if (s && !s.del && s.st === 2 && s.due > now && src && src.some(i => w.has(i))) { s.due = now; s.at = now; ch = true; } };
    if (isAdded(slug)) d.cards.forEach(x => hit(x.id, x.src));
    // a revision lecture links its quiz questions to the cards of the lectures it revises (cover: [{s, ids}], links: {cardId: [quiz ids]}); a new lecture with some revision in it: also instead of cover
    if (d.links) (d.cover || d.also || []).forEach(c => { if (isAdded(c.s)) c.ids.forEach(id => hit(id, d.links[id])); });
    if (ch) lsSet(K_ST, S);
  }
  function stats() {
    const L = ls(K_LOG, {}), days = [];
    for (let i = 6; i >= 0; i--) { const k = GNTDay.date(GNTDay.plus(GNTDay.of(), -i)), e = L[k]; days.push({ k, did: !!(e && (e.n || e.r)), today: i === 0 }); }
    let r = 0, ok = 0; Object.keys(L).sort().slice(-30).forEach(k => { r += L[k].r || 0; ok += L[k].ok || 0; });
    return { days, reviewed: r, remembered: ok };
  }
  function anki(d) {   // a plain-text file Anki imports (File > Import); the guid column lets a re-download update cards instead of duplicating them
    const esc = t => String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\t/g, ' ').replace(/\r?\n/g, '<br>');
    const tag = s => String(s).replace(/&/g, 'and').replace(/[^A-Za-z0-9.]+/g, '_').replace(/^_|_$/g, '');
    const deck = 'GNT Prep::' + d.subject + '::' + d.lecture.replace(/::/g, ':');
    const lines = ['#separator:tab', '#html:true', '#notetype:Basic', '#deck:' + deck, '#guid column:1', '#tags column:4'];
    d.cards.forEach(c => {
      const back = (c.l ? '<ul>' + c.b.split('\n').map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : esc(c.b)) +
        (c.w ? '<br><br><small>' + esc(c.w) + '</small>' : '') + (c.k ? '<br><small><i>' + esc(c.k) + '</i></small>' : '');
      const tags = ['GNT::' + tag(d.subject) + '::' + tag(d.lecture.split(' ')[0]), 'P' + c.p].concat(c.g ? ['past_exam'] : []).join(' ');
      lines.push(['gntprep-' + c.id, esc(c.f), back, tags].join('\t'));
    });
    const blob = new Blob([lines.join('\n') + '\n'], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = ('GNT Prep - ' + d.subject + ' - ' + d.lecture).replace(/[^\w .&-]+/g, '').slice(0, 90) + ' (Anki).txt';
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  function settingsText() {   // the settings in Anki's words, to compare with Anki or ask an AI about
    const c = cfg(), M = { mix: 'Mix with reviews', after: 'Show after reviews', before: 'Show before reviews' }, O = { due: 'Due date, then random', lecture: 'Lecture, then due date', random: 'Random' };
    return ['GNT Prep flashcard settings (FSRS, like Anki deck options):', 'New cards/day: ' + c.n, 'Maximum reviews/day: ' + c.c, 'Learning steps: ' + (c.ls || '(none)'),
      'Relearning steps: ' + (c.rls || '(none)'), 'Desired retention: ' + c.ret.toFixed(2), 'Maximum interval: ' + c.max + ' days', 'New/review order: ' + M[c.mix], 'Review sort order: ' + O[c.sort],
      'FSRS parameters: default (not optimized)'].join('\n');
  }
  return { nextDays, previewFor, hideNow, past, pastCards, inPast, easyPlan, easyDo, easyAt, easyUndo, today, DEF, stepsOk, resetSched, settingsText, load, cfg, setCfg, added, isAdded, setAdded, states, queue, summary, tomorrow, lectureInfo, rate, undo, preview, hide, hiddenCount, unhideAll, bump, stats, anki, fsrs, dayKey };
})();
