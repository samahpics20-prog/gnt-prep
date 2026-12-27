/* GNT Prep: under a SAQ's full-mark answer, the Gift's own answer and whether it is enough this year. Switched on or off where a SAQ exam is set up
   (gntp_giftans {on, at}, saved with the account; off until switched on). giftans.json: {SAQ id: {g: the Gift's answer as written, v: ok | mid | bad, h: title, w: why}} */
window.GNTGift = (function () {
  const READY = false;   // lab/launch.mjs writes false here until Hamad has approved the comparison: then nothing of it shows on the public site
  let D = null, P = null; const T = { ok: 'Was it enough? Yes', mid: 'Was it enough? Not fully', bad: 'Was it enough? No, it clashes' };
  const on = () => { if (!READY) return false; try { const c = JSON.parse(localStorage.getItem('gntp_giftans') || 'null'); return !!c && c.on === 1; } catch (e) { return false; } };
  const set = v => { try { localStorage.setItem('gntp_giftans', JSON.stringify({ on: v ? 1 : 0, at: Date.now() })); } catch (e) { } if (v) load(); };
  const load = () => D ? Promise.resolve(D) : P || (P = fetch('giftans.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : Promise.reject()).then(j => D = j).catch(() => { P = null; return {}; }));
  const html = id => { const x = on() && D && D[id]; return x ? '<div class="ga"><div class="gaa"><b class="gat">' + gi('gift', 18) + 'The Gift’s answer</b>' + x.g + '</div><div class="gav ' + x.v + '"><b class="gat">' + T[x.v] + '</b><p><b>' + x.h + '.</b></p>' + x.w + '</div></div>' : ''; };
  // a question of an exam can join several of the Gift's: each of its answers under its own question, with one line on whether it is enough
  const E = t => String(t).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])), SAY = { ok: 'Enough', mid: 'Not fully enough', bad: 'It clashes' };
  const all = ids => { const L = [...new Set(ids || [])].filter(id => D && D[id]); return !on() || !L.length ? '' : L.length === 1 ? html(L[0]) : '<div class="ga"><div class="gaa"><b class="gat">' + gi('gift', 18) + 'The Gift’s answers</b>' + L.map(id => { const x = D[id]; return '<div class="gam"><p class="gaq">' + E(x.q) + '</p>' + x.g + '<div class="gas ' + x.v + '"><b>' + SAY[x.v] + (x.v === 'ok' ? '' : ': ' + E(x.h[0].toLowerCase() + x.h.slice(1))) + '</b>' + (x.v === 'ok' ? '' : x.w) + '</div></div>'; }).join('') + '</div></div>'; };
  const has = id => !!(on() && D && D[id]);
  const node = id => { const h = html(id); if (!h) return null; const d = document.createElement('div'); d.innerHTML = h; return d.firstChild; };
  // the answers that only told what the Gift says are not needed when its answer is shown
  const full = (id, b) => has(id) ? (b || []).filter(p => typeof p !== 'string' || !/^The Gift.s key/.test(p)) : b;
  const row = () => !READY ? '' : '<div class="garow"><span class="tx"><b>Compare with the Gift’s answer</b><span>Under the full-mark answer: what the Gift wrote, and if it’s still enough</span></span><button type="button" class="emsw" id="gasw" role="switch" aria-checked="' + on() + '" aria-label="Compare with the Gift’s answer"><span></span></button></div>';
  const wire = () => { const b = document.getElementById('gasw'); if (b) b.onclick = () => { set(!on()); b.setAttribute('aria-checked', on()); }; };
  const s = document.createElement('style'); s.textContent = `.ga{display:grid;gap:10px;margin:14px 0 4px;font-size:.97em;line-height:1.55}.ga>div{border-radius:26px;padding:16px 18px}.ga .gat{display:flex;align-items:center;gap:7px;font-weight:800;margin:0 0 5px;font-size:15px}.ga ul,.ga ol{margin:0;padding-left:20px}.ga li+li{margin-top:5px}.ga p{margin:0}.ga p+ul{margin-top:6px}.ga table{border-collapse:collapse;width:100%;font-size:14px}.ga td,.ga th{border:0;border-top:1px solid color-mix(in srgb,currentColor 18%,transparent);padding:7px 7px 7px 0;text-align:left;vertical-align:top;background:none;color:inherit}.ga tr:first-child>*{border-top:0}
  .gaa{background:#FFF4D6;color:#3B2F0B}.gav.ok{background:#E2F6EA;color:#0F2E20}.gav.ok .gat{color:#0B6B42}.gav.mid{background:#FDEBD3;color:#3A2509}.gav.mid .gat{color:#8A4A08}.gav.bad{background:#FDE7E4;color:#3A1410}.gav.bad .gat{color:#A9231B}
  @media (prefers-color-scheme:dark){.gaa{background:#33290F;color:#F7ECCB}.gav.ok{background:#0F2E20;color:#DDF5E8}.gav.ok .gat{color:#6EE7A8}.gav.mid{background:#35240D;color:#F9E7CF}.gav.mid .gat{color:#FBBF6A}.gav.bad{background:#3A1613;color:#FBE0DD}.gav.bad .gat{color:#FDA49D}}
.gam+.gam{margin-top:12px;padding-top:12px;border-top:1px solid color-mix(in srgb,currentColor 16%,transparent)}.gaq{font-weight:700;margin:0 0 4px!important}.gas{margin-top:8px;padding:8px 11px;border-radius:18px;font-size:.95em}.gas.ok{background:#E2F6EA;color:#0B5A3A}.gas.mid{background:#FFE3BD;color:#5A3307}.gas.bad{background:#FBD9D4;color:#6B1A12}
  @media (prefers-color-scheme:dark){.gas.ok{background:#0F2E20;color:#8AF0BB}.gas.mid{background:#4A3110;color:#FCD9A5}.gas.bad{background:#4A1A16;color:#FFC4BC}}
  .garow{display:flex;align-items:center;gap:12px;margin-top:14px;padding:12px 0 0;min-height:56px;border-top:1px solid var(--border)}.garow .tx{flex:1;min-width:0}.garow .tx b,.garow .tx span{display:block}.garow .tx span{font-size:14px;line-height:1.4;color:var(--text-secondary)}`; document.head.appendChild(s);
  if (on()) setTimeout(load, 1200);
  return { on, set, load, html, all, node, has, full, row, wire };
})();
