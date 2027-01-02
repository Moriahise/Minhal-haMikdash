// Was bei jedem Blick auf das künftige Jerusalem und das Land zu lesen ist. Jeder Satz hat seine Stufe, damit nichts
// vermischt wird: was der Vers sagt, was Erklärer sagen, was als Bauregel vorgegeben ist und was nur Annahme ist.
import { HALB, HAUS, HEILIG, NORDRAND } from './masse.js';
import { FELD } from './plan.js';
import { STADTBLICKE } from './ortkarten.js';
import { LANDBLICKE } from './landkarten.js';
import { STROMBLICKE } from './stromkarten.js';
import { WESTBLICKE } from './reisekarten.js';
import { dazu } from './hebewege.js';
import { BAHNBLICKE } from './bahnkarten.js';
import { WEGBLICKE } from './landwegkarten.js';
import { BROTBLICKE } from './brotekarten.js';
import { DIENSTBLICKE } from './dienstkarten.js';
import { OPFERBLICKE } from './opferliste.js';
import { RUTEBLICKE } from './rutekarten.js';
import { AM_BERG, nachWelt } from './jecheskel.js';
import { SAALBLICKE } from './saalkarten.js';
import { IN_JERUSALEM } from './saal.js';
import { LANDORTE, ACHSE, KOHENSPALTEN, ORTE, STAETTE, UEBERGANG, VERSATZ } from './hebe.js';

export const STUFE = {
  tora: 'Tora',
  vers: 'Jecheskel',
  haus2: 'Zweiter Tempel',
  haus1: 'Erster Tempel',
  prophet: 'Propheten',
  schrift: 'Schriften',
  weise: 'Weise und Erklärer',
  karte: 'Landeskunde',
  vorgabe: 'Bauregel',
  annahme: 'Annahme',
};
export const BLAUPAUSE = 'https://moriahise.github.io/Minhal-haMikdash/blaupause/';

/**
 * Die festen Vorgaben für alles, was wir an Stadt und Land zeigen, jetzt und künftig (Auftrag vom 31. Dezember 2026).
 * grund = was die Quellen dazu sagen; keine davon schreibt die Technik vor.
 */
export const VORGABEN = [
  {
    id: 'energie',
    name: 'Strom ohne Erdöl, Gas und Kohle',
    text: 'Strom kommt von den Dächern und von Sonnenfeldern außerhalb, dazu Speicher für die Nacht. Nirgends steht ein Schornstein.',
    grund:
      'Schon für das alte Jerusalem galt: keine Brennöfen, »wegen des Rauchs«. Und zum ersten Menschen wurde gesagt: »Gib acht, dass du meine Welt nicht verdirbst.«',
    quelle: 'Bawa Kamma 82b; Rambam Beit HaBechira 7:14; Kohelet Rabba 7:13',
  },
  {
    id: 'antrieb',
    name: 'Fahren mit Strom',
    text: 'Bahn, Bus, Wagen, Lieferwagen und Rad fahren elektrisch. Kommt ein besserer sauberer Antrieb, tritt er an die Stelle.',
    grund:
      'Am Schabbat und am Jom Tow steht aller Verkehr. Die ganze Stadt darf man dann zu Fuß durchgehen, so groß sie auch ist.',
    quelle: 'Schemot 35:3; Rambam Schabbat 27:2',
  },
  {
    id: 'bauweise',
    name: 'Bauen nach der Blaupause',
    text: 'Viertel mit Platz in der Mitte, Ringe, acht Achsen, Häuser an der Straße und ein Hof dahinter. Alles Tägliche liegt in Gehweite.',
    grund:
      'Für Jerusalem kommen eigene Regeln dazu: keine Gärten und Bäume in der Stadt, nichts ragt über die Straße, die Synagoge ist das höchste Haus.',
    quelle: 'Rambam Beit HaBechira 7:14; Rambam Tefilla 11:2',
  },
  {
    id: 'land',
    name: 'Das Land nach Jecheskel 47–48',
    text: 'Dreizehn Streifen von Norden nach Süden: sieben Stämme, die Hebe mit Heiligtum und Stadt, fünf Stämme.',
    grund: 'Der Tosafot Jom Tow nimmt diese Weissagung wörtlich und sagt: Sie ist noch nicht eingetreten.',
    quelle: 'Jecheskel 47:13–48:35; Zurat Beit HaMikdasch 80',
  },
];

const grad = (g) => (g * Math.PI) / 180;
/** az = Blickrichtung: 0 nach Norden, 90° nach Osten; h = Höhe über dem Boden */
const von = (x, y, d, az, el, h = 0) => ({ x, y, d, az: grad(az), el: grad(el), h });
/** Platz in den Höfen: Stelle auf dem Blatt des Hauses, Blick in Grad wie oben */
const platz = (a, b, w) => (([x, y]) => ({ x, y, w: grad(w) }))(nachWelt(a, b));
export const BLICKE = [
  {
    id: 'stadt',
    gruppe: 'Jerusalem',
    name: 'Die ganze Stadt',
    he: 'יְרוּשָׁלַיִם',
    unterzeile: '4.500 Ruten je Seite, zwölf Tore',
    ort: von(0, 1000, 41000, 24, 44),
    wege: [['Zum Bahnhof', 'bahn@stadt']],
    punkte: [
      ['vers', '4.500 Ruten je Seite, drei Tore nach jeder Himmelsrichtung.', 'Jecheskel 48:16; 48:30–34'],
      ['weise', 'Die Rute zu sechs Ellen: 13½ Mil je Seite, zu Fuß ein Drittel eines Tages.', 'Malbim zu Jecheskel 48:30; Zurat Beit HaMikdasch 80'], // prettier-ignore
      ['annahme', '81 Viertel nach der Blaupause. Straßen und Häuser beschreibt der Vers nicht.'],
    ],
  },
  {
    id: 'tor',
    gruppe: 'Jerusalem',
    name: 'Tor Jehuda',
    he: 'שַׁעַר יְהוּדָה',
    unterzeile: 'Mitte der Nordmauer, dem Heiligtum zugewandt',
    ort: von(0, -HALB, 620, 146, 16, 40),
    punkte: [
      ['vers', 'Im Norden Reuven, Jehuda und Levi.', 'Jecheskel 48:31'],
      ['weise', 'Die Namen laufen rundherum, angefangen an der Nordwestecke.', 'Malbim zu Jecheskel 48:31'],
      ['prophet', '»Deine Tore zu Steinen von Ekdach«: darum rote Pfosten. Raschi: Steine, die wie Fackeln glühen.', 'Jeschajahu 54:12; Raschi zu Jeschajahu 54:12'], // prettier-ignore
      ['annahme', 'Höhe und Breite der Tore und der Mauer.'],
    ],
  },
  {
    id: 'strasse',
    gruppe: 'Jerusalem',
    name: 'Torstraße',
    he: 'דֶּרֶךְ הַמֶּלֶךְ',
    unterzeile: 'Bahn, Bus, Wagen und Rad',
    ort: von(20, 700, 300, 4, 17, 6),
    punkte: [
      ['weise', 'Ein öffentlicher Weg hat mindestens 16 Ellen; der Weg des Königs hat kein Maß.', 'Bawa Batra 6:7'],
      ['vorgabe', 'Alles fährt mit Strom. Bahn in der Mitte, außen Räder und Fußwege.'],
      ['annahme', '96 Ellen breit. Eine grüne Welle hält die Kreuzungen frei.'],
    ],
  },
  {
    id: 'mitte',
    gruppe: 'Jerusalem',
    name: 'Platz mit dem Rosengarten',
    he: 'גִּנַּת וְרָדִים',
    unterzeile: 'Mitte der Stadt, der einzige Garten',
    ort: von(0, 0, 520, 32, 34),
    punkte: [
      ['weise', 'In Jerusalem pflanzt man keine Gärten, außer dem Rosengarten aus den Tagen der ersten Propheten.', 'Bawa Kamma 82b; Rambam Beit HaBechira 7:14'], // prettier-ignore
      ['annahme', 'Dass er in der Mitte liegt, und seine Größe.'],
    ],
  },
  {
    id: 'viertel',
    gruppe: 'Jerusalem',
    name: 'Ein Viertel von oben',
    he: 'שְׁכוּנָה',
    unterzeile: 'Ringe und Achsen der Blaupause',
    ort: von(FELD, FELD, 2700, 18, 52),
    wege: [['Zur Synagoge', 'synagoge']],
    punkte: [
      [
        'vorgabe',
        'Platz, Ringe und Zonen der Blaupause. Schule, Synagoge und Mikwe liegen viermal im Viertel, immer in Gehweite.',
      ],
      ['weise', 'Die Synagoge überragt alle Häuser. Ihre Türen sind im Osten.', 'Rambam Tefilla 11:2'],
      ['annahme', 'Außen wird das Viertel eckig, damit die Viertel aneinanderpassen.'],
    ],
  },
  {
    id: 'synagoge',
    gruppe: 'Jerusalem',
    name: 'Synagoge im Viertel',
    he: 'בֵּית הַכְּנֶסֶת',
    unterzeile: 'Das höchste Haus, das Tor im Osten',
    zuFuss: 'Vor der Synagoge',
    ort: { x: IN_JERUSALEM[0], y: IN_JERUSALEM[1], h: 14, d: 210, az: -0.9, el: 0.36 },
    fuss: { x: IN_JERUSALEM[0] + 52, y: IN_JERUSALEM[1] + 6, w: -1.66, neigung: 0.16 },
    wege: [['Hinein in die Synagoge', 'saal-tor@jerusalem']],
    punkte: [
      ['weise', 'Die Synagoge überragt alle Häuser. Ihre Türen sind im Osten.', 'Rambam Tefilla 11:2'],
      ['weise', 'Der Aron steht im Norden, denn dort liegt in unserem Modell das Haus.', 'Berachot 30a'],
      ['weise', 'Wo zehn aus Jisrael wohnen, richtet man ein Haus für das Gebet ein.', 'Rambam Tefilla 11:1'],
    ],
  },
  {
    id: 'platz',
    gruppe: 'Jerusalem',
    name: 'Platz der Kinder',
    he: 'רְחֹבוֹת הָעִיר',
    unterzeile: 'Alte sitzen, Kinder spielen',
    ort: null, // steht unten: der offene Platz im Viertel südöstlich der Mitte
    punkte: [
      ['prophet', '»Greise und Greisinnen sitzen auf den Plätzen Jerusalems, und die Plätze sind voll spielender Kinder.«', 'Secharja 8:4–5'], // prettier-ignore
      ['vorgabe', 'Wo die Blaupause einen Park vorsieht, liegt in Jerusalem ein gepflasterter Platz mit Brunnen.'],
    ],
  },
  {
    id: 'daecher',
    gruppe: 'Jerusalem',
    name: 'Über den Dächern',
    he: 'מַעֲקֶה לְגַגֶּךָ',
    unterzeile: 'Brüstung und Strom der Sonne',
    ort: von(FELD - 420, FELD - 430, 240, 335, 24, 20),
    punkte: [
      ['weise', 'Jedes Dach hat eine Brüstung. Kein Balkon und kein Vorsprung ragt über die Straße.', 'Dewarim 22:8; Bawa Kamma 82b'], // prettier-ignore
      ['vorgabe', 'Die Tafeln für den Strom liegen flach hinter der Brüstung und stehen nirgends über.'],
    ],
  },
  {
    id: 'gruen',
    gruppe: 'Vor der Stadt',
    name: 'Der freie Raum',
    he: 'מִגְרָשׁ לָעִיר',
    unterzeile: '250 Ruten rundherum',
    ort: von(HALB + 300, 1200, 5200, 330, 22),
    punkte: [
      ['vers', '250 Ruten nach jeder Seite.', 'Jecheskel 48:17'],
      ['weise', 'Ein leerer Platz, weder Häuser noch Feld; er ist der Schmuck der Stadt.', 'Raschi zu Jecheskel 48:17; Metzudat David zu Jecheskel 48:15'], // prettier-ignore
      ['vers', 'Dahinter, im Osten und im Westen, wächst das Brot für alle, die in der Stadt arbeiten.', 'Jecheskel 48:18'], // prettier-ignore
    ],
  },
  {
    id: 'hebe',
    gruppe: 'Die Hebe',
    name: 'Heiligtum, Leviim, Stadt',
    he: 'תְּרוּמָה',
    unterzeile: 'Drei Streifen, 25.000 Ruten im Geviert',
    ort: von(0, -52000, 185000, 0, 60),
    punkte: [
      ['vers', 'Von Norden: Kohanim, Leviim, dann die Stadt. Der Rest im Osten und Westen gehört dem Fürsten.', 'Jecheskel 48:10–22'], // prettier-ignore
      ['weise', 'Das Heiligtum liegt genau in der Mitte des Streifens der Kohanim, nicht in der Stadt.', 'Raschi zu Jecheskel 48:10; Zurat Beit HaMikdasch 77'], // prettier-ignore
      ['vers', 'Die Leviim dürfen von ihrem Streifen nichts verkaufen und nichts tauschen.', 'Jecheskel 48:14'],
      ['annahme', 'Bei 48 cm je Elle liegen rund 50 km zwischen dem Haus und der Mitte der Stadt.'],
    ],
  },
  {
    id: 'levi',
    gruppe: 'Die Hebe',
    name: 'Stadt der Leviim',
    he: 'עָרֵי הַלְוִיִּם',
    unterzeile: 'Zwanzig Städte mit Feldern und Weinbergen',
    ort: von(ORTE[5].x, ORTE[5].y - 300, 9800, 28, 34),
    fuss: { x: ORTE[5].x + 617, y: ORTE[5].y + 925, w: -0.62 },
    punkte: [
      ['weise', '»Zwanzig«: Der Streifen wird in zwanzig Teile geteilt, in jedem steht eine Stadt. Felder und Weinberge sind erlaubt.', 'Malbim zu Jecheskel 45:5'], // prettier-ignore
      ['weise', 'Um jede Stadt der Leviim: tausend Ellen freier Raum, dann zweitausend Ellen Felder und Weinberge.', 'Bamidbar 35:4–5; Sota 5:3; Rambam Schmita weJowel 13:2'], // prettier-ignore
      ['weise', 'Feld bleibt Feld, freier Raum bleibt freier Raum, Stadt bleibt Stadt. So wächst sie nie zu.', 'Arachin 9:8; Rambam Schmita weJowel 13:4–5'], // prettier-ignore
      ['vorgabe', 'Gebaut nach der Blaupause, niedriger als Jerusalem und mit Parks. Das Verbot der Gärten gilt nur in Jerusalem.'], // prettier-ignore
      ['annahme', 'Größe der Städte und ihre Lage im Streifen. Dass dieses Maß aus der Tora auch hier gilt.'],
    ],
  },
  {
    id: 'hallen',
    gruppe: 'Die Hebe',
    name: 'Zwanzig Hallen',
    he: 'עֶשְׂרִים לְשָׁכֹת',
    unterzeile: 'Hier wohnen die Leviim, die an den Toren wachen',
    ort: von(0, NORDRAND.leviim + 200, 3600, 335, 21),
    punkte: [
      ['vers', '»… den Leviim, die dem Haus dienen, zum Besitz: zwanzig Hallen.«', 'Jecheskel 45:5'],
      ['weise', 'Am Rand zum Streifen der Kohanim wohnen darin die Torwächter, damit sie nah am Haus sind.', 'Radak zu Jecheskel 45:5; Metzudat David zu Jecheskel 45:5'], // prettier-ignore
      ['weise', 'Der Malbim liest »zwanzig« als zwanzig Städte. Beides ist hier gebaut.', 'Malbim zu Jecheskel 45:5'],
      ['annahme', 'Größe und Gestalt der Hallen.'],
    ],
  },
  {
    id: 'kohanim',
    gruppe: 'Die Hebe',
    name: 'Häuser der Kohanim',
    he: 'מָקוֹם לְבָתִּים',
    unterzeile: '24 Orte rund um den Berg, keine Felder',
    ort: von(KOHENSPALTEN[2] + 1500, HAUS.y + 9000, 11500, 62, 24),
    fuss: { x: KOHENSPALTEN[2] + 6, y: HAUS.y + 9260, w: 0.1 },
    punkte: [
      ['vers', '»Es sei ihnen ein Ort für Häuser und ein Heiligtum für das Heiligtum.«', 'Jecheskel 45:4'],
      ['weise', 'Nur Häuser zum Wohnen. Felder und Weinberge legen die Kohanim hier nicht an, anders als die Leviim.', 'Malbim zu Jecheskel 45:4'], // prettier-ignore
      ['weise', 'Vierundzwanzig Wachen wechseln sich im Dienst ab.', 'Taanit 4:2'],
      ['annahme', 'Dass jede Wache ihren eigenen Ort hat, und wo er liegt.'],
    ],
  },
  {
    id: 'fluren',
    gruppe: 'Land und Ernte',
    name: 'Hügel, Wege und Höfe',
    he: 'שָׂדוֹת וּכְרָמִים',
    unterzeile: 'Vom Brotland bis zum westlichen Hügelland',
    ort: von(-55800, -38700, 53600, 26, 52),
    punkte: [
      [
        'annahme',
        'Fünf Keltereien, fünf Ölmühlen und fünf Kornmühlen liegen direkt an den Anbauflächen. Feldwege verbinden die Höfe mit den Ortsstraßen. Die Hauptverbindungen schließen an die bestehenden Straßen zur Stadt und zum Haus an.',
      ],
      [
        'annahme',
        'Wo es geradeaus zu steil wäre, führt die Straße in Kehren den Hang entlang, höchstens 8 %, schmale Landstraßen 10 %. Geradeaus führen Stufen.',
      ],
      [
        'annahme',
        'Das Höhenmodell ist auf 720 m vergröbert. An Berg, Wasserlauf, Siedlungen und Höfen gehen die Höhen in die entworfene Zukunftslandschaft über. Im Osten liegen einzelne geplante Städte der Leviim im heutigen Becken des Toten Meeres. Ihre Plätze bleiben erhalten. Auf dem heutigen Seeboden sind keine neuen Kulturen vorgesehen.',
      ],
      [
        'annahme',
        'Kalk, Dolomit und rötliche Erde prägen das Bergland. Die helleren Osthänge tragen vor allem Trockenvegetation. Die Zuordnung ist regional geschätzt.',
      ],
      [
        'annahme',
        'produced using Copernicus WorldDEM-90 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved',
      ],
    ],
  },
  ...[
    [
      'kelter',
      'Weinberg und Kelter',
      'גַּת',
      'Tretfläche, Klärgrube und Sammelbecken',
      'Die Anordnung greift den archäologischen Befund von Gillo bei Jerusalem auf. Daneben stehen zwei Pressen unter freiem Himmel und eine solarbetriebene Kelterei.',
      205,
      21,
      30,
    ],
    [
      'oelmuehle',
      'Oliven und Feigen',
      'בֵּית הַבַּד',
      'Ölmühle mit zwei Steinläufern',
      'Am Rand des Olivenhains liegen der Kollergang und die geschlossenen Öltanks. Aus den Nachbarhainen kommen Feigen und Granatäpfel.',
      202,
      337,
      27,
    ],
    [
      'kornmuehle',
      'Brotland und Kornmühle',
      'גֹּרֶן',
      'Weizen, Gerste und ein runder Dreschplatz',
      'Am Dreschplatz werden die Körner vom Halm getrennt. Die Mühle mit Solardach, Mahlsteinen und drei Silos ist ein heutiger Entwurf.',
      250,
      30,
      29,
    ],
    [
      'dattelhain',
      'Dattelhain des Fürsten',
      'תְּמָרִים',
      'Bewässerte Pflanzung im östlichen Tiefland',
      'Das Wasserbecken und die Speicher versorgen den Hain. Dieser Standort folgt der weiten Deutung der Ostgrenze im Modell. Die Wassermenge ist nicht nachgewiesen.',
      235,
      334,
      28,
    ],
    [
      'hain',
      'Hain der Kohanim',
      'חֹרְשָׁה',
      'Naturpfad zwischen Kalkbänken',
      'Wild wachsende Gehölze und offener Fels lassen den Streifen der Kohanim frei von Wirtschaftshöfen und bestellten Äckern.',
      260,
      10,
      26,
    ],
    [
      'residenz',
      'Residenz des Fürsten',
      'בֵּית הַנָּשִׂיא',
      'Privater Rückzugsort im westlichen Anteil',
      'Ein geschützter Patio mit Wasserbecken und schattigen Loggien verbindet die niedrigen Wohnflügel. Die eigene Zufahrt führt durch einen Hain. Form und Lage sind ein freier Zukunftsentwurf.',
      237,
      25,
      32,
    ],
    [
      'regierung',
      'Regierungssitz des Fürsten',
      'בֵּית הַמֶּמְשָׁל',
      'Empfangshof, Ratssaal und Verwaltung',
      'Die Straße der Lewiim erschließt den öffentlichen Vorplatz von Süden. Der Ratssaal erhält Tageslicht durch ein Oberlicht. Die beiden Flügel nehmen die Verwaltung auf. Form und Lage sind ein freier Zukunftsentwurf.',
      370,
      18,
      28,
    ],
  ].map(([id, name, he, unterzeile, text, d, az, el]) => {
    const [x, y] = LANDORTE[id],
      amt = id === 'regierung';
    return {
      id,
      name,
      he,
      unterzeile,
      gruppe: amt || id === 'residenz' ? 'Der Fürst' : 'Land und Ernte',
      ort: von(x, y, d, az, el, amt ? 12 : 5),
      fuss: { x, y: y + (amt ? 83 : id === 'residenz' ? 66 : 49), w: 0 },
      punkte: [
        ['annahme', text],
        [
          'vorgabe',
          'Die Standorte sind Vorschläge für die künftige Landschaft. Die bestehenden Wege, Schutzflächen und Aufgaben der Orte bleiben maßgebend.',
        ],
      ],
    };
  }),
  {
    id: 'weg',
    gruppe: 'Zum Haus hinauf',
    name: 'Weg zum Haus',
    he: 'מְסִלָּה',
    unterzeile: 'Vom Tor Jehuda nach Norden den Berg hinauf',
    ort: von(0, HAUS.y + 8600, 2300, 338, 17, 0),
    punkte: [
      ['weise', 'Von Süden kommen alle herein, denn dort liegt die Stadt.', 'Raschi zu Jecheskel 40:2; Tosafot Jom Tow zu Middot 2:1'], // prettier-ignore
      ['vorgabe', 'Alles fährt mit Strom und nur bis zum Schiloach. Zu beiden Seiten der Bahn führen Stufen hinauf.'],
      [
        'annahme',
        'Verlauf, Breite und Bahnhof. Der Hang ist zu steil für Straßen: Die Bahn fährt hier mit Zahnrad, Busse und Wagen nehmen die Bergstraße mit ihren Kehren.',
      ],
    ],
  },
  {
    id: 'schiloach',
    gruppe: 'Zum Haus hinauf',
    name: 'Schiloach',
    he: 'הַשִּׁלֹחַ',
    unterzeile: 'Teich und Stufenweg zu den Chulda-Toren',
    ort: von(HAUS.x + 5, VERSATZ.weg.y + 1540, 640, 342, 30, 0),
    fuss: { x: HAUS.x + 40, y: VERSATZ.weg.y + 1708, w: 0 },
    wege: [
      ['Zu Fuß hinauf zum Haus', 'reise:haus:fuss'],
      ['Mit der Bahn in die Stadt', 'reise:mitte:bahn'],
    ],
    punkte: [
      ['prophet', '»Die Wasser des Schiloach, die sacht dahingehen.«', 'Jeschajahu 8:6'],
      ['weise', 'Aus dem Schiloach füllt man an Sukkot den goldenen Krug.', 'Sukka 4:9'],
      ['weise', 'Von ihm aus zählte der Aufstieg der Pilger; er lag mitten im bewohnten Ort.', 'Jeruschalmi Chagiga 1:1'], // prettier-ignore
      ['annahme', 'Wo er künftig liegt, sagt keine der Stellen, die wir gelesen haben. Hier bleibt er, wo er war: südlich unter dem Berg. Teich und Weg sind die aus dem Mikdash.'], // prettier-ignore
    ],
  },
  {
    id: 'berg',
    gruppe: 'Zum Haus hinauf',
    name: 'Berg des Hauses',
    he: 'הַר הַבַּיִת',
    unterzeile: '3.000 Ellen im Geviert',
    ort: von(HAUS.x, HAUS.y + 100, 4700, 322, 27),
    fuss: { x: HAUS.x + 40, y: HAUS.y + HEILIG / 2 - 60, w: 0 },
    wege: [
      ['Zu Fuß vor die Höfe', 'reise:haus:fuss'],
      ['Zu Fuß hinab zum Schiloach', 'reise:schiloach:fuss'],
      ['Zum Zweiten Tempel', 'ansicht:erleben'],
    ],
    punkte: [
      ['vers', '500 Ruten im Geviert, auf einem sehr hohen Berg.', 'Jecheskel 40:2; 42:20'],
      [
        'weise',
        'Das ist sechsunddreißigmal der alte Berg; die Linien am Boden zeigen es.',
        'Raschi zu Jecheskel 42:20',
      ],
      ['weise', 'Die Mauer ist nur eine Rute hoch. So sieht man von außen das ganze Haus, »das ist seine Zierde«.', 'Jecheskel 40:5; Metzudat David zu Jecheskel 40:5; Malbim zu Jecheskel 40:5'], // prettier-ignore
      ['vers', 'Um die Mauer bleiben fünfzig Ellen frei.', 'Jecheskel 45:2'],
      ['haus2', 'Haus und Höfe lassen am meisten Platz im Süden, dann im Osten, im Norden und am wenigsten im Westen.', 'Middot 2:1'], // prettier-ignore
      ['annahme', 'Wie weit das Haus genau von den Mauern steht, und wie der Boden fällt.'],
    ],
  },
  {
    id: 'haus',
    gruppe: 'Haus und Höfe',
    name: 'Das Haus von Osten',
    he: 'הַבַּיִת',
    unterzeile: 'Haus und Höfe nach Jecheskel 40–43',
    ort: von(...nachWelt(10, 0), 480, 300, 27, 20),
    wege: [
      ['Mit der Messrute ins Haus', 'rute-tische'],
      ['Das Haus aufgeschnitten', 'haus-schnitt'],
      ['Zum Zweiten Tempel', 'ansicht:erleben'],
    ],
    punkte: [
      ['vers', 'Hundert Ellen misst das Haus, hundert der innere Hof, hundert der äußere ringsum.', 'Jecheskel 40:19, 23, 27, 47; 41:13'], // prettier-ignore
      ['weise', 'Der Grundriss folgt Raschi, wie ihn der Tosafot Jom Tow Kapitel für Kapitel ausgerechnet hat: innen 317 auf 312 Ellen.', 'Zurat Beit HaMikdasch 1; 8; 74'], // prettier-ignore
      ['haus2', 'Wie hoch das Haus wird, sagt Jecheskel nicht. Hier sind es hundert Ellen wie im Zweiten Tempel.', 'Jecheskel 41:8; Raschi zu Jecheskel 41:8; Middot 4:6'], // prettier-ignore
      ['weise', 'Malbim erwartet es noch höher. Radak schreibt: Diese Maße bleiben unklar, bis Elijahu kommt.', 'Malbim zu Jecheskel 41:8; Radak zu Jecheskel 40:13'], // prettier-ignore
      ['prophet', '»Fest steht der Berg des Hauses auf dem Gipfel der Berge, und alle Völker strömen zu ihm.«', 'Jeschajahu 2:2'], // prettier-ignore
      ['annahme', 'Farben, Fenster und die Höhe der niedrigen Bauten. Der Zweite Tempel nach Middot bleibt mit Dienst und Rollen unter »Das Mikdash erleben«.'], // prettier-ignore
    ],
  },
  {
    id: 'hoftor',
    gruppe: 'Haus und Höfe',
    name: 'Die Tore der Höfe',
    he: 'הַשְּׁעָרִים',
    unterzeile: 'Sechs Tore, alle nach einem Maß',
    ort: von(...nachWelt(166, 0), 190, 300, 20, 24),
    fuss: platz(212, 6, -90),
    punkte: [
      ['vers', 'Zehn Ellen ist der Durchgang breit. Drei Zellen liegen auf jeder Seite, jede sechs mal sechs, dazwischen fünf.', 'Jecheskel 40:7, 10–11'], // prettier-ignore
      ['weise', 'In den Zellen sitzen die Wächter der Tore. Man geht von einer Zelle in die nächste.', 'Raschi zu Jecheskel 40:7; 40:13'], // prettier-ignore
      ['vers', 'Im Norden und Süden führen sieben Stufen hinauf, zum inneren Hof überall acht.', 'Jecheskel 40:22, 26, 31, 34, 37'], // prettier-ignore
      ['haus2', 'Für das Osttor nennt der Vers keine Zahl. Raschi: zwölf, wie vor dem Hof des Zweiten Tempels.', 'Jecheskel 40:6; Raschi zu Jecheskel 40:6; Middot 2:3'], // prettier-ignore
      ['vers', 'In der Halle des verschlossenen Osttors isst der Nassi sein Mahl vor G-tt.', 'Jecheskel 44:3'],
      ['weise', 'Ein Tor im Westen gibt es nicht.', 'Zurat Beit HaMikdasch 12'],
    ],
    lesarten: {
      raschi: [
        ['weise', 'Nach Raschi sind die Tore fünfzig Ellen hoch, die runden Säulen davor sechzig, mit Palmen am Kopf.', 'Raschi zu Jecheskel 40:14–16'], // prettier-ignore
        ['weise', '»Dieses Tor bleibt verschlossen«: Nach der Mischna ist eine kleine Pforte am Heichal gemeint, nicht dieses Tor.', 'Jecheskel 44:2; Middot 4:2; Raschi zu Jecheskel 44:2'], // prettier-ignore
        ['annahme', 'Nach dem einfachen Wortlaut ist das äußere Osttor gemeint (43:4; 44:1). Darum ist es hier auch bei den Höfen nach Raschi zu.', 'Jecheskel 43:4; 44:1–3'], // prettier-ignore
        ['annahme', 'Seine Flügel sind zwanzig Ellen hoch. Darüber ist es offen, damit der Kohen auf dem Ölberg den Eingang des Hauses sieht.', 'Middot 2:3–4'], // prettier-ignore
      ],
      malbim: [
        [
          'weise',
          'Nach Malbim stehen zu beiden Seiten des Osttors sechzig Säulen in einer Reihe vor der Mauer, jede eine Elle dick, »zur Zierde des Hauses«. Er erwägt auch eine Reihe von sechzig Ellen Länge.',
          'Malbim zu Jecheskel 40:14',
        ],
        ['weise', '»Dieses Tor bleibt verschlossen«: das äußere Osttor, für immer. Die Gegenwart G-ttes kam hindurch und geht nicht mehr fort.', 'Jecheskel 44:2; Malbim zu Jecheskel 44:2'], // prettier-ignore
        [
          'haus2',
          'Wie hoch die Tore sind, sagt er nicht. Hier sind es zwanzig Ellen wie im Zweiten Tempel.',
          'Middot 2:3',
        ],
      ],
    },
  },
  {
    id: 'aussenhof',
    gruppe: 'Haus und Höfe',
    name: 'Der äußere Hof',
    he: 'הֶחָצֵר הַחִיצוֹנָה',
    unterzeile: 'Hundert Ellen breit, offen für ganz Israel',
    ort: von(...nachWelt(100, 20), 330, 318, 32, 10),
    fuss: platz(112, 30, -70),
    wege: [
      ['Durch den äußeren Hof gehen', 'opfer-vorhof'],
      ['Am Tor wachen', 'opfer-torwache-aussen'],
    ],
    punkte: [
      [
        'vers',
        'An den Festen geht, wer durch das Nordtor kam, durch das Südtor hinaus, und umgekehrt.',
        'Jecheskel 46:9',
      ],
      ['weise', 'So sollen sie sich im Hof gut sehen lassen.', 'Raschi zu Jecheskel 46:9'],
      ['vers', 'Dreißig Kammern stehen ringsum.', 'Jecheskel 40:17'],
      ['annahme', 'Der Vers spricht von den »Säulen der Höfe«. Dass die Hallen vor Sonne und Regen schützen, ist hier gedacht.', 'Jecheskel 42:6'], // prettier-ignore
      ['weise', 'Das Wasser kommt unter der Schwelle hervor, läuft südlich am Altar vorbei und tritt rechts vom Osttor aus.', 'Jecheskel 47:1–2'], // prettier-ignore
    ],
    lesarten: {
      raschi: [['weise', 'Nach Raschi liegt ihr Pflaster oben, so hoch wie die Tore: eine Galerie auf Säulen.', 'Raschi zu Jecheskel 40:17–18; Zurat Beit HaMikdasch 12']], // prettier-ignore
      malbim: [['weise', 'Nach Malbim liegt ihr Pflaster unten an der Mauer, sechs Ellen breit und 34 lang zu beiden Seiten jedes Tors, mit je fünf Kammern.', 'Malbim zu Jecheskel 40:17–18']], // prettier-ignore
    },
  },
  {
    id: 'dreissig',
    gruppe: 'Haus und Höfe',
    name: 'Die dreißig Kammern',
    he: 'שְׁלֹשִׁים לְשָׁכוֹת אֶל הָרִצְפָה',
    unterzeile: 'Auf dem Pflaster ringsum im äußeren Hof',
    ort: von(...nachWelt(150, -45), 150, 285, 24, 45),
    fuss: platz(128, -44, 75),
    wege: [
      ['Hingehen und darin essen', 'opfer-vorhof'],
      ['In der Küche mitkochen', 'opfer-hofkueche'],
    ],
    punkte: [
      ['vers', 'Kammern und ein Pflaster, ringsum im Hof gemacht, dreißig Kammern am Pflaster.', 'Jecheskel 40:17'],
      ['vers', 'Das Pflaster lief an den Seiten der Tore, so lang wie die Tore. Es heißt das untere Pflaster.', 'Jecheskel 40:18'], // prettier-ignore
      ['weise', 'Radak: eines unten und darüber eines auf Säulen, wie eine Galerie.', 'Radak zu Jecheskel 40:17'],
      ['weise', 'Israel darf seinen Teil der Schelamim im äußeren Hof essen.', 'Radak zu Jecheskel 46:24'],
      ['annahme', 'Wozu die Kammern dienen, sagt Jecheskel nicht. Hier isst das Volk darin. Türen, Fenster, Tische und Treppen sind gedacht.'], // prettier-ignore
    ],
    lesarten: {
      raschi: [['weise', 'Nach Raschi stehen sie fünfzig Ellen hoch auf der Galerie.', 'Raschi zu Jecheskel 40:17–18; Zurat Beit HaMikdasch 12']], // prettier-ignore
      malbim: [['weise', 'Nach Malbim stehen sie unten an der Mauer, fünf zu jeder Seite eines Tors.', 'Malbim zu Jecheskel 40:17–18']], // prettier-ignore
    },
  },
  {
    id: 'innenhof',
    gruppe: 'Haus und Höfe',
    name: 'Innerer Hof und Altar',
    he: 'הֶחָצֵר הַפְּנִימִית',
    unterzeile: 'Hundert mal hundert, der Altar in der Mitte',
    ort: von(...nachWelt(0, 0), 190, 312, 42, 10),
    fuss: platz(41.5, 2, -90),
    wege: [
      ['Tamid am Morgen mittun', 'tamid-kleider'],
      ['Mit der Messrute ins Haus', 'rute-tische'],
    ],
    punkte: [
      ['vers', 'Der Hof misst hundert mal hundert Ellen, und der Altar steht vor dem Haus.', 'Jecheskel 40:47'],
      ['vers', 'Unten zwei Ellen, dann vier, dann mit den Hörnern noch einmal vier: zusammen zehn. Die Feuerstelle misst vierundzwanzig im Geviert.', 'Jecheskel 43:14–16; Malbim zu Jecheskel 43:15; Raschi zu Jecheskel 43:16'], // prettier-ignore
      ['weise', 'Raschi liest die oberen vier Ellen ohne die Hörner; dann wäre der Altar eine Elle höher.', 'Raschi zu Jecheskel 43:15'], // prettier-ignore
      ['haus2', 'Im Süden führt die Rampe hinauf, sechzehn breit und zweiunddreißig lang. Im Südosten fehlt der Sockel.', 'Middot 3:1, 3; 5:2'], // prettier-ignore
      ['haus2', 'Zwei kleine Rampen zweigen neben der großen ab: im Osten zum Umgang, im Westen zum Sockel.', 'Sewachim 62b; Rambam Beit HaBechira 2:13–14'], // prettier-ignore
      ['vers', 'Ringsum in der Mauer liegen Nischen, fünfundzwanzig Ellen lang und fünf tief.', 'Jecheskel 40:30; Raschi zu Jecheskel 40:30'], // prettier-ignore
      ['vers', 'Am Nordtor stehen acht Tische zum Schlachten, daneben eine Kammer zum Waschen.', 'Jecheskel 40:38–41'],
      [
        'weise',
        'Israel steht im Osten, siebzehn Ellen tief, dann kommt die Estrade der Leviim.',
        'Zurat Beit HaMikdasch 26',
      ],
      [
        'haus2',
        'Zwischen Ulam und Altar geht nur, wer dort Dienst tut. Darum endet der Weg vor dem Altar.',
        'Kelim 1:9',
      ],
      [
        'annahme',
        'Außerhalb des Dienstes ist der Altar ohne Feuer. Größe der kleinen Kammern, Lage und Bögen der Nischen.',
      ],
    ],
    lesarten: {
      raschi: [],
      malbim: [['vers', 'Das innere Osttor ist an den sechs Werktagen zu und am Schabbat offen. So auch am Neumond.', 'Jecheskel 46:1; Malbim zu Jecheskel 46:1']], // prettier-ignore
    },
  },
  {
    id: 'kammern',
    gruppe: 'Haus und Höfe',
    name: 'Die heiligen Kammern',
    he: 'לִשְׁכוֹת הַקֹּדֶשׁ',
    unterzeile: 'Hundert mal fünfzig, drei Geschosse',
    ort: von(...nachWelt(-90, -90), 300, 152, 30, 10),
    fuss: platz(-62, -134, 215),
    wege: [['In eine Kammer hinein', 'rute-kammer']],
    punkte: [
      ['vers', 'Hundert Ellen lang und fünfzig breit, in drei Geschossen, die Türen nach Norden.', 'Jecheskel 42:2–4'],
      ['vers', 'Hier essen die Kohanim das Hochheilige, und hier legen sie die Gewänder des Dienstes ab.', 'Jecheskel 42:13–14'], // prettier-ignore
      ['weise', 'Zwischen Kammern und Haus bleiben zwanzig Ellen frei. Am westlichen Ende kochen und backen dort die Kohanim.', 'Jecheskel 41:10; 46:19–20; Raschi zu Jecheskel 46:19'], // prettier-ignore
      ['weise', 'Raschi schreibt zum obersten Geschoss, er habe diese Verse nicht verstanden. Abarbanel: Es ist schmaler.', 'Jecheskel 42:5–6; Zurat Beit HaMikdasch 71'], // prettier-ignore
      ['annahme', 'Höhe der Geschosse und wie weit das oberste zurücktritt.'],
    ],
  },
  {
    id: 'kueche',
    gruppe: 'Haus und Höfe',
    name: 'Die Küchen in den Ecken',
    he: 'בֵּית הַמְבַשְּׁלִים',
    unterzeile: 'Vier Höfe ohne Dach, vierzig mal dreißig',
    ort: von(...nachWelt(130, -136), 120, 30, 40, 4),
    fuss: platz(126, -139, 60),
    wege: [
      ['In der Küche mitkochen', 'opfer-hofkueche'],
      ['Das Brot des Dankopfers backen', 'brot-mehl'],
      ['Zur Küche der Kohanim', 'rute-kueche'],
    ],
    punkte: [
      [
        'vers',
        'In jeder Ecke des äußeren Hofes liegt ein kleiner Hof, vierzig lang und dreißig breit.',
        'Jecheskel 46:21–22',
      ],
      ['vers', 'Hier kochen die Diener des Hauses das Opferfleisch des Volkes.', 'Jecheskel 46:24'],
      [
        'weise',
        'Eine Reihe Steine ringsum hat Löcher für die Töpfe, darunter brennt das Feuer.',
        'Raschi zu Jecheskel 46:23',
      ],
      ['haus2', 'Ein Dach haben sie nicht.', 'Middot 2:5; Malbim zu Jecheskel 46:22'],
      ['weise', 'Wer kocht? Radak und Metzudat: Kohanim. Nach 44:11 dienen auch die Leviim dem Haus.', 'Radak zu Jecheskel 46:24; Metzudat David zu Jecheskel 46:24; Jecheskel 44:11'], // prettier-ignore
      ['annahme', 'Hier steht die Reihe an zwei Wänden. Zahl der Töpfe und Höhe der Mauern.'],
    ],
  },
  {
    id: 'haus-schnitt',
    gruppe: 'Haus und Höfe',
    name: 'Das Haus aufgeschnitten',
    he: 'תָּכְנִית הַבַּיִת',
    unterzeile: 'Von oben hinein: Ulam, Heichal, Zellen',
    ort: von(...nachWelt(-98, 0), 128, 322, 56, 14),
    offen: true,
    wege: [
      ['Mit der Messrute ins Haus', 'rute-tische'],
      ['Das ganze Haus', 'haus'],
    ],
    punkte: [
      ['vers', 'Von Osten nach Westen: der Ulam elf Ellen tief, der Heichal vierzig lang, der Kodesch HaKodaschim zwanzig.', 'Jecheskel 40:49; 41:2, 4'], // prettier-ignore
      ['vers', 'Ringsum liegen die Zellen. Mit Mauern, Zellen und Gängen kommen hundert Ellen heraus, in der Breite siebzig.', 'Jecheskel 41:5–13'], // prettier-ignore
      ['weise', 'Von Norden nach Süden: zwanzig innen, dann auf jeder Seite Mauer sechs, Zelle vier, Wand sechs, Gang drei, Wand sechs.', 'Zurat Beit HaMikdasch 61–64; Middot 4:7'], // prettier-ignore
      ['vers', '»Schreibe es vor ihren Augen auf, damit sie seine ganze Gestalt bewahren.«', 'Jecheskel 43:11'],
      ['annahme', 'Der Schnitt liegt vier Ellen über dem Boden. Über dem Kodesch HaKodaschim liegt ein Tuch; hineinsehen kann man auch hier nicht.'], // prettier-ignore
      [
        'haus2',
        'Auf dem Tuch liegt ein Schatten: zwanzig Ellen im Geviert, im Westen der Stein Schetija, drei Finger hoch. Form und Größe des Steins sind Annahme; ob der Aron dort steht, zeigen wir nicht.',
        'Joma 5:2; Rambam Beit HaBechira 4:1',
      ],
    ],
  },
  {
    id: 'azara',
    gruppe: 'Haus und Höfe',
    name: 'Die Synagoge am Berg',
    he: 'בֵּית הַכְּנֶסֶת בְּהַר הַבַּיִת',
    unterzeile: 'Azara, mit dem ersten Beit Din Gadol',
    ort: von(...nachWelt(AM_BERG.x, AM_BERG.y), 330, 62, 20, 16),
    fuss: platz(AM_BERG.x + 62, AM_BERG.y + 8, -96),
    wege: [
      ['Hinein in die Synagoge', 'saal-tor@azara'],
      ['Das erste Beit Din Gadol', 'saal-rat@azara'],
      ['Die Lesung hören', 'saal-klang@azara'],
      ['Das ganze Haus', 'haus'],
    ],
    punkte: [
      [
        'haus2',
        'Auf dem Berg des Hauses stand eine Synagoge, nahe beim Hof. Ihr Diener reichte am Jom Kippur die Rolle weiter, bis zum Kohen Gadol.',
        'Joma 7:1; Raschi zu Joma 68b',
      ],
      [
        'haus2',
        'An Schabbat und Feiertagen saß der große Sanhedrin im Lehrhaus auf dem Berg.',
        'Rambam Sanhedrin 3:1; Tosefta Sanhedrin 7:1',
      ],
      [
        'weise',
        'Das Tor liegt im Osten wie am Zelt der Begegnung, der Aron im Westen, zum Haus hin.',
        'Rambam Tefilla 11:2; Bamidbar 3:38',
      ],
      [
        'annahme',
        'Jecheskel nennt hier keine Synagoge. Platz, Größe und Bau sind unsere Annahme. Der Saal folgt dem Projekt Azara.',
        'Projekt Azara',
        'https://moriahise.github.io/azara/',
      ],
    ],
  },
  ...DIENSTBLICKE,
  ...OPFERBLICKE,
  ...BROTBLICKE,
  ...RUTEBLICKE,
  {
    id: 'uebergang',
    gruppe: 'Zum Haus hinauf',
    name: 'Übergang der roten Kuh',
    he: 'כֶּבֶשׁ פָּרָה',
    unterzeile: 'Bögen über Bögen zum Ölberg',
    ort: von(UEBERGANG.x0 + 560, ACHSE, 1000, 12, 13, 0),
    fuss: { x: UEBERGANG.x0 + 14, y: ACHSE + 3, w: Math.PI / 2 },
    punkte: [
      ['weise', '»Bögen über Bögen, und ein Bogen über jedem Pfeiler«: Unter jedem Pfeiler ist es hohl, wegen eines verborgenen Grabes in der Tiefe.', 'Para 3:6; Rambam Para Aduma 3:1'], // prettier-ignore
      ['weise', 'Die Kuh geht allein, ohne ein zweites Tier. Mit ihr gehen der Kohen und alle, die helfen.', 'Para 3:7; Middot 1:3'], // prettier-ignore
      ['weise', 'Neun rote Kühe gab es bisher. Die zehnte bereitet der König Maschiach.', 'Rambam Para Aduma 3:4'],
      ['weise', 'Das Tor, das nach Jecheskel verschlossen bleibt, ist nicht dieses Osttor des Berges. Es ist ein Tor am Hof oder am Heichal.', 'Jecheskel 44:1–2; Malbim zu Jecheskel 44:1; Metzudat David zu Jecheskel 44:1; Radak zu Jecheskel 47:2'], // prettier-ignore
      ['annahme', 'Alle Maße: 16 Ellen breit, 44 Ellen von Pfeiler zu Pfeiler.'],
    ],
  },
  {
    id: 'oelberg',
    gruppe: 'Zum Haus hinauf',
    name: 'Stätte am Ölberg',
    he: 'הַר הַמִּשְׁחָה',
    unterzeile: 'Tauchbad, Holzstoß und der Blick zum Heichal',
    ort: von(STAETTE.x0 + 60, ACHSE - 20, 330, 285, 20, 24),
    fuss: { x: STAETTE.x0 + 128, y: ACHSE - 12, w: -Math.PI / 2 - 0.05 },
    punkte: [
      ['weise', 'Die Ältesten gehen zu Fuß voraus. Ein Tauchbad ist dort, und auch dieser Platz ist unterhöhlt.', 'Para 3:7; Rambam Para Aduma 3:1'], // prettier-ignore
      ['weise', 'Holz von Zeder, Kiefer, Zypresse und Feige, geschichtet wie ein Turm mit Fenstern, die Front nach Westen.', 'Para 3:8'], // prettier-ignore
      ['weise', 'Der Kohen steht im Osten und blickt zum Eingang des Heichal. Dafür ist die Mauer niedrig.', 'Para 3:9; Middot 2:4; Raschi zu Jecheskel 40:5'], // prettier-ignore
      ['prophet', '»Der Ölberg spaltet sich in der Mitte, von Osten nach Westen.« Durch diese Schlucht fließt hier der Strom.', 'Secharja 14:4'], // prettier-ignore
      ['annahme', 'Dass der Strom durch diese Schlucht fließt, und alle Maße. Das Verbrennen zeigen wir nicht.'],
    ],
  },
  {
    id: 'strom',
    gruppe: 'Zum Haus hinauf',
    name: 'Strom aus dem Haus',
    he: 'נַחַל',
    unterzeile: 'Nach Osten und nach Westen',
    ort: von(HAUS.x + 1500, HAUS.y, 23000, 322, 17),
    wege: [
      ['Zu Fuß nach Osten', 'strom-quelle'],
      ['Zu Fuß nach Westen', 'west-quelle'],
    ],
    punkte: [
      [
        'vers',
        'Unter der Schwelle quillt Wasser hervor und wird zum Strom, an beiden Ufern Bäume.',
        'Jecheskel 47:1–12',
      ],
      ['weise', 'Aus der Südseite des Berges tritt es hervor, erst so schmal wie aus dem Mund eines Kruges.', 'Radak zu Jecheskel 47:2; Joma 77b'], // prettier-ignore
      ['prophet', 'Die Hälfte fließt zum östlichen Meer, die Hälfte zum westlichen.', 'Secharja 14:8'],
      ['annahme', 'Höhe des Berges und Lauf des Wassers.'],
    ],
  },
  ...STROMBLICKE,
  ...WESTBLICKE,
  ...SAALBLICKE,
  ...STADTBLICKE,
  ...LANDBLICKE,
  ...BAHNBLICKE,
  ...WEGBLICKE,
];
// Was in Stadt und Hebe einen Platz zum Stehen hat, ist auch ein Reiseziel. Der Übergang der roten Kuh ist kein Weg für alle.
// Die Synagoge steht in jedem Viertel gleich um die Ecke; dorthin führt der Knopf im Viertel.
for (const { id, gruppe, name, fuss, stadt, gehen } of BLICKE)
  if (
    fuss &&
    !stadt &&
    !gehen &&
    typeof fuss !== 'function' &&
    !['uebergang', 'oelberg', 'berg', 'schiloach', 'synagoge'].includes(id)
  )
    dazu({ id, gruppe, name, blick: id, fuss: [fuss.x, fuss.y, fuss.w] });
export const FUSS = {
  punkte: [
    ['weise', 'Am Schabbat darf man die ganze Stadt durchgehen und noch 2.000 Ellen darüber hinaus.', 'Rambam Schabbat 27:1–2'], // prettier-ignore
  ],
};
export const MAUER = [
  ['prophet', '»Deine Mauern nennst du Heil und deine Tore Lob.«', 'Jeschajahu 60:18'],
  ['prophet', '»Offen soll Jerusalem daliegen.« Raschi: ohne Mauer, damit alle Platz finden, die kommen.', 'Secharja 2:8; Raschi zu Secharja 2:8'], // prettier-ignore
];
