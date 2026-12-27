"""slides_fit.py: makes a lecture's .pptx safe to turn into pictures. Used by slides_render.py.
1. symbols: arrows typed in Wingdings / Wingdings 3 / Symbol become real arrows (else they come out as empty boxes)
2. fit(): text that runs off the slide or into other text is shrunk to its box; a word broken in two ("Regulatio-n") gets smaller letters
Every step is optional: if anything fails, slides_render.py goes on with the deck as it was."""
import re, html, zipfile, subprocess, os, shutil
W3 = {0x66:'←',0x67:'→',0x68:'↑',0x69:'↓'}; W3.update({c: '←→↑↓'[(c - 0x91) % 4] for c in range(0x8d, 0xa5)}); W3.update({0xa5:'←',0xa6:'→'})
W = {0xdf:'←',0xe0:'→',0xe1:'↑',0xe2:'↓',0xe7:'←',0xe8:'→',0xe9:'↑',0xea:'↓',0xef:'⇐',0xf0:'⇒',0xf1:'⇑',0xf2:'⇓',0xf3:'⇔'}
S = {0xab:'↔',0xac:'←',0xad:'↑',0xae:'→',0xaf:'↓',0xdb:'⇔',0xdc:'⇐',0xdd:'⇑',0xde:'⇒',0xdf:'⇓',0xb3:'≥',0xa3:'≤',0xb1:'±',0x61:'α',0x62:'β',0x67:'γ',0x64:'δ',0x65:'ε',0x6d:'μ',0x6b:'κ',0x6c:'λ',0x7a:'ζ'}

def symbols(src, dst):
    n = 0
    def run(m):
        r = m.group(0); f = re.search(r'<a:sym typeface="([^"]+)"', r); T = {'Wingdings 3': W3, 'Wingdings': W, 'Symbol': S}.get(f.group(1) if f else '')
        if not T: return r
        def t(q):
            nonlocal n
            s = html.unescape(q.group(1)); o = ''.join(T.get(ord(c) - 0xF000, c) if 0xF000 <= ord(c) <= 0xF0FF else c for c in s); n += o != s
            return '<a:t>' + html.escape(o, quote=False) + '</a:t>'
        return re.sub(r'<a:t>(.*?)</a:t>', t, r, flags=re.S)
    with zipfile.ZipFile(src) as zi, zipfile.ZipFile(dst, 'w', zipfile.ZIP_DEFLATED) as zo:
        for i in zi.infolist():
            d = zi.read(i.filename)
            if re.match(r'ppt/slides/slide\d+\.xml$', i.filename): d = re.sub(r'<a:r>.*?</a:r>', run, d.decode('utf8'), flags=re.S).encode()
            zo.writestr(i, d)
    return n

N = lambda s: re.sub(r'\s+', '', s).lower()
def _shapes(tree, ox=0, oy=0, sx=1, sy=1):
    for s in tree:
        if s.shape_type == 6:
            try:
                x = s._element.grpSpPr.xfrm; c = x.chOff; e = x.chExt; kx = s.width / e.cx if e.cx else 1; ky = s.height / e.cy if e.cy else 1
            except Exception: continue
            yield from _shapes(s.shapes, ox + sx * (s.left - c.x * kx), oy + sy * (s.top - c.y * ky), sx * kx, sy * ky)
        elif s.left is not None: yield s, (ox + s.left * sx, oy + s.top * sy, ox + (s.left + s.width) * sx, oy + (s.top + s.height) * sy)
def _lines(pg):
    import pymupdf
    L = []
    for b in pg.get_text('dict', clip=pymupdf.INFINITE_RECT())['blocks']:
        for l in b.get('lines', []):
            t = ''.join(s['text'] for s in l['spans'])
            if t.strip() and l['dir'][0] > .9: z = max(s['size'] for s in l['spans']); y = l['spans'][0]['origin'][1]; L.append((l['bbox'][0], y - .7 * z, l['bbox'][2], y + .2 * z, t, z))
    return L

def look(pptx, pdf):
    """[(slide, shape id, 'fit' | 'word')]: boxes whose text leaves the slide or runs into other text, and boxes with a broken word"""
    import pymupdf; from pptx import Presentation
    P = Presentation(pptx); D = pymupdf.open(pdf); vis = [s for s in P.slides if s._element.get('show') != '0']
    if len(vis) != len(D): vis = list(P.slides)
    if len(vis) != len(D): return []
    f = D[0].rect.width / P.slide_width; out = []
    for i, (sl, pg) in enumerate(zip(vis, D), 1):
        H = pg.rect.height; L = _lines(pg); own = {}
        C = [(s, [v * f for v in b], N(s.text_frame.text), [N(p.text) for p in s.text_frame.paragraphs]) for s, b in _shapes(sl.shapes) if s.has_text_frame and s.text_frame.text.strip() and not getattr(s, 'rotation', 0)]
        for l in L:
            t = N(l[4]); best = None
            if len(t) < 2: continue
            for s, B, T, ps in C:
                if t not in T or l[2] < B[0] - 5 or l[0] > B[2] + 5: continue
                c = (max(0, l[3] - B[3], B[1] - l[1]) + max(0, B[0] - l[0], l[2] - B[2])) / l[5] + (0 if t in ps else .3) - min(len(t), 40) / 200 * len(t) / len(T)
                if best is None or c < best[0]: best = (c, s, B)
            if best: own.setdefault(best[1].shape_id, (best[2], []))[1].append(l)
        loose = {s.shape_id for s, *_ in C if s.text_frame.word_wrap is False}   # a caption that doesn't wrap often has arrows placed around its words: left alone
        for sid, (B, mine) in own.items():
            if max(l[3] for l in mine) > H + 1: out.append((i, sid, 'fit')); continue
            if sid in loose: continue
            if any(l[3] > B[3] + .3 * l[5] and min(l[2], q[2]) - max(l[0], q[0]) > 5 and min(l[3], q[3]) - max(l[1], q[1]) > .15 * min(l[5], q[5]) for l in mine for o, (_, om) in own.items() if o != sid for q in om): out.append((i, sid, 'fit'))
        for s, B, T, ps in C:
            words = set(re.findall(r'[A-Za-z]{5,}', s.text_frame.text)); M = sorted((l for l in L if l[2] > B[0] - 3 and l[0] < B[2] + 3 and l[1] > B[1] - 40 and l[3] < B[3] + 60), key=lambda l: l[1])
            for a, l in enumerate(M):
                x = re.search(r'([A-Za-z]+)$', l[4])
                if x and x[1] not in words and any(y and c[1] > l[1] + .4 * c[5] and x[1] + y[1] in words for c in M[a + 1:a + 4] for y in [re.match(r'([A-Za-z]+)', c[4])]): out.append((i, s.shape_id, 'word')); break
    return sorted(set(out))

def fix(pptx, todo):
    from pptx import Presentation; from pptx.oxml.ns import qn; from lxml import etree
    P = Presentation(pptx); H = P.slide_height; vis = [s for s in P.slides if s._element.get('show') != '0']; want = {}
    for i, sid, how in todo: want.setdefault((i, sid), set()).add(how)
    for i, sl in enumerate(vis, 1):
        for s, b in _shapes(sl.shapes):
            how = want.get((i, s.shape_id))
            if not how: continue
            if 'word' in how:
                for r in s._element.txBody.iter(qn('a:rPr'), qn('a:endParaRPr')):
                    if r.get('sz'): r.set('sz', str(int(int(r.get('sz')) * .84)))
            if 'fit' in how:
                L, T, WW, HH = s.left, s.top, s.width, s.height
                if T + HH > H * .985: HH = int(H * .985 - T)
                if HH <= 0: continue
                s.left, s.top, s.width, s.height = L, T, WW, HH; bp = s._element.txBody.find(qn('a:bodyPr'))
                for t in ('a:normAutofit', 'a:spAutoFit', 'a:noAutofit'):
                    for e in bp.findall(qn(t)): bp.remove(e)
                e = etree.SubElement(bp, qn('a:normAutofit'))
                for t in ('a:scene3d', 'a:sp3d', 'a:flatTx'):
                    x = bp.find(qn(t))
                    if x is not None: x.addprevious(e); break
    P.save(pptx)
