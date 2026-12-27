/* Reviews and Weekly revision.
   Every question answered on the site goes through GNTRev.answered: the lecture's own page counts it (gntp_out, elsewhere.js), and a lecture whose
   Priority 1 MCQs have all been answered once more gets its next review ticked: First, Second, Third (they are checklists, gntp_sheets: r1, r2, r3).
     gntp_rev = { at, set: { off, n, at }, q: { slug: { id: t } }, c: { slug: t }, f: { slug: t }, w: { week: { id: t } }, wc: { week: t }, asked }
     Times are in seconds. q: Priority 1 MCQs answered in the round that is going on. c: when that round began (what is older doesn't count). f: when the
     last round was completed. w, wc: the same for a weekly revision, by the week's first day. A time below 0: the answer was taken back (a deleted mock).
     set.n: 0 each lecture's next review, 1 to 3 always that one. */
window.GNTRev = (function () {
  const K = 'gntp_rev', NAME = ['First review', 'Second review', 'Third review'], RID = ['r1', 'r2', 'r3'], ALIAS = [/^(first|1st) review$/i, /^(second|2nd) review$/i, /^(third|3rd) review$/i], DAY = 864e5;
  const obj = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {}, sec = t => Math.floor((t || Date.now()) / 1000);
  const norm = v => { v = obj(v); return { at: v.at || 0, set: obj(v.set), q: obj(v.q), c: obj(v.c), f: obj(v.f), w: obj(v.w), wc: obj(v.wc), asked: v.asked || 0 }; };
  const read = () => norm(ls(K, null)), save = v => { v.at = Date.now(); lsSet(K, v); };
  const on = () => !read().set.off, which = () => Math.max(0, Math.min(3, read().set.n || 0));
  const ids = (v, k, s) => { const c = v[k === 'q' ? 'c' : 'wc'][s] || 0, o = obj(v[k][s]); return Object.keys(o).filter(i => o[i] > c); };
  const put = (v, k, s, id, t) => { const o = v[k][s] = Object.assign({}, v[k][s]); if (Math.abs(o[id] || 0) < Math.abs(t)) o[id] = t; };
  function merge(x, y) {   // two devices: every answer is kept, the later time for the same question; the settings go with the newer choice
    const a = norm(x), b = norm(y), o = { at: Math.max(a.at, b.at), set: (a.set.at || 0) >= (b.set.at || 0) ? a.set : b.set, q: {}, c: {}, f: {}, w: {}, wc: {}, asked: Math.max(a.asked, b.asked) };
    ['c', 'f', 'wc'].forEach(k => [a, b].forEach(z => { for (const s in z[k]) o[k][s] = Math.max(o[k][s] || 0, z[k][s]); }));
    [['q', 'c'], ['w', 'wc']].forEach(([k, c]) => [a, b].forEach(z => { for (const s in z[k]) for (const i in obj(z[k][s])) { const t = z[k][s][i]; if (Math.abs(t) > (o[c][s] || 0)) { o[k][s] = o[k][s] || {}; if (Math.abs(t) > Math.abs(o[k][s][i] || 0)) o[k][s][i] = t; } } }));
    return o;
  }

  /* ---- the three checklists ---- */
  const sheets = () => obj(obj(ls('gntp_sheets', null)).x);
  /** The checklist of a review: its own, or one this person had already made under that name. */
  function idOf(n) { const X = sheets(); if (X[RID[n]]) return RID[n]; return Object.keys(X).find(i => X[i] && !X[i].d && ALIAS[n].test(String(X[i].n || '').trim())) || RID[n]; }
  const blank = n => ({ n: NAME[n], s: 'all', c: n + 1, at: 1, t: {} });
  /** What more.js adds to the list of checklists: a review without a tick shows only while the ticks are automatic. */
  const extra = () => on() ? [0, 1, 2].map(n => [idOf(n), n]).filter(([i, n]) => i === RID[n] && !sheets()[i]).map(([i, n]) => [i, blank(n)]) : [];
  const roundOf = id => [0, 1, 2].find(n => idOf(n) === id);
  const ticks = n => obj(obj(sheets()[idOf(n)]).t);
  /** Which reviews a lecture (its row in My lectures) has had: [time or 0, ...] */
  const had = row => [0, 1, 2].map(n => Math.max(0, ticks(n)[row] || 0));

  /* ---- a round is complete: its tick ---- */
  const target = row => { const h = had(row), n = which(); return n ? (h[n - 1] ? -1 : n - 1) : h.findIndex(t => !t); };
  const p1 = d => { const m = d.items.filter(x => x.k === 'mcq'), p = m.filter(x => x.p === 1); return p.length ? p : m; };
  let news = [], T = 0;
  function tell() {   // one message for everything that was completed in this moment
    const A = news; news = []; if (!A.length || !window.toast) return; const one = A.length === 1, n = A[0].n, same = A.every(x => x.n === n);
    toast((one ? NAME[n] + ' done: ' + esc(A[0].t) : pl(A.length, 'lecture') + ' ticked in ' + (same ? NAME[n] : 'your reviews')), () => { A.forEach(x => GNTMore.sheetTick(idOf(x.n), [x.row], false)); });
  }
  async function complete(slug, now) {
    const v = read(); v.c[slug] = now; v.f[slug] = now; delete v.q[slug]; save(v); if (!window.GNTTrk || !window.GNTMore) return;
    const L = await lectures(), M = window.GNTTrackMatch(GNTTrk.ordered(false), L);
    GNTTrk.rowOf(slug, L).forEach(r => { const last = Math.max(...had(r.id)) / 1000, n = target(r.id); if (n < 0 || !(M[r.id] || []).every(s => s === slug || (v.f[s] || 0) > last)) return;
      GNTMore.sheetTick(idOf(n), [r.id], true); news.push({ n, row: r.id, t: r.t }); });
    clearTimeout(T); T = setTimeout(tell, 900);
  }
  /** Has this lecture's round been completed? The very first one also counts what was answered in its quiz before this existed. */
  async function check(slug) {
    if (!read().q[slug]) return; const d = await data(slug), v = read(), P = p1(d); if (v.set.off || !v.q[slug]) return; if (!P.length) return; const have = new Set(ids(v, 'q', slug));
    if (!v.f[slug] && typeof best(slug).p1 !== 'number') { const r = run(slug, P[0].p === 1 ? 'p1' : 'all'); ((r && r.s && r.s.items) || []).forEach(x => { if (x.done) have.add(x.id); }); const o = window.GNTOut && GNTOut.forQuiz(slug, d.items); Object.keys(o || {}).forEach(i => have.add(i)); }
    if (P.every(x => have.has(x.id))) await complete(slug, sec());
  }
  /** Answers that came another way (the widget, Claude, another device): lectures that may have been completed by them. */
  async function sweep() { const v = read(); if (v.set.off) return; for (const s of Object.keys(v.q)) { try { await check(s); } catch (e) { return; } } }

  /* ---- an answer, wherever it is given ---- */
  /** list: [{ slug, id, k: 'mcq' | 'card', pick: the choice's words | v: its place in the lecture's file, rate, own: 1 in the lecture's own quiz }]. o: { at, week } */
  async function answered(list, o) {
    o = o || {}; const at = o.at || Date.now(), by = {}; list.forEach(x => { if (x.slug && x.slug !== 'undefined') (by[x.slug] = by[x.slug] || []).push(x); });
    if (o.week) { const v = read(); list.forEach(x => put(v, 'w', o.week, x.id, sec(at))); save(v); }
    for (const slug in by) {
      let d; try { d = await data(slug); } catch (e) { continue; } const F = {}, now = {}; cache[slug].items.forEach(x => { F[x.id] = x; }); d.items.forEach(x => { now[x.id] = x; }); const P = new Set(p1(d).map(x => x.id)); let n = 0;
      if (window.GNTOut) GNTOut.local(slug, cache[slug].items, by[slug].filter(x => !x.own && F[x.id]).map(x => { const f = F[x.id], v = f.k === 'card' ? ['got', 'partly', 'missed'].indexOf(x.rate) : x.v !== undefined ? x.v : (f.o || []).indexOf(x.pick); return [x.id, v, at, f]; }).filter(r => r[1] >= 0));
      const v = read(); if (!v.set.off) { by[slug].forEach(x => { if (P.has(x.id)) { put(v, 'q', slug, x.id, sec(at)); n++; } }); if (n) { save(v); await check(slug); } }
      if (window.GNTOut && by[slug].some(x => !x.own)) GNTOut.settle(slug, d);
    }
  }
  /** From the connector, into the progress that is about to be saved (sync.js). The ticks follow in sweep(). */
  function fromOut(D, e) { if (((e.f || 0) & 5) !== 1) return; const v = norm(D[K]); if (v.set.off) return; v.q = Object.assign({}, v.q); put(v, 'q', e.slug, e.id, sec(e.at)); v.at = Date.now(); D[K] = v; }
  /** A mock was deleted: what was answered in it (at that moment) no longer counts. */
  function takeBack(at) { if (window.GNTOut) GNTOut.takeBack(at); const v = read(), t = sec(at), now = sec(); let n = 0; for (const s in v.q) for (const i in v.q[s]) if (v.q[s][i] === t) { v.q[s] = Object.assign({}, v.q[s], { [i]: -now }); n++; } if (n) save(v); }

  /* ---- weeks: what was ticked as studied, by the day it was ticked. A week begins on Sunday ---- */
  const day0 = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return +d; }, plus = (t, n) => { const d = new Date(t); d.setDate(d.getDate() + n); return +d; }, sun = t => plus(day0(t), -new Date(t).getDay());
  const keyOf = t => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const fmt = (t, m) => new Date(t).toLocaleDateString('en-GB', m ? { day: 'numeric', month: 'short' } : { day: 'numeric' }), span = (a, b) => fmt(a, new Date(a).getMonth() !== new Date(b).getMonth()) + '–' + fmt(b, true);
  /** [{ k, a, b, name, dates, n, rows: [{ r, at, slugs }] newest first, slugs }], the newest week first; what was ticked all at once has no day of its own and stands at the end ({ bulk: 1 }). */
  function weeks(L) {
    const x = GNTTrk.read().x, M = window.GNTTrackMatch(GNTTrk.ordered(false), L), A = GNTTrk.rows.filter(r => (x[r.id] || {}).s && x[r.id].at > 1e12).map(r => ({ r, at: x[r.id].at, slugs: M[r.id] || [] })), same = {}; A.forEach(o => { same[o.at] = (same[o.at] || 0) + 1; });
    const W = {}, B = {}, now = sun(Date.now()); A.forEach(o => { if (same[o.at] > 4) (B[o.at] = B[o.at] || []).push(o); else { const k = sun(o.at); (W[k] = W[k] || []).push(o); } });
    const first = Math.min(...Object.keys(W).map(Number)), sorted = l => l.sort((a, b) => b.at - a.at || b.r.n - a.r.n), all = l => [...new Set(l.flatMap(o => o.slugs))];
    const out = Object.keys(W).map(Number).sort((a, b) => b - a).map(a => { const b = plus(a, 6), ago = Math.round((now - a) / DAY / 7), n = Math.round((a - first) / DAY / 7) + 1; return { k: keyOf(a), a, b, n, name: ago === 0 ? 'This week' : ago === 1 ? 'Last week' : 'Week ' + n, dates: span(a, b), rows: sorted(W[a]), slugs: all(W[a]) }; });
    return out.concat(Object.keys(B).map(Number).sort((a, b) => b - a).map(t => ({ k: 't' + t, bulk: 1, name: 'Ticked together', dates: fmt(t, true), rows: sorted(B[t]), slugs: all(B[t]) }))).filter(w => w.rows.length);
  }
  /** The week that opens by itself: this one from Thursday on, before that the last one with lectures. */
  function usual(W) { const D = W.filter(w => !w.bulk), t = D[0] && D[0].name === 'This week' ? D[0] : null; return (t && new Date().getDay() > 3 ? t : D.find(w => w !== t)) || t || W[0] || null; }

  const weekDone = k => ids(read(), 'w', k), weekAgain = k => { const v = read(); v.wc[k] = sec(); delete v.w[k]; save(v); };
  function setTo(o) { const v = read(); v.set = Object.assign({}, v.set, o, { at: Date.now() }); if (v.set.off) v.q = {}; save(v); }

  /* ---- lectures whose Priority 1 was finished before this began: offered once ---- */
  async function before() { const v = read(); if (v.asked || v.set.off || !window.GNTTrk) return []; const L = await lectures(), M = window.GNTTrackMatch(GNTTrk.ordered(false), L); return GNTTrk.rows.filter(r => { const s = M[r.id] || []; return s.length && !had(r.id).some(Boolean) && s.every(k => typeof best(k).p1 === 'number'); }).map(r => r.id); }
  const asked = () => { const v = read(); v.asked = Date.now(); save(v); };

  /* ---- how far the round of one lecture is, for its page ---- */
  function state(slug, d, rows) { if (!on() || !rows.length) return null; const P = p1(d), v = read(), have = new Set(ids(v, 'q', slug)); if (!v.f[slug] && typeof best(slug).p1 !== 'number') { const r = run(slug, P[0] && P[0].p === 1 ? 'p1' : 'all'); ((r && r.s && r.s.items) || []).forEach(x => { if (x.done) have.add(x.id); }); Object.keys((window.GNTOut && GNTOut.forQuiz(slug, d.items)) || {}).forEach(i => have.add(i)); }
    const h = had(rows[0].id), t = target(rows[0].id), last = h.reduce((a, x, i) => x > (a < 0 ? 0 : h[a]) ? i : a, -1); return { of: P.length, n: P.filter(x => have.has(x.id)).length, next: t < 0 ? '' : NAME[t], last: last < 0 ? '' : NAME[last], at: last < 0 ? 0 : h[last] }; }
  return { on, which, setTo, answered, merge, fromOut, takeBack, sweep, idOf, blank, extra, roundOf, had, weeks, usual, weekDone, weekAgain, before, asked, state, NAME, RID };
})();

/* The settings of the automatic ticks, opened from wherever they are mentioned */
function reviewSheet(done){
  const R = GNTRev, W = [['0', 'Each lecture’s next one', 'The first round ticks First review, the round after it Second, then Third'], ['1', 'First review', ''], ['2', 'Second review', ''], ['3', 'Third review', '']];
  const html = () => { const on = R.on(), n = String(R.which()); return '<button type="button" class="rvs" role="switch" data-ro aria-checked="'+on+'"><span class="tx"><b>Tick my reviews automatically</b><small>'+(on ? 'On' : 'Off. You tick them yourself')+'</small></span><span class="tg"></span></button>'
    + '<p class="rvp">When you’ve answered every Priority 1 MCQ of a lecture, its review is ticked for you. It doesn’t matter where you answer them: the lecture’s page, a set, Weekly revision or a mock.</p>'
    + '<div class="rvw'+(on ? '' : ' off')+'"><b class="q">Which review are you on?</b><div class="rvc" role="radiogroup" aria-label="Which review are you on?">'+W.map(w => '<button type="button" role="radio" data-rn="'+w[0]+'" aria-checked="'+(n===w[0])+'"'+(on ? '' : ' disabled')+'><span class="tx"><b>'+w[1]+'</b>'+(w[2] ? '<small>'+w[2]+'</small>' : '')+'</span><i>'+gi('check', 15)+'</i></button>').join('')+'</div></div>'
    + '<p class="rvp">If your review is more than questions, switch this off and tick First, Second and Third review yourself in My lectures. Ticks you already have stay.</p>'; };
  const s = sheet('Reviews', html(), 'mid'), b = $('.bd', s.el); b.classList.add('rvb');
  b.onclick = e => { const x = e.target.closest('button'); if(!x) return; if('ro' in x.dataset) R.setTo({ off: R.on() ? 1 : 0 }); else if(x.dataset.rn) R.setTo({ n: +x.dataset.rn }); else return; const q = 'ro' in x.dataset ? '[data-ro]' : '[data-rn="'+x.dataset.rn+'"]'; b.innerHTML = html(); const f = $(q, b); if(f) f.focus({ preventScroll: true }); if(done) done(); };
}
const reviewLine = () => GNTRev.on() ? (GNTRev.which() ? 'Automatic, for your '+GNTRev.NAME[GNTRev.which()-1].toLowerCase() : 'Ticked automatically') : 'You tick them yourself';

/* ---- My own set, Weekly revision: #/mock/week, #/mock/week/saq ---- */
const ownTabs = wk => '<nav class="seg which own2" aria-label="Which set">'+[['', '#/mock/own', 'own', 'My own mix'], ['1', '#/mock/week', 'calendar', 'Weekly revision']].map(a => '<a href="'+a[1]+'"'+(!!a[0]===!!wk ? ' aria-current="page"' : '')+' data-ow="'+a[0]+'">'+gi(a[2], 19)+a[3]+'</a>').join('')+'</nav>';
const WSIZES = { mcq: [20, 30, 40, 60, 999], card: [5, 10, 15, 20, 999] }, weekSel = kind => { const o = selOf('mix/week', kind); if(!SKIND.some(k => k[0]===o.m)) o.m = 'p1'; if(!WSIZES[kind].includes(+o.n)) o.n = kind==='card' ? 10 : 30; return o; };
let WKNOW = '';   // the week chosen by hand, until the site is opened again
function weekSheet(W, now, pickW){
  const P = {}, s = sheet('Which week?', '<div class="wks">'+W.map(w => '<button type="button" data-wk="'+w.k+'" aria-pressed="'+(w===now)+'"><span class="tx"><b>'+w.name+'</b><small>'+(w.bulk ? w.dates+', no study days kept' : w.dates+(/^Week/.test(w.name) ? '' : ' · Week '+w.n))+'</small></span><span class="bds">'+[...new Set(w.rows.map(o => o.r.s))].slice(0, 5).map(x => bead(x, 26)).join('')+'</span><em>'+pl(w.rows.length, 'lecture')+'</em><i>'+gi('check', 16)+'</i></button>').join('')+'</div><p class="rvp">The weeks follow the days you ticked your lectures as studied. A week runs from Sunday to Saturday.</p>', 'mid');
  s.el.addEventListener('click', e => { const b = e.target.closest('[data-wk]'); if(!b) return; s.close(); pickW(b.dataset.wk); });
}
async function weekHome(tab){
  if(window.GNTSaqx) GNTSaqx.stop();
  const L = await lectures(), W = GNTRev.weeks(L); let wk = W.find(w => w.k===WKNOW) || GNTRev.usual(W), saq = tab==='saq', all = false, ST = null; const wide = GNTWide.is();
  page('own', {});
  app.innerHTML = '<a class="backl" href="#/mock">'+gi('back', 18)+'Exams</a><div class="mt">'+tile('own')+'<div><h1 class="pt">My own set</h1><p>Go over the lectures you studied in one week</p></div></div>'+ownTabs(1)+'<div class="lay wkl" data-gxown="1"><div><div id="olds"></div><section class="card wkc" id="wkc" aria-label="Weekly revision"></section></div><div class="side"><section class="card set" id="pset" aria-label="The set"></section></div></div><div class="wkbar" id="wkbar"></div>';
  const C = document.getElementById('wkc'), S = document.getElementById('pset');
  if(!wk){ C.innerHTML = '<div class="wk0">'+tile('calendar')+'<b>No week to go over yet</b><p>Tick each lecture as studied when you finish it. At the end of the week they wait for you here.</p><a class="btn main" href="#/lectures">Open My lectures</a></div>'; S.parentNode.remove(); app.querySelector('.wkbar').remove(); return; }
  const kind = () => saq ? 'card' : 'mcq', one = () => saq ? 'SAQ' : 'MCQ', sel = () => weekSel(kind()), T0 = new Date().setHours(0, 0, 0, 0), dayOf = t => t >= T0 ? 'today' : t >= T0-864e5 ? 'yesterday' : new Date(t).toLocaleDateString('en-GB', { weekday: 'long' });
  const drawOld = () => { const k = saq ? 'saq-week' : 'week', r = run(subjKey(MIXS), k); document.getElementById('olds').innerHTML = !r ? '' : '<section class="card go2" style="--h:var(--accent)"><span class="ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="43"/><circle class="fi" cx="50" cy="50" r="43" pathLength="100" stroke-dasharray="'+Math.max(3, Math.round(100*r.pos/Math.max(1, r.total)))+' 100"/></svg><span class="in3"><span>'+Math.min(r.pos+1, r.total)+'</span></span></span><div class="tx"><b>Set in progress</b><span>Question '+Math.min(r.pos+1, r.total)+' of '+r.total+'</span></div><a class="btn" href="#/subject/mix/'+k+'">Resume</a></section>'; };
  function drawWeek(){
    const A = wk.rows, few = !wide && A.length > 5 && !all, N = ST && ST.by || {}, one1 = one(), line = o => { const l = L.find(z => z.slug===o.slugs[0]), c = o.slugs.map(s => N[s]).filter(Boolean).reduce((a, z) => [a[0]+z[0], a[1]+z[1]], [0, 0]), ok = c[1] > 0 && c[0]>=c[1];
      return '<li>'+(l ? beadL(l.slug, l.lecture, o.r.s, 42) : bead(o.r.s, 42))+'<span class="tx"><b>'+esc(o.r.t)+'</b><small>'+esc(o.r.s)+(wk.bulk ? '' : ', '+dayOf(o.at))+'</small></span><span class="n1'+(ok ? ' ok' : '')+'">'+(!l ? 'Not on the site yet' : !ST ? '' : !c[1] ? 'None' : ok ? gi('check', 16)+'Done' : c[0] ? c[0]+' of '+c[1] : pl(c[1], one1))+'</span></li>'; };
    C.innerHTML = '<div class="wkh"><button type="button" class="wkb" id="wkp" aria-haspopup="dialog">'+tile('calendar')+'<span class="tx"><b>'+wk.name+'</b><small>'+(wk.bulk ? wk.dates : wk.dates)+', '+pl(A.length, 'lecture')+'</small></span></button><button type="button" class="gear" id="wkg" aria-label="Choose another week">'+gi('settings', 22)+'</button></div>'
      + '<div class="wkp"><span class="bar" style="--h:var(--accent)"><i style="width:'+(ST && ST.total ? 100*ST.done/ST.total : 0)+'%"></i></span><p role="status">'+(!ST ? '&nbsp;' : !ST.total ? 'No '+one1+'s like this in these lectures.' : ST.done>=ST.total ? '<b>This week is done.</b> All '+ST.total+' '+one1+'s answered.' : '<b>'+ST.done+' of '+ST.total+'</b> '+one1+'s done')+'</p></div>'
      + '<ul class="wkul">'+(few ? A.slice(0, 4) : A).map(line).join('')+'</ul>'+(few ? '<button type="button" class="wkall" id="wka">Show all '+A.length+gi('down', 16)+'</button>' : ''); }
  function drawSet(){
    const o = sel(), K = SKIND.find(k => k[0]===o.m), qn = (t, d, x) => '<div class="qn"><div class="l"><b>'+t+'</b><span>'+(d || '')+'</span></div>'+x+'</div>', left = ST ? ST.total-ST.done : 0, over = ST && ST.total && !left, n = Math.min(+o.n, left || (ST ? ST.total : 0)), y = scrollY;
    S.innerHTML = '<div class="seg tabk" role="tablist"><button type="button" role="tab" data-t="" aria-selected="'+!saq+'">MCQs</button><button type="button" role="tab" data-t="1" aria-selected="'+saq+'">SAQs</button></div>'
      + qn('Questions', K[3], '<div class="seg au" role="group" aria-label="Questions">'+SKIND.map(k => '<button type="button" data-pm="'+k[0]+'" aria-pressed="'+(o.m===k[0])+'">'+gi(k[2], 18)+k[1]+'</button>').join('')+'</div>')
      + qn('How many at a time', '', '<div class="seg" role="group" aria-label="How many at a time">'+WSIZES[kind()].map(v => '<button type="button" data-n="'+v+'" aria-pressed="'+(+o.n===v)+'">'+(v===999 ? 'All' : v)+'</button>').join('')+'</div>')
      + '<div class="wkn">'+gi(GNTRev.on() ? 'check' : 'info', 18)+'<p>'+(GNTRev.on() ? 'These answers count on each lecture’s page. When a lecture’s Priority 1 MCQs are all done, its '+(GNTRev.which() ? GNTRev.NAME[GNTRev.which()-1] : 'next review')+' is ticked for you.' : 'These answers count on each lecture’s page. Your reviews are not ticked automatically.')+' <button type="button" class="lnk" id="wkr">Change</button></p></div>'
      + '<div class="ownbar" id="psum"><button type="button" class="btn main st" id="pgo"'+(ST && !ST.total ? ' disabled' : '')+'>'+(!ST ? 'Start' : !ST.total ? 'Nothing to start' : over ? 'Go over this week again' : (ST.done ? 'Continue with ' : 'Start ')+(n===left && left > 1 ? (ST.done ? 'the last ' : 'all ')+n+' ' : n+' ')+one()+(n===1 ? '' : 's'))+'</button></div>';
    const bar = document.getElementById('wkbar'); bar.innerHTML = ''; if(!wide){ const p = $('#psum', S), g = $('#pgo', p); bar.append(g); p.remove(); S.style.paddingBottom = '16px'; }   // on a phone Start stays in view
    window.scrollTo(0, y); }
  async function count(){ const k = JSON.stringify([wk.k, sel().m, saq]), now = () => C.isConnected && k===JSON.stringify([wk.k, sel().m, saq]); let r; try{ r = await GNTMock.subject.week(wk.slugs, sel().m, kind(), GNTRev.weekDone(wk.k)); }catch(e){ return; } if(!now()) return; ST = r; drawWeek(); drawSet(); }
  const redo = () => { ST = null; drawWeek(); drawSet(); drawOld(); count(); }, open = () => weekSheet(W, wk, k => { wk = W.find(w => w.k===k) || wk; WKNOW = wk.k; all = false; redo(); GNTMove.fade([C, S]); });
  app.querySelector('.own2').addEventListener('click', e => { const a = e.target.closest('a'); if(!a) return; e.preventDefault(); if(a.dataset.ow) open(); else location.replace('#/mock/own'+(saq ? '/saq' : '')); });   // Weekly revision tapped again: which week?
  C.addEventListener('click', e => { if(e.target.closest('#wkp,#wkg')) open(); else if(e.target.closest('#wka')){ all = true; drawWeek(); } });
  const act = async e => { const b = e.target.closest('button'); if(!b) return; const d = b.dataset, foc = q => { const n = $(q, S); if(n) n.focus({ preventScroll: true }); };
    if('t' in d){ if(!!d.t===saq) return; saq = !!d.t; try{ history.replaceState(history.state, '', '#/mock/week'+(saq ? '/saq' : '')); HERE = 'mock/week'+(saq ? '/saq' : ''); }catch(x){} redo(); return foc('[data-t="'+d.t+'"]'); }
    if(d.pm){ setSel('mix/week', kind(), { m: d.pm, n: +sel().n }); redo(); return foc('[data-pm='+d.pm+']'); }
    if(d.n){ setSel('mix/week', kind(), { n: +d.n, m: sel().m }); drawSet(); return foc('[data-n="'+d.n+'"]'); }
    if(b.id==='wkr') return reviewSheet(drawSet);
    if(b.id==='pgo'){ if(ST && ST.total && ST.done>=ST.total) GNTRev.weekAgain(wk.k); setSel('mix/week', kind(), { m: sel().m, n: +sel().n, wk: wk.k, sl: wk.slugs, nm: wk.bulk ? wk.name+', '+wk.dates : wk.dates }); location.hash = '#/subject/mix/'+(saq ? 'saq-week' : 'week')+'/new'; } };
  S.addEventListener('click', act); document.getElementById('wkbar').addEventListener('click', act);
  drawWeek(); drawSet(); drawOld(); count(); warmExams();
}
