#!/usr/bin/env python3
"""hardness.py <site folder> <slug>=<reading 1-5> [<slug>=<reading> ...]
How hard a new lecture is to learn (1 easy to 5 hard), for "Tired? Easiest first" on the site and in the Claude connector. Stored as "h" in lectures.json.
60% is the reading (what it asks for: look-alikes, tables, pathways, drug lists), 40% is measured here from its questions and answers and compared
with the other lectures. With no slug it prints how well the measure fits the lectures already rated (in trk.js)."""
import json, os, re, sys, html
folder = sys.argv[1]; lp = os.path.join(folder, "lectures.json"); L = json.load(open(lp, encoding="utf-8")); cl = lambda s: html.unescape(re.sub(r"<[^>]+>", " ", str(s)))
RATED = {k: float(v) for k, v in re.findall(r"'([a-z0-9-]+)': ([\d.]+)", re.search(r"const HARD = \{(.*?)\}", open(os.path.join(folder, "trk.js"), encoding="utf-8").read())[1])}
CODE = re.compile(r"\b(?:CD ?\d+\w*|t\(\d+;\d+\)|HLA-?\w+|[A-Z]{2,}[a-z]?\d*[A-Z0-9-]*|(?:factor )?[IVX]{2,5}a?|[A-Z]\d{1,3})\b"); T = {}
for l in L:
    p = os.path.join(folder, "q-%s.json" % l["slug"])
    if not os.path.exists(p) or re.search(r"rev", l["slug"]): continue
    t, n, pts = [], 0, 0
    for x in json.load(open(p, encoding="utf-8"))["items"]:
        if x["p"] > 2: continue
        if x["k"] == "card":
            b = x.get("b"); b = b if isinstance(b, list) else [b]; y = " ".join(cl(z if isinstance(z, str) else json.dumps(z, ensure_ascii=False)) for z in b); n += 1; pts += len(b); t.append(cl(x["q"]) + " " + y)
        else: t.append(cl(x["q"]) + " " + cl(x["o"][x["a"]]) if isinstance(x.get("a"), int) and x.get("o") else cl(x["q"]))
    T[l["slug"]] = (" ".join(t), n, pts)
W = {s: set(re.findall(r"[a-z]{6,}", v[0].lower())) for s, v in T.items()}; seen = {}
for w in W.values():
    for x in w: seen[x] = seen.get(x, 0) + 1
F = {s: (v[2], len(set(CODE.findall(v[0]))), sum(1 for x in W[s] if seen[x] == 1), len(re.findall(r"\d+", v[0])), len(v[0].split()) / max(1, v[1])) for s, v in T.items()}
base = [s for s in F if s in RATED] or list(F)
rank = lambda s, i: sum((F[b][i] < F[s][i]) + .5 * (F[b][i] == F[s][i]) for b in base) / len(base)
score = {s: sum(rank(s, i) for i in range(5)) / 5 for s in F}
measured = lambda s: 1 + 4 * sum((score[b] < score[s]) + .5 * (score[b] == score[s]) for b in base) / len(base)
if len(sys.argv) == 2:
    a = [RATED[s] for s in base]; b = [measured(s) for s in base]; ma, mb = sum(a) / len(a), sum(b) / len(b)
    print("fit with the %d rated lectures: %.2f" % (len(base), sum((x - ma) * (y - mb) for x, y in zip(a, b)) / (sum((x - ma) ** 2 for x in a) * sum((y - mb) ** 2 for y in b)) ** .5)); sys.exit()
ok = 0
for a in sys.argv[2:]:
    s, r = a.split("=")
    if s in RATED: print("SKIP %s: already rated" % s); continue
    if s not in F or not re.fullmatch(r"[1-5](\.\d)?", r): print("ERROR %s: not on the site, or its reading is not 1 to 5" % a); ok = 1; continue
    h = round(.6 * float(r) + .4 * measured(s), 1); next(l for l in L if l["slug"] == s)["h"] = h; print("OK %s: %.1f (reading %s, measured %.1f)" % (s, h, r, measured(s)))
json.dump(L, open(lp, "w", encoding="utf-8"), ensure_ascii=False, indent=1); sys.exit(ok)
