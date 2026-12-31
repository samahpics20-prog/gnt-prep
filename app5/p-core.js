const app = document.getElementById('app');
let LECS = null;
const cache = {};
const ICON = {Anatomy:'🦴',Biochemistry:'🧬',Embryology:'👶','Family & Community Medicine':'👨‍👩‍👧','Family Medicine':'👨‍👩‍👧',Haematology:'🩸',Histology:'🔬',Medicine:'🩺',Microbiology:'🦠',Pathology:'🧫',Pharmacology:'💊',Physiology:'❤️',Radiology:'🩻'};
const MODES = {gift:['🎁','Gift questions'],p1:['⭐','Priority 1'],rest:['📗','The rest'],all:['📚','Everything'],mistakes:['🔁','My mistakes'],unsure:['🚩','Flagged']};
const isSAQ = m => /^s-/.test(m||''), baseMode = m => String(m||'').replace(/^s-/,'');
const modeTitle = m => (MODES[baseMode(m)]||['',baseMode(m)])[1] + (isSAQ(m) ? ' · SAQs' : ' · MCQs');
const slugS = s => String(s).toLowerCase().replace(/&/g,'and').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
window.GNTIcons = ICON;
function esc(s){ return String(s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function ls(k, d){ try{ const v = localStorage.getItem(k), x = v ? JSON.parse(v) : d; return x === null || d && typeof d === 'object' && (typeof x !== 'object' || Array.isArray(x) !== Array.isArray(d)) ? d : x; } /* a damaged value counts as none, or its pages would never open */catch(e){ return d; } }
function lsSet(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
async function lectures(){ if(!LECS){ LECS = await (await fetch('lectures.json',{cache:'no-cache'})).json(); } return LECS; }
async function data(slug){ if(!cache[slug]){ cache[slug] = GNTTaught.prep(slug, await (await fetch('q-'+slug+'.json',{cache:'no-cache'})).json()); } return window.GNTEmph ? GNTEmph.apply(slug, cache[slug]) : cache[slug]; }   // a doctor's emphasis switched off in Study settings changes only that person's view
const misses = slug => ls('gntp_miss_'+slug, []);
// scope.json: what is not in the midterm (per lecture: notes sections and question ids, each with a short note)
let SCOPEP = null;
const scope = () => SCOPEP || (SCOPEP = fetch('scope.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).catch(()=>({})));
async function markScope(items){ const S = await scope(), q = {}; Object.keys(S).forEach(k => Object.assign(q, (S[k]||{}).q||{}));
  return items.map(x => q[x.id] ? Object.assign({}, x, { nm: q[x.id] }) : x); }
const best = slug => ls('gntp_best_'+slug, {});
// Unsure: MCQs flagged in a mock or a quiz (right, wrong or not answered); cleared only when the person says they knew it (or unflags it)
// (or unflags it). A flagged question that is also in My mistakes counts as a mistake until it's answered right.
const unsureAll = slug => ls('gntp_uns_'+slug, []);
const unsure = slug => { const m = new Set(misses(slug)); return unsureAll(slug).filter(i => !m.has(i)); };
// mocks before 17 Dec 2026 put "flagged and wrong" only in My mistakes: add those to Unsure too, stamped with the
// mock's time (so a later change to that question wins, and deleting the mock still undoes it)
function flagFix(){
  if(!window.GNTMock) return;
  let H; try{ H = JSON.parse(localStorage.getItem('gntp_mock_hist') || '[]') || []; }catch(e){ return; } if(!Array.isArray(H)) return;
  const L = ls(K_MLOG, {}) || {}, lim = Date.now() - 100*864e5, add = {};
  H.forEach(e => { if(!e || !e.q || !e.at || e.at < lim || GNTMock.isDeleted(e.at)) return;
    e.q.forEach(r => { const id = r[0], sl = r[1]; if(!sl || !r[3] || r[4] || r[2] === -1) return;
      const v = L['u|'+sl+'|'+id]; if(v && Math.abs(v) >= e.at) return;
      (add[e.at+'|'+sl] = add[e.at+'|'+sl] || []).push(id); }); });
  Object.keys(add).forEach(k => { const i = k.indexOf('|'); setUns(k.slice(i+1), add[k], [], +k.slice(0, i)); });
}
// gntp_mlog {"m|<slug>|<id>" or "u|<slug>|<id>": time}: when a question last went into (+time) or out of (-time) My mistakes (m)
// or Unsure (u). The account backup follows the latest change per question, so a cleared mistake stays cleared on every device,
// and a deleted mock can undo exactly the changes stamped with its own time.
const K_MLOG = 'gntp_mlog';
function setList(kind, slug, add, drop, t){
  if(!slug || slug==='undefined') return null;
  const key = (kind==='m' ? 'gntp_miss_' : 'gntp_uns_')+slug, cur = new Set(ls(key, [])), L = ls(K_MLOG, {}) || {}; t = t || Date.now();
  const added = (add||[]).filter(i=>!cur.has(i)), dropped = (drop||[]).filter(i=>cur.has(i) && !(add||[]).includes(i));
  if(!added.length && !dropped.length) return null;
  added.forEach(i=>{ cur.add(i); L[kind+'|'+slug+'|'+i] = t; }); dropped.forEach(i=>{ cur.delete(i); L[kind+'|'+slug+'|'+i] = -t; });
  const old = Date.now() - 120*864e5; Object.keys(L).forEach(k=>{ if(L[k] < 0 && -L[k] < old) delete L[k]; });
  L.at = Date.now(); lsSet(K_MLOG, L);
  if(cur.size) lsSet(key, [...cur]); else { try{ localStorage.removeItem(key); }catch(e){} }
  return { added, dropped };
}
const setMiss = (slug, add, drop, t) => setList('m', slug, add, drop, t);
function setUns(slug, add, drop, t){ return setList('u', slug, add, drop, t); }
window.GNTMiss = { set: setMiss };
// marks MCQs that are Unsure (uns) or in My mistakes (mis): answering them right asks "Were you sure this time?"
function markUns(items, slug){ const cache = {}, fo = flagOrigins(); return items.map(x => { const sl = x.slug || slug; if(!sl || x.k!=='mcq') return x;
  const c = cache[sl] || (cache[sl] = { u: new Set(unsureAll(sl)), m: new Set(misses(sl)) });
  return c.u.has(x.id) || c.m.has(x.id) ? Object.assign({}, x, c.u.has(x.id) ? { uns: 1, unsFrom: fo(sl, x.id) } : {}, c.m.has(x.id) ? { mis: 1 } : {}) : x; }); }
// where and when an MCQ was flagged, for its tag ("in a mock (15 Dec)" / "in a quiz (17 Dec)"): a mock stamps its own
// time in the change log, a quiz the moment of the tap; flags older than the log are found in the saved mocks
function flagOrigins(){
  const L = ls(K_MLOG, {}) || {}; let H = [];
  try { H = (JSON.parse(localStorage.getItem('gntp_mock_hist') || '[]') || []).filter(e => e && e.at && !(window.GNTMock && GNTMock.isDeleted(e.at))); } catch(e){}
  const ats = new Set(H.map(e => e.at));
  const day = t => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  return (sl, id) => {
    const t = L['u|'+sl+'|'+id];
    if(t > 0) return (ats.has(t) ? 'in a mock' : 'in a quiz') + ' (' + day(t) + ')';
    const e = H.filter(e => (e.q || []).some(r => r[0] === id && r[1] === sl && r[3])).sort((a, b) => b.at - a.at)[0];
    return e ? 'in a mock (' + day(e.at) + ')' : '';
  };
}
// "Yes, I knew it" is the only way an MCQ leaves My mistakes or Unsure in a quiz (a right answer alone never removes it)
const sureHook = slug => (x, yes) => { if(yes){ const sl = x.slug || slug; setMiss(sl, [], [x.id]); setUns(sl, [], [x.id]); } };
// the flag in quizzes (same as the mock's): flagging puts the MCQ on Unsure at once, unflagging takes it off
const flagHook = slug => (x, on) => { const sl = x.slug || slug; if(sl) setUns(sl, on ? [x.id] : [], on ? [] : [x.id]); };
// each answer as it is given: a wrong one goes into My mistakes at once (and brings its flashcard back); an SAQ marked "Got it" leaves it
// own: 1 in the lecture's own quiz (it keeps its answers itself); week: in a weekly revision
const answerHook = (slug, own, week) => (x, ok) => { const sl = x.slug || slug; if(!sl || sl==='undefined') return; if(window.GNTRev) GNTRev.answered([{ slug: sl, id: x.id, k: x.k, pick: x.k==='mcq' ? x.o[x.pick] : '', rate: x.rate, own: own ? 1 : 0 }], { week }).catch(()=>{}); if(!ok){ setMiss(sl, [x.id], []); if(window.GNTCards) GNTCards.bump(sl, [x.id]); } else if(x.k==='card') setMiss(sl, [], [x.id]); };
function run(slug, mode){ const r = ls('gntp_run_'+slug+'_'+mode, null); return r && r.v===3 && Date.now()-r.at < 14*864e5 ? r : null; }
function lastRun(){
  let b = null;
  try{ for(let i=0;i<localStorage.length;i++){ const k = localStorage.key(i); if(!/^gntp_run_/.test(k)) continue; const r = ls(k,null); if(r && r.v===3 && Date.now()-r.at<14*864e5 && (!b || r.at>b.at)) b = r; } }catch(e){}
  return b;
}
function pick(d, mode, slug){   // each lecture mode is MCQs only, or SAQs only for the s- modes (the SAQ tab)
  const kind = isSAQ(mode) ? 'card' : 'mcq', open = run(slug, mode); mode = baseMode(mode);
  let it = d.items.filter(x=>x.k===kind);
  if(mode==='gift'){ const gr = x => /^for the midterm/i.test(x.part||'') ? 0 : x.stressed ? 1 : 2; it = it.filter(x=>x.gift).slice().sort((a,b)=>!!a.giftonly-!!b.giftonly || gr(a)-gr(b) || b.gift.n-a.gift.n); }   // the ones not taught this year stand at the end
  else if(mode==='p1') it = GNTTaught.set(it, open);
  else if(mode==='rest') it = it.filter(x=>x.p!==1);
  else if(mode==='mistakes'){ const m=new Set(misses(slug)); it = it.filter(x=>m.has(x.id)); }
  else if(mode==='unsure'){ const m=new Set(unsure(slug)); it = it.filter(x=>m.has(x.id)); }
  return kind==='card' ? { mcq: [], cards: it } : { mcq: it, cards: [] };
}
// Before the MCQ/SAQ split, a lecture quiz mixed both. Split any such unfinished quiz into its two tabs, keeping every
// answer (also when one arrives later from a phone that hasn't updated), and count a mode finished before the split as
// finished in both tabs. Both are safe to run again and again.
function splitOldProgress(){
  const keys = [];
  try{ for(let i=0;i<localStorage.length;i++){ const k = localStorage.key(i); if(/^gntp_run_/.test(k) && !/^gntp_run_subject\//.test(k) || /^gntp_best_/.test(k)) keys.push(k); } }catch(e){ return; }
  const ans = x => x.k==='mcq' ? !!x.done : !!x.rate;
  keys.forEach(k => {
    const r = ls(k, null); if(!r) return;
    if(/^gntp_best_/.test(k)){
      if(typeof r!=='object' || r._split) return;
      ['gift','p1','all'].forEach(m => { if(r[m]!==undefined && r['s-'+m]===undefined) r['s-'+m] = r[m]; });
      r._split = 1; lsSet(k, r); return;
    }
    if(!r.s || !Array.isArray(r.s.items) || !r.slug || isSAQ(r.m) || !MODES[r.m] || !r.s.items.some(x=>x.k==='card')) return;
    const part = (its, m) => { let i = its.findIndex(x=>!ans(x)); if(i<0) i = its.length-1;
      return Object.assign({}, r, { at: (r.at||0)+1, m, title: modeTitle(m), pos: i, total: its.length, s: Object.assign({}, r.s, { items: its, i, grid: false }) }); };
    const mc = r.s.items.filter(x=>x.k==='mcq'), cd = r.s.items.filter(x=>x.k==='card');
    if(mc.some(ans)) lsSet(k, part(mc, r.m)); else { try{ localStorage.removeItem(k); }catch(e){} }
    if(cd.some(ans)){ const k2 = 'gntp_run_'+r.slug+'_s-'+r.m, cur = ls(k2, null); if(!cur || (cur.at||0) < (r.at||0)) lsSet(k2, part(cd, 's-'+r.m)); }
  });
}
function hello(){ const h = new Date().getHours(); return h<5?'Studying late?':h<12?'Good morning':h<17?'Good afternoon':'Good evening'; }

// one sheet for a new account and for logging in, from anywhere. kind: 'new' or 'log'; done(name, isNew) runs once the progress has arrived, else the page is drawn again
function accountSheet(kind, done){
  if(!window.GNTSync) return; let k = kind==='log' ? 'log' : 'new', busy = false;
  const out = outAs(), T = { new: ['Create your account', 'It opens the notes and keeps your progress on every device.', 'Create account'], log: ['Welcome back', out ? 'Log in as <b>'+esc(out)+'</b> to keep your progress backed up.' : 'Your progress comes with you.', 'Log in'] };
  const s = sheet(T[k][0], '<p class="lead2"></p><form class="acf" novalidate autocomplete="on"><div class="seg" role="tablist"><button type="button" role="tab" data-k="new">Create account</button><button type="button" role="tab" data-k="log">Log in</button></div>'
    + '<label class="fld" data-f="u"><b>Username</b><span class="in"><input name="username" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="40"></span><small role="status"></small></label>'
    + '<label class="fld" data-f="p"><b>Password</b><span class="in"><input class="pw" name="password" type="password"><button type="button" class="sw" aria-pressed="false">Show</button></span><small role="status"></small></label>'
    + '<div class="keep">'+gi('key', 20)+'<span></span></div><button class="btn main" type="submit"></button><button type="button" class="forgot">Forgot your password?</button></form>', 'mid'), d = s.el;
  const fu = $('[data-f=u]', d), fp = $('[data-f=p]', d), iu = $('input', fu), ip = $('input', fp), go = $('.btn.main', d), sw = $('.sw', d);
  const clear = () => { [fu, fp].forEach(f => { f.classList.remove('bad'); $('input', f).removeAttribute('aria-invalid'); }); $('small', fu).textContent = k==='new' ? '3 to 20 English letters or numbers. No email needed' : ''; $('small', fp).textContent = k==='new' ? '6 characters or more' : ''; };
  const note = t => { $('.keep', d).hidden = !t; $('.keep span', d).innerHTML = t || ''; };
  const draw = () => { $('h2', d).textContent = T[k][0]; d.setAttribute('aria-label', T[k][0]); $('.lead2', d).innerHTML = T[k][1]; go.textContent = T[k][2]; $$('[data-k]', d).forEach(b => b.setAttribute('aria-selected', b.dataset.k===k)); ip.autocomplete = k==='new' ? 'new-password' : 'current-password'; clear(); note(k==='new' ? '<b>Save this password.</b> There is no email on the account, so it can’t be sent to you again.' : ''); $('.forgot', d).hidden = k!=='log'; };
  const bad = (f, t) => { f.classList.add('bad'); $('small', f).textContent = t; const i = $('input', f); i.setAttribute('aria-invalid', 'true'); i.focus(); };
  $$('[data-k]', d).forEach(b => b.onclick = () => { if(busy) return; k = b.dataset.k; draw(); });
  iu.oninput = ip.oninput = clear; if(out && k==='log') iu.value = out;
  sw.onclick = e => { e.preventDefault(); const on = ip.type==='password'; ip.type = on ? 'text' : 'password'; sw.textContent = on ? 'Hide' : 'Show'; sw.setAttribute('aria-pressed', on); };
  $('.forgot', d).onclick = () => note('There is no email on your account, so it can’t be reset by itself. <b>Still logged in on another device?</b> Your progress is there.');
  $('form', d).onsubmit = async e => { e.preventDefault(); if(busy) return; clear(); const u = iu.value.trim(), p = ip.value;
    if(!u) return bad(fu, k==='new' ? 'Choose a username' : 'Type your username'); if(u.includes('@')) return bad(fu, 'No email needed. Just your username'); if(!/^[a-z0-9._]{3,20}$/i.test(u)) return bad(fu, 'Use 3 to 20 English letters, numbers, dots or _');
    if(p.length < 6) return bad(fp, k==='new' ? 'Use 6 characters or more' : 'Username or password is wrong. Tap Show to check it');
    busy = true; go.disabled = true; go.textContent = k==='new' ? 'Creating your account…' : 'Logging in…'; const isNew = k==='new', r = await (isNew ? GNTSync.signUp(u, p) : GNTSync.logIn(u, p)).catch(() => ({ ok: false, msg: 'Something went wrong. Try again' })); busy = false; go.disabled = false; go.textContent = T[k][2];
    if(!r.ok){ const t = String(r.msg || '').replace(/\.$/, ''); return /taken/.test(t) ? bad(fu, '“'+u+'” is taken. Try adding a number, like '+u.slice(0, 16)+'446') : /^Username/.test(t) ? bad(fu, t) : bad(fp, /^Wrong/.test(t) ? 'Username or password is wrong. Tap Show to check it' : t); }
    s.close(); loadExt(); toast(isNew ? 'Account created. Your progress is saved to it' : 'Welcome back, '+esc(GNTSync.user() || u)); if(done) done(GNTSync.user() || u, isNew); else route(); };
  draw(); if(innerWidth >= 760) (iu.value ? ip : iu).focus(); return s;
}
window.accountSheet = accountSheet;
async function notesGate(parts){   // a link to the notes, opened by someone without an account
  const slug = parts[2] || '', L = await lectures(), l = L.find(x => x.slug===slug), sub = parts[1]!=='r' && L.find(x => GNTMock.subject.slugify(x.subject)===slug), S = (l || sub || {}).subject, what = /^t/.test(parts[1]) ? 'tables' : 'notes', n = l && lecNo(l.lecture);
  page('gate', S ? { hue: hueS(S), icon: iconS(S) } : {});
  app.innerHTML = '<a class="backl" href="'+(l ? '#/'+l.slug+'">'+gi('back', 18)+'The lecture' : '#/">'+gi('back', 18)+'Home')+'</a><h1 class="pt">'+esc(l ? n[1] : sub ? sub.subject+' '+what : 'Lecture '+what)+'</h1>'+(l ? '<p class="sub2">'+esc(S)+(n[0] ? ' '+n[0] : '')+'</p>' : '')
    + '<section class="card gate"><div class="head"><span class="tile">'+gi(what, 22)+'</span><div class="tx"><h2>The '+what+' open with a free account</h2><span>After that you go straight to them.</span></div></div><div class="two"><button type="button" class="btn main" data-ac="new">Create account</button><button type="button" class="btn" data-ac="log">Log in</button></div></section>'
    + (l ? '<a class="lnk alt" href="#/'+l.slug+'">Practise its '+l.mcq+' MCQs without an account'+gi('next', 16)+'</a>' : '');
  drawMenu(['all']); app.querySelectorAll('[data-ac]').forEach(b => b.onclick = () => accountSheet(b.dataset.ac));
}
const outAs = () => window.GNTSync && GNTSync.outAs ? GNTSync.outAs() : '';
function syncAgo(t){ const s=Math.round((Date.now()-t)/1000); return s<60?'just now':s<3600?Math.round(s/60)+' min ago':new Date(t).toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'}); }
// told by sync.js at every change (the You page shows its own words). Logged out by the server: Home and You are drawn again, once
let wasOut = false; function syncStatus(){ const out = GNTSync.state().s==='signedout', now = out && !wasOut; wasOut = out; if(now && /^(#\/?(me)?)?$/.test(location.hash)) route(); }
let extWait = null;
function loadExt(){
  if(window.GNTX || extWait || !window.GNTSync || !GNTSync.user() || !GNTSync.api) return extWait || Promise.resolve();
  extWait = (async () => {
    try{
      const r = await GNTSync.api('app/ext'); if(!r.ok) return;
      const f = (await r.json()).fields || {}, code = f.code && f.code.stringValue; if(!code) return;
      await new Promise(res => { const s = document.createElement('script'); s.src = URL.createObjectURL(new Blob([code], {type:'text/javascript'})); s.onload = s.onerror = res; document.head.appendChild(s); });
    }catch(e){}
  })().finally(() => { extWait = null; });
  return extWait;
}
