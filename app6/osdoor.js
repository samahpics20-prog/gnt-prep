/* The door between the site and OSPE mode (the practical exam). Everything of OSPE mode sits in ospe.js, ospe.css and, behind the account, its pictures and texts:
   nothing of it is loaded until somebody opens #/ospe. While it is open the site's own style sheets are switched off and its page waits unseen underneath. */
window.OSDoor = (function () {
  const html = document.documentElement, v = (/\?v=\w+/.exec((document.currentScript || {}).src || '') || [''])[0], dir = ((document.currentScript || {}).src || '').replace(/[^/]*$/, '');
  let open = false, off = [], came = '#/', y = 0, code = null, color = '', n = 0;
  const is = h => /^#\/ospe(\/|$)/.test(h || ''), user = () => window.GNTSync && GNTSync.user();
  const css = () => new Promise((ok, no) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = dir + 'ospe.css' + v; l.dataset.os = 1; l.onload = ok; l.onerror = () => { l.remove(); no(Error('css')); }; document.head.append(l); });
  const js = () => new Promise((ok, no) => { const s = document.createElement('script'); s.src = dir + 'ospe.js' + v; s.onload = ok; s.onerror = () => { s.remove(); no(Error('js')); }; document.head.append(s); });
  const load = () => code || (code = Promise.all([css(), window.OS ? 0 : js()]).catch(e => { code = null; document.querySelectorAll('link[data-os]').forEach(l => l.remove()); throw e; }));
  const sheets = () => [...document.styleSheets].filter(s => { const o = s.ownerNode; return o && !(o.dataset && o.dataset.os) && !/fonts\.g/.test(s.href || ''); });
  const under = v => ['top', 'app', 'dock'].forEach(i => { const e = document.getElementById(i); if (e) e.inert = v; });   // the page underneath can't be reached: no key, no screen reader
  let bare = false; const theme = c => { const m = document.querySelector('meta[name=theme-color]'); if (m && c) m.content = c; return m; };
  function strip() {   // the site's own style steps back
    if (bare) return; bare = true; const m = theme(); color = m ? m.content : ''; off = sheets().filter(s => !s.disabled); off.forEach(s => { s.disabled = true; }); html.classList.add('ospe'); under(true);
  }
  function dress() { if (!bare) return; bare = false; html.classList.remove('ospe'); under(false); off.forEach(s => { s.disabled = false; }); off = []; theme(color); }
  const pg = window.page; if (pg) window.page = function () { const r = pg.apply(this, arguments); if (bare && !(door && door.sheet)) sheets().forEach(s => { if (!s.disabled) { s.disabled = true; if (!off.includes(s)) off.push(s); } }); return r; };   // a page that was still loading when OSPE mode opened comes late: its style stays off too
  function hide() { if (open) return; open = true; y = scrollY; strip(); }
  function show() { if (!open) return; open = false; try { OS.close(); } catch (e) { console.error(e); } dress(); }
  /* the gate: the pictures belong to the doctors, so they are only for signed-in students, like the 445 files. Who has no account finds one made question with the ring and the clock (OS.door in stage.js: no picture, no text of a lecture) and one button.
     When the code of OSPE mode does not come, or not soon, a plain card says the same */
  let door = null;   // {life, el} while it is on the screen
  const enter = () => { if (is(location.hash)) route(); };
  const words = e => { const p = e && e.querySelector('.lead2'); if (p && /^It opens the notes and/.test(p.textContent)) p.textContent = 'It opens the OSPE stations and keeps your progress on every device.'; };   // who comes for the OSPE reads about the OSPE
  function plain() {
    page('gate'); app.innerHTML = '<a class="backl" href="#/">' + gi('back', 18) + 'Home</a><h1 class="pt">OSPE mode</h1><section class="card gate"><div class="head"><span class="tile">' + gi('notes', 22) + '</span><div class="tx"><h2>The practical exam opens with a free account</h2><span>155 past stations and a mock with the bell.</span></div></div><div class="two"><button type="button" class="btn main" data-ac="new">Create a free account</button><button type="button" class="btn" data-ac="log">Log in</button></div></section>';
    drawMenu([]); app.querySelectorAll('[data-ac]').forEach(b => { b.onclick = () => { const s = accountSheet(b.dataset.ac, enter); words(s && s.el); }; }); scrollTo(0, 0);
  }
  /* the account sheet is the site's own: its style comes back for as long as the sheet is open, the door stays behind it */
  function account(kind) {
    const d = door; if (!d || d.sheet) return; off.forEach(s => { s.disabled = false; }); d.el.style.zIndex = 29; d.el.inert = true; const s = accountSheet(kind, enter); d.sheet = s && s.el; if (!d.sheet) return back(d); words(d.sheet);
    d.mo = new MutationObserver(() => { if (!d.sheet.isConnected) back(d); else words(d.sheet); }); d.mo.observe(document.body, { childList: true, subtree: true });
  }
  function back(d) { if (d.mo) d.mo.disconnect(); d.mo = d.sheet = null; if (door !== d) return; off.forEach(s => { s.disabled = true; }); d.el.style.zIndex = ''; d.el.inert = false; const b = d.el.querySelector('.pfoot button'); if (b) b.focus({ preventScroll: true }); }
  function shut(stay) {   // stay: OSPE mode itself comes next, the site stays unseen
    const d = door; if (!d) return; door = null; if (d.mo) d.mo.disconnect(); d.life.kill(); d.el.remove(); OS.root = null; if (stay) off.forEach(s => { s.disabled = true; }); else dress();
  }
  function gate() {
    if (door) return; const me = ++n; let late = false; page('wait'); app.innerHTML = ''; drawMenu([]); const t = setTimeout(() => { late = true; if (me === n) plain(); }, 6000);
    load().then(() => {
      clearTimeout(t); if (late || me !== n || door || user() || !is(location.hash)) return; if (!OS.door) throw Error('old code');
      app.innerHTML = ''; strip(); const el = OS.root = document.createElement('div'); el.id = 'ospe'; document.body.append(el); theme('#0B2F2B');
      try { door = { el, life: OS.door(el, { neu: () => account('new'), log: () => account('log'), theory: () => { location.hash = is(came) ? '#/' : came; }, sent: /^#\/ospe\/(?!train$)./.test(location.hash) }) }; } catch (e) { el.remove(); OS.root = null; dress(); throw e; }
    }).catch(e => { clearTimeout(t); console.warn('gate', e); if (!late && me === n && is(location.hash)) plain(); });
  }
  const wait = t => { page('wait'); app.innerHTML = t; drawMenu([]); };
  let ask = null; const renew = () => ask || (ask = GNTSync.ospe(true).finally(() => { setTimeout(() => { ask = null; }, 15000); }));   // the pictures' address has run out: asked for once, however many pictures wait for it
  const mine = () => { try { const u = user(), w = localStorage.getItem('gnt_ospe_who'); if (w && w !== u) Object.keys(localStorage).filter(k => /^gnt_ospe_/.test(k)).forEach(k => localStorage.removeItem(k)); localStorage.setItem('gnt_ospe_who', u); } catch (e) { } };   // a half finished round belongs to the student who began it
  function take(h) {   // asked by route() for every address: true = OSPE mode has it
    if (!is(h)) { n++; shut(); if (open) show(); came = h || '#/'; return false; }
    if (!user()) { if (open) show(); gate(); return true; }
    const me = ++n; 
    if (open) return true;   // inside, the address is OSPE mode's own business (shell.js listens to it itself)
    const slow = setTimeout(() => { if (me === n && !open && !door) wait('<div class="load" role="status"><p>Opening OSPE mode</p><i></i><i class="card"></i><i class="card"></i></div>'); }, 350);
    const at = GNTSync.ospe().then(b => { if (b && !(window.OS && OS.D) && !(window.OSAhead && OSAhead.b === b)) window.OSAhead = { b, r: fetch(b + 'data.json').then(r => r.ok ? r.json() : null).catch(() => null) }; return b; }); load().then(() => at).then(base => { clearTimeout(slow); if (me !== n || !is(location.hash)) return; if (!base) throw Error('base'); mine(); shut(true); hide(); OS.cors = /^https?:/.test(base); OS.leave = () => { location.hash = is(came) ? '#/' : came; }; return OS.open(location.hash, { base, token: renew, user: user() }); })
      .catch(e => { clearTimeout(slow); console.error(e); if (me !== n) return; shut(); show(); page('oops'); app.innerHTML = '<h1 class="pt">OSPE mode didn’t load</h1><section class="card oops" role="alert"><div class="head"><span class="tile">' + gi('warning', 22) + '</span><p>' + (navigator.onLine === false ? 'You’re offline. Connect, then try again.' : 'The connection may be slow. Everything you’ve done is saved.') + '</p></div><div class="two"><button type="button" class="btn main" id="again">Try again</button><a class="btn" href="#/">Home</a></div></section>'; drawMenu(['all']); document.getElementById('again').onclick = () => route(); });
    return true;
  }
  // logged out, or another student logged in, in another tab: never go on writing the old one's progress
  addEventListener('storage', e => { if (e.key !== 'gntp_acct' && e.key !== null) return; let a = null, b = null; try { a = (JSON.parse(e.oldValue) || {}).u; b = (JSON.parse(e.newValue) || {}).u; } catch (x) { } if (a !== b && (open || door)) location.reload(); });
  /* who has used OSPE mode before gets its code ahead, quietly, once the page has come to rest */
  try { if (localStorage.getItem('gntp_ospe') && !(navigator.connection && navigator.connection.saveData)) addEventListener('load', () => setTimeout(() => { if (user() && !open && !code) ['ospe.css', 'ospe.js'].forEach(f => fetch(dir + f + v, { priority: 'low' }).catch(() => { })); }, 4000)); } catch (e) { }
  return { take, get open() { return open; }, warm: () => { if (user()) load().catch(() => { }); } };
})();
