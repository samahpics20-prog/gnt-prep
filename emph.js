/* GNT Prep – doctors' emphasis (Study settings, in the account card).
   Each person can switch off a doctor's emphasis. For that doctor's lectures, Priority 1 becomes his Gift questions only:
   what he stressed (and his "for the midterm" points) counts as ordinary content, loses its "He stressed it" tag and moves
   after the Gift questions. Nothing is deleted: every question stays in "Everything". Mocks and subject practice follow it.
   The setting is the gntp_emph key, so it is backed up with the account like the rest of the progress (the newer change wins).
   With every doctor on (everyone, unless they change it), apply() returns the lecture data untouched.
   Doctors come from Hamad's GNT Block Tracking Sheet (Tutor's Name column). */
(function () {
  const KEY = 'gntp_emph';
  const DOCS = {
    zahid: 'Dr. Zahid Kaimkhani', fathalla: 'Prof. Ahmed Fathalla', fayez: 'Prof. Musaad Al Fayez', amer: 'Dr. Amer Mahmoud', khaleel: 'Dr. Khaleel Alyahya',
    mujamammi: 'Dr. Ahmed Mujamammi', sumaily: 'Dr. Khalid Sumaily', kurdee: 'Dr. Zeyad Kurdee', muath: 'Dr. Muath Alsaidan',
    jabry: 'Prof. Mansour Al Jabry', khojah: 'Dr. Osama Khojah', atteya: 'Prof. Muhammad Atteya', harbi: 'Dr. Othman Al Harbi', swat: 'Dr. Khalid AlSwat',
    binkhamis: 'Dr. Khalifa Binkhamis', somily: 'Prof. Ali Somily', hetheel: 'Dr. Al Hetheel', humaidi: 'Prof. Ahmad Al Humaidi',
    assiri: 'Dr. Mohammed Assiri', hazzani: 'Prof. Khaled Alhazzani', shammari: 'Dr. Abdulrahman Alshammari', shazi: 'Dr. Mashal Alshazi',
    zoghaibi: 'Prof. Mohammed Al Zoghaibi', habib: 'Prof. Shahid Habib', ayesh: 'Dr. Mohammed Ayesh' };
  // The list in Study settings: subjects as the site names them, each with its doctors (Al Fayez teaches in two: one switch).
  const GROUPS = [['Anatomy', ['zahid', 'fathalla', 'fayez', 'amer', 'khaleel']], ['Biochemistry', ['mujamammi', 'sumaily', 'kurdee']], ['Embryology', ['fayez']],
    ['Family Medicine', ['muath']], ['Haematology', ['jabry', 'khojah']], ['Histology', ['atteya']], ['Medicine', ['harbi', 'swat']],
    ['Microbiology', ['binkhamis', 'somily', 'hetheel']], ['Pathology', ['humaidi']], ['Pharmacology', ['assiri', 'hazzani', 'shammari', 'shazi']],
    ['Physiology', ['zoghaibi', 'habib']], ['Radiology', ['ayesh']]];
  // Every lecture on the site, by its page name. A revision follows the doctor who gave it.
  const SLUG = {
    'anatomy-l1': 'zahid', 'anatomy-l2': 'zahid', 'anatomy-l3': 'fayez', 'anatomy-l4': 'zahid', 'anatomy-l5': 'zahid', 'anatomy-l6': 'amer', 'anatomy-l7': 'fathalla', 'anatomy-l8': 'fathalla',
    'biochemistry-l1': 'mujamammi', 'biochemistry-l2': 'sumaily', 'biochemistry-l3': 'sumaily', 'biochemistry-l4': 'kurdee', 'biochemistry-l5': 'mujamammi', 'biochemistry-l6': 'mujamammi',
    'biochemistry-l7': 'sumaily', 'biochemistry-l8': 'sumaily', 'biochemistry-l9': 'kurdee', 'biochemistry-l10': 'kurdee', 'biochemistry-l11': 'kurdee', 'biochemistry-rev1-l2-l3-l7-l8': 'sumaily',
    'embryology-l1': 'fayez', 'family-medicine-l1': 'muath',
    'haematology-l1': 'jabry', 'haematology-l2': 'khojah', 'haematology-l3': 'khojah', 'haematology-l4': 'khojah', 'haematology-l5': 'khojah', 'haematology-l6': 'jabry',
    'haematology-l7': 'jabry', 'haematology-l8': 'jabry', 'haematology-l9': 'jabry', 'haematology-rev1-l2': 'khojah',
    'medicine-l1': 'swat', 'medicine-l2': 'harbi',
    'microbiology-l1': 'binkhamis', 'microbiology-l2': 'binkhamis', 'microbiology-l3': 'somily', 'microbiology-l4': 'somily', 'microbiology-l5': 'hetheel', 'microbiology-l6': 'somily',
    'microbiology-l7': 'hetheel', 'microbiology-l8': 'binkhamis', 'microbiology-l9': 'binkhamis', 'microbiology-l10': 'binkhamis', 'microbiology-l11': 'hetheel', 'microbiology-l12': 'somily',
    'pharmacology-l1-l2': 'hazzani', 'pharmacology-l3': 'assiri', 'pharmacology-l4': 'assiri', 'pharmacology-l5': 'shammari', 'pharmacology-rev1-l1-l2': 'hazzani',
    'physiology-l1': 'zoghaibi', 'physiology-l2': 'zoghaibi', 'physiology-l3': 'zoghaibi', 'physiology-l4': 'zoghaibi', 'physiology-l5': 'zoghaibi', 'physiology-l6': 'zoghaibi',
    'physiology-l7': 'zoghaibi', 'physiology-l8': 'habib', 'physiology-l8-cont': 'habib', 'physiology-l9': 'zoghaibi', 'physiology-l10': 'zoghaibi', 'physiology-l11': 'habib', 'physiology-l12': 'habib' };
  // Lectures still to come, by words of their title (from the tracking sheet), and subjects taught by one doctor alone.
  const FUTURE = [['Anatomy', 'liverandspleen', 'khaleel'], ['Biochemistry', 'ureacycle', 'mujamammi'], ['Microbiology', 'schistosom', 'somily'],
    ['Pharmacology', 'dysentery', 'shazi'], ['Pharmacology', 'antimalarial', 'shazi'], ['Pharmacology', 'anticoagulant', 'shammari'],
    ['Pharmacology', 'hepatotoxic', 'assiri'], ['Pharmacology', 'constipation', 'assiri']];
  const SOLE = { Histology: 'atteya', Pathology: 'humaidi', Radiology: 'ayesh', Embryology: 'fayez', 'Family Medicine': 'muath' };
  const norm = s => String(s || '').toLowerCase().replace(/[^a-z]/g, '');
  const SUR = Object.keys(DOCS).map(id => [id, norm(DOCS[id].replace(/^(Dr|Prof)\.\s*/, '').split(' ').slice(-1)[0])]);

  function doctorOf(slug, subject, title) {
    if (SLUG[slug]) return SLUG[slug];
    const t = norm(title);
    if (/^rev/i.test(String(title || '').trim())) { const s = SUR.find(([, n]) => n.length > 3 && t.includes(n)); if (s) return s[0]; }
    const f = FUTURE.find(([sub, w]) => sub === subject && t.includes(w)); if (f) return f[2];
    return SOLE[subject] || null;
  }
  function read() { try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); return v && typeof v === 'object' && v.off && typeof v.off === 'object' ? v : { at: 0, off: {} }; } catch (e) { return { at: 0, off: {} }; } }
  function save(off) { try { localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), off })); } catch (e) { } }
  const offIds = () => Object.keys(read().off).filter(id => DOCS[id]);
  const isOn = id => !read().off[id];
  function toggle(id) { const off = Object.assign({}, read().off); if (off[id]) delete off[id]; else if (DOCS[id]) off[id] = 1; save(off); }
  function allOn() { save({}); }

  // One question with its doctor's emphasis off: no "stressed" mark, no "for the midterm" rank, Priority 1 only if it is from the Gift.
  function plain(x) {
    const mid = /^for the midterm/i.test(x.part || '');
    if (!x.stressed && !mid && !(x.p === 1 && !x.gift)) return x;
    const y = Object.assign({}, x, { stressed: false });
    if (mid) y.part = x.gift ? 'In the Gift only' : 'Stressed by him';
    if (y.p === 1 && !y.gift) y.p = 2;
    return y;
  }
  function apply(slug, d) {
    if (!d || !Array.isArray(d.items)) return d;
    const off = read().off; if (!Object.keys(off).length) return d;
    const id = doctorOf(slug, d.subject, d.lecture); if (!id || !off[id]) return d;
    const items = d.items.map(plain).map((x, i) => [x, i]).sort((a, b) => ((a[0].p || 9) - (b[0].p || 9)) || a[1] - b[1]).map(a => a[0]);
    return Object.assign({}, d, { items, emph: id, emphName: DOCS[id] });
  }
  // How many lectures each doctor gives on the site now (for the settings list).
  function counts(lectures) { const c = {}; (lectures || []).forEach(l => { const id = doctorOf(l.slug, l.subject, l.lecture); if (id) c[id] = (c[id] || 0) + 1; }); return c; }
  window.GNTEmph = { DOCS, GROUPS, doctorOf, apply, isOn, toggle, allOn, offIds, counts, name: id => DOCS[id] || '' };
})();
