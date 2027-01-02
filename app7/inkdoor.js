/* Writing by hand (ink.js): only for the accounts named here while it is being tried. Everybody else's page does nothing with it, not even load it. */
(() => {
  const WHO = ['hamad'], v = (/\?v=\w+/.exec((document.currentScript || {}).src || '') || [''])[0], dir = ((document.currentScript || {}).src || '').replace(/[^/]*$/, '');
  const mine = u => WHO.includes(u), me = () => window.GNTSync && GNTSync.user() || '', is = h => /^#\/ink(\/|$)/.test(h || ''); window.GNTInkWho = mine;
  let code = null; const load = () => code || (code = new Promise((ok, no) => { const s = document.createElement('script'); s.src = dir + 'ink.js' + v; s.onload = () => window.GNTInk ? ok(GNTInk) : no(Error('ink')); s.onerror = () => { s.remove(); no(Error('ink')); }; document.head.append(s); }).catch(e => { code = null; throw e; }));
  const D = window.OSDoor, take = D && D.take;
  if (take) D.take = function (h) {   // asked by route() for every address
    if (!is(h) || !mine(me())) return take.apply(this, arguments);
    take.call(this, '#/ink'); load().then(I => { if (is(location.hash)) return I.page(location.hash); }).catch(e => { console.error(e); location.replace('#/'); }); return true;
  };
  addEventListener('popstate', e => { if (window.GNTInk && GNTInk.back()) e.stopImmediatePropagation(); });   // here, because this file is always there before the slides' own listener: whoever was first is asked first
  const go = () => { if (mine(me())) load().then(I => I.store.start()).catch(e => console.warn(e)); };
  addEventListener('hashchange', go); if (document.readyState === 'loading') addEventListener('DOMContentLoaded', () => setTimeout(go, 300)); else setTimeout(go, 300);
})();
