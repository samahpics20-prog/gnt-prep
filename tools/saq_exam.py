#!/usr/bin/env python3
"""saq_exam.py: adds SAQ exams for new lectures to the site's SAQ exams (saqx.json). It only ever ADDS exams:
the exams already there, and everyone's scores on them (kept by exam id), are never changed. A new exam gets the place that its yield earns
(before the first exam that brings less than it), the others keep their order.

  prep  <site folder> <work folder> <notes folder> [<slug> ...]
        Finds every Priority 1 SAQ on the site that no exam asks yet (new lectures, or older ones with new questions).
        Writes <work>/REQUIRED.md (they must all be asked), <work>/POOL.md (Priority 1 SAQs of the other lectures, to complete the
        exams with other subjects), <work>/EXAMPLE.json (a finished exam), <work>/THEMES.txt (themes already used) and
        <work>/need.json. Prints how many exams to write and their ids, or "NOTHING" when every one is already in an exam.
        <notes folder>/<slug>.json: the converted notes (tools/notes_reader.py) of the new lectures; written out as <work>/notes-<slug>.md.
  show  <site folder> <SAQ id> ...       prints SAQs with their model answers
  check <site folder> <work folder>      checks every <work>/exam-*.json; prints OK, or what is wrong
  add   <site folder> <work folder>      runs check, then puts the exams into <site>/saqx.json and updates its list and scores of Priority 1 SAQs.
        <work>/push.txt, if there: one line "<SAQ id>=0 to 5", how hard the doctor pushed it (5 = "this will come", repeated; 0 = said once)
"""
import json, os, re, sys, math, glob, html, time
from collections import Counter, OrderedDict

rd = lambda p: json.load(open(p, encoding="utf-8"))
clean = lambda s: re.sub(r"[ \t]+", " ", html.unescape(re.sub(r"<[^>]+>", " ", re.sub(r"</(li|p|tr|h\d|ul|ol|table)>", "\n", str(s))))).strip()
nz = lambda s: re.sub(r"[^a-z0-9α-ω%+]+", " ", clean(s).lower()).strip()


def site(folder):
    L = rd(os.path.join(folder, "lectures.json")); S = rd(os.path.join(folder, "saqx.json")); I = OrderedDict()
    for l in L:
        p = os.path.join(folder, "q-%s.json" % l["slug"])
        if not os.path.exists(p): continue
        for x in rd(p)["items"]:
            if x["k"] == "card": I[x["id"]] = dict(x, slug=l["slug"], subject=l["subject"], lecture=l["lecture"])
    return L, S, I


def answer(x):
    b = x.get("b")
    if isinstance(b, list): return " / ".join(clean(y if isinstance(y, str) else json.dumps(y, ensure_ascii=False)) for y in b)
    return clean(b if isinstance(b, str) else json.dumps(b, ensure_ascii=False))


def line(x):
    tag = (" · PAST EXAM" if x.get("gift") else "") + (" · STRESSED" if x.get("stressed") else "")
    return "- [%s]%s %s\n    => %s" % (x["id"], tag, clean(x["q"]), answer(x))


def notes_text(d):
    o = ["# " + d["lecture"]]
    for g in d["groups"]:
        o.append("\n## " + g["t"])
        if g.get("intro"): o.append(clean(g["intro"]))
        for t in g.get("topics", []): o.append("\n### %s\n%s" % (clean(t.get("t") or t.get("title") or ""), re.sub(r"\n\s*\n+", "\n", clean(t.get("body", "")))))
    return "\n".join(o)


def uncovered(S, I):
    cov = {c for k in S["cases"] for q in k["questions"] for c in q.get("c", [])}
    return [x for x in I.values() if x["p"] == 1 and x["id"] not in cov]


def prep(folder, work, notes, slugs):
    os.makedirs(work, exist_ok=True); L, S, I = site(folder); U = uncovered(S, I)
    if not U: print("NOTHING: every Priority 1 SAQ is already in an exam"); return
    by = OrderedDict()
    for x in U: by.setdefault(x["slug"], []).append(x)
    n = max(1, math.ceil(len(U) / 12)); day = time.strftime("%Y%m%d"); have = {k["id"] for k in S["cases"]}; ids = []; k = 1
    while len(ids) < n:
        i = "new-%s-%d" % (day, k); k += 1
        if i not in have: ids.append(i)
    o = ["# Every one of these must be asked (%d SAQs)" % len(U)]
    for s, v in by.items(): o += ["", "## %s · %s · %s" % (v[0]["subject"], v[0]["lecture"], s)] + [line(x) for x in v]
    open(os.path.join(work, "REQUIRED.md"), "w", encoding="utf-8").write("\n".join(o) + "\n")
    o = ["# Priority 1 SAQs of the other lectures (already in older exams): use the ones that fit the patient. Their answers: saq_exam.py show <site folder> <id> ..."]
    for l in L:
        v = [x for x in I.values() if x["slug"] == l["slug"] and x["p"] == 1 and l["slug"] not in by]
        if v: o += ["", "## %s · %s · %s" % (l["subject"], l["lecture"], l["slug"])] + ["- [%s]%s %s" % (x["id"], " · PAST EXAM" if x.get("gift") else "", clean(x["q"]).replace("\n", " ")) for x in v]
    open(os.path.join(work, "POOL.md"), "w", encoding="utf-8").write("\n".join(o) + "\n")
    json.dump(next(c for c in S["cases"] if c["id"] == "top-01"), open(os.path.join(work, "EXAMPLE.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    open(os.path.join(work, "THEMES.txt"), "w", encoding="utf-8").write("\n".join(c["theme"] for c in S["cases"]) + "\n")
    got = []
    for s in list(by) + [x for x in slugs if x not in by]:
        p = os.path.join(notes, s + ".json")
        if os.path.exists(p): open(os.path.join(work, "notes-%s.md" % s), "w", encoding="utf-8").write(notes_text(rd(p))); got.append(s)
        else: print("NO NOTES for", s, "(its points are then checked against its model answers only)")
    json.dump({"ids": ids, "need": [x["id"] for x in U]}, open(os.path.join(work, "need.json"), "w"))
    print("WRITE %d exam%s: %s" % (n, "" if n == 1 else "s", ", ".join("exam-%s.json" % i for i in ids)))
    print("%d SAQs to ask, from: %s" % (len(U), ", ".join("%s (%d)" % (s, len(v)) for s, v in by.items())))


def check(folder, work, quiet=False):
    L, S, I = site(folder); need = rd(os.path.join(work, "need.json")); SUB = {l["slug"]: l["subject"] for l in L}; bad, cov, T, N = [], set(), {c["theme"].lower() for c in S["cases"]}, {}
    def source(s):   # what a lecture teaches: its notes, or else the answers of its questions
        if s not in N:
            t = " ".join(answer(x) + " " + clean(x["q"]) for x in I.values() if x["slug"] == s); p = os.path.join(work, "notes-%s.md" % s)
            q = os.path.join(folder, "q-%s.json" % s)
            if os.path.exists(q): t += " " + " ".join(" ".join(map(clean, x["o"])) + " " + clean(x.get("e") or "") + " " + clean(x["q"]) for x in rd(q)["items"] if x["k"] == "mcq")
            if os.path.exists(p): t += " " + open(p, encoding="utf-8").read()
            N[s] = nz(t)
        return N[s]
    files = sorted(glob.glob(os.path.join(work, "exam-*.json"))); D = []
    names = {os.path.basename(f)[5:-5] for f in files}
    if not set(need["ids"]) <= names: bad.append("missing: " + ", ".join("exam-%s.json" % i for i in need["ids"] if i not in names))
    for x in sorted(names): re.fullmatch(r"new-\d{8}-\d+", x) or bad.append("wrong file name: exam-%s.json" % x)
    for f in files:
        k = os.path.basename(f)[5:-5]; e = lambda m: bad.append("%s: %s" % (k, m))
        try: d = rd(f)
        except Exception as x: e("not valid JSON: %s" % x); continue
        Q = d.get("questions") or []; D.append(d)
        if d.get("id") != k: e("id must be " + k)
        if not d.get("theme") or len(d["theme"]) > 80: e("theme missing or over 80 characters")
        if (d.get("theme") or "").lower() in T: e("this theme is already used")
        T.add((d.get("theme") or "").lower())
        if not d.get("opening"): e("no opening")
        if not 10 <= len(Q) <= 13: e("%d questions (10 to 13)" % len(Q))
        tot = sum(q.get("marks", 0) for q in Q)
        if tot != 60: e("the marks add up to %s, not 60" % tot)
        if len({q.get("subject") for q in Q}) < 4: e("fewer than 4 subjects")
        txt = [("theme", d.get("theme") or ""), ("opening", d.get("opening") or "")]
        for i, q in enumerate(Q, 1):
            w = "Q%d: " % i
            if set(q) - {"lead", "q", "subject", "slug", "c", "new", "marks", "points", "also", "trap", "s"}: e(w + "unknown fields %s" % sorted(set(q) - {"lead", "q", "subject", "slug", "c", "new", "marks", "points", "also", "trap", "s"}))
            if not q.get("q") or not q.get("points"): e(w + "q or points missing"); continue
            if SUB.get(q.get("slug")) != q.get("subject"): e(w + "slug %s belongs to %s" % (q.get("slug"), SUB.get(q.get("slug"))))
            s = sum(p.get("m", 1) for p in q["points"])
            if s != q.get("marks"): e(w + "the points add up to %s, marks says %s" % (s, q.get("marks")))
            if q.get("marks", 0) > 9: e(w + "more than 9 marks")
            if q.get("s") not in (None, 1, 2): e(w + "s must be 1, 2 or left out")
            if q.get("s") and q.get("lead") and re.search(r"\b(he|she|his|her|him|this patient|the patient)\b", q["q"], re.I) and q["s"] == 1: e(w + "s is 1 but the question speaks of the patient")
            for c in q.get("c", []):
                if c not in I: e(w + "unknown SAQ id " + c)
                cov.add(c)
            if not q.get("c") and not q.get("new"): e(w + 'c is empty: name the SAQs it asks, or put "new": true')
            txt += [(w + "lead", q.get("lead") or ""), (w + "q", q["q"]), (w + "also", q.get("also") or ""), (w + "trap", q.get("trap") or "")]
            for j, p in enumerate(q["points"], 1):
                if not p.get("t") or len(p["t"]) > 170: e(w + "point %d is empty or over 170 characters" % j)
                txt.append((w + "point %d" % j, p.get("t") or "")); m = re.match(r"\s*([a-z0-9-]+)\s*:\s*(.+)$", p.get("src") or "", re.S)
                if not m or m[1] not in SUB: e(w + 'point %d: src must be "<slug>: <exact words of the source>"' % j); continue
                parts = [nz(x) for x in re.split(r"…|\.\.\.", m[2]) if nz(x)]
                if not parts or not all(x in source(m[1]) for x in parts): e(w + "point %d: these words are not in %s: %s" % (j, m[1], m[2][:90]))
        for w, x in txt:
            if "—" in x: e(w + " has an em dash")
            if not re.search(r"also|trap", w) and re.search(r"\b(the lecture|lecturer|the slides?|in class|the doctor (said|stressed)|the notes|the exam)\b", x, re.I): e(w + " speaks of the lecture: " + x[:80])
    miss = [i for i in need["need"] if i not in cov]
    for i in miss: bad.append("not asked in any exam: [%s] %s (%s)" % (i, clean(I[i]["q"])[:90], I[i]["slug"]))
    if not quiet or bad: print("\n".join(bad) if bad else "OK: %d exam(s), %d questions, all %d required SAQs asked" % (len(D), sum(len(d["questions"]) for d in D), len(need["need"])))
    return (not bad), D, L, S, I


def add(folder, work):
    ok, D, L, S, I = check(folder, work, True)
    if not ok: sys.exit("ERROR: not added")
    keep = lambda c: json.dumps({k: v for k, v in c.items() if k != "g"}, ensure_ascii=False, sort_keys=True)
    before = {c["id"]: keep(c) for c in S["cases"]}; order = [c["id"] for c in S["cases"]]
    if any(d["id"] in before for d in D): sys.exit("ERROR: these exams are already on the site; nothing changed")
    # how much an SAQ is worth: past exam AND stressed, then stressed, then past exam only (in saqx.json "ys"; old scores stay as they are)
    push = {}; pf = os.path.join(work, "push.txt")
    if os.path.exists(pf): push = {m[1]: min(5, int(m[2])) for m in re.finditer(r"(\w+)\s*=\s*(\d+)", open(pf, encoding="utf-8").read())}
    P = {i: x for i, x in I.items() if x["p"] == 1}; his = lambda x: bool(x.get("stressed")) or not x.get("gift"); times = lambda x: (x.get("gift") or {}).get("n", 1) if isinstance(x.get("gift"), dict) else 0
    ys = S.setdefault("ys", {}); tw = S.setdefault("tw", {})
    for i, x in P.items():
        if i not in ys: ys[i] = (60 if x.get("gift") and his(x) else 35 if his(x) else 25) + (12 if times(x) > 2 else 8 if times(x) == 2 else 0) + 4 * push.get(i, 2)
    S["gf"] = sorted(i for i, x in P.items() if x.get("gift"))
    new = []
    for d in D:
        o = {"id": d["id"], "theme": d["theme"], "g": 2, "opening": d["opening"], "questions": []}
        for q in d["questions"]:
            X = [P[c] for c in q.get("c", []) if c in P]; n = max([times(y) for y in X] or [0])
            x = {"lead": q.get("lead"), "q": q["q"], "subject": q["subject"], "slug": q["slug"], "c": q.get("c"), "gift": 1 if any(y.get("gift") for y in X) else 0,
                 "stressed": 1 if any(his(y) for y in X) else 0, "gn": n if n > 1 else 0, "marks": q["marks"], "points": [dict(t=p["t"], **({"m": p["m"]} if p.get("m", 1) != 1 else {})) for p in q["points"]],
                 "also": q.get("also"), "trap": q.get("trap"), "s": q.get("s")}
            o["questions"].append({a: b for a, b in x.items() if b not in (None, "", 0, [])})
        new.append(o)
    one = lambda i: tw.get(i, i); has = lambda c: {one(i) for q in c["questions"] for i in q.get("c") or [] if i in ys}
    worth = lambda ids: sum(max(0, ys[i] - 30) ** 1.25 for i in ids)
    for o in sorted(new, key=lambda c: -worth(has(c))):
        met, at = set(), len(S["cases"])
        for n, c in enumerate(S["cases"]):
            if n >= 12 and worth(has(o) - met) > worth(has(c) - met): at = n; break   # "Do these first" stays as it is
            met |= has(c)
        S["cases"].insert(at, o)
    for n, c in enumerate(S["cases"]): c["g"] = 1 if n < 12 else 2 if n < 30 else 3
    p1 = OrderedDict()
    for x in P.values(): p1.setdefault(x["slug"], []).append(x["id"])
    S["p1"] = p1; cov = {c for k in S["cases"] for q in k["questions"] for c in q.get("c", [])}
    old = [c for c in S["cases"] if c["id"] in before]
    assert [c["id"] for c in old] == order and all(keep(c) == before[c["id"]] for c in old), "an old exam changed"
    left = [i for v in p1.values() for i in v if i not in cov]
    if left: sys.exit("ERROR: %d Priority 1 SAQs would be in no exam; nothing changed" % len(left))
    json.dump(S, open(os.path.join(folder, "saqx.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    place = {c["id"]: n for n, c in enumerate(S["cases"], 1)}
    print("OK: added %s; the site now has %d SAQ exams, and together they ask all %d Priority 1 SAQs" % (", ".join('%s "%s" (place %d)' % (d["id"], d["theme"], place[d["id"]]) for d in D), len(S["cases"]), sum(map(len, p1.values()))))


if __name__ == "__main__":
    a = sys.argv[1:]
    if len(a) >= 4 and a[0] == "prep": prep(a[1], a[2], a[3], a[4:])
    elif len(a) >= 3 and a[0] == "show":
        I = site(a[1])[2]; print("\n".join("%s · %s · %s\n%s" % (I[i]["subject"], I[i]["lecture"], I[i]["slug"], line(I[i])) if i in I else "unknown id " + i for i in a[2:]))
    elif len(a) == 3 and a[0] == "check": sys.exit(0 if check(a[1], a[2])[0] else 1)
    elif len(a) == 3 and a[0] == "add": add(a[1], a[2])
    else: sys.exit(__doc__)
