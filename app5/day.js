/* When a day ends. Someone who studies until 3 in the morning has not started the next day yet, so on the whole site a day of study ends at an hour of the night
   (gntp_dayend {v: 0, 3, 4, 5 or 6, at}, saved with the account; 5 when nothing was chosen) and never while the person is still studying: what was ticked or answered
   in the 90 minutes before the end moves it to 90 minutes after that, again and again, at the latest to 9 in the morning.
     gntp_late_seen {'2026-12-31': time of the last thing done before that morning's end}, written only in those hours (the account keeps the later of two: sync.js, "_seen")
   Nothing that is saved changes: a tick keeps its real time, and GNTDay.of() says which day it belongs to, also for the nights before this existed.
   A day is written as its own midnight (like new Date(2026, 11, 30)), whatever its real beginning and end are. Dates of exams stay real dates. */
window.GNTDay = (function () {
  const K = 'gntp_dayend', KL = 'gntp_late_seen', DEF = 5, HOURS = [0, 3, 4, 5, 6], LAST = 9, STOP = 90 * 60e3;
  const at = (d, n, h) => +new Date(d.getFullYear(), d.getMonth(), d.getDate() + (n || 0), h || 0), key0 = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  let raw, memo = {}; const late = () => { let s = null; try { s = localStorage.getItem(KL); } catch (e) { } if (s !== raw) { raw = s; try { const v = JSON.parse(s || '{}'); memo = v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (e) { memo = {}; } } return memo; };
  let rawE, hour = DEF; const end = () => { let s = null; try { s = localStorage.getItem(K); } catch (e) { } if (s !== rawE) { rawE = s; try { const v = JSON.parse(s || 'null'); hour = v && HOURS.includes(v.v) ? v.v : DEF; } catch (e) { hour = DEF; } } return hour; };
  /** The moment, on this calendar date, when the day before it ends. */
  const over = D => { const d = new Date(D), b = at(d, 0, end()), x = late()[key0(d)]; return x >= b - STOP && x <= at(d, 0, LAST) ? Math.max(b, Math.min(at(d, 0, LAST), x + STOP)) : b; };
  const plus = (D, n) => at(new Date(D), n), day = t => { const d = new Date(t); return at(d, 0); };
  /** The day that a moment belongs to (now, if none is given). */
  const of = t => { t = t === undefined ? Date.now() : +t; const D = day(t); return t < over(D) ? plus(D, -1) : D; };
  // Who studies here without having chosen gets the usual end written down (at: 1, so any real choice wins): the widget and Claude read it, and go by the old 4:00 without it
  const known = () => { try { if (localStorage.getItem(K) === null) localStorage.setItem(K, JSON.stringify({ v: DEF, at: 1 })); } catch (e) { } };
  /** Something was ticked or answered: in the last hour and a half before the end, or after it while still going on, the day goes on. */
  const touch = t => { t = t || Date.now(); known(); const C = day(t); [C, plus(C, 1)].forEach(D => { const b = at(new Date(D), 0, end()); if (t < b - STOP || t >= over(D) || t > at(new Date(D), 0, LAST)) return; const k = key0(new Date(D)), v = Object.assign({}, late()); if (v[k] >= t) return; v[k] = t; const A = Object.keys(v).sort(); while (A.length > 120) delete v[A.shift()]; try { localStorage.setItem(KL, JSON.stringify(v)); } catch (e) { } }); };
  const say = h => h ? h + ' a.m.' : 'Midnight', wd = D => new Date(D).toLocaleDateString('en-GB', { weekday: 'long' });
  return { end, of, over, plus, touch, HOURS, say, set(h) { try { localStorage.setItem(K, JSON.stringify({ v: HOURS.includes(+h) ? +h : DEF, at: Date.now() })); } catch (e) { } },
    /** The day a date is written as: 2026-12-31. of: a moment, or a day that is already one (its midnight) with date(). */
    key: t => key0(new Date(of(t))), date: D => key0(new Date(D)),
    /** The end of the day that is going on. */
    ends: () => over(plus(of(), 1)),
    /** After midnight, while yesterday goes on: "Still counts for Wednesday." Otherwise nothing. */
    note() { const D = of(); return D < day(Date.now()) ? 'Still counts for ' + wd(D) + '.' : ''; },
    options: () => HOURS.map(h => '<option value="' + h + '"' + (h === end() ? ' selected' : '') + '>' + say(h) + '</option>').join('') };
})();
