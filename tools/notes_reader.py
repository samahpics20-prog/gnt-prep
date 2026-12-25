"""notes_reader.py: a lecture's Notes Google Doc (exported as HTML) -> the notes reader's data file.

  python3 tools/notes_reader.py <notes.html> <slug> <repo folder> <out.json> [<doc id> <doc modifiedTime>]
  python3 tools/notes_reader.py --slug "<Subject>" "<transcript base name>"   -> the lecture's site ID, as quiz_add.py makes it
  python3 tools/notes_reader.py --match <repo folder> "<Notes doc title>"      -> the site ID of the lecture that doc belongs to, or NONE

It splits the doc into sections and topics, keeps the doc's marks (flagged, past paper, low yield...) as reader
classes, and CHECKS THAT EVERY WORD of the doc (from its first section on) is in the output, in the same order.
Then it reads <repo>/q-<slug>.json (if there is one) and records which notes section each quiz question's
"Notes:" pointer lands on, for the reader's "Test this" buttons.
Prints one line: "OK <slug> ..." or "ERROR <slug> ...". Exit code 1 on ERROR (then the file is not written).
Upload the file on the site's "🔑 Notes uploads" page (signed in as the owner)."""
import sys, json, re, os
from bs4 import BeautifulSoup, NavigableString, Tag


MAP = [(r'background-color:#e11d48', 'num'), (r'color:#881337', 'sh'), (r'background-color:#ffe4e6', 'tag flag'),
       (r'background-color:#fef3c7.*color:#92400e|color:#92400e.*background-color:#fef3c7', 'tag warn'),
       (r'background-color:#fef3c7', 'mark'), (r'background-color:#e2e8f0', 'tag low'), (r'color:#8b95a5', 'low'),
       (r'background-color:#dbeafe', 'tag lec'), (r'background-color:#ede9fe', 'tag gift'), (r'background-color:#ccfbf1', 'tag sl'),
       (r'color:#6d28d9', 'gk'), (r'color:#64748b', 'ref')]
TXT = lambda s: re.sub(r'\s+', ' ', s.replace('\xa0', ' ')).strip()


def style_of(t):
    return re.sub(r'\s+', '', (t.get('style') or '').lower())


def clean(node):
    """Rewrite one element tree in place: classes for the doc's marks, no inline styles."""
    for t in list(node.find_all(True)):
        if not isinstance(t, Tag) or t.name is None:
            continue
        st = style_of(t)
        if t.name == 'span':
            cls = next((c for pat, c in MAP if re.search(pat, st)), '')
            bold = re.search(r'font-weight:(700|bold)', st)
            ital = 'font-style:italic' in st
            t.attrs = {}
            if cls:
                t['class'] = cls
                if bold and 'tag' not in cls:
                    b = Tag(name='b'); b.extend(list(t.contents)); t.clear(); t.append(b)
            elif bold or ital:
                t.name = 'b' if bold else 'i'
            else:
                t.unwrap()
        elif t.name == 'a':
            href = t.get('href', '')
            m = re.search(r'[?&]q=([^&]+)', href)
            if 'google.com/url' in href and m:
                from urllib.parse import unquote
                href = unquote(m.group(1))
            t.attrs = {'href': href} if href.startswith('http') else {}
            if not t.attrs: t.unwrap()
        elif t.name in ('td', 'th'):
            t.attrs = {k: v for k, v in t.attrs.items() if k in ('colspan', 'rowspan')}
        elif t.name in ('img', 'style', 'script', 'meta'):
            t.decompose()
        else:
            t.attrs = {k: v for k, v in t.attrs.items() if k in ('colspan', 'rowspan')}
    # empty paragraphs and spans go
    for t in node.find_all(['p', 'span', 'b', 'i']):
        if not t.get_text(strip=True):
            t.decompose()


def cards(table):
    """A one-cell box (or a column of one-cell rows) -> one .sp card per stressed point."""
    out, card = [], None
    for row in table.find_all('tr'):
        cells = row.find_all(['td', 'th'], recursive=False)
        if not cells: continue
        for el in list(cells[0].children):
            if isinstance(el, NavigableString):
                if not el.strip(): continue
                p = Tag(name='p'); p.string = str(el); el = p
            is_head = el.name and (el.find(class_='sh') is not None or (el.get('class') == ['sh']))
            if is_head or card is None:
                card = Tag(name='div', attrs={'class': 'sp'}); out.append(card)
            card.append(el.extract() if hasattr(el, 'extract') else el)
    return out


def convert(path, slug):
    soup = BeautifulSoup(open(path, encoding='utf-8').read(), 'html.parser')
    body = soup.body
    h1 = body.find('h1')
    lecture = TXT(h1.get_text(' ')) if h1 else slug
    status = ''
    for p in body.find_all('p'):
        tx = TXT(p.get_text(' '))
        if re.search(r'Checked against|Slides not checked|Status:', tx):
            status = tx; break
        if p.find_next('h3') is None: break
    first_h3 = body.find('h3')
    # reference text for the word check: everything from the first section on
    ref_words = []
    started = False
    for el in body.find_all(recursive=False) if body.find('h3', recursive=False) else body.children:
        pass
    els = [e for e in body.children if isinstance(e, Tag)]
    try:
        i0 = next(i for i, e in enumerate(els) if e.name == 'h3')
    except StopIteration:
        raise SystemExit('no h3 sections in ' + path)
    els = els[i0:]
    for e in els:
        ref_words += TXT(e.get_text(' ')).split()
    groups, g, topic = [], None, None
    for e in els:
        if e.name == 'h3':
            t = TXT(e.get_text(' '))
            k = 'start' if re.search(r'stressed most|for the midterm|midterm focus', t, re.I) else \
                'tables' if re.search(r'comparison table', t, re.I) else \
                'extra' if re.search(r'unsure|misstatement|won.t be asked|not be asked|can be skipped|not required|less important|advice|logistics|general.knowledge|slide coverage', t, re.I) else 'notes'
            g = {'t': t, 'k': k, 'intro': [], 'topics': []}; groups.append(g); topic = None; continue
        if e.name == 'h4':
            raw = TXT(e.get_text(' '))
            slides = re.search(r'\((Slides?[^)]*?|no slide[^)]*)\)', raw)
            gift = re.search(r'PAST PAPER(?:\s*×\s*(\d+))?', raw)
            title = TXT(re.sub(r'PAST PAPER(?:\s*×\s*\d+)?', '', re.sub(r'\((Slides?[^)]*?|no slide[^)]*)\)', '', raw)))
            topic = {'t': raw, 'title': title, 'slides': slides.group(1) if slides else '', 'gift': (int(gift.group(1)) if gift and gift.group(1) else 1) if gift else 0, 'body': []}
            g['topics'].append(topic); continue
        el = e.__copy__() if False else e
        clean(el)
        if el.name == 'table':
            rows = el.find_all('tr')
            if rows and all(len(r.find_all(['td', 'th'], recursive=False)) == 1 for r in rows):
                parts = cards(el)
            else:
                parts = [el]
        else:
            parts = [el]
        (topic['body'] if topic else g['intro']).extend(str(x) for x in parts)
    out = {'v': 1, 'slug': slug, 'lecture': re.sub(r'\s*–\s*Notes$', '', lecture), 'status': status, 'groups': []}
    got = []
    total = 0
    for g in groups:
        got += g['t'].split()
        intro = ''.join(g['intro'])
        got += TXT(BeautifulSoup(intro, 'html.parser').get_text(' ')).split()
        tops = []
        for t in g['topics']:
            got += t['t'].split()
            b = ''.join(t['body'])
            words = TXT(BeautifulSoup(b, 'html.parser').get_text(' ')).split()
            got += words
            tops.append({'t': t['t'], 'title': t['title'], 'slides': t['slides'], 'gift': t['gift'], 'body': b, 'w': len(words)})
            total += len(words) if g['k'] != 'extra' else 0
        iw = len(TXT(BeautifulSoup(intro, 'html.parser').get_text(' ')).split())
        total += iw if g['k'] != 'extra' else 0
        if g['k'] in ('notes', 'tables') and intro and not tops:   # a section with no sub-headings is one page of its own
            tops, intro, iw = [{'t': g['t'], 'title': g['t'], 'slides': '', 'gift': 0, 'body': intro, 'w': iw}], '', 0
        out['groups'].append({'t': g['t'], 'k': g['k'], 'intro': intro, 'w': iw, 'topics': tops})
    out['words'] = total
    norm = lambda ws: [w for w in ws if w.strip()]
    a, b = norm(ref_words), norm(got)
    ok = a == b
    if not ok:
        import difflib
        sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
        # a space beside a punctuation mark ("patients) ;" and "patients);", when the doc's formatting changes there) is no difference
        near = lambda w: re.sub(r'\s+(?=[^\w\s])|(?<=[^\w\s])\s+', '', ' '.join(w))
        bad = [(op, ' '.join(a[i1:i2])[:80], ' '.join(b[j1:j2])[:80]) for op, i1, i2, j1, j2 in sm.get_opcodes() if op != 'equal' and near(a[i1:i2]) != near(b[j1:j2])]
        return out, bad
    return out, []



STOP = set('the a an of and in on to for with vs by from is are its his'.split())
def nz(s):
    s = re.sub(r'\((?:slides?|slide)[^)]*\)', ' ', s, flags=re.I)
    s = re.sub(r'past paper(?:\s*×\s*\d+)?', ' ', s, flags=re.I)
    return ' '.join(re.sub(r"[^a-z0-9α-ωγβ]+", ' ', s.lower()).split())
def toks(s): return {w for w in nz(s).split() if w not in STOP}
def resolve(part, topics, groups):
    if re.search(r'not covered|not in this year', part, re.I): return None
    m = re.match(r'\s*(?:Stressed|What he stressed most,?)\s*#\s*(\d+)', part, re.I)
    if m: return 'S' + m.group(1)
    tab = re.match(r'\s*Comparison tables?\s*(?:,\s*(.*))?$', part, re.I)
    p = tab.group(1) if tab and tab.group(1) else part
    ORD = {'first': 0, 'second': 1, 'third': 2, 'fourth': 3, 'fifth': 4, 'sixth': 5}
    if tab and tab.group(1) and re.match(r'(\w+) table$', tab.group(1).strip(), re.I):
        k = ORD.get(tab.group(1).strip().split()[0].lower())
        tt = [t for g, t in topics if g['k'] == 'tables']
        if k is not None and k < len(tt): return 'T:' + tt[k]['title']
        if len(tt) == 1: return 'T:' + tt[0]['title']
    if tab and not tab.group(1):
        tt = [t for g, t in topics if g['k'] == 'tables']
        return ('T:' + tt[0]['title']) if tt else None
    n = nz(p)
    for g, t in topics:
        if nz(t['title']) == n: return 'T:' + t['title']
    for g in groups:
        if nz(g['t']) == n: return 'G:' + g['t']
    cand = []
    for g, t in topics:
        tn = nz(t['title'])
        if len(n) >= 5 and (n in tn or (len(tn) >= 5 and tn in n)): cand.append((2, len(tn), t))
        a, b = toks(p), toks(t['title'])
        if a and b:
            j = len(a & b) / len(a | b)
            if j >= .5: cand.append((1 + j - 1, 0, t))
    if cand:
        cand.sort(key=lambda x: (-x[0], x[1]))
        return 'T:' + cand[0][2]['title']
    return False


def qmap(d, q):
    topics = [(g, t) for g in d['groups'] for t in g['topics'] if g['k'] != 'extra']
    qs, miss, n = {}, [], 0
    for x in q.get('items', []):
        for part in [s.strip() for s in (x.get('n') or '').split(';') if s.strip()]:
            r = resolve(part, topics, d['groups'])
            if r is None: continue
            n += 1
            if r is False: miss.append(part); continue
            qs.setdefault(r, [])
            if x['id'] not in qs[r]: qs[r].append(x['id'])
    return qs, n, miss


def site_slug(subject, base):   # exactly as quiz_add.py
    subject = re.sub(r"\s+", " ", subject).strip()
    if subject.lower().startswith("family"): subject = "Family Medicine"
    title = re.sub(r"\s{2,}", ": ", base.strip())
    sl = lambda s: re.sub(r"-+", "-", re.sub(r"[^a-z0-9]+", "-", s.lower())).strip("-")
    nums = re.findall(r"L\.(\d+)", title)
    rev = re.match(r"\s*Rev\.\s*(\d+)", title)
    cont = re.search(r"\(continued(?:\s*(\d+))?\)", title, re.I)
    return (sl(subject) + ("-rev" + rev.group(1) if rev else "") + "-" + "-".join("l" + n for n in nums) if nums else sl(subject + " " + title)[:60].strip("-")) \
        + (("-cont" + (cont.group(1) or "")) if cont and nums else "")


def match(repo, doc_title):
    m = re.match(r"^(.*?)\s+–\s+Notes$", doc_title.strip())
    if not m or re.match(r"^(OLD|TEST)\b", doc_title.strip()): return None
    title = re.sub(r"\s{2,}", ": ", m.group(1).strip())
    hits = [l['slug'] for l in json.load(open(os.path.join(repo, 'lectures.json'), encoding='utf-8')) if title in (l['lecture'], l.get('doc'))]   # doc: the docs' name when the site shows a shorter title
    return hits[0] if len(hits) == 1 else None


if __name__ == '__main__':
    if len(sys.argv) >= 4 and sys.argv[1] == '--slug': print(site_slug(sys.argv[2], sys.argv[3])); sys.exit(0)
    if len(sys.argv) >= 4 and sys.argv[1] == '--match': print(match(sys.argv[2], sys.argv[3]) or 'NONE'); sys.exit(0)
    if len(sys.argv) < 5: sys.exit(__doc__)
    src, slug, repo, dst = sys.argv[1:5]
    try:
        out, bad = convert(src, slug)
    except SystemExit as e:
        print('ERROR', slug, str(e)); sys.exit(1)
    except Exception as e:
        print('ERROR', slug, 'could not read the doc:', e); sys.exit(1)
    if bad:
        print('ERROR', slug, 'word check failed (%d differences), first:' % len(bad), bad[0]); sys.exit(1)
    if not any(g['k'] == 'start' for g in out['groups']) or not any(g['k'] in ('notes', 'tables') and g['topics'] for g in out['groups']):
        print('ERROR', slug, 'no "What he stressed most" or no lecture-notes topics found'); sys.exit(1)
    qf = os.path.join(repo, 'q-%s.json' % slug)
    msg = 'no quiz yet'
    if os.path.exists(qf):
        qs, n, miss = qmap(out, json.load(open(qf, encoding='utf-8')))
        out['qs'] = qs
        msg = 'quiz pointers matched %d/%d' % (n - len(miss), n) + (' (unmatched: ' + '; '.join(sorted(set(miss)))[:200] + ')' if miss else '')
    else:
        out['qs'] = {}
    if len(sys.argv) >= 7: out['src'] = {'id': sys.argv[5], 'mod': sys.argv[6]}
    json.dump(out, open(dst, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('OK', slug, '%d words' % out['words'], msg)
