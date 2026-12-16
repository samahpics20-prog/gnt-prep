"""slides_sync.py: keeps the notes reader's slide pictures (the gnt-slides site) in step with the Notes docs.

A lecture's pictures must follow the SAME slide file(s) its Notes doc was built from (the doc's status line names
them, e.g. "Status: Checked against this year's slides (Anaemia [446].md) on 9 Dec 2026"), so the notes' "Slide 6"
is picture 6 of the right deck.

  need <manifest.json> <notes.tsv> [<lectures.json>]  -> need.tsv
      notes.tsv: slug<TAB>status line<TAB>the Notes doc's modifiedTime (one line per lecture on the site).
      need.tsv lines:   slug<TAB>slide file                       one slide file (as before)
                        slug<TAB>MULTI<TAB>file1|file2...          built from several slide files
                        slug<TAB>REV<TAB>slugA,slugB...            a revision (lectures.json "rv"): reuses their pictures
      MULTI and REV lectures are redone when their slide files change (a revision also when a lecture it revises
      gets new pictures). Edits to a Notes doc don't count: edited docs are not published in the reader.
  plan <need.tsv> <md folder> [<manifest.json>]        -> plan.json
      md folder holds the staged slide files (.md) named in need.tsv (for REV lines, the files listed by "STAGE").
      Per lecture: the deck(s) to render (path, root 446 / 445 / WA, range, expect or min, picture prefix), or
      "reuse" when another lecture already has that deck's pictures.
  add <manifest.json> <slug> <slide file name> <rendered folder> <flat folder>
      One slide file: copies <rendered>/sNN.webp to <flat>/<slug>-sNN.webp and records it (n, w, h, md).
  addmulti <manifest.json> <plan.json> <slug> <notes.json> <out folder> <flat folder> <md folder> <modifiedTime>
      Several slide files: checks each rendered deck's slide numbers against the slide files (by text), copies the
      pictures (<out>/<prefix>/sNN.webp -> <flat>/<prefix>-sNN.webp) and records the lecture with each topic's deck.
  addrev <manifest.json> <plan.json> <slug> <notes.json> <md folder> <modifiedTime>
      A revision: records each topic's deck among the revised lectures' decks (no new pictures).
  A topic whose deck can't be told apart (its text matches two decks about equally) gets no pictures: the tool
  prints it as UNCLEAR for the report. Upload the flat folder's new files and manifest.json together.
"""
import sys, os, re, json, glob, shutil


def md_names(status):
    m = re.search(r'slides \((.*?\.md)\)', status)
    if not m: return []
    return [x.strip() if x.strip().endswith('.md') else x.strip() + '.md' for x in re.split(r'\.md\s*[,;]\s*', m.group(1))]


def need(man_path, tsv, lec_path=None):
    man = json.load(open(man_path, encoding='utf-8')) if os.path.exists(man_path) else {}
    rvs = {}
    if lec_path and os.path.exists(lec_path):
        L = json.load(open(lec_path, encoding='utf-8')); L = L.get('lectures', L) if isinstance(L, dict) else L
        rvs = {x['slug']: x['rv'] for x in L if isinstance(x, dict) and x.get('rv')}
    out, revs, redo = [], [], set()
    for line in open(tsv, encoding='utf-8'):
        if not line.strip(): continue
        slug, status, mod = (line.rstrip('\n').split('\t') + ['', ''])[:3]
        names, e = md_names(status), man.get(slug)
        if slug in rvs: revs.append((slug, mod)); continue
        if not names: print('SKIP', slug, 'status line names no slide file'); continue
        if len(names) == 1:
            if e and e.get('md') == names[0] and not e.get('src'): continue
            out.append(slug + '\t' + names[0]); redo.add(slug); print('NEED', slug, names[0]); continue
        if e and sorted(e.get('src') or []) == sorted(names): continue
        out.append(slug + '\tMULTI\t' + '|'.join(names)); redo.add(slug); print('NEED', slug, 'MULTI', ' + '.join(names))
    for slug, mod in revs:
        e = man.get(slug)
        if e and e.get('rv') == rvs[slug] and not (redo & set(rvs[slug])): continue
        out.append(slug + '\tREV\t' + ','.join(rvs[slug])); print('NEED', slug, 'REV', ','.join(rvs[slug]))
        for r in rvs[slug]:
            for d in decks_of(man, r):
                for m in d.get('mds', []): print('STAGE', m)
    open('need.tsv', 'w', encoding='utf-8').write('\n'.join(out) + ('\n' if out else ''))
    print('%d lectures need pictures (written to need.tsv)' % len(out))


def decks_of(man, slug):
    """The decks a lecture's pictures come from: [{p, n, mds, ...}]."""
    e = man.get(slug) or {}; out = []
    if e.get('n'): out.append(dict(p=slug, n=e['n'], mds=e.get('mds') or ([e['md']] if e.get('md') else []), deck=e.get('deck')))
    for k, d in (e.get('dk') or {}).items(): out.append(dict(d))
    return out


def header(path):
    t = open(path, encoding='utf-8', errors='replace').read()
    m = re.match(r'---\n(.*?)\n---', t, re.S); h = {}
    if m:
        for line in m.group(1).split('\n'):
            mm = re.match(r'(\w+):\s*(.*)', line)
            if mm: h[mm.group(1)] = mm.group(2).strip().strip('"')
    h['_n'] = len(re.findall(r'^## Slide \d+', t, re.M))
    return h


def deckinfo(folder, md):
    p = os.path.join(folder, md)
    if not os.path.exists(p): return None
    h = header(p); sf = h.get('source_file', ''); drive = h.get('source_drive', '')
    m = re.match(r'^(.*?\.(?:pptx|ppt|pdf))', sf, re.I); path = m.group(1) if m else re.sub(r'\s*\(slides?\s*\d.*$', '', sf).strip()
    rng = re.search(r'\(slides?\s*(\d+)\s*[-\u2013]\s*(\d+)\)', sf) or re.search(r'source slides (\d+)\s*[-\u2013]\s*(\d+)', h.get('conversion_note', ''))
    root = 'WA' if ('WhatsApp' in drive or path.startswith(('446 WhatsApp', 'WA446'))) else '445' if ('445' in drive and '446' not in drive) else '446'
    if path.startswith(('446 WhatsApp/', 'WA446/')): path = path.split('/', 1)[1]
    t = open(p, encoding='utf-8', errors='replace').read(); nums = [int(x) for x in re.findall(r'^## Slide (\d+)', t, re.M)]
    return {'md': md, 'deck': path, 'file': path.split('/')[-1], 'root': root, 'range': '%s-%s' % rng.groups() if rng else None,
            'expect': int(h.get('slides') or h['_n']), 'first': nums[0] if nums else 1, 'last': max(nums) if nums else 0, 'title': h.get('lecture', '')}


def plan(tsv, folder, man_path=None):
    man = json.load(open(man_path, encoding='utf-8')) if man_path and os.path.exists(man_path) else {}
    res, run = {}, {}
    for line in open(tsv, encoding='utf-8'):
        if not line.strip(): continue
        f = line.rstrip('\n').split('\t'); slug = f[0]
        if len(f) == 2:
            i = deckinfo(folder, f[1])
            if not i: print('MISSING', slug, f[1]); continue
            res[slug] = {k: i[k] for k in ('md', 'deck', 'file', 'root', 'range', 'expect')}
            print('PLAN', slug, i['root'], i['deck'], i['range'] or '', i['expect']); continue
        if f[1] == 'REV':
            res[slug] = {'rev': 1, 'rv': f[2].split(',')}; print('PLAN', slug, 'REV of', f[2]); continue
        infos = [deckinfo(folder, m) for m in f[2].split('|')]
        if None in infos: print('MISSING', slug, [m for m, i in zip(f[2].split('|'), infos) if not i]); continue
        parts = []
        for i in infos:
            a = int(i['range'].split('-')[0]) if i['range'] else 1
            restart = i['range'] and a > 1 and i['first'] == 1   # its slide numbers start again at 1: a deck part of its own
            key = (i['root'], i['deck'], i['range'] if restart else None)
            pt = next((x for x in parts if x['key'] == key), None)
            if not pt:
                pt = {'key': key, 'root': i['root'], 'deck': i['deck'], 'file': i['file'], 'mds': [], 'titles': [], 'restart': bool(restart),
                      'range': i['range'] if restart else None, 'expect': i['expect'] if restart else None, 'min': 0, 'hi': 0}
                parts.append(pt)
            pt['mds'].append(i['md']); pt['titles'].append(i['title'])
            if not restart:
                pt['min'] = max(pt['min'], i['last'])
                if pt['hi'] is not None: pt['hi'] = max(pt['hi'], int(i['range'].split('-')[1])) if i['range'] else None
        same = sorted((man.get(slug) or {}).get('src') or []) == sorted(f[2].split('|'))
        for k, pt in enumerate(parts):
            ident = '|'.join(str(x) for x in pt.pop('key'))
            pt['ident'] = ident
            if ident in run:   # another lecture in this run renders the same deck: share it
                first = run[ident]; first['min'] = max(first['min'], pt['min']); pt['reuse'] = pt['prefix'] = first['prefix']
                if not first['restart']: first['hi'] = None if first['hi'] is None or pt['hi'] is None else max(first['hi'], pt['hi'])
            else:
                old = next((d for s2 in man for d in decks_of(man, s2) if d.get('deck') == ident and (s2 != slug or same)), None)
                if old and old['n'] >= pt['min']: pt['reuse'] = pt['prefix'] = old['p']
                else: pt['prefix'] = slug if k == 0 else '%s-%s' % (slug, 'bcdefgh'[k - 1]); run[ident] = pt
            print('PLAN', slug, 'part', pt['prefix'], ('REUSE ' + pt['reuse']) if pt.get('reuse') else (pt['root'] + ' ' + pt['deck']),
                  pt['range'] or '', ('expect %d' % pt['expect']) if pt['expect'] else ('min %d' % pt['min']))
        res[slug] = {'multi': 1, 'src': f[2].split('|'), 'parts': parts}
    for v in res.values():   # a deck part used only up to slide b (its slide files say "slides 1-24"): render 1..b
        for pt in v.get('parts', []):
            if not pt['restart'] and not pt.get('reuse') and pt.get('hi'): pt['range'] = '1-%d' % pt['hi']
            pt.pop('hi', None)
    json.dump(res, open('plan.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)


W = lambda s: set(re.findall(r'[a-z]{5,}', re.sub(r'<[^>]+>', ' ', s).lower()))
SLR = re.compile(r'\b[Ss]lides?\s+(\d+(?:\s*(?:[\u2013-]|,|and|&)\s*\d+)*)')


def md_slides(path):
    t = open(path, encoding='utf-8', errors='replace').read(); parts = re.split(r'^## Slide (\d+)[^\n]*\n', t, flags=re.M)
    return {int(parts[i]): parts[i + 1] for i in range(1, len(parts), 2)}


def nums(txt):
    out = []
    for p in re.findall(r'\d+\s*[\u2013-]\s*\d+|\d+', txt):
        m = re.match(r'(\d+)\s*[\u2013-]\s*(\d+)', p)
        out += list(range(int(m[1]), min(int(m[2]), int(m[1]) + 40) + 1)) if m else [int(p)]
    return out


def topic_refs(t):
    st = t.get('slides') or ''
    if not st:
        m = re.search(r'\(([^()]*\bSlides?\s+\d[^()]*)\)\s*$', t.get('title', ''), re.I); st = m.group(1) if m else ''
    if re.search(r'\bslides?\s+\d', st, re.I):
        segs = [x for x in st.split(';') if not re.search(r'\b[A-Z][a-z]+ deck\b', x)] if ';' in st else [st]   # "<Word> deck" parts go by their name
        return st, [n for x in segs for n in nums(re.sub(r'^[^0-9]*', '', x.strip()))]
    body = re.sub(r'<[^>]+>', ' ', t.get('body', ''))
    return '', [n for m in SLR.findall(body) for n in nums(m)]


ROMR = re.compile(r'\b(I|II|III|IV)\s*[\u2013-]\s*(\d+)(?:\s*(?:to|[\u2013-])\s*(?:(I|II|III|IV)\s*[\u2013-]\s*)?(\d+))?', re.I)
RN = {'I': 1, 'II': 2, 'III': 3, 'IV': 4}


def rom_refs(st):
    """'Slides I-5 to I-7; II-3' -> [('I', 5), ('I', 6), ('I', 7), ('II', 3)] (notes built from several slide files
    number each file's slides I-, II-..., in the order of the status line)."""
    out = []
    for m in ROMR.finditer(st or ''):
        r1, a = m[1].upper(), int(m[2])
        if m[3] and m[3].upper() != r1: out += [(r1, a), (m[3].upper(), int(m[4]))]; continue
        b = int(m[4]) if m[4] else a
        out += [(r1, n) for n in range(a, min(b, a + 40) + 1)]
    return out


def map_topics(notes, decks, folder, src=None):
    """decks: {key: {n, mds}} -> (tk, unclear list). Each topic goes to the deck whose slides (at its slide numbers)
    share the most words with the topic; '-' when two decks are about as good. A topic numbered "Slide II-4" goes
    straight to the deck of the second slide file in src."""
    def rkey(r):
        f = (src or [])[RN[r] - 1] if src and RN[r] <= len(src) else None
        return next((k for k, d in decks.items() if f in d['mds']), None) if f else None
    texts = {}
    for k, d in decks.items():
        tx = {}
        for m in d['mds']:
            p = os.path.join(folder, m)
            if os.path.exists(p): tx.update(md_slides(p))
        texts[k] = tx
    tk, unclear, count = {}, [], {}
    for g in notes['groups']:
        if g['k'] == 'extra': continue
        for t in g['topics']:
            st0 = t.get('slides') or (re.search(r'\(([^()]*\bSlides?\s[^()]*)\)\s*$', t.get('title', ''), re.I) or [None, ''])[1]
            rr = rom_refs(st0) if re.search(r'\bslides?\s', st0 or '', re.I) else []
            if rr:
                ks = [rkey(r) for r, n in rr]
                if all(k is not None and n <= decks[k]['n'] for k, (r, n) in zip(ks, rr)):
                    tk[t['title']] = ks[0]; count[ks[0]] = count.get(ks[0], 0) + 1
                else:
                    tk[t['title']] = '-'; unclear.append('%s (%s: no such slide)' % (t['title'], st0))
                continue
            st, ns = topic_refs(t)
            if not ns: continue
            bw = W(t['title'] + ' ' + t['body']); sc = {}
            for k, d in decks.items():
                if any(n > d['n'] or n not in texts[k] for n in ns): sc[k] = -1; continue
                dw = set().union(*[W(texts[k][n]) for n in ns]); sc[k] = len(bw & dw) / max(1, len(dw))
            r = sorted(sc.items(), key=lambda x: -x[1]); best = r[0]; second = r[1] if len(r) > 1 else (None, -1)
            if best[1] > 0 and (second[1] < 0 or (best[1] >= 1.5 * second[1] and best[1] - second[1] >= 0.05)):
                tk[t['title']] = best[0]; count[best[0]] = count.get(best[0], 0) + 1
            else:
                tk[t['title']] = '-'; unclear.append('%s (%s)' % (t['title'], ', '.join('%s %.2f' % (k, v) for k, v in r[:2])))
    return tk, unclear, count


def check_numbers(text_json, folder, mds, offset=0):
    """Do the rendered deck's slides match the slide files' slide numbers? Returns (checked, bad)."""
    D = json.load(open(text_json, encoding='utf-8')); ok = bad = 0
    for m in mds:
        for n, txt in md_slides(os.path.join(folder, m)).items():
            a, i = W(txt), n - offset - 1
            if i < 0 or i >= len(D): bad += 1; continue
            b = W(D[i])
            if len(a) < 6 or len(b) < 6: continue
            if len(a & b) / min(len(a), len(b)) >= 0.5 or max(range(len(D)), key=lambda j: len(a & W(D[j]))) == i: ok += 1
            else: bad += 1
    return ok + bad, bad


def addmulti(man_path, plan_path, slug, notes_path, out, flat, folder, mod):
    from PIL import Image
    man = json.load(open(man_path, encoding='utf-8')) if os.path.exists(man_path) else {}
    P = json.load(open(plan_path, encoding='utf-8'))[slug]; notes = json.load(open(notes_path, encoding='utf-8'))
    e = {'n': 0, 'src': P['src'], 'mod': mod, 'strict': 1}; decks = {}; letters = iter('bcdefgh')
    for pt in P['parts']:
        if pt.get('reuse'):
            n = next((d['n'] for s2 in man for d in decks_of(man, s2) if d['p'] == pt['prefix']), 0)
            src = man.get(pt['prefix']) or {}; w, h = src.get('w'), src.get('h')
            if not n: sys.exit('ERROR %s: the shared deck %s has no pictures yet (run addmulti in need.tsv order)' % (slug, pt['prefix']))
        else:
            rd = os.path.join(out, pt['prefix']); fs = sorted(glob.glob(os.path.join(rd, 's*.webp')))
            if not fs: sys.exit('ERROR no pictures in ' + rd)
            tot, bad = check_numbers(os.path.join(rd, 'text.json'), folder, pt['mds'], 0)
            if bad > max(2, tot * 0.15): sys.exit('ERROR %s: %d of %d slides do not match the slide files (deck changed?)' % (pt['prefix'], bad, tot))
            n = len(fs); w, h = Image.open(fs[0]).size
            os.makedirs(flat, exist_ok=True)
            for old in glob.glob(os.path.join(flat, pt['prefix'] + '-s*.webp')): os.remove(old)
            for f in fs: shutil.copy(f, os.path.join(flat, '%s-%s' % (pt['prefix'], os.path.basename(f))))
        d = {'p': pt['prefix'], 'n': n, 'mds': pt['mds'], 'deck': pt['ident']}
        if pt['prefix'] == slug: e.update(n=n, w=w, h=h, md=pt['mds'][0], mds=pt['mds'], deck=pt['ident']); decks[''] = d; continue
        k = next(letters)
        if pt['restart']:   # a part numbered from 1 again: the notes call it "<Word> deck"
            txt = json.dumps(notes, ensure_ascii=False)
            for wd in sorted(set(re.findall(r'\b([A-Z][a-z]+) deck\b', txt))):
                if any(wd.lower() in t.lower() for t in pt['titles']): d['lab'] = wd + ' deck'; e.setdefault('cue', []).append([wd + ' deck', k])
        e.setdefault('dk', {})[k] = d; decks[k] = d
        if w and not e.get('w'): e.update(w=w, h=h)
    tk, unclear, count = map_topics(notes, decks, folder, P['src'])
    e['def'] = max(count, key=count.get) if count else ''
    if e['def'] == '': e.pop('def')
    if not e['n'] and 'def' not in e: e['def'] = next(iter(decks))
    e['tk'] = tk   # every topic with slide numbers; a topic not listed (renamed since) gets no pictures
    man[slug] = e
    json.dump(man, open(man_path, 'w', encoding='utf-8'), separators=(',', ':'), ensure_ascii=False)
    print('OK', slug, 'decks', ', '.join('%s=%s(%d)' % (k or 'own', d['p'], d['n']) for k, d in decks.items()), 'topics', count)
    for u in unclear: print('UNCLEAR', slug, u)


def addrev(man_path, plan_path, slug, notes_path, folder, mod):
    man = json.load(open(man_path, encoding='utf-8'))
    P = json.load(open(plan_path, encoding='utf-8'))[slug]; notes = json.load(open(notes_path, encoding='utf-8'))
    decks, byp = {}, {}
    for r in P['rv']:
        for d in decks_of(man, r):
            if not d.get('mds'): continue
            if d['p'] in byp: byp[d['p']]['mds'] = list(dict.fromkeys(byp[d['p']]['mds'] + d['mds'])); continue
            byp[d['p']] = decks['abcdefghijklmnop'[len(decks)]] = {'p': d['p'], 'n': d['n'], 'mds': list(d['mds'])}
    if not decks: print('SKIP', slug, 'the revised lectures have no pictures yet'); return
    tk, unclear, count = map_topics(notes, decks, folder)
    df = max(count, key=count.get) if count else next(iter(decks))
    man[slug] = {'n': 0, 'rv': P['rv'], 'mod': mod, 'strict': 1, 'def': df, 'dk': decks, 'tk': tk}
    json.dump(man, open(man_path, 'w', encoding='utf-8'), separators=(',', ':'), ensure_ascii=False)
    print('OK', slug, 'revision of', ','.join(P['rv']), 'topics', count)
    for u in unclear: print('UNCLEAR', slug, u)


def add(man_path, slug, md, rendered, flat):
    from PIL import Image
    man = json.load(open(man_path, encoding='utf-8')) if os.path.exists(man_path) else {}
    fs = sorted(glob.glob(os.path.join(rendered, 's*.webp')))
    if not fs: sys.exit('ERROR no pictures in ' + rendered)
    os.makedirs(flat, exist_ok=True)
    for old in glob.glob(os.path.join(flat, slug + '-s*.webp')): os.remove(old)
    for f in fs: shutil.copy(f, os.path.join(flat, '%s-%s' % (slug, os.path.basename(f))))
    w, h = Image.open(fs[0]).size
    man[slug] = {'n': len(fs), 'w': w, 'h': h, 'md': md}
    if os.path.exists('plan.json'):   # which deck (and part) these pictures are, so a lecture sharing the deck can reuse them
        p = json.load(open('plan.json', encoding='utf-8')).get(slug) or {}
        if p.get('deck'): man[slug]['deck'] = '|'.join(str(x) for x in (p['root'], p['deck'], p.get('range')))
    json.dump(man, open(man_path, 'w', encoding='utf-8'), separators=(',', ':'), ensure_ascii=False)
    print('OK', slug, len(fs), 'pictures')


if __name__ == '__main__':
    a = sys.argv[1:]
    if not a: sys.exit(__doc__)
    if a[0] == 'need' and len(a) in (3, 4): need(*a[1:])
    elif a[0] == 'plan' and len(a) in (3, 4): plan(*a[1:])
    elif a[0] == 'add' and len(a) == 6: add(*a[1:])
    elif a[0] == 'addmulti' and len(a) == 9: addmulti(*a[1:])
    elif a[0] == 'addrev' and len(a) == 7: addrev(*a[1:])
    else: sys.exit(__doc__)
