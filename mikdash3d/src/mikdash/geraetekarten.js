// Die Geräte des Dienstes: Plätze und Karten. Reine Daten ohne Grafik, damit auch der Kern und die Prüfungen sie lesen
// können; gezeichnet werden sie in geraete.js.
import { ALTAR, ASARA, HEICHAL, HOEHE } from './masse.js';

const Z = HOEHE.kohanim,
  B = HEICHAL.boden,
  M = ASARA.mitte;

/** Der Silbertisch westlich der Rampe: acht Stellen, zwei Reihen zu vier; bau.js zeichnet ihn leer. */
export const TISCH = { x: 135.5, y: 113, z: Z + 2, tief: 2, breit: 4 };
export const AUF_DEM_TISCH = ['misrak', 'krug_gold', 'becher', 'misrak', 'kaf', 'krug_silber', 'misrak', 'schuessel'];
/** An der Rampe lehnen Schaufeln und Gabeln, so viele, wie gerade niemand in der Hand hat. */
export const LEHNE = { x: 141, y: [98.9, 99.8, 100.7, 101.6, 102.5] };
export const KIJOR = { x: 121, y: 104, hahn: 2.5, rinne: [2.25, 3.35], ablauf: 131.1 };

/**
 * Die Karten. ort = [x, y] und Höhe des Schilds; stueck = Name der Form: Ist
 * gerade keine da, steht auch kein Schild; gruppe = Überschrift im Menü.
 */
const LISTE = [
  {
    id: 'g-machta',
    name: 'Machta für die Asche',
    he: 'מחתה של כסף',
    ort: [137, 95.6, Z + 1.6],
    gruppe: 'Am Misbeach',
    text: 'Silberne Schaufel für die Terumat HaDeschen. Sie liegt im Winkel zwischen Rampe und Altar, westlich der Rampe. Der Kohen, den das Los traf, nimmt sie, hebt damit von den innersten Kohlen und bringt sie danach an ihren Platz zurück. Solange er sie trägt, ist der Platz leer.',
    quelle: 'Tamid 1:4; Joma 4:4; Rambam, Temidin 2:12',
  },
  {
    id: 'g-schaufeln',
    name: 'Schaufeln und Gabeln',
    he: 'יעים ומזלגות',
    ort: [140, 100.7, Z + 4.4],
    gruppe: 'Am Misbeach',
    text: 'Mit Schaufeln (Ja’im, Magrefot) und Gabeln (Mislagot, Zinorijot) häufen die Kohanim die Asche auf den Tapuach und wenden Glieder, die nicht verbrannt sind. Die Tora nennt sie aus Kupfer. Es lehnen so viele da, wie gerade niemand braucht.',
    quelle: 'Schemot 27:3; Tamid 2:1–2; Rambam, Temidin 2:13',
    annahme: ['Dass sie an der Rampe lehnen, ist Annahme; die Quellen nennen keinen Platz.'],
  },
  {
    id: 'g-toepfe',
    name: 'Töpfe für die Asche',
    he: 'סירות',
    ort: [139.7, 105.6, Z + 1.8],
    gruppe: 'Am Misbeach',
    text: 'Kupferne Töpfe, »um ihn zu entaschen«: Ist der Tapuach voll, trägt man die Asche darin hinab und hinaus an einen reinen Ort.',
    quelle: 'Schemot 27:3; Wajikra 6:4; Tamid 2:2; Rambam, Temidin 2:13–14',
    annahme: ['Der Platz neben der Rampe ist Annahme.'],
  },
  {
    id: 'g-pesachter',
    name: 'Pesachter',
    he: 'פסכתר',
    ort: [139.5, 107, Z + 2.4],
    gruppe: 'Am Misbeach',
    text: 'Ein großes Kupfergefäß, das ein Letech fasst. Fallen beim Umfüllen Kohlen auf den Boden, fegt man sie werktags in den Kanal; am Schabbat stülpt man den Pesachter darüber. Mit ihm trägt man auch die Asche hinab. Zwei Ketten hingen daran: An der einen zog man, an der anderen hielt man ihn.',
    quelle: 'Tamid 5:5; Eruvin 10:15',
    annahme: ['Der Platz neben der Rampe ist Annahme.'],
  },
  {
    id: 'g-marmortisch',
    name: 'Marmortisch für die Glieder',
    he: 'שולחן של שיש',
    ort: [137.5, 109, Z + 3.4],
    gruppe: 'Westlich der Rampe',
    text: 'Auf ihn legt man die Glieder, bevor sie hinaufgetragen werden. Er ist aus Marmor und nicht aus Metall, weil Metall das Fleisch erwärmt und es verderben könnte.',
    quelle: 'Schekalim 6:4; Tamid 31b',
  },
  {
    id: 'g-silbertisch',
    name: 'Silbertisch für die Geräte',
    he: 'שולחן של כסף',
    ort: [137.5, 114, Z + 4],
    gruppe: 'Westlich der Rampe',
    text: 'Jeden Morgen gehen Kohanim in die Kammer der Geräte und bringen dreiundneunzig Geräte aus Silber und Gold heraus. Hier stehen sie bereit: Becken für das Blut, Krüge, Löffel und Schüsseln. Wer eines nimmt, hinterlässt einen leeren Platz. Nachts ist der Tisch leer.',
    quelle: 'Schekalim 6:4; Tamid 3:4',
    annahme: [
      'Acht Stücke stehen für die dreiundneunzig. Dass sie abends in die Kammer zurückkommen, folgt daraus, dass man sie morgens dort holt.',
    ],
  },
  {
    id: 'g-misrak',
    stueck: 'misrak',
    name: 'Misrak · Blutbecken',
    he: 'מזרק',
    ort: [136.1, 113.6, Z + 3.1],
    gruppe: 'Westlich der Rampe',
    text: 'Das Becken, in dem der Kohen das Blut auffängt und aus dem er es sprengt. An Pessach sind die Becken unten rund, damit niemand sie abstellt und das Blut gerinnt.',
    quelle: 'Schemot 27:3; Sewachim 5; Pessachim 5:5; Tamid 4:1',
  },
  {
    id: 'g-becher',
    stueck: 'becher',
    name: 'Goldener Becher',
    he: 'כוס של זהב',
    ort: [138.1, 113.5, Z + 3],
    gruppe: 'Westlich der Rampe',
    text: 'Aus ihm tränkt man das Lamm des Tamid, bevor es geschächtet wird; so lässt sich die Haut leichter abziehen. Geprüft ist es schon am Abend, bei Fackellicht prüft man es noch einmal.',
    quelle: 'Tamid 3:4; Beiza 40a',
  },
  {
    id: 'g-krug',
    stueck: 'krug_gold',
    name: 'Krüge für Wein und Öl',
    he: 'כלי הנסכים',
    ort: [137.1, 114.4, Z + 3.2],
    gruppe: 'Westlich der Rampe',
    text: 'Heilige Gefäße für das Flüssige, dazu Maße für das Trockene. Nur was in ein heiliges Gefäß gefüllt ist, wird darin zur Darbringung geheiligt.',
    quelle: 'Menachot 9:1–5; Sewachim 9:7; Rambam, Klei HaMikdasch 1:16–19',
  },
  {
    id: 'g-kaf',
    stueck: 'kaf',
    name: 'Kaf · Löffel',
    he: 'כף',
    ort: [136.1, 114.5, Z + 3],
    gruppe: 'Westlich der Rampe',
    text: 'Der große goldene Löffel des Ketoret, er fasst drei Kaw. In ihm steht das kleine Gefäß (Basach) mit dem Räucherwerk, zugedeckt mit einem kleinen Tuch.',
    quelle: 'Tamid 5:4; Schemot 25:29',
  },
  {
    id: 'g-teni',
    stueck: 'teni',
    name: 'Teni · goldener Korb',
    he: 'טני',
    ort: [79.4, 66.3, B + 2.2],
    gruppe: 'Im Heichal',
    text: 'Ein goldenes Gefäß wie ein großer Tarkaw, es fasst zweieinhalb Kaw. Wer den goldenen Altar entascht, nimmt die Asche mit den Händen hinein, fegt den Rest dazu, lässt den Teni stehen und geht hinaus. Geholt wird er erst vor dem Ketoret.',
    quelle: 'Tamid 3:6; 3:9; 6:1',
  },
  {
    id: 'g-kus',
    stueck: 'kus',
    name: 'Kus · goldener Krug',
    he: 'כוז',
    ort: [77.3, 75, B + 2],
    gruppe: 'Im Heichal',
    text: 'Er gleicht einem großen goldenen Krug und nimmt die Asche der Lampen auf. Zwischen den beiden Diensten steht er auf der zweiten Stufe des Steins vor der Menora.',
    quelle: 'Tamid 3:6; 3:9; 6:1',
  },
  {
    id: 'g-melkachajim',
    name: 'Zange, Pfännchen, Ölkrug',
    he: 'מלקחיים ומחתות',
    ort: [77.7, 74.6, B + 1.3],
    gruppe: 'Im Heichal',
    text: 'Die goldene Zange für die Dochte und die Pfännchen, auf die man legt, was man abnimmt. Auf den Stein vor der Menora stellt der Kohen beim Richten der Lampen seine Ölgefäße, Zangen und Pfännchen.',
    quelle: 'Schemot 25:38; Rambam, Beit HaBechira 3:11; Tamid 3:9',
  },
  {
    id: 'g-basichin',
    name: 'Zwei Schalen Lewona',
    he: 'בזיכין',
    ort: [76, 60, B + 5],
    gruppe: 'Im Heichal',
    text: 'Zwei goldene Schalen mit reiner Lewona bei den zwölf Broten. Am Schabbat, wenn neue Brote kommen, wird die Lewona auf dem äußeren Altar verbrannt; dann werden die alten Brote verteilt.',
    quelle: 'Wajikra 24:7; Menachot 11:5–8',
  },
  {
    id: 'g-ulamtische',
    name: 'Zwei Tische im Ulam',
    he: 'שני שולחנות באולם',
    ort: [99.5, M, B + 4],
    gruppe: 'Im Heichal',
    text: 'Auf den Tisch aus Marmor legt man das neue Brot, wenn man hineingeht, auf den goldenen das alte, wenn man herauskommt; »denn im Heiligen steigert man und mindert nicht«.',
    quelle: 'Schekalim 6:4; Menachot 11:7',
  },
  {
    id: 'g-schalen',
    name: 'Silberne Schalen für Wasser und Wein',
    he: 'שני ספלים של כסף',
    ort: [135.4, 90, Z + ALTAR.maaracha + 1.6],
    gruppe: 'Am Misbeach',
    text: 'Zwei Schalen, jede unten mit einer Öffnung wie eine feine Nase, die eine weiter, die andere enger, damit Wasser und Wein zugleich auslaufen: westlich das Wasser, östlich der Wein.',
    quelle: 'Sukka 4:9; 48b; Rambam, Temidin 10:6–8',
  },
  {
    id: 'g-tische',
    name: 'Acht Marmortische',
    he: 'שולחנות של שיש',
    ort: [147, 23.8, Z + 3.4],
    gruppe: 'Schlachthaus',
    text: 'Auf ihnen spült man die Eingeweide, »mindestens dreimal«. Sie stehen zwischen den Zwergsäulen und den Ringen.',
    quelle: 'Middot 3:5; 5:2; Tamid 3:5; 4:2; Schekalim 6:4',
  },
  {
    id: 'g-haken',
    name: 'Zwergsäulen mit Haken',
    he: 'עמודים ננסים',
    ort: [152.9, 10, Z + 5.4],
    gruppe: 'Schlachthaus',
    text: 'Acht niedrige Säulen, darauf Blöcke aus Zedernholz, daran je drei Reihen eiserner Haken. Hier hängt man das Tier auf und zieht ihm die Haut ab, am Marmortisch daneben wird es gespült.',
    quelle: 'Middot 3:5; Tamid 3:5; 4:2',
  },
];
export const GERAETE = LISTE.map(({ ort: [x, y, z], ...g }) => ({ ...g, pos: [x, y, z], geraet: true }));
