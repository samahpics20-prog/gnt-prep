"""mixed_lecture.py: a NEW lecture that also contains some revision (e.g. "L.11 ... + MID Revision (questions)").

Its cards are made with the revision flashcard roles, so nothing it repeats gets a second card, but the site must show it
as a normal lecture. Run it right after fc.py build, before creating the Flashcards doc and before fc.py add:

  python3 -I tools/mixed_lecture.py <work folder>

In <work folder>/fc it renames "cover" to "also" in f.json (review.js still brings the linked cards back after a wrong
answer, but the lecture gets no "rv" and no revision wording), and gives fc_doc.html the normal intro sentence.
Prints the doc's new "sha256:<hash>:<path>" to use instead of the one fc.py build printed. No card or link changes."""
import sys, os, json, re, hashlib

REV = re.compile(r'(\d+) new cards: only what this revision adds\. Everything else it covers is already in the lectures\u2019 own Flashcards \(see them together on GNT Prep\)\.')


def main():
    if len(sys.argv) != 2: sys.exit(__doc__)
    d = os.path.join(os.path.abspath(sys.argv[1]), 'fc'); fp, dp = os.path.join(d, 'f.json'), os.path.join(d, 'fc_doc.html')
    f = json.load(open(fp, encoding='utf-8')); before = (f['cards'], f.get('cover') or f.get('also') or [], f.get('links'))
    if 'cover' in f: f = {('also' if k == 'cover' else k): v for k, v in f.items()}
    if (f['cards'], f.get('also', []), f.get('links')) != before: sys.exit('ERROR content changed')
    json.dump(f, open(fp, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    if not f['cards']: print('OK no new cards, no doc'); return
    h = open(dp, encoding='utf-8').read()
    h, n = REV.subn(lambda m: INTRO % m.group(1), h)
    if not n and 'this revision adds' in h: sys.exit('ERROR intro sentence not recognised')
    open(dp, 'w', encoding='utf-8').write(h)
    print('OK %d cards, %d linked cards sha256:%s:%s' % (len(f['cards']), sum(len(c['ids']) for c in f.get('also', [])), hashlib.sha256(open(dp, 'rb').read()).hexdigest(), dp))


INTRO = '%s high-yield cards: what the doctor stressed and every past-exam (Gift) point. Anything it repeats from an earlier lecture is on that lecture\u2019s own cards.'

if __name__ == '__main__':
    main()
