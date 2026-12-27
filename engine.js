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
window.runQuiz = function (D, root, hooks) {
  hooks = hooks || {};
  const L = "ABCDEFGH";
  const KEY = 'gntp_run_' + D.slug + '_' + D.mode;
  let st, restored = false, brought = 0;

  function save() {
    if (!st || st.retry || st.phase === 'summary') return;
    try { localStorage.setItem(KEY, JSON.stringify({ v: 3, at: Date.now(), el: Date.now() - st.t0, lecture: D.lecture, title: D.title, slug: D.slug, m: D.mode, pos: st.i, total: st.items.length, s: st })); } catch (e) { }
  }
  function load() { try { const r = JSON.parse(localStorage.getItem(KEY) || 'null'); if (!r || r.v !== 3 || Date.now() - r.at > 14 * 864e5) return null; return r; } catch (e) { return null; } }
  function forget() { try { localStorage.removeItem(KEY); } catch (e) { } }
  function shuffled(x) {
    const idx = GNTOpt.order(x);
    return Object.assign({}, x, { o: idx.map(k => x.o[k]), a: idx.indexOf(x.a) }, x.acc ? { acc: x.acc.map(k => idx.indexOf(k)) } : {});
  }
  // a question can accept more than one answer (acc: the accepted option numbers); otherwise only a
  const isOk = (x, k) => x.acc ? x.acc.indexOf(k) >= 0 : k === x.a;
  // an answered option explains itself: the right one holds the explanation, each wrong one the reason it is wrong
  // (matched by option text, as the options are shuffled; a reason that starts with "Option:" is shown without repeating it)
  function answeredOption(x, o, k) {
    const ok = isOk(x, k), mine = k === x.pick, main = isOk(x, x.pick) ? x.pick : x.acc ? x.acc[0] : x.a;
    const label = ok ? (mine ? '🎉 Correct!' : isOk(x, x.pick) ? 'Also accepted' : 'Correct answer') : mine ? 'Your answer' + (hooks.onAnswer ? ' · saved in My mistakes' : '') : '';
    let why = ok ? (k === main ? x.e : '') : (x.w && x.w[o]) || '';
    if (!ok && why.slice(0, o.length + 1).toLowerCase() === o.toLowerCase() + ':') why = why.slice(o.length + 1).trim();
    return h('div', { cls: 'opt adone' + (ok ? ' ok' : mine ? ' bad' : ' oth') + (mine ? ' mine' : '') }, [
      h('span', { cls: 'ltr' }, [ok ? '✓' : mine ? '✕' : GNTOpt.tag(x, k)]),
      h('div', { cls: 'otx' }, [label ? h('div', { cls: 'olab' }, [label]) : null, h('div', { cls: 'oo' }, [GNTOpt.text(x, k, 1)])]),
      why ? h('div', { cls: 'owhy' }, [why]) : null,
      ok && k === main && x.keydiff ? h('div', { cls: 'okd' }, ['The Gift’s answer key differs; this answer follows this year’s lecture.']) : null]);
  }
  function answer(x, k) {
    if (x.done) return;
    const p0 = root.querySelector('.prog div'), w = p0 && p0.style.width; x.pick = k; x.done = true; report(x); draw(false);
    say(isOk(x, k) ? 'Correct.' : 'Not right. The answer is ' + (x.acc ? x.acc : [x.a]).map(j => GNTOpt.text(x, j, 1)).join(' or ') + '.');
    const by = showAnswer(); if (window.GNTMove) { GNTMove.answered(root); GNTMove.grow(root.querySelector('.prog div'), w); GNTMove.to(by); } else window.scrollBy(0, by);
  }
  // the question stays where it was; the page moves only as far as needed to show the right answer, and never past the person's own choice (with "Were you sure this time?" below it, as far as that question)
  function showAnswer() {
    const g = root.querySelector('.opt.ok'), m = root.querySelector('.opt.mine'), sb = root.querySelector('.surebox'), nv = root.querySelector('.nav'), tp = document.querySelector('.top'); if (!g || !m) return 0;
    const top = (tp ? tp.offsetHeight : 0) + 10, end = window.innerHeight - (nv ? nv.offsetHeight : 0), G = g.getBoundingClientRect(), M = m.getBoundingClientRect();
    const by = G.top < top ? G.top - top : Math.max(0, Math.min((sb ? sb.getBoundingClientRect() : G).bottom - end, Math.min(G.top, M.top) - top));
    return by;
  }
  function say(t) {   // for screen readers: the result, without having to look for it
    let e = document.getElementById('qzsay'); if (!e) { e = h('div', { id: 'qzsay', role: 'status', cls: 'sronly' }); document.body.appendChild(e); }
    e.textContent = t;
  }
  function init(mcq, cards, retry, since) {   // since: started over at that moment
    const items = mcq.map(x => Object.assign(shuffled(x), { k: 'mcq', pick: null, done: false }))
      .concat(cards.map(x => Object.assign({}, x, { k: 'card', shown: false, rate: null })));
    if (!retry) items.forEach(x => { delete x.flag; });   // some questions carry a note called "flag" from their making: it is not the person's flag
    st = { retry: !!retry, items, i: 0, phase: 'run', grid: false, t0: Date.now() };
    if (!retry) {
      const r = load(), ids = s => s.items.map(q => q.id).join(',');
      if (r && r.s && r.s.items && ids(r.s) === ids(st)) {
        st = r.s; st.retry = false; st.grid = false; st.t0 = Date.now() - (r.el || 0);
        // keep the saved answers, but always show the latest question content (fixes and format updates)
        const fresh = {}; mcq.concat(cards).forEach(x => { fresh[x.id] = x; });
        st.items.forEach(x => { const f = fresh[x.id]; if (!f) return;
          ['q', 'n', 'e', 'w', 'gift', 'giftonly', 'own', 'keydiff'].forEach(k => { if (k in f) x[k] = f[k]; });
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
    draw(true);
  }
  const answered = x => x.k === 'mcq' ? x.done : !!x.rate;
  // every answer is saved the moment it is given, so leaving a quiz half way keeps the mistakes
  function report(x) { if (!hooks.onAnswer) return; const r = right(x) ? 'r' : 'w'; if (x.rep === r) return; x.rep = r; hooks.onAnswer(x, r === 'r'); }
  const right = x => x.k === 'mcq' ? (x.done && isOk(x, x.pick)) : x.rate === 'got';

  function h(tag, attrs, kids) {
    const e = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      if (k === 'on') for (const ev in attrs.on) e.addEventListener(ev, attrs.on[ev]);
      else if (k === 'style') e.style.cssText = attrs.style;
      else if (k === 'cls') e.className = attrs.cls;
      else if (k === 'html') e.innerHTML = attrs.html;
      else e.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(c => { if (c == null) return; e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function btn(label, fn, extra) { return h('button', Object.assign({ type: 'button', on: { click: function (ev) { restored = false; fn(ev); } } }, extra || {}), [label]); }

  function draw(nav) {
    const y = window.scrollY;
    const a = document.activeElement, was = !nav && a && root.contains(a) && (a.classList.contains('flagbtn') ? '.flagbtn' : a.classList.contains('counter') ? '.counter' : '');
    root.innerHTML = ''; root.classList.remove('wq');
    if (st.phase === 'run') drawRun(); else drawSummary();
    save();
    if (nav) window.scrollTo(0, 0); else window.scrollTo(0, y);
    if (was) { const f = root.querySelector(was); if (f) f.focus({ preventScroll: true }); }
  }
  function go(k) { if (k < 0 || k >= st.items.length) return; const d = k < st.i ? -1 : 1; st.i = k; st.grid = false; draw(true); if (window.GNTMove) GNTMove.slide(root.querySelector('.qcard'), d); }
  function next() { if (st.i < st.items.length - 1) go(st.i + 1); else { st.phase = 'summary'; st.grid = false; draw(true); } }
  function back() { go(st.i - 1); }

  // the flag (same as the mock's): an MCQ the person isn't sure of goes to Unsure until they say they knew it.
  // x.uns = it was already flagged when this quiz started; x.flag = flagged now (saved at once through hooks.onFlag)
  function flagged(x) { return x.flag === undefined ? !!x.uns : !!x.flag; }
  function toggleFlag(x) { if (x.k !== 'mcq' || !hooks.onFlag) return; x.flag = !flagged(x); hooks.onFlag(x, x.flag); draw(false); }
  function tags(x) {
    const r = h('div', { cls: 'chips' });
    if (x.lec) r.appendChild(h('span', { cls: 'chip' }, [x.lec]));
    if (x.k === 'card') r.appendChild(h('span', { cls: 'chip' }, ['✍️ SAQ']));
    if (x.gift) r.appendChild(h('span', { cls: 'chip gift' }, ['🎁 Gift ×' + x.gift.n + (x.gift.where ? ' · ' + x.gift.where : '')]));
    if (x.gift && x.stressed) r.appendChild(h('span', { cls: 'chip star' }, ['📌 He stressed it too']));
    if (!x.gift && x.p === 1) r.appendChild(h('span', { cls: 'chip star' }, ['📌 He stressed it · not in the Gift']));
    if (x.giftonly) r.appendChild(h('span', { cls: 'chip' }, ['Gift only · not in this year’s lectures']));
    if (x.own) r.appendChild(h('span', { cls: 'chip own' }, ['⭐ The doctor’s own question']));
    if (x.uns && flagged(x)) r.appendChild(h('span', { cls: 'chip uns' }, ['🚩 You flagged this' + (x.unsFrom ? ' ' + x.unsFrom : '')]));
    if (x.nm) { const c = h('span', { cls: 'chip nm' }, ['📅 Not in the midterm']); c.title = x.nm; r.appendChild(c); }
    return r.childNodes.length ? r : null;
  }
  function notesLink(x) {
    if (x.n && /not covered/i.test(x.n)) return h('div', { cls: 'muted', style: 'margin-top:10px' }, ['Not in this year’s notes.']);
    if (window.GNTX && GNTX.notesLink) { try { const el = GNTX.notesLink(x, D); if (el) return el; } catch (err) { } }
    const nu = x.notes || D.notes;
    if (!nu || !x.n) return null;
    return h('a', { cls: 'notes', href: nu, target: '_blank', rel: 'noopener' }, ['📖 Notes: ' + x.n + ' ↗']);
  }

  // model answer: bullets and tables, in their order. Tables with up to 3 columns are drawn as tables;
  // wider ones as stacked rows (row name, then one line per column), which read better on a phone.
  function answerInto(box, parts) {
    let ul = null;
    (parts || []).forEach(p => {
      if (typeof p === 'string') { if (!ul) { ul = h('ul'); box.appendChild(ul); } ul.appendChild(h('li', null, [p])); return; }
      ul = null;
      const head = p.head || [], rows = p.rows || [], n = Math.max(head.length, ...rows.map(r => r.length), 0);
      if (n <= 3) {
        const t = h('table', { cls: 'atbl' });
        if (head.length) t.appendChild(h('thead', null, [h('tr', null, head.map(c => h('th', null, [c])))]));
        const tb = h('tbody'); rows.forEach(r => tb.appendChild(h('tr', null, r.map((c, i) => h(i === 0 ? 'th' : 'td', i === 0 ? { scope: 'row' } : null, [c])))));
        t.appendChild(tb); box.appendChild(h('div', { cls: 'tblwrap' }, [t]));
      } else {
        const st = h('div', { cls: 'stack' });
        rows.forEach(r => {
          const b = h('div', { cls: 'srow2' }, [h('div', { cls: 'sl' }, [r[0] || ''])]);
          r.slice(1).forEach((c, i) => b.appendChild(h('div', { cls: 'sc' }, [h('span', { cls: 'sk' }, [(head[i + 1] || '') + (head[i + 1] ? ': ' : '')]), c])));
          st.appendChild(b);
        });
        if (head[0]) st.insertBefore(h('div', { cls: 'shead' }, [head[0]]), st.firstChild);
        box.appendChild(st);
      }
    });
  }

  function rate(x, k) { x.rate = k; report(x); next(); }
  // a short answer (x.s: one line = one mark, **key words**; x.any: so many of them are enough): the lines the person missed are tapped, and the mark follows from them
  const bold = t => { const p = String(t).split('**'), s = h('span'); p.forEach((w, i) => { if (w) s.appendChild(i % 2 ? h('b', null, [w]) : document.createTextNode(w)); }); return s; };
  const markOf = x => { const n = x.s.length, m = (x.ms || []).length; return !m || x.any && n - m >= x.any ? 'got' : m >= n ? 'missed' : 'partly'; };
  const sayMiss = x => { const n = x.s.length, m = (x.ms || []).length; return x.any ? (!m || n - m >= x.any ? 'I had ' + x.any : m >= n ? 'I missed them all' : 'I had only ' + (n - m)) : m ? 'I missed ' + (m === n ? (n === 1 ? 'it' : 'all ' + n) : m) : 'I had ' + (n === 1 ? 'it' : n === 2 ? 'both' : 'them all'); };
  function shortAnswer(x) {
    const f = h('div', { cls: 'fb plain' }, [h('div', { cls: 'fbt' }, ['Write this']), h('div', { cls: 'wt' }, [x.any ? 'Any ' + x.any + ' of these. Tap what you missed.' : 'One line, one mark. Tap what you missed.'])]), box = h('div', { cls: 'sqps' });
    x.s.forEach((t, j) => { const b = h('button', { type: 'button', cls: 'sqp', role: 'checkbox', 'aria-checked': String((x.ms || []).includes(j)), on: { click: () => { restored = false; const m = new Set(x.ms || []); m.has(j) ? m.delete(j) : m.add(j); x.ms = [...m]; b.setAttribute('aria-checked', String(m.has(j))); if (x.rate) { x.rate = markOf(x); report(x); } const n = root.querySelector('#sayn'); if (n) n.textContent = sayMiss(x) + n.dataset.t; save(); } } }, [h('i', { 'aria-hidden': 'true' }), bold(t)]); box.appendChild(b); });
    f.appendChild(box); if (x.cf) f.appendChild(h('p', { cls: 'wcf' }, [x.cf]));
    const d = h('details', { cls: 'sqd' }, [h('summary', null, ['More: why, and what else counts'])]); if (x.also) d.appendChild(h('p', null, [h('b', null, ['Also accepted: ']), x.also])); answerInto(d, window.GNTGift ? GNTGift.full(x.id, x.b) : x.b); f.appendChild(d);
    const ga = window.GNTGift && GNTGift.node(x.id); if (ga) f.appendChild(ga); const nl = notesLink(x); if (nl) f.appendChild(nl); return f;
  }
  function rateButtons(x) {
    const rr = h('div', { cls: 'rbtns' });
    [['got', '✓ Got it'], ['partly', '~ Partly'], ['missed', '✕ Missed']].forEach(([k, lab]) => rr.appendChild(btn(lab, () => rate(x, k), { cls: 'r-' + k + (x.rate === k ? ' on' : '') })));
    return rr;
  }

  function drawRun() {
    const n = st.items.length, x = st.items[st.i];
    const done = st.items.filter(answered).length, sc = st.items.filter(right).length;
    if (restored) root.appendChild(h('div', { cls: 'resume' }, [h('span', null, [brought ? '👋 ' + (brought === 1 ? 'One answer' : brought + ' answers') + ' from your widget or Claude ' + (brought === 1 ? 'is' : 'are') + ' in. You go on from there.' : '👋 Welcome back. You’re where you left off.']), btn('Start over', () => { forget(); restored = false; init(D.mcq, D.cards, false, Date.now()); }, { cls: 'link' })]));

    // top bar: mode, counter (opens the question map), score
    root.appendChild(h('div', { cls: 'qbar' }, [
      h('span', { cls: 'qmode' }, [D.title]),
      btn((st.i + 1) + ' / ' + n + (st.grid ? '  ▴' : '  ▾'), () => { st.grid = !st.grid; draw(false); }, { cls: 'counter', 'aria-label': 'Show all questions' }),
      h('span', { cls: 'score' }, ['✓ ' + sc])
    ]));
    root.appendChild(h('div', { cls: 'prog' }, [h('div', { style: 'width:' + Math.round(100 * done / Math.max(n, 1)) + '%' })]));

    const wq = !!(window.GNTWide && GNTWide.is()); root.classList.toggle('wq', wq);   // wide screen: the question map stays open on the side
    if (st.grid || wq) {
      const g = h('div', { cls: 'grid' });
      st.items.forEach((q, k) => {
        let c = 'dot';
        if (answered(q)) c += right(q) ? ' ok' : (q.rate === 'partly' ? ' part' : ' bad');
        if (q.k === 'card') c += ' w';
        if (k === st.i) c += ' cur';
        const fl = q.k === 'mcq' && flagged(q); if (fl) c += ' flg';
        g.appendChild(btn(String(k + 1), () => go(k), { cls: c, 'aria-label': 'Question ' + (k + 1) + (answered(q) ? right(q) ? ', right' : q.rate === 'partly' ? ', partly' : ', wrong' : ', not answered') + (fl ? ', flagged' : '') }));
      });
      const has = f => st.items.some(f), key = (cls, t) => [h('span', { cls: 'dot sm ' + cls }), t];
      root.appendChild(h('div', { cls: 'gridbox' }, [g, h('div', { cls: 'legend' }, [].concat(key('ok', ' right '), key('bad', ' wrong '), has(q => q.rate === 'partly') ? key('part', ' partly ') : [], key('', ' not yet '), has(q => q.k === 'mcq' && flagged(q)) ? key('flg', ' flagged') : [])),
        done && done < n ? btn('Stop here and see my result', () => { st.phase = 'summary'; st.grid = false; draw(true); }, { cls: 'wide stopb' }) : null]));
    }

    const c = h('div', { cls: 'qcard' });
    const tg = tags(x); if (tg) c.appendChild(tg);
    c.appendChild(h('div', { cls: 'stem' }, [x.q])); { const f = GNTFig.el(x.id); if (f) c.appendChild(f); }

    if (x.k === 'mcq') {
      const ol = h('div', { cls: 'opts' });
      x.o.forEach((o, k) => {
        if (x.done) { ol.appendChild(answeredOption(x, o, k)); return; }
        ol.appendChild(btn('', () => answer(x, k), { cls: 'opt', html: '<span class="ltr">' + GNTOpt.tag(x, k) + '</span><span class="otx"></span>' }));
        ol.lastChild.querySelector('.otx').textContent = GNTOpt.text(x, k);
      });
      c.appendChild(ol);
      if (hooks.onFlag && !x.done) c.appendChild(btn(flagged(x) ? '🚩 Flagged (tap to unflag)' : '⚐ Flag · come back to it', () => toggleFlag(x), { cls: 'flagbtn' + (flagged(x) ? ' on' : '') }));
      if (x.done) {
        const ok = isOk(x, x.pick);
        // an Unsure question (flagged) or one in My mistakes, answered right: was it known, or a lucky pick?
        // Nothing leaves the person's lists without a tap on "Yes, I knew it".
        // (a question flagged during this quiz isn't asked: flagging it already said "not sure")
        const un = x.uns && (flagged(x) || x.sure === 'yes');
        if ((un || x.mis) && ok && hooks.onSure) {
          const sb = h('div', { cls: 'surebox' + (x.sure ? ' done' : '') });
          // a mistake: "Were you sure this time?"; only flagged (could be unsure, tricky, a good question): "Done with this one?"
          const what = x.mis && un ? 'My mistakes and Flagged' : 'My mistakes';
          if (!x.sure) {
            sb.appendChild(h('div', { cls: 'sh' }, [x.mis ? 'Right ✓  Were you sure this time?' : 'Right ✓  Done with this one?']));
            sb.appendChild(h('div', { cls: 'sbb' }, x.mis ? [
              btn('', () => { x.sure = 'yes'; x.flag = false; hooks.onSure(x, true); draw(false); }, { cls: 'sy', html: 'Yes, I knew it<span>take it off ' + (un ? 'both lists' : 'My mistakes') + '</span>' }),
              btn('', () => { x.sure = 'no'; hooks.onSure(x, false); draw(false); }, { cls: 'sn', html: 'Not really<span>keep practising it</span>' })] : [
              btn('', () => { x.sure = 'yes'; x.flag = false; hooks.onSure(x, true); draw(false); }, { cls: 'sy', html: 'Unflag it<span>I’ve got it</span>' }),
              btn('', () => { x.sure = 'no'; hooks.onSure(x, false); draw(false); }, { cls: 'sn', html: 'Keep it flagged<span>show me again</span>' })]));
          } else sb.appendChild(h('div', { cls: 'sh' }, [x.sure === 'yes' ? (x.mis ? '✓ Taken off ' + what + '.' : '✓ Unflagged.') : (x.mis ? '🔁 Kept in ' + what + '. It will come back.' : '🚩 Still flagged. It will come back.')]));
          c.appendChild(sb);
        }
        const nl = notesLink(x); if (nl) c.appendChild(nl);
        if (hooks.onFlag) c.appendChild(btn(flagged(x) ? '🚩 Flagged (tap to unflag)' : '⚐ Flag · come back to it', () => toggleFlag(x), { cls: 'flagbtn' + (flagged(x) ? ' on' : '') }));
      }
    } else {
      if (!x.shown) {
        c.appendChild(h('div', { cls: 'muted', style: 'margin-top:4px' }, [(x.s ? (x.any || x.s.length) + ' point' + ((x.any || x.s.length) === 1 ? '' : 's') + ' wanted. ' : '') + 'Say it out loud or jot it down, then check.']));
        c.appendChild(btn(x.s ? 'Show the answer' : 'Show model answer', () => { x.shown = true; draw(false); if (window.GNTMove) GNTMove.open([root.querySelector('.fb.plain')], 280); }, { cls: 'primary wide', style: 'margin-top:14px' }));
      } else if (x.s) c.appendChild(shortAnswer(x));
      else {
        const fb = h('div', { cls: 'fb plain' }, [h('div', { cls: 'fbt' }, [window.GNTGift && GNTGift.has(x.id) ? 'Full-mark answer' : 'Model answer'])]);
        answerInto(fb, window.GNTGift ? GNTGift.full(x.id, x.b) : x.b); { const ga = window.GNTGift && GNTGift.node(x.id); if (ga) fb.appendChild(ga); }
        const nl = notesLink(x); if (nl) fb.appendChild(nl);
        c.appendChild(fb);
        if (x.rate) c.appendChild(h('div', { cls: 'rate' }, [h('div', { cls: 'muted' }, ['How did you do?']), rateButtons(x)]));
        else c.appendChild(btn('Skip without rating ›', next, { cls: 'link norate' }));
      }
    }
    // swipe left/right on the card to move
    let sx = 0, sy = 0, sw = true;
    c.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; /* no question change when the finger starts on a table or anything that scrolls sideways */ let el = e.target; sw = true; while (el && el !== c) { if (el.classList && el.classList.contains('tblwrap') || el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflowX !== 'visible') { sw = false; break; } el = el.parentElement; } }, { passive: true });
    c.addEventListener('touchend', e => { if (!sw) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.abs(dx) > 70 && Math.abs(dy) < 50) { restored = false; dx < 0 ? next() : back(); } }, { passive: true });
    root.appendChild(c);

    const last = st.i === n - 1, isDone = answered(x);
    const bk = btn('‹ Back', back, { cls: 'navb' }); bk.disabled = st.i === 0;
    if (x.k === 'card' && x.shown && x.s) {   // the short answer: one button says how it went and goes on
      const t = last ? ' · Finish' : ' · Next', b = btn('', () => rate(x, markOf(x)), { cls: 'navb primary', id: 'sayn', 'data-t': t }); b.textContent = sayMiss(x) + t; root.appendChild(h('div', { cls: 'nav' }, [bk, b])); return;
    }
    if (x.k === 'card' && x.shown && !x.rate) {   // the model answer is open: the bar holds the rating, so there is nothing to scroll to
      bk.textContent = '‹'; bk.setAttribute('aria-label', 'Back');
      root.appendChild(h('div', { cls: 'nav ratenav', role: 'group', 'aria-label': 'How did you do?' }, [bk, rateButtons(x)])); return;
    }
    root.appendChild(h('div', { cls: 'nav' }, [bk,
      btn(last ? 'Finish ✓' : (isDone ? 'Next ›' : 'Skip ›'), next, { cls: 'navb ' + (isDone || last ? 'primary' : 'ghost') })]));
  }

  function ring(p) {
    const r = 46, cfs = 2 * Math.PI * r, off = cfs * (1 - p / 100);
    return h('div', { cls: 'ring', html: '<svg viewBox="0 0 110 110" width="128" height="128"><circle cx="55" cy="55" r="' + r + '" fill="none" stroke="var(--track)" stroke-width="10"/><circle cx="55" cy="55" r="' + r + '" fill="none" stroke="var(--accent)" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + cfs.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '" transform="rotate(-90 55 55)"/></svg><div class="rv">' + p + '%</div>' });
  }
  function drawSummary() {
    const its = st.items, mcq = its.filter(q => q.k === 'mcq'), cards = its.filter(q => q.k === 'card');
    const am = mcq.filter(q => q.done), sc = am.filter(right).length;
    const skipped = its.map((q, k) => [q, k]).filter(([q]) => !answered(q));
    const wrongs = its.map((q, k) => [q, k]).filter(([q]) => answered(q) && !right(q));
    const base = am.length + cards.filter(c => c.rate).length;
    const pct = base ? Math.round(100 * its.filter(right).length / base) : 0;
    // fw / fr: only what was not reported before (a mistake cleared in the meantime must not come back)
    const now = its.filter(answered), F = r => now.filter(q => (right(q) ? 'r' : 'w') === r && q.rep !== r).map(q => q.id), fw = F('w'), fr = F('r');
    if (hooks.onFinish) hooks.onFinish(wrongs.map(([q]) => q.id), its.filter(right).map(q => q.id), { pct, answered: base, complete: !skipped.length, retry: st.retry, fw, fr });
    now.forEach(q => { q.rep = right(q) ? 'r' : 'w'; });

    const flags = its.map((q, k) => [q, k]).filter(([q]) => q.k === 'mcq' && flagged(q));
    const msg = !base ? 'You skipped everything. Give a few a try!' : pct >= 85 ? 'Excellent. You know this well.' : pct >= 60 ? 'Good work. Go over the ones you missed.' : 'Keep going. The explanations and notes will help.';
    root.appendChild(h('div', { cls: 'sum' }, [
      h('div', { cls: 'sumt' }, [D.title + (skipped.length ? ' · ' + (its.length - skipped.length) + ' of ' + its.length + ' done' : ' · finished')]),
      ring(pct),
      h('div', { cls: 'summsg' }, [msg]),
      h('div', { cls: 'mets' }, [
        mcq.length ? h('div', { cls: 'met' }, [h('b', null, [sc + ' / ' + am.length]), h('span', null, ['MCQs right'])]) : null,
        cards.some(c => c.rate) ? h('div', { cls: 'met' }, [h('b', null, [cards.filter(c => c.rate === 'got').length + ' / ' + cards.filter(c => c.rate).length]), h('span', null, ['SAQs: got it'])]) : null,
        skipped.length ? h('div', { cls: 'met' }, [h('b', null, [String(skipped.length)]), h('span', null, ['Not answered'])]) : null,
        flags.length ? h('div', { cls: 'met' }, [h('b', null, [String(flags.length)]), h('span', null, ['🚩 Flagged'])]) : null
      ]),
      skipped.length && base && !st.retry ? h('div', { cls: 'kept' }, ['Your place is kept. You can carry on now or another day.']) : null
    ]));

    const r = h('div', { cls: 'sumbtns' });
    if (wrongs.length) r.appendChild(btn('🔁 Redo my mistakes (' + wrongs.length + ')', () => {
      init(wrongs.filter(([q]) => q.k === 'mcq').map(([q]) => { const o = Object.assign({}, q); delete o.pick; delete o.done; delete o.rep; if (hooks.onAnswer) { o.mis = 1; delete o.sure; if (flagged(q)) o.uns = 1; } return o; }),
        wrongs.filter(([q]) => q.k === 'card').map(([q]) => { const o = Object.assign({}, q); delete o.shown; delete o.rate; delete o.rep; return o; }), true);
    }, { cls: 'primary wide' }));
    if (skipped.length) r.appendChild(btn(skipped.length === 1 ? 'Answer the last one' : 'Carry on with the other ' + skipped.length, () => { st.phase = 'run'; go(skipped[0][1]); }, { cls: 'wide' }));
    if (hooks.onNext) { const nb = btn('Next set ›', () => hooks.onNext(), { cls: (wrongs.length ? '' : 'primary ') + 'wide' }); r.appendChild(nb);
      if (hooks.nextLabel) Promise.resolve(hooks.nextLabel()).then(t => { if (t) nb.textContent = t; }).catch(() => { }); }
    r.appendChild(btn(hooks.backLabel || 'Back to the lecture', () => { if (hooks.onBack) hooks.onBack(); }, { cls: 'wide ghost' }));
    root.appendChild(r);

    // the questions to look at again, each with its right answer (and the person's own), so going over them needs no tap
    const list = (title, qs) => {
      if (!qs.length) return;
      root.appendChild(h('div', { cls: 'revh' }, [title]));
      root.appendChild(h('div', { cls: 'revlist' }, qs.map(([q, k]) => btn('', () => { st.phase = 'run'; go(k); }, { cls: 'revi' })).map((b, j) => {
        const [q, k] = qs[j], bad = answered(q) && !right(q);
        b.append(h('span', { cls: 'rn' + (bad ? '' : ' fl') }, [String(k + 1)]), h('span', { cls: 'rt' }, [q.q.length > 120 ? q.q.slice(0, 120) + '…' : q.q].concat(q.k === 'card'
          ? [h('span', { cls: q.rate === 'partly' ? 'rp' : 'rx' }, [q.rate === 'partly' ? '~ Partly' : '✕ Missed'])]
          : q.done ? [h('span', { cls: 'ra' }, ['✓ ' + (q.acc || [q.a]).map(i => GNTOpt.text(q, i, 1)).join(' / ')]), bad ? h('span', { cls: 'rx' }, ['✕ You chose ' + GNTOpt.text(q, q.pick, 1)]) : null] : [h('span', { cls: 'rp' }, ['Not answered yet'])]).filter(Boolean)), h('span', { cls: 'chev' }, ['›']));
        return b;
      })));
    };
    list('To go over again · saved in My mistakes', wrongs);
    list('🚩 Flagged in this quiz', flags.filter(([q]) => !(answered(q) && !right(q))));
    // a finished quiz is cleared; one stopped half way keeps its answers and its place
    if (st.retry) return;
    if (!skipped.length || !base) { forget(); return; }
    const phase = st.phase, i = st.i; st.phase = 'run'; st.i = skipped[0][1]; save(); st.phase = phase; st.i = i;
  }

  // keys: A-D or 1-4 pick an option; Space/Enter shows a written question's answer, or goes on once answered; arrows move
  document.onkeydown = e => {
    if (!st || st.phase !== 'run' || !root.isConnected || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
    const x = st.items[st.i], k = e.key.toLowerCase();
    const own = (k === ' ' || k === 'enter') && e.target.closest && e.target.closest('button,a,summary'); if (own) return;   // on a button, these keys press that button
    const idx = x.k === 'mcq' ? GNTOpt.at(x, k) : -1;
    if (k === 'f' && x.k === 'mcq' && hooks.onFlag && x.o.length < 6) { e.preventDefault(); toggleFlag(x); }   // F flags (unless F is an option)
    else if (x.k === 'mcq' && k.length === 1 && idx >= 0 && idx < x.o.length && !x.done) { e.preventDefault(); answer(x, idx); }
    else if (x.k !== 'mcq' && x.shown && /^[1-3]$/.test(k)) { e.preventDefault(); rate(x, ['got', 'partly', 'missed'][+k - 1]); }   // 1, 2, 3 rate a written answer
    else if (x.k !== 'mcq' && !x.shown && (k === ' ' || k === 'enter')) { e.preventDefault(); x.shown = true; draw(false); }
    else if (k === 'arrowright' || ((k === 'enter' || k === ' ') && answered(x))) { e.preventDefault(); restored = false; next(); }
    else if (k === 'arrowleft') { restored = false; back(); }
  };
  init(D.mcq, D.cards, false);
};
