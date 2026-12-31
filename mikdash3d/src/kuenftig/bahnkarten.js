// Unterwegs im Land: die Bahn zwischen den Hauptstädten und die Halte auf dem Feld, und was dort zu lesen ist.
// Wege und Knöpfe während der Fahrt baut die Oberfläche (oberflaechen/kuenftig/index.js) aus dem Stand des Zuges.
import { FLUR } from './bahn.js';

// prettier-ignore
const FRUCHT = {
  3: ['Zum Weinberg', 'Weinberg'], 4: ['Zu den Ölbäumen', 'Ölbäume'],
  5: ['Zu den Feigen', 'Feigenbäume'], 6: ['Zu den Granatäpfeln', 'Granatapfelbäume'], 7: ['Zu den Datteln', 'Dattelpalmen'],
};
export const fruchtknopf = (stamm) => FRUCHT[FLUR[stamm].frucht][0];
// Was die Gegend am Halt heute ist, nach Höhen (Copernicus) und Bodenbedeckung (ESA WorldCover)
// prettier-ignore
const GEGEND = {
  Dan: 'Offene Steppe auf 950 Metern, östlich der Quellen des Orontes. Hier regnet es wenig.',
  Ascher: 'Die Hochebene der Bekaa auf 1.090 Metern, zwischen Libanon und Antilibanon. Bauern bestellen sie bis heute.',
  Naftali: 'Felder und Obstgärten im Süden der Bekaa, auf 970 Metern.',
  Menasche: 'Der Hang über dem Hule-Tal, mit Hainen und kleinen Feldern.',
  Efrajim: 'Hügel nordwestlich des Kinneret, 200 Meter über dem Meer.',
  Reuven: 'Weiden und Haine am Rand des Berglands, südlich der Ebene von Jisreel.',
  Jehuda: 'Bergland bei Schechem: Terrassen, Busch und einzelne Bäume.',
  Binjamin: 'Löss im nördlichen Negev, heute ohne dichten Bewuchs.',
  Schimon: 'Löss im Negev, flach und trocken.',
  Jissachar: 'Hochfläche im mittleren Negev, 540 Meter hoch.',
  Sevulun: 'Ein trockenes Tal im Bergland des Negev.',
  Gad: 'Wüste im Süden, nicht weit von Kadesch.',
};
const HE = { Dan: 'דָּן', Ascher: 'אָשֵׁר', Naftali: 'נַפְתָּלִי', Menasche: 'מְנַשֶּׁה', Efrajim: 'אֶפְרַיִם', Reuven: 'רְאוּבֵן', Jehuda: 'יְהוּדָה', Binjamin: 'בִּנְיָמִן', Schimon: 'שִׁמְעוֹן', Jissachar: 'יִשָּׂשכָר', Sevulun: 'זְבוּלֻן', Gad: 'גָּד' }; // prettier-ignore
const HERDE = {
  rind: [
    'weise',
    'Im bewohnten Land zieht man kein Kleinvieh auf, damit es die Felder anderer nicht abweidet. Rinder sind erlaubt. Darum weiden hier Rinder.',
    'Bawa Kamma 7:7; 79b',
  ],
  schaf: [
    'weise',
    'Schafe und Ziegen weiden in den Wildnissen, fern von den Feldern anderer. Darum steht diese Herde in der Steppe.',
    'Bawa Kamma 7:7; Rambam Niskei Mamon 5:2',
  ],
};
const FELDER = Object.entries(FLUR).map(([stamm, f]) => ({
  id: 'feld-' + stamm.toLowerCase(),
  gruppe: 'Felder und Herden',
  bahn: true,
  feld: stamm,
  name: 'Feld und Herde in ' + stamm,
  he: 'שְׂדֵה ' + HE[stamm],
  unterzeile: `${f.korn === 1 ? 'Weizen' : 'Gerste'}, ${FRUCHT[f.frucht][1]}, ${f.herde === 'rind' ? 'Rinder' : 'Schafe und Ziegen'}`,
  tipp: 'Selbst gehen: »Gehen« halten oder Taste W. Ernte das Feld, zähle die Herde.',
  punkte: [
    ['karte', GEGEND[stamm], 'ESA WorldCover 2021', 'https://esa-worldcover.org/en'],
    ['weise', 'Wenn das Land künftig verteilt wird, bekommt jeder Anteil an Berg, Niederung und Tal.', 'Bawa Batra 122a'],
    ['tora', 'Weizen, Gerste, Weinstock, Feige, Granatapfel, Ölbaum und Dattelhonig: Dafür ist das Land gerühmt.', 'Dewarim 8:8'],
    ['tora', 'Die Ecke des Feldes schneidet man nicht. Sie gehört dem Armen und dem Fremden.', 'Wajikra 23:22'],
    ['weise', 'Mindestens ein Sechzigstel bleibt stehen. Hier ist es mehr, am Ende des Feldes.', 'Pea 1:2–3'],
    HERDE[f.herde],
    ['prophet', '»Noch werden die Schafe an der Hand des Zählenden vorüberziehen.«', 'Jirmejahu 33:13'],
    ['weise', 'Man lässt die Tiere einzeln durch eine enge Tür und zählt mit dem Stab. Das zehnte bekommt einen roten Strich: »Dies ist der Zehnte.«', 'Bechorot 9:7; Rambam Bechorot 7:1'],
    ...(f.herde === 'schaf' ? [['weise', 'Die Mütter stehen draußen und rufen, damit die Jungen von selbst hinausgehen.', 'Rambam Bechorot 7:1']] : []),
    ['annahme', 'Lage, Größe und Pflanzen dieses Feldes. Gezählt werden im Modell alle Tiere, nach der Regel nur die Jungen dieses Jahres.'],
  ],
})); // prettier-ignore
export const BAHNBLICKE = [
  {
    id: 'bahn',
    gruppe: 'Unterwegs im Land',
    bahn: true,
    name: 'Mit der Bahn durchs Land',
    he: 'מְסִלָּה',
    unterzeile: 'Von Lewo Chamat bis Kadesch, zum Mitfahren',
    tipp: 'Umsehen: ziehen. Im Wagen gehen: »Gehen« halten oder Taste W.',
    punkte: [
      ['prophet', '»Jedes Tal wird sich heben, jeder Berg und Hügel sich senken.«', 'Jeschajahu 40:4'],
      ['weise', 'Raschi: Es ist der Weg nach Jerusalem für die Heimkehrenden. Radak liest es als Gleichnis: Sie werden keine Mühe haben. Von einer Bahn spricht der Vers nicht.', 'Raschi zu Jeschajahu 40:3; Radak zu Jeschajahu 40:4'],
      ['tora', '»Bereite dir den Weg«: Zu den Zufluchtsstädten müssen die Wege gerichtet sein.', 'Dewarim 19:3; Makkot 2:5'],
      ['vorgabe', 'Die Bahn verbindet die Hauptstädte der zwölf Anteile und Jerusalem. Sie fährt nur mit Strom.'],
      ['vers', 'Das Land der Kohanim und Leviim wird nicht verkauft und nicht getauscht. Die Bahn fährt darum herum.', 'Jecheskel 48:14'],
      ['weise', 'Auch der freie Raum um jede Stadt bleibt frei. Der Bahnhof liegt davor.', 'Arachin 9:8; Rambam Schmita weJowel 13:4'],
      ['weise', 'Am Freitag reist man nur so weit, dass man rechtzeitig zum Schabbat ankommt. Am Schabbat steht der Zug.', 'Schulchan Aruch Orach Chajim 249:1'],
      ['karte', 'Rund 670 Kilometer auf dem gemessenen Gelände von heute, davon rund 50 im Tunnel und 80 auf Brücken.', 'Höhen: Copernicus GLO-90', 'https://registry.opendata.aws/copernicus-dem/'],
      ['annahme', 'Verlauf, Tempo (höchstens 200 km/h) und Bahnhöfe. Gerechnet ist der leichteste Weg ohne Rücksicht auf heutige Orte.'],
      ['annahme', 'Sonnenfelder am Weg: Jeder Anteil versorgt seine Hauptstadt und trägt ein Zwölftel für Jerusalem bei, auf kargem Land und Weide, möglichst nicht auf Äckern. Vorbild sind die zwölf Statthalter Schelomos, jeder für einen Monat.', 'I Melachim 4:7'],
    ],
  },
  ...FELDER,
]; // prettier-ignore
