/* GNT Prep accounts and cloud backup.
   Signing up is optional: just a username and a password, no email and no verification (the username is turned
   into an internal sign-in address, <username>@users.gnt-prep.firebaseapp.com, that nobody ever sees or receives).
   While signed in, everything the site keeps in this browser (the gntp_* keys: unfinished quizzes, mistakes, best
   scores, mock history, seen questions, flashcards) is copied to Firestore under users/<username>. To spend few
   reads and writes: it pulls the account's copy when the site opens, when you come back to it and before each save;
   it saves about 15 seconds after you stop changing things (at most every 30 seconds while you keep going), and at
   once when the page is hidden or closed; an idle open page only checks every 10 minutes. Logging in on another phone or browser brings it there,
   merged with whatever that device already has. Signed out, the site works exactly as before, on this phone only. */
window.GNTSync = (function () {
  const P = 'gntp_', K_ACCT = 'gntp_acct', K_META = 'gntp_sync_meta', K_HIDE = 'gntp_sync_hide', K_OUT = 'gnt_sync_out';   // (K_OUT: not gntp_, or a page from before this version would send it to the account)
  const OWN = new Set([K_ACCT, K_META, K_HIDE, K_OUT, 'gntp_sync_code']);
  const KEY = 'AIzaSyAYPYPcwoHb6S4ecZAUFLFUpRv8uM7Khw8';
  const FS = 'https://firestore.googleapis.com/v1/projects/gnt-prep/databases/(default)/documents/users/';
  const IT = 'https://identitytoolkit.googleapis.com/v1/accounts:';
  const ST = 'https://securetoken.googleapis.com/v1/token?key=' + KEY;
  const DOMAIN = '@users.gnt-prep.firebaseapp.com';
  const MAX = 880000;

  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
  const del = k => { try { localStorage.removeItem(k); } catch (e) { } };
  const meta = () => { try { return JSON.parse(get(K_META) || '{}') || {}; } catch (e) { return {}; } };
  const setMeta = m => set(K_META, JSON.stringify(m));
  const parse = v => { try { return JSON.parse(v); } catch (e) { return v; } };
  const cleanUser = s => String(s || '').trim().toLowerCase();
  const okUser = u => /^[a-z0-9._]{3,20}$/.test(u);
  const acct = () => { try { const a = JSON.parse(get(K_ACCT) || 'null'); return a && a.u && a.rt ? a : null; } catch (e) { return null; } };
  const setAcct = a => a ? set(K_ACCT, JSON.stringify(a)) : del(K_ACCT);

  function localKeys() {
    const ks = [];
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.indexOf(P) === 0 && !OWN.has(k)) ks.push(k); } } catch (e) { }
    return ks;
  }

  // ---- what is stored, and how two copies are merged ---------------------------------
  const stamp = v => (v && typeof v === 'object' && !Array.isArray(v)) ? (v.at || v.startedAt || 0) : 0;
  function snapshot() {
    const m = meta(), now = Date.now(), keys = localKeys(), data = {}, gone = Object.assign({}, m.del || {});
    (m.keys || []).forEach(k => { if (keys.indexOf(k) < 0) gone[k] = now; }); // removed here since the last sync
    Object.keys(gone).forEach(k => { if (now - gone[k] > 30 * 864e5) delete gone[k]; });
    keys.forEach(k => { data[k] = parse(get(k)); });
    return { data, del: gone };
  }
  function mergeVal(k, a, b) {
    if (a === undefined) return b; if (b === undefined) return a;
    const obj = x => x && typeof x === 'object' && !Array.isArray(x);
    if (/^gntp_(miss|uns)_/.test(k) && Array.isArray(a) && Array.isArray(b)) return Array.from(new Set(a.concat(b)));   // then the change log decides (merge)
    if (k === 'gntp_mlog' && obj(a) && obj(b)) {   // per question, the later change (into or out of the list) wins
      const o = Object.assign({}, b); for (const i in a) if (i !== 'at' && (!(i in b) || Math.abs(a[i]) > Math.abs(b[i]))) o[i] = a[i]; o.at = Math.max(a.at || 0, b.at || 0); return o;
    }
    if (/^gntp_best_/.test(k) && obj(a) && obj(b)) { const o = Object.assign({}, b); for (const m in a) o[m] = Math.max(a[m], m in b ? b[m] : -1); return o; }
    if (/_seen$/.test(k) && obj(a) && obj(b)) {
      const ra = a._reset || 0, rb = b._reset || 0;
      if (ra !== rb) return ra > rb ? a : b; // one side was reset ("start over"): the newer reset wins
      const o = Object.assign({}, b); for (const i in a) o[i] = Math.max(a[i] || 0, b[i] || 0); return o;
    }
    if (/^gntp_(fc_(st|add|hide)|ease|saqx_m)$/.test(k) && obj(a) && obj(b)) { // flashcards: per card / per lecture, the newer change wins
      const o = Object.assign({}, b); for (const i in a) if (!(i in b) || ((a[i] && a[i].at) || 0) > ((b[i] && b[i].at) || 0)) o[i] = a[i]; return o;
    }
    if (k === 'gntp_fc_log' && obj(a) && obj(b)) { // per study day, keep the larger counts
      const o = Object.assign({}, b); for (const d in a) { const x = a[d] || {}, y = b[d] || {}; o[d] = { n: Math.max(x.n || 0, y.n || 0), r: Math.max(x.r || 0, y.r || 0), ok: Math.max(x.ok || 0, y.ok || 0) }; ['p', 'pl'].forEach(q => { const m = Math.max(x[q] || 0, y[q] || 0); if (m) o[d][q] = m; }); } return o;
    }
    if (k === 'gntp_trk' && obj(a) && obj(b)) {   // My lectures: per lecture the newer tick wins; the settings go with the newer copy
      const n = (a.at || 0) >= (b.at || 0) ? a : b, x = Object.assign({}, b.x || {}), ax = a.x || {};
      for (const i in ax) if (!x[i] || (ax[i].at || 0) > (x[i].at || 0)) x[i] = ax[i];
      return Object.assign({}, n, { x });
    }
    if (k === 'gntp_ospe' && obj(a) && obj(b)) {   // OSPE mode (the same rule as merge() in ospe/app/core.js): every skill, picture, set and station keeps its newer answer, all mocks stay
      const n = (a.at || 0) >= (b.at || 0) ? a : b, nw = (q, i) => { const x = a[q] || {}, r = Object.assign({}, b[q]); for (const j in x) if (!r[j] || (x[j][i] || 0) >= (r[j][i] || 0)) r[j] = x[j]; return r; }, M = new Map();
      (a.m || []).concat(b.m || []).forEach(x => { if (!x) return; const i = x.r || x.at, y = M.get(i); if (!y || y.at < x.at) M.set(i, x); });
      const old = n === a ? b : a, S = Object.assign({}, old.set, n.set), A = a.set || {}, B = b.set || {}, hi = (x, y) => { const z = Object.assign({}, x); for (const i in y || {}) z[i] = Math.max(z[i] || 0, y[i] || 0); return z; };
      if (A.ls || B.ls) S.ls = hi(A.ls, B.ls); if (A.best && B.best) S.best = B.best[0] > A.best[0] || B.best[0] === A.best[0] && B.best[1] < A.best[1] ? B.best : A.best; if (A.lost && B.lost) S.lost = (B.lost.at || 0) > (A.lost.at || 0) ? B.lost : A.lost; if (A.hr && B.hr) { const w = (A.hr.at || 0) >= (B.hr.at || 0) ? A.hr : B.hr, z = w === A.hr ? B.hr : A.hr; S.hr = z.at === w.at && z.d ? Object.assign({}, w, { d: [...new Set([...(w.d || []), ...z.d])] }) : w; } ['gone', 'no'].forEach(i => { const x = Math.max(A[i] || 0, B[i] || 0); if (x) S[i] = x; });
      const o = Object.assign({ at: 0 }, b, a, { k: nw('k', 1), q: nw('q', 1), x: nw('x', 1), v: nw('v', 2), n: nw('n', 2), s: nw('s', 2), m: [...M.values()].sort((x, y) => y.at - x.at).slice(0, 12), set: S, t: Object.assign({}, b.t) }); for (const i in a.t || {}) o.t[i] = Math.max(o.t[i] || 0, a.t[i]);
      const gone = S.gone || 0, one = (x, y) => { const f = r => [r.over ? 1 : 0, r.i || 0, r.mk || 0, Object.keys(r.ticks || {}).length, JSON.stringify(r.ans || {}).length], p = f(x), q = f(y), k = p.findIndex((v, j) => v !== q[j]), [w, l] = k < 0 || p[k] > q[k] ? [x, y] : [y, x], o = j => Object.assign({}, l[j], w[j]); return Object.assign({}, w, { ans: o('ans'), ticks: o('ticks') }, w.said || l.said ? { said: o('said') } : {}); }, Z = [n.run, a.run, b.run].filter(x => x && x.at > gone && !o.m.some(m => m.r === x.at)), R = Z.length ? Z.filter(x => x.at === Z[0].at).reduce(one) : null; if (R) o.run = R; else delete o.run; o.at = Math.max(a.at || 0, b.at || 0); return o;
    }
    if (k === 'gntp_sheets' && obj(a) && obj(b) && window.GNTMore) return GNTMore.mergeSheets(a, b);   // people's own track sheets: per lecture the newer tick
    if (/^gntp_hl_/.test(k) && obj(a) && obj(b) && window.GNTMore) return GNTMore.HL.merge(a, b);   // highlights: every one from both, the newer change of each
    if (k === 'gntp_rev' && obj(a) && obj(b) && window.GNTRev) return GNTRev.merge(a, b);   // reviews and weekly revisions: every answer from both
    if (k === 'gntp_out' && obj(a) && obj(b) && window.GNTOut) return GNTOut.merge(a, b);   // answers given on the widget or with Claude: keep every one
    if (k === 'gntp_qz_wx' && obj(a) && obj(b)) return Object.assign({}, b, a, { at: Math.max(a.at || 0, b.at || 0) });   // widget quiz answers already added
    if (k === 'gntp_fc_wx' && obj(a) && obj(b)) return Object.assign({}, b, a);   // widget ratings already added: keep every one
    if (k === 'gntp_mock_hdel' && a && b && typeof a === 'object' && typeof b === 'object') {   // deleted past mocks: keep every deletion
      return { c: Math.max(a.c || 0, b.c || 0), x: Object.assign({}, b.x || {}, a.x || {}), at: Math.max(a.at || 0, b.at || 0) };
    }
    if (k === 'gntp_mock_hist' && Array.isArray(a) && Array.isArray(b)) {
      const m = new Map(); a.concat(b).forEach(x => { if (x && x.at) m.set(x.at, x); });
      return Array.from(m.values()).sort((x, y) => y.at - x.at).slice(0, 50);
    }
    const sa = stamp(a), sb = stamp(b);
    if (sa || sb) return sa >= sb ? a : b;
    return a;
  }
  function merge(A, B) {
    const gone = Object.assign({}, B.del || {});
    for (const k in (A.del || {})) gone[k] = Math.max(gone[k] || 0, A.del[k]);
    const bd = B.data || {}, data = {};
    Array.from(new Set(Object.keys(A.data).concat(Object.keys(bd)))).forEach(k => {
      const v = mergeVal(k, A.data[k], bd[k]);
      if (v === undefined) return;
      if (gone[k] && stamp(v) && stamp(v) <= gone[k]) return; // finished or discarded on some device
      data[k] = v;
    });
    // My mistakes / Unsure: the merged lists hold every id either copy had; the change log takes out what was cleared later
    // and puts back what was added later, so clearing a question on one device sticks everywhere
    const L = data.gntp_mlog;
    if (L && typeof L === 'object') Object.keys(L).forEach(k => {
      if (k === 'at') return; const p = k.split('|'); if (p.length !== 3) return;
      const key = (p[0] === 'm' ? 'gntp_miss_' : p[0] === 'u' ? 'gntp_uns_' : '') + p[1]; if (key.length === p[1].length) return;
      const cur = Array.isArray(data[key]) ? data[key] : [], has = cur.indexOf(p[2]) >= 0;
      if (L[k] > 0 && !has) data[key] = cur.concat([p[2]]);
      else if (L[k] < 0 && has) { const nx = cur.filter(x => x !== p[2]); if (nx.length) data[key] = nx; else delete data[key]; }
    });
    return { data, del: gone };
  }
  function apply(merged, local) {
    let changed = false;
    Object.keys(merged.data).forEach(k => {
      const s = typeof merged.data[k] === 'string' ? merged.data[k] : JSON.stringify(merged.data[k]);
      if (get(k) !== s) { set(k, s); changed = true; }
    });
    Object.keys(local.data).forEach(k => { if (!(k in merged.data)) { del(k); changed = true; } });
    return changed;
  }
  // the cloud copy leaves out text the site reloads anyway (explanations, notes pointers, model answers)
  function slim(data) {
    const out = {};
    Object.keys(data).forEach(k => {
      let v = data[k];
      if (/^gntp_run_/.test(k) && v && v.s && Array.isArray(v.s.items)) {
        v = JSON.parse(JSON.stringify(v));
        v.s.items.forEach(x => { delete x.e; delete x.n; delete x.w; if (x.k === 'card') { delete x.b; delete x.s; delete x.also; delete x.cf; } });
      }
      out[k] = v;
    });
    return out;
  }

  // ---- packing (gzip when the browser can) ----------------------------------------------
  async function enc(obj) {
    const s = JSON.stringify(obj);
    if (window.CompressionStream) {
      try {
        const st = new Blob([s]).stream().pipeThrough(new CompressionStream('gzip'));
        const u = new Uint8Array(await new Response(st).arrayBuffer());
        let bin = ''; for (let i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
        return 'g:' + btoa(bin);
      } catch (e) { }
    }
    return 'j:' + s;
  }
  async function dec(d) {
    if (!d) return null;
    if (d.indexOf('j:') === 0) return JSON.parse(d.slice(2));
    if (d.indexOf('g:') === 0) {
      if (!window.DecompressionStream) throw new Error('old browser');
      const bin = atob(d.slice(2)), u = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      const st = new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'));
      return JSON.parse(await new Response(st).text());
    }
    throw new Error('unknown format');
  }
  // the same progress, whatever the order of its keys and lists; unfinished quizzes left out (the oldest may be missing in the account on purpose)
  const canon = x => JSON.stringify(x, (k, v) => k.indexOf('gntp_run_') === 0 ? undefined : Array.isArray(v) && v.every(y => typeof y === 'string') ? v.slice().sort() : v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v).sort().reduce((o, i) => { o[i] = v[i]; return o; }, {}) : v);
  function hash(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h + ':' + s.length; }

  // ---- signing in and talking to the database ----------------------------------------------
  async function idToken() {
    const a = acct(); if (!a) throw new Error('signed out');
    if (a.id && a.exp > Date.now() + 60000) return a.id;
    const r = await fetch(ST, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(a.rt) });
    if (r.status === 400 || r.status === 401 || r.status === 403) { setAcct(null); del(K_HIDE); set(K_OUT, a.u); emit('signedout'); throw new Error('signed out'); } // login refused or account removed: Home and You say so: sign out, keep progress on the phone
    if (!r.ok) throw new Error('token ' + r.status);
    const j = await r.json();
    setAcct({ u: a.u, rt: j.refresh_token, id: j.id_token, exp: Date.now() + (+j.expires_in || 3600) * 1000 });
    return j.id_token;
  }
  async function fetchDoc(u) {
    const r = await fetch(FS + encodeURIComponent(u), { cache: 'no-store', headers: { Authorization: 'Bearer ' + await idToken() } });
    if (r.status === 404) return null;
    if (!r.ok) throw new Error('get ' + r.status);
    const j = await r.json(), f = j.fields || {};
    return { d: f.d && f.d.stringValue, t: j.updateTime };
  }
  // The record is only replaced if it is still the one this page has read (its time, `seen`): another device may have saved since, and what it
  // saved must never be written over by a page that doesn't know it. Then nothing is written here: the answers stay in this browser and go with the next sync.
  let seen = null;   // {u, t: the record's time, '' = there is none yet, same: false when the account lacks something this browser has}
  async function putDoc(u, d, keep) {
    const body = JSON.stringify({ fields: { d: { stringValue: d }, at: { integerValue: String(Date.now()) }, v: { integerValue: '1' } } });
    // 'mask' only shortens the reply: the whole record is saved, and the database answers with the time instead of sending the record back
    const r = await fetch(FS + encodeURIComponent(u) + '?mask.fieldPaths=at' + (seen && seen.u === u && seen.t ? '&currentDocument.updateTime=' + encodeURIComponent(seen.t) : ''), { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await idToken() }, body, keepalive: !!keep && body.length < 60000 });
    if (r.status === 400 || r.status === 409 || r.status === 412) { const w = await r.text().catch(() => ''); if (/FAILED_PRECONDITION|ABORTED|does not match/.test(w)) { seen = null; throw new Error('changed'); } }
    if (!r.ok) throw new Error('put ' + r.status);
    const j = await r.json().catch(() => null); seen = j && j.updateTime ? { u, t: j.updateTime, same: true } : null;
  }
  async function pack(merged) {
    const data = slim(merged.data);
    let d = await enc({ data, del: merged.del });
    // too big for one record: drop the oldest unfinished quizzes from the cloud copy (they stay on this phone)
    const runs = Object.keys(data).filter(k => /^gntp_run_/.test(k)).sort((a, b) => stamp(data[a]) - stamp(data[b]));
    while (d.length > MAX && runs.length) { delete data[runs.shift()]; d = await enc({ data, del: merged.del }); }
    return d.length > MAX ? null : d;
  }

  // ---- the sync itself ----------------------------------------------------------------------------
  let busy = false, state = { s: 'idle', at: 0 }, listeners = [], onChange = null;
  const emit = (s) => { state = { s, at: s === 'saved' ? Date.now() : state.at }; listeners.forEach(f => { try { f(state); } catch (e) { } }); };
  async function push(merged, u, keep) {
    const d = await pack(merged);
    if (!d) { emit('toobig'); return; }
    const m = meta(), sig = hash(d);
    if (m.sig === sig && !(seen && seen.u === u && seen.same === false)) { emit('saved'); return; }
    await putDoc(u, d, keep);
    setMeta(Object.assign(meta(), { sig, keys: Object.keys(merged.data), del: merged.del }));
    emit('saved');
  }
  // ---- flashcard ratings made in Claude (Home Screen widget / chats) through the GNT Prep connector ----------------------------
  // The connector never writes the progress record: it leaves each rating in a separate inbox, wq/<username>, which only that account
  // can open. Accounts that never set up a widget have no inbox: for them this is one small look every 10 minutes.
  const K_WUSE = 'gntp_wuse', usesWidget = () => !!get(K_WUSE) || !!get('gntp_claude'), widgetOn = () => { if (!get(K_WUSE)) set(K_WUSE, JSON.stringify({ at: Date.now(), on: 1 })); };
  let inboxSeen = null, inboxAt = 0, inboxU = '';
  async function fetchInbox(u) {
    if (!usesWidget() && inboxU === u && Date.now() - inboxAt < 570000) return null;
    inboxAt = Date.now(); inboxU = u;
    try {
      const r = await api('wq/' + encodeURIComponent(u));
      if (!r.ok) return null;
      widgetOn();
      const j = await r.json(), f = j.fields || {};
      const v = f.j ? JSON.parse(f.j.stringValue) : {};
      return { r: Array.isArray(v.r) ? v.r : [], t: j.updateTime };
    } catch (e) { return null; }   // the inbox never stops a sync
  }
  function addInbox(merged, list) {   // each rating once: the card's state if it is newer, and today's counts
    const D = merged.data, done = Object.assign({}, D.gntp_fc_wx || {}), S = Object.assign({}, D.gntp_fc_st || {}), L = Object.assign({}, D.gntp_fc_log || {});
    let n = 0;
    list.slice().sort((a, b) => a.at - b.at).forEach(e => {
      if (!e || !e.rid || !e.id || !e.st || done[e.rid]) return;
      if (!S[e.id] || (S[e.id].at || 0) < e.at) S[e.id] = e.st;
      if (e.day && (e.kind === 'n' || e.kind === 'r')) { const x = Object.assign({ n: 0, r: 0, ok: 0 }, L[e.day]); x[e.kind]++; if (e.ok) x.ok++; L[e.day] = x; }
      done[e.rid] = e.at; n++;
    });
    if (!n) return;
    const now = Date.now(); Object.keys(done).forEach(k => { if (now - done[k] > 40 * 864e5) delete done[k]; });
    D.gntp_fc_st = S; D.gntp_fc_log = L; D.gntp_fc_wx = done;
  }
  async function clearInbox() {   // after the ratings are saved in the progress record; only if nothing new arrived meanwhile
    const q = quizSeen; quizSeen = null; if (q) conn('ack', { aids: q });   // not waited for: if it is lost, the same answers come again and are recognised
    const s = inboxSeen; inboxSeen = null; if (!s) return;
    try { await api('wq/' + encodeURIComponent(s.u) + '?currentDocument.updateTime=' + encodeURIComponent(s.t), { method: 'DELETE' }); } catch (e) { }
  }
  // ---- quiz answers made on the Home Screen widget ---------------------------------------------------------------------------
  // They wait on the connector until they are in the saved progress here. They count like subject practice: the question is seen,
  // and a wrong one goes to My mistakes (and brings its flashcard back sooner). Only for accounts that use the widget, and never as
  // part of a save: the answers are asked for on the side, and join the next save once they are here. A slow or broken connector
  // can't hold up anyone's progress.
  const CONN = 'https://gnt-prep-connector.samah-pics20.workers.dev/w/site';
  let quizSeen = null, quizGot = null, quizAt = 0, asking = false;
  async function askQuiz(soon) {
    const a = acct(); if (!a || !usesWidget() || asking || quizGot || Date.now() - quizAt < (soon ? 20000 : 300000)) return;
    asking = true; quizAt = Date.now();
    try { const r = await conn('waiting'); if (r && Array.isArray(r.q) && (r.q.length || (r.todo || []).length) && acct() && acct().u === a.u) { quizGot = { u: a.u, q: r.q, todo: r.todo || [] }; setTimeout(sync, busy ? 3000 : 0); } } finally { asking = false; }
  }
  async function conn(op, more) {
    const a = acct(); if (!a) return null;
    const stop = window.AbortController ? new AbortController() : null, T = stop && setTimeout(() => stop.abort(), 12000);
    try { const r = await fetch(CONN, { method: 'POST', signal: stop ? stop.signal : undefined, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ u: a.u, rt: a.rt, op }, more || {})) }); return r.ok ? await r.json() : null; } catch (e) { return null; } finally { clearTimeout(T); }
  }
  function addQuiz(merged, list) {
    const D = merged.data, done = Object.assign({}, D.gntp_qz_wx || {}), seen = Object.assign({}, D.gntp_subj_seen || {}), L = Object.assign({}, D.gntp_mlog || {}), wrong = {}; let n = 0;
    list.slice().sort((a, b) => a.at - b.at).forEach(e => {
      if (!e || !e.aid || !e.id || !/^[a-z0-9-]{3,60}$/.test(e.slug || '') || done[e.aid]) return;
      done[e.aid] = e.at; n++; seen[e.id] = (seen[e.id] || 0) + 1; if (window.GNTOut) GNTOut.add(D, e); if (window.GNTRev) GNTRev.fromOut(D, e);
      if (e.ok) return;
      (wrong[e.slug] = wrong[e.slug] || []).push(e.id);
      const lk = 'm|' + e.slug + '|' + e.id, key = 'gntp_miss_' + e.slug; if (Math.abs(L[lk] || 0) >= e.at) return;   // cleared or added again since
      const cur = Array.isArray(D[key]) ? D[key] : []; if (cur.indexOf(e.id) < 0) D[key] = cur.concat([e.id]);
      L[lk] = e.at; L.at = Date.now();
    });
    if (!n) return null;
    const now = Date.now(); Object.keys(done).forEach(k => { if (k !== 'at' && now - done[k] > 40 * 864e5) delete done[k]; });
    done.at = now; D.gntp_qz_wx = done; D.gntp_subj_seen = seen; if (Object.keys(wrong).length) D.gntp_mlog = L;
    return wrong;
  }
  // what the person asked Claude to do: tick a lecture as studied, add its flashcards to the daily review (or take them out). The same
  // records as the site's own buttons write; a newer change made here wins, and the same wish coming twice changes nothing.
  function addTodo(merged, list) {
    const D = merged.data, now = Date.now(); let n = 0;
    list.slice().sort((a, b) => a.at - b.at).forEach(e => {
      if (!e || !(e.at > 0) || !/^[a-z0-9-]{3,60}$/.test(e.slug || '')) return; const at = Math.min(e.at, now);
      if (e.k === 'add') { const m = Object.assign({}, D.gntp_fc_add || {}); if (((m[e.slug] || {}).at || 0) >= at) return; m[e.slug] = { on: e.on ? 1 : 0, at }; D.gntp_fc_add = m; n++; }
      else if (e.k === 'flag' && e.id) {   // a flag put on or taken off on the widget: the Flagged list and its change log, as the flag in a quiz does
        const L = Object.assign({}, D.gntp_mlog || {}), lk = 'u|' + e.slug + '|' + e.id, key = 'gntp_uns_' + e.slug; if (Math.abs(L[lk] || 0) >= at) return;
        const cur = (Array.isArray(D[key]) ? D[key] : []).filter(i => i !== e.id); if (e.on) cur.push(e.id); if (cur.length) D[key] = cur; else delete D[key]; L[lk] = e.on ? at : -at; L.at = now; D.gntp_mlog = L; n++; }
      else if (e.k === 'std' && Array.isArray(e.rows)) { const v = Object.assign({}, D.gntp_trk || {}), x = Object.assign({}, v.x || {}); let c = 0;
        e.rows.slice(0, 20).forEach(id => { if (typeof id !== 'string' || ((x[id] || {}).at || 0) >= at) return; x[id] = Object.assign({}, x[id], e.on ? { s: 1, l: 0 } : { s: 0 }, { at }); c++; });
        if (c) { v.x = x; v.at = Math.max(v.at || 0, at); D.gntp_trk = v; n++; } }
    });
    return n > 0;
  }
  async function pullMerge(u) { // bring the account's copy in, merged with this browser's; returns the merged set
    const doc = await fetchDoc(u), cloud = doc ? await dec(doc.d) : null; // dec throws on an old browser: never overwrite what we can't read
    const wx = await fetchInbox(u); if ((acct() || {}).u !== u) throw new Error('signed out'); const local = snapshot();   // taken only now: nothing is awaited between here and apply(), so an answer given during the download is never written over
    let merged = cloud ? merge(local, cloud) : local; seen = { u, t: doc ? doc.t : '', same: !cloud || canon(slim(merged.data)) === canon(cloud.data) };
    if (wx) addInbox(merged, wx.r);
    const ql = quizGot && quizGot.u === u ? quizGot.q : [], tl = quizGot && quizGot.u === u ? quizGot.todo : [], wrong = ql.length ? addQuiz(merged, ql) : null, did = tl.length ? addTodo(merged, tl) : false;
    if (doc || (wx && wx.r.length) || wrong || did) {
      applying = true; let ch; try { ch = apply(merged, local); } finally { applying = false; }
      if (ch && onChange) { try { onChange(); } catch (e) { } }
    }
    inboxSeen = wx && wx.r.length ? { u, t: wx.t } : null;
    if (ql.length || tl.length) { quizSeen = ql.concat(tl).map(e => e.aid); quizGot = null; }
    if (wrong && window.GNTCards) Object.keys(wrong).forEach(s => { try { GNTCards.bump(s, wrong[s]); } catch (e) { } });
    setMeta(Object.assign(meta(), { keys: Object.keys(merged.data), del: merged.del }));
    return merged;
  }
  // dirtyAt: when the site last changed its saved progress (merging in the account's copy doesn't count)
  let lastSync = 0, dirtyAt = 0, applying = false;
  try {
    const S = Storage.prototype, oSet = S.setItem, oDel = S.removeItem;
    const mark = (st, k) => { if (st === window.localStorage && !applying && typeof k === 'string' && k.indexOf(P) === 0 && !OWN.has(k)) dirtyAt = Date.now(); };
    S.setItem = function (k, v) { const r = oSet.call(this, k, v); mark(this, k); return r; };
    S.removeItem = function (k) { const r = oDel.call(this, k); mark(this, k); return r; };
  } catch (e) { }
  const saved = t0 => { lastSync = Date.now(); if (dirtyAt <= t0) dirtyAt = 0; };
  async function sync() {
    const a = acct();
    if (busy || !a || !window.fetch) return;
    busy = true;
    const t0 = Date.now();
    try {
      emit('saving'); for (let i = 0; ; i++) { try { await push(await pullMerge(a.u), a.u); break; } catch (e) { if (e.message !== 'changed' || i > 3) throw e; await new Promise(r => setTimeout(r, 200 + Math.random() * 600)); } }   // another device saved in between: read again, merge again
      saved(t0); await clearInbox(); setTimeout(askQuiz, 50); }
    catch (e) { if (acct()) emit(/old browser|format/.test(e.message) ? 'oldbrowser' : navigator.onLine === false ? 'offline' : 'error'); }
    finally { busy = false; }
  }
  async function pushNow() { // page is being hidden or closed: send what we have, quickly
    const a = acct(); if (busy || !a || !(seen && seen.u === a.u)) return;   // this page has not read the account yet: what is new here waits in this browser for the next sync
    const t0 = Date.now();
    try { await push(snapshot(), a.u, true); saved(t0); } catch (e) { }
  }
  const ERR = {
    EMAIL_EXISTS: 'That username is taken. Try another one.',
    INVALID_LOGIN_CREDENTIALS: 'Wrong username or password.', EMAIL_NOT_FOUND: 'Wrong username or password.', INVALID_PASSWORD: 'Wrong username or password.',
    USER_DISABLED: 'This account has been turned off.',
    TOO_MANY_ATTEMPTS_TRY_LATER: 'Too many tries. Wait a few minutes and try again.'
  };
  async function enter(kind, user, pass) {
    const u = cleanUser(user);
    if (!okUser(u)) return { ok: false, msg: 'Usernames are 3–20 letters, numbers, dots or underscores (no spaces).' };
    if (String(pass || '').length < 6) return { ok: false, msg: 'Passwords need at least 6 characters.' };
    while (busy) await new Promise(r => setTimeout(r, 200));
    busy = true;
    try {
      let r;
      try { r = await fetch(IT + (kind === 'signup' ? 'signUp' : 'signInWithPassword') + '?key=' + KEY, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: u + DOMAIN, password: String(pass), returnSecureToken: true }) }); }
      catch (e) { return { ok: false, msg: 'Couldn’t reach the server. Check your internet and try again.' }; }
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { const code = ((j.error && j.error.message) || '').split(' ')[0]; return { ok: false, msg: ERR[code] || (code === 'WEAK_PASSWORD' ? 'Passwords need at least 6 characters.' : 'Something went wrong. Try again.') }; }
      setAcct({ u, rt: j.refreshToken, id: j.idToken, exp: Date.now() + (+j.expiresIn || 3600) * 1000 });
      setMeta({}); set(K_HIDE, '1'); del(K_OUT);
      const t0 = Date.now();
      try { for (let i = 0; ; i++) { try { await push(await pullMerge(u), u); break; } catch (e) { if (e.message !== 'changed' || i > 3) throw e; await new Promise(r => setTimeout(r, 300)); } } saved(t0); await clearInbox(); }
      catch (e) { if (/old browser|format/.test(e.message)) { setAcct(null); return { ok: false, msg: 'This browser is too old to load your saved progress. Try Chrome or update Safari.' }; } emit('error'); }
      return { ok: true, msg: kind === 'signup' ? 'Account created ✓ Your progress is saved to it.' : 'Welcome back, ' + u + ' ✓' };
    } finally { busy = false; }
  }
  async function signOut() {
    const a = acct(); if (!a) return { ok: true };
    while (busy) await new Promise(r => setTimeout(r, 200));
    busy = true;
    try { for (let i = 0; ; i++) { try { const merged = await pullMerge(a.u); setMeta(Object.assign(meta(), { sig: '' })); await push(merged, a.u); break; } catch (e) { if (e.message !== 'changed' || i > 3) throw e; await new Promise(r => setTimeout(r, 300)); } } }
    catch (e) { busy = false; return { ok: false, msg: 'You’re offline, so your latest progress isn’t saved yet. Try again when you’re online.' }; }
    // signed out: this browser starts fresh (the progress is safe in the account)
    localKeys().forEach(del); setAcct(null); setMeta({}); del(K_HIDE); del(K_OUT); busy = false; emit('idle');
    return { ok: true };
  }

  function start(changeHook) {
    onChange = changeHook || null;
    del('gntp_sync_code'); // from the short-lived code version
    setTimeout(sync, 1200);
    // while the page is on screen: save 15 s after the last change (a real stop, not the pause between two cards),
    // and at most every 30 s while changes keep coming;
    // with nothing to save, just check the account every 10 minutes
    setInterval(() => {
      if (document.visibilityState === 'hidden' || !acct()) return;
      const now = Date.now(), since = now - lastSync;
      if ((dirtyAt && now - dirtyAt >= 15000 && since >= 15000) || (dirtyAt && since >= 30000) || since >= 600000) sync();
    }, 2000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') pushNow(); else { sync(); setTimeout(() => askQuiz(true), 1500); } });
    window.addEventListener('pagehide', pushNow);
    window.addEventListener('online', sync);
  }

  // an authenticated call to the database (path under documents/); what each account may read is decided by the database rules
  async function api(path, opt) {
    opt = opt || {};
    const h = Object.assign({ Authorization: 'Bearer ' + await idToken() }, opt.body ? { 'Content-Type': 'application/json' } : {});
    return fetch(FS.replace(/users\/$/, '') + path, { method: opt.method || 'GET', cache: 'no-store', headers: h, body: opt.body });
  }

  return {
    start, sync, signOut, api,
    signUp: (u, p) => enter('signup', u, p),
    logIn: (u, p) => enter('login', u, p),
    user: () => { const a = acct(); return a ? a.u : null; },
    hasProgress: () => localKeys().length > 0,
    promptHidden: () => !!get(K_HIDE),
    outAs: () => (acct() ? '' : get(K_OUT) || ''),   // the username whose login was refused
    hidePrompt: () => set(K_HIDE, '1'),
    state: () => state,
    on: f => listeners.push(f),
    // where the 445 teamwork pages are: next to the private copy; for everyone else on the connector, behind a link that only a signed-in account gets (good for two days, asked for once a day)
    async pages() {
      if (/^\/lab\//.test(location.pathname) || /^(127\.|localhost)/.test(location.hostname)) return 'tw/';
      const a = acct(); if (!a) return null; const day = Math.floor(Date.now() / 864e5); let c = null; try { c = JSON.parse(localStorage.getItem('gnt_twt') || 'null'); } catch (e) { }
      if (!(c && c.u === a.u && c.day === day && c.t)) { const r = await conn('tw'); if (r && r.t) { c = { u: a.u, day, t: r.t }; try { localStorage.setItem('gnt_twt', JSON.stringify(c)); } catch (e) { } } else if (!(c && c.u === a.u && day - c.day < 2)) return null; }
      return CONN.replace('/w/site', '/t/') + c.t + '/';
    },
    // where OSPE mode's pictures and texts are. The link holds for weeks, so a browser keeps the pictures it has seen; again: ask for a new one
    async ospe(again) {
      if (/^\/lab\//.test(location.pathname) || /^(127\.|localhost)/.test(location.hostname)) return 'os/';
      const a = acct(); if (!a) return null; const now = Date.now(); let c = null; try { c = JSON.parse(localStorage.getItem('gnt_ost') || 'null'); } catch (e) { }
      if (again || !(c && c.u === a.u && c.o && now < c.till - 2 * 864e5)) { const r = await conn('ospe'); if (r && r.o) { c = { u: a.u, o: r.o, till: r.till }; try { localStorage.setItem('gnt_ost', JSON.stringify(c)); } catch (e) { } } else if (!(c && c.u === a.u && now < c.till)) return null; }
      return CONN.replace('/w/site', '/o/') + c.o + '/';
    },
    // Get the widget: on an iPhone the install page opens already signed in (the same sign-in this page has); Android signs in inside its app
    widget(ios) {
      const a = acct(), at = CONN.replace('/w/site', ios ? '/iphone' : '/app'); widgetOn(); dirtyAt = dirtyAt || Date.now(); pushNow();
      if (!ios || !a) { location.href = at; return; }
      const f = document.createElement('form'); f.method = 'POST'; f.action = at; f.style.display = 'none';
      [['u', a.u], ['rt', a.rt]].forEach(([k, v]) => { const i = document.createElement('input'); i.type = 'hidden'; i.name = k; i.value = v; f.appendChild(i); });
      document.body.appendChild(f); f.submit(); f.remove();
    }
  };
})();
