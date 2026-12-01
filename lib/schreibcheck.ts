// Schreiben-Check: catches the mistakes that cost the owner points in Goethe B1 Schreiben.
// Every rule is a careful pattern, so it only fires when the mistake is very likely; it is a
// first check before an examiner (or the B1 Tutor) reads the text, not a full grammar checker.

export type FindingKind =
  | "sie" // 1 · Sie/Ihnen/Ihr not capitalised
  | "inversion" // 2 · verb before subject after und/aber/oder/denn/sondern
  | "wenn" // 3 · wenn/wann, verb not at the end
  | "genus" // 4 · gender of common nouns
  | "reflexiv" // 5 · missing reflexive pronoun
  | "nichtnur" // 6 · nicht nur … sondern auch
  | "obwohl" // obwohl … aber
  | "umlaut" // missing umlaut
  | "english" // English word in a German text
  | "form" // salutation, closing, length, content points
  | "verbend"; // verb not at the end after weil/dass/ob

export type Finding = { kind: FindingKind; group?: number; msg: string; excerpt?: string; fix?: string };

export type CheckInput = { text: string; teil: 1 | 2 | 3 };

const SUBJ = "(ich|du|er|sie|es|wir|ihr|man)";
const FINITE =
  "(bin|bist|ist|sind|seid|habe|hast|hat|haben|habt|kann|kannst|können|könnt|muss|musst|müssen|müsst|will|willst|wollen|wollt|möchte|möchtest|möchten|darf|darfst|dürfen|soll|sollst|sollen|werde|wirst|wird|werden|würde|würdest|würden|hatte|hattest|hatten|war|warst|waren|finde|findest|findet|gehe|gehst|geht|komme|kommst|kommt|mache|machst|macht|arbeite|arbeitest|arbeitet|wohne|wohnst|wohnt|lerne|lernst|lernt|fahre|fährst|fährt|spiele|spielst|spielt)";
// Words that may stand between a connector and the verb (position 1), so inversion is right.
const POS1 = new Set([
  "dann", "danach", "deshalb", "deswegen", "darum", "trotzdem", "außerdem", "heute", "morgen", "gestern", "jetzt", "leider", "so", "auch",
  "vielleicht", "hoffentlich", "natürlich", "später", "zuerst", "manchmal", "oft", "immer", "meistens", "abends", "morgens", "dort", "hier",
  "jetzt", "nun", "zum", "am", "im", "in", "bei", "nach", "seit", "dafür", "dabei", "damals", "sonst", "trotz", "wegen",
]);

const UMLAUT_FIX: Record<string, string> = {
  fur: "für", konnen: "können", konnt: "könnt", mussen: "müssen", uber: "über", gruss: "Gruß", grusse: "Grüße", gruse: "Grüße",
  horen: "hören", naturlich: "natürlich", madchen: "Mädchen", mude: "müde", fruh: "früh", fruher: "früher", schuler: "Schüler", lander: "Länder",
  spater: "später", wunsche: "wünsche", zuruck: "zurück", gefallt: "gefällt", moglich: "möglich",
  zuverlassig: "zuverlässig", grosse: "große", gross: "groß", fuhlen: "fühlen", fuhle: "fühle", erklaren: "erklären",
  ungefahr: "ungefähr", taglich: "täglich", wahrend: "während", punktlich: "pünktlich", ofter: "öfter", tschuss: "tschüss", schones: "schönes", schone: "schöne", schoner: "schöner", schonen: "schönen",
};
// English words that are not German in any spelling (so "also" and "Job" are not here).
const ENGLISH = new Set([
  "talented", "music", "enroll", "financial", "wonderful", "wonderfall", "because", "really", "very", "interesting", "weekend",
  "experience", "important", "beautiful", "friend", "friends", "family", "however", "maybe", "but", "and", "think", "opinion",
  "advantage", "disadvantage", "health", "healthy", "work", "please", "thanks", "appointment", "course", "teacher", "the", "with",
]);
const GENUS: [RegExp, string, string][] = [
  [/\b(die|eine)\s+Sport\b/i, "der Sport", "Sport ist maskulin: der Sport."],
  [/\b(der|die|ein|einen|eine)\s+Thema\b/i, "das Thema", "Thema ist neutral: das Thema, ein Thema."],
  [/\b(der|die|einen|eine)\s+Projekt\b/i, "das Projekt", "Projekt ist neutral: das Projekt."],
  [/\b(der|die|einen|eine)\s+Problem\b/i, "das Problem", "Problem ist neutral: das Problem."],
  [/\bmein\s+(Schwester|Mutter|Tante|Freundin|Frau|Familie|Oma|Tochter|Cousine)\b/i, "meine …", "Feminine nouns take meine: meine Schwester, meine Mutter."],
  [/\bauf\s+(dem|den)\s+andere[nr]?\s+Seite\b/i, "auf der anderen Seite", "die Seite → auf der anderen Seite."],
  [/\b(einen|ein)\s+interessant(e|er)?\s+Thema\b/i, "ein interessantes Thema", "das Thema → ein interessantes Thema."],
];
const REFLEXIVE: [RegExp, string][] = [
  [/\bich\s+(freue|kümmere|interessiere|beeile|entschuldige|melde|erinnere|bedanke)\s+(?!mich\b)/i, "mich"],
  [/\bwir\s+(freuen|kümmern|interessieren|beeilen|entschuldigen|bedanken)\s+(?!uns\b)/i, "uns"],
  [/\b(er|sie|man)\s+(freut|kümmert|interessiert|beeilt|entschuldigt|meldet|erinnert|bedankt)\s+(?!sich\b)/i, "sich"],
  [/\b(?:haben\s+wir|wir\s+haben)\s+(uns\s+)?(?:schon\s+)?(?:lange\s+)?nicht\s+(?:mehr\s+)?gesehen\b/i, "uns"],
];

function sentences(text: string): string[] {
  return text.replace(/\s+/g, " ").split(/(?<=[.!?])\s+/).filter(Boolean);
}

function words(text: string): string[] {
  return text.match(/[A-Za-zÄÖÜäöüß-]+/g) ?? [];
}

export function wordCount(text: string): number {
  return (text.trim().match(/\S+/g) ?? []).length;
}

function clip(s: string, at: number, len = 46): string {
  const start = Math.max(0, at - 14);
  return (start > 0 ? "…" : "") + s.slice(start, start + len).trim() + (start + len < s.length ? "…" : "");
}

export function checkText({ text, teil }: CheckInput): Finding[] {
  const out: Finding[] = [];
  const t = text.trim();
  if (!t) return out;
  const flat = t.replace(/\s+/g, " ");
  const formal = teil === 3 || /Sehr geehrte/i.test(t);

  // ── Form: greeting, closing, length ─────────────────────────────────
  const n = wordCount(t);
  const target = teil === 3 ? 40 : 80;
  if (n < target) out.push({ kind: "form", msg: `${n} words — the target is about ${target}. Too short loses points for Erfüllung.` });
  if (teil === 1) {
    if (!/^(Liebe|Lieber|Hallo|Hi)\b/m.test(t)) out.push({ kind: "form", msg: "Start with a greeting: Liebe Anna, / Lieber Tom," });
    if (!/(Viele|Liebe|Herzliche|Beste)\s+Grüße|Bis bald|Dein|Deine/i.test(t)) out.push({ kind: "form", msg: "End with a closing: Viele Grüße / Liebe Grüße" });
    if (/\b(Ihnen|Ihre|Ihren)\b/.test(t) && !/Sehr geehrte/.test(t)) out.push({ kind: "form", msg: "Teil 1 is to a friend: use du, dir, dein — not Sie." });
  }
  if (teil === 3) {
    if (!/Sehr geehrte|Guten Tag/i.test(t)) out.push({ kind: "form", msg: "Formal start: Sehr geehrte Frau … / Sehr geehrter Herr … / Sehr geehrte Damen und Herren," });
    if (!/Mit freundlichen Grüßen|Mit freundlichem Gruß|Freundliche Grüße/i.test(t)) out.push({ kind: "form", msg: "Formal closing: Mit freundlichen Grüßen" });
    if (!/(tut mir (sehr |wirklich )?leid|entschuldig|leider)/i.test(t))
      out.push({ kind: "form", msg: "No apology found. Teil 3 usually asks you to apologise: Es tut mir sehr leid. — a missing content point costs more than grammar." });
    if (/\b(du|dir|dich|dein|deine)\b/i.test(t)) out.push({ kind: "form", msg: "Teil 3 is formal: Sie, Ihnen, Ihr — not du." });
  }

  // ── 1 · Sie/Ihnen/Ihr in formal texts ──────────────────────────────
  if (formal) {
    // ihnen/ihre/ihren/ihrem/ihrer are almost always the formal "you" in a short letter;
    // sie/ihr only when used like "sie können …" / "ihr Verständnis".
    const re = /\b(ihnen|ihre|ihren|ihrem|ihrer|sie(?=\s+(?:können|könnten|würden|haben|hätten|sind|wären|möchten|müssen|verstanden|bitte)\b)|ihr(?=\s+[A-ZÄÖÜ]))\b/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(flat))) {
      const w = m[1];
      out.push({ kind: "sie", group: 1, msg: `In a formal letter write ${w[0].toUpperCase() + w.slice(1)} with a capital letter.`, excerpt: clip(flat, m.index), fix: w[0].toUpperCase() + w.slice(1) });
    }
  }

  // ── 2 · inversion after position-0 connectors ──────────────────────
  {
    const re = new RegExp(`\\b(und|aber|oder|denn|sondern)\\s+([a-zäöüß]+)\\s+${SUBJ}\\b`, "gi");
    let m: RegExpExecArray | null;
    while ((m = re.exec(flat))) {
      const verb = m[2].toLowerCase();
      if (POS1.has(verb) || !new RegExp(`^${FINITE}$`, "i").test(verb)) continue;
      const end = flat.slice(m.index).search(/[.!?]/);
      if (end >= 0 && flat[m.index + end] === "?") continue; // a question: verb first is right
      out.push({
        kind: "inversion",
        group: 2,
        msg: `After ${m[1]} the subject comes first: ${m[1]} ${m[3]} ${m[2]} …`,
        excerpt: clip(flat, m.index),
        fix: `${m[1]} ${m[3]} ${m[2]}`,
      });
    }
  }

  // ── 3 · wenn/wann and verb position ────────────────────────────────
  for (const s of sentences(t)) {
    if (/^\s*Wenn\b[^,]*\?$/.test(s)) out.push({ kind: "wenn", group: 3, msg: "A question about time starts with Wann, not Wenn.", excerpt: s.slice(0, 60) });
  }
  {
    const re = new RegExp(`\\b(wenn|weil|dass|ob|obwohl|damit|als)\\s+${SUBJ}\\s+${FINITE}\\s+(?![,.!?])([a-zäöüßA-ZÄÖÜ]+)`, "gi");
    let m: RegExpExecArray | null;
    while ((m = re.exec(flat))) {
      const conj = m[1].toLowerCase();
      out.push({
        kind: conj === "wenn" ? "wenn" : "verbend",
        group: conj === "wenn" ? 3 : undefined,
        msg: `After ${conj} the conjugated verb (${m[3]}) goes to the end of the clause.`,
        excerpt: clip(flat, m.index),
      });
    }
  }

  // ── 4 · gender of everyday nouns ───────────────────────────────────
  for (const [re, right, why] of GENUS) {
    const m = re.exec(flat);
    if (m) out.push({ kind: "genus", group: 4, msg: why, excerpt: clip(flat, m.index), fix: right });
  }

  // ── 5 · reflexive pronoun ──────────────────────────────────────────
  for (const [re, pron] of REFLEXIVE) {
    const m = re.exec(flat);
    if (!m) continue;
    if (re.source.includes("gesehen") && m[1]) continue; // "… haben wir uns … gesehen" is right
    out.push({ kind: "reflexiv", group: 5, msg: `This verb is reflexive — add ${pron}.`, excerpt: clip(flat, m.index) });
  }

  // ── 6 · nicht nur … sondern auch ───────────────────────────────────
  for (const s of sentences(t)) {
    if (/nicht nur/i.test(s) && !/sondern/i.test(s)) out.push({ kind: "nichtnur", group: 6, msg: "nicht nur … needs …, sondern auch … in the same sentence.", excerpt: s.slice(0, 60) });
    else if (/nicht nur/i.test(s) && /sondern auch\s+(sehr\s+)?viel\s+Spa(ß|ss)/i.test(s))
      out.push({ kind: "nichtnur", group: 6, msg: "The second half needs its own verb: …, sondern macht auch viel Spaß.", excerpt: s.slice(0, 60) });
  }

  // ── obwohl … aber ──────────────────────────────────────────────────
  for (const s of sentences(t)) {
    if (/\bobwohl\b/i.test(s) && /\baber\b/i.test(s)) out.push({ kind: "obwohl", msg: "obwohl and aber in one sentence — keep only one.", excerpt: s.slice(0, 60) });
  }

  // ── umlauts and English words ──────────────────────────────────────
  const seenWords = new Set<string>();
  for (const w of words(t)) {
    const lw = w.toLowerCase();
    if (seenWords.has(lw)) continue;
    seenWords.add(lw);
    const fix = UMLAUT_FIX[lw];
    if (fix) out.push({ kind: "umlaut", msg: `${w} → ${fix} (umlaut).`, fix });
    if (ENGLISH.has(lw)) out.push({ kind: "english", msg: `“${w}” looks English. Use a German word.` });
  }
  {
    const m = /\b(ich|er|man)\s+mochte\s+(gern|gerne|bitte|Sie|Ihnen|einen|eine|ein|wissen|fragen|kommen|haben|sagen|mich|dich|dir)\b/i.exec(flat);
    if (m) out.push({ kind: "umlaut", msg: "“mochte” is the past of mögen; for “would like” write möchte.", excerpt: clip(flat, m.index), fix: "möchte" });
  }
  return out;
}

export const GROUP_LABEL: Record<FindingKind, string> = {
  sie: "Sie groß",
  inversion: "Wortstellung nach und/aber",
  wenn: "wenn/wann",
  genus: "Genus",
  reflexiv: "sich",
  nichtnur: "nicht nur … sondern auch",
  obwohl: "obwohl … aber",
  umlaut: "Umlaute",
  english: "Englisch",
  form: "Aufgabe & Form",
  verbend: "Verb am Ende",
};

/** The Fehlertraining drill that trains each kind of finding. */
export const DRILL_FOR: Partial<Record<FindingKind, string>> = {
  sie: "sie-gross",
  inversion: "konnektor-stellung",
  wenn: "wenn-wann",
  verbend: "wenn-wann",
  genus: "genus-basis",
  reflexiv: "reflexiv",
  nichtnur: "nicht-nur",
  obwohl: "obwohl-aber",
  umlaut: "umlaute",
  english: "falsche-freunde",
};
