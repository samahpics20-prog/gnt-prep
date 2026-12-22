/* GNT Prep mock midterm. Separate from the lecture quiz engine (engine.js), so lecture quizzes are untouched.
   60 MCQs from the midterm lectures (mock.json), spread by lecture size, unseen questions first (tracked on
   this phone), pathology drawn from the revision first, 90-minute timer, answers shown only after submitting. Practice mode (st.instant): each answer is shown right after
   it is picked and a stopwatch counts the time taken. A past mock can be redone with the same questions (st.redo). */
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
  // Every mode splits the 60 by lecture size (the lecture's this-year questions) and shares one record of seen questions.
  // a question can accept more than one answer (acc: the accepted option numbers); otherwise only a
  const isOk = (q, k) => k !== null && k !== undefined && (q.acc ? q.acc.indexOf(k) >= 0 : k === q.a);
  const ansText = q => q.acc ? q.acc.map(k => L[k]).join(' or ') : L[q.a];
  const MODES = { all: '', gift: '🎁 Gift only', focus: '📌 Doctors’ focus' };
  const modeOf = m => Object.prototype.hasOwnProperty.call(MODES, m) ? m : 'all';
  const inMode = (m, x) => m === 'any' ? true : m === 'gift' ? !!x.gift : m === 'focus' ? !x.giftonly && (x.mid || x.stressed || (x.p === 1 && !x.gift)) : !x.giftonly;
  const GO_TAG = 'Gift only · not in this year’s lectures';
  // ---- practise one subject (untimed sets with instant answers; run by the lecture engine) ----
  const K_SSEEN = 'gntp_subj_seen';
  // question ids that scope.json marks as not in the midterm (left out of the mock and the subject midterm sets)
  const notMid = () => getJSON('scope.json').then(S => { const o = {}; Object.keys(S || {}).forEach(k => Object.assign(o, (S[k] || {}).q || {})); return o; }).catch(() => ({}));
  const slugify = s => String(s).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const isMidL = (cfg, l) => cfg.midterm.includes(l.slug) || cfg.match.some(m => l.subject === m.subject && l.lecture.toLowerCase().includes(m.title.toLowerCase()))
    || l.slug === cfg.pathology.primary || cfg.pathology.fallback.includes(l.slug);
  const shortLec = l => l.lecture.replace(/\s+/g, ' ').trim();
  async function subjectLectures(sslug) {
    const cfg = await getJSON('mock.json'), lecs = await getJSON('lectures.json');
    const mine = lecs.filter(l => slugify(l.subject) === sslug);
    return { cfg, subject: mine.length ? mine[0].subject : '', all: mine, midterm: mine.filter(l => isMidL(cfg, l)) };
  }
  async function subjectUnits(sslug, scope, kind) {   // kind: 'mcq' (default) or 'card' (SAQs)
    kind = kind === 'card' ? 'card' : 'mcq';
    const S = await subjectLectures(sslug), cfg = S.cfg, want = scope === 'midterm' ? S.midterm : S.all;
    const data = await Promise.all(want.map(l => getJSON('q-' + l.slug + '.json').then(d => [l, d]).catch(() => null)));
    const nm = scope === 'midterm' ? await notMid() : {};
    const units = {}; let prim = [], fall = [], fallW = 0;
    data.filter(Boolean).forEach(([l, d]) => {
      const it = d.items.filter(i => i.k === kind && !i.m && !i.giftonly && !nm[i.id] && (i.acc || !/are both accepted/.test(i.e || '')))
        .map(i => Object.assign({}, i, { k: kind, mid: /^for the midterm/i.test(i.part || ''), slug: l.slug, lec: shortLec(l), notes: d.notes }));
      if (!it.length) return;
      if (l.slug === cfg.pathology.primary) prim = it;
      else if (l.subject === 'Pathology' && want.some(x => x.slug === cfg.pathology.primary)) { fall = fall.concat(it); fallW += it.length; }
      else units[l.slug] = { weight: it.length, tiers: [it] };
    });
    // pathology: the doctor's midterm revision first, then the lecture sets (repeats of revision questions removed)
    const ps = new Set(prim.map(x => norm(x.q)));
    fall = fall.filter(x => !ps.has(norm(x.q)));
    if (prim.length || fall.length) units['_pathology'] = { weight: fallW || prim.length, tiers: [prim, fall] };
    return { units, subject: S.subject, lectures: want };
  }
  async function subjectPick(sslug, scope, n, kind) {
    const P = await subjectUnits(sslug, scope, kind), seen = ls(K_SSEEN, {}), taken = new Set();
    const unseenW = {}; let left = 0;
    Object.keys(P.units).forEach(k => { const c = P.units[k].tiers.flat().filter(x => !seen[x.id]).length; if (c) { unseenW[k] = { weight: c }; left += c; } });
    let alloc;
    if (left) alloc = allocate(unseenW, Math.min(n, left));          // spread the unseen ones by what each lecture has left
    else alloc = allocate(P.units, Math.min(n, Object.values(P.units).reduce((s, u) => s + u.tiers.flat().length, 0))); // all seen: least-seen come back
    let qs = [];
    Object.keys(alloc).forEach(k => { if (alloc[k]) qs = qs.concat(pickFrom(P.units[k], alloc[k], seen, taken)); });
    return { items: rand(qs), subject: P.subject };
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

  async function loadPool(cfg, mode) {
    mode = mode === 'any' ? 'any' : modeOf(mode);
    const lecs = await getJSON('lectures.json');
    const isMid = l => cfg.midterm.includes(l.slug) || cfg.match.some(m => l.subject === m.subject && l.lecture.toLowerCase().includes(m.title.toLowerCase()));
    const path = cfg.pathology;
    const want = lecs.filter(l => isMid(l) || l.slug === path.primary || path.fallback.includes(l.slug));
    const data = await Promise.all(want.map(l => getJSON('q-' + l.slug + '.json').then(d => [l, d]).catch(() => null)));
    const nm = await notMid();
    const units = {}; // unit name -> {weight, tiers:[[items]...]}
    const usable = (l, d) => d.items.filter(i => i.k === 'mcq' && !i.m && !nm[i.id] && (i.acc || !/are both accepted/.test(i.e || '')))
      .map(i => ({ id: i.id, q: i.q, o: i.o, a: i.a, ...(i.acc ? { acc: i.acc } : {}), e: i.e, n: i.n, w: i.w || null, gift: i.gift || null, giftonly: !!i.giftonly, own: !!i.own, keydiff: !!i.keydiff, p: i.p, stressed: !!i.stressed, mid: /^for the midterm/i.test(i.part || ''),
        slug: l.slug, subject: l.subject, lecture: l.lecture, notes: d.notes }));
    // a lecture's weight is its size (this year's questions), whatever the mode; the mode only narrows what it can give
    let prim = [], fall = [], pathWeight = 0, primSize = 0;
    data.filter(Boolean).forEach(([l, d]) => {
      const all = usable(l, d), size = all.filter(x => !x.giftonly).length, it = all.filter(x => inMode(mode, x));
      if (l.slug === path.primary) { prim = it; primSize = size; }
      else if (path.fallback.includes(l.slug)) { fall = fall.concat(it); pathWeight += size; }
      else if (isMid(l) && size) units[l.slug] = { weight: size, tiers: [it] };
    });
    const primStems = new Set(prim.map(x => norm(x.q)));
    fall = fall.filter(x => !primStems.has(norm(x.q)));
    if (pathWeight || primSize) units['_pathology'] = { weight: pathWeight || primSize, tiers: [prim, fall] };
    return units;
  }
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
  // -1 comes before all: the questions in a lecture's "For the midterm" section (what he said to focus on for the midterm).
  const rank = x => x.mid ? -1 : x.p === 1 ? (x.gift ? (x.stressed ? 0 : 2) : 1) : x.p === 2 ? 3 : x.p === 3 ? 4 : 5;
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
    const cfg = await getJSON('mock.json');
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
      const left = keep => { const o = {}; Object.keys(units).forEach(k => { const t = units[k].tiers.map(a => a.filter(x => keep(x) && !taken.has(norm(x.q)))); if (t.some(a => a.length)) o[k] = { weight: units[k].weight, tiers: t }; }); return o; };
      for (const keep of [x => !seen[x.id], () => true]) for (;;) {
        const U = left(keep), need = cfg.questions - qs.length, before = qs.length; if (need <= 0 || !Object.keys(U).length) break;
        const alloc = allocateCapped(U, need);
        Object.keys(alloc).forEach(k => { if (alloc[k]) qs = qs.concat(pickFrom(U[k], alloc[k], seen, taken)); });
        if (qs.length === before) break;   // (a second round is only needed when the same question sits in two lectures)
      }
    }
    qs = rand(qs).map(x => {
      const idx = rand(x.o.map((_, i) => i));
      const o0 = x.o.slice(), a0 = x.a, c0 = x.acc; // a fresh copy: the original order, even when it comes from a past mock
      return Object.assign({}, x, { o: idx.map(i => o0[i]), a: idx.indexOf(a0), oi: idx, pick: null, flag: false }, c0 ? { acc: c0.map(i => idx.indexOf(i)) } : {});
    });
    const now = Date.now();
    return { v: 1, title: cfg.title, minutes: cfg.minutes, startedAt: now, deadline: opt.instant ? null : now + cfg.minutes * 60000,
      instant: !!opt.instant, elapsed: 0, redo: opt.redo || null, mode, items: qs, i: 0, phase: 'run', grid: false };
  }
  async function poolStats(mode) {
    const cfg = await getJSON('mock.json'); const units = await loadPool(cfg, modeOf(mode)); const seen = seenOf(modeOf(mode));
    const ids = Object.values(units).flatMap(u => u.tiers.flat().map(x => x.id));
    return { total: ids.length, seen: ids.filter(i => seen[i]).length, n: cfg.questions, minutes: cfg.minutes };
  }

  // ---- running ---------------------------------------------------------------------
  let st, root, hooks, tick;
  const save = () => { if (st && st.phase !== 'done') lsSet(K_CUR, st); };
  const fmt = ms => { ms = Math.max(0, ms); const s = Math.round(ms / 1000), m = Math.floor(s / 60); return (m >= 60 ? Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0'); };
  function draw(top) {
    const y = window.scrollY; root.innerHTML = ''; root.classList.remove('wq');
    if (st.phase === 'done') drawResult(); else if (st.phase === 'check') drawCheck(); else drawRun();
    save(); window.scrollTo(0, top ? 0 : y);
  }
  function go(k) { if (k < 0 || k >= st.items.length) return; st.i = k; st.grid = false; st.phase = 'run'; draw(true); }
  // keys, as in the quizzes: A-D or 1-4 pick an option (the same key again clears it in an exam); Space/Enter go on once
  // answered; right/left arrows move (right on the last question opens the review); F flags
  document.addEventListener('keydown', e => {
    if (!st || st.phase !== 'run' || !root || !document.body.contains(root) || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
    const x = st.items[st.i], k = e.key.toLowerCase(), n = st.items.length;
    let idx = k.length === 1 ? L.toLowerCase().indexOf(k) : -1; if (/^[1-9]$/.test(k)) idx = +k - 1;
    const fwd = () => { if (st.i < n - 1) go(st.i + 1); else { st.phase = 'check'; draw(true); } };
    if (idx >= 0 && idx < x.o.length) { e.preventDefault(); if (st.instant && x.pick !== null) return; x.pick = st.instant ? idx : (x.pick === idx ? null : idx); draw(false); }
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
  function drawRun() {
    const n = st.items.length, x = st.items[st.i];
    bar().forEach(e => root.appendChild(e));
    const wq = !!(window.GNTWide && GNTWide.is()); root.classList.toggle('wq', wq);   // wide screen: the question map stays open on the side
    if (st.grid || wq) root.appendChild(grid());
    const c = h('div', { cls: 'qcard' });
    const chips = h('div', { cls: 'chips' }, [h('span', { cls: 'chip' }, [x.subject])]);
    if (x.gift) chips.appendChild(h('span', { cls: 'chip gift' }, ['🎁 GIFT ×' + x.gift.n]));
    if (x.gift && x.stressed) chips.appendChild(h('span', { cls: 'chip star' }, ['📌 He stressed it too']));
    else if (x.p === 1 && !x.gift) chips.appendChild(h('span', { cls: 'chip star' }, ['📌 He stressed it']));
    if (x.giftonly) chips.appendChild(h('span', { cls: 'chip' }, [GO_TAG]));
    c.appendChild(chips);
    c.appendChild(h('div', { cls: 'stem' }, [x.q]));
    const ol = h('div', { cls: 'opts' });
    if (st.instant && x.pick !== null) { // practice mode, answered: show it straight away
      x.o.forEach((o, i) => {
        const b = h('div', { cls: 'opt' + (isOk(x, i) ? ' ok' : i === x.pick ? ' bad' : ' dim'), html: '<span class="ltr">' + (isOk(x, i) ? '✓' : i === x.pick ? '✕' : L[i]) + '</span><span class="otx"></span>' });
        b.querySelector('.otx').textContent = o; ol.appendChild(b);
      });
      c.appendChild(ol); c.appendChild(feedback(x));
    } else {
      x.o.forEach((o, k) => {
        const b = btn('', () => { x.pick = st.instant ? k : (x.pick === k ? null : k); draw(false); }, { cls: 'opt' + (x.pick === k ? ' sel' : ''), html: '<span class="ltr">' + L[k] + '</span><span class="otx"></span>' });
        b.querySelector('.otx').textContent = o; ol.appendChild(b);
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
      root.appendChild(btn(st._sw ? 'Tap again: the answers you’ve picked show now, and it can’t switch back' : '👁 Show answers as I go from now on', () => { if (!st._sw) { st._sw = 1; draw(false); return; } delete st._sw; toInstant(st); draw(false); }, { cls: 'swbtn' + (st._sw ? ' sure' : '') }));
    }
  }
  function whyNot(q) { // "Why not the others": one line per wrong option, matched by option text (options are shuffled)
    if (!q.w) return null;
    const rows = [];
    q.o.forEach((o, k) => { if (!isOk(q, k) && q.w[o]) rows.push(h('div', { cls: 'wn' }, [h('b', null, ['✗ ' + L[k] + ' ']), q.w[o]])); });
    return rows.length ? h('div', { cls: 'whyn' }, [h('div', { cls: 'whyh' }, ['Why not the others'])].concat(rows)) : null;
  }
  function feedback(q) {
    const ok = isOk(q, q.pick);
    const fb = h('div', { cls: 'fb ' + (ok ? 'ok' : 'bad') }, [h('div', { cls: 'fbt' }, [ok ? 'Correct' : q.pick === null ? 'Not answered. The answer is ' + ansText(q) + '.' : 'The answer is ' + ansText(q) + '.'])]);
    if (q.keydiff) fb.appendChild(h('div', { cls: 'muted', style: 'margin:2px 0 6px' }, ['The Gift’s answer key differs; this answer follows this year’s lecture.']));
    fb.appendChild(h('div', { cls: 'exp' }, [q.e]));
    const wn = whyNot(q); if (wn) fb.appendChild(wn);
    // the notes link: the in-site notes reader at this question's section (signed-in accounts), else the Google Doc
    let nl = null; if (q.n && !/not covered/i.test(q.n) && window.GNTX && GNTX.notesLink) { try { nl = GNTX.notesLink(q, {}); } catch (err) { nl = null; } }
    if (nl) fb.appendChild(nl);
    else if (q.notes && q.n && !/not covered/i.test(q.n)) fb.appendChild(h('a', { cls: 'notes', href: q.notes, target: '_blank', rel: 'noopener' }, ['📖 Notes: ' + q.n + ' ↗']));
    return fb;
  }
  function drawCheck() {
    const un = st.items.map((q, k) => [q, k]).filter(([q]) => q.pick === null), fl = st.items.map((q, k) => [q, k]).filter(([q]) => q.flag);
    bar().forEach(e => root.appendChild(e));
    const box = h('div', { cls: 'sum' }, [h('div', { cls: 'sumt' }, [st.instant ? 'Finish the mock?' : 'Ready to submit?']),
      h('div', { cls: 'mets' }, [
        h('div', { cls: 'met' }, [h('b', null, [String(st.items.length - un.length)]), h('span', null, ['answered'])]),
        h('div', { cls: 'met' }, [h('b', null, [String(un.length)]), h('span', null, ['not answered'])]),
        h('div', { cls: 'met' }, [h('b', null, [String(fl.length)]), h('span', null, ['flagged'])])]),
      h('div', { cls: 'muted', style: 'margin-top:12px' }, ['Tap a number to go back to it. Unanswered questions count as wrong.'])]);
    root.appendChild(box);
    root.appendChild(grid());
    root.appendChild(h('div', { cls: 'sumbtns' }, [btn(st.instant ? 'Finish and see my result' : 'Submit the mock', () => submit(false), { cls: 'primary wide' }), btn('Keep working', () => go(un.length ? un[0][1] : st.i), { cls: 'wide ghost' })]));
  }
  function submit(timeUp) {
    clearInterval(tick);
    const used = st.instant ? (st.elapsed || 0) : Math.min(Date.now(), st.deadline) - st.startedAt;
    const right = st.items.filter(q => isOk(q, q.pick)).length, n = st.items.length;
    st.result = { right, n, pct: Math.round(100 * right / n), used, timeUp: !!timeUp, at: Date.now() };
    st.phase = 'done'; st.filter = 'wrong';
    if (!st.redo) [K_SEEN].concat(Object.keys(MODES).map(ownSeen).filter(k => (ls(k, null) || {})._reset)).forEach(k => { const seen = ls(k, {}); st.items.forEach(q => { seen[q.id] = (seen[q.id] || 0) + 1; }); lsSet(k, seen); }); // a redo uses no new questions
    const hist = ls(K_HIST, []);
    // q: one row per question [id, lecture slug, picked option in its original order (-1 none, -2 not known), flagged, right]
    hist.unshift({ at: st.result.at, right, n, pct: st.result.pct, mins: Math.round(used / 60000), secs: Math.round(used / 1000), practice: !!st.instant, redo: !!st.redo, ids: st.items.map(q => q.id), chg: 1, ...(st.mode && st.mode !== 'all' ? { md: st.mode } : {}),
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
    return { v: 1, title: 'Mock midterm', instant: e.practice, redo: e.redo, mode: modeOf(e.md), items, phase: 'done', filter: 'wrong', result: { right: e.right, n: e.n, pct: e.pct, used: (e.secs || (e.mins || 0) * 60) * 1000, at: e.at }, past: 1 };
  }
  function ring(p) {
    const r = 46, c = 2 * Math.PI * r, off = c * (1 - p / 100);
    return h('div', { cls: 'ring', html: '<svg viewBox="0 0 110 110" width="128" height="128"><circle cx="55" cy="55" r="' + r + '" fill="none" stroke="var(--track)" stroke-width="10"/><circle cx="55" cy="55" r="' + r + '" fill="none" stroke="var(--accent)" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '" transform="rotate(-90 55 55)"/></svg><div class="rv">' + p + '%</div>' });
  }
  function drawResult() {
    const R = st.result;
    const msg = R.pct >= 85 ? 'Excellent. Exam-ready on these.' : R.pct >= 70 ? 'Good. Review the ones you missed.' : R.pct >= 50 ? 'Getting there. The review below will help.' : 'Keep going. Use the review and the notes links.';
    root.appendChild(h('div', { cls: 'sum' }, [h('div', { cls: 'sumt' }, [(R.timeUp ? '⏰ Time’s up · ' : '') + 'Mock midterm' + (MODES[modeOf(st.mode)] ? ' · ' + MODES[modeOf(st.mode)] : '') + (st.instant ? ' · practice' : '') + (st.redo ? ' · redo' : '') + (st.past ? ' · ' + new Date(R.at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) + ', ' + new Date(R.at).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }) : ' · finished')]), ring(R.pct), h('div', { cls: 'summsg' }, [msg]),
      h('div', { cls: 'mets' }, [h('div', { cls: 'met' }, [h('b', null, [R.right + ' / ' + R.n]), h('span', null, ['correct'])]),
        h('div', { cls: 'met' }, [h('b', null, [fmt(R.used)]), h('span', null, [st.instant ? 'time taken' : 'time used'])])])]));
    // by subject
    const by = {}; st.items.forEach(q => { const s = by[q.subject] = by[q.subject] || [0, 0]; s[1]++; if (isOk(q, q.pick)) s[0]++; });
    const sb = h('div', { cls: 'subjbox' }, [h('div', { cls: 'revh', style: 'margin-top:0' }, ['By subject'])]);
    Object.keys(by).sort((a, b) => by[a][0] / by[a][1] - by[b][0] / by[b][1]).forEach(s => {
      const [r, n] = by[s], p = Math.round(100 * r / n);
      sb.appendChild(h('div', { cls: 'srow' }, [h('span', { cls: 'sn' }, [s]), h('span', { cls: 'sbar' }, [h('i', { style: 'width:' + p + '%' })]), h('span', { cls: 'sv' }, [r + '/' + n])]));
    });
    root.appendChild(sb);
    const fl = st.items.filter(q => q.flag), flR = fl.filter(q => isOk(q, q.pick)).length, flW = fl.filter(q => q.pick !== null && !isOk(q, q.pick)).length, flN = fl.length - flR - flW;
    if (fl.length) root.appendChild(h('div', { cls: 'flagsum' }, [h('div', { cls: 'fh' }, ['🚩 Your ' + fl.length + ' flagged question' + (fl.length > 1 ? 's' : '')]),
      h('div', { cls: 'fm' }, [h('div', null, [h('b', { cls: 'u' }, [String(flR + flN)]), h('span', null, [flN ? 'right or not answered' : 'right'])]), h('div', null, [h('b', { cls: 'w' }, [String(flW)]), h('span', null, ['wrong'])])]),
      h('div', { cls: 'fx' }, [(flR + flN ? 'The ' + (flR + flN) + ' you didn’t get wrong are saved to Flagged in your weak spots, so you can go over them again. ' : '') + (flW ? 'Wrong ones are in My mistakes, and stay flagged after you fix them, until you unflag them. ' : '') + 'Flagged one by accident? Unflag it in the review below.'])]));
    root.appendChild(h('div', { cls: 'sumbtns' }, [btn('📝 Start another mock', () => hooks.onNew && hooks.onNew(), { cls: 'primary wide' }), btn('Back to home', () => hooks.onHome && hooks.onHome(), { cls: 'wide ghost' })]));
    // review
    const wrong = st.items.filter(q => !isOk(q, q.pick)).length;
    const tabs = h('div', { cls: 'tabs' }, [btn('Wrong (' + wrong + ')', () => { st.filter = 'wrong'; draw(false); }, { cls: st.filter === 'wrong' ? 'on' : '' })]
      .concat(fl.length ? [btn('🚩 Flagged (' + fl.length + ')', () => { st.filter = 'flag'; draw(false); }, { cls: st.filter === 'flag' ? 'on' : '' })] : [])
      .concat([btn('All (' + st.items.length + ')', () => { st.filter = 'all'; draw(false); }, { cls: st.filter === 'all' ? 'on' : '' })]));
    root.appendChild(h('div', { cls: 'revh' }, ['Review · wrong answers are saved to each lecture’s “My mistakes”']));
    root.appendChild(tabs);
    st.items.forEach((q, k) => {
      if (st.filter === 'wrong' && isOk(q, q.pick)) return;
      if (st.filter === 'flag' && !q.flag) return;
      const c = h('div', { cls: 'qcard rq' });
      c.appendChild(h('div', { cls: 'chips' }, [h('span', { cls: 'chip' }, [(k + 1) + ' · ' + q.subject + ' · ' + q.lecture]), q.gift ? h('span', { cls: 'chip gift' }, ['🎁 GIFT ×' + q.gift.n]) : null, q.gift && q.stressed ? h('span', { cls: 'chip star' }, ['📌 He stressed it too']) : !q.gift && q.p === 1 ? h('span', { cls: 'chip star' }, ['📌 He stressed it']) : null, q.giftonly ? h('span', { cls: 'chip' }, [GO_TAG]) : null]));
      c.appendChild(h('div', { cls: 'stem' }, [q.q]));
      q.o.forEach((o, i) => {
        const cls = 'opt' + (isOk(q, i) ? ' ok' : i === q.pick ? ' bad' : ' dim');
        const b = h('div', { cls, html: '<span class="ltr">' + (isOk(q, i) ? '✓' : i === q.pick ? '✕' : L[i]) + '</span><span class="otx"></span>' });
        b.querySelector('.otx').textContent = o; c.appendChild(b);
      });
      c.appendChild(feedback(q));
      if (q.flag) c.appendChild(btn('🚩 Flagged · tap to unflag', () => { q.flag = false; if (hooks.onUnflag) hooks.onUnflag(q.slug, q.id); keepFlags(); draw(false); }, { cls: 'flagbtn on', style: 'margin-top:10px' }));
      root.appendChild(c);
    });
  }

  return {
    stats: poolStats,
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
