/* ---- flashcards: the Cards tab (Daily, Catch-up), a review, a lecture's own cards, going through them one by one ----
   What is counted and saved is in review.js (GNTCards); this file draws it. "Past" in the code is "Catch-up" on the page. */
const fcEsc = t => esc(t||'');
const fcUp = t => t.replace(/^[a-z][a-z’]*(?:-[a-z’]+)*(?=[\s,.;:)]|$)/, w => w[0].toUpperCase()+w.slice(1));   // a sentence starts with a capital; pH, mRNA and c-ANCA stay as they are
function fcFront(t){ return fcEsc(t).replace(/_{3,}([.,;:?)]*)/g, '<span class="nb"><span class="bl" role="img" aria-label="blank"></span>$1</span>'); }
function fcBack(c){ return (c.l ? '<ul>'+c.b.split('\n').map(x => { const k = x.indexOf(': '); return '<li>'+(k > 0 && k < 42 ? '<b>'+fcEsc(x.slice(0, k))+'</b>'+fcUp(fcEsc(x.slice(k+2))) : fcEsc(x))+'</li>'; }).join('')+'</ul>' : '<div class="a">'+fcUp(fcEsc(c.b)).replace(/\n/g, '<br>')+'</div>')
  + (c.w ? '<p class="w">'+fcEsc(c.w)+'</p>' : '')+(c.k ? '<p class="kk">'+fcEsc(c.k)+'</p>' : ''); }
const fcNum = n => n.toLocaleString('en-GB'), fcMany = (n, w) => fcNum(n)+' '+w+(n===1 ? '' : 's');
const fcRing = (p, t, c) => '<span class="ring '+(c||'')+'"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="43"/>'+(p > 0 ? '<circle class="fi" cx="50" cy="50" r="43" pathLength="100" stroke-dasharray="'+Math.min(100, p)+' 100"/>' : '')+'</svg><span class="in3">'+t+'</span></span>';
const fcIv = s => { const m = /^([\d.]+)(m|h|d|mo|y)$/.exec(s||''); if(!m) return s||''; return m[1]+' '+({ m: 'min', h: 'hour', d: 'day', mo: 'mo', y: 'yr' })[m[2]]+(/^[hd]$/.test(m[2]) && m[1]!=='1' ? 's' : ''); };   // 9d -> 9 days
const lecTitle = l => l.lecture.replace(/^(Rev\.\d+ )?L\.\d+(\s*&\s*L\.\d+)?\s*/,'');
const fcTitle = l => { const t = lecTitle(l); return t.charAt(0).toUpperCase()+t.slice(1); };
const dShort = t => new Date(t).toLocaleDateString('en-GB', { day:'numeric', month:'long' });
/* for Home: today's review in one line. state: 'due' | 'done' | 'none' (no lecture in the review yet) | 'fail' */
async function revToday(){ let s; try{ s = await GNTCards.summary(); }catch(e){ return { n: 0, min: 0, state: 'fail' }; } return s.empty ? { n: 0, min: 0, state: 'none' } : { n: s.n, min: s.n ? s.minutes : 0, state: s.n ? 'due' : 'done' }; }
const fcWhen = p => p.days===1 ? 'on '+dShort(p.from) : 'between '+dShort(p.from)+' and '+dShort(p.to)+', at most '+p.most+' a day';
async function alreadyReviewed(slugs, name){   // reviewed somewhere else, in Anki for example: its cards come back later, spread out
  let p; try{ p = await GNTCards.easyPlan(slugs); }catch(e){ await ask('This didn’t work', 'Check your connection and try again.', [['OK', null, 'no']]); return false; }
  const n = p.cards.length; if(!n) return false;
  if(!await ask('Already reviewed '+name+'?', (n===1 ? 'Its card counts' : 'All '+fcNum(n)+' unseen cards count')+' as answered Easy. They come back in Daily '+fcWhen(p)+'. You can undo this.', [['Yes, I did', 1, 'go'], ['Not yet', null, 'no']])) return false;
  GNTCards.easyDo(p); return true;
}
let fcMidP = null; const fcMid = () => fcMidP || (fcMidP = Promise.all([fetch('mock.json').then(r => r.json()), lectures()]).then(([c, L]) => { const S = new Set(c.midterm), M = L.filter(l => S.has(l.slug) && l.fc); return { l: M.length, n: M.reduce((a, l) => a+l.fc, 0) }; }).catch(e => { fcMidP = null; throw e; }));

/* ---- how flashcards work ---- */
const FC_HELP = [['cards', 'Add a lecture', 'Open a lecture and tick “In my review”. It has only the high-yield cards: what the doctor stressed and past exams.'], ['clock', 'Do a few minutes a day', 'A few new cards and the ones that are due. Answer in your head, tap Show answer, then say how it went.'],
  ['check', 'Be honest with the buttons', 'Forgot brings a card back soon. Hard, Good and Easy push it further away. The site works out the best day for each card, with the same method as Anki.'], ['review', 'Older lectures', 'Lectures you studied before but never reviewed here wait under Catch-up, with their own goal a day. Reviewed one somewhere else? Tap Already reviewed.'], ['calendar', 'Missed a few days?', 'No pile-up. You have a daily limit, and no new cards come in until you’ve caught up.']];
const fcHelpList = () => '<ol class="hp">'+FC_HELP.map(x => '<li>'+tile(x[0])+'<span><b>'+x[1]+'</b>'+x[2]+'</span></li>').join('')+'</ol>';
function reviewHelp(){
  page('cards');
  app.innerHTML = '<a class="backl" href="#/cards">'+gi('back', 18)+'Cards</a><h1 class="pt">How flashcards work</h1><p class="sub2">They come back right before you’d forget them</p><section class="card box hpc">'+fcHelpList()+'<a class="btn main" href="#/all">Choose a lecture to start</a></section>';
}

/* ---- the Cards tab ---- */
const fcTabs = (on, daily, past) => GNTCards.cfg().pf ? '' : '<div class="seg" role="tablist" aria-label="Which cards">'+[['#/cards','Daily',daily],['#/cards/past','Catch-up',past]].map(([h,t,n],i) => '<a role="tab" href="'+h+'" aria-selected="'+(on===i)+'" onclick="location.replace(this.href);return false">'+t+' <i>'+(n||'')+'</i></a>').join('')+'</div>';
const fcHead = (on, daily, past) => '<div class="hd"><div><h1 class="pt">Flashcards</h1><p class="sub2">A few a day, back right before you’d forget them</p></div>'+fcTabs(on, daily, past)+'</div>';
const fcGo = (d, ic, b, s) => '<button type="button" data-do="'+d+'">'+tile(ic)+'<span class="tx"><b>'+b+'</b><small>'+s+'</small></span>'+gi('next', 19)+'</button>', fcHelpRow = () => fcGo('help', 'bulb', 'How flashcards work', 'Five short points');
const fcPile = s => '<div class="deck" aria-hidden="true"><i></i><i></i><i>'+bead(s, 38)+'</i></div>';
const fcStep = (k, l, v, by, min, max, s) => '<div class="lim"><span>'+l+(s ? '<small>'+s+'</small>' : '')+'</span><span class="stp"><button type="button" data-lim="'+k+'" data-s="'+(-by)+'" data-min="'+min+'" data-max="'+max+'" aria-label="'+l+': fewer">'+gi('minus', 18)+'</button><b>'+v+'</b><button type="button" data-lim="'+k+'" data-s="'+by+'" data-min="'+min+'" data-max="'+max+'" aria-label="'+l+': more">'+gi('plus', 18)+'</button></span></div>';
const fcWait = '<div class="load" role="status"><p>Loading…</p><i></i><i></i><i></i></div>';
/* what a tab needs, or null when it isn't there within a moment: then its title stands already, and the rest comes in under it */
const fcSoon = p => Promise.race([p.catch(() => null), new Promise(r => setTimeout(() => r(null), 220))]);
const fcMidRow = () => '<a href="#/cards/midterm" id="fcmid" hidden>'+tile('cards')+'<span class="tx"><b>All midterm lectures</b><small></small></span>'+gi('next', 19)+'</a>';
function fcMidFill(){ fcMid().then(m => { const a = document.getElementById('fcmid'); if(!a) return; a.querySelector('small').textContent = fcNum(m.n)+' cards from '+m.l+' lectures, mixed, 30 at a time. Practice only: your reviews don’t change.'; a.hidden = false; }).catch(() => {}); }
const fcFail = again => '<section class="card none2">'+tile('cloud')+'<h2>This didn’t load</h2><p>Everything you’ve done is saved. Check your connection and try again.</p><button type="button" class="btn main" id="fcre">Try again</button></section>';
function fcStepWire(root, after){ root.querySelectorAll('[data-lim]').forEach(b => b.onclick = () => { const k = b.dataset.lim; GNTCards.setCfg({ [k]: Math.max(+b.dataset.min, Math.min(+b.dataset.max, GNTCards.cfg()[k] + +b.dataset.s)) }); b.parentNode.querySelector('b').textContent = GNTCards.cfg()[k]; if(after) after(b, k); }); }
async function cardsHome(){   // Daily: what is due today, how it goes, and its settings
  page('cards');
  const ad = GNTCards.added();
  if(!ad.length){
    app.innerHTML = fcHead(0, '', '')+'<div class="pane"><div class="grid"><div><section class="card none2">'+tile('cards')+'<h2>No cards in your review yet</h2><p>Open a lecture you’ve studied and tick “In my review”. A few of its cards then wait here every day.'+(GNTCards.cfg().pf ? '' : ' Lectures you ticked earlier are waiting in Catch-up.')+'</p><a class="btn main" href="#/all">Choose a lecture</a></section></div><div><section class="rows">'+fcHelpRow()+'</section></div></div></div>';
    app.querySelector('[data-do=help]').onclick = fcHelp; fcPastCount(); return; }
  const get = GNTCards.queue().then(q => Promise.all([q, GNTCards.summary(q), GNTCards.tomorrow(), GNTCards.nextDays(), lectures(), Promise.all(ad.map(s => GNTCards.lectureInfo(s).catch(() => null)))]));
  let D = await fcSoon(get), box = null;
  if(!D){ app.innerHTML = fcHead(0, '', '')+'<div id="fcp">'+fcWait+'</div>'; box = document.getElementById('fcp'); try{ D = await get; }catch(e){ if(box.isConnected){ box.innerHTML = fcFail(); document.getElementById('fcre').onclick = () => cardsHome(); } return; } if(!box.isConnected) return; }
  const [q, s, t, nd, L, infs] = D, st = GNTCards.stats(), c = GNTCards.cfg(), n = s.n, all = q.learn.concat(q.ordered), by = {}, hid = GNTCards.hiddenCount(), did = q.today.n || q.today.r;
  all.forEach(x => { by[x.slug] = (by[x.slug] || 0) + 1; });
  const tom = t ? 'Tomorrow: about '+fcMany(t, 'card')+'.' : 'None are due tomorrow.', first = (all[0] || {}).subj || (L.find(l => l.slug===ad[0]) || {}).subject;
  const decks = ad.map((slug, i) => { const l = L.find(x => x.slug===slug), f = infs[i]; return l && f ? { l, f, due: by[slug] || 0, i } : null; }).filter(Boolean).sort((a, b) => b.due - a.due || a.i - b.i);
  const wd = st.days.filter(d => d.did).length, ten = st.reviewed >= 20 ? Math.round(10*st.remembered/st.reviewed) : null, day = k => new Date(k+'T12:00:00').toLocaleDateString('en-GB', { weekday: 'short' });
  const bars = [n, t].concat(nd), top = Math.max(40, ...bars), noon = new Date(GNTCards.dayKey()+'T12:00:00');
  const html = '<div class="pane" id="daily"><div class="grid"><div>'
    + '<section class="card tdy"><div class="k">Today’s review</div>'+(n ? '<div class="n"><b>'+fcNum(n)+'</b>card'+(n===1 ? '' : 's')+'</div><div class="s">About '+fcMany(s.minutes, 'minute')+'</div>'+(s.behind ? '<div class="s">A bit behind, that’s fine. New cards pause until you catch up, so it never piles up.</div>' : '') : '<div class="n"><b class="t">All done</b></div><div class="s">Nothing left today.<br>'+tom+'</div>')+fcPile(first)
    + (n ? '<a class="btn main" href="#/review">'+(did ? 'Continue' : 'Start review')+'</a>' : '<a class="btn" id="fccu" href="#/cards/past" onclick="location.replace(this.href);return false" hidden>See Catch-up</a>')+'</section>'
    + '<div class="sech"><h2>Your decks</h2></div><section class="rows" id="fcd">'+decks.map((d, i) => '<a class="dk'+(i > 5 && decks.length > 7 ? ' ex' : '')+'" href="#/'+d.l.slug+'" style="--h:'+hueS(d.l.subject)+'">'+fcRing(100*d.f.learned/Math.max(1, d.f.total), beadL(d.l.slug, d.l.lecture, d.l.subject, 40))+'<span class="tx"><b>'+esc(fcTitle(d.l))+'</b><small>'+esc(d.l.subject)+' · '+d.f.learned+' of '+d.f.total+' learned</small></span><span class="du"><b>'+d.due+'</b> today</span></a>').join('')+(decks.length > 7 ? '<button type="button" class="more" data-more>Show '+(decks.length-6)+' more</button>' : '')+'</section><p class="hint">Learned means you remembered the card at least once.</p>'
    + '<section class="card box wkb"><h2>This week</h2><p class="d">You reviewed on '+wd+' of the last 7 days.</p><div class="wk">'+st.days.map(d => '<div class="'+(d.did ? 'y' : '')+(d.today ? ' t' : '')+'"><i>'+(d.did ? gi('check', 17) : '')+'</i>'+(d.today ? 'Today' : day(d.k))+'</div>').join('')+'</div><p class="d rem">'+(ten===null ? 'After a few days of reviews, you’ll see here how much you remember.' : 'You got <b>'+ten+' out of 10</b> cards right when they came back. '+(ten >= 8 ? 'That’s right where it should be.' : 'Lots of Forgot? That’s normal early on. It settles as the cards sink in.'))+'</p></section>'
    + '</div><div><section class="card box fcnxt"><h2>The next days</h2><p class="d">'+tom+'</p><ol class="days">'+bars.map((v, i) => { const x = new Date(noon); x.setDate(x.getDate()+i); return '<li>'+v+'<span><i style="height:'+Math.max(3, Math.round(100*v/top))+'%"></i></span><em>'+(i ? x.toLocaleDateString('en-GB', { weekday: 'short' }) : 'Today')+'</em></li>'; }).join('')+'</ol></section>'
    + '<section class="card box lims"><h2>Daily limits</h2><p class="d">No new cards come in on a day your reviews reach the limit, so you never fall far behind.</p>'+fcStep('n', 'New cards a day', c.n, 5, 0, 500)+fcStep('c', 'Most reviews a day', c.c, 10, 10, 9999)+'<div class="lim"><span>Catch-up<small>Older lectures you never reviewed here</small></span><button type="button" class="sw" id="pfsw" role="switch" aria-checked="'+!c.pf+'" aria-label="Catch-up"></button></div>'
    + (hid ? '<div class="lim"><span>'+fcMany(hid, 'hidden card')+'</span><button type="button" class="lnk2" id="unhide">Bring '+(hid===1 ? 'it' : 'them')+' back</button></div>' : '')+'</section>'
    + '<section class="rows">'+fcGo('sched', 'settings', 'Scheduling', 'When cards come back. Same settings as in the Anki app')+fcHelpRow()+'</section></div></div></div>';
  if(box) { app.querySelector('.hd').outerHTML = fcHead(0, n, ''); box.outerHTML = html; } else app.innerHTML = fcHead(0, n, '')+html;
  fcPastCount();
  fcStepWire(app); const m = app.querySelector('[data-more]'); if(m) m.onclick = () => m.parentNode.classList.add('all');
  app.querySelector('[data-do=sched]').onclick = fcSched; app.querySelector('[data-do=help]').onclick = fcHelp;
  const again = () => { const y = scrollY; return cardsHome().then(() => window.scrollTo({ top: y, behavior: 'instant' })); };
  document.getElementById('pfsw').onclick = () => { GNTCards.setCfg({ pf: GNTCards.cfg().pf ? 0 : 1 }); again().then(() => { const w = document.getElementById('pfsw'); if(w) w.focus({ preventScroll: true }); }); };
  const u = document.getElementById('unhide'); if(u) u.onclick = () => { GNTCards.unhideAll(); again(); toast('They’re back in your review'); };
}
async function fcPastCount(){   // how many wait in Catch-up: on its tab, and the button once today is done
  try{ const P = await GNTCards.past(), i = app.querySelector('.hd .seg a:last-child i'), b = document.getElementById('fccu'); if(!/\/cards$/.test(location.hash)) return; if(i) i.textContent = P.left.length || ''; if(b && P.left.length) b.hidden = false; }catch(e){}
}
const fcHelp = () => sheet('How flashcards work', fcHelpList()).el.classList.add('wide');

/* the scheduling settings, named as in Anki's deck options */
function fcSched(){
  const c = GNTCards.cfg(), E = v => esc(String(v)), opt = (v, cur, t) => '<option value="'+v+'"'+(v===cur ? ' selected' : '')+'>'+t+'</option>', fi = (b, s, i) => '<label><b>'+b+'</b>'+i+'<small>'+s+'</small></label>', inp = (id, v, x) => '<input id="'+id+'" value="'+E(v)+'" autocomplete="off" autocapitalize="none" spellcheck="false" '+x+'>';
  const S = sheet('Scheduling', '<div class="f"><div class="fdl"><small>With these settings, a new card comes back after</small><div class="pv" id="pv">'+['Forgot', 'Hard', 'Good', 'Easy'].map(t => '<span>'+t+'<small>&nbsp;</small></span>').join('')+'</div></div>'
    + '<div class="fdl"><b>Learning steps</b><div class="seg" id="lsq">'+[['1m 10m', '1m 10m'], ['10m', '10m'], ['', 'None']].map(x => '<button type="button" data-v="'+x[0]+'">'+x[1]+'</button>').join('')+'</div>'+inp('s-ls', c.ls, 'placeholder="none" aria-label="Learning steps"')+'<small>When a new card comes back before it moves to days. Anki’s default is 1m 10m. 10m means one look only if you forget it, and Good goes straight to days. Blank means no steps.</small></div>'
    + fi('Relearning steps', 'When you forget a card you’d already learned. Default 10m.', inp('s-rls', c.rls, 'placeholder="none"'))+fi('Desired retention', 'How much you want to remember when a card comes back. Higher means more reviews a day. Default 0.90, from 0.70 to 0.99.', inp('s-ret', c.ret.toFixed(2), 'type="number" inputmode="decimal" step="0.01" min="0.7" max="0.99"'))+fi('Maximum interval', 'The longest a card can stay away, in days. Default 36500, no real limit.', inp('s-max', c.max, 'type="number" inputmode="numeric" min="1" max="36500"'))
    + fi('New and review order', 'Where new cards go in a session.', '<select id="s-mix">'+opt('mix', c.mix, 'Mix with reviews (default)')+opt('after', c.mix, 'Show after reviews')+opt('before', c.mix, 'Show before reviews')+'</select>')+fi('Review order', 'Lectures mixed together, or one lecture at a time.', '<select id="s-sort">'+opt('due', c.sort, 'Due date, then random (default)')+opt('lecture', c.sort, 'Lecture, then due date')+opt('random', c.sort, 'Random')+'</select>')
    + '<div><button type="button" class="lnk2" id="s-copy">Copy my settings</button><small class="bk0">To compare them with Anki, or to ask an AI</small></div><div><button type="button" class="lnk2" id="s-reset">Back to the defaults</button></div><p class="hint">Changes count from your next rating. Nothing you’ve done is lost.</p></div><div class="acts2"><div class="msg" role="status"></div><button type="button" class="btn main" id="s-save">Save</button></div>');
  S.el.classList.add('wide'); const q = s => S.el.querySelector(s), msg = (t, bad) => { q('.msg').textContent = t; q('.msg').classList.toggle('bad', !!bad); };
  const get = () => ({ ls: q('#s-ls').value, rls: q('#s-rls').value, ret: parseFloat(q('#s-ret').value), max: parseInt(q('#s-max').value, 10), mix: q('#s-mix').value, sort: q('#s-sort').value });
  const wrong = v => !GNTCards.stepsOk(v.ls) || !GNTCards.stepsOk(v.rls) ? 'Steps are times like 1m 10m 1h 1d' : !(v.ret >= .7 && v.ret <= .99) ? 'Retention goes from 0.70 to 0.99' : !(v.max >= 1) ? 'The interval is at least 1 day' : '';
  let k = 0; const pv = async () => { const v = get(), id = ++k, norm = v.ls.trim().split(/[\s,]+/).filter(Boolean).join(' '); S.el.querySelectorAll('#lsq button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v===norm)); if(wrong(v)) return; try{ const iv = await GNTCards.previewFor(v); if(id===k) S.el.querySelectorAll('#pv small').forEach((e, i) => { e.textContent = fcIv(iv[i]); }); }catch(e){} }; pv();
  ['#s-ls', '#s-rls', '#s-ret', '#s-max'].forEach(i => { q(i).oninput = () => { msg(''); pv(); }; }); S.el.querySelectorAll('#lsq button').forEach(b => b.onclick = () => { q('#s-ls').value = b.dataset.v; msg(''); pv(); });
  q('#s-save').onclick = () => { const v = get(), w = wrong(v); if(w) return msg(w, 1); GNTCards.setCfg(v); S.close(); toast('Settings saved'); };
  q('#s-reset').onclick = () => { GNTCards.resetSched(); const d = GNTCards.cfg(); q('#s-ls').value = d.ls; q('#s-rls').value = d.rls; q('#s-ret').value = d.ret.toFixed(2); q('#s-max').value = d.max; q('#s-mix').value = d.mix; q('#s-sort').value = d.sort; pv(); msg('Back to the defaults'); };
  q('#s-copy').onclick = async () => { const t = GNTCards.settingsText(); try{ await navigator.clipboard.writeText(t); msg('Copied'); }catch(e){ msg('Couldn’t copy here', 1); } };
}

/* Catch-up: the lectures studied before, whose cards were never reviewed here. FCU: this visit's list, so that a lecture marked "Already reviewed" stays in its place with Undo */
let FCU = null;
async function cardsPast(keep){
  page('cards'); if(!keep) FCU = null;
  if(GNTCards.cfg().pf){ app.innerHTML = '<a class="backl" href="#/cards">'+gi('back', 18)+'Cards</a><h1 class="pt">Catch-up</h1><p class="sub2">Older lectures you studied but never reviewed here</p><section class="card none2">'+tile('review')+'<h2>Catch-up is off</h2><p>Turn it on to go through older lectures you never reviewed here, a few a day.</p><button type="button" class="btn main" id="pon">Turn it on</button></section>'; document.getElementById('pon').onclick = () => { GNTCards.setCfg({ pf: 0 }); cardsPast(); }; return; }
  const get = Promise.all([GNTCards.past(), GNTCards.summary()]); let D = await fcSoon(get), box = null;
  if(!D){ app.innerHTML = fcHead(1, '', '')+'<div id="fcp">'+fcWait+'</div>'; box = document.getElementById('fcp'); try{ D = await get; }catch(e){ if(box.isConnected){ box.innerHTML = fcFail(); document.getElementById('fcre').onclick = () => cardsPast(); } return; } if(!box.isConnected) return; }
  const [P, s] = D, W = P.left, N = W.length, x = W[0], met = P.done >= P.goal, wait = new Map(W.map(l => [l.slug, l]));
  if(!FCU) FCU = { L: W.slice(), gone: new Set(), all: false }; else { FCU.L = FCU.L.map(l => wait.get(l.slug) || l).filter(l => wait.has(l.slug) || FCU.gone.has(l.slug)); W.forEach(l => { if(!FCU.L.some(y => y.slug===l.slug)) FCU.L.push(l); }); }
  const R = FCU.L, cut = R.length > 6 && !FCU.all, days = g => N ? 'Caught up in '+fcMany(Math.ceil(N/g), 'day') : 'All caught up';
  const dots = '<div class="dots" role="img" aria-label="'+P.done+' of '+P.goal+' lectures today">'+Array.from({ length: Math.min(12, Math.max(P.goal, P.done)) }, (_, i) => '<i class="'+(i < P.done ? 'y' : '')+'"></i>').join('')+'<span>'+P.done+' of '+P.goal+' today'+(met ? ', goal reached' : '')+'</span></div>';
  const html = !R.length ? '<div class="pane" id="catch"><div class="grid"><div><section class="card none2">'+tile('check')+'<h2>'+(P.done ? 'All caught up' : 'Nothing is waiting here')+'</h2><p>Lectures you tick as studied wait here until their cards get a first review. After that they come back in Daily.</p><a class="btn main" href="#/lectures">Open My lectures</a></section></div><div><section class="rows">'+fcMidRow()+fcHelpRow()+'</section></div></div></div>'
    : '<div class="pane" id="catch"><div class="grid"><div><section class="card tdy"><div class="k">Catch-up</div><div class="n">'+(N ? '<b>'+N+'</b>lecture'+(N===1 ? '' : 's') : '<b class="t">All caught up</b>')+'</div>'+dots+(x ? fcPile(x.subject)+'<div class="s">'+(x.open ? 'You’re in the middle of ' : 'Next: ')+'<b>'+esc(fcTitle(x))+'</b><br>'+esc(x.subject)+' · '+(x.open ? x.left+' of '+x.n+' cards left' : fcMany(x.left, 'card'))+', about '+Math.max(1, Math.round(x.left/4))+' min</div><a class="btn main" href="#/review/past/'+x.slug+'">'+(x.open ? 'Continue' : met ? 'Do one more' : 'Start')+'</a>' : '')+'</section>'
    + '<div class="sech"><h2>Waiting for a first review</h2></div><p class="hint">After it, a lecture’s cards join Daily and come back right before you’d forget them. Tap any lecture to start with it.</p><section class="rows'+(FCU.all ? ' all' : '')+'">'+R.map((l, i) => { const y = !wait.has(l.slug); return '<div'+(cut && i > 4 ? ' class="ex"' : '')+'><'+(y ? 'span class="pl off"' : 'a class="pl" href="#/review/past/'+l.slug+'"')+'>'+beadL(l.slug, l.lecture, l.subject, 40)+'<span class="tx"><b>'+esc(fcTitle(l))+'</b><small>'+esc(l.subject)+' · '+(y ? 'back in Daily later' : l.open ? l.left+' of '+l.n+' cards left' : fcMany(l.n, 'card'))+'</small></span></'+(y ? 'span' : 'a')+'><button type="button" class="ar'+(y ? ' y' : '')+'" data-ar="'+l.slug+'" aria-label="'+(y ? 'Undo already reviewed: ' : 'Already reviewed: ')+esc(fcTitle(l))+'">'+(y ? 'Undo' : 'Already<br>reviewed')+'</button></div>'; }).join('')+(cut ? '<button type="button" class="more" data-more>Show '+(R.length-5)+' more</button>' : '')+'</section></div>'
    + '<div><section class="card box lims"><h2>My goal</h2><p class="d">It has its own count, so it never uses up Daily’s new cards.</p>'+fcStep('pg', 'Lectures a day', P.goal, 1, 1, 20, days(P.goal))+'</section><section class="rows">'+fcMidRow()+(N > 1 ? fcGo('all', 'check', 'Already reviewed all '+N+'?', 'Their cards come back later, spread out') : '')+'</section><section class="rows">'+fcHelpRow()+'</section></div></div></div>';
  if(box) { app.querySelector('.hd').outerHTML = fcHead(1, s.n || '', N); box.outerHTML = html; } else app.innerHTML = fcHead(1, s.n || '', N)+html;
  fcMidFill(); fcStepWire(app, (b, k) => { b.closest('.lim').querySelector('small').textContent = days(GNTCards.cfg().pg); const d = app.querySelector('.dots'); if(d){ const g = GNTCards.cfg().pg; d.querySelectorAll('i').forEach(i => i.remove()); d.insertAdjacentHTML('afterbegin', Array.from({ length: Math.min(12, Math.max(g, P.done)) }, (_, i) => '<i class="'+(i < P.done ? 'y' : '')+'"></i>').join('')); d.setAttribute('aria-label', P.done+' of '+g+' lectures today'); d.querySelector('span').textContent = P.done+' of '+g+' today'+(P.done >= g ? ', goal reached' : ''); } });
  const m = app.querySelector('[data-more]'); if(m) m.onclick = () => { FCU.all = true; m.parentNode.classList.add('all'); };
  app.querySelector('[data-do=help]').onclick = fcHelp;
  const redo = async slug => { const y = scrollY; await cardsPast(true); window.scrollTo({ top: y, behavior: 'instant' }); const b = slug && app.querySelector('[data-ar="'+slug+'"]'); if(b) b.focus({ preventScroll: true }); };
  app.querySelectorAll('[data-ar]').forEach(b => b.onclick = async () => { const k = b.dataset.ar; b.disabled = true;
    try{ if(FCU.gone.has(k)){ await GNTCards.easyUndo([k]); FCU.gone.delete(k); toastOff(); } else { const p = await GNTCards.easyPlan([k]); GNTCards.easyDo(p); FCU.gone.add(k); toast('Its cards come back '+fcWhen(p)); } await redo(k); }catch(e){ b.disabled = false; toast('This didn’t work. Check your connection and try again'); } });
  const a = app.querySelector('[data-do=all]'); if(a) a.onclick = async () => { const S = W.map(l => l.slug); if(!await alreadyReviewed(S, 'all '+N+' lectures')) return; S.forEach(k => FCU.gone.add(k)); await redo(); toast(N+' lectures: back in Daily later', async () => { await GNTCards.easyUndo(S); S.forEach(k => FCU && FCU.gone.delete(k)); if(/\/cards\/past$/.test(location.hash)) redo(); }); };
}

/* ---- one card on a study screen: used by the review and by "Go through them" ---- */
const fcFace = (c, shown, how, tag) => { const s = c.subj, l = String(c.lec||'').split(' ')[0];
  return '<article class="fc '+(shown ? 'as ' : 'qs ')+how+'"'+(shown ? '' : ' style="--h:'+hueS(s)+'" data-r="show"')+'>'+(shown ? '' : '<span class="big1" aria-hidden="true">'+gi(iconS(s), 250)+'</span>')+'<div class="tg"><span class="sb">'+bead(s, 26)+esc(s)+' · '+esc(l)+'</span>'+(c.g ? '<span class="chip gift">'+gi('gift', 16)+'Gift</span>' : '')+(tag ? '<span class="chip new">'+tag+'</span>' : '')+'</div><div class="mid"><div class="fr">'+fcFront(c.f)+'</div>'+(shown ? '<div class="an">'+fcBack(c)+'</div>' : '')+'</div>'
    + (shown && window.GNTX && GNTX.canPeek && GNTX.canPeek(c) ? '<button type="button" class="note" id="peekb" data-r="notes">'+gi('notes', 20)+'See it in the notes'+gi('up', 18)+'</button>' : '')+'</article>'; };
const fcKeys = A => '<div class="keys" aria-hidden="true">'+A.map(([k, t]) => '<span>'+[].concat(k).map(x => '<kbd>'+x+'</kbd>').join('to ')+t+'</span>').join('')+'</div>';
const fcCells = m => { const one = m.length > 40, n = k => m.filter(x => x.k===k).length;   // up to 40 cards: a mark for each; more: how many of each kind
  return '<div class="cells'+(one ? ' one' : '')+'" aria-hidden="true">'+(one ? ['ok', 'w', 'no', ''].map(k => [k, n(k)]).filter(p => p[1]).map(p => '<i class="'+p[0]+'" style="--n:'+p[1]+'"></i>').join('') : m.map(x => '<i class="'+x.k+(x.now ? ' now' : '')+'"></i>').join(''))+'</div>'; };
function fcToAnswer(){   // a long card: bring the answer into view, never past its own beginning
  const a = app.querySelector('.fc .an'), f = app.querySelector('.foot2'), t = app.querySelector('.study'); if(!a || !f || !t) return; const r = a.getBoundingClientRect(), low = f.getBoundingClientRect().top; if(r.bottom > low - 12) window.scrollTo({ top: window.scrollY+Math.max(0, Math.min(r.bottom - low + 16, r.top - t.offsetHeight - 70)), behavior: 'instant' }); }
const fcStage = (href, name, hue) => { page('review', { study: true, hue }); app.innerHTML = '<header class="study"><div class="in"><a class="bk" href="'+href+'" aria-label="Back to '+name+'">'+gi('back', 24)+'</a><div class="tx"></div><div class="rt"></div></div><div class="cells"></div></header><div class="rv" id="rv"><div class="stage" id="stage"><p class="wait" role="status">Getting the cards…</p></div></div><div class="foot2" hidden><div id="cdock"></div></div><div class="srs" role="status" id="fsay"></div>'; return document.getElementById('rv'); };
const fcNo = (t, href, b) => { const s = document.getElementById('stage'); if(s) s.innerHTML = '<section class="card none2">'+tile('cards')+'<h2>'+t+'</h2><p>'+(href ? '' : 'Everything you’ve done is saved. Check your connection and try again.')+'</p>'+(href ? '<a class="btn main" href="'+href+'">'+b+'</a>' : '<button type="button" class="btn main" onclick="route()">Try again</button>')+'</section>'; };
const fcBusy = () => document.querySelector('.gx-peek,.gx-sv,.sheet.in,.view,dialog[open]');   // something is open over the card: its keys rest
function fcTurn(go){ const f = app.querySelector('.fc'); if(still() || !f) return go(); f.classList.remove('come', 'bk-in'); f.classList.add('turn-a'); setTimeout(go, 100); }

async function reviewRun(pastS){
  const from = [...TRAIL].slice(0, -1).pop(), root = fcStage(pastS ? '#/cards/past' : FROM==='cards' ? '#/cards' : '#/', pastS ? 'Catch-up' : FROM==='cards' ? 'Cards' : 'Home'), $i = i => document.getElementById(i), home = !pastS && from==='';
  if(!pastS && !GNTCards.added().length){ location.replace('#/review/help'); return; }
  let q; try{ if(pastS){ const cs = await GNTCards.pastCards(pastS); if(!cs.length){ location.replace('#/cards/past'); return; } q = { learn: [], ordered: cs }; } else q = await GNTCards.queue(); await GNTCards.fsrs(); }catch(e){ if(root.isConnected) fcNo('Couldn’t load your cards'); return; }
  if(!root.isConnected) return;
  const T = pastS ? q.ordered[0] : null, TT = T ? esc(T.subj)+' '+esc(T.lec.split(' ')[0]) : 'Today’s review', NAMES = ['', 'Forgot', 'Hard', 'Good', 'Easy'];
  // a card you're still learning comes back when its time is up (10 min means 10 min), never early by itself;
  // when only those are left, the end screen offers to do them now anyway
  let early = false, shownAt = 0, cur = null, open = false, busy = false; const S1 = GNTCards.states(), t0 = Date.now(), pending = [], hist = [], said = [];
  const queue = q.learn.filter(c => S1[c.id].due <= t0).concat(q.ordered);
  q.learn.forEach(c => { if(S1[c.id].due > t0) pending.push({ c, due: S1[c.id].due }); });
  const ids = queue.map(c => c.id).concat(pending.map(p => p.c.id)); let mark = {};
  const pick = () => {
    const now = Date.now(); pending.sort((a,b)=>a.due-b.due);
    if(pending.length && pending[0].due <= now) return { c: pending.shift().c, from: 'p' };
    if(queue.length) return { c: queue.shift(), from: 'q' };
    if(pending.length && early) return { c: pending.shift().c, from: 'p' };
    return null;
  };
  const putBack = x => { if(!x) return; if(x.from === 'q') queue.unshift(x.c); else pending.push({ c: x.c, due: 0 }); };
  const bar = () => {
    app.querySelector('.study .tx').innerHTML = '<b>'+TT+'</b>'+(T ? '<span>Catch-up, first review</span>' : '');
    app.querySelector('.study .rt').innerHTML = (hist.length ? '<button type="button" class="undo" id="undob" aria-label="Undo '+(NAMES[hist[hist.length-1].g] || 'Hide')+'">'+gi('undo', 19)+'<span>Undo</span></button>' : '')+(cur ? '<span>'+(queue.length+pending.length+1)+' left</span>' : '');
    app.querySelector('.study .cells').outerHTML = fcCells(ids.map(i => ({ k: mark[i] || '', now: cur && cur.c.id===i })));
    const u = $i('undob'); if(u) u.onclick = doUndo;
  };
  const row = (href, ic, b, s) => '<'+(href ? 'a href="'+href+'"' : 'div')+'>'+ic+'<span class="tx"><b>'+b+'</b><small>'+s+'</small></span>'+(href ? gi('next', 19) : '')+'</'+(href ? 'a' : 'div')+'>';
  const finish = async () => {
    const [P, t] = await Promise.all([T ? GNTCards.past() : null, T ? GNTCards.summary().catch(() => ({ n: 0 })) : GNTCards.tomorrow().catch(() => 0)]); if(!root.isConnected || cur) return;
    const n = new Set(said.map(x => x[0])).size, forgot = new Set(said.filter(x => x[1]===1).map(x => x[0])).size, w = pending.length, nx = T && P.left.find(l => l.slug!==pastS), met = T && P.done >= P.goal;
    pending.sort((a,b)=>a.due-b.due); const mins = w ? Math.max(1, Math.round((pending[0].due - Date.now())/60e3)) : 0;
    const learn = w ? row('', tile('clock'), w+(w===1 ? ' card you’re still learning' : ' cards you’re still learning'), T ? 'Back in today’s review in about '+mins+' min' : (w===1 ? 'Comes' : 'Come')+' back in about '+mins+' min') : '';
    const td = T ? row('#/review', tile('review'), 'Today’s review', t.n ? fcMany(t.n, 'card') : 'All done') : '', name = T ? esc(fcTitle({ lecture: T.lec })) : '';
    $i('stage').innerHTML = '<div class="fin come"><section class="card tdy">'+(n ? fcRing(Math.round(100*(n-forgot)/n), '<span>'+(n-forgot)+'<small>of '+n+'</small></span>', 'go') : '')+'<div class="k">'+(T ? 'Catch-up · '+P.done+' of '+P.goal+' today' : 'Today’s review')+'</div><h1 class="n"><b'+(T ? ' class="lg"' : '')+'>'+(T ? name+' is in Daily now' : w ? 'Done for now' : 'All done')+'</b></h1><div class="s">'+(T ? 'Its cards come back when they’re due.' : (n ? 'You went through '+fcMany(n, 'card')+'.<br>' : '')+(t ? 'Tomorrow: about '+fcMany(t, 'card')+'.' : 'None are due tomorrow.'))+'</div>'+(n ? '<div class="sum"><span>'+gi('check', 18)+(n-forgot)+' remembered</span>'+(forgot ? '<span>'+gi('again', 18)+forgot+' forgotten</span>' : '')+'</div>' : '')+'</section><section class="rows" id="frows"'+(learn || td ? '' : ' hidden')+'>'+learn+td+'</section></div>';
    const yours = m => '<a class="btn'+m+'" href="#/cards'+(T ? '/past' : '')+'">'+(T ? 'Back to Catch-up' : 'Your cards')+'</a>', back = m => '<a class="btn'+m+'" href="#/">Back home</a>';
    $i('cdock').innerHTML = T ? yours(nx ? '' : ' main')+(nx ? '<a class="btn main tight" href="#/review/past/'+nx.slug+'">'+(met ? 'One more' : 'Next lecture')+'</a>' : '') : w ? (home ? back('') : yours(''))+'<button type="button" class="btn main" id="nowb">Do '+(w===1 ? 'it' : 'the '+w)+' now</button>' : home ? yours('')+back(' main') : back('')+yours(' main');
    app.querySelector('.foot2').hidden = false; bar(); window.scrollTo({ top: 0, behavior: 'instant' });
    const nb = $i('nowb'); if(nb) nb.onclick = () => { early = true; next(); };
    if(!T) GNTCards.past().then(P => { const l = P.left[0], r = $i('frows'); if(!l || !r || cur) return; r.insertAdjacentHTML('beforeend', row('#/review/past/'+l.slug, beadL(l.slug, l.lecture, l.subject, 46), (l.open ? 'Go on with ' : 'Catch up: ')+esc(fcTitle(l)), P.done+' of '+P.goal+' older lectures today')); r.hidden = false; }).catch(() => {});
  };
  const doUndo = () => {
    const h = hist.pop(); if(!h) return; toastOff();
    GNTCards.undo(h.token); if(h.g) said.pop(); mark = h.mark;
    if(h.pend){ const k = pending.indexOf(h.pend); if(k >= 0) pending.splice(k, 1); }
    putBack(cur); cur = h.x; draw(false, 'bk-in'); $i('fsay').textContent = 'Undone.';
  };
  const next = () => { cur = pick(); if(!cur) return finish(); draw(false, 'come'); };
  const push = rec => { hist.push(rec); if(hist.length > 50) hist.shift(); };
  const show = () => { if(open || busy || !cur) return; busy = true; fcTurn(() => { busy = false; if(root.isConnected) draw(true, 'turn-b'); }); };
  const draw = async (shown, how) => {
    const x = cur, c = x.c, isNew = !GNTCards.states()[c.id]; let iv = ['','','','']; open = shown;
    if(shown){ try{ iv = await GNTCards.preview(c); }catch(e){} if(cur!==x || !open || !root.isConnected) return; }
    $i('stage').innerHTML = fcFace(c, shown, how, isNew ? 'New' : '')+'<div class="slot">'+(shown ? '<button type="button" class="hidec" id="hideb">'+gi('hide', 18)+'Hide, I know this</button>' : '')+'</div>'
      + fcKeys((shown ? [['Space', 'Good'], [['1', '4'], 'rate']].concat($i('peekb') || (window.GNTX && GNTX.canPeek && GNTX.canPeek(c)) ? [['N', 'notes']] : []) : [['Space', 'show answer']]).concat(hist.length ? [['Ctrl Z', 'undo']] : []));
    $i('cdock').innerHTML = shown ? '<div class="gr" role="group" aria-label="How did it go?">'+[1,2,3,4].map(g => '<button type="button" class="g'+g+'" data-g="'+g+'">'+NAMES[g]+'<small>'+fcIv(iv[g-1])+'</small></button>').join('')+'</div>' : '<button type="button" class="btn main show" id="showb">Show answer</button>';
    app.querySelector('.foot2').hidden = false; bar(); window.scrollTo({ top: 0, behavior: 'instant' });
    if(!shown){ $i('showb').onclick = show; app.querySelector('.fc').onclick = show; return; }
    app.querySelectorAll('.gr button').forEach(b => b.onclick = async () => {
      if(Date.now() - shownAt < 350) return;   // a double tap on Show answer must not rate the card
      app.querySelectorAll('.gr button').forEach(y => y.disabled = true); toastOff();
      const g = +b.dataset.g, r = await GNTCards.rate(c, g, !!pastS), soon = r.st.due - Date.now() < 30*60e3, rec = { x, token: r.undo, pend: null, g, mark };
      if(soon){ rec.pend = { c, due: r.st.due }; pending.push(rec.pend); }
      mark = Object.assign({}, mark, { [c.id]: g===1 ? 'no' : soon ? 'w' : 'ok' }); said.push([c.id, g]); push(rec);
      next();
    });
    const pk = $i('peekb'); if(pk) pk.onclick = () => GNTX.peek(c);   // the notes this card was made from, over the review
    $i('hideb').onclick = async () => { if(Date.now() - shownAt < 350) return; $i('hideb').disabled = true; const token = await GNTCards.hideNow(c, !!pastS); push({ x, token, pend: null, g: 0, mark }); mark = Object.assign({}, mark, { [c.id]: 'ok' }); next(); toast('Hidden. You can bring it back on Cards, under Daily limits', () => root.isConnected ? doUndo() : GNTCards.undo(token)); };
    shownAt = Date.now(); $i('fsay').textContent = c.b; fcToAnswer();
  };
  // Anki's keys: Space shows the answer, then Space = Good; 1-4 = Forgot, Hard, Good, Easy; Ctrl/Cmd+Z = undo
  const onKey = e => {
    if (!root.isConnected){ document.removeEventListener('keydown', onKey); return; }
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.altKey || fcBusy()) return;
    const k = e.key.toLowerCase(), click = el => { if(el && !el.disabled){ e.preventDefault(); el.click(); } };
    if ((e.ctrlKey || e.metaKey) && k === 'z') return click($i('undob'));
    if (e.ctrlKey || e.metaKey) return;
    if (k === 'n') return click($i('peekb'));
    if ((k === ' ' || k === 'enter') && e.target.closest && e.target.closest('button,a,summary')) return;   // on a button, these keys press that button
    if (k === ' ' || k === 'enter') return click($i('showb') || app.querySelector('.gr button[data-g="3"]'));
    if (/^[1-4]$/.test(k)) return click(app.querySelector('.gr button[data-g="'+k+'"]'));
  };
  document.addEventListener('keydown', onKey);
  next();
}

/* One lecture's cards, one at a time, any time: practice only, the daily review's dates don't change.
   A card you didn't know comes back at the end until you know it. sessionStorage gnt_cr_<slug>: where you are, for this visit. */
async function cardsRun(slug){
  const mid = slug==='midterm', L = await lectures().catch(() => []), me = L.find(l => l.slug===slug), out = mid ? (GNTCards.cfg().pf ? '#/cards' : '#/cards/past') : '#/'+slug+'/cards';
  const root = fcStage(out, mid ? 'Cards' : 'its cards', mid || !me ? '' : hueS(me.subject)), K = 'gnt_cr_'+slug, $i = i => document.getElementById(i); let d;
  try{ d = mid ? await GNTMore.midSet() : await GNTCards.load(slug); }catch(e){ if(root.isConnected) fcNo('Couldn’t load the cards'); return; }
  let cards = d.cards.slice(); for(const c of (d.cover || [])){ try{ const w = new Set(c.ids); cards = cards.concat((await GNTCards.load(c.s)).cards.filter(x=>w.has(x.id))); }catch(e){} }
  if(!root.isConnected) return; if(!cards.length) return fcNo('No cards here yet', out, 'Go back');
  const by = {}; cards.forEach(c => by[c.id] = c); const fresh = ids => ({ all: ids, q: ids.slice(), miss: [] });
  let s = null, prev = [], open = false, busy = false, shownAt = 0; try{ s = JSON.parse(sessionStorage.getItem(K)); }catch(e){}
  if(mid && s && s.c && s.q && s.q.length){ cards = s.c; cards.forEach(c => by[c.id] = c); }   // a set of the midterm cards goes on where it was
  if(!s || !s.q || !s.q.length || s.all.some(i => !by[i])) s = fresh(cards.map(c => c.id)); if(mid) s.c = cards;
  const keep = () => { try{ sessionStorage.setItem(K, JSON.stringify(s)); }catch(e){} }, copy = () => ({ all: s.all, q: s.q.slice(), miss: s.miss.slice(), ...(mid ? { c: s.c } : {}) });
  const undo = () => { const p = prev.pop(); if(!p) return; s = p; keep(); draw(false, 'bk-in'); $i('fsay').textContent = 'Undone.'; };
  const top = t => { const k = i => s.q.includes(i) ? s.miss.includes(i) ? 'no' : '' : s.miss.includes(i) ? 'w' : 'ok';
    app.querySelector('.study .tx').innerHTML = '<b>'+(mid ? 'Midterm cards' : esc(fcTitle(d)))+'</b><span>Practice only</span>';
    app.querySelector('.study .rt').innerHTML = (prev.length ? '<button type="button" class="undo" id="undob">'+gi('undo', 19)+'<span>Undo</span></button>' : '')+'<span>'+t+'</span>';
    app.querySelector('.study .cells').outerHTML = fcCells(s.all.map(i => ({ k: k(i), now: i===s.q[0] }))); const u = $i('undob'); if(u) u.onclick = undo; };
  const end = () => {
    try{ sessionStorage.removeItem(K); }catch(e){} const n = s.all.length, m = s.miss.length, add = !mid && !d.cover && !GNTCards.isAdded(slug); top('Done');
    $i('stage').innerHTML = '<div class="fin come"><section class="card tdy">'+fcRing(Math.round(100*(n-m)/n), '<span>'+(n-m)+'<small>of '+n+'</small></span>', 'go')+'<div class="k">Practice</div><h1 class="n"><b class="lg">'+(m ? 'You knew '+(n-m)+' of '+n+' first time' : n===1 ? 'You knew it' : 'You knew all '+n)+'</b></h1><div class="s">Your daily review hasn’t changed.</div></section>'
      + (add ? '<section class="rows"><button type="button" id="cra">'+tile('review')+'<span class="tx"><b>Add them to my review</b><small>A few come back each day, right before you’d forget them</small></span>'+gi('plus', 19)+'</button></section>' : '')+'</div>';
    $i('cdock').innerHTML = (mid ? '<button type="button" class="btn'+(m ? '' : ' main')+'" id="crx">Next set</button>' : '<a class="btn'+(m ? '' : ' main')+'" href="#/'+slug+'">Back to the lecture</a>')+(m ? '<button type="button" class="btn main tight" id="crm">Go over the '+m+' missed</button>' : '');
    app.querySelector('.foot2').hidden = false; window.scrollTo({ top: 0, behavior: 'instant' });
    if(mid) $i('crx').onclick = () => cardsRun('midterm');
    if(m) $i('crm').onclick = () => { s = Object.assign(fresh(s.miss.slice()), mid ? { c: cards } : {}); prev = []; keep(); draw(false, 'come'); };
    if(add) $i('cra').onclick = () => { GNTCards.setAdded(slug, true); $i('cra').closest('.rows').remove(); toast('Its '+cards.length+' cards are in your review', () => { GNTCards.setAdded(slug, false); if(root.isConnected && !s.q.length) end(); }); };
  };
  const show = () => { if(open || busy || !s.q.length) return; busy = true; fcTurn(() => { busy = false; if(root.isConnected) draw(true, 'turn-b'); }); };
  const draw = (shown, how) => {
    if(!s.q.length) return end(); const c = by[s.q[0]], again = s.miss.includes(c.id); open = shown;
    $i('stage').innerHTML = fcFace(c, shown, how, again ? 'Once more' : '')+'<div class="slot"></div>'+fcKeys(shown ? [['Space', 'knew it'], ['1', 'didn’t know'], ['2', 'knew it']] : [['Space', 'show answer']]);
    $i('cdock').innerHTML = shown ? '<div class="gr g2x" role="group" aria-label="Did you know it?"><button type="button" class="g1" id="crn">Didn’t know</button><button type="button" class="g3" id="cry">Knew it</button></div>' : '<button type="button" class="btn main show" id="showb">Show answer</button>';
    app.querySelector('.foot2').hidden = false; top(s.q.length+' left'); window.scrollTo({ top: 0, behavior: 'instant' });
    if(!shown){ $i('showb').onclick = show; app.querySelector('.fc').onclick = show; return; }
    const pk = $i('peekb'); if(pk) pk.onclick = () => GNTX.peek(c);
    shownAt = Date.now(); $i('fsay').textContent = c.b; fcToAnswer();
    const go = ok => { if(Date.now() - shownAt < 350) return; prev.push(copy()); if(prev.length > 50) prev.shift(); if(mid && !again) GNTMore.midSeen(c.id); s.q.shift(); if(!ok){ s.q.push(c.id); if(!again) s.miss.push(c.id); } keep(); draw(false, 'come'); };
    $i('crn').onclick = () => go(false); $i('cry').onclick = () => go(true);
  };
  const onKey = e => { if(!root.isConnected){ document.removeEventListener('keydown', onKey); return; } if(e.altKey || fcBusy()) return;
    const k = e.key.toLowerCase(); if((e.ctrlKey || e.metaKey) && k==='z'){ if(prev.length){ e.preventDefault(); undo(); } return; } if(e.ctrlKey || e.metaKey) return;
    if((k===' ' || k==='enter') && e.target.closest && e.target.closest('button,a')) return;
    const el = k===' ' || k==='enter' ? $i('showb') || $i('cry') : k==='1' ? $i('crn') : k==='2' ? $i('cry') : k==='n' ? $i('peekb') : null; if(el){ e.preventDefault(); el.click(); } };
  document.addEventListener('keydown', onKey); draw(false, 'come');
}

/* ---- the cards of one lecture: where they stand, all of them to read, and everything you can do with them ---- */
let fcCover = false;   // Hide the answers: stays as it was while you look through the lectures
async function cardsPage(slug){
  const L = await lectures(), me = L.find(l => l.slug===slug); let d;
  try{ d = await GNTCards.load(slug); }catch(e){ if(me && me.fc) throw e;
    page('deck', me ? { hue: hueS(me.subject), icon: iconS(me.subject) } : {}); app.innerHTML = '<a class="backl" href="#/'+slug+'">'+gi('back', 18)+'The lecture</a><h1 class="pt">Flashcards</h1><section class="card none2" style="margin-top:14px">'+tile('cards')+'<h2>No flashcards yet</h2><p>This lecture has none for now.</p><a class="btn main" href="#/'+slug+'">Back to the lecture</a></section>'; return; }
  const s = d.subject, rev = d.cover, cov = []; let ex = [];
  if(rev){ const D = await Promise.all(rev.map(c => GNTCards.load(c.s).catch(() => null))); rev.forEach((c, i) => { const l = L.find(x => x.slug===c.s); if(!l || !D[i]) return; const w = new Set(c.ids), cs = D[i].cards.filter(x => w.has(x.id)); if(cs.length) cov.push({ l, cs }); }); ex = rev.map(c => c.s).filter(k => L.some(l => l.slug===k)); }
  const own = d.cards.length, linked = cov.reduce((a, g) => a+g.cs.length, 0), all = [slug].concat(ex), inf = await GNTCards.lectureInfo(slug), no = lecNo(d.lecture);
  const item = c => '<li class="c"><div class="q">'+fcFront(c.f)+(c.g ? '<span class="chip gift">'+gi('gift', 14)+'Gift</span>' : '')+'</div><div class="b"><span>'+fcBack(c)+'</span></div></li>', list = A => '<ul class="ls">'+A.map(item).join('')+'</ul>';
  const allIn = () => all.every(k => GNTCards.isAdded(k)), left = () => all.filter(k => k!==slug && !GNTCards.isAdded(k)).length;
  const top = i => { const on = i.added, past = GNTCards.inPast(slug), ea = GNTCards.easyAt(slug);
    return (rev ? '<div class="st">'+(own+linked)+' cards</div><p class="d">This revision goes over <b>'+fcMany(linked, 'card')+'</b> of its lectures'+(own ? ' and adds <b>'+(own===1 ? 'one new card' : own+' new ones')+'</b>' : '')+'. A wrong answer in its questions brings that card back sooner.</p>'
      : '<div class="st">'+(on ? i.learned+' of '+i.total+' learned'+(i.toCome ? '<span>'+(past ? i.toCome+' left in Catch-up' : i.toCome+' still to come')+'</span>' : '') : i.total+' cards<span>Not in your review yet</span>')+(i.hidden ? '<span>'+i.hidden+' hidden</span>' : '')+'</div>'+(on ? '<span class="bar"><i style="width:'+Math.round(1000*i.learned/Math.max(1, i.total))/10+'%"></i></span>' : '')+(on && ea ? '<p class="d">You marked it as already reviewed on '+dShort(ea)+'. <button type="button" class="un0" data-do="uneasy">Undo</button></p>' : ''))
      + '<a class="btn main" href="#/'+slug+'/cards/go">Go through them</a>'
      + (rev ? allIn() ? '<p class="allin">'+gi('check', 18)+'All in your review</p>' : '<button type="button" class="btn" data-do="add">'+(left() ? 'Add these lectures to my review' : 'Add the new cards to my review')+'</button>' : past ? '<a class="btn" href="#/review/past/'+slug+'">Continue its first review</a>' : !on ? '<button type="button" class="btn" data-do="add">Add to my review</button>' : '')
      + (rev && !own ? '' : '<button type="button" class="opn" data-do="opts">'+gi('settings', 19)+'Card options'+gi('next', 17)+'</button>'); };
  page('deck', { hue: hueS(s), icon: iconS(s) });
  app.innerHTML = '<a class="backl" href="#/'+slug+'">'+gi('back', 18)+'The lecture</a><div class="lt" style="--h:'+hueS(s)+'">'+beadL(slug, '', s, 48)+'<div><h1 class="pt">Flashcards</h1><p><em>'+esc(s)+(no[0] ? ' '+esc(no[0]) : '')+'</em> '+esc(no[1])+'</p></div></div>'
    + '<div class="lay" style="--h:'+hueS(s)+'"><section class="card top2" id="dtop">'+top(inf)+'</section><section><div class="lh2"><h2>All the cards</h2><button type="button" class="cov" role="switch" aria-checked="'+fcCover+'">Hide the answers<span class="sw"></span></button></div><div id="dls" class="'+(fcCover ? 'hid' : '')+'" data-fhw>'
    + (rev ? (own ? '<div class="gh2 g0">'+bead(s, 26)+'<h3>New in this revision</h3><span>'+own+'</span></div>'+list(d.cards) : '')+cov.map((g, i) => { const n = lecNo(g.l.lecture); return '<div class="gh2'+(!own && !i ? ' g0' : '')+'">'+bead(g.l.subject, 26)+'<h3><a href="#/'+g.l.slug+'">'+esc((n[0]+' '+n[1]).trim())+'</a></h3><span>'+g.cs.length+'</span></div>'+list(g.cs); }).join('') : list(d.cards))+'</div></section></div>';
  const box = document.getElementById('dls'), dt = document.getElementById('dtop'), cards = [...box.querySelectorAll('.b')];
  const tabs = () => cards.forEach(b => { if(fcCover){ b.tabIndex = 0; b.setAttribute('role', 'button'); b.setAttribute('aria-expanded', b.classList.contains('on')); b.setAttribute('aria-label', 'Show or hide the answer'); } else ['tabindex', 'role', 'aria-expanded', 'aria-label'].forEach(a => b.removeAttribute(a)); }); tabs();
  app.querySelector('.cov').onclick = e => { fcCover = !fcCover; e.currentTarget.setAttribute('aria-checked', fcCover); box.classList.toggle('hid', fcCover); cards.forEach(b => b.classList.remove('on')); tabs(); };
  const flip = b => { b.classList.toggle('on'); b.setAttribute('aria-expanded', b.classList.contains('on')); };
  box.addEventListener('click', e => { const b = e.target.closest('.b'); if(b && fcCover) flip(b); });
  box.addEventListener('keydown', e => { const b = e.target.closest('.b'); if(b && fcCover && (e.key==='Enter' || e.key===' ')){ e.preventDefault(); flip(b); } });
  const again = async () => { const i = await GNTCards.lectureInfo(slug); if(dt.isConnected) dt.innerHTML = top(i); };
  const setIn = async (ks, v) => { ks.forEach(k => GNTCards.setAdded(k, v)); await again(); };
  const saved = k => { const v = (ls('gntp_fc_add', {}) || {})[k]; return v ? Object.assign({}, v) : null; }, put = async (k, v) => { const m = ls('gntp_fc_add', {}) || {}; m[k] = Object.assign({}, v || { on: 0 }, { at: Date.now() }); lsSet('gntp_fc_add', m); await again(); };
  const O = {
    async in(){ const ks = (rev ? all : [slug]).filter(k => !GNTCards.isAdded(k)); await setIn(ks, true); toast(rev ? (ks.length===1 && ks[0]===slug ? 'The new cards are in your review' : 'All of it is in your review') : 'Its '+own+' cards are in your review', () => setIn(ks, false)); },
    async out(){ const was = saved(slug); await setIn([slug], false); toast('Taken out of your review', () => put(slug, was)); },   // what was learned is kept; Undo also brings a half-done Catch-up back
    async easy(){ if(await alreadyReviewed([slug], 'this lecture')) await again(); },
    async anki(){ GNTCards.anki(d); toast('Saved as a file. In Anki: File, then Import'); } };
  const opts = async () => { const i = await GNTCards.lectureInfo(slug), r = (k, ic, b, t) => '<button type="button" data-o="'+k+'">'+tile(ic)+'<span class="tx"><b>'+b+'</b><small>'+t+'</small></span></button>';
    const S = sheet('Card options', '<section class="rows">'+(i.added ? r('out', 'close', rev ? 'Take the new cards out' : 'Take out of my review', 'What you’ve learned is kept, so you can go on later') : r('in', 'plus', rev && !left() ? 'Add the new cards to my review' : 'Add to my review', 'A few new cards come in each day'))+(!rev && i.toCome ? r('easy', 'check', 'Already reviewed somewhere else', 'In Anki, for example. Its cards come back later') : '')+r('anki', 'download', 'Download for Anki', rev ? 'The '+fcMany(own, 'new card')+' as a file' : fcMany(own, 'card')+' as a file')+'</section>');
    S.el.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { S.close(); O[b.dataset.o](); }); };
  dt.addEventListener('click', async e => { const b = e.target.closest('[data-do]'); if(!b) return; const k = b.dataset.do; if(k==='opts') opts(); else if(k==='add') O.in(); else if(k==='uneasy'){ await GNTCards.easyUndo([slug]); again(); } });
}
