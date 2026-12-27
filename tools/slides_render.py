"""slides_render.py: one lecture's slide deck -> slide pictures for the notes reader (gnt-slides site).

  python3 tools/slides_render.py <deck .pptx/.ppt/.pdf> <out folder> [--range a-b] [--expect N] [--min N]

Renders every slide (or only slides a..b of a deck shared by two lectures, renumbered from 1) to
<out>/s01.webp, s02.webp ... at 1600 px wide, WebP quality 78 (about 80-100 KB a slide).
Fonts the decks use that aren't installed (Aharoni, CG Omega, Aptos ...) are mapped to narrow
look-alikes first, so text doesn't spill over. --expect N: the slide count of the lecture's slide
file; a different count is an ERROR (the pictures would not match the notes' slide numbers). --min N: the deck must
have at least N slides (a whole deck shared by several lectures). Also writes <out>/text.json, each slide's text,
which slides_sync.py uses to check that the deck's slide numbers match the slide files.
Text is checked and made to fit by slides_fit.py (needs python-pptx and pymupdf; without them it is skipped with a note).
Prints one line: "OK <n> slides <KB> KB" or "ERROR ...". Exit code 1 on ERROR."""
import os, sys, subprocess, tempfile, shutil, glob, re, json

FM = {'Tahoma': 'DejaVu Sans Condensed', 'Verdana': 'DejaVu Sans Condensed', 'Arial': 'Liberation Sans', 'Arial Unicode MS': 'Liberation Sans', 'Helvetica': 'Liberation Sans', 'Helvetica Neue': 'Liberation Sans', 'Lucida Sans': 'Liberation Sans', 'Lucida Sans Unicode': 'Liberation Sans', 'Times New Roman': 'Liberation Serif', 'TimesNewRomanPSMT': 'Liberation Serif', 'TimesNewRomanPS-ItalicMT': 'Liberation Serif', 'Times': 'Liberation Serif', 'Batang': 'Liberation Serif', 'Footlight MT Light': 'Liberation Serif', 'Modern No. 20': 'Liberation Serif', 'Courier New': 'Liberation Mono', 'Cambria': 'Caladea', 'Constantia': 'Caladea', 'Clarendon Condensed': 'Caladea', 'American Typewriter': 'Caladea', 'Bodoni MT Black': 'Caladea', 'Algerian': 'Caladea', 'Rockwell (Body)': 'Bitter'}
FM.update({f: 'Carlito' for f in 'Aharoni,CG Omega,Albertus Medium,Albertus Extra Bold,Albertus MT,Albertus MT Lt,Antique Olive,Antique Olive CompactPS,Aptos,Aptos Display,Aptos Narrow,Calibri,Calibri Light,Segoe UI,Century Gothic,Tw Cen MT,Tw Cen MT Condensed,Twentieth Century,Corbel,Candara,Google Sans,Arial Rounded MT Bold,Berlin Sans FB,Berlin Sans FB Demi,Bradley Hand ITC,Britannic Bold,Broadway,Cooper Black,Eras Bold ITC,Eras Demi ITC,Ink Free,MV Boli,Rage Italic,Wide Latin,Cascadia Code SemiBold'.split(',')})
FM.update({f: 'Liberation Sans Narrow' for f in 'Arial Narrow,Rockwell Condensed,Rockwell Condensed (Headings),Angsana New,AngsanaUPC,BrowalliaUPC,FreesiaUPC,IrisUPC,Aparajita,Arabic Typesetting,Aldhabi,Gabriola,Bernard MT Condensed'.split(',')})
FONTS = '<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig>\n<include ignore_missing="yes">/etc/fonts/fonts.conf</include>\n' + ''.join(
    '<match target="pattern"><test qual="any" name="family" compare="eq"><string>%s</string></test><edit name="family" mode="prepend" binding="same"><string>%s</string></edit></match>\n' % x for x in FM.items()) + '</fontconfig>\n'


def main():
    a = sys.argv[1:]
    if len(a) < 2: sys.exit(__doc__)
    deck, out = a[0], a[1]
    rng = expect = mn = None
    if '--range' in a: m = re.match(r'(\d+)\s*-\s*(\d+)$', a[a.index('--range') + 1]); rng = (int(m.group(1)), int(m.group(2)))
    if '--expect' in a: expect = int(a[a.index('--expect') + 1])
    if '--min' in a: mn = int(a[a.index('--min') + 1])
    tmp = tempfile.mkdtemp()
    fc = os.path.join(tmp, 'fonts.conf'); open(fc, 'w').write(FONTS)
    env = dict(os.environ, FONTCONFIG_FILE=fc, HOME=tmp)
    ext = os.path.splitext(deck)[1].lower()
    if ext == '.pdf': pdf = deck
    else:
        src = os.path.join(tmp, 'deck' + ext); shutil.copy(deck, src)
        toPdf = lambda f: subprocess.run(['soffice', '--headless', '--convert-to', 'pdf', '--outdir', tmp, f], env=env, capture_output=True, timeout=600)
        pdf = os.path.join(tmp, 'deck.pdf')
        try:   # real arrows instead of symbol fonts
            sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import slides_fit
            try: import pymupdf, pptx
            except ImportError: subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', '--break-system-packages', 'pymupdf', 'python-pptx'], capture_output=True, timeout=300)
            if ext == '.pptx': slides_fit.symbols(src, src + 'x'); os.replace(src + 'x', src)
        except Exception as e: slides_fit = None; shutil.copy(deck, src); print('note: symbols skipped,', repr(e)[:90])
        toPdf(src)
        try:   # text that leaves the slide, runs into other text or breaks a word in two is made smaller (3 rounds at most)
            if slides_fit and ext == '.pptx' and os.path.exists(pdf):
                shutil.copy(src, src + '0'); shutil.copy(pdf, pdf + '0'); first = todo = slides_fit.look(src, pdf); seen = set()
                for _ in range(3):
                    todo = [t for t in todo if t[2] == 'word' or t not in seen]; seen |= set(todo)
                    if not todo: break
                    slides_fit.fix(src, todo); toPdf(src); todo = slides_fit.look(src, pdf)
                if first: print('note: text made to fit on slides', sorted({t[0] for t in first}))
        except Exception as e:
            print('note: fitting skipped,', repr(e)[:90])
            if os.path.exists(pdf + '0'): shutil.copy(pdf + '0', pdf)
        if not os.path.exists(pdf): print('ERROR could not convert the deck to PDF'); sys.exit(1)
    info = subprocess.run(['pdfinfo', pdf], capture_output=True, text=True).stdout
    pages = int(re.search(r'Pages:\s+(\d+)', info).group(1))
    f, l = rng if rng else (1, pages)
    if l > pages: print('ERROR range %d-%d but the deck has %d slides' % (f, l, pages)); sys.exit(1)
    n = l - f + 1
    if expect and expect != n: print('ERROR the deck gives %d slides but the slide file has %d' % (n, expect)); sys.exit(1)
    if mn and n < mn: print('ERROR the deck has %d slides but the slide files go up to slide %d' % (n, mn)); sys.exit(1)
    texts = [subprocess.run(['pdftotext', '-f', str(i), '-l', str(i), pdf, '-'], capture_output=True, text=True).stdout for i in range(f, l + 1)]
    w = re.search(r'Page size:\s+([\d.]+) x ([\d.]+)', info); dpi = max(60, min(200, round(1600 / (float(w.group(1)) / 72)))) if w else 120
    subprocess.run(['pdftoppm', '-r', str(dpi), '-png', '-f', str(f), '-l', str(l), pdf, os.path.join(tmp, 'p')], env=env, check=True, timeout=900)
    from PIL import Image
    os.makedirs(out, exist_ok=True)
    for old in glob.glob(os.path.join(out, 's*.webp')): os.remove(old)
    files = sorted(glob.glob(os.path.join(tmp, 'p-*.png')), key=lambda p: int(re.search(r'-(\d+)\.png$', p).group(1)))
    tot = 0
    for k, p in enumerate(files, 1):
        im = Image.open(p).convert('RGB')
        if im.width > 1600: im = im.resize((1600, round(im.height * 1600 / im.width)), Image.LANCZOS)
        o = os.path.join(out, 's%02d.webp' % k); im.save(o, 'WEBP', quality=78, method=6); tot += os.path.getsize(o)
    json.dump(texts, open(os.path.join(out, 'text.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    shutil.rmtree(tmp, ignore_errors=True)
    if len(files) != n: print('ERROR rendered %d of %d slides' % (len(files), n)); sys.exit(1)
    print('OK %d slides %d KB' % (n, tot // 1024))


if __name__ == '__main__':
    main()
