/* Answers given outside a lecture's own quiz: on the Home Screen widget, or with Claude in a chat or by voice. sync.js hands them over when they arrive;
   they are kept here (gntp_out), apart from the saved quizzes, and the lecture's quiz, its page and its tile count them.
   Nothing here changes or restarts a saved quiz: a quiz only gets the answers it doesn't have yet, when it is opened.
     gntp_out = { at, a: { slug: { id: [v, time, bits] } }, t: { slug: [P1 MCQs, Gift MCQs, P1 SAQs, Gift SAQs] }, b: { slug: 1 } }
     v: the choice's place in the lecture's file, or for an SAQ 0 got it, 1 partly, 2 missed. bits: 1 Priority 1, 2 Gift, 4 SAQ. b: looked through for older answers. */
window.GNTOut = (function () {
  const K = 'gntp_out', RATE = ['got', 'partly', 'missed'], TRY = new Set(['hamad', 'testing', 'widgettest']);   // being tried on these accounts first
  const obj = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {}, norm = v => ({ at: obj(v).at || 0, a: obj(obj(v).a), t: obj(obj(v).t), b: obj(obj(v).b) });
  const on = () => { const u = window.GNTSync && GNTSync.user(); return !!u && TRY.has(u); };
  const read = () => { try { return norm(JSON.parse(localStorage.getItem(K) || 'null')); } catch (e) { return norm(null); } };
  const write = v => { v.at = Date.now(); try { localStorage.setItem(K, JSON.stringify(v)); } catch (e) { } };
  const good = r => Array.isArray(r) && r[0] >= 0 && r[1] > 0;
  function put(v, slug, id, row) { const s = v.a[slug] = Object.assign({}, v.a[slug]); if (good(s[id]) && s[id][1] >= row[1]) return false; s[id] = row; return true; }
  /** One answer from the connector goes into the progress that is about to be saved. */
  function add(D, e) { if (!on() || !(e.v >= 0) || !Array.isArray(e.t)) return; const v = norm(D[K]); v.a = Object.assign({}, v.a); v.t = Object.assign({}, v.t, { [e.slug]: e.t }); if (put(v, e.slug, e.id, [e.v, e.at, e.f || 0])) { v.at = Date.now(); D[K] = v; } }
  /** Two devices: every answer is kept, the later one for the same question. */
  function merge(x, y) { const a = norm(x), b = norm(y), o = { at: Math.max(a.at, b.at), a: Object.assign({}, b.a), t: Object.assign({}, b.t, a.t), b: Object.assign({}, b.b, a.b) };
    for (const s in a.a) for (const i in a.a[s]) put(o, s, i, a.a[s][i]); return o; }
  const totals = its => { const n = (k, f) => its.filter(x => x.k === k && f(x)).length, p = x => x.p === 1, g = x => !!x.gift; return [n('mcq', p), n('mcq', g), n('card', p), n('card', g)]; };
  /** Older widget and Claude answers, from before they were kept here: the site only knows which questions they were and which went wrong. A right one can be filled in; a wrong one can't (nobody knows which choice it was). */
  function older(slug, items) {
    if (!on()) return false; const v = read(); if (v.b[slug]) return false;
    let W, L; try { W = obj(JSON.parse(localStorage.getItem('gntp_qz_wx') || 'null')); L = obj(JSON.parse(localStorage.getItem('gntp_mlog') || 'null')); } catch (e) { return false; }
    const last = {}; Object.keys(W).forEach(k => { const m = /^q(.+)\.([0-9a-z]+)$/.exec(k); if (m) last[m[1]] = Math.max(last[m[1]] || 0, parseInt(m[2], 36) || 0); }); v.a = Object.assign({}, v.a);
    items.forEach(x => { const at = last[x.id]; if (!at || Math.abs(L['m|' + slug + '|' + x.id] || 0) >= at) return; put(v, slug, x.id, [x.k === 'card' ? 0 : (x.acc || [x.a])[0], at, (x.p === 1 ? 1 : 0) | (x.gift ? 2 : 0) | (x.k === 'card' ? 4 : 0)]); });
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
    for (const i in s) if (good(s[i]) && (s[i][2] & bit) && !!(s[i][2] & 4) === !!saq && s[i][1] > o0) had.add(i);
    const T = kept.t[slug], n = had.size, of = r ? r.total : T ? T[(saq ? 2 : 0) + (gift ? 1 : 0)] : 0; return n && of ? { n: Math.min(n, of), of } : null;
  }
  /** Which lectures still have to be looked through for older answers. */
  const left = L => { if (!on()) return []; let any = false; try { any = Object.keys(obj(JSON.parse(localStorage.getItem('gntp_qz_wx') || 'null'))).length > 1; } catch (e) { } const b = read().b; return any ? L.filter(l => !b[l.slug]).map(l => l.slug) : []; };
  return { on, add, merge, older, forQuiz, count, tile, left };
})();
