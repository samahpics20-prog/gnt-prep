/* GNT Prep: the 445 teamwork files, "Explain with Claude", the midterm lectures' flashcards together, people's own track sheets, and
   highlighting in the notes. Loaded after index.html's helpers are defined; everything here only adds, nothing changes what is saved. */
window.GNTMore = (function () {
  const E = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rd = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } };
  const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const pl = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  const user = () => window.GNTSync && GNTSync.user();
  const css = `
  .lx{margin:12px 0 0}.lx b{font-size:16px}
  .twp h1{margin:4px 0 2px;font-size:22px;line-height:1.25}.twp .sub{margin:0 0 12px;font-size:14px;color:var(--text-secondary)}.twp .ch{margin:0 0 12px}.twl .golist>a{min-height:54px}
  .shl h2{margin:26px 0 12px;font-size:17px;font-weight:800;line-height:1.3}.shr{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:20px 16px}@media (max-width:460px){.shr{grid-template-columns:repeat(3,minmax(0,1fr));gap:18px 12px}}
  .shk{display:block;min-width:0;color:var(--text-primary);text-decoration:none}.shk>b{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;margin-top:9px;font-size:14px;font-weight:650;line-height:1.35;overflow-wrap:anywhere}.shk>span:last-child{display:block;margin-top:2px;font-size:13px;color:var(--text-secondary)}
  .cv45{position:relative;display:block;aspect-ratio:.72;border-radius:10px;overflow:hidden;background:var(--bg-neutral);box-shadow:0 1px 2px rgba(0,0,0,.14),0 8px 20px rgba(0,0,0,.12)}.cv45 img,.shn .cp img{display:block;width:100%;height:100%;object-fit:cover;object-position:top}.shk[data-r] .cv45::after{content:'';position:absolute;inset:auto 0 0;height:44px;background:linear-gradient(transparent,rgba(0,0,0,.45))}
  .shl .pb{display:block;height:6px;border-radius:6px;background:rgba(255,255,255,.34);overflow:hidden}.shl .pb i{display:block;height:100%;border-radius:6px;background:#fff}.cv45 .pb{position:absolute;left:9px;right:9px;bottom:9px;z-index:1}.cv45 .dn{position:absolute;right:8px;top:8px;z-index:1;display:grid;place-items:center;width:27px;height:27px;border-radius:50%;background:#0F766E;color:#fff;font-style:normal;font-weight:800;font-size:14px}
  .shn{display:flex;align-items:center;gap:20px;height:168px;margin:4px 0 16px;padding:0 24px;overflow:hidden;border-radius:24px;background:#0F766E;color:#fff;text-decoration:none}.shn .cp{flex:none;align-self:flex-start;width:132px;height:190px;margin-top:20px;border-radius:8px;overflow:hidden;background:#fff3;box-shadow:0 10px 30px rgba(0,0,0,.34)}.shn .tx{flex:1;min-width:0}.shn small{display:block;font-size:14px;font-weight:600;opacity:.88}.shn b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin:3px 0 2px;font-size:22px;line-height:1.25;font-weight:750}.shn .tx>span{font-size:14.5px;opacity:.94}.shn .pb{max-width:380px;margin-top:13px}.shn .op{flex:none;display:flex;align-items:center;height:50px;padding:0 26px;border-radius:15px;background:#fff;color:#0F766E;font-weight:750;font-size:16px}
  @media (max-width:560px){.shn{height:142px;gap:15px;padding:0 16px}.shn .cp{width:92px;height:150px;margin-top:16px}.shn b{font-size:18px}.shn .op{display:none}}
  .shc45{display:flex;gap:7px;overflow-x:auto;scrollbar-width:none;margin:0 -16px;padding:2px 16px}.shc45::-webkit-scrollbar{display:none}.shc45 button{flex:none;width:auto;display:inline-flex;align-items:center;gap:6px;min-height:36px;margin:0;padding:6px 12px;border-radius:99px;border:1px solid var(--border);background:var(--surface-2);color:var(--text-primary);font-size:13.5px;font-weight:700;white-space:nowrap;box-shadow:none}@media (min-width:1000px){.shc45{flex-wrap:wrap}}.shc45 button[aria-pressed=true]{background:var(--accent);color:#fff;border-color:transparent}
  .bun{display:flex;flex-direction:column;gap:6px;min-width:0}.bun .tile{flex:1}.bun .twb{display:flex;align-items:center;gap:8px;min-height:46px;padding:0 12px;border-radius:14px;background:var(--surface-2);border:1px solid var(--border);box-shadow:var(--shadow);color:var(--text-primary);font-weight:750;font-size:14px;text-decoration:none;white-space:nowrap}.bun .twb .tb{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}.bun .twb .cv{color:var(--text-secondary);font-size:18px}
  .shsw{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin:2px -16px 12px;padding:2px 16px}.shsw::-webkit-scrollbar{display:none}.shsw a{flex:none;display:inline-flex;align-items:center;gap:7px;min-height:42px;max-width:230px;padding:0 15px;border-radius:99px;border:1.5px solid var(--border);background:var(--surface-2);color:var(--text-primary);font-weight:700;font-size:14.5px;text-decoration:none;white-space:nowrap}.shsw a span{overflow:hidden;text-overflow:ellipsis}.shsw a i{font-style:normal;font-weight:600;font-size:13px;opacity:.72}.shsw a[aria-current]{background:#0F766E;background:var(--b-700,#0F766E);border-color:transparent;color:#fff}.shsw a.nw{color:var(--accent);border-style:dashed;border-color:var(--border-strong)}
  .shc .shh{display:flex;align-items:flex-start;gap:10px}.shc .shh h1{flex:1;min-width:0;overflow-wrap:anywhere}.shc .shh button{flex:none;margin:0;min-height:40px;padding:0 14px;border-radius:99px;font-size:14px;font-weight:700;background:rgba(255,255,255,.6);border:0;color:var(--b-900,#134E4A);box-shadow:none}
  .shc .shb2{height:12px;border-radius:12px;background:rgba(19,78,74,.13);overflow:hidden;margin:14px 0 16px}.shc .shb2 i{display:block;height:100%;min-width:0;border-radius:12px;background:linear-gradient(90deg,var(--brand-2,#14B8A6),var(--brand,#0F766E));transition:width .3s}
  .tkf.two{grid-template-columns:repeat(2,1fr)}@media (prefers-color-scheme:dark){.shc .shh button{background:rgba(255,255,255,.12);color:#CCFBF1}.shc .shb2{background:rgba(204,251,241,.16)}}
  .covs{margin-top:14px;padding-top:14px;border-top:1px solid var(--border)}.covs:first-of-type{margin-top:4px;padding-top:0;border:0}.covs .ch1{display:flex;align-items:baseline;gap:8px;font-weight:800;font-size:16px}.covs .ch1 span{margin-left:auto;font-weight:600;font-size:13px;color:var(--text-secondary);white-space:nowrap}
  .shs .shb{display:block;height:6px;border-radius:6px;background:var(--track);overflow:hidden;margin-top:6px}.shs .shb i{display:block;height:100%;background:var(--brand-2);border-radius:6px}
  .shf{padding:14px 16px 16px;border-radius:20px;background:var(--surface-2);border:1px solid var(--border);box-shadow:var(--shadow);margin:10px 0 0}.shf label,.shf .lb{display:block;font-weight:800;font-size:14.5px;margin:0 0 8px}.shf .lb{margin-top:16px}
  .shf input{width:100%;font:inherit;padding:12px 14px;border-radius:14px;border:1.5px solid var(--border-strong);background:var(--surface);color:var(--text-primary)}
  .shf .idea{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.shf .idea button{min-height:40px;padding:6px 14px;border-radius:99px;font-size:14px}
  .shp h1{margin:2px 0 0;font-size:26px;line-height:1.2}
  .tkg{margin:22px 2px 2px;font-size:15px;font-weight:800;display:flex;justify-content:space-between;gap:10px}.tkg span{font-weight:600;font-size:13.5px;color:var(--text-secondary);white-space:nowrap}
  .tkgn{margin:0 2px 4px;font-size:13px;line-height:1.4;color:var(--text-secondary)}
  .cov .cr1{display:flex;justify-content:space-between;gap:10px;font-size:15px;margin-top:12px}.cov .cr1:first-child{margin-top:0}.cov .cr1 span{color:var(--text-secondary);white-space:nowrap}.cov .cr1 span b{color:var(--text-primary)}.cov .seenbar{margin:6px 0 0}.cov .seenbar.g i{background:linear-gradient(90deg,#F59E0B,#EA580C)}.cov .muted{margin-top:10px}.cov .sover{margin-top:10px;width:auto;min-height:36px;padding:4px 14px;border-radius:99px;font-size:13.5px;color:var(--accent);background:none;border:1px solid var(--border)}
  .tkp small{display:block;font-size:12.5px;font-weight:400;line-height:1.35;opacity:.8;margin-top:2px}
  mark.hl{color:inherit;border-radius:3px;padding:1px 0;cursor:pointer;-webkit-box-decoration-break:clone;box-decoration-break:clone;background:var(--hl)}
  .hl-y{--hl:#FFE45C99}.hl-g{--hl:#7CE8A599}.hl-b{--hl:#8CCBFF99}.hl-p{--hl:#FFA6CF99}
  @media (prefers-color-scheme:dark){.hl-y{--hl:#A1810099}.hl-g{--hl:#15803D99}.hl-b{--hl:#1D5FA899}.hl-p{--hl:#A8326999}}
  .rth-light .hl-y,.rth-paper .hl-y{--hl:#FFE45C99}
  mark.hl.on{box-shadow:0 2.5px 0 var(--brand)}
  .hlbar{position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:30;display:flex;align-items:center;gap:4px;padding:6px 8px;border-radius:99px;background:#0F172A;color:#fff;box-shadow:0 8px 30px rgba(0,0,0,.35);animation:hlin .14s ease-out}
  @keyframes hlin{from{opacity:0;transform:translate(-50%,8px)}}
  .hlbar button{border:0;background:none;min-height:44px;min-width:44px;padding:0;border-radius:99px;display:grid;place-items:center;color:#fff;font-size:14px;font-weight:700}.hlbar button i{width:26px;height:26px;border-radius:50%;border:2px solid #ffffff55}.hlbar button.on i{border-color:#fff;box-shadow:0 0 0 2px #fff}.hlbar .rm{padding:0 14px 0 10px}
  .hlbar .y i{background:#FFD91A}.hlbar .g i{background:#4ADE80}.hlbar .b i{background:#60A5FA}.hlbar .p i{background:#F472B6}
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
  let shSub = '', twFrom = '', twAt = ''; document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href^="#/teamwork/"]'); if (a) twFrom = a.closest('.shl,.r45') ? a.getAttribute('href').slice(11).split('/')[0] : ''; if (a) twAt = a.closest('.tkr,.tknext') ? location.hash || '#/' : ''; }, true);   // Back goes to where the file was opened from
  async function shelf(T, L) {
    const base = await GNTSync.pages(), all = twFiles(T, L), pos = rd('gntp_hl_tw-pos', { x: {} }).x || {}, subs = Array.from(new Set(all.map(x => x.s))); if (location.hash !== '#/teamwork') return; if (!subs.includes(shSub)) shSub = '';
    all.forEach(x => { x.n = x.f.reduce((a, f) => a + f[1], 0); const r = x.f.reduce((a, f) => a + Math.min(f[1], (pos[f[0]] || {}).m || 0), 0); x.pc = r >= x.n ? 100 : r > 1 ? Math.max(3, Math.min(99, Math.round(r / x.n * 100))) : 0; x.at = Math.max(0, ...x.f.map(f => (pos[f[0]] || {}).at || 0)); });
    const pic = (k, n) => base ? '<img loading="lazy" decoding="async" alt="" src="' + base + k + '-th/' + String(n).padStart(2, '0') + '.webp">' : '', now = all.filter(x => x.at && x.pc < 100).sort((a, b) => b.at - a.at)[0];
    const card = x => '<a class="shk" href="#/teamwork/' + x.k + '"' + (x.pc ? ' data-r="1"' : '') + '><span class="cv45">' + pic(x.f[0][0], 1) + (x.pc >= 100 ? '<i class="dn" aria-label="Read">✓</i>' : x.pc ? '<i class="pb"><i style="width:' + x.pc + '%"></i></i>' : '') + '</span><b>' + E(x.t) + '</b><span>' + x.n + ' pages</span></a>';
    const cont = () => { if (!now) return ''; const f = now.f.map(y => y[0]).filter(k => pos[k]).sort((a, b) => pos[b].at - pos[a].at)[0], p = pos[f], of = now.f.find(y => y[0] === f)[1]; return '<a class="shn" href="#/teamwork/' + now.k + '">' + '<span class="cp">' + pic(f, p.p) + '</span><span class="tx"><small>Continue reading</small><b>' + E(now.t) + '</b><span>Page ' + p.p + ' of ' + of + '</span><i class="pb"><i style="width:' + now.pc + '%"></i></i></span><span class="op">Open</span></a>'; };
    const ico = s => (typeof ICON === 'object' ? ICON : {})[s] || (s === 'Clinical' ? '🧑‍⚕️' : '📘');   // the same pictures and headings as the list of lectures
    const draw = () => { document.getElementById('shg').innerHTML = subs.filter(s => !shSub || s === shSub).map(s => '<section>' + (F => '<div class="subj" role="heading" aria-level="2"><span class="se" aria-hidden="true">' + ico(s) + '</span><b>' + E(s) + '</b><span class="cn">' + F.length + (F.length > 1 ? ' files' : ' file') + '</span></div><div class="shr">' + F.map(card).join(''))(all.filter(x => x.s === s)) + '</div></section>').join(''); app.querySelectorAll('.shc45 button').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === shSub)); };
    app.innerHTML = '<h1 class="ptop">Lectures</h1>' + lecTabs(1) + '<div class="twp shl"><p class="sub">Made by the batch before us, one file per lecture.</p>' + cont() + '<div class="shc45" role="group" aria-label="Subject">' + ['', ...subs].map(s => '<button type="button" data-s="' + E(s) + '">' + (s ? ico(s) + ' ' + E(s) : 'All') + '</button>').join('') + '</div><div id="shg"></div></div>'; draw();
    app.querySelector('.shc45').onclick = e => { const b = e.target.closest('button'); if (b) { shSub = b.dataset.s; draw(); } };
    app.querySelector('.shl').addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.remove(); }, true);
  }
  async function twPage(slug, at) {
    const [T, L] = await Promise.all([teamwork(), lectures()]), X = T.extra.find(x => x[3] === slug);
    if (!slug) return shelf(T, L);
    const K = twLinks(T, L); if (!X && !T.by[slug] && K.by[slug]) { location.replace('#/teamwork/' + K.by[slug]); return; }
    const l = L.find(x => x.slug === (X ? K.own[slug] : slug)), F = X ? [[X[1], X[2], X[3], X[4]]] : T.by[slug]; if (!F || !(l || X)) { location.replace('#/teamwork'); return; }
    if (GNT45.on() === slug) return;   // already open: the site only drew its page again, because the screen was turned
    app.innerHTML = '<a class="back" href="#/teamwork">‹ 445 teamwork</a><p class="muted">Opening…</p>';
    const base = user() ? await GNTSync.pages() : null; if (!location.hash.startsWith('#/teamwork/' + slug)) return;
    if (!base) { app.innerHTML = '<a class="back" href="#/teamwork">‹ 445 teamwork</a><div class="box"><div class="q">' + (user() ? 'The pages didn’t open' : 'Sign in to open the 445 teamwork') + '</div><div class="a">' + (user() ? 'Check your connection and try again.' : 'It takes a username and a password, nothing else.') + '</div><button type="button" class="primary wide" style="margin-bottom:0" id="twr">' + (user() ? 'Try again' : 'Sign in') + '</button></div>'; document.getElementById('twr').onclick = () => { if (user()) twPage(slug, at); else location.hash = '#/me'; }; return; }
    const all = twFiles(T, L), i = all.findIndex(x => x.k === slug), nx = i >= 0 && all[i + 1] && all[i + 1].s === all[i].s ? { slug: all[i + 1].k, title: all[i + 1].t } : null;
    await GNT45.open({ base, slug, title: X ? X[2] : short(l), back: twFrom === slug ? '#/teamwork' : twAt || (l ? '#/' + l.slug : '#/teamwork'), files: F, at, next: nx, lecture: l ? l.slug : '' });   // read45.js
  }
  // the slim bar under a lecture's Notes tile
  const twKey = (T, L, slug) => T.by[slug] ? slug : twLinks(T, L).by[slug] || '';
  async function twBar(slug) { const [T, L] = user() ? await Promise.all([teamwork().catch(() => null), lectures()]) : [], f = T && twKey(T, L, slug); return f ? '<a class="twb" href="#/teamwork/' + f + '"><span aria-hidden="true">👥</span><span class="tb">445 teamwork</span><span class="cv" aria-hidden="true">›</span></a>' : ''; }

  /* ---------------------------------------------------------------- explain with Claude */
  function claudeLink(l, items) {
    const T = [...new Set((items || []).flatMap(x => String(x.n || '').split(/;\s*/)).map(t => t.replace(/\s*\([^)]*\)\s*$/, '').trim()).filter(t => t && !/not covered|stressed|general knowledge/i.test(t)))].slice(0, 24);
    const q = 'Explain this lecture to me: ' + l.subject + ' ' + l.lecture + '.\n\n'
      + 'If you have my GNT Prep connector, start with its study_lecture tool ("' + l.slug + '") and teach from those notes. If you don’t have it, say so in one line and teach from what you know.\n\n'
      + 'Start with the big picture: what this lecture is about and its parts. Then teach one part at a time in simple words, with the reason behind each fact, and tell me what is most likely to come in the exam. After each part, ask me one quick question and wait for my answer before going on.'
      + (T.length ? '\n\nThe lecture covers: ' + T.join('; ') + '.' : '');
    return 'https://claude.ai/new?q=' + encodeURIComponent(q);
  }
  const claudeRow = (l, items) => '<a href="' + E(claudeLink(l, items)) + '" target="_blank" rel="noopener" class="lxc"><span class="gi" aria-hidden="true">✨</span><span class="tx"><b>Explain with Claude</b><span>Opens a chat with the message written. Just send it</span></span><span class="chev" aria-hidden="true">↗</span></a>';
  // the rows under Notes and Flashcards on a lecture's page
  async function lectureRows(slug, tables) {
    const [L, D, T] = await Promise.all([lectures(), data(slug), user() ? teamwork().catch(() => null) : null]), l = L.find(x => x.slug === slug); if (!l) return '';
    const f = !tables && T && twKey(T, L, slug);
    return '<div class="golist lx">' + (tables ? goRow('#/x/tb/' + slug, '🗂️', 'Tables', 'Cover the answers and recall them') : '') + (f ? goRow('#/teamwork/' + f, '👥', '445 teamwork', 'Last batch’s file for this lecture') : '') + claudeRow(l, D.items) + '</div>';
  }

  /* ---------------------------------------------------------------- the midterm lectures' flashcards, together */
  let MID = null; const midSlugs = () => MID || (MID = Promise.all([fetch('mock.json').then(r => r.json()), lectures()]).then(([c, L]) => { const S = new Set(c.midterm); return L.filter(l => S.has(l.slug) && l.fc); }).catch(e => { MID = null; throw e; }));
  async function midBox(box) {
    if (!box) return; let M; try { M = await midSlugs(); } catch (e) { return; } if (!box.isConnected) return;
    const n = M.reduce((a, l) => a + l.fc, 0);
    box.innerHTML = '<div class="box midc"><div class="q">All midterm lectures</div><div class="a">' + n + ' cards from ' + M.length + ' lectures, mixed. Practice only: it doesn’t change your reviews.</div><button type="button" class="wide" id="mdgo" style="margin-bottom:0">Flip through them, ' + SET + ' at a time</button></div>';
    document.getElementById('mdgo').onclick = () => { location.hash = '#/cards/midterm'; };
  }
  const SET = 30, K_MS = 'gntp_fcmid_seen';
  // the next 30: cards not flipped yet, past-exam ones first, a few from every lecture
  async function midSet() {
    const M = await midSlugs(), D = await Promise.all(M.map(l => GNTCards.load(l.slug).catch(() => null))), seen = rd(K_MS, {}), all = [];
    D.forEach((d, i) => { if (d) d.cards.forEach((c, j) => all.push(Object.assign({}, c, { slug: M[i].slug, subj: M[i].subject, lec: M[i].lecture, _r: (seen[c.id] || 0) * 1e6 + (c.g ? 0 : 1e4) + j * 100 + i }))); });
    const by = {}; all.sort((a, b) => a._r - b._r); const out = all.slice(0, SET); return { subject: '', lecture: 'Midterm cards', cards: out, cover: [], total: all.length, seen: all.filter(c => seen[c.id]).length };
  }
  const midSeen = id => { const s = rd(K_MS, {}); s[id] = (s[id] || 0) + 1; wr(K_MS, s); };

  /* ---------------------------------------------------------------- your own track sheets
     gntp_sheets {at, x: {sheet id: {n: name, s: 'all' | 'mid' | 'fin', at, c: created, d: 1 deleted, t: {lecture row id: time ticked, negative when unticked}}}} */
  const K_SH = 'gntp_sheets', sheets = () => { const v = rd(K_SH, {}); return v && v.x ? v : { at: 0, x: {} }; };
  const saveSh = v => { v.at = Date.now(); wr(K_SH, v); };
  const list = () => Object.entries(sheets().x).filter(([, s]) => s && !s.d).sort((a, b) => a[1].c - b[1].c);
  const rowsOf = s => GNTTrk.ordered(true).filter(r => s.s === 'mid' ? r.m : s.s === 'fin' ? !r.m : true);
  const doneOf = s => rowsOf(s).filter(r => (s.t || {})[r.id] > 0).length;
  const IDEAS = ['Questions', 'First review', 'Final review', 'Gift'];
  // on the You page, right under My lectures: only the sheets this person made
  function sheetsHTML() { return list().map(([id, s]) => { const n = doneOf(s), t = rowsOf(s).length; return '<a href="#/sheet/' + id + '"><span class="gi" aria-hidden="true">📋</span><span class="tx"><b>' + E(s.n) + '</b><span>' + n + ' of ' + t + ' done</span></span><span class="chev" aria-hidden="true">›</span></a>'; }).join(''); }
  // at the top of My lectures and of every sheet: one tap from one to the other
  function sheetTabs(id) {
    if (!user()) return ''; const c = GNTTrk.counts(), cur = k => (k === id ? ' aria-current="page"' : '');
    return '<nav class="shsw" aria-label="Track sheets"><a href="#/lectures"' + cur('') + '><span>My lectures</span><i>' + c.studied + '/' + c.total + '</i></a>' + list().map(([k, s]) => '<a href="#/sheet/' + k + '"' + cur(k) + '><span>' + E(s.n) + '</span><i>' + doneOf(s) + '/' + rowsOf(s).length + '</i></a>').join('') + '<a class="nw" href="#/sheet/new" aria-label="New track sheet">＋' + (list().length ? '' : '<span>Track sheet</span>') + '</a></nav>';
  }
  const slideTabs = () => { const b = app.querySelector('.shsw'), a = b && b.querySelector('[aria-current]'); if (a) b.scrollLeft = Math.max(0, a.offsetLeft - b.offsetLeft - 40); };
  function sheetForm(id) {
    const v = sheets(), s = id ? v.x[id] : { n: '', s: 'all' }; if (!s) { location.replace('#/lectures'); return; }
    const P = { s: s.s || 'all' };
    app.innerHTML = '<a class="back" href="' + (id ? '#/sheet/' + id : '#/lectures') + '">‹ ' + (id ? E(s.n) : 'My lectures') + '</a><div class="shp"><h1>' + (id ? 'Change this sheet' : 'New track sheet') + '</h1><form class="shf" id="shf"><label for="shn">Its name</label><input id="shn" maxlength="40" autocomplete="off" placeholder="For example: Questions" value="' + E(s.n) + '">'
      + (id ? '' : '<div class="idea">' + IDEAS.map(t => '<button type="button">' + t + '</button>').join('') + '</div>')
      + '<div class="lb">Which lectures?</div>' + choice('s', [['all', 'All', '91 lectures'], ['mid', 'Midterm', '55 lectures'], ['fin', 'After it', '36 lectures']], P.s, 'Which lectures', 'shs')
      + '<button class="primary wide" style="margin:18px 0 0">' + (id ? 'Save' : 'Make the sheet') + '</button></form>' + (id ? '<button type="button" class="wide ghost" id="shclr">Untick everything</button><button type="button" class="wide ghost" id="shdel">Delete this sheet</button>' : '') + '</div>';
    const n = document.getElementById('shn'); app.querySelectorAll('.idea button').forEach(b => b.onclick = () => { n.value = b.textContent; });
    ['s'].forEach(k => app.querySelectorAll('#sh' + k + ' button').forEach(b => b.onclick = () => { P[k] = b.dataset[k]; chosen(b.parentNode, b); }));
    document.getElementById('shf').onsubmit = e => { e.preventDefault(); const name = n.value.trim(); if (!name) { n.focus(); return; } const w = sheets(), i = id || Date.now().toString(36), now = Date.now(); w.x[i] = Object.assign({ c: now, t: {} }, w.x[i], { n: name, s: P.s, at: now }); saveSh(w); location.replace('#/sheet/' + i); };
    const cl = document.getElementById('shclr'), dl = document.getElementById('shdel');
    if (cl) cl.onclick = async () => { if (await ask('Untick everything in “' + E(s.n) + '”?', 'The sheet stays, empty again. Your other sheets and My lectures don’t change.', [['Untick all', 1, 'dg'], ['Keep them', null, 'no']])) { const w = sheets(), t = w.x[id].t || {}, now = Date.now(); Object.keys(t).forEach(r => { if (t[r] > 0) t[r] = -now; }); w.x[id].t = t; saveSh(w); location.replace('#/sheet/' + id); } };
    if (dl) dl.onclick = async () => { if (await ask('Delete “' + E(s.n) + '”?', 'Its ticks go with it. Your other sheets and My lectures don’t change.', [['Delete it', 1, 'dg'], ['Keep it', null, 'no']])) { const w = sheets(); w.x[id] = { d: 1, at: Date.now(), c: w.x[id].c, t: {} }; saveSh(w); location.replace('#/lectures'); } };
  }
  async function sheetPage(id, edit) {
    if (id === 'new') return sheetForm(); if (edit) return sheetForm(id);
    if (!(sheets().x[id] || {}).n) { location.replace('#/lectures'); return; }
    const L = await lectures(), M = window.GNTTrackMatch(GNTTrk.ordered(false), L), stay = new Set(); let view = 'todo', subj = '', undo = null;
    const draw = () => {
      const s = sheets().x[id], t = s.t || {}, on = r => t[r.id] > 0, A = rowsOf(s), nA = A.filter(on).length, R = A.filter(r => !subj || r.s === subj), n = R.filter(on).length, V = R.filter(r => (view === 'done') === (on(r) && !(view === 'todo' && stay.has(r.id)))), nx = A.find(r => !on(r) && (!subj || r.s === subj)) || A.find(r => !on(r));
      const lec = r => (M[r.id] || []).map(k => L.find(x => x.slug === k)).filter(Boolean)[0], tab = (k, w, c) => '<button type="button" role="tab" aria-selected="' + (view === k) + '" data-v="' + k + '">' + w + '<i>' + c + '</i></button>', x = {}; A.forEach(r => { x[r.id] = { s: on(r) ? 1 : 0 }; });
      let g = '', h = ''; V.forEach(r => { const G = GNTTrk.topic(r); if (G !== g || !h) { const Q = R.filter(q => GNTTrk.topic(q) === G); h += (h ? '</div>' : '') + '<h3 class="tkg">' + E(G) + '<span>' + Q.filter(on).length + ' of ' + Q.length + '</span></h3>' + (GNTTrk.note(G) ? '<p class="tkgn">' + GNTTrk.note(G) + '</p>' : '') + '<div class="tkrows">'; g = G; }
        const l = lec(r), tx = '<b>' + E(r.t) + '</b><span><em>' + E(r.s) + '</em>' + (on(r) ? 'Done ' + new Date(t[r.id]).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : E(r.d)) + '</span>';
        h += '<div class="tkr' + (on(r) ? ' on' : '') + '" data-id="' + r.id + '" style="--h:' + GNTTrk.hue(r.s) + '"><button type="button" class="tkc" role="checkbox" aria-checked="' + on(r) + '" aria-label="' + E(s.n) + ': ' + E(r.t) + '"><i>' + (on(r) ? '✓' : '') + '</i></button>' + (l ? '<a class="tkt" href="#/' + l.slug + '">' + tx + '</a>' : '<span class="tkt">' + tx + '</span>') + '</div>'; });
      const nl = nx && lec(nx), qs = app.querySelector('.tkqs'), sl = qs ? qs.scrollLeft : 0;
      app.innerHTML = '<a class="back" href="#/">‹ Home</a>' + sheetTabs(id) + '<section class="tkcard shc"><div class="shh"><h1>' + E(s.n) + '</h1><button type="button" id="shed">Edit</button></div><p>' + (!nA ? A.length + ' lectures to go' : nA === A.length ? 'All ' + A.length + ' lectures done 🎉' : nA + ' done, ' + (A.length - nA) + ' to go') + '</p><div class="shb2" role="img" aria-label="' + Math.round(100 * nA / Math.max(1, A.length)) + '%"><i style="width:' + (100 * nA / Math.max(1, A.length)) + '%"></i></div>'
        + (nx ? '<section class="tknext" style="--h:' + GNTTrk.hue(nx.s) + '"><div class="hd"><span>Next</span></div><span class="ic">' + ((typeof ICON === 'object' ? ICON : {})[nx.s] || '📘') + '</span><div class="tx"><b>' + E(nx.t) + '</b><span><em>' + E(nx.s) + '</em>' + E(nx.d) + '</span></div><div class="bt">' + (nl ? '<a class="go" href="#/' + nl.slug + '">Open lecture</a>' : '') + '<button type="button" class="tick" id="shnx">✓ Done</button></div></section>' : '') + '</section>'
        + '<h2 class="tkh2">Subjects</h2><div class="tkqs">' + GNTTrk.rings(x, subj, A) + '</div><h2 class="tkh2">' + (subj ? E(subj) + '<button type="button" id="tkall">Show all subjects</button>' : 'Lectures') + '</h2><div class="tkf two" role="tablist">' + tab('todo', 'To do', R.length - n) + tab('done', 'Done', n) + '</div><div id="tkl">' + (h ? h + '</div>' : '<div class="tke">' + (view === 'done' ? '<b>Nothing ticked yet</b>Tap the circle next to a lecture when it’s done.' : '<b>All done 🎉</b>Every lecture here is ticked.') + '</div>') + '</div>'
        + (undo ? '<div class="tktoast" role="status"><span>' + E(undo.t) + '</span><button type="button" id="tkun">Undo</button></div>' : '');
      const q2 = app.querySelector('.tkqs'); if (q2) q2.scrollLeft = sl; slideTabs();
      const tick = (r, o) => { const w = sheets(); (w.x[id].t = w.x[id].t || {})[r] = o ? Date.now() : -Date.now(); saveSh(w); }, keep = f => { const y = window.scrollY; f(); draw(); window.scrollTo(0, y); }, $ = i => document.getElementById(i);
      $('shed').onclick = () => { location.hash = '#/sheet/' + id + '/edit'; };
      if ($('shnx')) $('shnx').onclick = () => keep(() => { tick(nx.id, true); undo = { t: 'Done: ' + nx.t, id: nx.id }; clearTimeout(undoT); undoT = setTimeout(() => { undo = null; const e = document.querySelector('.tktoast'); if (e) e.remove(); }, 6000); });
      if ($('tkun')) $('tkun').onclick = () => keep(() => { tick(undo.id, false); undo = null; });
      if ($('tkall')) $('tkall').onclick = () => keep(() => { subj = ''; });
      app.querySelectorAll('.tkq').forEach(b => b.onclick = () => keep(() => { stay.clear(); subj = subj === b.dataset.s ? '' : b.dataset.s; }));
      app.querySelectorAll('.tkf button').forEach(b => b.onclick = () => keep(() => { stay.clear(); view = b.dataset.v; }));
      app.querySelectorAll('.tkc').forEach(b => b.onclick = () => { const r = b.parentNode.dataset.id; keep(() => { const o = !((sheets().x[id].t || {})[r] > 0); tick(r, o); if (o && view === 'todo') stay.add(r); else stay.delete(r); }); const nb = app.querySelector('.tkr[data-id="' + r + '"] .tkc'); if (nb) nb.focus({ preventScroll: true }); });
    };
    let undoT = 0;
    draw();
  }
  function mergeSheets(a, b) {   // each sheet's newer name and settings, and for every lecture the newer tick
    const x = Object.assign({}, b.x || {}); for (const i in a.x || {}) { const p = a.x[i], q = x[i]; if (!q) { x[i] = p; continue; } const n = (p.at || 0) >= (q.at || 0) ? p : q, t = Object.assign({}, q.t || {}); if (n.d) { x[i] = n; continue; } for (const r in p.t || {}) if (Math.abs(p.t[r]) > Math.abs(t[r] || 0)) t[r] = p.t[r]; x[i] = Object.assign({}, n, { t }); }
    return { at: Math.max(a.at || 0, b.at || 0), x };
  }

  /* ---------------------------------------------------------------- how much the mocks have covered */
  async function coverage(m) {
    const el = document.getElementById('seen'); if (!el) return; const [p, g, f] = await Promise.all([GNTMock.stats('p1'), GNTMock.stats('gift'), m === 'focus' ? GNTMock.stats('focus') : null]); if (!el.isConnected) return;
    const s = m === 'gift' ? g : f || p, bar = (ic, t, x, k, c) => { const a = x[k], d = a - x.fresh[k], q = 100 * d / Math.max(1, a); return '<div class="cr1"><span style="color:inherit">' + ic + ' ' + t + '</span><span><b>' + d + '</b> of ' + a + '</span></div><div class="seenbar ' + c + '" role="img" aria-label="' + t + ', ' + Math.round(q) + '% covered"><i style="width:' + q + '%"></i></div>'; };
    const part = (t, k) => '<div class="covs"><div class="ch1">' + t + '<span>' + s.per[k] + ' of each mock’s ' + s.n + '</span></div>' + (f ? bar('📌', 'Doctors’ focus', f, k, '') : '') + bar('⭐', 'Priority 1', p, k, '') + bar('🎁', 'Gift only', g, k, 'g') + '</div>', left = k => Math.ceil(s.fresh[k] / s.per[k]);
    el.className = 'seenbox cov'; const a = left('fin'), b = left('mid'), W = { p1: 'Priority 1', gift: 'Gift', focus: 'doctors’ focus' }[m] || 'Priority 1';
    el.innerHTML = '<div class="q" style="font-weight:800;font-size:17px">What your mocks have covered</div><div class="muted" style="margin:2px 0 12px">Every mock brings questions you haven’t had yet. Priority 1 is the Gift plus what the doctors stressed.</div>' + part('📕 Final material', 'fin') + part('📗 Midterm material', 'mid')
      + '<div class="muted" style="margin-top:14px">' + (a || b ? (a ? pl(a, 'more mock') + ' to finish the final material’s ' + W + ' questions. ' : 'You’ve had every ' + W + ' question of the final material. ') + (b ? 'The midterm material takes ' + b + ', because each mock has only ' + s.per.mid + ' of it, like the real exam. Practise it by lecture or in My own set to go faster.' : 'The midterm material is all covered.') : 'Your mocks have asked them all, so they come again.') + '</div>' + (s.seen ? '<button type="button" class="sover" id="seenover">↺ Start over</button>' : '');
    const so = document.getElementById('seenover'); if (so) so.onclick = () => askReset(m);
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
    function bar(on, pick, rm) {
      shut(); const b = document.createElement('div'); b.className = 'hlbar'; b.setAttribute('role', 'toolbar'); b.setAttribute('aria-label', 'Highlight');
      b.innerHTML = C.map(([c, n]) => '<button type="button" class="' + c + (on === c ? ' on' : '') + '" data-c="' + c + '" aria-label="' + n + '"><i></i></button>').join('') + (rm ? '<button type="button" class="rm">Remove</button>' : '');
      b.addEventListener('pointerdown', e => e.preventDefault()); b.addEventListener('mousedown', e => e.preventDefault());   // the selection stays while a colour is tapped
      b.querySelectorAll('[data-c]').forEach(x => x.onclick = e => { e.stopPropagation(); pick(x.dataset.c); }); if (rm) b.querySelector('.rm').onclick = e => { e.stopPropagation(); rm(); };
      document.body.appendChild(b);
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
    document.addEventListener('selectionchange', () => { clearTimeout(T); T = setTimeout(() => { const g = range(); if (g) { last = g; if (!document.querySelector('.hlbar')) bar('', c => { const k = range() || last; if (k) add(k, c); try { getSelection().removeAllRanges(); } catch (e) { } last = null; shut(); }); } else if (last) { last = null; shut(); } }, 260); });
    function attach(root, slug, page) {
      A = { root, slug, page }; last = null; shut(); draw(root, slug, page); if (root.hlw) return; root.hlw = 1;
      root.addEventListener('click', e => { const m = e.target.closest && e.target.closest('mark.hl'); if (!m || (window.getSelection() && !getSelection().isCollapsed)) { if (!last) shut(); return; } if (m.closest('a')) return; e.stopPropagation(); const id = m.dataset.h, h = all(A.slug).x[id]; if (!h) return;
        bar(h.c, c => { const v = all(A.slug); v.x[id] = Object.assign({}, v.x[id], { c, at: Date.now() }); save(A.slug, v); again(); shut(); }, () => { const v = all(A.slug); v.x[id] = { d: 1, at: Date.now() }; save(A.slug, v); again(); shut(); }); root.querySelectorAll('mark.hl[data-h="' + id + '"]').forEach(x => x.classList.add('on')); });
    }
    const merge = (a, b) => { const x = Object.assign({}, b.x || {}); for (const i in a.x || {}) if (!x[i] || (a.x[i].at || 0) > (x[i].at || 0)) x[i] = a.x[i]; const old = Date.now() - 60 * 864e5; for (const i in x) if (x[i].d && x[i].at < old) delete x[i]; return { at: Math.max(a.at || 0, b.at || 0), x }; };
    return { attach, draw, live, merge, shut, leave: () => { A = null; last = null; shut(); }, color: c => ({ y: '#FACC15', g: '#4ADE80', b: '#60A5FA', p: '#F472B6' }[c]) };
  })();

  function route2(p) {
    if (p[0] === 'teamwork') { if (!user()) { location.replace('#/me'); return Promise.resolve(); } if (p[1] === 'try') { location.replace('#/teamwork/physiology-l9'); return Promise.resolve(); } return twPage(p[1], p[2]); }
    if (p[0] === 'sheet') return sheetPage(p[1], p[2] === 'edit');
    return null;
  }
  return { route: route2, lectureRows, twBar, sheetTabs, slideTabs, claudeLink, midBox, midSet, midSeen, sheetsHTML, mergeSheets, coverage, HL, teamwork, twRows };
})();
