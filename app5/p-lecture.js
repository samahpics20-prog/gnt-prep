/* A lecture's page: its name, the two ticks, notes, teamwork and cards as blocks, its questions (Priority 1, The rest, mistakes, flagged, Gift only), tables, slides, Claude, recording.
   What the notes reader knows comes from GNTX (ext.js), which may arrive after the page: the event 'gntx' fills it in. */
const p1Ring = (p, inside) => '<span class="ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="43"/>'+(p > 0 ? '<circle class="fi" cx="50" cy="50" r="43" pathLength="100" stroke-dasharray="'+Math.min(100, p)+' 100"/>' : '')+'</svg><span class="in3">'+inside+'</span></span>';
/* the sets of one side. Priority 1 leads until it has been finished once, then The rest. A lecture without Priority 1 has one set of all its questions;
   elsewhere Everything only comes back for someone who left it open or has a score in it, from before it went away */
function lecSets(slug, d, saq){
  const K = saq ? 'card' : 'mcq', P = saq ? 's-' : '', word = saq ? 'SAQ' : 'MCQ', b = best(slug), miss = new Set(misses(slug)), uns = new Set(unsure(slug)), its = d.items.filter(x => x.k===K);
  const Q = { p1: GNTTaught.set(its, run(slug, P+'p1')), rest: its.filter(x => x.p!==1), gift: its.filter(x => x.gift), all: its }, nP = Q.p1.length, lead = nP ? 'p1' : 'all', mis = its.filter(x => miss.has(x.id)).length, un = saq ? 0 : its.filter(x => uns.has(x.id)).length;
  const has = m => typeof b[P+m]==='number', done = m => b[P+m]!==undefined, counts = m => window.GNTOut && GNTOut.on() && !done(m) && (m==='p1' || m==='rest' || m==='all' && !nP);   // these also count what was answered on the widget or with Claude, until they have been finished once
  const S = m => { const r = run(slug, P+m), n = counts(m) ? GNTOut.count(slug, Q[m], r) : r && r.s && r.s.items ? r.s.items.filter(x => x.done || x.rate).length : 0; return { open: !!(r || n), n, of: r ? r.total : Q[m].length, best: has(m) ? b[P+m] : null, done: done(m) }; };
  const href = m => '#/'+slug+'/'+P+m, cell = (m, ic, t, small, c) => '<a class="'+(c || '')+'" href="'+href(m)+'">'+gi(ic, 21)+'<span class="tx"><b>'+t+'</b><small>'+small+'</small></span>'+gi('next', 16)+'</a>', nil = (ic, t, small, c) => '<div class="nil '+(c || '')+'">'+gi(ic, 21)+'<span class="tx"><b>'+t+'</b><small>'+small+'</small></span></div>';
  const short = (s, n) => s.open ? s.n+' of '+s.of+' done' : s.best!==null ? n+' · best '+s.best+'%' : pl(n, word), wide = saq ? 'wide' : '';
  const A = [mis ? cell('mistakes', 'mistakes', 'My mistakes', pl(mis, word), 'bad '+wide) : nil('mistakes', 'My mistakes', 'None yet', wide)];
  if(!saq) A.push(un ? cell('unsure', 'flag', 'Flagged', pl(un, word), 'flg') : nil('flag', 'Flagged', 'None yet'));
  const L = S(lead), R = S('rest'), nR = nP ? Q.rest.length : 0;
  A.push(nR ? cell('rest', 'rest', 'The rest', short(R, nR)) : nil('rest', 'The rest', 'None here'), Q.gift.length ? cell('gift', 'gift', 'Gift only', short(S('gift'), Q.gift.length)) : nil('gift', 'Gift only', 'None here'));
  if(nP){ const E = S('all'); if(run(slug, P+'all') || E.best!==null) A.push(cell('all', 'everything', 'Everything', short(E, its.length), 'wide')); }
  const name = nP ? 'Priority 1' : 'All questions', fin = !L.open && (L.done || nP && done('all')), what = !nP ? 'nothing is marked Priority 1 here' : d.emph ? 'past exams' : Q.gift.length ? 'past exams and what the doctor stressed' : 'what the doctor stressed';
  const btn = (m, t, main) => '<a class="btn'+(main ? ' main' : '')+'" href="'+href(m)+'">'+t+'</a>', go = !L.of ? '' : !fin ? btn(lead, (L.open ? 'Resume ' : 'Start ')+(nP ? 'Priority 1' : 'them'), 1) : !nR ? btn(lead, 'Again', 1) : btn(lead, 'Again')+btn('rest', R.open ? 'Resume the rest' : R.done ? 'The rest again' : 'Start the rest', 1), nOut = Q.gift.filter(x => x.giftonly).length;
  return '<div class="p1"><div class="head">'+p1Ring(fin ? 100 : 100*L.n/Math.max(1, L.of), '<span class="tile">'+gi(nP ? 'priority' : 'everything', 25)+'</span>')+'<div class="tx"><h2>'+name+(fin ? ' done' : '')+'</h2><span>'+(L.open ? L.n+' of '+L.of+' answered' : L.best!==null ? pl(L.of, word)+', best '+L.best+'%' : pl(L.of, word)+': '+what)+'</span></div></div><div class="bs">'+go+'</div></div><div class="sets">'+A.join('')+'</div>'+(nOut ? '<p class="ngo">'+(nOut===1 ? 'One Gift question is' : nOut+' Gift questions are')+' not in this year’s lectures, so '+(nOut===1 ? 'it’s' : 'they’re')+' only in Gift only.</p>' : '')
    + (d.emph ? '<div class="emn"><span>'+(d.emphName ? esc(d.emphName)+'’s focus is off for you' : 'You switched this doctor’s focus off')+', so what was stressed is in The rest.</span><a class="lnk" href="#/settings">Change</a></div>' : '');
}
async function lecture(slug, tab){
  const [d, L] = await Promise.all([data(slug), lectures()]), me = L.find(l => l.slug===slug) || { slug, subject: d.subject, lecture: d.lecture }, C = window.GNTCards, T = window.GNTTrk, user = window.GNTSync && GNTSync.user();
  if(window.GNTOut){ GNTOut.older(slug, cache[slug].items); GNTOut.settle(slug, d); }
  let saq = tab==='saq'; const nM = d.items.filter(x => x.k==='mcq').length, nS = d.items.filter(x => x.k==='card').length, nm = lecNo(d.lecture), rows = T && T.rowOf ? T.rowOf(slug, L) : [], dr = T && T.doctors ? T.doctors(L)[slug] || '' : '', cov = me.rv || [], hasC = !!(C && (me.fc || cov.length));
  const on = () => { const x = T.read().x; return rows.length > 0 && rows.every(r => (x[r.id] || {}).s); }, inRev = () => [slug].concat(cov).filter(k => k!==slug || me.fc).every(k => C.isAdded(k));
  const tk = (k, t, v) => '<button type="button" class="tk" role="checkbox" data-tk="'+k+'" aria-checked="'+v+'"><span class="ck"><i>'+gi('check', 15)+'</i></span>'+t+'</button>', ticks = (rows.length || hasC) ? '<div class="ticks'+(rows.length && hasC ? '' : ' one')+'">'+(rows.length ? tk('st', 'Studied', on()) : '')+(hasC ? tk('rv', 'In my review', inRev()) : '')+'</div>' : '';
  const blk = (k, ic, t, href, small, c) => '<a class="blk" data-b="'+k+'" style="--c:'+c+'" href="'+href+'">'+gi(ic, 92)+'<b>'+t+'</b><small>'+small+'</small></a>', nbsp = '&nbsp;';
  const row = (k, href, ic, t, small, x) => '<a data-w="'+k+'" href="'+href+'"'+(x || '')+'>'+tile(ic)+'<span class="tx"><b>'+t+'</b><small>'+small+'</small></span>'+gi(x ? 'out' : 'next', 17)+'</a>', TABLES = row('tables', '#/x/tb/'+slug, 'tables', 'Tables', 'Cover the answers and recall them');
  page('lecture', { hue: hueS(d.subject), icon: iconS(d.subject) });
  app.innerHTML = '<a class="backl" href="#/lectures">'+gi('back', 18)+'My lectures</a><div class="lt" data-gxown><div><h1 class="pt'+(Math.max(...nm[1].split(/\s+/).map(w => w.length)) > 12 || nm[1].length > 46 ? ' lng' : '')+'">'+esc(nm[1])+'</h1><p><em>'+esc(d.subject)+(nm[0] ? ' '+nm[0] : '')+'</em>'+esc(dr)+'</p></div>'+(lecArt(slug, d.lecture) ? '<span class="lpic" aria-hidden="true">'+lecIcon(slug, d.lecture, d.subject, 70)+'</span>' : '')+ticks+'</div>'+ticks
    + '<div class="else" id="else"><div class="fold"><div></div></div></div>'
    + '<div class="trio">'+blk('n', 'notes', 'Notes', '#/x/r/'+slug, user ? nbsp : 'Free account', '#2560E6')+(user ? blk('t', 'teamwork', 'Teamwork', '#/teamwork/'+slug, 'By batch 445', '#0F7F43') : '')+(hasC ? blk('c', 'cards', 'Flashcards', '#/'+slug+'/cards', me.fc ? pl(me.fc, 'card') : nbsp, '#7A4DF0') : '')+'</div>'
    + '<div class="lay"><section class="card q" aria-label="Questions"><div class="seg" role="tablist" aria-label="Kind of question">'+[['mcq', 'MCQs', nM], ['saq', 'SAQs', nS]].map(([k, t, n]) => '<button type="button" role="tab" aria-selected="'+((k==='saq')===saq)+'" data-k="'+k+'">'+t+' <i>'+n+'</i></button>').join('')+'</div><div id="sets"></div><div class="rvl" id="rvl" hidden></div></section>'
    + '<div class="side"><div class="rows">'+(user ? TABLES : d.notes ? row('doc', esc(d.notes), 'notes', 'The notes as a Google Doc', 'Opens without an account here', ' target="_blank" rel="noopener"') : '')+row('claude', esc(GNTMore.claudeLink(me, d.items)), 'claude', 'Explain with Claude', 'Opens a chat with the message written', ' target="_blank" rel="noopener"')+'</div></div><section class="card cont" hidden></section></div>';
  const sets = app.querySelector('#sets'), here = () => sets.isConnected, trio = app.querySelector('.trio'), box = app.querySelector('.side .rows'), B = k => trio.querySelector('[data-b='+k+']'), W = k => box.querySelector('[data-w='+k+']');
  const say = (k, t, href) => { const b = B(k); if(!b) return; b.querySelector('small').innerHTML = t; if(href) b.setAttribute('href', href); }, fit = () => { trio.dataset.n = trio.children.length; }, drop = k => { const b = B(k); if(b){ b.remove(); fit(); } };
  const revLine = () => { const s = !saq && window.GNTRev && GNTRev.state(slug, d, rows), el = app.querySelector('#rvl'); if(!el) return; el.hidden = !s; if(!s) return; const t = s.at ? new Date(s.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '';
    el.innerHTML = gi('review', 18)+'<span class="tx">'+(s.last ? '<b>'+s.last+' done</b>, '+t+'. ' : '')+(s.next ? (s.n ? s.next+': '+s.n+' of '+s.of+' Priority 1 MCQs.' : s.last ? s.next+' is ticked after another round of Priority 1.' : 'Finish the Priority 1 MCQs and your '+s.next.toLowerCase()+' is ticked for you.') : 'All your reviews are done.')+'</span><button type="button" class="lnk">Settings</button>'; $('button', el).onclick = () => reviewSheet(revLine); };
  const draw = () => { sets.innerHTML = lecSets(slug, d, saq); revLine(); }; draw(); fit();
  app.querySelectorAll('.q [data-k]').forEach(b => b.onclick = () => { const v = b.dataset.k==='saq'; if(v===saq) return; saq = v; app.querySelectorAll('.q [data-k]').forEach(x => x.setAttribute('aria-selected', x===b)); draw(); GNTMove.fade([sets], 150); const at = slug+(saq ? '/saq' : ''); history.replaceState(history.state, '', '#/'+at); HERE = at; });   // the address follows, without drawing the page again

  // the two ticks, and the cards
  const put = (k, v) => app.querySelectorAll('[data-tk='+k+']').forEach(x => x.setAttribute('aria-checked', v));
  const other = () => { const f = app.querySelector('#else'), z = f.querySelector('.fold>div'); if(!me.fc || cov.length) return; const at = C.easyAt(slug), show = !!at || !C.isAdded(slug) && !C.inPast(slug);
    if(show) z.innerHTML = at ? '<button type="button" class="lnk" data-uneasy="1">Marked as reviewed on '+new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })+'. Undo</button>' : '<button type="button" class="lnk" data-easy="1">Already reviewed its cards somewhere else?</button>'; f.classList.toggle('open', show); };
  const cards = async () => { if(!hasC) return; put('rv', inRev()); other(); if(cov.length) return say('c', me.fc ? pl(me.fc, 'new card') : 'Of '+pl(cov.length, 'lecture')); let i; try{ i = await C.lectureInfo(slug); }catch(e){ return; } if(!here()) return;
    if(C.inPast(slug)) say('c', i.toCome+' left in Catch-up', '#/review/past/'+slug); else say('c', i.learned || i.added ? i.learned+' of '+pl(i.total, 'card') : pl(i.total, 'card'), '#/'+slug+'/cards'); };
  cards();
  app.querySelectorAll('[data-tk]').forEach(b => b.onclick = () => { const v = b.getAttribute('aria-checked')!=='true';
    if(b.dataset.tk==='st'){ const x = T.read().x, ch = rows.map(r => r.id).filter(i => !!(x[i] || {}).s !== v); T.tick(ch, v); put('st', v); toast(v ? 'Studied: '+esc(nm[1]) : 'Back in To study', () => { T.tick(ch, !v); if(here()) put('st', on()); }); return; }
    const S = v ? [slug].concat(cov).filter(k => (k!==slug || me.fc) && !C.isAdded(k)) : me.fc ? [slug] : cov.filter(k => C.isAdded(k)); S.forEach(k => C.setAdded(k, v)); cards();
    const names = cov.map(k => { const l = L.find(o => o.slug===k); return l ? lecNo(l.lecture)[0] || l.lecture : ''; }).filter(Boolean).join(', ');
    toast(!v ? 'Taken out of your review' : cov.length ? (me.fc ? 'Its '+pl(me.fc, 'card')+' and ' : '')+names+(me.fc || cov.length > 1 ? ' are' : ' is')+' in your review' : 'Its '+pl(me.fc, 'card')+(me.fc===1 ? ' is' : ' are')+' in your review', () => { S.forEach(k => C.setAdded(k, !v)); if(here()) cards(); }); });
  app.querySelector('#else').onclick = async e => { if(e.target.closest('[data-easy]')){ if(await alreadyReviewed([slug], 'this lecture') && here()){ cards(); toast('Its cards come back later, spread out', async () => { await C.easyUndo([slug]); if(here()) cards(); }); } } else if(e.target.closest('[data-uneasy]')){ await C.easyUndo([slug]); if(here()) cards(); } };

  // what comes with the account: notes, teamwork, tables, slides, recording
  if(!user) return;
  GNTMore.twBar(slug).then(h => { const m = /href="([^"]+)"/.exec(h); if(!here()) return; if(m) say('t', 'By batch 445', m[1]); else drop('t'); }).catch(() => { if(here()) drop('t'); });
  const about = m => Math.max(1, Math.round(m))+' min to read', first = (k, h) => { if(!W(k)) box.insertAdjacentHTML('afterbegin', h); }, gone = () => { drop('n'); if(W('tables')) W('tables').remove(); };
  const know = async () => { const G = window.GNTX; if(!G || !here()) return;
    if(!G.info){   // the reader as it was before the redesign
      const ix = G._idx ? await G._idx().catch(() => null) : null, z = G.size ? await G.size().catch(() => null) : null; if(!here()) return; if(ix && !ix[slug]) return gone(); const q = z && z(slug); say('n', !q ? 'Read them here' : q.min < .5 ? 'Read' : q.begun ? Math.max(1, Math.round(q.min))+' min left' : about(q.min)); return; }
    await G.ready(); if(!here()) return; const i = G.info(slug);
    if(!i) gone(); else { say('n', i.fin ? 'Read, '+Math.round(i.min)+' min' : i.started ? Math.max(1, Math.round(i.left))+' min left' : about(i.min)); if(i.slides && G.slides && !W('slides')){ W('tables').insertAdjacentHTML('afterend', '<button type="button" data-w="slides">'+tile('slide')+'<span class="tx"><b>Slides</b><small>The doctor’s own slides</small></span>'+gi('next', 17)+'</button>'); W('slides').onclick = () => G.slides(slug); } }
    const rec = G.rec ? await G.rec(slug).catch(() => []) : []; if(!here()) return; rec.forEach((r, n) => { if(!W('rec'+n)) box.insertAdjacentHTML('beforeend', row('rec'+n, esc(r.url), 'video', rec.length > 1 ? 'Recording, '+esc(r.t || 'part '+(n+1)) : 'Recording', 'The lecture, on Google Drive', ' target="_blank" rel="noopener"')); });
    const ct = app.querySelector('.cont'); if(!i || !WIDE.matches || !G.topics || !ct.hidden) return;   // only a computer has room for the list of topics, so only there the notes are fetched
    const [A, nt] = await Promise.all([G.topics(slug), G.tables ? G.tables(slug) : 1]).catch(() => [[], 1]); if(!here()) return; if(!nt && W('tables')) W('tables').remove();
    const N = A.filter(t => !t.k || t.k==='Lecture notes'); if(!N.length) return;
    ct.innerHTML = '<div class="hh"><h2>In the notes</h2><span>'+pl(N.length, 'topic')+'</span></div><ol>'+N.map((t, n) => '<li><a href="#/x/r/'+slug+'/'+t.p+'"><em>'+(n+1)+'</em><span>'+esc(t.t)+'</span>'+(t.st ? '<span class="chip stress" title="Stressed">'+gi('stressed', 16)+'</span>' : '<span></span>')+'</a></li>').join('')+'</ol>'; ct.hidden = false; GNTMove.fade([ct]); };
  const wait = () => { if(here()) know().catch(() => {}); else { window.removeEventListener('gntx', wait); if(WIDE.removeEventListener) WIDE.removeEventListener('change', wait); } }; window.addEventListener('gntx', wait); if(WIDE.addEventListener) WIDE.addEventListener('change', wait);
  if(window.GNTX) wait(); else loadExt().then(wait);
}

async function quiz(slug, mode){
  if(!MODES[baseMode(mode)]){ location.replace('#/'+slug); return; }
  const d = await data(slug), p = pick(d, mode, slug), saq = isSAQ(mode), home = '#/'+slug+(saq?'/saq':''), kept = runQuiz.kept(slug, mode);
  if(window.GNTOut) GNTOut.older(slug, cache[slug].items);
  const bm = baseMode(mode), mine = window.GNTOut && best(slug)[mode]===undefined && (bm==='p1' || bm==='rest' || bm==='all' && !d.items.some(x => x.p===1 || x.gift));
  const mcq = markUns(await markScope(p.mcq), slug), cards = await markScope(p.cards), rest = bm==='p1' && best(slug)[(saq?'s-':'')+'rest']===undefined ? d.items.filter(x => x.k===(saq?'card':'mcq') && x.p!==1).length : 0;
  page('quiz', { study: true });
  app.innerHTML = '<a class="back" href="'+home+'">'+esc(d.lecture)+'</a>'; const root = document.createElement('div'); app.appendChild(root);
  if(kept){ runQuiz(kept.D, root, kept.hooks); return; }
  runQuiz({ slug, mode, out: mine ? GNTOut.forQuiz(slug, d.items) : null, title: modeTitle(mode), lecture: d.lecture, notes: d.notes, mcq, cards }, root, {
    onSure: sureHook(slug), onFlag: flagHook(slug), onAnswer: answerHook(slug, bm==='p1' || bm==='rest' || bm==='all'),
    onFinish(wrong, right, info){
      wrong = info.fw; right = info.fr;
      setMiss(slug, wrong, isSAQ(mode) ? right : []);   // a right MCQ leaves My mistakes only through "Yes, I knew it"; a self-marked SAQ clears; a wrong answer keeps a flag
      if(window.GNTCards) GNTCards.bump(slug, wrong);
      if(info && !info.retry && info.complete && baseMode(mode)!=='mistakes'){ const b = best(slug); b._split = 1; if(b[mode]===undefined || info.pct>b[mode]) b[mode]=info.pct; lsSet('gntp_best_'+slug, b); }
    },
    onNext: rest ? () => { location.hash = '#/'+slug+'/'+(saq?'s-':'')+'rest'; } : null, nextLabel: () => 'Next: The rest, '+rest,   // after Priority 1
    onBack(){ location.hash = home; }
  });
}
