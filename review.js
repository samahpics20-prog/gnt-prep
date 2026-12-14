/* GNT Prep flashcards: spaced repetition with FSRS (ts-fsrs, MIT licence, loaded from fsrs.js only when reviewing).
   Cards come from f-<slug>.json (built from each lecture's Flashcards doc). A lecture's cards join the daily review only
   after "Add to my daily review". Everything is kept in this browser under gntp_fc_* keys, which sync.js backs up:
   gntp_fc_add  {slug: {on, at}}                  lectures in the review
   gntp_fc_st   {cardId: {due, s, d, sd, r, l, ls, st, lr, at}}   FSRS memory state of each card seen
   gntp_fc_hide {cardId: {h, at}}                 cards hidden with "I know this"
   gntp_fc_log  {YYYY-MM-DD: {n, r, ok}}           per study day: new cards seen, review cards rated, review cards remembered
   gntp_fc_cfg  {n, c, at}                         daily new-card limit, daily review cap */
window.GNTCards = (function () {
  const K_ADD = 'gntp_fc_add', K_ST = 'gntp_fc_st', K_HIDE = 'gntp_fc_hide', K_LOG = 'gntp_fc_log', K_CFG = 'gntp_fc_cfg';
  const DEF = { n: 10, c: 60 };
  const ls = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const cache = {};
  async function load(slug) {
    if (!cache[slug]) cache[slug] = fetch('f-' + slug + '.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(slug); return r.json(); })
      .then(d => { d.slug = slug; d.cards.forEach(c => { c.slug = slug; c.lec = d.lecture; c.subj = d.subject; }); return d; })
      .catch(e => { delete cache[slug]; throw e; });
    return cache[slug];
  }
  // a study day runs from 4 a.m. to 4 a.m., like Anki
  const dayKey = t => { const d = new Date((t || Date.now()) - 4 * 3600e3); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const dayEnd = () => { const d = new Date(Date.now() - 4 * 3600e3); d.setHours(0, 0, 0, 0); return d.getTime() + 28 * 3600e3; };
  const cfg = () => Object.assign({}, DEF, ls(K_CFG, {}));
  function setCfg(n, c) { lsSet(K_CFG, { n: Math.max(0, Math.min(100, n | 0)), c: Math.max(5, Math.min(500, c | 0)), at: Date.now() }); }
  const addMap = () => ls(K_ADD, {});
  const added = () => Object.entries(addMap()).filter(([, v]) => v && v.on).sort((a, b) => a[1].at - b[1].at).map(([s]) => s);
  const isAdded = slug => !!(addMap()[slug] || {}).on;
  function setAdded(slug, on) { const m = addMap(); m[slug] = { on: on ? 1 : 0, at: Date.now() }; lsSet(K_ADD, m); }
  // an undone first look leaves a {del, at} marker (so sync can't bring the old state back); it counts as never seen
  const rawStates = () => ls(K_ST, {});
  const states = () => { const S = rawStates(), o = {}; for (const k in S) if (S[k] && !S[k].del) o[k] = S[k]; return o; };
  const hidden = () => { const h = ls(K_HIDE, {}); const o = {}; for (const k in h) if (h[k] && h[k].h) o[k] = 1; return o; };
  const today = () => (ls(K_LOG, {})[dayKey()] || { n: 0, r: 0, ok: 0 });
  function logAdd(kind, ok) {
    const L = ls(K_LOG, {}), k = dayKey(), e = L[k] || { n: 0, r: 0, ok: 0 };
    e[kind]++; if (ok) e.ok++; L[k] = e;
    const keys = Object.keys(L).sort(); while (keys.length > 120) delete L[keys.shift()]; // keep about 4 months
    lsSet(K_LOG, L);
  }

  // ---- FSRS (loaded on demand) ----
  let fsrsP = null;
  function fsrs() {
    if (!fsrsP) fsrsP = new Promise((res, rej) => {
      if (window.FSRS) return res(window.FSRS);
      const s = document.createElement('script'); s.src = 'fsrs.js?v=6.0.1'; s.onload = () => res(window.FSRS); s.onerror = () => { fsrsP = null; rej(new Error('fsrs')); };
      document.head.appendChild(s);
    }).then(F => ({ F, f: F.fsrs(F.generatorParameters({ enable_fuzz: true, request_retention: 0.9, enable_short_term: true })) }));
    return fsrsP;
  }
  const toCard = (F, x, now) => x ? { due: new Date(x.due), stability: x.s, difficulty: x.d, elapsed_days: 0, scheduled_days: x.sd, reps: x.r, lapses: x.l,
    learning_steps: x.ls || 0, state: x.st, last_review: x.lr ? new Date(x.lr) : undefined } : F.createEmptyCard(now);
  const fromCard = c => ({ due: +c.due, s: c.stability, d: c.difficulty, sd: c.scheduled_days, r: c.reps, l: c.lapses, ls: c.learning_steps || 0, st: c.state,
    lr: c.last_review ? +c.last_review : Date.now(), at: Date.now() });
  const fmtIv = ms => { const m = ms / 60000; return m < 60 ? Math.max(1, Math.round(m)) + 'm' : m < 1440 ? Math.round(m / 60) + 'h' : m < 43200 ? Math.round(m / 1440) + 'd' : m < 525600 ? (m / 43200).toFixed(m < 129600 ? 1 : 0).replace('.0', '') + 'mo' : (m / 525600).toFixed(1).replace('.0', '') + 'y'; };
  async function preview(card) {   // the interval each button would give
    const { F, f } = await fsrs(), now = new Date(), st = states()[card.id];
    const r = f.repeat(toCard(F, st, now), now);
    return [1, 2, 3, 4].map(g => fmtIv(r[g].card.due - now));
  }
  async function rate(card, grade) {   // grade 1 Forgot, 2 Hard, 3 Good, 4 Easy; returns the new state and an undo token
    const { F, f } = await fsrs(), now = new Date(), S = rawStates(), prev = S[card.id] && !S[card.id].del ? S[card.id] : null;
    const L = ls(K_LOG, {}), day = dayKey(), logPrev = L[day] ? Object.assign({}, L[day]) : null;
    const next = f.next(toCard(F, prev, now), now, grade).card;
    S[card.id] = fromCard(next); lsSet(K_ST, S);
    if (!prev) logAdd('n'); else if (prev.st === 2) logAdd('r', grade > 1);
    return { st: S[card.id], undo: { id: card.id, prev, day, logPrev } };
  }
  function undo(t) {   // put a card back exactly as it was before the last rating
    if (!t) return; const S = rawStates(), now = Date.now();
    S[t.id] = t.prev ? Object.assign({}, t.prev, { at: now }) : { del: 1, at: now }; lsSet(K_ST, S);
    const L = ls(K_LOG, {}); if (t.logPrev) L[t.day] = t.logPrev; else delete L[t.day]; lsSet(K_LOG, L);
  }

  // ---- today's queue ----
  async function lectures() { const out = []; for (const s of added()) { try { out.push(await load(s)); } catch (e) { } } return out; }
  async function queue() {
    const ds = await lectures(), S = states(), H = hidden(), c = cfg(), t = today(), end = dayEnd();
    const learn = [], rev = [], fresh = [];
    ds.forEach(d => d.cards.forEach(x => {
      if (H[x.id]) return; const s = S[x.id];
      if (!s) fresh.push(x);
      else if (s.due <= end) (s.st === 2 ? rev : learn).push(x);
    }));
    const byDue = (a, b) => S[a.id].due - S[b.id].due;
    learn.sort(byDue); rev.sort(byDue);
    const revLeft = Math.max(0, c.c - t.r), reviews = rev.slice(0, revLeft);
    const paused = rev.length + t.r >= c.c;          // keeping up comes first: no new cards on a day the reviews fill the cap
    const news = paused ? [] : fresh.slice(0, Math.max(0, c.n - t.n));
    return { learn, reviews, news, dueAll: rev.length, behind: rev.length > revLeft, paused, fresh: fresh.length, cfg: c, today: t };
  }
  async function summary() {
    if (!added().length) return { empty: true };
    const q = await queue(), n = q.learn.length + q.reviews.length + q.news.length;
    return { n, minutes: Math.max(1, Math.round(n / 3)), behind: q.behind, paused: q.paused, newCount: q.news.length, dueCount: q.learn.length + q.reviews.length };
  }
  async function tomorrow() {   // cards falling due by the end of tomorrow (reviews only)
    const ds = await lectures(), S = states(), H = hidden(), end = dayEnd() + 864e5; let n = 0;
    ds.forEach(d => d.cards.forEach(x => { const s = S[x.id]; if (s && !H[x.id] && s.due <= end) n++; }));
    return Math.min(n, cfg().c);
  }
  async function lectureInfo(slug) {
    const d = await load(slug), S = states(), H = hidden();
    let learned = 0, seen = 0, hid = 0;
    d.cards.forEach(x => { if (H[x.id]) hid++; const s = S[x.id]; if (s) { seen++; if (s.st === 2) learned++; } });
    return { total: d.cards.length, learned, seen, hidden: hid, toCome: d.cards.length - seen - hid, added: isAdded(slug) };
  }
  function hide(id, on) { const h = ls(K_HIDE, {}); h[id] = { h: on === false ? 0 : 1, at: Date.now() }; lsSet(K_HIDE, h); }
  const hiddenCount = () => Object.keys(hidden()).length;
  function unhideAll() { const h = ls(K_HIDE, {}), now = Date.now(); Object.keys(h).forEach(k => { if (h[k].h) h[k] = { h: 0, at: now }; }); lsSet(K_HIDE, h); }
  async function bump(slug, wrongIds) {   // a wrong quiz answer brings its linked flashcard back today (only cards already in the review)
    if (!wrongIds || !wrongIds.length) return;
    let d; try { d = await load(slug); } catch (e) { return; }
    const w = new Set(wrongIds), S = rawStates(), now = Date.now(); let ch = false;
    const hit = (id, src) => { const s = S[id]; if (s && !s.del && s.st === 2 && s.due > now && src && src.some(i => w.has(i))) { s.due = now; s.at = now; ch = true; } };
    if (isAdded(slug)) d.cards.forEach(x => hit(x.id, x.src));
    // a revision lecture links its quiz questions to the cards of the lectures it revises (cover: [{s, ids}], links: {cardId: [quiz ids]})
    if (d.links) (d.cover || []).forEach(c => { if (isAdded(c.s)) c.ids.forEach(id => hit(id, d.links[id])); });
    if (ch) lsSet(K_ST, S);
  }
  function stats() {
    const L = ls(K_LOG, {}), days = [];
    for (let i = 6; i >= 0; i--) { const k = dayKey(Date.now() - i * 864e5), e = L[k]; days.push({ k, did: !!(e && (e.n || e.r)), today: i === 0 }); }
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
  return { load, cfg, setCfg, added, isAdded, setAdded, states, queue, summary, tomorrow, lectureInfo, rate, undo, preview, hide, hiddenCount, unhideAll, bump, stats, anki, fsrs, dayKey };
})();
