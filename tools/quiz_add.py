#!/usr/bin/env python3
"""quiz_add.py <exam.html> <site folder> <Subject> <transcript base name> <Notes doc ID>
Adds (or refreshes) one lecture on the GNT Prep quiz site, from the pipeline's final plain exam.html.
Writes <site>/q-<slug>.json and updates <site>/lectures.json. Nothing is rewritten: build_quiz.py copies
stems, options, answers and explanations as they are. Exits with an error (and writes nothing) if any
MCQ, SAQ or Gift tag did not come through."""
import json, os, re, subprocess, sys, tempfile

exam, site, subject, base, notes_id = sys.argv[1:6]
here = os.path.dirname(os.path.abspath(__file__))
subject = re.sub(r"\s+", " ", subject).strip()
if subject.lower().startswith("family"): subject = "Family Medicine"
title = re.sub(r"\s{2,}", ": ", base.strip())

def slugify(s): return re.sub(r"-+", "-", re.sub(r"[^a-z0-9]+", "-", s.lower())).strip("-")
nums = re.findall(r"L\.(\d+)", title)
rev = re.match(r"\s*Rev\.\s*(\d+)", title)      # a revision lecture: "Rev.1 L.1 & L.2 ..." -> <subject>-rev1-l1-l2
cont = re.search(r"\(continued(?:\s*(\d+))?\)", title, re.I)   # "L.8 ... (continued)" -> <subject>-l8-cont, never the L.8 page
slug = (slugify(subject) + ("-rev" + rev.group(1) if rev else "") + "-" + "-".join("l" + n for n in nums) if nums else slugify(subject + " " + title)[:60].strip("-")) \
    + (("-cont" + (cont.group(1) or "")) if cont and nums else "")

tmp = tempfile.mktemp(suffix=".json")
r = subprocess.run([sys.executable, "-I", os.path.join(here, "build_quiz.py"), exam, tmp, subject, title,
                    f"https://docs.google.com/document/d/{notes_id}/edit"], capture_output=True, text=True)
if r.returncode: sys.exit("ERROR: build_quiz failed: " + r.stderr[-500:])
d = json.load(open(tmp, encoding="utf-8"))
raw = open(exam, encoding="utf-8").read()
nm = len(set(re.findall(r"<b>MCQ (\d+)", raw))); ns = len(set(re.findall(r"<b>SAQ (\d+)", raw)))
ng = len(re.findall(r"\(GIFT", raw))
pm = sum(1 for i in d["items"] if i["k"] == "mcq" and not i.get("m"))
pc = d["counts"]["cards"]
pg = sum(1 for i in d["items"] if i.get("gift") and not i.get("m"))
bad = [i for i in d["items"] if i["k"] == "mcq" and (len(i["o"]) < 2 or not i["q"] or not 0 <= i["a"] < len(i["o"]))]
nop = sum(1 for i in d["items"] if i["p"] == 9)
probs = []
if nm != pm: probs.append(f"MCQs in doc {nm}, parsed {pm}")
if ns != pc: probs.append(f"SAQs in doc {ns}, parsed {pc}")
if ng != pg: probs.append(f"Gift tags in doc {ng}, parsed {pg}")
if bad: probs.append(f"{len(bad)} broken MCQs")
if nop: probs.append(f"{nop} questions outside a Priority section")
if not d["items"]: probs.append("no questions found")
if probs:
    os.remove(tmp); sys.exit("ERROR: " + "; ".join(probs))
lp = os.path.join(site, "lectures.json")
same = [x for x in (json.load(open(lp, encoding="utf-8")) if os.path.exists(lp) else []) if x["slug"] == slug and x["lecture"] != title]
if same:   # never replace another lecture's page (its questions and everyone's progress on them)
    os.remove(tmp); sys.exit(f'ERROR: the site address {slug} already belongs to "{same[0]["lecture"]}"; this lecture was not added and that lecture is untouched. Rename the recording (a continuation ends with "(continued)").')
# The checked short answers ("Write this", one line per mark) of SAQs that are already on the site are in tools/saqs.json, by SAQ id:
# a lecture that is built again keeps them. New SAQs have none yet and show their normal model answer.
sp = os.path.join(os.path.dirname(os.path.abspath(__file__)), "saqs.json")
if os.path.exists(sp):
    W = json.load(open(sp, encoding="utf-8")); D = json.load(open(tmp, encoding="utf-8")); kept = 0
    for x in D["items"]:
        e = W.get(x["id"]) if x["k"] == "card" else None
        if not e: continue
        x["s"] = e["w"]; kept += 1
        for k in ("any", "cf", "also", "q", "b"):
            if e.get(k): x[k] = e[k]
    if kept: json.dump(D, open(tmp, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":")); print("short answers kept:", kept)
os.replace(tmp, os.path.join(site, f"q-{slug}.json"))

lp = os.path.join(site, "lectures.json")
L = json.load(open(lp, encoding="utf-8")) if os.path.exists(lp) else []
L = [x for x in L if x["slug"] != slug]
L.append({"slug": slug, "subject": subject, "lecture": title, "mcq": d["counts"]["mcq"], "cards": pc, "gift": d["counts"]["gift"],
          "pq": [sum(i["k"] == k and bool(f(i)) for i in d["items"]) for f in (lambda i: i["p"] == 1, lambda i: i.get("gift")) for k in ("mcq", "card")]})   # shown under the lecture: Priority 1 MCQs, SAQs; Gift MCQs, SAQs
def key(l):
    m = re.match(r"L\.(\d+)", l["lecture"]); return (l["subject"], int(m.group(1)) if m else 999, l["lecture"])
L.sort(key=key)
json.dump(L, open(lp, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(json.dumps({"slug": slug, "file": f"q-{slug}.json", "url": f"https://samahpics20-prog.github.io/gnt-prep/#/{slug}", **d["counts"]}, ensure_ascii=False))
