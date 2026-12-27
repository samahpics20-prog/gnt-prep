/* GNT Prep: the student's own target, and the picture "Share my result". Both for every page that shows a score.
   The target: a score in percent that each one sets for themselves (gntp_target {v, at}, saved with the account, the newer change wins; v 0 = none). Nobody has one until they set it.
     GNTTarget.get()       the number, or null
     GNTTarget.set(n)      40 to 100; null takes it away. Tells the page: the event "target" on window
     GNTTarget.ask()       the small sheet with the big ring; a promise: true when it was changed
     GNTTarget.vs(pct)     "6 above my target", "Exactly my target", "Set my target"
     GNTTarget.pill(pct)   the same as a button; it keeps itself right when the target changes
     GNTTarget.link(words) a quiet "Set my target", hidden once there is one
     GNTTarget.line(o)     the dashed line and its label for a drawing (SVG), or '' without a target. o: { y: height of the line, x: where the label begins (ends, with right), W: width, lab: letter size, right, below: false puts the label over the line, d: a path of its own }
     GNTTarget.wire(root, redraw)  optional: redraw(target) is called after each change for as long as root is on the page
   Every element with data-target opens the sheet by itself; nothing has to be wired for that.
   GNTShare({ kind: 'mock' | 'quick' | 'paper' | 'quiz', title, at: ms, right, of, unit: 'question' | 'mark', pct, mins, items: [[subject, got it?], ...] })
     opens the sheet with the picture. No name on it, and not the target. */
window.GNTTarget = (function () {
  const K = 'gntp_target', LO = 40, HI = 100, calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  const get = () => { try { const v = JSON.parse(localStorage.getItem(K) || 'null'), n = v && typeof v === 'object' ? +v.v : 0; return n > 0 && n <= 100 ? n : null; } catch (e) { return null; } };
  const set = n => { n = n == null || !(+n > 0) ? 0 : Math.max(LO, Math.min(HI, Math.round(+n))); if (n === (get() || 0)) return false; try { localStorage.setItem(K, JSON.stringify({ v: n, at: Date.now() })); } catch (e) { } dispatchEvent(new Event('target')); return true; };
  const lvl = p => p >= 75 ? 'hi' : p >= 50 ? 'mid' : 'lo';
  const ring = (p, t, c) => '<span class="ring ' + (c || '') + '"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="43"/>' + (p > 0 ? '<circle class="fi" cx="50" cy="50" r="43" pathLength="100" stroke-dasharray="' + Math.min(100, p) + ' 100"/>' : '') + '</svg><span class="in3">' + t + '</span></span>';
  const vs = p => { const t = get(); return !t ? 'Set my target' : p === t ? 'Exactly my target' : Math.abs(p - t) + (p > t ? ' above' : ' below') + ' my target'; };
  const inner = p => vs(p) + gi('next', 15);
  const pill = (p, cls) => '<button type="button" class="tgl' + (cls ? ' ' + cls : '') + '" data-target="1" data-pct="' + p + '">' + inner(p) + '</button>';
  const link = t => '<button type="button" class="lnk tgs" data-target="1"' + (get() ? ' hidden' : '') + '>' + (t || 'Set my target') + '</button>';
  const line = o => { const t = get(); if (!t) return ''; const lab = o.lab || 13, y = o.y + (o.below === false ? -lab * .6 : lab * 1.35), x = o.x == null ? (o.right ? o.W - 8 : 8) : o.x;
    return '<path class="pl" d="' + (o.d || 'M0 ' + o.y.toFixed(1) + 'H' + o.W) + '"/><g class="tgt" data-target="1" role="button" tabindex="0" aria-label="My target is ' + t + ' percent. Change it"><rect x="' + (o.right ? x - 128 : x - 8) + '" y="' + (y - 28).toFixed(1) + '" width="136" height="44" fill="transparent"/><text class="pt2" x="' + x + '" y="' + y.toFixed(1) + '" font-size="' + (lab - .5) + '" text-anchor="' + (o.right ? 'end' : 'start') + '">My target ' + t + '%</text></g>'; };
  let open = null;
  const ask2 = () => open || (open = new Promise(ok => {
    const had = get(), d = document.createElement('dialog'); let v = had || 70, over = 0; d.className = 'ask tgd'; d.setAttribute('aria-label', 'My target');
    d.innerHTML = '<div><h2>My target</h2><p>The score you want in your mocks. It’s yours: only you see it.</p><div class="tgr"><button type="button" data-d="-5" aria-label="5 less">' + gi('minus', 24) + '</button><span class="tgv"></span><button type="button" data-d="5" aria-label="5 more">' + gi('plus', 24) + '</button></div><div class="ab"><button type="button" class="btn main" data-ok="1">Save</button><button type="button" class="btn quiet" data-no="1">' + (had ? 'No target' : 'Not now') + '</button></div></div>';
    const draw = () => { d.querySelector('.tgv').innerHTML = ring(v, '<b role="status">' + v + '<i>%</i></b>', 'l-' + lvl(v)); d.querySelector('[data-d="-5"]').disabled = v <= LO; d.querySelector('[data-d="5"]').disabled = v >= HI; }, step = n => { v = Math.max(LO, Math.min(HI, (n > 0 ? Math.floor(v / 5) : Math.ceil(v / 5)) * 5 + n)); draw(); };
    const end = x => { if (over) return; over = 1; open = null; removeEventListener('hashchange', bye); d.classList.add('bye'); setTimeout(() => { try { d.close(); } catch (e) { } d.remove(); ok(x === undefined ? false : set(x)); }, calm() ? 0 : 150); }, bye = () => end();
    d.addEventListener('cancel', e => { e.preventDefault(); end(); }); d.onclick = e => { e.stopPropagation(); if (e.target === d) return end(); const b = e.target.closest('button'); if (!b) return; if (b.dataset.d) step(+b.dataset.d); else if (b.dataset.ok) end(v); else if (had) end(null); else end(); };
    d.onkeydown = e => { if (/^Arrow/.test(e.key)) { e.preventDefault(); step(/Up|Right/.test(e.key) ? 5 : -5); } if (e.key !== 'Escape') e.stopPropagation(); };
    draw(); addEventListener('hashchange', bye); document.body.appendChild(d); d.showModal(); d.querySelector('[data-ok]').focus({ preventScroll: true });
  }));
  const wire = (root, redraw) => { const f = () => { if (!root || !root.isConnected) return removeEventListener('target', f); if (redraw) redraw(get()); }; addEventListener('target', f); };
  addEventListener('target', () => { document.querySelectorAll('.tgl[data-pct]').forEach(b => { b.innerHTML = inner(+b.dataset.pct); }); document.querySelectorAll('.tgs').forEach(b => { b.hidden = !!get(); }); });
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-target]'); if (!b) return; e.preventDefault(); ask2(); });
  document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('g[data-target]')) { e.preventDefault(); ask2(); } });
  const s = document.createElement('style'); s.textContent = `.tgr{display:flex;align-items:center;justify-content:center;gap:18px;margin:20px 0 4px}.tgr button{width:58px;height:58px;border-radius:50%;display:grid;place-items:center;background:var(--tint);color:var(--accent)}.tgr button:active{transform:scale(.94)}.tgr button:disabled{opacity:.35}.tgv .ring{--d:148px;--w:11}.tgv .ring .fi{transition:stroke-dasharray .18s ease-out}.tgv b{font-size:42px;font-weight:800;letter-spacing:-.05em}.tgv b i{font-style:normal;font-size:22px;margin-left:1px}
dialog.ask.tgd .ab .btn.main{background:linear-gradient(100deg,var(--brand),color-mix(in srgb,var(--brand) 76%,var(--brand-2)));color:var(--on-brand);font-weight:800}.tgv .l-hi{--rc:#0A9A6B}.tgv .l-mid{--rc:#F0A400}.tgv .l-lo{--rc:#DC2F24}
.tgt{cursor:pointer;outline:0}.tgt .pt2{text-decoration:underline dotted;text-underline-offset:4px;opacity:.95}.tgt:focus-visible .pt2{text-decoration:underline solid 2px}.tgs[hidden]{display:none}
.sheet.gshare .pic{display:block;width:auto;max-width:100%;height:min(54vh,440px);height:min(54dvh,440px);aspect-ratio:4/5;margin:4px auto 0;border-radius:28px;box-shadow:var(--lift);background:var(--soft)}.sheet.gshare .say{margin:14px 0 12px;text-align:center;font-size:14px;color:var(--ink-2)}.sheet.gshare .two .btn{min-height:54px;font-size:15.5px}
@media (min-width:760px){.sheet.gshare{left:50%;right:auto;top:50%;width:440px;max-height:96vh;transform:translate(-50%,-47%) scale(.98)}.sheet.gshare.in{transform:translate(-50%,-50%)}}
@media (min-width:1000px) and (min-height:640px){.sheet.gshare{width:760px}.sheet.gshare .bd{padding:4px 28px 30px}.sheet.gshare .sh{padding-left:28px;padding-right:18px;padding-top:18px}.sheet.gshare .shg{display:grid;grid-template-columns:auto minmax(0,1fr);gap:32px;align-items:center}.sheet.gshare .pic{height:min(66vh,500px);margin:0}.sheet.gshare .say{margin:0 0 18px;text-align:left;font-size:16px;line-height:1.5}.sheet.gshare .two{grid-template-columns:1fr}}`;
  document.head.appendChild(s);
  return { get, set, ask: ask2, vs, pill, link, line, wire };
})();

window.GNTShare = (function () {
  const NAME = { mock: 'MCQ mock', quick: 'Quick SAQs', paper: 'SAQ exam on paper', quiz: 'Quiz' };
  const half = n => String(n).replace(/^0\.5$/, '½').replace(/\.5$/, '½'), ramp = (x, a, b) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const word = p => p >= 75 ? 'Strong' : p >= 50 ? 'Getting there' : 'Needs work', lvl = p => p >= 75 ? 'hi' : p >= 50 ? 'mid' : 'lo', dur = m => { m = Math.max(1, Math.round(m)); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + String(m % 60).padStart(2, '0') + ' min' : ''); };
  /* the whole gut, one bead for each question (or point); the ones you got are in their subjects' colours */
  async function draw(o) {
    try { await Promise.race([Promise.all(['600', '700', '800'].map(w => document.fonts.load(w + ' 40px "Plus Jakarta Sans"'))), new Promise(r => setTimeout(r, 2500))]); } catch (e) { }
    const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), cs = getComputedStyle(document.documentElement), v = n => cs.getPropertyValue(n).trim();
    const g = x.createLinearGradient(0, 0, W * .35, H); g.addColorStop(0, v('--field-a')); g.addColorStop(1, v('--field-b')); x.fillStyle = g; x.fillRect(0, 0, W, H); const gl = x.createRadialGradient(W, 0, 0, W, 0, 760); gl.addColorStop(0, v('--field-c')); gl.addColorStop(1, v('--field-c') + '00'); x.fillStyle = gl; x.fillRect(0, 0, W, H);
    const F = '"Plus Jakarta Sans",-apple-system,"Segoe UI",Roboto,sans-serif', tx = (s, X, Y, sz, wt, al, sp) => { x.font = wt + ' ' + sz + 'px ' + F; x.letterSpacing = (sp || 0) + 'px'; x.fillStyle = '#fff'; x.globalAlpha = al || 1; x.fillText(s, X, Y); x.globalAlpha = 1; };
    const marks = o.unit === 'mark', of = o.of, pct = o.pct == null ? of ? Math.round(100 * o.right / of) : 0 : Math.round(o.pct), date = new Date(o.at || Date.now()).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
    // the score
    x.textBaseline = 'alphabetic'; tx(o.title || NAME[o.kind] || 'My result', 80, 132, 38, 700, 1, -.6); x.textAlign = 'right'; tx(date, W - 80, 132, 34, 600, .75); x.textAlign = 'left';
    const X = 292, Y = 418, R = 186, a0 = -Math.PI / 2; x.lineCap = 'round'; x.lineWidth = 56; x.strokeStyle = 'rgba(255,255,255,.2)'; x.beginPath(); x.arc(X, Y, R, 0, 7); x.stroke(); x.strokeStyle = { hi: '#5CF2BE', mid: '#FFC94D', lo: '#FFA097' }[lvl(pct)]; if (pct) { x.beginPath(); x.arc(X, Y, R, a0, a0 + Math.PI * 2 * pct / 100); x.stroke(); }
    x.textAlign = 'center'; tx(pct + '%', X - 4, Y + 44, pct > 99 ? 104 : 122, 800, 1, -6); x.textAlign = 'left'; let z = 96; const wd = word(pct), wide = () => { x.font = '800 ' + z + 'px ' + F; x.letterSpacing = -z * .045 + 'px'; return x.measureText(wd).width; }; while (wide() > W - 60 - 556 && z > 40) z -= 2;
    tx(wd, 552, 420, z, 800, 1, -z * .045); tx(half(o.right) + ' of ' + half(of) + (marks ? ' marks' : ''), 554, 482, 44, 700, 1, -1); if (o.mins > 0) tx('in ' + dur(o.mins), 554, 536, 40, 600, .92, -.8);
    // the gut
    const k = 2.62, oy = 742, sh = p => [p[0] * k, p[1] * k + oy, 8.4 * k], pt = [[-24, 24], [20, 28], [60, 34], [84, 41], [100, 51], [117, 65], [138, 66], [152, 56], [163, 51]].map(sh), c0 = 172 * k, p = 91, n = 5, a = 172, mid = 50 * k + oy, col = 42, xe = c0 + n * p;
    for (let i = 0; i <= n * 14; i++) { const f = i / 14, e = Math.min(1, f / .8) * Math.min(1, (n - f) / .8); pt.push([c0 + f * p - Math.sin(2 * Math.PI * f) * p * .16 * e, mid - Math.sin(Math.PI * f) * a * (.35 + .65 * e), 8.2 * k]); }
    for (let q = xe + p * .5; q < W + 160; q += p * .5) pt.push([q, mid + 6, 21.5 + (col - 21.5) * ramp(q, xe, xe + p * 1.2)]);
    const T = tract(pt, 4), d = new Path2D(T.outline(0, (q, l) => { const y = ramp(q[0], xe + p * .7, xe + p * 1.5); return y ? y * (Math.pow(Math.abs(Math.sin(l / 72 * Math.PI)), .75) * 12 - 6) : 0; })), s0 = new Path2D('M82 46C74 22 84 6 100 6C117 6 121 20 124 34C127 48 138 52 150 47C157 44 162 44 169 44L169 56C162 58 160 63 155 70C145 85 128 92 112 87C94 81 86 66 82 46Z'), st2 = new Path2D(); st2.addPath(s0, new DOMMatrix([k, 0, 0, k, 0, oy]));
    x.lineJoin = 'round'; x.strokeStyle = x.fillStyle = v('--wall'); x.lineWidth = 18; [st2, d].forEach(q => { x.stroke(q); x.fill(q); }); x.fillStyle = v('--lumen'); [st2, d].forEach(q => x.fill(q));
    const B = o.items || []; let lo = 0, hi = T.L; while (T.at(lo)[0] < 30) lo += 2; while (T.at(hi)[0] > W - 30) hi -= 2; const gap = B.length > 1 ? (hi - lo) / (B.length - 1) : 0, r = Math.min(13.5, B.length > 1 ? gap * .39 : 13.5);
    B.forEach(([s, ok], i) => { const q = T.at(B.length > 1 ? lo + gap * i : (lo + hi) / 2); x.beginPath(); x.arc(q[0], q[1], ok ? r : r * .46, 0, 7); x.fillStyle = ok ? hueS(s) : v('--rest'); x.fill(); });
    // the foot
    if (B.length) tx(marks ? 'Every coloured bead is a point I got' : 'Every coloured bead is a question I got right', 80, 1158, 34, 600, .85, -.4);
    x.save(); x.translate(80, 1204); x.scale(1.9, 1.9); x.beginPath(); x.arc(20, 20, 22.5, 0, 7); x.fillStyle = '#fff'; x.fill(); x.beginPath(); x.arc(20, 20, 20, 0, 7); x.fillStyle = v('--brand'); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 6.4; x.lineCap = 'round'; x.stroke(new Path2D('M27.6 11.9A11 11 0 1 0 31 20.6H22.4')); x.beginPath(); x.arc(22.4, 20.6, 4.3, 0, 7); x.fillStyle = '#F8705F'; x.fill(); x.restore();
    tx('GNT Prep', 182, 1238, 38, 800, 1, -1); tx('by Hamad Almuzaini 446', 182, 1274, 28, 600, .92); return c;
  }
  let busy = false;
  const share = async o => { if (busy) return; busy = true;
    try {
      const c = await draw(o), url = c.toDataURL('image/png'), blob = await new Promise(r => c.toBlob(r, 'image/png')), S = sheet('Share my result', '<div class="shg"><img class="pic" alt="A picture of your result" src="' + url + '"><div><p class="say">Your name isn’t on it, only the score.</p><div class="two"><button type="button" class="btn main" data-s="save"></button><button type="button" class="btn" data-s="copy"></button></div></div></div>');
      S.el.classList.add('gshare'); S.el.setAttribute('aria-modal', 'true'); const bs = S.el.querySelector('[data-s=save]'), bc = S.el.querySelector('[data-s=copy]'), lab = (b, i, t) => { b.innerHTML = gi(i, 19) + t; };
      lab(bs, 'download', 'Save picture'); lab(bc, 'copy', 'Copy picture'); bs.focus({ preventScroll: true });
      addEventListener('hashchange', () => S.close(), { once: true });
      bs.onclick = async () => { const f = new File([blob], 'gnt-prep-result.png', { type: 'image/png' });
        if (window.GNTIcon && GNTIcon.ios && navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch (e) { } return; }   // an iPhone saves a picture from its own share sheet
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'gnt-prep-result.png'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); lab(bs, 'check', 'Saved'); };
      bc.onclick = async () => { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]); lab(bc, 'check', 'Copied'); } catch (e) { lab(bc, 'copy', 'Couldn’t copy'); } };
    } finally { busy = false; } };
  share.picture = draw;   // the canvas itself, for tests
  return share;
})();
