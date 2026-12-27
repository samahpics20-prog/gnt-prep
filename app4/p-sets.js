// Sets are built from a choice of lectures and a mode (gntp_subjsel, per subject and per tab, saved with the account).
// SCOPE: sets started before that choice existed; an unfinished one can still be finished.
const SET_N = 30, SET_S = 10, SCOPE = {midterm:1, all:1, set:1, week:1}, SET_SIZES = { mcq: [10,20,30,40,60], card: [5,10,15,20] }, K_SEL = 'gntp_subjsel';
// what a set can be made of: value, name, icon, a few words. 'all' (every question) is only in choices made before December 2026
const SKIND = [['p1','Priority 1','priority','Past exams (the Gift) and what the doctors stressed'],['gift','Gift only','gift','Past exams'],['focus','Doctors’ focus','stressed','What the doctors stressed']];
const selOf = (s, kind) => Object.assign({ l: 'all', m: 'all', n: kind==='card' ? SET_S : SET_N }, ((ls(K_SEL, {}) || {}).s || {})[s+'|'+kind] || {});
function setSel(s, kind, o){ const v = ls(K_SEL, {}) || {}; v.s = v.s || {}; v.s[s+'|'+kind] = Object.assign(selOf(s, kind), o); v.at = Date.now(); lsSet(K_SEL, v); return v.s[s+'|'+kind]; }
const subjKey = s => 'subject/'+s;
// "mix": the person's own SAQ set from every subject (page: saqx.js). Its choice also has sb ('all' or subject slugs), and l can be 'std' (lectures ticked as studied); here it becomes a list of lectures.
const MIXS = 'mix';
async function realSel(s, sel){ if(Array.isArray(sel.l) || s!==MIXS && sel.l!=='std') return sel; const S = await GNTMock.subject.lectures(s), std = sel.l==='std' ? new Set(window.GNTTrk ? GNTTrk.studied(S.all) : []) : null;
  return { m: sel.m, n: sel.n, l: (sel.l==='mid' ? S.midterm : sel.l==='fin' ? S.final : S.all).filter(l => (!std || std.has(l.slug)) && (!Array.isArray(sel.sb) || sel.sb.includes(slugS(l.subject)))).map(l => l.slug) }; }
function subjMarkSeenFromRun(s, scope){ const r = run(subjKey(s), scope); if(r && r.s && r.s.items) GNTMock.subject.seen(r.s.items.filter(x=>x.done || x.rate).map(x=>x.id)); }
const subjKind = scope => /^saq-/.test(scope||'') ? 'card' : 'mcq', subjBase = scope => String(scope||'').replace(/^saq-/,'');
/* Practise: a set of MCQs or SAQs from the lectures of one subject, of several, or of all. The same page opens from a subject (with that subject chosen) and
   from Exams, "My own set". One subject keeps its own set and its own saved choice (subject/<name>); anything wider is "mix".
   The choice: sb 'all' or subjects, l 'all' | 'mid' | 'fin' | 'std' (ticked as studied) | [lectures], m the kind of question, n how many. */
async function subjectHome(s, tab){
  if(window.GNTSaqx) GNTSaqx.stop();
  const S = await GNTMock.subject.lectures(MIXS), mix = s===MIXS, base = mix ? '#/mock/own' : '#/subject/'+s;
  const subs = [...new Set(S.all.map(l => l.subject))].sort().map(n => ({ n, k: slugS(n), L: S.all.filter(l => l.subject===n) })), me = subs.find(x => x.k===s), std = new Set(window.GNTTrk ? GNTTrk.studied(S.all) : []);
  if(!mix && !me){ location.hash = '#/'; return; }
  let saq, kind, pre, one, sel, open, adds, lo = null; const okey = mix ? MIXS : s, plo = n => n+' '+one+(n===1 ? '' : 's');
  const load = t => { saq = t; kind = saq ? 'card' : 'mcq'; pre = saq ? 'saq-' : ''; one = saq ? 'SAQ' : 'MCQ';
    sel = Object.assign(mix ? { sb: 'all' } : {}, selOf(s, kind), mix ? {} : { sb: [s] });
    if(!SKIND.some(k => k[0]===sel.m)) sel.m = 'p1'; if(!SET_SIZES[kind].includes(+sel.n)) sel.n = kind==='card' ? SET_S : SET_N;
    if(Array.isArray(sel.l)){ sel.l = sel.l.filter(x => S.all.some(l => l.slug===x)); if(!sel.l.length) sel.l = 'all'; } else if(!['all','mid','fin','std'].includes(sel.l)) sel.l = 'all';
    if(Array.isArray(sel.sb)){ sel.sb = sel.sb.filter(k => subs.some(x => x.k===k)); if(!sel.sb.length) sel.sb = 'all'; }
    if(!Array.isArray(sel.l) && !eff().length) sel.l = 'all'; open = Array.isArray(sel.l) && mix; };
  const inL = (l, v) => v==='mid' ? S.midterm.includes(l) : v==='fin' ? S.final.includes(l) : v==='std' ? std.has(l.slug) : true;
  const inS = l => sel.sb==='all' || sel.sb.includes(slugS(l.subject)), eff = () => Array.isArray(sel.l) ? S.all.filter(l => sel.l.includes(l.slug)) : S.all.filter(l => inS(l) && inL(l, sel.l));
  load(tab==='saq');
  const mine = mix ? S.all : me.L, nstd = mine.filter(l => std.has(l.slug)).length;
  page(mix ? 'own' : 'subject', mix ? {} : { hue: hueS(me.n), icon: iconS(me.n) });
  app.innerHTML = '<a class="backl" href="'+(mix ? '#/mock' : '#/all')+'">'+gi('back', 18)+(mix ? 'Exams' : 'Lectures')+'</a><div class="mt">'+(mix ? tile('own') : bead(me.n, 48))+'<div><h1 class="pt">'+(mix ? 'My own set' : esc(me.n))+'</h1><p>'+(mix ? 'You choose the subjects, lectures and number' : pl(mine.length, 'lecture')+(nstd ? ', '+nstd+' studied' : ''))+'</p></div></div>'+(mix && window.GNTRev ? ownTabs() : '')
    + '<div class="lay" data-gxown="1"><div><div id="olds"></div><section class="card set" id="pset" aria-label="'+(mix ? 'My own set' : 'Practise '+esc(me.n))+'"></section></div><div class="side" id="pside"></div></div>';
  const box = document.getElementById('pset'), side = document.getElementById('pside'), q = x => box.querySelector(x);
  const store = () => { const E1 = eff(), S1 = [...new Set(E1.map(l => slugS(l.subject)))];   // where this choice belongs: its own subject, or the mixed one
    const own = !mix && S1.length===1 && S1[0]===s, L1 = Array.isArray(sel.l) && own && E1.length===me.L.length ? 'all' : sel.l; return { key: own ? s : MIXS, o: Object.assign({ l: L1, m: sel.m, n: sel.n }, own ? {} : { sb: sel.sb }) }; };
  const keep = () => { if(!eff().length) return; const c = store();   // nothing chosen yet is not a choice to keep
    if(mix || c.key===s) setSel(c.key, kind, c.o); };
  const drawOld = () => { document.getElementById('olds').innerHTML = ['set','midterm','all'].map(x => [pre+x, run(subjKey(okey), pre+x)]).filter(x => x[1]).map(([k, r]) => { const n = Math.min(r.pos+1, r.total);
    return '<section class="card go2" style="--h:'+(mix ? 'var(--accent)' : hueS(me.n))+'"><span class="ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="43"/><circle class="fi" cx="50" cy="50" r="43" pathLength="100" stroke-dasharray="'+Math.max(3, Math.round(100*(r.pos)/Math.max(1, r.total)))+' 100"/></svg><span class="in3"><span>'+n+'</span></span></span><div class="tx"><b>Set in progress</b><span>Question '+n+' of '+r.total+'</span></div><a class="btn" href="#/subject/'+okey+'/'+k+'">Resume</a></section>'; }).join(''); };
  /* ---- the choices ---- */
  const qn = (t, d, x) => '<div class="qn"><div class="l"><b>'+t+'</b><span>'+(d || '')+'</span></div>'+x+'</div>', pb = (a, v, on, t, cls, st) => '<button type="button" data-'+a+'="'+v+'" aria-pressed="'+on+'"'+(cls ? ' class="'+cls+'"' : '')+(st ? ' style="'+st+'"' : '')+'>'+t+'</button>';
  const chk = (at, on, t) => '<button type="button" role="checkbox" '+at+' aria-checked="'+on+'">'+t+'<span class="bx">'+gi(on==='mixed' ? 'minus' : 'check', 16)+'</span></button>';
  function lectureList(){   // one or two subjects: their lectures in one list; more: a fold for each subject
    const E1 = new Set(eff().map(l => l.slug)), cu = Array.isArray(sel.l), G = subs.filter(x => sel.sb==='all' || sel.sb.includes(x.k) || cu && x.L.some(l => E1.has(l.slug)));
    if(G.length < 3){ const A = G.flatMap(x => x.L), all = A.length > 0 && A.every(l => E1.has(l.slug)); return '<div class="pick"><button type="button" class="al" data-ga="*"><span>'+(all ? 'Clear all' : 'Choose all')+'</span></button>'+A.map(l => chk('data-lc="'+l.slug+'"', E1.has(l.slug), (G.length > 1 ? bead(l.subject, 24) : '')+'<span>'+esc(l.lecture)+'</span>')).join('')+'</div>'; }
    if(!lo) lo = []; return '<div class="lgs">'+G.map(x => { const n = x.L.filter(l => E1.has(l.slug)).length, o = lo.includes(x.k);
      return '<div class="lg"><div class="lgh"><button type="button" data-lo="'+x.k+'" aria-expanded="'+o+'">'+bead(x.n, 28)+'<b>'+esc(x.n)+'</b><small>'+n+' of '+x.L.length+'</small><span class="chev">'+gi('down', 17)+'</span></button><button type="button" class="bxb" data-ga="'+x.k+'" role="checkbox" aria-checked="'+(n===x.L.length ? 'true' : n ? 'mixed' : 'false')+'" aria-label="All of '+esc(x.n)+'"><span class="bx">'+gi(n && n < x.L.length ? 'minus' : 'check', 16)+'</span></button></div><div class="lgf'+(o ? ' open' : '')+'"><div class="fold"><div>'+x.L.map(l => chk('class="lgl" data-lc="'+l.slug+'"', E1.has(l.slug), '<span>'+esc(l.lecture)+'</span>')).join('')+'</div></div></div></div>'; }).join('')+'</div>'; }
  function draw(){
    const E1 = eff(), cu = Array.isArray(sel.l), P = S.all.filter(inS), K = SKIND.find(k => k[0]===sel.m), mixd = sel.sb==='all' || sel.sb.length > 1, onS = x => cu ? x.L.some(l => sel.l.includes(l.slug)) : sel.sb!=='all' && sel.sb.includes(x.k), y = scrollY;
    const lp = (v, t) => { const n = P.filter(l => inL(l, v)).length; return n || sel.l===v ? pb('l', v, sel.l===v, t+'<small>'+n+'</small>', 'pl') : ''; }, both = P.some(l => inL(l,'mid')) && P.some(l => inL(l,'fin'));
    const sbs = A => A.map(x => pb('sb', x.k, onS(x), bead(x.n, 26)+esc(x.n), '', '--h:'+hueS(x.n))).join(''), allS = pb('sb', '', cu ? E1.length===S.all.length : sel.sb==='all', mix ? 'All' : 'All subjects', 'pl');
    const nS = sel.sb==='all' ? 'All '+subs.length : sel.sb.length===1 ? '' : sel.sb.length+' subjects', other = subs.filter(x => x.k!==s), names = subs.filter(x => x.k!==s && onS(x)).map(x => x.n);
    box.innerHTML = '<div class="seg tabk" role="tablist"><button type="button" role="tab" data-t="" aria-selected="'+!saq+'">MCQs</button><button type="button" role="tab" data-t="1" aria-selected="'+saq+'">SAQs</button></div>'
      + qn('Questions', K[3], '<div class="seg au" role="group" aria-label="Questions">'+SKIND.map(k => pb('pm', k[0], sel.m===k[0], gi(k[2], 18)+k[1])).join('')+'</div>')
      + (mix ? qn('Subjects', nS, '<div class="pk">'+allS+sbs(subs)+'</div>') : '')
      + '<div class="qn"><div class="l"><b>Lectures</b><span></span></div><div id="lec"'+(open ? ' class="open"' : '')+'><div class="pk">'+lp('all','All')+(both ? lp('fin','Final')+lp('mid','Midterm') : '')+(std.size ? lp('std','Studied') : '')
        + '<button type="button" class="pl" id="pch" aria-expanded="'+open+'" aria-pressed="'+cu+'">'+(cu && E1.length ? E1.length+' chosen' : 'Choose')+'<span class="chev">'+gi('down', 16)+'</span></button></div><div class="fold"><div id="pick">'+(open ? lectureList() : '')+'</div></div></div></div>'
      + (mix ? '' : '<div class="adds'+(adds ? ' open' : '')+'"><button type="button" class="lnk add" id="add" aria-expanded="'+!!adds+'">'+gi('plus', 17)+'<span>'+(sel.sb==='all' ? 'Mixed with all subjects' : mixd && names.length ? 'Mixed with '+esc(names.join(', ')) : 'Mix with another subject')+'</span></button><div class="fold"><div><div class="pk">'+allS+sbs(other)+'</div></div></div></div>')
      + qn('How many', '', '<div class="seg" role="group" aria-label="How many">'+SET_SIZES[kind].map(n => pb('n', n, +sel.n===n, n)).join('')+'</div>')
      + (mix ? '<p class="few">What you answer here doesn’t use up the mocks’ questions.</p>' : '')+'<div class="'+(mix ? 'ownbar' : 'sbar')+'" id="psum"><p class="sum" id="psn" role="status"></p><button type="button" class="btn main st" id="pgo">Start</button></div>';
    if(!mix) box.insertAdjacentHTML('beforeend', focusLine(me.n)); else box.querySelector('.few').insertAdjacentHTML('afterend', focusLine(''));
    window.scrollTo(0, y); count(); }
  let LAST = '';
  async function count(){   // how many of the chosen questions are new; Start works before the count is there
    const E1 = eff(), key = JSON.stringify([E1.map(l => l.slug), sel.m, kind]), good = () => box.isConnected && key===JSON.stringify([eff().map(l => l.slug), sel.m, kind]), psn = q('#psn'), go = q('#pgo'), nm = '<b>'+(E1.length===1 ? esc(E1[0].lecture) : pl(E1.length, 'lecture'))+'.</b> ';
    if(!E1.length){ psn.textContent = 'Choose at least one lecture.'; go.disabled = true; go.textContent = 'Start'; return; }
    psn.innerHTML = key===LAST.key ? LAST.h : (mix ? nm.replace('.</b> ', '</b> ') : nm)+'<span class="bar"><i style="width:0"></i></span>'; go.disabled = false; go.textContent = key===LAST.key ? LAST.t(sel.n) : 'Start '+plo(sel.n);
    let st; try{ st = await GNTMock.subject.stats(MIXS, { l: E1.map(l => l.slug), m: sel.m }, kind); }catch(e){ if(good()) q('#psn').innerHTML = nm+'New questions come first, the most important on top.'; return; }
    if(!good()) return; const left = st.total - st.seen, num = v => v.toLocaleString('en-GB');
    LAST = { key, h: st.total ? (mix ? nm.replace('.</b> ', '</b>, ')+num(st.seen)+' of '+num(st.total)+' '+one+'s seen' : nm+'You’ve seen '+num(st.seen)+' of '+num(st.total)+'. New ones come first, the most important on top.')+'<span class="bar" style="--h:'+(mix ? 'var(--accent)' : hueS(me.n))+'"><i style="width:'+(100*st.seen/st.total)+'%"></i></span>' : 'There are no '+one+'s like this. Try another kind, or more lectures.', t: v => { const n = Math.min(v, left || st.total); return !st.total ? 'Nothing to start' : left ? 'Start '+n+' new '+one+(n===1 ? '' : 's') : 'Go round again, '+plo(n); } };
    q('#psn').innerHTML = LAST.h; q('#pgo').disabled = !st.total; q('#pgo').textContent = LAST.t(sel.n); }
  const set = (o, f) => { sel = Object.assign({}, sel, o); keep(); draw(); if(f){ const n = q(f); if(n) n.focus({ preventScroll: true }); } };
  box.addEventListener('click', e => { const b = e.target.closest('button'); if(!b) return; const d = b.dataset;
    if('t' in d){ if(!!d.t===saq) return; load(!!d.t); draw(); drawOld(); drawSide(); try{ history.replaceState(history.state, '', base+(saq ? '/saq' : '')); }catch(x){} GNTMove.fade([...box.children].slice(1).concat(side)); q('[data-t="'+d.t+'"]').focus({ preventScroll: true }); return; }
    if(d.pm) return set({ m: d.pm }, '[data-pm='+d.pm+']');
    if(d.n) return set({ n: +d.n }, '[data-n="'+d.n+'"]');
    if(d.l){ open = false; return set({ l: d.l }, '[data-l='+d.l+']'); }
    if(b.id==='add'){ adds = b.getAttribute('aria-expanded')!=='true'; return; }   // the fold itself: ui.js
    if(b.id==='pch'){ open = !open; if(open) q('#pick').innerHTML = lectureList(); q('#lec').offsetHeight; q('#lec').classList.toggle('open', open); b.setAttribute('aria-expanded', open); return; }
    if(d.lo){ const on = !lo.includes(d.lo); lo = on ? lo.concat(d.lo) : lo.filter(k => k!==d.lo); b.setAttribute('aria-expanded', on); b.closest('.lg').querySelector('.lgf').classList.toggle('open', on); return; }
    // a subject pressed while "All" is on: only that one (from a subject's page: with it); the last one taken off: back to where it began
    if('sb' in d){ const x = subs.find(z => z.k===d.sb), none = mix ? 'all' : [s], cu = Array.isArray(sel.l), E1 = new Set(eff().map(l => l.slug)), f = '[data-sb="'+d.sb+'"]';
      if(!x) return set({ sb: !mix && sel.sb==='all' ? none : 'all', l: cu ? 'all' : sel.l }, f);
      if(cu){ const has = x.L.some(l => E1.has(l.slug)), v = has ? [...E1].filter(k => !x.L.some(l => l.slug===k)) : [...E1].concat(x.L.map(l => l.slug)); return v.length ? set({ l: v, sb: sel.sb==='all' ? 'all' : has ? sel.sb.filter(k => k!==x.k) : sel.sb.concat(x.k) }, f) : set({ l: 'all', sb: none }, f); }
      let v = sel.sb==='all' ? (mix ? [] : [s]) : sel.sb.slice(); v = v.includes(x.k) ? v.filter(k => k!==x.k) : v.concat(x.k); return set({ sb: !v.length ? none : v.length===subs.length ? 'all' : v }, f); }
    if(d.lc){ const v = new Set(eff().map(l => l.slug)); v.has(d.lc) ? v.delete(d.lc) : v.add(d.lc); return picked([...v], '[data-lc="'+d.lc+'"]'); }
    if(d.ga){ const v = new Set(eff().map(l => l.slug)), A = d.ga==='*' ? [...box.querySelectorAll('.pick [data-lc]')].map(z => z.dataset.lc) : subs.find(z => z.k===d.ga).L.map(l => l.slug), all = A.every(k => v.has(k)); A.forEach(k => all ? v.delete(k) : v.add(k)); return picked([...v], '[data-ga="'+d.ga+'"]'); }
    if(b.id==='pgo'){ const c = store(); setSel(c.key, kind, c.o); location.hash = '#/subject/'+c.key+'/'+pre+'set/new'; } });
  const picked = (v, f) => { open = true; set({ l: v }, f); };
  /* ---- beside it: mistakes, notes, tables ---- */
  let R = null, nt = GNTWide.is(), hw = mix && nt, N = null;
  function drawSide(){
    const n = R ? R.reduce((a, r) => a + (saq ? r.sq : r.mc), 0) : 0, G = !mix && window.GNTX, ns = N || [], read = ns.filter(x => x[1].fin).length, now = ns.filter(x => x[1].started && !x[1].fin).sort((a, b) => (b[1].at || 0) - (a[1].at || 0))[0];
    side.innerHTML = (n ? '<div class="rows"><a href="'+(mix ? '#/mistakes/'+(saq ? 's-all' : 'all') : '#/subject/'+s+'/'+pre+'mistakes')+'">'+tile('mistakes')+'<span class="tx"><b>My mistakes</b><small>'+plo(n)+' to fix'+(mix ? ', all subjects' : ' in '+esc(me.n))+'</small></span>'+gi('next', 17)+'</a></div>' : '')
      + (ns.length ? '<div class="rows"><div class="fb'+(nt ? ' open' : '')+'"><button type="button" aria-expanded="'+nt+'" id="nt">'+tile('notes')+'<span class="tx"><b>'+esc(me.n)+' notes</b><small>'+pl(ns.length, 'lecture')+(read ? ', '+read+' read' : '')+(now ? ' · continue '+esc(lecNo(now[0].lecture)[0] || now[0].lecture) : '')+'</small></span><span class="chev">'+gi('down', 18)+'</span></button><div class="fold"><div class="nl">'
        + ns.map(([l, i]) => '<a href="#/x/r/'+l.slug+'"><span>'+esc(l.lecture)+'</span>'+(i.fin ? '<small class="ok">'+gi('check', 15)+'Read</small>' : i.started ? '<small class="now">'+Math.max(1, Math.round(i.left))+' min left</small>' : '<small>'+Math.max(1, Math.round(i.min))+' min</small>')+'</a>').join('')+'<a class="alln" href="#/x/s/'+s+'"><span>All of them on one page</span>'+gi('next', 17)+'</a></div></div></div>' : G && !GNTX.info ? '<div class="rows"><a href="#/x/s/'+s+'">'+tile('notes')+'<span class="tx"><b>'+esc(me.n)+' notes</b><small>The notes of every lecture</small></span>'+gi('next', 17)+'</a>' : '')
      + (G && (ns.length || !GNTX.info) ? '<a href="#/x/ts/'+s+'">'+tile('tables')+'<span class="tx"><b>'+esc(me.n)+' tables</b><small>Every table in one place, to cover and recall</small></span>'+gi('next', 17)+'</a></div>' : '')
      + '<div class="rows"><div class="fb hw'+(hw ? ' open' : '')+'"><button type="button" aria-expanded="'+hw+'" id="hw">'+tile('bulb')+'<span class="tx"><b>How sets work</b></span><span class="chev">'+gi('down', 18)+'</span></button><div class="fold"><div><ul><li>'+(saq ? 'Answer in your head, check the answer, then mark yourself.' : 'Each answer shows right away. No timer.')+' Each set brings questions you haven’t seen, spread over the lectures you chose.</li><li>In each lecture the most important come first: Gift questions the doctor stressed, what else was stressed, then the other Gift questions. The others are on the lecture’s page, under The rest.</li><li>What you answer here also counts on each lecture’s page. It isn’t used up for the mocks, so your mocks stay fresh.</li><li>Wrong answers go to My mistakes.</li></ul></div></div></div></div>'; }
  side.addEventListener('click', e => { const b = e.target.closest('#nt,#hw'); if(!b) return; const on = b.getAttribute('aria-expanded')!=='true'; if(b.id==='nt') nt = on; else hw = on; });
  R = weakRows(mine); draw(); drawOld(); drawSide();
  if(mine.some(l => misses(l.slug).length)) learnKinds(mine).then(() => { const n = JSON.stringify(R); R = weakRows(mine, true); if(side.isConnected && JSON.stringify(R)!==n) drawSide(); }).catch(()=>{});
  const nots = async () => { if(mix || !window.GNTX) return; try{ if(GNTX.info){ await GNTX.ready(); N = me.L.map(l => [l, GNTX.info(l.slug)]).filter(x => x[1]); } }catch(e){} if(side.isConnected) drawSide(); };
  if(!mix){ nots(); if(!window.GNTX){ const f = () => { removeEventListener('gntx', f); if(side.isConnected) nots(); }; addEventListener('gntx', f); loadExt().then(() => { if(window.GNTX) f(); }); } }
  if(mix){ warmExams(); const ow = app.querySelector('.own2'); if(ow) ow.addEventListener('click', e => { const a = e.target.closest('a'); if(!a) return; e.preventDefault(); if(a.dataset.ow) location.replace('#/mock/week'+(saq ? '/saq' : '')); }); }
}
// where a doctor's focus is switched off, Priority 1 is made of the Gift there
function focusLine(subject){ if(!window.GNTEmph) return ''; const ids = GNTEmph.offIds().filter(id => !subject || GNTEmph.GROUPS.some(g => g[0]===subject && g[1].includes(id)));
  return ids.length ? '<div class="emn"><span>Gift first for '+ids.map(id => esc(GNTEmph.name(id))).join(', ')+': you switched the focus off.</span><a class="lnk" href="#/settings">Change</a></div>' : ''; }
// "All lectures", "3 lectures · Gift only"…: the name of a set, also shown on "Continue" at the home page
const setName = (sel, mix) => [mix && Array.isArray(sel.sb) ? (sel.sb.length===1 ? (mix.all.find(l=>slugS(l.subject)===sel.sb[0])||{}).subject : sel.sb.length+' subjects') : '',
  sel.l==='std' ? 'Studied lectures' : sel.l==='mid' ? 'Midterm lectures' : sel.l==='fin' ? 'Final lectures' : Array.isArray(sel.l) ? sel.l.length+' lecture'+(sel.l.length===1?'':'s') : !mix ? 'All lectures' : Array.isArray(sel.sb) ? '' : 'All subjects',
  (SKIND.find(k => k[0]===sel.m) || [])[1] || ''].filter(Boolean).join(' · ');
async function subjMistakes(s, kind){
  kind = kind || 'mcq';
  return savedItems(misses, kind, (await GNTMock.subject.lectures(s)).all);
}
// what a set from several lectures does with its answers
function setHooks(items, kind, seen, week){
  const by = {}; items.forEach(x => { by[x.id] = x.slug; });
  return { onSure: sureHook(), onFlag: flagHook(), onAnswer: answerHook('', 0, week),
    onFinish(wrong, right, info){
      if(seen) GNTMock.subject.seen(wrong.concat(right));
      const per = {}, put = (i, k) => { (per[by[i]] = per[by[i]] || { w: [], r: [] })[k].push(i); }; info.fw.forEach(i => put(i, 'w')); info.fr.forEach(i => put(i, 'r'));
      Object.keys(per).forEach(sl => { if(!sl || sl==='undefined') return; if(window.GNTCards) GNTCards.bump(sl, per[sl].w); setMiss(sl, per[sl].w, kind==='card' ? per[sl].r : []); });
    } };
}
const studyRoot = (href, name) => { page('quiz', { study: true }); app.innerHTML = '<a class="back" href="'+href+'">'+esc(name)+'</a>'; const root = document.createElement('div'); app.appendChild(root); return root; };
let WKDONE = false;   // the week’s last set was just finished
async function subjectRun(s, scope, fresh){   // a set (set, and the older midterm and all), mistakes or unsure (flagged) of a subject; with saq- in front for SAQs
  const kind = subjKind(scope), base = subjBase(scope), week = base==='week', sel = week ? weekSel(kind) : selOf(s, kind), N = sel.n, mix = s===MIXS, home = mix ? (week ? '#/mock/week' : '#/mock/own')+(kind==='card'?'/saq':'') : '#/subject/'+s+(kind==='card'?'/saq':''), listed = base==='mistakes' || base==='unsure';
  if(!listed && !SCOPE[base] || week && (!mix || !Array.isArray(sel.sl))){ location.replace(home); return; }
  const S = await GNTMock.subject.lectures(s), kept = fresh ? null : runQuiz.kept(subjKey(s), scope), up = week ? 'Weekly revision' : mix ? 'My own set' : S.subject;
  if(kept){ runQuiz(kept.D, studyRoot(home, up), kept.hooks); return; }
  let items, name = '';
  if(base==='mistakes') items = await subjMistakes(s, kind);
  else if(base==='unsure') items = kind==='card' ? [] : await savedItems(unsure, 'mcq', S.all);
  else {
    const r = fresh ? null : run(subjKey(s), scope);
    if(r && r.s && r.s.items){ items = await GNTMock.subject.items(s, base==='set' || week ? { l: r.s.items.every(x => x.slug) ? [...new Set(r.s.items.map(x => x.slug))] : 'all', m: 'any', all: 1 } : base, r.s.items.map(x=>x.id), kind); if(items.length !== r.s.items.length) items = null; }
    const old = r && items ? r.title : '';
    if(!items && week){ subjMarkSeenFromRun(s, scope); try{ localStorage.removeItem('gntp_run_'+subjKey(s)+'_'+scope); }catch(e){} items = (await GNTMock.subject.weekPick(sel.sl, sel.m, N, kind, GNTRev.weekDone(sel.wk))).items; }
    if(!items){ ['set','midterm','all'].forEach(x => { const k = (kind==='card'?'saq-':'')+x; if(run(subjKey(s), k)){ subjMarkSeenFromRun(s, k); try{ localStorage.removeItem('gntp_run_'+subjKey(s)+'_'+k); }catch(e){} } });   // a new set takes the place of an unfinished one; what was answered in it counts as seen
      items = (await GNTMock.subject.pick(s, await realSel(s, sel), N, kind)).items; scope = (kind==='card'?'saq-':'')+'set'; }
    if(!items.length){ location.replace(home); return; }
    name = old || (week ? [sel.nm, sel.m==='p1' ? '' : (SKIND.find(k => k[0]===sel.m) || [])[1]].filter(Boolean).join(' · ') : setName(sel, mix && S));
    history.replaceState(null,'','#/subject/'+s+'/'+scope);
  }
  items = markUns(await markScope(items));
  const w = kind==='card' ? ' · SAQs' : '', title = base==='mistakes' ? 'My mistakes'+w : base==='unsure' ? 'Flagged · MCQs' : / · SAQs$/.test(name) || kind!=='card' ? name : name+' · SAQs';
  runQuiz({ slug: subjKey(s), mode: scope, title, lecture: up, notes: '', head: listed ? { b: base==='mistakes' ? 'My mistakes' : 'Flagged', s: S.subject } : { b: up, s: title.replace(/ · SAQs$/, '') },
    mcq: kind==='mcq' ? items : [], cards: kind==='card' ? items : [] }, studyRoot(home, up), Object.assign(setHooks(items, kind, !listed, week ? sel.wk : ''), {
    onBack(){ location.hash = home; }, backLink: listed, backLabel: week ? 'Back to the week' : mix ? 'Change my set' : 'Back to '+S.subject,
    onNext: listed ? null : () => { if(week && WKDONE){ WKDONE = false; location.hash = home; } else location.hash = '#/subject/'+s+'/'+(kind==='card'?'saq-':'')+(week ? 'week' : 'set')+'/new'; }, async nextLabel(){ if(week){ const w = await GNTMock.subject.week(sel.sl, sel.m, kind, GNTRev.weekDone(sel.wk)), l = w.total-w.done; WKDONE = !l; return l ? 'Next '+Math.min(N, l) : 'Week done'; } const c = await GNTMock.subject.stats(s, await realSel(s, sel), kind), left = c.total - c.seen; return left ? 'Next '+Math.min(N, left)+' new' : 'Go round again'; }
  }));
}
/* My mistakes: a page of its own (#/mistakes, #/mistakes/saq, #/mistakes/flagged), and the questions themselves from all lectures: all, s-all, unsure */
async function mistakesRun(mode){
  if(mode===undefined || mode==='saq' || mode==='flagged') return mistakesHome(mode);
  if(mode!=='all' && mode!=='s-all' && mode!=='unsure'){ location.replace('#/mistakes'); return; }
  const kind = mode==='s-all' ? 'card' : 'mcq', kept = runQuiz.kept('mistakes', mode);
  if(kept){ runQuiz(kept.D, studyRoot('#/', 'Home'), kept.hooks); return; }
  await lectures(); const items = markUns(await markScope(mode==='unsure' ? await allUnsure() : await allMistakes(kind)));
  runQuiz({ slug: 'mistakes', mode, title: mode==='unsure' ? 'Flagged · MCQs' : 'All my mistakes' + (kind==='card' ? ' · SAQs' : ' · MCQs'), lecture: 'My mistakes', notes: '', head: { b: mode==='unsure' ? 'Flagged' : 'My mistakes' },
    mcq: kind==='mcq' ? items : [], cards: kind==='card' ? items : [] }, studyRoot('#/', 'Home'), Object.assign(setHooks(items, kind), { onBack(){ location.hash = '#/'; }, backLink: true }));
}
async function mistakesHome(tab){
  const L = await lectures(); let A = weakRows(L); const quick = A; if(!A){ await learnKinds(L); A = weakRows(L, true); }
  const K = { mcq: { t: 'MCQs', f: 'mc', all: 'all', one: 'mistakes', go: n => 'Fix '+(n > 1 ? 'all ' : '')+pl(n, 'MCQ'), rule: 'Answer one right and say you knew it, and it leaves this list.', no: 'No MCQs to fix here', nod: 'Wrong answers from quizzes, sets and mocks are kept here.' },
    saq: { t: 'SAQs', f: 'sq', all: 's-all', one: 's-mistakes', sub: 'saq-mistakes', go: n => 'Fix '+(n > 1 ? 'all ' : '')+pl(n, 'SAQ'), rule: 'Mark one “Got it”, and it leaves this list.', no: 'No SAQs to fix here', nod: 'SAQs you marked Partly or Missed are kept here.' },
    flag: { t: 'Flagged', f: 'un', all: 'unsure', one: 'unsure', go: n => 'Review '+pl(n, 'flagged MCQ'), rule: 'A question that is also wrong is under MCQs until you get it right.', no: 'Nothing flagged', nod: 'Tap Flag under a question to find it here again.' } };
  const sum = (f, s) => A.reduce((a, r) => a + (!s || r.l.subject===s ? r[f] : 0), 0); let k = tab==='saq' ? 'saq' : tab==='flagged' ? 'flag' : 'mcq', sub = MSUB;
  if(!tab && !sum('mc')) k = sum('sq') ? 'saq' : sum('un') ? 'flag' : 'mcq';   // nothing under MCQs: open where there is something
  page('mistakes', { hue: '#E5484D', icon: 'mistakes' });
  app.innerHTML = '<a class="backl" href="#/">'+gi('back', 18)+'Home</a><div class="mt">'+tile('mistakes')+'<div><h1 class="pt">My mistakes</h1><p id="mct"></p></div></div><div id="mbody"></div>';
  const body = document.getElementById('mbody');
  function draw(mv){
    const T = [[sum('mc'), 'MCQ'], [sum('sq'), 'SAQ']].filter(x => x[0]).map(x => pl(x[0], x[1])).concat(sum('un') ? [sum('un')+' flagged'] : []); document.getElementById('mct').textContent = T.length ? T.join(', ') : 'Nothing to fix';
    if(!A.length){ body.innerHTML = '<section class="card emp">'+tile('check')+'<h2>No mistakes to fix</h2><p>Questions you get wrong or flag are kept here, so you can do them again.</p><a class="btn main" href="#/lectures">Practise a lecture</a></section>'; return; }
    const c = K[k]; if(sub && !sum(c.f, sub)) sub = ''; MSUB = sub;
    const H = A.filter(r => r[c.f] && (!sub || r.l.subject===sub)).sort((a, b) => b[c.f] - a[c.f]), n = H.reduce((a, r) => a + r[c.f], 0), N = {}; A.forEach(r => { if(r[c.f]) N[r.l.subject] = (N[r.l.subject] || 0) + r[c.f]; }); const S1 = Object.keys(N).sort((a, b) => N[b] - N[a] || a.localeCompare(b));
    if(!body.querySelector('.lay')) body.innerHTML = '<div class="lay"><section class="card fix" id="fix"></section><div id="mlist"></div></div>'; const fix = document.getElementById('fix'), list = document.getElementById('mlist'), px = fix.querySelector('.pk') ? fix.querySelector('.pk').scrollLeft : 0;
    fix.innerHTML = '<div class="seg" role="tablist" aria-label="What to fix">'+Object.keys(K).map(x => '<button type="button" role="tab" data-k="'+x+'" aria-selected="'+(x===k)+'">'+K[x].t+' <i>'+sum(K[x].f)+'</i></button>').join('')+'</div>'
      + (S1.length > 1 ? '<div class="pk" role="group" aria-label="Subject"><button type="button" class="pl" data-s="" aria-pressed="'+!sub+'">All</button>'+S1.map(x => '<button type="button" data-s="'+esc(x)+'" style="--h:'+hueS(x)+'" aria-pressed="'+(x===sub)+'">'+bead(x, 26)+esc(x)+'<small>'+N[x]+'</small></button>').join('')+'</div>' : '')
      + (n ? '<a class="btn main" href="#/'+(sub ? 'subject/'+slugS(sub)+'/'+(c.sub || c.one) : 'mistakes/'+c.all)+'">'+c.go(n)+'</a>' : '')+'<p class="rule">'+c.rule+'</p>';
    const pk = fix.querySelector('.pk'); if(pk) pk.scrollLeft = px;
    list.innerHTML = H.length ? '<h2 class="where">By lecture, most first</h2><div class="rows">'+H.map(r => '<a href="#/'+r.l.slug+'/'+c.one+'">'+beadL(r.l.slug, r.l.lecture, r.l.subject, 40)+'<span class="tx"><b>'+esc(r.l.lecture)+'</b><small>'+esc(r.l.subject)+'</small></span><span class="c'+(k==='flag' ? ' f' : '')+'" aria-label="'+r[c.f]+(k==='flag' ? ' flagged' : ' wrong')+'">'+r[c.f]+'</span>'+gi('next', 17)+'</a>').join('')+'</div>'
      : '<section class="card emp">'+tile('check')+'<h2>'+c.no+'</h2><p>'+c.nod+'</p></section>';
    if(mv) GNTMove.fade([list], 160);
  }
  body.addEventListener('click', e => { const b = e.target.closest('.fix button'); if(!b) return; const d = b.dataset; if(d.k){ if(k===d.k) return; k = d.k; try{ history.replaceState(history.state, '', '#/mistakes'+(k==='mcq' ? '' : k==='saq' ? '/saq' : '/flagged')); }catch(x){} } else sub = d.s===sub ? '' : d.s; draw(1); const f = [...body.querySelectorAll(d.k ? '[data-k]' : '[data-s]')].find(x => d.k ? x.dataset.k===k : x.dataset.s===sub); if(f) f.focus({ preventScroll: true }); });
  draw(); if(quick && A.length) learnKinds(L).then(() => { const was = JSON.stringify(A), B = weakRows(L, true); if(body.isConnected && JSON.stringify(B)!==was){ A = B; draw(); } }).catch(()=>{});
}
let MSUB = '';   // the subject chosen on My mistakes, for as long as the site is open
