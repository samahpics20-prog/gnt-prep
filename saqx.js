/* SAQ exam: one case, with short questions from many subjects hung on it, like the final's SAQ paper.
   The answers are written on paper; afterwards every point of the model answer is ticked or not, and that is the mark.
   Cases: saqx.json {minutes, p1:{lecture slug: [ids of its Priority 1 SAQs]}, cases:[{id, theme, g (1 most subjects come together, 2, 3), opening,
   questions:[{lead, q, subject, slug, c:[ids of the lectures' SAQs it asks], gift, stressed, marks, points:[{t, m}], also, trap}]}]}. Every Priority 1 SAQ is in one of them.
   A question with s (1, or 2: its notes speak of the patient) makes sense without its case: those also make the mixed exams, which have no theme (id 'mix', qs: ["case#number"]).
   ys: the yield of every Priority 1 SAQ (0-100: in the Gift and stressed first, then stressed, then the rest of the Gift), gf: the Gift's SAQs, tw: twins {id: the id it is counted as}.
   q.sa {q, also, trap}: the same question in words that need no patient, for the mixed ones. q.gn: how often it came.
   Saved with the account: gntp_saqx_cur (the open paper exam), gntp_saqx_q (the open Quick set), one gntp_saqx_h_<time> per finished exam or set (two phones never overwrite each other),
   gntp_saqx_m {"case#number": {at, x: points missed, n: points there were, s: step, due}} (missed points come back after 1, 3 and 7 days) and gntp_saqx_lec {on, at} (count the SAQs done in the lectures). */
window.GNTSaqx = (function () {
  const CUR = 'gntp_saqx_cur', H = 'gntp_saqx_h_', QK = 'gntp_saqx_q', MS = 'gntp_saqx_m', LC = 'gntp_saqx_lec', QN = 10, E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rd = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }, wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }, rm = k => { try { localStorage.removeItem(k); } catch (e) { } };
  let D = null, tick = null;
  const data = async () => D || (D = await fetch('saqx.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(); return r.json(); }).then(d => { d.tw = d.tw || {}; d.ys = d.ys || {}; return d; }));
  const one = (d, i) => d.tw[i] || i;   // two SAQs that are the same question count as one
  const hist = () => { const o = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.indexOf(H) === 0) { const v = rd(k, null); if (v && v.id) o.push(v); } } } catch (e) { } return o.sort((a, b) => b.at - a.at); };
  const cur = () => { const c = rd(CUR, null); return c && c.v === 1 ? c : null; }, save = c => { c.at = Date.now(); wr(CUR, c); };
  const subjects = c => new Set(c.questions.map(q => q.subject)).size, marksOf = c => c.questions.reduce((a, q) => a + q.marks, 0);
  // a question's mark: the ticked points (m: marks of a point, 1 unless said)
  const got = (q, t) => q.points.reduce((a, p, k) => a + ((t || [])[k] ? p.m || 1 : 0), 0);
  const score = (c, tk) => c.questions.reduce((a, q, i) => a + got(q, tk[i]), 0);
  const stop = () => { if (tick) { clearInterval(tick); tick = null; } };
  const clock = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const fmt = n => String(n).replace(/\.0$/, '');
  // SAQs answered in the lectures or in My own set, for those who want them counted here too
  const lecOn = () => { const v = rd(LC, null); return !!(v && v.on); };
  function lecDone(d) {
    const o = new Set(), P = d.p1 || {}, B = rd('gntp_subj_seen', {}) || {}; for (const i in B) if (B[i] > 0) o.add(i);
    let out = {}; try { out = (window.GNTOut && GNTOut.on() && (rd('gntp_out', {}) || {}).a) || {}; } catch (e) { }
    for (const s in P) { const b = rd('gntp_best_' + s, null) || {}; if (['s-p1', 's-all'].some(m => typeof b[m] === 'number')) P[s].forEach(i => o.add(i)); for (const i in out[s] || {}) o.add(i);
      ['s-p1', 's-all', 's-gift'].forEach(m => { const r = rd('gntp_run_' + s + '_' + m, null); ((r && r.s && r.s.items) || []).forEach(x => { if (x.k === 'card' && x.rate) o.add(x.id); }); }); }
    return o;
  }
  // the Priority 1 SAQs of the lectures that the finished exams have asked
  const p1 = d => { const all = new Set(Object.values(d.p1 || {}).flat()), hit = new Set(), n = askedIn(d); for (const i in n) hit.add(i); const done = new Set([...all].filter(i => hit.has(one(d, i)))); return { all: all.size, done }; };
  // ---- the mixed exam: about 12 SAQs of different subjects, 60 marks, with no case around them
  const MK = { p1: q => q.gift || q.stressed, gift: q => q.gift, focus: q => q.stressed };
  const refs = d => d.cases.flatMap(k => k.questions.map((q, i) => ({ r: k.id + '#' + i, q, k }))), qOf = (d, r) => { const [id, i] = r.split('#'), k = d.cases.find(y => y.id === id); return k && k.questions[+i] ? { r, k, q: k.questions[+i] } : null; };
  const alone = q => q.sa ? Object.assign({}, q, q.sa, { lead: '' }) : q.s ? Object.assign({}, q, { lead: '' }, q.s === 2 ? { also: '', trap: '' } : {}) : null;   // the question without its patient
  const mixOf = (d, x) => { const Q = (x.qs || []).map(r => { const f = qOf(d, r); return f && (alone(f.q) || f.q); }); return Q.length && Q.every(Boolean) ? { id: 'mix', theme: x.qk ? 'Quick SAQs' : 'Mixed questions', opening: '', mix: 1, questions: Q } : null; };
  const caseOf = (d, x) => !x ? null : x.id === 'mix' ? mixOf(d, x) : d.cases.find(y => y.id === x.id);
  const idsOf = (d, q) => (q.c && q.c.length ? q.c : [q.q]).map(i => one(d, i));
  const askedIn = d => { const n = {}; hist().forEach(x => { const k = caseOf(d, x); if (k) k.questions.forEach(q => new Set(idsOf(d, q)).forEach(i => { n[i] = (n[i] || 0) + 1; })); }); if (lecOn()) lecDone(d).forEach(i => { i = one(d, i); n[i] = n[i] || 1; }); return n; };
  // what a question is worth now: the yield of its SAQs that were never met; one that brings nothing new comes after all that do, the least often asked first
  const worth = (d, n, q) => { const I = [...new Set(idsOf(d, q))], Y = I.filter(i => !n[i]).map(i => d.ys[i] || 30).sort((a, b) => b - a); return Y.length ? Y[0] + Math.min(24, Y.slice(1).reduce((a, y) => a + y, 0) * .16) - Math.max(0, q.points.length - 5) * 1.5 : -100 * Math.min(...I.map(i => n[i])) + Math.max(...I.map(i => d.ys[i] || 0)) / 10; };
  const pool = (d, m, loose) => refs(d).filter(x => MK[m](x.q) && (x.q.c || []).length && (loose || alone(x.q)));
  function mixStats(d, m, loose) { const n = askedIn(d), all = new Set(), left = new Set(), P = new Set(Object.values(d.p1 || {}).flat()), g = m === 'gift' ? new Set(d.gf || []) : null; pool(d, m, loose).forEach(x => (x.q.c || []).forEach(i => { if (!P.has(i) || g && !g.has(i)) return; all.add(i); if (!n[one(d, i)]) left.add(i); })); return { total: all.size, left: left.size }; }
  // the best questions in the order of their yield: at most so many of a subject, never two on the same thing
  function best(d, m, N, per, loose, skip) {
    const n = askedIn(d), used = new Set(skip || []), by = {}, out = [], L = pool(d, m, loose).map(x => ({ x, v: worth(d, n, x.q) + (alone(x.q) ? 0 : -6) })).sort((a, b) => b.v - a.v);
    for (const cap of [per, 99]) for (const { x } of L) { if (out.length >= N) break; const c = idsOf(d, x.q), sj = x.q.subject; if (out.includes(x) || (by[sj] || 0) >= cap || c.some(i => used.has(i))) continue; out.push(x); c.forEach(i => used.add(i)); by[sj] = (by[sj] || 0) + 1; }
    return out;
  }
  function makeMix(d, m) {   // a paper exam of 60 marks, at most two of a subject: of many fair draws the one with the highest yield, its most important questions first
    const n = askedIn(d), L = pool(d, m).map(x => ({ x, v: worth(d, n, x.q) })); let top = null;
    for (let t = 0; t < 500; t++) {
      const out = [], used = new Set(), by = {}; let sum = 0;
      for (const o of L.map(o => [o.v / Math.sqrt(o.x.q.marks) + Math.random() * (t % 5) * 5, o]).sort((a, b) => b[0] - a[0]).map(a => a[1])) { const q = o.x.q, c = idsOf(d, q), sj = q.subject; if (out.length > 12 || sum + q.marks > 60 || (by[sj] || 0) >= 2 || c.some(i => used.has(i))) continue; out.push(o); c.forEach(i => used.add(i)); by[sj] = (by[sj] || 0) + 1; sum += q.marks; if (sum === 60) break; }
      const v = out.reduce((a, o) => a + o.v, 0) - Math.abs(60 - sum) * 60 - Math.max(0, 10 - out.length) * 40; if (!top || v > top.v) top = { v, out };
    }
    return top.out.sort((a, b) => b.v - a.v).map(o => o.x.r);
  }
  // ---- missed points: they come back after 1, 3 and 7 days, the last time as the whole question
  const DAY = 864e5, GAP = [1, 3, 7], dayOf = n => { const t = new Date(); if (t.getHours() < 4) t.setDate(t.getDate() - 1); t.setHours(4, 0, 0, 0); return t.getTime() + n * DAY; };
  function missed(d) {   // {ref: {at, x, n, s, due}} with something still missed; exams from before this was kept count too
    const M = Object.assign({}, rd(MS, {}) || {}); hist().slice().reverse().forEach(h => { const k = caseOf(d, h); if (!k) return; k.questions.forEach((q, i) => { const r = h.id === 'mix' ? h.qs[i] : k.id + '#' + i, t = (h.tk || {})[i] || []; if (M[r] && M[r].at >= h.at) return; const x = q.points.map((_, j) => j).filter(j => !t[j]); if (x.length || M[r]) M[r] = { at: h.at, x, n: q.points.length, s: 0, due: h.at + DAY / 2 }; }); });
    const o = {}, by = {}; for (const r in M) { const f = M[r].x && M[r].x.length && qOf(d, r); if (!f) continue; const m = M[r].n === f.q.points.length ? M[r] : Object.assign({}, M[r], { x: f.q.points.map((_, j) => j), n: f.q.points.length }), key = idsOf(d, f.q).sort().join(); if (by[key] && o[by[key]].at >= m.at) continue; if (by[key]) delete o[by[key]]; by[key] = r; o[r] = m; }   // the same question from two exams: once
    return o;
  }
  const dueNow = d => { const M = missed(d), now = Date.now(); return Object.keys(M).filter(r => M[r].due <= now).sort((a, b) => M[a].due - M[b].due); };
  function keepMissed(rows) { const M = Object.assign({}, rd(MS, {}) || {}), at = Date.now(); rows.forEach(({ r, x, n, s }) => { M[r] = x.length ? { at, x, n, s, due: dayOf(GAP[s]) } : { at, x: [], n, s: 0, due: 0 }; }); wr(MS, M); }
  const G = [[1, 'Do these first'], [2, 'Then these'], [3, 'The rest']];
  async function p1Page(app) {   // which lectures still have some left
    const d = await data(), P = p1(d), L = await lectures(), rows = L.filter(l => (d.p1[l.slug] || []).length).map(l => { const a = d.p1[l.slug], n = a.filter(i => P.done.has(i)).length; return { l, a: a.length, n }; }), sub = [...new Set(rows.map(r => r.l.subject))];
    app.innerHTML = '<a class="back" href="#/mock/saq">‹ SAQ exams</a><h1 class="sxh">Priority 1 SAQs</h1><p class="muted">What the doctors stressed and what came in the Gift. The ' + d.cases.length + ' exams together ask every one of them: ' + P.done.size + ' of ' + P.all + ' so far.</p>' + lecRow()
      + sub.map(s => '<div role="heading" aria-level="2" class="sech">' + E(s) + '</div><div class="sxr">' + rows.filter(r => r.l.subject === s).map(r => '<a href="#/' + E(r.l.slug) + '/saq"><span>' + E(r.l.lecture) + '</span><b' + (r.n === r.a ? ' class="ok"' : '') + '>' + (r.n === r.a ? '✓ ' : '') + r.n + '/' + r.a + '</b></a>').join('') + '</div>').join(''); wireLec(() => p1Page(app));
  }
  const lecRow = () => '<div class="sxlc"><span class="tx"><b>Count SAQs I did in lectures</b><span>They come later in Quick, and the numbers include them</span></span><button type="button" class="emsw" id="sxlc" role="switch" aria-checked="' + lecOn() + '" aria-label="Count SAQs I did in lectures"><span></span></button></div>';
  const wireLec = again => { const b = document.getElementById('sxlc'); if (b) b.onclick = () => { wr(LC, { on: lecOn() ? 0 : 1, at: Date.now() }); const y = window.scrollY; again().then(() => window.scrollTo(0, y)); }; };
  async function home(app) {
    stop(); const d = await data(), h = hist(), c = cur(), best = {}; h.forEach(x => { best[x.id] = Math.max(best[x.id] || 0, x.pct); });
    const open = caseOf(d, c), quick = rd('gntp_saqx_inst', true) !== false, mx = rd('gnt_sxk', 'mix') === 'mix', mm = MK[rd('gnt_sxm', 'p1')] ? rd('gnt_sxm', 'p1') : 'p1', left = d.cases.filter(x => !(x.id in best)), qo = quick ? qk(d) : null;
    const tab = +(rd('gnt_sxg', 0)) || (G.find(([g]) => left.some(x => (x.g || 1) === g)) || G[0])[0], P = p1(d), GF = (d.gf || []).filter(i => P.done.has(i)).length, M = Object.keys(missed(d)), busy = !quick && open, st = mixStats(d, mm, quick), due = dueNow(d).length;   // gnt_sxg: the group of cases last looked at
    const card = x => '<button type="button" class="cs" data-c="' + E(x.id) + '"><span class="sxno">' + (d.cases.indexOf(x) + 1) + '</span><b>' + E(x.theme) + '</b>' + (x.id in best ? '<i>' + best[x.id] + '%</i>' : '') + '</button>';
    const bar = (ic, n, of, t) => '<div class="sxpr"><b>' + ic + ' ' + n + ' of ' + of + '</b> ' + t + '</div><div class="seenbar"><i style="width:' + Math.round(100 * n / of) + '%"></i></div>';
    app.innerHTML = examTabs('/saq') + '<section class="pset" id="xset"><h2>How do you want to do it?</h2>' + choice('i', [[1, '⚡ Quick', 'Say it, check it. About 1 minute each'], [0, '📝 On paper', d.minutes + ' minutes, like the real exam']], quick ? 1 : 0, 'How do you want to do it', 'sxhow')
        + '<h2>Which questions?</h2>' + choice('x', [['mix', 'Mixed', 'The best ones first, all subjects'], ['one', 'One patient', 'Every question on one case, like the final']], mx ? 'mix' : 'one', 'Which questions', 'sxkind') + (mx ? choice('mm', [['p1', '⭐ Priority 1', 'The Gift + what they stressed'], ['gift', '🎁 Gift only', 'Past exams'], ['focus', '📌 Doctors’ focus', 'What they stressed']], mm, 'From where', 'sxmm') : '') + (window.GNTGift ? GNTGift.row() : '') + '</section>'
      + '<section class="gocard">' + (busy ? '<p><b>You have a paper exam open.</b> ' + (c.hide ? 'The case stays hidden until you mark it' : E(open.theme)) + ' · ' + (c.phase === 'mark' ? 'being marked' : c.inst ? 'no timer' : c.end > Date.now() ? Math.ceil((c.end - Date.now()) / 60000) + ' min left' : 'time is up') + '.</p><button class="primary wide xgo" id="sxres">▶ ' + (c.phase === 'mark' ? 'Go on marking' : 'Resume the exam') + '</button><button class="link sxdis" id="sxdis">Discard it</button>'
        : qo ? '<p><b>' + (qo.id === 'mix' ? 'Quick SAQs' : E((caseOf(d, qo) || {}).theme)) + ':</b> question ' + (qo.i + 1) + ' of ' + qo.qs.length + '.</p><button class="primary wide xgo" id="sxqgo">▶ Go on</button><button class="link sxdis" id="sxqno">Start a new one</button>'
        : '<p>' + (mx ? (quick ? '<b>' + QN + ' questions, about ' + QN + ' minutes.</b> Stop any time, your answers are saved.' + (due ? ' <b>' + Math.min(3, due) + '</b> of them ' + (Math.min(3, due) === 1 ? 'brings' : 'bring') + ' back points you missed.' : '') : '<b>About 12 questions, 60 marks.</b> Have paper and a pen ready.') + ' ' + (st.left ? st.left + ' SAQs are still new.' : 'You’ve had all ' + st.total + ', so they come again.') : quick ? '<b>About 12 questions, 12 minutes.</b> Stop any time.' : '<b>About 12 questions, 60 marks.</b> Have paper and a pen ready.') + '</p><button class="primary wide xgo" id="sxgo">' + (mx ? (quick ? 'Start' : 'Start a mixed exam') : left.length ? 'Start exam ' + (d.cases.indexOf(left[0]) + 1) : 'Repeat your weakest exam') + '</button>') + (quick && open ? '<a class="two sxop" href="#/mock/saq/run">📝 Your open paper exam ›</a>' : '') + '</section>'
      + '<a class="seenbox sxp1" href="#/mock/saq/p1">' + bar('🎁', GF, (d.gf || []).length, 'past-exam SAQs done <span class="chev">›</span>') + bar('⭐', P.done.size, P.all, 'Priority 1 SAQs done') + '</a>'
      + (M.length ? '<a class="seenbox sxmi" href="#/mock/saq/missed"><b>📌 Points I missed</b><span>' + M.length + ' question' + (M.length === 1 ? '' : 's') + (due ? ' · ' + due + ' to fix today' : '') + '</span><span class="chev">›</span></a>' : '')
      + (mx ? '' : '<section class="pset csx"><h2>Or choose the case</h2>' + choice('g', G.map(([g, t]) => { const C = d.cases.filter(x => (x.g || 1) === g); return [g, t, C.filter(x => x.id in best).length + ' of ' + C.length + ' done']; }), tab, 'Which cases', 'sxgs') + '<div class="csl" id="csl"></div></section>')
      + (h.length ? '<div role="heading" aria-level="2" class="sech pmh">Your past SAQ exams</div><div class="hist">' + h.slice(0, 20).map(x => { const k = caseOf(d, x); return k ? '<div class="hrow" data-h="' + x.at + '" data-rv="1" role="button" tabindex="0"><span class="hp' + (x.pct < 50 ? ' low' : x.pct < 75 ? ' mid' : '') + '">' + x.pct + '%</span><span class="hl"><b>' + (x.qk && x.id !== 'mix' ? '⚡ ' : '') + E(k.theme) + '</b><span>' + new Date(x.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ' · ' + fmt(x.got) + ' of ' + x.of + ' marks</span></span><span class="chev">›</span></div>' : ''; }).join('') + '</div>' : '')
      + '<details class="xhow"><summary>How it works</summary><ul class="how2"><li><b>Quick:</b> say the answer out loud, look at the points, tap the ones you missed. Missed points come back after 1, 3 and 7 days.</li><li><b>On paper:</b> practise writing and dividing your time. Do one or two a week.</li><li><b>The order</b> is what is most likely to bring you marks: in the Gift and stressed by the doctor, then stressed, then the rest of the Gift. What came more often comes earlier. Nobody knows the theme of the real paper.</li><li>Marks and points are our estimate, not the official marking.</li><li>A question you got less than half of goes to “My mistakes” of its lecture, and its flashcards come back today.</li></ul></details>';
    GNTWide.page('.pset', '.gocard,.seenbox,.pmh,.hist'); warmExams();
    const start = (id, hide, qs) => { save({ v: 1, id, ...(qs ? { qs } : {}), hide: !!hide, inst: false, phase: 'write', t0: Date.now(), end: Date.now() + d.minutes * 60000, tk: {}, sh: {} }); location.hash = '#/mock/saq/run'; };
    const $ = i => document.getElementById(i); if (window.GNTGift) GNTGift.wire();
    const drop = async () => window.ask('Discard this exam?', 'Nothing from it is counted.', [['Discard it', 1, 'dg'], ['Keep it', null, 'no']]);
    const begin = async (k, hide) => {   // k: a case, or null for the mixed ones
      if (quick) { const o = qk(d); if (o && o.i > 0 && !(await window.ask('Leave the open set?', 'You’re at question ' + (o.i + 1) + ' of ' + o.qs.length + '. The ones you answered are saved.', [['Start this one', 1, 'go'], ['Go back to it', 0, 'no']]))) return void (location.hash = '#/mock/saq/quick'); if (o && o.i > 0) quickEnd(d, o, 1); return quickNew(d, k, mm); }
      if (open && !(await drop())) return; start(k ? k.id : 'mix', hide, k ? null : makeMix(d, mm)); };
    app.querySelectorAll('#sxhow button').forEach(b => { b.onclick = () => { wr('gntp_saqx_inst', b.dataset.i === '1'); home(app); }; }); $('sxkind').querySelectorAll('button').forEach(b => { b.onclick = () => { wr('gnt_sxk', b.dataset.x); home(app); }; }); if (mx) $('sxmm').querySelectorAll('button').forEach(b => { b.onclick = () => { wr('gnt_sxm', b.dataset.mm); home(app); }; });
    if (busy) { $('sxres').onclick = () => { location.hash = '#/mock/saq/run'; }; $('sxdis').onclick = async () => { if (await drop()) { rm(CUR); home(app); } }; }
    else if (qo) { $('sxqgo').onclick = () => { location.hash = '#/mock/saq/quick'; }; $('sxqno').onclick = () => { quickEnd(d, qo, 1); home(app); }; }
    else $('sxgo').onclick = () => { if (mx) return begin(null); const x = left[0] || d.cases.slice().sort((a, b) => best[a.id] - best[b.id])[0]; begin(x, true); };
    const cases = g => { if (!$('csl')) return; $('csl').innerHTML = d.cases.filter(x => (x.g || 1) === g).map(card).join(''); if (window.GNTMove) GNTMove.fade([$('csl')]); $('csl').querySelectorAll('[data-c]').forEach(b => b.onclick = async () => { const k = d.cases.find(x => x.id === b.dataset.c);
        if (quick || await window.ask(E(k.theme), 'Have paper and a pen ready. The ' + d.minutes + ' minutes start now and keep running if you close the site.', [['Start the ' + d.minutes + ' minutes', 1, 'go'], ['Not now', null, 'no']])) begin(k, false); }); };
    app.querySelectorAll('#sxgs button').forEach(b => { b.onclick = () => { wr('gnt_sxg', +b.dataset.g); chosen(b.parentNode, b); cases(+b.dataset.g); }; }); cases(tab);
    app.querySelectorAll('[data-h]').forEach(r => { r.onclick = () => { location.hash = '#/mock/saq/h/' + r.dataset.h; }; r.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); r.click(); } }; });
  }

  // ---- Quick: one question on the screen, say it, look, tap what was missed
  const qk = d => { const o = rd(QK, null); return o && o.v === 1 && Array.isArray(o.qs) && o.qs.length && o.qs.every(r => qOf(d, r)) && Date.now() - o.at < 21 * DAY ? o : null; };
  function quickNew(d, k, m) {
    const fx = {}; let qs;
    if (k) qs = k.questions.map((_, i) => k.id + '#' + i);
    else { const M = missed(d), F = dueNow(d).slice(0, 3); F.forEach(r => { fx[r] = { x: M[r].s >= 2 ? null : M[r].x, s: M[r].s, w: M[r].x.length }; }); qs = F.concat(best(d, m, QN - F.length, 3, true, F.flatMap(r => idsOf(d, qOf(d, r).q))).map(x => x.r)); }
    if (!qs.length) return; wr(QK, { v: 1, id: k ? k.id : 'mix', m, qs, fx, i: 0, tk: {}, sh: 0, t0: Date.now(), at: Date.now() }); if (location.hash === '#/mock/saq/quick') window.dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = '#/mock/saq/quick';
  }
  const keepQ = o => { o.at = Date.now(); wr(QK, o); };
  // the set is over, or left: what was answered is kept as an exam of its own. quiet: no result page
  function quickEnd(d, o, quiet) {
    const A = o.qs.map((r, i) => ({ r, i, f: qOf(d, r), fx: (o.fx || {})[r] })).filter(x => o.tk[x.i] && x.f), N = A.filter(x => !x.fx), rows = []; rm(QK);
    A.forEach(x => { const n = x.f.q.points.length, t = o.tk[x.i], miss = x.f.q.points.map((_, j) => j).filter(j => !t[j]); if (x.fx) { const s = x.fx.s; rows.push(miss.length ? { r: x.r, x: miss, n, s: 0 } : s >= 2 ? { r: x.r, x: [], n } : { r: x.r, x: x.fx.x, n, s: s + 1 }); } });
    const fixed = A.filter(x => x.fx && o.tk[x.i].every(Boolean)).length, back = A.length - N.length; if (rows.length) keepMissed(rows);
    if (!N.length) { if (!quiet) location.hash = '#/mock/saq'; return; }
    const whole = o.id !== 'mix' && N.length === o.qs.length, k = whole ? d.cases.find(c => c.id === o.id) : mixOf(d, { qs: N.map(x => x.r), qk: 1 }), tk = {}; N.forEach((x, i) => { tk[i] = o.tk[x.i]; });
    finish(k, { id: whole ? o.id : 'mix', ...(whole ? {} : { qs: N.map(x => x.r) }), tk, inst: true, qk: 1, ...(back ? { fx: [fixed, back] } : {}), used: Math.round(Math.min(Date.now() - o.t0, N.length * 6e5) / 1000) }, 1, quiet);
  }
  const chips = (d, q) => { const n = q.gn || 1; return (q.gift ? '<span class="chip gift">🎁 ' + (n > 1 ? 'Came ' + n + ' times' : 'Past exam') + '</span>' : '') + (q.stressed ? '<span class="chip star">📌 He stressed it</span>' : ''); };
  const parts = t => E(t).replace(/\s+(?=\([b-e]\) )/g, '<br>');
  function quick(app, d, anim) {
    const o = qk(d); if (!o) { location.replace('#/mock/saq'); return; } stop();
    const i = o.i, r = o.qs[i], f = qOf(d, r), q0 = f.q, inCase = o.id !== 'mix', q = inCase ? q0 : alone(q0) || q0, fx = (o.fx || {})[r], N = o.qs.length, all = q.points.map((_, j) => j), ask = fx && fx.x ? fx.x : all, had = all.filter(j => !ask.includes(j)), miss = new Set((o.ms || []).filter(j => ask.includes(j)));
    const cs = f.k, needs = !inCase && !alone(q0), marks = ask.reduce((a, j) => a + (q.points[j].m || 1), 0), L = ask.length, last = i === N - 1;
    const row = (j, on) => '<button type="button" class="sqp" role="checkbox" aria-checked="' + on + '" data-j="' + j + '"><i aria-hidden="true"></i><span>' + E(q.points[j].t) + (q.points[j].m && q.points[j].m !== 1 ? ' <small>' + (q.points[j].m === .5 ? '½ mark' : q.points[j].m + ' marks') + '</small>' : '') + '</span></button>';
    const head = '<div class="sqh"><button type="button" class="link" id="sqx">✕ Stop</button><b>' + (i + 1) + ' of ' + N + '</b><button type="button" class="link" id="sqb"' + (i || o.sh ? '' : ' disabled') + '>‹ Back</button></div><div class="sqbar"><i style="width:' + Math.round(100 * (i + (o.sh ? .5 : 0)) / N) + '%"></i></div>';
    const story = inCase || needs ? (i === 0 || needs ? '<div class="sqc">' + E(cs.opening) + (q.lead ? '<p>' + E(q.lead) + '</p>' : '') + '</div>' : '<details class="sqd"><summary>The patient</summary><p>' + E(cs.opening) + '</p></details>' + (q.lead ? '<div class="sqc">' + E(q.lead) + '</div>' : '')) : '';
    app.innerHTML = '<div class="sq qz">' + head + (!o.sh
      ? '<section class="card sqq"><div class="chips">' + (fx ? '<span class="chip uns">🔁 You missed ' + fx.w + ' point' + (fx.w === 1 ? '' : 's') + '</span>' : chips(d, q)) + '<span class="chip">' + E(q.subject) + '</span></div>' + story + '<h1>' + parts(q.q) + '</h1>'
        + (had.length ? '<div class="sqhad"><b>You already had</b><ul>' + had.map(j => '<li>' + E(q.points[j].t) + '</li>').join('') + '</ul></div>' : '')
        + '<p class="sqw">' + (fx && fx.x ? 'Say the ' + (L === 1 ? 'one' : L) + ' you missed' : fmt(marks) + ' mark' + (marks === 1 ? '' : 's') + ' · ' + L + ' point' + (L === 1 ? '' : 's') + ' wanted') + '</p>' + (i === 0 && !fx ? '<p class="muted sqt">Say every point out loud, or jot one word for each. Then look.</p>' : '') + '</section>'
        + '<div class="nav sqn"><button type="button" class="primary wide" id="sqs">Show the point' + (L === 1 ? '' : 's') + '</button></div>'
      : '<section class="card sqq"><p class="sqs">' + parts(q.q) + '</p><p class="muted sqt">Tap what you missed. The same meaning in other words counts.</p><div class="sqps">' + ask.map(j => row(j, miss.has(j))).join('') + '</div>'
        + (q.trap ? '<p class="sxn sqtr"' + (miss.size ? '' : ' hidden') + '><b>Careful:</b> ' + E(q.trap) + '</p>' : '') + (q.also ? '<details class="sqd"><summary>Also accepted</summary><p>' + E(q.also) + '</p></details>' : '') + (window.GNTGift ? GNTGift.all(q.c) : '')
        + '<p class="sxn sxsrc">' + E(q.subject) + ' · <a href="#/' + E(q.slug) + '">Open the lecture ›</a></p></section><div class="nav sqn"><button type="button" class="primary wide" id="sqnx"></button></div>') + '</div>';
    const $ = id => document.getElementById(id), label = () => { const n = miss.size, b = $('sqnx'); if (b) b.textContent = (n ? 'I missed ' + (n === L ? (L === 1 ? 'it' : 'all ' + n) : n) : 'I had ' + (L === 1 ? 'it' : L === 2 ? 'both' : 'them all')) + (last ? ' · Finish' : ' · Next'); };
    label(); window.scrollTo(0, 0); if (window.GNTMove && anim) anim === 'open' ? GNTMove.open([app.querySelector('.sqps')], 280) : GNTMove.slide(app.querySelector('.sqq'), anim);
    $('sqx').onclick = async () => { const n = Object.keys(o.tk).length; if (!n) { rm(QK); location.hash = '#/mock/saq'; return; } const a = await window.ask('Stop here?', n === 1 ? 'The answer you gave is saved.' : 'Your ' + n + ' answers are saved.', [['Stop and see the result', 1, 'go'], ['Keep going', null, 'no']]); if (a) quickEnd(d, o); };
    $('sqb').onclick = () => { if (o.sh) { o.sh = 0; o.ms = []; } else { o.i--; o.sh = 1; const t = o.tk[o.i] || []; o.ms = t.map((v, j) => v ? -1 : j).filter(j => j >= 0); } keepQ(o); quick(app, d, -1); };
    if ($('sqs')) $('sqs').onclick = () => { o.sh = 1; o.ms = []; keepQ(o); quick(app, d, 'open'); };
    app.querySelectorAll('.sqp').forEach(b => { b.onclick = () => { const j = +b.dataset.j; miss.has(j) ? miss.delete(j) : miss.add(j); b.setAttribute('aria-checked', miss.has(j)); o.ms = [...miss]; keepQ(o); label(); const t = app.querySelector('.sqtr'); if (t) { const h = t.hidden; t.hidden = !miss.size; if (h && !t.hidden && window.GNTMove) GNTMove.open([t], 220); } }; });
    if ($('sqnx')) $('sqnx').onclick = () => { o.tk[i] = all.map(j => miss.has(j) ? 0 : 1); o.sh = 0; o.ms = []; if (last) return quickEnd(d, o); o.i++; keepQ(o); quick(app, d, 1); };
  }
  // the points missed, by subject, hidden until tapped: a test, not a text to read
  async function missedPage(app) {
    const d = await data(), M = missed(d), R = Object.keys(M).map(r => ({ r, m: M[r], q: qOf(d, r).q })), S = [...new Set(R.map(x => x.q.subject))].sort(), due = dueNow(d).length;
    app.innerHTML = '<a class="back" href="#/mock/saq">‹ SAQ exams</a><h1 class="sxh">Points I missed</h1>' + (R.length ? '<p class="muted">Say what is missing, then tap to check. A point leaves when you get it right in Quick.</p>' + (due ? '<button type="button" class="primary wide" id="smgo">⚡ Fix ' + (due > 3 ? '3 of the ' + due + ' due now' : due === 1 ? 'the one due now' : 'the ' + due + ' due now') + '</button>' : '') + '<button type="button" class="link small" id="small" aria-pressed="false">Show every answer</button>'
      + S.map(sj => '<div role="heading" aria-level="2" class="sech">' + E(sj) + '</div>' + R.filter(x => x.q.subject === sj).map(x => { const q = alone(x.q) || x.q; return '<details class="smq"><summary><span>' + parts(q.q) + '</span><b>' + x.m.x.length + '</b></summary><ul>' + x.m.x.map(j => '<li>' + E(q.points[j].t) + '</li>').join('') + '</ul></details>'; }).join('')).join('') : '<div class="empty">🎉 Nothing here. What you miss in an SAQ exam is kept on this page.</div>');
    const g = document.getElementById('smgo'), a = document.getElementById('small'); if (g) g.onclick = () => { const o = qk(d); if (o && o.i > 0) quickEnd(d, o, 1); quickNew(d, null, MK[rd('gnt_sxm', 'p1')] ? rd('gnt_sxm', 'p1') : 'p1'); };
    if (a) a.onclick = () => { const on = a.getAttribute('aria-pressed') !== 'true'; a.setAttribute('aria-pressed', on); a.textContent = on ? 'Hide the answers' : 'Show every answer'; app.querySelectorAll('.smq').forEach(x => { x.open = on; }); };
  }

  // the top of a finished exam (L: the lectures, for their names)
  function result(d, k, c, L) {
    const by = {}, name = s => { const l = L.find(x => x.slug === s); return l ? l.subject + ' ' + l.lecture : s; }, tk = c.tk || {};
    const Q = k.questions.map((q, i) => { const g = got(q, tk[i]), lost = q.marks - g, b = by[q.slug] = by[q.slug] || { s: q.slug, lost: 0, of: 0 }; b.lost += lost; b.of += q.marks; return { g, m: q.marks, c: g === q.marks ? 'full' : g / q.marks >= .5 ? 'half' : 'low' }; });
    const low = Q.filter((x, i) => x.c === 'low' && (k.questions[i].c || []).length).length, worst = Object.values(by).filter(b => b.lost > 0).sort((a, b) => b.lost - a.lost).slice(0, 3), H1 = hist(), was = k.mix ? null : H1.find(x => x.id === k.id && x.at < c.at), left = d.cases.filter(x => !H1.some(y => y.id === x.id));
    const LT = q => q.points.map(p => (/^\(([a-f])\)/.exec(p.t) || [])[1]); let gapN = 0, gapM = 0, oneN = 0;   // whole parts left out, and questions one point short
    k.questions.forEach((q, i) => { const t = tk[i] || [], lt = LT(q), ls = [...new Set(lt.filter(Boolean))]; const e = ls.filter(l => q.points.every((p, j) => lt[j] !== l || !t[j])); if (ls.length > 1 && e.length && e.length < ls.length) { gapN++; gapM += q.points.reduce((a, p, j) => a + (e.includes(lt[j]) ? p.m || 1 : 0), 0); } else if (q.points.filter((_, j) => !t[j]).length === 1 && q.points.length > 1) oneN++; });
    const why = gapN > 1 && gapN >= oneN ? '<b>You left out a whole part, such as (b) or (c), in ' + gapN + ' questions: ' + fmt(gapM) + ' marks.</b> Put something for every letter first.' : oneN > 1 ? '<b>You were one point short in ' + oneN + ' questions.</b> Count your points against the marks before you go on.' : '';
    return '<section class="sxres"><div class="sxrt"><span class="pc">' + c.pct + '%</span><span><b>' + fmt(c.got) + ' of ' + c.of + ' marks</b><span>' + (c.qk ? 'Quick, ' + k.questions.length + ' question' + (k.questions.length === 1 ? '' : 's') : c.inst ? 'Answers shown as you went' : 'Time used: ' + Math.max(1, Math.round((c.used || 0) / 60)) + ' min') + (was ? ' · last time ' + was.pct + '%' : '') + '</span></span></div>'
      + (c.fx ? '<p class="sxfx">🔁 ' + (c.fx[0] === c.fx[1] ? (c.fx[1] === 1 ? 'You got the points you had missed.' : 'All ' + c.fx[1] + ' that came back: right this time.') : c.fx[0] + ' of ' + c.fx[1] + ' that came back: right this time.') + '</p>' : '') + (why ? '<p class="sxwhy">💡 ' + why + '</p>' : '')
      + '<h2>Your ' + Q.length + ' question' + (Q.length === 1 ? '' : 's') + '</h2><div class="sxrg">' + Q.map((x, i) => '<button type="button" class="' + x.c + '" data-go="' + i + '" aria-label="Question ' + (i + 1) + ', ' + fmt(x.g) + ' of ' + x.m + ' marks">' + (i + 1) + '<small>' + fmt(x.g) + '/' + x.m + '</small></button>').join('') + '</div><p class="sxrk">Tap a question to see the points you missed.</p>'
      + (worst.length ? '<h2>Where your marks went</h2><div class="sxrl">' + worst.map(b => '<a href="#/' + E(b.s) + '"><span>' + E(name(b.s)) + '</span><i>−' + fmt(b.lost) + ' mark' + (b.lost === 1 ? '' : 's') + '</i><span class="chev">›</span></a>').join('') + '</div>' : '')
      + '<button type="button" class="primary wide" ' + (c.qk && k.mix ? 'id="sxmore">10 more' : 'onclick="location.hash=\'#/mock/saq\'">') + (c.qk && k.mix ? '' : k.mix ? 'Another mixed exam' : left.length ? 'Next: exam ' + (d.cases.indexOf(left[0]) + 1) + ' of ' + d.cases.length : 'Choose another case') + '</button>' + (Q.some(x => x.c !== 'full') ? '<a class="two" href="#/mock/saq/missed">📌 Points I missed ›</a><p class="sxrk" style="text-align:center;margin-top:0">They come back in Quick after 1, 3 and 7 days.</p>' : '') + '</section><h2 class="sxh">Your marked paper</h2>';
  }
  const pts = (q, i, tk, ro) => (ro ? '' : '<div class="sxq2"><button type="button" data-w="1" data-qi="' + i + '">✓ All of it</button><button type="button" data-w="0" data-qi="' + i + '">✕ None of it</button></div>') + '<div class="sxp">' + q.points.map((p, k) => '<label' + (ro && !(tk[i] || [])[k] ? ' class="no"' : '') + '><input type="checkbox" data-q="' + i + '" data-k="' + k + '"' + ((tk[i] || [])[k] ? ' checked' : '') + (ro ? ' disabled' : '') + '><span>' + E(p.t) + (p.m && p.m !== 1 ? ' <i>' + (p.m === .5 ? '½ mark' : p.m + ' marks') + '</i>' : '') + '</span></label>').join('') + '</div>' + (window.GNTGift ? GNTGift.all(q.c) : '')
    + (q.also ? '<details class="sqd"><summary>Also accepted</summary><p>' + E(q.also) + '</p></details>' : '') + (q.trap ? '<p class="sxn sqtr" data-tr="' + i + '"' + (q.points.every((_, k) => (tk[i] || [])[k]) || !ro && !(tk[i] || []).length ? ' hidden' : '') + '><b>Careful:</b> ' + E(q.trap) + '</p>' : '')
    + '<p class="sxn sxsrc">' + E(q.subject) + (q.gift ? ' · 🎁 Gift' : '') + (q.stressed ? ' · 📌 he stressed it' : '') + ' · <a href="#/' + E(q.slug) + '">Open the lecture ›</a></p>';
  function paper(app, k, c, mode) {   // mode: write | mark | past
    const mark = mode !== 'write', tk = c.tk || {}, of = marksOf(k);
    app.innerHTML = '<a class="back" href="#/mock/saq">‹ SAQ exams</a><div class="sxbar">' + (mark ? '<b id="sxsc"></b><span>' + (mode === 'mark' ? '<span id="sxmk"></span>' : 'Your marked paper') + '</span>' + (mode === 'mark' ? nav(k) : '') : c.inst ? '<b>No timer</b>' + nav(k) : '<b id="sxt" class="mt"></b>' + nav(k)) + '</div>'
      + (mode === 'past' ? result(D, k, c, c.L || []) : '') + '<section class="sxcase"><h1>' + (c.hide && mode === 'write' ? 'The case' : E(k.theme)) + '</h1>' + (k.mix ? '<p>Each question stands on its own.</p>' : '<p>' + E(k.opening) + '</p>') + (mode === 'write' ? '<p style="margin-top:10px;font-size:14px">' + k.questions.length + ' questions · ' + of + ' marks</p>' : '') + '</section>'
      + (mode === 'mark' ? '<p class="sxup">' + (c.up ? '<b>⏰ Time’s up.</b> Put the pen down. ' : '') + 'Tap <b>All of it</b>, then take off the points you missed. The same meaning in other words counts.</p>' : '') + k.questions.map((q, i) => '<section class="sxq" id="sxq' + i + '">' + (q.lead ? '<p class="sxlead">' + E(q.lead) + '</p>' : '') + '<h2><span>' + (i + 1) + '</span><span>' + E(q.q).replace(/\s+(?=\([b-d]\) )/g, '<br>') + '</span></h2><div class="sxm"><span>' + (mark ? '<span id="sxg' + i + '"></span> of ' : '') + q.marks + ' mark' + (q.marks === 1 ? '' : 's') + '</span>' + (mode === 'mark' ? '<span class="sxtd" id="sxtd' + i + '"></span>' : '') + '</div>'
        + (mark ? pts(q, i, tk, mode === 'past') : c.inst ? '<div class="sxa">' + (c.sh[i] ? pts(q, i, tk) : '<button type="button" class="wide" data-sh="' + i + '">Show the answer</button>') + '</div>' : '') + '</section>').join('')
      + (mode === 'write' ? '<button class="primary wide" id="sxfin">' + (c.inst ? 'Finish' : 'I’m done: mark my paper') + '</button>' : mode === 'mark' ? '<div class="sxlf" id="sxlf"></div><button class="primary wide" id="sxsave">Save my result</button>' : '<button class="primary wide" onclick="location.hash=\'#/mock/saq\'">Another case</button>');
    const isMk = i => !!(c.mk || {})[i] || (tk[i] || []).some(Boolean), todo = () => k.questions.map((_, i) => i).filter(i => !isMk(i));
    const left = () => { app.querySelectorAll('.sxq2 button').forEach(b => { const i = +b.dataset.qi, n = k.questions[i].points.length, t = (tk[i] || []).filter(Boolean).length; b.setAttribute('aria-pressed', b.dataset.w === '1' ? t === n : isMk(i) && !t); }); if (mode !== 'mark') return;
      const T = todo(), N = k.questions.length, L = document.getElementById('sxlf'), s = document.getElementById('sxsave'); document.getElementById('sxmk').textContent = T.length ? 'Marked ' + (N - T.length) + ' of ' + N : '✓ All marked'; k.questions.forEach((_, i) => { document.getElementById('sxtd' + i).textContent = T.includes(i) ? 'Not marked yet' : ''; });
      L.innerHTML = T.length ? '<b>' + (T.length === 1 ? '1 question isn’t' : T.length + ' questions aren’t') + ' marked yet.</b> Saved like this, ' + (T.length === 1 ? 'it gets' : 'they get') + ' 0 and ' + (T.length === 1 ? 'goes' : 'go') + ' to My mistakes.<br>' + T.map(i => '<button type="button" data-t="' + i + '" aria-label="Go to question ' + (i + 1) + '">' + (i + 1) + '</button>').join('') : ''; L.querySelectorAll('[data-t]').forEach(b => { b.onclick = () => document.getElementById('sxq' + b.dataset.t).scrollIntoView(); }); s.textContent = T.length ? 'Save anyway' : 'Save my result'; s.classList.toggle('primary', !T.length); };
    const show = () => { left(); app.querySelectorAll('[data-tr]').forEach(e => { const i = +e.dataset.tr, t = tk[i]; e.hidden = !t || !t.length || t.every(Boolean); }); if (!mark) return; document.getElementById('sxsc').textContent = fmt(score(k, tk)) + ' / ' + of; k.questions.forEach((q, i) => { document.getElementById('sxg' + i).textContent = fmt(got(q, tk[i])); }); };
    const wire = () => app.querySelectorAll('.sxp input').forEach(b => b.onchange = () => { const i = +b.dataset.q; (c.mk = c.mk || {})[i] = 1; tk[i] = k.questions[i].points.map((_, j) => app.querySelector('[data-q="' + i + '"][data-k="' + j + '"]').checked ? 1 : 0); c.tk = tk; save(c); show(); });
    if (mode !== 'past') { wire(); app.onclick = e => { const b = e.target.closest && e.target.closest('.sxq2 button'); if (!b) return; if (!app.contains(b)) return; const i = +b.dataset.qi, on = b.dataset.w === '1'; k.questions[i].points.forEach((_, j) => { app.querySelector('[data-q="' + i + '"][data-k="' + j + '"]').checked = on; }); (c.mk = c.mk || {})[i] = 1; tk[i] = k.questions[i].points.map(() => on ? 1 : 0); c.tk = tk; save(c); show(); }; } show(); app.querySelectorAll('[data-go]').forEach(b => { b.onclick = () => document.getElementById('sxq' + b.dataset.go).scrollIntoView(); });
    app.querySelectorAll('[data-sh]').forEach(b => b.onclick = () => { const i = +b.dataset.sh; c.sh[i] = 1; save(c); const p = b.parentElement; p.innerHTML = pts(k.questions[i], i, tk); wire(); show(); if (window.GNTMove) GNTMove.open([p], 280); });
    if (mode !== 'past') wireNav(app, k);
    const go = () => { stop(); c.phase = 'mark'; c.used = Math.round((Math.min(Date.now(), c.inst ? Date.now() : c.end) - c.t0) / 1000); save(c); window.scrollTo(0, 0); paper(app, k, c, 'mark'); };
    const fin = document.getElementById('sxfin'); if (fin) fin.onclick = async () => { if (c.inst && k.questions.every((_, i) => isMk(i))) { stop(); c.used = Math.round((Date.now() - c.t0) / 1000); return finish(k, c); } if (!c.inst && c.end - Date.now() > 60000 && !(await window.ask('Done writing?', 'The time stops and the answers show, so you can mark your paper.', [['Mark my paper', 1, 'go'], ['Keep writing', null, 'no']]))) return; if (fin.isConnected) go(); };
    const sv = document.getElementById('sxsave'); if (sv) sv.onclick = () => finish(k, c);
    stop(); if (mode === 'write' && !c.inst) { const t = document.getElementById('sxt'), f = () => { if (!t.isConnected) return stop(); const s = (c.end - Date.now()) / 1000; t.textContent = '⏱ ' + clock(s); t.classList.toggle('low', s < 300); if (s <= 0) { c.up = 1; go(); } }; f(); if (c.phase === 'write') tick = setInterval(f, 1000); }
  }
  // while writing: the case to read again and a jump to any question, in the bar that stays on top
  const nav = k => '<span class="bs"><button type="button" id="sxqs" aria-expanded="false">Question 1 of ' + k.questions.length + ' ▾</button><button type="button" id="sxcs" aria-expanded="false"' + (k.mix ? ' hidden' : '') + '>Case ▾</button></span>';
  function wireNav(app, k) {
    const bar = app.querySelector('.sxbar'), q = document.getElementById('sxqs'), cs = document.getElementById('sxcs'); if (!q) return; bar.classList.add('nv');
    let open = '', at = 0; const N = k.questions.length, S = [...app.querySelectorAll('.sxq')];
    const label = () => { q.textContent = 'Question ' + (at + 1) + ' of ' + N + (open === 'q' ? ' ▴' : ' ▾'); cs.textContent = 'Case' + (open === 'c' ? ' ▴' : ' ▾'); q.setAttribute('aria-expanded', open === 'q'); cs.setAttribute('aria-expanded', open === 'c'); };
    const show = w => { open = open === w ? '' : w; const old = bar.querySelector('.sxpan'); if (old) old.remove(); label(); if (!open) return; const p = document.createElement('div'); p.className = 'sxpan';
      p.innerHTML = open === 'c' ? '<p>' + E(k.opening) + '</p>' : '<div class="g">' + k.questions.map((x, i) => '<button type="button"' + (i === at ? ' class="cur"' : '') + ' data-j="' + i + '" aria-label="Question ' + (i + 1) + ', ' + x.marks + ' marks">' + (i + 1) + '<small>' + x.marks + ' mark' + (x.marks === 1 ? '' : 's') + '</small></button>').join('') + '</div>';
      bar.appendChild(p); p.querySelectorAll('[data-j]').forEach(b => { b.onclick = () => { const j = +b.dataset.j; show(open); S[j].scrollIntoView(); at = j; label(); }; }); };
    q.onclick = () => show('q'); cs.onclick = () => show('c');
    const seen = () => { if (!bar.isConnected) { window.removeEventListener('scroll', seen); document.removeEventListener('keydown', esc); return; } const y = bar.offsetHeight + 150; let j = 0; S.forEach((s, i) => { if (s.getBoundingClientRect().top < y) j = i; }); if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) j = N - 1; if (j !== at && !open) { at = j; label(); } };
    const esc = e => { if (e.key === 'Escape' && open) show(open); };
    window.addEventListener('scroll', seen, { passive: true }); document.addEventListener('keydown', esc);
  }
  function finish(k, c, quickSet, quiet) {
    const at = Date.now(), g = score(k, c.tk), of = marksOf(k), M0 = rd(MS, {}) || {}; wr(H + at, { at, id: k.id, ...(c.qs ? { qs: c.qs } : {}), tk: c.tk, got: g, of, pct: Math.round(100 * g / of), used: c.used, inst: !!c.inst, ...(quickSet ? { qk: 1 } : {}), ...(c.fx ? { fx: c.fx } : {}) }); if (!quickSet) rm(CUR);
    // less than half of a question of the site: into My mistakes of its lecture; all of it: out of them. Anything short of full marks brings its flashcards back today and its missed points tomorrow
    try { const by = {}, bump = {}, rows = []; k.questions.forEach((q, i) => { const r = got(q, c.tk[i]) / q.marks, ref = c.qs ? c.qs[i] : k.id + '#' + i, x = q.points.map((_, j) => j).filter(j => !(c.tk[i] || [])[j]); if (x.length || M0[ref]) rows.push({ r: ref, x, n: q.points.length, s: 0 });
        (q.c || []).forEach(id => { const s = Object.keys(D.p1 || {}).find(k => D.p1[k].includes(id)) || q.slug, b = by[s] = by[s] || [[], []]; if (r < .5) b[0].push(id); else if (r === 1) b[1].push(id); if (r < 1) (bump[s] = bump[s] || []).push(id); }); });
      keepMissed(rows); for (const s in by) setMiss(s, by[s][0], by[s][1]); (async () => { if (window.GNTCards) for (const s in bump) await GNTCards.bump(s, bump[s]); })(); } catch (e) { }
    if (!quiet) location.hash = '#/mock/saq/h/' + at;
  }
  async function route(app, p) {   // p: what follows #/mock/saq
    const d = await data();
    if (p[0] === 'run') { const c = cur(), k = caseOf(d, c); if (!k) { location.replace('#/mock/saq'); return; } return paper(app, k, c, c.phase === 'mark' ? 'mark' : 'write'); }
    if (p[0] === 'h') { const x = rd(H + p[1], null), k = caseOf(d, x); if (!k) { location.replace('#/mock/saq'); return; } paper(app, k, Object.assign({ L: await lectures().catch(() => []) }, x), 'past'); const m = document.getElementById('sxmore'); if (m) m.onclick = () => quickNew(d, null, MK[rd('gnt_sxm', 'p1')] ? rd('gnt_sxm', 'p1') : 'p1'); return; }
    if (p[0] === 'p1' && d.p1) return p1Page(app);
    if (p[0] === 'missed') return missedPage(app);
    if (p[0] === 'quick') return quick(app, d);
    return home(app);
  }
  const open = () => { const o = rd(QK, null); return o && o.v === 1 && o.i > 0 ? o : null; };
  return { route, stop, cur, open };
})();
