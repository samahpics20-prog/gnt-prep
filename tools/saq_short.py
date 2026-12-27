#!/usr/bin/env python3
"""saq_short.py: short exam answers ("Write this", one line per mark) for the Priority 1 SAQs of new lectures.
The guide for the writer and the checker is SAQ_SHORT.md. The answers live in tools/saqs.json (by SAQ id) and in q-<slug>.json.

  prep  <site folder> <work folder> <notes folder> [<exam work folder>]
        Finds every Priority 1 SAQ on the site that has no short answer yet. Writes <work>/SHORT.md (question, model answer, and how the
        SAQ exams ask it with their points; new exams that are not on the site yet are read from <exam work folder>/exam-*.json),
        <work>/notes-<slug>.md, <work>/EXAMPLES.md and <work>/short_need.json. Prints how many, or "NOTHING".
  check <site folder> <work folder>      checks <work>/short.json; prints OK, or what is wrong
  add   <site folder> <work folder>      runs check, then puts the answers into tools/saqs.json and the q-<slug>.json files. Only SAQs without
                                         a short answer are touched: no id, question, model answer or older short answer ever changes.
                                         Prints the files to upload.
"""
import json, os, re, sys, glob
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from saq_exam import rd, clean, notes_text, line
from collections import OrderedDict, defaultdict

WORDS = lambda s: len(re.findall(r"[\w'’+\-/().%]+", s.replace("*", "")))
BAN = re.compile(r"\bhe (said|says|stressed|called|gave)\b|\bin class\b|\bslides?\b|\bGift\b|Correct fact|standard sources|general knowledge|\bthe lecture|\bnotes?:|unclear|—", re.I)
FIELDS = ("w", "any", "cf", "also")
store = lambda folder: os.path.join(folder, "tools", "saqs.json")
dump = lambda o, p: json.dump(o, open(p, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))


def cards(folder):
    I = OrderedDict()
    for l in rd(os.path.join(folder, "lectures.json")):
        p = os.path.join(folder, "q-%s.json" % l["slug"])
        if not os.path.exists(p): continue
        for x in rd(p)["items"]:
            if x["k"] == "card" and x["p"] == 1: I[x["id"]] = dict(x, slug=l["slug"], subject=l["subject"], lecture=l["lecture"])
    return I


def prep(folder, work, notes, exams=None):
    os.makedirs(work, exist_ok=True); I = cards(folder); W = rd(store(folder)) if os.path.exists(store(folder)) else {}
    N = [x for x in I.values() if not x.get("s") and x["id"] not in W]
    if not N: print("NOTHING: every Priority 1 SAQ has its short answer"); return
    E = defaultdict(list); cs = rd(os.path.join(folder, "saqx.json"))["cases"]; have = {c["id"] for c in cs}
    for f in sorted(glob.glob(os.path.join(exams, "exam-*.json"))) if exams else []:
        d = rd(f)
        if d["id"] not in have: cs.append(d)
    for c in cs:
        for q in c["questions"]:
            for i in q.get("c") or []: E[i].append((len(q["c"]), c["id"], q))
    by = OrderedDict(); [by.setdefault(x["slug"], []).append(x) for x in N]; o = ["# %d SAQs need a short answer" % len(N)]
    for s, v in by.items():
        o += ["", "## %s · %s · notes-%s.md" % (v[0]["subject"], v[0]["lecture"], s)]
        for x in v:
            o += ["", line(x).replace(" / ", "\n       ")]
            for n, c, q in sorted(E[x["id"]], key=lambda t: t[0])[:2]:
                o.append("    EXAM %s asks it%s: %s\n       points: %s%s" % (c, " (together with %d others)" % (n - 1) if n > 1 else "", clean(q["q"]), " | ".join(p["t"] for p in q["points"]), "\n       also: " + q["also"] if q.get("also") else ""))
        p = os.path.join(notes, s + ".json")
        if os.path.exists(p): open(os.path.join(work, "notes-%s.md" % s), "w", encoding="utf-8").write(notes_text(rd(p)))
        else: print("NO NOTES for", s, "(its answers are then checked against its model answers only)")
    open(os.path.join(work, "SHORT.md"), "w", encoding="utf-8").write("\n".join(o) + "\n")
    ex = [x for x in I.values() if x.get("s") and 3 <= len(x["s"]) <= 6]; ex = ex[::max(1, len(ex) // 12)][:12]
    open(os.path.join(work, "EXAMPLES.md"), "w", encoding="utf-8").write("# Finished short answers, to match\n" + "\n".join("\n%s\n    WRITE THIS%s:\n%s%s" % (line(x), " (any %d)" % x["any"] if x.get("any") else "", "\n".join("      " + t for t in x["s"]), "\n      also: " + x["also"] if x.get("also") else "") for x in ex) + "\n")
    dump([x["id"] for x in N], os.path.join(work, "short_need.json"))
    print("WRITE short.json: %d SAQs, from: %s" % (len(N), ", ".join("%s (%d)" % (s, len(v)) for s, v in by.items())))


def check(folder, work, quiet=False):
    I = cards(folder); need = rd(os.path.join(work, "short_need.json")); bad = []; e = lambda k, m: bad.append("[%s] %s (%s)" % (k, m, clean(I[k]["q"])[:70] if k in I else "not a Priority 1 SAQ of the site"))
    try: D = rd(os.path.join(work, "short.json"))
    except Exception as x: print("short.json can't be read: %s" % x); return False, {}, I
    for k in D:
        if k not in need: e(k, "this SAQ was not asked for")
    for k in need:
        if k not in D: e(k, "missing"); continue
        d = D[k]; w = d.get("w"); q = clean(I[k]["q"])
        if set(d) - set(FIELDS) - {"why"}: e(k, "unknown fields %s" % sorted(set(d) - set(FIELDS) - {"why"}))
        if not isinstance(w, list) or not w or not all(isinstance(t, str) and t.strip() for t in w): e(k, "w must be a list of lines"); continue
        if len(w) > 8 and "long list" not in str(d.get("why", "")).lower(): e(k, "%d lines (at most 8; only a list that the question asks in full may be longer: then write \"long list\" in why)" % len(w))
        for t in w:
            if WORDS(t) > 17: e(k, "a line of %d words (15 at most): %s" % (WORDS(t), t[:80]))
            if BAN.search(t): e(k, "a word that must not be in a line: " + t[:90])
            if t.count("**") % 2: e(k, "** is not closed: " + t[:60])
        if not any("**" in t for t in w): e(k, "no key word in bold")
        if "any" in d and not (isinstance(d["any"], int) and 0 < d["any"] < len(w)): e(k, "any must be a number below the number of lines")
        if d.get("cf") and not str(d["cf"]).startswith("Correct fact: "): e(k, 'cf must start with "Correct fact: "')
        for f in ("cf", "also"):
            if f in d and (not isinstance(d[f], str) or "—" in d[f]): e(k, f + " must be a sentence without an em dash")
        L = set(re.findall(r"\(([a-e])\)", q))
        if len(L) > 1 and not L <= set(re.findall(r"\(([a-e])\)", " ".join(w))): e(k, "the question has parts (a), (b)...: not all are in the lines")
        if "correct fact" in json.dumps(I[k].get("b"), ensure_ascii=False).lower() and not d.get("cf"): e(k, "the model answer has a Correct fact line: give it in cf")
    if not quiet or bad: print("\n".join(bad) if bad else "OK: %d short answers" % len(need))
    return not bad, D, I


def add(folder, work):
    ok, D, I = check(folder, work, True)
    if not ok: sys.exit("ERROR: not added")
    W = rd(store(folder)) if os.path.exists(store(folder)) else {}; before = {k: json.dumps(v, ensure_ascii=False, sort_keys=True) for k, v in W.items()}
    E = {k: {f: ([t.strip() for t in d[f]] if f == "w" else d[f]) for f in FIELDS if d.get(f)} for k, d in D.items() if k not in W}; W.update(E); files = []
    for s in OrderedDict.fromkeys(I[k]["slug"] for k in E):
        p = os.path.join(folder, "q-%s.json" % s); d = rd(p); old = json.dumps([{a: b for a, b in x.items() if not (x["id"] in E and a in ("s", "any", "cf", "also"))} for x in d["items"]], ensure_ascii=False)
        for x in d["items"]:
            v = E.get(x["id"]) if x["k"] == "card" else None
            if v:
                x["s"] = v["w"]
                for f in ("any", "cf", "also"):
                    if v.get(f): x[f] = v[f]
        assert old == json.dumps([{a: b for a, b in x.items() if not (x["id"] in E and a in ("s", "any", "cf", "also"))} for x in d["items"]], ensure_ascii=False), "something else changed in " + p
        dump(d, p); files.append("q-%s.json" % s)
    assert all(json.dumps(W[k], ensure_ascii=False, sort_keys=True) == v for k, v in before.items()), "an old short answer changed"
    dump(W, store(folder)); print("OK: added %d short answers; upload %s and tools/saqs.json" % (len(E), ", ".join(files)))


if __name__ == "__main__":
    a = sys.argv[1:]
    if len(a) in (4, 5) and a[0] == "prep": prep(*a[1:])
    elif len(a) == 3 and a[0] == "check": sys.exit(0 if check(a[1], a[2])[0] else 1)
    elif len(a) == 3 and a[0] == "add": add(a[1], a[2])
    else: sys.exit(__doc__)
