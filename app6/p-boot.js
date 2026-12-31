// ---- while a page loads, and when it doesn't ----
let pageN = 0;
const ROOTS = /^(x|subject|mock|review|cards|stats|settings|icon|claude|lectures|all|me|try|mistakes|start|teamwork|sheet)$/;
async function oops(parts, n){
  let gone = false; if(parts.length && !ROOTS.test(parts[0])){ try{ gone = !(await lectures()).some(l => l.slug===parts[0]); }catch(e){} if(n !== pageN) return; }
  page('oops');
  app.innerHTML = '<h1 class="pt">'+(gone ? 'This page isn’t here' : 'This didn’t load')+'</h1><section class="card oops" role="alert"><div class="head"><span class="tile">'+gi(gone ? 'search' : 'warning', 22)+'</span><p>'+(gone ? 'The link may be old, or the lecture has a new address. Look for it in Lectures.' : navigator.onLine===false ? 'You’re offline. Everything you’ve done is saved. Connect, then try again.' : 'The connection may be slow. Everything you’ve done is saved.')
    + '</p></div><div class="two">'+(gone ? '<a class="btn main" href="#/all">Lectures</a>' : '<button type="button" class="btn main" id="again">Try again</button>')+'<a class="btn" href="#/">Home</a></div></section>';
  drawMenu(['all']);   // a page without a menu that didn't come still leaves a way out
  window.scrollTo(0,0); const b = document.getElementById('again'); if(b) b.onclick = () => route();
}
/* MCQs or SAQs on the same page: the two buttons stay where the finger is. What stands above them (notes, cards, recording) comes in a moment
   after the page is drawn, so an empty block keeps its room until then. Ends when the person scrolls, or after a second and a half. */
const tabsOf = () => app.querySelector('.tabs,.tabk');   // the switch MCQs / SAQs of a page
function holdTabs(T){
  const top = T.getBoundingClientRect().top, y = window.scrollY, k = GNTText.scale() || 1, ev = ['wheel','touchmove','keydown','pointerdown']; let sp = null, mo = null, tm = 0;
  const room = () => { app.style.minHeight = Math.max(0, y + innerHeight - app.getBoundingClientRect().top - window.scrollY)/k+'px'; };   // never too short to stay at this place
  const fit = () => { const n = tabsOf(); if(!n || n===T) return; if(mo) mo.disconnect(); room();
    const h = (sp && sp.isConnected ? sp.getBoundingClientRect().height : 0), need = h + top + y - (n.getBoundingClientRect().top + window.scrollY);
    if(need > 1){ if(!sp){ sp = document.createElement('div'); sp.setAttribute('aria-hidden', 'true'); } if(sp.nextElementSibling!==n) n.before(sp); sp.style.height = need/k+'px'; } else if(sp) sp.remove();
    window.scrollTo({ top: window.scrollY + n.getBoundingClientRect().top - top, behavior: 'instant' }); if(mo) mo.observe(app, { childList: true, subtree: true }); };
  const end = () => { if(!mo) return; mo.disconnect(); mo = null; clearTimeout(tm); ev.forEach(t => window.removeEventListener(t, end)); if(sp && sp.isConnected){ const h = sp.getBoundingClientRect().height; sp.remove(); if(h > 1) window.scrollBy({ top: -h, behavior: 'instant' }); } };
  return { end, fit(){ if(mo) return fit(); mo = new MutationObserver(fit); fit(); tm = setTimeout(end, 1500); ev.forEach(t => window.addEventListener(t, end, { passive: true })); } };
}
let HOLD = null;
function pageLoad(parts){   // the page in view stays until the next one is drawn; after a moment, grey blocks. Gives {done, fail}
  const n = ++pageN, at = location.hash, reader = parts[0]==='x'; let drawn = false;
  if(reader) window.scrollTo(0,0);   // the reader finds its own place
  const kin = /^mock(\/saq|\/(own|week)(\/saq)?)?$/, twin = FROM.replace(/\/saq$/,'')===HERE.replace(/\/saq$/,''), same = kin.test(FROM) && kin.test(HERE) || twin;
  if(HOLD) HOLD.end(); const T = twin && FROM!==HERE && !reader ? tabsOf() : null, hold = HOLD = T ? holdTabs(T) : null, up = () => hold ? hold.fit() : window.scrollTo(0,0); if(!hold) app.style.minHeight = '';
  const mo = new MutationObserver(() => { if(drawn) return; drawn = true; mo.disconnect(); clearTimeout(t); if(!reader) up(); GNTMove.fade(same ? [...app.children].filter(e => !e.matches('.xpk,.back,.backl,.lhero,.sjh,.pt,.lt')) : [...app.children]); });
  mo.observe(app, { childList: true });
  const t = setTimeout(() => { if(drawn || n!==pageN || hold) return; mo.disconnect(); page('wait'); app.innerHTML = '<div class="load" role="status"><p>Loading…</p><i></i><i class="card"></i><i class="card"></i><i class="card"></i></div>'; window.scrollTo(0,0); mo.observe(app, { childList: true }); }, 250);
  const stop = () => { clearTimeout(t); mo.disconnect(); if(n===pageN && window.menuSet) menuSet(); }, late = () => n!==pageN && at!==location.hash;   // late: the person has gone to another page while this one was loading
  return { done(){ stop(); if(late()){ route(); return false; } if(!drawn && !reader) up(); return true; }, fail(){ stop(); if(!late()) oops(parts, pageN); } };
}
function route(){
  if(window.OSDoor && OSDoor.take(location.hash)) return;   // #/ospe...: OSPE mode (osdoor.js)
  const parts = location.hash.replace(/^#\/?/,'').split('/').filter(Boolean);
  trail(parts, CLICK); CLICK = false;
  if(parts.join('/') !== HERE){ FROM = HERE; HERE = parts.join('/'); }
  placeKeep(parts); document.documentElement.classList.remove('bare');
  drawMenu(parts, true);
  if(parts[0]==='x' && window.GNTSync && !GNTSync.user() && ['r','s','t','q','tb','ts'].includes(parts[1])){ window.scrollTo(0,0); notesGate(parts).catch(()=>location.replace('#/')); return; }
  const pg = pageLoad(parts);
  if(parts[0]==='x'){
    (window.GNTX ? Promise.resolve() : loadExt()).then(() => { if(window.GNTX) return GNTX.route(parts); if(window.GNTSync && GNTSync.user()) throw 0; location.replace('#/'); }).then(() => { if(pg.done()) spotBack(parts); }).catch(pg.fail);
    return; }
  if(window.GNTX && GNTX.leave) GNTX.leave();
  splitOldProgress(); flagFix();
  const job = parts[0]==='subject' ? (parts.length===2 || parts.length===3 && parts[2]==='saq' ? parts[1]===MIXS ? Promise.resolve(location.replace('#/mock/own')) : subjectHome(parts[1], parts[2]) : subjectRun(parts[1], parts[2], parts[3]==='new'))
    : parts[0]==='mock' && (parts[1]==='own' || parts[1]==='saq' && parts[2]==='own') ? parts[1]==='saq' ? Promise.resolve(location.replace('#/mock/own/saq')) : subjectHome(MIXS, parts[2])
    : parts[0]==='mock' && parts[1]==='week' ? weekHome(parts[2])
    : parts[0]==='mock' && parts[1]==='saq' && window.GNTSaqx ? GNTSaqx.route(app, parts.slice(2))
    : parts[0]==='mock' ? (parts[1]==='run' ? mockRun(false) : parts[1]==='new' ? mockRun(!GNTMock.current()) : parts[1]==='last' ? Promise.resolve(mockLast()) : parts[1]==='h' ? mockPast(+parts[2]) : parts[1]==='stats' ? mockPerf() : parts[1]==='redo' ? mockRun(!GNTMock.current(), +parts[2]) : mockHome())
    : parts[0]==='review' ? (parts[1]==='help' ? Promise.resolve(reviewHelp()) : reviewRun(parts[1]==='past' ? parts[2] : ''))
    : parts[0]==='stats' ? settleAll().then(statsPage)
    : parts[0]==='cards' ? parts[1]==='midterm' ? cardsRun('midterm') : parts[1]==='past' ? cardsPast() : cardsHome()
    : (parts[0]==='teamwork' || parts[0]==='sheet') && window.GNTMore ? GNTMore.route(parts)
    : parts[0]==='start' && window.GNTTrk ? firstVisit(parts[1]==='pick' || parts[1]==='done' ? parts[1] : 'setup')
    : parts[0]==='all' ? settleAll().then(() => home('list'))
    : parts[0]==='me' ? mePage()
    : parts[0]==='claude' ? claudePage()
    : parts[0]==='icon' ? iconPage()
    : parts[0]==='settings' ? settingsPage()
    : parts[0]==='lectures' && window.GNTTrk ? settleAll().then(lectures).then(L => GNTTrk.page(app, L))
    : parts[0]==='mistakes' ? mistakesRun(parts[1])
    : parts.length===0 ? settleAll().then(() => home()) : parts.length===1 ? lecture(parts[0]) : parts[1]==='saq' ? lecture(parts[0], 'saq') : parts[1]==='cards' ? (parts[2]==='go' ? cardsRun(parts[0]) : cardsPage(parts[0])) : quiz(parts[0], parts[1]);
  job
    .then(()=>{ if(!pg.done()) return; placeBack(parts); spotBack(parts); if(window.GNTX && GNTX.after) GNTX.after(parts); })
    .catch(pg.fail);
}
['pointerdown','pointerover'].forEach(t => document.addEventListener(t, e => { const a = e.target.closest && e.target.closest('a[href^="#/"]'); if(!a) return; const k = a.getAttribute('href').slice(2).split('/')[0]; if(k==='mock') warmExams(); else if(k && LECS && LECS.some(l => l.slug===k)) data(k).catch(()=>{}); }, { passive: true }));
const setTopH = () => { const t = document.querySelector('.top'); if(t) document.documentElement.style.setProperty('--toph', t.offsetHeight/GNTText.scale()+'px'); };
if(window.ResizeObserver) new ResizeObserver(setTopH).observe(document.querySelector('.top'));   // the bar grows when the menu comes into it
setTopH(); window.addEventListener('resize', setTopH);
// the name of the open page in the browser's tab and for screen readers
new MutationObserver(() => { backFix(); const h = app.querySelector('h1,.study .tx b,.qmode,.rbar b,.sumt'), t = h && location.hash.replace(/^#\/?/,'') ? h.textContent.replace(/^[^\p{L}\p{N}]+/u,'').trim() : ''; const dt = app.querySelector('[data-title]'); document.title = dt ? dt.dataset.title+' · '+BRAND : t ? t+' · '+BRAND : BRAND; }).observe(app, { childList: true, subtree: true });
window.addEventListener('hashchange', route); route(); loadExt();
if(window.GNTSync){
  GNTSync.on(syncStatus);
  GNTSync.start(() => { GNTLook.apply(); GNTIcon.apply(); // progress came in from another device: refresh pages that show it (never a quiz in progress)
    if(window.OSDoor && OSDoor.open){ if(window.OS && OS.fresh) OS.fresh(); return; }
    const p = location.hash.replace(/^#\/?/,'').split('/').filter(Boolean);
    const idle = p[0]==='stats' || p[0]==='cards' || p[0]==='all' || p[0]==='lectures' || p.length===2 && p[1]==='cards' || p.length===0 || (p.length===1 && p[0]!=='mock' && p[0]!=='review') || p.length===2 && p[1]==='saq' && p[0]!=='subject' || p[0]==='mock' && p.length===1 || p[0]==='subject' && (p.length===2 || p.length===3 && p[2]==='saq');
    if(idle && window.scrollY < 150) route();
  });
}
