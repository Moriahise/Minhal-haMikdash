// Haus und Höfe nach Jecheskel 40–43: Maße, Böden und was den Weg versperrt. Reine Rechnung in Ellen.
//
// Eigenes Blatt: Mitte des Altars = 0 | 0, x = Osten, y = Süden; h = Höhe über dem Gipfel des Berges. Der Altar steht in der
// Mitte beider Höfe (Ramchal, Mischkenei Eljon), darum ist der Plan nach Norden und Süden gleich.
// Grundriss nach Raschi, wie ihn »Zurat Beit HaMikdasch« (Tosafot Jom Tow) Stück für Stück ausrechnet; die Verse und
// abweichende Erklärer stehen in JECHESKEL.md. Was kein Vers sagt, hat hier die Stufe »Zweiter Tempel«, »Erster Tempel« oder
// »Annahme«.
import { HAUS } from './masse.js';

const { abs, min, max } = Math;

// ---------- Maßketten ----------
export const WAND = 6; // jede Hofmauer eine Rute dick (Zurat 8 nach 40:5–6)
/** Von Osten nach Westen durch die Achse: [Name, Ellen, Stelle] */
export const KETTE_HOF = [
  ['Osttor in der äußeren Mauer', 6, '40:6'],
  ['äußerer Hof', 100, '40:19'],
  ['Osttor in der inneren Mauer', 6, '40:32; Zurat 23'],
  ['innerer Hof', 100, '40:47'],
  ['das Haus', 100, '41:13'],
  ['hinter dem Haus', 11, 'Middot 5:1; Zurat 74'],
  ['äußere Mauer im Westen', 6, 'Zurat 12'],
];
export const KETTE_HAUS = [
  ['Wand des Ulam', 5, '40:48'],
  ['Ulam', 11, '40:49'],
  ['Wand des Heichal', 6, '41:1'],
  ['Heichal', 40, '41:2'],
  ['Wand vor dem Kodesch HaKodaschim', 2, '41:3'],
  ['Kodesch HaKodaschim', 20, '41:4'],
  ['Westwand des Hauses', 6, '41:5'],
  ['Zelle', 4, '41:5'],
  ['Wand der Zelle, unten eine Rute stark', 6, '41:8'],
];
/** Von Norden nach Süden vor dem Haus, und neben dem Haus */
export const KETTE_QUER = [
  ['äußerer Hof im Norden', 100, '40:23'],
  ['Mauer', 6, 'Zurat 28'],
  ['innerer Hof', 100, '40:47'],
  ['Mauer', 6, 'Zurat 28'],
  ['äußerer Hof im Süden', 100, '40:27'],
];
export const KETTE_KAMMERN = [
  ['freier Hof vor den Kammern', 50, '42:2'],
  ['Kammern im Norden', 51, '42:8; Zurat 71'],
  ['Platz der zwanzig Ellen', 20, '41:10; 42:3'],
  ['Haus mit den Zellen', 70, '41:12'],
  ['Platz der zwanzig Ellen', 20, '41:10'],
  ['Kammern im Süden', 51, '42:8; 42:13'],
  ['freier Hof vor den Kammern', 50, '42:11'],
];
/** Halbe Front eines Tores: 5 Durchgang, 2½ zurück, Wand 5, dreimal Zelle 6 und Wand 5 (40:7–13; Zurat 21) */
export const KETTE_TOR = [
  ['halber Durchgang', 5, '40:11'],
  ['zurückgesetzt', 2.5, '40:11–12; Raschi'],
  ['Wand', 5, '40:7'],
  ['Zelle', 6, '40:7'],
  ['Wand', 5, '40:7'],
  ['Zelle', 6, '40:7'],
  ['Wand', 5, '40:7'],
  ['Zelle', 6, '40:7'],
  ['Wand', 5, '40:7'],
];
export const summe = (k) => k.reduce((s, [, n]) => s + n, 0);

const I = 50, // halber innerer Hof
  IA = I + WAND, // Außenseite seiner Mauer
  A = IA + 100, // äußerer Hof
  AA = A + WAND,
  WEST = -I - 100 - 11; // Innenseite der Westmauer
export const HOF = { innen: I, innenAussen: IA, aussen: A, aussenAussen: AA, west: WEST, westAussen: WEST - WAND };
/**
 * Lage auf dem Berg: am meisten Platz im Süden, dann im Osten, im Norden, am wenigsten im Westen (Middot 2:1). Die Achse ist die
 * des Osttors und des Übergangs.
 */
export const ACHSE = HAUS.y - 67.5;
export const ORT = { x: HAUS.x - 65.5, y: ACHSE };
export const nachWelt = (x, y) => [ORT.x + x, ORT.y + y];
/** Die Synagoge am Berg, außerhalb der Höfe im Nordosten, das Tor im Osten (Joma 7:1; Raschi zu Joma 68b). Lage und Größe: Annahme */
export const AM_BERG = { x: 300, y: -235 };
export const nachHaus = (x, y) => [x - ORT.x, y - ORT.y];

// ---------- Höhen ----------
/** Stufen, jede eine halbe Elle hoch (Middot 2:3) */
export const STUFEN = { ost: 12, seite: 7, innen: 8, ulam: 12 }; // Middot 2:3 nach Raschi 40:6; 40:22, 26; 40:31, 34, 37; Middot 3:6
/** Höhen über dem Gipfel: äußerer Hof, innerer Hof, Ulam */
export const HOCH = { aussen: 3.5, innen: 7.5, ulam: 13.5, haus: 107.5 }; // 100 über dem Hof (Middot 4:6; Raschi 41:8)
/** Der Boden des Berges fällt nach Osten, so dass vor dem Osttor zwölf Stufen Platz haben, im Norden und Süden sieben */
export const KNICKE = [
  [45, 0],
  [96, -2.5],
  [150, -2.5],
  [300, -10],
];
/** u = Ellen östlich der Mitte des Berges; Höhe über dem Gipfel, 0 im Westen, −10 im Osten */
export function grund(u) {
  if (u <= KNICKE[0][0]) return 0;
  for (let i = 1; i < KNICKE.length; i++) {
    const [[a, p], [b, q]] = [KNICKE[i - 1], KNICKE[i]];
    if (u <= b) return p + ((q - p) * (u - a)) / (b - a);
  }
  return -10;
}

// ---------- Lesarten ----------
/**
 * Zwei Lesarten, beide mit demselben Grundriss. Raschi: »fünfzig Ellen« ist die Höhe der Tore (40:15), die Säulen sind sechzig
 * hoch (40:14), die dreißig Kammern stehen oben auf einer Galerie (40:17–18), und das verschlossene Tor ist eine Pforte am Heichal
 * (44:2). Malbim: fünfzig ist die Länge der Front mit den Zellen, zu jeder Seite des Osttors stehen sechzig Säulen, das Pflaster mit den Kammern liegt am
 * Boden, das äußere Osttor bleibt für immer zu (44:2) und das innere an den sechs Werktagen (46:1).
 */
export const LESARTEN = {
  // Das äußere Osttor bleibt in beiden Lesarten zu: Wörtlich gelesen sagt es der Vers von ihm, und wer ihn mit Raschi von der
  // Pforte am Heichal versteht, verliert dadurch nichts
  raschi: { name: 'Nach Raschi', tor: 50, saeule: 60, mauer: 50, galerie: true, zu: (tor) => tor === 'aussen-ost' },
  malbim: {
    name: 'Nach Malbim',
    tor: 20, // die Höhe nennt er nicht; zwanzig wie im Zweiten Tempel (Middot 2:3; so fragt auch Radak 40:15)
    saeule: 22,
    mauer: 26,
    galerie: false,
    zu: (tor, schabbat) => tor === 'aussen-ost' || (tor === 'innen-ost' && !schabbat),
  },
};
let lesart = 'raschi',
  schabbat = false;
export const setzeLesart = (neu) => (lesart = LESARTEN[neu] ? neu : 'raschi');
export const setzeSchabbat = (ja) => (schabbat = !!ja);
export const welcheLesart = () => lesart;
/** Beim Pessach schließt man die Tore, sobald die Gruppe im Hof steht (Pessachim 5:5); sonst gilt die Lesart */
let gruppeDrin = false;
export const setzeGruppeDrin = (ja) => (gruppeDrin = !!ja);
export const torZu = (id) => (gruppeDrin && id.startsWith('innen')) || LESARTEN[lesart].zu(id, schabbat);
/** Das Tor, dessen Flügel gerade jemand bewegt (eigenbau.js): hausbau.js lässt sie dort weg */
let vonHand = null;
export const setzeVonHand = (id) => (vonHand = id);
export const torVonHand = () => vonHand;

// ---------- Tore ----------
/**
 * Jedes Tor in eigenem Maß: s = längs der Mauer, q = von der Innenseite der Mauer nach außen. Die Zellen stehen außen vor der
 * Mauer (Raschi 40:7), die Halle der äußeren Tore ragt nach innen, die der inneren nach außen, Halle gegen Halle (40:9; 40:31).
 */
export const TORE = [
  ['aussen', 'ost', A, STUFEN.ost],
  ['aussen', 'nord', A, STUFEN.seite],
  ['aussen', 'sued', A, STUFEN.seite],
  ['innen', 'ost', I, STUFEN.innen],
  ['innen', 'nord', I, STUFEN.innen],
  ['innen', 'sued', I, STUFEN.innen],
].map(([hof, seite, r, stufen]) => ({ id: `${hof}-${seite}`, hof, seite, r, stufen }));
export const aufBlatt = (t, s, q) => ({ ost: [t.r + q, s], nord: [s, -t.r - q], sued: [s, t.r + q] })[t.seite]; // prettier-ignore
export const imTor = (t, x, y) => ({ ost: [y, x - t.r], nord: [x, -y - t.r], sued: [x, y - t.r] })[t.seite];
export const TOR = {
  halb: 5, // Durchgang zehn breit (40:11)
  zelle: 6, // lichte Zelle (40:7)
  zellwand: 5,
  weit: 7.5, // so weit stehen die Zellen von der Mitte ab
  front: summe(KETTE_TOR), // 45½: das ganze Tor misst 91 (Zurat 21)
  tief: 11, // Zelle und Wand vor der Mauer
  halle: 6.5, // dreizehn breit (40:11, Raschi)
  hallwand: 6,
  hallzug: 8, // acht tief (40:9)
  saeule: 2, // und die Säulen zwei (40:9)
  zellhoch: 12, // Annahme
};
/** q-Bereich der Halle samt Säulen: außen [−10, 0], innen [17, 27] */
export const halleVon = (t) => (t.hof === 'aussen' ? [-10, 0] : [WAND + TOR.tief, WAND + TOR.tief + 10]);
/** Die beiden runden Säulen vor der Halle (40:14, 16): [s, q] */
export const torsaeulen = (t) => [-1, 1].map((v) => [v * (TOR.halle + 2.6), t.hof === 'aussen' ? -11.7 : 28.2]);
/** Wo die Stufen beginnen (oben) und enden (unten), in q */
export const stufenVon = (t) => {
  const oben = t.hof === 'aussen' ? WAND + TOR.tief : WAND + TOR.tief + 10;
  return [oben, oben + t.stufen];
};
export const STUFENBREIT = 12.5; // so breit wie das Tor von Dach zu Dach: fünfundzwanzig (40:13)

// ---------- Kammern, Eckhöfe, Haus ----------
/** Vier lange Häuser, hundert mal fünfzig (42:1–14): zwei neben dem Haus, zwei tiefer im Osten (42:9–12; Zurat 73) */
export const KAMMERN = [-1, 1].flatMap((s) => [
  {
    id: s < 0 ? 'nordwest' : 'suedwest',
    x0: -150,
    x1: -50,
    y0: min(s * 55, s * 106),
    y1: max(s * 55, s * 106),
    heilig: true,
  },
  {
    id: s < 0 ? 'nordost' : 'suedost',
    x0: 45,
    x1: 145,
    y0: min(s * 55, s * 106),
    y1: max(s * 55, s * 106),
    heilig: false,
  },
]);
export const KAMMERHOCH = [11, 21, 30]; // drei Geschosse (42:3, 6); Höhen: Annahme
export const KAMMERSCHMAL = 6; // so weit tritt das oberste Geschoss zurück (42:5–6, Abarbanel bei Zurat 71); Zahl: Annahme
/** Vier Höfe ohne Dach in den Ecken, vierzig mal dreißig, zum Kochen der Schelamim (46:21–24) */
export const ECKHOEFE = [-1, 1].flatMap((s) => [
  { x0: A - 40, x1: A, y0: min(s * (A - 30), s * A), y1: max(s * (A - 30), s * A), tuer: -1 },
  { x0: WEST, x1: WEST + 40, y0: min(s * (A - 30), s * A), y1: max(s * (A - 30), s * A), tuer: 1 },
]);
export const ECKMAUER = 8; // Höhe: Annahme
/** Das Haus: vorn hundert breit und zehn tief, dahinter neunzig lang und siebzig breit (41:12–15) */
export const BAU = {
  vorn: { x0: -60, x1: -50, halb: 50 },
  leib: { x0: -140, x1: -60, halb: 16 }, // Heichal und Kodesch HaKodaschim mit ihren Wänden: die »Gisra«, das hohe Haus
  zellen: { x0: -150, x1: -65, halb: 35 }, // die niedrigeren Zellen ringsum (Raschi 41:12); davor fünf Ellen frei (41:9, 11)
  sockel: 6, // Haus und Zellen stehen eine Rute über dem Hof (41:8 mit Malbim; Middot 4:6)
  zellhoch: 15, // drei Geschosse (41:6), zusammen fünfzehn hoch (Malbim 41:12)
  tor: 7, // vierzehn breit: zwanzig weniger drei und drei (40:48)
  torhoch: 40, // Middot 3:7
};
export const ULAMTREPPE = { oben: -46, unten: -46 + STUFEN.ulam, halb: 16 };
export const ALTAR = {
  halb: 16, // zweiunddreißig im Geviert (Middot 3:1; Raschi 43:13–16)
  jesod: 2, // 43:14
  sowew: 6, // 43:14
  hoch: 9,
  hoerner: 10, // 43:15
  rampe: { halb: 8, y1: 46 }, // im Süden, sechzehn breit, dreißig am Boden (Middot 3:3; 5:2; Jecheskel 43:17)
};
/** Oben brennt es an zwei Stellen: die große Maaracha im Osten, die zweite im Südwesten für das Ketoret (Tamid 2:4–5); [x0, y0, x1, y1] */
export const MAARACHA = { gross: [3, -6.5, 12, 2.5], klein: [-9.4, 8.2, -6, 11.2] };
/** Zwei kleine Rampen neben der großen: im Osten zum Sowew, im Westen zum Jesod, je drei Ellen lang für eine hoch (Sewachim 62b–63a) */
export const KLEINE_RAMPEN = [
  { x0: 8.2, x1: 10.7, y0: 15.2, hoch: 6 },
  { x0: -10.7, x1: -8.2, y0: 16.2, hoch: 2 },
].map((k) => ({ ...k, y1: k.y0 + 3 * k.hoch }));
/** Nischen in der Mauer des inneren Hofes: fünfundzwanzig lang, fünf tief (40:30, Raschi), fünf Bögen zu fünf (Radak). Lage und Höhe: Annahme */
export const NISCHE = { s0: 24.4, s1: 49.4, tief: 5, hoch: 12 };
/** Zwischen dem Platz Israels und dem der Kohanim, siebzehn und siebzehn Ellen (Zurat 26) */
export const DUCHAN = { x0: 30.5, x1: 33, y0: 8, y1: 45.5, hoch: 2.5 }; // drei Stufen und ein Absatz (Middot 2:6)
/** Kammern im inneren Hof (40:38, 44–46); Maße: Annahme. tuer = wohin sie blickt */
export const LISCHKOT = [
  { id: 'waschen', x0: 9, x1: 23, y0: -I, y1: -40, tuer: 'west' }, // 40:38: ihre Tür zum Tor hin
  { id: 'schir', x0: -23, x1: -9, y0: -I, y1: -40, tuer: 'sued' }, // 40:44: am Nordtor, Front nach Süden
  { id: 'zadok', x0: 40, x1: I, y0: 9, y1: 23, tuer: 'nord' }, // 40:44, 46: am Osttor, Front nach Norden
];
export const LISCHKAHOCH = 11;
/** Acht Tische am Nordtor: vier in der Halle, vier innen am Eingang (40:39–41); [x, y] */
export const TISCHE = [-1, 1].flatMap((s) => [
  [s * 5.3, -I - 19.4],
  [s * 5.3, -I - 22.8],
  [s * 7.2, -I + 1.8],
  [s * 7.2, -I + 5.2],
]);
/** Vier Tische aus behauenem Stein, 1½ im Geviert und eine Elle hoch (40:42), in der Kammer zum Waschen */
export const STEINTISCHE = [12, 14.6, 17.2, 19.8].map((x) => [x, -42.4]);
/** Acht niedrige Säulen mit Haken im Norden (40:43 nach Raschi; Middot 3:5) */
export const HAKEN = [-1, 1].flatMap((q) => [-12, -4, 4, 12].map((x) => [x, -29 + q * 3.4]));
/** Mitte der zwei Löcher auf dem Jesod, »wie zwei feine Nasenlöcher«: Durch sie laufen Blut und Wein hinab (Middot 3:2) */
export const LOECHER = [
  [-ALTAR.halb + 0.24, ALTAR.halb - 0.62],
  [-ALTAR.halb + 0.24, ALTAR.halb - 0.25],
];
export const KIJOR = [-26, 12]; // zwischen Ulam und Altar, nach Süden gerückt (Middot 3:6; Zurat 45)
// ---------- Das Innere (41:1–42:14; 46:19–20) ----------
/** Heichal und was davor und dahinter liegt; x0 = Westen */
export const INNEN = {
  ulam: { x0: -66, x1: -55, halb: 10 }, // zwanzig lang, elf tief (40:49)
  tor: { halb: 5, hoch: 20 }, // zehn breit (41:2); Höhe: Middot 4:1
  heichal: { x0: -112, x1: -72, halb: 10, hoch: 40 }, // 41:2; Höhe: Middot 4:6
  kodeschtor: { halb: 3.5, hoch: 6 }, // sieben breit, sechs hoch (41:3, Raschi)
  kodesch: { x0: -134, x1: -114, halb: 10 }, // 41:4; bleibt ein geschlossener Körper
  /** Kleine Pforten neben dem Tor (Middot 4:2): y-Mitte, halbe Breite; der Gang in der Mauer führt zur ersten Zelle (Rabbenu Schemaja) */
  pforte: { y: 8.4, halb: 0.9, hoch: 4.1, gang: [-71.3, -69.7] },
  tisch: { x: -100, y: -5, lang: 2, breit: 1, hoch: 3 }, // 41:22; im Norden, fünf von der Wand (Zurat 56)
  menora: { x: -100, y: 5, hoch: 3 }, // im Süden (Zurat 57); achtzehn Handbreit (Menachot 28b)
  rauchaltar: { x: -94, y: 0, halb: 0.5, hoch: 2 }, // dazwischen, etwas nach Osten (Zurat 55)
};
/** Drei Geschosse zu je elf Zellen (41:6, Targum und Raschi); nach oben je eine Elle breiter, weil die Mauer des Hauses zurücktritt */
export const GESCHOSS = BAU.zellhoch / 3;
export const ZELLTUER = { breit: 2, hoch: 4.1 };
export const zellenIm = (i) => [
  ...[-1, 1].flatMap((v) =>
    Array.from({ length: 5 }, (_, k) => ({
      x0: -81 - 16 * k, // elf lang, dazwischen Wände von fünf (Rabbenu Schemaja bei Zurat 64)
      x1: -70 - 16 * k,
      y0: min(v * (16 - i), v * 20),
      y1: max(v * (16 - i), v * 20),
    })),
  ),
  { x0: -144, x1: -140 + i, y0: -10, y1: 10 },
];
/** »Der Platz, der frei blieb«: fünf breit, vor der ersten Zelle (41:9, 11). Die Stufen dorthin: Annahme */
export const FREI = { x0: -65, x1: -60, y0: 16, y1: 35, stufen: 12 };
/** Wendeltreppe (41:7, Raschi: eine runde Säule mit Stufen rundum) im Gang von drei Ellen (Middot 4:5, 7); Platz und Stufen: Annahme */
export const WENDEL = { x: -71.6, y: -27.5, r: 1.5, kern: 0.3, jeRunde: 10, vorplatz: -81, tuer: -76 };
/** »Ein Weg von einer Elle«: zwischen Hofmauer und Ecke des Ulam hinein in den Platz der zwanzig Ellen (42:4, Raschi) */
export const DURCHLASS = { x0: -50, x1: -49, bis: 55 };
/** Die eingerichtete Kammer im nördlichen Haus (42:13–14); ihre Einteilung ist Annahme */
export const KAMMERRAUM = { x0: -100, x1: -80, y0: -105, y1: -56, wand: -84 };
/** In einer der dreißig Kammern? h = Höhe über dem Gipfel */
export function inKammer(x, y, h) {
  if (max(abs(x), abs(y)) < A - GALERIE.malbimtief || (LESARTEN[lesart].galerie ? h < OBEN - 1 : h > HOCH.aussen + 3))
    return false;
  return dreissig(lesart).some((k) => {
    const { raum, seite } = kammerraum(k, lesart),
      [s, q] = imTor(AUSSENTOR[seite], x, y);
    return s > raum[0] && s < raum[1] && q > raum[2] && q < raum[3];
  });
}
/** Steht jemand auf der Höhe h in einem geschlossenen Raum? */
export const unterDach = (x, y, h) =>
  (x > -145 && x < -55 && abs(y) < (x > -65 ? 10 : 35) && h < HOCH.ulam + BAU.zellhoch - 0.5) ||
  (x > KAMMERRAUM.x0 && x < KAMMERRAUM.x1 && y < -56 && y > -106) ||
  inKammer(x, y, h) ||
  LISCHKOT.some((l) => x > l.x0 && x < l.x1 && y > l.y0 && y < l.y1);
/** Küche der Kohanim am westlichen Ende des Platzes (46:19–20) */
export const KOHANIMKUECHE = { x0: -148, x1: -130, y0: -54.6, y1: -51.6 };
/** Galerie ringsum an drei Seiten: Tiefe und Säulenabstand sind Annahme. Bei Malbim: Pflaster sechs breit, Kammern vier tief */
export const GALERIE = {
  tief: 6,
  kammertief: 5.4,
  kammervor: 1.4, // so weit ragen die Kammern über die Mauer in den Gang
  joch: 8,
  kammerhoch: 9,
  dachhoch: 7.6, // über dem Gang vor den Kammern, auf dünnen Säulen
  pflaster: 6,
  malbimtief: 4,
  malbimhoch: 15,
  stufe: 0.5,
};
/**
 * Wo Galerie oder Pflaster liegen, längs der Mauer: { seite, s0, s1 }. Nach Raschi ringsum bis zu den Höfen in den Ecken, nur die
 * Tore unterbrechen sie (Zurat 12); nach Malbim 34 Ellen zu beiden Seiten jeder Halle (40:18)
 */
export const felder = (art) =>
  ['ost', 'nord', 'sued'].flatMap((seite) =>
    [-1, 1].map((q) => {
      const ecke = seite === 'ost' ? A - 30 : q > 0 ? A - 40 : -(WEST + 40),
        bis = LESARTEN[art].galerie ? ecke : 12.5 + 34;
      return { seite, s0: min(q * 12.5, q * bis), s1: max(q * 12.5, q * bis) };
    }),
  );
/** Dreißig Kammern (40:17): je fünf zu beiden Seiten der drei Tore (Malbim; Ramchal) */
export const dreissig = (art) =>
  felder(art).flatMap(({ seite, s0, s1 }) =>
    Array.from({ length: 5 }, (_, i) => ({ seite, s0: s0 + (i * (s1 - s0)) / 5, s1: s0 + ((i + 1) * (s1 - s0)) / 5 })),
  );
/**
 * Sechzig Säulen in einer Reihe vor der Ostmauer, zu beiden Seiten des Tors: jede eine Elle dick, dazwischen eine Elle frei. Sie
 * beginnen, wo die Zellen enden, zwölf Ellen vor der Mauer, und reichen bis zur Ecke, »zur Zierde« (40:14 nach Malbim). [s], q
 */
export const SECHZIG = [-1, 1].flatMap((v) => Array.from({ length: 60 }, (_, i) => v * (46.2 + (i * 115.3) / 59)));
export const SECHZIG_Q = WAND + 12.5;
/**
 * Das Innere einer der dreißig Kammern, längs der Mauer (s) und nach außen (q): { raum, tuer: [s0, s1], front, wand, baenke, tische,
 * plaetze: [[s, q, vor]], h }; h = Höhe des Bodens über dem äußeren Hof, vor = 1: Man sieht nach außen. Wozu sie dienen, sagt
 * Jecheskel nicht; dass Israel im äußeren Hof seinen Teil essen darf, schreibt Radak (46:24). Einrichtung: Annahme
 */
export function kammerraum(k, art) {
  const G = GALERIE,
    oben = LESARTEN[art].galerie,
    m = (k.s0 + k.s1) / 2,
    wand = 0.45,
    [vorn, hinten] = oben ? [-G.kammervor, G.kammertief] : [-G.malbimtief, 0],
    raum = [k.s0 + 0.35 + wand, k.s1 - 0.35 - wand, vorn + wand, oben ? hinten - wand : hinten],
    aus = {
      seite: k.seite,
      m,
      raum,
      wand,
      front: vorn,
      hinten,
      tuer: [m - 1.4, m + 1.4],
      baenke: [],
      tische: [],
      plaetze: [],
    };
  aus.h = oben ? LESARTEN[art].mauer : G.stufe;
  aus.hoch = oben ? G.kammerhoch : G.malbimhoch / 3;
  if (oben)
    for (const v of [-1, 1]) {
      const [a, b] = v < 0 ? [raum[0] + 1.2, m - 2.4] : [m + 2.4, raum[1] - 1.2];
      aus.tische.push([a, b, 1.75, 2.85]);
      aus.baenke.push([a, b, 0.3, 1.1], [a, b, 3.5, 4.3]);
      for (let s = a + 0.9, i = 0; s < b - 0.6; s += 1.55, i++)
        aus.plaetze.push([s, i % 2 ? 0.78 : 3.82, i % 2 ? 1 : -1]);
    }
  else {
    aus.tische.push([m - 2.1, m + 2.1, -1.95, -1.15]);
    aus.baenke.push([m - 2.3, m + 2.3, -0.75, 0]);
    for (const s of [-1.5, 0, 1.5]) aus.plaetze.push([m + s, -0.45, -1]);
  }
  return aus;
}
/** Am äußeren Ende jeder Galerie ein Turm mit einer Wendeltreppe, sechs im Geviert, hundert Stufen; Annahme nach 41:7 */
export const TREPPE = 6;
export const treppen = (art) =>
  LESARTEN[art].galerie
    ? felder(art).map((f) => {
        const aussen = abs(f.s0) > abs(f.s1) ? f.s0 : f.s1,
          zu = Math.sign(aussen);
        return {
          seite: f.seite,
          s0: min(aussen, aussen - zu * TREPPE),
          s1: max(aussen, aussen - zu * TREPPE),
          zu,
          m: aussen - (zu * TREPPE) / 2,
        };
      })
    : [];
/** Der Tisch des Nassi in der Halle des äußeren Osttors (44:3): [x0, x1, y0, y1]; Maße: Annahme */
export const NASSITISCH = [150.2, 151.8, -2.2, 2.2];
const AUSSENTOR = Object.fromEntries(TORE.filter((t) => t.hof === 'aussen').map((t) => [t.seite, t]));
export const saeulenreihe = ({ s0, s1 }) => {
  const n = Math.round((s1 - s0) / GALERIE.joch);
  return Array.from({ length: n + 1 }, (_, i) => s0 + 1 + (i * (s1 - s0 - 2)) / n);
};

// ---------- Was den Weg versperrt ----------
const rechteck = (x0, x1, y0, y1, grund) => ({
  x0: min(x0, x1),
  x1: max(x0, x1),
  y0: min(y0, y1),
  y1: max(y0, y1),
  grund,
});
const amTor = (t, s0, s1, q0, q1, grund) => {
  const [a, b] = [aufBlatt(t, s0, q0), aufBlatt(t, s1, q1)];
  return rechteck(a[0], b[0], a[1], b[1], grund);
};
/** Wände der Zellen eines Tors, je Seite [s0, s1, q0, q1]; der Gang von Zelle zu Zelle ist 2½ breit (40:13) */
export const ZELLGANG = [7.75, 10.25];
export function zellwaende() {
  const aus = [[TOR.weit, TOR.front, WAND + TOR.zelle, WAND + TOR.tief]];
  let s = TOR.weit;
  for (let i = 0; i < 4; i++) {
    if (i < 3) aus.push([s, s + 5, WAND, ZELLGANG[0]], [s, s + 5, ZELLGANG[1], WAND + TOR.zelle]);
    else aus.push([s, s + 5, WAND, WAND + TOR.zelle]);
    s += TOR.zellwand + TOR.zelle;
  }
  return aus;
}
export const ECKWAND = 2;
/** Mauern eines Eckhofs: [x0, x1, y0, y1]; zwei Seiten sind die Hofmauer selbst */
export function eckwaende(e) {
  const nord = e.y0 < 0,
    x = e.tuer < 0 ? [e.x0, e.x0 + ECKWAND] : [e.x1 - ECKWAND, e.x1],
    y = nord ? [e.y1 - ECKWAND, e.y1] : [e.y0, e.y0 + ECKWAND],
    m = (e.y0 + e.y1) / 2;
  return [
    [e.x0, e.x1, ...y],
    [...x, e.y0, m - 2.5],
    [...x, m + 2.5, e.y1],
  ];
}
/** Herdreihe an der Hofmauer (46:23) */
export const herd = (e) => (e.y0 < 0 ? [e.x0 + 4, e.x1 - 4, e.y0, e.y0 + 3] : [e.x0 + 4, e.x1 - 4, e.y1 - 3, e.y1]);
/** Die zweite Reihe an der anderen Seite der Hofmauer: »und eine Reihe ringsum« (46:23) */
export const herd2 = (e) => {
  const y = e.y0 < 0 ? [e.y0 + 6, e.y1 - 5] : [e.y0 + 5, e.y1 - 6];
  return e.tuer < 0 ? [e.x1 - 3, e.x1, ...y] : [e.x0, e.x0 + 3, ...y];
};
/** Wo die Töpfe sitzen: [x, y, dx, dy]; (dx, dy) zeigt dorthin, wo man davor steht */
export function toepfe(e) {
  const [x0, x1, y0, y1] = herd(e),
    [a0, a1, b0, b1] = herd2(e),
    aus = [];
  for (let x = x0 + 2; x < x1 - 1; x += 4) aus.push([x, (y0 + y1) / 2, 0, e.y0 < 0 ? 1 : -1]);
  for (let y = b0 + 2.4; y < b1 - 1; y += 4) aus.push([(a0 + a1) / 2, y, e.tuer, 0]);
  return aus;
}
/** Was in einer Kammer den Weg versperrt: Wände, Tische, Bänke als [s0, s1, q0, q1] */
function kammerwaende({ raum: [a, b, c, d], wand: w, tuer, front, hinten, tische, baenke }) {
  return [
    [a - w, tuer[0], front, c],
    [tuer[1], b + w, front, c],
    [a - w, a, front, hinten],
    [b, b + w, front, hinten],
    [a - w, b + w, d, max(d + 0.1, hinten)],
    ...tische,
    ...baenke,
  ];
}
/**
 * Oben auf der Galerie (nach Raschi): was dort frei ist. Man kommt nur über die Treppe hinauf und geht im Gang und in den Kammern;
 * die Tore unterbrechen die Galerie, darum ist jede Seite eines Tors für sich. Höhe über dem Gipfel: OBEN
 */
export const OBEN = HOCH.aussen + LESARTEN.raschi.mauer;
let obenwaende = null;
export function obenFrei(x, y, luft = 0.45) {
  obenwaende ??= felder('raschi').map((f) => ({
    ...f,
    tor: AUSSENTOR[f.seite],
    treppe: treppen('raschi').find((t) => t.seite === f.seite && t.s0 >= f.s0 && t.s1 <= f.s1),
    kammern: dreissig('raschi')
      .filter((k) => k.seite === f.seite && k.s0 > f.s0 - 1 && k.s1 < f.s1 + 1)
      .map((k) => kammerraum(k, 'raschi'))
      .map((k) => ({ ...k, waende: kammerwaende(k) })),
  }));
  for (const f of obenwaende) {
    const [s, q] = imTor(f.tor, x, y);
    if (s < f.s0 + luft || s > f.s1 - luft || q < -GALERIE.tief + 0.6 + luft || q > GALERIE.kammertief) continue;
    if (q < -GALERIE.kammervor - luft) return !(s > f.treppe.s0 - luft && s < f.treppe.s1 + luft);
    const k = f.kammern.find((r) => s > r.raum[0] && s < r.raum[1]);
    return !!k && !k.waende.some(([a, b, c, d]) => s > a - luft && s < b + luft && q > c - luft && q < d + luft);
  }
  return false;
}
/** Steht man am Fuß (oben = false) oder am Kopf einer Treppe? Der Platz am anderen Ende: { s, q, blick, seite } auf dem Blatt [x, y, zx, zy] */
export function treppeBei(x, y, oben) {
  for (const t of treppen(lesart)) {
    const tor = AUSSENTOR[t.seite],
      [s, q] = imTor(tor, x, y),
      unten = [t.m, -TREPPE - 1.6],
      kopf = [t.m - t.zu * (TREPPE / 2 + 1.3), -GALERIE.kammervor - 2.1],
      [hier, dort] = oben ? [kopf, unten] : [unten, kopf];
    if (Math.hypot(s - hier[0], q - hier[1]) > (oben ? 3.2 : 4.6)) continue;
    const ziel = aufBlatt(tor, ...dort),
      schau = aufBlatt(tor, ...(oben ? [t.m, -TREPPE - 30] : [t.m - t.zu * 30, -GALERIE.kammervor - 2.1]));
    return { platz: ziel, schau, hinauf: !oben };
  }
  return null;
}
let lernend = false;
function baueHindernisse(art) {
  const L = LESARTEN[art],
    aus = [],
    r = (...a) => aus.push(rechteck(...a));
  // Mauern mit ihren Toren
  for (const s of [-1, 1]) {
    (r(WEST - WAND, -5, s * A, s * AA), r(5, AA, s * A, s * AA), r(A, AA, s * 5, s * AA));
    const { s0, s1, tief } = NISCHE;
    (r(-I, -5, s * I, s * IA), r(5, s0, s * I, s * IA), r(s0, s1, s * (I + tief), s * IA), r(s1, IA, s * I, s * IA));
    (r(I, IA, s * 5, s * s0), r(I + tief, IA, s * s0, s * s1), r(I, IA, s * s1, s * IA));
    for (let k = 1; k < 5; k++) {
      const m = s0 + ((s1 - s0) * k) / 5; // die Pfeiler der Bögen
      (r(m - 0.4, m + 0.4, s * I, s * (I + 0.9)), r(I, I + 0.9, s * m - 0.4, s * m + 0.4));
    }
  }
  r(WEST - WAND, WEST, -AA, AA);
  for (const t of TORE) {
    const [h0, h1] = halleVon(t);
    for (const [s, q] of torsaeulen(t)) aus.push(amTor(t, s - 1, s + 1, q - 1, q + 1));
    for (const v of [-1, 1]) {
      for (const [s0, s1, q0, q1] of zellwaende()) aus.push(amTor(t, v * s0, v * s1, q0, q1));
      aus.push(amTor(t, v * TOR.halle, v * (TOR.halle + TOR.hallwand), h0, h1));
    }
  }
  for (const k of KAMMERN) r(k.x0, k.x1, k.y0, k.y1, k.heilig ? 'kammern' : 'haus');
  for (const e of ECKHOEFE) {
    for (const w of eckwaende(e)) r(...w);
    r(...herd(e));
    r(...herd2(e));
  }
  r(...NASSITISCH);
  for (const t of treppen(art)) aus.push(amTor(AUSSENTOR[t.seite], t.s0, t.s1, -TREPPE, 0, 'treppe'));
  if (lernend) {
    // Wer lernt, geht bis in den Heichal: Wände und Gerät stehen, der Kodesch HaKodaschim bleibt zu (Joma 5:1; Kelim 1:9)
    const { ulam, tor, heichal, tisch, menora, rauchaltar: R } = INNEN;
    r(-150, heichal.x0, -55, 55, 'dienst');
    for (const s of [-1, 1]) {
      r(heichal.x0, heichal.x1, s * heichal.halb, s * 55, 'dienst');
      r(heichal.x1, ulam.x0, s * tor.halb, s * 55, 'dienst');
      r(ulam.x0, ulam.x1, s * ulam.halb, s * 55, 'dienst');
      r(ulam.x1, -50, s * BAU.tor, s * 55, 'dienst');
    }
    r(tisch.x - 1, tisch.x + 1, tisch.y - 0.6, tisch.y + 0.6);
    r(menora.x - 0.9, menora.x + 0.9, menora.y - 1.4, menora.y + 1.4);
    r(R.x - R.halb, R.x + R.halb, R.y - R.halb, R.y + R.halb);
    r(KIJOR[0] - 2.2, KIJOR[0] + 2.2, KIJOR[1] - 2.2, KIJOR[1] + 2.2);
  }
  // Haus, Ulam, der Platz der zwanzig Ellen und der Hof westlich des Altars: nur für den Dienst (Kelim 1:9)
  else r(-150, -ALTAR.halb, -55, 55, 'dienst');
  r(-ALTAR.halb, ALTAR.halb, -ALTAR.halb, ALTAR.halb, 'altar');
  r(-ALTAR.rampe.halb, ALTAR.rampe.halb, 0, ALTAR.rampe.y1, 'altar');
  for (const k of KLEINE_RAMPEN) r(k.x0, k.x1, k.y0, k.y1, 'altar');
  for (const s of [-1, 1]) r(DUCHAN.x0, DUCHAN.x1, s * DUCHAN.y0, s * DUCHAN.y1, 'duchan');
  for (const l of LISCHKOT) r(l.x0, l.x1, l.y0, l.y1, 'kammern');
  for (const [x, y] of TISCHE) r(x - 0.9, x + 0.9, y - 1.3, y + 1.3);
  for (const [x, y] of HAKEN) r(x - 0.6, x + 0.6, y - 0.6, y + 0.6);
  for (const f of felder(art)) {
    const t = AUSSENTOR[f.seite];
    if (L.galerie)
      for (const s of saeulenreihe(f)) aus.push(amTor(t, s - 0.8, s + 0.8, -GALERIE.tief, -GALERIE.tief + 1.2));
  }
  if (!L.galerie)
    for (const k of dreissig(art))
      for (const w of kammerwaende(kammerraum(k, art))) aus.push(amTor(AUSSENTOR[k.seite], ...w));
  if (!L.galerie)
    for (const s of SECHZIG) aus.push(amTor(AUSSENTOR.ost, s - 0.6, s + 0.6, SECHZIG_Q - 0.6, SECHZIG_Q + 0.6));
  return aus;
}
const hindernisse = {};
/** In der Ansicht »Erleben« geht man auch dorthin, wo sonst nur steht, wer dient */
export const setzeLernend = (ja) => (lernend = !!ja);
export const hindernisseVon = (art) => (hindernisse[art + lernend] ??= baueHindernisse(art));
/** Bis hierhin reicht der Bau mit seinen Stufen */
export const RAHMEN = { x0: WEST - WAND - 2, x1: 190, y0: -182, y1: 182 };
const imRahmen = (x, y) => x > RAHMEN.x0 && x < RAHMEN.x1 && y > RAHMEN.y0 && y < RAHMEN.y1;
/** null = frei; sonst, was hier steht: 'wand', 'zu' (verschlossenes Tor), 'dienst', 'altar', 'kammern', 'haus', 'duchan', 'treppe' */
export function versperrt(x, y, luft = 0.5) {
  if (!imRahmen(x, y)) return null;
  for (const t of TORE) {
    const [s, q] = imTor(t, x, y);
    if (abs(s) < TOR.halb && q > 2 - luft && q < 4 + luft && torZu(t.id)) return 'zu';
  }
  for (const r of hindernisseVon(lesart))
    if (x > r.x0 - luft && x < r.x1 + luft && y > r.y0 - luft && y < r.y1 + luft) return r.grund ?? 'wand';
  return null;
}
/** Boden über dem Gipfel; null = hier ist der Berg selbst der Boden */
export function bodenhoehe(x, y) {
  if (!imRahmen(x, y)) return null;
  const U = ULAMTREPPE;
  if (x < U.oben && x >= -140 && abs(y) <= (x > -50 ? U.halb : 16)) return HOCH.ulam;
  if (x >= U.oben && x < U.unten && abs(y) <= U.halb) return HOCH.ulam - 0.5 * Math.ceil(x - U.oben);
  if (x >= -150 && x <= IA && abs(y) <= IA) return HOCH.innen;
  for (const t of TORE) {
    const [s, q] = imTor(t, x, y),
      oben = t.hof === 'aussen' ? HOCH.aussen : HOCH.innen,
      [a, b] = stufenVon(t);
    if (q < 0 || q > b) continue;
    if (abs(s) <= (q <= WAND + TOR.tief ? TOR.front : STUFENBREIT)) {
      if (q <= a) return oben;
      return oben - 0.5 * Math.ceil(q - a);
    }
  }
  if (x >= WEST - WAND && x <= AA && abs(y) <= AA) {
    if (lesart === 'malbim')
      for (const f of felder(lesart)) {
        const [s, q] = imTor(AUSSENTOR[f.seite], x, y);
        if (q > -GALERIE.pflaster && s > f.s0 && s < f.s1) return HOCH.aussen + GALERIE.stufe;
      }
    return HOCH.aussen;
  }
  return null;
}

// ---------- Wer dort ist ----------
/** »Wer durch das Nordtor kommt, geht durch das Südtor hinaus« (46:9): im äußeren Hof herum, nicht als Abkürzung durch den inneren */
export const FESTWEG = [[0, -260], [0, -116], [147.4, -116], [147.4, -52], [112, -40], [112, 40], [147.4, 52], [147.4, 116], [0, 116], [0, 260]]; // prettier-ignore
const LAENGEN = FESTWEG.slice(1).map((p, i) => Math.hypot(p[0] - FESTWEG[i][0], p[1] - FESTWEG[i][1]));
export const FESTLANG = LAENGEN.reduce((a, b) => a + b, 0);
/** Punkt nach s Ellen auf dem Festweg, seitlich um quer versetzt: [x, y, Richtung] */
export function aufFestweg(s, quer = 0) {
  let i = 0;
  while (i < LAENGEN.length - 1 && s > LAENGEN[i]) s -= LAENGEN[i++];
  const [a, b] = [FESTWEG[i], FESTWEG[i + 1]],
    u = max(0, min(1, s / LAENGEN[i])),
    w = Math.atan2(b[1] - a[1], b[0] - a[0]);
  return [a[0] + (b[0] - a[0]) * u - Math.sin(w) * quer, a[1] + (b[1] - a[1]) * u + Math.cos(w) * quer, w];
}
/** Torwächter: in jeder ersten Zelle einer (40:7, Raschi: »für die Wächter der Tore«) */
export const WAECHTER = TORE.flatMap((t) => [-1, 1].map((v) => [...aufBlatt(t, v * 15.5, 11.1), t.seite === 'ost' ? (v > 0 ? -Math.PI / 2 : Math.PI / 2) : v > 0 ? Math.PI : 0])); // prettier-ignore
