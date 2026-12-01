// Core vocabulary, part 3: family and life events, free time, nature and weather, town and home.

import type { DeckSrc } from "./words-src";

export const CORE_SRC_3: DeckSrc[] = [
  {
    id: "familie",
    group: "core",
    title: "Family & life events",
    de: "Familie & Lebensereignisse",
    blurb: "Relatives, celebrations and the big moments of a life.",
    typing: true,
    src: `
# B1
die Familie, -n | family | Meine Familie wohnt in Hanoi.
die Eltern (Pl.) | parents | Meine Eltern sind beide Lehrer.
die Mutter, ¨- | mother | Meine Mutter kocht fantastisch.
der Vater, ¨- | father | Mein Vater arbeitet bei der Bahn.
das Kind, -er | child | Sie haben drei Kinder.
der Sohn, ¨-e | son | Ihr Sohn studiert in Leipzig.
die Tochter, ¨- | daughter | Unsere Tochter geht in die erste Klasse.
der Bruder, ¨- | brother | Mein Bruder ist zwei Jahre älter.
die Schwester, -n | sister | Ich habe eine jüngere Schwester.
die Geschwister (Pl.) | siblings | Hast du Geschwister?
die Großeltern (Pl.) | grandparents | Am Wochenende besuchen wir die Großeltern.
die Oma, -s | grandma | Meine Oma ist 85 Jahre alt.
der Opa, -s | grandpa | Mein Opa erzählt gern vom Krieg.
der Enkel, - | grandson | Er hat schon fünf Enkel.
die Enkelin, -nen | granddaughter | Die Enkelin besucht ihre Großmutter jeden Sonntag.
der Onkel, - | uncle | Mein Onkel lebt in Kanada.
die Tante, -n | aunt | Meine Tante hat mir ein Buch geschenkt.
der Cousin, -s | (male) cousin | Mein Cousin heiratet im Mai.
die Cousine, -n | (female) cousin | Meine Cousine wohnt bei uns um die Ecke.
der Neffe, -n | nephew | Mein Neffe ist sehr frech.
die Nichte, -n | niece | Meine Nichte hat Geburtstag.
verwandt | related | Wir sind nicht miteinander verwandt.
der/die Verwandte, -n | relative | Zur Hochzeit kamen alle Verwandten.
der Ehemann, ¨-er | husband | Ihr Ehemann ist Arzt.
die Ehefrau, -en | wife | Er stellt mir seine Ehefrau vor.
heiraten | to marry | Wir haben letztes Jahr geheiratet.
die Hochzeit, -en | wedding | Die Hochzeit war wunderschön.
verheiratet | married | Seit wann seid ihr verheiratet?
ledig | single, unmarried | Er ist noch ledig.
geschieden | divorced | Ihre Eltern sind geschieden.
sich trennen | to separate | Sie haben sich nach zehn Jahren getrennt.
die Scheidung, -en | divorce | Die Scheidung war schwer für die Kinder.
der Geburtstag, -e | birthday | Herzlichen Glückwunsch zum Geburtstag!
geboren | born | Ich bin 2009 in Hanoi geboren.
die Geburt, -en | birth | Wir gratulieren zur Geburt eurer Tochter!
das Baby, -s | baby | Das Baby schläft endlich.
aufwachsen | to grow up | Ich bin auf dem Land aufgewachsen.
erziehen | to bring up, to raise | Sie erzieht ihre Kinder allein.
die Erziehung | upbringing | Eine gute Erziehung ist wichtig.
die Kindheit | childhood | Ich hatte eine glückliche Kindheit.
die Jugend | youth | In meiner Jugend habe ich viel Sport gemacht.
erwachsen | grown-up, adult | Die Kinder sind jetzt erwachsen.
der/die Erwachsene, -n | adult | Erwachsene zahlen den vollen Preis.
alt | old | Wie alt bist du?
jung | young | Sie ist noch sehr jung.
sterben | to die | Mein Großvater ist letztes Jahr gestorben.
der Tod | death | Der Tod seiner Frau hat ihn tief getroffen.
die Beerdigung, -en | funeral | Zur Beerdigung kamen viele Menschen.
feiern | to celebrate | Wir feiern Weihnachten bei meinen Eltern.
das Fest, -e | celebration, festival | Das Fest dauerte bis Mitternacht.
die Feier, -n | party, celebration | Danke für die Einladung zur Feier!
einladen | to invite | Ich lade dich zum Essen ein.
die Einladung, -en | invitation | Vielen Dank für die Einladung!
gratulieren (+ D) | to congratulate | Wir gratulieren dir zum Abschluss!
das Geschenk, -e | present | Das Geschenk hat ihr sehr gefallen.
schenken | to give (as a present) | Was schenkst du deiner Mutter?
der Gast, ¨-e | guest | Wir haben heute Abend Gäste.
besuchen | to visit | Am Sonntag besuchen wir Oma.
der Besuch, -e | visit, visitors | Wir bekommen Besuch aus Italien.
der Freund, -e / die Freundin, -nen | friend; boyfriend/girlfriend | Das ist meine beste Freundin.
die Freundschaft, -en | friendship | Unsere Freundschaft besteht seit der Schulzeit.
# B2
die Großfamilie, -n | extended family | In einer Großfamilie ist immer etwas los.
die Kleinfamilie, -n | nuclear family | Die Kleinfamilie ist heute die Regel.
alleinerziehend | single (parent) | Alleinerziehende Eltern brauchen mehr Unterstützung.
die Patchworkfamilie, -n | blended family | In unserer Patchworkfamilie gibt es fünf Kinder.
der Stiefvater, ¨- | stepfather | Mein Stiefvater ist sehr nett.
die Schwiegermutter, ¨- | mother-in-law | Meine Schwiegermutter kommt zu Besuch.
die Schwiegereltern (Pl.) | parents-in-law | Wir verbringen Ostern bei den Schwiegereltern.
die Partnerschaft, -en | partnership | Eine Partnerschaft braucht Vertrauen.
die Beziehung, -en | relationship | Sie führen eine Fernbeziehung.
die Fernbeziehung, -en | long-distance relationship | Eine Fernbeziehung ist anstrengend.
sich verloben | to get engaged | Sie haben sich im Urlaub verlobt.
die Verlobung, -en | engagement | Zur Verlobung gab es ein kleines Fest.
die Ehe, -n | marriage | Ihre Ehe hält seit fünfzig Jahren.
das Jubiläum, Jubiläen | anniversary | Wir feiern unser zehnjähriges Jubiläum.
die Elternzeit | parental leave | Er nimmt ein Jahr Elternzeit.
das Kindergeld | child benefit | Das Kindergeld wird monatlich gezahlt.
die Kinderbetreuung | childcare | Ohne Kinderbetreuung kann sie nicht arbeiten.
der Kindergarten, ¨- | nursery school | Mein Sohn geht gern in den Kindergarten.
die Pubertät | puberty | In der Pubertät gibt es oft Streit.
der Generationenkonflikt, -e | generation gap | Zwischen Eltern und Kindern gibt es oft Generationenkonflikte.
der Zusammenhalt | cohesion, togetherness | Der Zusammenhalt in unserer Familie ist stark.
sich kümmern (um + A) | to look after | Wer kümmert sich um den Hund?
die Pflege | care | Die Pflege der Großmutter übernimmt meine Mutter.
pflegen | to care for, to nurse | Sie pflegt ihren kranken Vater.
das Erbe | inheritance | Das Erbe wurde unter den Kindern aufgeteilt.
erben | to inherit | Sie hat das Haus ihrer Tante geerbt.
das Vorbild, -er | role model | Mein Vater war immer mein Vorbild.
die Kindererziehung | raising children | Kindererziehung ist eine gemeinsame Aufgabe.
streng | strict | Meine Eltern waren sehr streng.
verwöhnen | to spoil | Großeltern verwöhnen ihre Enkel gern.
der Abschied, -e | farewell | Der Abschied fiel uns schwer.
sich verabschieden | to say goodbye | Ich muss mich jetzt leider verabschieden.
die Taufe, -n | christening, baptism | Zur Taufe kam die ganze Familie.
die Volljährigkeit | legal age, majority | Mit der Volljährigkeit darf man wählen.
volljährig | of age | Mit achtzehn ist man in Deutschland volljährig.
# C1
das Familienverhältnis, -se | family relationship | Er stammt aus schwierigen Familienverhältnissen.
die Geborgenheit | sense of security | Kinder brauchen Geborgenheit.
die Fürsorge | care, welfare | Die elterliche Fürsorge endet nicht mit achtzehn.
das Sorgerecht | custody | Nach der Scheidung teilen sie sich das Sorgerecht.
der Unterhalt | maintenance, alimony | Der Vater zahlt monatlich Unterhalt.
die Abstammung | descent, ancestry | Er ist italienischer Abstammung.
der Nachwuchs | offspring; young talent | Wir erwarten Nachwuchs!
die Vereinbarkeit von Familie und Beruf | work-life balance for parents | Die Vereinbarkeit von Familie und Beruf ist politisch umstritten.
die Rollenverteilung, -en | division of roles | Die klassische Rollenverteilung löst sich auf.
die Emanzipation | emancipation | Die Emanzipation der Frau ist noch nicht abgeschlossen.
der Lebensabschnitt, -e | stage of life | Die Rente ist ein neuer Lebensabschnitt.
die Lebensgemeinschaft, -en | cohabitation, partnership | Sie leben in einer nichtehelichen Lebensgemeinschaft.
das Mehrgenerationenhaus, ¨-er | multi-generation house | Im Mehrgenerationenhaus helfen Alt und Jung einander.
die Entfremdung | estrangement, alienation | Zwischen den Brüdern kam es zur Entfremdung.
sich entfremden | to become estranged | Mit den Jahren haben wir uns entfremdet.
die Versöhnung, -en | reconciliation | Nach Jahren kam es zur Versöhnung.
sich versöhnen | to make up, to reconcile | Die Schwestern haben sich endlich versöhnt.
der Zwist, -e | feud, discord | Ein alter Zwist trennte die Familien.
der/die Hinterbliebene, -n | surviving dependant | Die Hinterbliebenen erhalten eine Rente.
der Nachlass, ¨-e | estate (of a deceased) | Der Nachlass wird vom Gericht verwaltet.
die Patenschaft, -en | sponsorship, godparenthood | Sie übernahm die Patenschaft für ihre Nichte.
die Pflegefamilie, -n | foster family | Das Kind lebt in einer Pflegefamilie.
`,
  },
  {
    id: "freizeit",
    group: "core",
    title: "Free time & sport",
    de: "Freizeit & Sport",
    blurb: "Hobbies, sport, going out and culture in your free time.",
    typing: true,
    src: `
# B1
die Freizeit | free time | In meiner Freizeit lese ich viel.
das Hobby, -s | hobby | Fotografieren ist mein Hobby.
der Sport | sport | Ich mache dreimal pro Woche Sport.
Sport treiben | to do sport | Treibst du regelmäßig Sport?
schwimmen | to swim | Im Sommer schwimmen wir im See.
das Schwimmbad, ¨-er | swimming pool | Das Schwimmbad ist heute geschlossen.
joggen | to jog | Jeden Morgen joggt sie im Park.
Rad fahren | to cycle | Am Wochenende fahren wir Rad.
der Verein, -e | club | Er spielt Fußball in einem Verein.
das Mitglied, -er | member | Ich bin Mitglied im Tennisverein.
das Training | training | Das Training beginnt um sechs.
trainieren | to train | Sie trainiert für den Marathon.
die Mannschaft, -en | team | Unsere Mannschaft hat gewonnen.
das Spiel, -e | game, match | Das Spiel endete unentschieden.
gewinnen | to win | Wer hat gewonnen?
verlieren | to lose | Wir haben knapp verloren.
das Tor, -e | goal | Er hat zwei Tore geschossen.
der Fan, -s | fan | Die Fans feierten im Stadion.
das Stadion, Stadien | stadium | Das Stadion war ausverkauft.
das Fitnessstudio, -s | gym | Ich gehe zweimal pro Woche ins Fitnessstudio.
spazieren gehen | to go for a walk | Nach dem Essen gehen wir spazieren.
der Ausflug, ¨-e | trip, outing | Am Sonntag machen wir einen Ausflug.
das Kino, -s | cinema | Gehen wir heute ins Kino?
der Film, -e | film | Der Film war sehr spannend.
das Theater, - | theatre | Wir haben Karten fürs Theater.
das Konzert, -e | concert | Das Konzert war großartig.
das Museum, Museen | museum | Das Museum ist montags geschlossen.
die Ausstellung, -en | exhibition | Die Ausstellung zeigt Bilder von Klee.
die Eintrittskarte, -n | (entrance) ticket | Die Eintrittskarten sind schon ausverkauft.
der Eintritt | admission | Der Eintritt ist frei.
lesen | to read | Ich lese gern Krimis.
das Buch, ¨-er | book | Das Buch hat 400 Seiten.
malen | to paint | Meine Schwester malt sehr gut.
zeichnen | to draw | Er zeichnet Comics.
fotografieren | to take photos | Im Urlaub fotografiere ich viel.
singen | to sing | Sie singt im Chor.
tanzen | to dance | Wollen wir tanzen?
das Instrument, -e | instrument | Spielst du ein Instrument?
Gitarre spielen | to play the guitar | Er spielt seit zehn Jahren Gitarre.
die Musik | music | Welche Musik hörst du gern?
das Computerspiel, -e | computer game | Mein Bruder spielt zu viele Computerspiele.
sich treffen (mit + D) | to meet (with) | Ich treffe mich heute mit Freunden.
ausgehen | to go out | Am Freitag gehen wir aus.
die Kneipe, -n | pub | Wir treffen uns in der Kneipe.
die Party, -s | party | Kommst du zu meiner Party?
der Spaß | fun | Das Spiel macht viel Spaß.
sich interessieren (für + A) | to be interested (in) | Ich interessiere mich für Geschichte.
die Lust | desire, wish | Hast du Lust auf einen Spaziergang?
Lust haben | to feel like | Ich habe keine Lust zu kochen.
gemeinsam | together | Wir kochen gern gemeinsam.
die Gruppe, -n | group | Wir wandern in einer kleinen Gruppe.
der Kurs, -e | course | Ich mache einen Kochkurs.
sich anmelden (für + A) | to sign up (for) | Hast du dich schon für den Kurs angemeldet?
das Picknick, -s | picnic | Bei gutem Wetter machen wir ein Picknick.
grillen | to barbecue | Am Wochenende grillen wir im Garten.
zelten | to camp | Im Sommer zelten wir am See.
angeln | to fish | Mein Vater geht gern angeln.
# B2
der Leistungssport | competitive sport | Leistungssport ist sehr zeitintensiv.
der Breitensport | recreational sport | Der Verein fördert den Breitensport.
der Wettkampf, ¨-e | competition | Sie hat an vielen Wettkämpfen teilgenommen.
die Meisterschaft, -en | championship | Die Mannschaft gewann die Meisterschaft.
der Schiedsrichter, - | referee | Der Schiedsrichter pfiff ab.
das Ergebnis, -se | result | Das Ergebnis war eine Überraschung.
unentschieden | draw | Das Spiel endete unentschieden.
die Niederlage, -n | defeat | Nach der Niederlage war die Stimmung schlecht.
der Sieg, -e | victory | Der Sieg wurde groß gefeiert.
die Ausdauer | stamina, endurance | Schwimmen verbessert die Ausdauer.
sich aufwärmen | to warm up | Vor dem Training muss man sich aufwärmen.
die Verletzungsgefahr | risk of injury | Beim Skifahren ist die Verletzungsgefahr hoch.
das Ehrenamt, ¨-er | voluntary work | Sie engagiert sich im Ehrenamt.
ehrenamtlich | voluntary | Er arbeitet ehrenamtlich bei der Tafel.
sich engagieren | to get involved | Viele Jugendliche engagieren sich für den Umweltschutz.
die Freizeitgestaltung | leisure activities | Die Freizeitgestaltung ist in der Stadt vielfältiger.
die Abwechslung | variety, change | Ein Hobby bringt Abwechslung in den Alltag.
der Ausgleich | balance, counterbalance | Sport ist ein guter Ausgleich zur Arbeit.
abschalten | to switch off, to unwind | Beim Lesen kann ich gut abschalten.
die Entspannung | relaxation | Yoga dient der Entspannung.
der Zeitvertreib | pastime | Kreuzworträtsel sind ein beliebter Zeitvertreib.
die Leidenschaft, -en | passion | Musik ist ihre große Leidenschaft.
leidenschaftlich | passionate | Er ist ein leidenschaftlicher Koch.
die Vorstellung, -en | performance; idea | Die Vorstellung beginnt um acht.
die Aufführung, -en | performance | Die Aufführung bekam viel Applaus.
der Applaus | applause | Am Ende gab es langen Applaus.
das Publikum | audience | Das Publikum war begeistert.
die Veranstaltung, -en | event | Die Veranstaltung findet im Freien statt.
ausverkauft | sold out | Das Konzert ist leider ausverkauft.
das Abonnement, -s | subscription | Wir haben ein Abonnement für die Oper.
der Gesellschaftsabend, -e | social evening | Der Verein lädt zum Gesellschaftsabend ein.
der Bastler, - | hobbyist, DIY enthusiast | Für Bastler ist dieser Laden ein Paradies.
basteln | to make things, to do crafts | Mit den Kindern basteln wir Laternen.
# C1
die Freizeitindustrie | leisure industry | Die Freizeitindustrie boomt.
die Kommerzialisierung | commercialisation | Die Kommerzialisierung des Sports nimmt zu.
das Doping | doping | Doping zerstört die Glaubwürdigkeit des Sports.
die Fairness | fairness | Fairness ist im Sport oberstes Gebot.
der Ehrgeiz | ambition | Sein Ehrgeiz trieb ihn zu Höchstleistungen.
die Höchstleistung, -en | peak performance | Profisportler erbringen Höchstleistungen.
die Muße | leisure, idleness | Im Urlaub finde ich endlich Muße zum Lesen.
der Müßiggang | idleness | Müßiggang ist aller Laster Anfang, sagt man.
die Geselligkeit | sociability, conviviality | Im Verein schätze ich die Geselligkeit.
gesellig | sociable | Wir hatten einen geselligen Abend.
das Kulturangebot, -e | cultural offerings | Das Kulturangebot in Berlin ist riesig.
die Inszenierung, -en | production, staging | Die neue Inszenierung des Faust ist umstritten.
inszenieren | to stage | Das Stück wurde modern inszeniert.
die Uraufführung, -en | premiere | Die Uraufführung fand 1808 statt.
das Feuilleton, -s | arts section | Im Feuilleton wurde der Film gelobt.
die Rezension, -en | review | Die Rezension war vernichtend.
das Mäzenatentum | patronage | Ohne Mäzenatentum gäbe es viele Museen nicht.
die Subkultur, -en | subculture | Die Stadt ist bekannt für ihre lebendige Subkultur.
der Nervenkitzel | thrill | Viele suchen beim Klettern den Nervenkitzel.
die Selbstverwirklichung | self-fulfilment | Hobbys dienen der Selbstverwirklichung.
`,
  },
  {
    id: "natur",
    group: "core",
    title: "Nature & weather",
    de: "Natur & Wetter",
    blurb: "Weather, seasons, landscapes and animals.",
    typing: true,
    src: `
# B1
das Wetter | weather | Wie wird das Wetter morgen?
der Wetterbericht, -e | weather forecast | Laut Wetterbericht soll es regnen.
die Sonne | sun | Die Sonne scheint.
scheinen | to shine | Heute scheint endlich die Sonne.
der Regen | rain | Der Regen hat aufgehört.
regnen | to rain | Es regnet schon seit Stunden.
der Schnee | snow | Die Kinder spielen im Schnee.
schneien | to snow | Es schneit zum ersten Mal in diesem Jahr.
der Wind, -e | wind | Der Wind ist sehr stark.
die Wolke, -n | cloud | Der Himmel ist voller Wolken.
bewölkt | cloudy | Morgen ist es meist bewölkt.
das Gewitter, - | thunderstorm | Am Abend gab es ein heftiges Gewitter.
der Sturm, ¨-e | storm | Der Sturm hat viele Bäume umgeworfen.
der Nebel | fog | Bei Nebel muss man langsam fahren.
die Temperatur, -en | temperature | Die Temperatur liegt bei 25 Grad.
das Grad, -e | degree | Es sind minus fünf Grad.
warm | warm | Im Juni ist es schon warm.
heiß | hot | Heute ist es heiß.
kalt | cold | Mir ist kalt.
kühl | cool | Am Abend wird es kühl.
nass | wet | Meine Schuhe sind ganz nass.
trocken | dry | Der Sommer war sehr trocken.
die Jahreszeit, -en | season | Herbst ist meine Lieblingsjahreszeit.
der Frühling | spring | Im Frühling blühen die Bäume.
der Sommer | summer | Im Sommer gehen wir oft baden.
der Herbst | autumn | Im Herbst fallen die Blätter.
der Winter | winter | Der Winter war lang und kalt.
die Natur | nature | Ich bin gern in der Natur.
die Landschaft, -en | landscape | Die Landschaft ist wunderschön.
der Wald, ¨-er | forest | Wir gehen im Wald spazieren.
der Baum, ¨-e | tree | Vor dem Haus steht ein alter Baum.
die Blume, -n | flower | Ich bringe dir Blumen mit.
die Pflanze, -n | plant | Die Pflanzen brauchen mehr Wasser.
das Blatt, ¨-er | leaf | Die Blätter werden gelb.
das Gras | grass | Wir sitzen im Gras.
der See, -n | lake | Der See ist sehr tief.
der Fluss, ¨-e | river | Durch die Stadt fließt ein Fluss.
der Berg, -e | mountain | Wir steigen auf den Berg.
die Insel, -n | island | Wir machen Urlaub auf einer Insel.
die Küste, -n | coast | An der Küste ist es oft windig.
der Himmel | sky | Der Himmel ist ganz blau.
der Stern, -e | star | Heute Nacht sieht man viele Sterne.
der Mond, -e | moon | Der Mond ist heute voll.
das Tier, -e | animal | Welche Tiere magst du?
der Hund, -e | dog | Unser Hund heißt Bello.
die Katze, -n | cat | Die Katze schläft auf dem Sofa.
der Vogel, ¨- | bird | Morgens singen die Vögel.
das Pferd, -e | horse | Sie reitet jeden Tag ihr Pferd.
die Kuh, ¨-e | cow | Auf der Weide stehen Kühe.
das Schwein, -e | pig | Der Bauer hat viele Schweine.
der Bauernhof, ¨-e | farm | Die Kinder machen Ferien auf dem Bauernhof.
das Haustier, -e | pet | Haustiere sind in der Wohnung verboten.
die Umwelt | environment | Wir müssen die Umwelt schützen.
schützen | to protect | Diese Tiere stehen unter Schutz und müssen geschützt werden.
der Garten, ¨- | garden | Im Garten wachsen Tomaten.
# B2
die Wettervorhersage, -n | weather forecast | Die Wettervorhersage ist selten genau.
der Niederschlag, ¨-e | precipitation | Am Wochenende ist mit Niederschlag zu rechnen.
die Luftfeuchtigkeit | humidity | Die Luftfeuchtigkeit ist sehr hoch.
die Hitzewelle, -n | heatwave | Die Hitzewelle dauert schon zwei Wochen.
die Dürre, -n | drought | Die Dürre bedroht die Ernte.
das Hochwasser, - | flood | Das Hochwasser hat ganze Dörfer überflutet.
die Überschwemmung, -en | flooding | Nach dem Regen kam es zu Überschwemmungen.
das Unwetter, - | severe weather | Das Unwetter richtete große Schäden an.
der Hagel | hail | Hagel hat die Autos beschädigt.
das Glatteis | black ice | Vorsicht, auf den Straßen ist Glatteis!
der Frost | frost | In der Nacht gab es Frost.
mild | mild | Der Winter war ungewöhnlich mild.
schwül | humid, muggy | Vor dem Gewitter war es sehr schwül.
die Klimaanlage, -n | air conditioning | Ohne Klimaanlage ist es im Büro unerträglich.
das Ökosystem, -e | ecosystem | Das Ökosystem des Sees ist gefährdet.
die Artenvielfalt | biodiversity | Die Artenvielfalt geht dramatisch zurück.
aussterben | to become extinct | Viele Tierarten sind vom Aussterben bedroht.
der Lebensraum, ¨-e | habitat | Der Wolf findet wieder Lebensraum in Deutschland.
das Naturschutzgebiet, -e | nature reserve | Im Naturschutzgebiet darf man nicht campen.
die Wildnis | wilderness | Sie suchten die Ruhe der Wildnis.
der Gipfel, - | summit | Vom Gipfel hat man eine tolle Aussicht.
das Tal, ¨-er | valley | Das Dorf liegt in einem engen Tal.
die Wiese, -n | meadow | Auf der Wiese grasen Schafe.
das Ufer, - | bank, shore | Wir saßen am Ufer des Flusses.
die Quelle, -n | spring; source | Das Wasser kommt aus einer Quelle.
der Wasserfall, ¨-e | waterfall | Der Wasserfall ist dreißig Meter hoch.
die Ernte, -n | harvest | Die Ernte war dieses Jahr gut.
der Ackerbau | arable farming | In der Region lebt man vom Ackerbau.
die Landwirtschaft | agriculture | Die Landwirtschaft leidet unter dem Klimawandel.
der Schädling, -e | pest | Schädlinge haben die Ernte vernichtet.
das Insekt, -en | insect | Ohne Insekten gäbe es keine Bestäubung.
die Biene, -n | bee | Bienen sind für die Landwirtschaft unverzichtbar.
der Igel, - | hedgehog | Im Herbst sucht der Igel ein Winterquartier.
das Wildtier, -e | wild animal | Wildtiere sollte man nicht füttern.
# C1
die Erderwärmung | global warming | Die Erderwärmung beschleunigt sich.
der Treibhauseffekt | greenhouse effect | Kohlendioxid verstärkt den Treibhauseffekt.
die Extremwetterlage, -n | extreme weather event | Extremwetterlagen werden häufiger.
der Meeresspiegel | sea level | Der Meeresspiegel steigt jedes Jahr.
die Versiegelung | soil sealing | Die Versiegelung von Flächen verhindert das Versickern von Regen.
die Renaturierung | renaturation, rewilding | Die Renaturierung des Flusses war erfolgreich.
die Aufforstung | reforestation | Aufforstung bindet CO₂.
die Rodung, -en | clearing (of forest) | Die Rodung des Regenwaldes schreitet voran.
die Bodenerosion | soil erosion | Monokulturen fördern die Bodenerosion.
die Monokultur, -en | monoculture | Monokulturen sind anfällig für Schädlinge.
die Bestäubung | pollination | Die Bestäubung durch Insekten ist unersetzlich.
heimisch | native | Heimische Pflanzen brauchen weniger Wasser.
invasiv | invasive | Invasive Arten verdrängen heimische Tiere.
die Population, -en | population (of a species) | Die Population der Störche erholt sich.
das Gleichgewicht | balance, equilibrium | Das ökologische Gleichgewicht ist gestört.
die Wetterlage, -n | weather situation | Die Wetterlage bleibt instabil.
das Tiefdruckgebiet, -e | low-pressure area | Ein Tiefdruckgebiet bringt Regen.
das Hochdruckgebiet, -e | high-pressure area | Ein Hochdruckgebiet sorgt für Sonnenschein.
die Witterung | weather conditions | Je nach Witterung findet das Fest drinnen statt.
die Naturgewalt, -en | force of nature | Gegen Naturgewalten ist man machtlos.
die Kargheit | barrenness | Die Kargheit der Landschaft hat ihren eigenen Reiz.
üppig | lush | Nach dem Regen ist die Vegetation üppig.
`,
  },
  {
    id: "stadt",
    group: "core",
    title: "Town & home",
    de: "Stadt & Wohnen",
    blurb: "Places in town, rooms and furniture, neighbours and moving house.",
    typing: true,
    src: `
# B1
die Stadt, ¨-e | town, city | Ich wohne gern in der Stadt.
das Dorf, ¨-er | village | Meine Großeltern leben in einem Dorf.
das Zentrum, Zentren | centre | Das Hotel liegt im Zentrum.
die Innenstadt, ¨-e | town centre | In der Innenstadt gibt es viele Geschäfte.
der Stadtteil, -e | district | In welchem Stadtteil wohnst du?
die Straße, -n | street | Ich wohne in der Goethestraße.
der Platz, ¨-e | square; space | Auf dem Marktplatz steht ein Brunnen.
die Brücke, -n | bridge | Die Brücke führt über den Rhein.
das Rathaus, ¨-er | town hall | Das Rathaus ist sehr alt.
die Kirche, -n | church | Die Kirche ist aus dem 13. Jahrhundert.
die Post | post office | Ich muss noch zur Post.
die Bank, -en | bank | Die Bank öffnet um neun.
die Bibliothek, -en | library | In der Bibliothek ist es ruhig.
der Park, -s | park | Im Park spielen Kinder.
das Gebäude, - | building | Das Gebäude hat zwanzig Stockwerke.
das Hochhaus, ¨-er | high-rise | Wir wohnen im zehnten Stock eines Hochhauses.
das Einfamilienhaus, ¨-er | detached house | Sie träumen von einem Einfamilienhaus.
die Wohnung, -en | flat, apartment | Die Wohnung hat drei Zimmer.
das Zimmer, - | room | Mein Zimmer ist klein, aber gemütlich.
die Küche, -n | kitchen | Wir essen meistens in der Küche.
das Bad, ¨-er | bathroom | Das Bad hat ein Fenster.
das Schlafzimmer, - | bedroom | Das Schlafzimmer liegt nach hinten.
das Wohnzimmer, - | living room | Im Wohnzimmer steht ein großes Sofa.
der Flur, -e | hallway | Die Schuhe stehen im Flur.
der Balkon, -e | balcony | Im Sommer frühstücken wir auf dem Balkon.
der Keller, - | cellar | Die Fahrräder stehen im Keller.
das Stockwerk, -e | floor, storey | Wir wohnen im dritten Stockwerk.
der Aufzug, ¨-e | lift, elevator | Der Aufzug ist kaputt.
die Treppe, -n | stairs | Ich nehme lieber die Treppe.
die Tür, -en | door | Mach bitte die Tür zu.
das Fenster, - | window | Kannst du das Fenster öffnen?
die Wand, ¨-e | wall | An der Wand hängt ein Bild.
der Boden, ¨- | floor | Der Boden ist aus Holz.
die Decke, -n | ceiling; blanket | Die Decke ist sehr hoch.
die Möbel (Pl.) | furniture | Wir haben neue Möbel gekauft.
der Schrank, ¨-e | cupboard, wardrobe | Die Kleider hängen im Schrank.
das Regal, -e | shelf | Die Bücher stehen im Regal.
der Tisch, -e | table | Der Tisch ist gedeckt.
der Stuhl, ¨-e | chair | Nimm dir einen Stuhl.
das Sofa, -s | sofa | Sie liegt auf dem Sofa und liest.
die Lampe, -n | lamp | Die Lampe ist zu dunkel.
der Herd, -e | stove, cooker | Der Topf steht auf dem Herd.
die Waschmaschine, -n | washing machine | Die Waschmaschine läuft gerade.
die Miete, -n | rent | Die Miete ist sehr hoch.
mieten | to rent | Wir mieten eine Wohnung in der Altstadt.
der Vermieter, - | landlord | Der Vermieter kommt morgen vorbei.
der Mieter, - | tenant | Die Mieter beschweren sich über den Lärm.
der Nachbar, -n / die Nachbarin, -nen | neighbour | Unsere Nachbarin gießt unsere Blumen.
umziehen | to move (house) | Wir ziehen nächsten Monat um.
der Umzug, ¨-e | move (house) | Beim Umzug helfen uns Freunde.
einziehen | to move in | Wann ziehst du in die neue Wohnung ein?
ausziehen | to move out | Sie ist bei ihren Eltern ausgezogen.
gemütlich | cosy | Die Wohnung ist klein, aber gemütlich.
hell | bright | Das Zimmer ist schön hell.
dunkel | dark | Im Winter wird es früh dunkel.
laut | loud, noisy | Die Straße ist sehr laut.
leise | quiet | Bitte seid leise, das Baby schläft.
der Lärm | noise | Der Lärm von der Baustelle stört mich.
die Lage | location | Die Wohnung hat eine gute Lage.
in der Nähe | nearby | Gibt es hier in der Nähe einen Supermarkt?
entfernt | away, distant | Der Bahnhof ist nur fünf Minuten entfernt.
# B2
die Wohngemeinschaft, -en (WG) | shared flat | Ich wohne in einer Wohngemeinschaft.
der Mitbewohner, - | flatmate | Meine Mitbewohner sind sehr ordentlich.
die Kaution, -en | deposit | Die Kaution beträgt drei Monatsmieten.
der Mietvertrag, ¨-e | tenancy agreement | Den Mietvertrag unterschreiben wir morgen.
die Kündigungsfrist, -en | notice period | Die Kündigungsfrist beträgt drei Monate.
die Hausordnung, -en | house rules | Laut Hausordnung ist ab 22 Uhr Ruhe.
der Hausmeister, - | caretaker | Der Hausmeister repariert die Heizung.
renovieren | to renovate | Die Küche muss renoviert werden.
die Renovierung, -en | renovation | Die Renovierung dauert drei Wochen.
einrichten | to furnish | Wir richten das Kinderzimmer neu ein.
die Einrichtung, -en | furnishings | Die Einrichtung ist modern und schlicht.
die Wohnfläche, -n | living space | Die Wohnfläche beträgt achtzig Quadratmeter.
der Quadratmeter, - | square metre | Der Preis pro Quadratmeter ist gestiegen.
die Altbauwohnung, -en | flat in an old building | Altbauwohnungen haben hohe Decken.
der Neubau, -ten | new building | Wir ziehen in einen Neubau.
die Wohnungsnot | housing shortage | In vielen Städten herrscht Wohnungsnot.
der Vorort, -e | suburb | Viele Familien ziehen in die Vororte.
der Stadtrand | outskirts | Am Stadtrand sind die Mieten günstiger.
die Fußgängerzone, -n | pedestrian zone | In der Fußgängerzone sind keine Autos erlaubt.
das Viertel, - | quarter, neighbourhood | Das Viertel ist bei Studenten beliebt.
die Grünanlage, -n | green space, park | Die Stadt plant neue Grünanlagen.
die Einwohnerzahl, -en | population figure | Die Einwohnerzahl wächst stetig.
die Lebensqualität | quality of life | Die Lebensqualität in Wien ist hoch.
die Anbindung, -en | (transport) link | Die Wohnung hat eine gute Anbindung an die Innenstadt.
der Wohnungsmarkt, ¨-e | housing market | Der Wohnungsmarkt ist angespannt.
die Besichtigung, -en | viewing | Zur Besichtigung kamen dreißig Interessenten.
der Makler, - | estate agent | Der Makler verlangt eine hohe Provision.
das Eigentum | property, ownership | Sie wohnen im Eigentum, nicht zur Miete.
die Eigentumswohnung, -en | owner-occupied flat | Sie haben eine Eigentumswohnung gekauft.
die Heizkosten (Pl.) | heating costs | Die Heizkosten sind stark gestiegen.
der Schimmel | mould | Im Bad hat sich Schimmel gebildet.
die Dämmung | insulation | Eine gute Dämmung spart Energie.
# C1
die Gentrifizierung | gentrification | Die Gentrifizierung verdrängt alteingesessene Bewohner.
verdrängen | to displace | Steigende Mieten verdrängen Geringverdiener.
die Stadtplanung | urban planning | Die Stadtplanung setzt auf mehr Grünflächen.
die Verdichtung | densification | Die Verdichtung der Innenstädte ist umstritten.
die Zersiedelung | urban sprawl | Die Zersiedelung der Landschaft schreitet voran.
der soziale Wohnungsbau | social housing | Der soziale Wohnungsbau wurde jahrelang vernachlässigt.
die Mietpreisbremse | rent cap | Die Mietpreisbremse soll Mietsteigerungen begrenzen.
die Wohnraumknappheit | housing scarcity | Wohnraumknappheit trifft vor allem Familien.
der Leerstand | vacancy (empty buildings) | In manchen Regionen gibt es viel Leerstand.
die Sanierung, -en | refurbishment | Die energetische Sanierung ist teuer.
energetisch | energy-related | Das Haus wurde energetisch saniert.
die Barrierefreiheit | accessibility | Barrierefreiheit ist im Neubau Pflicht.
barrierefrei | barrier-free, accessible | Der Eingang ist barrierefrei.
die Quartiersentwicklung | neighbourhood development | Bürger wurden an der Quartiersentwicklung beteiligt.
das Stadtbild | townscape | Die neuen Hochhäuser verändern das Stadtbild.
urban | urban | Urbanes Leben hat Vor- und Nachteile.
die Urbanisierung | urbanisation | Die Urbanisierung schreitet weltweit voran.
die Landflucht | rural exodus | Die Landflucht lässt Dörfer aussterben.
die Infrastrukturmaßnahme, -n | infrastructure measure | Die Infrastrukturmaßnahmen dauern Jahre.
der Ballungsraum, ¨-e | metropolitan area | Im Ballungsraum sind Wohnungen knapp.
`,
  },
];
