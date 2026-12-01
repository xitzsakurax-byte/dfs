// Grammar topics B1–C1. Each item: a German sentence with "___".
// If `o` (distractors) is given the item is multiple choice, otherwise the learner types the answer.
// All exercises are original.
import type { Level } from "../core";
import { FEHLER_TOPICS } from "./fehler";

/** cs: the answer is checked case-sensitively (e.g. Sie vs sie). */
export type GItem = { q: string; a: string; o?: string[]; alt?: string[]; x: string; cs?: boolean };
export type Topic = {
  id: string;
  /** "fehler" = drills for the owner's recurring mistakes (lib/data/fehler.ts). */
  group?: "fehler";
  title: string;
  en: string;
  level: Level;
  rules: string[];
  examples: string[];
  items: GItem[];
};

const GRAMMAR_TOPICS: Topic[] = [
  {
    id: "kausal-konzessiv",
    title: "weil, denn, deshalb, obwohl, trotzdem",
    en: "Giving reasons, consequences and contrasts",
    level: "B1",
    rules: [
      "weil, da, obwohl start a subordinate clause: the conjugated verb goes to the end.",
      "denn, aber, und, oder, sondern sit in “position 0”: normal word order follows.",
      "deshalb, deswegen, darum, trotzdem are adverbs in position 1: the verb comes straight after them.",
    ],
    examples: [
      "Ich bleibe zu Hause, weil ich krank bin.",
      "Ich bleibe zu Hause, denn ich bin krank.",
      "Ich bin krank, deshalb bleibe ich zu Hause.",
      "Obwohl es regnet, gehen wir spazieren. / Es regnet. Trotzdem gehen wir spazieren.",
    ],
    items: [
      { q: "Ich lerne jeden Tag, ___ ich die Prüfung bestehen will.", a: "weil", o: ["deshalb", "trotzdem", "denn"], x: "The verb (will) is at the end, so you need a subordinating conjunction: weil." },
      { q: "Es hat den ganzen Tag geregnet. ___ sind wir spazieren gegangen.", a: "Trotzdem", o: ["Obwohl", "Deshalb", "Weil"], x: "Contrast + verb directly after the connector (sind wir) → trotzdem." },
      { q: "Der Zug hatte Verspätung, ___ habe ich meinen Anschluss verpasst.", a: "deshalb", o: ["weil", "obwohl", "denn"], x: "Consequence + inversion (habe ich) → deshalb." },
      { q: "___ er schon lange in Berlin wohnt, spricht er kaum Deutsch.", a: "Obwohl", o: ["Weil", "Trotzdem", "Denn"], x: "Unexpected contrast, verb at the end (wohnt) → obwohl." },
      { q: "Ich nehme heute ein Taxi, ___ der Bus fährt sonntags nicht.", a: "denn", o: ["weil", "deshalb", "obwohl"], x: "Normal word order after the connector (der Bus fährt) → denn." },
      { q: "Sie ist sehr müde, ___ sie die ganze Nacht gearbeitet hat.", a: "weil", alt: ["da"], x: "Reason with the verb at the end: weil (or da)." },
      { q: "Die Wohnung ist ziemlich teuer. ___ haben wir sie gemietet.", a: "Trotzdem", o: ["Obwohl", "Deshalb", "Denn"], x: "Contrast + inversion → trotzdem." },
      { q: "___ die Nachfrage steigt, erhöhen viele Firmen ihre Preise.", a: "Da", o: ["Denn", "Deshalb", "Trotzdem"], x: "Da = weil and is common at the start of a sentence. Denn can never start the first clause." },
      { q: "Er hat eigentlich keine Zeit, ___ hilft er mir beim Umzug.", a: "trotzdem", o: ["obwohl", "weil", "denn"], x: "Inversion (hilft er) + contrast → trotzdem." },
      { q: "Ich konnte nicht zum Kurs kommen, ___ mein Kind krank war.", a: "weil", o: ["denn", "deshalb", "trotzdem"], x: "Verb at the end (war) → weil." },
    ],
  },
  {
    id: "temporal",
    title: "als, wenn, nachdem, bevor, während, seit, bis",
    en: "Time clauses",
    level: "B1",
    rules: [
      "als = one single event or period in the past. wenn = repeated events (immer wenn) or present/future.",
      "nachdem = the earlier action is one tense further back: Plusquamperfekt + Präteritum, or Perfekt + Präsens.",
      "bevor (before), während (while), seit/seitdem (since), bis (until), sobald (as soon as).",
    ],
    examples: [
      "Als ich ein Kind war, wohnten wir in Hanoi.",
      "Immer wenn ich nach Hause komme, ruft meine Mutter an.",
      "Nachdem er gegessen hatte, ging er spazieren.",
    ],
    items: [
      { q: "___ ich ein Kind war, wohnten wir am Meer.", a: "Als", o: ["Wenn", "Wann", "Nachdem"], x: "One period in the past → als." },
      { q: "Immer ___ ich nach Hause komme, ruft meine Mutter an.", a: "wenn", o: ["als", "wann", "bevor"], x: "Repeated event → (immer) wenn." },
      { q: "___ er gegessen hatte, ging er spazieren.", a: "Nachdem", o: ["Bevor", "Als ob", "Während"], x: "Plusquamperfekt (hatte gegessen) for the earlier action → nachdem." },
      { q: "Schalten Sie das Gerät aus, ___ Sie es reinigen.", a: "bevor", o: ["nachdem", "seitdem", "als"], x: "Switch off first, then clean → bevor." },
      { q: "___ ich in Deutschland lebe, spreche ich jeden Tag Deutsch.", a: "Seit", o: ["Als", "Bis", "Bevor"], x: "Began in the past and still true → seit(dem)." },
      { q: "Warte bitte hier, ___ ich zurückkomme.", a: "bis", o: ["seit", "als", "nachdem"], x: "Until → bis." },
      { q: "___ du telefonierst, koche ich schon mal das Abendessen.", a: "Während", o: ["Als", "Bis", "Nachdem"], x: "Two things at the same time → während." },
      { q: "Ich melde mich, ___ ich die Ergebnisse habe.", a: "sobald", o: ["als", "während", "seit"], x: "As soon as → sobald." },
      { q: "Nachdem wir den Vertrag ___ (unterschreiben), zogen wir ein.", a: "unterschrieben hatten", x: "Main clause in Präteritum → nachdem + Plusquamperfekt: unterschrieben hatten." },
      { q: "Als ich gestern nach Hause ___ (kommen), war niemand da.", a: "kam", x: "Single past event in writing → Präteritum: kam." },
    ],
  },
  {
    id: "relativsaetze",
    title: "Relativsätze",
    en: "Relative clauses",
    level: "B1",
    rules: [
      "Gender and number come from the noun the clause refers to; the case comes from the pronoun's role inside the relative clause.",
      "Forms are like der/die/das except dative plural denen and genitive dessen (m/n) / deren (f/pl).",
      "With a preposition, the preposition comes first: die Firma, bei der ich arbeite.",
      "was after alles, nichts, etwas, das and superlatives; wo for places.",
    ],
    examples: [
      "Der Kollege, dem ich geholfen habe, hat sich bedankt.",
      "Die Nachbarn, deren Kinder im Hof spielen, sind sehr nett.",
      "Alles, was er sagt, stimmt.",
    ],
    items: [
      { q: "Der Kollege, ___ ich gestern geholfen habe, hat sich bedankt.", a: "dem", o: ["den", "der", "dessen"], x: "helfen + Dativ, masculine → dem." },
      { q: "Die Wohnung, ___ wir besichtigt haben, war zu klein.", a: "die", o: ["der", "den", "deren"], x: "besichtigen + Akkusativ, feminine → die." },
      { q: "Das sind die Nachbarn, ___ Kinder immer im Hof spielen.", a: "deren", o: ["dessen", "denen", "die"], x: "Possession (their children), plural → deren." },
      { q: "Die Firma, bei ___ ich arbeite, sucht neue Fachkräfte.", a: "der", o: ["die", "dem", "deren"], x: "bei + Dativ, feminine → der." },
      { q: "Ist das der Film, ___ du so begeistert warst?", a: "von dem", o: ["von den", "über das", "den"], x: "begeistert sein von + Dativ, masculine → von dem." },
      { q: "Alles, ___ er erzählt, ist frei erfunden.", a: "was", o: ["das", "den", "welches"], x: "After alles → was." },
      { q: "Die Studierenden, ___ wir ein Stipendium geben, kommen aus zwölf Ländern.", a: "denen", o: ["die", "deren", "den"], x: "geben + Dativ, plural → denen." },
      { q: "Der Autor, ___ Roman ich gerade lese, kommt aus Wien.", a: "dessen", o: ["deren", "dem", "den"], x: "Possession, masculine → dessen." },
      { q: "Die Stadt, ___ ich geboren bin, liegt am Meer.", a: "in der", alt: ["wo"], x: "Place: in der (or wo)." },
      { q: "Die Themen, über ___ wir diskutiert haben, waren sehr aktuell.", a: "die", o: ["denen", "deren", "der"], x: "über + Akkusativ (diskutieren über), plural → die." },
      { q: "Das ist das Beste, ___ mir passieren konnte.", a: "was", o: ["das", "dem", "welches"], x: "After a superlative used as a noun → was." },
    ],
  },
  {
    id: "passiv",
    title: "Passiv",
    en: "The passive voice",
    level: "B1",
    rules: [
      "Present: wird + Partizip II. Simple past: wurde + Partizip II.",
      "Perfect: ist + Partizip II + worden (not geworden).",
      "With a modal verb: muss/kann … + Partizip II + werden.",
      "The doer is introduced with von + Dativ; the means with durch + Akkusativ.",
    ],
    examples: [
      "Das Paket wird morgen geliefert.",
      "Die Brücke ist letztes Jahr renoviert worden.",
      "Die Formulare müssen bis Freitag ausgefüllt werden.",
    ],
    items: [
      { q: "Das Paket ___ morgen geliefert.", a: "wird", o: ["ist", "hat", "werden"], x: "Present passive: wird + Partizip II." },
      { q: "Der Brief wurde gestern ___ (schreiben).", a: "geschrieben", x: "Passive needs the Partizip II: geschrieben." },
      { q: "Die Brücke ist letztes Jahr renoviert ___.", a: "worden", o: ["geworden", "wurde", "werden"], x: "Perfect passive: ist … worden." },
      { q: "Die Formulare müssen bis Freitag ausgefüllt ___.", a: "werden", o: ["worden", "wird", "sein"], x: "Modal + Partizip II + werden." },
      { q: "In der Kantine ___ nicht geraucht.", a: "wird", o: ["werden", "ist", "hat"], x: "Impersonal passive, present → wird." },
      { q: "Das Rathaus ___ im 16. Jahrhundert gebaut.", a: "wurde", o: ["wird", "worden", "hat"], x: "Past event → Präteritum passive: wurde." },
      { q: "Man hat die Straße gesperrt. → Die Straße ___ gesperrt worden.", a: "ist", o: ["hat", "wurde", "wird"], x: "Perfect passive uses sein: ist … worden." },
      { q: "Die Patienten ___ (müssen, Präteritum) sofort operiert werden.", a: "mussten", x: "Modal in Präteritum, plural: mussten." },
      { q: "Die Entscheidung konnte nicht getroffen ___.", a: "werden", o: ["worden", "wurde", "geworden"], x: "Modal + Partizip II + werden." },
      { q: "Die Mitarbeiter wurden ___ der Geschäftsführung informiert.", a: "von", o: ["mit", "bei", "aus"], x: "The person/body doing the action → von + Dativ." },
    ],
  },
  {
    id: "konjunktiv-2",
    title: "Konjunktiv II (Gegenwart)",
    en: "Wishes, advice, polite requests, unreal conditions",
    level: "B1",
    rules: [
      "Most verbs: würde + infinitive. Use the own forms for sein (wäre), haben (hätte), modal verbs (könnte, müsste, sollte, dürfte) and a few others (käme, gäbe, wüsste, ginge).",
      "Unreal condition: Wenn ich Zeit hätte, würde ich kommen.",
      "Advice: Du solltest …, An deiner Stelle würde ich … Polite request: Könnten Sie …?",
      "als ob / als + Konjunktiv II for comparisons that are not true.",
    ],
    examples: ["Wenn ich mehr Zeit hätte, würde ich öfter reisen.", "An deiner Stelle würde ich zum Arzt gehen.", "Könnten Sie mir bitte helfen?"],
    items: [
      { q: "Wenn ich mehr Zeit ___, würde ich öfter Sport machen.", a: "hätte", o: ["habe", "hatte", "hat"], x: "Unreal condition → Konjunktiv II of haben: hätte." },
      { q: "An deiner Stelle ___ ich zum Arzt gehen.", a: "würde", o: ["werde", "wäre", "hätte"], x: "Advice: an deiner Stelle würde ich …" },
      { q: "___ Sie mir bitte kurz helfen?", a: "Könnten", o: ["Konnten", "Kannst", "Gekonnt"], x: "Polite request → Könnten Sie …?" },
      { q: "Wenn es nicht so kalt ___, könnten wir draußen essen.", a: "wäre", o: ["ist", "war", "sei"], x: "Unreal condition → wäre." },
      { q: "Ich ___ gern noch ein Stück Kuchen. (polite)", a: "hätte", alt: ["möchte"], x: "Polite wish: Ich hätte gern … (or ich möchte …)." },
      { q: "Du ___ weniger arbeiten, du siehst sehr müde aus.", a: "solltest", o: ["sollte", "solltet", "sollen"], x: "Advice → du solltest." },
      { q: "Wenn ich du ___, würde ich das Angebot annehmen.", a: "wäre", o: ["bin", "war", "sei"], x: "Wenn ich du wäre …" },
      { q: "Ich wünschte, ich ___ besser Deutsch sprechen.", a: "könnte", o: ["kann", "konnte", "kannst"], x: "Unreal wish → könnte." },
      { q: "Wenn er pünktlich ___ (kommen), müssten wir nicht warten.", a: "käme", alt: ["kommen würde"], x: "Konjunktiv II of kommen: käme (or kommen würde)." },
      { q: "Er tut so, als ___ er alles.", a: "wüsste", o: ["weiß", "wusste", "gewusst"], x: "als + Konjunktiv II with the verb right after als: als wüsste er alles." },
    ],
  },
  {
    id: "adjektivdeklination",
    title: "Adjektivdeklination",
    en: "Adjective endings",
    level: "B1",
    rules: [
      "After der/die/das, dieser, jeder: -e in nominative singular and in accusative singular feminine/neuter; everywhere else -en.",
      "After ein, kein, mein …: same, except where the article has no ending — then the adjective shows the gender: ein guter (m), ein gutes (n).",
      "No article: the adjective takes the ending the article would have had: guter Kaffee (der), bei schlechtem Wetter (dem), mit freundlichen Grüßen (den). Exception: genitive masculine/neuter -en (trotz starken Regens).",
    ],
    examples: ["der neue Kollege · einen neuen Kollegen", "ein interessantes Buch", "bei schlechtem Wetter"],
    items: [
      { q: "Wir suchen einen ___ Mitarbeiter. (zuverlässig)", a: "zuverlässigen", o: ["zuverlässiger", "zuverlässige", "zuverlässiges"], x: "Akkusativ masculine after einen → -en." },
      { q: "Das ist ein sehr ___ Buch. (interessant)", a: "interessantes", o: ["interessante", "interessanten", "interessanter"], x: "ein + neuter nominative → the adjective shows the gender: -es." },
      { q: "Mit ___ Grüßen (freundlich)", a: "freundlichen", o: ["freundliche", "freundlicher", "freundlichem"], x: "No article, dative plural → -en." },
      { q: "Ich trinke morgens gern ___ Kaffee. (schwarz)", a: "schwarzen", o: ["schwarzer", "schwarzes", "schwarze"], x: "No article, accusative masculine → -en (like den)." },
      { q: "Die ___ Kollegin heißt Frau Weber. (neu)", a: "neue", o: ["neuen", "neuer", "neues"], x: "die + nominative singular → -e." },
      { q: "Wir wohnen in einer ___ Wohnung. (klein)", a: "kleinen", o: ["kleine", "kleiner", "kleinem"], x: "einer (dative feminine) → -en." },
      { q: "Bei ___ Wetter bleiben wir zu Hause. (schlecht)", a: "schlechtem", o: ["schlechten", "schlechtes", "schlechter"], x: "No article, dative neuter → -em (like dem)." },
      { q: "Trotz des ___ Regens fand das Konzert statt. (stark)", a: "starken", o: ["starkes", "starker", "starke"], x: "Genitive after des → -en." },
      { q: "___ Nachbarn haben gestern gefeiert. (unser, neu)", a: "Unsere neuen", o: ["Unsere neue", "Unser neuen", "Unsere neuer"], x: "Plural with a possessive → -en." },
      { q: "Das ist der Vorteil einer ___ Lösung. (einfach)", a: "einfachen", o: ["einfache", "einfacher", "einfaches"], x: "Genitive feminine after einer → -en." },
    ],
  },
  {
    id: "infinitiv-zu",
    title: "zu + Infinitiv, um … zu, damit",
    en: "Infinitive clauses",
    level: "B1",
    rules: [
      "Many verbs, nouns and adjectives take zu + infinitive: versuchen, vergessen, Lust haben, es ist wichtig …",
      "Separable verbs put zu in the middle: anzurufen, vorzubereiten.",
      "um … zu = purpose (same subject). damit = purpose with a different subject.",
      "ohne … zu (without doing), statt … zu (instead of doing). Modal verbs, lassen, gehen, sehen, hören: no zu.",
    ],
    examples: ["Ich habe vergessen, dich anzurufen.", "Er lernt Deutsch, um in Leipzig zu studieren.", "Ich spare, damit meine Kinder studieren können."],
    items: [
      { q: "Ich habe vergessen, dich ___. (anrufen)", a: "anzurufen", x: "Separable verb: zu goes in the middle → anzurufen." },
      { q: "Er lernt Deutsch, ___ in Deutschland zu studieren.", a: "um", o: ["damit", "ohne", "statt"], x: "Purpose, same subject → um … zu." },
      { q: "Sie ist gegangen, ___ sich zu verabschieden.", a: "ohne", o: ["um", "damit", "dass"], x: "Without saying goodbye → ohne … zu." },
      { q: "___ zu lernen, hat er den ganzen Tag gespielt.", a: "Statt", o: ["Um", "Damit", "Dass"], x: "Instead of studying → statt … zu." },
      { q: "Ich kann morgen leider nicht ___.", a: "kommen", o: ["zu kommen", "gekommen", "kommt"], x: "After a modal verb: infinitive without zu." },
      { q: "Es ist wichtig, regelmäßig Vokabeln ___. (wiederholen)", a: "zu wiederholen", x: "es ist wichtig + zu + infinitive." },
      { q: "Ich spare Geld, ___ meine Kinder später studieren können.", a: "damit", o: ["um", "ohne", "statt"], x: "Different subject (ich / meine Kinder) → damit." },
      { q: "Hast du Lust, heute Abend ins Kino ___?", a: "zu gehen", o: ["gehen", "zu geht", "gegangen"], x: "Lust haben + zu + infinitive." },
      { q: "Der Kurs hilft mir, mich auf die Prüfung ___. (vorbereiten)", a: "vorzubereiten", x: "Separable: vor-zu-bereiten." },
      { q: "Wir lassen das Auto in der Werkstatt ___.", a: "reparieren", o: ["zu reparieren", "repariert", "reparierten"], x: "lassen + infinitive without zu." },
    ],
  },
  {
    id: "zweiteilige-konnektoren",
    title: "sowohl … als auch, weder … noch, je … desto",
    en: "Two-part connectors",
    level: "B2",
    rules: [
      "sowohl … als auch (both … and) · weder … noch (neither … nor) · entweder … oder (either … or).",
      "nicht nur … sondern auch (not only … but also) · zwar … aber (admittedly … but).",
      "je + comparative … (verb at the end), desto/umso + comparative + verb (inversion).",
    ],
    examples: ["Sie spricht sowohl Englisch als auch Französisch.", "Je mehr man übt, desto sicherer wird man."],
    items: [
      { q: "Er spricht ___ Englisch als auch Französisch.", a: "sowohl", o: ["weder", "entweder", "nicht nur"], x: "sowohl … als auch." },
      { q: "Ich habe ___ Zeit noch Geld für eine lange Reise.", a: "weder", o: ["sowohl", "entweder", "zwar"], x: "weder … noch." },
      { q: "___ du kommst pünktlich, oder wir fahren ohne dich.", a: "Entweder", o: ["Weder", "Sowohl", "Zwar"], x: "entweder … oder." },
      { q: "Die Wohnung ist zwar schön, ___ leider zu teuer.", a: "aber", o: ["oder", "noch", "sondern"], x: "zwar … aber." },
      { q: "Je mehr man übt, ___ sicherer wird man.", a: "desto", alt: ["umso"], o: ["als", "je", "so"], x: "je … desto (or umso)." },
      { q: "Das Projekt ist nicht nur teuer, ___ auch sehr zeitaufwendig.", a: "sondern", o: ["aber", "und", "oder"], x: "nicht nur … sondern auch." },
      { q: "Je früher wir anfangen, ___.", a: "desto schneller sind wir fertig", o: ["desto schneller wir sind fertig", "desto sind wir schneller fertig", "umso schneller fertig wir sind"], x: "desto + comparative, then the verb: desto schneller sind wir fertig." },
      { q: "___ das Hotel noch das Essen waren gut.", a: "Weder", o: ["Sowohl", "Entweder", "Nicht nur"], x: "… noch … → weder." },
      { q: "Sie hat ___ die Prüfung bestanden, sondern auch ein Stipendium bekommen.", a: "nicht nur", o: ["zwar", "sowohl", "weder"], x: "… sondern auch → nicht nur." },
      { q: "Wir können ___ mit dem Zug oder mit dem Auto fahren – du entscheidest.", a: "entweder", o: ["weder", "sowohl", "zwar"], x: "A choice between two options → entweder … oder." },
    ],
  },
  {
    id: "pronominaladverbien",
    title: "darauf, worüber, mit wem",
    en: "Prepositional adverbs (da-/wo-words)",
    level: "B2",
    rules: [
      "Things and ideas: da(r) + preposition (darauf, damit, darüber). Questions: wo(r) + preposition (worauf, womit).",
      "People: preposition + pronoun (auf ihn, mit ihr). Questions: preposition + wen/wem (mit wem?).",
      "da-words often point forward to a dass-clause or an infinitive: Ich freue mich darauf, dich zu sehen.",
    ],
    examples: ["Worauf wartest du? – Auf den Bus. Ich warte auch darauf.", "Mit wem hast du gesprochen? – Mit meiner Chefin."],
    items: [
      { q: "Ich warte auf den Bus. – Ich warte auch ___.", a: "darauf", o: ["auf ihn", "worauf", "dafür"], x: "A thing (der Bus) → darauf." },
      { q: "___ interessierst du dich? – Für Fotografie.", a: "Wofür", o: ["Wovon", "Für wen", "Worauf"], x: "Question about a thing with für → wofür." },
      { q: "Ich habe lange mit meiner Chefin gesprochen. – ___ hast du gesprochen?", a: "Mit wem", o: ["Womit", "Damit", "Mit ihr"], x: "Question about a person → mit wem." },
      { q: "Er hat sich ___ beschwert, dass die Heizung nicht funktioniert.", a: "darüber", o: ["darauf", "worüber", "dafür"], x: "sich beschweren über → darüber." },
      { q: "Ich freue mich sehr ___, dich bald wiederzusehen.", a: "darauf", o: ["dafür", "damit", "daran"], x: "sich freuen auf (something in the future) → darauf." },
      { q: "___ denkst du gerade? – An meine Prüfung.", a: "Woran", o: ["Wovon", "Worauf", "Wofür"], x: "denken an → woran." },
      { q: "Erinnerst du dich an Frau Klein? – Ja, ich erinnere mich gut ___.", a: "an sie", o: ["daran", "woran", "an ihr"], x: "A person → preposition + pronoun: an sie (Akkusativ)." },
      { q: "Wir müssen ___ achten, dass alle Unterlagen vollständig sind.", a: "darauf", o: ["daran", "darüber", "dafür"], x: "achten auf → darauf." },
      { q: "Das Projekt hängt ___ ab, ob wir Fördergeld bekommen.", a: "davon", o: ["darauf", "damit", "wovon"], x: "abhängen von → davon." },
      { q: "Ich bin fest ___ überzeugt, dass wir es schaffen.", a: "davon", o: ["darüber", "dafür", "darauf"], x: "überzeugt sein von → davon." },
    ],
  },
  {
    id: "praepositionen-genitiv",
    title: "wegen, trotz, während, aufgrund …",
    en: "Prepositions with the genitive",
    level: "B2",
    rules: [
      "wegen, trotz, während, statt/anstatt, innerhalb, außerhalb, aufgrund, infolge, angesichts, bezüglich, anlässlich + Genitiv.",
      "In everyday speech wegen/trotz often take the dative — in the exam, write the genitive.",
      "innerhalb von / außerhalb von + Dativ is also correct (innerhalb von 14 Tagen).",
    ],
    examples: ["Wegen des Streiks fallen Züge aus.", "Trotz der Verspätung erreichten wir den Anschluss.", "Während der Ferien ist das Büro geschlossen."],
    items: [
      { q: "___ des schlechten Wetters wurde das Spiel abgesagt.", a: "Wegen", o: ["Trotz", "Während", "Statt"], x: "Cause → wegen." },
      { q: "___ des Regens sind wir spazieren gegangen.", a: "Trotz", o: ["Wegen", "Aufgrund", "Infolge"], x: "Contrast → trotz." },
      { q: "Bitte bezahlen Sie die Rechnung ___ von 14 Tagen.", a: "innerhalb", o: ["während", "außerhalb", "trotz"], x: "Within a time span → innerhalb (von + Dativ)." },
      { q: "___ der Ferien ist die Bibliothek geschlossen.", a: "Während", o: ["Trotz", "Statt", "Angesichts"], x: "During → während." },
      { q: "Wegen ___ Streiks fallen viele Züge aus.", a: "des", o: ["dem", "den", "der"], x: "wegen + Genitiv, masculine → des." },
      { q: "Trotz ___ Verspätung erreichten wir den Anschluss.", a: "der", o: ["die", "den", "dem"], x: "trotz + Genitiv, feminine → der." },
      { q: "___ der steigenden Kosten muss das Projekt neu geplant werden.", a: "Angesichts", o: ["Statt", "Innerhalb", "Trotz"], x: "In view of → angesichts." },
      { q: "___ eines Laptops bekam er nur einen Gutschein.", a: "Statt", o: ["Wegen", "Trotz", "Während"], x: "Instead of → statt." },
      { q: "Die Wohnung liegt etwas ___ der Stadt.", a: "außerhalb", o: ["während", "wegen", "statt"], x: "Outside of → außerhalb." },
      { q: "___ seiner Krankheit konnte er nicht an der Prüfung teilnehmen.", a: "Aufgrund", o: ["Trotz", "Statt", "Während"], x: "Because of (formal) → aufgrund." },
    ],
  },
  {
    id: "n-deklination",
    title: "n-Deklination",
    en: "Weak masculine nouns",
    level: "B2",
    rules: [
      "Masculine nouns ending in -e (der Kunde, Kollege, Junge, Experte) and many foreign words in -ent, -ant, -ist, -at, -oge (Student, Praktikant, Journalist, Soldat, Biologe).",
      "Also: der Herr (den Herrn), der Mensch, der Nachbar, der Bauer, der Bär.",
      "They take -(e)n in every case except the nominative singular. der Name → des Namens.",
    ],
    examples: ["Ich helfe dem Kunden.", "Kennst du den Herrn dort?", "das Büro des Praktikanten"],
    items: [
      { q: "Ich habe gestern mit unserem neuen ___ gesprochen. (Kollege)", a: "Kollegen", o: ["Kollege", "Kollegem", "Kolleges"], x: "Dative → Kollegen." },
      { q: "Kennst du den ___ dort am Fenster? (Herr)", a: "Herrn", o: ["Herr", "Herrs", "Herre"], x: "Singular accusative → Herrn (plural is Herren)." },
      { q: "Die Verkäuferin berät gerade einen ___. (Kunde)", a: "Kunden", o: ["Kunde", "Kundes", "Kunder"], x: "Accusative → Kunden." },
      { q: "Das ist das Büro des ___. (Praktikant)", a: "Praktikanten", o: ["Praktikants", "Praktikant", "Praktikantes"], x: "Genitive → Praktikanten (no -s)." },
      { q: "Wir haben dem ___ einen offenen Brief geschrieben. (Präsident)", a: "Präsidenten", o: ["Präsident", "Präsidents", "Präsidente"], x: "Dative → Präsidenten." },
      { q: "Wie ist die Adresse Ihres ___? (Nachbar)", a: "Nachbarn", o: ["Nachbars", "Nachbar", "Nachbares"], x: "Genitive → Nachbarn." },
      { q: "Ich kenne nur den ___ des Autors. (Name)", a: "Namen", o: ["Name", "Names", "Namens"], x: "Accusative → Namen (genitive would be Namens)." },
      { q: "Die Ärztin untersucht den ___. (Patient)", a: "Patienten", o: ["Patient", "Patients", "Patiente"], x: "Accusative → Patienten." },
      { q: "Das ist die Meinung eines ___. (Experte)", a: "Experten", o: ["Experte", "Expertes", "Experts"], x: "Genitive → Experten." },
      { q: "Der Lehrer gibt dem ___ ein Buch. (Junge)", a: "Jungen", o: ["Junge", "Junges", "Jung"], x: "Dative → Jungen." },
    ],
  },
  {
    id: "konjunktiv-2-vergangenheit",
    title: "Konjunktiv II (Vergangenheit)",
    en: "Unreal past and regrets",
    level: "B2",
    rules: [
      "hätte / wäre + Partizip II: Wenn ich das gewusst hätte, wäre ich gekommen.",
      "With modal verbs: hätte + infinitive + modal infinitive: Ich hätte früher kommen sollen.",
      "Typical uses: regrets, reproaches (Du hättest anrufen können!), almost-events (Fast hätte ich …).",
    ],
    examples: ["Wenn der Zug pünktlich gewesen wäre, hätte ich den Termin geschafft.", "Du hättest mich anrufen sollen!"],
    items: [
      { q: "Wenn ich das gewusst ___, hätte ich dir geholfen.", a: "hätte", o: ["wäre", "würde", "habe"], x: "wissen forms the perfect with haben → hätte gewusst." },
      { q: "Wenn der Zug pünktlich gewesen wäre, ___ ich den Termin nicht verpasst.", a: "hätte", o: ["wäre", "würde", "habe"], x: "verpassen → haben → hätte verpasst." },
      { q: "Wenn wir früher losgefahren ___, wären wir rechtzeitig angekommen.", a: "wären", o: ["hätten", "würden", "sind"], x: "losfahren → sein → wären losgefahren." },
      { q: "Du ___ mich wenigstens anrufen können!", a: "hättest", o: ["hattest", "würdest", "wärst"], x: "Reproach → hättest … können." },
      { q: "Ich hätte das Angebot annehmen ___.", a: "sollen", o: ["gesollt", "sollte", "zu sollen"], x: "Double infinitive: annehmen sollen." },
      { q: "Fast ___ ich den letzten Bus verpasst.", a: "hätte", o: ["habe", "wäre", "würde"], x: "Almost happened → fast hätte ich …" },
      { q: "Ohne deine Hilfe ___ ich die Prüfung nicht bestanden.", a: "hätte", o: ["habe", "wäre", "würde"], x: "Unreal past → hätte bestanden." },
      { q: "Wenn sie mehr gelernt hätte, ___ sie nicht durchgefallen.", a: "wäre", o: ["hätte", "würde", "ist"], x: "durchfallen → sein → wäre durchgefallen." },
      { q: "Er tut so, als ob er nichts davon gewusst ___.", a: "hätte", o: ["hatte", "wäre", "würde"], x: "als ob + Konjunktiv II past → hätte gewusst." },
      { q: "Hättest du mir doch früher Bescheid ___ (geben)!", a: "gegeben", x: "Partizip II of geben: gegeben." },
    ],
  },
  {
    id: "vermutung",
    title: "Futur I & II, Vermutungen",
    en: "Future and assumptions",
    level: "B2",
    rules: [
      "Futur I (werden + infinitive): plans, promises, and assumptions about now — Er wird wohl krank sein.",
      "Futur II (werden + Partizip II + haben/sein): assumptions about the past — Er wird den Zug verpasst haben.",
      "Modal verbs of probability: muss (almost certain) › dürfte (probable) › könnte (possible).",
    ],
    examples: ["Sie wird wohl schon zu Hause sein.", "Er wird den Termin vergessen haben.", "Das Paket dürfte morgen ankommen."],
    items: [
      { q: "Paul ist heute nicht da. Er ___ wohl krank sein.", a: "wird", o: ["würde", "ist", "hat"], x: "Assumption about the present → wird wohl …" },
      { q: "Sie ist schon weg. Sie wird den früheren Zug genommen ___.", a: "haben", o: ["sein", "werden", "hat"], x: "Futur II with nehmen → haben." },
      { q: "Bis Freitag werde ich die Arbeit beendet ___.", a: "haben", o: ["sein", "werden", "worden"], x: "Completed by a point in the future → Futur II with haben." },
      { q: "Er antwortet nicht. Er wird schon nach Hause gegangen ___.", a: "sein", o: ["haben", "werden", "ist"], x: "gehen → sein → gegangen sein." },
      { q: "In ihrer Wohnung brennt Licht – sie ___ zu Hause sein. (I'm almost certain.)", a: "muss", o: ["darf", "soll", "will"], x: "Strong certainty → muss." },
      { q: "Das Paket ___ morgen ankommen. (= probably)", a: "dürfte", o: ["darf", "durfte", "dürfen"], x: "Probability → dürfte (Konjunktiv II)." },
      { q: "Ich verspreche dir, ich ___ dich morgen anrufen.", a: "werde", o: ["würde", "wurde", "wird"], x: "Promise → werde + infinitive." },
      { q: "Wo ist mein Schlüssel? – Du ___ ihn im Büro vergessen haben.", a: "wirst", o: ["wärst", "hast", "bist"], x: "Assumption about the past → Futur II: wirst … vergessen haben." },
      { q: "Nächstes Jahr ___ die Preise wahrscheinlich weiter steigen.", a: "werden", o: ["würden", "wurden", "sind"], x: "Future → werden." },
    ],
  },
  {
    id: "konjunktiv-1",
    title: "Konjunktiv I – indirekte Rede",
    en: "Reported speech",
    level: "C1",
    rules: [
      "Formal reported speech (news, reports, essays) uses Konjunktiv I: er sei, er habe, er komme, er könne, er werde.",
      "If Konjunktiv I looks like the indicative (mostly plural: sie haben), use Konjunktiv II (sie hätten) or würde.",
      "Past: er habe gemacht / er sei gekommen. Future: er werde kommen. Orders: er solle … Questions: ob / W-word.",
    ],
    examples: ["Der Minister sagte, er sei zufrieden.", "Die Zeugen berichteten, sie hätten nichts gesehen.", "Sie fragte, ob ich Zeit habe."],
    items: [
      { q: "Er sagt: „Ich bin zufrieden.“ → Er sagt, er ___ zufrieden.", a: "sei", x: "Konjunktiv I of sein: er sei." },
      { q: "Sie erklärte, sie ___ (haben) keine Zeit.", a: "habe", x: "Konjunktiv I of haben, 3rd person singular: habe." },
      { q: "Die Firma teilte mit, man ___ (müssen) die Preise erhöhen.", a: "müsse", x: "Konjunktiv I of müssen: müsse." },
      { q: "Er behauptet, er ___ das Geld schon überwiesen.", a: "habe", x: "Past in Konjunktiv I: habe + Partizip II." },
      { q: "Die Zeugen berichteten, sie ___ nichts gesehen.", a: "hätten", o: ["haben", "habe", "hatten"], x: "sie haben = indicative form → switch to Konjunktiv II: hätten." },
      { q: "Laut Polizei ___ (sein) der Fahrer viel zu schnell gefahren.", a: "sei", x: "fahren → sein → sei gefahren." },
      { q: "Die Ärztin sagte, ich ___ mehr schlafen.", a: "solle", o: ["soll", "sollen", "gesollt"], x: "Reported advice/order → solle (Konjunktiv I)." },
      { q: "Er fragte, ___ ich ihm helfen könne.", a: "ob", o: ["dass", "wenn", "was"], x: "Reported yes/no question → ob." },
      { q: "Die Regierung kündigte an, sie ___ (werden) das Gesetz bald ändern.", a: "werde", x: "Reported future → werde + infinitive." },
      { q: "Sie meinte, das Wetter ___ (werden) morgen besser.", a: "werde", x: "Konjunktiv I of werden: werde." },
    ],
  },
  {
    id: "partizipien",
    title: "Partizipialattribute",
    en: "Participles as adjectives",
    level: "C1",
    rules: [
      "Partizip I (infinitive + d) = active, happening at the same time: die steigenden Preise (= die Preise, die steigen).",
      "Partizip II = passive or completed: das reparierte Auto (= das Auto, das repariert wurde).",
      "zu + Partizip I = something that must/can be done: die zu lösende Aufgabe.",
      "Participles take normal adjective endings and can be extended: das von der Stadt geplante Projekt.",
    ],
    examples: ["die seit Jahren steigenden Mieten", "der gestern veröffentlichte Bericht", "die bis Freitag zu erledigenden Aufgaben"],
    items: [
      { q: "Die Preise steigen. → die ___ Preise", a: "steigenden", o: ["steigende", "steigendem", "steigender"], x: "Partizip I + plural ending after die → steigenden." },
      { q: "Das Auto wurde repariert. → das ___ Auto", a: "reparierte", o: ["reparierende", "reparierten", "reparierendes"], x: "Passive/completed → Partizip II, -e after das." },
      { q: "der Zug, der gerade ankommt → der gerade ___ Zug", a: "ankommende", o: ["angekommene", "ankommenden", "ankommender"], x: "Happening now → Partizip I: ankommende." },
      { q: "die Aufgaben, die gelöst werden müssen → die zu ___ Aufgaben", a: "lösenden", o: ["gelösten", "lösende", "lösen"], x: "zu + Partizip I, plural after die → lösenden." },
      { q: "das Projekt, das von der Stadt geplant wurde → das von der Stadt ___ Projekt", a: "geplante", o: ["planende", "geplanten", "geplantes"], x: "Passive → Partizip II: geplante." },
      { q: "Die ___ Kinder spielten im Garten. (lachen)", a: "lachenden", o: ["gelachten", "lachende", "lachend"], x: "Active, same time → Partizip I, plural → lachenden." },
      { q: "Wir suchen eine ___ Wohnung in Zentrumsnähe. (möblieren)", a: "möblierte", o: ["möblierende", "möblierten", "möbliert"], x: "Passive state → Partizip II, accusative feminine after eine → -e." },
      { q: "Bitte beachten Sie die unten ___ Hinweise. (aufführen)", a: "aufgeführten", o: ["aufführenden", "aufgeführte", "aufzuführende"], x: "The notes listed below → Partizip II, plural → -en." },
      { q: "Das ist ein nicht zu ___ Risiko. (unterschätzen)", a: "unterschätzendes", o: ["unterschätzende", "unterschätzenden", "unterschätzt"], x: "zu + Partizip I; neuter after ein → -es." },
      { q: "die im letzten Jahr ___ Studie (veröffentlichen)", a: "veröffentlichte", o: ["veröffentlichende", "veröffentlichten", "veröffentlicht"], x: "Completed/passive → Partizip II; die + feminine singular → -e." },
    ],
  },
  {
    id: "nominalisierung",
    title: "Nominalisierung",
    en: "Turning clauses into noun phrases",
    level: "C1",
    rules: [
      "Formal C1 writing prefers noun phrases: weil … → wegen + Genitiv; obwohl … → trotz; nachdem … → nach + Dativ; bevor … → vor; während … → während; wenn/falls … → bei; um … zu → zu/zum/zur.",
      "The subject usually becomes a possessive or a genitive: nachdem er angekommen war → nach seiner Ankunft.",
      "Learn the noun forms: ankommen → die Ankunft, verbessern → die Verbesserung, senken → die Senkung.",
    ],
    examples: ["weil es stark regnete → wegen des starken Regens", "um die Umwelt zu schützen → zum Schutz der Umwelt", "wenn man das Gerät reinigt → bei der Reinigung des Geräts"],
    items: [
      { q: "Nachdem er angekommen war, rief er an. → ___ rief er an.", a: "Nach seiner Ankunft", o: ["Vor seiner Ankunft", "Bei seinem Ankommen war", "Seit seiner Ankunft"], x: "nachdem → nach + Dativ; ankommen → die Ankunft." },
      { q: "Weil es stark regnete, fiel das Fest aus. → ___ fiel das Fest aus.", a: "Wegen des starken Regens", o: ["Trotz des starken Regens", "Während des starken Regens", "Wegen den starken Regen"], x: "weil → wegen + Genitiv." },
      { q: "Obwohl er sich sehr bemühte, scheiterte er. → ___ scheiterte er.", a: "Trotz seiner großen Bemühungen", o: ["Wegen seiner großen Bemühungen", "Durch seine großen Bemühungen", "Ohne seine großen Bemühungen"], x: "obwohl → trotz + Genitiv." },
      { q: "Wenn man das Gerät reinigt, muss man den Stecker ziehen. → ___ muss man den Stecker ziehen.", a: "Bei der Reinigung des Geräts", o: ["Nach der Reinigung des Geräts", "Für die Reinigung vom Gerät", "Seit der Reinigung des Geräts"], x: "wenn (in general) → bei + Dativ." },
      { q: "Um die Umwelt zu schützen, … → ___ …", a: "Zum Schutz der Umwelt", o: ["Trotz des Umweltschutzes", "Nach dem Schutz der Umwelt", "Wegen der Umwelt"], x: "um … zu → zum/zur + noun." },
      { q: "Bevor das Studium beginnt, … → ___ …", a: "Vor Beginn des Studiums", o: ["Nach Beginn des Studiums", "Seit Beginn des Studiums", "Während Beginn des Studiums"], x: "bevor → vor + Dativ." },
      { q: "Falls Sie Fragen haben, … → ___ …", a: "Bei Fragen", o: ["Wegen Fragen", "Trotz Fragen", "Nach Fragen"], x: "falls/wenn → bei." },
      { q: "Die Firma hat ihre Produkte verbessert. → die ___ der Produkte", a: "Verbesserung", x: "verbessern → die Verbesserung." },
      { q: "Die Kosten wurden gesenkt. → die ___ der Kosten", a: "Senkung", x: "senken → die Senkung." },
      { q: "Man hat neue Regeln eingeführt. → die ___ neuer Regeln", a: "Einführung", x: "einführen → die Einführung." },
    ],
  },
  {
    id: "passiversatz",
    title: "Passiversatz",
    en: "Alternatives to the passive",
    level: "C1",
    rules: [
      "sein + zu + infinitive = must or can be done: Die Rechnung ist bis Freitag zu bezahlen.",
      "sich lassen + infinitive = can be done: Das Problem lässt sich lösen.",
      "Adjectives in -bar / -lich = can be done: machbar, lesbar, erklärlich.",
    ],
    examples: ["Der Antrag ist bis Juni einzureichen.", "Das lässt sich nicht ändern.", "Das Ziel ist machbar."],
    items: [
      { q: "Das Problem kann gelöst werden. → Das Problem ___ sich lösen.", a: "lässt", o: ["ist", "wird", "kann"], x: "können + Passiv → sich lassen." },
      { q: "Die Rechnung muss bis Freitag bezahlt werden. → Die Rechnung ist bis Freitag zu ___.", a: "bezahlen", o: ["bezahlt", "bezahlend", "bezahlte"], x: "sein + zu + infinitive." },
      { q: "Das kann man nicht ändern. → Das ist nicht ___.", a: "zu ändern", alt: ["änderbar"], x: "sein + zu + infinitive (or -bar)." },
      { q: "Seine Handschrift kann man kaum lesen. → Seine Handschrift ist kaum ___.", a: "lesbar", alt: ["leserlich", "zu lesen"], x: "-bar adjective: lesbar (or leserlich)." },
      { q: "Der Text lässt sich leicht übersetzen. = Der Text kann leicht übersetzt ___.", a: "werden", o: ["worden", "sein", "lassen"], x: "kann + Partizip II + werden." },
      { q: "Diese Frage ist nicht zu beantworten. = Diese Frage ___ nicht beantwortet werden.", a: "kann", o: ["will", "darf", "wird"], x: "Here sein + zu means ‘cannot be’ → kann nicht." },
      { q: "Die Ergebnisse lassen sich nicht direkt ___. (vergleichen)", a: "vergleichen", x: "sich lassen + plain infinitive." },
      { q: "Der Antrag ist bis zum 30. Juni ___. (einreichen)", a: "einzureichen", x: "Separable verb: ein-zu-reichen." },
      { q: "Mit diesem Budget ist das Projekt nicht ___. (machen)", a: "machbar", o: ["machlich", "gemacht", "zu machbar"], x: "-bar: machbar = can be done." },
    ],
  },
];

export const TOPICS: Topic[] = [...GRAMMAR_TOPICS, ...FEHLER_TOPICS];

export const TOPIC_BY_ID: Record<string, Topic> = Object.fromEntries(TOPICS.map((t) => [t.id, t]));

export function itemId(topic: string, i: number) {
  return `${topic}#${i}`;
}


/** Is `given` an accepted answer for a grammar item? */
export function grammarOk(item: GItem, given: string, norm: (s: string) => string): boolean {
  const answers = [item.a, ...(item.alt ?? [])];
  if (item.cs) return answers.map((a) => a.trim()).includes(given.trim().replace(/\s+/g, " "));
  return answers.map(norm).includes(norm(given));
}
