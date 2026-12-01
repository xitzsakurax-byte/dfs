// Core vocabulary, part 1: daily life, food and cooking, shopping and clothes.
// One line per word: German | English | example. "# B1" etc. sets the level of the lines below.

import type { DeckSrc } from "./words-src";

export const CORE_SRC_1: DeckSrc[] = [
  {
    id: "alltag",
    group: "core",
    title: "Daily life",
    de: "Alltag & Tagesablauf",
    blurb: "Routines, chores and the small words of an ordinary day.",
    typing: true,
    src: `
# B1
der Alltag | everyday life | Im Alltag spreche ich fast nur Deutsch.
der Tagesablauf, ¨-e | daily routine | Mein Tagesablauf ist ziemlich regelmäßig.
aufwachen | to wake up | Am Wochenende wache ich erst um neun auf.
aufstehen | to get up | Ich stehe jeden Morgen um sechs Uhr auf.
sich anziehen | to get dressed | Die Kinder ziehen sich allein an.
sich ausziehen | to get undressed | Er zieht sich aus und geht unter die Dusche.
sich umziehen | to get changed | Nach der Arbeit ziehe ich mich schnell um.
sich waschen | to wash (oneself) | Sie wäscht sich mit kaltem Wasser.
sich duschen | to take a shower | Ich dusche mich lieber am Abend.
sich die Zähne putzen | to brush one's teeth | Vergiss nicht, dir die Zähne zu putzen!
sich kämmen | to comb one's hair | Er kämmt sich vor dem Spiegel.
sich schminken | to put on make-up | Sie schminkt sich nur selten.
frühstücken | to have breakfast | Wir frühstücken meistens zusammen.
das Frühstück, -e | breakfast | Das Frühstück ist im Preis enthalten.
das Mittagessen, - | lunch | Zum Mittagessen gibt es heute Suppe.
das Abendessen, - | dinner | Das Abendessen ist um sieben fertig.
der Haushalt, -e | household, housework | Im Haushalt hilft jeder mit.
aufräumen | to tidy up | Räum bitte dein Zimmer auf!
putzen | to clean | Am Samstag putzen wir die ganze Wohnung.
staubsaugen | to vacuum | Er saugt jeden zweiten Tag Staub.
abwaschen | to do the dishes | Wer wäscht heute ab?
die Wäsche | laundry | Die Wäsche hängt noch draußen.
waschen | to wash | Ich wasche die Handtücher bei sechzig Grad.
bügeln | to iron | Hemden bügle ich am Sonntagabend.
der Müll | rubbish, trash | Kannst du bitte den Müll rausbringen?
der Mülleimer, - | bin | Der Mülleimer ist schon wieder voll.
einkaufen gehen | to go shopping | Nach der Arbeit gehe ich noch einkaufen.
die Einkaufsliste, -n | shopping list | Ich habe die Einkaufsliste zu Hause vergessen.
kochen | to cook | Mein Mann kocht besser als ich.
sich ausruhen | to rest | Nach dem Sport ruhe ich mich kurz aus.
sich beeilen | to hurry | Wir müssen uns beeilen, der Bus kommt gleich.
pünktlich | on time | Der Zug war ausnahmsweise pünktlich.
die Verspätung, -en | delay | Entschuldigung für die Verspätung!
verschlafen | to oversleep | Heute habe ich leider verschlafen.
der Wecker, - | alarm clock | Mein Wecker klingelt um halb sieben.
klingeln | to ring | Es hat an der Tür geklingelt.
der Termin, -e | appointment | Ich habe morgen einen Termin beim Zahnarzt.
der Feierabend, -e | end of the working day | Endlich Feierabend!
das Wochenende, -n | weekend | Was machst du am Wochenende?
der Urlaubstag, -e | day off | Ich nehme mir am Freitag einen Urlaubstag.
die Gewohnheit, -en | habit | Früh aufstehen ist eine gute Gewohnheit.
normalerweise | normally | Normalerweise fahre ich mit dem Fahrrad.
meistens | mostly | Meistens esse ich in der Kantine.
manchmal | sometimes | Manchmal bin ich abends zu müde zum Kochen.
selten | rarely | Wir gehen selten ins Kino.
nie | never | Er kommt nie zu spät.
immer | always | Sie ist immer gut gelaunt.
oft | often | Wie oft treibst du Sport?
regelmäßig | regularly | Ich gehe regelmäßig schwimmen.
die Pause, -n | break | Lass uns eine kurze Pause machen.
müde | tired | Nach der langen Reise war ich sehr müde.
wach | awake | Bist du schon wach?
schlafen gehen | to go to bed | Die Kinder gehen um acht schlafen.
einschlafen | to fall asleep | Ich kann bei Lärm nicht einschlafen.
das Bett, -en | bed | Das Bett ist frisch bezogen.
der Schlüssel, - | key | Hast du den Schlüssel eingesteckt?
der Geldbeutel, - | wallet, purse | Mein Geldbeutel liegt auf dem Tisch.
das Handtuch, ¨-er | towel | Hier ist ein frisches Handtuch für dich.
die Seife, -n | soap | Die Seife riecht nach Lavendel.
die Zahnbürste, -n | toothbrush | Ich brauche eine neue Zahnbürste.
der Spiegel, - | mirror | Im Bad hängt ein großer Spiegel.
gießen | to water (plants) | Wer gießt die Blumen, wenn wir weg sind?
füttern | to feed | Die Katze muss zweimal am Tag gefüttert werden.
abholen | to pick up | Ich hole die Kinder um vier von der Schule ab.
bringen | to bring, to take | Kannst du mich zum Bahnhof bringen?
erledigen | to get done | Ich muss heute noch einiges erledigen.
vergessen | to forget | Ich habe meinen Regenschirm vergessen.
sich erinnern (an + A) | to remember | Erinnerst du dich an unseren ersten Urlaub?
# B2
die Routine, -n | routine | Eine feste Routine hilft mir beim Lernen.
der Rhythmus, Rhythmen | rhythm | Schichtarbeit bringt den Rhythmus durcheinander.
der Frühaufsteher, - | early riser | Als Frühaufsteher nutze ich die ruhigen Morgenstunden.
der Morgenmuffel, - | someone grumpy in the morning | Vor dem ersten Kaffee bin ich ein echter Morgenmuffel.
die Hausarbeit, -en | housework | Die Hausarbeit teilen wir uns gerecht auf.
der Putzplan, ¨-e | cleaning rota | In unserer WG gibt es einen Putzplan.
die Ordnung | order, tidiness | Ordnung ist mir sehr wichtig.
unordentlich | untidy | Sein Schreibtisch ist ziemlich unordentlich.
der Kram | stuff, junk | Wohin mit dem ganzen Kram?
ausmisten | to declutter | Im Frühling misten wir den Keller aus.
verlegen | to misplace | Ich habe meine Brille schon wieder verlegt.
der Zeitdruck | time pressure | Unter Zeitdruck mache ich mehr Fehler.
gestresst | stressed | In der Prüfungszeit sind alle gestresst.
sich etwas vornehmen | to plan, to resolve to do sth. | Für morgen habe ich mir viel vorgenommen.
verschieben | to postpone | Wir müssen das Treffen auf nächste Woche verschieben.
absagen | to cancel | Leider muss ich unseren Termin absagen.
der Pendler, - | commuter | Viele Pendler fahren täglich über eine Stunde.
pendeln | to commute | Sie pendelt jeden Tag zwischen Köln und Bonn.
die Mittagspause, -n | lunch break | In der Mittagspause gehe ich gern spazieren.
die Erledigung, -en | errand | Am Samstag mache ich alle Erledigungen.
die Nachbarschaft, -en | neighbourhood | In unserer Nachbarschaft hilft man sich gegenseitig.
die Kinderbetreuung | childcare | Ohne Kinderbetreuung könnte ich nicht Vollzeit arbeiten.
der Haushaltsplan, ¨-e | household budget | Ein Haushaltsplan hilft beim Sparen.
die Nebenkosten (Pl.) | additional costs, utilities | Die Nebenkosten sind dieses Jahr gestiegen.
lüften | to air (a room) | Morgens lüfte ich alle Zimmer gründlich.
ausschlafen | to sleep in | Am Sonntag schlafe ich endlich mal aus.
das Nickerchen, - | nap | Nach dem Mittagessen mache ich ein kurzes Nickerchen.
die Schlaflosigkeit | insomnia | Stress führt bei vielen zu Schlaflosigkeit.
sich gewöhnen (an + A) | to get used to | Ich habe mich an das frühe Aufstehen gewöhnt.
die Gelassenheit | composure, calm | Mit Gelassenheit geht alles leichter.
die Selbstorganisation | self-organisation | Im Homeoffice ist Selbstorganisation entscheidend.
Prioritäten setzen | to set priorities | Wer viel zu tun hat, muss Prioritäten setzen.
zwischendurch | in between, now and then | Zwischendurch trinke ich ein Glas Wasser.
tagsüber | during the day | Tagsüber ist niemand zu Hause.
rechtzeitig | in good time | Bitte melden Sie sich rechtzeitig an.
# C1
der Trott | rut, humdrum routine | Im Urlaub komme ich endlich aus dem Trott heraus.
die Alltagsbewältigung | coping with everyday life | Die Alltagsbewältigung fällt vielen Senioren schwer.
das Zeitmanagement | time management | Gutes Zeitmanagement reduziert Stress erheblich.
die Prokrastination | procrastination | Prokrastination ist oft ein Zeichen von Überforderung.
aufschieben | to put off | Unangenehme Aufgaben schiebe ich gern auf.
die Vereinbarkeit | compatibility, balance | Die Vereinbarkeit von Familie und Beruf bleibt schwierig.
die Doppelbelastung, -en | double burden | Viele Mütter leiden unter der Doppelbelastung.
die Hektik | rush, hectic pace | In der Hektik habe ich den Schlüssel vergessen.
der Leerlauf | idle time | Zwischen den Terminen gibt es viel Leerlauf.
entschleunigen | to slow down (life) | Am Wochenende versuche ich bewusst zu entschleunigen.
die Achtsamkeit | mindfulness | Achtsamkeit hilft, im Moment zu leben.
der Spagat | balancing act | Der Spagat zwischen Job und Kindern ist anstrengend.
eingespielt | well-practised, smooth | Nach einigen Wochen waren wir ein eingespieltes Team.
der Haushaltsgegenstand, ¨-e | household item | Viele Haushaltsgegenstände lassen sich reparieren.
die Instandhaltung | upkeep, maintenance | Die Instandhaltung des Hauses kostet viel Zeit.
sich durchringen (zu + D) | to bring oneself to | Endlich habe ich mich zum Aufräumen durchgerungen.
schleifen lassen | to let slide | In stressigen Wochen lasse ich den Haushalt schleifen.
die Eigenverantwortung | personal responsibility | Im Homeoffice ist viel Eigenverantwortung gefragt.
die Lebensführung | way of life, conduct of life | Eine gesunde Lebensführung beugt vielen Krankheiten vor.
der Tagesrhythmus | daily rhythm | Licht beeinflusst unseren Tagesrhythmus.
die Erholungsphase, -n | recovery phase | Nach intensiver Arbeit braucht man Erholungsphasen.
die Überforderung | being overwhelmed | Ständige Erreichbarkeit führt zur Überforderung.
die Selbstdisziplin | self-discipline | Ohne Selbstdisziplin lernt man keine Sprache.
mühsam | laborious, tedious | Das Sortieren der alten Papiere war mühsam.
beiläufig | casually, in passing | Er erwähnte beiläufig, dass er umzieht.
`,
  },
  {
    id: "essen",
    group: "core",
    title: "Food & cooking",
    de: "Essen & Trinken",
    blurb: "Groceries, cooking verbs, restaurants and talking about taste.",
    typing: true,
    src: `
# B1
das Lebensmittel, - | food item, grocery | Lebensmittel sind teurer geworden.
das Gericht, -e | dish | Mein Lieblingsgericht ist Gemüseeintopf.
die Speisekarte, -n | menu | Könnten wir bitte die Speisekarte haben?
die Vorspeise, -n | starter | Als Vorspeise nehme ich die Tomatensuppe.
die Hauptspeise, -n | main course | Die Hauptspeise kommt gleich.
die Nachspeise, -n | dessert | Zur Nachspeise gibt es Eis.
das Getränk, -e | drink | Was für Getränke haben Sie?
bestellen | to order | Wir möchten gern bestellen.
die Rechnung, -en | bill | Die Rechnung, bitte!
das Trinkgeld, -er | tip | In Deutschland gibt man etwa zehn Prozent Trinkgeld.
zahlen | to pay | Zahlen Sie zusammen oder getrennt?
der Hunger | hunger | Ich habe großen Hunger.
der Durst | thirst | Nach dem Sport habe ich immer Durst.
satt | full (after eating) | Danke, ich bin schon satt.
lecker | tasty | Der Kuchen ist wirklich lecker.
schmecken | to taste | Wie schmeckt dir die Suppe?
süß | sweet | Der Tee ist mir zu süß.
salzig | salty | Die Kartoffeln sind ein bisschen zu salzig.
sauer | sour | Die Zitrone ist sehr sauer.
bitter | bitter | Dunkle Schokolade schmeckt leicht bitter.
scharf | spicy, hot | Ich esse gern scharf.
frisch | fresh | Das Brot ist ganz frisch.
das Rezept, -e | recipe | Kannst du mir das Rezept geben?
die Zutat, -en | ingredient | Für den Kuchen braucht man nur wenige Zutaten.
schneiden | to cut | Schneide die Zwiebeln in kleine Stücke.
schälen | to peel | Zuerst schält man die Kartoffeln.
braten | to fry | Er brät die Eier in der Pfanne.
backen | to bake | Am Sonntag backen wir einen Apfelkuchen.
mischen | to mix | Mischen Sie Mehl und Zucker.
umrühren | to stir | Die Soße muss man ständig umrühren.
probieren | to taste, to try | Probier mal, ob genug Salz drin ist!
die Pfanne, -n | frying pan | Die Pfanne ist noch heiß.
der Topf, ¨-e | pot | Das Wasser im Topf kocht schon.
der Teller, - | plate | Stell die Teller bitte auf den Tisch.
die Schüssel, -n | bowl | Der Salat ist in der großen Schüssel.
das Besteck | cutlery | Das Besteck liegt in der Schublade.
die Gabel, -n | fork | Mir fehlt noch eine Gabel.
das Messer, - | knife | Das Messer ist sehr scharf.
der Löffel, - | spoon | Zur Suppe brauche ich einen Löffel.
die Tasse, -n | cup | Möchtest du eine Tasse Kaffee?
das Glas, ¨-er | glass, jar | Ein Glas Wasser, bitte.
die Flasche, -n | bottle | Wir haben noch zwei Flaschen Saft.
der Kühlschrank, ¨-e | fridge | Die Milch steht im Kühlschrank.
das Gemüse | vegetables | Ich esse jeden Tag viel Gemüse.
das Obst | fruit | Obst ist gesund.
der Apfel, ¨- | apple | Ein Apfel am Tag hält gesund.
die Banane, -n | banana | Die Bananen sind noch grün.
die Kartoffel, -n | potato | Zum Fisch gibt es Kartoffeln.
die Zwiebel, -n | onion | Beim Zwiebelschneiden muss ich weinen.
die Tomate, -n | tomato | Die Tomaten kommen aus unserem Garten.
die Gurke, -n | cucumber | Für den Salat brauche ich eine Gurke.
der Reis | rice | Zum Curry essen wir Reis.
die Nudel, -n | noodle, pasta | Kinder essen am liebsten Nudeln.
das Brot, -e | bread | Wir kaufen das Brot beim Bäcker.
das Brötchen, - | bread roll | Zum Frühstück gibt es frische Brötchen.
die Butter | butter | Ohne Butter schmeckt das Brot trocken.
der Käse | cheese | In der Schweiz gibt es viele Käsesorten.
die Wurst, ¨-e | sausage | Auf dem Markt kaufen wir Wurst und Käse.
das Fleisch | meat | Ich esse kein Fleisch.
das Hähnchen, - | chicken | Heute gibt es Hähnchen mit Reis.
der Fisch, -e | fish | Freitags essen wir oft Fisch.
das Ei, -er | egg | Möchtest du ein gekochtes Ei?
der Zucker | sugar | Ich trinke Kaffee ohne Zucker.
das Salz | salt | Gib mir bitte das Salz.
der Pfeffer | pepper | Noch etwas Pfeffer dazu, dann ist es perfekt.
das Mehl | flour | Für das Brot brauchen wir 500 Gramm Mehl.
das Öl, -e | oil | Brate das Gemüse in etwas Öl an.
der Saft, ¨-e | juice | Ein Glas Orangensaft, bitte.
der Kuchen, - | cake | Zum Geburtstag backt sie einen Kuchen.
die Mahlzeit, -en | meal | Drei Mahlzeiten am Tag sind genug.
vegetarisch | vegetarian | Gibt es auch ein vegetarisches Gericht?
vegan | vegan | Meine Schwester lebt vegan.
gesund | healthy | Gemüse ist gesund.
der Imbiss, -e | snack bar | Am Bahnhof gibt es einen Imbiss.
die Portion, -en | portion | Die Portionen hier sind riesig.
reservieren | to reserve | Ich möchte einen Tisch für vier Personen reservieren.
der Kellner, - / die Kellnerin, -nen | waiter / waitress | Der Kellner bringt die Getränke.
empfehlen | to recommend | Was können Sie uns empfehlen?
# B2
die Ernährung | diet, nutrition | Eine ausgewogene Ernährung ist wichtig.
sich ernähren | to eat, to feed oneself | Sie ernährt sich überwiegend vegetarisch.
ausgewogen | balanced | Achte auf eine ausgewogene Ernährung.
die Kalorie, -n | calorie | Dieses Getränk hat kaum Kalorien.
der Nährstoff, -e | nutrient | Gemüse enthält viele wichtige Nährstoffe.
das Vitamin, -e | vitamin | Zitrusfrüchte enthalten viel Vitamin C.
die Unverträglichkeit, -en | intolerance | Sie hat eine Laktoseunverträglichkeit.
die Allergie, -n | allergy | Er hat eine Allergie gegen Nüsse.
der Zusatzstoff, -e | additive | Fertiggerichte enthalten oft viele Zusatzstoffe.
das Fertiggericht, -e | ready meal | Fertiggerichte sind praktisch, aber selten gesund.
haltbar | durable, long-life | Die Milch ist bis Ende des Monats haltbar.
das Haltbarkeitsdatum, -daten | best-before date | Das Haltbarkeitsdatum ist schon abgelaufen.
verderben | to go bad | Im Sommer verdirbt Fleisch schnell.
die Lebensmittelverschwendung | food waste | Gegen Lebensmittelverschwendung kann jeder etwas tun.
regional | regional, local | Wir kaufen möglichst regionales Obst.
saisonal | seasonal | Saisonales Gemüse schmeckt besser.
der Bioladen, ¨- | organic shop | Im Bioladen ist vieles teurer.
die Zubereitung | preparation | Die Zubereitung dauert nur zwanzig Minuten.
zubereiten | to prepare (food) | Wie bereitet man dieses Gericht zu?
würzen | to season | Würze das Fleisch erst kurz vor dem Servieren.
das Gewürz, -e | spice | In diesem Curry stecken viele Gewürze.
anbraten | to sear, to brown | Das Fleisch kurz von beiden Seiten anbraten.
dünsten | to steam | Das Gemüse wird nur kurz gedünstet.
aufwärmen | to warm up | Die Reste kann man morgen aufwärmen.
die Reste (Pl.) | leftovers | Aus den Resten mache ich eine Suppe.
der Geschmack, ¨-e | taste, flavour | Über Geschmack lässt sich nicht streiten.
geschmacklos | tasteless | Die Tomaten aus dem Winter sind oft geschmacklos.
die Vorliebe, -n | preference, liking | Er hat eine Vorliebe für scharfes Essen.
verzichten (auf + A) | to do without | Ich verzichte abends auf Kohlenhydrate.
die Kantine, -n | canteen | Das Essen in der Kantine ist günstig.
die Lieferung, -en | delivery | Die Lieferung dauert etwa vierzig Minuten.
die Bewertung, -en | review, rating | Das Restaurant hat sehr gute Bewertungen.
das Lokal, -e | pub, restaurant | Wir treffen uns in unserem Stammlokal.
die Gastronomie | catering, hospitality | In der Gastronomie fehlen Fachkräfte.
der Feinschmecker, - | gourmet | Für Feinschmecker ist dieser Markt ein Paradies.
die Hausmannskost | home cooking | In der Kneipe gibt es gute Hausmannskost.
die Sorte, -n | type, variety | Welche Sorte Äpfel magst du am liebsten?
das Vollkornbrot, -e | wholemeal bread | Vollkornbrot hält länger satt.
eine Mahlzeit auslassen | to skip a meal | Wer Mahlzeiten auslässt, isst später oft mehr.
# C1
die Esskultur, -en | food culture | Die Esskultur in Italien ist sehr ausgeprägt.
der Genuss, ¨-e | enjoyment, pleasure | Essen ist für mich vor allem Genuss.
genießen | to enjoy | Wir genießen das Essen in Ruhe.
die Völlerei | gluttony | Weihnachten endet oft in Völlerei.
deftig | hearty | Im Winter mag ich deftige Gerichte.
bekömmlich | easy to digest | Das Essen war leicht und bekömmlich.
der Heißhunger | craving | Abends bekomme ich oft Heißhunger auf Süßes.
die Nahrungsmittelindustrie | food industry | Die Nahrungsmittelindustrie steht in der Kritik.
die Massentierhaltung | factory farming | Viele lehnen Massentierhaltung ab.
die Kennzeichnung, -en | labelling | Die Kennzeichnung von Allergenen ist Pflicht.
die Herkunft | origin | Die Herkunft des Fleisches muss angegeben werden.
nachhaltig | sustainable | Nachhaltig produzierte Lebensmittel sind gefragt.
der Verzehr | consumption (of food) | Der Verzehr von rohem Fleisch ist riskant.
verzehren | to consume | Das Produkt sollte innerhalb von drei Tagen verzehrt werden.
die Mangelernährung | malnutrition | In vielen Ländern ist Mangelernährung verbreitet.
das Übergewicht | excess weight, obesity | Übergewicht ist ein wachsendes Problem.
der Blutzuckerspiegel | blood sugar level | Zucker lässt den Blutzuckerspiegel schnell steigen.
der Zusatz, ¨-e | additive, addition | Das Brot ist ohne künstliche Zusätze.
die Gaumenfreude, -n | culinary delight | Das Menü war eine wahre Gaumenfreude.
verfeinern | to refine | Mit etwas Sahne lässt sich die Soße verfeinern.
abschmecken | to season to taste | Zum Schluss mit Salz und Pfeffer abschmecken.
die Konsistenz | consistency, texture | Der Teig sollte eine cremige Konsistenz haben.
das Aroma, Aromen | aroma, flavouring | Der Kaffee hat ein intensives Aroma.
die Tafel, -n | (formal) table; food bank | Die Tafel verteilt Lebensmittel an Bedürftige.
die Selbstversorgung | self-sufficiency | Mit dem Garten streben wir Selbstversorgung an.
`,
  },
  {
    id: "einkaufen",
    group: "core",
    title: "Shopping & clothes",
    de: "Einkaufen & Kleidung",
    blurb: "Shops, prices, sizes, returns and what to wear.",
    typing: true,
    src: `
# B1
das Geschäft, -e | shop | Die Geschäfte schließen um acht.
der Laden, ¨- | shop, store | Der kleine Laden an der Ecke hat alles.
der Supermarkt, ¨-e | supermarket | Ich gehe schnell in den Supermarkt.
der Markt, ¨-e | market | Auf dem Markt ist das Gemüse frischer.
die Bäckerei, -en | bakery | Die Bäckerei öffnet schon um sechs.
die Apotheke, -n | pharmacy | Die Apotheke hat heute Notdienst.
das Kaufhaus, ¨-er | department store | Im Kaufhaus gibt es fünf Etagen.
die Kasse, -n | checkout, till | Bitte zahlen Sie an der Kasse.
der Preis, -e | price | Die Preise sind stark gestiegen.
kosten | to cost | Was kostet das T-Shirt?
teuer | expensive | Das Hotel ist zu teuer für uns.
billig | cheap | Billige Produkte gehen oft schnell kaputt.
günstig | good value, reasonable | Im Angebot ist der Fernseher günstig.
das Angebot, -e | offer | Diese Woche sind Erdbeeren im Angebot.
der Rabatt, -e | discount | Für Studenten gibt es zehn Prozent Rabatt.
reduziert | reduced | Alle Jacken sind um die Hälfte reduziert.
das Sonderangebot, -e | special offer | Das ist ein echtes Sonderangebot!
bar zahlen | to pay cash | Kann ich auch bar zahlen?
die Karte, -n | card | Zahlen Sie mit Karte?
das Kleingeld | change, coins | Ich habe leider kein Kleingeld.
der Kassenbon, -s | receipt | Bewahren Sie den Kassenbon auf.
umtauschen | to exchange | Kann ich die Schuhe umtauschen?
zurückgeben | to return, to give back | Ich möchte diesen Pullover zurückgeben.
die Größe, -n | size | Welche Größe haben Sie?
anprobieren | to try on | Darf ich die Hose anprobieren?
die Umkleidekabine, -n | changing room | Die Umkleidekabinen sind dort hinten.
passen | to fit | Die Jacke passt mir perfekt.
stehen (+ D) | to suit | Die Farbe steht dir gut.
die Kleidung | clothes | Sie kauft Kleidung meistens online.
das Kleid, -er | dress | Sie trägt ein rotes Kleid.
der Rock, ¨-e | skirt | Der Rock ist zu kurz.
die Hose, -n | trousers | Ich brauche eine neue Hose.
das Hemd, -en | shirt | Er bügelt sein Hemd.
die Bluse, -n | blouse | Die Bluse ist aus Seide.
der Pullover, - | jumper, sweater | Zieh lieber einen Pullover an.
die Jacke, -n | jacket | Nimm eine Jacke mit, es wird kalt.
der Mantel, ¨- | coat | Im Winter trage ich einen dicken Mantel.
der Schuh, -e | shoe | Diese Schuhe sind bequem.
der Stiefel, - | boot | Im Schnee braucht man Stiefel.
die Mütze, -n | hat, cap | Ohne Mütze friere ich.
der Schal, -s | scarf | Der Schal ist ein Geschenk meiner Oma.
der Handschuh, -e | glove | Ich habe einen Handschuh verloren.
die Tasche, -n | bag; pocket | Das Handy ist in meiner Tasche.
tragen | to wear; to carry | Sie trägt gern Jeans.
bequem | comfortable | Die neuen Schuhe sind sehr bequem.
eng | tight | Die Hose ist mir zu eng.
weit | loose, wide | Der Pullover ist schön weit.
modern | modern, fashionable | Sie kleidet sich immer modern.
die Farbe, -n | colour | Welche Farbe gefällt dir besser?
das Muster, - | pattern | Das Hemd hat ein kariertes Muster.
die Öffnungszeiten (Pl.) | opening hours | Wie sind die Öffnungszeiten am Samstag?
geöffnet | open | Das Geschäft ist bis 20 Uhr geöffnet.
geschlossen | closed | Sonntags ist alles geschlossen.
der Kunde, -n / die Kundin, -nen | customer | Der Kunde ist König.
der Verkäufer, - / die Verkäuferin, -nen | sales assistant | Die Verkäuferin war sehr freundlich.
die Auswahl | choice, selection | Hier ist die Auswahl größer.
die Packung, -en | packet | Eine Packung Kaffee, bitte.
das Stück, -e | piece | Ich nehme zwei Stück Kuchen.
das Kilo, -s | kilo | Ein Kilo Äpfel kostet drei Euro.
liefern | to deliver | Das Paket wird morgen geliefert.
online bestellen | to order online | Ich bestelle Bücher meistens online.
das Paket, -e | parcel | Dein Paket liegt beim Nachbarn.
# B2
der Einzelhandel | retail trade | Der Einzelhandel leidet unter dem Onlinehandel.
der Onlinehandel | e-commerce | Der Onlinehandel wächst jedes Jahr.
die Filiale, -n | branch | Die Bank hat in unserer Stadt drei Filialen.
das Schnäppchen, - | bargain | Im Schlussverkauf habe ich ein Schnäppchen gemacht.
der Schlussverkauf, ¨-e | clearance sale | Im Schlussverkauf ist alles reduziert.
die Rücksendung, -en | return (of goods) | Die Rücksendung ist kostenlos.
die Reklamation, -en | complaint (about goods) | Ihre Reklamation wird bearbeitet.
reklamieren | to complain about | Ich möchte diesen defekten Toaster reklamieren.
die Garantie, -n | guarantee | Auf das Gerät gibt es zwei Jahre Garantie.
die Gewährleistung | (legal) warranty | Die gesetzliche Gewährleistung beträgt zwei Jahre.
der Umtausch | exchange | Reduzierte Ware ist vom Umtausch ausgeschlossen.
die Ware, -n | goods | Die Ware wird sorgfältig verpackt.
die Qualität, -en | quality | Gute Qualität hat ihren Preis.
hochwertig | high-quality | Die Möbel sind sehr hochwertig.
minderwertig | inferior | Der Stoff ist leider minderwertig.
die Marke, -n | brand | Markenkleidung ist oft überteuert.
überteuert | overpriced | Die Getränke im Kino sind völlig überteuert.
preiswert | good value | Das Restaurant ist preiswert und gut.
der Verbraucher, - | consumer | Verbraucher sollten Preise vergleichen.
vergleichen | to compare | Vor dem Kauf vergleiche ich die Angebote.
die Ratenzahlung, -en | payment by instalments | Man kann das Sofa auch in Ratenzahlung kaufen.
der Kassenzettel, - | receipt | Ohne Kassenzettel kein Umtausch.
der Fehlkauf, ¨-e | bad buy | Die teure Jacke war ein Fehlkauf.
der Konsum | consumption | Unser Konsum belastet die Umwelt.
der Second-Hand-Laden, ¨- | second-hand shop | Im Second-Hand-Laden findet man tolle Sachen.
die Mode | fashion | Mode interessiert mich nicht besonders.
schick | smart, chic | Du siehst heute aber schick aus!
lässig | casual | Im Büro ist die Kleidung eher lässig.
die Kleiderordnung, -en | dress code | Gibt es bei der Feier eine Kleiderordnung?
der Stoff, -e | fabric | Der Stoff fühlt sich weich an.
die Baumwolle | cotton | Das T-Shirt ist aus Bio-Baumwolle.
die Wolle | wool | Der Schal ist aus reiner Wolle.
abgetragen | worn out | Seine Schuhe sind völlig abgetragen.
der Lieferschein, -e | delivery note | Der Lieferschein liegt im Paket.
die Versandkosten (Pl.) | shipping costs | Ab fünfzig Euro entfallen die Versandkosten.
# C1
das Konsumverhalten | consumer behaviour | Die Krise hat das Konsumverhalten verändert.
der Impulskauf, ¨-e | impulse buy | Süßigkeiten an der Kasse verleiten zu Impulskäufen.
der Kaufrausch | shopping spree | Im Kaufrausch gab sie ihr ganzes Gehalt aus.
die Wegwerfgesellschaft | throwaway society | Wir leben in einer Wegwerfgesellschaft.
die Langlebigkeit | durability | Bei Elektrogeräten achte ich auf Langlebigkeit.
die geplante Obsoleszenz | planned obsolescence | Geplante Obsoleszenz ärgert viele Verbraucher.
der Fairtrade-Handel | fair trade | Fairtrade-Handel sichert faire Löhne.
die Lieferkette, -n | supply chain | Die Lieferketten sind seit der Pandemie instabil.
die Preisgestaltung | pricing | Die Preisgestaltung ist nicht transparent.
die Kaufkraft | purchasing power | Die Inflation mindert die Kaufkraft.
der Ladenhüter, - | shelf-warmer, poor seller | Das Modell wurde zum Ladenhüter.
feilschen | to haggle | Auf dem Basar wird gefeilscht.
der Fachhandel | specialist retail | Im Fachhandel wird man besser beraten.
die Beratung, -en | advice, consultation | Die Beratung im Geschäft war ausgezeichnet.
die Verkaufsfläche, -n | sales floor area | Die Verkaufsfläche wurde verdoppelt.
veröden | to become deserted | Ohne Geschäfte veröden die Innenstädte.
das Sortiment, -e | product range | Der Laden hat sein Sortiment erweitert.
die Kundenbindung | customer loyalty | Bonusprogramme dienen der Kundenbindung.
der Umsatz, ¨-e | turnover, sales | Der Umsatz ist im Dezember am höchsten.
die Stilsicherheit | sense of style | Sie kleidet sich mit großer Stilsicherheit.
unauffällig | inconspicuous | Für das Vorstellungsgespräch wählte er einen unauffälligen Anzug.
`,
  },
];
