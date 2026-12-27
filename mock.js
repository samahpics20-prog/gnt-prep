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
  const lastMock = () => { const l = ls('gntp_mock_last', null); return l && l.result && hidden(hdel(), l.result.at) ? null : l; };
  const ls = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  // Seen questions: one record for all the modes, until someone starts a mode over. From then on that mode has a record of its own
  // (gntp_mock_<mode>_seen, with the time of the reset, which the account backup already knows how to merge); the others keep theirs.
  const ownSeen = m => 'gntp_mock_' + m + '_seen';
  const seenOf = m => { const o = ls(ownSeen(m), null); return o && o._reset ? o : ls(K_SEEN, {}); };
  const norm = s => String(s).toLowerCase().replace(/\W+/g, '');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function h(tag, attrs, kids) {
    const e = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      if (k === 'on') for (const ev in attrs.on) e.addEventListener(ev, attrs.on[ev]);
      else if (k === 'cls') e.className = attrs.cls; else if (k === 'html') e.innerHTML = attrs.html; else if (k === 'style') e.style.cssText = attrs.style; else e.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(c => { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  const btn = (label, fn, extra) => h('button', Object.assign({ type: 'button', on: { click: fn } }, extra || {}), [label]);
  const rand = arr => { for (let k = arr.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [arr[k], arr[j]] = [arr[j], arr[k]]; } return arr; };

  async function getJSON(u) {
    const r = await fetch(u, { cache: 'no-cache' }); if (!r.ok) throw new Error(u);
    const j = await r.json(), m = /(?:^|\/)q-([^\/]+)\.json$/.exec(u);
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
  const ansText = q => q.acc ? q.acc.map(k => GNTOpt.tag(q, k)).join(' or ') : GNTOpt.tag(q, q.a);
  const MODES = { p1: '', all: '', gift: '🎁 Gift only', focus: '📌 Doctors’ focus' };
  const modeOf = m => Object.prototype.hasOwnProperty.call(MODES, m) ? m : 'all';
  const inMode = (m, x) => m === 'any' ? true : m === 'gift' ? !!x.gift : m === 'focus' ? !x.giftonly && (x.mid || x.stressed || (x.p === 1 && !x.gift)) : m === 'p1' ? x.p === 1 || x.mid : !x.giftonly;
  const GO_TAG = 'Gift only · not in this year’s lectures';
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
    const p = fetch('q-' + slug + '.json').then(r => { if (!r.ok) throw new Error(slug); return r.json(); }); memo[slug] = { t: Date.now(), p }; p.catch(() => { delete memo[slug]; }); return p.then(j => window.GNTEmph ? GNTEmph.apply(slug, j) : j); };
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
    const units = {}; let prim = [], fall = [], fallW = 0;
    data.filter(Boolean).forEach(([l, d]) => {
      const it = d.items.filter(i => i.k === kind && !i.m && !nm[i.id] && (i.acc || !/are both accepted/.test(i.e || '')))
        .map(i => Object.assign({}, i, { k: kind, mid: /^for the midterm/i.test(i.part || ''), slug: l.slug, lec: (mix ? l.subject + ' · ' : '') + shortLec(l), notes: d.notes })).filter(i => inMode(mode, i));
      if (!it.length) return;
      if (l.slug === cfg.pathology.primary) prim = it;
      else if (cfg.pathology.fallback.includes(l.slug) && want.some(x => x.slug === cfg.pathology.primary)) { fall = fall.concat(it); fallW += it.length; }
      else units[l.slug] = { weight: it.length, tiers: [it], s: l.subject };
    });
    // the pathology lectures of the midterm: the doctor's revision first, then the lecture sets (repeats of revision questions removed)
    const ps = new Set(prim.map(x => norm(x.q)));
    fall = fall.filter(x => !ps.has(norm(x.q)));
    if (prim.length || fall.length) units['_pathology'] = { weight: fallW || prim.length, tiers: [prim, fall], s: 'Pathology' };
    return { units, subject: S.subject, lectures: want };
  }
  async function subjectPick(sslug, scope, n, kind) {
    const P = await subjectUnits(sslug, scope, kind), seen = ls(K_SSEEN, {}), taken = new Set(); let qs = [];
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
    Object.values(P.units).forEach(u => u.tiers.flat().forEach(x => { by[x.id] = x; }));
    return ids.map(i => by[i]).filter(Boolean);
  }
  function subjectSeen(ids) { const s = ls(K_SSEEN, {}); ids.forEach(i => { s[i] = (s[i] || 0) + 1; }); lsSet(K_SSEEN, s); }

  const SHARE = {};   // a revision's question counts for each lecture it revises, by a share
  async function loadPool(cfg, mode) {   // unit name -> { part: 'mid' | 'fin', weight, tiers: [[items]...] }
    mode = mode === 'any' ? 'any' : modeOf(mode);
    const want = x => inMode(mode, x) && !(mode === 'p1' && x.giftonly);   // Priority 1: only what is taught this year
    const lecs = await getJSON('lectures.json'), path = cfg.pathology;
    const [data, nm] = await Promise.all([Promise.all(lecs.map(l => getJSON('q-' + l.slug + '.json').then(d => [l, d]).catch(() => null))), notMid()]);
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
  const rank = x => x.p === 1 || x.mid ? (x.gift ? (x.stressed || x.mid ? 0 : 2) : 1) : x.p === 2 ? 3 : x.p === 3 ? 4 : 5;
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
  const save = () => { if (st && st.phase !== 'done') lsSet(K_CUR, st); };
  const fmt = ms => { ms = Math.max(0, ms); const s = Math.round(ms / 1000), m = Math.floor(s / 60); return (m >= 60 ? Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0'); };
  function draw(top) {
    const y = window.scrollY;
    const a = document.activeElement, was = !top && a && root.contains(a) && (a.classList.contains('flagbtn') ? '.flagbtn' : a.classList.contains('counter') ? '.counter' : '');
    root.innerHTML = ''; root.classList.remove('wq'); root.classList.toggle('res', st.phase === 'done'); stopBar();
    if (st.phase === 'done') drawResult(); else if (st.phase === 'check') drawCheck(); else drawRun();
    save(); window.scrollTo(0, top ? 0 : y);
    if (was) { const f = root.querySelector(was); if (f) f.focus({ preventScroll: true }); }
  }
  function go(k) { if (k < 0 || k >= st.items.length) return; const d = k < st.i ? -1 : 1, was = st.i !== k || st.phase !== 'run'; st.i = k; st.grid = false; st.phase = 'run'; draw(true); if (was && window.GNTMove) GNTMove.slide(root.querySelector('.qcard'), d); }
  // an answer: in a mock that shows them, the reasons open under the options; the bar at the top grows
  function picked() { const p0 = root.querySelector('.prog div'), w = p0 && p0.style.width; draw(false); if (!window.GNTMove) return; const p1 = root.querySelector('.prog div'); if (p1 && w !== p1.style.width) GNTMove.grow(p1, w); if (st.instant) { const by = shiftFor(); GNTMove.answered(root); GNTMove.to(by); } else GNTMove.pop(root.querySelector('.opt.sel .ltr')); }
  // how far the page has to move for the right answer to be in view (never past the person's own choice)
  function shiftFor() { const g = root.querySelector('.opt.ok'), m = root.querySelector('.opt.mine'), nv = root.querySelector('.nav'), tp = document.querySelector('.top'); if (!g || !m) return 0; const top = (tp ? tp.offsetHeight : 0) + 10, end = window.innerHeight - (nv ? nv.offsetHeight : 0) - 8, G = g.getBoundingClientRect(), M = m.getBoundingClientRect(); return G.top < top ? G.top - top : Math.max(0, Math.min(G.bottom - end, Math.min(G.top, M.top) - top)); }
  // keys, as in the quizzes: A-D or 1-4 pick an option (the same key again clears it in an exam); Space/Enter go on once
  // answered; right/left arrows move (right on the last question opens the review); F flags
  document.addEventListener('keydown', e => {
    if (!st || st.phase !== 'run' || !root || !document.body.contains(root) || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
    const x = st.items[st.i], k = e.key.toLowerCase(), n = st.items.length;
    const own = (k === ' ' || k === 'enter') && e.target.closest && e.target.closest('button,a,summary'); if (own) return;   // on a button, these keys press that button
    const idx = GNTOpt.at(x, k);
    const fwd = () => { if (st.i < n - 1) go(st.i + 1); else { st.phase = 'check'; draw(true); } };
    if (idx >= 0 && idx < x.o.length) { e.preventDefault(); if (st.instant && x.pick !== null) return; x.pick = st.instant ? idx : (x.pick === idx ? null : idx); picked(); }
    else if ((k === ' ' || k === 'enter') && x.pick !== null) { e.preventDefault(); fwd(); }
    else if (k === 'arrowright') { e.preventDefault(); fwd(); }
    else if (k === 'arrowleft') { e.preventDefault(); go(st.i - 1); }
    else if (k === 'f') { e.preventDefault(); x.flag = !x.flag; draw(false); }
  });
  function timerEl() {
    if (st.instant) return h('span', { cls: 'mtimer', id: 'mtimer', title: 'Time taken' }, ['⏱ ' + fmt(st.elapsed)]);
    const left = st.deadline - Date.now();
    return h('span', { cls: 'mtimer' + (left < 5 * 60000 ? ' low' : ''), id: 'mtimer' }, ['⏱ ' + fmt(left)]);
  }
  let lastT = 0;
  function startTick() {
    clearInterval(tick); lastT = Date.now();
    tick = setInterval(() => {
      if (!st || st.phase === 'done' || !document.body.contains(root)) { clearInterval(tick); return; }
      if (st.instant) { // stopwatch: only time spent with the mock open on screen
        const now = Date.now(), dt = now - lastT; lastT = now;
        if (document.visibilityState !== 'hidden') st.elapsed = (st.elapsed || 0) + Math.min(dt, 3000);
        const el = document.getElementById('mtimer'); if (el) el.textContent = '⏱ ' + fmt(st.elapsed);
        if (Math.round(st.elapsed / 1000) % 10 === 0) save();
        return;
      }
      const left = st.deadline - Date.now(), el = document.getElementById('mtimer');
      if (el) { el.textContent = '⏱ ' + fmt(left); el.className = 'mtimer' + (left < 5 * 60000 ? ' low' : ''); }
      if (left <= 0) { clearInterval(tick); submit(true); }
    }, 1000);
  }
  function bar() {
    const n = st.items.length, done = st.items.filter(x => x.pick !== null).length, fl = st.items.filter(x => x.flag).length;
    const b = h('div', { cls: 'qbar' }, [timerEl(),
      btn((st.i + 1) + ' / ' + n + (st.grid ? '  ▴' : '  ▾'), () => { st.grid = !st.grid; draw(false); }, { cls: 'counter' }),
      st.instant ? h('span', { cls: 'score mflag' }, ['✓ ' + st.items.filter(x => isOk(x, x.pick)).length + '/' + done]) : h('span', { cls: 'score mflag' }, ['🚩 ' + fl])]);
    return [b, h('div', { cls: 'prog' }, [h('div', { style: 'width:' + Math.round(100 * done / n) + '%' })])];
  }
  function grid() {
    const g = h('div', { cls: 'grid' });
    st.items.forEach((q, k) => g.appendChild(btn(String(k + 1), () => go(k), { cls: 'dot' + (q.pick !== null ? (st.instant ? (isOk(q, q.pick) ? ' ok' : ' bad') : ' ans') : '') + (q.flag ? ' flg' : '') + (k === st.i ? ' cur' : '') })));
    const lg = st.instant ? [h('span', { cls: 'dot ok sm' }), ' right ', h('span', { cls: 'dot bad sm' }), ' wrong ', h('span', { cls: 'dot sm' }), ' not yet ', h('span', { cls: 'dot flg sm' }), ' flagged']
      : [h('span', { cls: 'dot ans sm' }), ' answered ', h('span', { cls: 'dot sm' }), ' not yet ', h('span', { cls: 'dot flg sm' }), ' flagged'];
    return h('div', { cls: 'gridbox' }, [g, h('div', { cls: 'legend' }, lg)]);
  }
  // what is known about a question, above it: from the Gift (and, once it is answered, which exams), stressed or not
  const tagsOf = (q, where) => [q.gift ? h('span', { cls: 'chip gift' }, ['🎁 Gift ×' + q.gift.n + (where && q.gift.where ? ' · ' + q.gift.where : '')]) : null, q.gift && q.stressed ? h('span', { cls: 'chip star' }, ['📌 He stressed it too']) : !q.gift && q.p === 1 ? h('span', { cls: 'chip star' }, ['📌 He stressed it']) : null, q.giftonly ? h('span', { cls: 'chip' }, [GO_TAG]) : null].filter(Boolean);
  /* Stop here: ends the mock now. Only what was answered is marked and counts as seen; the rest stays new for the next mock. */
  function stopBar() {
    const app = root.parentNode, old = app && app.querySelector('.stopb'); if (st.phase === 'done') { if (old) old.remove(); return; } if (old || !app) return;
    app.insertBefore(btn('Stop here', async () => {
      const s0 = st, n = st.items.filter(q => q.pick !== null).length, N = st.items.length;
      const v = await window.ask(n ? 'Stop at ' + n + ' of ' + N + '?' : 'Close this mock?', n ? 'Only ' + (n === 1 ? 'the one' : 'the ' + n) + ' you answered ' + (n === 1 ? 'is' : 'are') + ' marked. The rest stay new for your next mock.' : 'You haven’t answered anything yet, so nothing is counted.', [[n ? 'See my result' : 'Close it', 1, 'go'], ['Keep going', null, 'no']]);
      if (!v || st !== s0 || st.phase === 'done') return;
      if (!n) { clearInterval(tick); try { localStorage.removeItem(K_CUR); } catch (e) { } st = null; location.hash = '#/mock'; return; }
      st.of = N; st.items = st.items.filter(q => q.pick !== null); st.i = 0; submit(false); }, { cls: 'stopb' }), app.firstChild);
  }
  function drawRun() {
    const n = st.items.length, x = st.items[st.i];
    bar().forEach(e => root.appendChild(e));
    const wq = !!(window.GNTWide && GNTWide.is()); root.classList.toggle('wq', wq);   // wide screen: the question map stays open on the side
    if (st.grid || wq) { root.appendChild(grid()); const g = root.querySelector('.grid'), cu = g && g.querySelector('.cur'); if (cu && g.scrollHeight > g.clientHeight) g.scrollTop = Math.max(0, cu.offsetTop - g.offsetTop - g.clientHeight / 2); }   // the map opens at the question you are on
    const c = h('div', { cls: 'qcard' });
    const chips = h('div', { cls: 'chips' }, [h('span', { cls: 'chip' }, [x.subject])]);
    tagsOf(x, st.instant && x.pick !== null).forEach(e => chips.appendChild(e));
    c.appendChild(chips);
    c.appendChild(h('div', { cls: 'stem' }, [x.q])); { const f = window.GNTFig && GNTFig.el(x.id); if (f) c.appendChild(f); }
    const ol = h('div', { cls: 'opts' });
    if (st.instant && x.pick !== null) { // practice mode, answered: show it straight away
      x.o.forEach((o, i) => ol.appendChild(optDone(x, i)));
      c.appendChild(ol); c.appendChild(feedback(x));
    } else {
      x.o.forEach((o, k) => {
        const b = btn('', () => { x.pick = st.instant ? k : (x.pick === k ? null : k); picked(); }, { cls: 'opt' + (x.pick === k ? ' sel' : ''), html: '<span class="ltr">' + GNTOpt.tag(x, k) + '</span><span class="otx"></span>' });
        b.querySelector('.otx').textContent = GNTOpt.text(x, k); ol.appendChild(b);
      });
      c.appendChild(ol);
    }
    c.appendChild(btn(x.flag ? '🚩 Flagged (tap to unflag)' : '⚐ Flag · come back to it', () => { x.flag = !x.flag; draw(false); }, { cls: 'flagbtn' + (x.flag ? ' on' : '') }));
    let sx = 0, sy = 0, sw = true;
    c.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; /* no question change when the finger starts on a table or anything that scrolls sideways */ let el = e.target; sw = true; while (el && el !== c) { if (el.classList && el.classList.contains('tblwrap') || el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflowX !== 'visible') { sw = false; break; } el = el.parentElement; } }, { passive: true });
    c.addEventListener('touchend', e => { if (!sw) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.abs(dx) > 70 && Math.abs(dy) < 50) dx < 0 ? (st.i < n - 1 ? go(st.i + 1) : 0) : go(st.i - 1); }, { passive: true });
    root.appendChild(c);
    const bk = btn('‹ Back', () => go(st.i - 1), { cls: 'navb' }); bk.disabled = st.i === 0;
    const last = st.i === n - 1;
    root.appendChild(h('div', { cls: 'nav' }, [bk, btn(last ? (st.instant ? 'Finish' : 'Review & submit') : 'Next ›', () => last ? (st.phase = 'check', draw(true)) : go(st.i + 1), { cls: 'navb primary' })]));
    if (!st.instant) {   // exam mode: switch this mock to showing each answer as you go (one way)
      root.appendChild(btn('👁 Show answers as I go from now on', async () => { if (await window.ask('Show answers as you go?', 'The answers you’ve picked show now and the timer becomes a stopwatch. This mock can’t switch back.', [['Show them', 1, 'go'], ['Not now', null, 'no']])) { toInstant(st); draw(false); } }, { cls: 'swbtn' }));
    }
  }
  // an answered option explains itself, as in the lecture quizzes: the right one holds the explanation, a wrong one the reason it is wrong
  function optDone(q, k) {
    const o = q.o[k], ok = isOk(q, k), mine = k === q.pick, main = isOk(q, q.pick) ? q.pick : q.acc ? q.acc[0] : q.a;
    let why = ok ? (k === main ? q.e : '') : (q.w && q.w[o]) || '';
    if (!ok && why.slice(0, o.length + 1).toLowerCase() === o.toLowerCase() + ':') why = why.slice(o.length + 1).trim();
    const label = ok ? (mine ? '🎉 Correct!' : isOk(q, q.pick) ? 'Also accepted' : 'Correct answer') : mine ? 'Your answer' : '';
    return h('div', { cls: 'opt adone' + (ok ? ' ok' : mine ? ' bad' : ' oth') + (mine ? ' mine' : '') }, [
      h('span', { cls: 'ltr' }, [ok ? '✓' : mine ? '✕' : GNTOpt.tag(q, k)]),
      h('div', { cls: 'otx' }, [label ? h('div', { cls: 'olab' }, [label]) : null, h('div', { cls: 'oo' }, [GNTOpt.text(q, k, 1)])]),
      why ? h('div', { cls: 'owhy' }, [why]) : null,
      ok && k === main && q.keydiff ? h('div', { cls: 'okd' }, ['The Gift’s answer key differs; this answer follows this year’s lecture.']) : null]);
  }
  function feedback(q) {
    const fb = h('div', { cls: 'mfb' });   // the reasons are in the options, and where it was asked is above the question; here, the notes
    // the notes link: the in-site notes reader at this question's section (signed-in accounts), else the Google Doc
    let nl = null; if (q.n && !/not covered/i.test(q.n) && window.GNTX && GNTX.notesLink) { try { nl = GNTX.notesLink(q, {}); } catch (err) { nl = null; } }
    if (nl) fb.appendChild(nl);
    else if (q.notes && q.n && !/not covered/i.test(q.n)) fb.appendChild(h('a', { cls: 'notes', href: q.notes, target: '_blank', rel: 'noopener' }, ['📖 Notes: ' + q.n + ' ↗']));
    return fb;
  }
  function drawCheck() {
    const un = st.items.map((q, k) => [q, k]).filter(([q]) => q.pick === null), fl = st.items.map((q, k) => [q, k]).filter(([q]) => q.flag);
    bar().forEach(e => root.appendChild(e));
    const nums = (a, max) => h('div', { cls: 'nums' }, a.slice(0, max).map(([q, k]) => btn(String(k + 1), () => go(k), { cls: 'dot' + (q.flag ? ' flg' : ''), 'aria-label': 'Go to question ' + (k + 1) })));
    const left = st.instant ? 0 : Math.max(0, Math.round((st.deadline - Date.now()) / 60000));
    const box = h('div', { cls: 'sum' }, [h('div', { cls: 'sumt' }, [st.instant ? 'Finish the mock?' : 'Ready to submit?']),
      h('div', { cls: 'mets', style: 'margin-top:12px' }, [
        h('div', { cls: 'met' }, [h('b', null, [String(st.items.length - un.length)]), h('span', null, ['answered'])]),
        h('div', { cls: 'met' }, [h('b', null, [String(un.length)]), h('span', null, ['not answered'])]),
        h('div', { cls: 'met' }, [h('b', null, [String(fl.length)]), h('span', null, ['flagged'])])]),
      un.length ? h('div', { cls: 'leftq' }, [h('b', null, [un.length === 1 ? 'This one has no answer yet' : 'These ' + un.length + ' have no answer yet']), nums(un, 24), h('div', { cls: 'more' }, [(un.length > 24 ? 'And ' + (un.length - 24) + ' more, in the map below. ' : '') + 'They count as wrong.' + (left > 0 ? ' You have ' + left + ' min left.' : '')])])
        : fl.length ? h('div', { cls: 'leftq' }, [h('b', null, ['Look once more at your flagged ones?']), nums(fl, 24)]) : null]);
    root.appendChild(box);
    const sub = btn(un.length ? (st.instant ? 'Finish without them' : 'Submit without them') : st.instant ? 'Finish and see my result' : 'Submit the mock', () => submit(false), { cls: un.length ? 'wide' : 'primary wide' });
    root.appendChild(h('div', { cls: 'sumbtns' }, un.length ? [btn(un.length === 1 ? 'Answer question ' + (un[0][1] + 1) : 'Answer them, from question ' + (un[0][1] + 1), () => go(un[0][1]), { cls: 'primary wide' }), sub] : [sub, btn('Keep working', () => go(st.i), { cls: 'wide ghost' })]));
    const g = grid(); g.classList.add('fullg'); root.appendChild(g);
  }
  function submit(timeUp) {
    clearInterval(tick);
    const used = st.instant ? (st.elapsed || 0) : Math.min(Date.now(), st.deadline) - st.startedAt;
    const right = st.items.filter(q => isOk(q, q.pick)).length, n = st.items.length;
    st.result = { right, n, pct: Math.round(100 * right / n), used, timeUp: !!timeUp, at: Date.now() };
    st.phase = 'done'; st.filter = 'wrong';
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
  function ring(p) {
    const r = 46, c = 2 * Math.PI * r, off = c * (1 - p / 100);
    return h('div', { cls: 'ring', html: '<svg viewBox="0 0 110 110" width="128" height="128"><circle cx="55" cy="55" r="' + r + '" fill="none" stroke="var(--track)" stroke-width="10"/><circle cx="55" cy="55" r="' + r + '" fill="none" stroke="var(--accent)" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '" transform="rotate(-90 55 55)"/></svg><div class="rv">' + p + '%</div>' });
  }
  let opened = new Set(), openedOf = null;   // the questions open in the review (kept when it is drawn again)
  const missed = q => !isOk(q, q.pick);
  function reviewRow(q, k, withLec) {   // one line; a tap opens the options, the explanation and the notes link
    const none = q.pick === null && !q.gone, d = h('details', { cls: 'rvq' }), body = h('div', { cls: 'bdy' });
    const t = h('span', { cls: 'rt' }, [h('span', null, [q.q]), h('small', null, [[withLec ? q.subject + ' · ' + q.lecture : '', none ? 'Not answered' : '', q.gift ? '🎁 Gift' : '', q.stressed || (!q.gift && q.p === 1) ? '📌 He stressed it' : '', q.flag ? '🚩 Flagged' : ''].filter(Boolean).join(' · ')])]);
    d.appendChild(h('summary', null, [h('span', { cls: 'rn ' + (missed(q) ? (none ? '' : 'bad') : 'ok'), 'aria-label': 'Question ' + (k + 1) + (missed(q) ? (none ? ', not answered' : ', wrong') : ', right') }, [String(k + 1)]), t, h('span', { cls: 'ch', 'aria-hidden': 'true' }, ['⌄'])]));
    const fill = () => { if (body.firstChild) return;
      const tg = tagsOf(q, true); if (tg.length) body.appendChild(h('div', { cls: 'chips' }, tg));
      q.o.forEach((o, i) => body.appendChild(optDone(q, i)));
      body.appendChild(feedback(q));
      if (q.flag) body.appendChild(btn('🚩 Flagged · tap to unflag', () => { q.flag = false; if (hooks.onUnflag) hooks.onUnflag(q.slug, q.id); keepFlags(); draw(false); }, { cls: 'flagbtn on', style: 'margin-top:10px' })); };
    d.appendChild(body); d.addEventListener('toggle', () => { if (d.open) { fill(); opened.add(k); } else opened.delete(k); });
    if (opened.has(k)) { fill(); d.open = true; }
    return d;
  }
  // the last mock of the same kind before this one, to say if it went better
  function before(R) { const same = x => !!x.fn === !!st.fn && !!x.practice === !!st.instant && !x.redo && (x.md || 'all') === modeOf(st.mode).replace('p1', 'all'); return st.redo ? hist().find(x => x.at === st.redo) : hist().filter(x => x.at < R.at && same(x)).sort((a, b) => b.at - a.at)[0]; }
  function drawResult() {
    const R = st.result, N = st.items.length, miss = st.items.filter(missed), none = miss.filter(q => q.pick === null && !q.gone).length, wrong = miss.length - none, was = before(R);
    if (openedOf !== R.at) { opened = new Set(); openedOf = R.at; }
    const vs = !was ? '' : R.pct > was.pct ? 'Up from ' + was.pct + '% ' + (st.redo ? 'the first time' : 'last time') : (st.redo ? 'First time: ' : 'Last time: ') + was.pct + '%';
    root.appendChild(h('div', { cls: 'sum' }, [h('div', { cls: 'sumt' }, [(R.timeUp ? '⏰ Time’s up · ' : '') + (st.fn ? 'MCQ mock' : 'Mock midterm') + (st.of ? ' · stopped at ' + N + ' of ' + st.of : '') + (MODES[modeOf(st.mode)] ? ' · ' + MODES[modeOf(st.mode)] : '') + (st.instant ? ' · practice' : '') + (st.redo ? ' · redo' : '') + (st.past ? ' · ' + new Date(R.at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) + ', ' + new Date(R.at).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }) : '')]), ring(R.pct),
      h('div', { cls: 'sumvs' }, [(vs ? vs + ' · ' : '') + 'time ' + fmt(R.used)]),
      h('div', { cls: 'mets' }, [h('div', { cls: 'met r' }, [h('b', null, [String(R.right)]), h('span', null, ['right'])]), h('div', { cls: 'met w' }, [h('b', null, [String(wrong)]), h('span', null, ['wrong'])]), h('div', { cls: 'met' }, [h('b', null, [String(none)]), h('span', null, ['not answered'])])])]));
    // the lectures of this mock, most missed questions first
    const by = {}; st.items.forEach((q, k) => { const g = by[q.slug] = by[q.slug] || { slug: q.slug, subject: q.subject, lecture: q.lecture, n: 0, m: [] }; g.n++; if (missed(q)) g.m.push([q, k]); });
    const G = Object.values(by).filter(g => g.m.length).sort((a, b) => b.m.length - a.m.length || b.m.length / b.n - a.m.length / a.n || a.lecture.localeCompare(b.lecture));
    const step = (n, t, kids) => h('div', { cls: 'st' }, [h('span', { cls: 'no' }, [String(n)]), h('div', { cls: 'bd' }, [h('b', null, [t])].concat(kids))]);
    const nx = h('section', { cls: 'nextc' }, [h('h2', null, ['What to do next'])]);
    if (miss.length) {
      nx.appendChild(step(1, 'See why you missed ' + (miss.length === 1 ? 'it' : 'them'), [btn(miss.length === 1 ? 'Review the 1 I missed' : 'Review the ' + miss.length + ' I missed', () => { st.filter = 'wrong'; draw(false); const e = document.getElementById('rvtop'); if (e) e.scrollIntoView(); }, { cls: 'primary wide' })]));
      nx.appendChild(step(2, G.length === 1 ? 'Go back to this lecture' : 'Go back to the lectures that cost you most', G.slice(0, 3).map(g => h('a', { cls: 'nl', href: '#/' + g.slug }, [h('span', null, [g.subject + ' ' + g.lecture]), h('i', null, [g.m.length + ' of ' + g.n + ' missed']), h('span', { cls: 'chev', style: 'flex:none' }, ['›'])]))));
      if (wrong) nx.appendChild(step(3, 'Then test yourself on your mistakes', [h('a', { cls: 'go', href: '#/mistakes/all' }, ['Quiz all my mistakes ›'])]));
    } else nx.appendChild(h('div', { cls: 'st' }, [h('div', { cls: 'bd' }, [h('b', null, ['Nothing missed. Take another mock: it brings new questions.'])])]));
    root.appendChild(nx);
    // by subject
    const bs = {}; st.items.forEach(q => { const s = bs[q.subject] = bs[q.subject] || [0, 0]; s[1]++; if (!missed(q)) s[0]++; });
    const sb = h('div', { cls: 'subjbox' }, [h('div', { cls: 'revh', style: 'margin-top:0' }, ['By subject, weakest first'])]);
    Object.keys(bs).sort((a, b) => bs[a][0] / bs[a][1] - bs[b][0] / bs[b][1]).forEach(s => { const [r, n] = bs[s]; sb.appendChild(h('div', { cls: 'srow' }, [h('span', { cls: 'sn' }, [s]), h('span', { cls: 'sbar' }, [h('i', { style: 'width:' + Math.round(100 * r / n) + '%' })]), h('span', { cls: 'sv' }, [r + '/' + n])])); });
    root.appendChild(sb);
    // review
    const fl = st.items.filter(q => q.flag), flW = fl.filter(q => q.pick !== null && missed(q)).length, tab = (f, t) => btn(t, () => { st.filter = f; draw(false); }, { cls: st.filter === f ? 'on' : '', 'aria-pressed': String(st.filter === f) });
    if (st.filter === 'flag' && !fl.length) st.filter = 'wrong';
    const rows = [], top = h('div', { cls: 'rvtop', id: 'rvtop' }, [h('h2', null, ['Your answers']), btn('Open all', e => { const on = rows.some(r => !r.open); rows.forEach(r => { r.open = on; }); e.currentTarget.textContent = on ? 'Close all' : 'Open all'; }, { cls: 'link' })]);
    root.appendChild(top);
    root.appendChild(h('div', { cls: 'tabs' }, [tab('wrong', 'Missed (' + miss.length + ')')].concat(fl.length ? [tab('flag', '🚩 (' + fl.length + ')')] : [], [tab('all', 'All (' + N + ')')])));
    root.appendChild(h('div', { cls: 'muted', style: 'margin:0 2px' }, [st.filter === 'wrong' ? (wrong ? 'The ' + wrong + ' wrong are saved in My mistakes.' : '') + (none ? ' The ' + none + ' not answered are only here.' : '')
      : st.filter === 'flag' ? (fl.length - flW ? 'The ones you didn’t get wrong are saved to Flagged. ' : '') + (flW ? 'Wrong ones are in My mistakes, and stay flagged until you unflag them.' : '') : 'Tap a question to see the answer and why.']));
    const put = (box, q, k, wl) => { const r = reviewRow(q, k, wl); rows.push(r); box.appendChild(r); };
    if (st.filter === 'wrong') G.forEach(g => { root.appendChild(h('div', { cls: 'rvg' }, [h('b', null, [g.subject + ' ' + g.lecture]), h('div', { cls: 'rg' }, [g.m.length + ' of ' + g.n + ' missed', h('a', { href: '#/' + g.slug }, ['Open the lecture ›'])])])); g.m.forEach(([q, k]) => put(root, q, k, false)); });
    else st.items.forEach((q, k) => { if (st.filter === 'all' || q.flag) put(root, q, k, true); });
    root.appendChild(h('div', { cls: 'sumbtns' }, [btn('💻 Start another mock', () => hooks.onNew && hooks.onNew(), { cls: 'wide' }), btn('Back to exams', () => { location.hash = '#/mock'; }, { cls: 'wide ghost' }), btn('Back to home', () => hooks.onHome && hooks.onHome(), { cls: 'wide ghost' })]));
  }

  return {
    stats: poolStats, conf, _pool: async m => loadPool(await getJSON('mock.json'), m || 'all'), _build: build,
    modes: MODES,
    isOk,
    subject: { slugify, lectures: subjectLectures, pick: subjectPick, stats: subjectStats, items: subjectItems, seen: subjectSeen, units: subjectUnits },
    current: () => { const c = ls(K_CUR, null); return c && c.v === 1 && c.phase !== 'done' ? c : null; },
    history: hist,
    last: lastMock,
    rawLast: () => ls('gntp_mock_last', null),
    isDeleted: at => hidden(hdel(), at),
    hasDetail: at => { const l = lastMock(); return !!(l && l.result && l.result.at === at) || !!(hist().find(x => x.at === at) || {}).q; },
    async reviewAt(r, hk, at) { const s2 = await fromEntry(at); if (!s2) return false; root = r; hooks = hk || {}; st = s2; draw(true); return true; },
    deleteMock(at) { const D = hdel(); D.x = Object.assign({}, D.x, { [at]: Date.now() }); D.at = Date.now(); lsSet(K_HDEL, D); lsSet(K_HIST, (ls(K_HIST, []) || []).filter(x => x.at !== at)); },
    clearHistory() { const D = hdel(), now = Date.now(); D.c = now; D.at = now; lsSet(K_HDEL, D); lsSet(K_HIST, []); },
    // every past mock's answers (for the performance page); older mocks without them are counted apart
    detail() { const out = [], l = lastMock(); let old = 0;
      hist().forEach(e => { if (e.q) out.push(e.q.map(r => ({ id: r[0], slug: r[1], ok: !!r[4], flag: !!r[3], answered: r[2] !== -1 })));
        else if (l && l.result && l.result.at === e.at) out.push(l.items.map(q => ({ id: q.id, slug: q.slug, ok: isOk(q, q.pick), flag: !!q.flag, answered: q.pick !== null })));
        else old++; });
      return { mocks: out, old }; },
    async start(r, hk, fresh, opt) {
      root = r; hooks = hk || {};
      st = fresh ? null : this.current();
      if (!st) { root.innerHTML = '<div class="empty">Building your mock…</div>'; st = await build(opt); }
      if (!st.items.length) { root.innerHTML = '<div class="empty">Couldn’t find the questions of that mock.</div>'; return; }
      if (st.deadline && Date.now() >= st.deadline) { submit(true); return; }
      draw(true); startTick();
    },
    review(r, hk) { root = r; hooks = hk || {}; st = this.last(); if (!st) return false; draw(true); return true; },
    abandon() { try { localStorage.removeItem(K_CUR); } catch (e) { } },
    toInstant() { const c = this.current(); if (!c || c.instant || (c.deadline && Date.now() >= c.deadline)) return false; return toInstant(c); },
    canRedo: at => !!redoIds(at),
    // start one mode over: it forgets which questions were seen in mocks (the other modes and the scores are kept). The _reset time lets the
    // account backup tell a reset apart from an older copy that still has the old counts.
    resetSeen(mode) { lsSet(ownSeen(modeOf(mode)), { _reset: Date.now() }); }
  };
})();
