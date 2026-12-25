#!/usr/bin/env python3
"""slide_text.py <manifest.json> <folder with the slide files (.md)> <out folder> <slug> [<slug> ...]
The words on the slides, for the site's Claude connector (it answers "what does slide 7 say"): one file for each deck with pictures,
<out>/<picture prefix>.json = {"title", "n", "s": {"<slide number>": ["<title>", "<text>"]}}, numbered like the pictures.
They go in the folder "t" of the gnt-slides repo. A deck another lecture already has pictures of is made again only if its slide files are here."""
import json, os, re, sys

man, md, out, slugs = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:]
M = json.load(open(man, encoding="utf-8")); os.makedirs(out, exist_ok=True)


def parse(f):
    s = open(os.path.join(md, f), encoding="utf-8").read().replace("\r\n", "\n"); h = re.match(r"---\n(.*?)\n---\n", s, re.S); hd = h.group(1) if h else ""; body = s[h.end():] if h else s
    sf = re.search(r"^source_file:\s*(.*)$", hd, re.M); r = re.search(r"\(slides? (\d+)\s*[-–]\s*(\d+)\)", sf[1] if sf else ""); ti = re.search(r"^# (.+)$", body, re.M)
    body = re.sub(r"[\w.+-]+@[\w-]+(\.[\w-]+)+", "", body); body = re.sub(r"\+?\b\d[\d ()-]{7,}\d\b", lambda m: "" if 9 <= len(re.sub(r"\D", "", m[0])) <= 14 and re.match(r"\+?(00)?(966|0)", m[0]) else m[0], body)   # no e-mail addresses or phone numbers
    P = re.split(r"^## Slide (\d+)\s*(?:[-–—]\s*)?(.*)$", body, flags=re.M)
    return dict(first=int(r[1]) if r else 1, title=ti[1].strip() if ti else re.sub(r"( \[[^\]]*\])?\.md$", "", f), S={int(P[i]): (P[i + 1].strip(), re.sub(r"\n{3,}", "\n\n", P[i + 2]).strip()) for i in range(1, len(P) - 2, 3)})


bad = 0; seen = set()
for slug in slugs:
    e = M.get(slug)
    if not e: print("ERROR %s: not in the manifest" % slug); bad = 1; continue
    decks = [dict(p=slug, n=e["n"], mds=e.get("mds") or [e.get("md")], deck=e.get("deck") or "")] if e.get("n") else []
    decks += [dict(p=x["p"], n=x["n"], mds=x.get("mds") or [x.get("md")], deck=x.get("deck") or "") for x in (e.get("dk") or {}).values() if x["p"] not in [d["p"] for d in decks]]
    for d in decks:
        if d["p"] in seen: continue
        seen.add(d["p"]); mds = [x for x in d["mds"] if x]
        if not mds or not all(os.path.exists(os.path.join(md, x)) for x in mds):
            print("SKIP %s: its slide files are not here (another lecture's deck)" % d["p"] if not d["p"].startswith(slug) else "ERROR %s: slide file missing: %s" % (d["p"], mds)); bad = bad or d["p"].startswith(slug); continue
        rng = re.search(r"\|(\d+)-(\d+)$", d["deck"]); o = {}; T = []
        for f in mds:
            q = parse(f); T.append(q["title"])
            if not q["S"]: continue
            lo = min(q["S"]); off = 0 if rng or (len(mds) == 1 and d["n"] == len(q["S"])) else q["first"] - 1
            if rng and int(rng[1]) > 1 and lo >= int(rng[1]): off = 1 - int(rng[1])   # numbered as in the whole file
            elif not rng and q["first"] > 1 and lo >= q["first"]: off = 0
            for n, (t, x) in q["S"].items():
                if 1 <= n + off <= d["n"]: o[str(n + off)] = [t, x]
        if len(o) < d["n"] - max(3, d["n"] // 10): print("ERROR %s: %d pictures but the slide files have %d slides; not made" % (d["p"], d["n"], len(o))); bad = 1; continue
        json.dump({"title": " + ".join(T), "n": d["n"], "s": o}, open(os.path.join(out, d["p"] + ".json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
        print("OK %s: %d slides" % (d["p"], d["n"]) + ("" if len(o) == d["n"] else " (no words for %s)" % ", ".join(str(i) for i in range(1, d["n"] + 1) if str(i) not in o)))
sys.exit(1 if bad else 0)
