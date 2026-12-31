// Text size (Settings), for this device only (gnt_text): a phone and a laptop can differ
window.GNTText = { sets: [['', 'Normal', 17], ['l', 'Large', 21], ['xl', 'Largest', 25]], by: { l: 1.12, xl: 1.24 },
  now(){ let c = ''; try{ c = localStorage.getItem('gnt_text') || ''; }catch(e){} return GNTText.by[c] ? c : ''; },
  scale(){ return document.body && document.body.classList.contains('reading') ? 1 : GNTText.by[GNTText.now()] || 1; },
  apply(){ const c = GNTText.now(), d = document.documentElement; if(c) d.setAttribute('data-text', c); else d.removeAttribute('data-text'); if(window.GNTMedia) GNTMedia.fit(); },
  set(c){ try{ c ? localStorage.setItem('gnt_text', c) : localStorage.removeItem('gnt_text'); }catch(e){} GNTText.apply(); dispatchEvent(new Event('resize')); } };
// Larger text zooms the page, so the page has fewer px across: every "(max-width: 350px)" in the css then counts in zoomed px, and a phone with
// large text gets the narrow layout instead of a squeezed one. Light or dark chosen by hand (gnt_dark) also answers the older "(prefers-color-scheme: dark)" rules.
window.GNTMedia = (() => { const was = new WeakMap(), num = /((?:min|max)-width:\s*)([\d.]+)px/g; let t = 0;
  const hand = () => { let v = ''; try{ v = localStorage.getItem('gnt_dark') || ''; }catch(e){} return v==='d' || v==='l' ? v : ''; };
  const walk = (L, z, h) => { for(const r of L){
    if(r instanceof CSSMediaRule){ const cur = r.media.mediaText; let o = was.get(r); if(o===undefined && (z!==1 && /width/.test(cur) || h && /prefers-color-scheme/.test(cur))) was.set(r, o = cur);
      if(o!==undefined){ let n = o.replace(num, (_, a, b) => a + Math.round(b*z*100)/100 + 'px'); if(h) n = n.replace(/\(prefers-color-scheme:\s*(dark|light)\)/g, (_, k) => (k==='dark') === (h==='d') ? '(min-width: 0px)' : '(max-width: 0px)'); if(n !== cur) r.media.mediaText = n; } }
    if(r.cssRules && r.cssRules.length) walk(r.cssRules, z, h); } };
  const fit = () => { const z = GNTText.by[GNTText.now()] || 1, h = hand(); for(const s of document.styleSheets){ try{ walk(s.cssRules, z, h); }catch(e){} } };   // the fonts' sheet can't be read, and needn't be
  new MutationObserver(m => { if(m.some(x => [...x.addedNodes].some(n => /^(STYLE|LINK)$/.test(n.nodeName)))){ clearTimeout(t); t = setTimeout(fit, 0); } }).observe(document.head, { childList: true });
  addEventListener('load', fit); return { fit }; })();
GNTText.apply();
// How a question stands on a wide screen, for this device only (gnt_view): '' = the question at the left and its answers at the right, 'one' = one below the other in a single column.
// The css does all of it (html[data-view=one]), so a change works at once in the middle of a question; the event 'view' is for pages that are drawn differently (a result's review).
window.GNTView = (() => { const wide = matchMedia('(min-width:1000px)'), rd = k => { try{ return localStorage.getItem(k) || ''; }catch(e){ return ''; } }, wr = (k, v) => { try{ v ? localStorage.setItem(k, v) : localStorage.removeItem(k); }catch(e){} };
  const one = () => rd('gnt_view')==='one', apply = () => { const d = document.documentElement; if(one()) d.setAttribute('data-view', 'one'); else d.removeAttribute('data-view'); }, known = () => wr('gnt_viewseen', '1'), KINDS = [['', 'viewtwo', 'Side by side'], ['one', 'viewone', 'One column']];
  const set = v => { const E = [...document.querySelectorAll('.opt.mine,.ansr,.stem,.ans')].filter(e => e.offsetParent), R = e => e.getBoundingClientRect().top, a = scrollY > 10 && (E.find(e => R(e) > 60 && R(e) < innerHeight) || E[0]), y = a && R(a);   // what the person is looking at stays where it is
    wr('gnt_view', v==='one' ? 'one' : ''); known(); apply(); document.querySelectorAll('[data-vw]').forEach(b => b.setAttribute('aria-pressed', b.dataset.vw===v)); document.querySelectorAll('.vw').forEach(e => e.classList.remove('fresh')); dispatchEvent(new Event('view'));
    if(a && a.isConnected) scrollTo({ top: scrollY + R(a) - y, behavior: 'instant' }); };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-vw]'); if(b) set(b.dataset.vw); });
  // the little switch. The first time it says what it is for, until it is used or the person goes on to another page
  const html = () => { const f = !rd('gnt_viewseen'); if(f && wide.matches) addEventListener('hashchange', known, { once: true }); return '<span class="vw'+(f ? ' fresh' : '')+'" role="group" aria-label="View of the question"><em>Choose your view</em>'+KINDS.map(k => '<button type="button" data-vw="'+k[0]+'" aria-pressed="'+((k[0]==='one')===one())+'" aria-label="'+k[2]+'" title="'+k[2]+'">'+gi(k[1], 20)+'</button>').join('')+'</span>'; };
  apply(); return { one, set, html, split: () => wide.matches && !one(), wide, can: () => Math.max(screen.width, screen.height) >= 1000, KINDS }; })();
// Light or dark chosen by hand (Settings), for this device only (gnt_dark: 'l' or 'd'; nothing = as the device). The first script in index.html reads it before the page is drawn.
window.GNTDark = { now(){ let v = ''; try{ v = localStorage.getItem('gnt_dark') || ''; }catch(e){} return v==='d' || v==='l' ? v : ''; },
  set(v){ try{ v==='d' || v==='l' ? localStorage.setItem('gnt_dark', v) : localStorage.removeItem('gnt_dark'); }catch(e){} if(window.gntDark) gntDark(); GNTMedia.fit(); if(window.GNTLook) GNTLook.apply(); } };
// Site colours (Settings), saved with the account like the rest (gntp_look). Set before the page is drawn, so it never flashes teal first.
window.GNTLook = { sets: [['', 'Teal', '#0F766E', '#14B8A6'], ['ocean', 'Ocean', '#1D4ED8', '#3B82F6'], ['berry', 'Berry', '#9D174D', '#DB2777'], ['sunset', 'Sunset', '#B4430E', '#F97316'], ['forest', 'Forest', '#3F6212', '#65A30D'], ['graphite', 'Graphite', '#334155', '#64748B']],
  now(){ let c = ''; try{ c = (JSON.parse(localStorage.getItem('gntp_look') || 'null') || {}).c || ''; }catch(e){} return GNTLook.sets.some(x => x[0] === c) ? c : ''; },
  apply(){ const c = GNTLook.now(), d = document.documentElement; if(c) d.setAttribute('data-look', c); else d.removeAttribute('data-look'); const m = document.querySelector('meta[name=theme-color]'); if(m) m.content = getComputedStyle(d).getPropertyValue('--field-a').trim() || GNTLook.sets.find(x => x[0] === c)[2]; },
  set(c){ try{ localStorage.setItem('gntp_look', JSON.stringify({ c, at: Date.now() })); }catch(e){} GNTLook.apply(); } };
GNTLook.apply();
// The icon on the Home Screen (gntp_icon: s picture, c colour), saved with the account. The phone reads these two links at the moment the site is added.
window.GNTIcon = { pics: [['gnt',''],['steth','🩺'],['brain','🧠'],['heart','🫀'],['lungs','🫁'],['bone','🦴'],['tooth','🦷'],['blood','🩸'],['dna','🧬'],['microbe','🦠'],['pill','💊'],['scope','🔬'],['books','📚'],['cap','🎓'],['coffee','☕'],['moon','🌙'],['star','⭐'],['fire','🔥'],['rocket','🚀'],['palm','🌴'],['cool','😎']],
  cols: [['teal','Teal','#0F766E','#14B8A6'],['ocean','Ocean','#1D4ED8','#3B82F6'],['berry','Berry','#9D174D','#DB2777'],['sunset','Sunset','#B4430E','#F97316'],['forest','Forest','#3F6212','#65A30D'],['graphite','Graphite','#1E293B','#64748B']],
  now(){ let v = null; try{ v = JSON.parse(localStorage.getItem('gntp_icon') || 'null'); }catch(e){} v = v || {}; return { s: GNTIcon.pics.some(x=>x[0]===v.s) ? v.s : 'gnt', c: GNTIcon.cols.some(x=>x[0]===v.c) ? v.c : 'teal' }; },
  url(){ const v = GNTIcon.now(); return 'icons/'+v.s+'-'+v.c; },
  // A picture of the person's own: a small copy in this browser only (never sent to the site, not saved with the account).
  own(){ try{ const v = localStorage.getItem('gnt_icon_own'); return v && v.startsWith('data:image/') ? v : ''; }catch(e){ return ''; } },
  async setOwn(small, big){ localStorage.setItem('gnt_icon_own', small); try{ const c = await caches.open('gnt-icon'); await c.put('own.png', new Response(big, { headers: { 'Content-Type': 'image/png', 'Cache-Control': 'no-store' } })); await navigator.serviceWorker.register('icon-sw.js'); await Promise.race([navigator.serviceWorker.ready, new Promise(d => setTimeout(d, 4000))]); if(!navigator.serviceWorker.controller) await Promise.race([new Promise(d => navigator.serviceWorker.addEventListener('controllerchange', d, { once: true })), new Promise(d => setTimeout(d, 2000))]); }catch(e){} GNTIcon.apply(); },
  dropOwn(){ try{ localStorage.removeItem('gnt_icon_own'); }catch(e){} try{ caches.delete('gnt-icon'); navigator.serviceWorker.getRegistrations().then(l => l.forEach(x => x.unregister())).catch(()=>{}); }catch(e){} },
  ios: /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1),
  // iPhones on iOS 27 often don't load the icon from its address and show a grey letter; written into the page itself, it works.
  touch(a, src){ const im = new Image(); im.onload = () => { try{ const c = document.createElement('canvas'); c.width = c.height = 180; c.getContext('2d').drawImage(im, 0, 0, 180, 180); if(a.dataset.want===src) a.setAttribute('href', c.toDataURL('image/png')); }catch(e){} }; im.src = src; },
  apply(){ const v = GNTIcon.now(), mine = GNTIcon.own(), own = v.s!=='gnt' || v.c!=='teal', u = GNTIcon.url(), m = document.querySelector('link[rel=manifest]'), a = document.querySelector('link[rel=apple-touch-icon]'), png = own ? u+'.png' : 'icon-180.png';
    if(m) m.setAttribute('href', mine ? 'icons/own.json' : own ? u+'.json' : 'manifest.json');
    if(a){ a.dataset.want = png; a.setAttribute('href', mine || png); if(mine) a.dataset.want = ''; else if(GNTIcon.ios) GNTIcon.touch(a, png); }
    const lg = document.querySelector('.top .logo .mark'); if(lg){ const pic = mine || v.s!=='gnt' && u+'.png'; lg.innerHTML = markSvg().replace(/^<svg[^>]*>|<\/svg>$/g, '') + (pic ? '<image href="'+pic+'" width="40" height="40" preserveAspectRatio="xMidYMid slice"/>' : ''); } },
  set(o){ const v = Object.assign(GNTIcon.now(), o, { at: Date.now() }); if(GNTIcon.own()) GNTIcon.dropOwn(); try{ localStorage.setItem('gntp_icon', JSON.stringify(v)); }catch(e){} GNTIcon.apply(); } };
GNTIcon.apply();
// ---- movement ----
window.GNTMove = (() => {
  const calm = () => !Element.prototype.animate || matchMedia('(prefers-reduced-motion:reduce)').matches, E = 'cubic-bezier(.22,.8,.26,1)';
  return { calm,
    // parts that have just appeared open up from nothing; what is under them slides down with them instead of jumping
    open(els, ms){ if(calm()) return; const L = [...els].filter(Boolean).map(e => { const c = getComputedStyle(e); return { e, h: e.offsetHeight, m: [c.marginTop, c.marginBottom, c.paddingTop, c.paddingBottom] }; }).filter(x => x.h);
      L.forEach(({ e, h, m }) => { e.style.overflow = 'hidden'; e.animate([{ height: 0, opacity: 0, marginTop: 0, marginBottom: 0, paddingTop: 0, paddingBottom: 0 }, { opacity: .15, offset: .3 }, { height: h+'px', opacity: 1, marginTop: m[0], marginBottom: m[1], paddingTop: m[2], paddingBottom: m[3] }], { duration: ms || 300, easing: E }).finished.catch(()=>{}).then(() => { e.style.overflow = ''; }); }); },
    tint(els){ if(calm()) return; const c = getComputedStyle(document.documentElement); els.forEach(e => e && e.animate({ backgroundColor: [c.getPropertyValue('--surface-2').trim() || 'transparent', getComputedStyle(e).backgroundColor], borderColor: [c.getPropertyValue('--border').trim() || 'transparent', getComputedStyle(e).borderTopColor] }, { duration: 260, easing: 'ease-out' })); },
    pop(e){ if(e && !calm()) e.animate([{ transform: 'scale(.6)' }, { transform: 'scale(1.12)', offset: .6 }, { transform: 'scale(1)' }], { duration: 300, easing: E }); },
    slide(e, dir){ if(e && !calm()) e.animate([{ opacity: 0, transform: 'translateX('+(dir*18)+'px)' }, { opacity: 1, transform: 'none' }], { duration: 210, easing: E }); },
    fade(els, ms){ if(!calm()) els.forEach(e => e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms || 170, easing: 'ease-out' })); },
    // an answered question, in place of the same one: the reasons open under each option
    answered(root){ if(calm()) return; const q = root.querySelector('.qcard'); if(!q) return; GNTMove.tint([...q.querySelectorAll('.opt.ok,.opt.bad')]); GNTMove.open(q.querySelectorAll('.opt.adone .olab,.opt.adone .owhy,.opt.adone .okd,.surebox,.mfb,.qcard>.notes'), 300); GNTMove.pop(q.querySelector('.opt.mine .ltr')); },
    grow(bar, from){ if(bar && !calm()) bar.animate([{ width: from }, { width: bar.style.width }], { duration: 380, easing: E }); },
    // The page goes to el (gap() px under the top) and really gets there: the place is looked up again on every step, so cards that fill in late or
    // another scroll on the page can't stop it half way, as they did with the browser's own smooth scroll. Only the person's finger or wheel does.
    goto(el, gap){ let on = true; const stop = () => { on = false; }, ev = ['wheel','touchmove','keydown'], t0 = performance.now(), y0 = window.scrollY, D = calm() ? 0 : 420; ev.forEach(k => addEventListener(k, stop, { once: true, passive: true })); GNTMove.busy = t0 + D + 500;
      const want = () => window.scrollY + el.getBoundingClientRect().top - gap(), end = () => ev.forEach(k => removeEventListener(k, stop));
      const f = () => { if(!on || !el.isConnected) return end(); const p = D ? Math.min(1, (performance.now() - t0) / D) : 1, e = 1 - Math.pow(1 - p, 4); window.scrollTo({ top: y0 + (want() - y0) * e, behavior: 'instant' }); if(p < 1) return requestAnimationFrame(f); setTimeout(() => { if(on && el.isConnected && Math.abs(want() - window.scrollY) > 3) window.scrollTo({ top: want(), behavior: 'instant' }); end(); }, 380); }; f(); },
    // the page moves to y while things open above it
    halt(){ GNTMove.run = (GNTMove.run || 0) + 1; },
    to(by){ const id = GNTMove.run = (GNTMove.run || 0) + 1; if(Math.abs(by) < 5) return; if(calm()) return window.scrollBy(0, by); const y0 = window.scrollY, t0 = performance.now(), stop = () => { on = false; }; let on = true; ['wheel','touchstart','keydown'].forEach(k => addEventListener(k, stop, { once: true, passive: true }));
      const f = t => { if(!on || id !== GNTMove.run) return; const p = Math.min(1, (t - t0) / 320), e = 1 - Math.pow(1 - p, 3); window.scrollTo(0, y0 + by * e); if(p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); } };
})();
// One question before something that can't be undone, always the same small sheet. Gives the value of the button, or null.
window.ask = (title, text, btns) => new Promise(done => {
  const cls = { go: 'btn main go', dg: 'btn bad dg', no: 'btn quiet no' }, d = document.createElement('dialog'); d.className = 'ask'; d.setAttribute('aria-label', title.replace(/<[^>]+>/g, ''));
  d.innerHTML = '<div><h2>'+title+'</h2>'+(text ? '<p>'+text+'</p>' : '')+'<div class="ab">'+btns.map((b, i) => '<button type="button" data-n="'+i+'" class="'+(cls[b[2]] || 'btn '+(b[2] || ''))+'">'+b[0]+'</button>').join('')+'</div></div>';
  let over = false; const end = v => { if(over) return; over = true; window.removeEventListener('hashchange', bye); const rm = () => { try{ d.close(); }catch(e){} d.remove(); }; if(GNTMove.calm()) rm(); else { d.classList.add('out'); setTimeout(rm, 150); } done(v); }, bye = () => end(null);
  d.addEventListener('cancel', e => { e.preventDefault(); end(null); }); d.addEventListener('click', e => { if(e.target===d){ const r = d.getBoundingClientRect(); if(e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) end(null); return; } const b = e.target.closest('button'); if(b) end(btns[+b.dataset.n][1]); });
  window.addEventListener('hashchange', bye); document.body.appendChild(d); d.showModal(); const f = d.querySelector('button'); if(f) f.focus({ preventScroll: true }); });
