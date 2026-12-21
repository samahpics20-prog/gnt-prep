/* GNT Prep quiz engine: based on gnt-quiz/quiz.js (commit f8b6355), adapted for the public site.
   Tap an option to answer (instant feedback), options shuffled each attempt, Gift tag on the question,
   explanation + Notes link after each answer, Back / Next / jump between questions, swipe on phones,
   progress kept on this phone, mistakes saved for "My mistakes". */
window.runQuiz = function (D, root, hooks) {
  hooks = hooks || {};
  const L = "ABCDEFGH";
  const KEY = 'gntp_run_' + D.slug + '_' + D.mode;
  let st, restored = false;

  function save() {
    if (!st || st.retry || st.phase === 'summary') return;
    try { localStorage.setItem(KEY, JSON.stringify({ v: 3, at: Date.now(), el: Date.now() - st.t0, lecture: D.lecture, title: D.title, slug: D.slug, m: D.mode, pos: st.i, total: st.items.length, s: st })); } catch (e) { }
  }
  function load() { try { const r = JSON.parse(localStorage.getItem(KEY) || 'null'); if (!r || r.v !== 3 || Date.now() - r.at > 14 * 864e5) return null; return r; } catch (e) { return null; } }
  function forget() { try { localStorage.removeItem(KEY); } catch (e) { } }
  function shuffled(x) {
    const idx = x.o.map((_, k) => k);
    for (let k = idx.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [idx[k], idx[j]] = [idx[j], idx[k]]; }
    return Object.assign({}, x, { o: idx.map(k => x.o[k]), a: idx.indexOf(x.a) }, x.acc ? { acc: x.acc.map(k => idx.indexOf(k)) } : {});
  }
  // a question can accept more than one answer (acc: the accepted option numbers); otherwise only a
  const isOk = (x, k) => x.acc ? x.acc.indexOf(k) >= 0 : k === x.a;
  const answerText = x => x.acc ? x.acc.map(k => L[k]).join(' or ') : L[x.a];
  function whyNot(x) { // "Why not the others": one line per wrong option, matched by option text (options are shuffled)
    if (!x.w) return null;
    const rows = [];
    x.o.forEach((o, k) => { if (!isOk(x, k) && x.w[o]) rows.push(h('div', { cls: 'wn' }, [h('b', null, ['✗ ' + L[k] + ' ']), x.w[o]])); });
    return rows.length ? h('div', { cls: 'whyn' }, [h('div', { cls: 'whyh' }, ['Why not the others'])].concat(rows)) : null;
  }
  function init(mcq, cards, retry) {
    const items = mcq.map(x => Object.assign(shuffled(x), { k: 'mcq', pick: null, done: false }))
      .concat(cards.map(x => Object.assign({}, x, { k: 'card', shown: false, rate: null })));
    st = { retry: !!retry, items, i: 0, phase: 'run', grid: false, t0: Date.now() };
    if (!retry) {
      const r = load(), ids = s => s.items.map(q => q.id).join(',');
      if (r && r.s && r.s.items && ids(r.s) === ids(st)) {
        st = r.s; st.retry = false; st.grid = false; st.t0 = Date.now() - (r.el || 0);
        // keep the saved answers, but always show the latest question content (fixes and format updates)
        const fresh = {}; mcq.concat(cards).forEach(x => { fresh[x.id] = x; });
        st.items.forEach(x => { const f = fresh[x.id]; if (!f) return;
          ['q', 'n', 'e', 'w', 'gift', 'giftonly', 'own', 'keydiff'].forEach(k => { if (k in f) x[k] = f[k]; });
          if (x.k === 'card') x.b = f.b; });
        restored = st.phase === 'run' && (st.i > 0 || st.items.some(answered));
      }
    }
    draw(true);
  }
  const answered = x => x.k === 'mcq' ? x.done : !!x.rate;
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
    root.innerHTML = ''; root.classList.remove('wq');
    if (st.phase === 'run') drawRun(); else drawSummary();
    save();
    if (nav) window.scrollTo(0, 0); else window.scrollTo(0, y);
  }
  function go(k) { if (k < 0 || k >= st.items.length) return; st.i = k; st.grid = false; draw(true); }
  function next() { if (st.i < st.items.length - 1) go(st.i + 1); else { st.phase = 'summary'; st.grid = false; draw(true); } }
  function back() { go(st.i - 1); }

  // the flag (same as the mock's): an MCQ the person isn't sure of goes to Unsure until they say they knew it.
  // x.uns = it was already flagged when this quiz started; x.flag = flagged now (saved at once through hooks.onFlag)
  function flagged(x) { return x.flag === undefined ? !!x.uns : !!x.flag; }
  function toggleFlag(x) { if (x.k !== 'mcq' || !hooks.onFlag) return; x.flag = !flagged(x); hooks.onFlag(x, x.flag); draw(false); }
  function tags(x) {
    const r = h('div', { cls: 'chips' });
    if (x.lec) r.appendChild(h('span', { cls: 'chip' }, [x.lec]));
    if (x.k === 'card') r.appendChild(h('span', { cls: 'chip' }, ['✍️ Written question']));
    if (x.gift) r.appendChild(h('span', { cls: 'chip gift' }, ['🎁 GIFT ×' + x.gift.n + (x.gift.where ? ' · ' + x.gift.where : '')]));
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

  function drawRun() {
    const n = st.items.length, x = st.items[st.i];
    const done = st.items.filter(answered).length, sc = st.items.filter(right).length;
    if (restored) root.appendChild(h('div', { cls: 'resume' }, [h('span', null, ['👋 Welcome back. You’re where you left off.']), btn('Start over', () => { forget(); restored = false; init(D.mcq, D.cards, false); }, { cls: 'link' })]));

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
        g.appendChild(btn(String(k + 1), () => go(k), { cls: c }));
      });
      root.appendChild(h('div', { cls: 'gridbox' }, [g, h('div', { cls: 'legend' }, [h('span', { cls: 'dot ok sm' }), ' right ', h('span', { cls: 'dot bad sm' }), ' wrong ', h('span', { cls: 'dot sm' }), ' not yet ', h('span', { cls: 'dot w sm' }), ' written'])]));
    }

    const c = h('div', { cls: 'qcard' });
    const tg = tags(x); if (tg) c.appendChild(tg);
    c.appendChild(h('div', { cls: 'stem' }, [x.q]));

    if (x.k === 'mcq') {
      const ol = h('div', { cls: 'opts' });
      x.o.forEach((o, k) => {
        let cls = 'opt';
        if (x.done) cls += isOk(x, k) ? ' ok' : (k === x.pick ? ' bad' : ' dim');
        ol.appendChild(btn('', () => { if (x.done) return; x.pick = k; x.done = true; draw(false); setTimeout(() => { const f = root.querySelector('.fb'); if (f && f.getBoundingClientRect().bottom > window.innerHeight - 90) f.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 30); },
          { cls, html: '<span class="ltr">' + (x.done && isOk(x, k) ? '✓' : x.done && k === x.pick ? '✕' : L[k]) + '</span><span class="otx"></span>' }));
        ol.lastChild.querySelector('.otx').textContent = o;
      });
      c.appendChild(ol);
      if (hooks.onFlag) c.appendChild(btn(flagged(x) ? '🚩 Flagged (tap to unflag)' : '⚐ Flag · come back to it', () => toggleFlag(x), { cls: 'flagbtn' + (flagged(x) ? ' on' : '') }));
      if (x.done) {
        const ok = isOk(x, x.pick);
        const fb = h('div', { cls: 'fb ' + (ok ? 'ok' : 'bad') }, [h('div', { cls: 'fbt' }, [ok ? '🎉 Correct!' : 'Not quite. The answer is ' + answerText(x) + '.'])]);
        if (x.keydiff) fb.appendChild(h('div', { cls: 'muted', style: 'margin:2px 0 6px' }, ['The Gift’s answer key differs; this answer follows this year’s lecture.']));
        fb.appendChild(h('div', { cls: 'exp' }, [x.e]));
        const wn = whyNot(x); if (wn) fb.appendChild(wn);
        const nl = notesLink(x); if (nl) fb.appendChild(nl);
        c.appendChild(fb);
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
      }
    } else {
      if (!x.shown) {
        c.appendChild(h('div', { cls: 'muted', style: 'margin-top:4px' }, ['Answer it in your head or out loud, then check the model answer.']));
        c.appendChild(btn('Show model answer', () => { x.shown = true; draw(false); }, { cls: 'primary wide', style: 'margin-top:14px' }));
      } else {
        const fb = h('div', { cls: 'fb plain' }, [h('div', { cls: 'fbt' }, ['Model answer'])]);
        answerInto(fb, x.b);
        const nl = notesLink(x); if (nl) fb.appendChild(nl);
        c.appendChild(fb);
        const r = h('div', { cls: 'rate' }, [h('div', { cls: 'muted' }, ['How did you do?'])]);
        const rr = h('div', { cls: 'rbtns' });
        [['got', '✓ Got it'], ['partly', '~ Partly'], ['missed', '✕ Missed']].forEach(([k, lab]) => rr.appendChild(btn(lab, () => { x.rate = k; next(); }, { cls: 'r-' + k + (x.rate === k ? ' on' : '') })));
        r.appendChild(rr); c.appendChild(r);
      }
    }
    // swipe left/right on the card to move
    let sx = 0, sy = 0, sw = true;
    c.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; /* no question change when the finger starts on a table or anything that scrolls sideways */ let el = e.target; sw = true; while (el && el !== c) { if (el.classList && el.classList.contains('tblwrap') || el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflowX !== 'visible') { sw = false; break; } el = el.parentElement; } }, { passive: true });
    c.addEventListener('touchend', e => { if (!sw) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.abs(dx) > 70 && Math.abs(dy) < 50) { restored = false; dx < 0 ? next() : back(); } }, { passive: true });
    root.appendChild(c);

    const last = st.i === n - 1, isDone = answered(x);
    const bk = btn('‹ Back', back, { cls: 'navb' }); bk.disabled = st.i === 0;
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
    if (hooks.onFinish) hooks.onFinish(wrongs.map(([q]) => q.id), its.filter(right).map(q => q.id), { pct, answered: base, complete: !skipped.length, retry: st.retry });

    const msg = !base ? 'You skipped everything. Give a few a try!' : pct >= 85 ? 'Excellent. You know this well.' : pct >= 60 ? 'Good work. Go over the ones you missed.' : 'Keep going. The explanations and notes will help.';
    root.appendChild(h('div', { cls: 'sum' }, [
      h('div', { cls: 'sumt' }, [D.title + ' · finished']),
      ring(pct),
      h('div', { cls: 'summsg' }, [msg]),
      h('div', { cls: 'mets' }, [
        mcq.length ? h('div', { cls: 'met' }, [h('b', null, [sc + ' / ' + am.length]), h('span', null, ['MCQs right'])]) : null,
        cards.some(c => c.rate) ? h('div', { cls: 'met' }, [h('b', null, [cards.filter(c => c.rate === 'got').length + ' / ' + cards.filter(c => c.rate).length]), h('span', null, ['Written: got it'])]) : null,
        skipped.length ? h('div', { cls: 'met' }, [h('b', null, [String(skipped.length)]), h('span', null, ['Skipped'])]) : null
      ])
    ]));

    const r = h('div', { cls: 'sumbtns' });
    if (wrongs.length) r.appendChild(btn('🔁 Redo my mistakes (' + wrongs.length + ')', () => {
      init(wrongs.filter(([q]) => q.k === 'mcq').map(([q]) => { const o = Object.assign({}, q); delete o.pick; delete o.done; return o; }),
        wrongs.filter(([q]) => q.k === 'card').map(([q]) => { const o = Object.assign({}, q); delete o.shown; delete o.rate; return o; }), true);
    }, { cls: 'primary wide' }));
    if (skipped.length) r.appendChild(btn('Answer the skipped ones (' + skipped.length + ')', () => { st.phase = 'run'; go(skipped[0][1]); }, { cls: 'wide' }));
    if (hooks.onNext) r.appendChild(btn(hooks.nextLabel || 'Next set ›', () => { forget(); hooks.onNext(); }, { cls: (wrongs.length ? '' : 'primary ') + 'wide' }));
    r.appendChild(btn(hooks.backLabel || 'Back to the lecture', () => { forget(); if (hooks.onBack) hooks.onBack(); }, { cls: 'wide ghost' }));
    root.appendChild(r);

    if (wrongs.length) {
      root.appendChild(h('div', { cls: 'revh' }, ['To review · saved to “My mistakes” on this phone']));
      const ul = h('div', { cls: 'revlist' });
      wrongs.forEach(([q, k]) => ul.appendChild(btn('', () => { st.phase = 'run'; go(k); }, { cls: 'revi', html: '<span class="rn">' + (k + 1) + '</span><span class="rt"></span><span class="chev">›</span>' })));
      [...ul.children].forEach((b, j) => { const q = wrongs[j][0]; b.querySelector('.rt').textContent = (q.q.length > 120 ? q.q.slice(0, 120) + '…' : q.q) + (q.k === 'card' ? ' (' + q.rate + ')' : ''); });
      root.appendChild(ul);
    }
    forget();
  }

  // keys: A-D or 1-4 pick an option; Space/Enter shows a written question's answer, or goes on once answered; arrows move
  document.onkeydown = e => {
    if (!st || st.phase !== 'run' || !root.isConnected || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
    const x = st.items[st.i], k = e.key.toLowerCase();
    let idx = L.toLowerCase().indexOf(k); if (/^[1-9]$/.test(k)) idx = +k - 1;
    if (k === 'f' && x.k === 'mcq' && hooks.onFlag && x.o.length < 6) { e.preventDefault(); toggleFlag(x); }   // F flags (unless F is an option)
    else if (x.k === 'mcq' && k.length === 1 && idx >= 0 && idx < x.o.length && !x.done) { e.preventDefault(); x.pick = idx; x.done = true; draw(false); }
    else if (x.k !== 'mcq' && !x.shown && (k === ' ' || k === 'enter')) { e.preventDefault(); x.shown = true; draw(false); }
    else if (k === 'arrowright' || ((k === 'enter' || k === ' ') && answered(x))) { e.preventDefault(); restored = false; next(); }
    else if (k === 'arrowleft') { restored = false; back(); }
  };
  init(D.mcq, D.cards, false);
};
