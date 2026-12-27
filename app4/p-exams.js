/* The Exams page (MCQ mock side), the pages around a mock, and My mock performance. The mock itself: mock.js; SAQs: saqx.js */
const mockHooks = {
  // t: the mock's own time, stamped on every change it makes (so deleting the mock can undo exactly those)
  onMistakes(by, t){ Object.keys(by).forEach(slug=>{ const b = by[slug]; if(window.GNTCards) GNTCards.bump(slug, b.wrong);
    setMiss(slug, b.wrong, b.right, t); setUns(slug, b.uns || [], b.sure || [], t); }); },
  // undo what a mock did to My mistakes and Unsure, question by question, unless something newer has changed that question
  undo(at, slugs){ const L = ls(K_MLOG, {}) || {}; let n = 0; const S = slugs ? new Set(slugs) : null;
    Object.keys(L).forEach(k => { const v = L[k]; if(k==='at' || Math.abs(v) !== at) return; const [kind, slug, id] = k.split('|'); if(S && !S.has(slug)) return;
      const r = setList(kind, slug, v > 0 ? [] : [id], v > 0 ? [id] : []); if(r) n++; });
    return n; },
  // how many of a mock's changes can still be undone
  undoable(at){ const L = ls(K_MLOG, {}) || {}; return Object.keys(L).filter(k => k!=='at' && Math.abs(L[k]) === at).length; },
  onUnflag(slug, id){ setUns(slug, [], [id]); }, onFlag(slug, id){ setUns(slug, [id], []); },
  onNew(mode, inst){ mockMode = ['gift','focus'].includes(mode) ? mode : 'p1'; mockInst = inst; location.hash = '#/mock/new'; },   // the same kind of mock again
  mistakes: () => mistakeCount('mcq'),
  onDone(){ if(/^#\/mock\/(run|new|redo)/.test(location.hash)) { history.replaceState(null,'','#/mock/last'); drawMenu(['mock','last']); } }
};
const K_INST='gntp_mock_instant';
// which questions a new mock draws from; back to Priority 1 every time a mock starts (not remembered)
let mockMode = 'p1', mockInst = null;
window.addEventListener('hashchange', () => { if(!/^#\/mock(\/new)?$/.test(location.hash)){ mockMode = 'p1'; mockInst = null; } });   // leaving the mock page: next time it opens on Priority 1
// how many saved mistakes there are in all subjects: 'mcq' or 'card' (SAQs)
async function mistakeCount(kind){ const L = await lectures(); let R = weakRows(L); if(!R){ await learnKinds(L); R = weakRows(L, true); } return R.reduce((a,r) => a + (kind==='card' ? r.sq : r.mc), 0); }
/* The parts of the Exams page, the same for MCQ mock and SAQ exam (saqx.js): the choice on the left, what was done on the right */
const EXP = {
  K: [['p1','Priority 1','priority'],['gift','Gift only','gift'],['focus','Doctors’ focus','stressed']],
  KD: { p1: 'Past exams (the Gift) and what the doctors stressed', gift: 'Past exams only', focus: 'What the doctors stressed' }, KN: { all: 'All', p1: 'Priority 1', gift: 'Gift only', focus: 'Doctors’ focus' },
  seg: (k, A, on, label, cls) => '<div class="seg '+(cls||'')+'" role="group" aria-label="'+label+'">'+A.map(a => '<button type="button" data-k="'+k+'" data-v="'+a[0]+'" aria-pressed="'+(String(on)===String(a[0]))+'">'+(a[2] ? gi(a[2], 18) : '')+a[1]+'</button>').join('')+'</div>',
  qn: (t, d, x) => '<div class="qn"><div class="l"><b>'+t+'</b><span>'+d+'</span></div>'+x+'</div>',
  left: end => { const m = Math.ceil((end - Date.now())/60000); return m > 0 ? m+' min left' : 'time is up'; },
  move(e){ if(!e) return; e.classList.remove('new'); e.offsetWidth; e.classList.add('new'); },
  shell: tab => '<div class="hdr"><h1 class="pt">Exams</h1><nav class="seg which" aria-label="Which exam">'+[['mcq','','MCQ mock','mock'],['saq','/saq','SAQ exam','paper']].map(a => '<a href="#/mock'+a[1]+'"'+(tab===a[0] ? ' aria-current="page"' : '')+' onclick="location.replace(this.href);return false">'+gi(a[3], 19)+a[2]+'</a>').join('')+'</nav></div>'
    + '<div class="grid"><div class="col1" id="col1"><div><section class="card set" id="set"></section></div><div><section class="card tight" id="ownc"></section><div id="csf"><div class="fold"><div id="cases"></div></div></div></div></div><div class="col2" id="col2"><div id="right"></div><div class="col1" id="under"></div></div></div>',
  // from 700 px on there are two columns: what stands under the past ones goes under the choice
  place(){ const M = matchMedia('(min-width:700px)'), f = () => { const u = document.getElementById('under'); if(!u) return M.removeEventListener('change', f); document.getElementById(M.matches ? 'col1' : 'col2').appendChild(u); }; f(); M.addEventListener('change', f); },
  open: o => '<div class="run"><div class="head">'+tile(o.ic)+'<div class="tx"><b>'+o.t+'</b><span>'+o.s+'</span></div></div>'+(o.pc==null ? '' : '<span class="bar"><i style="width:'+o.pc+'%"></i></span>')+'<a class="btn main" href="'+o.href+'">'+gi('play', 20)+o.go+'</a><div class="acts">'+o.acts.map(x => '<button type="button" class="lnk" data-do="'+x[0]+'">'+x[1]+'</button>').join('')+'</div></div>',
  row: (href, ic, t, d, id) => '<a class="fh" href="'+href+'"'+(id ? ' id="'+id+'"' : '')+'>'+tile(ic)+'<span class="tx"><b>'+t+'</b><span>'+d+'</span></span>'+gi('next', 18)+'</a>',
  // the week that is waiting (rounds.js)
  week(saq){ if(!window.GNTRev || !LECS) return ''; const r = run('subject/mix', saq ? 'saq-week' : 'week'), w = GNTRev.usual(GNTRev.weeks(LECS)); return EXP.row('#/mock/week'+(saq ? '/saq' : ''), 'calendar', 'Weekly revision', r ? 'In progress, question '+(r.pos+1)+' of '+r.total : w && !w.bulk ? w.name+', '+w.dates+': '+pl(w.rows.length, 'lecture') : 'The lectures you studied in one week'); },
  // My mistakes (all subjects) and My own set; before: rows above them
  mine(saq, before){ const el = document.getElementById('ownc'), pre = saq ? 'saq-' : '', r = ['set','midterm','all'].map(k => run('subject/mix', pre+k)).find(Boolean);
    const draw = n => { el.innerHTML = (before||'') + (n ? EXP.row('#/mistakes/'+(saq ? 's-all' : 'all'), 'mistakes', 'My mistakes', n+' '+(saq ? 'SAQ' : 'MCQ')+(n===1 ? '' : 's')+' to fix, all subjects') : '') + EXP.week(saq) + EXP.row('#/mock/own'+(saq ? '/saq' : ''), 'own', 'My own set', r ? 'In progress, question '+(r.pos+1)+' of '+r.total : 'You choose the subjects, lectures and number'); };
    const R = LECS && weakRows(LECS); draw(R ? R.reduce((a,x) => a + (saq ? x.sq : x.mc), 0) : 0); if(!R) mistakeCount(saq ? 'card' : 'mcq').then(n => { if(n && el.isConnected) draw(n); }).catch(()=>{}); },
  pc: p => GNTEx.ring(p, p+'<small>%</small>', 'sc1 '+GNTEx.lvl(p)),
  // the last scores of one kind as a line, and the rows under it
  last(o){ const E = GNTEx, el = document.getElementById('right'), A = o.line.slice(0, 6), n = o.rows.length, full = o.all || n < 6, up = A.length > 1 ? A[0].pct - A[A.length-1].pct : 0, d1 = A.length ? E.day(A[A.length-1].at) : '', from = A.length && d1===E.day(A[0].at) ? 'the first of them' : d1;
    el.innerHTML = (o.top||'')+'<section class="card last">'+(A.length ? '<div class="gl">' : '')+'<div class="top2"><h2>'+(!n ? o.title : A.length > 1 ? 'Your last '+A.length+' '+o.noun : A.length ? 'Your '+o.noun : o.title)+'</h2>'+(n ? o.link||'' : '')+'</div>'
      + (n ? (A.length ? '<p class="say">'+(up > 0 ? E.many(up, 'point')+' up since '+from+'.' : up < 0 ? E.many(-up, 'point')+' down since '+from+'.' : A.length > 1 ? 'Level with '+from+'.' : 'One so far.')+(window.GNTTarget ? ' '+GNTTarget.link() : '')+'</p><div id="line"></div></div>' : '')+'<div id="rows">'+(o.all ? o.rows : o.rows.slice(0, 5)).join('')+'</div>'
        + (n > 5 || o.wipe && full ? '<div class="alls">'+(n > 5 ? '<button type="button" class="all" id="more">'+(o.all ? 'Show fewer' : 'Show all '+n)+'</button>' : '')+(o.wipe && full ? '<button type="button" class="all qt" data-do="wipe">Delete all</button>' : '')+'</div>' : '')
        : '<p class="empty">'+o.empty+'</p>')+'</section>';
    if(A.length) GNTEx.line(document.getElementById('line'), A.slice().reverse().map(x => x.pct));
    const b = document.getElementById('more'); if(b) b.onclick = () => { const R = () => [...el.querySelectorAll('[data-row]')]; if(!o.all){ o.more(true); const N = R().slice(5); N.forEach(r => r.classList.remove('open')); el.offsetHeight; N.forEach(r => r.classList.add('open')); } else { R().slice(5).forEach(r => r.classList.remove('open')); setTimeout(() => { if(el.isConnected) o.more(false); }, still() ? 0 : 210); } }; },
  rowBox: (at, x) => '<div class="rbx open" data-row="'+at+'"><div class="fold"><div><div class="rw">'+x+'</div></div></div></div>',
  how: (t, L) => '<section class="card tight"><button type="button" class="fh" style="min-height:56px" aria-expanded="false"><span class="tx"><b>'+t+'</b></span><span class="turn">'+gi('down', 18)+'</span></button><div class="fold"><div><ul class="how">'+L.map(x => '<li>'+x+'</li>').join('')+'</ul></div></div></section>'
};
const GONE = {};   // mocks deleted a moment ago: Undo is still there; they go for good after 9 seconds, or when the page is left
function gonePut(){ Object.values(GONE).forEach(f => f()); }
window.addEventListener('hashchange', gonePut, true); window.addEventListener('pagehide', gonePut);
async function mockHome(){
  const F = await GNTMock.conf(), fin = F.questions - F.fromMidterm; let all = false;
  page('exams'); app.innerHTML = EXP.shell('mcq'); EXP.place(); warmExams();
  const $i = id => document.getElementById(id), KN = EXP.KN, off = window.GNTEmph ? GNTEmph.offIds() : []; let pool = null;
  const sum = () => { const left = pool && pool.m===mockMode ? pool.fresh.mid + pool.fresh.fin : F.questions;
    return left >= F.questions ? '<b>'+F.questions+' new questions:</b> '+fin+' from the final lectures, '+F.fromMidterm+' from the midterm.' : left ? '<b>'+F.questions+' questions:</b> the last '+left+' new '+(left===1 ? 'one' : 'ones')+', and some you’ve had.' : '<b>'+F.questions+' questions.</b> Your mocks have asked them all, so they come again.'; };
  const drawSet = () => { const cur = GNTMock.current(), inst = !!ls(K_INST, false);
    if(cur){ const over = !cur.instant && cur.deadline <= Date.now(), done = cur.items.filter(x => x.pick!==null).length;
      $i('set').innerHTML = EXP.open({ ic: 'mock', t: (cur.fn ? cur.redo ? 'Redo' : 'Mock' : 'Midterm mock')+' in progress', s: 'Question '+(cur.i+1)+' of '+cur.items.length+' · '+(cur.instant ? GNTEx.dur((cur.elapsed||0)/60000)+' so far' : EXP.left(cur.deadline))+(cur.mode==='gift' || cur.mode==='focus' ? ' · '+KN[cur.mode] : ''), pc: Math.round(100*done/cur.items.length),
        href: '#/mock/run', go: over ? 'See my result' : 'Resume at question '+(cur.i+1), acts: (cur.instant || over ? [] : [['inst', gi('eye', 18)+'Show answers as I go']]).concat([['nomock', 'Discard it']]) }); return; }
    $i('set').innerHTML = EXP.qn('Questions', EXP.KD[mockMode], EXP.seg('m', EXP.K, mockMode, 'Questions', 'au'))+EXP.qn('Answers', inst ? 'No time limit' : F.minutes+' minutes, like the real exam', EXP.seg('end', [[1,'At the end'],[0,'After each question']], inst ? 0 : 1, 'Answers'))
      + '<p class="sum" id="msum">'+sum()+'</p><a class="btn main" href="#/mock/new">'+(inst ? 'Start the mock' : gi('timer', 20)+'Start the '+F.minutes+' minutes')+'</a>'
      + (off.length ? '<a class="tired" href="#/settings">'+gi('settings', 19)+'<span>Gift first for '+off.map(id => esc(GNTEmph.name(id))).join(', ')+', as in your settings</span>'+gi('next', 18)+'</a>' : ''); };
  const words = x => GNTMock.words(x), rowOf = x => { const E = GNTEx, can = GNTMock.hasDetail(x.at), tm = x.secs!=null ? E.dur(x.secs/60) : x.mins!=null ? E.dur(x.mins) : '', w = words(x);
    const c = EXP.pc(x.pct)+'<span class="tx"><b>'+E.stamp(x.at)+'</b><span>'+x.right+' of '+x.n+(tm ? ' · '+tm : '')+(w.length ? ' · '+w.join(', ') : '')+'</span></span>';
    return EXP.rowBox(x.at, (can ? '<a href="#/mock/h/'+x.at+'">'+c+'</a>' : '<div class="a0" title="Only the score of this mock was kept">'+c+'</div>')+(!GNTMock.current() && GNTMock.canRedo(x.at) ? '<a class="ic" href="#/mock/redo/'+x.at+'" aria-label="Redo the mock of '+E.stamp(x.at)+': the same questions in a new order">'+gi('again', 19)+'</a>' : '')+'<button type="button" class="ic" data-del="'+x.at+'" aria-label="Delete the mock of '+E.stamp(x.at)+'">'+gi('close', 18)+'</button>'); };
  const drawRight = () => { const H = GNTMock.history();
    EXP.last({ rows: H.map(rowOf), line: H.filter(x => GNTMock.kindOf(x)===''), noun: 'timed mocks', title: 'Your mocks', link: '<a class="lnk" href="#/mock/stats">By subject'+gi('next', 16)+'</a>', empty: 'After your first mock, your scores and your weakest subjects show here.', wipe: 1, all, more: v => { all = v; drawRight(); }, top: '<div id="leftover"></div>' }); leftoverBox(); };
  const cover = m => showSeen().then(s => { if(s && $i('msum')){ pool = Object.assign({ m }, s); $i('msum').innerHTML = sum(); } });
  drawSet(); EXP.mine(false); drawRight();
  $i('under').innerHTML = '<section class="card cov" id="seen">'+EXP.cover(mockModeNow())+'</section>'+EXP.how('How the mock is made', ['<b>Priority 1</b> is every Gift question of this year’s lectures and everything the doctors stressed. The best come first: in the Gift and stressed, then stressed, then the rest of the Gift.', '<b>Gift only</b> also has Gift questions that aren’t in this year’s lectures. They are marked.', F.fromMidterm+' questions come from the midterm lectures and '+fin+' from the rest, spread by the size of the lectures.', 'Questions you’ve already had in a mock don’t come back until you’ve been through the whole pool. One seen in one kind counts as seen in the others.', '<b>Stop here</b> ends the mock early and marks only what you answered.', 'When time runs out, the mock finishes by itself. Wrong answers go to My mistakes.']);
  cover(mockModeNow());
  const DO = {
    async inst(){ if(!(await ask('Show answers as you go?', 'The answers you’ve picked show now and the timer becomes a stopwatch. This mock can’t switch back.', [['Show them', 1, 'go'], ['Not now', null, 'no']]))) return; GNTMock.toInstant(); location.hash = '#/mock/run'; },
    async nomock(){ if(await ask('Discard this mock?', 'Its answers are lost and nothing is counted. To keep what you answered, open it and tap <b>Stop here</b>.', [['Discard it', 1, 'dg'], ['Keep it', null, 'no']])){ GNTMock.abandon(); drawSet(); drawRight(); EXP.move($i('set')); cover(mockModeNow()); } },
    async wipe(){ const H = GNTMock.history(), n = H.reduce((a,x) => a+mockHooks.undoable(x.at), 0), v = await ask('Delete '+(H.length===1 ? 'this mock' : 'all '+H.length+' mocks')+'?', n ? 'They put or changed <b>'+n+' question'+(n===1?'':'s')+'</b> in My mistakes and Flagged. Undo that too?' : 'Your scores and your performance by subject go too.', n ? [['Delete and undo those', 'u', 'dg'], ['Delete, keep them there', 'k', 'dg'], ['Keep the mocks', null, 'no']] : [['Delete', 'k', 'dg'], ['Keep the mocks', null, 'no']]);
      if(!v) return; if(v==='u') H.forEach(x => mockHooks.undo(x.at)); else { const l = GNTMock.rawLast(); if(l && l.result) lsSet('gntp_mock_leftok', l.result.at); } GNTMock.clearHistory(); drawRight(); EXP.move($i('right')); EXP.mine(false); }
  };
  const del = b => { const at = +b.dataset.del, box = b.closest('[data-row]'), w = box.querySelector('.rw'), old = [...w.childNodes], n = mockHooks.undoable(at), q = n+' question'+(n===1?'':'s'); let t = 0, out = false;
    const put = show => { if(!GONE[at]) return; clearTimeout(t); delete GONE[at]; if(out) mockHooks.undo(at); else lsSet('gntp_mock_leftok', at); GNTMock.deleteMock(at); if(show!==true || !box.isConnected) return; box.classList.remove('open'); setTimeout(() => { if(box.isConnected){ drawRight(); EXP.mine(false); } }, still() ? 0 : 210); };
    const say = (x, c) => { w.innerHTML = '<div class="undo new"><span><b>Mock deleted</b><span>'+x+'</span></span>'+c+'<button type="button" class="lnk" data-u="1">Undo</button></div>'; w.querySelector('[data-u]').onclick = () => { clearTimeout(t); delete GONE[at]; w.replaceChildren(...old); b.focus({ preventScroll: true }); }; clearTimeout(t); t = setTimeout(() => put(true), 9000); };
    GONE[at] = put; say(n ? q+(n===1 ? ' stays' : ' stay')+' in My mistakes and Flagged' : 'It leaves your scores by subject too', n ? '<button type="button" class="lnk" data-t="1">Take out</button>' : ''); const tk = w.querySelector('[data-t]'); if(tk) tk.onclick = () => { out = true; say(q+' taken out', ''); w.querySelector('[data-u]').focus({ preventScroll: true }); }; w.querySelector('[data-u]').focus({ preventScroll: true }); };
  app.querySelector('.grid').onclick = e => { const b = e.target.closest('button'); if(!b) return; const d = b.dataset; if(d.do && DO[d.do]) return DO[d.do](); if(d.del) return del(b); if(!d.k || b.getAttribute('aria-pressed')==='true') return;
    if(d.k==='end') lsSet(K_INST, d.v==='0'); else if(d.k==='m'){ mockMode = d.v; $i('seen').innerHTML = EXP.cover(mockMode, true); cover(mockMode); } else return;
    drawSet(); const n = app.querySelector('[data-k="'+d.k+'"][data-v="'+d.v+'"]'); if(n) n.focus({ preventScroll: true }); };
}
// the mode the page is about: the one in progress, or the one chosen
const mockModeNow = () => { const c = GNTMock.current(), m = c ? c.mode || 'p1' : mockMode; return m==='all' ? 'p1' : m; };
/* How much the mocks have covered: a row for each kind, the final and the midterm lectures apart. S: { p1, gift, focus } from GNTMock.stats; before the count is there, the same table without numbers */
let COVS = {};
EXP.cover = (m, S) => { if(S===true) S = COVS; const R = ['p1','gift'].concat(m==='focus' ? ['focus'] : []), ic = { p1: ['p','priority'], gift: ['gift','gift'], focus: ['stress','stressed'] }, s = S && S[m], num = GNTEx.num;
  const cell = (k, j) => { const x = S && S[k]; if(!x) return '<span class="n"><i>…</i></span>'; const of = x[j]; return '<span class="n">'+num(of - x.fresh[j])+'<i> of '+num(of)+'</i></span>'; };
  const a = s ? Math.ceil(s.fresh.fin/s.per.fin) : 0, b = s ? s.fresh.mid : 0, nm = EXP.KN[m];
  return '<div class="secrow" style="margin:-8px 0 0;min-height:44px"><h2>Covered so far</h2>'+(s && s.seen ? '<button type="button" class="lnk" id="seenover">Start over</button>' : '<span></span>')+'</div><div class="ct"><span></span><span class="h">Final</span><span class="h">Midterm</span>'+R.map(k => '<span class="cn '+ic[k][0]+'">'+gi(ic[k][1], 18)+EXP.KN[k]+'</span>'+cell(k,'fin')+cell(k,'mid')).join('')+'</div><p class="sum" id="seenmsg">'
    + (!s ? 'Counting…' : a ? '<b>'+GNTEx.many(a, 'more mock')+'</b> finish'+(a===1 ? 'es' : '')+' the final’s '+nm+'.'+(b ? ' The midterm is quicker by lecture or in My own set.' : '') : b ? 'You’ve had all of the final’s '+nm+'. The midterm is quicker by lecture or in My own set.' : 'Your mocks have asked them all, so they come again.')+'</p>'; };
async function askReset(m){   // start one mode over; the other modes keep their seen questions, and mistakes, flags and scores are not touched
  const name = EXP.KN[m]; if(!(await ask('Start '+name+' over?', 'It goes back to 0 seen. Your mistakes, flags, scores and the other kinds stay as they are.', [['Start over', 1, 'go'], ['Keep it', null, 'no']]))) return;
  GNTMock.resetSeen(m); await showSeen(); const b = document.getElementById('seenmsg'); if(b){ b.textContent = 'Done. Your next mock starts from the most important '+name+' questions again.'; EXP.move(document.querySelector('#seen .ct')); }
}
// a mock deleted before deleting could undo its changes: offer to take its wrong and flagged questions out of the weak spots
function leftoverBox(){
  const el = document.getElementById('leftover'), l = GNTMock.rawLast(); if(!el || !l || !l.result || !l.items) return;
  const at = l.result.at; if(!GNTMock.isDeleted(at) || ls('gntp_mock_leftok', 0) === at) return;
  const wrong = {}, uns = {}; let n = 0;
  l.items.forEach(q => { if(q.pick !== null && !GNTMock.isOk(q, q.pick)){ if(misses(q.slug).includes(q.id)){ (wrong[q.slug]=wrong[q.slug]||[]).push(q.id); n++; } }
    else if(q.flag && unsure(q.slug).includes(q.id)){ (uns[q.slug]=uns[q.slug]||[]).push(q.id); n++; } });
  const viaLog = mockHooks.undoable(at);
  if(!n && !viaLog) return;
  const q = (viaLog||n)+' question'+((viaLog||n)===1?'':'s');
  el.innerHTML = '<section class="card lfo"><div class="head">'+tile('mistakes')+'<div class="tx"><b>'+q+' from a deleted mock</b><span>The mock of '+GNTEx.stamp(at)+' is gone, but these are still in My mistakes and Flagged.</span></div></div><div class="two"><button type="button" class="btn" id="lfx">Take them out</button><button type="button" class="btn quiet" id="lfk">Keep them</button></div></section>';
  document.getElementById('lfx').onclick = () => { if(viaLog) mockHooks.undo(at); else { Object.keys(wrong).forEach(sl=>setMiss(sl, [], wrong[sl])); Object.keys(uns).forEach(sl=>setUns(sl, [], uns[sl])); }
    lsSet('gntp_mock_leftok', at); el.innerHTML = ''; toast(q+' taken out of My mistakes and Flagged'); EXP.mine(false); };
  document.getElementById('lfk').onclick = () => { lsSet('gntp_mock_leftok', at); el.innerHTML = ''; };
}
async function showSeen(){ const m = mockModeNow(); try{ return await GNTMore.coverage(m); }catch(e){ const b = document.getElementById('seenmsg'); if(b && m===mockModeNow()) b.textContent = 'The questions couldn’t be counted. Check your connection.'; } }
const mockRoot = () => { const r = document.createElement('div'); r.className = 'mkr'; app.innerHTML = ''; app.appendChild(r); return r; };
async function mockRun(fresh, redoAt){
  if(!fresh && !redoAt && !GNTMock.current()){ location.replace('#/mock'); return; }   // nothing in progress: never start a mock without being asked
  page('mock', { study: true }); const opt = { instant: mockInst===null ? !!ls(K_INST,false) : mockInst, redo: redoAt || null, mode: mockMode };
  await GNTMock.start(mockRoot(), mockHooks, fresh, opt);
  mockMode = 'p1'; mockInst = null;
  if(fresh && location.hash!=='#/mock/last') history.replaceState(null,'','#/mock/run');
}
async function mockPast(at){
  if(!(await GNTMock.reviewAt(mockRoot, mockHooks, at))) location.replace('#/mock');
}
function mockLast(){ if(!GNTMock.last()) location.replace('#/mock'); else GNTMock.review(mockRoot(), mockHooks); }
// all past mocks together: by subject, the weakest first; a subject opens to the lectures that had wrong answers
async function mockPerf(){
  const L = await lectures(), by = {}, D = GNTMock.detail(), S = {}, E = GNTEx; L.forEach(l => { by[l.slug] = l; }); let n = 0, r = 0;
  D.mocks.forEach(m => m.forEach(q => { const l = by[q.slug]; if(!l) return; n++; if(q.ok) r++;
    const s2 = S[l.subject] = S[l.subject] || { n: 0, r: 0, lec: {} }; s2.n++; if(q.ok) s2.r++;
    const e = s2.lec[q.slug] = s2.lec[q.slug] || { n: 0, w: 0, l }; e.n++; if(!q.ok) e.w++; }));
  const old = D.old ? E.many(D.old, 'older mock')+(D.old===1 ? ' is' : ' are')+' left out: before 15 Dec, 8:30 PM, mocks kept only their score.' : '';
  const wide = matchMedia('(min-width:700px)').matches, sub = (sj, i) => { if(wide) i = 0;   // two columns: all of them open
    const x = S[sj], bad = Object.values(x.lec).filter(e => e.w).sort((a,b) => b.w/b.n - a.w/a.n || b.w - a.w);
    return '<section class="card pfs'+(i ? '' : ' open')+'"><button type="button" class="pfh" aria-expanded="'+!i+'">'+bead(sj, 46)+'<span class="tx"><b>'+esc(sj)+'</b><span>'+x.r+' of '+x.n+' right</span></span>'+EXP.pc(Math.round(100*x.r/x.n))+'<span class="turn">'+gi('down', 18)+'</span></button><div class="fold"><div><div class="pfl">'
      + bad.map(e => '<a href="#/'+esc(e.l.slug)+'"><span class="tx">'+esc(e.l.lecture)+'<small><b>'+e.w+'</b> of '+e.n+' wrong</small></span>'+gi('next', 17)+'</a>').join('')+(bad.length ? '' : '<p>No wrong answers in this subject.</p>')+'<a class="pfp" href="#/subject/'+slugS(sj)+'"><span class="tx">Practise this subject</span>'+gi('next', 17)+'</a></div></div></div></section>'; };
  page('perf'); app.innerHTML = '<a class="backl back" href="#/mock">'+gi('back', 19)+'Exams</a><h1 class="pt">My mock performance</h1><p class="sub2">'+(n ? E.many(D.mocks.length, 'mock')+', '+E.many(n, 'question')+', '+Math.round(100*r/n)+'% right' : 'By subject, weakest first')+'</p>'
    + (n ? '<div class="pfg">'+Object.keys(S).sort((a,b) => S[a].r/S[a].n - S[b].r/S[b].n || a.localeCompare(b)).map(sub).join('')+'</div><p class="few">Weakest first. A deleted mock leaves this page too. '+old+'</p>'
      : '<section class="card pf0"><p>'+(D.old ? 'No mocks to add up yet. '+old : 'After your first mock, your weakest subjects and the lectures behind them show here.')+'</p><a class="btn main" href="#/mock">Go to the mock</a></section>');
}
