/* GNT Prep mocks. Separate from the lecture quiz engine (engine.js), so lecture quizzes are untouched.
   The final mock: mock.json's "final" says how many questions, how many minutes, and how many come from the midterm lectures (the rest come
   from the lectures after the midterm). Each part is spread by lecture size, unseen questions first, answers shown only after submitting.
   Practice mode (st.instant): each answer is shown right after it is picked and a stopwatch counts the time taken. A past mock can be
   redone with the same questions (st.redo). Midterm mocks (before the final mock) keep their place in the history: st.fn marks a final one. */
window.GNTMock = (function () {
  const L = "ABCDEFGH";
  const K_CUR = 'gntp_mock_cur', K_SEEN = 'gntp_mock_seen', K_HIST = 'gntp_mock_hist', K_HDEL = 'gntp_mock_hdel';
  // K_HDEL {c: cleared-at time, x: {mock at: deleted-at}}: past mocks the person deleted (hidden everywhere, kept out by sync)
  const hdel = () => Object.assign({ c: 0, x: {} }, ls(K_HDEL, {}) || {});
  const hidden = (D, at) => at <= (D.c || 0) || !!(D.x || {})[at];
  const hist = () => { const D = hdel(); return (ls(K_HIST, []) || []).filter(x => x && x.at && !hidden(D, x.at)); };
  const lastMock = () => { const l = ls('gntp_mock_last', null); return l && l.result && Array.isArray(l.items) && !hidden(hdel(), l.result.at) ? l : null; };
  const ls = (k, d) => { try { const v = localStorage.getItem(k), x = v ? JSON.parse(v) : d; return x === null || d && typeof d === 'object' && (typeof x !== 'object' || Array.isArray(x) !== Array.isArray(d)) ? d : x; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  // Seen questions: one record for all the modes, until someone starts a mode over. From then on that mode has a record of its own
  // (gntp_mock_<mode>_seen, with the time of the reset, which the account backup already knows how to merge); the others keep theirs.
  const ownSeen = m => 'gntp_mock_' + m + '_seen';
  const seenOf = m => { const o = ls(ownSeen(m), null); return o && o._reset ? o : ls(K_SEEN, {}); };
  const norm = s => String(s).toLowerCase().replace(/\W+/g, '');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rand = arr => { for (let k = arr.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [arr[k], arr[j]] = [arr[j], arr[k]]; } return arr; };

  async function getJSON(u) {
    const r = await fetch(u, { cache: 'no-cache' }); if (!r.ok) throw new Error(u);
    const j = await r.json(), m = /(?:^|\/)q-([^\/]+)\.json$/.exec(u); if (m) GNTTaught.prep(m[1], j);
    return m && window.GNTEmph ? GNTEmph.apply(m[1], j) : j;   // a doctor's emphasis switched off in Study settings (emph.js)
  }

  // ---- building a mock -------------------------------------------------------------
  // Mock modes (chosen on the mock page; All is the default): 'all' = today's mock; 'gift' = Gift questions only,
  // including the Gift questions on things not taught this year (tagged, with the Gift's own answer); 'focus' = what the
  // doctors stressed (his "for the midterm" points, what he highlighted, and the Gift questions he stressed too).
  // 'p1' (the default since 25 Dec 2026, in place of 'all') = the Gift and what the doctors stressed, of this year's lectures.
  // Every mode splits the 60 by lecture size (the lecture's this-year questions) and shares one record of seen questions.
  // a question can accept more than one answer (acc: the accepted option numbers); otherwise only a
  const isOk = (q, k) => k !== null && k !== undefined && (q.acc ? q.acc.indexOf(k) >= 0 : k === q.a);
  const MODES = { p1: '', all: '', gift: 'Gift only', focus: 'Doctors’ focus' };
  const modeOf = m => Object.prototype.hasOwnProperty.call(MODES, m) ? m : 'all';
  const inMode = (m, x) => m === 'any' ? true : m === 'gift' ? !!x.gift : m === 'focus' ? !x.giftonly && (x.mid || x.stressed || (x.p === 1 && !x.gift)) : m === 'p1' ? GNTTaught.p1(x) || x.mid : !x.giftonly;
  // ---- practise one subject (untimed sets with instant answers; run by the lecture engine) ----
  const K_SSEEN = 'gntp_subj_seen';
  // question ids that scope.json marks as not in the midterm (left out of the mock and the subject midterm sets)
  const notMid = () => getJSON('scope.json').then(S => { const o = {}; Object.keys(S || {}).forEach(k => Object.assign(o, (S[k] || {}).q || {})); return o; }).catch(() => ({}));
  const slugify = s => String(s).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const isMidL = (cfg, l) => cfg.midterm.includes(l.slug) || cfg.match.some(m => l.subject === m.subject && l.lecture.toLowerCase().includes(m.title.toLowerCase()))
    || l.slug === cfg.pathology.primary || cfg.pathology.fallback.includes(l.slug);
  // A revision goes with the lectures it revises (their numbers are in its page name): midterm when most of those are.
  const revises = (l, lecs) => { const t = /-rev\d*-(.+)$/.exec(l.slug); if (!t) return []; const n = new Set(t[1].match(/l\d+/g) || []);
    return lecs.filter(x => x.subject === l.subject && x !== l && !/-rev/.test(x.slug) && !/-cont$/.test(x.slug) && (x.slug.match(/l\d+/g) || []).some(k => n.has(k))); };
  const isMidPart = (cfg, l, lecs) => { if (isMidL(cfg, l)) return true; const R = revises(l, lecs); return R.length > 0 && R.filter(x => isMidL(cfg, x)).length * 2 >= R.length; };
  // practice also has 'p1' (every Priority 1 question: the whole Gift and what he stressed), and 'mix' in place of a subject: SAQs of every subject together
  const pmodeOf = m => m === 'p1' || m === 'any' ? m : modeOf(m), MIX = 'mix';
  // a lecture's questions, kept for five minutes (counting a choice again must not load 80 files again)
  const memo = {}; const getQ = slug => { const c = memo[slug]; if (c && Date.now() - c.t < 3e5) return c.p.then(j => window.GNTEmph ? GNTEmph.apply(slug, j) : j);
    const p = fetch('q-' + slug + '.json').then(r => { if (!r.ok) throw new Error(slug); return r.json(); }).then(j => GNTTaught.prep(slug, j)); memo[slug] = { t: Date.now(), p }; p.catch(() => { delete memo[slug]; }); return p.then(j => window.GNTEmph ? GNTEmph.apply(slug, j) : j); };
  const shortLec = l => l.lecture.replace(/\s+/g, ' ').trim();
  async function subjectLectures(sslug) {
    const cfg = await getJSON('mock.json'), lecs = await getJSON('lectures.json');
    const mine = sslug === MIX ? lecs : lecs.filter(l => slugify(l.subject) === sslug), mid = mine.filter(l => isMidPart(cfg, l, lecs));
    return { cfg, subject: sslug === MIX ? 'All subjects' : mine.length ? mine[0].subject : '', all: mine, midterm: mid, final: mine.filter(l => !mid.includes(l)) };
  }
  // scope: 'midterm' or 'all' (sets started before the choice of lectures and modes), or { l: 'all' | 'mid' | 'fin' | [slugs], m: mode }
  const lecturesOf = (S, l) => Array.isArray(l) ? S.all.filter(x => l.includes(x.slug)) : l === 'mid' ? S.midterm : l === 'fin' ? S.final : S.all;
  async function subjectUnits(sslug, scope, kind) {   // kind: 'mcq' (default) or 'card' (SAQs)
    kind = kind === 'card' ? 'card' : 'mcq';
    const old = typeof scope === 'string', S = await subjectLectures(sslug), cfg = S.cfg, want = old ? (scope === 'midterm' ? S.midterm : S.all) : lecturesOf(S, scope.l);
    const mode = old ? 'all' : pmodeOf(scope.m), mix = sslug === MIX;
    const data = await Promise.all(want.map(l => getQ(l.slug).then(d => [l, d]).catch(() => null)));
    if (want.length && !data.some(Boolean)) throw new Error('offline');
    const nm = old && scope === 'midterm' ? await notMid() : {};
    const units = {}, every = []; let prim = [], fall = [], fallW = 0;   // every: all of these lectures' questions, for a set that was started before
    data.filter(Boolean).forEach(([l, d]) => {
      const own = d.items.filter(i => i.k === kind).map(i => Object.assign({}, i, { k: kind, mid: /^for the midterm/i.test(i.part || ''), slug: l.slug, lec: (mix ? l.subject + ' · ' : '') + shortLec(l), notes: d.notes, last: i.giftonly ? 1 : 0 })); every.push(...own);
      const it = own.filter(i => i.k === kind && (!i.m || scope.all) && !nm[i.id] && (i.acc || !/are both accepted/.test(i.e || ''))).filter(i => inMode(mode, i));
      if (!it.length) return;
      if (l.slug === cfg.pathology.primary) prim = it;
      else if (cfg.pathology.fallback.includes(l.slug) && want.some(x => x.slug === cfg.pathology.primary)) { fall = fall.concat(it); fallW += it.length; }
      else units[l.slug] = { weight: it.length, tiers: [it], s: l.subject };
    });
    // the pathology lectures of the midterm: the doctor's revision first, then the lecture sets (repeats of revision questions removed)
    const ps = new Set(prim.map(x => norm(x.q)));
    fall = fall.filter(x => !ps.has(norm(x.q)));
    if (prim.length || fall.length) units['_pathology'] = { weight: fallW || prim.length, tiers: [prim, fall], s: 'Pathology' };
    return { units, every, subject: S.subject, lectures: want };
  }
  /** Weekly revision (with the matching questions, which sets and mocks leave out: a lecture's Priority 1 is only finished with them): how much of these lectures is done, in all and for each of them; and a set of what is left. done: the ids answered in this week's revision */
  async function subjectWeek(slugs, m, kind, done) { const P = await subjectUnits(MIX, { l: slugs, m, all: 1 }, kind), D = new Set(done), by = {}; let total = 0, n = 0; Object.values(P.units).forEach(u => u.tiers.flat().forEach(x => { const b = by[x.slug] = by[x.slug] || [0, 0]; b[1]++; total++; if (D.has(x.id)) { b[0]++; n++; } })); return { total, done: n, by }; }
  const weekPick = (slugs, m, n, kind, done) => subjectPick(MIX, { l: slugs, m, all: 1 }, n, kind, done.reduce((o, i) => { o[i] = 1; return o; }, {}));
  async function subjectPick(sslug, scope, n, kind, own) {
    const P = await subjectUnits(sslug, scope, kind), seen = own || ls(K_SSEEN, {}), taken = new Set(); let qs = [];
    // new ones first, spread by what each lecture has left; seen ones only when nothing new is left (then the least seen come back)
    const left = keep => { const o = {}; Object.keys(P.units).forEach(k => { const t = P.units[k].tiers.map(a => a.filter(x => keep(x) && !taken.has(norm(x.q)))), c = t.flat().length; if (c) o[k] = { weight: c, tiers: t, s: P.units[k].s }; }); return o; };
    const anyNew = Object.keys(left(x => !seen[x.id])).length > 0, keep = anyNew ? x => !seen[x.id] : () => true;
    for (;;) {
      const U = left(keep), before = qs.length; if (qs.length >= n || !Object.keys(U).length) break;
      const alloc = sslug === MIX ? spread(U, n - qs.length) : allocateCapped(U, n - qs.length);
      Object.keys(alloc).forEach(k => { if (alloc[k]) qs = qs.concat(pickFrom(U[k], alloc[k], seen, taken)); });
      if (qs.length === before) break;   // (another round is only needed when the same question sits in two lectures)
    }
    return { items: rand(qs), subject: P.subject };
  }
  // a small set from many lectures: each has a chance by its size, and the subjects are spread evenly (by size alone, ten places would always go to the ten biggest lectures)
  function spread(units, n) {
    const by = {}; rand(Object.keys(units)).forEach(k => { (by[units[k].s] = by[units[k].s] || []).push(k); });
    const names = rand(Object.keys(by)).flatMap(s => by[s]), W = names.reduce((a, k) => a + units[k].weight, 0), out = {}; n = Math.min(n, W);
    const step = W / n; let at = Math.random() * step, sum = 0; names.forEach(k => { sum += units[k].weight; while (at < sum && n > 0) { out[k] = (out[k] || 0) + 1; at += step; n--; } });
    return out;
  }
  async function subjectStats(sslug, scope, kind) {
    const P = await subjectUnits(sslug, scope, kind), seen = ls(K_SSEEN, {});
    const ids = Object.values(P.units).flatMap(u => u.tiers.flat().map(x => x.id));
    return { total: ids.length, seen: ids.filter(i => seen[i]).length, lectures: P.lectures.length, subject: P.subject };
  }
  async function subjectItems(sslug, scope, ids, kind) {   // rebuild a saved set (fresh content) from its ids
    const P = await subjectUnits(sslug, scope, kind), by = {};
    P.every.forEach(x => { by[x.id] = x; });
    return ids.map(i => by[i]).filter(Boolean);
  }
  function subjectSeen(ids) { const s = ls(K_SSEEN, {}); ids.forEach(i => { s[i] = (s[i] || 0) + 1; }); lsSet(K_SSEEN, s); }

  const SHARE = {};   // a revision's question counts for each lecture it revises, by a share
  async function loadPool(cfg, mode) {   // unit name -> { part: 'mid' | 'fin', weight, tiers: [[items]...] }
    mode = mode === 'any' ? 'any' : modeOf(mode);
    const want = x => inMode(mode, x) && !(mode === 'p1' && x.giftonly);   // Priority 1: only what is taught this year
    const lecs = await getJSON('lectures.json'), path = cfg.pathology;
    const [data, nm] = await Promise.all([Promise.all(lecs.map(l => getQ(l.slug).then(d => [l, d]).catch(() => null))), notMid()]);
    const units = {};
    const usable = (l, d) => d.items.filter(i => i.k === 'mcq' && !i.m && (i.acc || !/are both accepted/.test(i.e || '')))
      .map(i => ({ id: i.id, q: i.q, o: i.o, a: i.a, ...(i.acc ? { acc: i.acc } : {}), e: i.e, n: i.n, w: i.w || null, gift: i.gift || null, giftonly: !!i.giftonly, own: !!i.own, keydiff: !!i.keydiff, p: i.p, stressed: !!i.stressed, mid: /^for the midterm/i.test(i.part || ''),
        slug: l.slug, subject: l.subject, lecture: l.lecture, notes: d.notes }));
    // a lecture's weight is its size (this year's questions), whatever the mode; the mode only narrows what it can give
    const put = (k, part, all) => { const size = all.filter(x => !x.giftonly).length; if (size) units[k] = { part, weight: size, tiers: [all.filter(x => want(x))] }; };
    let prim = [], fall = [], pathWeight = 0, primSize = 0; const revs = [];
    data.filter(Boolean).forEach(([l, d]) => {
      const all = usable(l, d);
      if (l.slug === path.primary) { prim = all.filter(x => want(x)); primSize = all.filter(x => !x.giftonly).length; }
      else if (path.fallback.includes(l.slug)) { fall = fall.concat(all.filter(x => want(x))); pathWeight += all.filter(x => !x.giftonly).length; }
      else if (revises(l, lecs).length) revs.push([l, all]);
      else if (isMidL(cfg, l)) { put(l.slug, 'mid', all.filter(x => !nm[x.id])); put(l.slug + '|after', 'fin', all.filter(x => nm[x.id])); }   // a part of a midterm lecture that he left out of the midterm counts as final material
      else put(l.slug, 'fin', all);
    });
    const primStems = new Set(prim.map(x => norm(x.q)));
    fall = fall.filter(x => !primStems.has(norm(x.q)));
    if (pathWeight || primSize) units['_pathology'] = { part: 'mid', weight: pathWeight || primSize, tiers: [prim, fall] };
    // a revision's questions join the lectures it revises (more to choose from there, no extra share of the mock)
    revs.forEach(([l, all]) => { const part = isMidPart(cfg, l, lecs) ? 'mid' : 'fin', to = revises(l, lecs).map(x => units[x.slug]).filter(u => u && u.part === part);
      if (to.length) { const it = all.filter(x => want(x)); it.forEach(x => { SHARE[x.id] = to.length; }); to.forEach(u => { u.tiers[0] = u.tiers[0].concat(it); }); } else put(l.slug, part, all); });
    return units;
  }
  const conf = async () => { const c = await getJSON('mock.json'); return Object.assign({ title: 'Final mock', questions: 80, minutes: 80, fromMidterm: 16 }, c.final || {}); };
  // allocate, but a lecture never gets more than it has of the mode's questions: its leftover places go to the
  // other lectures, again by size (in the All mode nothing runs short, so this is the same as allocate)
  function allocateCapped(units, n) {
    const cap = {}, out = {}; Object.keys(units).forEach(k => { cap[k] = units[k].tiers.flat().length; out[k] = 0; });
    let left = Math.min(n, Object.values(cap).reduce((a, c) => a + c, 0)), open = Object.keys(units).filter(k => cap[k] > 0);
    while (left > 0 && open.length) {
      const sub = {}; open.forEach(k => { sub[k] = units[k]; });
      const a = allocate(sub, left); let given = 0;
      open.forEach(k => { const add = Math.min(a[k] || 0, cap[k] - out[k]); out[k] += add; given += add; });
      left -= given; open = open.filter(k => out[k] < cap[k]);
      if (!given) break;
    }
    return out;
  }
  // The midterm part has fewer places (16) than there are midterm lectures (46). By size alone the same big lectures would get them in
  // every mock, so the places go to the lectures that have had the fewest so far (for their size), and among those to the ones with
  // the best question left: in the Gift and stressed, asked most often. One place for a lecture in a mock, more only for a big one.
  function allocateTurns(units, n, met) {
    const names = Object.keys(units), W = names.reduce((s, k) => s + units[k].weight, 0), out = {}, had = {};
    const best = k => { const t = units[k].tiers.flat(); return Math.min(...t.map(x => rank(x) * 100 - Math.min(99, x.gift ? x.gift.n : 0))); };
    const L = names.map(k => ({ k, b: best(k), r: Math.random(), cap: Math.min(units[k].tiers.flat().length, Math.max(1, Math.ceil(n * units[k].weight / W))) }));
    L.forEach(l => { had[l.k] = met(l.k); });
    while (n > 0) {
      const l = L.filter(l => (out[l.k] || 0) < l.cap).sort((a, b) => had[a.k] / units[a.k].weight - had[b.k] / units[b.k].weight || a.b - b.b || a.r - b.r)[0]; if (!l) break;
      out[l.k] = (out[l.k] || 0) + 1; had[l.k]++; n--;
    }
    return out;
  }
  function allocate(units, n) {
    const names = Object.keys(units), W = names.reduce((s, k) => s + units[k].weight, 0);
    const raw = names.map(k => [k, n * units[k].weight / W]);
    const out = {}; let used = 0;
    raw.forEach(([k, v]) => { out[k] = Math.floor(v); used += out[k]; });
    raw.sort((a, b) => (b[1] % 1) - (a[1] % 1) || Math.random() - .5).slice(0, n - used).forEach(([k]) => out[k]++);
    return out;
  }
  // Order of use (his rule): 0 Gift questions he also stressed, 1 what he highlighted that is not from the Gift,
  // 2 the other Gift questions, then 3 Priority 2, 4 Priority 3, 5 Priority 4. Lower ones appear only once every
  // higher one of that lecture has been seen in a mock. Within the Gift ranks, the most-repeated come first.
  // What he said to focus on for the midterm counts as something he stressed (it came before everything else in the midterm mocks).
  const rank = x => x.last ? 6 : x.p === 1 || x.mid ? (x.gift ? (x.stressed || x.mid ? 0 : 2) : 1) : x.p === 2 ? 3 : x.p === 3 ? 4 : 5;
  const order = arr => arr.map(x => [rank(x), -(x.gift ? x.gift.n : 0), Math.random(), x]).sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]).map(a => a[3]);
  function pickFrom(unit, k, seen, taken) {
    // unseen first, tier by tier (pathology: the revision, then the lecture sets), best rank first;
    // once everything has been seen, the least-seen come back, still best rank first.
    const res = [];
    const ok = x => !taken.has(norm(x.q));
    for (const tier of unit.tiers) {
      for (const x of order(tier.filter(x => !seen[x.id] && ok(x)))) {
        if (res.length >= k) break;
        if (!ok(x)) continue;
        res.push(x); taken.add(norm(x.q));
      }
    }
    if (res.length < k) {
      const all = order(unit.tiers.flat().filter(ok)).sort((a, b) => (seen[a.id] || 0) - (seen[b.id] || 0));
      for (const x of all) { if (res.length >= k) break; if (!ok(x)) continue; res.push(x); taken.add(norm(x.q)); }
    }
    return res;
  }
  function redoIds(at) { // the questions of a past mock: saved with it, or (older mocks) only for the last one
    const e = ls(K_HIST, []).find(x => x.at === at); if (!e) return null;
    if (e.ids && e.ids.length) return e.ids;
    const last = ls('gntp_mock_last', null);
    return last && last.result && last.result.at === at ? last.items.map(q => q.id) : null;
  }
  async function build(opt) {
    opt = opt || {};
    const cfg = await getJSON('mock.json'), F = await conf(), was = opt.redo ? ls(K_HIST, []).find(x => x.at === opt.redo) : null;
    const fn = !was || !!was.fn, minutes = fn ? F.minutes : cfg.minutes;   // redoing a midterm mock keeps the midterm's time
    let mode = modeOf(opt.mode);
    if (opt.redo) { const e = ls(K_HIST, []).find(x => x.at === opt.redo); mode = modeOf(e && e.md); }
    const units = await loadPool(cfg, opt.redo ? 'any' : mode);   // a redo finds its questions whatever mode they came from
    let qs = [];
    if (opt.redo) {
      const ids = redoIds(opt.redo) || [], by = {};
      Object.values(units).forEach(u => u.tiers.flat().forEach(x => { by[x.id] = x; }));
      const last = ls('gntp_mock_last', null); if (last && last.items) last.items.forEach(x => { if (!by[x.id]) by[x.id] = x; });
      qs = ids.map(i => by[i]).filter(Boolean);
    } else {
      const seen = seenOf(mode), taken = new Set();
      // New questions first, across every lecture: a lecture that has none left gives its places to the lectures that still
      // do, by size as always. Seen ones come back (least seen first) only once there are not enough new ones for the mock.
      const left = (keep, part) => { const o = {}; Object.keys(units).forEach(k => { if (part && units[k].part !== part) return; const t = units[k].tiers.map(a => a.filter(x => keep(x) && !taken.has(norm(x.q)))); if (t.some(a => a.length)) o[k] = { weight: units[k].weight, tiers: t }; }); return o; };
      const fill = (n, part) => { const goal = qs.length + n;
        for (const keep of [x => !seen[x.id], () => true]) for (;;) {
          const U = left(keep, part), need = goal - qs.length, before = qs.length; if (need <= 0 || !Object.keys(U).length) break;
          const alloc = part === 'mid' && need < Object.keys(U).length ? allocateTurns(U, need, k => units[k].tiers.flat().reduce((n, x) => n + (seen[x.id] || taken.has(norm(x.q)) ? 1 / (SHARE[x.id] || 1) : 0), 0)) : allocateCapped(U, need);
          Object.keys(alloc).forEach(k => { if (alloc[k]) qs = qs.concat(pickFrom(U[k], alloc[k], seen, taken)); });
          if (qs.length === before) break;   // (a second round is only needed when the same question sits in two lectures)
        } };
      fill(F.fromMidterm, 'mid'); fill(F.questions - F.fromMidterm, 'fin');   // the exam's split, each part by lecture size
      fill(F.questions - qs.length);   // a mode with too few questions on one side is topped up from the other
    }
    qs = rand(qs).map(x => {
      const idx = GNTOpt.order(x);
      const o0 = x.o.slice(), a0 = x.a, c0 = x.acc; // a fresh copy: the original order, even when it comes from a past mock
      return Object.assign({}, x, { o: idx.map(i => o0[i]), a: idx.indexOf(a0), oi: idx, pick: null, flag: false }, c0 ? { acc: c0.map(i => idx.indexOf(i)) } : {});
    });
    const now = Date.now();
    return { v: 1, title: fn ? F.title : cfg.title, ...(fn ? { fn: 1 } : {}), minutes, startedAt: now, deadline: opt.instant ? null : now + minutes * 60000,
      instant: !!opt.instant, elapsed: 0, redo: opt.redo || null, mode, items: qs, i: 0, phase: 'run', grid: false };
  }
  async function poolStats(mode) {   // more: how many mocks of new questions are left (the side that runs out first decides)
    const cfg = await getJSON('mock.json'), F = await conf(), units = await loadPool(cfg, modeOf(mode)), seen = seenOf(modeOf(mode)), side = { mid: new Set(), fin: new Set() }, stems = new Set();
    Object.values(units).forEach(u => u.tiers.flat().forEach(x => { const t = norm(x.q); if (!stems.has(t) || side[u.part].has(x.id)) { stems.add(t); side[u.part].add(x.id); } }));
    const fresh = p => [...side[p]].filter(i => !seen[i]).length, total = side.mid.size + side.fin.size, a = fresh('mid'), b = fresh('fin');
    return { total, seen: total - a - b, n: F.questions, minutes: F.minutes, more: Math.min(Math.floor(a / F.fromMidterm), Math.floor(b / (F.questions - F.fromMidterm))), mid: side.mid.size, fin: side.fin.size, all: Math.max(Math.ceil(a / F.fromMidterm), Math.ceil(b / (F.questions - F.fromMidterm))), fresh: { mid: a, fin: b }, per: { mid: F.fromMidterm, fin: F.questions - F.fromMidterm } };
  }

  // ---- running ---------------------------------------------------------------------
  let st, root, hooks, tick;
  const X = () => window.GNTEx, save = () => { if (st && st.phase !== 'done') lsSet(K_CUR, st); };
  const $r = s => root.querySelector(s), calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  const answered = () => st.items.filter(q => q.pick !== null).length, empties = () => st.items.map((q, k) => k).filter(k => st.items[k].pick === null), flagged = () => st.items.map((q, k) => k).filter(k => st.items[k].flag);
  function draw(top, anim) {
    if (st.phase === 'done') { if (window.page) page('result', { study: true }); drawResult(); window.scrollTo(0, 0); return; }
    const y = window.scrollY, a = document.activeElement, was = !top && a && root.contains(a) && a.closest('[data-a=flag]') ? '[data-a=flag]' : '';
    if (!$r('.study .sub1')) shell();
    if (st.phase === 'check') drawCheck(); else drawRun(anim);
    save(); if (top && window.GNTMove && GNTMove.halt) GNTMove.halt(); window.scrollTo(0, top ? 0 : y);
    if (was) { const f = $r(was); if (f) f.focus({ preventScroll: true }); }
  }
  // the row at the top, the map that hangs from it, the question, and the bar at the bottom: made once, then only filled
  function shell() {
    root.innerHTML = '<header class="study run1" data-title="MCQ mock"><div class="in"><a class="bk" href="#/mock" aria-label="Back to Exams. The mock is kept">' + gi('back', 24) + '</a><div class="tx"><b class="tm" id="mtimer">' + gi('timer', 18) + '<span style="font-size:inherit;color:inherit"></span></b><span class="sub1"></span></div>' + GNTView.html() + '<button type="button" class="count" data-a="map" aria-expanded="false"></button><button type="button" class="stop" data-a="stop">Stop<i>here</i></button></div><div class="pg"><i><i></i></i></div><div class="drop"><div></div></div></header><div class="shd"></div>'
      + '<div class="col"></div><div class="foot2"><div></div></div><div class="sr" role="status"></div>';
    root.onclick = e => { GNTLater.flush(); if (!st || st.phase === 'done') return; const c = s => e.target.closest(s); let b;
      if ((b = c('.note'))) { const n = X().notesAt(st.items[st.i]); if (n && !n.out) { b.href = n.href; b.removeAttribute('target'); } return; }
      if ((b = c('[data-k]'))) return choose(+b.dataset.k); if ((b = c('[data-go]'))) return go(+b.dataset.go); if ((b = c('[data-a]'))) return act[b.dataset.a](); if (!c('.drop')) shut(); };
    const C = $r('.col'); let sx = 0, sy = 0, sw = true;
    C.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; /* no question change when the finger starts on a table or anything that scrolls sideways */ let el = e.target; sw = true; while (el && el !== C) { if (el.classList && el.classList.contains('tblwrap') || el.scrollWidth > el.clientWidth + 2 && !/^(visible|clip)$/.test(getComputedStyle(el).overflowX)) { sw = false; break; } el = el.parentElement; } }, { passive: true });
    C.addEventListener('touchend', e => { if (!sw || !st || st.phase !== 'run') return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.abs(dx) > 70 && Math.abs(dy) < 50) dx < 0 ? (st.i < st.items.length - 1 ? go(st.i + 1) : 0) : go(st.i - 1); }, { passive: true });
  }
  function go(k) { GNTLater.flush(); if (k < 0 || k >= st.items.length) return; const d = k < st.i ? -1 : 1, was = st.i !== k || st.phase !== 'run'; st.i = k; st.grid = false; st.phase = 'run'; shut(); draw(true, was ? d < 0 ? 'in-l' : 'in-r' : ''); }
  function fwd() { GNTLater.flush(); if (st.i < st.items.length - 1) return go(st.i + 1); st.phase = 'check'; shut(); draw(true); }
  const shut = () => { if (!root) return; root.classList.remove('ropen'); const b = $r('.count'); if (b) b.setAttribute('aria-expanded', 'false'); };
  // an answer: in a mock that shows them, the reasons are under the options at once
  // Only what changes is drawn: the options first, in the same place under the finger; the rest (saving, the numbers around it) once that is on the screen (GNTLater, engine.js)
  let OH = null;   // {q, H}: the question answered just now, and how high its options were as buttons
  function choose(k) {
    const x = st.items[st.i]; if (x.o[k] == null || st.instant && x.pick !== null) return; GNTLater.flush(); if (window.GNTMove && GNTMove.halt) GNTMove.halt(); const O = [...root.querySelectorAll('.col .opt')];
    if (!st.instant) { x.pick = x.pick === k ? null : k; O.forEach((b, j) => { const on = x.pick === j; b.classList.toggle('sel', on); b.classList.toggle('pop', on); b.setAttribute('aria-pressed', on); }); GNTLater.after(() => { GNTDay.touch(); save(); touch(); O[k].focus({ preventScroll: true }); }); return; }
    const H = O.map(e => e.offsetHeight), t0 = O[k].getBoundingClientRect().top; x.pick = k; OH = { q: x, H }; $r('.ansr').innerHTML = ansr(x);
    const C = $r('.col'), m = $r('.opt.mine').getBoundingClientRect(), low = m.bottom + 12 - $r('.foot2').getBoundingClientRect().top, d = GNTView.split() ? m.top - t0 : low > 0 ? Math.min(low, m.top - $r('.study').getBoundingClientRect().bottom - 10) : 0, y = scrollY + d, more = y - (document.documentElement.scrollHeight - innerHeight);   // as in the quizzes (engine.js place()): in one column the question stays while the whole answer can be seen, side by side the option stays under the pointer
    if (Math.abs(d) >= .5) { if (more > 0) C.style.minHeight = (C.getBoundingClientRect().height + more + 2) / X().zoom() + 'px'; window.scrollTo({ top: y, behavior: 'instant' }); }
    foot(); GNTLater.after(() => { GNTDay.touch(); save(); touch(1); $r('.sr').textContent = isOk(x, k) ? 'Correct.' : 'Not right. The answer is ' + (x.acc ? x.acc : [x.a]).map(j => GNTOpt.text(x, j, 1)).join(' or ') + '.'; });
  }
  // what an answer or a flag changes around the question
  function touch(low) { head(); const m = $r('.side .map'), e = empties().length; if (m) { m.querySelector('p').lastChild.data = e ? e + ' to go' : 'All answered'; m.querySelector('.sqs').children[st.i].outerHTML = squares([st.i]); } if (!low) foot(); }
  const act = {
    next: fwd, back() { go(st.i - 1); }, on() { go(st.i); }, finish() { submit(false); }, map() { const o = !root.classList.contains('ropen'); if (!o) return shut(); $r('.drop>div').innerHTML = map(); root.classList.add('ropen'); $r('.count').setAttribute('aria-expanded', 'true'); const m = $r('.drop .map'), c = m && m.querySelector('.now'); if (c) m.scrollTop = Math.max(0, c.offsetTop - m.clientHeight / 2); },   // the map opens at the question you are on
    flag() { const x = st.items[st.i]; x.flag = !x.flag; const on = root.contains(document.activeElement) && document.activeElement.closest('[data-a=flag]'); touch(); save(); if (on) $r('[data-a=flag]').focus({ preventScroll: true }); },
    async inst() { const s0 = st; if (!(await window.ask('Show answers as you go?', 'The answers you’ve picked show now and the timer becomes a stopwatch. This mock can’t switch back.', [['Show them', 1, 'go'], ['Not now', null, 'no']])) || st !== s0 || st.phase === 'done') return; toInstant(st); lastT = Date.now(); draw(false); },
    /* Stop here: ends the mock now. Only what was answered is marked and counts as seen; the rest stays new for the next mock. */
    async stop() {
      shut(); const s0 = st, n = answered(), N = st.items.length;
      const v = await window.ask(n ? 'Stop at ' + n + ' of ' + N + '?' : 'Close this mock?', n ? 'Only ' + (n === 1 ? 'the one' : 'the ' + n) + ' you answered ' + (n === 1 ? 'is' : 'are') + ' marked. The rest stay new for your next mock.' : 'You haven’t answered anything yet, so nothing is counted.', [[n ? 'See my result' : 'Close it', 1, 'go'], ['Keep going', null, 'no']]);
      if (!v || st !== s0 || st.phase === 'done') return;
      if (!n) { clearInterval(tick); try { localStorage.removeItem(K_CUR); } catch (e) { } st = null; location.hash = '#/mock'; return; }
      st.of = N; st.items = st.items.filter(q => q.pick !== null); st.i = 0; submit(false); }
  };
  // keys, as in the quizzes: A-D or 1-4 pick an option (the same key again clears it in an exam); Space/Enter go on once
  // answered; right/left arrows move (right on the last question opens the review); F flags
  document.addEventListener('keydown', e => {
    if (!st || !root || !document.body.contains(root) || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
    if (e.key === 'Escape') return shut(); if (st.phase !== 'run') return;
    GNTLater.flush(); const x = st.items[st.i], k = e.key.toLowerCase();
    const on = (k === ' ' || k === 'enter') && e.target.closest && e.target.closest('button,a,summary'); if (on && !on.matches('.opt.sel')) return;   // on a button, these keys press that button
    const idx = GNTOpt.at(x, k);
    if (idx >= 0 && idx < x.o.length) { e.preventDefault(); choose(idx); }
    else if ((k === ' ' || k === 'enter') && x.pick !== null) { e.preventDefault(); fwd(); }
    else if (k === 'arrowright') { e.preventDefault(); fwd(); }
    else if (k === 'arrowleft') { e.preventDefault(); go(st.i - 1); }
    else if (k === 'f') { e.preventDefault(); act.flag(); }
  });
  function showTime() { const el = document.getElementById('mtimer'); if (!el || !st) return; const s = st.instant ? (st.elapsed || 0) / 1000 : (st.deadline - Date.now()) / 1000; el.lastChild.textContent = X().clock(s); el.title = st.instant ? 'Time taken' : 'Time left'; el.closest('.study').classList.toggle('low', !st.instant && s < 300); }
  let lastT = 0;
  function startTick() {
    clearInterval(tick); lastT = Date.now();
    tick = setInterval(() => {
      if (!st || st.phase === 'done' || !document.body.contains(root)) { clearInterval(tick); return; }
      if (st.instant) { // stopwatch: only time spent with the mock open on screen
        const now = Date.now(), dt = now - lastT; lastT = now;
        if (document.visibilityState !== 'hidden') st.elapsed = (st.elapsed || 0) + Math.min(dt, 3000);
        showTime(); if (Math.round(st.elapsed / 1000) % 10 === 0) save();
        return;
      }
      showTime(); if (st.deadline - Date.now() <= 0) { clearInterval(tick); submit(true); }
    }, 1000);
  }
  const cls = k => { const q = st.items[k]; return q.pick === null ? '' : st.instant ? isOk(q, q.pick) ? ' ok' : ' no' : ' a'; };
  const squares = L => L.map(k => { const q = st.items[k], c = cls(k); return '<button type="button" class="sq' + c + (k === st.i && st.phase === 'run' ? ' now' : '') + '" data-go="' + k + '" aria-label="Question ' + (k + 1) + ({ '': ', not answered', ' ok': ', right', ' no': ', wrong', ' a': ', answered' })[c] + (q.flag ? ', flagged' : '') + '">' + (k + 1) + (q.flag ? '<span class="fl">' + gi('flag', 12) + '</span>' : '') + '</button>'; }).join('');
  const map = () => { const e = empties().length; return '<div class="map"><p><b>All questions</b>' + (e ? e + ' to go' : 'All answered') + '</p><div class="sqs">' + squares(st.items.map((q, k) => k)) + '</div><div class="key">' + (st.instant ? '<span><i class="sq ok"></i>Right</span><span><i class="sq no"></i>Wrong</span>' : '<span><i class="sq a"></i>Answered</span>') + '<span><i class="sq"></i>Not yet</span><span>' + gi('flag', 15) + 'Flagged</span></div></div>'; };
  function head() {
    const n = st.items.length, d = answered(), f = flagged().length, r = st.items.filter(q => q.pick !== null && isOk(q, q.pick)).length, check = st.phase === 'check', b = $r('.count'); showTime();
    $r('.sub1').textContent = (st.instant ? r + ' of ' + d + ' right' : d + ' answered') + (f ? ' · ' + f + ' flagged' : ''); b.innerHTML = (st.i + 1) + ' / ' + n + gi('down', 16); b.setAttribute('aria-label', 'Question ' + (st.i + 1) + ' of ' + n + '. Show all questions'); b.style.display = check ? 'none' : '';
    $r('.pg i i').style.width = 100 * d / n + '%'; if (check) $r('.drop>div').innerHTML = ''; else if (root.classList.contains('ropen')) $r('.drop>div').innerHTML = map(); $r('.study').classList.toggle('run1', !check);
  }
  // what is known about a question, above it: from the Gift (and, once it is answered, which exams), stressed or not
  const stressed = q => !!q.stressed || !q.gift && q.p === 1, notThis = '<span class="chip">Not in this year’s lectures</span>';
  const tagsOf = (q, where, sz) => (q.gift ? X().giftChip(q.gift.n, where && q.gift.where, sz) : '') + (stressed(q) ? X().stressChip(sz) : '') + (q.giftonly ? notThis : '');
  // an answered option explains itself: the right one holds the explanation, a wrong one the reason it is wrong
  function why(q, k) {
    const o = q.o[k], ok = isOk(q, k), mine = k === q.pick, main = isOk(q, q.pick) ? q.pick : q.acc ? q.acc[0] : q.a; let t = ok ? (k === main ? q.e : '') : (q.w && q.w[o]) || '';
    if (!ok && t.slice(0, o.length + 1).toLowerCase() === o.toLowerCase() + ':') t = t.slice(o.length + 1).trim();
    return { ok, mine, t: t || '', lab: ok ? mine ? 'Correct' : isOk(q, q.pick) ? 'Also accepted' : 'Correct answer' : mine ? 'Your answer' : '', key: ok && k === main && q.keydiff ? 'The Gift’s answer key differs; this answer follows this year’s lecture.' : '' };
  }
  function option(q, k, h) {
    const L = GNTOpt.tag(q, k); if (!(st.instant && q.pick !== null)) return '<button type="button" class="opt' + (q.pick === k ? ' sel' : '') + '" data-k="' + k + '" aria-pressed="' + (q.pick === k) + '"><span class="l">' + L + '</span><span class="t">' + esc(GNTOpt.text(q, k)) + '</span></button>';
    const w = why(q, k); return '<div class="opt done ' + (w.ok ? 'ok' : w.mine ? 'no' : 'oth') + (w.mine ? ' mine' : '') + '"' + (h && !w.ok && !w.mine ? ' style="min-height:' + h + 'px"' : '') + '><span class="l">' + (w.ok ? gi('check', 18) : w.mine ? gi('close', 18) : L) + '</span><div class="t">' + (w.lab ? '<em>' + w.lab + (w.ok || !w.mine ? '' : ' · the right one is ' + esc(GNTOpt.name(q, q.acc ? q.acc[0] : q.a))) + '</em>' : '') + '<b>' + esc(GNTOpt.text(q, k, 1)) + '</b>' + (w.t ? '<span class="why">' + esc(w.t) + '</span>' : '') + (w.key ? '<span class="why kd">' + w.key + '</span>' : '') + '</div></div>';
  }
  function ansr(q) {
    const nt = st.instant && q.pick !== null ? X().notesAt(q) : null, H = OH && OH.q === q && OH.H;
    return '<div class="opts" role="group" aria-label="Options">' + q.o.map((t, k) => option(q, k, H && H[k])).join('') + '</div>' + (st.instant && q.pick !== null && q.gift && q.gift.where ? '<p class="wh">' + gi('gift', 16) + '<span>In the Gift: ' + esc(q.gift.where) + '</span></p>' : '') + (nt ? '<a class="note" href="' + esc(nt.href) + '"' + (nt.out ? ' target="_blank" rel="noopener"' : '') + '>' + gi('notes', 22) + '<span>Read this in the notes<small>' + esc(nt.sec) + '</small></span>' + gi('next', 19) + '</a>' : '');
  }
  function drawRun(anim) {
    const q = st.items[st.i]; if (!OH || OH.q !== q) { OH = null; $r('.col').style.minHeight = ''; } head();
    $r('.col').innerHTML = '<article class="q ' + (anim || '') + '"><div class="side"><div class="tags">' + X().subj(q.subject) + tagsOf(q) + '</div><h1 class="stem' + (q.q.length > 170 ? ' long' : '') + '">' + X().stem(q.q) + '</h1><div class="figx"></div>' + map() + '</div><div><div class="ansr">' + ansr(q) + '</div>' + (st.instant ? '' : '<button type="button" class="sw1" data-a="inst">' + gi('eye', 19) + 'Show answers as I go from now on</button>') + '</div></article>';
    const f = window.GNTFig && GNTFig.el(q.id), b = $r('.figx'); if (f) b.appendChild(f); else b.remove(); foot();
  }
  function foot() {
    const f = $r('.foot2>div'), check = st.phase === 'check'; $r('.foot2').classList.toggle('end', check);
    if (check) { const e = empties(); f.innerHTML = e.length ? '<button type="button" class="btn quiet" data-a="finish">Finish without ' + (e.length === 1 ? 'it' : 'them') + '</button><button type="button" class="btn main" data-go="' + e[0] + '">' + (e.length === 1 ? 'Answer question ' + (e[0] + 1) : 'Answer them') + '</button>' : '<button type="button" class="btn quiet" data-a="on">Keep working</button><button type="button" class="btn main" data-a="finish">Finish the mock</button>'; return; }
    const q = st.items[st.i], last = st.i === st.items.length - 1; f.innerHTML = '<button type="button" class="ib" data-a="back"' + (st.i ? '' : ' disabled') + '>' + gi('back', 22) + '<span>Back</span></button><button type="button" class="ib' + (q.flag ? ' on' : '') + '" data-a="flag" aria-pressed="' + !!q.flag + '">' + gi('flag', 22) + '<span>' + (q.flag ? 'Flagged' : 'Flag') + '</span></button><div class="keys" aria-hidden="true"><span><kbd>A</kbd>to <kbd style="margin-left:5px">D</kbd>answer</span><span><kbd>F</kbd>flag</span><span><kbd>Enter</kbd>next</span></div><button type="button" class="btn ' + (q.pick === null ? 'quiet' : 'main') + '" data-a="next">' + (last ? st.instant ? 'Finish' : 'Review and finish' : 'Next') + gi('next', 19) + '</button>';
  }
  function drawCheck() {
    OH = null; $r('.col').style.minHeight = ''; head(); const n = st.items.length, e = empties(), f = flagged(), m = st.instant ? 0 : Math.floor((st.deadline - Date.now()) / 60000), one = e.length === 1;
    $r('.col').innerHTML = '<div class="chk in-r"><section class="card cke"><h1>' + (e.length ? one ? 'One question still has no answer' : e.length + ' questions still have no answer' : 'All answered. Ready to finish?') + '</h1><p class="say">' + (e.length ? (one ? 'It counts' : 'They count') + ' as wrong.' : st.instant ? 'Your result comes next.' : 'You can still change your answers.') + (m > 0 ? ' You have ' + m + ' min left.' : '') + '</p>'
      + (e.length && e.length <= 24 ? '<div class="nums">' + squares(e) + '</div>' : '') + (f.length && !e.length ? '<h2>Look once more at your flagged ones?</h2><div class="nums">' + squares(f.slice(0, 24)) + '</div>' : '') + '<div class="mets"><div class="m1"><b>' + (n - e.length) + '</b><span>answered</span></div><div class="' + (e.length ? 'm2' : 'm0') + '"><b>' + e.length + '</b><span>not answered</span></div><div class="' + (f.length ? 'm3' : 'm0') + '"><b>' + f.length + '</b><span>flagged</span></div></div></section>' + map() + '</div>'; foot();
  }
  const wait = (t, busy) => '<header class="study"><div class="in"><a class="bk" href="#/mock" aria-label="Back to Exams">' + gi('back', 24) + '</a><div class="tx"><b>MCQ mock</b><span>' + t + '</span></div></div></header><div class="col">' + (busy ? '<div class="wait4" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>' : '') + '</div>';
  function submit(timeUp) {
    GNTLater.flush();
    clearInterval(tick);
    const used = st.instant ? (st.elapsed || 0) : Math.min(Date.now(), st.deadline) - st.startedAt;
    const right = st.items.filter(q => isOk(q, q.pick)).length, n = st.items.length;
    st.result = { right, n, pct: Math.round(100 * right / n), used, timeUp: !!timeUp, at: Date.now() };
    st.phase = 'done'; st.filter = 'wrong'; shut();
    if (!st.redo) [K_SEEN].concat(Object.keys(MODES).map(ownSeen).filter(k => (ls(k, null) || {})._reset)).forEach(k => { const seen = ls(k, {}); st.items.forEach(q => { seen[q.id] = (seen[q.id] || 0) + 1; }); lsSet(k, seen); }); // a redo uses no new questions
    const hist = ls(K_HIST, []);
    // of: a mock stopped early, out of how many
    // q: one row per question [id, lecture slug, picked option in its original order (-1 none, -2 not known), flagged, right]
    hist.unshift({ at: st.result.at, right, n, pct: st.result.pct, mins: Math.round(used / 60000), secs: Math.round(used / 1000), practice: !!st.instant, redo: !!st.redo, ids: st.items.map(q => q.id), chg: 1, ...(st.fn ? { fn: 1 } : {}), ...(st.of ? { of: st.of } : {}), ...(st.mode && st.mode !== 'all' && st.mode !== 'p1' ? { md: st.mode } : {}),
      q: st.items.map(q => [q.id, q.slug, q.pick === null ? -1 : q.oi ? q.oi[q.pick] : -2, q.flag ? 1 : 0, isOk(q, q.pick) ? 1 : 0]) });
    lsSet(K_HIST, hist.slice(0, 50));
    if (hooks.onMistakes) {
      // wrong -> My mistakes; flagged (right, wrong or not answered) -> Unsure, until they say they knew it;
      // right and not flagged -> sure (clears a past mistake); right but flagged keeps a past mistake
      const by = {}; st.items.forEach(q => { const b = by[q.slug] = by[q.slug] || { wrong: [], right: [], uns: [], sure: [] };
        if (q.pick !== null && !isOk(q, q.pick)) { b.wrong.push(q.id); if (q.flag) b.uns.push(q.id); }
        else if (q.flag) b.uns.push(q.id);   // right but flagged: a past mistake stays in My mistakes
        else if (q.pick !== null) { b.right.push(q.id); b.sure.push(q.id); } });
      hooks.onMistakes(by, st.result.at);   // the mock's time is stamped on each change, so deleting it can undo them
    }
    if (window.GNTRev) GNTRev.answered(st.items.filter(q => q.pick !== null).map(q => ({ slug: q.slug, id: q.id, k: 'mcq', pick: q.o[q.pick] })), { at: st.result.at }).catch(() => { });   // they count on each lecture's page too
    try { localStorage.removeItem(K_CUR); } catch (e) { }
    lsSet('gntp_mock_last', st);
    if (hooks.onDone) hooks.onDone();   // the page's address moves to the results, so back or reload shows them again
    draw(true);
  }
  // an exam-mode mock becomes a practice one: answers show as you go, the timer becomes a stopwatch of the time used so far
  function toInstant(s) { if (!s || s.instant) return false; const now = Date.now(); s.elapsed = Math.max(0, Math.min(now, s.deadline || now) - s.startedAt); s.instant = true; s.deadline = null; lsSet(K_CUR, s); return true; }
  function keepFlags() {   // write an unflag back to where this mock is kept
    if (!st.result) return;
    const H = ls(K_HIST, []), e = H.find(x => x.at === st.result.at);
    if (e && e.q) { const f = {}; st.items.forEach(q => { f[q.id] = q.flag ? 1 : 0; }); e.q.forEach(r => { if (r[0] in f) r[3] = f[r[0]]; }); lsSet(K_HIST, H); }
    const l = ls('gntp_mock_last', null); if (l && l.result && l.result.at === st.result.at) lsSet('gntp_mock_last', st);
  }
  // a past mock, rebuilt from its saved answers and the lecture files (original option order)
  async function fromEntry(at) {
    const l = lastMock(); if (l && l.result && l.result.at === at) return l;
    const e = hist().find(x => x.at === at); if (!e || !e.q) return null;
    const lecs = await getJSON('lectures.json'), bySlug = {}; lecs.forEach(x => { bySlug[x.slug] = x; });
    const slugs = [...new Set(e.q.map(r => r[1]))], files = {};
    await Promise.all(slugs.map(sl => getJSON('q-' + sl + '.json').then(d => { files[sl] = d; }).catch(() => {})));
    const items = e.q.map(r => { const d = files[r[1]]; const x = d && d.items.find(i => i.id === r[0]); if (!x) return null; const L0 = bySlug[r[1]] || {};
      return { id: x.id, q: x.q, o: x.o.slice(), a: x.a, ...(x.acc ? { acc: x.acc.slice() } : {}), e: x.e, n: x.n, w: x.w || null, gift: x.gift || null, giftonly: !!x.giftonly, own: !!x.own, p: x.p, stressed: !!x.stressed, slug: r[1], subject: L0.subject || d.subject, lecture: L0.lecture || d.lecture, notes: d.notes,
        pick: r[2] >= 0 ? r[2] : null, flag: !!r[3], gone: r[2] === -2, ok: !!r[4] }; }).filter(Boolean);
    return { v: 1, title: e.fn ? 'Final mock' : 'Mock midterm', ...(e.fn ? { fn: 1 } : {}), instant: e.practice, ...(e.of ? { of: e.of } : {}), redo: e.redo, mode: modeOf(e.md), items, phase: 'done', filter: 'wrong', result: { right: e.right, n: e.n, pct: e.pct, used: (e.secs || (e.mins || 0) * 60) * 1000, at: e.at }, past: 1 };
  }
  const missed = q => q.gone ? !q.ok : !isOk(q, q.pick);
  // the kind of a mock, in words; only mocks of one kind are compared (a midterm mock, a redo and one stopped early each stand apart)
  const kindOf = x => (x.of ? 'of' : '') + (x.fn ? '' : 'mid') + (x.practice ? 'pr' : '') + (x.redo ? 'redo' : '') + (/^(gift|focus)$/.test(x.md) ? x.md : ''), KW = { gift: 'Gift only', focus: 'Doctors’ focus' };
  const words = x => [x.fn ? '' : 'midterm', KW[x.md] || '', x.of ? 'stopped early' : x.practice ? 'practice' : '', x.redo ? 'redo' : ''].filter(Boolean);
  function drawResult() {
    const E = X(), R = st.result, N = st.items.length, md = modeOf(st.mode), me = { fn: st.fn, practice: st.instant, redo: st.redo, of: st.of, md }, W = words(me), H = hist();
    const was = st.redo ? H.find(x => x.at === st.redo) : null, miss = st.items.filter(missed), none = miss.filter(q => q.pick === null && !q.gone).length, wrong = miss.length - none;
    const cmp = st.of ? { s: 'You stopped after ' + N + ' questions, so this one isn’t compared with full mocks.', A: [R.pct] } : was ? { s: 'The same questions again. The first time you had ' + was.pct + '%.', A: [was.pct, R.pct] }
      : st.redo ? { s: 'The same questions again.', A: [R.pct] } : E.compare(R.pct, H.filter(x => x.at < R.at && kindOf(x) === kindOf(me)).sort((a, b) => b.at - a.at).map(x => x.pct), md === 'gift' ? 'Gift only mock' : md === 'focus' ? 'Doctors’ focus mock' : st.instant ? 'practice mock' : 'mock');
    const link = c => '<a class="tired" href="#/mistakes/all">' + gi('mistakes', 20) + '<span data-mis="1">Fix all my mistakes' + (c ? ', ' + E.many(c, 'MCQ') : '') + '</span>' + gi('next', 18) + '</a>';
    E.result(root, { back: '#/mock', kd: (R.timeUp ? 'Time’s up · ' : '') + 'Mock' + (W.length ? ', ' + W.join(', ') : '') + ' · ' + E.stamp(R.at), pct: R.pct, got: R.right, of: R.n, stopped: !!st.of, mins: R.used ? R.used / 60000 : 0, cmp,
      Q: st.items.map((q, i) => ({ k: i + 1, s: q.subject, l: String(q.lecture).replace(/\s+/g, ' ').trim(), slug: q.slug, r: missed(q) ? 0 : 1, n: 1, miss: missed(q), none: q.pick === null && !q.gone, f: q.flag ? 1 : 0, t: q.q, q })),
      tags: q => tagsOf(q.q, false, 15),
      body: (x, wide) => { const q = x.q, rd = c => '<span class="rd ' + c + '">' + (c ? gi(c === 'ok' ? 'check' : 'close', 14) : '') + '</span>', fig = window.GNTFig && GNTFig.el(q.id);
        return (wide ? '<p class="full">' + E.stem(q.q) + '</p>' : '') + (fig ? '<div class="figx">' + fig.outerHTML + '</div>' : '') + (q.gift && q.gift.where ? '<p class="wh">' + gi('gift', 16) + '<span>' + esc(q.gift.where) + '</span></p>' : '')
          + q.o.map((o, k) => { const w = why(q, k); return '<div class="op' + (w.ok ? ' ok' : w.mine ? ' no2' : '') + '">' + rd(w.ok ? 'ok' : w.mine ? 'no2' : '') + '<span class="tx">' + (w.lab ? '<b>' + (w.ok && w.mine ? 'Your answer, correct' : w.lab) + '</b>' : '') + esc(GNTOpt.text(q, k, 1)) + (w.t ? '<small' + (w.ok ? ' class="ex1"' : '') + '>' + esc(w.t) + '</small>' : '') + (w.key ? '<small>' + w.key + '</small>' : '') + '</span></div>'; }).join(''); },
      onFlag: x => { x.q.flag = !!x.f; if (x.f) { if (hooks.onFlag) hooks.onFlag(x.q.slug, x.q.id); } else if (hooks.onUnflag) hooks.onUnflag(x.q.slug, x.q.id); keepFlags(); },
      next: miss.length ? { tile: 'eye', t: E.many(miss.length, 'question') + ' to look at again', s: [wrong ? wrong + ' wrong' : '', none ? none + ' not answered' : ''].filter(Boolean).join(', '), btn: 'Review ' + (miss.length === 1 ? 'the one you missed' : 'the ' + miss.length + ' you missed'), link: link(0) }
        : { tile: 'check', t: 'Nothing missed', s: 'Another mock brings new questions', btn: 'Start another mock', act: 'new', link: link(0) },
      act: { new: () => hooks.onNew && hooks.onNew(md, !!st.instant), redo: () => { location.hash = '#/mock/redo/' + R.at; } },
      foot: '<button type="button" class="btn" data-r="new">Start another mock</button>' + (redoIds(R.at) && !api.current() ? '<button type="button" class="btn quiet" data-r="redo">Redo this one</button>' : '') + '<a class="btn quiet" href="#/mock">Back to Exams</a>',
      share: { kind: 'mock', at: R.at, right: R.right, of: R.n, unit: 'question', pct: R.pct, mins: R.used ? R.used / 60000 : 0, items: st.items.map(q => [q.subject, !missed(q)]) } });
    if (hooks.mistakes) hooks.mistakes().then(n => { const e = root.querySelector('[data-mis]'); if (!e) return; if (n) e.textContent = 'Fix all my mistakes, ' + E.many(n, 'MCQ'); else e.closest('.tired').remove(); }).catch(() => { });
  }

  const api = {
    stats: poolStats, conf, _pool: async m => loadPool(await getJSON('mock.json'), m || 'all'), _build: build,
    modes: MODES,
    isOk,
    subject: { slugify, lectures: subjectLectures, pick: subjectPick, stats: subjectStats, week: subjectWeek, weekPick, items: subjectItems, seen: subjectSeen, units: subjectUnits },
    current: () => { const c = ls(K_CUR, null); return c && c.v === 1 && c.phase !== 'done' ? c : null; },
    history: hist,
    last: lastMock,
    rawLast: () => ls('gntp_mock_last', null),
    isDeleted: at => hidden(hdel(), at),
    hasDetail: at => { const l = lastMock(); return !!(l && l.result && l.result.at === at) || !!(hist().find(x => x.at === at) || {}).q; },
    async reviewAt(r, hk, at) { const s2 = await fromEntry(at); if (!s2) return false; root = typeof r === 'function' ? r() : r; hooks = hk || {}; st = s2; draw(true); return true; },
    deleteMock(at) { if (window.GNTRev) GNTRev.takeBack(at); const D = hdel(); D.x = Object.assign({}, D.x, { [at]: Date.now() }); D.at = Date.now(); lsSet(K_HDEL, D); lsSet(K_HIST, (ls(K_HIST, []) || []).filter(x => x.at !== at)); },
    clearHistory() { if (window.GNTRev) (ls(K_HIST, []) || []).forEach(x => GNTRev.takeBack(x.at)); const D = hdel(), now = Date.now(); D.c = now; D.at = now; lsSet(K_HDEL, D); lsSet(K_HIST, []); },
    // every past mock's answers (for the performance page); older mocks without them are counted apart
    detail() { const out = [], l = lastMock(); let old = 0;
      hist().forEach(e => { if (e.q) out.push(e.q.map(r => ({ id: r[0], slug: r[1], ok: !!r[4], flag: !!r[3], answered: r[2] !== -1 })));
        else if (l && l.result && l.result.at === e.at) out.push(l.items.map(q => ({ id: q.id, slug: q.slug, ok: isOk(q, q.pick), flag: !!q.flag, answered: q.pick !== null })));
        else old++; });
      return { mocks: out, old }; },
    async start(r, hk, fresh, opt) {
      root = r; hooks = hk || {};
      st = fresh ? null : this.current();
      if (!st) { root.innerHTML = wait('Building your mock…', 1); st = await build(opt); }
      if (!st.items.length) { root.innerHTML = wait('Couldn’t find the questions of that mock.'); return; }
      if (st.deadline && Date.now() >= st.deadline) { submit(true); return; }
      draw(true); startTick();
    },
    review(r, hk) { root = r; hooks = hk || {}; st = this.last(); if (!st) return false; draw(true); return true; },
    abandon() { try { localStorage.removeItem(K_CUR); } catch (e) { } },
    toInstant() { const c = this.current(); if (!c || c.instant || (c.deadline && Date.now() >= c.deadline)) return false; return toInstant(c); },
    canRedo: at => !!redoIds(at),
    // start one mode over: it forgets which questions were seen in mocks (the other modes and the scores are kept). The _reset time lets the
    // account backup tell a reset apart from an older copy that still has the old counts.
    resetSeen(mode) { lsSet(ownSeen(modeOf(mode)), { _reset: Date.now() }); },
    kindOf, words
  };
  return api;
})();

/* What the exam pages share (Exams, a running mock, SAQs, results): the ring, the words for a score, the comparison with earlier ones and the
   gut line that carries the scores. The dashed line in it is the student's own target (target.js); someone without one has no line. */
window.GNTEx = (function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const word = p => p >= 75 ? 'Strong' : p >= 50 ? 'Getting there' : 'Needs work', lvl = p => p >= 75 ? 'hi' : p >= 50 ? 'mid' : 'lo';
  const dur = m => { m = Math.max(1, Math.round(m)); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + String(m % 60).padStart(2, '0') + ' min' : ''); };
  const num = n => String(n).replace(/\B(?=(\d{3})+$)/g, ','), fm = n => String(Math.round(n * 100) / 100).replace(/^0\.5$/, '½').replace(/\.5$/, '½'), many = (n, w) => num(n) + ' ' + w + (n === 1 ? '' : 's');
  const clock = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0'); };
  const day = t => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), stamp = t => day(t) + ', ' + new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const parts = t => esc(t).replace(/\s+(?=\([b-f]\) )/g, '<br>');   // (a) (b) (c): each on its own line
  const stem = t => { const m = /^([\s\S]*\S)\s+—\s+([^—]+)$/.exec(t); return m ? esc(m[1]) + '<br><span class="k">' + esc(m[2]) + '</span>' : esc(t); }, plain = t => String(t).replace(/([.:?])?\s+—\s+([^—]+)$/, (m, p, x) => (p === '?' ? '? ' : ': ') + x);   // "Match each fold with what it joins. — Greater omentum"
  const ring = (p, t, c) => '<span class="ring ' + (c || '') + '"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="43"/>' + (p > 0 ? '<circle class="fi" cx="50" cy="50" r="43" pathLength="100" stroke-dasharray="' + Math.min(100, p) + ' 100"/>' : '') + '</svg><span class="in3">' + t + '</span></span>';
  const goal = () => window.GNTTarget ? GNTTarget.get() || 0 : 0, calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  // E: the percents of the earlier ones of the same kind, the newest first; the average is up to five of them
  function compare(pct, E, noun) {
    if (!E.length) return { s: 'Your first ' + noun + '. From the next one on, you see here if you’re going up.', A: [pct] };
    const last = pct - E[0], L = E.slice(0, 5), avg = pct - Math.round(L.reduce((a, b) => a + b, 0) / L.length);
    const w = (d, to, pts) => d ? Math.abs(d) + (pts ? ' point' + (Math.abs(d) === 1 ? '' : 's') : '') + (d > 0 ? ' above ' : ' below ') + to : (pts ? 'Level with ' : 'level with ') + to;
    return { s: (E.length === 1 ? w(last, 'last time', 1) : w(avg, 'your average', 1) + ', ' + w(last, 'last time')) + '.', A: L.slice().reverse().concat(pct) };
  }
  /* The score line: the gut from Home, one bead for each score, as high as the score. The newest one is the big bite in the wide part; the empty part after it is what comes next.
     o: W, H, x0 and x1 (first and last bead), top and bot (heights of the best and the lowest), pipe, wall, r, R, col, lab (label size) */
  const ramp = (x, a, b) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  function scoreGut(A, o) {
    const PASS = goal(), n = A.length, L0 = Math.min(PASS ? PASS - 6 : 100, ...A) - 2, H0 = Math.max(PASS ? Math.min(100, PASS + 8) : 0, ...A) + 1, gap = PASS ? 0 : Math.max(0, 22 - (H0 - L0)) / 2, lo = L0 - gap, hi = H0 + gap, y = p => o.bot - (p - lo) / (hi - lo) * (o.bot - o.top);
    const x = i => n === 1 ? o.x1 : o.x0 + i * (o.x1 - o.x0) / (n - 1), X = x(n - 1), Y = y(A[n - 1]), big = o.R + (o.pipe - o.r) * .75 + 1, g = n > 1 ? Math.min((o.x1 - o.x0) / (n - 1) * .5, big * 1.9) : big * 1.9;
    // a smooth line through the scores, sampled closely, so that the wide part is always the same shape
    const ys = A.map(y), sl = i => i <= 0 ? (n > 1 ? (ys[1] - ys[0]) * .5 : 0) : i >= n - 1 ? 0 : (ys[i + 1] - ys[i - 1]) / 2, xe = X + g, d0 = (o.x1 - o.x0) / Math.max(1, n - 1);
    const fy = q => { if (q >= X) return Y + Math.sin((q - X) / o.col * .32) * o.H * .018 * ramp(q, X, X + o.col * 3); if (n === 1) return Y + o.pipe * .5 * ramp(X - q, 0, o.W * .5); if (q <= x(0)) return ys[0] - sl(0) * Math.max(-1, (q - x(0)) / d0) * -1 * .6; const i = Math.min(n - 2, Math.floor((q - x(0)) / d0)), u = (q - x(i)) / d0, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * ys[i] + (u3 - 2 * u2 + u) * sl(i) + (3 * u2 - 2 * u3) * ys[i + 1] + (u3 - u2) * sl(i + 1); };
    const fw = q => o.pipe + (big - o.pipe) * Math.exp(-Math.pow((q - X) / (big * .95), 2)) + (o.col - o.pipe) * ramp(q, xe, xe + o.col * 3), pts = []; for (let q = -o.pipe * 3; q < o.W + o.col * 3; q += big * .45) pts.push([q, fy(q), fw(q)]);
    const t = tract(pts, Math.max(1.5, o.W / 300)), per = o.col * 1.72, amp = o.col * .27, d = t.outline(0, (p, l) => { const k = ramp(p[0], xe + o.col, xe + o.col * 3); return k ? k * (Math.pow(Math.abs(Math.sin(l / per * Math.PI)), .75) * amp - amp * .5) : 0; });
    let rest = '', s = 0; while (s < t.L && t.at(s)[0] < xe + o.pipe * .5) s += 2; for (; s < t.L; s += o.pipe * 2.6) { const q = t.at(s); if (q[0] > o.W + o.r) break; rest += '<circle class="o" cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="' + (o.r * .5).toFixed(1) + '"/>'; }
    const py = y(PASS), right = Y < py - big && ys[0] <= py + o.pipe + o.wall, at = A.map((p, i) => [x(i), y(p)]), ly = i => at[i][1] + (i === n - 1 ? big : o.pipe) + o.wall + o.lab * 1.12;
    let mark = ''; if (PASS) { let pd = '', q0 = 0; if (n > 1) at.forEach((c, i) => { if (Math.abs(ly(i) - o.lab * .36 - py) < o.lab * .95) { pd += 'M' + q0 + ' ' + py.toFixed(1) + 'H' + (c[0] - o.lab * 1.15).toFixed(1); q0 = (c[0] + o.lab * 1.15).toFixed(1); } }); pd += 'M' + q0 + ' ' + py.toFixed(1) + 'H' + o.W; mark = GNTTarget.line({ y: py, x: right ? o.px1 : o.x0 - o.r, W: o.W, lab: o.lab, right, below: right || ys[0] < py, d: pd }); }
    const cut = mark.indexOf('<g'), line = cut < 0 ? '' : mark.slice(0, cut), lab = cut < 0 ? '' : mark.slice(cut);   // the line lies under the tube, its words above it
    return { t, Y, X, svg: '<svg class="sg" width="' + o.W + '" height="' + o.H + '" viewBox="0 0 ' + o.W + ' ' + o.H + '" role="group" aria-label="' + (n > 1 ? 'Your last ' + n + ' scores: ' + A.join(', ') + ' percent. ' : 'Your score: ' + A[0] + ' percent. ') + (PASS ? 'My target is ' + PASS + ' percent.' : '') + '">' + line + '<path class="w" d="' + d + '" stroke-width="' + o.wall * 2 + '"/><path class="l" d="' + d + '"/>' + rest
      + at.map(([a, b], i) => '<circle class="' + (i === n - 1 ? 'now' : 'was') + '" cx="' + a.toFixed(1) + '" cy="' + b.toFixed(1) + '" r="' + (i === n - 1 ? o.R : o.r) + '"/>').join('')
      + (n > 1 ? at.map(([a, b], i) => '<text class="n' + (i === n - 1 ? ' cur' : '') + '" x="' + a.toFixed(1) + '" y="' + ly(i).toFixed(1) + '" font-size="' + (i === n - 1 ? o.lab + 1.5 : o.lab) + '" text-anchor="middle">' + A[i] + '</text>').join('') : '') + lab + '</svg>' };
  }
  // the newest bead runs down the tube to its place (once, 0.45 s)
  function runBead(box, G, n) {
    if (n < 2 || calm()) return; const c = box.querySelector('.now'), W = box.querySelectorAll('.was'), from = +W[W.length - 1].getAttribute('cx'), R = +c.getAttribute('r'), r0 = +W[0].getAttribute('r'); let a = 0, b = 0; while (a < G.t.L && G.t.at(a)[0] < from) a += 1.5; b = a; while (b < G.t.L && G.t.at(b)[0] < G.X) b += 1.5;
    const t0 = performance.now(), f = t => { if (!c.isConnected) return; const k = Math.max(0, Math.min(1, (t - t0) / 450)), e = 1 - Math.pow(1 - k, 3), p = G.t.at(a + (b - a) * e); c.setAttribute('cx', k === 1 ? G.X : p[0]); c.setAttribute('cy', k === 1 ? G.Y : p[1]); c.setAttribute('r', r0 + (R - r0) * e); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f);
  }
  const zoom = () => window.GNTText ? GNTText.scale() || 1 : 1;
  // the score line on the Exams page, drawn again when the window or the target changes
  function line(box, A) {
    const f = () => { if (!box.isConnected) { removeEventListener('resize', f); removeEventListener('target', f); return; } const W = box.clientWidth, d = W > 500; if (!W) return; box.innerHTML = scoreGut(A, { W, H: d ? 158 : 134, x0: d ? 44 : 30, x1: W * (d ? .82 : .78), px1: W - (d ? 22 : 16), top: d ? 34 : 30, bot: d ? 116 : 96, pipe: d ? 10 : 8.4, wall: d ? 3.8 : 3.1, r: d ? 6.6 : 5.4, R: d ? 12 : 10.5, col: d ? 18 : 14, lab: d ? 14 : 13 }).svg; };
    f(); addEventListener('resize', f); addEventListener('target', f);
  }
  const subj = (s, size) => '<span class="sj" style="--h:' + hueS(s) + '">' + bead(s, size || 24) + esc(s) + '</span>', giftChip = (n, wh, sz) => '<span class="chip gift">' + gi('gift', sz || 16) + '<span>Gift' + (n > 1 ? ' ×' + n : '') + (wh ? ' · ' + esc(wh) : '') + '</span></span>', stressChip = sz => '<span class="chip stress">' + gi('stressed', sz || 16) + 'Stressed</span>';
  // the notes at this question's section: the reader on the site for those with an account, else the lecture's Google Doc
  function notesAt(q) {
    if (!q.n || /not covered/i.test(q.n)) return null; let a = null; if (window.GNTX && GNTX.notesLink) { try { a = GNTX.notesLink(q, {}); } catch (e) { a = null; } }
    let p = String(q.n).split(';')[0].trim(); const m = p.match(/^(?:Stressed|What he stressed most,?)\s*#\s*(\d+)/i); p = m ? 'Stressed most, point ' + m[1] : p.replace(/^Comparison tables?,\s*/i, 'Table: ').replace(/\s*\((?:slides?|slide)[^)]*\)/gi, '');
    return a && a.getAttribute('href') ? { href: a.getAttribute('href'), sec: p } : q.notes ? { href: q.notes, sec: p, out: 1 } : null;
  }

  /* The result of a mock, a Quick set or an exam on paper.
     M { saq, back, kd: the small line, pct, got, of, unit, stopped, mins, cmp {s, A}, why: html, single: what the noun is, open {t, x}: the case,
         Q: [{k: number, s, l, slug, r: got, n: worth, miss, none, f: flagged, t: text, q}], tags(q), body(q, wide), foot: html, next(M) -> {tile, t, s, btn, href, link}, onFlag(q), share } */
  function result(root, M) {
    const desk = { get matches() { return GNTView.split(); } }, saq = !!M.saq, Q = M.Q, $r = s => root.querySelector(s), $$r = s => [...root.querySelectorAll(s)];
    const miss = Q.filter(q => q.miss), none = Q.filter(q => q.none).length, wrong = miss.length - none;
    const S = { f: miss.length ? 'm' : 'a', order: [], sel: 0, open: new Set() }, flags = () => Q.filter(q => q.f);
    const sum = f => { const o = {}; Q.forEach(q => { const k = f(q), g = o[k] = o[k] || { s: q.s, l: q.l, slug: q.slug, r: 0, n: 0, m: 0 }; g.r += q.r; g.n += q.n; g.m += q.n - q.r; }); return Object.values(o); };
    const sHref = s => '#/subject/' + slugS(s);
    // worth another look: lectures with 2 or more missed, then the subjects that lost most
    const lect = sum(q => q.slug).filter(g => g.m >= 2).sort((a, b) => b.m - a.m || a.r / a.n - b.r / b.n).slice(0, 3), sub = sum(q => q.s), few = saq || Q.length < 25 ? 0 : 4;
    const more = sub.filter(g => g.m >= 2 && !lect.some(l => l.s === g.s)).sort((a, b) => b.m - a.m).slice(0, 3 - lect.length), lost = g => '<span class="r"><em>' + fm(g.m) + '</em> of ' + fm(g.n) + (saq ? ' marks' : '') + '<br>missed</span>';
    const again = lect.map(g => '<a href="#/' + esc(g.slug) + '">' + beadL(g.slug, g.l, g.s, 40) + '<span class="tx"><b>' + esc(g.l) + '</b><small>Read this lecture again</small></span>' + lost(g) + '</a>').concat(more.map(g => '<a href="' + sHref(g.s) + '">' + bead(g.s, 34) + '<span class="tx"><b>' + esc(g.s) + '</b><small>Practise this subject</small></span>' + lost(g) + '</a>')).join('');
    const dots = g => { let s = ''; const f = Math.floor(g.r), h = g.r % 1; for (let i = 0; i < g.n; i++) s += '<i' + (i < f ? '' : i === f && h ? ' class="half"' : ' class="x"') + '></i>'; return '<span class="dots" aria-hidden="true">' + s + '</span>'; };
    const rank = sub.filter(g => g.n >= few).sort((a, b) => a.r / a.n - b.r / b.n || b.n - a.n), rest = sub.filter(g => g.n < few), N = M.next || {};
    const seg = () => { const A = saq ? [['m', 'Missed', miss.length], ['a', 'All', Q.length]] : [['m', 'Missed', miss.length], ['f', 'Flagged', flags().length], ['a', 'All', Q.length]]; return '<div class="seg tools" role="group" aria-label="Which answers">' + A.map(a => '<button type="button" data-f="' + a[0] + '" aria-pressed="' + (S.f === a[0]) + '">' + a[1] + ' ' + a[2] + '</button>').join('') + '</div>'; };
    const btn = N.href ? '<a class="btn main" href="' + N.href + '">' + N.btn + '</a>' : '<button type="button" class="btn main" data-r="' + (N.act || 'rv') + '">' + N.btn + '</button>';
    root.innerHTML = '<header class="study" id="study"><div class="in"><a class="bk" href="' + M.back + '" aria-label="Back to Exams">' + gi('back', 22) + '</a><div class="tx"><b>Your result</b><span>' + esc(M.kd) + '</span></div>' + (window.GNTShare && M.share ? '<button type="button" class="pill" data-r="share">' + gi('out', 18) + '<span>Share<span class="sm"> my result</span></span></button>' : '') + '</div></header>'
      + '<div class="pagew"><section class="hero"><div class="wrap"><div class="sc"><h1 aria-label="' + M.pct + ' percent">' + ring(M.pct, '<span>' + M.pct + '<i>%</i></span>', 'go l-' + lvl(M.pct) + (M.pct > 99 ? ' c100' : '')) + '</h1><p><b>' + word(M.pct) + '</b><span>' + fm(M.got) + ' of ' + M.of + (saq ? ' marks' : '') + (M.stopped ? ' answered,' : '') + (M.mins ? ' in ' + dur(M.mins) : '') + '</span>' + (window.GNTTarget ? GNTTarget.pill(M.pct) : '') + '</p></div><p class="cmp">' + esc(M.cmp.s) + '</p></div><div class="gut"></div></section>'
      + '<div class="nextbox"><div class="wrap"><section class="card next"><div class="hd"><span>What to do next</span></div><div class="nx"><div class="head">' + tile(N.tile) + '<div class="tx"><b>' + N.t + '</b><span>' + N.s + '</span></div></div>' + btn + '</div>' + (N.link || '') + '</section></div></div>'
      + '<div class="wrap rmain">' + (M.why || '') + (again ? '<div class="secrow"><h2>Worth another look</h2></div><section class="rows again">' + again + '</section>' : '')
      + '<div class="secrow"><h2>By subject</h2><span class="few" style="margin:0">' + (saq ? 'One bead for each mark' : 'One bead for each question') + '</span></div><section class="card bys">' + rank.map(g => '<a href="' + sHref(g.s) + '" style="--h:' + hueS(g.s) + '">' + bead(g.s, 34) + '<span class="tx"><span class="t">' + esc(g.s) + '<span><em>' + fm(g.r) + '</em> of ' + fm(g.n) + '</span></span>' + dots(g) + '</span></a>').join('') + '</section>' + (rest.length ? '<p class="few">Too few to judge: ' + rest.map(g => esc(g.s) + ' ' + fm(g.r) + ' of ' + g.n).join(', ') + '.</p>' : '')
      + '<div class="secrow" data-ans="1"><h2>Your answers</h2>' + GNTView.html() + (desk.matches ? seg() : '<button type="button" class="lnk" data-r="oa">Open all</button>') + '</div>' + (M.open ? '<section class="card case"><b>' + esc(M.open.t) + '</b><p>' + esc(M.open.x) + '</p></section>' : '') + (desk.matches ? '' : seg()) + '<p class="few wt"></p><div class="ans"><div class="rlist"></div><section class="card pane" aria-live="polite"></section></div>'
      + '<div class="end">' + M.foot + '</div><footer class="foot"><span class="by">' + markSvg() + 'GNT Prep, by Hamad Almuzaini 446</span>' + (saq ? '<span>Marks and points are our estimate, not the official marking.</span>' : '') + '</footer></div></div>';
    // the score line, drawn as wide as the window; beside the words the tube stays below them, also when the scores went down
    const A = M.cmp.A, gut = $r('.gut'), hero = $r('.hero'); let lw = 0;
    const draw = first => { const z = zoom(), W = document.documentElement.clientWidth / z, big = innerWidth >= 1000, mid = innerWidth >= 700, w = Math.min(1232, W), L = (W - w) / 2, o = big ? { W, H: 224, x0: L + 46, x1: L + w - 28 - 384 - 74, px1: W - 24, top: 46, bot: 164, pipe: 15, wall: 6, r: 9.6, R: 18, col: 29, lab: 15 }
        : mid ? { W, H: 176, x0: 60, x1: W * .78, px1: W - 24, top: 42, bot: 120, pipe: 12, wall: 4.6, r: 7.6, R: 14, col: 22, lab: 14 } : { W, H: 146, x0: W < 350 ? 24 : 28, x1: W * .775, px1: W - 16, top: 32, bot: 103, pipe: 8.6, wall: 3.2, r: 5.6, R: 11, col: 15, lab: 13 };
      if (A.length === 1) o.x1 = big ? L + w * .34 : W * .42; let G = scoreGut(A, o); gut.innerHTML = G.svg; hero.style.height = ''; $r('.cmp').style.left = big ? L + 28 + 'px' : '';
      if (mid) { const r = document.createRange(), box = e => { const b = e.getBoundingClientRect(); return { left: b.left / z, right: b.right / z, top: b.top / z, bottom: b.bottom / z }; }; r.selectNodeContents($r('.cmp')); const t = box(r), k = box($r('.sc .ring'));
        for (let d = 0; d <= 136; d += 8) { if (d) { o.top += 8; o.bot += 5; o.H += 5; G = scoreGut(A, o); gut.innerHTML = G.svg; if (big) hero.style.height = 440 + d * .625 + 'px'; } const y0 = box(gut).top; if (d >= (A.length === 1 && big ? 24 : 0) && G.t.P.every(q => { const e = y0 + q[1] - q[2] - o.wall; return (q[0] > t.right + 26 || e > t.bottom + 7) && (q[0] > k.right + 16 || q[0] < k.left - 16 || e > k.bottom + 9); })) break; } }
      if (first) runBead(gut, G, A.length); lw = innerWidth; };
    draw(1); if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(() => { if (root.isConnected) draw(); });
    const alive = () => root.isConnected && $r('.gut') === gut, off = () => { removeEventListener('resize', rs); removeEventListener('target', tg); removeEventListener('scroll', sc); GNTView.wide.removeEventListener('change', re); removeEventListener('view', re); }, rs = () => { if (!alive()) return off(); if (innerWidth !== lw) draw(); }, tg = () => { if (!alive()) return off(); draw(); }, sc = () => { if (!alive()) return off(); $r('.study').classList.toggle('on', scrollY > 24); }, re = () => { if (!alive()) return off(); off(); const a = $r('.ans').getBoundingClientRect().top, f = S.f; result(root, M); if (f !== 'm') { const b = $r('[data-f=' + f + ']'); if (b) b.click(); } scrollTo({ top: scrollY + $r('.ans').getBoundingClientRect().top - a, behavior: 'instant' }); };
    addEventListener('resize', rs); addEventListener('target', tg); addEventListener('scroll', sc, { passive: true }); GNTView.wide.addEventListener('change', re); addEventListener('view', re); sc();

    // the answers
    const flagB = q => '<button type="button" class="flb' + (q.f ? ' on' : '') + '" data-flag="' + q.k + '" aria-pressed="' + !!q.f + '">' + gi('flag', 18) + (q.f ? 'Flagged. Tap to unflag' : 'Flag it') + '</button>';
    const body = q => { const nt = saq ? null : notesAt(q.q); return '<div class="body">' + M.body(q, desk.matches) + (M.onFlag ? '<div class="fl2">' + flagB(q) + '</div>' : '') + '<div class="lks">' + (nt ? '<a class="go2" data-nt="' + q.k + '" href="' + esc(nt.href) + '"' + (nt.out ? ' target="_blank" rel="noopener"' : '') + '>' + gi('notes', 20) + '<span>Read this in the notes<small>' + esc(nt.sec) + '</small></span></a>' : '') + '<a class="go2 qt2" href="#/' + esc(q.slug) + '">Open the lecture' + gi('next', 17) + '</a></div></div>'; };
    const cur = () => Q.filter(q => S.f === 'a' || (S.f === 'f' ? q.f : q.miss));
    const no = q => '<span class="no' + (S.f === 'm' ? '' : q.miss ? (q.none ? '' : ' bad') : ' ok') + (saq ? ' mk' : '') + '" aria-label="' + (saq ? fm(q.r) + ' of ' + q.n + ' marks' : 'Question ' + q.k + (q.miss ? q.none ? ', not answered' : ', wrong' : ', right')) + '">' + (saq ? fm(q.r) + '/' + q.n : q.k) + '</span>';
    const meta = q => '<a class="ql" href="#/' + esc(q.slug) + '" aria-label="Open the lecture ' + esc(q.l) + '"><span>' + ((saq || S.f === 'a') && !q.l.startsWith(q.s) ? esc(q.s) + ', ' : '') + esc(q.l).replace(/\S+$/, w => '<span class="nw">' + w + gi('next', 14) + '</span>') + '</span></a><span class="m">' + (q.none ? '<span>Not answered</span>' : '') + M.tags(q) + (q.f ? '<span class="mfl">' + gi('flag', 15) + 'Flagged</span>' : '') + '</span>';
    const row = q => '<div class="q" data-k="' + q.k + '"><button type="button" class="qh" aria-expanded="false">' + no(q) + '<span class="tx"><span class="qt">' + esc(plain(q.t)) + '</span></span><span class="turn">' + gi('down', 18) + '</span></button><div class="qm">' + meta(q) + '</div><div class="fold"><div></div></div></div>';
    const fold = (e, on) => { const f = e.querySelector('.fold'), q = Q[+e.dataset.k - 1]; if (on && !f.firstChild.firstChild) { f.firstChild.innerHTML = body(q); f.offsetHeight; } e.classList.toggle('open', on); e.querySelector('.qh').setAttribute('aria-expanded', on); };
    const pick = k => { const q = Q[k - 1], i = S.order.indexOf(k), pane = $r('.pane'); $$r('.rlist .q').forEach(e => { const on = +e.dataset.k === k; e.classList.toggle('sel', on); e.querySelector('.qh').setAttribute('aria-expanded', on); }); pane.hidden = !q; if (!q) { pane.innerHTML = ''; return; }
      pane.innerHTML = '<div class="ph">' + bead(q.s, 30) + '<span><b>Question ' + q.k + '</b> · <a href="#/' + esc(q.slug) + '">' + esc(q.l) + '</a></span><span class="st"><button type="button" data-st="-1" aria-label="Previous"' + (i ? '' : ' disabled') + '>' + gi('back', 20) + '</button><button type="button" data-st="1" aria-label="Next"' + (i < S.order.length - 1 ? '' : ' disabled') + '>' + gi('next', 20) + '</button></span></div>' + body(q); pane.scrollTop = 0; S.sel = k; };
    const list = () => { const L = cur(), g = {}; L.forEach(q => (g[q.s] = g[q.s] || []).push(q));
      $r('.rlist').innerHTML = !L.length ? '<div class="card none">' + (S.f === 'f' ? 'Nothing flagged in this mock.' : 'Nothing missed.') + '</div>' : saq || S.f === 'a' ? '<div class="card qs">' + L.map(row).join('') + '</div>' : Object.keys(g).sort((a, b) => g[b].length - g[a].length).map(s => '<div class="gq">' + bead(s, 26) + '<span>' + esc(s) + '</span><span>' + g[s].length + (S.f === 'm' ? ' missed' : ' flagged') + '</span></div><div class="card qs">' + g[s].map(row).join('') + '</div>').join('');
      S.order = $$r('.rlist .q').map(e => +e.dataset.k); const w = saq ? S.f === 'm' && miss.length ? 'What you missed comes back in Quick after 1, 3 and 7 days.' : '' : S.f === 'm' ? [wrong ? 'The ' + (wrong === 1 ? 'one' : wrong) + ' wrong ' + (wrong === 1 ? 'is' : 'are') + ' saved in My mistakes.' : '', none ? none + ' not answered, kept only here.' : ''].filter(Boolean).join(' ') : S.f === 'f' && L.length ? 'Saved to Flagged until you unflag them.' : '';
      $r('.wt').textContent = w; $r('.wt').hidden = !w; const oa = $r('[data-r=oa]'); if (oa) { oa.textContent = 'Open all'; oa.style.visibility = L.length ? '' : 'hidden'; } if (desk.matches) pick(S.order[0]); };
    const setF = f => { S.f = f; $$r('[data-f]').forEach(x => x.setAttribute('aria-pressed', x.dataset.f === f)); list(); };
    list();
    root.onclick = e => { const c = s => e.target.closest(s); let b;
      if ((b = c('[data-nt]'))) { const n = notesAt(Q[+b.dataset.nt - 1].q); if (n && !n.out) { b.href = n.href; b.removeAttribute('target'); } return; }   // the notes on the site may have loaded since
      if ((b = c('[data-f]'))) return setF(b.dataset.f);
      if ((b = c('[data-flag]'))) { const q = Q[+b.dataset.flag - 1]; q.f = q.f ? 0 : 1; M.onFlag(q); b.parentNode.innerHTML = flagB(q); $$r('.rlist [data-k="' + q.k + '"] .qm').forEach(m => { m.innerHTML = meta(q); }); $$r('[data-f=f]').forEach(x => { x.textContent = 'Flagged ' + flags().length; }); const n = $r('[data-flag="' + q.k + '"]'); if (n) n.focus({ preventScroll: true }); return; }
      if ((b = c('[data-st]'))) { const d = b.dataset.st; pick(S.order[S.order.indexOf(S.sel) + +d]); const r = $r('.rlist .sel').getBoundingClientRect(); if (r.top < 80 || r.bottom > innerHeight) scrollBy({ top: r.top - innerHeight / 2, behavior: 'instant' }); const n = $r('.pane [data-st="' + d + '"]'); if (n) n.focus({ preventScroll: true }); return; }
      if ((b = c('[data-r]'))) { const k = b.dataset.r; if (k === 'share') return GNTShare(M.share);
        if (k === 'rv') { if (S.f !== 'm') setF('m'); const y = $r('[data-ans]'); if (window.GNTMove) GNTMove.goto(y, () => 76); else y.scrollIntoView(); return; }
        if (k === 'oa') { const R = $$r('.rlist .q'), on = R.some(r => !r.classList.contains('open')); R.forEach(r => fold(r, on)); b.textContent = on ? 'Close all' : 'Open all'; return; }
        if (M.act && M.act[k]) return M.act[k](b); return; }
      if (c('.rlist') && !c('a') && !c('.body') && (b = c('.qh,.qm'))) { e.stopPropagation(); const r = b.closest('.q'); if (desk.matches) pick(+r.dataset.k); else fold(r, !r.classList.contains('open')); } };
  }
  return { esc, word, lvl, dur, num, fm, many, clock, day, stamp, parts, stem, plain, ring, compare, scoreGut, runBead, line, zoom, subj, giftChip, stressChip, notesAt, result };
})();
