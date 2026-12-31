// wide screens (laptops, tablets sideways): split a page into a main column and a side column
const WIDE = window.matchMedia ? matchMedia('(min-width:1000px)') : { matches: false };
// a mouse in use on a touch device (a tablet with a mouse): <html class="mouse"> shows the arrow buttons a mouse needs;
// the first finger tap hides them again. Computers already get them from their (hover:hover) and (pointer:fine) rules.
(function(){ const d = document.documentElement;
  addEventListener('pointermove', e => { if(e.pointerType === 'mouse' && (e.movementX || e.movementY)) d.classList.add('mouse'); }, { passive: true });
  addEventListener('pointerdown', e => { if(e.pointerType === 'mouse') d.classList.add('mouse'); else d.classList.remove('mouse'); }, { passive: true }); })();
window.GNTWide = {
  is: () => WIDE.matches,
  split(anchorSel, rightSel, keepSel, cls){   // move the page's blocks into .wcols > .wl / .wr (only on wide screens, once)
    if(!WIDE.matches || app.querySelector('.wcols')) return app.querySelector('.wcols > .wr');
    const a = app.querySelector(anchorSel); if(!a) return null;
    const w = document.createElement('div'); w.className = 'wcols' + (cls ? ' ' + cls : '');
    const L = document.createElement('div'); L.className = 'wl'; const R = document.createElement('div'); R.className = 'wr';
    a.before(w); w.append(L, R);
    [...app.children].filter(e => e !== w && !(keepSel && e.matches(keepSel))).forEach(e => (e.matches(rightSel) ? R : L).appendChild(e));
    if(cls) GNTWide.fit(R); else GNTWide.own(R);
    return R;
  },
  page(first, rightSel){   // from this block on: these blocks (and the heading above each) go to the right column, the rest to the left
    const a = app.querySelector(':scope>'+first); if(!WIDE.matches || !a || app.querySelector('.wcols')) return;
    const all = [...app.children], body = all.slice(all.indexOf(a)), right = body.filter(e => e.matches(rightSel) || e.matches('.sech') && e.nextElementSibling && e.nextElementSibling.matches(rightSel));
    const w = document.createElement('div'), L = document.createElement('div'), R = document.createElement('div'); w.className = 'wcols pg'; L.className = 'wl'; R.className = 'wr';
    a.before(w); w.append(L, R); body.forEach(e => (right.includes(e) ? R : L).appendChild(e)); GNTWide.fit(R);
  },
  own(R){   // Home: the right column is as high as the window and scrolls by itself; the page scrolls the left one
    const f = () => { if(!R.isConnected){ window.removeEventListener('resize', f); return; } R.style.maxHeight = ''; R.style.maxHeight = Math.max(260, window.innerHeight/GNTText.scale() - (parseFloat(getComputedStyle(R).top) || 0)) + 'px'; };
    R.classList.add('own'); R.tabIndex = -1; window.addEventListener('resize', f); f();
  },
  fit(R){   // a right column taller than the screen scrolls with the page until its end is in view, then stays there
    let base = null;
    const f = () => { if(!R.isConnected){ window.removeEventListener('resize', f); if(ro) ro.disconnect(); return; }
      if(base === null){ R.style.top = ''; base = parseFloat(getComputedStyle(R).top) || 0; }
      R.style.top = Math.min(base, window.innerHeight/GNTText.scale() - R.offsetHeight - 16) + 'px'; };
    const ro = window.ResizeObserver ? new ResizeObserver(f) : null; if(ro) ro.observe(R);
    window.addEventListener('resize', () => { base = null; f(); }); f();
  }
};
if(WIDE.addEventListener) WIDE.addEventListener('change', () => { if(/^(home|first|all|lecture|gate|oops|wait)$/.test(document.body.dataset.p || '')) return; if(app.querySelector('#set,.mkr,.sqr,.paper')) return;   /* the exam pages fit themselves */
  const q = app.querySelector('.qz,.gx,.rv'); if(q && q.childElementCount){ q.dispatchEvent(new Event('gntwide', { bubbles: true })); return; } route(); });   // a quiz, its result or a card review stays as it is
function chipArrows(nav){   // on a computer: arrows and the mouse wheel move the subject chips sideways
  if(!nav) return;
  const st = () => { const ov = nav.scrollWidth > nav.clientWidth + 4; nav.classList.toggle('ov', ov); nav.classList.toggle('st', nav.scrollLeft < 4); nav.classList.toggle('en', nav.scrollLeft + nav.clientWidth > nav.scrollWidth - 4); };
  nav.querySelectorAll('.sca').forEach(b => b.onclick = e => { e.stopPropagation(); nav.scrollBy({ left: (b.classList.contains('l') ? -1 : 1) * nav.clientWidth * 0.7, behavior: 'smooth' }); });
  nav.addEventListener('scroll', st, { passive: true }); window.addEventListener('resize', st);
  nav.addEventListener('wheel', e => { if(nav.classList.contains('ov') && Math.abs(e.deltaY) > Math.abs(e.deltaX)){ e.preventDefault(); nav.scrollBy({ left: e.deltaY }); } }, { passive: false });
  st();
}
// how far a lecture's Priority 1 is before it has a score: answered in its quiz, on the widget or with Claude
// a lecture's Priority 1 MCQs and SAQs, as its page has them (lectures.json pq; with a doctor's emphasis switched off, his Gift questions)
const p1Of = l => { if(!l.pq) return ''; const id = window.GNTEmph ? GNTEmph.doctorOf(l.slug, l.subject, l.lecture) : null, k = id && !GNTEmph.isOn(id) ? 2 : 0; return [[l.pq[k]-GNTTaught.count(l.slug), 'MCQ'], [l.pq[k+1]-GNTTaught.count(l.slug, 1), 'SAQ']].filter(x => x[0] > 0).map(x => pl(x[0], x[1])).join(', '); };
const partOf = (l, saq) => { if(!window.GNTOut || !GNTOut.on()) return null; const id = window.GNTEmph ? GNTEmph.doctorOf(l.slug, l.subject, l.lecture) : null; return GNTOut.tile(l.slug, saq, run(l.slug, saq ? 's-p1' : 'p1'), id && !GNTEmph.isOn(id)); };
// The Home Screen widget: one tap opens the right page for this phone (iPhone or Android), so nobody needs a link sent to them.
const K_WHIDE = 'gntp_widget_hide', phoneKind = () => { const ua = navigator.userAgent; return /iPhone|iPad|iPod/.test(ua) || /Macintosh/.test(ua) && navigator.maxTouchPoints > 1 ? 'ios' : /Android/.test(ua) || /X11; (Linux|CrOS)/.test(ua) && navigator.maxTouchPoints > 0 ? 'android' : ''; };   // an Android tablet's browser often says it is a Linux computer
// Claude, the app: it opens Claude's own form with this site's connector already written in it; the person confirms there and logs in with the account of this site.
const K_CHIDE = 'gntp_claude_hide', K_CUSE = 'gntp_claude', CLAUDE_MCP = 'https://gnt-prep-connector.samah-pics20.workers.dev/mcp', claudeLink = () => 'https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName='+encodeURIComponent(BRAND)+'&connectorUrl='+encodeURIComponent(CLAUDE_MCP);
/* A choice: one of a few, as buttons. Everywhere on the site a choice is made with these (or with .pk, the short ones). A: [[value, name, a few words]] */
const choice = (key, A, on, label, id) => '<div class="ch c'+A.length+'" role="radiogroup" aria-label="'+label+'"'+(id ? ' id="'+id+'"' : '')+'>'+A.map(([v,t,s]) => '<button type="button" role="radio" data-'+key+'="'+v+'" aria-checked="'+(String(on)===String(v))+'"><b>'+t+'</b>'+(s ? '<span>'+s+'</span>' : '')+'</button>').join('')+'</div>';
const chosen = (box, b) => box.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', x===b));
let WARM = 0; function warmExams(){ if(WARM) return; WARM = 1; fetch('saqx.json').catch(()=>{}); GNTMock.subject.lectures('mix').catch(()=>{}); }   // so that going from one to another is at once
/* The menu: always there, except while you answer, read the notes or review cards (nothing to tap by mistake there). */
const MENU = [['home', '#/', 'Home'], ['lectures', '#/lectures', 'Lectures'], ['exams', '#/mock', 'Exams'], ['cards', '#/cards', 'Cards'], ['you', '#/me', 'You']];
const TABK = { home: 'home', all: 'lectures', mock: 'exams', cards: 'cards', me: 'you' };
function menuTab(p){   // the tab of a page, or '' where the menu stays away
  const a = p[0], b = p[1], n = p.length;
  if(!n) return 'home'; if(a==='start') return '';
  if(a==='all') return 'all';
  if(a==='me' || a==='claude' || a==='icon' || a==='settings' || a==='stats') return 'me';
  if(a==='lectures' || a==='sheet') return 'all';
  if(a==='teamwork') return 'all';
  if(a==='cards' && b==='midterm') return ''; if(a==='cards') return 'cards';
  if(a==='cards' || a==='review' && b==='help') return 'cards';
  if(a==='mock') return /^(run|new|redo|last|h)$/.test(b) || b==='saq' && /^(run|quick|h)$/.test(p[2]) ? '' : 'mock';
  if(a==='subject') return n===2 || n===3 && p[2]==='saq' ? 'all' : '';
  if(a==='x') return b==='s' || b==='tb' || b==='ts' ? 'all' : '';
  if(a==='mistakes') return n===1 || b==='saq' || b==='flagged' ? 'home' : ''; if(a==='review') return '';
  return n===1 || n===2 && (b==='saq' || b==='cards') ? 'all' : '';
}
function drawMenu(p, wait){   // wait: the header and the menu come or go together with the new page (page() in ui.js), so the page still in view never jumps
  const on = menuTab(p), cur = TABK[on], el = document.getElementById('menu'), dk = document.getElementById('dock'), me = window.GNTSync && GNTSync.user(), set = () => { window.menuSet = null; document.documentElement.classList.toggle('hasmenu', !!on); }; if(wait && document.body.dataset.p) window.menuSet = set; else set();
  if(!el.firstChild){ const a = (m, z) => '<a href="'+m[1]+'" data-tab="'+m[0]+'">'+gi(m[0], z)+m[2]+'</a>'; el.innerHTML = MENU.slice(0,4).map(m => a(m, 20)).join(''); dk.innerHTML = MENU.map(m => a(m, 24)).join(''); document.getElementById('mk').outerHTML = markSvg(); const pr = document.getElementById('prog'); pr.innerHTML = gi('progress', 18)+'<span>My progress</span>'; pr.setAttribute('aria-label', 'My progress'); document.getElementById('li').firstElementChild.outerHTML = gi('you', 18); GNTIcon.apply(); }
  const ab = document.getElementById('acctb');   // on a computer the account sits at the end of the header
  ab.hidden = !window.GNTSync; ab.innerHTML = me ? '<i aria-hidden="true">'+esc(me.charAt(0).toUpperCase())+'</i><span>'+esc(me)+'</span>' : '<i aria-hidden="true">'+gi('you', 17)+'</i>Log in'; ab.setAttribute('aria-label', me ? 'Your account: '+me : 'Log in or create an account'); if(on==='me') ab.setAttribute('aria-current','page'); else ab.removeAttribute('aria-current');
  [el, dk].forEach(n => n.querySelectorAll('a').forEach(a => { if(a.dataset.tab===cur) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }));
}
