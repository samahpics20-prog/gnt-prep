/* SAQ exam: one case, with short questions from many subjects hung on it, like the final's SAQ paper.
   The answers are written on paper; afterwards every point of the model answer is ticked or not, and that is the mark.
   Cases: saqx.json {minutes, p1:{lecture slug: [ids of its Priority 1 SAQs]}, cases:[{id, theme, g (1 most subjects come together, 2, 3), opening,
   questions:[{lead, q, subject, slug, c:[ids of the lectures' SAQs it asks], gift, stressed, marks, points:[{t, m}], also, trap}]}]}. Every Priority 1 SAQ is in one of them.
   A question with s (1, or 2: its notes speak of the patient) makes sense without its case: those also make the mixed exams, which have no theme (id 'mix', qs: ["case#number"]).
   Saved with the account: gntp_saqx_cur (the open exam) and one gntp_saqx_h_<time> per finished exam, so two phones never overwrite each other. */
window.GNTSaqx = (function () {
  const CUR = 'gntp_saqx_cur', H = 'gntp_saqx_h_', E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rd = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }, wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }, rm = k => { try { localStorage.removeItem(k); } catch (e) { } };
  let D = null, tick = null;
  const data = async () => D || (D = await fetch('saqx.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(); return r.json(); }));
  const hist = () => { const o = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.indexOf(H) === 0) { const v = rd(k, null); if (v && v.id) o.push(v); } } } catch (e) { } return o.sort((a, b) => b.at - a.at); };
  const cur = () => { const c = rd(CUR, null); return c && c.v === 1 ? c : null; }, save = c => { c.at = Date.now(); wr(CUR, c); };
  const subjects = c => new Set(c.questions.map(q => q.subject)).size, marksOf = c => c.questions.reduce((a, q) => a + q.marks, 0);
  // a question's mark: the ticked points (m: marks of a point, 1 unless said)
  const got = (q, t) => q.points.reduce((a, p, k) => a + ((t || [])[k] ? p.m || 1 : 0), 0);
  const score = (c, tk) => c.questions.reduce((a, q, i) => a + got(q, tk[i]), 0);
  const stop = () => { if (tick) { clearInterval(tick); tick = null; } };
  const clock = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const fmt = n => String(n).replace(/\.0$/, '');
  // the Priority 1 SAQs of the lectures that the finished exams have asked
  const p1 = d => { const all = new Set(Object.values(d.p1 || {}).flat()), done = new Set(), by = {}; d.cases.forEach(k => { by[k.id] = k; }); hist().forEach(x => { const k = by[x.id] || caseOf(d, x); if (k) k.questions.forEach(q => (q.c || []).forEach(i => { if (all.has(i)) done.add(i); })); }); return { all: all.size, done }; };
  // ---- the mixed exam: about 12 SAQs of different subjects, 60 marks, with no case around them
  const MK = { p1: () => true, gift: q => q.gift, focus: q => q.stressed };
  const pool = d => d.cases.flatMap(k => k.questions.map((q, i) => ({ r: k.id + '#' + i, q })).filter(x => x.q.s));
  const mixOf = (d, x) => { const Q = (x.qs || []).map(r => { const [id, i] = r.split('#'), k = d.cases.find(y => y.id === id), q = k && k.questions[+i]; return q && Object.assign({}, q, { lead: '' }, q.s === 2 ? { also: '', trap: '' } : {}); }); return Q.length && Q.every(Boolean) ? { id: 'mix', theme: 'Mixed questions', opening: '', mix: 1, questions: Q } : null; };
  const caseOf = (d, x) => !x ? null : x.id === 'mix' ? mixOf(d, x) : d.cases.find(y => y.id === x.id);
  const askedIn = d => { const n = {}; hist().forEach(x => { const k = caseOf(d, x); if (k) k.questions.forEach(q => (q.c || [q.q]).forEach(i => { n[i] = (n[i] || 0) + 1; })); }); return n; };
  const timesOf = (n, q) => Math.max(0, ...(q.c || [q.q]).map(i => n[i] || 0));
  function mixStats(d, m) { const n = askedIn(d), seen = new Set(), P = pool(d).filter(x => MK[m](x.q) && !seen.has(x.q.q) && seen.add(x.q.q)); return { total: P.length, left: P.filter(x => !timesOf(n, x.q)).length }; }
  function makeMix(d, m) {   // new questions first; the subjects by their share, never two on the same thing; the marks add up to 60
    const n = askedIn(d), all = pool(d).filter(x => MK[m](x.q)), rnd = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]); let best = null;
    for (let t = 0; t < 400; t++) {
      const out = [], used = new Set(), by = {}; let sum = 0;
      for (const x of rnd(all).sort((a, b) => timesOf(n, a.q) - timesOf(n, b.q))) { const c = (x.q.c || []).concat(x.q.q), sj = x.q.subject; if (sum + x.q.marks > 60 || (by[sj] || 0) >= 2 || c.some(i => used.has(i))) continue; out.push(x); c.forEach(i => used.add(i)); by[sj] = (by[sj] || 0) + 1; sum += x.q.marks; if (sum === 60) break; }
      const old = out.filter(x => timesOf(n, x.q)).length, v = Math.abs(60 - sum) * 100 + old * 3 + Math.abs(12 - out.length) * 2; if (!best || v < best.v) best = { v, out }; if (v <= 2) break;
    }
    return rnd(best.out).map(x => x.r);
  }
  const G = [[1, 'Most likely'], [2, 'Then these'], [3, 'The rest']];
  async function p1Page(app) {   // which lectures still have some left
    const d = await data(), P = p1(d), L = await lectures(), rows = L.filter(l => (d.p1[l.slug] || []).length).map(l => { const a = d.p1[l.slug], n = a.filter(i => P.done.has(i)).length; return { l, a: a.length, n }; }), sub = [...new Set(rows.map(r => r.l.subject))];
    app.innerHTML = '<a class="back" href="#/mock/saq">‹ SAQ exams</a><h1 class="sxh">Priority 1 SAQs</h1><p class="muted">What the doctors stressed and what came in the Gift. The ' + d.cases.length + ' exams together ask every one of them: ' + P.done.size + ' of ' + P.all + ' so far. SAQs you did in a lecture or in My own set are not counted here.</p>'
      + sub.map(s => '<div role="heading" aria-level="2" class="sech">' + E(s) + '</div><div class="sxr">' + rows.filter(r => r.l.subject === s).map(r => '<a href="#/' + E(r.l.slug) + '/saq"><span>' + E(r.l.lecture) + '</span><b' + (r.n === r.a ? ' class="ok"' : '') + '>' + (r.n === r.a ? '✓ ' : '') + r.n + '/' + r.a + '</b></a>').join('') + '</div>').join('');
  }
  async function home(app) {
    stop(); const d = await data(), h = hist(), c = cur(), best = {}; h.forEach(x => { best[x.id] = Math.max(best[x.id] || 0, x.pct); });
    const open = caseOf(d, c), mx = rd('gnt_sxk', '') === 'mix', mm = MK[rd('gnt_sxm', 'p1')] ? rd('gnt_sxm', 'p1') : 'p1', left = d.cases.filter(x => !(x.id in best));
    const inst0 = !!rd('gntp_saqx_inst', false), tab = +(rd('gnt_sxg', 0)) || (G.find(([g]) => left.some(x => (x.g || 1) === g)) || G[0])[0], P = d.p1 ? p1(d) : null;   // gnt_sxg: the group of cases last looked at
    const card = x => '<button type="button" class="cs" data-c="' + E(x.id) + '"' + (open ? ' disabled' : '') + '><span class="sxno">' + (d.cases.indexOf(x) + 1) + '</span><b>' + E(x.theme) + '</b>' + (x.id in best ? '<i>' + best[x.id] + '%</i>' : '') + '</button>';
    app.innerHTML = examTabs('/saq') + '<section class="pset" id="xset">' + (open ? '<h2>You have an exam open</h2><p class="muted">' + (c.hide ? 'The case stays hidden until you mark it' : E(open.theme)) + ' · ' + (c.phase === 'mark' ? 'being marked' : c.inst ? 'no timer' : c.end > Date.now() ? Math.ceil((c.end - Date.now()) / 60000) + ' min left' : 'time is up') + '</p><button class="wide ghost" id="sxdis">Discard it</button>'
        : '<h2>Which exam?</h2>' + choice('x', [['one', 'One patient', 'Every question on one case, like the final'], ['mix', 'Mixed questions', 'About 12 SAQs, no theme']], mx ? 'mix' : 'one', 'Which exam', 'sxkind') + (mx ? '<h2>Which questions?</h2>' + choice('mm', [['p1', '⭐ Priority 1', 'The Gift + what they stressed'], ['gift', '🎁 Gift only', 'Past exams'], ['focus', '📌 Doctors’ focus', 'What they stressed']], mm, 'Which questions', 'sxmm') : '') + '<h2>When do you see the answers?</h2>' + choice('i', [[0, 'At the end', d.minutes + ' minutes, like the real exam'], [1, 'After each question', 'No time limit']], inst0 ? 1 : 0, 'When do you see the answers', 'sxhow')) + '</section>'
      + '<section class="gocard">' + (open ? '<button class="primary wide" id="sxres">▶ ' + (c.phase === 'mark' ? 'Go on marking' : 'Resume the exam') + '</button>' : '<p><b>About 12 questions, 60 marks</b> · have paper and a pen ready' + (mx ? (S => '. ' + (S.left ? S.left + ' of ' + S.total + ' questions are new' : 'You’ve had all ' + S.total + ', so they come again'))(mixStats(d, mm)) + '.' : '') + '</p><button class="primary wide xgo" id="sxgo">' + (mx ? 'Start a mixed exam' : left.length ? 'Start exam ' + (d.cases.indexOf(left[0]) + 1) : 'Repeat your weakest exam') + '</button>') + '</section>'
      + (P ? '<a class="seenbox sxp1" href="#/mock/saq/p1"><div><b>' + P.done.size + ' of ' + P.all + '</b> Priority 1 SAQs asked so far <span class="chev">›</span></div><div class="seenbar"><i style="width:' + Math.round(100 * P.done.size / P.all) + '%"></i></div><div class="muted">All ' + d.cases.length + ' exams together ask every one.</div></a>' : '')
      + (mx && !open ? '' : '<section class="pset csx"><h2>Or choose the case</h2>' + choice('g', G.map(([g, t]) => { const C = d.cases.filter(x => (x.g || 1) === g); return [g, t, C.filter(x => x.id in best).length + ' of ' + C.length + ' done']; }), tab, 'Which cases', 'sxgs') + '<div class="csl" id="csl"></div></section>')
      + (h.length ? '<div role="heading" aria-level="2" class="sech pmh">Your past SAQ exams</div><div class="hist">' + h.slice(0, 20).map(x => { const k = caseOf(d, x); return k ? '<div class="hrow" data-h="' + x.at + '" data-rv="1" role="button" tabindex="0"><span class="hp' + (x.pct < 50 ? ' low' : x.pct < 75 ? ' mid' : '') + '">' + x.pct + '%</span><span class="hl"><b>' + E(k.theme) + '</b><span>' + new Date(x.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ' · ' + fmt(x.got) + ' of ' + x.of + ' marks</span></span><span class="chev">›</span></div>' : ''; }).join('') + '</div>' : '')
      + '<details class="xhow"><summary>How the exams are made</summary><ul class="how2"><li>Nobody knows the theme of the real paper. The order comes from what was asked in past SAQs and MCQs, what the doctors stressed most and what they said about the exam. The first ' + d.cases.filter(x => x.g === 1).length + ' exams hold the most likely questions of every subject.</li><li><b>Mixed questions</b> has the same kind of SAQs with no patient around them: at most two of a subject, never two on the same thing, and new ones first.</li><li>Marks and points are our estimate, not the official marking.</li><li>A question you got less than half of goes to “My mistakes” of its lecture.</li></ul></details>';
    GNTWide.page('.pset', '.gocard,.seenbox,.pmh,.hist'); warmExams();
    const start = (id, hide, qs) => { const inst = !!rd('gntp_saqx_inst', false); save({ v: 1, id, ...(qs ? { qs } : {}), hide: !!hide, inst, phase: 'write', t0: Date.now(), end: Date.now() + d.minutes * 60000, tk: {}, sh: {} }); location.hash = '#/mock/saq/run'; };
    const $ = i => document.getElementById(i);
    if (open) { $('sxres').onclick = () => { location.hash = '#/mock/saq/run'; }; $('sxdis').onclick = async () => { if (await window.ask('Discard this exam?', 'Nothing from it is counted.', [['Discard it', 1, 'dg'], ['Keep it', null, 'no']])) { rm(CUR); home(app); } }; }
    else { app.querySelectorAll('#sxhow button').forEach(b => { b.onclick = () => { wr('gntp_saqx_inst', b.dataset.i === '1'); chosen(b.parentNode, b); }; }); $('sxkind').querySelectorAll('button').forEach(b => { b.onclick = () => { wr('gnt_sxk', b.dataset.x); home(app); }; }); if (mx) $('sxmm').querySelectorAll('button').forEach(b => { b.onclick = () => { wr('gnt_sxm', b.dataset.mm); home(app); }; }); $('sxgo').onclick = () => { if (mx) return start('mix', false, makeMix(d, mm)); const x = left[0] || d.cases.slice().sort((a, b) => best[a.id] - best[b.id])[0]; start(x.id, true); }; }
    const cases = g => { if (!$('csl')) return; $('csl').innerHTML = d.cases.filter(x => (x.g || 1) === g).map(card).join(''); if (window.GNTMove) GNTMove.fade([$('csl')]); $('csl').querySelectorAll('[data-c]').forEach(b => b.onclick = async () => { const inst = !!rd('gntp_saqx_inst', false), k = d.cases.find(x => x.id === b.dataset.c);
        if (await window.ask(E(k.theme), inst ? 'No timer. Each question shows its answer when you ask for it.' : 'Have paper and a pen ready. The ' + d.minutes + ' minutes start now and keep running if you close the site.', [[inst ? 'Start' : 'Start the ' + d.minutes + ' minutes', 1, 'go'], ['Not now', null, 'no']])) start(k.id, false); }); };
    app.querySelectorAll('#sxgs button').forEach(b => { b.onclick = () => { wr('gnt_sxg', +b.dataset.g); chosen(b.parentNode, b); cases(+b.dataset.g); }; }); cases(tab);
    app.querySelectorAll('[data-h]').forEach(r => { r.onclick = () => { location.hash = '#/mock/saq/h/' + r.dataset.h; }; r.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); r.click(); } }; });
  }

  // the top of a finished exam (L: the lectures, for their names)
  function result(d, k, c, L) {
    const by = {}, name = s => { const l = L.find(x => x.slug === s); return l ? l.subject + ' ' + l.lecture : s; }, tk = c.tk || {};
    const Q = k.questions.map((q, i) => { const g = got(q, tk[i]), lost = q.marks - g, b = by[q.slug] = by[q.slug] || { s: q.slug, lost: 0, of: 0 }; b.lost += lost; b.of += q.marks; return { g, m: q.marks, c: g === q.marks ? 'full' : g / q.marks >= .5 ? 'half' : 'low' }; });
    const low = Q.filter((x, i) => x.c === 'low' && (k.questions[i].c || []).length).length, worst = Object.values(by).filter(b => b.lost > 0).sort((a, b) => b.lost - a.lost).slice(0, 3), H1 = hist(), was = k.mix ? null : H1.find(x => x.id === k.id && x.at < c.at), left = d.cases.filter(x => !H1.some(y => y.id === x.id));
    return '<section class="sxres"><div class="sxrt"><span class="pc">' + c.pct + '%</span><span><b>' + fmt(c.got) + ' of ' + c.of + ' marks</b><span>' + (c.inst ? 'Answers shown as you went' : 'Time used: ' + Math.max(1, Math.round((c.used || 0) / 60)) + ' min') + (was ? ' · last time ' + was.pct + '%' : '') + '</span></span></div>'
      + '<h2>Your ' + Q.length + ' questions</h2><div class="sxrg">' + Q.map((x, i) => '<button type="button" class="' + x.c + '" data-go="' + i + '" aria-label="Question ' + (i + 1) + ', ' + fmt(x.g) + ' of ' + x.m + ' marks">' + (i + 1) + '<small>' + fmt(x.g) + '/' + x.m + '</small></button>').join('') + '</div><p class="sxrk">Tap a question to see the points you missed.</p>'
      + (worst.length ? '<h2>Where your marks went</h2><div class="sxrl">' + worst.map(b => '<a href="#/' + E(b.s) + '"><span>' + E(name(b.s)) + '</span><i>−' + fmt(b.lost) + ' mark' + (b.lost === 1 ? '' : 's') + '</i><span class="chev">›</span></a>').join('') + '</div>' : '')
      + '<button type="button" class="primary wide" onclick="location.hash=\'#/mock/saq\'">' + (k.mix ? 'Another mixed exam' : left.length ? 'Next: exam ' + (d.cases.indexOf(left[0]) + 1) + ' of ' + d.cases.length : 'Choose another case') + '</button>' + (low ? '<a class="two" href="#/mistakes/s-all">Practise my SAQ mistakes ›</a><p class="sxrk" style="text-align:center;margin-top:0">' + (low === 1 ? 'The question under half marks is' : 'The ' + low + ' questions under half marks are') + ' saved there.</p>' : '') + '</section><h2 class="sxh">Your marked paper</h2>';
  }
  const pts = (q, i, tk, ro) => (ro ? '' : '<div class="sxq2"><button type="button" data-w="1" data-qi="' + i + '">✓ All of it</button><button type="button" data-w="0" data-qi="' + i + '">✕ None of it</button></div>') + '<div class="sxp">' + q.points.map((p, k) => '<label' + (ro && !(tk[i] || [])[k] ? ' class="no"' : '') + '><input type="checkbox" data-q="' + i + '" data-k="' + k + '"' + ((tk[i] || [])[k] ? ' checked' : '') + (ro ? ' disabled' : '') + '><span>' + E(p.t) + (p.m && p.m !== 1 ? ' <i>' + (p.m === .5 ? '½ mark' : p.m + ' marks') + '</i>' : '') + '</span></label>').join('') + '</div>'
    + (q.also ? '<p class="sxn"><b>Also right:</b> ' + E(q.also) + '</p>' : '') + (q.trap ? '<p class="sxn"><b>Careful:</b> ' + E(q.trap) + '</p>' : '')
    + '<p class="sxn sxsrc">' + E(q.subject) + (q.gift ? ' · 🎁 Gift' : '') + (q.stressed ? ' · 📌 he stressed it' : '') + ' · <a href="#/' + E(q.slug) + '">Open the lecture ›</a></p>';
  function paper(app, k, c, mode) {   // mode: write | mark | past
    const mark = mode !== 'write', tk = c.tk || {}, of = marksOf(k);
    app.innerHTML = '<a class="back" href="#/mock/saq">‹ SAQ exams</a><div class="sxbar">' + (mark ? '<b id="sxsc"></b><span>' + (mode === 'mark' ? '<span id="sxmk"></span>' : 'Your marked paper') + '</span>' : c.inst ? '<b>No timer</b>' + nav(k) : '<b id="sxt" class="mt"></b>' + nav(k)) + '</div>'
      + (mode === 'past' ? result(D, k, c, c.L || []) : '') + '<section class="sxcase"><h1>' + (c.hide && mode === 'write' ? 'The case' : E(k.theme)) + '</h1>' + (k.mix ? '<p>Each question stands on its own.</p>' : '<p>' + E(k.opening) + '</p>') + (mode === 'write' ? '<p style="margin-top:10px;font-size:14px">' + k.questions.length + ' questions · ' + of + ' marks</p>' : '') + '</section>'
      + (mode === 'mark' ? '<p class="sxup">' + (c.up ? '<b>⏰ Time’s up.</b> Put the pen down. ' : '') + 'Tick every point you wrote on your paper. The same meaning in other words counts.</p>' : '') + k.questions.map((q, i) => '<section class="sxq" id="sxq' + i + '">' + (q.lead ? '<p class="sxlead">' + E(q.lead) + '</p>' : '') + '<h2><span>' + (i + 1) + '</span><span>' + E(q.q).replace(/\s+(?=\([b-d]\) )/g, '<br>') + '</span></h2><div class="sxm"><span>' + (mark ? '<span id="sxg' + i + '"></span> of ' : '') + q.marks + ' mark' + (q.marks === 1 ? '' : 's') + '</span>' + (mode === 'mark' ? '<span class="sxtd" id="sxtd' + i + '"></span>' : '') + '</div>'
        + (mark ? pts(q, i, tk, mode === 'past') : c.inst ? '<div class="sxa">' + (c.sh[i] ? pts(q, i, tk) : '<button type="button" class="wide" data-sh="' + i + '">Show the answer</button>') + '</div>' : '') + '</section>').join('')
      + (mode === 'write' ? '<button class="primary wide" id="sxfin">' + (c.inst ? 'Finish' : 'I’m done: mark my paper') + '</button>' : mode === 'mark' ? '<div class="sxlf" id="sxlf"></div><button class="primary wide" id="sxsave">Save my result</button>' : '<button class="primary wide" onclick="location.hash=\'#/mock/saq\'">Another case</button>');
    const isMk = i => !!(c.mk || {})[i] || (tk[i] || []).some(Boolean), todo = () => k.questions.map((_, i) => i).filter(i => !isMk(i));
    const left = () => { app.querySelectorAll('.sxq2 button').forEach(b => { const i = +b.dataset.qi, n = k.questions[i].points.length, t = (tk[i] || []).filter(Boolean).length; b.setAttribute('aria-pressed', b.dataset.w === '1' ? t === n : isMk(i) && !t); }); if (mode !== 'mark') return;
      const T = todo(), N = k.questions.length, L = document.getElementById('sxlf'), s = document.getElementById('sxsave'); document.getElementById('sxmk').textContent = T.length ? 'Marked ' + (N - T.length) + ' of ' + N : '✓ All marked'; k.questions.forEach((_, i) => { document.getElementById('sxtd' + i).textContent = T.includes(i) ? 'Not marked yet' : ''; });
      L.innerHTML = T.length ? '<b>' + (T.length === 1 ? '1 question isn’t' : T.length + ' questions aren’t') + ' marked yet.</b> Saved like this, ' + (T.length === 1 ? 'it gets' : 'they get') + ' 0 and ' + (T.length === 1 ? 'goes' : 'go') + ' to My mistakes.<br>' + T.map(i => '<button type="button" data-t="' + i + '" aria-label="Go to question ' + (i + 1) + '">' + (i + 1) + '</button>').join('') : ''; L.querySelectorAll('[data-t]').forEach(b => { b.onclick = () => document.getElementById('sxq' + b.dataset.t).scrollIntoView(); }); s.textContent = T.length ? 'Save anyway' : 'Save my result'; s.classList.toggle('primary', !T.length); };
    const show = () => { left(); if (!mark) return; document.getElementById('sxsc').textContent = fmt(score(k, tk)) + ' / ' + of; k.questions.forEach((q, i) => { document.getElementById('sxg' + i).textContent = fmt(got(q, tk[i])); }); };
    const wire = () => app.querySelectorAll('.sxp input').forEach(b => b.onchange = () => { const i = +b.dataset.q; (c.mk = c.mk || {})[i] = 1; tk[i] = k.questions[i].points.map((_, j) => app.querySelector('[data-q="' + i + '"][data-k="' + j + '"]').checked ? 1 : 0); c.tk = tk; save(c); show(); });
    if (mode !== 'past') { wire(); app.onclick = e => { const b = e.target.closest && e.target.closest('.sxq2 button'); if (!b) return; if (!app.contains(b)) return; const i = +b.dataset.qi, on = b.dataset.w === '1'; k.questions[i].points.forEach((_, j) => { app.querySelector('[data-q="' + i + '"][data-k="' + j + '"]').checked = on; }); (c.mk = c.mk || {})[i] = 1; tk[i] = k.questions[i].points.map(() => on ? 1 : 0); c.tk = tk; save(c); show(); }; } show(); app.querySelectorAll('[data-go]').forEach(b => { b.onclick = () => document.getElementById('sxq' + b.dataset.go).scrollIntoView(); });
    app.querySelectorAll('[data-sh]').forEach(b => b.onclick = () => { const i = +b.dataset.sh; c.sh[i] = 1; save(c); const p = b.parentElement; p.innerHTML = pts(k.questions[i], i, tk); wire(); show(); if (window.GNTMove) GNTMove.open([p], 280); });
    if (mode === 'write') wireNav(app, k);
    const go = () => { stop(); c.phase = 'mark'; c.used = Math.round((Math.min(Date.now(), c.inst ? Date.now() : c.end) - c.t0) / 1000); save(c); window.scrollTo(0, 0); paper(app, k, c, 'mark'); };
    const fin = document.getElementById('sxfin'); if (fin) fin.onclick = async () => { if (!c.inst && c.end - Date.now() > 60000 && !(await window.ask('Done writing?', 'The time stops and the answers show, so you can mark your paper.', [['Mark my paper', 1, 'go'], ['Keep writing', null, 'no']]))) return; if (fin.isConnected) go(); };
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
  function finish(k, c) {
    const at = Date.now(), g = score(k, c.tk), of = marksOf(k); wr(H + at, { at, id: k.id, ...(c.qs ? { qs: c.qs } : {}), tk: c.tk, got: g, of, pct: Math.round(100 * g / of), used: c.used, inst: !!c.inst }); rm(CUR);
    // less than half of a question of the site: into My mistakes of its lecture; all of it: out of them
    try { const by = {}; k.questions.forEach((q, i) => { const r = got(q, c.tk[i]) / q.marks; (q.c || []).forEach(id => { const s = Object.keys(D.p1 || {}).find(k => D.p1[k].includes(id)) || q.slug, b = by[s] = by[s] || [[], []]; if (r < .5) b[0].push(id); else if (r === 1) b[1].push(id); }); }); for (const s in by) setMiss(s, by[s][0], by[s][1]); } catch (e) { }
    location.hash = '#/mock/saq/h/' + at;
  }
  async function route(app, p) {   // p: what follows #/mock/saq
    const d = await data();
    if (p[0] === 'run') { const c = cur(), k = caseOf(d, c); if (!k) { location.replace('#/mock/saq'); return; } return paper(app, k, c, c.phase === 'mark' ? 'mark' : 'write'); }
    if (p[0] === 'h') { const x = rd(H + p[1], null), k = caseOf(d, x); if (!k) { location.replace('#/mock/saq'); return; } return paper(app, k, Object.assign({ L: await lectures().catch(() => []) }, x), 'past'); }
    if (p[0] === 'p1' && d.p1) return p1Page(app);
    return home(app);
  }
  return { route, stop, cur };
})();
