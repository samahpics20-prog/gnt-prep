// The search: any order of words, British or American spelling (anaemia, anemia), short names, a doctor's name, and topics that a
// title doesn't name ("celiac" is in the malabsorption lecture). A small slip in a long word is forgiven when nothing else fits.
const TOPICS = [["celiac coeliac malabsorption","pathology-l4-l5"],["crohn uc ulcerative ibd","pathology-l6-l7 pharmacology-l4"],["ppi omeprazole","pharmacology-l1-l2"],["reflux gerd barrett","pathology-l1-l2 physiology-l3"],["iron deficiency","haematology-l1"],["thalassaemia sickle","haematology-l4"],["haemophilia","haematology-l5 physiology-l8-cont"],["von willebrand vwd","haematology-l5"],["warfarin","biochemistry-l2"],["aspirin clopidogrel","pharmacology-l5"],["lymphoma hodgkin myeloma cll","haematology-l7"],["cml","haematology-l8"],["aml all","haematology-l9"],["ibs","medicine-l2 pharmacology-l7"],["giardia amoeba entamoeba","microbiology-l4"],["typhoid","microbiology-l3"],["rotavirus norovirus","microbiology-l5"],["helicobacter hpylori","microbiology-l1 pathology-l1-l2"],["clostridium difficile","microbiology-l2"],["jaundice","physiology-l9 pathology-l13"],["varices portal hypertension","pathology-l10-l11"],["hcc hepatocellular","pathology-l13"],["b12 folate","haematology-l2 haematology-rev1-l2"],["chagas","microbiology-l10"],["ascaris hookworm worms","microbiology-l12"],["bilharzia","microbiology-l13"],["cyp p450","pharmacology-l3"],["paracetamol acetaminophen","pharmacology-l6"],["laxative","pharmacology-l7"],["ondansetron vomiting","pharmacology-l1-l2"],["infliximab","pharmacology-l4"],["gastrin","physiology-l4"],["pepsin","biochemistry-l1"],["saliva","histology-l1 physiology-l3 anatomy-l1"],["swallowing achalasia","physiology-l3"],["peristalsis","physiology-l10 physiology-l6"],["spherocytosis","haematology-l3"],["favism","biochemistry-l11"],["colorectal colon cancer","pathology-l8-l9"],["meckel","embryology-l1"],["kwashiorkor scurvy","biochemistry-l8"],["mesentery","anatomy-l7 anatomy-l5"],["lft alt ast","biochemistry-l10"],["clotting intrinsic extrinsic","physiology-l8"],["pluripotent","anatomy-l6"]];
const plain = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’]/g,'').replace(/ae|oe/g,'e').replace(/our\b/g,'or').replace(/\b(?:lecture|lec|l)[\s.]*(\d+)/g,'l$1').replace(/[^a-z0-9]+/g,' ').trim();
function near(a, b){   // one slip, two in a long word
  const lim = a.length > 8 ? 2 : 1; if(Math.abs(a.length-b.length) > lim) return false;
  let p = Array.from({length:b.length+1}, (_,i)=>i);
  for(let i=1;i<=a.length;i++){ const c=[i]; for(let j=1;j<=b.length;j++) c[j]=Math.min(p[j]+1, c[j-1]+1, p[j-1]+(a[i-1]===b[j-1]?0:1)); p=c; }
  return p[b.length] <= lim;
}
function finder(L){
  const D = window.GNTTrk && GNTTrk.doctors ? GNTTrk.doctors(L) : {}, T = TOPICS.map(([w, sl]) => [plain(w).split(' '), sl.split(' ')]);
  const rows = L.map(l => { const top = [].concat(...T.filter(t => t[1].includes(l.slug)).map(t => t[0])); return { l, name: plain(l.lecture+' '+l.subject).split(' '), top, doc: plain(D[l.slug]||'').split(' ').filter(w=>w && !/^(dr|prof|and)$/.test(w)), dr: D[l.slug]||'' }; });
  const has = (ws, q, loose) => ws.some(w => q.length < 2 || /^l?\d+$/.test(q) ? w===q : loose ? q.length > 4 && (near(q, w) || w.length > q.length && near(q, w.slice(0, q.length))) : w.startsWith(q) || q.length > 3 && w.includes(q));
  const go = (Q, loose) => { const o = {}; rows.forEach(r => { let why = ''; const ok = Q.every(q => has(r.name, q, loose) || (has(r.top, q, loose) ? (why = why || 'Covers this topic', true) : has(r.doc, q, loose) ? (why = r.dr, true) : false)); if(ok) o[r.l.slug] = why || 1; }); return o; };
  return v => { const Q = plain(v).split(' ').filter(q => q && !/^(the|of|and|in|dr|doctor|prof|professor)$/.test(q)); if(!Q.length) return /[^\x00-\x7f]/.test(v) ? {} : null; const o = go(Q); return Object.keys(o).length ? o : go(Q, true); };
}
// Back from a lecture, the list is where you left it: the same place, the same search, and the lecture you opened is marked.
let CLICK = false; const isBack = a => a.matches('.back,.backl,.bk');
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('a,button'); CLICK = !!t && !isBack(t); if(e.target.closest && e.target.closest('.menu a,.dock a,.top .logo')) TRAIL = []; }, true);
window.addEventListener('popstate', () => { setTimeout(() => { CLICK = false; }, 0); });
let PLACE = null, FROM = '', HERE = '';   // FROM: the page before this one
app.addEventListener('click', e => { const a = e.target.closest('#list a.lec'); if(!a || e.metaKey || e.ctrlKey) return; const q = document.getElementById('q'); PLACE = { slug: a.getAttribute('href').slice(2), top: a.getBoundingClientRect().top, q: q ? q.value : '', at: location.hash.replace(/^#\/?/,'') }; });
['.top', '.dock'].forEach(q => document.querySelector(q).addEventListener('click', () => { PLACE = null; }));   // the name of the site, and the menu, start from the top
// the same for the other pages with lists (My lectures, a subject's notes, My progress, the Priority 1 SAQs): only when coming back, never when a link opens the page afresh
const SPOT = {}, SPOTS = /^(lectures|stats|cards|mock\/saq|mock\/stats|mock\/saq\/p1|mock\/saq\/missed|x\/s\/[\w-]+)$/; let fresh = false;
document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href^="#"]'); if(!a) return; fresh = !isBack(a);
  if(fresh && app.contains(a) && SPOTS.test(HERE)) SPOT[HERE] = { href: a.getAttribute('href'), top: a.getBoundingClientRect().top }; }, true);
/* Back goes to the page you came from, and says its name. TRAIL: the pages on the way here, kept until the tab is closed. */
let TRAIL = []; try{ TRAIL = JSON.parse(sessionStorage.getItem('gnt_trail')) || []; }catch(e){}
const pageKey = p => p[0]==='mistakes' && /^(saq|flagged)$/.test(p[1]) ? 'mistakes' : p.length===3 && p[0]==='subject' && p[2]==='saq' ? p.slice(0,2).join('/') : p.length===2 && p[1]==='saq' && p[0]!=='mock' ? p[0] : p[0]==='mock' && (p[1]==='own' || p[1]==='week') ? 'mock/own' : p.join('/');
const pageName = k => { const p = k.split('/'), sj = s => ((LECS||[]).find(l => slugS(l.subject)===s)||{}).subject, N = { '': 'Home', all: 'All lectures', lectures: 'My lectures', stats: 'My progress', cards: 'Cards', me: 'You', settings: 'Settings', icon: 'App icon', claude: 'Study with Claude', mistakes: 'My mistakes', 'cards/past': 'Catch-up', mock: 'Exams', 'mock/saq': 'Exams', 'mock/saq/missed': 'Points I missed', 'mock/own': 'My own set', 'mock/stats': 'My mock performance', 'mock/last': 'Your mock', 'mock/saq/p1': 'SAQs done' };
  if(k in N) return N[k]; if(p[0]==='mock' && p[1]==='h') return 'Your mock'; if(p[0]==='mock' && p[1]==='saq' && p[2]==='h') return 'Your marked paper'; if(p[0]==='subject' && p.length===2) return sj(p[1]) || ''; if(p[0]==='x' && p[1]==='s') return sj(p[2]) ? sj(p[2])+' notes' : ''; if(p.length===1 && (LECS||[]).some(l => l.slug===k)) return 'The lecture'; return ''; };
const BACKS = /^(all|lectures|stats|settings|icon|mistakes|mistakes\/[\w-]+|mock\/stats|mock\/saq\/(p1|missed)|subject\/[\w-]+|x\/(s|tb|ts)\/[\w-]+|claude|review)$/, isLec = k => { const p = k.split('/'); return (p.length===1 || p.length===2 && /^(cards|(s-)?(p1|rest|gift|all|mistakes)|unsure)$/.test(p[1])) && (LECS||[]).some(l => l.slug===p[0]); };   // a lecture, its cards, its quizzes: from My mistakes or Cards you go back there
function trail(p, click){   // click: a link or button was pressed (not Back)
  const k = pageKey(p), n = TRAIL.length, i = TRAIL.lastIndexOf(k); if(n && TRAIL[n-1]===k) return;
  if(i===n-2 && i>=0 || i>=0 && !click) TRAIL.length = i+1; else { if(i>=0) TRAIL.splice(i, 1); TRAIL.push(k); if(TRAIL.length > 12) TRAIL.shift(); }
  try{ sessionStorage.setItem('gnt_trail', JSON.stringify(TRAIL)); }catch(e){} }
// the page's own Back: .back or .backl on a main page, the arrow .bk in the row of a study screen (it keeps its picture, only its address and its label change)
function backFix(){ const b = app.querySelector(':scope>.back,:scope>.backl,:scope>.study a.bk'), k = TRAIL[TRAIL.length-1]; if(!b || !b.hasAttribute('href') || 'to' in b.dataset || k===undefined || !(BACKS.test(k) || isLec(k))) return;
  for(let i = TRAIL.length-2; i>=0; i--){ const t = TRAIL[i], n = pageName(t); if(!n) continue; b.dataset.to = t; b.setAttribute('href', '#/'+t); if(b.matches('.backl')) b.innerHTML = gi('back', 18)+esc(n); else if(b.matches('.bk')) b.setAttribute('aria-label', 'Back to '+n); else { b.textContent = '‹ '+n; const s = app.querySelector('.study a.bk'); if(s){ s.setAttribute('href', '#/'+t); s.setAttribute('aria-label', 'Back to '+n); } } return; } }
function spotBack(p){ const k = p.join('/'), s = SPOT[k], back = !fresh; fresh = false; if(!s || !back) return; delete SPOT[k];
  const a = [...app.querySelectorAll('a[href="'+s.href+'"]')].pop(); if(!a) return; window.scrollBy({ top: a.getBoundingClientRect().top - s.top, behavior: 'instant' }); a.focus({ preventScroll: true }); }
function placeKeep(p){ if(PLACE && p.join('/') !== PLACE.at && !p.includes(PLACE.slug)) PLACE = null; }
function placeBack(p){ if(!PLACE || p.join('/') !== PLACE.at) return; const P = PLACE, q = document.getElementById('q'); PLACE = null;
  if(P.q && q){ q.value = P.q; q.oninput(); }
  const a = app.querySelector('#list a.lec[href="#/'+P.slug+'"]'); if(!a) return;
  const put = () => window.scrollBy({ top: a.getBoundingClientRect().top - P.top, behavior: 'instant' }); put(); a.classList.add('was'); a.focus({ preventScroll: true });
  setTimeout(() => { if(!(GNTMove.busy > performance.now()) && a.isConnected && Math.abs(a.getBoundingClientRect().top - P.top) < 160) put(); }, 350); }   // cards above it can fill in late
/* the subjects above a list of lectures: a tap goes there, the one in view is marked; the wheel moves them sideways on a computer */
function jumpSpy(nav, before){
  if(!nav) return; const bar = nav.parentNode, B = [...nav.querySelectorAll('[data-g]')], G = B.map(b => document.getElementById(b.dataset.g)); let pin = -1, cur = -2;
  const mark = () => { if(!nav.isConnected){ window.removeEventListener('scroll', mark); return; } let k = pin; if(k < 0){ const low = bar.getBoundingClientRect().bottom + 40; G.forEach((g, i) => { if(g && g.offsetHeight && g.getBoundingClientRect().top <= low) k = i; }); } if(k===cur) return; cur = k;
    B.forEach((b, i) => { b.classList.toggle('on', i===k); if(i===k) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); const b = B[k]; if(b) nav.scrollTo({ left: b.offsetLeft - nav.offsetLeft - nav.clientWidth/2 + b.offsetWidth/2, behavior: still() ? 'instant' : 'smooth' }); };
  const free = () => { if(!nav.isConnected){ ['wheel','touchmove','keydown'].forEach(t => window.removeEventListener(t, free)); return; } pin = -1; }; ['wheel','touchmove','keydown'].forEach(t => window.addEventListener(t, free, { passive: true }));
  B.forEach((b, i) => b.onclick = () => { if(before) before(); const g = G[i]; if(!g) return; pin = i; mark(); GNTMove.goto(g, () => (parseFloat(getComputedStyle(bar).top) || 0)*GNTText.scale() + bar.getBoundingClientRect().height + 14); });
  nav.addEventListener('wheel', e => { if(nav.scrollWidth > nav.clientWidth + 4 && Math.abs(e.deltaY) > Math.abs(e.deltaX)){ e.preventDefault(); nav.scrollBy({ left: e.deltaY }); } }, { passive: false });
  window.addEventListener('scroll', mark, { passive: true }); mark(); }
const hueOf = s => window.GNTTrk ? GNTTrk.hue(s) : '#14B8A6';
/* The subject bar: on a wide screen, at the left of every page that lists lectures. go: a page for each subject, or the subject's place on this page. */
function subjRail(by, on, go){ return '<nav class="rail" aria-label="Subjects">'+Object.keys(by).sort().map(s => { const k = slugS(s), n = '<span class="e" aria-hidden="true">'+(ICON[s]||'📘')+'</span><b>'+esc(s)+'</b><i>'+by[s].length+'</i>', a = ' style="--h:'+hueOf(s)+'"'+(on===k ? ' aria-current="true"' : '');
  return go ? '<a href="'+go(k)+'" data-k="'+k+'"'+a+'>'+n+'</a>' : '<button type="button" data-g="g-'+k+'"'+a+'>'+n+'</button>'; }).join('')+'</nav>'; }
window.subjRail = subjRail;
function railSpy(rail){   // the subject in view is marked in the bar
  const tabs = rail.classList.contains('schips'), B = [...rail.querySelectorAll('[data-g]')], G = B.map(b => document.getElementById(b.dataset.g));
  const f = () => { if(!rail.isConnected){ window.removeEventListener('scroll', f); return; } const R = rail.getBoundingClientRect(), y = (tabs ? R.bottom + 44 : R.top + 40); let k = -1; G.forEach((g, i) => { if(g && g.style.display!=='none' && g.getBoundingClientRect().top <= y) k = i; });
    if(window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4 && k >= 0) G.forEach((g, i) => { if(g && g.style.display!=='none' && g.getBoundingClientRect().top < window.innerHeight*.6) k = i; });
    if(rail.dataset.pin){ const i = B.findIndex(b => b.dataset.g===rail.dataset.pin); if(i >= 0) k = i; }   // the one just pressed stays marked until the person scrolls
    B.forEach((b, i) => { if(i===k){ if(tabs && !b.hasAttribute('aria-current') && rail.scrollWidth > rail.clientWidth + 4) rail.scrollTo({ left: b.offsetLeft - rail.clientWidth/2 + b.offsetWidth/2, behavior: 'smooth' }); b.setAttribute('aria-current', 'true'); } else b.removeAttribute('aria-current'); }); };
  const free = () => { if(!rail.isConnected){ ['wheel','touchmove','keydown'].forEach(t => window.removeEventListener(t, free)); return; } delete rail.dataset.pin; }; ['wheel','touchmove','keydown'].forEach(t => window.addEventListener(t, free, { passive: true }));
  rail.mark = f; window.addEventListener('scroll', f, { passive: true }); f(); }
// a lecture whose Priority 1 was completed on the widget or with Claude gets its score before a page shows it
async function settleAll(){ if(window.GNTRev) GNTRev.sweep().catch(()=>{}); if(!window.GNTOut || !GNTOut.on()) return; for(const s of GNTOut.full(await lectures())){ try{ const d = await data(s); GNTOut.older(s, cache[s].items); GNTOut.settle(s, d); }catch(e){ return; } } }
