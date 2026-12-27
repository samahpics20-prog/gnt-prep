let OLDER = false;
async function olderAll(L){ if(OLDER || !window.GNTOut) return; const S = GNTOut.left(L); if(!S.length) return; OLDER = true; await new Promise(r => setTimeout(r, 4000));
  for(const s of S){ try{ await data(s); GNTOut.older(s, cache[s].items); }catch(e){ break; } await new Promise(r => setTimeout(r, 120)); } }
// someone with nothing saved and no account: the page for a first visit, until they look around (kept for this tab only)
const isNewcomer = () => !(window.GNTSync && GNTSync.user()) && !lastRun() && !(window.GNTSync && GNTSync.hasProgress());
const lookedIn = v => { try{ if(v) sessionStorage.setItem('gnt_in', '1'); return sessionStorage.getItem('gnt_in') === '1'; }catch(e){ return true; } };
const bySubject = L => { const by = {}; L.forEach(l => { (by[l.subject] = by[l.subject] || []).push(l); }); return by; };
const footHTML = () => '<footer class="foot"><p>Your progress is saved on this device, and backed up when you’re logged in.<br>Questions come from the lectures and past exams. They are practice, not the real exam.</p><div class="by">'+markSvg()+BRAND+', by Hamad Almuzaini 446</div></footer>';
// every lecture as a circle, subject by subject: search, a way to each subject, how far you are in each lecture (Home and #/all)
function listHTML(L, by){
  const subs = Object.keys(by).sort(), on = new Set(window.GNTTrk ? GNTTrk.studied(L) : []);
  const so = l => { const b = best(l.slug), one = (v, part) => typeof v==='number' ? [v+'%', v] : part ? [part.n+' of '+part.of, 100*part.n/Math.max(1, part.of)] : null, m = one(b.p1, partOf(l)), s = one(b['s-p1'], partOf(l, 1)); return { pct: Math.round((m || s || [0, 0])[1]), t: [m && 'MCQs '+m[0], s && 'SAQs '+s[0]].filter(Boolean).join(', ') }; };
  return '<p class="leg"><span><i></i>Studied</span><span><i class="r"></i>Priority 1 so far</span><span>'+gi('gift', 16)+'Gift questions</span></p>'
    + '<nav class="jump" aria-label="Jump to a subject"><div>'+subs.map(s => '<button type="button" data-g="g-'+slugS(s)+'" style="--h:'+hueS(s)+'">'+esc(s)+'</button>').join('')+'</div></nav>'
    + '<div class="found" id="sfound" role="status" hidden></div><div id="list">'
    + subs.map(s => '<section class="grp" id="g-'+slugS(s)+'" style="--h:'+hueS(s)+'"><div class="gh">'+bead(s)+'<h3>'+esc(s)+'</h3><span class="cn">'+pl(by[s].length, 'lecture')+'</span></div><div class="orbs">'
      + by[s].map(l => { const p = so(l), n = lecNo(l.lecture); return orb({ s, no: n[0], t: esc(n[1]), on: on.has(l.slug), pct: p.pct, gift: l.gift, rev: window.GNTCards && GNTCards.isAdded(l.slug), k: l.slug, href: '#/'+l.slug, m: l.mcq+' MCQs, '+l.cards+' SAQs'+(p.t ? '<span class="p">'+p.t+'</span>' : '') }); }).join('')+'</div></section>').join('')+'</div>';
}
const findHTML = () => '<div class="find">'+gi('search', 19)+'<input id="q" type="search" placeholder="Search lectures, topics or doctors" aria-label="Search lectures, topics or doctors" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search"></div>';
function listWire(L){
  const q = document.getElementById('q'), find = finder(L), nav = app.querySelector('.jump>div');
  q.oninput = () => { const v = q.value.trim(), R = find(v), n = R ? Object.keys(R).length : 0, sf = document.getElementById('sfound');
    app.querySelectorAll('.grp').forEach(g => { let any = false; g.querySelectorAll('.lec').forEach(a => { const w = R && R[a.dataset.l], ok = !R || !!w; a.style.display = ok ? '' : 'none'; any = any || ok;
      const old = a.querySelector('.y'); if(old) old.remove(); if(typeof w==='string') a.querySelector('.m').insertAdjacentHTML('afterbegin', '<span class="y">'+esc(w)+'</span>'); }); g.style.display = any ? '' : 'none'; });
    sf.hidden = !R; if(R) sf.innerHTML = n ? '<b>'+pl(n, 'lecture')+'</b> found' : '<b>No lecture found.</b> Try one word, like “liver”.'; };
  q.onkeydown = e => { if(e.key==='Escape' && q.value){ q.value = ''; q.oninput(); } };
  jumpSpy(nav, () => { if(q.value){ q.value = ''; q.oninput(); } });
}
async function home(only){
  only = only === 'list';   // #/all: the list alone
  const [L, FM] = await Promise.all([lectures(), GNTMock.conf().catch(()=>({questions:80}))]), by = bySubject(L);
  if(!only && isNewcomer() && !lookedIn() && window.GNTTrk) return firstVisit('');
  document.documentElement.classList.remove('bare'); olderAll(L);
  if(only){
    page('all');
    app.innerHTML = '<a class="backl" href="#/lectures">'+gi('back', 18)+'My lectures</a><div class="ah"><div><h1 class="pt">All lectures</h1><p class="sub2">'+L.length+' lectures in '+Object.keys(by).length+' subjects</p></div>'+findHTML()+'</div>'+listHTML(L, by)+footHTML();
    listWire(L); return; }
  const hr = new Date().getHours(), sky = hr < 5 || hr >= 20 ? 'night' : hr < 12 ? 'morn' : hr < 17 ? 'day' : 'eve';
  const mc = window.GNTMock && GNTMock.current(), qo = window.GNTSaqx && GNTSaqx.open(), sq = window.GNTSaqx && GNTSaqx.cur(), T = window.GNTTrk;
  page('home', { full: true });
  app.innerHTML = '<div class="pagew" data-gxown><section class="hero '+sky+'" id="hero"><div class="wrap"><p class="hi">'+hello()+'</p><h1>Ready to practise?</h1></div><div id="gut" aria-hidden="true">'+(T ? T.wave() : '')+'</div></section>'
    + '<div class="nextbox"><div class="wrap" id="next">'+(T ? T.card(L) : '')+'</div></div><div class="wrap main"><div class="stack">'
    + '<div class="card row" id="revrow">'+revRow(revOld())+'</div>' + weakCard(L)
    + '<section class="card final"><div class="head"><span class="tile">'+gi('final', 23)+'</span><div class="tx"><h2>'+(mc && !mc.fn ? 'Exam practice' : 'Final practice')+'</h2><span>Timed, or at your own pace</span></div></div><div class="two">'
      + (window.GNTSaqx ? '<a class="btn" href="#/mock/saq'+(sq ? '/run' : qo ? '/quick' : '')+'">'+gi('quick', 21)+'<span>'+(sq || qo ? 'Resume SAQs' : 'Quick SAQs')+'</span><small>'+(sq ? 'Your paper exam' : qo ? 'Question '+(qo.i+1)+' of '+qo.qs.length : 'About 10 minutes')+'</small></a>' : '')
      + '<a class="btn" href="#/mock'+(mc ? '/run' : '')+'">'+gi('mock', 21)+'<span>'+(mc ? 'Resume mock' : 'MCQ mock')+'</span><small>'+(mc ? 'Question '+(mc.i+1)+' of '+mc.items.length : FM.questions+' questions')+'</small></a></div></section>'
    + '<div class="offers" id="inst">'+offersHTML()+'</div></div>'
    + '<h2 class="sec">Practise a subject</h2><div class="subs">'+Object.keys(by).sort().map(s => '<a class="sub" style="--h:'+hueS(s)+'" href="#/subject/'+GNTMock.subject.slugify(s)+'">'+bead(s)+'<span class="tx"><b>'+esc(s)+'</b><span>'+pl(by[s].length, 'lecture')+'</span></span></a>').join('')+'</div>'
    + '<div class="lh"><h2 class="sec">Lectures</h2>'+findHTML()+'</div>'+listHTML(L, by)+footHTML()+'</div></div>';
  if(T) T.wireHome(L);
  listWire(L); offersWire(); fillReview(); fillWeak(L);
  // on a computer Study next hangs over the edge of the hero; when it is long (the easiest lectures), what stands under it makes room
  const nb = app.querySelector('#next'), st = app.querySelector('.stack'), room = () => { if(!st.isConnected) return ro && ro.disconnect(); const z = GNTText.scale(); st.style.setProperty('--room', (WIDE.matches ? Math.max(0, Math.round((nb.getBoundingClientRect().bottom - st.getBoundingClientRect().top)/z + 12)) : 0)+'px'); }, ro = window.ResizeObserver ? new ResizeObserver(room) : null; if(ro){ ro.observe(nb); ro.observe(app); }
}

// ---- today's review on Home. The same cards and the same day as last time (gnt_rev): that number is there at once, then it is checked ----
const revRow = r => '<span class="tile">'+gi('review', 22)+'</span><span class="tx"><span class="k">'+r.k+'</span><b>'+r.b+'</b></span><a class="btn" href="'+r.href+'">'+r.go+'</a>';
function revDay(){ try{ return new Date().toDateString()+'|'+['st','add','hide','log','cfg'].map(k => { const v = localStorage.getItem('gntp_fc_'+k) || ''; let h = 0; for(let i = 0; i < v.length; i++) h = (h*31 + v.charCodeAt(i)) | 0; return h; }).join(); }catch(e){ return ''; } }
const revOld = () => { const o = ls('gnt_rev', null); return o && o.day===revDay() && o.b ? Object.assign({}, o, { b: String(o.b).replace(/\s*✓$/, ''), go: o.go==='See my progress' ? 'See my cards' : o.go }) : { k: 'Today’s review', b: 'Flashcards', go: 'Start', href: '#/review' }; };
async function fillReview(){
  const el = document.getElementById('revrow'); if(!el || !window.GNTCards) return; let s, r;
  try{ s = await GNTCards.summary(); r = s.empty ? { k: 'A little every day', b: 'Flashcards', go: 'How it works', href: '#/review/help' } : !s.n ? { k: 'Today’s review', b: 'All done', go: 'See my cards', href: '#/cards' } : { k: 'Today’s review', b: pl(s.n, 'card'), go: 'Start, '+s.minutes+' min', href: '#/review' }; lsSet('gnt_rev', Object.assign({ day: revDay() }, r)); }
  catch(e){ const o = ls('gnt_rev', null); if(o && o.day===revDay()) return; r = { k: 'Couldn’t load', b: 'Your cards', go: 'Open', href: '#/review' }; }
  if(el.isConnected && el.innerHTML !== revRow(r)) el.innerHTML = revRow(r);
}

// ---- weak spots (home): the lectures with the most saved mistakes, and one quiz of every mistake ----
// Which of the saved questions are MCQs and which SAQs, remembered on this device ("<slug>|<id>": m, c, or 0 when it is no longer on the site),
// so the card is there at once instead of after every lecture's file. Not progress: it isn't backed up, and it is made again when missing.
const K_KIND = 'gnt_kinds';
let KINDS = null;
const kinds = () => KINDS || (KINDS = ls(K_KIND, null) || {});
const savedIds = slug => [...new Set(misses(slug).concat(unsureAll(slug)))];
async function learnKinds(L){   // reads the lectures that have saved questions, all at the same time
  const now = Object.assign({}, kinds());
  await Promise.all(L.map(async l => { const ids = savedIds(l.slug); if(!ids.length) return; let d; try{ d = await data(l.slug); }catch(e){ return; }
    const k = {}; d.items.forEach(x => { k[x.id] = (k[x.id] || '') + (x.k==='mcq' ? 'm' : x.k==='card' ? 'c' : ''); });   // two questions can share an id: "mm"
    ids.forEach(id => { now[l.slug+'|'+id] = k[id] || 0; }); }));
  const keep = {}; ((LECS || L)).forEach(l => savedIds(l.slug).forEach(id => { const k = l.slug+'|'+id; if(k in now) keep[k] = now[k]; }));
  KINDS = keep; lsSet(K_KIND, keep);
}
const many = (k, c) => String(k || '').split(c).length - 1;
function weakRows(L, checked){   // the lectures with saved questions; null when a question here is new to this device
  const K = kinds(), rows = [];
  for(const l of L){ const m = new Set(misses(l.slug)), u = new Set(unsure(l.slug)); if(!m.size && !u.size) continue; let mc = 0, sq = 0, un = 0;
    for(const id of m){ const k = K[l.slug+'|'+id]; if(k===undefined && !checked) return null; mc += many(k, 'm'); sq += many(k, 'c'); }
    for(const id of u){ const k = K[l.slug+'|'+id]; if(k===undefined && !checked) return null; un += many(k, 'm'); }
    if(mc + sq + un) rows.push({ l, mc, sq, un, n: mc + sq, t: mc + sq + un }); }
  return rows.sort((a,b)=>b.t-a.t || b.n-a.n || a.l.lecture.localeCompare(b.l.lecture));
}
async function savedItems(list, kind, among){   // the saved questions themselves, in the order of the lectures
  const L = among || await lectures();
  return (await Promise.all(L.map(async l => { const m = new Set(list(l.slug)); if(!m.size) return []; let d; try{ d = await data(l.slug); }catch(e){ return []; }
    return d.items.filter(x=>x.k===kind && m.has(x.id)).map(x=>Object.assign({}, x, {slug:l.slug, lec:l.lecture, notes:d.notes})); }))).flat();
}
const allUnsure = () => savedItems(unsure, 'mcq'), allMistakes = kind => savedItems(misses, kind);
const mistRow = r => { const m = lecNo(r.l.lecture), t = (m[0] ? m[0]+' ' : '')+m[1], href = '#/'+esc(r.l.slug)+'/'+(r.mc ? 'mistakes' : r.un ? 'unsure' : 's-mistakes');
  return '<a class="mi" href="'+href+'">'+beadL(r.l.slug, t, r.l.subject, 38)+'<span class="tx">'+esc(t)+'<small>'+esc(r.l.subject)+(r.sq ? ' · '+(r.mc ? pl(r.mc, 'MCQ')+', ' : '')+pl(r.sq, 'SAQ') : '')+'</small></span>'+(r.un ? '<span class="n" aria-label="'+r.un+' flagged">'+gi('flag', 15)+r.un+'</span>' : '')+(r.n ? '<span class="n">'+r.n+' wrong</span>' : '')+'</a>'; };
function weakHTML(rows){
  if(!rows || !rows.length) return '';
  const sum = k => rows.reduce((a, r) => a + r[k], 0), tm = sum('mc'), ts = sum('sq'), tu = sum('un'), b = (n, to, c, t) => n ? '<a class="btn '+c+'" href="#/mistakes/'+to+'">'+t+'</a>' : '';
  return '<a class="mh" href="#/mistakes"><span class="tile">'+gi('mistakes', 22)+'</span><div class="tx"><h2>My mistakes</h2><span>'+[tm && pl(tm, 'MCQ'), ts && pl(ts, 'SAQ'), tu && tu+' flagged'].filter(Boolean).join(', ')+'</span></div>'+gi('next', 18)+'</a>'
    + '<div class="fx">'+b(tm, 'all', 'w', 'Fix '+pl(tm, 'MCQ'))+b(ts, 's-all', 'w', (tm ? '' : 'Fix ')+pl(ts, 'SAQ'))+b(tu, 'unsure', 'f', tu+' flagged')+'</div>'+rows.slice(0,3).map(mistRow).join('');
}
function weakCard(L){   // in the page from the first moment when this device knows the questions
  if(!L.some(l=>misses(l.slug).length || unsure(l.slug).length)) return '';
  const h = weakHTML(weakRows(L)); return '<section class="card mist" id="weak"'+(h ? '' : ' hidden')+'>'+h+'</section>';
}
async function fillWeak(L){   // then checked against the lectures' files; drawn again only if something is different
  const el = document.getElementById('weak'); if(!el) return;
  const was = weakHTML(weakRows(L)); await learnKinds(L);
  if(!document.body.contains(el)) return;
  const h = weakHTML(weakRows(L, true)); if(!h){ el.remove(); return; }
  if(h !== was || el.hidden){ el.innerHTML = h; el.hidden = false; }
}

// ---- the offers at the foot of Home: at most two at a time; when one is closed, the next takes its place ----
let deferredInstall = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; installHint(); if(window.iconInst) window.iconInst(); });
function offerList(){
  const S = window.GNTSync, me = S && S.user(), k = phoneKind(), out = outAs(), A = [];
  if(S && !me && !S.promptHidden()) A.push(['acct', 'cloud', out ? 'You were signed out' : S.hasProgress() ? 'Keep your progress safe' : 'Make a free account', out ? 'Your progress is still on this device. Log in as '+esc(out)+' to keep it backed up' : 'On every device, and it opens the notes', out ? 'Log in' : 'Create account']);
  if(S && !ls(K_CHIDE, 0) && !ls(K_CUSE, 0)) A.push(['claude', 'claude', 'Study with Claude', 'It teaches and quizzes you from your lecture notes', 'See how']);
  if(S && !ls(K_WHIDE, 0)) A.push(['widget', 'widget', BRAND+' widget', k ? me ? 'Cards on your Home Screen' : 'Needs a free account' : 'On your phone, open '+BRAND+' to get it', k ? 'Get' : '']);
  let off = false; try{ off = localStorage.getItem('gntp_inst_off') === '1'; }catch(e){}
  const app1 = window.matchMedia && matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if(!app1 && !off && (deferredInstall || k==='ios')) A.push(['app', 'phone', BRAND+' as an app', 'Full screen, with the icon you like', deferredInstall ? 'Add' : 'How']);
  return A.slice(0, 2);
}
const offersHTML = () => offerList().map(o => '<section class="card offer" data-o="'+o[0]+'"><span class="tile">'+gi(o[1], 22)+'</span><div class="tx"><b>'+o[2]+'</b><span>'+o[3]+'</span></div>'+(o[4] ? '<button type="button" class="btn quiet" data-og="'+o[0]+'">'+o[4]+'</button>' : '')+'<button type="button" class="x" data-ox="'+o[0]+'" aria-label="Hide: '+o[2]+'">'+gi('close', 16)+'</button></section>').join('');
const APPHOW = () => '<ol class="hows"><li>Tap the Share button. On newer iPhones, tap the three dots first, then Share.</li><li>Scroll down and tap <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>. '+BRAND+' now opens from its own icon.</li></ol><a class="btn quiet" href="#/icon">Choose the icon first</a>';
function installHint(){ const el = document.getElementById('inst'); if(!el || !el.classList.contains('offers')) return; const h = offersHTML(); if(el.innerHTML !== h) el.innerHTML = h; }
function offersWire(){
  const el = document.getElementById('inst'); if(!el) return;
  el.onclick = async e => { const x = e.target.closest('[data-ox]'), g = e.target.closest('[data-og]');
    if(x){ const k = x.dataset.ox, was = offerList().map(o => o[0]); if(k==='acct') GNTSync.hidePrompt(); else if(k==='claude') lsSet(K_CHIDE, Date.now()); else if(k==='widget') lsSet(K_WHIDE, Date.now()); else try{ localStorage.setItem('gntp_inst_off', '1'); }catch(_){}
      const c = x.closest('.offer'), go = () => { if(!el.isConnected) return; el.innerHTML = offersHTML(); el.querySelectorAll('.offer').forEach(n => { if(!was.includes(n.dataset.o)) GNTMove.fade([n], 180); }); };
      if(still()) go(); else c.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(.97)' }], { duration: 140, easing: 'ease-out' }).onfinish = go; return; }
    if(!g) return; const k = g.dataset.og;
    if(k==='acct') accountSheet(outAs() ? 'log' : 'new'); else if(k==='claude') location.hash = '#/claude';
    else if(k==='widget'){ if(GNTSync.user()){ g.textContent = 'Opening…'; GNTSync.widget(phoneKind()==='ios'); } else accountSheet('new'); }
    else if(deferredInstall){ const d = deferredInstall; d.prompt(); try{ await d.userChoice; }catch(_){} deferredInstall = null; installHint(); } else sheet(BRAND+' as an app', APPHOW()); };
}

/* ---- the first visit: what the site is (#/ for someone new), then #/start: which lectures have you studied, #/start/pick: tick them, #/start/done: the next one waits ----
   Ticks are the same as on My lectures, saved at once. The pieces on the first page are from L.9 Bilirubin metabolism, as they are on the site. */
const FIRSTQ = { q: 'Which of the following is the expected cause of increased “direct” bilirubin in the serum?', a: 0, o: [
  ['Biliary obstruction', 'In obstruction conjugated (direct) bilirubin cannot reach the gut and returns to the blood; decreased uptake and hemolysis raise the unconjugated form.'],
  ['Decreased hepatic uptake of bilirubin', 'Reduced uptake (MOAT) leaves unconjugated bilirubin in plasma; unconjugated is the indirect fraction.'],
  ['Hemolytic jaundice', 'Hemolysis overloads the liver with unconjugated (indirect) bilirubin; urine conjugated bilirubin is zero.'],
  ['Resected terminal ileum', 'Terminal ileum resection affects bile salt/urobilinogen recirculation, not conjugated bilirubin retention in blood; bilirubin goes to the colon (general knowledge).']] };
async function firstVisit(step){
  const L = await lectures(), T = window.GNTTrk, by = bySubject(L), R = T.rows, mid = T.mid(), on = () => { const x = T.read().x; return R.filter(r => (x[r.id] || {}).s); }, block = (window.BLOCK && window.BLOCK.name) || 'whole';
  const was = document.body.dataset.p==='first'; page('first', { full: true }); document.documentElement.classList.add('bare');
  document.getElementById('li').style.display = window.GNTSync && GNTSync.user() ? 'none' : '';   // someone logged in who opens the set-up again
  document.getElementById('li').onclick = () => accountSheet('log', () => { lookedIn(1); if(location.hash==='#/' || !location.hash) route(); else location.hash = '#/'; });
  const back = (to, t) => '<a class="backl" href="#/'+to+'">'+gi('back', 18)+t+'</a>', src = (ic, h, s) => '<div class="src">'+ic+'<div class="tx"><b>'+h+'</b><span>'+s+'</span></div></div>', chip = (c, ic, t) => '<span class="chip '+c+'">'+gi(ic, 16)+t+'</span>';
  let txt = '', box = '', main = '', beads = R, pick = 2;
  const qBody = () => src(bead('Physiology', 46), 'L.9 Bilirubin metabolism', 'Physiology')+'<div class="chips">'+chip('gift', 'gift', 'Past exam (the Gift)')+chip('stress', 'stressed', 'Stressed by the doctor')+'</div><h2>'+FIRSTQ.q+'</h2>'
    + FIRSTQ.o.map((o, i) => '<button type="button" class="op'+(i===FIRSTQ.a ? ' ok' : i===pick ? ' no' : '')+'" data-o="'+i+'"><i>'+'ABCD'[i]+'</i><span>'+o[0]+'</span>'+(i===FIRSTQ.a ? gi('check', 19) : i===pick ? gi('close', 18) : '')+'</button>').join('')
    + '<p class="why" aria-live="polite"><b>'+(pick===FIRSTQ.a ? 'Why A: ' : 'Why not '+'ABCD'[pick]+': ')+'</b>'+FIRSTQ.o[pick][1]+'</p>';
  const flip = o => '<span>Clay-coloured stool in obstructive jaundice occurs because no&nbsp;<u'+(o ? '' : ' aria-hidden="true"')+'>stercobilin</u> is formed.</span><small>'+(o ? 'Conjugated bilirubin never reaches the colon.' : 'Say it, then tap to see the answer')+'</small>';
  const foot = '<footer class="foot"><p>Your progress is saved on this device. A free account keeps it on every device, and opens the notes.<br>Questions come from the lectures and past exams. They are practice, not the real exam.</p><div class="by">'+markSvg()+BRAND+', by Hamad Almuzaini 446</div></footer>';
  if(step==='setup'){ beads = [];
    txt = back('', 'Back')+'<h1>Which lectures have you studied?</h1><p class="lead">The next one then waits for you on Home. Each lecture you’ve studied becomes a bead.</p>';
    box = '<section class="card next"><div class="askl">'+(mid.length ? '<button type="button" class="btn main" data-a="mid"><span>All '+mid.length+' midterm lectures<small>The midterm is behind me</small></span>'+gi('next', 19)+'</button>' : '')+'<button type="button" class="btn" data-a="none"><span>None yet<small>Start with the first lecture</small></span>'+gi('next', 19)+'</button></div><a class="lnk own" href="#/start/pick">Tick them myself'+gi('next', 16)+'</a></section>'; main = foot; }
  else if(step==='pick'){ beads = on(); const subs = [...new Set(R.map(r => r.s))].sort();
    txt = back('start', 'Back')+'<h1>Tick what you’ve studied</h1>';
    main = '<div class="pkl"><div class="find">'+gi('search', 19)+'<input id="q" type="search" placeholder="Search lectures or doctors" aria-label="Search lectures or doctors" autocomplete="off"></div><div id="pl">'
      + subs.map(s => '<section class="grp" style="--h:'+hueS(s)+'" data-s="'+esc(s)+'"><div class="gh">'+bead(s, 42)+'<h3>'+esc(s)+'</h3><button type="button" data-all="'+esc(s)+'"></button></div><div class="card list">'
        + R.filter(r => r.s===s).map(r => '<button type="button" class="lec t" role="checkbox" data-n="'+esc(r.id)+'"><span class="ckk">'+gi('check', 17)+'</span><span class="tx"><b>'+esc(r.t)+'</b><span>'+esc(r.d)+'</span></span></button>').join('')+'</div></section>').join('')+'</div><p class="none" hidden>No lecture has these words. Try a shorter word.</p></div>'
      + '<div class="foot2"><div><span class="ct" role="status"></span><a class="btn main" href="#/start/done">Done</a></div></div>'; }
  else if(step==='done'){ beads = on(); lookedIn(1); const n = T.nextRow(), t = beads.length, k = n && L.find(l => (T.rowOf(l.slug, L) || []).some(r => r.id===n.id));
    txt = back('start', 'Change my answer')+(n ? '<p class="hi">'+(t ? t+' of '+R.length+' lectures studied' : R.length+' lectures ahead')+'</p><h1>'+(t ? 'Your next lecture is ready' : 'Your first lecture is ready')+'</h1>' : '<h1>You studied the whole block</h1><p class="lead">All '+R.length+' lectures are ticked. What is left is practice.</p>');
    box = n ? '<section class="card next" style="--h:'+hueS(n.s)+'"><div class="hd"><span>Study next</span></div><div class="head">'+beadL('', n.t, n.s, 46)+'<div class="tx"><b>'+esc(n.t).replace(' (', '&nbsp;(')+'</b><span><em>'+esc(n.s)+'</em>'+esc(n.d)+'</span></div></div><div class="two"><a class="btn main" href="#/">Go to Home</a>'+(k ? '<a class="btn" href="#/'+k.slug+'">Open lecture</a>' : '<a class="btn" href="#/lectures">My lectures</a>')+'</div>'+(GNTSync.user() ? '' : '<button type="button" class="tired" data-acct="1">'+gi('cloud', 20)+'Keep my progress on every device'+gi('next', 16)+'</button>')+'</section>'
      : '<section class="card next"><div class="head">'+tile('mock')+'<div class="tx"><b>MCQ mock</b><span>Timed, or at your own pace</span></div></div><div class="two"><a class="btn main" href="#/">Go to Home</a><a class="btn" href="#/mock">Start a mock</a></div></section>'; main = foot; }
  else { step = 'intro';
    txt = '<p class="hi">For second-year medical students</p><h1>Everything for the '+esc(block)+' block, lecture by lecture</h1><p class="lead">Notes, slides, flashcards and practice exams. Past-exam questions, and what your doctors stressed, come first.</p><div class="cta"><a class="btn main" href="#/start">Start studying</a></div><div class="sm"><span>Free, no account needed</span><button type="button" class="lnk" data-look="1">Look around first'+gi('next', 16)+'</button></div>';
    box = '<section class="card next q">'+qBody()+'</section>';
    main = '<h2 class="sec">The same lecture, as notes and as cards</h2><div class="pieces"><section class="card piece nt">'+src(tile('notes'), 'Notes', 'From the lecture and its slides. They open with a free account')
      + '<h3>Conjugated vs unconjugated bilirubin</h3><table><thead><tr><th>Feature</th><th>Conjugated (direct)</th><th>Unconjugated (indirect)</th></tr></thead><tbody><tr><th>Solubility</th><td>Water soluble</td><td>Insoluble in water (lipid-soluble)</td></tr><tr><th>Albumin</th><td>Loosely bound</td><td>Tightly complexed</td></tr><tr><th>Kidney / urine</th><td>Filtered, excreted in urine</td><td>Not filtered; urine = zero</td></tr><tr><th>Toxicity</th><td>Non-toxic</td><td>Toxic</td></tr></tbody></table>'
      + '<div class="st">'+chip('stress', 'stressed', 'Stressed by the doctor')+'<br>Solubility, albumin binding, filtration, toxicity and plasma proportion (about <b>90% unconjugated</b>).</div></section>'
      + '<section class="card piece fcs">'+src(tile('cards'), 'Flashcards', 'They come back right before you’d forget them')+'<button type="button" class="flip" aria-expanded="false">'+flip(false)+'</button></section></div>'
      + '<h2 class="sec">All '+Object.keys(by).length+' subjects of the block</h2><div class="subsn">'+Object.keys(by).sort().map(s => '<a href="#/subject/'+GNTMock.subject.slugify(s)+'" style="--h:'+hueS(s)+'">'+bead(s, 44)+esc(s)+'</a>').join('')+'</div><div class="again"><a class="btn" href="#/start">Start studying'+gi('next', 18)+'</a></div>'+foot; }
  document.body.dataset.step = step;
  app.innerHTML = '<div class="pagew" data-gxown><section class="hero"><div class="wrap"><div class="txt" id="txt">'+txt+'</div></div><div id="gut" aria-hidden="true">'+T.wave(beads)+'</div></section><div class="nextbox"><div class="wrap" id="box">'+box+'</div></div><div class="wrap main">'+main+'</div></div>';
  if(was) GNTMove.fade([...app.querySelectorAll('#txt>*,#box>*')], 200);
  const gut = () => { app.querySelector('#gut').innerHTML = T.wave(on()); };
  const marks = () => { const x = T.read().x, is = id => !!(x[id] || {}).s; app.querySelectorAll('.lec.t').forEach(b => b.setAttribute('aria-checked', is(b.dataset.n)));
    app.querySelectorAll('[data-all]').forEach(b => { const A = R.filter(r => r.s===b.dataset.all), k = A.filter(r => is(r.id)).length; b.textContent = k===A.length ? 'Untick all' : A.length > 1 ? 'Tick all '+A.length : 'Tick this one'; });
    app.querySelector('.foot2 .ct').innerHTML = on().length+' of '+R.length+'<small>lectures studied</small>'; };
  app.querySelector('.pagew').onclick = e => { const at = q => e.target.closest(q); let b;
    if(at('[data-look]')){ lookedIn(1); route(); return; }
    if((b = at('[data-a]'))){ const old = on().map(r => r.id), ids = b.dataset.a==='mid' ? mid.map(r => r.id) : [], drop = old.filter(i => !ids.includes(i)), add = ids.filter(i => !old.includes(i)); if(drop.length) T.tick(drop, false); if(add.length) T.tick(add, true); location.hash = '#/start/done';
      if(ids.length) toast(ids.length+' midterm lectures ticked', () => { if(add.length) T.tick(add, false); if(drop.length) T.tick(drop, true); location.hash = '#/start'; }); else { try{ sessionStorage.setItem('gnt_none', '1'); }catch(e){} if(drop.length) toast(drop.length+(drop.length===1 ? ' tick' : ' ticks')+' taken off', () => { T.tick(drop, true); location.hash = '#/start'; }); } return; }   /* none: Home then shows the first lecture and doesn't ask again */
    if((b = at('[data-o]'))){ pick = +b.dataset.o; const c = app.querySelector('.next.q'); c.innerHTML = qBody(); c.querySelector('[data-o="'+pick+'"]').focus({ preventScroll: true }); return; }
    if((b = at('.flip'))){ const o = !b.classList.contains('on'); b.classList.toggle('on', o); b.setAttribute('aria-expanded', o); b.innerHTML = flip(o); return; }
    if((b = at('[data-n]'))){ T.tick([b.dataset.n], b.getAttribute('aria-checked')!=='true'); marks(); gut(); return; }
    if((b = at('[data-all]'))){ const A = R.filter(r => r.s===b.dataset.all).map(r => r.id), x = T.read().x, all = A.every(i => (x[i] || {}).s); T.tick(all ? A : A.filter(i => !(x[i] || {}).s), !all); marks(); gut(); return; }
    if(at('[data-acct]')) accountSheet('new', () => { location.hash = '#/'; }); };
  if(step==='pick'){ marks(); const q = document.getElementById('q'); q.oninput = () => { const v = plain(q.value); let n = 0; app.querySelector('#pl').classList.toggle('fi', !!v); app.querySelectorAll('#pl .grp').forEach(g => { let c = 0; g.querySelectorAll('.lec').forEach(l => { const y = !v || v.split(' ').every(w => plain(l.textContent+' '+g.dataset.s).includes(w)); l.style.display = y ? '' : 'none'; c += y; }); g.style.display = c ? '' : 'none'; n += c; }); app.querySelector('.pkl .none').hidden = !!n; }; }
}
