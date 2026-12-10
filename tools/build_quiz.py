#!/usr/bin/env python3
"""build_quiz.py <exam plain html> <out json> <subject> <lecture title> <notes doc url>
Turns an Exam Prep plain-HTML file (the pipeline's exam.html / plain.html) into quiz data for the
GNT Prep site. No rewriting: stems, options, answers and explanations are copied as they are.
Matching-table rows become quick MCQs. SAQs become flip cards."""
import json, re, sys, random, hashlib
from bs4 import BeautifulSoup

src, dst, subject, lecture, notes_url = sys.argv[1:6]
soup = BeautifulSoup(open(src, encoding="utf-8").read(), "html.parser")
els = [e for e in soup.find_all(["h3", "h4", "p", "ul", "ol", "table"]) if e.find_parent(["ul", "ol", "table", "p"]) is None]

TAG_RE = re.compile(r"\((GIFT[^)]*|he stressed it|Gift key differs|Gift only[^)]*|Flagged[^)]*|his own question|flagged[^)]*)\)", re.I)
LABEL_RE = re.compile(r"^\s*(SAQ|MCQ|Matching)\s+(\d+)\.?\s*(\(([^)]*)\))?\.?\s*")

def text(e):
    return re.sub(r"\s+", " ", e.get_text(" ")).strip()

def clean(s):
    s = re.sub(r"\s+", " ", s).strip()
    s = re.sub(r"\s+([,.;:?!])", r"\1", s)
    return s

def split_tags(s):
    tags = [m.group(1) for m in TAG_RE.finditer(s)]
    body = re.sub(r"^[\s.:;,]+", "", clean(TAG_RE.sub("", s)))
    gift = next((t for t in tags if t.upper().startswith("GIFT") and not t.lower().startswith("gift only") and not t.lower().startswith("gift key")), None)
    info = {"gift": None, "stressed": any(t.lower() == "he stressed it" for t in tags),
            "giftonly": any(t.lower().startswith("gift only") for t in tags),
            "keydiff": any(t.lower().startswith("gift key") for t in tags),
            "own": any(t.lower() == "his own question" for t in tags),
            "flag": any(t.lower().startswith("flagged") for t in tags)}
    if gift:
        m = re.match(r"GIFT\s*[×x]\s*(\d+)\s*·?\s*(.*)", gift)
        info["gift"] = {"n": int(m.group(1)) if m else 1, "where": (m.group(2) if m else gift).strip(" ·")}
    return body, info

def notes_of(s):
    m = re.search(r"\(Notes:\s*(.*?)\)\s*$", s)
    return (m.group(1).strip() if m else ""), clean(re.sub(r"\(Notes:\s*.*?\)\s*$", "", s))

def qid(*parts):
    return hashlib.md5("|".join(parts).encode()).hexdigest()[:10]

items, prio, part, i = [], 9, "", 0
while i < len(els):
    e = els[i]
    if e.name == "h3":
        m = re.match(r"Priority\s+(\d)\s*:?\s*(.*)", text(e))
        if m:
            prio, part = int(m.group(1)), m.group(2)
        else:
            prio, part = 9, ""
        i += 1; continue
    if e.name == "p" and prio < 9:
        t = text(e)
        m = LABEL_RE.match(t)
        if m:
            kind, after = m.group(1), t[m.end():]
            lab_paren = m.group(4) or ""
            stem, info = split_tags((("(" + lab_paren + ") ") if lab_paren else "") + after)
            if kind == "MCQ":
                opts, ans, expl, nts = [], None, "", ""
                # Options may also sit in the label <p> itself, after <br> (stem<br>A. ...<br>B. ...).
                segs = re.split(r"<br\s*/?>", e.decode_contents())
                if len(segs) > 1:
                    t0 = clean(BeautifulSoup(segs[0], "html.parser").get_text(" "))
                    m0 = LABEL_RE.match(t0)
                    if m0:
                        stem, info = split_tags((("(" + lab_paren + ") ") if lab_paren else "") + t0[m0.end():])
                    for ln in [clean(BeautifulSoup(x, "html.parser").get_text(" ")) for x in segs[1:]]:
                        mo = re.match(r"^([A-H])[.)]\s+(.*)", ln)
                        ma = re.match(r"^Answer:\s*([A-H](?:\s*(?:and|&|,)\s*[A-H])*)\.?\s*(.*)", ln)
                        if ma:
                            ans = ma.group(1); nts, expl = notes_of(ma.group(2))
                        elif mo:
                            opts.append(mo.group(2))
                j = i + 1
                while ans is None and j < len(els) and els[j].name == "p" and not LABEL_RE.match(text(els[j])):
                    pt = els[j]
                    raw = pt.decode_contents()
                    lines = [clean(BeautifulSoup(x, "html.parser").get_text(" ")) for x in re.split(r"<br\s*/?>", raw)]
                    for ln in lines:
                        mo = re.match(r"^([A-H])[.)]\s+(.*)", ln)
                        ma = re.match(r"^Answer:\s*([A-H](?:\s*(?:and|&|,)\s*[A-H])*)\.?\s*(.*)", ln)
                        if ma:
                            ans = ma.group(1); nts, expl = notes_of(ma.group(2))
                        elif mo:
                            opts.append(mo.group(2))
                    j += 1
                    if ans is not None:
                        break
                if opts and ans:
                    letters = re.findall(r"[A-H]", ans)
                    a = "ABCDEFGH".index(letters[0])
                    if len(letters) > 1:
                        expl = "(" + " and ".join(letters) + " are both accepted.) " + expl
                    items.append({"id": qid(lecture, "mcq", stem), "k": "mcq", "p": prio, "part": part, "q": stem,
                                  "o": opts, "a": a, "e": expl, "n": nts, **{k: v for k, v in info.items() if v}})
                i = j; continue
            if kind == "SAQ":
                bullets, nts, j = [], "", i + 1
                while j < len(els) and not (els[j].name == "p" and LABEL_RE.match(text(els[j]))) and els[j].name not in ("h3", "h4"):
                    if els[j].name in ("ul", "ol"):
                        bullets += [clean(li.get_text(" ")) for li in els[j].find_all("li")]
                    elif els[j].name == "table":
                        # kept as a table (the site draws it as a table, or as stacked rows when it is wide)
                        trs = [[clean(c.get_text(" ")) for c in tr.find_all(["td", "th"])] for tr in els[j].find_all("tr")]
                        trs = [r for r in trs if any(r)]
                        if trs: bullets.append({"head": trs[0], "rows": trs[1:]})
                    elif els[j].name == "p":
                        n2, rest = notes_of(text(els[j]))
                        if n2: nts = n2
                        elif rest: bullets.append(rest)
                    j += 1
                items.append({"id": qid(lecture, "saq", stem), "k": "card", "p": prio, "part": part, "q": stem,
                              "b": bullets, "n": nts, **{k: v for k, v in info.items() if v}})
                i = j; continue
            if kind == "Matching":
                j, tbl, nts = i + 1, None, ""
                while j < len(els) and not (els[j].name == "p" and LABEL_RE.match(text(els[j]))) and els[j].name not in ("h3", "h4"):
                    if els[j].name == "table" and tbl is None: tbl = els[j]
                    elif els[j].name == "p":
                        n2, _ = notes_of(text(els[j]))
                        if n2: nts = n2
                    j += 1
                if tbl is not None:
                    rows = [[clean(c.get_text(" ")) for c in tr.find_all(["td", "th"])] for tr in tbl.find_all("tr")]
                    head = rows[0] if tbl.find("th") else None
                    body = [r for r in rows[1 if head else 0:] if len(r) >= 2]
                    rights = list(dict.fromkeys(r[-1] for r in body))
                    rnd = random.Random(qid(lecture, stem))
                    for r in body:
                        right = r[-1]
                        others = [x for x in rights if x != right]
                        rnd.shuffle(others)
                        opts = [right] + others[:3]
                        if len(opts) < 2: continue
                        left = " · ".join(r[:-1])
                        hq = (head[-1] if head else "match")
                        q = f"{stem} — {left}" if stem else left
                        items.append({"id": qid(lecture, "match", left, right), "k": "mcq", "p": prio, "part": part,
                                      "q": q, "o": opts, "a": 0, "e": f"{left} → {right}.", "n": nts, "m": 1,
                                      **{k: v for k, v in info.items() if v}})
                i = j; continue
    i += 1

out = {"subject": subject, "lecture": lecture, "notes": notes_url,
       "counts": {"mcq": sum(1 for x in items if x["k"] == "mcq"), "cards": sum(1 for x in items if x["k"] == "card"),
                  "gift": sum(1 for x in items if x.get("gift"))},
       "items": items}
json.dump(out, open(dst, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(json.dumps(out["counts"]), dst)
