// Die Geräte des Dienstes an ihren Plätzen, jedes mit Karte. Was jemand in der Hand hält, fehlt an seinem Platz; wer es
// zurücklegt, bei dem liegt es wieder da. Dazu das Wasser aus dem Kijor. Gezeichnet wird in die bewegte Schicht.
//
// Belegt sind Gerät, Stoff, Platz und Gebrauch, soweit die Karte eine Quelle nennt. ANNAHME sind Umriss, Größe und Zahl
// der gezeigten Stücke: »Sie brachten dreiundneunzig Geräte aus Silber und Gold heraus« (Tamid 3:4), hier stehen acht.
import { Mesh3D } from '../scene/mesh3d.js';
import { ALTAR, ASARA, HEICHAL, HOEHE } from './masse.js';
import { BRONZE, F, GOLDM, SILBER, WASSER } from './stoffe.js';

const Z = HOEHE.kohanim,
  B = HEICHAL.boden,
  M = ASARA.mitte,
  { sin, cos, PI, hypot, floor, max } = Math;

/** Der Silbertisch westlich der Rampe: acht Stellen, zwei Reihen zu vier; bau.js zeichnet ihn leer. */
export const TISCH = { x: 135.5, y: 113, z: Z + 2, tief: 2, breit: 4 };
const AUF_DEM_TISCH = ['misrak', 'krug_gold', 'becher', 'misrak', 'kaf', 'krug_silber', 'misrak', 'schuessel'];
const stelle = (i) => [TISCH.x + 0.5 + (i % 4), TISCH.y + 0.5 + floor(i / 4)];
/** An der Rampe lehnen Schaufeln und Gabeln, so viele, wie gerade niemand in der Hand hat. */
const LEHNE = { x: 141, y: [98.9, 99.8, 100.7, 101.6, 102.5] };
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

// ---------- Formen, einmal gebaut ----------
const FORMEN = {
  // Wie ein flaches, rundes Becken (figuren.mjs, »misrak«)
  misrak(m) {
    m.cylinder(0, 0, 0, 0.1, 0.05, F.silber, 14, 0.16, SILBER);
    m.cylinder(0, 0, 0.05, 0.16, 0.17, F.silber, 18, 0.27, SILBER);
    m.cylinder(0, 0, 0.22, 0.24, 0.005, '#8f959c', 18, 0.24, SILBER);
  },
  krug_gold: (m) => krug(m, F.gold, GOLDM, 1),
  krug_silber: (m) => krug(m, F.silber, SILBER, 0.92),
  becher(m) {
    m.cylinder(0, 0, 0, 0.13, 0.04, F.gold, 14, 0.13, GOLDM);
    m.cylinder(0, 0, 0.04, 0.04, 0.16, F.gold, 10, 0.05, GOLDM);
    m.cylinder(0, 0, 0.2, 0.08, 0.26, F.gold, 16, 0.17, GOLDM);
  },
  kaf(m) {
    m.cylinder(0, 0, 0, 0.12, 0.12, F.gold, 16, 0.24, GOLDM);
    m.beam([0, 0.1, 0.2], [0, 0.16, 0.44], 0.03, F.gold, 7, GOLDM);
    m.cylinder(0, 0, 0.06, 0.1, 0.12, '#f1c75f', 14, 0.13, GOLDM);
  },
  schuessel(m) {
    m.cylinder(0, 0, 0, 0.16, 0.14, F.silber, 18, 0.36, SILBER);
    m.cylinder(0, 0, 0.13, 0.33, 0.005, '#9aa0a7', 18, 0.33, SILBER);
  },
  /** Blatt mit Rand nach Norden, der Stiel liegt nach Süden, damit man ihn greift. */
  machta(m) {
    const s = F.silber;
    m.box(-0.3, -0.62, 0.02, 0.6, 0.72, 0.03, s, SILBER);
    for (const x of [-0.3, 0.27]) m.box(x, -0.62, 0.05, 0.03, 0.72, 0.11, s, SILBER);
    m.box(-0.3, 0.07, 0.05, 0.6, 0.03, 0.11, s, SILBER);
    m.beam([0, 0.1, 0.08], [0, 0.07, 1.25], 0.04, s, 8, SILBER);
    m.ellipsoid(0, 1.27, 0.07, 0.06, 0.06, 0.06, s, 8, 5, SILBER);
  },
  /** Lehnt nach Osten an der Rampe; vom Boden zwei und eine halbe Elle hoch */
  schaufel(m) {
    m.beam([-0.95, 0.05, 0], [-0.08, 3.1, 0], 0.045, F.bronze, 7, BRONZE);
    m.box(-0.36, -0.24, 2.6, 0.24, 0.48, 0.62, F.bronze, BRONZE);
  },
  gabel(m) {
    m.beam([-0.95, 0.05, 0], [-0.12, 2.95, 0], 0.045, F.bronze, 7, BRONZE);
    m.beam([-0.16, 2.85, -0.2], [-0.16, 2.85, 0.2], 0.04, F.bronze, 6, BRONZE);
    for (const y of [-0.2, 0, 0.2]) m.beam([-0.16, 2.85, y], [-0.06, 3.4, y], 0.03, F.bronze, 6, BRONZE);
  },
  topf(m) {
    m.cylinder(0, 0, 0, 0.26, 0.55, F.bronze, 16, 0.4, BRONZE);
    m.cylinder(0, 0, 0.55, 0.4, 0.05, F.bronze, 16, 0.43, BRONZE);
    m.ellipsoid(0, 0, 0.52, 0.36, 0.36, 0.05, '#8d867d', 12, 4);
  },
  pesachter(m) {
    m.cylinder(0, 0, 0, 0.55, 1, F.bronze, 22, 0.68, BRONZE);
    m.cylinder(0, 0, 1, 0.68, 0.07, F.bronze, 22, 0.73, BRONZE);
    m.cylinder(0, 0, 1.03, 0.62, 0.005, '#3b2c1d', 22, 0.62);
    for (const s of [-1, 1])
      for (let i = 0; i < 7; i++)
        m.ellipsoid(s * (0.75 + 0.03 * i), 0.05 * (i % 2), 0.95 - i * 0.14, 0.035, 0.05, 0.085, F.bronze, 6, 4, BRONZE);
  },
  teni(m) {
    m.cylinder(0, 0, 0, 0.26, 0.5, F.gold, 20, 0.36, GOLDM);
    m.cylinder(0, 0, 0.5, 0.36, 0.05, '#f3cc68', 20, 0.38, GOLDM);
    m.ellipsoid(0, 0, 0.44, 0.32, 0.32, 0.08, '#8d867d', 12, 4);
  },
  kus: (m) => krug(m, F.gold, GOLDM, 0.85),
  lampenzeug(m) {
    // Zange, zwei Pfännchen und ein Ölkrug auf der untersten Stufe
    m.beam([0.02, 0.03, -0.42], [0.14, 0.03, -0.05], 0.02, F.gold, 6, GOLDM);
    m.beam([0.18, 0.03, -0.42], [0.06, 0.03, -0.05], 0.02, F.gold, 6, GOLDM);
    for (const y of [0.1, 0.3]) m.cylinder(0.1, y, 0, 0.05, 0.04, F.gold, 12, 0.09, GOLDM);
    m.cylinder(0.1, 0.52, 0, 0.06, 0.15, F.gold, 12, 0.08, GOLDM);
    m.cylinder(0.1, 0.52, 0.15, 0.03, 0.08, F.gold, 10, 0.04, GOLDM);
  },
  /** Wasser aus den zwölf Hähnen: Fäden, die sich mit der Zeit verschieben. art = 0 … 2 */
  strahl0: (m) => strahlen(m, 0),
  strahl1: (m) => strahlen(m, 1),
  strahl2: (m) => strahlen(m, 2),
  strahl3: (m) => strahlen(m, 3),
};
function krug(m, farbe, stoff, k) {
  m.cylinder(0, 0, 0, 0.13 * k, 0.05, farbe, 16, 0.12 * k, stoff);
  m.cylinder(0, 0, 0.05, 0.1 * k, 0.24 * k, farbe, 18, 0.22 * k, stoff);
  m.cylinder(0, 0, 0.05 + 0.24 * k, 0.22 * k, 0.18 * k, farbe, 18, 0.09 * k, stoff);
  m.cylinder(0, 0, 0.05 + 0.42 * k, 0.09 * k, 0.14 * k, farbe, 16, 0.13 * k, stoff);
  const h = [
    [0.1, 0.5],
    [0.27, 0.46],
    [0.29, 0.3],
    [0.2, 0.2],
  ];
  for (let i = 0; i < 3; i++)
    m.beam([h[i][0] * k, 0.05 + h[i][1] * k, 0], [h[i + 1][0] * k, 0.05 + h[i + 1][1] * k, 0], 0.024 * k, farbe, 6, stoff); // prettier-ignore
}
const HELL = '#a9d3dc';
function strahlen(m, art) {
  const oben = 2.55,
    n = 7;
  let vor = [0.04, oben, 0];
  for (let i = 1; i <= n; i++) {
    const u = i / n,
      w = 0.018 * sin(i * 2.1 + art * 1.7),
      p = [0.04 + 0.2 * Math.sqrt(u) + w, oben * (1 - u * u) + 0.05, 0.018 * cos(i * 1.7 + art * 2.3)];
    m.beam(vor, p, 0.075 * (1 - 0.4 * u) * (1 + 0.25 * sin(i * 2.6 - art * 1.57)), HELL, 6, WASSER);
    vor = p;
  }
  // Wo es auftrifft
  for (let i = 0; i < 5; i++) {
    const a = i * 1.26 + art * 0.6,
      r = 0.07 + 0.05 * ((i + art) % 3);
    m.ellipsoid(0.24 + cos(a) * r, sin(a) * r, 0.07, 0.045, 0.045, 0.02 + 0.025 * ((i + art) % 2), HELL, 6, 3, WASSER);
  }
}
const fertig = new Map();
/** Setzt eine Form an ihren Platz; gedreht um d (0 = wie gebaut). Jede Stellung wird nur einmal gerechnet. */
function setze(m, form, x, y, z, d = 0) {
  const key = `${form} ${x} ${y} ${z} ${d}`;
  let ecken = fertig.get(key);
  if (!ecken) {
    const n = new Mesh3D();
    FORMEN[form](n);
    ecken = n.finish().vertices.slice();
    const [s, c] = [sin(d), cos(d)];
    for (let i = 0; i < ecken.length; i += 10) {
      const [a, , b, p, , q] = ecken.subarray(i, i + 6);
      ecken[i] = x + a * c + b * s;
      ecken[i + 1] += z;
      ecken[i + 2] = y - a * s + b * c;
      ecken[i + 3] = p * c + q * s;
      ecken[i + 5] = -p * s + q * c;
    }
    fertig.set(key, ecken);
  }
  m.haenge(ecken);
}

// ---------- Was gerade fehlt ----------
/** Wer trägt was: die Figuren des Bildes und die eigene, die man nicht sieht */
function getragen(m, ich) {
  const zahl = {};
  for (const a of [...(m.agenten ?? []), ...(ich ? [ich] : [])])
    for (const p of [a.props ?? a.prop ?? []].flat()) {
      const name = { machta_leer: 'machta', misrak_links: 'misrak' }[p] ?? p;
      zahl[name] = (zahl[name] ?? 0) + 1;
    }
  return zahl;
}
/**
 * Was der Tagesablauf über die Geräte weiß; tageslauf.js und dienst.js stellen es für jedes Bild ein. tisch = so viele sind
 * schon herausgebracht; teni, kus = stehen im Heichal; asche = jemand hebt gerade die Asche; kijor = Wasser im Becken
 */
export const lage = { tisch: 8, teni: false, kus: false, asche: false, kijor: true };
/** Was zuletzt gezeichnet wurde, für Schilder und Prüfungen: { machta: 1, misrak: 2, … } */
export const stand = {};

/**
 * @param m bewegte Schicht, nachdem alle Figuren darin sind
 * @param o.zeit Sekunden des Bildes
 * @param o.ich eigene Figur zu Fuß oder null
 */
export function zeigeGeraete(m, { zeit, ich = null }) {
  const weg = getragen(m, ich),
    { machta: pfannen = 0, misrak: becken = 0, magrefa = 0 } = weg;
  for (const k of Object.keys(stand)) delete stand[k];
  const setz = (name, ...o) => {
    stand[name] = (stand[name] ?? 0) + 1;
    setze(m, ...o);
  };
  // Nur wer die Asche hebt, trägt die Pfanne aus dem Winkel; die des Ketoret kommen aus der Kammer.
  if (!(lage.asche && pfannen)) setz('machta', 'machta', 137, 95.75, Z);
  LEHNE.y
    .slice(0, max(1, LEHNE.y.length - magrefa))
    .forEach((y, i) => setz('schaufeln', i % 2 ? 'gabel' : 'schaufel', LEHNE.x, y, Z));
  setz('topf', 'topf', 139.4, 105.6, Z);
  setz('topf', 'topf', 140.3, 105.7, Z);
  setz('pesachter', 'pesachter', 139.6, 107, Z);
  let fehlen = becken;
  AUF_DEM_TISCH.slice(0, lage.tisch).forEach((form, i) => {
    if (form === 'misrak' && fehlen-- > 0) return;
    setz(form, form, ...stelle(i), TISCH.z, form.startsWith('krug') ? 0.6 : 0);
  });
  if (lage.teni) setz('teni', 'teni', 79.5, 66.3, B + 0.08);
  if (lage.kus) setz('kus', 'kus', 77.28, 75, B + 0.6);
  setz('lampenzeug', 'lampenzeug', 77.6, 74.9, B + 0.3);
  if (lage.kijor) zeigeWasser(m, zeit);
}
/** Alle zwölf Hähne laufen, solange jemand am Kijor steht, sonst drei; das Wasser sammelt sich in der Rinne ringsum. */
function zeigeWasser(m, zeit) {
  const { x, y, hahn } = KIJOR,
    voll = (m.agenten ?? []).some((a) => a.modell !== 'schaf' && hypot(a.x - x, a.y - y) < 7),
    art = floor(zeit * 9);
  stand.hahn = 0;
  for (let i = 0; i < 12; i++) {
    if (!voll && i % 4 !== 1) continue;
    const a = (i / 12) * 2 * PI;
    stand.hahn++;
    setze(m, 'strahl' + ((art + i) % 4), x + cos(a) * (hahn - 0.02), y + sin(a) * (hahn - 0.02), Z + 0.02, -a);
  }
}
const NAH = 9;
/** Schilder nur dort, wo man die Geräte auch erkennt: zu Fuß auf wenige Ellen, sonst dicht mit der Kamera davor */
export function geraeteschilder(m, [x, y], weit) {
  const nah = weit === null ? NAH : weit < 34 ? weit * 0.5 : 0,
    liste = GERAETE.map((g) => [g, hypot(g.pos[0] - x, g.pos[1] - y)])
      .filter(
        ([g, w]) =>
          w < nah &&
          (!g.stueck || stand[g.stueck]) &&
          g.pos[2] > B - 1 === (x > HEICHAL.x0 && x < HEICHAL.x1 && y > 50 && y < 85),
      )
      .sort((a, b) => a[1] - b[1]);
  for (const [g] of liste.slice(0, 4)) m.label('mikdash_' + g.id, g.name, ...g.pos, 'mikdash', g.id);
}
/** Vor welchem Gerät man zu Fuß steht, oder null */
export function geraetVor([x, y], d) {
  let bestes = null,
    wert = 4.2;
  for (const g of GERAETE) {
    const [dx, dy] = [g.pos[0] - x, g.pos[1] - y],
      weit = hypot(dx, dy);
    if (weit < wert && (dx * sin(d) + dy * cos(d)) / (weit || 1) > 0.75) [bestes, wert] = [g, weit];
  }
  return bestes;
}
