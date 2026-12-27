/* GNT Prep: the 445 teamwork files, "Explain with Claude", the midterm lectures' flashcards together, people’s own checklists, and
   highlighting in the notes. Loaded after index.html's helpers are defined; everything here only adds, nothing changes what is saved. */
window.GNTMore = (function () {
  const E = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rd = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } };
  const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const pl = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  const user = () => window.GNTSync && GNTSync.user();
  const css = `
  .lx{margin:12px 0 0}.lx b{font-size:16px}
  .bun{display:flex;flex-direction:column;gap:6px;min-width:0}.bun .tile{flex:1}.bun .twb{display:flex;align-items:center;gap:8px;min-height:46px;padding:0 12px;border-radius:14px;background:var(--surface-2);border:1px solid var(--border);box-shadow:var(--shadow);color:var(--text-primary);font-weight:750;font-size:14px;text-decoration:none;white-space:nowrap}.bun .twb .tb{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}.bun .twb .cv{color:var(--text-secondary);font-size:18px}
  .covs{margin-top:14px;padding-top:14px;border-top:1px solid var(--border)}.covs:first-of-type{margin-top:4px;padding-top:0;border:0}.covs .ch1{display:flex;align-items:baseline;gap:8px;font-weight:800;font-size:16px}.covs .ch1 span{margin-left:auto;font-weight:600;font-size:13px;color:var(--text-secondary);white-space:nowrap}
  .cov .cr1{display:flex;justify-content:space-between;gap:10px;font-size:15px;margin-top:12px}.cov .cr1:first-child{margin-top:0}.cov .cr1 span{color:var(--text-secondary);white-space:nowrap}.cov .cr1 span b{color:var(--text-primary)}.cov .seenbar{margin:6px 0 0}.cov .seenbar.g i{background:linear-gradient(90deg,#F59E0B,#EA580C)}.cov .muted{margin-top:10px}.cov .sover{margin-top:10px;width:auto;min-height:36px;padding:4px 14px;border-radius:99px;font-size:13.5px;color:var(--accent);background:none;border:1px solid var(--border)}
  mark.hl{color:inherit;border-radius:3px;padding:1px 0;cursor:pointer;-webkit-box-decoration-break:clone;box-decoration-break:clone;background:var(--hl)}
  .hl-y{--hl:#FFE45C99}.hl-g{--hl:#7CE8A599}.hl-b{--hl:#8CCBFF99}.hl-p{--hl:#FFA6CF99}
  @media (prefers-color-scheme:dark){.hl-y{--hl:#A1810099}.hl-g{--hl:#15803D99}.hl-b{--hl:#1D5FA899}.hl-p{--hl:#A8326999}}
  .rth-light .hl-y,.rth-paper .hl-y{--hl:#FFE45C99}
  mark.hl.on{box-shadow:0 2.5px 0 var(--brand)}
  .hlbar{position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:30;display:flex;align-items:center;gap:0;padding:2px 6px;border-radius:99px;background:#14312D;color:#EAF6F3;box-shadow:0 8px 24px -8px rgba(0,0,0,.5);animation:hlin .14s ease-out}.hlbar[data-at]{position:absolute;bottom:auto;transform:none;animation-name:hlat}@keyframes hlat{from{opacity:0;transform:translateY(5px)}}
  @keyframes hlin{from{opacity:0;transform:translate(-50%,8px)}}
  .hlbar button{border:0;background:none;min-height:44px;min-width:44px;padding:0;border-radius:99px;display:grid;place-items:center;color:#fff;font-size:14px;font-weight:700}.hlbar button i{width:26px;height:26px;border-radius:50%;border:0}.hlbar button.on i{border-color:transparent;box-shadow:0 0 0 2.5px #14312D,0 0 0 4.5px #EAF6F3}.hlbar .rm{padding:0 14px 0 10px}
  .hlbar .y i{background:#F2C200}.hlbar .g i{background:#3CCB7F}.hlbar .b i{background:#5BA7F7}.hlbar .p i{background:#F06CB0}
  .hll{border-left:4px solid var(--c)!important}
  @media (prefers-reduced-motion:reduce){.hlbar{animation:none}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------------------------------------------------------------- 445 teamwork */
  let TW = null; const teamwork = () => TW || (TW = fetch('teamwork.json').then(r => { if (!r.ok) throw 0; return r.json(); }).catch(e => { TW = null; throw e; }));
  const drive = id => 'https://drive.google.com/file/d/' + encodeURIComponent(id);
  const short = l => l.lecture.replace(/^(?:Rev\.\d+ )?L\.\d+(?:\s*&\s*L\.\d+)?\s*/, '');
  // every file with its cover, by subject; how far each was read comes from gntp_hl_tw-pos (read45.js)
  const twFiles = (T, L) => { const o = []; L.forEach(l => { const f = T.by[l.slug]; if (f && !/-rev\d|revision/.test(l.slug)) o.push({ s: l.subject, k: l.slug, t: short(l), f: f.map(x => [x[2], x[3]]) }); }); T.extra.forEach(([s, , t, k, n]) => o.push({ s, k, t, f: [[k, n]] })); return o.map((x, i) => [x, i]).sort((a, b) => a[0].s.localeCompare(b[0].s) || a[1] - b[1]).map(x => x[0]); };
  // A file whose lecture came to the site later (T.extra) finds it by subject and title, through the lecture list, so nobody has to link it by hand:
  // by {lecture: file}, own {file: lecture}, row {row of My lectures: file}. The file keeps its own key, so what people highlighted in it stays.
  const twLinks = (T, L) => { const o = { by: {}, own: {}, row: {} }; try { const R = GNTTrk.ordered(false), A = GNTTrackMatch(R, T.extra.map(x => ({ slug: x[3], subject: x[0], lecture: x[2] }))), M = GNTTrackMatch(R, L); for (const id in A) { const k = A[id][0], S = (M[id] || []).filter(s => !T.by[s]); if (!S.length && M[id]) continue; o.row[id] = k; S.forEach(s => { if (!o.by[s]) o.by[s] = k; if (!o.own[k]) o.own[k] = s; }); } } catch (e) { } return o; };
  async function twRows(L) { if (!user()) return {}; return twLinks(await teamwork(), L).row; }   // for My lectures: what can be read before the notes are here
  const twCount = async L => user() ? twFiles(await teamwork(), L).length : Promise.reject();
  let shSub = '', twFrom = '', twAt = ''; document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href^="#/teamwork/"]'); if (a) twFrom = a.closest('#twsh,.r45') ? a.getAttribute('href').slice(11).split('/')[0] : ''; if (a) twAt = a.closest('.lr,.next,.orbw,.dayl') ? location.hash || '#/' : ''; }, true);   // Back goes to where the file was opened from
  const twHead = t => '<a class="backl" href="#/lectures">' + gi('back', 18) + 'My lectures</a><h1 class="pt">445 teamwork</h1><p class="sb2">' + t + '</p>', twOpen = () => { window.page('teamwork', { hue: '#17914F', icon: 'teamwork' }); };
  // no account: what is here, and how to open it
  function twGate() {
    twOpen(); app.innerHTML = twHead('The files open with a free account. No email needed.') + '<div class="gate"><section class="card"><div class="head">' + tile('teamwork') + '<div class="tx"><b>One file for each lecture</b><span>Made by batch 445</span></div></div><div class="two"><a class="btn main" href="#/me">Create account</a><a class="btn" href="#/me">Log in</a></div></section></div>';
  }
  async function shelf(T, L) {
    if (window.HUE && !HUE.Clinical) { HUE.Clinical = '#5E6B7A'; SICON.Clinical = 'medicine'; }
    const base = await GNTSync.pages(), all = twFiles(T, L), pos = rd('gntp_hl_tw-pos', { x: {} }).x || {}, subs = Array.from(new Set(all.map(x => x.s))); if (location.hash !== '#/teamwork') return; if (!subs.includes(shSub)) shSub = '';
    all.forEach(x => { x.n = x.f.reduce((a, f) => a + f[1], 0); const r = x.f.reduce((a, f) => a + Math.min(f[1], (pos[f[0]] || {}).m || 0), 0); x.pc = r >= x.n ? 100 : r > 1 ? Math.max(3, Math.min(99, Math.round(r / x.n * 100))) : 0; x.at = Math.max(0, ...x.f.map(f => (pos[f[0]] || {}).at || 0)); const f = x.f.map(y => y[0]).filter(k => pos[k]).sort((a, b) => pos[b].at - pos[a].at)[0]; x.on = f ? [f, pos[f].p, x.f.find(y => y[0] === f)[1]] : null; });
    // a cover: the first page of the file, or the page you stopped at. Until it is here, or offline, the subject's colour with its drawing
    const cover = (x, k, n) => '<span class="cvr" style="--h:' + hueS(x.s) + '">' + gi(iconS(x.s)).replace('class="gi"', 'class="gi big0"') + '<span class="t0">445</span>' + (base ? '<img loading="lazy" decoding="async" alt="" src="' + E(base + k + '-th/' + String(n).padStart(2, '0')) + '.webp">' : '') + (x.pc >= 100 ? '<span class="dn0" role="img" aria-label="Read">' + gi('check', 16) + '</span>' : x.pc ? '<span class="pb"><i style="width:' + x.pc + '%"></i></span>' : '') + '</span>';
    const now = all.filter(x => x.on && x.at && x.pc < 100).sort((a, b) => b.at - a.at).slice(0, 2), cont = now.length ? '<div class="nows">' + now.map(x => '<section class="card now" style="--h:' + hueS(x.s) + '">' + cover(x, x.on[0], x.on[1]) + '<div class="tx"><small>Continue reading</small><b>' + E(x.t) + '</b><span>Page ' + x.on[1] + ' of ' + x.on[2] + '</span><span class="bar"><i style="width:' + x.pc + '%"></i></span><a class="btn main" href="#/teamwork/' + x.k + '" aria-label="Continue: ' + E(x.t) + '">Continue</a></div></section>').join('') + '</div>' : '';
    const card = x => '<a class="shk" href="#/teamwork/' + x.k + '">' + cover(x, x.f[0][0], 1) + '<b>' + E(x.t) + '</b><small>' + (x.on && x.pc < 100 ? 'Page ' + x.on[1] + ' of ' + x.on[2] : pl(x.n, 'page')) + '</small></a>';
    const draw = () => { document.getElementById('shg').innerHTML = subs.filter(s => !shSub || s === shSub).map(s => { const F = all.filter(x => x.s === s); return '<section class="grp" style="--h:' + hueS(s) + '"><div class="gh">' + bead(s, 30) + '<h3>' + E(s) + '</h3><span class="cn">' + pl(F.length, 'file') + '</span></div><div class="shr">' + F.map(card).join('') + '</div></section>'; }).join(''); app.querySelectorAll('.jump button').forEach(b => { b.classList.toggle('on', b.dataset.s === shSub); b.setAttribute('aria-pressed', b.dataset.s === shSub); }); };
    twOpen(); app.innerHTML = twHead('Made by the batch before us, one file for each lecture.') + '<div id="twsh">' + cont + '<nav class="jump" aria-label="Subject"><div>' + ['', ...subs].map(s => '<button type="button" data-s="' + E(s) + '"' + (s ? ' style="--h:' + hueS(s) + '"' : ' class="al"') + '>' + (s ? E(s) : 'All') + '</button>').join('') + '</div></nav><div id="shg"></div></div>'; draw();
    if (!cont) document.body.style.setProperty('--fh', Math.round((app.querySelector('.jump').getBoundingClientRect().top + scrollY) / (window.GNTText ? GNTText.scale() : 1)) + 'px');
    const J = app.querySelector('.jump'), D = J.firstChild, mid = b => b.offsetLeft - D.clientWidth / 2 + b.offsetWidth / 2, sel = J.querySelector('.on'); if (sel && shSub) D.scrollLeft = mid(sel);
    J.onclick = e => { const b = e.target.closest('button'); if (!b) return; shSub = b.dataset.s; draw(); if (!still()) document.getElementById('shg').animate([{ opacity: .25 }, { opacity: 1 }], { duration: 160, easing: 'ease-out' }); D.scrollTo({ left: mid(b), behavior: still() ? 'auto' : 'smooth' });
      const top = document.querySelector('.top').offsetHeight, y = document.getElementById('shg').getBoundingClientRect().top - (J.offsetHeight + top) * (window.GNTText ? GNTText.scale() : 1); if (y < 0) scrollBy({ top: y, behavior: 'instant' }); };
    document.getElementById('twsh').addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.remove(); }, true);
  }
  async function twPage(slug, at) {
    const [T, L] = await Promise.all([teamwork(), lectures()]), X = T.extra.find(x => x[3] === slug);
    if (!slug) return shelf(T, L);
    const K = twLinks(T, L); if (!X && !T.by[slug] && K.by[slug]) { location.replace('#/teamwork/' + K.by[slug]); return; }
    const l = L.find(x => x.slug === (X ? K.own[slug] : slug)), F = X ? [[X[1], X[2], X[3], X[4]]] : T.by[slug]; if (!F || !(l || X)) { location.replace('#/teamwork'); return; }
    if (GNT45.on() === slug) return;   // already open: the site only drew its page again, because the screen was turned
    const bk = twFrom === slug ? '#/teamwork' : twAt || (l ? '#/' + l.slug : '#/teamwork');
    twOpen(); app.innerHTML = twHead('Opening…');
    const base = await GNTSync.pages(); if (!location.hash.startsWith('#/teamwork/' + slug)) return;
    if (!base) { app.innerHTML = twHead('') + '<div class="gate"><section class="card"><div class="head">' + tile('cloud') + '<div class="tx"><b>The pages didn’t open</b><span>Check your connection and try again.</span></div></div><div class="two"><button type="button" class="btn main" id="twr">Try again</button><a class="btn" href="' + bk + '">Go back</a></div></section></div>'; document.getElementById('twr').onclick = () => twPage(slug, at); return; }
    const all = twFiles(T, L), i = all.findIndex(x => x.k === slug), nx = i >= 0 && all[i + 1] && all[i + 1].s === all[i].s ? { slug: all[i + 1].k, title: all[i + 1].t } : null;
    await GNT45.open({ base, slug, title: X ? X[2] : short(l), back: bk, files: F, at, next: nx, lecture: l ? l.slug : '' });   // read45.js
  }
  // the slim bar under a lecture's Notes tile
  const twKey = (T, L, slug) => T.by[slug] ? slug : twLinks(T, L).by[slug] || '';
  async function twBar(slug) { const [T, L] = user() ? await Promise.all([teamwork().catch(() => null), lectures()]) : [], f = T && twKey(T, L, slug); return f ? '<a class="twb" href="#/teamwork/' + f + '">' + gi('teamwork', 18) + '<span class="tb">445 teamwork</span><span class="cv" aria-hidden="true">' + gi('next', 16) + '</span></a>' : ''; }

  /* ---------------------------------------------------------------- explain with Claude */
  function claudeLink(l, items) {
    const T = [...new Set((items || []).flatMap(x => String(x.n || '').split(/;\s*/)).map(t => t.replace(/\s*\([^)]*\)\s*$/, '').trim()).filter(t => t && !/not covered|stressed|general knowledge/i.test(t)))].slice(0, 24);
    const q = 'Explain this lecture to me: ' + l.subject + ' ' + l.lecture + '.\n\n'
      + 'If you have my GNT Prep connector, start with its study_lecture tool ("' + l.slug + '") and teach from those notes. If you don’t have it, say so in one line and teach from what you know.\n\n'
      + 'Start with the big picture: what this lecture is about and its parts. Then teach one part at a time in simple words, with the reason behind each fact, and tell me what is most likely to come in the exam. After each part, ask me one quick question and wait for my answer before going on.'
      + (T.length ? '\n\nThe lecture covers: ' + T.join('; ') + '.' : '');
    return 'https://claude.ai/new?q=' + encodeURIComponent(q);
  }
  const rowA = (h, ic, t, d, out) => '<a href="' + h + '"' + (out ? ' target="_blank" rel="noopener"' : '') + '>' + tile(ic) + '<span class="tx"><b>' + t + '</b><small>' + d + '</small></span>' + gi(out ? 'out' : 'next', 18) + '</a>';
  const claudeRow = (l, items) => rowA(E(claudeLink(l, items)), 'claude', 'Explain with Claude', 'Opens a chat with the message written. Just send it', 1);
  // the rows under Notes and Flashcards on a lecture's page
  async function lectureRows(slug, tables) {
    const [L, D, T] = await Promise.all([lectures(), data(slug), user() ? teamwork().catch(() => null) : null]), l = L.find(x => x.slug === slug); if (!l) return '';
    const f = !tables && T && twKey(T, L, slug);
    return '<div class="rows lx">' + (tables ? rowA('#/x/tb/' + slug, 'tables', 'Tables', 'Cover the answers and recall them') : '') + (f ? rowA('#/teamwork/' + f, 'teamwork', '445 teamwork', 'The file of batch 445 for this lecture') : '') + claudeRow(l, D.items) + '</div>';
  }

  /* ---------------------------------------------------------------- the midterm lectures' flashcards, together */
  let MID = null; const midSlugs = () => MID || (MID = Promise.all([fetch('mock.json').then(r => r.json()), lectures()]).then(([c, L]) => { const S = new Set(c.midterm); return L.filter(l => S.has(l.slug) && l.fc); }).catch(e => { MID = null; throw e; }));
  const SET = 30, K_MS = 'gntp_fcmid_seen';
  // the next 30: cards not flipped yet, past-exam ones first, a few from every lecture
  async function midSet() {
    const M = await midSlugs(), D = await Promise.all(M.map(l => GNTCards.load(l.slug).catch(() => null))), seen = rd(K_MS, {}), all = [];
    D.forEach((d, i) => { if (d) d.cards.forEach((c, j) => all.push(Object.assign({}, c, { slug: M[i].slug, subj: M[i].subject, lec: M[i].lecture, _r: (seen[c.id] || 0) * 1e6 + (c.g ? 0 : 1e4) + j * 100 + i }))); });
    const by = {}; all.sort((a, b) => a._r - b._r); const out = all.slice(0, SET); return { subject: '', lecture: 'Midterm cards', cards: out, cover: [], total: all.length, seen: all.filter(c => seen[c.id]).length };
  }
  const midSeen = id => { const s = rd(K_MS, {}); s[id] = (s[id] || 0) + 1; wr(K_MS, s); };

  /* ---------------------------------------------------------------- your own checklists (trk.js draws them: the same page as My lectures)
     gntp_sheets {at, x: {sheet id: {n: name, s: 'all' | 'mid' | 'fin', at, c: created, d: 1 deleted, t: {lecture row id: time ticked, negative when unticked}}}} */
  const K_SH = 'gntp_sheets', sheets = () => { const v = rd(K_SH, {}); return v && v.x ? v : { at: 0, x: {} }; };
  const saveSh = v => { v.at = Date.now(); wr(K_SH, v); };
  const REV = () => window.GNTRev, list = () => Object.entries(sheets().x).filter(([, s]) => s && !s.d).concat(REV() ? REV().extra() : []).map(e => [e, REV() ? REV().roundOf(e[0]) : undefined]).sort((a, b) => (a[1] === undefined ? 9 : a[1]) - (b[1] === undefined ? 9 : b[1]) || a[0][1].c - b[0][1].c).map(e => e[0]);   // the three reviews stand first (rounds.js)
  const rowsOf = s => GNTTrk.ordered(true).filter(r => s.s === 'mid' ? r.m : s.s === 'fin' ? !r.m : true);
  const doneOf = s => rowsOf(s).filter(r => (s.t || {})[r.id] > 0).length;
  const IDEAS = ['Questions', 'Final review', 'Teamwork', 'Gift'];
  // for the You page: only the checklists this person made. sheetInfo: [{id, name, done, of}]
  const sheetInfo = () => list().map(([id, s]) => ({ id, name: s.n, done: doneOf(s), of: rowsOf(s).length })).filter(s => s.done || !REV() || REV().RID.indexOf(s.id) < 0);
  const sheetsHTML = () => sheetInfo().map(s => '<a href="#/sheet/' + s.id + '">' + tile('exams') + '<span class="tx"><b>' + E(s.name) + '</b><small>' + s.done + ' of ' + s.of + ' done</small></span>' + gi('next', 18) + '</a>').join('');
  const sheetGet = id => { const s = sheets().x[id], n = REV() ? REV().RID.indexOf(id) : -1; if (!s && n >= 0) return REV().blank(n); return s && s.n && !s.d ? s : null; };
  const sheetTick = (id, ids, on) => { const v = sheets(), n = REV() ? REV().RID.indexOf(id) : -1, at = Date.now(); if (!v.x[id] && n >= 0) v.x[id] = REV().blank(n); const s = v.x[id]; if (!s) return; s.t = s.t || {}; ids.forEach(r => { s.t[r] = on ? at : -at; }); saveSh(v); };
  const sheetSave = (id, name, s) => { const v = sheets(), i = id || Date.now().toString(36), now = Date.now(); v.x[i] = Object.assign({ c: now, t: {} }, v.x[i], { n: name, s, at: now }); saveSh(v); return i; };
  const sheetClear = id => { const v = sheets(), t = (v.x[id] || {}).t || {}, now = Date.now(); Object.keys(t).forEach(r => { if (t[r] > 0) t[r] = -now; }); saveSh(v); };
  const sheetDel = id => { const v = sheets(), old = v.x[id]; v.x[id] = { d: 1, at: Date.now(), c: old.c, t: {} }; saveSh(v); return old; };
  const sheetPut = (id, s) => { const v = sheets(); v.x[id] = Object.assign({}, s, { at: Date.now() }); saveSh(v); };
  function mergeSheets(a, b) {   // each sheet's newer name and settings, and for every lecture the newer tick
    const x = Object.assign({}, b.x || {}); for (const i in a.x || {}) { const p = a.x[i], q = x[i]; if (!q) { x[i] = p; continue; } const n = (p.at || 0) >= (q.at || 0) ? p : q, t = Object.assign({}, q.t || {}); if (n.d) { x[i] = n; continue; } for (const r in p.t || {}) if (Math.abs(p.t[r]) > Math.abs(t[r] || 0)) t[r] = p.t[r]; x[i] = Object.assign({}, n, { t }); }
    return { at: Math.max(a.at || 0, b.at || 0), x };
  }

  /* ---------------------------------------------------------------- how much the mocks have covered */
  async function coverage(m) {   // fills #seen on the Exams page (EXP.cover in p-exams.js); gives the numbers of the mode m
    if (!document.getElementById('seen')) return null; const [p1, gift, focus] = await Promise.all([GNTMock.stats('p1'), GNTMock.stats('gift'), m === 'focus' ? GNTMock.stats('focus') : null]), el = document.getElementById('seen'); COVS = { p1, gift, focus }; if (!el || m !== mockModeNow()) return null;
    el.innerHTML = EXP.cover(m, COVS); const so = document.getElementById('seenover'); if (so) so.onclick = () => askReset(m); return COVS[m];
  }

  /* ---------------------------------------------------------------- highlighting in the notes
     gntp_hl_<lecture> {at, x: {id: {p: page key, o: where it starts in the page's text, q: the words, c: colour, at, d: 1 removed}}}
     Kept by the words themselves, so a highlight finds its place again when the notes around it are edited. */
  const HL = (function () {
    const K = s => 'gntp_hl_' + s, C = [['y', 'Yellow'], ['g', 'Green'], ['b', 'Blue'], ['p', 'Pink']]; let A = null, last = null, T = 0;
    const all = s => { const v = rd(K(s), {}); return v && v.x ? v : { at: 0, x: {} }; };
    const save = (s, v) => { v.at = Date.now(); wr(K(s), v); };
    const live = s => Object.entries(all(s).x).filter(([, h]) => h && !h.d);
    const SKIP = '.chips,.scar,.sstrip,.sfold summary,.iq,#gxiq,.quiz,.kick,.backpill,.jmp,.spk,.askt,button,.sanchor,.markp summary';
    function nodes(root) { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT }), N = []; let t = '', n; while ((n = w.nextNode())) { N.push({ n, a: t.length }); t += n.data; } return { N, t }; }
    function paint(root, a, b, id, c) {   // wrap every piece of text between a and b
      nodes(root).N.forEach(({ n, a: s }) => { const e = s + n.data.length, x = Math.max(a, s), y = Math.min(b, e); if (x >= y || !n.data.slice(x - s, y - s).trim()) return; let m = n; if (x > s) m = m.splitText(x - s); if (y < e) m.splitText(y - x); const k = document.createElement('mark'); k.className = 'hl hl-' + c; k.dataset.h = id; m.replaceWith(k); k.appendChild(m); });
    }
    function find(t, h) { if (t.substr(h.o, h.q.length) === h.q) return h.o; let b = -1, i = -1; while ((i = t.indexOf(h.q, i + 1)) >= 0) if (b < 0 || Math.abs(i - h.o) < Math.abs(b - h.o)) b = i; return b; }
    const clear = root => { root.querySelectorAll('mark.hl').forEach(m => { const p = m.parentNode; m.replaceWith(...m.childNodes); p.normalize(); }); };
    function draw(root, slug, page) { clear(root); const { t } = nodes(root); live(slug).filter(([, h]) => h.p === page).forEach(([id, h]) => { const o = find(t, h); if (o >= 0) paint(root, o, o + h.q.length, id, h.c); }); }
    const shut = () => { const b = document.querySelector('.hlbar'); if (b) b.remove(); document.querySelectorAll('mark.hl.on').forEach(m => m.classList.remove('on')); };
    // the bar stands right under the words (over them when there is no room below), and goes along when the page scrolls
    function stand(q) { const b = document.querySelector('.hlbar'); if (!b || !q || !(q.width || q.height)) return; b.dataset.at = 1; const h = b.offsetHeight, w = b.offsetWidth, foot = document.querySelector('.n-foot'), end = innerHeight - (foot ? foot.offsetHeight : 0) - 8; let y = q.bottom + 12; if (y + h > end) y = q.top - h - 12; if (y < 70) y = Math.max(70, Math.min(end - h, q.bottom + 12)); b.style.top = y + scrollY + 'px'; b.style.left = Math.max(10, Math.min(document.documentElement.clientWidth - w - 10, q.left + q.width / 2 - w / 2)) + 'px'; }
    const selBox = () => { try { return getSelection().getRangeAt(0).getBoundingClientRect(); } catch (e) { return null; } };
    function bar(on, pick, rm, q) {
      shut(); const b = document.createElement('div'); b.className = 'hlbar'; b.setAttribute('role', 'toolbar'); b.setAttribute('aria-label', 'Highlight');
      b.innerHTML = C.map(([c, n]) => '<button type="button" class="' + c + (on === c ? ' on' : '') + '" data-c="' + c + '" aria-label="' + n + '"><i></i></button>').join('') + (rm ? '<button type="button" class="rm">Remove</button>' : '');
      b.addEventListener('pointerdown', e => e.preventDefault()); b.addEventListener('mousedown', e => e.preventDefault());   // the selection stays while a colour is tapped
      b.querySelectorAll('[data-c]').forEach(x => x.onclick = e => { e.stopPropagation(); pick(x.dataset.c); }); if (rm) b.querySelector('.rm').onclick = e => { e.stopPropagation(); rm(); };
      document.body.appendChild(b); stand(q);
    }
    function range() {   // what is selected on the page, as places in its text
      const s = window.getSelection(); if (!A || !A.root.isConnected || !s || !s.rangeCount || s.isCollapsed) return null; const r = s.getRangeAt(0); if (!A.root.contains(r.commonAncestorContainer) && !r.intersectsNode(A.root)) return null;
      const { N, t } = nodes(A.root); let a = -1, b = -1; N.forEach(({ n, a: o }) => { if (!r.intersectsNode(n)) return; const x = n === r.startContainer ? r.startOffset : 0, y = n === r.endContainer ? r.endOffset : n.data.length; if (y <= x) return; if (a < 0) a = o + x; b = o + y; });
      if (a < 0) return null; while (a < b && /\s/.test(t[a])) a++; while (b > a && /\s/.test(t[b - 1])) b--; return b - a > 1 ? { a, b, t, s: /\n/.test(s.toString()) ? s.toString().replace(/\s+/g, ' ').trim().slice(0, 180) : '' } : null;
    }
    function add(g, c) {
      const v = all(A.slug), now = Date.now(); let { a, b } = g;   // over another highlight: they become one
      Object.entries(v.x).forEach(([id, h]) => { if (h.d || h.p !== A.page) return; const o = find(g.t, h), e = o + h.q.length; if (o < 0 || o >= b || e <= a) return; a = Math.min(a, o); b = Math.max(b, e); v.x[id] = { d: 1, at: now }; });
      v.x[now.toString(36)] = { p: A.page, o: a, q: g.t.slice(a, b), c, at: now, ...(g.s ? { t: g.s } : {}) }; save(A.slug, v); wr('gnt_hlc', c); again();
    }
    const again = () => { draw(A.root, A.slug, A.page); };
    document.addEventListener('selectionchange', () => { clearTimeout(T); T = setTimeout(() => { const g = range(); if (g) { last = g; if (!document.querySelector('.hlbar')) bar('', c => { const k = range() || last; if (k) add(k, c); try { getSelection().removeAllRanges(); } catch (e) { } last = null; shut(); }, null, selBox()); else stand(selBox()); } else if (last) { last = null; shut(); } }, 260); });
    function attach(root, slug, page) {
      A = { root, slug, page }; last = null; shut(); draw(root, slug, page); if (root.hlw) return; root.hlw = 1;
      root.addEventListener('click', e => { const m = e.target.closest && e.target.closest('mark.hl'); if (!m || (window.getSelection() && !getSelection().isCollapsed)) { if (!last) shut(); return; } if (m.closest('a')) return; e.stopPropagation(); const id = m.dataset.h, h = all(A.slug).x[id]; if (!h) return;
        bar(h.c, c => { const v = all(A.slug); v.x[id] = Object.assign({}, v.x[id], { c, at: Date.now() }); save(A.slug, v); again(); shut(); }, () => { const v = all(A.slug), was = v.x[id], sl = A.slug; v.x[id] = { d: 1, at: Date.now() }; save(sl, v); again(); shut(); if (window.toast) toast('Highlight removed', () => { const w = all(sl); w.x[id] = Object.assign({}, was, { at: Date.now() }); save(sl, w); if (A && A.slug === sl) again(); }); }, (B => { const l = Math.min(...B.map(r => r.left)), t = Math.min(...B.map(r => r.top)), b = Math.max(...B.map(r => r.bottom)), w = Math.max(...B.map(r => r.right)) - l; return { left: l, top: t, bottom: b, width: w, height: b - t }; })([...root.querySelectorAll('mark.hl[data-h="' + id + '"]')].map(x => x.getBoundingClientRect()))); root.querySelectorAll('mark.hl[data-h="' + id + '"]').forEach(x => x.classList.add('on')); });
    }
    const merge = (a, b) => { const x = Object.assign({}, b.x || {}); for (const i in a.x || {}) if (!x[i] || (a.x[i].at || 0) > (x[i].at || 0)) x[i] = a.x[i]; const old = Date.now() - 60 * 864e5; for (const i in x) if (x[i].d && x[i].at < old) delete x[i]; return { at: Math.max(a.at || 0, b.at || 0), x }; };
    return { attach, draw, live, merge, shut, leave: () => { A = null; last = null; shut(); }, color: c => ({ y: '#FACC15', g: '#4ADE80', b: '#60A5FA', p: '#F472B6' }[c]) };
  })();

  function route2(p) {
    if (p[0] === 'teamwork') { if (!user()) { twGate(); return Promise.resolve(); } if (p[1] === 'try') { location.replace('#/teamwork/physiology-l9'); return Promise.resolve(); } return twPage(p[1], p[2]); }
    if (p[0] === 'sheet') return lectures().then(L => GNTTrk.page(app, L, p[1] === 'new' ? '' : p[1], p[1] === 'new' || p[2] === 'edit'));
    return null;
  }
  return { route: route2, lectureRows, twBar, twCount, claudeLink, midSet, midSeen, sheetsHTML, sheetInfo, sheetList: list, sheetGet, sheetTick, sheetSave, sheetClear, sheetDel, sheetPut, IDEAS, mergeSheets, coverage, HL, teamwork, twRows };
})();
