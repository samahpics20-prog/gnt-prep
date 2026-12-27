# Short exam answers for the SAQs of new lectures: writer and checker
Used by the "Process new lectures" task. The tool is saq_short.py (its header explains prep, check and add).
Readers: second-year (basic sciences) medical students, GIT/haematology block GNT 224. They lose most marks in the short-answer questions. Each Priority 1 SAQ gets a short "Write this" answer: what earns full marks, and nothing else. The model answer of the Exam Prep stays on the site, folded under "More".

## The files of the work folder
SHORT.md: the SAQs, each with its id, question, model answer, and how the SAQ exams ask it with their checked points. notes-<slug>.md: the notes of the new lectures (the source of truth). EXAMPLES.md: finished short answers; match their form, length and tone.

## The output: short.json (one JSON object, UTF-8; build it with a script or the Write tool)
{"<SAQ id>": {"w": ["line", ...], "any": N, "cf": "...", "also": "...", "why": "..."}}  (only w is always needed)
- w: the answer as a student should write it. One line = one mark = one idea. 3 to 6 lines as a rule (1 or 2 when the question wants one thing; at most 8; more only for a list that the question really asks in full: then write "long list" in why). At most 15 words a line, telegram style. Put the words the marker looks for between ** **: 1 or 2 per line. If the question has parts (a), (b), start the lines with "(a) ", "(b) ". A comparison: one line per feature ("**PT**: normal in both").
  The lines answer everything that is asked, and nothing more. Prefer the wording of the exam points: the two must agree.
- any: when the question asks N and more than N right items are worth showing: list up to N+2 of the likeliest and set any to N.
- cf: one sentence that starts "Correct fact: ", only when the model answer has such a line, or when the taught answer is certainly wrong medically. The answer that will be marked right stays in w.
- also: other wording or items that a marker accepts, one short sentence, only if useful.
- why: a short note for the checker when something needs it. Not shown to students. If the model answer itself is wrong or contradicts the notes, say it here and start with "PROBLEM:".

## Which answer is right when sources differ
(1) for a past-exam question, the exam's own key if it is medically correct; (2) what the slide prints; (3) what the doctor said. If that answer is certainly wrong medically it still stays in w, and cf gives the correct fact.
Two SAQs with the same question get the same answer. Nothing from outside the model answer, the exam points and the notes in w; general knowledge only in cf or also, and only when certain. Never write "he said", "slide", "Gift" or "lecture" in w. Simple English, British spelling, no em dashes.

## Check yourself (writer)
saq_short.py check must print OK. Then read every entry once more as a strict examiner: would exactly these lines get full marks for exactly this question?

## The checker (a fresh agent that did not write them)
Read this file, SHORT.md, every notes file and short.json completely. For every SAQ compare the lines with the question, the model answer, the exam points and the notes: a wrong fact, a missing item that costs a mark, padding, a line with two marks, a key word not in bold, a wrong count, a part that is not answered, a contradiction with the exam points, medicine that is wrong. Correct directly in short.json. saq_short.py check must print OK at the end. Report every "PROBLEM:" that is real.
