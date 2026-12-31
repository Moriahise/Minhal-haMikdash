// Was bei jedem Blick auf das künftige Jerusalem und das Land zu lesen ist. Jeder Satz hat seine Stufe, damit nichts
// vermischt wird: was der Vers sagt, was Erklärer sagen, was als Bauregel vorgegeben ist und was nur Annahme ist.
import { HALB, HAUS, HEILIG, NORDRAND } from './masse.js';
import { FELD } from './plan.js';
import { STADTBLICKE } from './ortkarten.js';
import { LANDORTE, ACHSE, KOHENSPALTEN, ORTE, STAETTE, UEBERGANG, VERSATZ } from './hebe.js';

export const STUFE = {
  tora: 'Tora',
  vers: 'Jecheskel',
  prophet: 'Propheten',
  schrift: 'Schriften',
  weise: 'Weise und Erklärer',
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
export const BLICKE = [
  {
    id: 'stadt',
    gruppe: 'Jerusalem',
    name: 'Die ganze Stadt',
    he: 'יְרוּשָׁלַיִם',
    unterzeile: '4.500 Ruten je Seite, zwölf Tore',
    ort: von(0, 1000, 41000, 24, 44),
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
      ['vorgabe', 'Bahn, Bus und Rad fahren mit Strom bis zum Schiloach. Zu beiden Seiten führen Stufen hinauf.'],
      [
        'annahme',
        'Verlauf, Breite und Bahnhof. Der Hang ist steiler als heutige Straßen; mit welcher Technik man dort fährt, ist offen.',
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
    punkte: [
      ['vers', '500 Ruten im Geviert, auf einem sehr hohen Berg.', 'Jecheskel 40:2; 42:20'],
      [
        'weise',
        'Das ist sechsunddreißigmal der alte Berg; die Linien am Boden zeigen es.',
        'Raschi zu Jecheskel 42:20',
      ],
      ['weise', 'Die Mauer ist nur eine Rute hoch. So sieht man von außen das ganze Haus, »das ist seine Zierde«.', 'Jecheskel 40:5; Metzudat David zu Jecheskel 40:5; Malbim zu Jecheskel 40:5'], // prettier-ignore
      ['vers', 'Um die Mauer bleiben fünfzig Ellen frei.', 'Jecheskel 45:2'],
      ['annahme', 'Das Haus ist unser Modell nach Middot. Höfe und Kammern nach Jecheskel 40–43 folgen als eigenes Paket.'], // prettier-ignore
    ],
  },
  {
    id: 'haus',
    gruppe: 'Zum Haus hinauf',
    name: 'Das Haus von Osten',
    he: 'הַבַּיִת',
    unterzeile: 'Blick auf Höfe und Heichal',
    ort: von(HAUS.x + 40, HAUS.y - 40, 620, 300, 24, 20),
    punkte: [
      ['prophet', '»Fest steht der Berg des Hauses auf dem Gipfel der Berge, und alle Völker strömen zu ihm.«', 'Jeschajahu 2:2'], // prettier-ignore
      ['weise', 'Ein Teil des Berges ist für Israel, die übrigen fünfunddreißig sind für die siebzig Völker.', 'Malbim zu Jecheskel 42:20'], // prettier-ignore
      ['annahme', 'Das Haus ist unser Modell nach Middot. Hinein führt die Ansicht »Das Mikdash erleben«.'],
    ],
  },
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
  ...STADTBLICKE,
  {
    id: 'land',
    gruppe: 'Das Land',
    name: 'Karte des Landes',
    he: 'אֶרֶץ יִשְׂרָאֵל',
    unterzeile: 'Dreizehn Streifen und die Städte der Blaupause',
    ort: { welt: 'land', ...von(0, -70, 560, 0, 66) },
    weit: { welt: 'land', ...von(40, -40, 1090, 0, 74) }, // für das volle Maß
    punkte: [
      ['vers', 'Dan, Ascher, Naftali, Menasche, Efrajim, Reuven, Jehuda; die Hebe; Binjamin, Schimon, Jissachar, Sevulun, Gad.', 'Jecheskel 48:1–28'], // prettier-ignore
      ['weise', 'Alle Anteile sind gleich, wie die Reihen eines Weinbergs.', 'Raschi zu Jecheskel 45:1'],
      ['vorgabe', 'Rote Punkte: die sechzehn Städte der Blaupause an ihrem dort geplanten Ort. Näher heran erscheinen die Namen. Besuchen kann man jede unter »Städte im Land«.'], // prettier-ignore
    ],
    zusatz: {
      raschi: [
        ['weise', 'Diese Karte: die Grenzen wie in der Tora, mit dem Jordan im Osten. Die Streifen teilen sich den Platz.', 'Jecheskel 47:15–20; Raschi zu Jecheskel 47:18'], // prettier-ignore
        ['annahme', 'Die Lage der alten Grenzorte ist nicht sicher.'],
      ],
      mass: [
        ['weise', 'Diese Karte: jeder Streifen 75 Mil breit. Dann reicht das Land nach Norden bis an den Euphrat.', 'Sifrei Dewarim 315:3; Raschi zu Jecheskel 48:1; Zurat Beit HaMikdasch 80'], // prettier-ignore
        ['weise', 'Der Malbim sagt darum: Die Grenzen werden weiter als früher, und im Osten ist kein Ende genannt.', 'Malbim zu Jecheskel 47:15; 47:18'], // prettier-ignore
      ],
    },
  },
];
export const FUSS = {
  punkte: [
    ['weise', 'Am Schabbat darf man die ganze Stadt durchgehen und noch 2.000 Ellen darüber hinaus.', 'Rambam Schabbat 27:1–2'], // prettier-ignore
  ],
};
export const MAUER = [
  ['prophet', '»Deine Mauern nennst du Heil und deine Tore Lob.«', 'Jeschajahu 60:18'],
  ['prophet', '»Offen soll Jerusalem daliegen.« Raschi: ohne Mauer, damit alle Platz finden, die kommen.', 'Secharja 2:8; Raschi zu Secharja 2:8'], // prettier-ignore
];
