/* GNT Prep cloud backup.
   Every browser gets an 8-character progress code. Everything the site keeps in this browser (the gntp_* keys:
   unfinished quizzes, mistakes, best scores, mock history, seen questions) is copied to Firestore under that code
   every 30 seconds and when the page is hidden, and pulled back in when the site opens. Typing the code on another
   phone or browser brings the progress there (merged with whatever that device already has).
   If anything here fails (offline, old browser), the site keeps working exactly as before, on this phone only. */
window.GNTSync = (function () {
  const P = 'gntp_', K_CODE = 'gntp_sync_code', K_META = 'gntp_sync_meta', K_HIDE = 'gntp_sync_hide';
  const OWN = new Set([K_CODE, K_META, K_HIDE]);
  const API = 'https://firestore.googleapis.com/v1/projects/gnt-prep/databases/(default)/documents/progress/';
  const KEY = 'AIzaSyAYPYPcwoHb6S4ecZAUFLFUpRv8uM7Khw8';
  const AB = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no O/0, I/1: easy to read and type
  const MAX = 880000;

  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
  const del = k => { try { localStorage.removeItem(k); } catch (e) { } };
  const meta = () => { try { return JSON.parse(get(K_META) || '{}') || {}; } catch (e) { return {}; } };
  const setMeta = m => set(K_META, JSON.stringify(m));
  const parse = v => { try { return JSON.parse(v); } catch (e) { return v; } };
  const clean = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const pretty = c => c.slice(0, 4) + '-' + c.slice(4);

  function newCode() {
    const a = new Uint32Array(8);
    (window.crypto || window.msCrypto).getRandomValues(a);
    return Array.from(a, x => AB[x % 32]).join('');
  }
  function code() {
    let c = get(K_CODE);
    if (!/^[A-Z0-9]{8}$/.test(c || '')) { c = newCode(); set(K_CODE, c); setMeta({}); }
    return c;
  }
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
    if (/^gntp_miss_/.test(k) && Array.isArray(a) && Array.isArray(b)) return Array.from(new Set(a.concat(b)));
    if (/^gntp_best_/.test(k) && obj(a) && obj(b)) { const o = Object.assign({}, b); for (const m in a) o[m] = Math.max(a[m], m in b ? b[m] : -1); return o; }
    if (/_seen$/.test(k) && obj(a) && obj(b)) { const o = Object.assign({}, b); for (const i in a) o[i] = Math.max(a[i] || 0, b[i] || 0); return o; }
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
        v.s.items.forEach(x => { delete x.e; delete x.n; if (x.k === 'card') delete x.b; });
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
  function hash(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h + ':' + s.length; }

  // ---- talking to the database ------------------------------------------------------------
  async function fetchDoc(c) {
    const r = await fetch(API + c + '?key=' + KEY, { cache: 'no-store' });
    if (r.status === 404) return null;
    if (!r.ok) throw new Error('get ' + r.status);
    const f = (await r.json()).fields || {};
    return { d: f.d && f.d.stringValue };
  }
  async function putDoc(c, d, keep) {
    const body = JSON.stringify({ fields: { d: { stringValue: d }, at: { integerValue: String(Date.now()) }, v: { integerValue: '1' } } });
    const r = await fetch(API + c + '?key=' + KEY, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body, keepalive: !!keep && body.length < 60000 });
    if (!r.ok) throw new Error('put ' + r.status);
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
  async function push(merged, c, keep) {
    const d = await pack(merged);
    if (!d) { emit('toobig'); return; }
    const m = meta(), sig = hash(d);
    if (m.sig === sig && m.pushed) { emit('saved'); return; }
    await putDoc(c, d, keep);
    setMeta(Object.assign(meta(), { pushed: true, sig, keys: Object.keys(merged.data), del: merged.del }));
    emit('saved');
  }
  async function sync() {
    if (busy || !window.fetch || !window.localStorage) return;
    busy = true;
    try {
      let c = code(); const m = meta(); const local = snapshot();
      if (!Object.keys(local.data).length && !m.pushed) { emit('idle'); return; } // nothing to back up yet
      emit('saving');
      const doc = await fetchDoc(c);
      if (doc && !m.pushed) { set(K_CODE, newCode()); setMeta({}); busy = false; return sync(); } // someone else's code: pick another
      let merged = local;
      if (doc) {
        let cloud;
        try { cloud = await dec(doc.d); } catch (e) { emit('oldbrowser'); return; } // never overwrite what we can't read
        merged = merge(local, cloud);
        if (apply(merged, local) && onChange) { try { onChange(); } catch (e) { } }
      }
      setMeta(Object.assign(meta(), { keys: Object.keys(merged.data), del: merged.del }));
      await push(merged, c);
    } catch (e) { emit(navigator.onLine === false ? 'offline' : 'error'); }
    finally { busy = false; }
  }
  async function pushNow() { // page is being hidden or closed: send what we have, quickly
    if (busy) return;
    try { const m = meta(); const local = snapshot(); if (!Object.keys(local.data).length && !m.pushed) return; await push(local, code(), true); } catch (e) { }
  }
  async function useCode(input) {
    const c = clean(input);
    if (!/^[A-Z0-9]{8}$/.test(c)) return { ok: false, msg: 'A code has 8 letters and numbers, like K7Q2-M9XD.' };
    if (c === code()) return { ok: true, msg: 'This browser already uses that code.' };
    let doc;
    try { doc = await fetchDoc(c); } catch (e) { return { ok: false, msg: 'Couldn’t reach the server. Check your internet and try again.' }; }
    if (!doc) return { ok: false, msg: 'No saved progress was found for this code. Check it and try again.' };
    let cloud;
    try { cloud = await dec(doc.d); } catch (e) { return { ok: false, msg: 'This browser is too old to read the saved progress. Try Chrome or update Safari.' }; }
    while (busy) await new Promise(r => setTimeout(r, 200));
    busy = true;
    try {
      const local = snapshot(), merged = merge(local, cloud);
      apply(merged, local);
      set(K_CODE, c);
      setMeta({ pushed: true, keys: Object.keys(merged.data), del: merged.del });
      set(K_HIDE, '1');
      try { await push(merged, c); } catch (e) { }
      return { ok: true, msg: 'Your progress is back ✓' };
    } finally { busy = false; }
  }

  function start(changeHook) {
    onChange = changeHook || null;
    code();
    setTimeout(sync, 1200);
    setInterval(() => { if (document.visibilityState !== 'hidden') sync(); }, 30000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') pushNow(); else sync(); });
    window.addEventListener('pagehide', pushNow);
    window.addEventListener('online', sync);
  }

  return {
    start, sync, useCode,
    code: () => pretty(code()),
    hasProgress: () => localKeys().length > 0,
    promptHidden: () => !!get(K_HIDE),
    hidePrompt: () => set(K_HIDE, '1'),
    state: () => state,
    on: f => listeners.push(f)
  };
})();
