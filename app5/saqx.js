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
  const data = async () => D || (D = await fetch('saqx.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(); return r.json(); }).then(d => { d.tw = d.tw || {}; d.ys = d.ys || {}; for (const s in d.p1 || {}) d.p1[s] = d.p1[s].filter(i => !GNTTaught.has(s, i)); return d; }));   // Priority 1: only what is taught this year
  const one = (d, i) => d.tw[i] || i;   // two SAQs that are the same question count as one
  const hist = () => { const o = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.indexOf(H) === 0) { const v = rd(k, null); if (v && v.id) o.push(v); } } } catch (e) { } return o.sort((a, b) => b.at - a.at); };
  const cur = () => { const c = rd(CUR, null); return c && c.v === 1 ? c : null; }, save = c => { c.at = Date.now(); wr(CUR, c); };
  const subjects = c => new Set(c.questions.map(q => q.subject)).size, marksOf = c => c.questions.reduce((a, q) => a + q.marks, 0);
  // a question's mark: the ticked points (m: marks of a point, 1 unless said)
  const got = (q, t) => q.points.reduce((a, p, k) => a + ((t || [])[k] ? p.m || 1 : 0), 0);
  const score = (c, tk) => c.questions.reduce((a, q, i) => a + got(q, tk[i]), 0);
  const stop = () => { if (tick) { clearInterval(tick); tick = null; } };
  const fmt = n => window.GNTEx.fm(n), fmt2 = fmt;   // 4.5 marks: 4½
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
  const outQ = q => (q.c || []).length > 0 && q.c.every(i => GNTTaught.any(i)), MK = { p1: q => (q.gift || q.stressed) && !outQ(q), gift: q => q.gift, focus: q => q.stressed };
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
  const DAY = 864e5, GAP = [1, 3, 7], dayOf = n => GNTDay.over(GNTDay.plus(GNTDay.of(), n));   // the moment that day begins
  function missed(d) {   // {ref: {at, x, n, s, due}} with something still missed; exams from before this was kept count too
    const M = Object.assign({}, rd(MS, {}) || {}); hist().slice().reverse().forEach(h => { const k = caseOf(d, h); if (!k) return; k.questions.forEach((q, i) => { const r = h.id === 'mix' ? h.qs[i] : k.id + '#' + i, t = (h.tk || {})[i] || []; if (M[r] && M[r].at >= h.at) return; const x = q.points.map((_, j) => j).filter(j => !t[j]); if (x.length || M[r]) M[r] = { at: h.at, x, n: q.points.length, s: 0, due: h.at + DAY / 2 }; }); });
    const o = {}, by = {}; for (const r in M) { const f = M[r].x && M[r].x.length && qOf(d, r); if (!f) continue; const m = M[r].n === f.q.points.length ? M[r] : Object.assign({}, M[r], { x: f.q.points.map((_, j) => j), n: f.q.points.length }), key = idsOf(d, f.q).sort().join(); if (by[key] && o[by[key]].at >= m.at) continue; if (by[key]) delete o[by[key]]; by[key] = r; o[r] = m; }   // the same question from two exams: once
    return o;
  }
  const dueNow = d => { const M = missed(d), now = Date.now(), T0 = GNTDay.of(); return Object.keys(M).filter(r => M[r].due <= now && new Date(M[r].due).setHours(0, 0, 0, 0) <= T0).sort((a, b) => M[a].due - M[b].due); };
  function keepMissed(rows) { const M = Object.assign({}, rd(MS, {}) || {}), at = Date.now(); rows.forEach(({ r, x, n, s }) => { M[r] = x.length ? { at, x, n, s, due: dayOf(GAP[s]) } : { at, x: [], n, s: 0, due: 0 }; }); wr(MS, M); }
  const G = [[1, 'First'], [2, 'Then'], [3, 'Rest']], X = () => window.GNTEx, many = (n, w) => X().many(n, w);
  const back = '<a class="backl back" href="#/mock/saq">' + gi('back', 19) + 'Exams</a>', secHead = (s, t) => '<div class="gq">' + bead(s, 28) + '<b>' + E(s) + '</b><span>' + t + '</span></div>';
  async function p1Page(app) {   // which lectures still have some left
    const d = await data(), P = p1(d), L = await lectures(), rows = L.filter(l => (d.p1[l.slug] || []).length).map(l => { const a = d.p1[l.slug], n = a.filter(i => P.done.has(i)).length; return { l, a: a.length, n }; }), sub = [...new Set(rows.map(r => r.l.subject))], GF = (d.gf || []).filter(i => P.done.has(i)).length;
    const bar = (ic, t, n, of) => '<div class="dn"><span class="cn ' + ic + '">' + gi(ic === 'p' ? 'priority' : 'gift', 18) + t + '</span><span class="n">' + n + '<i> of ' + of + '</i></span><span class="bar" style="--h:' + (ic === 'p' ? 'var(--accent)' : '#E0A100') + '"><i style="width:' + 100 * n / Math.max(1, of) + '%"></i></span></div>', sum = (R, k) => R.reduce((a, r) => a + r[k], 0);
    page('exams'); app.innerHTML = back + '<h1 class="pt">SAQs done</h1><p class="sub2">The ' + d.cases.length + ' cases together ask every Priority 1 SAQ.</p><section class="card dns"><div class="dn2">' + bar('p', 'Priority 1', P.done.size, P.all) + bar('gift', 'From the Gift', GF, (d.gf || []).length) + '</div><button type="button" class="swr" role="switch" aria-checked="' + lecOn() + '" id="sxlc"><span class="tx"><b>Count SAQs I did in lectures</b><span>They come later in Quick, and the numbers include them</span></span><i class="sw"></i></button></section><div class="pgs dpg">'
      + sub.map(s => { const R = rows.filter(r => r.l.subject === s); return '<section>' + secHead(s, sum(R, 'n') + ' of ' + sum(R, 'a')) + '<div class="rows">' + R.map(r => '<a href="#/' + E(r.l.slug) + '/saq"><span class="tx"><b>' + E(r.l.lecture) + '</b></span><span class="dc' + (r.n === r.a ? ' ok' : r.n ? '' : ' z') + '">' + (r.n === r.a ? gi('check', 16) : '') + r.n + ' of ' + r.a + '</span>' + gi('next', 17) + '</a>').join('') + '</div></section>'; }).join('') + '</div>';
    const b = document.getElementById('sxlc'); b.onclick = () => { wr(LC, { on: lecOn() ? 0 : 1, at: Date.now() }); b.setAttribute('aria-checked', lecOn()); const y = window.scrollY; setTimeout(() => { if (b.isConnected) p1Page(app).then(() => { window.scrollTo(0, y); document.getElementById('sxlc').focus({ preventScroll: true }); }); }, still() ? 0 : 180); };
  }
  let allRows = false; window.addEventListener('hashchange', () => { allRows = false; });
  async function home(app) {
    stop(); const d = await data(), $ = i => document.getElementById(i); page('exams'); app.innerHTML = EXP.shell('saq'); EXP.place(); warmExams();
    const left = () => { const b = new Set(hist().map(x => x.id)); return d.cases.filter(x => !b.has(x.id)); };
    const mode = () => MK[rd('gnt_sxm', 'p1')] ? rd('gnt_sxm', 'p1') : 'p1', isQuick = () => rd('gntp_saqx_inst', true) !== false, isMix = () => rd('gnt_sxk', 'mix') === 'mix';
    const drop = async () => window.ask('Discard this exam?', 'Nothing from it is counted.', [['Discard it', 1, 'dg'], ['Keep it', null, 'no']]);
    const paperSays = c => c.phase === 'mark' ? 'being marked' : c.inst ? 'no timer' : EXP.left(c.end);
    const drawSet = () => {
      const c = cur(), open = caseOf(d, c), quick = isQuick(), mx = isMix(), mm = mode(), qo = quick ? qk(d) : null, busy = quick ? qo : open, st = mixStats(d, mm, quick), due = Math.min(3, dueNow(d).length), L = left();
      $('set').innerHTML = EXP.qn('How', quick ? 'Say it, check it. 1 minute each' : d.minutes + ' minutes, like the real exam', EXP.seg('how', [['1', 'Quick', 'quick'], ['0', 'On paper', 'paper']], quick ? 1 : 0, 'How'))
        + (busy ? '<div class="qn">' + (quick ? EXP.open({ ic: 'quick', t: 'Quick in progress', s: (qo.id === 'mix' ? 'Quick SAQs' : E((caseOf(d, qo) || {}).theme)) + ' · question ' + (qo.i + 1) + ' of ' + qo.qs.length, pc: Math.round(100 * qo.i / qo.qs.length), href: '#/mock/saq/quick', go: 'Resume at question ' + (qo.i + 1), acts: [['noquick', 'Start a new one']] })
          : EXP.open({ ic: 'paper', t: 'SAQ exam in progress', s: (c.hide && c.phase !== 'mark' ? 'The case is a surprise' : E(open.theme)) + ' · ' + paperSays(c), href: '#/mock/saq/run', go: c.phase === 'mark' ? 'Resume marking' : 'Resume the exam', acts: [['nopaper', 'Discard it']] })) + '</div>'
          : EXP.qn('Type', mx ? 'The best ones first, all subjects' : 'Every question on one case, like the final', EXP.seg('kind', [['mix', 'Mixed'], ['one', 'One patient']], mx ? 'mix' : 'one', 'Type')) + (mx ? EXP.qn('Questions', EXP.KD[mm], EXP.seg('mm', EXP.K, mm, 'Questions', 'au')) : '') + (window.GNTGift ? GNTGift.row() : '')
          + '<p class="sum">' + (quick ? mx ? '<b>' + QN + ' questions, about ' + QN + ' minutes.</b> ' + (due ? due + ' of them bring' + (due === 1 ? 's' : '') + ' back points you missed.' : 'Stop any time, your answers are saved.') : '<b>About 12 questions, 12 minutes.</b> Stop any time.' : '<b>About 12 questions, 60 marks.</b> Have paper and a pen ready.' + (mx || !L.length ? '' : ' The case is a surprise.')) + (mx ? ' ' + (st.left ? X().num(st.left) + ' SAQs are still new.' : 'You’ve had all ' + X().num(st.total) + ', so they come again.') : L.length ? '' : ' You’ve done all the cases, so the one you scored lowest in comes back.') + '</p>'
          + '<button type="button" class="btn main" data-do="go">' + (quick ? mx ? 'Start ' + QN + ' questions' : !L.length ? 'Repeat your weakest case' : L.length === d.cases.length ? 'Start the first case' : 'Start the next case' : gi('timer', 20) + 'Start the ' + d.minutes + ' minutes') + '</button>')
        + (quick && open ? '<a class="tired" href="#/mock/saq/run">' + gi('paper', 20) + '<span>Your open SAQ exam, ' + paperSays(c) + '</span>' + gi('next', 18) + '</a>' : '');
      if (window.GNTGift) GNTGift.wire(); const on = !mx && !busy; if (on) cases(); $('csf').classList.toggle('open', on);
    };
    const start = (id, hide, qs) => { save({ v: 1, id, ...(qs ? { qs } : {}), hide: !!hide, inst: false, phase: 'write', t0: Date.now(), end: Date.now() + d.minutes * 60000, tk: {}, sh: {} }); location.hash = '#/mock/saq/run'; };
    const begin = async (k, hide) => {   // k: a case, or null for the mixed ones
      if (isQuick()) { const o = qk(d); if (o && o.i > 0 && !(await window.ask('Leave the open set?', 'You’re at question ' + (o.i + 1) + ' of ' + o.qs.length + '. The ones you answered are saved.', [['Start this one', 1, 'go'], ['Go back to it', 0, 'no']]))) return void (location.hash = '#/mock/saq/quick'); if (o && o.i > 0) quickEnd(d, o, 1); return quickNew(d, k, mode()); }
      if (caseOf(d, cur()) && !(await drop())) return; start(k ? k.id : 'mix', hide, k ? null : makeMix(d, mode())); };
    const pickCase = async id => { const k = d.cases.find(x => x.id === id); if (isQuick() || await window.ask(E(k.theme), 'Have paper and a pen ready. The ' + d.minutes + ' minutes start now and keep running if you close the site.', [['Start the ' + d.minutes + ' minutes', 1, 'go'], ['Not now', null, 'no']])) begin(k, false); };
    // the cases in three groups; one that was done shows its best score and opens that result
    const cases = () => { const top = {}; hist().forEach(x => { if (x.id !== 'mix' && !(top[x.id] && top[x.id].pct >= x.pct)) top[x.id] = x; }); const g = +(rd('gnt_sxg', 0)) || (G.find(([g]) => d.cases.some(x => (x.g || 1) === g && !top[x.id])) || G[0])[0];
      $('cases').innerHTML = '<section class="card cs"><div class="hd2"><h2>Or choose the case</h2>' + EXP.seg('g', G.map(([g, t]) => { const C = d.cases.filter(x => (x.g || 1) === g); return [g, t + ' <span style="font-weight:500">' + C.filter(x => top[x.id]).length + '/' + C.length + '</span>']; }), g, 'Cases') + '</div><div id="csl">' + d.cases.filter(x => (x.g || 1) === g).map(x => { const h = top[x.id], a = '<i>' + (d.cases.indexOf(x) + 1) + '</i><span>' + E(x.theme) + '</span>';
        return '<div class="csr">' + (h ? '<a class="cr" href="#/mock/saq/h/' + h.at + '" aria-label="' + E(x.theme) + ', ' + h.pct + ' percent. See the result">' + a + EXP.pc(h.pct) + '</a><button type="button" class="ic" data-case="' + E(x.id) + '" aria-label="Do this case again: ' + E(x.theme) + '">' + gi('again', 19) + '</button>' : '<button type="button" class="cr" data-case="' + E(x.id) + '">' + a + gi('next', 18) + '</button>') + '</div>'; }).join('') + '</div></section>'; };
    const drawRight = () => { const quick = isQuick(), H = hist().filter(x => caseOf(d, x));
      EXP.last({ rows: H.map(x => EXP.rowBox(x.at, '<a href="#/mock/saq/h/' + x.at + '">' + EXP.pc(x.pct) + '<span class="tx"><b>' + E(caseOf(d, x).theme) + '</b><span>' + X().day(x.at) + ' · ' + fmt(x.got) + ' of ' + x.of + ' marks' + (x.qk && x.id !== 'mix' ? ' · Quick' : '') + '</span></span>' + gi('next', 18) + '</a>')), line: H.filter(x => !!x.qk === quick), noun: quick ? 'Quick sets' : 'exams on paper', title: 'Your SAQ exams', empty: 'After your first one, your scores and the points to fix show here.', all: allRows, more: v => { allRows = v; drawRight(); } }); };
    const P = p1(d), GF = (d.gf || []).filter(i => P.done.has(i)).length, M = Object.keys(missed(d)).length, due = dueNow(d).length;
    drawSet(); EXP.mine(true, M ? EXP.row('#/mock/saq/missed', 'review', 'Points I missed', many(M, 'question') + (due ? ', ' + due + ' ready to fix' : '')) : ''); drawRight();
    $('under').innerHTML = '<section class="card tight">' + EXP.row('#/mock/saq/p1', 'priority', 'SAQs done, by lecture', P.done.size + ' of ' + X().num(P.all) + ' Priority 1, ' + GF + ' of ' + (d.gf || []).length + ' from the Gift') + '</section>'
      + EXP.how('How it works', ['<b>Quick:</b> say the answer out loud, look at the points, tap the ones you missed. Missed points come back after 1, 3 and 7 days.', '<b>On paper:</b> practise writing and dividing your time. Do one or two a week.', '<b>The order</b> is what is most likely to bring you marks: in the Gift and stressed by the doctor, then stressed, then the rest of the Gift. Nobody knows the theme of the real paper.', 'Marks and points are our estimate, not the official marking.', 'A question you got less than half of goes to My mistakes, and its flashcards come back today.']);
    const DO = { go: () => { if (isMix()) return begin(null); const L = left(), best = {}; hist().forEach(x => { best[x.id] = Math.max(best[x.id] || 0, x.pct); }); const x = L[0] || d.cases.slice().sort((a, b) => best[a.id] - best[b.id])[0]; begin(x, true); },
      noquick: () => { const o = qk(d); if (o) quickEnd(d, o, 1); drawSet(); drawRight(); EXP.move($('set')); }, nopaper: async () => { if (await drop()) { rm(CUR); drawSet(); EXP.move($('set')); } } };
    app.querySelector('.grid').onclick = e => { const b = e.target.closest('button'); if (!b) return; const t = b.dataset; if (t.do && DO[t.do]) return DO[t.do](); if (t.case) return pickCase(t.case); if (!t.k || b.getAttribute('aria-pressed') === 'true') return;
      if (t.k === 'g') { wr('gnt_sxg', +t.v); cases(); EXP.move($('csl')); } else { if (t.k === 'how') wr('gntp_saqx_inst', t.v === '1'); else if (t.k === 'kind') wr('gnt_sxk', t.v); else if (t.k === 'mm') wr('gnt_sxm', t.v); else return; drawSet(); if (t.k === 'how') { allRows = false; drawRight(); } }
      const n = app.querySelector('[data-k="' + t.k + '"][data-v="' + t.v + '"]'); if (n) n.focus({ preventScroll: true }); };
  }

  // ---- Quick: one question on the screen, say it, look, tap what was missed
  const qk = d => { const o = rd(QK, null); return o && o.v === 1 && Array.isArray(o.qs) && o.qs.length && o.qs.every(r => qOf(d, r)) && Date.now() - o.at < 21 * DAY ? o : null; };
  function quickNew(d, k, m) {
    const fx = {}; let qs;
    if (k) qs = k.questions.map((_, i) => k.id + '#' + i);
    else { const M = missed(d), F = dueNow(d).slice(0, 3); F.forEach(r => { fx[r] = { x: M[r].s >= 2 ? null : M[r].x, s: M[r].s, w: M[r].x.length }; }); qs = F.concat(best(d, m, QN - F.length, 3, true, F.flatMap(r => idsOf(d, qOf(d, r).q))).map(x => x.r)); }
    if (!qs.length) return; wr(QK, { v: 1, id: k ? k.id : 'mix', m, qs, fx, i: 0, tk: {}, sh: 0, t0: Date.now(), at: Date.now() }); if (location.hash === '#/mock/saq/quick') window.dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = '#/mock/saq/quick';
  }
  const keepQ = o => { GNTDay.touch(); o.at = Date.now(); wr(QK, o); };
  // the set is over, or left: what was answered is kept as an exam of its own. quiet: no result page
  function quickEnd(d, o, quiet) {
    const A = o.qs.map((r, i) => ({ r, i, f: qOf(d, r), fx: (o.fx || {})[r] })).filter(x => o.tk[x.i] && x.f), N = A.filter(x => !x.fx), rows = []; rm(QK);
    A.forEach(x => { const n = x.f.q.points.length, t = o.tk[x.i], miss = x.f.q.points.map((_, j) => j).filter(j => !t[j]); if (x.fx) { const s = x.fx.s; rows.push(miss.length ? { r: x.r, x: miss, n, s: 0 } : s >= 2 ? { r: x.r, x: [], n } : { r: x.r, x: x.fx.x, n, s: s + 1 }); } });
    const fixed = A.filter(x => x.fx && o.tk[x.i].every(Boolean)).length, back = A.length - N.length; if (rows.length) keepMissed(rows);
    if (!N.length) { if (!quiet) location.hash = '#/mock/saq'; return; }
    const whole = o.id !== 'mix' && N.length === o.qs.length, k = whole ? d.cases.find(c => c.id === o.id) : mixOf(d, { qs: N.map(x => x.r), qk: 1 }), tk = {}; N.forEach((x, i) => { tk[i] = o.tk[x.i]; });
    finish(k, { id: whole ? o.id : 'mix', ...(whole ? {} : { qs: N.map(x => x.r) }), tk, inst: true, qk: 1, ...(back ? { fx: [fixed, back] } : {}), used: Math.round(Math.min(Date.now() - o.t0, N.length * 6e5) / 1000) }, 1, quiet);
  }
  const half = p => (p.m || 1) === 1 ? '' : ' <small>' + (p.m === .5 ? 'half a mark' : p.m + ' marks') + '</small>', chips = q => (outQ(q) ? '<span class="chip">Not in this year’s lectures</span>' : '') + (q.gift ? X().giftChip(q.gn || 1) : '') + (q.stressed ? X().stressChip() : '');
  const foldb = (t, x, ic) => '<div class="pat"><button type="button" aria-expanded="false">' + (ic ? gi(ic, 18) : '') + t + '<span class="turn">' + gi('down', 17) + '</span></button><div class="fold"><div><p>' + E(x) + '</p></div></div></div>';
  const lecOf = q => { const l = typeof LECS !== 'undefined' && LECS && LECS.find(x => x.slug === q.slug); return l ? l.lecture : 'Open the lecture'; }, parts = t => X().parts(t), stripe = c => '<i class="' + c + '"></i>';
  const quickRoot = app => { let r = app.querySelector(':scope>.sqr'); if (r) return r; page('quick', { study: true }); app.innerHTML = ''; r = document.createElement('div'); r.className = 'sqr'; r.innerHTML = '<header class="study" data-title="Quick SAQs"><div class="in"></div><div class="cells"></div></header><div class="col"></div><div class="foot2"><div></div></div>'; app.appendChild(r); return r; };
  let QKEY = null;   // the keys of the Quick question on the screen
  document.addEventListener('keydown', e => { if (!QKEY || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || document.querySelector('dialog[open]')) return; if (!QKEY.r.isConnected) { QKEY = null; return; } const k = e.key.toLowerCase(); if ((k === 'enter' || k === ' ') && e.target.closest('button,a')) return; QKEY.f(k, e); });
  function quick(app, d, anim) {
    const o = qk(d); if (!o) { location.replace('#/mock/saq'); return; } stop();
    const i = o.i, r = o.qs[i], f = qOf(d, r), q0 = f.q, inCase = o.id !== 'mix', q = inCase ? q0 : alone(q0) || q0, fx = (o.fx || {})[r], N = o.qs.length, all = q.points.map((_, j) => j), ask = fx && fx.x ? fx.x : all, had = all.filter(j => !ask.includes(j)), miss = new Set((o.ms || []).filter(j => ask.includes(j)));
    const cs = f.k, needs = !inCase && !alone(q0), marks = ask.reduce((a, j) => a + (q.points[j].m || 1), 0), L = ask.length, last = i === N - 1, R = quickRoot(app), $ = s => R.querySelector(s);
    const story = inCase || needs ? (i === 0 || needs ? '<div class="story"><b>The patient</b>' + E(cs.opening) + '</div>' : foldb('The patient', cs.opening, 'you')) + (q.lead ? '<div class="story"><b>New</b>' + E(q.lead) + '</div>' : '') : '';
    $('.in').innerHTML = '<a class="bk" href="#/mock/saq" aria-label="Back to Exams. The set is kept">' + gi('back', 24) + '</a><div class="tx"><b>' + E(inCase ? cs.theme : 'Quick SAQs') + '</b><span>Question ' + (i + 1) + ' of ' + N + '</span></div>' + GNTView.html() + '<button type="button" class="stop" data-a="stop">Stop<i>here</i></button>';
    $('.cells').innerHTML = o.qs.map((x, k) => { const t = o.tk[k], g = qOf(d, x); return stripe(k === i ? 'now' : !t ? '' : t.every(Boolean) ? 'ok' : g && got(g.q, t) ? 'half' : 'no'); }).join('');
    const foot = () => { const n = miss.size; $('.foot2>div').innerHTML = '<button type="button" class="ib" data-a="back"' + (i || o.sh ? '' : ' disabled') + '>' + gi('back', 22) + '<span>Back</span></button><div class="keys" aria-hidden="true"><span><kbd>Enter</kbd>' + (o.sh ? last ? 'finish' : 'next' : 'show') + '</span>' + (o.sh ? '<span><kbd>1</kbd>to <kbd style="margin-left:5px">' + Math.min(9, L) + '</kbd>missed</span>' : '') + '</div>'
      + (o.sh ? '<button type="button" class="btn main" data-a="next">' + (!n ? L === 1 ? 'Got it' : 'Got them all' : n === L ? L === 1 ? 'Missed it' : 'Missed all ' + n : 'Missed ' + n) + ' · ' + (last ? 'Finish' : 'Next') + gi('next', 19) + '</button>' : '<button type="button" class="btn main" data-a="show">' + gi('eye', 20) + 'Show answer</button>'); };
    // the answer comes in place of the empty block, and the question above it stays as it was
    const ansr = () => !o.sh
      ? (had.length ? '<div class="hadb"><b>You already had</b>' + had.map(j => '<span>' + E(q.points[j].t) + '</span>').join('') + '</div>' : '') + '<div class="wait"><p class="want">' + (fx && fx.x ? 'Say the ' + (L === 1 ? 'one' : L) + ' you missed' : fmt2(marks) + ' mark' + (marks === 1 ? '' : 's') + ' · ' + many(L, 'point') + ' wanted') + '</p><p class="tip' + (i && !fx ? ' tip2' : '') + '">' + (fx && fx.x ? 'Out loud, then look.' : 'Say every point out loud, or jot one word for each. Then look.') + '</p></div>'
      : '<p class="how1">Tap what you missed. The same meaning in other words counts.</p><div class="pts">' + ask.map(j => '<button type="button" class="pt1" role="checkbox" aria-checked="' + miss.has(j) + '" aria-label="Missed: ' + E(q.points[j].t) + '" data-j="' + j + '"' + (miss.has(j) ? ' data-off' : '') + '><span class="m1">' + gi(miss.has(j) ? 'close' : 'check', 15) + '</span><span class="tx">' + E(q.points[j].t) + half(q.points[j]) + '</span><span class="lab">Missed</span></button>').join('') + '</div>'
        + (q.trap ? '<div class="cw' + (miss.size ? ' open' : '') + '"><div class="fold"><div><p class="care"><b>Careful:</b> ' + E(q.trap) + '</p></div></div></div>' : '') + (q.also ? foldb('Also accepted', q.also) : '') + (window.GNTGift ? GNTGift.all(q.c) : '') + '<a class="go2" href="#/' + E(q.slug) + '">' + E(lecOf(q)) + gi('next', 17) + '</a>';
    $('.col').innerHTML = '<article class="q ' + (anim === 1 ? 'in-r' : anim === -1 ? 'in-l' : '') + '"><div class="side"><div class="tags">' + X().subj(q.subject) + (fx ? '<span class="fx">' + gi('review', 16) + 'You missed ' + many(fx.w, 'point') + '</span>' : chips(q)) + '</div>' + story + '<h1 class="stem">' + parts(q.q) + '</h1></div><div class="ansr">' + ansr() + '</div></article>';
    foot(); window.scrollTo(0, 0);
    const act = {
      show() { o.sh = 1; o.ms = []; const a = $('.ansr'); a.innerHTML = ansr(); foot(); const p = a.getBoundingClientRect(), low = p.top + Math.min(p.height, 170) - $('.foot2').getBoundingClientRect().top + 12; if (low > 0) window.scrollTo({ top: scrollY + Math.min(low, p.top - $('.study').getBoundingClientRect().bottom - 10), behavior: 'instant' }); keepQ(o); },
      next() { o.tk[i] = all.map(j => miss.has(j) ? 0 : 1); o.sh = 0; o.ms = []; if (last) return quickEnd(d, o); o.i++; keepQ(o); quick(app, d, 1); },
      back() { if (o.sh) { o.sh = 0; o.ms = []; } else if (i) { o.i--; o.sh = 1; const t = o.tk[o.i] || []; o.ms = t.map((v, j) => v ? -1 : j).filter(j => j >= 0); } else return; keepQ(o); quick(app, d, -1); },
      async stop() { const n = Object.keys(o.tk).length; if (!n) { rm(QK); location.hash = '#/mock/saq'; return; } const a = await window.ask('Stop here?', n === 1 ? 'The answer you gave is saved.' : 'Your ' + n + ' answers are saved.', [['See my result', 1, 'go'], ['Keep going', null, 'no']]); if (a) quickEnd(d, o); },
      point(b) { const j = +b.dataset.j, on = !miss.has(j); on ? miss.add(j) : miss.delete(j); b.setAttribute('aria-checked', on); b.toggleAttribute('data-off', on); b.querySelector('.m1').innerHTML = gi(on ? 'close' : 'check', 15); o.ms = [...miss]; keepQ(o); const c = $('.cw'); if (c) c.classList.toggle('open', !!miss.size); foot(); }
    };
    R.onclick = e => { const c = s => e.target.closest(s); let b; if ((b = c('.pt1'))) return act.point(b); if ((b = c('[data-a]'))) act[b.dataset.a](); };
    QKEY = { r: R, f: (k, e) => { if (k === 'arrowleft') act.back(); else if (o.sh && /^[1-9]$/.test(k)) { const b = R.querySelectorAll('.pt1')[+k - 1]; if (b) act.point(b); } else if (k === 'enter' || k === ' ' || k === 'arrowright') { e.preventDefault(); o.sh ? act.next() : act.show(); } } };
  }
  // the points missed, by subject, hidden until tapped: a test, not a text to read
  async function missedPage(app) {
    await lectures().catch(() => []); const d = await data(), M = missed(d), R = Object.keys(M).map(r => ({ r, m: M[r], q: qOf(d, r).q })), by = {}, due = dueNow(d).length, n = Math.min(3, due); R.forEach(x => (by[x.q.subject] = by[x.q.subject] || []).push(x));
    page('exams'); app.innerHTML = back + '<h1 class="pt">Points I missed</h1>' + (!R.length ? '<section class="card set" style="margin-top:12px"><p class="sum" style="margin:0 1px">Nothing here. What you miss in an SAQ exam or in Quick is kept on this page.</p></section>'
      : '<p class="sub2">Say what is missing, then tap to check.</p><section class="card pgo"><div class="tx"><b>' + (due ? due + ' of ' + many(R.length, 'question') + ' ready to fix' : 'None ready today, ' + R.length + ' waiting') + '</b><span>Three at a time, in Quick. They come back after 1, 3 and 7 days, and leave when you get them right.</span></div>' + (due ? '<button type="button" class="btn main" id="smgo">' + gi('quick', 20) + 'Fix ' + n + ' now</button>' : '') + '</section>'
        + '<div class="secrow"><h2>By subject</h2><button type="button" class="lnk" id="small" aria-pressed="false">Show answers</button></div><div class="pgs">' + Object.keys(by).sort((a, b) => by[b].length - by[a].length || a.localeCompare(b)).map(s => '<section>' + secHead(s, many(by[s].length, 'question')) + '<div class="card qs">' + by[s].map(x => { const q = alone(x.q) || x.q; return '<div class="q"><button type="button" class="qh" aria-expanded="false"><span class="tx">' + parts(q.q) + '</span><span class="miss" aria-label="' + many(x.m.x.length, 'point') + '">' + x.m.x.length + '</span><span class="turn">' + gi('down', 18) + '</span></button><div class="fold"><div><ul>' + x.m.x.map(j => '<li>' + gi('close', 16) + '<span>' + E(q.points[j].t) + '</span></li>').join('') + '</ul><a class="go2" href="#/' + E(q.slug) + '">' + E(lecOf(q)) + gi('next', 16) + '</a></div></div></div>'; }).join('') + '</div></section>').join('') + '</div>');
    const g = document.getElementById('smgo'), a = document.getElementById('small'); if (g) g.onclick = () => { const o = qk(d); if (o && o.i > 0) quickEnd(d, o, 1); quickNew(d, null, MK[rd('gnt_sxm', 'p1')] ? rd('gnt_sxm', 'p1') : 'p1'); };
    if (a) a.onclick = () => { const on = a.getAttribute('aria-pressed') !== 'true'; a.setAttribute('aria-pressed', on); a.textContent = on ? 'Hide answers' : 'Show answers'; app.querySelectorAll('.pgs .q').forEach(x => { x.classList.toggle('open', on); x.querySelector('.qh').setAttribute('aria-expanded', on); }); };
  }

  // a finished exam or set (c: what was kept of it)
  function past(app, d, k, c, L) {
    const tk = c.tk || {}, name = q => { const l = L.find(x => x.slug === q.slug); return l ? l.lecture : q.subject; }, H1 = hist(), again = k.id !== 'mix' && d.cases.find(x => x.id === k.id), kindOf = x => x.qk ? 'q' : x.inst ? 'i' : 'p';
    const Q = k.questions.map((q, i) => { const g = got(q, tk[i]); return { k: i + 1, s: q.subject, l: name(q), slug: q.slug, r: g, n: q.marks, miss: g < q.marks, t: q.q, q, i }; }), miss = Q.filter(x => x.miss), lost = x => x.q.points.filter((_, j) => !(tk[x.i] || [])[j]).length, pts = miss.reduce((a, x) => a + lost(x), 0);
    const LT = q => q.points.map(p => (/^\(([a-f])\)/.exec(p.t) || [])[1]); let gapN = 0, gapM = 0, oneN = 0;   // whole parts left out, and questions one point short
    k.questions.forEach((q, i) => { const t = tk[i] || [], lt = LT(q), ls = [...new Set(lt.filter(Boolean))]; const e = ls.filter(l => q.points.every((p, j) => lt[j] !== l || !t[j])); if (ls.length > 1 && e.length && e.length < ls.length) { gapN++; gapM += q.points.reduce((a, p, j) => a + (e.includes(lt[j]) ? p.m || 1 : 0), 0); } else if (q.points.filter((_, j) => !t[j]).length === 1 && q.points.length > 1) oneN++; });
    const hint = (ic, b, t) => '<section class="card why">' + gi(ic, 21) + '<div><b>' + b + '</b>' + t + '</div></section>';
    const why = (c.fx ? hint('review', c.fx[0] === c.fx[1] ? c.fx[1] === 1 ? 'You got the points you had missed' : 'All ' + c.fx[1] + ' that came back: right this time' : c.fx[0] + ' of ' + c.fx[1] + ' that came back: right this time', c.fx[0] < c.fx[1] ? 'The rest comes back tomorrow.' : 'They come once more later, to be sure.') : '')
      + (gapN > 1 && gapN >= oneN ? hint('bulb', 'You left out a whole part, such as (b) or (c), in ' + gapN + ' questions', 'It cost ' + fmt2(gapM) + ' marks. Put something for every letter first.') : oneN > 1 ? hint('bulb', 'You were one point short in ' + oneN + ' questions', 'Count your points against the marks before you go on.') : '');
    const due = dueNow(d).length, link = Object.keys(missed(d)).length ? '<a class="tired" href="#/mock/saq/missed">' + gi('review', 20) + '<span>Points I missed' + (due ? ', ' + due + ' ready to fix' : '') + '</span>' + gi('next', 18) + '</a>' : '', mixQ = c.qk && k.mix, m0 = MK[rd('gnt_sxm', 'p1')] ? rd('gnt_sxm', 'p1') : 'p1';
    const earlier = H1.filter(x => x.at < c.at && kindOf(x) === kindOf(c)).map(x => x.pct), left = d.cases.filter(x => !H1.some(y => y.id === x.id)), used = c.used ? c.used / 60 : 0;
    const next = { tile: miss.length ? 'eye' : 'check', t: miss.length ? many(pts, 'point') + ' to look at again' : 'Nothing missed', s: miss.length ? Q.length === 1 ? 'In this question' : 'In ' + miss.length + ' of the ' + Q.length + ' questions' : 'You had every point', link, ...(miss.length ? { btn: 'Review the ' + (pts === 1 ? 'point' : 'points') + ' you missed' } : mixQ ? { btn: '10 more', act: 'more' } : { btn: 'Back to Exams', href: '#/mock/saq' }) };
    page('result', { study: true }); app.innerHTML = ''; const root = document.createElement('div'); root.className = 'mkr saq'; app.appendChild(root);
    X().result(root, { saq: 1, back: '#/mock/saq', kd: (ranOut === c.at ? 'Time’s up · ' : '') + (c.qk ? 'Quick SAQs' : 'SAQ exam') + ' · ' + X().stamp(c.at), pct: c.pct, got: c.got, of: c.of, mins: used, cmp: X().compare(c.pct, earlier, c.qk ? 'Quick set' : 'SAQ exam on paper'), why, open: k.mix ? null : { t: k.theme, x: k.opening }, Q, next,
      tags: x => chips(x.q), body: (x, wide) => { const q = x.q, t = tk[x.i] || []; return (q.lead ? '<p class="lead">' + E(q.lead) + '</p>' : '') + (wide ? '<p class="full">' + parts(q.q) + '</p>' : '') + q.points.map((p, j) => '<div class="pt3"><span class="rd ' + (t[j] ? 'ok' : 'no2') + '">' + gi(t[j] ? 'check' : 'close', 14) + '</span><span>' + E(p.t) + ((p.m || 1) === 1 ? '' : ' <i>' + (p.m === .5 ? 'half a mark' : p.m + ' marks') + '</i>') + '</span></div>').join('') + (window.GNTGift ? GNTGift.all(q.c) : '') + (q.also ? '<p class="note"><b>Also accepted:</b> ' + E(q.also) + '</p>' : '') + (q.trap && x.miss ? '<p class="note"><b>Careful:</b> ' + E(q.trap) + '</p>' : ''); },
      act: { more: () => quickNew(d, null, m0), next: () => { wr('gnt_sxk', 'one'); location.hash = '#/mock/saq'; }, mix: () => { wr('gnt_sxk', 'mix'); location.hash = '#/mock/saq'; },
        again: async () => { if (c.qk) { const o = qk(d); if (o && o.i > 0 && !(await window.ask('Leave the open set?', 'You’re at question ' + (o.i + 1) + ' of ' + o.qs.length + '. The ones you answered are saved.', [['Start this one', 1, 'go'], ['Go back to it', 0, 'no']]))) return void (location.hash = '#/mock/saq/quick'); if (o && o.i > 0) quickEnd(d, o, 1); return quickNew(d, again, m0); }
          if (cur() && caseOf(d, cur())) { if (!(await window.ask('Leave your open exam?', 'You have another SAQ exam open. Starting this one discards it, and nothing from it is counted.', [['Start this one', 1, 'dg'], ['Go back to it', 0, 'no']]))) return void (location.hash = '#/mock/saq/run'); }
          else if (!(await window.ask(E(k.theme), 'Have paper and a pen ready. The ' + d.minutes + ' minutes start now and keep running if you close the site.', [['Start the ' + d.minutes + ' minutes', 1, 'go'], ['Not now', null, 'no']]))) return;
          save({ v: 1, id: k.id, hide: false, inst: false, phase: 'write', t0: Date.now(), end: Date.now() + d.minutes * 60000, tk: {}, sh: {} }); location.hash = '#/mock/saq/run'; } },
      foot: (mixQ ? miss.length ? '<button type="button" class="btn" data-r="more">10 more</button>' : '' : k.mix ? '<button type="button" class="btn" data-r="mix">Another mixed exam</button>' : '<button type="button" class="btn" data-r="next">' + (left.length ? 'Next: case ' + (d.cases.indexOf(left[0]) + 1) + ' of ' + d.cases.length : 'Choose another case') + '</button>') + (again ? '<button type="button" class="btn quiet" data-r="again">Do this case again</button>' : '') + '<a class="btn quiet" href="#/mock/saq">Back to Exams</a>',
      share: { kind: c.qk ? 'quick' : 'paper', at: c.at, right: c.got, of: c.of, unit: 'mark', pct: c.pct, mins: used, items: k.questions.flatMap((q, i) => q.points.map((_, j) => [q.subject, !!(tk[i] || [])[j]])) } });
  }
  // the exam on paper: write, then mark
  function paper(app, k, c) {
    const tk = c.tk || {}, of = marksOf(k), Q = k.questions, N = Q.length, mk = () => c.phase === 'mark'; let at = 0, hold = 0;
    const isMk = i => !!(c.mk || {})[i] || (tk[i] || []).some(Boolean), todo = () => Q.map((_, i) => i).filter(i => !isMk(i)), secs = () => (c.end - Date.now()) / 1000, title = () => c.hide && !mk() ? 'The case' : k.theme, open1 = i => mk() || c.inst && (c.sh || {})[i];
    page('paper', { study: true }); app.innerHTML = ''; const R = document.createElement('div'), $ = s => R.querySelector(s), $$ = s => [...R.querySelectorAll(s)]; R.className = 'paper'; R.innerHTML = '<header class="study" data-title="SAQ exam"><div class="in"></div><div class="cells"></div><div class="drop"><div></div></div></header><div class="shd"></div><div class="col"></div><div class="foot2"><div></div></div>'; app.appendChild(R);
    const grade = i => { const g = got(Q[i], tk[i]); return g === Q[i].marks ? 'ok' : g / Q[i].marks >= .5 ? 'half' : 'no'; };
    const tile1 = i => { const m = open1(i) && isMk(i), g = got(Q[i], tk[i]); return '<button type="button" class="sq ' + (m ? grade(i) : '') + (i === at ? ' now' : '') + '" data-go="' + i + '" aria-label="Question ' + (i + 1) + ', ' + (m ? fmt2(g) + ' of ' : '') + many(Q[i].marks, 'mark') + (mk() && !m ? ', not marked yet' : '') + '">' + (i + 1) + '<small>' + (m ? fmt2(g) + ' of ' + Q[i].marks : many(Q[i].marks, 'mark')) + '</small></button>'; };
    const tiles = () => '<div class="map"><p><b>Questions</b>' + (mk() ? todo().length ? todo().length + ' not marked yet' : 'All marked' : N + ' questions, ' + of + ' marks') + '</p><div class="tiles">' + Q.map((_, i) => tile1(i)).join('') + '</div></div>';
    const caseC = () => '<section class="card casec"><h1>' + E(title()) + '</h1><p>' + (k.mix ? 'Each question stands on its own.' : E(k.opening)) + '</p>' + (mk() ? '' : '<p class="say">' + N + ' questions · ' + of + ' marks</p>') + '</section>';
    const where = () => { const b = $('[data-d=q]'); if (b) b.innerHTML = '<span>' + (innerWidth < 351 ? 'Q' : 'Question ') + (at + 1) + (innerWidth < 460 ? '' : ' of ' + N) + '</span>' + gi('down', 16); $$('.lft .sq').forEach((x, i) => x.classList.toggle('now', i === at)); };
    const time = () => { const t = $('.tm'); if (!t || c.inst || mk()) return; const s = secs(); t.lastChild.textContent = X().clock(s); $('.study').classList.toggle('low', s < 300); if (s <= 0) { c.up = 1; toMark(); } };
    const top_ = () => { const T = todo().length, was = R.classList.contains('ropen'); if (was) return;
      $('.in').innerHTML = '<a class="bk" href="#/mock/saq" aria-label="Back to Exams. The exam is kept">' + gi('back', 24) + '</a><div class="tx">' + (mk() ? '<b>' + fmt2(score(k, tk)) + ' of ' + of + '</b><span>' + (T ? 'Marked ' + (N - T) + ' of ' + N : 'All marked') + '</span>' : c.inst ? '<b>No timer</b><span>Answers as you go</span>' : '<b class="tm" title="Time left">' + gi('timer', 18) + '<span style="font-size:inherit;color:inherit"></span></b><span>On paper</span>') + '</div>' + GNTView.html() + (k.mix ? '' : '<button type="button" class="count" data-d="c" aria-expanded="false">Case' + gi('down', 16) + '</button>') + '<button type="button" class="count" data-d="q" aria-expanded="false" aria-label="All questions"></button>';
      $('.cells').innerHTML = mk() ? Q.map((_, i) => stripe(isMk(i) ? grade(i) : '')).join('') : ''; $('.cells').style.display = mk() ? '' : 'none'; where(); time(); };
    const point = (q, i) => '<div class="two"><button type="button" class="btn" data-w="1" data-q="' + i + '">All of it</button><button type="button" class="btn zero" data-w="0" data-q="' + i + '">None of it</button></div><div class="pts">' + q.points.map((p, j) => '<button type="button" class="pt1" role="checkbox" aria-checked="false" data-q="' + i + '" data-j="' + j + '"><span class="m1">' + gi('check', 15) + '</span><span class="tx">' + E(p.t) + half(p) + '</span></button>').join('') + '</div>' + (window.GNTGift ? GNTGift.all(q.c) : '') + (q.trap ? '<div class="cw" data-care="' + i + '"><div class="fold"><div><p class="care"><b>Careful:</b> ' + E(q.trap) + '</p></div></div></div>' : '') + (q.also ? foldb('Also accepted', q.also) : '') + '<div class="tags" style="margin-top:12px">' + X().subj(q.subject) + chips(q) + '</div><a class="go2" href="#/' + E(q.slug) + '">' + E(lecOf(q)) + gi('next', 17) + '</a>';
    const inner = i => open1(i) ? '<div class="mkg">' + point(Q[i], i) + '</div>' : c.inst ? '<button type="button" class="btn quiet shw" data-sh="' + i + '">' + gi('eye', 19) + 'Show the answer</button>' : '';
    const draw = anim => { R.classList.toggle('marking', mk()); $('.study').classList.remove('low'); top_();
      $('.col').innerHTML = '<div class="pp ' + (mk() ? 'mkg ' : '') + (anim || '') + '"><aside class="lft">' + caseC() + tiles() + '</aside><div class="rgt">' + (mk() && c.up ? '<p class="up">' + gi('timer', 20) + 'Time’s up. Put the pen down.</p>' : '') + caseC() + (mk() ? '<p class="how1" style="margin:14px 2px 0">Tap <b>All of it</b>, then take off the points you missed. The same meaning in other words counts.</p>' : '')
        + Q.map((q, i) => '<section class="card pq" data-i="' + i + '">' + (q.lead ? '<p class="lead">' + E(q.lead) + '</p>' : '') + '<h2><span class="no">' + (i + 1) + '</span><span>' + parts(q.q) + '</span></h2><div class="mk"><span class="g"></span><span class="nm"></span></div><div class="ptb">' + inner(i) + '</div></section>').join('') + '<div class="endb"></div></div></div>'; show(); };
    const card = i => $('.pq[data-i="' + i + '"]');
    function show(j) {   // the marks, after every tap
      const T = todo(); (j == null ? Q.map((_, i) => i) : [j]).forEach(i => { const q = Q[i], t = tk[i] || [], e = card(i), o = open1(i), m = isMk(i), f = q.points.filter((_, x) => t[x]).length; e.querySelector('.g').innerHTML = o && (mk() || m) ? '<b>' + fmt2(got(q, t)) + '</b> of ' + many(q.marks, 'mark') : many(q.marks, 'mark'); e.querySelector('.nm').textContent = mk() && !m ? 'Not marked yet' : ''; if (!o) return;
        e.querySelectorAll('.pt1').forEach((b, x) => b.setAttribute('aria-checked', !!t[x])); e.querySelector('[data-w="1"]').setAttribute('aria-pressed', f === q.points.length); e.querySelector('[data-w="0"]').setAttribute('aria-pressed', m && !f); const cr = e.querySelector('[data-care]'); if (cr) cr.classList.toggle('open', m && f < q.points.length); });
      const mp = $('.lft .map'); if (mp) mp.outerHTML = tiles(); if (mk()) top_(); const nx = T.find(i => i > at), go1 = nx == null ? T[0] : nx, one = T.length === 1;
      $('.endb').innerHTML = !mk() ? '<button type="button" class="btn main" data-a="done">' + (c.inst ? 'Finish' : 'I’m done: mark my paper') + '</button>' : T.length ? '<p><b>' + (one ? '1 question isn’t' : T.length + ' questions aren’t') + ' marked yet.</b> Saved like this, ' + (one ? 'it gets 0 and goes' : 'they get 0 and go') + ' to My mistakes.</p><button type="button" class="btn quiet" data-a="save">Save anyway</button>' : '';
      if (mk()) $('.foot2>div').innerHTML = T.length ? '<button type="button" class="btn" data-go="' + go1 + '">Next to mark: question ' + (go1 + 1) + gi('next', 19) + '</button>' : '<button type="button" class="btn main" data-a="save">Save my result</button>';
    }
    const shut = () => { R.classList.remove('ropen'); $$('.count').forEach(b => b.setAttribute('aria-expanded', 'false')); };
    function toMark() { if (mk() || !R.isConnected) return; stop(); c.phase = 'mark'; c.used = Math.round((Math.min(Date.now(), c.inst ? Date.now() : c.end) - c.t0) / 1000); save(c); at = 0; shut(); const g = document.querySelector('dialog.ask'); if (g) g.dispatchEvent(new Event('cancel', { cancelable: true })); draw('in-r'); window.scrollTo(0, 0); }
    const set = (i, t) => { (c.mk = c.mk || {})[i] = 1; tk[i] = t; c.tk = tk; save(c); at = i; show(i); where(); };
    const act = {
      async done() { if (c.inst) { if (Q.every((_, i) => isMk(i))) { stop(); c.used = Math.round((Date.now() - c.t0) / 1000); return finish(k, c); } return toMark(); } if (secs() > 60 && !(await window.ask('Done writing?', 'The time stops and the answers show, so you can mark your paper.', [['Mark my paper', 1, 'go'], ['Keep writing', null, 'no']]))) return; toMark(); },
      save() { finish(k, c); }
    };
    R.onclick = e => { const s = x => e.target.closest(x); let b;
      if ((b = s('.pt1'))) { const i = +b.dataset.q, j = +b.dataset.j; return set(i, Q[i].points.map((_, x) => (x === j) !== !!(tk[i] || [])[x] ? 1 : 0)); }
      if ((b = s('[data-w]'))) { const i = +b.dataset.q; return set(i, Q[i].points.map(() => +b.dataset.w)); }
      if ((b = s('[data-sh]'))) { const i = +b.dataset.sh; (c.sh = c.sh || {})[i] = 1; save(c); card(i).querySelector('.ptb').innerHTML = inner(i); show(i); return; }
      if ((b = s('[data-go]'))) { const i = +b.dataset.go; shut(); at = i; if (mk()) show(i); hold = Date.now() + 900; if (window.GNTMove) GNTMove.goto(card(i), () => $('.study').offsetHeight * X().zoom() + 14); else card(i).scrollIntoView(); where(); return; }
      if ((b = s('[data-d]'))) { const was = b.getAttribute('aria-expanded') === 'true'; shut(); if (was) return; $('.drop>div').innerHTML = b.dataset.d === 'q' ? tiles() : '<div class="map"><p><b>' + E(title()) + '</b></p><p class="cst">' + E(k.opening) + '</p></div>'; $('.drop').offsetHeight; R.classList.add('ropen'); b.setAttribute('aria-expanded', 'true'); return; }
      if ((b = s('[data-a]'))) return act[b.dataset.a](); if (!s('.drop')) shut(); };
    const seen = () => { if (!R.isConnected) { window.removeEventListener('scroll', seen); document.removeEventListener('keydown', esc); return; } if (Date.now() < hold || R.classList.contains('ropen')) return; const y = $('.study').offsetHeight + 150; let j = 0; $$('.pq').forEach((s, i) => { if (s.getBoundingClientRect().top < y) j = i; }); if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) j = N - 1; if (j !== at) { at = j; where(); } };
    const esc = e => { if (e.key === 'Escape') shut(); }; window.addEventListener('scroll', seen, { passive: true }); document.addEventListener('keydown', esc);
    stop(); draw(); if (!mk() && !c.inst) tick = setInterval(() => { if (!R.isConnected) return stop(); time(); }, 1000);
  }
  let ranOut = 0;   // the exam that ended because the time was over: its result says so, once
  function finish(k, c, quickSet, quiet) {
    const at = Date.now(), g = score(k, c.tk), of = marksOf(k), M0 = rd(MS, {}) || {}; wr(H + at, { at, id: k.id, ...(c.qs ? { qs: c.qs } : {}), tk: c.tk, got: g, of, pct: Math.round(100 * g / of), used: c.used, inst: !!c.inst, ...(quickSet ? { qk: 1 } : {}), ...(c.fx ? { fx: c.fx } : {}) }); if (!quickSet) rm(CUR);
    // less than half of a question of the site: into My mistakes of its lecture; all of it: out of them. Anything short of full marks brings its flashcards back today and its missed points tomorrow
    try { const by = {}, bump = {}, rows = [], cnt = []; k.questions.forEach((q, i) => { const r = got(q, c.tk[i]) / q.marks, ref = c.qs ? c.qs[i] : k.id + '#' + i, x = q.points.map((_, j) => j).filter(j => !(c.tk[i] || [])[j]); if (x.length || M0[ref]) rows.push({ r: ref, x, n: q.points.length, s: 0 });
        (q.c || []).forEach(id => { const s = Object.keys(D.p1 || {}).find(k => D.p1[k].includes(id)) || q.slug, b = by[s] = by[s] || [[], []]; cnt.push({ slug: s, id, k: 'card', rate: r === 1 ? 'got' : r < .5 ? 'missed' : 'partly' }); if (r < .5) b[0].push(id); else if (r === 1) b[1].push(id); if (r < 1) (bump[s] = bump[s] || []).push(id); }); });
      if (window.GNTRev) GNTRev.answered(cnt, { at }).catch(() => { }); keepMissed(rows); for (const s in by) setMiss(s, by[s][0], by[s][1]); (async () => { if (window.GNTCards) for (const s in bump) await GNTCards.bump(s, bump[s]); })(); } catch (e) { }
    ranOut = c.up ? at : 0; if (!quiet) location.hash = '#/mock/saq/h/' + at;
  }
  async function route(app, p) {   // p: what follows #/mock/saq
    const [d] = await Promise.all([data(), lectures().catch(() => [])]);
    if (p[0] === 'run') { const c = cur(), k = caseOf(d, c); if (!k) { location.replace('#/mock/saq'); return; } return paper(app, k, c); }
    if (p[0] === 'h') { const x = rd(H + p[1], null), k = caseOf(d, x); if (!k) { location.replace('#/mock/saq'); return; } stop(); return past(app, d, k, x, await lectures().catch(() => [])); }
    if (p[0] === 'p1' && d.p1) return p1Page(app);
    if (p[0] === 'missed') return missedPage(app);
    if (p[0] === 'quick') return quick(app, d);
    return home(app);
  }
  const open = () => { const o = rd(QK, null); return o && o.v === 1 && o.i > 0 ? o : null; };
  return { route, stop, cur, open };
})();
