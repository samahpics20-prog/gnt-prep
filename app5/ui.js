/* GNT Prep icon set. One 24 px grid, one stroke (1.8, round caps and joins), colour = the text's colour.
   A shape with class "t" is the soft second tone (filled at 16% of the same colour): subjects and active tabs use it, everything else is line only.
   Use: gi('gift')  or  gi('gift', 18)  -> an <svg> that sits in a line of text like a letter. Hidden from screen readers: the word beside it is the label.
   Drawn for this site; no outside set, so no licence to carry. */
window.GNT_ICONS = {
  /* tab bar and top menu */
  home: '<path class="t" d="M4 10.8 12 4l8 6.8V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z"/><path d="M9.5 20.2V15a2.5 2.5 0 0 1 5 0v5.2"/>',
  lectures: '<path class="t" d="M12 6.6C10.2 5 7.6 4.4 4.6 4.4a1.1 1.1 0 0 0-1.1 1.1v11.8a1.1 1.1 0 0 0 1.1 1.1c3 0 5.6.6 7.4 2.2 1.8-1.6 4.4-2.2 7.4-2.2a1.1 1.1 0 0 0 1.1-1.1V5.5a1.1 1.1 0 0 0-1.1-1.1c-3 0-5.6.6-7.4 2.2z"/><path d="M12 6.6v14"/>',
  exams: '<rect class="t" x="4.8" y="4.7" width="14.4" height="16" rx="2.8"/><path d="M9 6.5V4.6A1.3 1.3 0 0 1 10.3 3.3h3.4A1.3 1.3 0 0 1 15 4.6v1.9z"/><path d="m8.9 13.6 2.2 2.2 4.1-4.4"/>',
  cards: '<rect class="t" x="3.5" y="8" width="13" height="12.5" rx="2.8"/><path d="M7.6 5.6a2.6 2.6 0 0 1 2.5-2.1h7.8a2.6 2.6 0 0 1 2.6 2.6v7.8a2.6 2.6 0 0 1-1.5 2.4"/>',
  you: '<circle class="t" cx="12" cy="8" r="4.2"/><path d="M4.5 20.5c.5-3.9 3.5-6 7.5-6s7 2.1 7.5 6"/>',
  /* the subjects */
  anatomy: '<g transform="rotate(-45 12 12)"><path class="t" d="M7.8 10.2h8.4a2.5 2.5 0 1 1 4 1.8 2.5 2.5 0 1 1-4 1.8H7.8a2.5 2.5 0 1 1-4-1.8 2.5 2.5 0 1 1 4-1.8z"/></g>',
  biochemistry: '<path d="M7 3c0 5.3 10 4.5 10 9s-10 3.7-10 9"/><path d="M17 3c0 5.3-10 4.5-10 9s10 3.7 10 9"/><path d="M7.8 5.7h8.4M7.8 18.3h8.4"/>',
  embryology: '<circle class="t" cx="12" cy="12" r="8.7"/><circle cx="9.3" cy="10" r="2.5"/><circle cx="14.7" cy="10.2" r="2.5"/><circle cx="11.9" cy="14.9" r="2.5"/>',
  family: '<circle class="t" cx="7.3" cy="7" r="2.9"/><circle class="t" cx="16.7" cy="7" r="2.9"/><circle cx="12" cy="13.3" r="2"/><path d="M2.8 18.5v-1a4.5 4.5 0 0 1 4.5-4.5M21.2 18.5v-1a4.5 4.5 0 0 0-4.5-4.5M8.2 20.7c.2-2 1.7-3.1 3.8-3.1s3.6 1.1 3.8 3.1"/>',
  haematology: '<path class="t" d="M12 3c3.5 3.9 6.2 7.3 6.2 11a6.2 6.2 0 0 1-12.4 0C5.8 10.3 8.5 6.9 12 3z"/><path d="M9 14.3a3 3 0 0 0 2.7 2.9"/>',
  histology: '<g transform="rotate(-24 10 8)"><rect class="t" x="7.8" y="2.8" width="4.6" height="9" rx="1.5"/><path d="M10.1 11.8v2"/></g><path d="M14.6 8.2a6.3 6.3 0 0 1 .4 12.3M4.8 20.5h14.4M6.5 17h6.2"/>',
  medicine: '<path d="M6 3.5H5A1.5 1.5 0 0 0 3.5 5v3.8a5 5 0 0 0 10 0V5A1.5 1.5 0 0 0 12 3.5h-1M8.5 13.8v1.7a5 5 0 0 0 10 0v-2.3"/><circle class="t" cx="18.5" cy="10.8" r="2.4"/>',
  microbiology: '<circle class="t" cx="12" cy="12" r="5.4"/><path d="M12 6.6V4M12 20v-2.6M6.6 12H4M20 12h-2.6M8.2 8.2 6.3 6.3M17.7 17.7l-1.9-1.9M15.8 8.2l1.9-1.9M6.3 17.7l1.9-1.9"/><path d="M12 3.6h.01M12 20.4h.01M3.6 12h.01M20.4 12h.01M6.1 6.1h.01M17.9 17.9h.01M17.9 6.1h.01M6.1 17.9h.01" stroke-width="3"/><path d="M10.4 10.9h.01M13.6 13.2h.01" stroke-width="2.2"/>',
  pathology: '<g transform="rotate(14 12 12)"><rect x="6.2" y="2.6" width="11.6" height="18.8" rx="1.8"/><path d="M6.2 7.4h11.6"/><path class="t" d="M12.6 10.4c2-.2 2.9 1.3 2.3 2.6-.5 1 .5 1.7 0 3-.6 1.5-2.5 2.2-3.9 1.6-1.5-.6-1-1.9-1.7-3-.8-1.3.2-2.3 1.2-2.7.8-.3 1.1-1.4 2.1-1.5z"/></g>',
  pharmacology: '<g transform="rotate(-45 12 12)"><rect x="2.8" y="7.8" width="18.4" height="8.4" rx="4.2"/><path class="t" d="M12 7.8h5a4.2 4.2 0 0 1 0 8.4h-5z"/></g>',
  physiology: '<path class="t" d="M12 20.3S3.3 15.5 3.3 9.3A4.7 4.7 0 0 1 12 6.8a4.7 4.7 0 0 1 8.7 2.5c0 6.2-8.7 11-8.7 11z"/><path d="M7.3 12h2.1l1.3-2.3 2.3 4.3 1.3-2h2.4"/>',
  radiology: '<rect class="t" x="3.5" y="3.5" width="17" height="17" rx="3.6"/><path d="M12 6.8v10.4M7.9 9.7C9 8.9 10.4 8.6 12 8.6s3 .3 4.1 1.1M7.5 13c1.2-.9 2.8-1.2 4.5-1.2s3.3.3 4.5 1.2M8.2 16.2c1-.8 2.3-1.1 3.8-1.1s2.8.3 3.8 1.1"/>',
  subject: '<path class="t" d="M5 5.5A2.5 2.5 0 0 1 7.5 3H19v14.5H7.5A2.5 2.5 0 0 0 5 20z"/><path d="M5 20a2 2 0 0 0 2 1h12v-3.5M9 7.5h6"/>',
  /* the question tags: what makes a question worth it */
  priority: '<path class="t" d="m12 3.2 2.7 5.5 6 .9-4.3 4.2 1 6-5.4-2.8-5.4 2.8 1-6-4.3-4.2 6-.9z"/>',
  gift: '<path class="t" d="M4.7 11.5h14.6v7a2 2 0 0 1-2 2H6.7a2 2 0 0 1-2-2z"/><rect x="3.3" y="7.6" width="17.4" height="3.9" rx="1.3"/><path d="M12 7.6v12.9M12 7.6c-.8-2.9-2.3-4.2-4-4.2a2.1 2.1 0 0 0 0 4.2zM12 7.6c.8-2.9 2.3-4.2 4-4.2a2.1 2.1 0 0 1 0 4.2z"/>',
  stressed: '<path class="t" d="M8.7 3.5h6.6l-.9 5.9 3.3 3.6H6.3l3.3-3.6z"/><path d="M12 13v7.5"/>',
  flag: '<path class="t" d="M5.7 4.7c4.2-2 7.2 1.7 12.8 0v9c-5.6 1.7-8.6-2-12.8 0z"/><path d="M5.7 21V4.7"/>',
  rest: '<path d="M5 6.5h14M5 12h14M5 17.5h8"/>',
  everything: '<path class="t" d="M12 3.5 20.5 8 12 12.5 3.5 8z"/><path d="M3.5 12 12 16.5 20.5 12M3.5 16 12 20.5 20.5 16"/>',
  /* what you do here */
  review: '<path d="M19.7 11a7.8 7.8 0 0 0-14-3.7M4.3 13a7.8 7.8 0 0 0 14 3.7M5.3 3.6v3.9h3.9M18.7 20.4v-3.9h-3.9"/><circle class="t" cx="12" cy="12" r="2.5"/>',
  mistakes: '<path d="M4.3 13a7.8 7.8 0 1 0 1.9-6.2L4.3 8.7M4.3 4.5v4.2h4.2M9.9 10l4.2 4.2M14.1 10l-4.2 4.2"/>',
  final: '<path class="t" d="M2.7 9.5 12 5l9.3 4.5L12 14z"/><path d="M6.7 11.5v4.7c1.5 1.4 3.2 2 5.3 2s3.8-.6 5.3-2v-4.7M21.3 9.5v5"/>',
  quick: '<path class="t" d="M13.2 3 5.5 13.5h5.7L10.3 21 18 10.5h-5.7z"/>',
  mock: '<rect class="t" x="3" y="4.3" width="18" height="12.4" rx="2.6"/><path d="M8.5 20.5h7M12 16.7v3.8"/>',
  paper: '<path class="t" d="M5.5 5.5a2 2 0 0 1 2-2h6.2l4.8 4.8v10.2a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2z"/><path d="M13.5 3.7v4.8h4.8M9 12.7h6M9 16.3h4"/>',
  own: '<path d="M4 7h7M17 7h3M4 17h3M13 17h7"/><circle class="t" cx="14" cy="7" r="2.7"/><circle class="t" cx="10" cy="17" r="2.7"/>',
  notes: '<rect class="t" x="4.5" y="3.5" width="15" height="17" rx="2.8"/><path d="M8.5 8.3h7M8.5 12h7M8.5 15.7h4"/>',
  tables: '<rect class="t" x="3.5" y="4.5" width="17" height="15" rx="2.8"/><path d="M3.5 9.5h17M3.5 14.5h17M9.5 9.5v10"/>',
  slide: '<rect class="t" x="3.5" y="4.5" width="17" height="15" rx="2.8"/><circle cx="8.7" cy="9.5" r="1.6"/><path d="m4 17 4.5-4 3.2 2.6 3.8-4.1 5 4.7"/>',
  teamwork: '<circle class="t" cx="9" cy="8" r="3.6"/><path d="M2.8 19.5c.4-3.4 2.8-5.3 6.2-5.3s5.8 1.9 6.2 5.3M15.5 4.7a3.5 3.5 0 0 1 0 6.6M17.6 14.7c2.1.6 3.4 2.3 3.6 4.8"/>',
  test: '<path class="t" d="M4 20l1-4.5L15.7 4.8a2 2 0 0 1 2.8 0l.7.7a2 2 0 0 1 0 2.8L8.5 19z"/><path d="m13.7 6.8 3.5 3.5"/>',
  highlight: '<path class="t" d="m8.5 14.5-2-2L15.7 3.8l4.5 4.5-8.7 9.2-2-2z"/><path d="m6.5 12.5-.8 4 1.8 1.8 4-.8M3.5 20.8h17"/>',
  claude: '<path class="t" d="M4 7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-4.5L8 20.7V17H7a3 3 0 0 1-3-3z"/><path d="M12 7.3c.3 2 1.2 2.9 3.2 3.2-2 .3-2.9 1.2-3.2 3.2-.3-2-1.2-2.9-3.2-3.2 2-.3 2.9-1.2 3.2-3.2z"/>',
  easy: '<rect x="2.8" y="7.5" width="16" height="9.5" rx="2.6"/><path d="M21.3 11v2.5"/><path class="t" d="M5.8 10.4h2.3v3.7H5.8z"/>',
  /* you and the site */
  viewtwo: '<rect class="t" x="13.2" y="4.5" width="8" height="15" rx="2.2"/><rect x="13.2" y="4.5" width="8" height="15" rx="2.2"/><path d="M2.8 7h7M2.8 11h7M2.8 15h4.500"/>',
  viewone: '<path d="M5 3.800h14M5 7.600h9"/><rect class="t" x="4" y="11.5" width="16" height="9" rx="2.2"/><rect x="4" y="11.5" width="16" height="9" rx="2.2"/>',
  progress: '<path class="t" d="M4 13.5h3.5v6.8H4zM10.2 9h3.6v11.3h-3.6zM16.5 4h3.5v16.3h-3.5z"/>',
  calendar: '<rect class="t" x="3.5" y="5" width="17" height="15.5" rx="2.8"/><path d="M3.5 10h17M8 3v3.8M16 3v3.8"/>',
  clock: '<circle class="t" cx="12" cy="12" r="8.7"/><path d="M12 7.3V12l3.2 2"/>',
  timer: '<circle class="t" cx="12" cy="13.3" r="7.5"/><path d="M12 9.3v4l2.5 1.5M9.7 2.8h4.6M18.3 6.2l1.3 1.3"/>',
  widget: '<rect class="t" x="3.5" y="3.5" width="7.5" height="7.5" rx="2.2"/><rect x="13.5" y="3.5" width="7" height="7.5" rx="2.2"/><rect x="3.5" y="13.5" width="17" height="7" rx="2.2"/>',
  phone: '<rect class="t" x="6.5" y="2.8" width="11" height="18.4" rx="2.8"/><path d="M10.7 18h2.6"/>',
  settings: '<path class="t" d="M10.3 3.5h3.4l.5 2.3 1.7 1 2.3-.8 1.7 3-1.8 1.6v2l1.8 1.6-1.7 3-2.3-.8-1.7 1-.5 2.3h-3.4l-.5-2.3-1.7-1-2.3.8-1.7-3 1.8-1.6v-2L4.1 9l1.7-3 2.3.8 1.7-1z" /><circle cx="12" cy="11.6" r="2.6"/>',
  cloud: '<path class="t" d="M7.5 18.5a4.5 4.5 0 0 1-.6-9 5.5 5.5 0 0 1 10.5 1.3 3.9 3.9 0 0 1-.4 7.7z"/><path d="m9.7 13.7 1.8 1.8 3-3.2"/>',
  key: '<circle class="t" cx="8" cy="15.5" r="4.2"/><path d="m11 12.5 8.5-8.5M16 7.5l2.7 2.7"/>',
  bulb: '<path class="t" d="M12 3.2a6 6 0 0 0-3.7 10.7c.8.7 1.2 1.4 1.2 2.3h5c0-.9.4-1.6 1.2-2.3A6 6 0 0 0 12 3.2z"/><path d="M10 19.2h4M11 21.3h2"/>',
  warning: '<path class="t" d="M12 4 2.8 19.5h18.4z"/><path d="M12 10v4M12 16.8h.01"/>',
  info: '<circle class="t" cx="12" cy="12" r="8.7"/><path d="M12 11.3v4.8M12 7.9h.01"/>',
  video: '<rect class="t" x="2.8" y="6" width="12.7" height="12" rx="2.8"/><path d="m15.5 10.7 5.7-3.2v9l-5.7-3.2"/>',
  /* small signs, line only */
  check: '<path d="m5 12.8 4.5 4.5L19.3 7"/>',
  close: '<path d="m6.5 6.5 11 11M17.5 6.5l-11 11"/>',
  back: '<path d="m14.5 5.5-6.5 6.5 6.5 6.5"/>',
  next: '<path d="m9.5 5.5 6.5 6.5-6.5 6.5"/>',
  down: '<path d="m5.5 9.5 6.5 6.5 6.5-6.5"/>',
  up: '<path d="m5.5 14.5 6.5-6.5 6.5 6.5"/>',
  out: '<path d="M8 16 17.5 6.5M9 6.5h8.5V15"/>',
  search: '<circle cx="11" cy="11" r="6.7"/><path d="m16 16 4.3 4.3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  play: '<path class="t" d="M7.5 5.2v13.6a.8.8 0 0 0 1.2.7l10.6-6.8a.8.8 0 0 0 0-1.4L8.7 4.5a.8.8 0 0 0-1.2.7z"/>',
  undo: '<path d="M8.5 4.5 4 9l4.5 4.5M4.5 9H14a5.7 5.7 0 0 1 0 11.3H9.5"/>',
  again: '<path d="M19.7 12a7.7 7.7 0 1 1-2.3-5.5l2.3 2.3M19.7 4.5v4.3h-4.3"/>',
  download: '<path d="M12 4v11M7.5 10.8 12 15.3l4.5-4.5M4.5 20h15"/>',
  copy: '<rect x="8.5" y="8.5" width="12" height="12" rx="2.6"/><path d="M5.5 15.5A2 2 0 0 1 3.5 13.5v-8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2"/>',
  panell: '<rect x="3.5" y="4.5" width="17" height="15" rx="3.5"/><path d="M9.5 4.5v15"/>',
  panelr: '<rect x="3.5" y="4.5" width="17" height="15" rx="3.5"/><path d="M14.5 4.5v15"/>',
  contents: '<path d="M9 6.5h11M9 12h11M9 17.5h11M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01"/>',
  eye: '<path d="M2.8 12S6 5.8 12 5.8 21.2 12 21.2 12 18 18.2 12 18.2 2.8 12 2.8 12z"/><circle cx="12" cy="12" r="2.8"/>',
  hide: '<path d="M4 4.5 20 20M9.8 6.1A9 9 0 0 1 12 5.8c6 0 9.2 6.2 9.2 6.2a16 16 0 0 1-2.8 3.5M6.3 7.7A15.6 15.6 0 0 0 2.8 12S6 18.2 12 18.2a9.3 9.3 0 0 0 4-.9M10 10.2a2.8 2.8 0 0 0 3.9 3.9"/>'
};
window.gi = function (n, size) { return '<svg class="gi" data-i="' + n + '" width="' + (size || 20) + '" height="' + (size || 20) + '" viewBox="0 0 24 24" aria-hidden="true">' + (GNT_ICONS[n] || GNT_ICONS.subject) + '</svg>'; };
/* .gi{fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none;vertical-align:-.2em} .gi .t{fill:currentColor;fill-opacity:.16} */

/* The tract: one tube from oesophagus to colon. pts: [x, y, half width]. Returns the outline and a function that gives a point at a share of its length. */
function tract(pts, step) {
  const P = []; const n = pts.length;
  for (let i = 0; i < n - 1; i++) { const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(n - 1, i + 2)];
    const m = Math.max(4, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / (step || 3)));
    for (let k = 0; k < m; k++) { const t = k / m, t2 = t * t, t3 = t2 * t; P.push([0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); } }
  P.push(pts[n - 1].slice()); let L = 0; const len = [0]; for (let i = 1; i < P.length; i++) { L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); len.push(L); }
  const nrm = i => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / h, (b[0] - a[0]) / h]; };
  return { L, P, len, nrm,
    at(s) { s = Math.max(0, Math.min(L, s)); let i = 1; while (i < len.length - 1 && len[i] < s) i++; const t = (s - len[i - 1]) / (len[i] - len[i - 1] || 1), a = P[i - 1], b = P[i]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, i]; },
    outline(grow, bump) { const A = [], B = []; P.forEach((p, i) => { const [nx, ny] = nrm(i), w = p[2] + grow, up = w + (bump ? bump(p, len[i], -1) : 0), dn = w + (bump ? bump(p, len[i], 1) : 0); A.push((p[0] - nx * up).toFixed(1) + ' ' + (p[1] - ny * up).toFixed(1)); B.push((p[0] + nx * dn).toFixed(1) + ' ' + (p[1] + ny * dn).toFixed(1)); }); return 'M' + A.join('L') + 'L' + B.reverse().join('L') + 'Z'; } };
}

/* ---- the subjects ---- */
window.HUE = { Physiology: '#F8705F', Anatomy: '#F5A524', Histology: '#D05BE8', Biochemistry: '#8B6CF6', Pathology: '#EC4C8B', Microbiology: '#2FB670', Pharmacology: '#3F8CF7', Embryology: '#FB8C3C', Haematology: '#E23D57', 'Family Medicine': '#12A5A0', 'Family & Community Medicine': '#12A5A0', Radiology: '#16B4D8', Medicine: '#6470F2' };
window.SICON = { 'Family Medicine': 'family', 'Family & Community Medicine': 'family' }; Object.keys(HUE).forEach(s => { if (!SICON[s]) SICON[s] = s.toLowerCase(); });
window.hueS = s => HUE[s] || '#14B8A6'; window.iconS = s => SICON[s] || 'subject';   // a subject that is new (next block) still gets a colour and a drawing
window.bead = (s, size) => '<span class="bead" style="--h:' + hueS(s) + (size ? ';width:' + size + 'px;height:' + size + 'px' : '') + '">' + gi(iconS(s), Math.round((size || 34) * .56)) + '</span>';
/* a lecture as a bead: its own drawing (lecicons.js) */
window.beadL = (slug, title, s, size) => '<span class="bead' + (lecArt(slug, title) ? ' pic' : '') + '" style="--h:' + hueS(s) + (size ? ';width:' + size + 'px;height:' + size + 'px' : '') + '">' + lecIcon(slug, title, s, Math.round((size || 34) * .7)) + '</span>';
window.tile = n => '<span class="tile">' + gi(n, 22) + '</span>';
window.markSvg = cls => '<svg class="' + (cls || 'mark') + '" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" fill="var(--brand)"/><path d="M27.6 11.9A11 11 0 1 0 31 20.6H22.4" fill="none" stroke="#fff" stroke-width="6.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="22.4" cy="20.6" r="4.3" fill="#F8705F"/></svg>';

/* ---- one page at a time ----
   page('home') right BEFORE app.innerHTML = ... : switches on css/home.css (and what it needs) and off all others, clears the last page's colour.
   o.study: a screen for answering, reading or reviewing (its own .study row, no site header); o.full: the page fills the window itself (Home: hero, then .wrap); o.hue + o.icon: the page wears a subject's colour. */
window.PAGECSS = { home: ['home'], first: ['first'], all: ['all'], lecture: ['lecture'], subject: ['subject'], mistakes: ['mistakes'], lectures: ['lectures'], sheet: ['lectures', 'sheet'], teamwork: ['teamwork'], quiz: ['quiz'], quizend: ['quiz', 'result'], exams: ['exams'], perf: ['perf'], mock: ['run', 'mock'], result: ['result'], paper: ['run', 'quick'], quick: ['run', 'quick'], own: ['subject', 'own'], cards: ['cards'], review: ['review'], deck: ['review', 'deck'], you: ['you'], settings: ['you'], gate: ['gate'] };
(function () {
  const F = [...new Set(Object.values(PAGECSS).flat())], v = (/\?v=\w+/.exec((document.currentScript || {}).src || '') || [''])[0], L = {};
  F.forEach(f => { document.write('<link rel="stylesheet" href="app5/css/' + f + '.css' + v + '" data-css="' + f + '">'); });
  // On and off through the sheet itself, never through the link's media attribute: Safari's engine throws the sheet away and asks for the file again when that
  // changes, so ten minutes after opening the site (when its copy counts as old) every new page waited for the network, and stood bare without one
  const put = l => { const s = l.sheet; if (s) { if (s.disabled === l.on) s.disabled = !l.on; } else if (l.on) l.href = l.getAttribute('href'); };   // a file that never came is asked for again when its page is opened
  document.querySelectorAll('link[data-css]').forEach(l => { L[l.dataset.css] = l; l.on = true; l.addEventListener('load', () => put(l)); });
  let wm = null;
  window.page = (key, o) => { o = o || {}; if (window.menuSet) menuSet(); const on = PAGECSS[key] || [], b = document.body, m = document.getElementById('app');
    F.forEach(f => { if (L[f]) { L[f].on = on.includes(f); put(L[f]); } }); b.dataset.p = key;
    ['--field-a', '--field-b', '--field-c', '--field', '--fh'].forEach(k => b.style.removeProperty(k)); if (wm) { wm.remove(); wm = null; }
    m.className = o.study ? 'stud' : o.full ? 'full' : 'wrap page'; m.style.minHeight = '';
    if (o.hue) { const s = b.style, h = o.hue; s.setProperty('--field-a', 'color-mix(in srgb,' + h + ' 62%,#25041a)'); s.setProperty('--field-b', 'color-mix(in srgb,' + h + ' 76%,#3a0a1c)'); s.setProperty('--field-c', 'color-mix(in srgb,' + h + ' 92%,#3a0a1c)'); s.setProperty('--field', 'radial-gradient(120% 130% at 100% 0,var(--field-c),transparent 62%),linear-gradient(150deg,var(--field-a),var(--field-b))'); }
    if (o.icon || o.svg) { wm = document.createElement('div'); wm.className = 'wm' + (o.svg ? ' lw' : ''); wm.innerHTML = o.svg || gi(o.icon, 230); b.append(wm); } };
  // the field ends in the middle of the page's first card
  const fit = () => { const m = document.querySelector('main.page'); if (!m || [...document.querySelectorAll('.hero,.study')].some(e => e.offsetHeight)) return; const c = innerWidth >= 1000 && m.querySelector('[data-fhw]') || [...m.querySelectorAll('.trio,.card,.rows,.gate')].find(e => e.offsetHeight), z = window.GNTText ? GNTText.scale() : 1; if (c) document.body.style.setProperty('--fh', Math.round((c.getBoundingClientRect().top + scrollY) / z + 46) + 'px'); };
  addEventListener('DOMContentLoaded', () => { const m = document.getElementById('app'), t = document.getElementById('top'); new ResizeObserver(fit).observe(m); new MutationObserver(fit).observe(m, { childList: true, subtree: true });
    const f = () => t && t.classList.toggle('on', scrollY > 24); addEventListener('scroll', f, { passive: true }); f(); });
})();
/* Now and then a wave runs through the gut: each bead swells in turn, like peristalsis. Only while it can be seen, never with reduced motion. */
(function () {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const run = () => {
    if (document.hidden) return;
    document.querySelectorAll('svg.tract').forEach(s => {
      const r = s.getBoundingClientRect(); if (!r.height || r.bottom < 60 || r.top > innerHeight) return;
      const B = [...s.querySelectorAll('.b')], gap = Math.min(55, 2200 / B.length);
      B.forEach((b, i) => b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.42)' }, { transform: 'scale(1)' }], { duration: 420, delay: i * gap, easing: 'ease-in-out' }));
    });
  };
  addEventListener('load', () => { setTimeout(run, 500); setInterval(run, 9000); });
})();

/* a lecture as a circle: filled = studied, the ring = Priority 1 so far. o: {s subject, no 'L.9', t title, on, pct, gift, rev, m small line, href, k data-l, cls} */
window.lecNo = t => { const m = /^(L\.\d+(?:(?:, | & )L\.\d+)*|Rev\.\d+) (.+)$/.exec(t); if (!m) return /Revision/.test(t) ? ['Rev', t] : ['', t]; const n = m[1].replace(/L\./g, '').replace(' & ', '+'); const x = m[2]; return [/^Rev/.test(m[1]) ? m[1] : /[+,]/.test(n) ? 'L.' + n : m[1], x[0].toUpperCase() + x.slice(1)]; };
window.orb = o => '<a class="lec orb' + (o.on ? ' on' : '') + '" style="--h:' + hueS(o.s) + '" href="' + o.href + '"' + (o.k ? ' data-l="' + o.k + '"' : '') + '><span class="oc"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="55"/>' + (o.pct ? '<circle class="fi" cx="60" cy="60" r="55" pathLength="100" stroke-dasharray="' + o.pct + ' 100"/>' : '') + '</svg><span class="in4">' + lecIcon(o.k, o.lt || o.t, o.s, 64) + '</span>' + (o.no || o.on ? '<b class="no4">' + (o.on ? gi('check', 13) : '') + (o.no || '') + '</b>' : '') + (o.gift ? '<i class="gf" title="' + o.gift + ' Gift questions">' + gi('gift', 13) + o.gift + '</i>' : '') + (o.rev ? '<i class="rvb" title="In your review">' + gi('cards', 15) + '</i>' : '') + '</span><span class="tx"><strong>' + o.t + '</strong><span class="m">' + o.m + '</span></span></a>';
/* the way from one topic to the next: a dashed line with an arrow, drawn over the grid of topics */
window.way = box => { if (!box) return; const draw = () => { const S = [...box.querySelectorAll(':scope>.tg')], R = box.getBoundingClientRect(); let old = box.querySelector(':scope>svg.way'); if (old) old.remove(); if (S.length < 2 || !R.width) return;
    const z = window.GNTText ? GNTText.scale() || 1 : 1, B = S.map(e => { const c = e.querySelector('.card').getBoundingClientRect(), h = e.querySelector('h3').getBoundingClientRect(); return { l: (c.left - R.left) / z, r: (c.right - R.left) / z, t: (c.top - R.top) / z, b: (c.bottom - R.top) / z, h: (h.top - R.top + h.height / 2) / z, ht: (h.top - R.top) / z, w: c.width / z }; }); let P = '';
    for (let i = 0; i < B.length - 1; i++) { const a = B[i], b = B[i + 1], same = Math.abs(a.ht - b.ht) < 4; let d; if (same) { const y = (a.t + Math.min(a.b, b.b)) / 2; d = 'M' + (a.r + 7) + ' ' + y + 'L' + (b.l - 9) + ' ' + y; }
      else if (Math.abs(a.l - b.l) < 4) { const x = a.l + 23; d = 'M' + x + ' ' + (a.b + 7) + 'L' + x + ' ' + (b.ht - 9); }
      else { const x1 = a.l + a.w / 2, x2 = b.l + 23, low = Math.max(a.b, B[i - 1] && Math.abs(B[i - 1].ht - a.ht) < 4 ? B[i - 1].b : 0), y = (low + b.ht) / 2 - 3, q = 14; d = 'M' + x1 + ' ' + (a.b + 7) + 'L' + x1 + ' ' + (y - q) + 'Q' + x1 + ' ' + y + ' ' + (x1 - q) + ' ' + y + 'L' + (x2 + q) + ' ' + y + 'Q' + x2 + ' ' + y + ' ' + x2 + ' ' + (y + q) + 'L' + x2 + ' ' + (b.ht - 7); if (b.ht - 7 < y + q) d = d.replace(/L[^L]*$/, ''); }
      P += '<path d="' + d + '"' + (i ? '' : ' class="nw"') + ' marker-end="url(#wayh)"/>'; }
    box.insertAdjacentHTML('beforeend', '<svg class="way" width="' + R.width / z + '" height="' + R.height / z + '" aria-hidden="true"><defs><marker id="wayh" viewBox="0 0 12 12" refX="8" refY="6" markerWidth="12" markerHeight="12" markerUnits="userSpaceOnUse" orient="auto"><path d="M2.5 1.5 8.5 6l-6 4.5"/></marker></defs>' + P + '</svg>'); };
  draw(); if (box._ro) box._ro.disconnect(); box._ro = new ResizeObserver(draw); box._ro.observe(box); box.querySelectorAll('.tg').forEach(e => box._ro.observe(e)); if (document.fonts) document.fonts.ready.then(draw); };

/* ---- folds, the message with Undo, sheets ---- */
(function () {
  const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  window.$ = (q, e) => (e || document).querySelector(q); window.$$ = (q, e) => [...(e || document).querySelectorAll(q)];
  window.pl = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  window.still = still;
  const out = (e, ms) => { e.classList.remove('in'); setTimeout(() => e.remove(), still() ? 0 : ms); };

  /* every fold: a button with aria-expanded, and a .fold beside it in the same box */
  document.addEventListener('click', e => { const b = e.target.closest('[aria-expanded]'); if (!b || !b.parentNode.querySelector(':scope>.fold')) return; const o = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', o); b.parentNode.classList.toggle('open', o); });

  let T = null, tt = 0;
  window.toast = (text, undo, more) => { if (T) out(T, 180); clearTimeout(tt); const d = T = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.innerHTML = '<span>' + text + '</span>' + (more ? '<button type="button" class="mr">' + more.t + '</button>' : '') + (undo ? '<button type="button" class="un">Undo</button>' : ''); if (more) d.classList.add('two2'); if (!undo) d.style.paddingRight = '18px';
    document.body.append(d); d.offsetWidth; d.classList.add('in'); const bye = () => { if (T === d) T = null; out(d, 180); }; if (undo) d.querySelector('.un').onclick = () => { bye(); undo(); }; if (more) d.querySelector('.mr').onclick = () => { bye(); more.f(); }; tt = setTimeout(bye, more ? 9000 : 6000); };
  window.toastOff = () => { if (T) { clearTimeout(tt); out(T, 180); T = null; } };

  /* sheet(title, html, how): from the bottom on a phone. how: true = no dark ground on a computer, 'mid' = in the middle of a computer's screen (forms) */
  window.sheet = (title, html, how) => { const s = document.createElement('div'), p = document.createElement('div'), was = document.activeElement; s.className = 'shade' + (how === true ? ' lite' : ''); p.className = 'sheet' + (how === 'mid' ? ' mid' : ''); p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true'); p.setAttribute('aria-label', String(title).replace(/<[^>]+>/g, ''));
    p.innerHTML = '<div class="sh"><h2>' + title + '</h2><button type="button" class="x" aria-label="Close">' + gi('close', 20) + '</button></div><div class="bd">' + html + '</div>'; document.body.append(s, p); p.offsetWidth; s.classList.add('in'); p.classList.add('in');
    let gone = false; const can = () => $$('a[href],button,input,select,textarea,[tabindex]', p).filter(e => !e.disabled && e.tabIndex >= 0 && e.offsetParent);
    const key = e => { if (document.querySelector('dialog[open]')) return; if (e.key === 'Escape') { e.preventDefault(); close(); } else if (e.key === 'Tab') { const C = can(), a = C[0], z = C[C.length - 1], on = document.activeElement; if (!C.length) return; if (!p.contains(on)) { e.preventDefault(); a.focus(); } else if (e.shiftKey && on === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && on === z) { e.preventDefault(); a.focus(); } } };
    const close = () => { if (gone) return; gone = true; removeEventListener('keydown', key); removeEventListener('hashchange', close); s.classList.remove('in'); p.classList.remove('in'); setTimeout(() => { s.remove(); p.remove(); }, still() ? 0 : 230); if (was && was.isConnected) was.focus({ preventScroll: true }); };
    addEventListener('keydown', key); addEventListener('hashchange', close); s.onclick = close; p.querySelector('.x').onclick = close; p.querySelector('.x').focus({ preventScroll: true }); return { el: p, close }; };

})();
