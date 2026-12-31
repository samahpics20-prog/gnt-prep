/* Answers given outside a lecture's own quiz: on the Home Screen widget, or with Claude in a chat or by voice. sync.js hands them over when they arrive;
   they are kept here (gntp_out), apart from the saved quizzes, and the lecture's quiz, its page and its tile count them.
   Nothing here changes or restarts a saved quiz: a quiz only gets the answers it doesn't have yet, when it is opened.
     gntp_out = { at, a: { slug: { id: [v, time, bits] } }, t: { slug: [P1 MCQs, Gift MCQs, P1 SAQs, Gift SAQs] }, b: { slug: 1 } }
     v: the choice's place in the lecture's file, or for an SAQ 0 got it, 1 partly, 2 missed. bits: 1 Priority 1, 2 Gift, 4 SAQ. b: looked through for older answers. */
window.GNTOut = (function () {
  const K = 'gntp_out', RATE = ['got', 'partly', 'missed'];
  const obj = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {}, norm = v => ({ at: obj(v).at || 0, a: obj(obj(v).a), t: obj(obj(v).t), b: obj(obj(v).b) });
  const on = () => true, signed = () => !!(window.GNTSync && GNTSync.user());   // also for someone without an account: sets and mocks count on this device too
  const read = () => { try { return norm(JSON.parse(localStorage.getItem(K) || 'null')); } catch (e) { return norm(null); } };
  const write = v => { v.at = Date.now(); try { localStorage.setItem(K, JSON.stringify(v)); } catch (e) { } };
  const good = r => Array.isArray(r) && r[0] >= 0 && r[1] > 0;
  function put(v, slug, id, row) { const s = v.a[slug] = Object.assign({}, v.a[slug]); if (Array.isArray(s[id]) && s[id][1] >= row[1]) return false; s[id] = row; return true; }
  /** One answer from the connector goes into the progress that is about to be saved. */
  function add(D, e) { if (!signed() || !(e.v >= 0) || !Array.isArray(e.t)) return; const v = norm(D[K]); v.a = Object.assign({}, v.a); v.t = Object.assign({}, v.t, { [e.slug]: e.t }); if (put(v, e.slug, e.id, [e.v, e.at, e.f || 0])) { v.at = Date.now(); D[K] = v; } }
  /** Two devices: every answer is kept, the later one for the same question. */
  function merge(x, y) { const a = norm(x), b = norm(y), o = { at: Math.max(a.at, b.at), a: Object.assign({}, b.a), t: Object.assign({}, b.t, a.t), b: Object.assign({}, b.b, a.b) };
    for (const s in a.a) for (const i in a.a[s]) put(o, s, i, a.a[s][i]); return o; }
  /** Answers given on this site outside the lecture's own quiz: in a set, Weekly revision, My mistakes, a mock or an SAQ exam. R: [[id, place of the choice or of the mark, time, the question]] */
  function local(slug, items, R) { if (!R.length) return; const v = read(); v.a = Object.assign({}, v.a); let n = 0; R.forEach(([id, c, at, x]) => { if (put(v, slug, id, [c, at, (GNTTaught.p1(x) ? 1 : 0) | (x.gift ? 2 : 0) | (x.k === 'card' ? 4 : 0)])) n++; }); if (!n) return; v.t = Object.assign({}, v.t, { [slug]: totals(items) }); write(v); }
  /** A mock was deleted: its answers (they all carry its time) are taken back. */
  function takeBack(at) { const v = read(), now = Date.now(); let n = 0; v.a = Object.assign({}, v.a); for (const s in v.a) for (const i in v.a[s]) if (v.a[s][i][1] === at) { v.a[s] = Object.assign({}, v.a[s], { [i]: [-1, now, v.a[s][i][2] || 0] }); n++; } if (n) write(v); }
  const totals = its => { const n = (k, f) => its.filter(x => x.k === k && f(x)).length, p = GNTTaught.p1, g = x => !!x.gift; return [n('mcq', p), n('mcq', g), n('card', p), n('card', g)]; };
  /** Older widget and Claude answers, from before they were kept here: the site only knows which questions they were and which went wrong. A right one can be filled in; a wrong one can't (nobody knows which choice it was). */
  function older(slug, items) {
    if (!signed()) return false; const v = read(); if (v.b[slug]) return false;
    let W, L; try { W = obj(JSON.parse(localStorage.getItem('gntp_qz_wx') || 'null')); L = obj(JSON.parse(localStorage.getItem('gntp_mlog') || 'null')); } catch (e) { return false; }
    const last = {}; Object.keys(W).forEach(k => { const m = /^q(.+)\.([0-9a-z]+)$/.exec(k); if (m) last[m[1]] = Math.max(last[m[1]] || 0, parseInt(m[2], 36) || 0); }); v.a = Object.assign({}, v.a);
    items.forEach(x => { const at = last[x.id]; if (!at || Math.abs(L['m|' + slug + '|' + x.id] || 0) >= at) return; put(v, slug, x.id, [x.k === 'card' ? 0 : (x.acc || [x.a])[0], at, (GNTTaught.p1(x) ? 1 : 0) | (x.gift ? 2 : 0) | (x.k === 'card' ? 4 : 0)]); });
    v.t = Object.assign({}, v.t, { [slug]: totals(items) }); v.b = Object.assign({}, v.b, { [slug]: 1 }); write(v); return true;
  }
  /** For a quiz: { question id: { c: the choice's words or the mark, at } }. items: the questions as they are in the lecture's file. */
  function forQuiz(slug, items) { const s = on() ? read().a[slug] : null; if (!s) return null; const o = {}; let n = 0; items.forEach(x => { const r = s[x.id]; if (!good(r)) return; const c = x.k === 'card' ? RATE[r[0]] : (x.o || [])[r[0]]; if (c) { o[x.id] = { c, at: r[1] }; n++; } }); return n ? o : null; }
  const did = x => x.k === 'mcq' ? !!x.done : !!x.rate;
  /** How many of these questions are answered, in the saved quiz or elsewhere. */
  function count(slug, items, r) { const s = on() ? obj(read().a[slug]) : {}, st = r && r.s, o0 = st && st.o0 || 0, had = new Set(st && st.items ? st.items.filter(did).map(x => x.id) : []); return items.filter(x => had.has(x.id) || good(s[x.id]) && s[x.id][1] > o0).length; }
  /** The same for a lecture's tile, without its questions: Priority 1, or the Gift where the doctor's emphasis is off. */
  let kept = null, raw = null;
  function tile(slug, saq, r, gift) {
    if (!on()) return null; let t; try { t = localStorage.getItem(K); } catch (e) { } if (t !== raw || !kept) { raw = t; kept = read(); }
    const s = obj(kept.a[slug]), st = r && r.s, o0 = st && st.o0 || 0, had = new Set(st && st.items ? st.items.filter(did).map(x => x.id) : []), bit = gift ? 2 : 1;
    for (const i in s) if (good(s[i]) && (r || !GNTTaught.has(slug, i)) && (s[i][2] & bit) && !!(s[i][2] & 4) === !!saq && s[i][1] > o0) had.add(i);
    const T = kept.t[slug], l = typeof LECS !== 'undefined' && LECS && LECS.find(x => x.slug === slug), n = had.size, most = l && l.pq ? l.pq[(gift ? 2 : 0) + (saq ? 1 : 0)] - GNTTaught.count(slug, saq) : 1e9, of = r ? r.total : T ? Math.min(most, T[(saq ? 2 : 0) + (gift ? 1 : 0)]) : 0; return n && of ? { n: Math.min(n, of), of } : null;
  }
  /** A part of a lecture with every question answered is finished, wherever the last answer was given: its score is written, as "Finish" does. d: the lecture as this person sees it.
      Only parts that have no score yet; what was wrong is in My mistakes already. */
  function settle(slug, d) {
    if (!on()) return false; const s = obj(read().a[slug]), P = d.items.some(x => x.p === 1 || x.gift); let did1 = false, b; try { b = obj(JSON.parse(localStorage.getItem('gntp_best_' + slug) || 'null')); } catch (e) { b = {}; }
    for (const [k, pre] of [['mcq', ''], ['card', 's-']]) for (const m of P ? ['p1', 'rest'] : ['all']) {
      const mode = pre + m, key = 'gntp_run_' + slug + '_' + mode, all0 = d.items.filter(x => x.k === k); let r = null; try { r = JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { }
      const its = m === 'all' ? all0 : m === 'p1' ? GNTTaught.set(all0, r) : all0.filter(x => x.p !== 1); if (!its.length || typeof b[mode] === 'number') continue;
      const st = r && r.s, o0 = st && st.o0 || 0, had = {}; (st && st.items || []).forEach(x => { if (did(x)) had[x.id] = x; });
      if (!its.some(x => !had[x.id] && good(s[x.id]))&& !(st && its.every(x => had[x.id]))) continue;
      let right = 0, all = true; for (const x of its) { const h = had[x.id], e = s[x.id]; if (h) right += k === 'card' ? h.rate === 'got' : h.acc ? h.acc.includes(h.pick) : h.pick === h.a; else if (good(e) && e[1] > o0) right += k === 'card' ? e[0] === 0 : (x.acc || [x.a]).includes(e[0]); else { all = false; break; } }
      if (!all) continue; b[mode] = Math.round(100 * right / its.length); b._split = 1; localStorage.setItem('gntp_best_' + slug, JSON.stringify(b)); localStorage.removeItem(key); did1 = true;
    }
    return did1;
  }
  /** Lectures whose Priority 1 seems to be complete without a score: these have to be settled. */
  const full = L => on() ? L.filter(l => { let b = {}; try { b = obj(JSON.parse(localStorage.getItem('gntp_best_' + l.slug) || 'null')); } catch (e) { } return [false, true].some(q => { if (typeof b[q ? 's-p1' : 'p1'] === 'number') return false; let r = null; try { r = JSON.parse(localStorage.getItem('gntp_run_' + l.slug + (q ? '_s-p1' : '_p1')) || 'null'); } catch (e) { } return [false, true].some(g => { const t = tile(l.slug, q, r, g); return t && t.n >= t.of; }); }); }).map(l => l.slug) : [];
  /** Which lectures still have to be looked through for older answers. */
  const left = L => { if (!signed()) return []; let any = false; try { any = Object.keys(obj(JSON.parse(localStorage.getItem('gntp_qz_wx') || 'null'))).length > 1; } catch (e) { } const b = read().b; return any ? L.filter(l => !b[l.slug]).map(l => l.slug) : []; };
  return { on, add, local, takeBack, merge, older, forQuiz, count, tile, left, settle, full };
})();
