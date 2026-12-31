/* Past-exam questions (the Gift) and this year's lectures. The data marks a Gift question with giftonly when its own lecture doesn't cover it. Such a question can't be answered
   from this year's slides, so it is no part of Priority 1: it stays under "Gift only", at the end, and says so. A filter for the site's pages, not a change of the data (the
   questions keep p: 1 in the q-*.json files), and nobody loses anything: an answer, a mistake, a flag, a score or an unfinished quiz that holds one stays as it is.
   KEEP: marked in the data, but taught in this block, mostly in another lecture. They stay Priority 1, with the place where they are.
   DOUBT: can be worked out from what is taught, but isn't written there word for word. They stay Priority 1 too: in doubt no mark is taken away.
   MORE: not marked in the data, and not taught. Everything was checked twice against all slides and notes (30 Dec 2026, r7-gift-check.md).
   A new lecture needs nothing here: its marks are used as they are. */
window.GNTTaught = (function () {
  const KEEP = {
    'e768463322': "Anatomy L.4, slide 9",
    'e0914ac1e7': "Anatomy L.4, slide 10",
    '336ea9b63b': "Anatomy L.2, slide 31",
    'aaea286153': "Anatomy L.6, slide 24",
    '10fc5726d5': "Anatomy L.4, slide 16",
    '973c745307': "Pharmacology L.3, slide 8",
    '25891dfdd8': "Biochemistry L.6, slide 17",
    '4f8a57e3da': "Physiology L.9, post-hepatic jaundice",
    '9b5d959f29': "Biochemistry L.8, slide 12",
    'ada875357e': "Biochemistry L.8, slide 14",
    'b3a381d902': "Biochemistry L.8, slide 12",
    '4107437126': "Biochemistry L.8, slide 12",
    '6bff581e5c': "Biochemistry L.8, slides 14 to 15",
    '577cff1f59': "Biochemistry L.8, slide 17",
    '65e4a43361': "Biochemistry L.8, slide 14",
    '04ab3fa926': "Biochemistry L.8, slide 7",
    '3f1c3ffdd6': "Biochemistry L.3, slides 22 to 23",
    'cf0ff1e925': "Biochemistry L.3, slides 22 to 23",
    'e9ee12cf0e': "Haematology L.2, slide 41",
    'a62fba4827': "Anatomy L.6, slide 6",
    'f414612731': "Physiology L.12, congenital platelet disorders",
    'b6c65c3cc7': "Physiology L.8, slides 16 and 34",
    '2af6fc61f5': "Physiology L.12, slides 10 and 17",
    'e202a2f2e6': "Physiology L.8, slides 30 to 31",
    '4ff4b7e5ce': "Haematology L.9, B-ALL and T-ALL",
    '90ebb43447': "Haematology L.8, myelodysplastic syndromes",
    '89611d3752': "Histology L.3, canals of Hering",
    '10ba8450f6': "Pathology L.1 & L.2, slides 32 and 37",
    'c21bbf99b6': "Microbiology L.7, L.8 and L.3",
    'aaa519a3b1': "Microbiology L.9, slides 10 to 11",
    '372cb83b82': "Microbiology L.1, slide 22",
    '2e1738c6ee': "Microbiology L.1, slide 5",
    '8b4eb3139f': "Pathology L.1 & L.2, slide 35",
    '8992127aeb': "Microbiology L.1, slide 5",
    'a31ccfde7e': "Radiology L.2, slides 28 to 31",
    '6820025f1d': "Radiology L.2, slides 28 to 29",
    '3a4135f95a': "Pathology L.12, acute cholecystitis",
    'edd852530e': "Pathology L.6 & L.7, Crohn’s disease",
    '6ffa5f17db': "Pharmacology L.3, slides 9 and 14",
    'ea7461205c': "Haematology L.1, haematopoiesis (notes)",
    '85a8e020fd': "Physiology L.3, slide 11",
    '74e84acceb': "Physiology L.3, slide 12",
    '0556f5d7fd': "Physiology L.3, slides 9 and 11",
    '2d66aeebcd': "Physiology L.3, enzymes of saliva",
    '2f30680702': "Physiology L.3, slide 12",
    '3ea4610314': "Anatomy L.1, slide 13",
    '68d7daef2a': "Physiology L.1, slide 19",
    '63e86d3fb9': "Physiology L.4, slide 45",
    '96b93d2f4d': "Physiology L.8 (continued), slide 29",
    '72ff151a5d': "Physiology L.6, slide 41",
    '767d060a79': "Radiology L.2, slides 7 to 8",
    'f87dbce041': "Pathology L.12, slide 9",
    'f133e6edf7': "Pathology L.12, radiology of stones",
    '70c1fea3c7': "Microbiology L.13, slides 22 and 24",
    '4fbf1c25fb': "Microbiology L.13, slides 24 and 27",
    'ca64b8fc80': "Microbiology L.13, slide 32",
    'a68b1c9dcf': "Pharmacology L.8, slide 46",
    '60063413c3': "Anatomy L.2, slide 31 and Anatomy L.4, slide 13",
    'a797a3678e': "Physiology L.6, slide 48",
    'c1812d03e4': "Biochemistry L.8, slides 23 to 24",
    '0cefe9674c': "Biochemistry L.3, slide 15 and Family Medicine L.1, slide 16",
    '1b4d70eec3': "Biochemistry L.3, vegetarians (notes) and Family Medicine L.1, slide 16",
    'f8afd62fc0': "Haematology L.3, slides 9 and 12",
    '7971c47527': "Haematology L.1, slide 16 and L.9 (Acute leukemia I), slide 2",
    '5b7185f21e': "Haematology L.7, slide 4 and L.9 (Acute leukemia II), slide 9",
    'eef95dce9a': "Physiology L.11, slides 4 and 31",
    'f9281d5017': "Microbiology L.7 and L.11, slide 21",
    '65200f24c5': "Biochemistry L.10, slides 24 to 25",
    'c39063bee2': "Biochemistry L.11, slide 4",
    '01868cc0ad': "Biochemistry L.10, albumin (notes)",
    'a94d01e36e': "Pharmacology L.3, slide 14",
    'be73515f08': "Physiology L.6, slide 14",
    '894fc8c626': "Physiology L.6, slide 13",
    'f193050b18': "Physiology L.4, slide 36",
    '450387c8dc': "Physiology L.2, slides 21 and 25",
    'a902c56d03': "Physiology L.9, fate of bilirubin and L.10, slide 9",
    '1f6c62ff79': "Pathology L.1 & L.2, slide 29 and Physiology L.4, slide 35"
  };
  const DOUBT = {
    '311b1ec35f': "Pathology L.4 & L.5, slide 48",
    'fbd3d9b58e': "Pathology L.3, slides 4 and 10",
    '361c979818': "Haematology L.4, slides 14 to 15",
    '0fff75f03f': "Physiology L.12, slides 12 and 18",
    'fdba8e1340': "Anatomy L.8, slide 12",
    '3845c89ff2': "Microbiology L.11, slides 20 and 28",
    '4e79fc7a5d': "Microbiology L.2, slides 6 to 7",
    'a6b9a34fa2': "Pathology L.4 & L.5, slide 38 and Haematology L.1, slide 25",
    'c0b37b9fe8': "Anatomy L.6, slides 6 and 24",
    'f443445245': "Pathology L.13, slides 22 to 24"
  };
  // explanations that said "not in this year's lecture"; only what is shown changes, not the files
  const WHY = {
    'aaea286153': "Immune rejection is one of the listed risks of pluripotent-derived cells.",
    '2e1738c6ee': "H. pylori can lead from gastritis and ulcer to gastric adenocarcinoma (and MALT lymphoma).",
    '8992127aeb': "H. pylori is the most common cause of chronic gastritis.",
    'a31ccfde7e': "Stones with a gallbladder wall over 3 mm point to acute cholecystitis; the other options are tumours or pancreatitis.",
    '6820025f1d': "Right upper quadrant pain with stones, a thick wall and pericholecystic fluid is acute cholecystitis.",
    '3a4135f95a': "Sudden severe right upper quadrant pain from an obstructing stone is acute cholecystitis, an acute surgical emergency. It can radiate to the right shoulder.",
    '63e86d3fb9': "Secretin comes from the S cells of the duodenum and inhibits gastric acid.",
    '10fc5726d5': "A tumour of the head of the pancreas blocks the bile duct after the liver.",
    '973c745307': "NADPH gives the electrons to cytochrome P450 through P450 reductase.",
    '10ba8450f6': "Aspirin and other NSAIDs inhibit prostaglandins, which protect the gastric mucosa, so ulcers form.",
    '3f1c3ffdd6': "Vitamins, above all B12, which comes only from animal foods.",
    '25891dfdd8': "Vitamin K is fat-soluble, so it is absorbed in micelles with dietary fat.",
    'a62fba4827': "Embryonic stem cells are pluripotent.",
    'f414612731': "Glanzmann thrombasthenia is a lack of the GPIIb/IIIa fibrinogen receptor, so platelets cannot aggregate.",
    'b6c65c3cc7': "Factor II (prothrombin) lies in the common pathway, so both PT and aPTT are prolonged.",
    '2af6fc61f5': "A platelet function defect prolongs the bleeding time; Glanzmann's is a platelet aggregation disorder.",
    'e202a2f2e6': "Mucocutaneous bleeding is the pattern of platelet-number or platelet-function problems; thrombocytopenia is the match.",
    '90ebb43447': "MDS shows a hypercellular marrow with peripheral cytopenia.",
    '6ffa5f17db': "Carbamazepine induces the liver enzymes that metabolise warfarin, so its level and the INR fall.",
    'ea7461205c': "Thrombopoietin regulates platelet production.",
    '72ff151a5d': "Bile does not reach the gut, so fat and fat-soluble vitamins (A, D, E, K) are poorly absorbed; urobilinogen is zero, stercobilin is absent and the urine is dark.",
    '70c1fea3c7': "Metacercariae on water plants are the infective stage of Fasciola.",
    '4fbf1c25fb': "Fasciola is caught by eating water plants (watercress) that carry metacercariae.",
    'ca64b8fc80': "The adult Fasciola lives in the bile ducts: biliary colic, obstruction and jaundice.",
    'a68b1c9dcf': "In pregnancy and children ceftriaxone or cefixime is the choice for bacillary dysentery; ciprofloxacin is contraindicated.",
    'a797a3678e': "1,25-(OH)2 vitamin D3 raises calcium absorption in the gut.",
    'c1812d03e4': "Omega-3 of fatty fish lowers the tendency to thrombosis and cardiovascular mortality.",
    '0cefe9674c': "Keep sodium, trans fat and added sugar low.",
    '1b4d70eec3': "Less salt lowers the blood pressure.",
    'f8afd62fc0': "Parvovirus B19 stops red cell production: the aplastic crisis.",
    '7971c47527': "Aplastic anaemia is marrow failure, so the neutrophils fall too.",
    '5b7185f21e': "AML gives pancytopenia; pertussis, infectious mononucleosis and CLL give lymphocytosis.",
    'eef95dce9a': "Humoral immunity: B cells become plasma cells, which make the antibodies.",
    '65200f24c5': "High ALT with a normal ALP is the hepatocellular pattern (autoimmune hepatitis); the biliary diseases raise ALP.",
    'c39063bee2': "The second NADPH comes from 6-phosphogluconate, by its dehydrogenase.",
    '01868cc0ad': "Glycated albumin reflects the glucose of the last 20 days, so it is high in diabetes.",
    'a94d01e36e': "Statins and cyclosporine compete for CYP3A4, so the statin level rises.",
    'be73515f08': "Gastrin stimulates intestinal motility.",
    '894fc8c626': "From the stomach to the intestine: distension of the stomach raises intestinal motility.",
    'f193050b18': "Distension, amino acids and GRP stimulate the G cells; acid switches them off.",
    '450387c8dc': "The myenteric (Auerbach) plexus controls motility.",
    'a902c56d03': "About 70% goes the stercobilinogen and stercobilin way; only about 5% becomes urobilin in the urine.",
    '1f6c62ff79': "Prostaglandins are a defensive factor and also inhibit the parietal cell (mucus and bicarbonate protect too; the key is prostaglandin).",
    '311b1ec35f': "Lactose intolerance is an enzyme deficiency, so the mucosa looks normal.",
    'fbd3d9b58e': "Low calcium goes with severe acute pancreatitis: fat necrosis binds the calcium as insoluble salts.",
    '0fff75f03f': "Bernard-Soulier syndrome is the lack of GP Ib-IX-V: an adhesion defect with giant platelets, a low count and a long bleeding time.",
    '3845c89ff2': "HBV is screened for with HBsAg, found by an immunoassay such as ELISA.",
    'c0b37b9fe8': "Embryonic stem cells are pluripotent, and leftover pluripotent cells can form tumours such as teratoma.",
    'f443445245': "The picture is a pancreatic adenocarcinoma, so malignant cells are expected."
  };
  const ANS = { '13352b0b80': { from: / ?\(general knowledge; the figure is not in this year's lecture\)/, to: '' } };   // the normal platelet count is taught: Physiology L.8, slide 34
  const MORE = new Set(["8a8eb9f38c"]);
  // the ones that are out, by lecture (an s before an SAQ): for the numbers on Home and in the lists, which are shown before a lecture's questions are loaded
  const OUT = {
    'anatomy-l1': "b738340d9e",
    'anatomy-l3': "cdd5c2b91f",
    'anatomy-l6': "a9c0805480 7853b5e6df",
    'biochemistry-l6': "502ae682f9",
    'family-medicine-l1': "b01d5fcba3 0621bee08d aa84b70167",
    'haematology-l1': "3e5c92169a 0a6e14b4bf 2a5afdf80f 8a751a0229 5007591794 c0ce0c762a 5e291a7456 aef6d03fb2 86ea33ca4a 20122a4740",
    'haematology-l4': "d2ea9851d9 47e4b878ac",
    'haematology-l6': "5ba3ce0d81",
    'haematology-l7': "29a8875530",
    'haematology-l8': "b802e667e5",
    'microbiology-l12': "79d46a6879",
    'microbiology-l2': "sb2c83af806 c77ad8a53b",
    'microbiology-l4': "edd15e6a7b",
    'pathology-l1-l2': "c2b0a46e21",
    'pathology-l13': "f1290657d0 47f85075b1",
    'pharmacology-l10': "2436ee5614 32fe053fd7",
    'pharmacology-l3': "a8f7bf2d20",
    'pharmacology-l5': "8a8eb9f38c",
    'pharmacology-l7': "41ef9ffd13",
    'pharmacology-l9': "8348d752c7",
    'physiology-l10': "27112c5d45 a774f754ef",
    'physiology-l2': "e281d85f53",
    'physiology-l4': "9aa1555b10",
    'physiology-l5': "6d86c411ee",
    'radiology-l1': "222372ec26 05551f05d4"
  };
  const by = {}; Object.keys(OUT).forEach(s => { by[s] = new Set(OUT[s].split(' ').map(i => i.replace(/^s/, ''))); });
  /** A lecture's file, once, right after it is loaded. */
  function prep(slug, d) {
    if (!d || !Array.isArray(d.items) || d.tg) return d; d.tg = 1;
    d.items.forEach(x => { const k = KEEP[x.id], h = DOUBT[x.id];
      if (x.giftonly && (k || h)) { delete x.giftonly; x.src = k ? 'This year it’s in ' + k + '.' : 'Closest this year: ' + h + '.'; if (/not covered/i.test(x.n || '')) x.n = ''; if (WHY[x.id]) x.e = WHY[x.id]; } else if (MORE.has(x.id)) x.giftonly = true;
      const a = ANS[x.id]; if (a && Array.isArray(x.b)) x.b = x.b.map(t => typeof t === 'string' ? t.replace(a.from, a.to) : t); });
    return d;
  }
  /** Priority 1: what the doctor stressed and past exams, answerable this year. */
  const p1 = x => x.p === 1 && !x.giftonly;
  /** Someone in the middle of a Priority 1 quiz that still has one of them finishes it as it was. r: the unfinished quiz, or nothing */
  const set = (items, r) => { const I = r && r.s && r.s.items ? new Set(r.s.items.map(x => x.id)) : null, old = I && items.some(x => x.giftonly && x.p === 1 && I.has(x.id)); return items.filter(x => x.p === 1 && (old || !x.giftonly)); };
  const has = (slug, id) => !!(by[slug] && by[slug].has(id)), any = id => Object.keys(by).some(s => by[s].has(id));
  const count = (slug, saq) => (OUT[slug] ? OUT[slug].split(' ') : []).filter(i => /^s/.test(i) === !!saq).length;
  return { prep, p1, set, has, any, count, KEEP, DOUBT, MORE };
})();
