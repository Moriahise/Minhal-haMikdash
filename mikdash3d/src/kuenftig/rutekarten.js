// »Mit der Messrute durch das Haus«: dem Weg des Propheten nach (Jecheskel 40:35–42:14; 46:19–20), Halt für Halt.
// Man steht still, sieht sich um und misst; jede Schnur ist so lang wie ihre Zahl.
// Der Mann mit der Rute (40:3) geht als Schatten voraus; mann = [x, y, Höhe, Neigung der Rute].
// Alle Punkte liegen auf dem Blatt des Hauses [x, y, Höhe]; welt() trägt sie in die Landschaft.
import { GIPFEL } from './hebe.js';
import { BAU, GESCHOSS, HOCH, WENDEL, nachWelt } from './jecheskel.js';

const { PI, cos, sin } = Math,
  { innen: hi, ulam: hu, aussen: ha } = HOCH,
  dach = hu + BAU.zellhoch,
  oben = hu + 2 * GESCHOSS, // drittes Geschoss
  grad = (g) => (g * PI) / 180;
/** Wendeltreppe: von Umdrehung a bis b, als Punkte [x, y, h] */
const treppe = (a, b) =>
  Array.from({ length: (b - a) * 12 + 1 }, (_, i) => {
    const t = a + i / 12,
      w = PI + t * 2 * PI,
      r = 0.95;
    return [WENDEL.x + r * cos(w), WENDEL.y + r * sin(w), hu + t * GESCHOSS];
  });
/** Aus der ersten Zelle im Geschoss h zur Treppe */
const zurTreppe = (h) => [
  [WENDEL.tuer, -18.5, h],
  [WENDEL.tuer, -23, h],
  [WENDEL.tuer, WENDEL.y, h],
  [-73.6, WENDEL.y, h],
];

// prettier-ignore
const HALTE = [
  {
    id: 'rute-tische',
    name: 'Vier Tische aus Stein',
    kurz: 'Steintische',
    he: 'שֻׁלְחָנוֹת לָעוֹלָה',
    unterzeile: 'In der Kammer zum Waschen, am inneren Nordtor',
    steht: [10.9, -46.4, hi, 124, -0.38],
    mann: [20, -45, hi],
    masse: [
      [[13.85, -43.25, hi + 1.06], [15.35, -43.25, hi + 1.06], 'lang: anderthalb Ellen', 'Jecheskel 40:42'],
      [[13.75, -43.15, hi + 1.06], [13.75, -41.65, hi + 1.06], 'breit: anderthalb Ellen', 'Jecheskel 40:42'],
      [[15.5, -43.25, hi], [15.5, -43.25, hi + 1], 'hoch: eine Elle', 'Jecheskel 40:42'],
    ],
    tipp: 'Du folgst dem Propheten in der Schau. Tippe auf »Messen« und sieh dich um: Ziehen dreht den Blick.',
    punkte: [
      ['vers', '»Ein Mann … eine Schnur aus Leinen in der Hand und die Messrute, und er stand am Tor.«', 'Jecheskel 40:3'],
      ['vers', 'Vier Tische aus behauenem Stein für das Ganzopfer; darauf legt man die Geräte, mit denen man schlachtet.', 'Jecheskel 40:42'],
      ['vers', 'In dieser Kammer spült man das Ganzopfer ab.', 'Jecheskel 40:38'],
      ['weise', 'Der Mann in der Schau ist ein Engel in Gestalt eines Menschen. Darum siehst du nur einen Schatten ohne Gesicht: Ein erhabenes Bild von Engeln macht man nicht.', 'Radak zu Jecheskel 40:3; Schulchan Aruch Jore Dea 141:4'],
      ['annahme', 'Wo der Schatten steht, seine Größe. Dass die vier Tische in dieser Kammer stehen, das Becken und die Geräte darauf.'],
    ],
  },
  {
    id: 'rute-ulam',
    name: 'Vor dem Ulam',
    he: 'אֻלָם הַבַּיִת',
    unterzeile: 'Das Tor ohne Flügel, vierzehn Ellen breit',
    steht: [-38.5, 0, hu - 4, -90, 0.12],
    mann: [-51, 4.9, hu],
    hin: [[8.45, -45, hi], [8.45, -41, hi], [-8, -38, hi], [-26, -27, hi], [-33.4, -8, hi]],
    masse: [
      [[-49.8, -7, hu + 2.5], [-49.8, 7, hu + 2.5], 'das Tor: vierzehn Ellen', 'Zurat Beit HaMikdasch 48'],
      [[-50, 6.9, hu + 4], [-55, 6.9, hu + 4], 'die Wand: fünf Ellen', 'Jecheskel 40:48'],
    ],
    punkte: [
      ['vers', 'Er maß die Pfeiler des Ulam, fünf Ellen hier und fünf dort. Neben dem Tor bleiben drei Ellen auf jeder Seite.', 'Jecheskel 40:48'],
      ['weise', 'Zwanzig Ellen misst der Ulam innen. Nimmt man auf jeder Seite drei weg, bleiben vierzehn für das Tor.', 'Zurat Beit HaMikdasch 48'],
      ['vers', 'Zwei Säulen stehen an den Pfosten, eine hier und eine dort.', 'Jecheskel 40:49'],
      ['haus2', 'Im gebauten Haus geht hier nur, wer Dienst tut: zwischen Altar und Ulam kein Kohen mit einem Fehler und keiner mit wildem Haar.', 'Kelim 1:9'],
    ],
  },
  {
    id: 'rute-tuer',
    name: 'Das Tor des Heichal',
    he: 'פֶּתַח הַהֵיכָל',
    unterzeile: 'Im Ulam, vor den goldenen Flügeln',
    steht: [-56.4, 1.5, hu, -90, 0.1],
    mann: [-64.4, 7, hu],
    hin: [[-45, 0, hu]],
    masse: [
      [[-60.5, -10, hu + 0.15], [-60.5, 10, hu + 0.15], 'der Ulam, lang: zwanzig Ellen', 'Jecheskel 40:49'],
      [[-55, -8.6, hu + 0.15], [-66, -8.6, hu + 0.15], 'tief: elf Ellen', 'Jecheskel 40:49'],
      [[-65.9, -5, hu + 2.5], [-65.9, 5, hu + 2.5], 'das Tor: zehn Ellen', 'Jecheskel 41:2'],
      [[-65.3, 5, hu + 5.5], [-65.3, 10, hu + 5.5], 'die Schulter: fünf Ellen', 'Jecheskel 41:2'],
      [[-66, 4.6, hu + 1.5], [-72, 4.6, hu + 1.5], 'der Pfeiler: sechs Ellen', 'Jecheskel 41:1'],
    ],
    punkte: [
      ['vers', 'Jeder Flügel ist noch einmal geteilt und klappt zusammen. Darauf Cheruwim und Palmen wie an den Wänden.', 'Jecheskel 41:23–25'],
      ['haus2', 'Zwanzig Ellen ist das Tor hoch, mit vier Flügeln: zwei vorn in der Mauer, zwei innen.', 'Middot 4:1'],
      ['haus2', 'Zwei kleine Pforten liegen neben dem großen Tor. Durch die südliche ging nie ein Mensch.', 'Middot 4:2'],
      ['vers', '»Dieses Tor bleibt verschlossen, es wird nicht geöffnet.« Die Mischna bezieht das auf die südliche Pforte.', 'Jecheskel 44:2; Middot 4:2'],
      ['vers', 'Balken aus Holz sind vor dem Ulam.', 'Jecheskel 41:25'],
      ['weise', 'Raschi kennt sie aus der Mischna: Zedernstangen halten die Wände von Heichal und Ulam, damit sie sich nicht neigen.', 'Raschi zu Jecheskel 41:25; Middot 3:8'],
    ],
  },
  {
    id: 'rute-heichal',
    name: 'Der Heichal',
    he: 'הַהֵיכָל',
    unterzeile: 'Vierzig Ellen lang, zwanzig breit',
    steht: [-74.5, 0, hu, -90, 0.06],
    mann: [-85, 6, hu],
    masse: [
      [[-72, -9, hu + 0.3], [-112, -9, hu + 0.3], 'lang: vierzig Ellen', 'Jecheskel 41:2'],
      [[-84, -10, hu + 1.2], [-84, 10, hu + 1.2], 'breit: zwanzig Ellen', 'Jecheskel 41:2'],
    ],
    punkte: [
      ['vers', 'Holz bekleidet die Wände ringsum, vom Boden bis zu den Fenstern und über die Tür hinaus.', 'Jecheskel 41:16–17'],
      ['weise', 'Auf das Holz kommt das Gold, denn auf Stein hält es nicht.', 'Raschi zu Jecheskel 41:16'],
      ['vers', 'Cheruwim und Palmen: eine Palme zwischen Cherub und Cherub. Zur einen Palme blickt das Gesicht eines Menschen, zur anderen das eines Löwen.', 'Jecheskel 41:18–19'],
      ['vers', 'So ist es am ganzen Haus gemacht, vom Boden bis über die Tür.', 'Jecheskel 41:19–20'],
      ['annahme', 'Die Cheruwim sind nur als flacher Umriss gezeichnet, ohne Gesichtszüge. Zahl der Reihen, Fenster und Decke; die Höhe von vierzig Ellen ist die des Zweiten Tempels (Middot 4:6).'],
    ],
  },
  {
    id: 'rute-tisch',
    name: 'Tisch, Menora, goldener Altar',
    kurz: 'Geräte',
    he: 'הַשֻּׁלְחָן אֲשֶׁר לִפְנֵי ה׳',
    unterzeile: 'In der inneren Hälfte des Heichal',
    steht: [-95.2, 1.4, hu, -37, -0.16],
    mann: [-104.2, -6.4, hu],
    hin: [[-88, 0, hu], [-92, 2.2, hu]],
    masse: [
      [[-98.95, -4.35, hu], [-98.95, -4.35, hu + 3], 'hoch: drei Ellen', 'Jecheskel 41:22'],
      [[-101, -4.45, hu + 3.05], [-99, -4.45, hu + 3.05], 'lang: zwei Ellen', 'Jecheskel 41:22'],
    ],
    tipp: 'Dreh dich um: im Norden der Tisch, im Süden die Menora, im Osten hinter dir der goldene Altar.',
    punkte: [
      ['vers', '»Der Altar aus Holz, drei Ellen hoch … Das ist der Tisch, der vor ה׳ steht.«', 'Jecheskel 41:22'],
      ['weise', 'Erst Altar, dann Tisch: Steht das Haus, sühnt der Altar. Jetzt sühnt der Tisch des Menschen, wenn er Gäste aufnimmt.', 'Menachot 97a; Raschi zu Jecheskel 41:22'],
      ['weise', 'Tisch und Menora stehen je fünf Ellen von der Wand, der goldene Altar dazwischen, etwas nach Osten.', 'Zurat Beit HaMikdasch 55–57'],
      ['weise', 'Die Menora nennt der Prophet nicht ausdrücklich. Auch sie wird da sein, mit geraden Armen, wie Rambam sie zeichnet.', 'Zurat Beit HaMikdasch 57'],
      ['annahme', 'Der Tisch ist eine Elle breit wie in der Tora (Schemot 25:23). Brote, Licht und Räucherwerk siehst du im Dienst, unter »Opfer und Feste«.'],
    ],
  },
  {
    id: 'rute-wand',
    name: 'Vor dem Kodesch HaKodaschim',
    kurz: 'Innere Wand',
    he: 'וּבָא לִפְנִימָה',
    unterzeile: 'Weiter gehen wir nicht',
    steht: [-104.2, 0, hu, -90, 0.05],
    hin: [[-99, 0.6, hu]],
    masse: [
      [[-111.5, -3.5, hu + 2.2], [-111.5, 3.5, hu + 2.2], 'breit: sieben Ellen', 'Jecheskel 41:3'],
      [[-111.45, 3.5, hu], [-111.45, 3.5, hu + 6], 'hoch: sechs Ellen', 'Jecheskel 41:3; Raschi zu Jecheskel 41:3'],
    ],
    punkte: [
      ['vers', '»Und er kam nach innen und maß«: die Wand zwei Ellen, die Tür sechs, ihre Breite sieben.', 'Jecheskel 41:3'],
      ['weise', 'Er ging allein hinein. Der Prophet blieb draußen. Darum siehst du seinen Schatten hier nicht.', 'Metzudat David zu Jecheskel 41:3'],
      ['vers', 'Zwanzig Ellen lang und zwanzig breit. »Und er sprach zu mir: Dies ist der Kodesch HaKodaschim.«', 'Jecheskel 41:4'],
      ['haus2', 'Hinein geht nur der Kohen Gadol, am Jom Kippur zur Stunde des Dienstes.', 'Wajikra 16:2; Kelim 1:9'],
      ['weise', 'Hier trennt wieder eine Wand mit Tür wie im Ersten Tempel. Im Zweiten waren es zwei Vorhänge.', 'Zurat Beit HaMikdasch 58; Joma 51b'],
      ['annahme', 'Der Raum dahinter ist nicht gebaut. Im aufgeschnittenen Haus liegt ein Tuch darüber, und darauf zeichnet sich nur ein Schatten ab.'],
    ],
  },
  {
    id: 'rute-zelle',
    name: 'Die erste Zelle',
    he: 'הַצֵּלָע',
    unterzeile: 'Durch die kleine Pforte, zwischen Wand und Wand',
    steht: [-72.3, -18.3, hu, -84, -0.04],
    mann: [-79.4, -17.4, hu, 0.8],
    hin: [[-99, 0.6, hu], [-92, 2.2, hu], [-88, 0, hu], [-63.6, 0, hu], [-62.6, -5, hu], [-63.6, -8.4, hu], [-70.5, -8.4, hu], [-70.5, -17, hu]],
    masse: [
      [[-77.5, -16, hu + 1.5], [-77.5, -20, hu + 1.5], 'breit: vier Ellen', 'Jecheskel 41:5'],
      [[-70, -19.7, hu + 0.4], [-81, -19.7, hu + 0.4], 'lang: elf Ellen', 'Zurat Beit HaMikdasch 64'],
      [[-81, -18.9, hu + 3], [-86, -18.9, hu + 3], 'die Wand: fünf Ellen', 'Zurat Beit HaMikdasch 64'],
    ],
    punkte: [
      ['haus2', 'Die nördliche Pforte führte »zwischen Wand und Wand« in das Innere. So kam man auch zur ersten Zelle.', 'Tamid 3:7; Middot 4:2'],
      ['vers', 'Die Mauer des Hauses misst sechs Ellen, die Zelle vier, ringsum um das Haus.', 'Jecheskel 41:5'],
      ['weise', 'Dreiunddreißig Zellen: elf in jedem Geschoss, fünf im Norden, fünf im Süden, eine im Westen.', 'Jecheskel 41:6; Raschi zu Jecheskel 41:6'],
      ['weise', 'Zu den Wänden dazwischen sagt Raschi, die Zellen seien zwölf lang. Sein Schüler Rabbenu Schemaja rechnet elf; nur so geht die Länge auf.', 'Zurat Beit HaMikdasch 64'],
      ['annahme', 'Breite und Höhe der Türen. Wozu jede Zelle dient, sagt der Vers nicht, darum stehen sie leer.'],
    ],
  },
  {
    id: 'rute-treppe',
    name: 'Die Wendeltreppe hinauf',
    kurz: 'Oberste Zelle',
    he: 'וְנָסְבָה לְמַעְלָה',
    unterzeile: 'Im dritten Geschoss, zwei Ellen breiter als unten',
    steht: [-72.3, -17, oben, -84, -0.04],
    mann: [-79.4, -15.6, oben, 0.8],
    hin: [...zurTreppe(hu), ...treppe(0, 2), ...zurTreppe(oben).reverse()],
    masse: [
      [[-77.5, -14, oben + 1.5], [-77.5, -20, oben + 1.5], 'breit: sechs Ellen', 'Jecheskel 41:7; Raschi zu Jecheskel 41:7'],
    ],
    punkte: [
      ['vers', '»Und es wird breiter und windet sich höher und höher an den Zellen.«', 'Jecheskel 41:7'],
      ['weise', 'Eine Treppe windet sich um eine runde Säule. Raschi nennt das deutsche Wort dafür: »Schwindelstein«, Wendelstein.', 'Raschi zu Jecheskel 41:7'],
      ['weise', 'Die Mauer des Hauses tritt in jedem Geschoss eine Elle zurück. Darauf liegen die Balken, und die Zelle wird breiter: vier, fünf, sechs.', 'Jecheskel 41:6–7; Raschi zu Jecheskel 41:6'],
      ['haus2', 'Im Zweiten Tempel stieg der Umgang von Nordosten an; unten waren die Zellen fünf, dann sechs, dann sieben breit.', 'Middot 4:4–5'],
      ['annahme', 'Ort und Stufen der Treppe; sie steht im Gang von drei Ellen zwischen den Wänden.'],
    ],
  },
  {
    id: 'rute-dach',
    name: 'Auf dem Dach der Zellen',
    he: 'גַּג הַצְּלָעוֹת',
    unterzeile: 'Blick über den Platz der zwanzig Ellen',
    steht: [-84, -33, dach, -68, -0.12],
    mann: [-91.5, -33, dach],
    hin: [...zurTreppe(oben), ...treppe(2, 3), [-73.6, WENDEL.y, dach], [-80, -32, dach]],
    masse: [
      [[-90, -35, dach + 1.9], [-90, -55, dach + 1.9], 'der Platz: zwanzig Ellen', 'Jecheskel 41:10'],
    ],
    punkte: [
      ['vers', 'Zwischen dem Haus und den Kammern bleiben zwanzig Ellen frei, ringsum.', 'Jecheskel 41:10'],
      ['vers', 'Gegenüber stehen die heiligen Kammern, hundert Ellen lang und fünfzig breit.', 'Jecheskel 42:1–2'],
      ['haus2', 'Mit goldenen Spitzen hielt man am Zweiten Tempel die Raben vom Dach fern.', 'Middot 4:6'],
      ['annahme', 'Dass die Treppe bis auf dieses Dach führt, und die Brüstung.'],
    ],
  },
  {
    id: 'rute-frei',
    name: 'Der Platz, der frei blieb',
    he: 'מָקוֹם הַמֻּנָּח',
    unterzeile: 'Fünf Ellen vor der Tür der Zellen',
    steht: [-60.4, -18.7, hu, -88, -0.08],
    mann: [-64.2, -20.3, hu],
    hin: [[-80, -32, dach], [-73.6, WENDEL.y, dach], ...treppe(0, 3).reverse(), ...zurTreppe(hu).reverse(), [-72, -18, hu], [-62.5, -18, hu]],
    masse: [
      [[-60, -20.6, hu + 0.3], [-65, -20.6, hu + 0.3], 'frei: fünf Ellen', 'Jecheskel 41:11'],
      [[-65, -17.1, hu + 2], [-70, -17.1, hu + 2], 'die Wand: fünf Ellen', 'Jecheskel 41:9'],
    ],
    punkte: [
      ['vers', 'Die Tür der Zelle geht auf den freien Platz, eine nach Norden und eine nach Süden. Er ist fünf Ellen breit.', 'Jecheskel 41:11'],
      ['weise', 'Von hier betritt man die erste Zelle, und von ihr aus die nächste.', 'Raschi zu Jecheskel 41:9–11'],
      ['weise', 'Malbim liest die Zellen in Doppelreihen. Das ist hier nicht gebaut.', 'Malbim zu Jecheskel 41:11'],
      ['annahme', 'Die Stufen vom Hof herauf.'],
    ],
  },
  {
    id: 'rute-kueche',
    name: 'Die Küche der Kohanim',
    he: 'יְבַשְּׁלוּ שָׁם הַכֹּהֲנִים',
    unterzeile: 'Am westlichen Ende des Platzes',
    steht: [-127, -43, hi, -62, -0.12],
    mann: [-136.5, -46, hi],
    hin: [[-62.5, -33, hu], [-62.5, -47, hi], [-64, -49, hi], [-90, -45.5, hi]],
    masse: [
      [[-141, -35, hi + 2.2], [-141, -55, hi + 2.2], 'der Platz: zwanzig Ellen', 'Jecheskel 41:10'],
    ],
    punkte: [
      ['vers', 'Hier kochen die Kohanim Schuldopfer und Sündopfer, und hier backen sie das Mehlopfer.', 'Jecheskel 46:20'],
      ['vers', 'Sie tragen es nicht in den äußeren Hof hinaus.', 'Jecheskel 46:20'],
      ['weise', 'Der Platz liegt zwischen Haus und Kammern, im Westen.', 'Jecheskel 46:19; Raschi zu Jecheskel 46:19'],
      ['weise', 'Ob es auch im Süden eine Küche gibt, lässt der Tosafot Jom Tow offen.', 'Zurat Beit HaMikdasch 70'],
      ['annahme', 'Herd, Kessel, Ofen und Tisch. Das Feuer brennt, wenn du hier backst.'],
    ],
  },
  {
    id: 'rute-kammer',
    name: 'In einer heiligen Kammer',
    kurz: 'Kammer',
    he: 'לִשְׁכַּת הַקֹּדֶשׁ',
    unterzeile: 'Vorn der Tisch, hinten die Gewänder',
    steht: [-90, -65.5, ha, 14, -0.06],
    mann: [-87.5, -73, ha],
    hin: [[-90, -50, hi], [-90, -56, hi], [-90, -64.2, ha]],
    punkte: [
      ['vers', 'Hier essen die Kohanim das Hochheilige, hier legen sie Mehlopfer, Sündopfer und Schuldopfer nieder.', 'Jecheskel 42:13'],
      ['vers', 'Hier lassen sie die Gewänder des Dienstes und ziehen andere an, bevor sie zum Volk hinausgehen.', 'Jecheskel 42:14; 44:19'],
      ['weise', 'Essen dürfen es die männlichen Kohanim, innerhalb der Hofmauern.', 'Sewachim 5:3, 5'],
      ['annahme', 'Die ganze Einrichtung: Tische, Bänke, Fächer und die Stufen an der Tür.'],
    ],
  },
  {
    id: 'rute-durchgang',
    name: 'Der Weg von einer Elle',
    kurz: 'Durchgang',
    he: 'דֶּרֶךְ אַמָּה אֶחָת',
    unterzeile: 'Zurück in den inneren Hof',
    steht: [-49.5, -45.6, hi, 0, -0.08],
    mann: [-49.5, -52, hi],
    hin: [[-90, -64.2, ha], [-90, -56, hi], [-90, -47, hi], [-64, -51.5, hi], [-59, -52.5, hi], [-49.5, -52.5, hi]],
    masse: [
      [[-50, -50.1, hi + 2], [-49, -50.1, hi + 2], 'eine Elle', 'Jecheskel 42:4'],
    ],
    punkte: [
      ['vers', '»Vor den Kammern ein Gang, zehn Ellen breit; nach innen ein Weg von einer Elle.«', 'Jecheskel 42:4'],
      ['weise', 'Der schmale Weg führt zwischen der Hofmauer und der Ecke des Ulam hinein.', 'Raschi zu Jecheskel 42:4; Zurat Beit HaMikdasch 72'],
      ['vers', '»Und er hatte die Maße des inneren Hauses vollendet.«', 'Jecheskel 42:15'],
      ['weise', 'Wer die Gestalt des Hauses in der Tora liest und lernt, dem rechnet man es an, als baue er es.', 'Jecheskel 43:10–11; Tanchuma Zaw 14'],
    ],
  },
];

/** Blatt → Welt */
export const welt = ([x, y, h]) => [...nachWelt(x, y), GIPFEL + h];
export const RUTEBLICKE = HALTE.map(({ steht, mann, hin = [], masse = [], ...h }, i) => {
  const [x, y, z, w, neigung] = steht,
    [a, b, fest] = welt([x, y, z]),
    nachbar = (k) => HALTE[k] && { id: HALTE[k].id, name: HALTE[k].kurz ?? HALTE[k].name };
  return {
    gruppe: 'Mit der Messrute',
    ...h,
    schau: { x: a, y: b, w: grad(w), neigung, fest, mann: mann && [...welt(mann), mann[3] ?? 0] },
    steht,
    mann,
    hin,
    nr: i,
    zurueck: nachbar(i - 1),
    weiter: nachbar(i + 1),
    masse: masse.map(([von, bis, text, quelle]) => ({ von, bis, text, quelle })),
  };
});
/** Punkte [x, y, h] der Welt zwischen zwei benachbarten Halten; null, wenn sie nicht nebeneinander liegen */
export function zug(a, b) {
  if (b.nr === a.nr + 1) return b.hin.map(welt);
  if (b.nr === a.nr - 1) return [...a.hin].reverse().map(welt);
  return null;
}
