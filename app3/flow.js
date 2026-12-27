/* GNT Prep: pages that are pictures (the 445 teamwork). They lie one under the other, or side by side like an open book, in an ordinary scrolling
   box, so the device itself moves them and nothing is drawn by script while a finger scrolls. Two fingers, a double tap or Ctrl and the wheel scale
   the finished picture (a transform) and the pages are laid out again once, at the end. Small pictures while moving; the sharp one of a page in view
   comes on top when it stands still, already decoded, and goes again when the page is left.
   mount(box, o): o = {count, src(n), hd(n), ratio(n) height by width, at, top, bottom, base (widest), row: columns or 0, pad, z, tail (an element after
   the last page), paint(n, el), part(n, x, y), onPage(n), onTap(n, x, y, sx), onEdge(sx, w), onMove(down), onScroll(), onZoom(z), onReady(), laid(inner, plan), keep(W, H) the zoom to start with, mouse} */
window.GNTFlow = (function () {
  const st = document.createElement('style'); st.textContent = `
  .fl{position:absolute;inset:0;overflow:auto;overscroll-behavior:contain;touch-action:pan-x pan-y;-webkit-overflow-scrolling:touch;scrollbar-width:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;outline:0}.fl::-webkit-scrollbar{display:none}
  .fl-in{position:relative;transform-origin:0 0}.fl-p{position:absolute;background:#fff;contain:strict;overflow:hidden}.fl-p img{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}.fl-tail{position:absolute;left:0;right:0}
  .fl-p.no::after{content:'This page didn’t load. Tap to try again.'!important;position:absolute;inset:0;z-index:3;display:grid;place-items:center;font-size:15px;color:#475569;background:#fff!important}`; document.head.appendChild(st);
  const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches, MAX = 6;
  // pages side by side: where each lies, for a box of W by H, at zoom z (1: whole pages in view)
  function row(W, H, o, z) {
    const c = o.row, pad = o.pad == null ? 14 : o.pad, n = o.count; let r = 0; for (let i = 1; i <= n; i++) r = Math.max(r, o.ratio(i));
    const one = Math.max(60, Math.min((W - 2 * Math.min(pad, 12)) / c, (H - 2 * pad) / r)), w = one * z, K = []; for (let i = 1; i <= n; i++) K.push(w * o.ratio(i));
    const tall = Math.max(...K), high = Math.max(H, tall + 2 * pad), wide = Math.max(W, n * w + (n * w > W ? 0 : 0)), x = Math.max(0, (wide - n * w) / 2); return { w, K, T: K.map(k => Math.max(pad, (high - tall) / 2)), X: K.map((_, i) => x + i * w), high, wide, one };
  }
  function mount(box, o) {
    const sc = document.createElement('div'), inn = document.createElement('div'), N = o.count, R = !!o.row; sc.className = 'fl'; sc.tabIndex = -1; inn.className = 'fl-in'; sc.append(inn); box.append(sc);
    let Z = o.z || 1, cur = 0, dead = false, W = 0, H = 0, base = 0, tops = [], hs = [], xs = [], pw = 0, raf = 0;
    const P = Array.from({ length: N }, (_, i) => { const d = document.createElement('div'); d.className = 'fl-p'; d.dataset.i = i + 1; inn.append(d); if (o.paint) o.paint(i + 1, d); return { d, n: i + 1, img: null, hd: null, ask: 0 }; });
    if (o.tail) { o.tail.classList.add('fl-tail'); inn.append(o.tail); }
    // everything is worked out from the ratios, so scrolling never has to measure the page
    const plan = z => {
      if (R) return row(W, H, o, z);
      const w = base * z, gap = Math.max(8, Math.min(26, w * .014)), T = [], K = []; let y = o.top; for (let i = 0; i < N; i++) { T.push(y); K.push(w * o.ratio(i + 1)); y += K[i] + gap; } const end = y - gap, x = Math.max(0, (W - w) / 2); return { w, T, K, X: T.map(() => x), end, high: end + (o.tail ? o.tail.offsetHeight + 28 : 0) + o.bottom, wide: Math.max(W, w) };
    };
    const lay = () => { const p = plan(Z); tops = p.T; hs = p.K; xs = p.X; pw = p.w; inn.style.width = p.wide + 'px'; inn.style.height = p.high + 'px'; if (o.tail) { o.tail.style.top = p.end + 28 + 'px'; o.tail.style.width = W + 'px'; } P.forEach((q, i) => { q.d.style.cssText = 'left:' + p.X[i] + 'px;top:' + p.T[i] + 'px;width:' + p.w + 'px;height:' + p.K[i] + 'px'; }); if (o.laid) o.laid(inn, p); if (R) sc.style.touchAction = p.wide > W + 1 ? 'pan-x pan-y' : 'pan-y'; };
    const find = y => { if (R) return 0; let a = 0, b = N - 1; while (a < b) { const m = (a + b + 1) >> 1; if (tops[m] <= y) a = m; else b = m - 1; } return a; };
    const hit = (px, py) => { if (!R) return find(py); for (let i = N - 1; i > 0; i--) if (px >= xs[i]) return i; return 0; };
    // pictures: the small ones for what is near, and none for what is far
    let left = R ? N : 0; const got = () => { if (left && !--left && o.onReady) o.onReady(); };
    const near = () => {
      const y = sc.scrollTop, a = R ? 0 : Math.max(0, find(y - H * 1.5)), b = R ? N - 1 : find(y + H * 3);
      for (let i = 0; i < N; i++) { const q = P[i];
        if (i >= a && i <= b) { if (!q.img) { const m = q.img = new Image(); m.decoding = R ? 'sync' : 'async'; m.draggable = false; m.alt = 'Page ' + (o.name ? o.name(q.n) : q.n); m.onload = () => { if (q.img === m) { q.d.classList.remove('no'); q.d.prepend(m); got(); } }; m.onerror = () => { if (q.img === m) { q.img = null; q.d.classList.add('no'); got(); } }; const u = o.best && o.best(q.n); q.sh = !!u; m.src = u || o.src(q.n); } }
        else if (q.img && (i < a - 4 || i > b + 4)) { q.img.remove(); q.img = null; } }
    };
    let rest = 0; const settle = ms => { clearTimeout(rest); rest = setTimeout(sharp, ms || 160); };
    async function sharp() {
      if (dead || G) return; const y = sc.scrollTop, a = R ? 0 : find(y), b = R ? N - 1 : find(y + H), need = true;   // the 1300 px copy is only for while it moves: at rest always the sharp page, and the ones next to it
      P.forEach((q, i) => { if (q.hd && (i < a - 2 || i > b + 2)) { q.hd.remove(); q.hd = null; } }); if (!need) return;
      const c = find(y + H * .4), L = []; for (let i = Math.max(0, a - 1); i <= Math.min(N - 1, b + 1); i++) L.push(i); L.sort((x, z) => Math.abs(x - c) - Math.abs(z - c));
      for (const i of L) { const q = P[i]; if (q.hd || q.ask || q.sh) continue; const m = new Image(); m.decoding = 'async'; m.draggable = false; m.alt = ''; m.className = 'shp'; m.src = o.hd(q.n); q.ask = 1; try { await m.decode(); } catch (e) { q.ask = 0; continue; } q.ask = 0; if (dead) return;
        if (moving || G || o.busy && o.busy()) { settle(); return; } const t = sc.scrollTop; if (!R && (tops[i] > t + H * 2 || tops[i] + hs[i] < t - H)) continue; q.hd = m; if (q.img && q.img.parentNode) q.img.after(m); else q.d.prepend(m); await new Promise(r => requestAnimationFrame(r)); }
    }
    let A = { i: 0, f: 0 };   // where the reader is: the page at the top and how far into it, for when the screen turns
    const page = () => { if (R) { if (!cur) { cur = 1; o.onPage(1); } return; } const y = sc.scrollTop, k = find(y + H * .1); A = { i: k, f: (y - tops[k]) / hs[k], end: y + H >= inn.offsetHeight - 4 }; const n = Z <= 1.02 && y + H >= tops[N - 1] + hs[N - 1] - 4 ? N : find(y + H * .38) + 1; if (n !== cur) { cur = n; o.onPage(n); } };
    let moving = false, y0 = 0, stop = 0; sc.addEventListener('scroll', () => { moving = true; clearTimeout(stop); stop = setTimeout(() => { moving = false; settle(60); }, 110); if (raf || G) return; raf = requestAnimationFrame(() => { raf = 0; if (dead || G) return; near(); page(); if (o.onScroll) o.onScroll(); const y = sc.scrollTop; if (Math.abs(y - y0) > 14) { if (!quiet && o.onMove) o.onMove(y > y0 && y > 60); y0 = y; } }); }, { passive: true });
    let quiet = 0; const hush = () => { clearTimeout(quiet); quiet = setTimeout(() => { quiet = 0; y0 = sc.scrollTop; }, 260); };
    // a point of the screen in the box's own measure (the box may be drawn smaller while the bars are open)
    const loc = (cx, cy) => { const r = sc.getBoundingClientRect(), k = r.width ? W / r.width : 1; return { x: (cx - r.left) * k, y: (cy - r.top) * k }; };

    // ---- zoom: G holds a scale in progress: the point (px, py) of the laid out pages stays under the screen point (sx, sy)
    let G = null; const lim = z => Math.min(MAX, Math.max(1, z));
    const begin = (sx, sy) => { G = { z: Z, sx, sy, l: sc.scrollLeft, t: sc.scrollTop, k: 1, tx: 0, ty: 0 }; G.px = G.l + sx; G.py = G.t + sy; clearTimeout(rest); sc.style.overflow = 'hidden'; inn.style.willChange = 'transform'; if (o.onScroll) o.onScroll(1); };
    const paint = () => { inn.style.transform = 'translate3d(' + G.tx + 'px,' + G.ty + 'px,0) scale(' + G.k + ')'; };
    const pull = (k, sx, sy) => { G.k = k; G.tx = G.l + sx - G.px * k; G.ty = G.t + sy - G.py * k; };
    // the scroll place that shows, at zoom z, the point that is now at (sx, sy) in the very same place
    const spot = (p, px, py) => { const i = hit(px, py); return { x: p.X[i] + (px - xs[i]) / pw * p.w, y: p.T[i] + (py - tops[i]) / hs[i] * p.K[i] }; };
    const place = (z, px, py, sx, sy) => { const p = plan(z), q = spot(p, px, py); return { l: Math.min(Math.max(0, q.x - sx), Math.max(0, p.wide - W)), t: Math.min(Math.max(0, q.y - sy), Math.max(0, p.high - H)) }; };
    const finish = (z, at) => { Z = z; lay(); inn.style.transform = ''; inn.style.willChange = ''; sc.style.overflow = ''; sc.scrollLeft = at.l; sc.scrollTop = at.t; G = null; hush(); near(); page(); settle(120); o.onZoom && o.onZoom(Z); };
    // from the picture as it stands to zoom z with place at: a short glide, then the new layout
    const glide = (z, at, ms) => {
      const g = G, p = plan(z), k1 = p.w / pw, q = spot(p, g.px, g.py), tx = g.l + q.x - at.l - g.px * k1, ty = g.t + q.y - at.t - g.py * k1;
      if (still() || !ms) return finish(z, at); const a = inn.animate([{ transform: 'translate3d(' + g.tx + 'px,' + g.ty + 'px,0) scale(' + g.k + ')' }, { transform: 'translate3d(' + tx + 'px,' + ty + 'px,0) scale(' + k1 + ')' }], { duration: ms, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' });
      let did = 0; const end = () => { if (did || dead) return; did = 1; finish(z, at); a.cancel(); }; a.onfinish = end; setTimeout(end, ms + 120);
    };
    const two = T => { const [a, b] = T, p = loc(a.clientX, a.clientY), q = loc(b.clientX, b.clientY); return { d: Math.hypot(p.x - q.x, p.y - q.y), x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }; };
    let pin = null, fr = 0, tap = null, one = null, wait = 0;
    sc.addEventListener('touchstart', e => {
      if (e.touches.length === 2 && !G) { e.preventDefault(); const m = two(e.touches); begin(m.x, m.y); pin = m; one = tap = null; clearTimeout(wait); }
      else if (e.touches.length === 1 && !G) { const t = e.touches[0]; one = { x: t.clientX, y: t.clientY, t: Date.now(), mv: moving }; } else one = null;
    }, { passive: false });
    sc.addEventListener('touchmove', e => {
      if (!pin) { if (one && Math.hypot(e.touches[0].clientX - one.x, e.touches[0].clientY - one.y) > 9) one = null; return; }
      if (e.cancelable) e.preventDefault(); if (e.touches.length !== 2) return; const m = two(e.touches); let z = G.z * m.d / pin.d; if (z < 1) z = 1 - (1 - z) * .35; if (z > MAX) z = MAX; pull(z / G.z, m.x, m.y); if (!fr) fr = requestAnimationFrame(() => { fr = 0; if (G && pin) paint(); });
    }, { passive: false });
    const settleZoom = ms => { let z = lim(G.z * G.k); if (z < 1.03) z = 1; const sx = G.px * G.k + G.tx - G.l, sy = G.py * G.k + G.ty - G.t, at = place(z, G.px, G.py, sx, sy); glide(z, at, ms); };
    const info = (x, y) => { const px = sc.scrollLeft + x, py = sc.scrollTop + y, i = hit(px, py); return { n: i + 1, x: (px - xs[i]) / pw, y: (py - tops[i]) / hs[i] }; };
    const again = i => { const q = P[i]; if (!q || !q.d.classList.contains('no')) return false; q.d.classList.remove('no'); near(); return true; };
    const up = e => {
      if (pin) { if (e.touches.length < 2) { cancelAnimationFrame(fr); fr = 0; pin = null; settleZoom(200); } return; }
      if (!one || e.type === 'touchcancel') { one = null; return; } const t = one, n = Date.now(); one = null; if (n - t.t > 400 || t.mv || e.target.closest && e.target.closest('button,a')) return; const { x, y } = loc(t.x, t.y);
      if (tap && n - tap.t < 330 && Math.hypot(t.x - tap.x, t.y - tap.y) < 38) { if (e.cancelable) e.preventDefault(); clearTimeout(wait); tap = null; twice(x, y); return; }
      if (o.onEdge && o.onEdge(x, W, x, y)) { if (e.cancelable) e.preventDefault(); return; }
      tap = { t: n, x: t.x, y: t.y }; clearTimeout(wait); wait = setTimeout(() => { if (dead) return; const q = info(x, y); if (!again(q.n - 1)) o.onTap(q.n, q.x, q.y); }, 270);
    };
    sc.addEventListener('touchend', up, { passive: false }); sc.addEventListener('touchcancel', up);
    // with a mouse: a double click like a double tap, and Ctrl with the wheel to zoom
    sc.addEventListener('dblclick', e => { if (o.mouse) { const p = loc(e.clientX, e.clientY); twice(p.x, p.y); } });
    let wh = 0; sc.addEventListener('wheel', e => { if (!(e.ctrlKey || e.metaKey)) return; e.preventDefault(); const p = loc(e.clientX, e.clientY); if (G && !wh) return; if (!G) begin(p.x, p.y); pull(Math.min(MAX / G.z, Math.max(.97 / G.z, G.k * Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * .006))), p.x, p.y); paint(); clearTimeout(wh); wh = setTimeout(() => { wh = 0; if (G) settleZoom(120); }, 160); }, { passive: false });
    // a double tap: the part under the finger fills the width; again: the whole page. Side by side, the pages first fill the width together.
    function twice(x, y) {
      if (G) return; begin(x, y); if (Z > 1.08) { glide(1, place(1, G.px, G.py, x, y), 260); return; }
      const i = hit(G.px, G.py), fx = (G.px - xs[i]) / pw, fy = (G.py - tops[i]) / hs[i], full = R ? (W - 8) / (o.row * pw) : 0;
      if (R && full > 1.1) { glide(full, place(full, G.px, G.py, x, y), 280); return; }
      const b = fx > 0 && fx < 1 && fy > 0 && fy < 1 ? o.part(i + 1, fx, fy) : null, bw = b ? b[2] - b[0] : 0, ok = b && bw < .86, one = pw / Z; let z = Math.max(1.18, Math.min(3.4, ok ? W * .955 / (bw * one) : 2.1 * Math.min(1, W / one)));
      const p = plan(z), at = { l: 0, t: 0 }; at.l = ok ? p.X[i] + (b[0] + b[2]) / 2 * p.w - W / 2 : b ? (fx < .5 ? p.X[i] + b[0] * p.w - W * .02 : p.X[i] + b[2] * p.w - W * .98) : p.X[i] + fx * p.w - x;
      const bh = b ? (b[3] - b[1]) * p.K[i] : 0; at.t = b && bh < H * .92 ? p.T[i] + (b[1] + b[3]) / 2 * p.K[i] - H / 2 : p.T[i] + fy * p.K[i] - y; at.l = Math.min(Math.max(0, at.l), Math.max(0, p.wide - W)); at.t = Math.min(Math.max(0, at.t), Math.max(0, p.high - H)); glide(z, at, 280);
    }
    const zoom = z => { if (G) return; z = lim(z); begin(W / 2, H / 2); glide(z, place(z, G.px, G.py, W / 2, H / 2), 200); };
    // to page n, or to the height f of it
    const go = (n, f) => { const i = Math.max(0, Math.min(N - 1, n - 1)); sc.scrollTop = f == null ? (R ? 0 : Math.max(0, tops[i] - o.top)) : Math.max(0, tops[i] + f * hs[i] - H * .32); hush(); near(); page(); settle(80); };
    const size = () => { const w = sc.clientWidth, h = sc.clientHeight; if (!w || w === W && h === H) return; const first = !W, a = A, wide = w !== W; W = w; H = h; base = Math.min(W - (W < 700 ? 0 : 32), o.base || 1e5); if (!first && (wide || R)) Z = o.keep ? o.keep(W, H) : 1; else if (first && o.keep) Z = o.keep(W, H); lay(); if (!first) { sc.scrollTop = R ? 0 : a.end ? 1e7 : tops[a.i] + a.f * hs[a.i]; hush(); near(); page(); settle(); if (o.onScroll) o.onScroll(); } };
    size(); const ro = new ResizeObserver(() => { if (!dead && !G) size(); }); ro.observe(sc); if (o.tail) new ResizeObserver(() => { if (!dead && !G && !R) lay(); }).observe(o.tail); go(o.at || 1, o.f);
    return { el: sc, go, zoom, info: (cx, cy) => { const p = loc(cx, cy); return info(p.x, p.y); }, box: n => P[n - 1] && P[n - 1].d, stop: () => { one = tap = null; clearTimeout(wait); }, wide: () => R && inn.offsetWidth > W + 1, get z() { return Z; }, get n() { return cur; }, get busy() { return !!G; }, get W() { return W; }, get H() { return H; },
      rects: () => P.map((q, i) => ({ x: xs[i] - sc.scrollLeft, y: tops[i] - sc.scrollTop, w: pw, h: hs[i] })),
      end: () => { dead = true; ro.disconnect(); [rest, stop, wait, quiet, wh].forEach(clearTimeout); sc.remove(); } };
  }
  return { mount, row };
})();
