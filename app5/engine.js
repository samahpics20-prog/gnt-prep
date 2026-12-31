/* GNT Prep quiz engine: based on gnt-quiz/quiz.js (commit f8b6355), adapted for the public site.
   Tap an option to answer (instant feedback), options shuffled each attempt, Gift tag on the question,
   explanation + Notes link after each answer, Back / Next / jump between questions, swipe on phones,
   progress kept on this phone, mistakes saved for "My mistakes". */
/* The options of a question. In matching questions the options are letters that the question itself explains ("A. Parotid gland; B. ..."): they stay in
   order under their own letter, with the words beside it, and "None of them" / "All of the above" stays last. All others are mixed each time. */
window.GNTOpt = (function () {
  const LET = /^[A-F](?: \(.*\))?$/, LAST = /^(none|all) of (them|these|the above)\b/i, memo = {};
  const lettered = o => o.length > 1 && o.every(t => LET.test(t));
  function words(x) {   // letter -> what it stands for, read from the question; nothing unless every letter is found
    const key = x.id || x.q; if (key in memo) return memo[key];
    const s = x.q.replace(/\s+—\s+[^—]*$/, ''), need = [...new Set(x.o.map(t => t[0]))], tries = [/(?:^|[\s:;,(])([A-F])\.\s+(.*?)(?=(?:[;,.]\s+[A-F]\.\s)|\.?\s*$)/g, /\b([A-F]) \(([^()]+)\)/g, /(?:[(:;]\s*)(?:classes:\s*)?([A-F]) ([^;]+?)(?=;|\)(?:\.|$|\s)|\)$)/g];
    let out = null; for (const re of tries) { const P = {}; let m; while ((m = re.exec(s))) if (!(m[1] in P)) P[m[1]] = m[2].trim().replace(/[;.,]$/, ''); if (need.every(l => P[l] && P[l].length > 1)) { out = P; break; } }
    return (memo[key] = out); }
  return { lettered,
    order(x) {   // the places of the options, in the order to show them
      const I = x.o.map((_, k) => k), good = x.acc || [x.a];
      if (lettered(x.o)) { const by = {}; I.forEach(k => { const l = x.o[k][0], c = by[l]; if (c === undefined || (good.includes(k) && !good.includes(c)) || (!good.includes(c) && x.o[k].length === 1)) by[l] = k; }); return Object.keys(by).sort().map(l => by[l]); }   // the same letter twice: once is enough
      for (let k = I.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [I[k], I[j]] = [I[j], I[k]]; }
      return I.filter(k => !LAST.test(x.o[k])).concat(I.filter(k => LAST.test(x.o[k]))); },
    tag: (x, k) => lettered(x.o) ? x.o[k][0] : 'ABCDEFGH'[k],
    text(x, k, done) { if (!lettered(x.o)) return x.o[k]; const w = words(x); return w ? (done ? x.o[k][0] + '. ' : '') + w[x.o[k][0]].replace(/^./, c => c.toUpperCase()) : done ? x.o[k][0] : ''; },
    // an option by its letter, with its words when they are few: "B, Albumin"
    name(x, k) { const t = lettered(x.o) ? '' : x.o[k]; return GNTOpt.tag(x, k) + (t && t.length <= 30 ? ', ' + t : ''); },
    at(x, key) { if (/^[1-9]$/.test(key)) return +key - 1; if (!/^[a-h]$/.test(key)) return -1; return x.o ? x.o.findIndex((_, k) => GNTOpt.tag(x, k).toLowerCase() === key) : -1; } };
})();
/* Figures for past-paper questions that ask about a picture, drawn for this site (by question id, so they stay when a lecture's file is rebuilt).
   Colours come from the page, so they follow light, dark and the person's colour. */
window.GNTFig = (function () {
  const T = (x, y, t, o) => '<text x="' + x + '" y="' + y + '" text-anchor="' + ((o || {}).a || 'middle') + '" font-size="' + ((o || {}).s || 12.5) + '"' + ((o || {}).b ? ' font-weight="800"' : '') + ' fill="' + ((o || {}).f || 'var(--text-primary)') + '">' + t + '</text>';
  const L = (d, o) => '<path d="' + d + '" fill="none" stroke="' + ((o || {}).c || 'var(--text-primary)') + '" stroke-width="' + ((o || {}).w || 1.8) + '"' + ((o || {}).d ? ' stroke-dasharray="' + o.d + '"' : '') + ((o || {}).m ? ' marker-end="url(#' + o.m + ')"' : '') + ' stroke-linecap="round" stroke-linejoin="round"/>';
  const A = d => L(d, { m: 'gfa' }), B = d => L(d, { m: 'gfb', c: 'var(--accent)', d: '4 4' });
  const box = (x, y, w, h, on) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="7" fill="' + (on ? 'var(--accent)' : 'var(--accent-soft)') + '"/>';
  const num = (x, y, n) => '<circle cx="' + x + '" cy="' + y + '" r="12" fill="var(--accent)"/>' + T(x, y + 5, n, { b: 1, s: 14, f: 'var(--surface-2)' });
  const svg = (h, label, s) => '<svg viewBox="0 0 360 ' + h + '" role="img" aria-label="' + label + '" style="font-family:inherit"><defs><marker id="gfa" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L8 4L0 8Z" fill="var(--text-primary)"/></marker><marker id="gfb" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L8 4L0 8Z" fill="var(--accent)"/></marker></defs>' + s + '</svg>';
  function coag() {
    return svg(394, 'The coagulation cascade. Pathway 2 starts with blood trauma or contact with collagen: XII, XI, IX. Pathway 1 starts with tissue trauma: tissue factor, VII. Both act on step 3 to 4, then prothrombin to thrombin and fibrinogen to fibrin.',
      box(18, 6, 104, 26, 1) + T(70, 24, '2', { b: 1, s: 15, f: 'var(--surface-2)' }) + T(70, 50, 'Blood trauma or') + T(70, 65, 'contact with collagen') + B('M70 72V98')
      + T(18, 116, 'XII') + A('M36 112H100') + T(120, 116, 'XIIa') + B('M118 122L112 148') + box(136, 122, 86, 34) + T(179, 136, 'HMW kininogen', { s: 11 }) + T(179, 150, 'prekallikrein', { s: 11 })
      + T(54, 166, 'XI') + A('M70 162H134') + T(151, 166, 'XIa') + B('M150 172L144 196') + T(172, 188, 'Ca²⁺', { s: 11.5, f: 'var(--accent)', b: 1 })
      + T(88, 214, 'IX') + A('M104 210H166') + T(184, 214, 'IXa') + B('M184 220V250') + box(100, 224, 74, 34) + T(137, 238, 'VIII', { b: 1 }) + T(137, 252, 'platelets, Ca²⁺', { s: 10.5 })
      + box(236, 40, 108, 26, 1) + T(290, 58, '1', { b: 1, s: 15, f: 'var(--surface-2)' }) + T(290, 84, 'Tissue trauma') + B('M290 90V106') + T(290, 122, 'Tissue factor (TF)') + B('M290 128V172')
      + T(340, 182, 'VII') + A('M326 178H264') + T(246, 182, 'VIIa') + B('M244 190L212 252') + T(250, 224, 'Ca²⁺', { s: 11.5, f: 'var(--accent)', b: 1 })
      + num(136, 270, '3') + A('M154 270H204') + num(224, 270, '4') + B('M224 286V308') + box(242, 272, 108, 34) + T(296, 286, 'V', { b: 1 }) + T(296, 300, 'platelets, Ca²⁺', { s: 10.5 })
      + T(118, 326, 'Prothrombin') + A('M160 322H218') + T(250, 326, 'Thrombin') + B('M246 334V354') + T(162, 370, 'Fibrinogen') + A('M198 366H262') + T(286, 370, 'Fibrin') + T(286, 388, '→ blood clot', { s: 11.5, f: 'var(--text-secondary)' })); }
  // one slow wave after another: [length, top] from the resting line; spikes stand on the top
  function waves(x0, base, W, spikeTop, gap) { let x = x0, d = 'M' + x + ' ' + base, s = ''; W.forEach(([w, top, n]) => { const m = x + w / 2; d += 'C' + (x + w * .22) + ' ' + base + ' ' + (x + w * .26) + ' ' + top + ' ' + m + ' ' + top + 'S' + (x + w * .78) + ' ' + base + ' ' + (x + w) + ' ' + base; for (let i = 0; i < (n || 0); i++) { const q = m + (i - (n - 1) / 2) * (gap || 7); s += 'M' + q + ' ' + (top + Math.abs(i - (n - 1) / 2) * 1.2) + 'V' + spikeTop; } x += w; }); return [d, s]; }
  function strongest() { const [d, s] = waves(52, 170, [[62, 142, 0], [66, 118, 1], [70, 108, 3], [90, 94, 6]], 34);
    return svg(226, 'Slow waves in intestinal smooth muscle. A stays below the threshold. B reaches it with one spike, C has three spikes, D has six.',
      L('M44 20V196H350') + '<text transform="translate(16 108) rotate(-90)" text-anchor="middle" font-size="12" fill="var(--text-primary)">Membrane potential (mV)</text>' + T(197, 216, 'Time', { s: 12 })
      + L('M44 124H350', { c: 'var(--accent)', d: '5 5', w: 1.5 }) + T(48, 116, 'threshold', { a: 'start', s: 11, f: 'var(--accent)' }) + L(s, { w: 2 }) + L(d, { w: 2.4 }) + T(83, 190, 'A', { b: 1, s: 14 }) + T(147, 190, 'B', { b: 1, s: 14 }) + T(215, 190, 'C', { b: 1, s: 14 }) + T(295, 190, 'D', { b: 1, s: 14 }) + T(190, 22, 'spikes = action potentials', { s: 11.5, f: 'var(--text-secondary)' })); }
  function tone() { const [d, s] = waves(52, 146, [[34, 134, 0], [38, 124, 0], [44, 108, 0], [50, 92, 1], [58, 88, 3], [66, 84, 4]], 34, 6);
    return svg(330, 'Top: slow waves; the one circled in red stays below the threshold, the next three carry one, three and four spikes. Bottom: the force of contraction at the same moments, flat at A and rising from B to D.',
      L('M44 20V172H350') + '<text transform="translate(14 96) rotate(-90)" text-anchor="middle" font-size="11.5" fill="var(--text-primary)">Membrane potential (mV)</text>' + L('M44 98H350', { c: 'var(--accent)', d: '5 5', w: 1.5 }) + T(48, 92, 'threshold', { a: 'start', s: 11, f: 'var(--accent)' }) + L(s, { w: 1.8 }) + L(d, { w: 2.2 }) + '<circle cx="146" cy="112" r="15" fill="none" stroke="#DC2626" stroke-width="2.4"/>'
      + L('M44 196V290H350') + '<text transform="translate(14 243) rotate(-90)" text-anchor="middle" font-size="11.5" fill="var(--text-primary)">Force</text>' + L('M52 290H168C180 290 182 274 193 274S208 288 216 288S232 252 247 252S268 286 276 286S292 224 309 224S332 262 340 276', { w: 2.2 })
      + [[146, 290, 'A'], [193, 276, 'B'], [247, 254, 'C'], [309, 226, 'D']].map(p => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="11" fill="none" stroke="var(--accent)" stroke-width="2"/>' + T(p[0], 320, p[2], { b: 1, s: 14 })).join('') + T(350, 310, 'time', { a: 'end', s: 11, f: 'var(--text-secondary)' })); }
  function compound() { const w = (x, y, n) => { let d = 'M' + x + ' ' + y; for (let i = 0; i < n; i++) d += 'q12 -36 24 0t24 0'; return d; };
    return svg(214, 'A recording of slow waves. After compound A is added, the waves keep the same size and rate but the whole trace sits lower, more negative.',
      L('M44 16V186H350') + '<text transform="translate(16 101) rotate(-90)" text-anchor="middle" font-size="12" fill="var(--text-primary)">Membrane potential (mV)</text>' + T(197, 206, 'Time', { s: 12 }) + L(w(52, 78, 3), { w: 2.4, c: 'var(--accent)' }) + L(w(200, 124, 3), { w: 2.4, c: '#DC2626' }) + T(200, 28, 'Compound A added', { b: 1 }) + A('M198 36V60')); }
  function bili() { const row = (y, h, a, b) => box(20, y, 320, h) + T(32, y + 19, a, { a: 'start', s: 12.5 }) + (b ? T(32, y + 36, b, { a: 'start', s: 12.5 }) : ''), n = (x, y, k) => '<rect x="' + (x - 27) + '" y="' + (y - 11) + '" width="54" height="21" rx="6" fill="var(--surface-2)" stroke="var(--accent)" stroke-width="1.6" stroke-dasharray="4 3"/>' + T(x, y + 4.5, '( ' + k + ' )', { b: 1, f: 'var(--accent)' });
    return svg(382, 'The path of bilirubin with five blanks: where heme is broken down, what bilirubin is conjugated with, what bacteria make of it, the yellow pigment of the urine and the brown pigment of the faeces.',
      row(4, 54, 'Old red cells: heme is broken down to bilirubin', '') + T(32, 48, 'in the', { a: 'start' }) + n(98, 43, 1) + T(132, 48, 'of the reticuloendothelial system', { a: 'start' }) + A('M180 58V72') + row(76, 30, 'Blood: unconjugated bilirubin travels on albumin') + A('M180 108V122') + row(126, 50, 'Liver: bilirubin is conjugated with', '') + n(268, 144, 2) + T(32, 166, 'and secreted into the bile', { a: 'start' }) + A('M180 178V192') + row(196, 50, 'Intestine: bacteria change it to', '') + n(250, 214, 3) + T(32, 236, 'a part goes back to the blood', { a: 'start' })
      + A('M96 248V268') + A('M264 248V268') + box(20, 272, 152, 104) + T(96, 292, 'Kidney', { b: 1 }) + T(96, 310, 'changed to yellow') + n(96, 330, 4) + T(96, 362, 'colours the urine', { f: 'var(--text-secondary)' }) + box(188, 272, 152, 104) + T(264, 292, 'Intestine', { b: 1 }) + T(264, 310, 'oxidised to brown') + n(264, 330, 5) + T(264, 362, 'colours the faeces', { f: 'var(--text-secondary)' })); }
  const BY = { b302edf988: strongest, '68d7daef2a': tone, e183025055: compound, '5bdddc26d6': bili }; '6ab5bc362a 886e5925f3 3938d08145 e8cc823ee5 1e23190b8c db484edfda cc2c891a24 d88336f22d'.split(' ').forEach(i => { BY[i] = coag; });
  return { has: id => id in BY, el(id) { if (!(id in BY)) return null; const d = document.createElement('div'); d.className = 'qfig'; d.innerHTML = BY[id](); return d; } };
})();
/* The study screen of questions: MCQs and SAQs, one frame and one behaviour. runQuiz(D, root, hooks) draws into root:
     D: { slug, mode, title, lecture, notes, mcq, cards, out, head: { b, s } for the two lines at the top }
     hooks: onAnswer(x, right), onFlag(x, on), onSure(x, yes), onFinish(wrong, right, info), onBack + backLabel, onNext + nextLabel (async)
   Kept in gntp_run_<slug>_<mode> {v: 3, at, el, lecture, title, slug, m, pos, total, s: {items, i, phase, ...}}, as it always was.
   The link back is the .back link that the page put before root (its address and name change with the way the person came); here it is the arrow of the top row.
   From a question or a result to the notes and back: everything is as it was, also what is not kept (a result, a second try). runQuiz.kept(slug, mode) says so. */
(function () {
const $1 = (e, q) => e.querySelector(q), E = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), bold = t => E(t).split('**').map((w, i) => i % 2 ? '<b>' + w + '</b>' : w).join('');
// what an answer still has to do after its colours are on the screen (saving it, the numbers around it): done at once if the page is left or anything else is pressed
let LATER = null; const flush = () => { if (LATER) LATER(); };
const after = f => { flush(); const run = () => { if (LATER !== run) return; LATER = null; f(); }; LATER = run; requestAnimationFrame(() => setTimeout(run, 0)); setTimeout(run, 120); };
['pagehide', 'visibilitychange', 'hashchange'].forEach(t => window.addEventListener(t, flush, true)); window.GNTLater = { after, flush };   // (the mocks use it too)
let KEPT = null; const fromNotes = () => typeof FROM === 'string' && /^x\//.test(FROM);
const KD = 'The Gift’s answer key differs. This answer follows this year’s lecture.', MANY = 40;   // more questions than this: one bar in place of a block for each
// the name of a part of the notes, as the reader writes it
const partName = n => { n = String(n || '').split(';')[0].trim(); const m = n.match(/^(?:Stressed|What he stressed most,?)\s*#\s*(\d+)/i); return m ? 'What the doctor stressed most, point ' + m[1] : n.replace(/^Comparison tables?,\s*/i, 'Table: ').replace(/\s*\((?:slides?|slide)[^)]*\)/gi, ''); };
const lecOf = slug => typeof LECS !== 'undefined' && LECS ? LECS.find(l => l.slug === slug) : null;
/* the model answer: bullets and tables in their order. Up to 3 columns: a table; wider: row by row, which reads better on a phone */
function model(b) {
  let h = '', ul = 0; (b || []).forEach(p => { if (typeof p === 'string') { if (!ul) { h += '<ul>'; ul = 1; } h += '<li>' + E(p) + '</li>'; return; } if (ul) { h += '</ul>'; ul = 0; }
    const H = p.head || [], R = p.rows || []; if (Math.max(H.length, ...R.map(r => r.length), 0) <= 3) h += '<div class="tw2"><table>' + (H.length ? '<thead><tr>' + H.map(c => '<th>' + E(c) + '</th>').join('') + '</tr></thead>' : '') + '<tbody>' + R.map(r => '<tr>' + r.map((c, i) => i ? '<td>' + E(c) + '</td>' : '<th scope="row">' + E(c) + '</th>').join('') + '</tr>').join('') + '</tbody></table></div>';
    else h += '<div class="stk">' + (H[0] ? '<p class="shd">' + E(H[0]) + '</p>' : '') + R.map(r => '<div><b>' + E(r[0] || '') + '</b>' + r.slice(1).map((c, i) => '<span>' + (H[i + 1] ? '<em>' + E(H[i + 1]) + ':</em> ' : '') + E(c) + '</span>').join('') + '</div>').join('') + '</div>'; }); return '<div class="mod">' + h + (ul ? '</ul>' : '') + '</div>';
}
const ring = (p, t) => '<span class="ring go" aria-hidden="true"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="43"/>' + (p > 0 ? '<circle class="fi" cx="50" cy="50" r="43" pathLength="100" stroke-dasharray="' + p + ' 100"/>' : '') + '</svg><span class="in3">' + t + '</span></span>';

window.runQuiz = function (D, root, hooks) {
  hooks = hooks || {};
  const KEY = 'gntp_run_' + D.slug + '_' + D.mode, before = KEPT && KEPT.key === KEY && fromNotes() ? KEPT : null; KEPT = null;
  let st, restored = false, brought = 0;
  let seen = false;     // looking at questions again from the result: the main button goes back to it
  let OH = null;        // {x, H}: the question answered just now, and how high its options were as buttons
  let closed = false;   // the set is finished and no longer kept

  /* ---- what is kept ---- */
  function save() {
    if (!st || st.retry || st.phase === 'summary' || closed && seen) return; closed = false;
    try { localStorage.setItem(KEY, JSON.stringify({ v: 3, at: Date.now(), el: Date.now() - st.t0, lecture: D.lecture, title: D.title, slug: D.slug, m: D.mode, pos: st.i, total: st.items.length, s: st })); } catch (e) { }
  }
  function load() { try { const r = JSON.parse(localStorage.getItem(KEY) || 'null'); if (!r || r.v !== 3 || Date.now() - r.at > 14 * 864e5) return null; return r; } catch (e) { return null; } }
  function forget() { closed = true; try { localStorage.removeItem(KEY); } catch (e) { } }
  function shuffled(x) {
    const idx = GNTOpt.order(x);
    return Object.assign({}, x, { o: idx.map(k => x.o[k]), a: idx.indexOf(x.a) }, x.acc ? { acc: x.acc.map(k => idx.indexOf(k)) } : {});
  }
  // a question can accept more than one answer (acc: the accepted option numbers); otherwise only a
  const isOk = (x, k) => x.acc ? x.acc.indexOf(k) >= 0 : k === x.a;
  function init(mcq, cards, retry, since) {   // since: started over at that moment
    const items = mcq.map(x => Object.assign(shuffled(x), { k: 'mcq', pick: null, done: false }))
      .concat(cards.map(x => Object.assign({}, x, { k: 'card', shown: false, rate: null })));
    if (!retry) items.forEach(x => { delete x.flag; });   // some questions carry a note called "flag" from their making: it is not the person's flag
    st = { retry: !!retry, items, i: 0, phase: 'run', grid: false, t0: Date.now() }; seen = closed = false; restored = false;
    if (!retry) {
      const r = load(), ids = s => s.items.map(q => q.id).sort().join();   // the same questions, in whatever order
      if (r && r.s && r.s.items && ids(r.s) === ids(st)) {
        st = r.s; st.retry = false; st.grid = false; st.t0 = Date.now() - (r.el || 0);
        // keep the saved answers, but always show the latest question content (fixes and format updates)
        const fresh = {}; mcq.concat(cards).forEach(x => { fresh[x.id] = x; });
        st.items.forEach(x => { const f = fresh[x.id]; if (!f) return;
          ['q', 'n', 'e', 'w', 'gift', 'own', 'keydiff'].forEach(k => { if (k in f) x[k] = f[k]; }); ['giftonly', 'src'].forEach(k => { if (f[k]) x[k] = f[k]; else delete x[k]; });
          if (x.flag && !f.uns) x.flag = false;   // a real flag is always on the Flagged list too
          if (x.k === 'card') { x.b = f.b; ['s', 'any', 'cf', 'also'].forEach(k => { if (k in f) x[k] = f[k]; else delete x[k]; }); } });
        restored = st.phase === 'run' && (st.i > 0 || st.items.some(answered));
      }
      if (since) st.o0 = Math.max(since, ...Object.values(D.out || {}).map(o => o.at));   // whatever the phone's clock says: all that came before stays out
      brought = 0;
      if (D.out) {   // answered on the widget or with Claude: a question without an answer here gets that one, and the quiz goes on after it
        st.items.forEach(x => { const o = D.out[x.id]; if (!o || answered(x) || o.at <= (st.o0 || 0)) return;
          if (x.k === 'card') { x.rate = o.c; x.shown = true; } else { const k = x.o.indexOf(o.c); if (k < 0) return; x.pick = k; x.done = true; }
          x.rep = right(x) ? 'r' : 'w'; brought++; });
        if (brought) { const k = st.items.findIndex(x => !answered(x)); if (answered(st.items[st.i])) st.i = k < 0 ? st.items.length - 1 : k; restored = st.phase === 'run'; }
      }
    }
    draw();
  }
  // the same set from the start: a question that has left My mistakes or Flagged in the meantime is no longer asked about
  function again(since) {
    let m = D.mcq; if (hooks.onSure && !D.real && typeof markUns === 'function') m = markUns(m.map(x => { const o = Object.assign({}, x); delete o.uns; delete o.unsFrom; delete o.mis; return o; }), D.slug);
    forget(); init(m, D.cards, false, since || Date.now()); scrollTo(0, 0);
  }
  const answered = x => x.k === 'mcq' ? x.done : !!x.rate, right = x => x.k === 'mcq' ? x.done && isOk(x, x.pick) : x.rate === 'got', part = x => x.k === 'card' && x.rate === 'partly', bad = x => answered(x) && !right(x), wrong = x => bad(x) && !part(x);
  const cls = x => right(x) ? 'ok' : part(x) ? 'pa' : wrong(x) ? 'no' : '', sum = f => st.items.filter(f).length, now = () => st.items[st.i];
  // every answer is saved the moment it is given, so leaving a quiz half way keeps the mistakes
  function report(x) { if (!hooks.onAnswer) return; const r = right(x) ? 'r' : 'w'; if (x.rep === r) return; x.rep = r; hooks.onAnswer(x, r === 'r'); }
  // the flag (same as the mock's): an MCQ the person isn't sure of goes to Flagged until they say they knew it.
  // x.uns = it was already flagged when this quiz started; x.flag = flagged now (saved at once through hooks.onFlag)
  const flagged = x => x.k === 'mcq' && (x.flag === undefined ? !!x.uns : !!x.flag);
  function say(t) { let e = document.getElementById('qzsay'); if (!e) { e = document.createElement('div'); e.id = 'qzsay'; e.setAttribute('role', 'status'); e.className = 'sronly'; document.body.appendChild(e); } e.textContent = t; }   // for screen readers

  /* ---- the frame ---- */
  if (window.page && document.body.dataset.p !== 'quiz') page('quiz', { study: true });
  root.className = 'gx'; root.innerHTML = '<div><header class="study"><div class="in"></div><div class="cells" aria-hidden="true"></div><div class="drop"><div></div></div></header><div class="veil"></div><div class="col"></div><div class="foot2"><div></div></div></div>';
  const box = root.firstChild, study = $1(box, '.study'), col = $1(box, '.col'), foot = $1(box, '.foot2');
  const link = () => root.parentNode && [...root.parentNode.children].find(e => e !== root && e.matches('.back,.backl')), backTo = () => { const l = link(); return { h: l ? l.getAttribute('href') : '#/', n: l ? l.textContent.replace(/^[‹\s]+/, '').trim() : 'Home' }; };
  const name = String(D.title || '').replace(/ · (?:MCQs|SAQs)$/, '').replace(/^Gift questions$/, 'Gift only'), kinds = new Set(D.mcq.map(() => 'MCQ').concat(D.cards.map(() => 'SAQ'))), W = kinds.size === 1 ? [...kinds][0] : 'question', pls = n => n + ' ' + W + (n === 1 ? '' : 's');
  const mixed = D.mcq.concat(D.cards).some(x => x.lec);
  function heads() {
    const n = st.items.length, L = new Set(st.items.map(x => x.slug || x.lec)).size, H = D.head || {};
    if (!n) { const b = H.b || D.lecture || name; return [b, [H.s, name, D.lecture].find(t => t && t !== b) || '']; }
    return [H.b || (mixed ? name : D.lecture) || name, st.retry ? 'Fix my mistakes · ' + pls(n) : H.s ? H.s + ' · ' + pls(n) : mixed ? pls(n) + (L > 1 ? ' from ' + L + ' lectures' : '') : name + ' · ' + pls(n)];
  }
  const word = x => right(x) ? ', right' : part(x) ? ', partly' : wrong(x) ? ', wrong' : ', not answered', end = () => st.phase === 'summary';
  const square = (x, k) => '<button type="button" class="sq ' + cls(x) + (k === st.i && !end() ? ' now' : '') + '" data-go="' + k + '" aria-label="Question ' + (k + 1) + word(x) + (flagged(x) ? ', flagged' : '') + '">' + (k + 1) + (right(x) ? gi('check', 14) : part(x) ? gi('minus', 14) : wrong(x) ? gi('close', 14) : '') + (flagged(x) ? '<span class="flm">' + gi('flag', 13) + '</span>' : '') + '</button>', squares = () => { const o = /gift$/.test(D.mode) ? st.items.findIndex(x => x.giftonly) : -1, line = o > 0 && st.items.slice(o).every(x => x.giftonly); return '<div class="sqs">' + st.items.map((x, k) => (line && k === o ? '<span class="sqo">Not in this year’s lectures</span>' : '') + square(x, k)).join('') + '</div>'; };
  const tally = () => { const r = sum(right), p = sum(part), w = sum(wrong), l = st.items.length - r - w - p; return r + ' right' + (p ? ' · ' + p + ' partly' : '') + ' · ' + w + ' wrong' + (l ? ' · ' + l + ' to go' : ''); };
  const map = () => { const d = sum(answered); return '<div class="map' + (st.items.length > MANY ? ' many' : '') + '"><p><b>All questions</b><span>' + tally() + '</span></p>' + squares() + (d && d < st.items.length && !seen ? '<button type="button" class="stop" data-a="stop">Stop here and see my result' + gi('next', 17) + '</button>' : '') + '</div>'; };
  // the question you are at is in view in every open map, and only the map moves for it
  const mapAt = () => box.querySelectorAll('.map .sqs').forEach(q => { const n = $1(q, '.now'); if (n) q.scrollTop = n.offsetTop - q.offsetTop - q.clientHeight / 2 + 24; });
  const maps = () => { const m = $1(box, '.side .map'); if (!m) return; const d = sum(answered); if (!!$1(m, '.stop') !== !!(d && d < st.items.length && !seen)) { const y = $1(m, '.sqs').scrollTop; m.outerHTML = map(); $1(box, '.side .map .sqs').scrollTop = y; return; } $1(m, 'p span').textContent = tally(); $1(m, '.sq[data-go="' + st.i + '"]').outerHTML = square(now(), st.i); };
  function drawTop() {
    const n = st.items.length, H = heads(), B = backTo(), open = root.classList.contains('open');
    $1(study, '.in').innerHTML = '<a class="bk back" href="' + E(B.h) + '" aria-label="Back to ' + E(B.n === 'Home' ? 'Home' : B.n) + '">' + gi('back', 24) + '</a><div class="tx"><b class="qmode">' + E(H[0]) + '</b><span>' + E(H[1]) + '</span></div>' + (end() || !n ? '' : '<div class="rt">' + GNTView.html() + '<span class="score" role="img" aria-label="' + sum(right) + ' right so far">' + gi('check', 18) + sum(right) + '</span><button type="button" class="count" aria-expanded="' + open + '" aria-label="Question ' + (st.i + 1) + ' of ' + n + '. Show all questions">' + (st.i + 1) + ' / ' + n + gi('down', 17) + '</button></div>');
    const c = $1(study, '.cells'); c.classList.toggle('one', n > MANY); c.style.display = end() || !n ? 'none' : ''; c.innerHTML = end() ? '' : cells();
    if (end() || !n) $1(study, '.drop>div').innerHTML = ''; else if (open) hang();   // filled when it is opened
  }
  const cells = () => st.items.length > MANY ? [['ok', sum(right)], ['pa', sum(part)], ['no', sum(wrong)], ['', st.items.length - sum(answered)]].filter(p => p[1]).map(p => '<i class="' + p[0] + '" style="--n:' + p[1] + '"></i>').join('') : st.items.map((x, k) => '<i class="' + cls(x) + (k === st.i ? ' now' : '') + '"></i>').join(''), hang = () => { $1(study, '.drop>div').innerHTML = map(); };
  // an answer changes little around the question: its cell, the score, its number in the map, the bar at the bottom. Only these are drawn, so nothing else has to be laid out again
  function touch(low) {   // low: the bar is drawn already
    const c = $1(study, '.cells'), r = sum(right), s = $1(study, '.score'), many = st.items.length > MANY; if (many) c.innerHTML = cells(); else c.children[st.i].className = cls(now()) + ' now';
    if (s) { s.lastChild.data = r; s.setAttribute('aria-label', r + ' right so far'); } if (root.classList.contains('open')) { hang(); mapAt(); } maps(); if (!low) drawFoot();
  }
  const shut = () => { root.classList.remove('open'); const c = $1(study, '.count'); if (c) c.setAttribute('aria-expanded', 'false'); };

  /* ---- the bar at the bottom ---- */
  // a short answer (x.s: one line = one mark, **key words**; x.any: so many of them are enough): the lines the person missed are tapped, and the mark follows from them
  const miss = x => (x.ms || []).length, markOf = x => { const n = x.s.length, m = miss(x); return !m || x.any && n - m >= x.any ? 'got' : m >= n ? 'missed' : 'partly'; };
  const sayMiss = x => { const n = x.s.length, m = miss(x); return x.any ? (!m || n - m >= x.any ? 'I had ' + x.any : m >= n ? 'I missed them all' : 'I had only ' + (n - m)) : m ? 'I missed ' + (m === n ? (n === 1 ? 'it' : 'all ' + n) : m) : 'I had ' + (n === 1 ? 'it' : n === 2 ? 'both' : 'them all'); };
  const three = x => '<div class="r3" role="group" aria-label="How did you do?">' + [['got', 'Got it'], ['partly', 'Partly'], ['missed', 'Missed']].map(r => '<button type="button" data-r="' + r[0] + '" aria-pressed="' + (x.rate === r[0]) + '">' + r[1] + '</button>').join('') + '</div>';
  const ib = (a, ic, t, more, on) => '<button type="button" class="ib' + (on ? ' on' : '') + '" data-a="' + a + '"' + (more || '') + '>' + gi(ic, 22) + '<span>' + t + '</span></button>', keys = K => '<div class="keys" aria-hidden="true">' + K.map(k => '<span><kbd>' + k[0] + '</kbd>' + k[1] + '</span>').join('') + '</div>';
  function drawFoot() {
    const f = foot.firstChild, a = document.activeElement, had = a && f.contains(a) && a.dataset.a; foot.classList.toggle('fin', end());
    if (end()) {
      const w = sum(bad), un = st.items.findIndex(x => !answered(x)), go2 = m => hooks.onNext ? '<button type="button" class="btn ' + m + '" data-a="nextset">Next set</button>' : '<button type="button" class="btn ' + m + '" data-a="home">' + E(hooks.backLink ? 'Back to ' + backTo().n : hooks.backLabel || 'Back to the lecture') + '</button>';
      f.innerHTML = w ? go2('') + '<button type="button" class="btn main" data-a="fix">Fix ' + (w === 1 ? 'my mistake' : w + ' mistakes') + '</button>' : un >= 0 && !sum(answered) ? go2('') + '<button type="button" class="btn main" data-go="' + un + '" data-run="1">Continue</button>' : '<button type="button" class="btn" data-a="again">Start over</button>' + go2('main');
      const nb = $1(f, '[data-a=nextset]'); if (nb && hooks.nextLabel) Promise.resolve(hooks.nextLabel()).then(t => { if (t) nb.textContent = t; }).catch(() => { });
      return;
    }
    const x = now(), last = st.i === st.items.length - 1, back = ib('back', 'back', 'Back', st.i ? '' : ' disabled'), nx = seen ? 'Back to the result' : last ? 'Finish' : 'Next', ar = gi('next', 19), was = answered(x);
    if (x.k === 'mcq') f.innerHTML = back + (hooks.onFlag ? ib('flag', 'flag', flagged(x) ? 'Flagged' : 'Flag', ' aria-pressed="' + flagged(x) + '"', flagged(x)) : '') + keys((was ? [['Enter', nx.toLowerCase()]] : [[GNTOpt.tag(x, 0), 'to <kbd style="margin-left:5px">' + GNTOpt.tag(x, x.o.length - 1) + '</kbd>answer']]).concat(hooks.onFlag ? [['F', 'flag']] : [])) + '<button type="button" class="btn ' + (was ? 'main' : 'quiet') + '" data-a="next">' + (seen ? nx : last ? 'Finish' : (was ? 'Next' : 'Skip') + ar) + '</button>';
    else if (!x.shown) f.innerHTML = back + ib('next', 'next', seen ? 'Result' : last ? 'Finish' : 'Skip') + keys([['Space', 'show answer']]) + '<button type="button" class="btn main" data-a="show">Show answer</button>';
    else if (x.s) f.innerHTML = back + keys([['Enter', nx.toLowerCase()]]) + '<button type="button" class="btn main tight" data-a="mark">' + sayMiss(x) + ' · ' + (seen ? 'Result' : nx) + ar + '</button>';
    else if (!was) f.innerHTML = back + keys([['1', 'got it'], ['2', 'partly'], ['3', 'missed']]) + three(x);
    else f.innerHTML = back + keys([['Enter', nx.toLowerCase()]]) + '<button type="button" class="btn main" data-a="next">' + nx + (seen ? '' : ar) + '</button>';
    if (had) { const b = $1(f, '[data-a=' + had + ']'); if (b) b.focus({ preventScroll: true }); }
  }

  /* ---- the question ---- */
  const chip = (c, ic, t, tip) => '<span class="chip ' + c + '"' + (tip ? ' title="' + E(tip) + '"' : '') + '>' + gi(ic, 16) + E(t) + '</span>';
  function lecChip(x) { if (!x.lec) return ''; const l = lecOf(x.slug); if (!l) return '<span class="chip lecx">' + E(x.lec) + '</span>'; const n = lecNo(l.lecture)[0]; return '<span class="chip lecx">' + bead(l.subject, 24) + E(l.subject + (n ? ' ' + n : ' · ' + l.lecture)) + '</span>'; }
  const tags = x => { const t = lecChip(x) + (x.gift ? chip('gift', 'gift', 'Gift' + (x.gift.n > 1 ? ' ×' + x.gift.n : '') + (x.gift.where ? ' · ' + x.gift.where : '')) : '') + ((x.gift ? x.stressed : x.p === 1) ? chip('stress', 'stressed', 'Stressed') : '')
    + (x.own ? chip('pl', 'priority', 'The doctor’s own question') : '') + (x.uns && flagged(x) ? chip('fla', 'flag', 'You flagged this' + (x.unsFrom ? ' ' + x.unsFrom : '')) : '') + (x.giftonly ? chip('pl', 'info', 'Not in this year’s lectures') : '') + (x.nm ? chip('pl', 'calendar', 'Not in the midterm', x.nm) : ''); return t ? '<div class="tags">' + t + '</div>' : ''; };
  const noteAt = x => { if (!x.n || /not covered/i.test(x.n)) return null; if (window.GNTX && GNTX.notesLink) { try { const e = GNTX.notesLink(x, D); if (e) return { h: e.getAttribute('href') }; } catch (err) { } } const u = x.notes || D.notes; return u ? { h: u, out: 1 } : null; };
  const go2 = (N, inner, c) => '<a class="' + c + '" href="' + E(N.h) + '"' + (N.out ? ' target="_blank" rel="noopener"' : ' data-n="1"') + '>' + inner + '</a>';
  const notes = x => { if (x.src) return '<p class="nonote">' + E(x.src) + '</p>'; if (x.n && /not covered/i.test(x.n)) return '<p class="nonote">Not in this year’s notes.</p>'; const N = noteAt(x); return !N ? '' : go2(N, gi('notes', 22) + '<span>Read this in the notes<small>' + E(partName(x.n)) + '</small></span>' + gi(N.out ? 'out' : 'next', 19), 'note'); };
  // an answered option explains itself: the right one holds the explanation, each wrong one the reason it is wrong
  // (matched by option text, as the options are shuffled; a reason that starts with "Option:" is shown without repeating it)
  function option(x, k, h) {
    const lt = GNTOpt.tag(x, k); if (!x.done) return '<button type="button" class="opt" data-k="' + k + '"><span class="l">' + lt + '</span><span class="t">' + E(GNTOpt.text(x, k) || 'Option ' + lt) + '</span></button>';
    const o = x.o[k], ok = isOk(x, k), me = k === x.pick, prime = isOk(x, x.pick) ? x.pick : x.acc ? x.acc[0] : x.a; let why = ok ? (k === prime ? x.e : '') : (x.w && x.w[o]) || '';
    if (!ok && why.slice(0, o.length + 1).toLowerCase() === o.toLowerCase() + ':') why = why.slice(o.length + 1).trim();
    const first = me && !ok && !seen && hooks.onAnswer && st.items.find(wrong) === x, su = ok && k === prime ? sure(x) : '';
    const lab = ok ? (me ? 'Correct' : k === prime && !right(x) ? 'Correct answer' : 'Also accepted') : me ? 'Your answer · the right one is ' + GNTOpt.name(x, prime) : '';   // the right one may be further up or down than the screen shows
    return '<div class="opt done ' + (ok ? 'ok' : me ? 'no' : 'oth') + (me ? ' mine' : '') + (su ? ' has' : '') + '"' + (h && !ok && !me ? ' style="min-height:' + h + 'px"' : '') + '><span class="l">' + (ok ? gi('check', 18) : me ? gi('close', 18) : lt) + '</span><div class="t">' + (lab ? '<em>' + E(lab) + '</em>' : '') + '<b>' + E(GNTOpt.text(x, k, 1)) + '</b>' + (why ? '<span class="why">' + E(why) + '</span>' : '') + (first ? '<span class="kd svd">Saved in My mistakes</span>' : '') + (ok && k === prime && x.keydiff ? '<span class="kd">' + KD + '</span>' : '') + '</div>' + su + '</div>';
  }
  // a question that was flagged or in My mistakes, answered right: was it known, or a lucky pick? Nothing leaves the person's lists without a tap on "Yes, I knew it".
  // (one flagged during this quiz isn't asked: flagging it already said "not sure"; only flagged could be unsure, tricky or a good question: "Done with this one?")
  function sure(x) {
    const un = x.uns && (flagged(x) || x.sure === 'yes'); if (!hooks.onSure || !(x.mis || un) || !right(x)) return '';
    const list = x.mis ? un ? 'My mistakes and Flagged' : 'My mistakes' : 'Flagged';
    if (x.sure) return '<div class="sure set">' + gi(x.sure === 'yes' ? 'check' : x.mis ? 'mistakes' : 'flag', 20) + '<span>' + (x.sure === 'yes' ? 'Off ' + list : 'Kept in ' + list + '. It will come back.') + '</span><button type="button" data-a="unsure">Undo</button></div>';
    return '<div class="sure"><strong>' + (x.mis ? 'Were you sure this time?' : 'Done with this one?') + '</strong><div class="two">' + (x.mis ? '<button type="button" class="btn" data-a="yes">Yes, I knew it<small>off ' + (un ? 'both lists' : 'My mistakes') + '</small></button><button type="button" class="btn" data-a="no">Not really<small>keep practising it</small></button>' : '<button type="button" class="btn" data-a="yes">Unflag it<small>I’ve got it</small></button><button type="button" class="btn" data-a="no">Keep it flagged<small>show me again</small></button>') + '</div></div>';
  }
  // what stands under "More: why, and what else counts": made when it is opened
  const more = x => (x.also ? '<div class="mod"><p><b>Also accepted:</b> ' + E(x.also) + '</p></div>' : '') + model(window.GNTGift ? GNTGift.full(x.id, x.b) : x.b);
  function saq(x) {
    if (!x.shown) { const n = x.s ? x.any || x.s.length : 0; return '<div class="sheetp"><p>' + (n ? '<b>' + n + ' point' + (n === 1 ? '' : 's') + ' wanted.</b> ' : '') + 'Say it out loud or jot it down, then check.</p>' + Array.from({ length: Math.min(n || 3, 6) }, (_, i) => '<i>' + (n ? i + 1 : '') + '</i>').join('') + '</div>'; }
    const G = window.GNTGift, b = G ? G.full(x.id, x.b) : x.b, ga = G ? G.html(x.id) : '', nt = notes(x), after = nt ? '<div class="after">' + nt + '</div>' : '', kd = x.keydiff ? '<p class="cf">' + KD + '</p>' : '';
    if (x.s) return '<div class="anh"><h2>Write this</h2><span>' + (x.any ? 'Any ' + x.any + ' of these. ' : 'One line, one mark. ') + 'Tap what you missed.</span></div><div class="pts">' + x.s.map((t, j) => '<button type="button" class="pt2" role="checkbox" data-pt="' + j + '" aria-checked="' + (x.ms || []).includes(j) + '" aria-label="' + E(t.replace(/\*\*/g, '')) + '. Missed"><span class="l">' + gi('check', 17) + gi('close', 17) + '</span><span class="t">' + bold(t) + '</span><em>Missed</em></button>').join('') + '</div>' + (x.cf ? '<p class="cf">' + E(x.cf) + '</p>' : '') + kd
      + '<div class="why2"><button type="button" aria-expanded="false">More: why, and what else counts<span class="chev">' + gi('down', 18) + '</span></button><div class="fold"><div><div class="in2">' + '</div></div></div></div>' + ga + after;
    return '<div class="ma"><div class="anh"><h2>' + (ga ? 'Full-mark answer' : 'Model answer') + '</h2></div>' + model(b) + kd + '</div>' + ga + after + (x.rate ? '<div class="again3"><p>How did you do?</p>' + three(x) + '</div>' : '<button type="button" class="skipr" data-a="next">Skip without rating</button>');
  }
  // an option that only steps back never gets lower than it was as a button
  const ansr = x => { const H = OH && OH.x === x && OH.H; if (x.k === 'card') return saq(x); const nt = x.done ? notes(x) : ''; return '<div class="opts" role="group" aria-label="Options">' + x.o.map((_, k) => option(x, k, H && H[k])).join('') + '</div>' + (nt ? '<div class="after">' + nt + '</div>' : ''); };
  function drawQ(anim) {
    const x = now(), wb = restored ? '<div class="wb">' + gi(brought ? 'widget' : 'clock', 19) + '<span>' + (brought ? (brought === 1 ? 'One answer' : brought + ' answers') + ' from your widget or Claude ' + (brought === 1 ? 'is' : 'are') + ' in' : 'You’re where you left off') + '</span><button type="button" data-a="over">Start over</button></div>' : '', fg = GNTFig.el(x.id);
    col.innerHTML = '<article class="q ' + (anim || '') + '"><div class="side">' + wb + tags(x) + '<h1 class="stem' + (x.q.length > 170 ? ' long' : '') + '">' + E(x.q) + '</h1>' + (fg ? fg.outerHTML : '') + map() + '</div><div class="ansr">' + ansr(x) + '</div></article>'; if (!OH || OH.x !== x) { OH = null; col.style.minHeight = ''; }
  }

  /* ---- the end of the set ---- */
  const li = (c, ic, t) => '<i class="' + c + '">' + gi(ic, 17) + '<span>' + t + '</span></i>', ans = x => E((x.acc || [x.a]).map(j => GNTOpt.text(x, j, 1)).join(' / '));
  const row = (x, k, in2) => '<button type="button" class="mi2' + (part(x) ? ' part' : bad(x) ? '' : ' flg') + '" data-go="' + k + '"><span class="n">' + (k + 1) + '</span><span class="tx"><b>' + E(x.q) + '</b>' + in2 + '</span>' + gi('next', 19) + '</button>';
  function drawEnd(fresh) {
    const its = st.items, n = its.length, r = sum(right), b = sum(answered), nu = n - b, pct = b ? Math.round(100 * r / b) : 0, K = its.map((x, k) => [x, k]), W2 = K.filter(([x]) => bad(x)), FL = K.filter(([x]) => flagged(x) && !bad(x)), un = its.findIndex(x => !answered(x)), G = {}, sv = !!hooks.onAnswer;
    // fw / fr: only what was not reported before (a mistake cleared in the meantime must not come back)
    const did = its.filter(answered), F = t => did.filter(q => (right(q) ? 'r' : 'w') === t && q.rep !== t).map(q => q.id), fw = F('w'), fr = F('r');
    if (hooks.onFinish) hooks.onFinish(W2.map(([q]) => q.id), its.filter(right).map(q => q.id), { pct, answered: b, complete: !nu, retry: st.retry, fw, fr });
    did.forEach(q => { q.rep = right(q) ? 'r' : 'w'; });
    W2.forEach(([x]) => { const N = noteAt(x); if (!N) return; const l = x.lec && lecOf(x.slug), h = (l ? l.subject + ' ' + lecNo(l.lecture)[0] + ': ' : '') + partName(x.n); (G[h] = G[h] || { n: 0, N }).n++; });
    const L = Object.entries(G).sort((a, c) => c[1].n - a[1].n), rd = ([h, g]) => go2(g.N, '<span class="tx"><b>' + E(h) + '</b></span><span class="m">' + g.n + ' missed</span>' + gi(g.N.out ? 'out' : 'next', 19), 'rd'), rest = L.slice(3);
    const lec = lecOf(D.real || D.slug), fc = lec && lec.fc ? '<a href="#/' + lec.slug + '/cards"><span class="tile">' + gi('cards', 22) + '</span><span class="tx"><b>Flashcards</b><small>' + lec.fc + ' cards of this lecture</small></span>' + gi('next', 19) + '</a>' : '<a href="#/cards"><span class="tile">' + gi('cards', 22) + '</span><span class="tx"><b>Flashcards</b><small>Today’s review</small></span>' + gi('next', 19) + '</a>';
    col.innerHTML = '<div class="end' + (fresh ? ' fresh' : '') + (n > MANY ? ' many' : '') + '"><section class="card res"><div class="top3">' + (b ? ring(pct, '<span>' + pct + '<small>%</small></span>') : '') + '<div><div class="k">' + (nu ? 'Stopped here' : 'Set finished') + '</div><h1 class="big"' + (b ? ' aria-label="' + r + ' of ' + b + ' right"><b>' + r + '</b>of ' + b + ' right' : '>Nothing answered yet') + '</h1></div></div>' + squares()
      + (nu ? '<div class="line">' + gi('clock', 19).replace('class="gi"', 'class="gi q"') + '<span>' + nu + ' not answered' + (b && !st.retry ? '<span class="kept">Your place is kept</span>' : '') + '</span><button type="button" data-go="' + un + '" data-run="1">Continue</button></div>' : '') + '</section><div>'
      + (W2.length ? (L.length ? '<div class="sech"><h2>Read these again</h2><span>Opens the notes</span></div><section class="rows">' + L.slice(0, 3).map(rd).join('') + (rest.length ? '<div class="morew"><button type="button" class="morep" data-a="parts">' + rest.length + ' more part' + (rest.length === 1 ? '' : 's') + '</button></div>' : '') + '</section>' : '')
        + '<div class="sech"><h2>' + (W === 'SAQ' ? 'To go over again' : 'Your ' + (W2.length === 1 ? 'mistake' : W2.length + ' mistakes')) + '</h2>' + (sv ? '<span>Saved in My mistakes</span>' : '') + '</div><section class="rows">' + W2.map(([x, k]) => row(x, k, x.k === 'card' ? '<span class="st ' + cls(x) + '">' + gi(part(x) ? 'minus' : 'close', 16) + (part(x) ? 'Partly' : 'Missed') + '</span>' + (part(x) && x.s ? (x.ms || []).filter(j => x.s[j]).map(j => li('x', 'close', bold(x.s[j]))).join('') : '') : li('r', 'check', ans(x)) + li('x', 'close', E(GNTOpt.text(x, x.pick, 1))))).join('') + '</section>'
        : b ? '<div class="sech"><h2>' + (nu ? 'No mistakes so far' : 'Nothing to read again') + '</h2></div><section class="rows">' + fc + '</section>' : '')
      + (FL.length ? '<div class="sech"><h2>Flagged</h2><span>' + (W2.length ? 'And not wrong' : 'In this set') + '</span></div><section class="rows">' + FL.map(([x, k]) => row(x, k, answered(x) ? li('r', 'check', ans(x)) : '<span class="st na">Not answered yet</span>')).join('') + '</section>' : '') + '</div></div>';
    drawEnd.rest = rest.map(rd).join('');
    // a finished quiz is cleared; one stopped half way keeps its answers and its place
    if (st.retry) return;
    if (!nu || !b) { forget(); return; }
    const i = st.i; st.phase = 'run'; st.i = un; closed = false; save(); st.phase = 'summary'; st.i = i;
  }
  function drawNone() {
    const f = /unsure$/.test(D.mode); $1(study, '.rt') && $1(study, '.rt').remove(); foot.style.display = 'none'; const B = backTo();
    col.innerHTML = '<div class="empty"><span class="tile">' + gi(f ? 'flag' : 'check', 22) + '</span><h1>' + (f ? 'Nothing flagged' : /mistakes$|all$/.test(D.mode) ? 'Nothing to fix here' : 'No questions here') + '</h1><p>' + (f ? 'Tap Flag under a question and it waits for you here.' : 'Questions you get wrong are kept here, so you can do them again.') + '</p><a class="btn main back" href="' + E(B.h) + '">Back to ' + E(B.n === 'Home' ? 'Home' : 'the page before') + '</a></div>';
  }
  function draw(anim) { root.classList.remove('open'); drawTop(); if (end()) drawEnd(anim); else drawQ(anim); drawFoot(); save(); mapAt(); }

  /* ---- what is done ---- */
  const at = e => e && e.getBoundingClientRect(), halt = () => { if (window.GNTMove && GNTMove.halt) GNTMove.halt(); };
  const room = () => [at(study).height + 10, innerHeight - at(foot).height - 12];
  // e stays where it was on the screen (t0: its place before), whatever has opened above it: the page moves with it before anything is painted, never afterwards
  const hold = (e, t0) => { const d = at(e).top - t0; if (Math.abs(d) < .5) return; const y = scrollY + d, more = y - (document.documentElement.scrollHeight - innerHeight); if (more > 0) col.style.minHeight = (at(col).height + more + 2) / (window.GNTText ? GNTText.scale() || 1 : 1) + 'px'; scrollTo({ top: y, behavior: 'instant' }); };
  // One column (every phone): the question stays where it is as long as the whole answer you tapped can be seen; if not, the page goes on just far enough, before anything is
  // painted, never past its first line. Side by side the question is always there, so the option stays under the pointer
  const place = (e, t0) => { if (GNTView.split()) return hold(e, t0); const r = at(e), [t, b] = room(), low = r.bottom - b; if (low > 0) hold(e, r.top - Math.min(low, r.top - t)); };
  // the tap: right and wrong get their colours and their reasons in one go, in place of the buttons; the rest follows once that is on the screen
  function answer(k) {
    const x = now(); if (x.done || x.o[k] == null) return; halt(); const O = [...col.querySelectorAll('.opt')], H = O.map(e => e.offsetHeight), t0 = at(O[k]).top;
    x.pick = k; x.done = true; restored = false; OH = { x, H }; $1(col, '.ansr').innerHTML = ansr(x); place($1(col, '.opt.mine'), t0); drawFoot();
    after(() => { report(x); save(); touch(1); say(right(x) ? 'Correct.' : 'Not right. The answer is ' + (x.acc || [x.a]).map(j => GNTOpt.text(x, j, 1)).join(' or ') + '.'); });
  }
  function rate(k) { const x = now(); x.rate = k; restored = false; report(x); }
  function go(k, d) { flush(); if (k < 0 || k >= st.items.length) return; halt(); d = d || (k < st.i ? -1 : 1); st.i = k; st.phase = 'run'; restored = false; OH = null; draw(d < 0 ? 'in-l' : 'in-r'); scrollTo(0, 0); }
  function finish() { flush(); halt(); const f = !seen; st.phase = 'summary'; seen = false; restored = false; draw(f); scrollTo(0, 0); }
  function next() { if (seen || st.i === st.items.length - 1) finish(); else go(st.i + 1, 1); }
  function said(v) {   // yes: off the lists; no: kept; null: undone
    const x = now(), un = x.uns && (flagged(x) || x.sure === 'yes');
    if (v) { x.sure = v; if (v === 'yes') { x.wasf = un ? 1 : 0; x.flag = false; } hooks.onSure(x, v === 'yes'); }
    else { if (x.sure === 'yes') { const sl = x.slug || D.real || D.slug; if (x.mis && window.GNTMiss) GNTMiss.set(sl, [x.id], []); if (x.wasf) { x.flag = true; if (hooks.onFlag) hooks.onFlag(x, true); } } delete x.sure; delete x.wasf; }
    const s = $1(col, '.sure'); s.outerHTML = sure(x); const n = $1(col, '.sure'); say(v ? $1(n, 'span').textContent : ''); const b = $1(n, 'button'); if (b) b.focus({ preventScroll: true }); drawTop(); drawFoot(); save(); maps();
  }
  const act = {
    next, stop: finish, back() { if (st.i > 0) go(st.i - 1, -1); }, over() { again(); toast('Started over'); }, again() { again(); },
    // the answer comes in place of the sheet of paper, where the person is looking; the page only moves when its first lines would be under the bar at the bottom
    show() { const x = now(); if (x.shown) return; halt(); x.shown = true; restored = false; const a = $1(col, '.ansr'); a.innerHTML = saq(x); drawFoot(); const [t, b] = room(), p = at(a), low = p.top + Math.min(p.height, 150) - b; if (low > 0) scrollTo({ top: scrollY + Math.min(low, p.top - t), behavior: 'instant' }); after(() => { save(); say('The answer is shown.'); }); },
    mark() { rate(markOf(now())); next(); },
    flag() { const x = now(); if (x.k !== 'mcq' || !hooks.onFlag) return; x.flag = !flagged(x); hooks.onFlag(x, x.flag); if (x.sure) delete x.sure; const y = scrollY, s = $1(col, '.sure'); if (s || x.uns) { drawQ(); scrollTo(0, y); mapAt(); } drawTop(); drawFoot(); save(); if (!s && !x.uns) maps(); },
    yes() { said('yes'); }, no() { said('no'); }, unsure() { said(null); },
    fix() {
      const w = st.items.filter(bad); init(w.filter(q => q.k === 'mcq').map(q => { const o = Object.assign({}, q); delete o.pick; delete o.done; delete o.rep; if (hooks.onAnswer) { o.mis = 1; delete o.sure; if (flagged(q)) o.uns = 1; } return o; }),
        w.filter(q => q.k === 'card').map(q => { const o = Object.assign({}, q); delete o.shown; delete o.rate; delete o.rep; delete o.ms; return o; }), true); scrollTo(0, 0); },
    parts() { $1(col, '.morew').outerHTML = drawEnd.rest; }, home() { const l = link(); if (hooks.backLink && l) l.click(); else if (hooks.onBack) hooks.onBack(); }, nextset() { hooks.onNext(); }
  };
  box.addEventListener('click', e => { flush();
    const c = s => e.target.closest(s); let b;
    if ((b = c('.why2>button')) && !$1(b.parentNode, '.in2').firstChild) $1(b.parentNode, '.in2').innerHTML = more(now());
    if ((b = c('.bk'))) { b.setAttribute('href', backTo().h); return; }
    if ((b = c('[data-n]'))) { KEPT = { key: KEY, D, hooks, st, seen, closed, y: scrollY }; return; }
    if ((b = c('[data-k]'))) return answer(+b.dataset.k);
    if ((b = c('[data-pt]'))) { const x = now(), j = +b.dataset.pt, m = new Set(x.ms || []); m.has(j) ? m.delete(j) : m.add(j); x.ms = [...m].sort((p, q) => p - q); b.setAttribute('aria-checked', m.has(j)); if (x.rate) { rate(markOf(x)); touch(); } else drawFoot(); save(); return; }
    if ((b = c('[data-r]'))) { const was = now().rate; rate(b.dataset.r); if (!was) return next(); box.querySelectorAll('[data-r]').forEach(o => o.setAttribute('aria-pressed', o === b)); touch(); save(); return; }
    if ((b = c('[data-go]'))) { const run = b.dataset.run; if (end() && !run) seen = true; if (run) seen = false; return go(+b.dataset.go); }
    if ((b = c('[data-a]'))) return act[b.dataset.a]();
    if ((b = c('.count'))) { const on = root.classList.toggle('open'); b.setAttribute('aria-expanded', on); if (on) { hang(); mapAt(); } return; }
    if (!c('.drop')) shut();
  });
  // swipe left or right to move; not when the finger starts on a table or anything that scrolls sideways itself
  let sx = 0, sy = 0, sw = false;
  col.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; sw = e.touches.length === 1; for (let el = e.target; el && el !== col; el = el.parentElement) if (el.scrollWidth > el.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(el).overflowX)) { sw = false; break; } }, { passive: true });
  col.addEventListener('touchend', e => { if (!sw || end()) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.abs(dx) > 70 && Math.abs(dy) < 50) dx < 0 ? next() : act.back(); }, { passive: true });
  // keys: A-D or 1-4 pick an option, F flags; Space or Enter shows a written question's answer, or goes on once answered; 1, 2, 3 rate a written answer; arrows move
  document.onkeydown = e => {
    flush(); if (!st || !root.isConnected || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open],.sheet')) return;
    const k = e.key.toLowerCase(), ok2 = k === 'enter' || k === ' '; if (k === 'escape') return shut();
    if (end() || ok2 && e.target.closest && e.target.closest('button,a,summary')) return;   // on a button, these keys press that button
    const x = now(), idx = x.k === 'mcq' ? GNTOpt.at(x, k) : -1;
    if (k === 'f' && x.k === 'mcq' && hooks.onFlag && x.o.length < 6) { e.preventDefault(); act.flag(); }   // F flags (unless F is an option)
    else if (x.k === 'mcq' && k.length === 1 && idx >= 0 && idx < x.o.length && !x.done) { e.preventDefault(); answer(idx); }
    else if (x.k !== 'mcq' && x.shown && /^[1-3]$/.test(k)) { e.preventDefault(); if (x.s && k !== '2') x.ms = k === '1' ? [] : x.s.map((_, j) => j); rate(['got', 'partly', 'missed'][+k - 1]); next(); }
    else if (x.k !== 'mcq' && !x.shown && ok2) { e.preventDefault(); act.show(); }
    else if (x.k !== 'mcq' && x.shown && x.s && ok2) { e.preventDefault(); act.mark(); }
    else if (k === 'arrowright' || ok2 && answered(x)) { e.preventDefault(); next(); }
    else if (k === 'arrowleft') act.back();
  };
  if (before) { st = before.st; seen = before.seen; closed = before.closed; draw(); requestAnimationFrame(() => requestAnimationFrame(() => { if (root.isConnected) scrollTo(0, before.y); })); return; }
  if (!D.mcq.length && !D.cards.length) { st = { items: [], i: 0, phase: 'run' }; drawTop(); drawNone(); st = null; return; }
  init(D.mcq, D.cards, false);
};
// back from the notes to a set: what was open there ({ D, hooks }), or null
runQuiz.kept = (slug, mode) => KEPT && KEPT.key === 'gntp_run_' + slug + '_' + mode && fromNotes() ? KEPT : null;
})();
