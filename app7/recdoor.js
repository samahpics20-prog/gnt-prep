/* Lecture recordings inside the site (rec.js): only for the accounts named here while it is being tried. */
(() => {
  const WHO = ['hamad', 'testing'], v = (/\?v=\w+/.exec((document.currentScript || {}).src || '') || [''])[0], dir = ((document.currentScript || {}).src || '').replace(/[^/]*$/, '');
  let on = false;
  addEventListener('popstate', e => { if (window.GNTRec && GNTRec.back()) e.stopImmediatePropagation(); });   // here, so it is asked before the pages' own listeners
  const go = () => { if (on || !WHO.includes(window.GNTSync && GNTSync.user() || '')) return; on = true; const s = document.createElement('script'); s.src = dir + 'rec.js' + v; s.onerror = () => { on = false; s.remove(); }; document.head.append(s); };
  addEventListener('hashchange', go); setTimeout(go, 400); addEventListener('load', () => setTimeout(go, 600));
})();
