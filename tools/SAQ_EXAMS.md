# SAQ exams for new lectures: how to write and check them
Used by the "Process new lectures" task. The tool is saq_exam.py (its header explains prep, show, check and add).

## What the paper is
Second-year (basic sciences) medical students, GIT/haematology block GNT 224. The final's SAQ paper lasts 60 minutes and is built around ONE patient: a coordinator takes one case and hangs short-answer questions of many subjects on it, each written by a lecturer for his own lecture, about 10 to 12 questions. Nobody knows the theme. The questions are ordinary single-lecture basic-science SAQs; only the case joins them, and the link may be loose (same organ, same drug, same lab finding).
The promise of the site: whoever does all exams has met EVERY Priority 1 SAQ (what the doctors stressed, and past exams). So the new lectures' Priority 1 SAQs must all be asked in the new exams.

## The files of the work folder
REQUIRED.md: the SAQs that must all be asked, with model answers. notes-<slug>.md: the notes of the new lectures (the source of truth). POOL.md: Priority 1 SAQs of the other lectures, to complete the paper with other subjects (`saq_exam.py show <site> <id> ...` prints the answers). EXAMPLE.json: a finished exam; match its form, length and tone. THEMES.txt: patients already used; take another one.

## The form: exam-<id>.json (one file for each id that prep printed)
{"id": "<id>", "theme": a short name a student understands at once, "opening": the patient in 2 to 5 sentences,
 "questions": [{"lead": one new line of the story, or "", "q", "subject", "slug" (its lecture), "c": [every SAQ id whose content this question asks], "marks",
   "points": [{"t": the point, "m": marks (leave out when 1), "src": "<slug>: <5 to 20 exact words copied from notes-<slug>.md, or for an older lecture from the model answer that show prints>"}],
   "also": other answers a marker must accept, or "", "trap": one line on the classic mistake, only if the source supports it, or "", "s": 1 or 2, or left out, "new": true only for a question that asks none of the listed SAQs}]}
s = 1: the question makes complete sense alone, with no word of its patient, lead or opening (it then also serves in the mixed exams). s = 2: the same, but its "also" or "trap" speaks of the patient. Leave s out when the question needs the case.

## Rules
- 10 to 13 questions (aim for 12), exactly 60 marks, at least 5 subjects when the story allows it (never under 4), never more than half from one lecture if it can be avoided. If the required SAQs don't fit in the number of exams that prep printed, write one more exam (the next number).
- Every SAQ of REQUIRED.md is really asked: the main points of its model answer are in "points". Two or three that belong together may be parts (a), (b), (c) of one question. Never drop one because it fits badly: bring it in honestly with a lead (at most twice "a student on the ward round is asked...").
- ONE believable patient for the whole paper: age, findings, values, drugs and times fit the diagnosis and each other, and an alarm sign that is mentioned is dealt with. A relative, a blood donor or a neighbour in the ward may appear in a lead if a question needs another age, sex or disease.
- Real exam wording: short and direct ("Mention two...", "Name...", "What is the mechanism of...", "Compare... in a table"). The number asked = the number of points. At most 3 parts and 9 marks in a question. A past-exam question stays close to its own wording.
- No question, lead, opening or theme gives away the answer of another; a diagnosis that is asked is not named earlier.
- A good student must know which list is wanted. Other right answers go in "also".
- Never mention the doctor, the lecture, slides, notes or the exam. No dates or names as trivia. Not to be asked: anything marked low yield or "slide only".
- One fact per point, the fewest words that earn the mark, usually 1 mark. Points of parts start with "(a) ", "(b) ". Nothing from general knowledge as a point.
- Answers follow the site's answers. Where a model answer has a "Correct fact:" line, the point keeps the site's answer and "also" says: Correct fact: ... (accept it too).
- The highest-yield questions first where the story allows (students often stop halfway); questions 1 to 3 from different subjects. British spelling, simple English, no em dashes.

## The checker (a fresh agent that did not write the exams)
Read this file, REQUIRED.md, the notes of the new lectures and each exam as a student would. Fix directly in the exam files: wrong or unsupported medicine, a point that is not what the source says, a required SAQ that is only touched and not really asked, an answer given away by another question, lead, opening or theme, a question with two readings, a number asked that differs from the number of points, an impossible patient (age, sex, values, times, treatment), a wrong "s". `saq_exam.py check` must print OK at the end. If an exam can't be made right, say so plainly: then nothing is added.

## How hard did the doctor push each SAQ? (push.txt)
Written by the exam writer, one line for each SAQ of REQUIRED.md: <SAQ id>=<0 to 5>. 5 = "this will come", or said again and again. 4 = named it as an SAQ or called it very important. 3 = clearly stressed. 2 = explained at length. 1 = said once. 0 = only in passing. `add` turns it into the yield score (past exam and stressed first, then stressed, then past exam only) and puts the new exam at the place that it earns, after the first 12. Quick mode and the mixed exams use the same scores.

## How hard is a new lecture? (reading.txt)
One line for each new lecture: <slug>=<1 to 5>. How hard is it to LEARN for these students, not how long it is and not how many questions it has:
1 = shown once and understood, little to memorise (histology-l1 salivary glands, microbiology-l9). 2 = a clear story with a few lists (physiology-l5, biochemistry-l1). 3 = several mechanisms or tables, some look-alikes (pathology-l3 pancreatitis, microbiology-l3). 4 = many look-alikes, long pathways or drug lists with exceptions (pharmacology-l3, pharmacology-l4, biochemistry-l4). 5 = dense: classifications, markers, factors or numbers that are easily mixed up (haematology-l9 acute leukaemia, haematology-l4 haemoglobinopathies, physiology-l8 coagulation). Halves (3.5) are fine.
