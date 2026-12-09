/* GNT Prep quiz engine: a copy of gnt-quiz/quiz.js (commit f8b6355), adapted for the public site.
   Changes from the original: tap an option to answer (instant feedback), options shuffled each attempt,
   Gift tag shown on the question, Notes link after each answer, no sending to the coach,
   mistakes kept on this phone for "My mistakes". */
window.runQuiz = function (D, root, hooks) {
  hooks = hooks || {};
  const L = "ABCDEFGH";
  const OK = ['--border-success', '--bg-success', '--text-success'], BAD = ['--border-danger', '--bg-danger', '--text-danger'];
  function paint(b, v) { if (!v) return; b.style.setProperty('border', '1.5px solid var(' + v[0] + ')', 'important'); b.style.setProperty('background', 'var(' + v[1] + ')', 'important'); b.style.setProperty('color', 'var(' + v[2] + ')', 'important'); }
  let st, restored = false;
  const KEY = 'gntp_run_' + D.slug + '_' + D.mode;
  function save() { if (!st || st.retry || st.phase === 'summary') return; try { localStorage.setItem(KEY, JSON.stringify({ v: 2, at: Date.now(), el: Date.now() - st.t0, s: st })); } catch (e) { } }
  function load() { try { const r = JSON.parse(localStorage.getItem(KEY) || 'null'); if (!r || r.v !== 2 || Date.now() - r.at > 14 * 864e5) return null; return r; } catch (e) { return null; } }
  function forget() { try { localStorage.removeItem(KEY); } catch (e) { } }
  function shuffled(x) {
    const idx = x.o.map((_, k) => k);
    for (let k = idx.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [idx[k], idx[j]] = [idx[j], idx[k]]; }
    return Object.assign({}, x, { o: idx.map(k => x.o[k]), a: idx.indexOf(x.a) });
  }
  function init(mcq, cards, retry) {
    st = { retry: !!retry, mcq: mcq.map(x => Object.assign(shuffled(x), { pick: null, done: false })), cards: cards.map(x => Object.assign({}, x, { shown: false, rate: null })), i: 0, phase: mcq.length ? 'mcq' : 'cards', ci: 0, t0: Date.now() };
    if (!retry) {
      const r = load();
      const ids = s => s.mcq.map(q => q.id).concat(s.cards.map(c => c.id)).join(',');
      if (r && r.s && r.s.mcq && ids(r.s) === ids(st)) { st = r.s; st.retry = false; st.t0 = Date.now() - (r.el || 0); restored = st.phase !== 'summary' && (st.i > 0 || st.ci > 0 || st.mcq.some(q => q.pick !== null) || st.cards.some(c => c.rate)); }
    }
    draw();
  }
  function h(tag, attrs, kids) { const e = document.createElement(tag); if (attrs) for (const k in attrs) { if (k === 'on') for (const ev in attrs.on) e.addEventListener(ev, attrs.on[ev]); else if (k === 'style') e.style.cssText = attrs.style; else if (k === 'cls') e.className = attrs.cls; else e.setAttribute(k, attrs[k]); } (kids || []).forEach(c => { if (c == null) return; e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); }); return e; }
  function btn(label, fn, extra) { return h('button', Object.assign({ type: 'button', on: { click: function (ev) { restored = false; fn(ev); } } }, extra || {}), [label]); }
  function draw() {
    root.innerHTML = '';
    if (restored) root.appendChild(h('div', { cls: 'row', style: 'margin:0 0 8px' }, [h('span', { cls: 'muted' }, ['Picked up where you left off.']), btn('Start over', () => { forget(); restored = false; init(D.mcq, D.cards, false); }, { style: 'margin-left:auto' })]));
    if (st.phase === 'mcq') drawMcq(); else if (st.phase === 'cards') drawCard(); else drawSummary();
    save(); window.scrollTo(0, 0);
  }
  function head(left, right) { return h('div', { cls: 'bar' }, [h('span', { style: 'font-weight:600;color:var(--text-primary)' }, [D.title]), h('span', null, [left]), h('span', { style: 'margin-left:auto' }, [right || ''])]); }
  function progress(k, n) { return h('div', { cls: 'prog' }, [h('div', { style: 'width:' + Math.round(100 * k / Math.max(n, 1)) + '%' })]); }
  function tags(x) {
    const r = h('div', { cls: 'row', style: 'margin:0 0 8px' });
    if (x.gift) r.appendChild(h('span', { cls: 'tag gift' }, ['GIFT ×' + x.gift.n + (x.gift.where ? ' · ' + x.gift.where : '')]));
    if (x.giftonly) r.appendChild(h('span', { cls: 'tag' }, ['Gift only · not in this year’s lectures']));
    if (x.own) r.appendChild(h('span', { cls: 'tag' }, ['The doctor’s own question']));
    return r.childNodes.length ? r : null;
  }
  function notesLink(x) {
    if (!D.notes || !x.n || /not covered/i.test(x.n)) return x.n && /not covered/i.test(x.n) ? h('div', { cls: 'muted', style: 'margin-top:8px' }, ['Not in this year’s notes.']) : null;
    return h('a', { cls: 'notes', href: D.notes, target: '_blank', rel: 'noopener' }, ['📖 Notes: ' + x.n]);
  }
  function drawMcq() {
    const x = st.mcq[st.i], n = st.mcq.length;
    root.appendChild(head('Question ' + (st.i + 1) + ' of ' + n, score() + ' correct'));
    root.appendChild(progress(st.i + (x.done ? 1 : 0), n));
    const c = h('div', { cls: 'card' });
    const tg = tags(x); if (tg) c.appendChild(tg);
    c.appendChild(h('div', { cls: 'stem' }, [x.q]));
    x.o.forEach((o, k) => {
      let v = null; if (x.done) { if (k === x.a) v = OK; else if (k === x.pick) v = BAD; }
      const b = btn(L[k] + '.  ' + o, () => { if (x.done) return; x.pick = k; x.done = true; draw(); }, { cls: 'opt' }); paint(b, v); c.appendChild(b);
    });
    if (x.done) {
      const ok = x.pick === x.a;
      c.appendChild(h('div', { style: 'margin-top:12px;font-weight:600;color:' + (ok ? 'var(--text-success)' : 'var(--text-danger)') }, [ok ? 'Correct.' : 'Not quite. The answer is ' + L[x.a] + '.']));
      if (x.keydiff) c.appendChild(h('div', { cls: 'muted', style: 'margin-top:4px' }, ['The Gift’s answer key differs; this answer follows this year’s lecture.']));
      c.appendChild(h('div', { style: 'margin-top:6px' }, [x.e]));
      const nl = notesLink(x); if (nl) c.appendChild(nl);
    }
    root.appendChild(c);
    if (x.done) root.appendChild(h('div', { cls: 'row' }, [btn(st.i < n - 1 ? 'Next question' : 'Finish', next, { cls: 'primary', style: 'margin-left:auto' })]));
  }
  function next() { if (st.i < st.mcq.length - 1) { st.i++; draw(); } else { st.phase = st.cards.length ? 'cards' : 'summary'; draw(); } }
  function score() { return st.mcq.filter(q => q.done && q.pick === q.a).length; }
  function drawCard() {
    const x = st.cards[st.ci], n = st.cards.length;
    root.appendChild(head('Written question ' + (st.ci + 1) + ' of ' + n, st.cards.filter(c => c.rate === 'got').length + ' got'));
    root.appendChild(progress(st.ci, n));
    const c = h('div', { cls: 'card', style: 'min-height:140px' });
    const tg = tags(x); if (tg) c.appendChild(tg);
    c.appendChild(h('div', { cls: 'stem' }, [x.q]));
    if (!x.shown) { c.appendChild(h('div', { cls: 'muted', style: 'margin-top:10px' }, ['Answer in your head or out loud, then show the model answer.'])); c.appendChild(h('div', { cls: 'row' }, [btn('Show model answer', () => { x.shown = true; draw(); }, { cls: 'primary' })])); }
    else {
      const ul = h('ul', { style: 'margin:10px 0 0;padding-left:20px' }); x.b.forEach(p => ul.appendChild(h('li', null, [p]))); c.appendChild(ul);
      const nl = notesLink(x); if (nl) c.appendChild(nl);
      const r = h('div', { cls: 'row' }, [h('span', { cls: 'muted' }, ['How did you do?'])]);
      [['got', 'Got it'], ['partly', 'Partly'], ['missed', 'Missed']].forEach(([k, lab]) => r.appendChild(btn(lab, () => { x.rate = k; if (st.ci < n - 1) st.ci++; else st.phase = 'summary'; draw(); })));
      c.appendChild(r);
    }
    root.appendChild(c);
  }
  function metrics(arr) { const g = h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:12px;margin:8px 0 12px' }); arr.forEach(([l, v]) => g.appendChild(h('div', { cls: 'met' }, [h('div', { cls: 'muted' }, [l]), h('div', { style: 'font-size:22px;font-weight:600' }, [v])]))); return g; }
  function drawSummary() {
    if (!st.used) st.used = Math.round((Date.now() - st.t0) / 1000);
    if (!st.logged && hooks.onFinish) {
      st.logged = true;
      hooks.onFinish(st.mcq.filter(q => q.done && q.pick !== q.a).map(q => q.id).concat(st.cards.filter(c => c.rate && c.rate !== 'got').map(c => c.id)),
        st.mcq.filter(q => q.done && q.pick === q.a).map(q => q.id).concat(st.cards.filter(c => c.rate === 'got').map(c => c.id)));
    }
    const n = st.mcq.length, sc = score();
    root.appendChild(head('Finished', ''));
    const ms = []; if (n) { ms.push(['Score', sc + ' / ' + n]); ms.push(['Percent', Math.round(100 * sc / n) + '%']); }
    if (st.cards.length) ms.push(['Written: got', st.cards.filter(c => c.rate === 'got').length + ' / ' + st.cards.length]);
    root.appendChild(metrics(ms));
    const weak = st.mcq.filter(q => q.pick !== q.a), wc = st.cards.filter(c => c.rate && c.rate !== 'got');
    if (weak.length || wc.length) {
      const ul = h('ul', { style: 'margin:4px 0;padding-left:20px;font-size:14px' });
      weak.forEach(q => ul.appendChild(h('li', null, [q.q.length > 110 ? q.q.slice(0, 110) + '…' : q.q])));
      wc.forEach(c => ul.appendChild(h('li', null, [(c.q.length > 110 ? c.q.slice(0, 110) + '…' : c.q) + ' (' + c.rate + ')'])));
      root.appendChild(h('div', { cls: 'muted', style: 'margin-top:8px' }, ['To review (saved to "My mistakes" on this phone)'])); root.appendChild(ul);
    }
    const r = h('div', { cls: 'row' });
    if (weak.length || wc.length) r.appendChild(btn('Redo these now', () => { init(weak.map(q => { const o = Object.assign({}, q); delete o.pick; delete o.done; return o; }), wc.map(c => { const o = Object.assign({}, c); delete o.shown; delete o.rate; return o; }), true); }, { cls: 'primary' }));
    r.appendChild(btn('Back to the lecture', () => { forget(); if (hooks.onBack) hooks.onBack(); }, { style: 'margin-left:auto' }));
    root.appendChild(r);
    forget();
  }
  document.onkeydown = e => { if (!st || st.phase !== 'mcq') return; const x = st.mcq[st.i], k = e.key.toLowerCase(), idx = L.toLowerCase().indexOf(k); if (idx >= 0 && idx < x.o.length && !x.done) { x.pick = idx; x.done = true; draw(); } else if (k === 'enter' && x.done) next(); };
  init(D.mcq, D.cards, false);
};
