// Die Städte der Blaupause im Menü und was bei ihnen zu lesen ist. Zahlen kommen aus dem Entwurf selbst.
// a = Ellen von der Mitte zur großen Straße hin, b = quer dazu; dreh = Grad neben dem Blick zur Mitte.
import { STAEDTE, STAMM_VON } from './land.js';

const GRUPPE = 'Städte im Land';
/** Rechnet einen Blick, der an der Hauptachse der Stadt hängt, in Stadtkoordinaten um */
export function blickImOrt(ort, { a = 0, b = 0, d, el, dreh = 0, h = 0, w = 0, steg, ufer }, fuss) {
  if (ufer) {
    // Am Meer: ufer = Ellen landeinwärts vom Wasser, Blick hinaus
    const u = ort.ufer,
      [x, y] = [u.x - ufer * Math.cos(u.w) - b * Math.sin(u.w), u.y - ufer * Math.sin(u.w) + b * Math.cos(u.w)],
      az = u.w + Math.PI / 2 + (dreh * Math.PI) / 180;
    return fuss
      ? { welt: 'ort', fuss: { x, y, w: az, neigung: -0.03 } }
      : { welt: 'ort', x, y, h, d, az, el: (el * Math.PI) / 180 };
  }
  if (steg !== undefined) a = ort.kanal.stege[steg].a;
  const [x, y] = ort.aus(a, b),
    // Blick von der großen Straße auf die Mitte
    az = Math.atan2(-Math.cos(ort.vorn), Math.sin(ort.vorn)) + (dreh * Math.PI) / 180;
  return fuss
    ? { welt: 'ort', fuss: { x, y, w: az + (w * Math.PI) / 180, neigung: 0.06 } }
    : { welt: 'ort', x, y, h, d: d ?? ort.radius * 2.1, az, el: (el * Math.PI) / 180 };
}
const zahl = (n) => n.toLocaleString('de-DE');
/** Sätze, die für jede Stadt aus ihrem Entwurf folgen */
export function punkteAusPlan(ort) {
  const { kennzahlen: k, osm_stand: stand } = ort.plan;
  return [
    [
      'vorgabe',
      `Entwurf der Blaupause: Platz für rund ${zahl(Math.round(k.einwohner / 100) * 100)} Menschen, ${zahl(ort.bauten.length)} Häuser, ${k.synagogen_plan} Synagogen. Wagen fahren mit Strom und nur auf den Ringstraßen, die Achsen gehören den Fußgängern.`,
    ],
    ['weise', 'Rund um eine Stadt bleiben 25 Ellen frei von Bäumen, »der Schönheit der Stadt wegen«.', 'Bawa Batra 2:7; Rambam Schechenim 10:1'], // prettier-ignore
    [
      'annahme',
      `Das Gelände ist echt (Höhen: Copernicus; Straßen und Orte: OpenStreetMap${stand ? ', Stand ' + stand.split('-').reverse().join('.') : ''}). Orte von heute bleiben unberührt und sind nicht eingezeichnet. Ob hier gebaut werden darf, ist nicht geprüft.`,
    ],
  ];
}
const UMZUG = ['prophet', '»In den Städten des Berglands, der Schefela und des Negev … ziehen wieder Herden vorüber.«', 'Jirmejahu 33:13']; // prettier-ignore
const HOCH = ['weise', 'Die Synagoge steht an der höchsten Stelle und überragt alle Häuser.', 'Rambam Tefilla 11:2; Schulchan Aruch Orach Chajim 150:2']; // prettier-ignore

const AUSLAND = (wo) => ['annahme', `Dieser Ort liegt heute ${wo}. Der Entwurf folgt nur den Grenzen der Weissagung und sagt nichts über heutige Staaten oder Eigentum.`]; // prettier-ignore

// prettier-ignore
const TEXTE = {
  engedi: ['עֵין גֶּדִי', 'Am Salzmeer', [
    ['schrift', '»Eine Hennatraube ist mein Freund mir, in den Weinbergen von En Gedi.«', 'Schir HaSchirim 1:14'],
    ['vers', 'Das Salzmeer wird geheilt. Von En Gedi bis En Eglajim stehen Fischer und breiten Netze aus.', 'Jecheskel 47:8–10'],
    ['weise', 'Am Ufer sind Plätze, um die Netze in der Sonne zu trocknen.', 'Metzudat David zu Jecheskel 47:10'],
    ['annahme', 'Höhe und Ufer des Meeres sind wie heute.'],
  ]],
  tekoa: ['תְּקוֹעַ', 'Am Rand der Wüste', [
    ['prophet', 'Von hier kam die kluge Frau zu König David.', 'II Schmuel 14:2'],
    ['prophet', 'Der Prophet Amos war einer der Hirten von Tekoa.', 'Amos 1:1'],
  ]],
  baal_hazor: ['בַּעַל חָצוֹר', 'Hoch im Bergland', [['prophet', 'Hier ließ Awschalom seine Schafe scheren.', 'II Schmuel 13:23'], UMZUG]],
  adullam: ['עֲדֻלָּם', 'Schefela', [['prophet', 'In die Höhle Adullam floh David; seine Brüder kamen zu ihm hinab.', 'I Schmuel 22:1'], UMZUG]],
  schaarajim: ['שַׁעֲרַיִם', 'Über dem Ela-Tal', [
    ['prophet', 'Nach dem Sieg Davids fielen die fliehenden Pelischtim auf dem Weg nach Scha’arajim.', 'I Schmuel 17:52'],
    ['annahme', 'Dass der alte Ort hier lag, ist umstritten.'],
  ]],
  keila: ['קְעִילָה', 'Schefela', [['prophet', 'David rettete die Bewohner von Keila.', 'I Schmuel 23:5'], UMZUG]],
  gat: ['גַּת', 'Schefela', [['prophet', 'Aus Gat kam Goljat. Später fand David beim König von Gat Zuflucht.', 'I Schmuel 17:4; 27:2–3']]],
  ziklag: ['צִקְלַג', 'Schefela', [
    ['prophet', 'Ziklag wurde David gegeben und gehörte seitdem den Königen von Jehuda.', 'I Schmuel 27:6'],
    ['annahme', 'Wo Ziklag lag, ist ungeklärt.'],
  ]],
  sif: ['זִיף', 'Bergland von Jehuda', [['prophet', 'David wohnte in den Bergen der Wüste Sif.', 'I Schmuel 23:14']]],
  maon: ['מָעוֹן', 'Bergland von Jehuda', [['prophet', 'In der Wüste Maon war David mit seinen Leuten. Von hier kam auch Nawal mit seinen Herden.', 'I Schmuel 23:24; 25:2']]],
  beerscheba: ['בְּאֵר שֶׁבַע', 'Tor zum Negev', [
    ['tora', 'Awraham pflanzte hier einen Eschel. Den Namen gab der Schwur am Brunnen.', 'Bereschit 21:31–33; 26:33'],
    ['prophet', '»Von Dan bis Be’er Schewa« heißt: das ganze Land.', 'II Schmuel 24:2'],
  ]],
  neu_lachisch: ['קִרְיַת לָכִישׁ', 'Neu, Schefela', [UMZUG, ['annahme', 'Eine neue Stadt; der Name ist ein Arbeitstitel.']]],
  neu_negev_nord: ['עִיר דָּוִד הַנֶּגֶב', 'Neu, Negev', [UMZUG, ['annahme', 'Eine neue Stadt; der Name ist ein Arbeitstitel.']]],
  neu_arava: ['נְוֵה עֲרָבָה', 'Neu, in der Arava', [
    ['prophet', '»Freuen sollen sich Wüste und Öde, die Arava juble und blühe.«', 'Jeschajahu 35:1'],
    ['annahme', 'Eine neue Stadt; der Name ist ein Arbeitstitel.'],
  ]],
  lewo_chamat: ['לְבוֹא חֲמָת', 'Bei den Quellen des Orontes', [
    ['schrift', 'David versammelte ganz Israel bis nach Lewo Chamat, um die Lade zu holen.', 'I Diwrei HaJamim 13:5'],
    ['vers', 'Ein Ort der Nordgrenze.', 'Jecheskel 47:20; 48:1'],
    ['karte', 'Der alte Ort wird meist bei Labweh gesucht. Ganz sicher ist das nicht.', 'Encyclopaedia Judaica', 'https://www.encyclopedia.com/religion/encyclopedias-almanacs-transcripts-and-maps/lebo-hamath'],
    AUSLAND('im Libanon'),
  ]],
  berotai: ['בֵּרֹתַי', 'Am Rand der Bekaa', [
    ['prophet', 'Aus Berotai brachte König David sehr viel Erz.', 'II Schmuel 8:8'],
    ['vers', 'Berota steht auch in der Liste der Nordgrenze.', 'Jecheskel 47:16'],
    ['annahme', 'Die Lage bei Brital ist nur ein Vorschlag nach dem ähnlichen Namen.'],
    AUSLAND('im Libanon'),
  ]],
  neu_naftali: ['עִיר נַפְתָּלִי', 'Neu, über der südlichen Bekaa', [
    UMZUG,
    ['karte', 'Unten in der Ebene liegt Kamid el-Loz. Ausgegraben sind dort Paläste und Tempel der alten Stadt Kumidi. In der Schrift kommt sie nicht vor.', 'LMU München, Kamid el-Loz', 'https://www.pekuli.vfp-archaeologie.lmu.de/the-site/index.html'],
    ['annahme', 'Eine neue Stadt; der Name ist ein Arbeitstitel.'],
    AUSLAND('im Libanon'),
  ]],
  awel_bet_maacha: ['אָבֵל בֵּית מַעֲכָה', 'Über der Hule-Ebene', [
    ['prophet', 'Eine kluge Frau rettete die Stadt vor Joaw. Sie nannte sie »eine Stadt und Mutter in Israel«.', 'II Schmuel 20:16–22'],
    ['karte', 'Der Hügel wird seit 2013 ausgegraben. Gefunden wurden auch Schichten aus der Zeit der ersten Könige.', 'Hebräische Universität Jerusalem', 'https://archaeology.huji.ac.il/node/97324'],
  ]],
  chazor: ['חָצוֹר', 'Am Hang über der Hule-Ebene', [
    ['prophet', '»Chazor war früher das Haupt all dieser Königreiche.«', 'Jehoschua 11:10'],
    ['prophet', 'König Schlomo baute Chazor aus.', 'I Melachim 9:15'],
    ['annahme', 'Der alte Hügel mit den Grabungen bleibt frei. Die neue Stadt liegt südlich davon.'],
  ]],
  jisreel: ['יִזְרְעֶאל', 'In der großen Ebene', [
    ['prophet', '»Die Erde antwortet mit Korn, Most und Öl, und sie antworten Jisreel.«', 'Hoschea 2:24'],
    ['prophet', 'An der Quelle bei Jisreel lagerte Israel vor der letzten Schlacht Schauls.', 'I Schmuel 29:1'],
    ['karte', 'Auf dem alten Hügel fand man eine große befestigte Anlage der Königszeit. Ihr genaues Alter ist umstritten.', 'Tel Jezreel, Überblick der Grabungen', 'https://en.wikipedia.org/wiki/Tel_Jezreel'],
  ]],
  ramot_negev: ['רָמוֹת נֶגֶב', 'Neu, im Sand des Negev', [
    ['prophet', 'David schickte den Ältesten von Ramot Negev einen Teil der Beute.', 'I Schmuel 30:26–27'],
    ['tora', 'In dieser Gegend wird auch der Brunnen Rechowot gesucht: »Nun hat uns der Ewige Raum geschaffen.«', 'Bereschit 26:22'],
    ['annahme', 'Wo der alte Ort lag, ist unbekannt; der Name ist ein Arbeitstitel.'],
  ]],
  jerachmeel: ['עִיר הַיְּרַחְמְאֵלִי', 'Neu, im mittleren Negev', [
    ['prophet', 'Auch die Städte der Jerachmeeli bekamen von David einen Teil der Beute.', 'I Schmuel 30:29'],
    ['annahme', 'Dass sie hier lagen, legt nur der ähnliche Name Jerucham nahe. Der Name der Stadt ist ein Arbeitstitel.'],
  ]],
  kadesch: ['קָדֵשׁ בַּרְנֵעַ', 'An der Südgrenze', [
    ['tora', 'In Kadesch lagerte Israel in der Wüste. Dort kam Wasser aus dem Felsen.', 'Bamidbar 20:1–11'],
    ['vers', 'Bis zu den Wassern von Meriwat Kadesch reicht die Grenze von Gad.', 'Jecheskel 48:28'],
    ['karte', 'Am Tell el-Qudeirat wurden Festungen der Königszeit ausgegraben. Die meisten Forscher halten ihn für Kadesch Barnea.', 'Biblical Archaeology Society', 'https://www.biblicalarchaeology.org/daily/biblical-sites-places/biblical-archaeology-places/wilderness-wanderings-where-is-kadesh/'],
    AUSLAND('in Ägypten, auf dem Sinai'),
  ]],
};
const JERICHO = [
  ['tora', '»Die Ebene von Jericho, die Palmenstadt.«', 'Dewarim 34:3'],
  ['prophet', 'Über den Wiederaufbau der alten Stadt sprach Jehoschua einen Fluch. Darum bleibt ihr Hügel frei.', 'Jehoschua 6:26'],
  ['weise', 'Auch eine andere Stadt darf nicht »Jericho« heißen. Diese ist nur nach der Ebene benannt, als Arbeitstitel.', 'Sanhedrin 113a; Raschi zu Sanhedrin 113a'],
  ['weise', 'Zog eine der Priesterwachen nach Jerusalem hinauf, kam die halbe Wache aus Jericho. Sie versorgte die Brüder dort mit Wasser und Speise.', 'Taanit 27a'],
  ['weise', 'Der beste Boden bei Jericho maß 500 mal 500 Ellen. Er war für den bestimmt, in dessen Anteil das Heiligtum gebaut wird. So groß ist der Palmengarten vor der Stadt.', 'Raschi zu Bamidbar 10:32; Sifrei Bamidbar 81'],
  ['annahme', 'Kanal, Palmen, Halbrund und Rundbau folgen dem Bild des Auftraggebers. Das Halbrund ist hier das »Haus der halben Wache« mit Speichern für Wasser und Brot; ein solches Haus nennt keine Quelle.'],
]; // prettier-ignore
const MASSADA = [
  ['prophet', 'David wohnte in den Bergfesten der Wüste. Ob Massada eine davon war, ist nicht belegt.', 'I Schmuel 23:14; 24:1'],
  HOCH,
  ['prophet', '»Freuen sollen sich Wüste und Öde, die Arava juble und blühe.«', 'Jeschajahu 35:1'],
  ['vers', 'Das Salzmeer unten wird geheilt, voller Fische. Sümpfe und Lachen bleiben für das Salz.', 'Jecheskel 47:8–11'],
  ['annahme', 'Terrassen, Bogengang, Auffahrt und Rondell folgen dem Bild des Auftraggebers. Die alte Festung bleibt unberührt; die Stadt liegt an ihrem Fuß, nordöstlich.'],
]; // prettier-ignore

const NAME = Object.fromEntries(STAEDTE.map((s) => [s.id, s.name.replace(/ \(.*/, '')]));
const allgemein = Object.entries(TEXTE).map(([id, [he, unterzeile, punkte]]) => ({
  id,
  stadt: id,
  gruppe: GRUPPE,
  name: NAME[id],
  he,
  unterzeile: STAMM_VON[id] ? `Hauptstadt von ${STAMM_VON[id]} · ${unterzeile}` : unterzeile,
  ort: { el: 27, dreh: 24 },
  fuss: { a: 0.75 }, // Anteil des Platzhalbmessers: am Rand des Platzes, Blick zur Mitte
  punkte,
}));
export const STADTBLICKE = [
  {
    id: 'engedi-ufer',
    stadt: 'engedi',
    gruppe: GRUPPE,
    name: 'En Gedi: am Ufer',
    he: 'עַל שְׂפַת הַיָּם',
    unterzeile: 'Fischer, Netze und Boote',
    ort: { ufer: 60, d: 330, el: 13, dreh: -52 },
    fuss: { ufer: 95, b: -30, dreh: 24 },
    zuFuss: 'Am Ufer von En Gedi',
    wege: [['Zum Strom, wo er ins Meer kommt', 'strom-muendung']],
    punkte: [
      ['vers', '»Fischer werden an ihm stehen, von En Gedi bis En Eglajim, ein Platz zum Ausbreiten der Netze.«', 'Jecheskel 47:10'],
      ['prophet', 'En Gedi ist Chazezon Tamar.', 'II Diwrei HaJamim 20:2'],
      ['weise', 'Man breitet die Netze aus, damit sie in der Sonne trocknen.', 'Metzudat David zu Jecheskel 47:10'],
      ['annahme', 'Höhe und Ufer des Meeres sind wie heute.'],
    ],
  }, // prettier-ignore
  {
    id: 'jericho',
    stadt: 'jericho',
    gruppe: GRUPPE,
    name: 'Ebene von Jericho',
    he: 'בִּקְעַת יְרֵחוֹ',
    unterzeile: 'Palmen, Kanal und das Halbrund',
    ort: { a: 330, b: 0, d: 560, el: 15, dreh: 7, h: 14 },
    fuss: { steg: 0 }, // auf dem ersten Steg über dem Kanal
    punkte: JERICHO,
  },
  {
    id: 'jericho-oben',
    stadt: 'jericho',
    gruppe: GRUPPE,
    name: 'Ebene von Jericho von oben',
    he: 'בִּקְעַת יְרֵחוֹ',
    unterzeile: 'Stadt, Felswand und Palmengarten',
    ort: { a: 300, d: 4300, el: 24, dreh: -8 },
    fuss: { a: 210, b: 30, w: 0 },
    zuFuss: 'Vor dem Haus der halben Wache',
    punkte: [JERICHO[0], JERICHO[1], JERICHO[4], ['prophet', 'Elischa heilte die Quelle bei Jericho; ihr Wasser ist gut bis heute.', 'II Melachim 2:19–22'], ['weise', 'Von Jericho aus hörte man das große Tor des Heiligtums und roch den Duft der Ketoret.', 'Tamid 3:8']], // prettier-ignore
  },
  {
    id: 'massada',
    stadt: 'massada',
    gruppe: GRUPPE,
    name: 'Massada',
    he: 'מְצָדָה',
    unterzeile: 'Stadt auf Terrassen',
    ort: { a: 250, b: 0, d: 900, el: 21, dreh: 6, h: 30 },
    fuss: { a: 290, b: 0, w: 0 },
    punkte: MASSADA,
  },
  {
    id: 'massada-oben',
    stadt: 'massada',
    gruppe: GRUPPE,
    name: 'Massada von oben',
    he: 'מְצָדָה',
    unterzeile: 'Stadt, alte Festung und Salzmeer',
    ort: { a: 0, d: 4300, el: 19, dreh: -38 },
    fuss: { a: 111, b: 0, w: 165 },
    zuFuss: 'Massada, oberste Terrasse',
    punkte: [MASSADA[4], MASSADA[3], ['vers', 'Fischer stehen am Ufer und breiten Netze aus.', 'Jecheskel 47:10']],
  },
  ...allgemein,
];
