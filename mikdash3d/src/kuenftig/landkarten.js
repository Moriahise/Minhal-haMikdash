// Die Karte des Landes im Menü und was dort zu lesen ist: das Ganze, die Orte der Grenze und jeder Stammesanteil mit
// seiner Hauptstadt. Dass jeder Anteil eine Hauptstadt hat, ist eine Vorgabe des Auftraggebers; Jecheskel nennt nur eine Stadt.
import { GRENZORTE, HAUPTSTADT, HEBE, STAEDTE, anteile } from './land.js';

const grad = Math.PI / 180,
  { min, max } = Math;
/** Blick auf einen Anteil, so breit wie nötig */
const aufStamm = (name) => (grenzen) => {
  const a = anteile(grenzen).find((q) => q.name === name),
    stadt = STAEDTE.find((s) => s.id === HAUPTSTADT[name]),
    x = grenzen === 'mass' ? 90 : stadt.x * 0.6 + (a.y1 < 0 ? 35 : -20) * 0.4;
  return { welt: 'land', x, y: (a.y0 + a.y1) / 2, d: grenzen === 'mass' ? 420 : 215, az: 0, el: 50 * grad };
};
// prettier-ignore
const NUMMER = { Dan: 1, Ascher: 2, Naftali: 3, Menasche: 4, Efrajim: 5, Reuven: 6, Jehuda: 7, Binjamin: 23, Schimon: 24, Jissachar: 25, Sevulun: 26, Gad: 27 };
// Stamm: hebräisch, Wort der Tora, Landschaft. Die Landschaft gilt für die Karte mit den Grenzen der Tora.
// prettier-ignore
const STAEMME = {
  Dan: ['דָּן', ['tora', '»Dan ist ein junger Löwe, er springt hervor aus dem Baschan.«', 'Dewarim 33:22'],
    'Vom Meer über das höchste Gebirge des Libanon, rund 3.000 Meter hoch, zu den Quellen des Orontes und weiter in die Steppe.'],
  Ascher: ['אָשֵׁר', ['tora', '»Er tauche in Öl seinen Fuß.«', 'Dewarim 33:24'],
    'Eine steile, grüne Küste, dahinter der Libanon. Zwischen ihm und dem Antilibanon liegt die breite Bekaa-Ebene.'],
  Naftali: ['נַפְתָּלִי', ['tora', '»Naftali, satt an Wohlgefallen.«', 'Dewarim 33:23'],
    'Von der Küste bei Zidon über die südliche Bekaa bis zum Gipfel des Chermon und in das Becken von Damaskus.'],
  Menasche: ['מְנַשֶּׁה', ['tora', '»Auch er wird zu einem Volk, auch er wird groß.«', 'Bereschit 48:19'],
    'Von der Küste bei Zor zu den Quellen des Jordan am Fuß des Chermon, dann die Höhen des Golan.'],
  Efrajim: ['אֶפְרַיִם', ['tora', '»Fruchtbar hat mich G-tt gemacht.« Daher kommt der Name Efrajim.', 'Bereschit 41:52'],
    'Die Bucht von Akko, die Berge des Galil und der Kinneret, gut 200 Meter unter dem Meer.'],
  Reuven: ['רְאוּבֵן', ['tora', '»Reuven lebe und sterbe nicht.«', 'Dewarim 33:6'],
    'Der Karmel, die Ebene von Jisreel und das Gilboa-Gebirge bis hinab zum Jordan.'],
  Jehuda: ['יְהוּדָה', ['tora', '»Nicht weicht das Zepter von Jehuda.«', 'Bereschit 49:10'],
    'Die Küstenebene des Scharon, das Bergland bei Schechem und der Jordangraben. Im Süden grenzt Jehuda an die Hebe.'],
  Binjamin: ['בִּנְיָמִן', ['tora', '»Geliebter des Ewigen; sicher wohnt er bei Ihm.«', 'Dewarim 33:12'],
    'Dünen am Meer, die Ebene von Be’er Schewa und die Wüste bis zum Salzmeer. Der erste Anteil südlich der Hebe.'],
  Schimon: ['שִׁמְעוֹן', ['prophet', 'Früher lag sein Anteil mitten in dem von Jehuda. Hier bekommt Schimon einen eigenen Streifen.', 'Jehoschua 19:9'],
    'Sand und Löss im nördlichen Negev, im Osten der Abbruch zum Salzmeer.'],
  Jissachar: ['יִשָּׂשכָר', ['tora', '»Er sah, dass die Ruhe gut war und das Land lieblich.«', 'Bereschit 49:15'],
    'Der mittlere Negev mit den beiden kleineren Kratertälern, dem Großen und dem Kleinen Machtesch.'],
  Sevulun: ['זְבוּלֻן', ['tora', '»Sevulun wohnt am Ufer der Meere.«', 'Bereschit 49:13'],
    'Das Bergland des Negev, die Schlucht des Nachal Zin und die Arava. Wasser fließt hier nur nach Regen.'],
  Gad: ['גָּד', ['tora', '»Gesegnet, der Gad weit macht!«', 'Dewarim 33:20'],
    'Die Höhen des Negev am Rand des großen Kraters. An der Südgrenze liegen die Quellen von Kadesch.'],
};
const stadtname = (id) => STAEDTE.find((s) => s.id === id).name.replace(/ \(.*/, '');
export const KARTENPUNKTE = [
  [
    'vorgabe',
    'Jeder Anteil bekommt eine Hauptstadt nach den Regeln der Blaupause. Jecheskel selbst nennt nur eine Stadt mit Namen.',
    'Jecheskel 48:35',
  ],
  [
    'karte',
    'Relief aus gemessenen Höhen, vierfach überhöht. Farben und Ufer wie heute nach ESA WorldCover, heutige Orte sind nicht eingezeichnet.',
    'Höhen: Copernicus GLO-90',
    'https://registry.opendata.aws/copernicus-dem/',
  ],
  ['annahme', 'Der Strom folgt dem leichtesten Weg bergab. Berechnet auf dem Gelände von heute.'],
  ['annahme', 'Die Karte zeigt die Weissagung. Über heutige Staaten, Eigentum oder Status sagt sie nichts.'],
];
const BLICKLAND = { welt: 'land', x: 25, y: -95, d: 590, az: 0, el: 62 * grad };
export const LANDBLICKE = [
  {
    id: 'land',
    gruppe: 'Das Land',
    name: 'Karte des Landes',
    he: 'אֶרֶץ יִשְׂרָאֵל',
    unterzeile: 'Dreizehn Streifen und die Städte der Blaupause',
    tipp: 'Stadt antippen: hinreisen. Fläche antippen: Stamm und Hauptstadt.',
    wege: [
      ['Mit der Bahn durchs Land', 'bahn'],
      ['Auf die Straßen', 'strassen'],
    ],
    ort: (g) => (g === 'mass' ? { welt: 'land', x: 60, y: -40, d: 1090, az: 0, el: 74 * grad } : BLICKLAND),
    punkte: [
      ['vers', 'Dan, Ascher, Naftali, Menasche, Efrajim, Reuven, Jehuda; die Hebe; Binjamin, Schimon, Jissachar, Sevulun, Gad.', 'Jecheskel 48:1–28'], // prettier-ignore
      ['weise', 'Alle Anteile sind gleich, wie die Reihen eines Weinbergs.', 'Raschi zu Jecheskel 45:1'],
      ...KARTENPUNKTE,
    ],
    zusatz: {
      raschi: [
        ['weise', 'Diese Karte: die Grenzen wie in der Tora, mit dem Jordan im Osten. Die Streifen teilen sich den Platz.', 'Jecheskel 47:15–20; Raschi zu Jecheskel 47:18'], // prettier-ignore
      ],
      mass: [
        ['weise', 'Diese Karte: jeder Streifen 75 Mil breit. Dann reicht das Land nach Norden bis an den Euphrat.', 'Sifrei Dewarim 315:3; Raschi zu Jecheskel 48:1; Zurat Beit HaMikdasch 80'], // prettier-ignore
        ['weise', 'Der Malbim sagt darum: Die Grenzen werden weiter als früher, und im Osten ist kein Ende genannt.', 'Malbim zu Jecheskel 47:15; 47:18'], // prettier-ignore
        ['annahme', 'Die Hauptstädte sind für die Karte mit den Grenzen der Tora gewählt. Hier liegen manche in einem anderen Streifen.'], // prettier-ignore
      ],
    },
  },
  {
    id: 'grenzen',
    gruppe: 'Das Land',
    name: 'Die Orte der Grenze',
    he: 'גְּבוּל הָאָרֶץ',
    unterzeile: 'Von Lewo Chamat bis zum Bach',
    grenzorte: true,
    raschi: true,
    tipp: 'Einen Ort antippen: näher heran. Das Fragezeichen heißt: Lage umstritten.',
    ort: () => BLICKLAND,
    punkte: [
      ['vers', 'Im Norden Lewo Chamat, Zedad und Chazar Enan, im Osten der Jordan, im Süden Tamar und Meriwat Kadesch, dann der Bach zum großen Meer.', 'Jecheskel 47:15–20; 48:28'], // prettier-ignore
      ['karte', 'Lewo Chamat steht hier bei Labweh. Viele Forscher halten das für wahrscheinlich, ganz sicher ist es nicht.', 'Encyclopaedia Judaica', 'https://www.encyclopedia.com/religion/encyclopedias-almanacs-transcripts-and-maps/lebo-hamath'], // prettier-ignore
      ['weise', 'Tamar ist nach Raschi die Palmenstadt Jericho, Meriwat Kadesch die Wüste Zin.', 'Raschi zu Jecheskel 47:19'], // prettier-ignore
      ['karte', 'Die Karte setzt Tamar bei En Chazewa an. Dort sind Festungen der Königszeit ausgegraben; die Gleichsetzung ist ein Vorschlag der Forschung.', 'Jewish Virtual Library, Ein Hatzeva', 'https://www.jewishvirtuallibrary.org/ein-hatzeva'], // prettier-ignore
      ['weise', 'Den Bach Ägyptens nennt ein Targum »Nilus Ägyptens«. Die Karte zeigt den Wadi el-Arisch.', 'Targum Jonatan zu Bamidbar 34:5', 'https://www.sefaria.org/Targum_Jonathan_on_Numbers.34.5'], // prettier-ignore
    ],
  },
  ...Object.entries(STAEMME).map(([name, [he, wort, text]]) => ({
    id: 'stamm-' + name.toLowerCase(),
    stamm: name,
    gruppe: 'Die zwölf Anteile',
    name: 'Anteil ' + name,
    he,
    unterzeile: 'Hauptstadt ' + stadtname(HAUPTSTADT[name]),
    ort: aufStamm(name),
    wege: [['Zur Hauptstadt ' + stadtname(HAUPTSTADT[name]), HAUPTSTADT[name]], ['Feld und Herde', 'feld-' + name.toLowerCase()], ['Zum Bahnhof', 'bahn@' + HAUPTSTADT[name]]], // prettier-ignore
    punkte: [
      ['vers', `»${name}: ein Anteil«, einer von zwölf gleichen Streifen von Osten nach Westen.`, 'Jecheskel 48:' + NUMMER[name]], // prettier-ignore
      wort,
    ],
    zusatz: {
      raschi: [['karte', text, 'Höhen: Copernicus GLO-90', 'https://registry.opendata.aws/copernicus-dem/']],
      mass: [['annahme', 'Im vollen Maß liegt der Streifen an einer anderen Stelle. Die Hauptstadt ist für die Grenzen der Tora gewählt.']], // prettier-ignore
    },
  })),
];
/** Ein Ort, den man auf der Karte angetippt hat, aus der Nähe */
export const naheBei = (x, y, d = 130) => ({ welt: 'land', x: max(-400, min(400, x)), y, d, az: 0, el: 48 * grad });
export const HEBEBLICK = { welt: 'land', x: 0, y: (HEBE.kohanim[0] + HEBE.stadt[1]) / 2, d: 95, az: 0, el: 55 * grad };
export { GRENZORTE };
