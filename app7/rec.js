/* A lecture's recording inside its page: Google Drive's own player, so only people the video is shared with can watch. Times = when the doctor says each part. */
window.GNTRec = (() => {
  'use strict';
  /* when each part of a lecture is said, in seconds: s = sections by their title, k = the points he stressed by number, x = what the list of parts calls a second time */
  const TIMES = { 'physiology-l9': {
    s: [
      ['Bilirubin: what it is and why it is excreted', [128]],
      ['Conjugated vs unconjugated bilirubin', [256]],
      ['Formation of bilirubin', [446, 636]],
      ['Hepatic uptake, conjugation and excretion', [680, 1152]],
      ['Dubin-Johnson and Crigler-Najjar syndromes', [927]],
      ['Fate of bilirubin in the gut', [1280]],
      ['Normal levels and when jaundice appears', [1463]],
      ['Main causes of jaundice', [1708]],
      ['Definition and classification of jaundice', [1775]],
      ['Pre-hepatic (hemolytic) jaundice', [1878]],
      ['Hepatic (hepatocellular) jaundice', [2371, 3480]],
      ['Post-hepatic (obstructive) jaundice', [2735]],
      ['Types of jaundice table', [3115]],
      ['Gallstones', [3300]]],
    k: { 1: [1899], 2: [1997, 2052], 3: [2133, 2210], 4: [3115], 5: [2371, 2465], 6: [2893], 7: [831, 927], 8: [463, 636], 9: [1202, 1280, 1404], 10: [256], 11: [605], 12: [3480], 13: [1463, 1817], 14: [1708], 15: [3300] },
    x: { 636: 'Formation, told again as a story', 1152: 'Normal uptake again, with the numbers', 3480: 'A student asks: why is urobilinogen zero?' } } };
  const q = (s, r = document) => r.querySelector(s), qa = (s, r = document) => [...r.querySelectorAll(s)], esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const clock = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'), nz = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const svg = (p, w = 22, f) => '<svg width="' + w + '" height="' + w + '" viewBox="0 0 24 24" fill="' + (f ? 'currentColor' : 'none') + '" stroke="' + (f ? 'none' : 'currentColor') + '" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  const I = { play: '<path d="M8 5.300c0-1 1-1.600 1.900-1.100l10.200 6.200c.9.500.9 1.800 0 2.300L9.900 18.900C9 19.400 8 18.800 8 17.800z"/>', x: '<path d="M5.500 5.500l13 13M18.500 5.500l-13 13"/>', list: '<path d="M9 6h11M9 12h11M9 18h11M4.500 6h.01M4.500 12h.01M4.500 18h.01"/>', big: '<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/>', small: '<path d="M20 10h-6V4M14 10l6.500-6.500M4 14h6v6M10 14l-6.500 6.500"/>', out: '<path d="M8 16 17.500 6.500M9 6.500h8.500V15"/>' };
  const css = `
.rc{position:fixed;z-index:66;display:flex;flex-direction:column;overflow:hidden;background:#0A1F1D;color:#fff;font-family:"Plus Jakarta Sans",system-ui,sans-serif;-webkit-tap-highlight-color:transparent}.rc[hidden]{display:none}
.rc button,.rc a{font-family:inherit;color:inherit}.rc .rt{display:flex;align-items:center;gap:2px;flex:none;height:52px;padding:0 6px 0 16px;user-select:none;-webkit-user-select:none}.rc .rt b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:15.5px;font-weight:800;letter-spacing:-.01em}
.rc .ib{flex:none;display:grid;place-items:center;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:none;cursor:pointer}.rc .ib:hover{background:#ffffff1c}.rc .ib[aria-pressed=true]{background:#fff;color:#0A1F1D}.rc :is(button,a):focus-visible{outline:3px solid #FFC629;outline-offset:-3px}
.rc .rv{position:relative;flex:none;background:#000;aspect-ratio:16/9;overflow:hidden}.rc .rv iframe{position:absolute;inset:0;width:100%;height:100%;border:0;opacity:0;transition:opacity .2s}.rc .rv iframe.in{opacity:1}.rc .rw{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:12px;font-size:15px;font-weight:700}.rc .rw i{width:38px;height:38px;border-radius:50%;border:4px solid #ffffff33;border-top-color:#FFC629;animation:rc-s .8s linear infinite}@keyframes rc-s{to{transform:rotate(1turn)}}
.rc .rl{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:8px}.rc .rl button{display:grid;grid-template-columns:58px 1fr;align-items:baseline;gap:4px;width:100%;padding:12px 12px 12px 10px;border:0;border-radius:16px;background:none;text-align:start;font-size:15.5px;font-weight:600;line-height:1.35;cursor:pointer}.rc .rl button:hover{background:#ffffff14}.rc .rl button b{color:#FFC629;font-weight:800;font-variant-numeric:tabular-nums}.rc .rl button[aria-current=true]{background:#FFC629;color:#0B2F2B}.rc .rl button[aria-current=true] b{color:#0B2F2B}
.rc .rf{flex:none;display:flex;align-items:center;flex-wrap:wrap;gap:4px 18px;padding:6px 18px 12px;font-size:14px;font-weight:700}.rc .rf :is(a,button){display:inline-flex;align-items:center;gap:7px;min-height:44px;padding:0;border:0;background:none;color:#D5EBE6;font-size:14.5px;font-weight:700;text-decoration:none;cursor:pointer}.rc .rf .go{padding:0 20px;border-radius:99px;background:#FFC629;color:#0B2F2B;font-weight:800}.rc .rh{margin:0 18px 14px;padding:14px 16px;border-radius:18px;background:#ffffff14;font-size:15px;line-height:1.5}.rc .rh[hidden]{display:none}.rc .rh ol{margin:0;padding-inline-start:20px}.rc .rh li+li{margin-top:6px}
.rc.mini{border-radius:24px;box-shadow:0 20px 50px -14px rgba(0,0,0,.65),0 0 0 1px rgba(255,255,255,.09)}.rc.mini .rt{cursor:grab;touch-action:none}.rc.mini .rt:active{cursor:grabbing}.rc.mini .rf,.rc.mini .rh{display:none}.rc.mini .rl{max-height:0;padding-block:0}.rc.mini.ls .rl{max-height:min(38vh,300px);padding-block:8px}.rc .rz{display:none}.rc.mini .rz{position:absolute;z-index:3;left:0;top:52px;width:26px;height:44px;display:block;padding:0;border:0;background:none;cursor:ew-resize;touch-action:none}.rc.mini .rz::after{content:"";position:absolute;left:6px;top:8px;width:5px;height:28px;border-radius:9px;background:#ffffffa6;box-shadow:0 0 0 1px #00000055}.rc.mv iframe{pointer-events:none}
.rc.full{inset:0;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}.rc.full .rt{height:64px;padding:0 12px 0 22px}.rc.full .rt b{font-size:19px}
@media (orientation:landscape) and (min-width:900px){.rc.full{display:grid;grid-template:64px minmax(0,1fr) auto/minmax(0,1fr) 350px}.rc.full[hidden]{display:none}.rc.full .rt{grid-column:1/-1}.rc.full .rv{grid-column:1;grid-row:2;aspect-ratio:auto;margin:0 0 0 18px;border-radius:22px}.rc.full .rl{grid-column:2;grid-row:2;padding:0 14px}.rc.full .rf{grid-column:1/-1;grid-row:3}.rc.full .rh{grid-column:1;grid-row:2;align-self:end;z-index:2;background:#123A36;margin:0 18px 18px 36px;max-width:520px}}
.rc.full .ls-b{display:none}
.hr{display:inline-flex;align-items:center;gap:7px;min-height:36px;padding:0 14px 0 10px;border:0;border-radius:99px;background:#0F766E;color:#fff;font:800 14.5px/1 "Plus Jakarta Sans",system-ui,sans-serif;letter-spacing:0;font-variant-numeric:tabular-nums;white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:transparent}.hr:active{filter:brightness(.92)}.hr[aria-pressed=true]{background:#FFC629;color:#0B2F2B}.hr:focus-visible{outline:3px solid #FFC629;outline-offset:2px}.hrs{display:inline-flex;flex-wrap:wrap;gap:8px;vertical-align:middle}.n-hd .hr{background:#fff;color:#0B2F2B}.n-hd .hr[aria-pressed=true]{background:#FFC629}.n-hd .hrs{position:relative;z-index:1}.hr+.hr{padding-left:8px}h2+.hrs{display:flex;margin:-2px 0 14px}.smp>.hrs{display:flex;margin:10px 0 2px}.n-b2>.hrs{display:flex;margin:4px 0 12px}
html.rcm .ik-fab{bottom:var(--rcb,98px)!important}html.rcl .ik-fab{visibility:hidden}html.rcm .nxt .n-lay{padding-bottom:var(--rcp,140px)!important}
@media (prefers-reduced-motion:reduce){.rc .rw i{animation-duration:3s}}@media print{.rc,.hrs{display:none!important}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.append(st);

  let map = null, cur = null, at = -1, host = null, pushed = 0, skip = 0, mode = '', after = null;
  const user = () => window.GNTSync && GNTSync.user() || '';
  async function files() { if (map) return map; try { const c = sessionStorage.getItem('gnx_rec'); if (c) return map = JSON.parse(c); } catch (e) { } const r = await GNTSync.api('app/rec'); if (!r.ok) throw Error('rec ' + r.status); const j = await r.json(); return map = JSON.parse(j.fields.code.stringValue); }
  const parts = l => { const T = TIMES[l]; if (!T) return []; return T.s.flatMap(([t, a]) => a.map((s, i) => ({ s, t: i ? T.x[s] || t + ', again' : t }))).sort((a, b) => a.s - b.s); };
  const UI = 'gnt_rec_ui'; let ui = { w: 440, r: 18, b: 92 }; try { Object.assign(ui, JSON.parse(localStorage.getItem(UI) || '{}')); } catch (e) { } const keep = () => { try { localStorage.setItem(UI, JSON.stringify(ui)); } catch (e) { } };
  const phone = () => innerWidth < 700;

  function build() {
    host = document.createElement('section'); host.className = 'rc'; host.hidden = true; host.setAttribute('aria-label', 'Lecture recording');
    host.innerHTML = '<div class="rt"><b></b><button type="button" class="ib ls-b" aria-label="Parts of the lecture" aria-pressed="false">' + svg(I.list) + '</button><button type="button" class="ib sz" aria-label="Bigger">' + svg(I.big) + '</button><button type="button" class="ib cl" aria-label="Close the recording">' + svg(I.x) + '</button></div><div class="rv"><div class="rw" role="status"><i></i>Opening the recording</div></div><div class="rl"></div><div class="rh" hidden></div><div class="rf"><button type="button" class="go">Read the notes with it</button><a class="dr" target="_blank" rel="noopener">' + svg(I.out, 18) + 'Open in Google Drive</a><button type="button" class="np">It doesn’t play</button></div><button type="button" class="rz" aria-label="Resize"></button>';
    document.body.append(host);
    q('.cl', host).onclick = () => close(); q('.sz', host).onclick = () => mode === 'full' ? small() : full(); q('.ls-b', host).onclick = e => { const o = host.classList.toggle('ls'); e.currentTarget.setAttribute('aria-pressed', o); place(); if (o) { const c = q('.rl [aria-current=true]', host); if (c) c.scrollIntoView({ block: 'nearest' }); } };
    q('.go', host).onclick = () => { const l = cur, to = () => { if (!location.hash.startsWith('#/x/r/' + l)) location.hash = '#/x/r/' + l; }; if (pushed) after = to; small(); if (!after) to(); };
    q('.np', host).onclick = () => { const h = q('.rh', host); h.hidden = !h.hidden; };
    const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
    q('.rh', host).innerHTML = '<ol>' + (ios ? '<li>Tap Open in Google Drive once, sign in with the Google account the recordings are shared with, then come back and try again.</li><li>If Safari asks to let Google use cookies here, choose Allow.</li><li>Still nothing? In Settings, open Apps, then Safari, and turn off Prevent Cross-Site Tracking.</li>' : '<li>Sign in to Google in this browser with the account the recordings are shared with, then try again.</li><li>If your browser blocks third-party cookies, allow them for this site.</li>') + '</ol>';
    /* the small window: drag by its bar, resize by its left edge */
    const t = q('.rt', host), z = q('.rz', host); let d = null;
    const begin = (e, k) => { if (mode !== 'mini' || phone() || e.target.closest('.ib')) return; d = { k, x: e.clientX, y: e.clientY, r: ui.r, b: ui.b, w: ui.w, id: e.pointerId }; e.currentTarget.setPointerCapture(e.pointerId); host.classList.add('mv'); e.preventDefault(); };
    t.addEventListener('pointerdown', e => begin(e, 'm')); z.addEventListener('pointerdown', e => begin(e, 'z'));
    for (const el of [t, z]) { el.addEventListener('pointermove', e => { if (!d || e.pointerId !== d.id) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (d.k === 'm') { ui.r = d.r - dx; ui.b = d.b - dy; } else ui.w = d.w - dx; place(); }); for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => { if (d) { d = null; host.classList.remove('mv'); keep(); } }); }
    z.addEventListener('keydown', e => { const k = { ArrowLeft: 40, ArrowRight: -40 }[e.key]; if (k) { ui.w += k; place(); keep(); e.preventDefault(); } });
    host.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); mode === 'full' ? back1() : close(); } });
  }
  function place() {
    const H = document.documentElement; if (mode !== 'mini') { host.style.cssText = ''; H.classList.remove('rcm', 'rcl'); return; }
    const foot = q('.nxt .n-foot'), dock = document.getElementById('dock'), low = (foot && foot.offsetHeight || dock && dock.offsetHeight || 0) + 10;
    if (phone()) host.style.cssText = 'left:8px;right:8px;bottom:' + low + 'px';
    else { ui.w = Math.max(280, Math.min(ui.w, innerWidth - 40, (innerHeight - 150) * 16 / 9)); host.style.cssText = 'width:' + ui.w + 'px;right:0;bottom:0'; const h = host.offsetHeight; ui.r = Math.max(8, Math.min(ui.r, innerWidth - ui.w - 8)); ui.b = Math.max(8, Math.min(ui.b, innerHeight - h - 8)); host.style.right = ui.r + 'px'; host.style.bottom = ui.b + 'px'; }
    const q1 = host.getBoundingClientRect(), corner = innerWidth - q1.right < 190 && innerHeight - q1.bottom < 170; H.classList.add('rcm'); H.classList.toggle('rcl', phone() && host.classList.contains('ls')); H.style.setProperty('--rcb', corner ? Math.min(innerHeight - 130, innerHeight - q1.top + 14) + 'px' : '98px'); H.style.setProperty('--rcp', innerHeight - q1.bottom < 200 ? innerHeight - q1.top + 40 + 'px' : '140px');
  }
  const src = (id, s) => 'https://drive.google.com/file/d/' + encodeURIComponent(id) + '/preview?' + (s ? 't=' + Math.round(s) + 's&' : '') + 'autoplay=1';
  function load(id, s) { // a new frame each time: changing the old one's address would fill the Back button with old minutes
    const v = q('.rv', host), old = q('iframe', v), f = document.createElement('iframe'); f.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture; storage-access'; f.allowFullscreen = true; f.title = 'Recording'; f.src = src(id, s); if (old) old.remove(); q('.rw', v).hidden = false; f.onload = () => f.classList.add('in'); v.append(f);
  }
  async function play(l, s, m) {
    let F; try { F = (await files())[l]; } catch (e) { F = null; } if (!F || !F.length) { if (typeof toast === 'function') toast('The recording didn’t open. Try again.'); return; }
    if (!host) build(); const was = cur; cur = l; at = s == null ? -1 : s; const T = TIMES[l], P = parts(l), id = F[0].id; host.dataset.l = l;
    if (was !== l) { q('.rl', host).innerHTML = P.map(p => '<button type="button" data-s="' + p.s + '"><b>' + clock(p.s) + '</b><span>' + esc(p.t) + '</span></button>').join(''); q('.rl', host).onclick = e => { const b = e.target.closest('button'); if (b) play(l, +b.dataset.s); }; q('.ls-b', host).hidden = !P.length; q('.dr', host).href = 'https://drive.google.com/file/d/' + encodeURIComponent(id) + '/view'; }
    const near = P.filter(p => p.s <= (s || 0) + 1).pop(); q('.rt b', host).textContent = s == null ? 'Recording' : near ? near.t : 'Recording';
    qa('.rl button', host).forEach(b => b.setAttribute('aria-current', near && s != null && +b.dataset.s === near.s)); load(id, s); host.hidden = false;
    if (m || !mode) m === 'full' ? full() : small(); marks();
  }
  function full() { mode = 'full'; host.classList.remove('mini'); host.classList.add('full'); document.documentElement.classList.remove('rcm', 'rcl'); document.documentElement.style.overflow = 'hidden'; const b = q('.sz', host); b.innerHTML = svg(I.small); b.setAttribute('aria-label', 'Small window'); q('.go', host).hidden = location.hash.startsWith('#/x/r/' + cur); if (!pushed) { pushed = 1; history.pushState({ recst: 1 }, '', location.href); } place(); }
  function small() { if (mode === 'full') back1(1); mode = 'mini'; host.classList.remove('full'); host.classList.add('mini'); document.documentElement.style.overflow = ''; const b = q('.sz', host); b.innerHTML = svg(I.big); b.setAttribute('aria-label', 'Bigger'); q('.rh', host).hidden = true; place(); }
  function back1(quiet) { if (pushed) { pushed = 0; skip = 1; setTimeout(() => { skip = 0; }, 900); history.back(); } if (!quiet) close(); }
  function close() { if (!host || host.hidden) return; if (mode === 'full' && pushed) { pushed = 0; skip = 1; setTimeout(() => { skip = 0; }, 900); history.back(); } mode = ''; at = -1; const f = q('iframe', host); if (f) f.remove(); host.hidden = true; host.classList.remove('full', 'mini', 'ls'); q('.ls-b', host).setAttribute('aria-pressed', false); document.documentElement.classList.remove('rcm', 'rcl'); document.documentElement.style.overflow = ''; marks(); }
  const back = () => { if (skip) { skip = 0; const f = after; after = null; if (f) setTimeout(f); return true; } if (pushed) { pushed = 0; close(); return true; } return false; };

  /* Hear it: beside each section and each point he stressed */
  const here = () => { const p = location.hash.replace(/^#\/?/, '').split('/'); return p[0] === 'x' ? p[2] : p[0]; };
  const pills = (l, a) => '<span class="hrs">' + a.map((s, i) => '<button type="button" class="hr" data-l="' + l + '" data-s="' + s + '" aria-label="Hear it at ' + clock(s) + '">' + svg(I.play, 17, 1) + (i ? '' : 'Hear it ') + clock(s) + '</button>').join('') + '</span>';
  function dress() {
    const l = here(), T = TIMES[l]; if (!T || !user()) return; const app = document.getElementById('app'), find = t => { const k = nz(t), r = T.s.find(x => nz(x[0]) === k); return r && r[1]; }, put = (el, where, a) => { if (el && a && !el.dataset.hr) { el.dataset.hr = 1; el.insertAdjacentHTML(where, pills(l, a)); } };
    const hd = q('.n-hd', app); if (hd) { const a = find((q('h1', hd) || {}).textContent); if (a) { const c = q('.chips', hd); c ? put(c, 'beforeend', a) : put(q('h1', hd), 'afterend', a); } }
    qa('.n-body h2.m-sub:not(.n-h0)', app).forEach(h => put(h, 'afterend', find(h.textContent)));
    const K = qa('.m-ask[data-k]', app); K.forEach(e => put(q('.n-b2', e), 'afterbegin', T.k[e.dataset.k]));
    if (T.names) qa('.smb .smp', app).forEach(e => { const b = q('b', e), k = b && T.names[nz(b.textContent)]; if (k) put(b, 'afterend', T.k[k]); });
  }
  function marks() { qa('.hr').forEach(b => b.setAttribute('aria-pressed', !!mode && b.dataset.l === cur && +b.dataset.s === at)); }
  /* the titles of the stressed points, so their pink boxes inside the sections get their minute too */
  TIMES['physiology-l9'].names = Object.fromEntries([[1, 'Pre-hepatic jaundice: be able to give at least three causes'], [2, 'Why conjugated bilirubin in urine is ZERO in pre-hepatic jaundice'], [3, 'Pre-hepatic: urobilinogen HIGH in urine, stool DARKER'], [4, 'The three-type table: which bilirubin fraction rises in each type'], [5, 'Hepatic jaundice: BOTH direct and indirect bilirubin rise'], [6, 'Post-hepatic: bilirubin formation and conjugation are NORMAL; conjugated greater than unconjugated'], [7, 'MRP2 secretion into bile is the rate-limiting step; Dubin-Johnson and Crigler-Najjar'], [8, 'Steps of bilirubin formation, with the two enzymes'], [9, 'Normal fate of bilirubin with the percentages'], [10, 'Conjugated vs unconjugated bilirubin'], [11, 'Binding to albumin is transport only, it is NOT conjugation'], [12, 'Why urine urobilinogen is ZERO in hepatic jaundice'], [13, 'Normal total bilirubin, thresholds and definition of jaundice'], [14, 'The five main mechanisms of jaundice'], [15, 'Causes of gallstones']].map(([k, t]) => [nz(t), k]));
  document.addEventListener('click', e => {
    const h = e.target.closest && e.target.closest('.hr'); if (h) { e.preventDefault(); e.stopPropagation(); return void play(h.dataset.l, +h.dataset.s, mode === 'full' ? 'full' : 'mini'); }
    const a = e.target.closest && e.target.closest('#app a[data-w^=rec]'); if (a && !e.ctrlKey && !e.metaKey && !e.shiftKey && user()) { const l = here(); if (TIMES[l]) { e.preventDefault(); e.stopPropagation(); play(l, null, 'full'); } }
  }, true);
  let tk = 0; const look = () => { if (tk) return; tk = setTimeout(() => { tk = 0; if (!user() || document.documentElement.classList.contains('ospe')) { close(); return; } dress(); marks(); const a = q('#app a[data-w^=rec]'); if (a && TIMES[here()] && !a.dataset.hr) { a.dataset.hr = 1; const s = q('small', a); if (s) s.textContent = 'Watch it here, or jump to any part'; } if (mode === 'mini') place(); }, 60); };
  new MutationObserver(look).observe(document.getElementById('app') || document.body, { childList: true, subtree: true }); addEventListener('hashchange', look); addEventListener('resize', () => mode && place()); look();
  return { play, close, back, get mode() { return mode; } };
})();
