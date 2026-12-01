// Goethe B1 Schreiben: one frame per Teil, built around what the examiners score —
// Erfüllung (every content point answered, right register and length), Kohärenz (connectors),
// Wortschatz and Strukturen. Words in [brackets] are where your own content goes; the
// blanks are the fixed words worth memorising. All texts are original.

export type FrameLine = { text: string; blanks: string[]; note?: string };

export type Frame = {
  teil: 1 | 2 | 3;
  title: string;
  task: string;
  words: number;
  minutes: number;
  points: number;
  register: "du" | "Sie" | "Forum";
  lines: FrameLine[];
  tips: string[];
  sample: string;
};

export const FRAMES: Frame[] = [
  {
    teil: 1,
    title: "Teil 1 · E-Mail an einen Freund",
    task: "Eine Freundin hat geschrieben. Antworten Sie mit etwa 80 Wörtern und schreiben Sie zu allen drei Punkten: z. B. beschreiben, begründen, einen Vorschlag machen.",
    words: 80,
    minutes: 20,
    points: 40,
    register: "du",
    lines: [
      { text: "Liebe Anna,", blanks: ["Liebe"], note: "Liebe (für eine Frau) / Lieber (für einen Mann). Danach klein weiter." },
      { text: "vielen Dank für deine E-Mail. Ich habe mich sehr darüber gefreut.", blanks: ["deine", "gefreut"] },
      { text: "Ich möchte dir erzählen, was ich letzte Woche gemacht habe.", blanks: ["erzählen", "habe"], note: "Überleitung zu Punkt 1 — Verb am Ende nach was." },
      { text: "Am Samstag habe ich [Ereignis]. Das war wirklich toll, weil [Grund – Verb am Ende].", blanks: ["weil"], note: "Punkt 1: beschreiben (Perfekt) + ein Grund." },
      { text: "Besonders gut hat mir gefallen, dass [Detail – Verb am Ende].", blanks: ["gefallen", "dass"], note: "Punkt 2: mehr Details oder eine Erklärung." },
      { text: "Hast du am nächsten Wochenende Zeit? Wir könnten zusammen [Vorschlag].", blanks: ["Zeit", "könnten"], note: "Punkt 3: Frage oder Vorschlag." },
      { text: "Ich freue mich schon auf deine Antwort.", blanks: ["freue", "auf"] },
      { text: "Viele Grüße", blanks: ["Grüße"] },
      { text: "Sky", blanks: [] },
    ],
    tips: [
      "Schreib zu jedem der drei Punkte mindestens zwei Sätze — ein fehlender Punkt kostet mehr als jeder Grammatikfehler.",
      "Bleib beim du: du, dir, dich, dein — klein geschrieben.",
      "Nutze weil, dass und deshalb je einmal: das zählt für Kohärenz und Strukturen.",
      "80 Wörter sind das Ziel; 85–110 sind sicher.",
    ],
    sample:
      "Liebe Anna,\nvielen Dank für deine E-Mail. Ich habe mich sehr darüber gefreut. Ich möchte dir erzählen, was ich letzte Woche gemacht habe. Am Samstag bin ich mit meiner Schwester auf ein Konzert gegangen. Das war wirklich toll, weil die Band meine Lieblingslieder gespielt hat. Besonders gut hat mir gefallen, dass wir danach noch lange im Park gesessen haben. Hast du am nächsten Wochenende Zeit? Wir könnten zusammen ins Kino gehen, denn es läuft ein neuer Film. Ich freue mich schon auf deine Antwort.\nViele Grüße\nSky",
  },
  {
    teil: 2,
    title: "Teil 2 · Meinung im Forum",
    task: "Sie lesen in einem Forum eine Diskussion. Schreiben Sie Ihre Meinung (etwa 80 Wörter).",
    words: 80,
    minutes: 25,
    points: 40,
    register: "Forum",
    lines: [
      { text: "Ich habe die Diskussion über [Thema] gelesen und möchte meine Meinung dazu sagen.", blanks: ["Diskussion", "Meinung"] },
      { text: "Meiner Meinung nach ist [Thema] eine gute Idee, weil [Grund – Verb am Ende].", blanks: ["Meiner", "nach"], note: "Position + Grund in einem Satz." },
      { text: "Ein großer Vorteil ist, dass [Vorteil – Verb am Ende].", blanks: ["Vorteil", "dass"] },
      { text: "Allerdings gibt es auch einen Nachteil: [Nachteil].", blanks: ["Allerdings", "Nachteil"], note: "Die andere Seite — nicht obwohl … aber zusammen." },
      { text: "Bei uns in Vietnam [Beispiel oder eigene Erfahrung].", blanks: ["Bei"], note: "Ein Beispiel aus dem Heimatland wird oft verlangt." },
      { text: "Deshalb finde ich, dass [Fazit – Verb am Ende].", blanks: ["Deshalb", "finde"], note: "Deshalb + Verb sofort danach." },
    ],
    tips: [
      "Sag deine Meinung im ersten oder zweiten Satz klar: Meiner Meinung nach …",
      "Bezieh dich auf den Forumsbeitrag: Ich bin mit [Name] einer Meinung. / Ich sehe das anders als [Name].",
      "Ein Vorteil, ein Nachteil, ein Beispiel, ein Fazit — fertig ist die Struktur.",
      "Keine englischen Wörter: lieber ein einfaches deutsches Wort als ein falsches.",
    ],
    sample:
      "Ich habe die Diskussion über Homeoffice gelesen und möchte meine Meinung dazu sagen. Meiner Meinung nach ist Homeoffice eine gute Idee, weil man viel Zeit spart. Ein großer Vorteil ist, dass man nicht jeden Tag im Stau stehen muss. Allerdings gibt es auch einen Nachteil: Man sieht die Kollegen selten und fühlt sich manchmal allein. Bei uns in Vietnam arbeiten viele junge Leute schon zwei Tage pro Woche zu Hause. Deshalb finde ich, dass eine Mischung aus Büro und Homeoffice am besten ist.",
  },
  {
    teil: 3,
    title: "Teil 3 · Formelle Nachricht",
    task: "Sie können zu einem Termin nicht kommen. Schreiben Sie an Ihre Kursleiterin (etwa 40 Wörter): Entschuldigen Sie sich höflich, nennen Sie den Grund und machen Sie einen Vorschlag.",
    words: 40,
    minutes: 15,
    points: 20,
    register: "Sie",
    lines: [
      { text: "Sehr geehrte Frau [Name],", blanks: ["geehrte"], note: "Mann: Sehr geehrter Herr … · unbekannt: Sehr geehrte Damen und Herren," },
      { text: "leider kann ich am [Tag] nicht zum Kurs kommen. Das tut mir sehr leid.", blanks: ["leider", "leid"], note: "Die Entschuldigung ist ein Inhaltspunkt — nie vergessen." },
      { text: "Ich muss nämlich [Grund mit konjugiertem Verb].", blanks: ["nämlich"], note: "Grund: ein ganzer Satz, nicht nur ein Wort." },
      { text: "Könnten wir einen neuen Termin vereinbaren? Hätten Sie vielleicht am [Tag] Zeit?", blanks: ["Könnten", "vereinbaren", "Sie"] },
      { text: "Vielen Dank für Ihr Verständnis.", blanks: ["Ihr", "Verständnis"], note: "Ihr — groß!" },
      { text: "Mit freundlichen Grüßen", blanks: ["freundlichen"] },
      { text: "Sky", blanks: [] },
    ],
    tips: [
      "Sie, Ihnen, Ihr — immer groß. Kontrolliere jede Form vor dem Abgeben.",
      "Drei Dinge müssen drin sein: Entschuldigung, Grund, Vorschlag oder Bitte.",
      "40 Wörter reichen — kurz und höflich ist besser als lang und fehlerhaft.",
    ],
    sample:
      "Sehr geehrte Frau Berger,\nleider kann ich am Donnerstag nicht zum Kurs kommen. Das tut mir sehr leid. Ich muss nämlich zu einem wichtigen Termin beim Arzt. Könnten wir einen neuen Termin vereinbaren? Hätten Sie vielleicht am Montag Zeit? Vielen Dank für Ihr Verständnis.\nMit freundlichen Grüßen\nSky",
  },
];

/** The 20-second check before handing in (matches what Schreiben-Check looks for). */
export const CHECKLIST = [
  "Alle drei Inhaltspunkte beantwortet? (Teil 3: Entschuldigung, Grund, Vorschlag)",
  "Richtige Anrede und richtiger Gruß? du-Mail: Liebe/Lieber … Viele Grüße · Sie-Mail: Sehr geehrte … Mit freundlichen Grüßen",
  "Sie / Ihnen / Ihr überall groß?",
  "Nach und / aber / oder / denn / sondern: Subjekt vor dem Verb?",
  "Nach weil / dass / wenn / ob: Verb am Ende?",
  "Kein obwohl … aber im selben Satz?",
  "Umlaute: für, möchte, können, Grüße?",
  "Wortzahl erreicht? (Teil 1 und 2: 80, Teil 3: 40)",
];
