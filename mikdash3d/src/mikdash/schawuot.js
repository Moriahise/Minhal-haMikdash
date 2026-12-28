// Schawuot in wirklicher Zeit: das Backen der zwei Brote am Vortag, ihre Tenufa mit den zwei Lämmern der Schelamim und, vom
// ersten Werktag danach an, der Zug mit den Bikkurim. Mussaf und die Olot zu den Broten stehen in mussaf.js.
//
// Belegt, die zwei Brote (Wajikra 23:15–21; Menachot 4–6; 11; Rambam, Temidin 8):
// - Drei Sea neuer Weizen; man reibt und stößt ihn wie bei allen Menachot (dreihundertmal, fünfhundertmal: Menachot 6:5),
//   mahlt ihn und nimmt mit zwölf Sieben zwei Zehntel heraus (8:3; Menachot 6:6–7).
// - Eines nach dem anderen wird geknetet, eines nach dem anderen gebacken; geknetet und geformt draußen, gebacken drinnen
//   (Menachot 11:1–2; Rambam 8:6–7). Nicht am Fest und nicht am Schabbat, darum am Tag davor (11:9; 8:8–9).
// - Chametz: Sauerteig in das Isaron, dann mit Mehl aufgefüllt (Menachot 5:1; Rambam 8:9). Sieben Tefachim lang, vier breit,
//   die Hörner vier Finger (11:4; 8:10).
// - Tenufa: die zwei Brote auf die zwei lebenden Lämmer, beide Hände darunter, hin und her, hinauf und hinab, im Osten
//   (Menachot 5:6). Dann Schechita und Blut; Brust und Schenkel neben die Brote, noch einmal Tenufa mit allem zusammen
//   (Rambam 8:11). Danach die Fettteile ins Feuer. Ein Brot nimmt der Kohen Gadol, das andere teilen alle Mischmarot
//   (8:11; Sukka 5:7–8), gegessen am selben Tag und bis Mitternacht.
// - Der Mussaf geht voran, die Brote gehen den Lämmern voran (Temidin 9:9).
// Belegt, die Bikkurim (Devarim 26:1–11; Bikkurim 3; Rambam, Bikkurim 3–4):
// - Der Ochse voraus, die Hörner vergoldet, ein Kranz aus Olivenzweigen; die Flöte spielt bis zum Har HaBajit (3:3–4).
//   Fürsten, Vorsteher und Schatzmeister ziehen ihnen entgegen, die Handwerker stehen auf und grüßen (3:3).
// - Auf dem Har HaBajit nimmt jeder den Korb auf die Schulter, auch der König; in der Asara singen die Levi’im Tehillim 30 (3:4).
// - Den Korb auf der Schulter liest er »Ich bekenne heute«; er nimmt ihn herunter und hält ihn am Rand, der Kohen legt die Hand
//   darunter und schwingt; dann liest er weiter, stellt ihn neben den Mizbeach, wirft sich nieder und geht hinaus (3:6).
//   An der südwestlichen Ecke, auf ihrer Südseite (Rambam 3:12). Allen liest man vor (3:7). Frauen bringen, lesen aber nicht (4:2).
// ANNAHME: Uhrzeiten und Dauer, der Platz draußen vor dem Beit HaMoked, wer dort arbeitet, der Weg der Brote, wer beim Heben der
// Lämmer hilft, der Tisch; bei den Bikkurim die Zahl der Pilger, dass man sie erst am Tor des Har HaBajit begrüßt (die Mischna:
// vor der Stadt), der Weg des Ochsen und wer die Körbe fortträgt.
import { HOEHE } from './masse.js';
import { F, HOLZ, KALK, MARMOR } from './stoffe.js';
import { HAKEN, glied } from './blutdienst.js';
import { hoehe as hof, laenge, planen, stelle } from './handlung.js';
import { koerner, zeichneMuehle, zeichneSiebe, SIEBZEIT } from './omer.js';
import { OMERLAMM, tierdienst, zeigeTierdienst } from './mussaf.js';
import { WURF, behalte, tischplatz } from './ringdienst.js';
import { zeichneTaube } from './vogeldienst.js';
import {
  AUGE,
  HEIM,
  HINAB,
  HINAUF,
  KAMMER,
  KORBANTOR,
  M,
  NORD,
  OST,
  SUED,
  T,
  VOR_KAMMER,
  WEST,
  floor,
  m,
  male,
  max,
  min,
  w,
} from './szene.js';

/** Nummern; daten/schawuot.js zählt darauf */
export const BAECKER = 8300, // +0 mahlt, +1 siebt, +2 knetet und bäckt, +3 hilft
  BROTE = 8310, // +0 schwingt, +1 +2 bringen die Brote, +3 +4 Brust und Schenkel, +5 +6 Fettteile, +7 +8 Fleisch, +9 Kohen Gadol
  MISCHMAR = 8330, // 24, aus jeder Mischmar einer
  ZUG = 8400; // +0 … 11 mit den Körben, +20 … 31 ihre Kohanim, +40 Ochsentreiber, +41 +42 Flöten, ab +50 die Grüßenden
const klemme = (v) => max(0, min(1, v)),
  weich = (u) => ((u = klemme(u)), u * u * (3 - 2 * u)),
  { sin, cos, PI, hypot } = Math,
  Z = HOEHE.kohanim;

const hoeheVon = (p) => hof(p.x, p.y) + (p.hub ?? 0);

// ---------- Ein Brot ----------
/** Ein Horn von unten nach oben: [Höhe 0 … 1, halbe Dicke in Ellen], leicht geringelt, wie man Teig zwischen den Fingern zieht */
const HORN = [[-0.1, 0.1], [0.18, 0.1], [0.24, 0.086], [0.46, 0.084], [0.52, 0.07], [0.74, 0.066], [0.8, 0.052], [0.96, 0.044], [1, 0.0]]; // prettier-ignore
/**
 * Eines der zwei Brote: sieben Tefachim lang, vier breit, die vier Hörner vier Finger hoch (Menachot 11:4). d = Blickrichtung
 * dessen, der es quer vor sich hält; teig 1 = noch roh; ganz = wie viel davon übrig ist. Dass das Brot flach und vier Finger dick
 * ist, folgt Rambam, Temidin 8:10.
 */
export function zweibrot(netz, x, y, z, d, { teig = 0, ganz = 1, k = 1 } = {}) {
  if (ganz <= 0.03) return;
  const L = (7 / 12) * ganz * k,
    B = (4 / 12) * k,
    H = (teig ? 0.13 : 1 / 6) * k,
    P = (u, v, h) => [x + u * cos(d) + v * sin(d), z + h, y - u * sin(d) + v * cos(d)],
    N = 24,
    [kruste, rand, boden] = teig ? ['#ead9b4', '#e2cfa6', '#d8c49a'] : ['#e2b878', '#d6a563', '#bd8a4c'],
    ring = (r, h) =>
      Array.from({ length: N }, (_, i) => {
        // ein Rechteck mit runden Ecken
        const a = (i / N) * 2 * PI,
          c = cos(a),
          s = sin(a),
          e = (v) => Math.sign(v) * Math.abs(v) ** 0.42;
        return P(e(c) * L * r, e(s) * B * r, h);
      }),
    ringe = [
      [ring(0.92, 0), boden],
      [ring(1, H * 0.4), rand],
      [ring(0.97, H * 0.72), rand],
      [ring(0.86, H * 0.95), kruste],
      [ring(0.5, H * 1.08), kruste],
      [ring(0, H * 1.12), kruste],
    ],
    mitte = P(0, 0, H * 0.4);
  const flaeche = (a, b, c, farbe) => {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]],
      n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]],
      l = hypot(...n);
    if (l < 1e-9) return;
    const aus = n[0] * (a[0] - mitte[0]) + n[1] * (a[1] - mitte[1]) + n[2] * (a[2] - mitte[2]) > 0 ? 1 : -1;
    netz.tri(a, aus > 0 ? b : c, aus > 0 ? c : b, farbe, KALK, n.map((q) => (q / l) * aus)); // prettier-ignore
  };
  for (let r = 0; r < ringe.length - 1; r++)
    for (let i = 0; i < N; i++) {
      const [a, farbe] = ringe[r],
        [b] = ringe[r + 1],
        j = (i + 1) % N;
      flaeche(a[i], a[j], b[j], farbe);
      flaeche(a[i], b[j], b[i], farbe);
    }
  // die Hörner an den Ecken, soweit sie noch daran sind
  for (const [u, v] of [
    [-1, -1],
    [-1, 1],
    [1, -1],
    [1, 1],
  ]) {
    // prettier-ignore
    if (ganz < 0.95 && u > 0) continue;
    // aus dem Teig gezogen: unten breit, oben spitz und ein wenig nach außen
    const E = 8,
      kranz = HORN.map(([q, r]) =>
        Array.from({ length: E }, (_, i) => {
          const a = (i / E) * 2 * PI,
            weg = (0.1 - 0.035 * q - r * cos(a)) * k;
          return P(u * (L - weg), v * (B - (0.1 - 0.035 * q - r * sin(a)) * k), H * (0.55 + 1.1 * q));
        }),
      );
    for (let r = 0; r < kranz.length - 1; r++)
      for (let i = 0; i < E; i++) {
        const j = (i + 1) % E,
          a = ((i + 0.5) / E) * 2 * PI,
          n = P(u * cos(a) * 0.94, v * sin(a) * 0.94, r < kranz.length - 2 ? 0.34 : 0.8).map(
            (q, s) => q - [x, z, y][s],
          );
        const ecken = [kranz[r][i], kranz[r][j], kranz[r + 1][j], kranz[r + 1][i]];
        netz.quad(...(u * v < 0 ? ecken : ecken.reverse()), r > 3 ? rand : kruste, KALK, n);
      }
  }
}
/** Das Brot vor dem, der es trägt; aus den eigenen Augen zeigen es die Hände (haende.js). weit, hoch: Abstand und Höhe */
function traegtBrot(id, p, o = {}) {
  if (!p || id === AUGE.id) return;
  const { weit = 0.86, hoch = 2.1 } = o;
  zweibrot(m, p.x + sin(p.d) * weit, p.y + cos(p.d) * weit, hoeheVon(p) + hoch, p.d, o);
}

// ---------- Das Backen am Vortag ----------
const CHEL = 10; // Pflaster im Chel nördlich des Beit HaMoked
export const BACKPLATZ = { matte: [64, -31.2], muehle: [58.4, -31], sieb: [53.2, -30.6], trog: [48, -30.4] }; // prettier-ignore
export const STUBE = [47.2, -9.2], // die Kammer, in der auch das Lechem HaPanim bereitet wird (Middot 1:6)
  VOR_OFEN = [46.7, -6.9],
  VOR_REGAL = [48.6, -11.4];
const RAUS = [[43, -9], [39.6, -13], [39.6, -21], [36.4, -23.4], [35.5, -26.5], [35.5, -34.2]], // prettier-ignore
  REIN = RAUS.toReversed(),
  STOSS = 1.5, // Sekunden für einmal Reiben oder Stoßen
  /** »Einmal reiben, zweimal stoßen; zweimal reiben, dreimal stoßen« (Menachot 76a) */
  FOLGE = [0, 1, 1, 0, 0, 1, 1, 1],
  BACKT = 24;
/** In der so vielten Sekunde wird gestoßen (sonst gerieben), und wie weit der Stoß ist (0 … 1) */
export const stoss = (s) => ({ faust: !!FOLGE[floor(max(0, s) / STOSS) % FOLGE.length], u: (max(0, s) / STOSS) % 1 });
export function backplan(a) {
  return behalte(['zweibrote', a].join(), () => {
    const { matte, muehle, sieb, trog } = BACKPLATZ,
      [mx, my] = matte,
      [qx, qy] = muehle,
      [sx, sy] = sieb,
      [tx, ty] = trog,
      stand = [[mx - 2.4, my], [mx + 2.4, my], [mx, my - 2.2]], // prettier-ignore
      blick = [OST, WEST, SUED],
      holen = (i) => [
        { w: [...RAUS, [stand[i][0] + (i - 1) * 0.4, -34.6], stand[i]], prop: 'korb' },
        { h: 1.8, min: 1.6, d: blick[i], clip: 'Work', prop: undefined, n: 'schuettet' },
      ],
      reibt = max(...[0, 1, 2].map((i) => planen(STUBE, holen(i), a + i * 1.6).zeit.schuettet)) + 4,
      sammelt = reibt + STOSS * FOLGE.length * 2,
      worfelt = sammelt + 2,
      mahlt = worfelt + 21,
      siebt = mahlt + 32,
      misst = siebt + 12 * SIEBZEIT + 7;
    const erst = (i) => [...holen(i), { b: reibt, d: blick[i] }, { b: sammelt, d: blick[i], clip: 'Work', n: 'reibt' }];
    const knetet = (k) => [
      { h: 5, min: 5, d: SUED, clip: 'Work', n: 'sauer' + k },
      { h: 15, min: 15, d: SUED, clip: 'Work', n: 'knetet' + k },
      { h: 9, min: 9, d: SUED, clip: 'Work', n: 'formt' + k },
    ];
    const baeckt = (k, frei) => [
      { h: 1.6, min: 1.6, d: SUED, clip: 'Work', n: 'nimmt' + k },
      { w: [[k ? tx - 1.6 : tx - 2, -34.2], ...REIN, STUBE, VOR_OFEN], gang: 'Carry', v: 2.5, n: 'traegt' + k }, // prettier-ignore
      ...(frei ? [{ b: frei, d: OST, clip: 'CarryIdle' }] : []),
      { h: 2.6, min: 2.6, d: OST, clip: 'Work', n: 'schiebt' + k },
      { h: BACKT, min: BACKT, d: OST, n: 'baeckt' + k },
      { h: 2.6, min: 2.6, d: OST, clip: 'Work', n: 'holt' + k },
      { w: [VOR_REGAL], gang: 'Carry', v: 2 },
      { h: 2, min: 2, d: OST, clip: 'Work', n: 'legt' + k },
    ];
    const steht = [tx, ty - 1.35],
      baecker = [
        ...erst(2),
        { h: 2, min: 2, d: SUED, clip: 'Work', n: 'fasst' },
        { b: worfelt + 11, d: SUED, clip: 'Tenufa', prop: 'korb', n: 'worfelt' },
        { w: [[qx + 1.6, qy - 1.7]], prop: 'korb' },
        { h: 1.8, min: 1.6, d: WEST + 0.8, clip: 'Work', prop: undefined, n: 'fuellt' },
        { b: siebt - 9, d: WEST + 0.8 },
        { h: 1.8, min: 1.6, d: WEST + 0.8, clip: 'Work', n: 'mehl' },
        { w: [[qx, qy - 2.2], [sx + 1.6, sy - 1.9]], prop: 'korb' }, // prettier-ignore
        { h: 1.6, min: 1.4, d: WEST + 0.8, clip: 'Work', prop: undefined, n: 'bringt' },
        { b: misst - 5, d: WEST + 0.8 },
        { h: 1.4, min: 1.2, d: WEST + 0.8, clip: 'Work', n: 'holtmehl' },
        { w: [[sx - 1, sy - 2.2], steht], prop: 'solet' }, // prettier-ignore
        { b: misst, d: SUED },
        { h: 7, min: 7, d: SUED, clip: 'Work', prop: undefined, n: 'misst' },
        ...knetet(0),
        ...knetet(1),
        { h: 5, min: 4, d: SUED },
      ],
      probe = planen(STUBE, baecker, a + 3.2).zeit;
    const helfer = planen(
      STUBE,
      [
        { w: [...RAUS, [tx - 1.5, -33.4], [tx - 1.9, ty - 0.5]], prop: 'gefaess' }, // prettier-ignore
        ...[0, 1].flatMap((k) => [
          { b: probe['knetet' + k] - 0.5, d: OST + 0.4, prop: 'gefaess' },
          { h: 4, min: 4, d: OST + 0.4, clip: 'Pour', prop: 'gefaess', n: 'giesst' + k },
        ]),
        { b: probe.knetet1 + 7, d: OST + 0.4 },
        { h: 1, d: OST + 0.4, clip: 'Work', prop: undefined, n: 'weg' },
        { w: [[tx - 1.3, ty - 1.35]], v: 1.6 },
        ...baeckt(0),
        { w: [[47, -12.6]] },
        { h: 8, d: OST },
        { w: [STUBE, [43, -9]] },
      ],
      probe.misst - 24,
    );
    const p2 = planen(STUBE, [...baecker, ...baeckt(1, helfer.zeit.holt0 + 6), { h: 9, d: OST }, { w: [STUBE, [43, -9]] }], a + 3.2); // prettier-ignore
    const leute = [
      planen(
        STUBE,
        [
          ...erst(0),
          { h: 2, d: OST },
          { w: [[mx - 3.2, my - 2], [qx - 1.7, qy - 1.8]] }, // prettier-ignore
          { b: mahlt, d: OST - 0.8 },
          { b: siebt - 10, d: OST + 0.8, clip: 'Work', n: 'mahlt' },
          { b: misst - 8, d: OST },
          { w: [[qx - 2, -34.2], ...REIN, STUBE] },
        ],
        a,
      ),
      planen(
        STUBE,
        [
          ...erst(1),
          { h: 2, d: WEST },
          { w: [[mx + 2.4, -34.6], [sx, -34.4], [sx, sy - 2]] }, // prettier-ignore
          { b: siebt, d: SUED },
          { b: misst - 7, d: SUED, clip: 'Work', n: 'siebt' },
          { b: misst + 10, d: SUED },
          { w: [[sx, -34.4], ...REIN, STUBE] },
        ],
        a + 1.6,
      ),
      p2,
      helfer,
    ];
    return { a, leute, reibt, sammelt, worfelt, mahlt, siebt, misst, bis: p2.ende };
  });
}
const schild = (id, text, [x, y], z, gruppe = 'altar') => m.label('schawuot' + id, text, x, y, z, 'mikdash', gruppe);
function kornkorb(x, y, z, voll) {
  m.cylinder(x, y, z, 0.46, 0.6, '#b08a52', 16, 0.6);
  m.cylinder(x, y, z + 0.56, 0.64, 0.07, '#9a7541', 16, 0.64);
  m.cylinder(x, y, z + 0.631, 0.55, 0.004, voll ? '#d6a95a' : '#5b452b', 16, 0.55);
  if (voll) m.ellipsoid(x, y, z + 0.6, 0.5, 0.5, 0.16, '#d6a95a', 14, 5, KALK);
}
export function backeBrote({ a }) {
  const P = backplan(a);
  if (T < a || T > P.bis + 1800) return;
  const { leute, reibt, sammelt, worfelt, mahlt, siebt, misst } = P,
    { matte, muehle, sieb, trog } = BACKPLATZ,
    z0 = leute[2].zeit,
    z3 = leute[3].zeit,
    zeit = (n, k) => (k ? z0 : z3)[n + k];
  leute.forEach((p, i) => {
    const q = male(BAECKER + i, stelle(p, T));
    for (const k of [0, 1])
      if (i === (k ? 2 : 3)) {
        if (T > zeit('nimmt', k) + 0.8 && T < zeit('schiebt', k) + 1.2) traegtBrot(BAECKER + i, q, { teig: 1 });
        if (T > zeit('holt', k) + 1.4 && T < zeit('legt', k) + 1) traegtBrot(BAECKER + i, q);
      }
  });
  const [mx, my] = matte,
    [qx, qy] = muehle,
    [sx, sy] = sieb,
    [tx, ty] = trog,
    fort = z0.legt1; // dann räumt man draußen auf

  if (T < fort) {
    m.box(mx - 1.7, my - 1.3, CHEL, 3.4, 2.6, 0.05, '#c8b07a', HOLZ);
    const liegt = max(...[0, 1, 2].map((i) => leute[i].zeit.schuettet)) + 1;
    if (T > leute[0].zeit.schuettet + 1 && T < z0.fasst + 1.2) {
      const n = [0, 1, 2].filter((i) => T > leute[i].zeit.schuettet + 1).length;
      koerner(floor(n * 46 * (T > liegt ? 1 : 0.8)), 1.35, 0.95, mx, my, CHEL + 0.07, '#d6a95a');
    }
    [0, 1, 2].forEach((i) => {
      if (T > leute[i].zeit.schuettet + 1.6 && !(i === 2 && T > z0.fasst)) kornkorb(mx + [-2.9, 2.9, 1.2][i], my + [1.1, 1.1, -2.3][i], CHEL, 0); // prettier-ignore
    });
    if (T > reibt && T < sammelt) {
      const s = floor((T - reibt) / STOSS),
        stoesst = FOLGE[s % FOLGE.length];
      schild(0, stoesst ? 'Stoßen mit der Faust' : 'Reiben mit der Handfläche', matte, CHEL + 4.9, 'moked');
      // die Schalen lösen sich
      for (let i = 0; i < 10; i++) m.ellipsoid(mx + sin(i * 9.1 + s) * 1.2, my + cos(i * 5.3 + s) * 0.8, CHEL + 0.12 + 0.12 * Math.abs(sin(T * 4 + i)), 0.03, 0.02, 0.012, '#efe2b8', 4, 3); // prettier-ignore
    }
    if (T > z0.worfelt && T < worfelt + 11)
      for (let i = 0; i < 36; i++) {
        const u = (((T - z0.worfelt) * 0.6 + i * 0.27) % 1.3) / 1.3,
          leicht = i % 2;
        m.ellipsoid(mx + sin(i * 7.7) * 0.4 + (leicht ? 2.2 * u * u : 0), my - 1.3 + cos(i * 3.1) * 0.35, CHEL + (leicht ? 2.9 + 0.5 * sin(u * 3) - 1.8 * u * u : 2.4 + 2.2 * u - 3 * u * u), 0.026, 0.016, 0.012, leicht ? '#efe2b8' : '#d6a95a', 4, 3); // prettier-ignore
      }
    // Mühle und Siebe wie beim Omer, hier zwölf (Menachot 6:7)
    const dreht = T > mahlt && T < siebt - 10 ? (T - mahlt) * 2.4 : 0;
    zeichneMuehle(qx, qy, CHEL, dreht, T < z0.mehl + 1 ? klemme((T - mahlt) / 20) : 0);
    if (dreht) schild(1, 'Mahlen', muehle, CHEL + 4.4, 'moked');
    const n = zeichneSiebe(sx, sy, CHEL, 12, siebt, T > z0.bringt + 0.8 && T < z0.holtmehl + 0.8);
    if (n >= 0) schild(2, `Sieb ${n + 1} von 12`, sieb, CHEL + 4.9, 'moked');
  }

  // Der Tisch zum Kneten: Trog, Maß, Sauerteig, zwei Bretter
  if (T < fort) {
    m.box(tx - 1.75, ty - 0.6, CHEL + 1.3, 3.5, 1.2, 0.12, '#9a7448', HOLZ);
    for (const s of [-1.6, 1.4]) m.box(tx + s, ty - 0.45, CHEL, 0.2, 0.9, 1.3, '#85613a', HOLZ);
    const o = CHEL + 1.42;
    m.box(tx - 0.62, ty - 0.42, o, 1.24, 0.84, 0.06, '#7d5a34', HOLZ);
    for (const s of [-0.42, 0.36]) m.box(tx - 0.62, ty + s, o, 1.24, 0.06, 0.24, '#8a653b', HOLZ);
    for (const s of [-0.62, 0.56]) m.box(tx + s, ty - 0.42, o, 0.06, 0.84, 0.24, '#8a653b', HOLZ);
    // das Isaron und der Sauerteig »von anderswo«
    m.cylinder(tx + 1.35, ty + 0.22, o, 0.2, 0.3, F.bronze, 14, 0.2);
    if (T < z0.sauer1 + 3) m.ellipsoid(tx + 0.92, ty + 0.3, o + 0.07, T < z0.sauer0 + 3 ? 0.15 : 0.11, 0.12, 0.08, '#d9c594', 10, 5, KALK); // prettier-ignore
    if (T > z0.misst + 3 && T < z0.sauer1 + 3) m.cylinder(tx + 1.35, ty + 0.22, o + 0.3, 0.185, 0.02, '#f3e8c8', 14, 0.185, KALK); // prettier-ignore
    for (const k of [0, 1]) {
      const sauer = z0['sauer' + k],
        knetet = z0['knetet' + k],
        formt = z0['formt' + k],
        ab = zeit('nimmt', k) + 0.8,
        [bx, by] = [tx - 1.25, ty];
      if (T > sauer && T < formt) {
        const u = klemme((T - knetet - 1) / 10),
          s = T > knetet ? 0.05 * sin(T * 5) : 0;
        m.ellipsoid(tx + s, ty, o + 0.16, 0.42 - 0.1 * u + s, 0.3 - 0.02 * u, 0.12 + 0.07 * u, u > 0.4 ? '#ead9b4' : '#f3e8c8', 14, 6, KALK); // prettier-ignore
      }
      if (T > formt && T < ab) {
        const u = weich((T - formt) / 8),
          [x, y] = k ? [tx, ty] : T < z0.sauer1 ? [tx, ty] : [bx, by];
        if (u < 0.8)
          m.ellipsoid(x, y, o + 0.2, 0.34 + 0.2 * u, 0.28 + 0.03 * u, 0.17 - 0.08 * u, '#ead9b4', 14, 6, KALK);
        else zweibrot(m, x, y, o + (x === tx ? 0.24 : 0.02), 0, { teig: 1 });
      }
      if (T > sauer && T < knetet)
        schild(3, 'Sauerteig ins Isaron, dann mit Mehl aufgefüllt', trog, CHEL + 4.8, 'moked');
      if (T > knetet && T < formt) schild(3, k ? 'Das zweite Brot wird geknetet' : 'Das erste Brot wird geknetet', trog, CHEL + 4.8, 'moked'); // prettier-ignore
      if (T > formt && T < formt + 9) schild(3, 'Geformt: vier Hörner, vier Finger', trog, CHEL + 4.8, 'moked');
    }
  }
  // Im Ofen und auf dem Regal
  if (T > misst && T < z0.holt1 + 60) m.fuege('flammen', { x: 49.5, y: -6.7, z: Z + 0.75, breite: 0.6, hoehe: 0.45, licht: 0.5 }); // prettier-ignore
  for (const k of [0, 1]) {
    if (T > zeit('schiebt', k) + 1.2 && T < zeit('holt', k) + 1.4) zweibrot(m, 48.7, -6.7, Z + 0.95, OST, { teig: T < zeit('baeckt', k) + 10 ? 1 : 0 }); // prettier-ignore
    if (T > zeit('legt', k) + 1) zweibrot(m, 50.35, -12.3 + k * 1.3, Z + 2.36, OST);
    if (T > zeit('baeckt', k) && T < zeit('holt', k)) schild(4, k ? 'Dann das zweite' : 'Erst das eine', VOR_OFEN, Z + 4.4, 'moked'); // prettier-ignore
  }
}

// ---------- Die zwei Brote und die zwei Lämmer ----------
export const SCHWINGT = [170, 72.2], // im Osten des Mizbeach, Gesicht nach Westen
  BROTTISCH = [169.9, 76.6];
const LAMM = (i) => [168.45, SCHWINGT[1] + (i ? 0.4 : -0.4)],
  RINGE = [[155.9, 37.5], [146.7, 37.5]], // prettier-ignore
  NR = 12, // hinter den elf Tieren zu den Broten
  NORDWEG = [[43.5, -9], [38, -7], [35, 6], [57, 8], [112, 8], [126.5, 16], [126.5, 27.6], [168, 27.6], [170.8, 31]]; // prettier-ignore
/** Wie weit und wie hoch die Hände in der Tenufa sind: [Anteil, Ellen nach vorn, Ellen hinauf] (werkzeuge/figuren.mjs) */
const GANG = [[0, 0, 0], [0.1, 0, 0.04], [0.23, 0.5, 0.08], [0.36, -0.08, 0.04], [0.48, 0, 0.04], [0.63, 0.08, 0.78], [0.8, 0.08, -0.27], [1, 0, 0]]; // prettier-ignore
export function haende(u) {
  const i = GANG.findIndex(([t]) => t >= u),
    [b, bv, bh] = GANG[max(1, i)],
    [a, av, ah] = GANG[max(1, i) - 1],
    s = weich((u - a) / (b - a));
  return [av + (bv - av) * s, ah + (bh - ah) * s];
}
export function brotplan(a) {
  return behalte(['schtehalechem', a].join(), () => {
    const [sx, sy] = SCHWINGT,
      [tx, ty] = BROTTISCH,
      da = a + 82,
      greift = da + 4,
      schwingt = greift + 3,
      ab = schwingt + 16 + 2.4, // die Lämmer stehen wieder
      weg = ([rx]) => [[168.5, 69], [168.5, 40.6], [rx + 2.6, 40.6], [rx + 2.6, 35.4]]; // prettier-ignore
    const bringer = [0, 1].map((k) => {
      const y = k ? sy + 2 : sy - 2;
      return planen(
        STUBE,
        [
          { h: 1.6, min: 1.6, d: OST, clip: 'Work', n: 'nimmt' },
          { w: [...NORDWEG, [171.4, 66], ...(k ? [[171.6, 75]] : []), [168.3, y]], gang: 'Carry', v: 3 }, // prettier-ignore
          { b: da, d: k ? NORD : SUED, clip: 'CarryIdle' },
          { h: 2.4, min: 2.4, d: k ? NORD : SUED, clip: 'Work', n: 'legt' },
          { b: ab, d: k ? NORD : SUED, clip: 'Hold' },
          { h: 1.6, min: 1.6, d: k ? NORD : SUED, clip: 'Work', n: 'hebt' },
          { w: k ? [[168.4, ty + 0.3]] : [[166.8, 72.2], [166.9, ty - 0.6], [168.4, ty - 0.4]], gang: 'Carry', v: 1.8 }, // prettier-ignore
          { h: 1.6, min: 1.4, d: OST, clip: 'Work', n: 'stellt' },
          { w: [[168.2, 120], VOR_KAMMER, KAMMER] },
        ],
        a - 2 + k * 1.6,
      );
    });
    const los = ab + 4,
      tiere = [];
    for (const i of [0, 1]) {
      const y = LAMM(i)[1],
        ring = RINGE[i],
        dauer = laenge([LAMM(i), ...weg(ring), [ring[0] + 0.3, ring[1] - 1.7]]) / 2.3;
      tiere.push(
        tierdienst(NR + i, 'schelamim', {
          ring,
          haken: HAKEN(i ? 3 : 5),
          da: los + i * 9 + 17 + dauer,
          basis: OMERLAMM,
          dauer: 44,
          von: {
            ort: LAMM(i),
            weg: weg(ring),
            ab: a + i * 3,
            vorher: [
              { w: [[80, 7], [118, 8], [126.4, 16], [126.4, 28.4], [168, 28.4], [169.6, 32], [169.6, 67.6], [166.4, y + (i ? 1.5 : -1.5)]], v: 2.45 }, // prettier-ignore
              { b: greift, d: i ? OST + 0.5 : OST - 0.5 },
              { b: ab, d: i ? OST + 0.5 : OST - 0.5, clip: 'Hold' },
            ],
          },
        }),
      );
    }
    const zerlegt = max(...tiere.map((t) => t.bis));
    const holt = (i, props, extra) => {
      const [x] = tischplatz(i ? 3 : 5);
      return [
        { w: [VOR_KAMMER, [169, 124], [169, 27.6], [x + extra, 26.2]] }, // prettier-ignore
        { b: tiere[i].bis + 4, d: NORD },
        { h: 1.6, min: 1.4, d: NORD, clip: 'Work', n: 'nimmt', prop: undefined },
      ];
    };
    const brust = [0, 1].map((i) =>
      planen(
        KAMMER,
        [
          ...holt(i, 'glied_brust', -1),
          { w: [[166, 28.4], [170.8, 31], [171.4, 70], [168.4, 74.4], [168.2, ty + (i ? 0.7 : -0.7)]], prop: 'glied_brust' }, // prettier-ignore
          { h: 1.6, min: 1.4, d: OST, clip: 'Work', prop: undefined, n: 'legt' },
          { w: [[168.2, 120], VOR_KAMMER, KAMMER] },
        ],
        tiere[i].bis - 48,
      ),
    );
    const beide = max(...brust.map((p) => p.zeit.legt)) + 4;
    const kohen = planen(
      KAMMER,
      [
        { w: [VOR_KAMMER, [171.2, 122], [171.4, sy + 0.6], SCHWINGT] },
        { b: greift, d: WEST },
        { b: schwingt, d: WEST, clip: 'Work', n: 'greift' },
        { h: 16, min: 16, d: WEST, clip: 'Tenufa', einmal: 8, mal: 2, n: 'tenufa' },
        { h: 2.4, min: 2.4, d: WEST, clip: 'Work', n: 'setztab' },
        { b: los + 14, d: WEST },
        { w: [[171.5, 74.6], [171.3, ty]], v: 1.8 }, // prettier-ignore
        { b: beide, d: WEST },
        { h: 2, min: 2, d: WEST, clip: 'Work', n: 'nimmt' },
        { w: [[171.5, 74.4], [171.3, sy]], gang: 'Carry', v: 1.4 }, // prettier-ignore
        { h: 1, min: 1, d: WEST, clip: 'CarryIdle' },
        { h: 16, min: 16, d: WEST, clip: 'Tenufa', einmal: 8, mal: 2, n: 'tenufa2' },
        { w: [[171.5, 74.4], [171.3, ty]], gang: 'Carry', v: 1.4 }, // prettier-ignore
        { h: 2, min: 2, d: WEST, clip: 'Work', n: 'stellt' },
        { h: 26, min: 26, d: WEST },
        { h: 92, min: 92, d: WEST, clip: 'Work', n: 'teilt' },
        { w: [[171.4, 122], VOR_KAMMER, KAMMER] },
      ],
      a + 14,
    );
    const { stellt, teilt } = kohen.zeit;
    const emurim = [0, 1].map((i) =>
      planen(
        KAMMER,
        [
          ...holt(i, 'basach', 0.4),
          { w: [[166, 28.4], [170.8, 31], [170.8, 124], [160, 126.4], ...HINAUF, [152.6, 88 - i], [151.9, 77.6 - i * 3]], prop: 'basach' }, // prettier-ignore
          { b: stellt + 3 + i * 3, d: OST },
          { h: 1.7, min: 1.5, d: OST, ...WURF, n: 'wirft' },
          { h: 2, d: OST, prop: undefined },
          { w: [[147, 90.4], ...HINAB, ...HEIM] },
        ],
        tiere[i].bis - 46.5,
      ),
    );
    const fleisch = [0, 1].map((i) =>
      planen(
        KAMMER,
        [
          ...holt(i, 'glied_huefte', 1.7),
          { w: [[166, 29.4], [170.8, 31], [170.8, 124], VOR_KAMMER, KAMMER], prop: 'glied_huefte' }, // prettier-ignore
        ],
        tiere[i].bis - 45,
      ),
    );
    const gadol = planen(
      KAMMER,
      [
        { w: [VOR_KAMMER, [168.6, 122], [168.3, ty + 0.2]] }, // prettier-ignore
        { b: stellt + 8, d: OST },
        { h: 1.8, min: 1.8, d: OST, clip: 'Work', n: 'nimmt' },
        { w: [[168.3, 120], VOR_KAMMER, KAMMER], gang: 'Carry', v: 2.4 }, // prettier-ignore
      ],
      stellt - 26,
    );
    const mischmar = Array.from({ length: 24 }, (_, i) =>
      planen(
        KAMMER,
        [
          { w: [VOR_KAMMER, [170.2, 122], [170, ty + 1.7 + 0.9]] },
          { b: teilt + 2 + i * 3.6, d: NORD },
          { w: [[169.9, ty + 1.45]], v: 1.4 },
          { h: 1.7, min: 1.5, d: NORD, clip: 'Work', n: 'nimmt' },
          { w: [[168.3, ty + 2.4], [167.8, 120], VOR_KAMMER, KAMMER], gang: 'Carry' }, // prettier-ignore
        ],
        teilt - 20 + i * 3.6,
      ),
    );
    return { a, da, greift, schwingt, ab, bringer, tiere, zerlegt, brust, kohen, emurim, fleisch, gadol, mischmar, teilt, bis: mischmar.at(-1).ende }; // prettier-ignore
  });
}
export const BROTE_DAUER = () => brotplan(0).bis;
export function schteHaLechem({ a }) {
  const P = brotplan(a);
  if (T < a - 2 || T > P.bis + 60) return;
  const { bringer, tiere, brust, kohen, emurim, fleisch, gadol, mischmar, schwingt, ab, teilt } = P,
    K0 = kohen.zeit,
    [sx, sy] = SCHWINGT,
    [tx, ty] = BROTTISCH,
    beide = K0.nimmt + 1.2, // dann liegt alles auf seinen Händen
    wieder = K0.stellt + 1.2;

  // Die Lämmer, bis sie zu den Ringen gehen: geführt, dann mit den Händen des Kohen gehoben und geschwungen
  const u = T > schwingt && T < schwingt + 16 ? ((T - schwingt) / 8) % 1 : 0,
    [vor, hoch] = haende(u),
    hub = weich((T - schwingt + 2.4) / 2.2) * (1 - weich((T - schwingt - 16) / 2)),
    auf = hub * (0.98 + hoch);
  tiere.forEach((t, i) => {
    if (T < t.los) {
      const [x, y] = LAMM(i),
        p = stelle(planen(KORBANTOR, [{ w: [[80, 7], [118, 8], [126.4, 16], [126.4, 28], [167.6, 28], [170, 32], [170.6, 70], [x, y]], v: 2.4 }, { b: t.los + 1, d: WEST }], a + 1.4 + i * 3), T); // prettier-ignore
      if (p) w.tier('sheep', 40 + NR + 20 + i, p.x - vor * hub, p.y, p.geht ? p.d : WEST, p.geht && !AUGE.steht, hof(p.x, p.y) + auf, { k: 0.86 }); // prettier-ignore
    }
    const { nimmt } = brust[i].zeit;
    zeigeTierdienst(t, (k) => (k < 2 ? nimmt : k === 2 ? emurim[i].zeit.nimmt : fleisch[i].zeit.nimmt) + 1, true);
  });

  const q = bringer.map((p, k) => male(BROTE + 1 + k, stelle(p, T)));
  male(BROTE, stelle(kohen, T));
  brust.forEach((p, i) => male(BROTE + 3 + i, stelle(p, T)));
  emurim.forEach((p, i) => male(BROTE + 5 + i, stelle(p, T)));
  fleisch.forEach((p, i) => male(BROTE + 7 + i, stelle(p, T)));
  const kg = male(BROTE + 9, stelle(gadol, T), { role: 'gadol' });
  mischmar.forEach((p, i) => {
    const s = male(MISCHMAR + i, stelle(p, T));
    if (s && T > p.zeit.nimmt + 1.2) m.ellipsoid(s.x + sin(s.d) * 0.6, s.y + cos(s.d) * 0.6, hoeheVon(s) + 2.16, 0.1, 0.09, 0.06, '#e2b878', 8, 5, KALK); // prettier-ignore
  });

  // Der Tisch
  if (T > a + 40) {
    for (const s of [-0.75, 0.55]) m.box(tx - 0.5, ty + s, Z, 1, 0.2, 1.5, F.marmor, MARMOR);
    m.box(tx - 0.75, ty - 1.15, Z + 1.5, 1.5, 2.3, 0.13, F.marmor, MARMOR);
  }
  const o = Z + 1.64;
  // Auf seinen Händen: die Brote, daneben Brust und Schenkel (Rambam 8:11)
  const lade = (x, y, z) => {
    m.box(x - 0.55, y - 1.02, z - 0.06, 1.1, 2.04, 0.06, F.gold, MARMOR);
    for (const k of [0, 1]) {
      zweibrot(m, x - 0.02, y + (k ? 0.36 : -0.36), z, SUED, { k: 0.86 });
      for (const j of [0, 1]) glied(m, j ? 'glied_brust' : 'glied_beine', x + (j ? 0.25 : -0.25), y + (k ? 0.84 : -0.84), z, 0.5, false); // prettier-ignore
    }
  };
  for (const k of [0, 1]) {
    const { nimmt, legt, hebt, stellt } = bringer[k].zeit;
    if (T < nimmt + 0.9)
      zweibrot(m, 50.35, -12.3 + k * 1.3, Z + 2.36, OST); // noch auf dem Regal
    else if (T < legt + 1.3) traegtBrot(BROTE + 1 + k, q[k]);
    else if (T < hebt + 0.9)
      zweibrot(m, 168.45 + (k ? 0.42 : -0.36) - vor * hub, sy, hof(168.45, sy) + 1.25 + auf, WEST); // über beiden Rücken
    else if (T < stellt + 0.9) traegtBrot(BROTE + 1 + k, q[k]);
    else if (T < beide) zweibrot(m, tx, ty + (k ? 0.36 : -0.36), o, SUED);
    else if (T > wieder && (k ? T < gadol.zeit.nimmt + 1 : T < teilt + 90)) {
      const gegeben = mischmar.filter((p) => T > p.zeit.nimmt + 1.2).length;
      zweibrot(m, tx, ty + (k ? 0.36 : -0.36), o, SUED, { ganz: k ? 1 : 1 - gegeben / 24 });
    }
  }
  if (T > gadol.zeit.nimmt + 1) traegtBrot(BROTE + 9, kg);
  brust.forEach((p, i) => {
    if (T > p.zeit.legt + 0.9 && (T < beide || T > wieder) && T < teilt + 30)
      for (const j of [0, 1]) glied(m, j ? 'glied_brust' : 'glied_beine', tx + (j ? 0.25 : -0.25), ty + (i ? 0.9 : -0.9), o, 0.5, false); // prettier-ignore
  });
  if (T > beide && T < wieder) {
    const s = stelle(kohen, T);
    if (s) {
      const v = s.s.n === 'tenufa2' ? haende((s.vor / 8) % 1) : [0, 0],
        weit = 1.05 + v[0];
      lade(s.x + sin(s.d) * weit, s.y + cos(s.d) * weit, hoeheVon(s) + 2.1 + v[1]);
    }
  }
  if (T > schwingt && T < schwingt + 16)
    schild(5, u < 0.48 ? 'Hin und zurück' : 'Hinauf und hinab', [168, sy], Z + 6.2);
  if (T > K0.tenufa2 && T < K0.tenufa2 + 16) schild(5, 'Brust und Schenkel neben den Broten', [168.6, sy], Z + 5.6);
  if (T > K0.stellt + 6 && T < gadol.zeit.nimmt + 6) schild(6, 'Ein Brot nimmt der Kohen Gadol', BROTTISCH, Z + 5.4);
  if (T > teilt && T < teilt + 90) schild(6, 'Das andere teilen alle vierundzwanzig Mischmarot', BROTTISCH, Z + 5.4);
}

// ---------- Die Bikkurim ----------
const PILGER = 12,
  VON = [190, 470], // die Straße von Süden herauf
  TAKT = 42, // zwei zugleich, danach die nächsten
  FRAU = [7, 10],
  GOLD = [0, 5]; // »die Reichen in Körben aus Silber und Gold, die Armen in Körben aus geschälten Weiden« (3:8)
export const LESEPLATZ = [[170.2, 84.4], [170.2, 90.8]], // prettier-ignore
  ABSTELLEN = (i) => [134.2 + (i % 6) * 1.05, 93.4 + (i > 5 ? 0.95 : 0)];
const HERAUF = (q) => [[190 + q, 415], [190 + q, 391], [188.4 + q, 376]], // prettier-ignore
  AUF_DEN_BERG = (q) => [[188.4 + q, 362], [190 + q, 350], [366 + q, 340 + q], [366 + q, M + q], [344, M + q], [329, M + q], [240, M + q], [206, M + q], [189, M + q], [184, M + q]]; // prettier-ignore
export function zugplan(a) {
  return behalte(['bikkurim', a].join(), () => {
    const warte = (i) => [179.2 + (i % 2) * 2.2, 74 + floor(i / 2) * 2.5],
      hin = (i) => {
        const q = i % 2 ? 1.2 : -1.2,
          korb = GOLD.includes(i) ? 'korb_gold' : 'korb',
          schulter = GOLD.includes(i) ? 'korb_schulter_gold' : 'korb_schulter';
        return [
          { w: HERAUF(q), v: 2.6, prop: korb },
          { w: [AUF_DEN_BERG(q)[0]], v: 1.6, prop: korb },
          // »Auf dem Har HaBajit nimmt auch der König Agrippas den Korb auf die Schulter«
          { w: [...AUF_DEN_BERG(q).slice(1), warte(i)], v: 2.6, prop: schulter, gang: 'CarryShoulder', n: 'schultert' }, // prettier-ignore
        ];
      },
      start = (i) => a + 8 + floor(i / 2) * 1.9,
      da = planen(VON, hin(1), start(1)).ende + 7;
    const leute = Array.from({ length: PILGER }, (_, i) => {
      const [x, y] = LESEPLATZ[i % 2],
        frau = FRAU.includes(i),
        [ax, ay] = ABSTELLEN(i),
        korb = GOLD.includes(i) ? 'korb_gold' : 'korb',
        t0 = da + floor(i / 2) * TAKT;
      return planen(
        VON,
        [
          ...hin(i),
          { b: t0 - 9, d: WEST, clip: 'ShoulderIdle' },
          { w: [[180, 92.4], [176, 92.8], [172, y + 0.6], [x, y]], v: 2.4, gang: 'CarryShoulder' }, // prettier-ignore
          ...(frau
            ? [
                { h: 3, min: 3, d: WEST, clip: 'ShoulderIdle' },
                { h: 2, min: 2, d: WEST, clip: 'Work', prop: korb, n: 'gibt' },
                { h: 12, min: 12, d: WEST, prop: undefined },
                { w: [[171.4, 100], [171, 122], [160, 126.4], [131.6, 125.6], [118, 129], [80, 129], [80, 139.5]] }, // prettier-ignore
              ]
            : [
                { h: 8, min: 8, d: WEST, clip: 'ShoulderIdle', n: 'bekennt' },
                { h: 2, min: 2, d: WEST, clip: 'Work', prop: korb, n: 'senkt' },
                { h: 8, min: 8, d: WEST, clip: 'Tenufa', einmal: 8, prop: korb, n: 'tenufa' },
                { h: 14, min: 14, d: WEST, clip: 'CarryIdle', prop: korb, n: 'liest' },
                { w: [[171.2, 100], [171, 122], [160, 126.4], [133.2, 125], [133.2, 101], [ax, ay + 1.5]], prop: korb }, // prettier-ignore
                { h: 1.8, min: 1.6, d: NORD, clip: 'Work', prop: undefined, n: 'stellt' },
                { w: [[ax, ay + 3.4 + (i % 2)]], v: 1.6, blick: NORD },
                { h: 5.5, min: 5.5, d: WEST, clip: 'Prostrate', einmal: 5, n: 'nieder' },
                { h: 1, d: WEST },
                { w: [[133, 101], [132, 125.6], [118, 129], [80, 129], [80, 139.5]] }, // prettier-ignore
              ]),
        ],
        start(i),
      );
    });
    const kohanim = leute.map((p, i) => {
      const [x, y] = LESEPLATZ[i % 2],
        frau = FRAU.includes(i),
        [ax, ay] = ABSTELLEN(i),
        z = p.zeit;
      return planen(
        KAMMER,
        [
          { w: [VOR_KAMMER, [168.4, 122], [168.2, y + 1], [x - 1.75, y]] },
          ...(frau
            ? [
                { b: z.gibt, d: OST },
                { h: 2, min: 2, d: OST, clip: 'Work', n: 'empfaengt' },
                { h: 8, min: 8, d: WEST, clip: 'Tenufa', einmal: 8, prop: 'korb', n: 'tenufa' },
                { w: [[168.2, 122], [160, 126.4], [133.2, 125], [133.2, 101], [ax, ay + 1.5]], prop: 'korb' }, // prettier-ignore
                { h: 1.8, min: 1.6, d: NORD, clip: 'Work', prop: undefined, n: 'stellt' },
                { w: [[133.2, 101], [133.2, 125], ...HEIM] }, // prettier-ignore
              ]
            : [
                { b: z.tenufa, d: OST },
                { h: 8, min: 8, d: OST, clip: 'Tenufa', einmal: 8, n: 'tenufa' },
                { b: z.liest + 14, d: OST },
                { w: [[168.2, 122], VOR_KAMMER, KAMMER] }, // prettier-ignore
              ]),
        ],
        z.gibt ? z.gibt - 26 : z.bekennt - 22,
      );
    });
    const gestellt = leute.map((p, i) => (p.zeit.stellt ?? kohanim[i].zeit.stellt) + 1),
      alle = max(...gestellt),
      abhol = Array.from({ length: PILGER }, (_, i) => {
        const [ax, ay] = ABSTELLEN(i);
        return planen(
          KAMMER,
          [
            { w: [VOR_KAMMER, [148, 128], [133.2, 125], [133.2, 101], [ax, ay + 1.4]] },
            { h: 1.6, min: 1.4, d: NORD, clip: 'Work', n: 'nimmt' },
            { w: [[133.2, 101], [133.2, 125], ...HEIM], prop: GOLD.includes(i) ? 'korb_gold' : 'korb' },
          ],
          alle + 16 + i * 2.4,
        );
      });
    // Der Ochse zuerst; der Soreg hat nur im Osten ein Tor, von dort geht es durch den Chel zum Tor der Erstlinge.
    const CHEL_WEG = [[343, M + 3], [343, 162.5], [80, 162.5], [80, 150], [80, 139.5]], // prettier-ignore
      ochsenweg = (q) => [...HERAUF(q), ...AUF_DEN_BERG(q).slice(0, 4), ...CHEL_WEG],
      ochse = planen(VON, [{ w: ochsenweg(0), v: 2.6 }], a),
      treiber = planen(VON, [{ w: ochsenweg(1.9), v: 2.6 }], a - 0.3);
    const floeten = [-1.3, 1.3].map((q, i) =>
      planen(
        VON,
        [
          { w: HERAUF(q), v: 2.6, prop: 'chalil', gang: 'FluteWalk', n: 'spielt' },
          { w: [[188.4 + q, 366]], v: 2.6, prop: 'chalil', gang: 'FluteWalk' },
          { w: AUF_DEN_BERG(q), v: 2.6, prop: 'chalil', gang: 'Walk', n: 'schweigt' },
          { w: [[180.6, 60 - i * 2]] },
          { b: alle + 20, d: WEST },
          {
            w: [
              [184, M],
              [206, M],
              [240, M],
              [329, M],
              [344, M],
            ],
          },
        ],
        a + 3.6 + i * 0.3,
      ),
    );
    const lied = { blasen: da - 6, los: da - 6, singen: da - 4, teile: [[da - 4, alle - 40]], ende: alle - 30 };
    return { a, da, leute, kohanim, abhol, ochse, treiber, floeten, gestellt, alle, lied, amTor: planen(VON, hin(0), start(0)).zeit.schultert, bis: max(abhol.at(-1).ende, floeten[1].ende) }; // prettier-ignore
  });
}
/** Wann der Ochse am Tor der Erstlinge ist, wann im Hof gesungen wird und wann alles vorbei ist */
export function bikkurimzeiten(a) {
  const { ochse, lied, alle, bis, da } = zugplan(a);
  return { ochse: ochse.ende, lied, alle, bis, da };
}
/** Korb mit den sieben Arten, von unten: Gerste, Weizen, Oliven, Datteln, Granatäpfel, oben Feigen, außen Trauben (Rambam 3:7) */
export function fruchtkorb(x, y, z, gold, netz = m) {
  const [wand, rand] = gold ? ['#d4a83a', '#e8c763'] : ['#d9c49a', '#c3a873'];
  netz.cylinder(x, y, z, 0.3, 0.42, wand, 16, 0.42);
  netz.cylinder(x, y, z + 0.4, 0.45, 0.05, rand, 16, 0.45);
  netz.cylinder(x, y, z + 0.451, 0.4, 0.004, '#8b6b2e', 16, 0.4);
  for (let i = 0; i < 7; i++) netz.ellipsoid(x + cos(i * 0.9) * 0.27, y + sin(i * 0.9) * 0.27, z + 0.49, 0.09, 0.09, 0.085, i % 2 ? '#a8322c' : '#b8482f', 8, 6); // prettier-ignore
  for (let i = 0; i < 6; i++) netz.ellipsoid(x + cos(i * 1.7) * 0.13, y + sin(i * 1.7) * 0.13, z + 0.6 + 0.03 * (i % 2), 0.075, 0.075, 0.08, '#5a3b57', 8, 6); // prettier-ignore
  for (let k = 0; k < 3; k++)
    for (let i = 0; i < 9; i++) netz.ellipsoid(x + cos(k * 2.1 + (i % 3) * 0.13) * 0.48, y + sin(k * 2.1 + (i % 3) * 0.13) * 0.48, z + 0.42 - floor(i / 3) * 0.08, 0.05, 0.05, 0.05, '#4b2f63', 6, 5); // prettier-ignore
}
const GRUSS = 'Unsere Brüder, Leute dieses Ortes, seid ihr in Frieden gekommen!';
export function bikkurimZug({ a }) {
  const P = zugplan(a);
  if (T < a - 30 || T > P.bis) return P;
  const boden = (p) => (p ? { boden: hof(p.x, p.y) } : {});
  const ox = stelle(P.ochse, T);
  if (ox) w.tier('bikkurim', 880, ox.x, ox.y, ox.d, !AUGE.steht, hof(ox.x, ox.y), { k: 1 });
  const tr = stelle(P.treiber, T);
  male(ZUG + 40, tr, { role: 'visitor', frau: false, ...boden(tr) });
  P.floeten.forEach((p, i) => {
    const q = stelle(p, T);
    male(ZUG + 41 + i, q, { role: 'visitor', frau: false, ...boden(q) });
  });
  P.leute.forEach((p, i) => {
    const q = stelle(p, T),
      o = boden(q);
    male(ZUG + i, q, { role: 'visitor', frau: FRAU.includes(i), ...o });
    // Tauben hingen an den Körben; sie waren Olot (Bikkurim 3:5; Rambam 3:9)
    if (q && i % 4 === 1 && T < (p.zeit.senkt ?? p.zeit.gibt) && ZUG + i !== AUGE.id) {
      const hoch = o.boden + (T > p.zeit.schultert ? 3.05 : 1.75),
        vor = T > p.zeit.schultert ? -0.1 : 0.8;
      for (const s of T > p.zeit.schultert ? [0.95] : [-0.5, 0.5])
        zeichneTaube(m, q.x + sin(q.d) * vor - cos(q.d) * s, q.y + cos(q.d) * vor + sin(q.d) * s, hoch, q.d, 'tor', 0.62); // prettier-ignore
    }
    if (T > P.gestellt[i] && T < P.abhol[i].zeit.nimmt + 0.8) fruchtkorb(...ABSTELLEN(i), Z, GOLD.includes(i));
  });
  P.kohanim.forEach((p, i) => male(ZUG + 20 + i, stelle(p, T)));
  P.abhol.forEach((p, i) => male(ZUG + 80 + i, stelle(p, T)));
  // Am Tor: Vorsteher und Schatzmeister kommen ihnen entgegen, die Handwerker sind aufgestanden (3:3)
  const vorbei = P.leute[PILGER - 1].zeit.schultert + 14;
  if (T < vorbei + 60) {
    for (let i = 0; i < 9; i++) {
      const vornehm = i < 3,
        [x, y] = vornehm ? [195.4 + i * 1.7, 349 + (i % 2) * 1.6] : [179 + ((i - 3) % 3) * 2, 343 + floor((i - 3) / 3) * 2.4], // prettier-ignore
        heim = [112 + (i % 3) * 1.1, 389], // durch das westliche Chulda-Tor aus der Stadt
        p = planen(
          heim,
          [{ w: [[heim[0], 360], [x, y]] }, { b: vorbei + i * 0.8, d: vornehm ? -2.4 : OST - 0.5, n: 'gruesst' }, { w: [[heim[0], 360], heim] }], // prettier-ignore
          a - 29 + i,
        ),
        q = stelle(p, T);
      if (q?.s.n === 'gruesst' && T > P.a + 34 && (floor(T / 3) + i) % 3 === 0) q.s = { ...q.s, clip: vornehm ? 'Bless' : 'Wave' }; // prettier-ignore
      male(ZUG + 50 + i, q, { role: vornehm ? 'judge' : 'worker', frau: false });
    }
    if (T > P.a + 36 && T < vorbei) schild(7, GRUSS, [184, 344], 9.9 + 5.4, 'chulda');
  }
  if (T > P.a + 4 && T < P.floeten[0].zeit.schweigt) schild(8, 'Die Flöte spielt vor ihnen her', [190, 430], hof(190, 425) + 8, 'chulda'); // prettier-ignore
  // Der Vorleser: »Man richtete ein, dass man jedem vorliest« (3:7)
  const vorleser = planen(
      KAMMER,
      [
        { w: [VOR_KAMMER, [171.6, 122], [171.9, 87.6]], prop: 'rolle' },
        { b: P.alle - 30, d: WEST },
        { w: [[171.6, 122], VOR_KAMMER, KAMMER] },
      ],
      P.da - 40,
    ),
    liest = P.leute.findIndex((p) => p.zeit.bekennt && T > p.zeit.bekennt && T < p.zeit.liest + 14);
  male(ZUG + 45, stelle(vorleser, T), { role: 'scholar' });
  if (liest >= 0) {
    const { senkt, tenufa, liest: ab } = P.leute[liest].zeit,
      text = T < senkt ? '»Ich bekenne heute dem Ewigen, deinem G-tt …«' : T < tenufa ? 'Den Korb am Rand gefasst' : T < ab ? 'Tenufa: die Hand des Kohen darunter' : '»Arami owed awi …«'; // prettier-ignore
    schild(9, text, [169.6, 87.6], Z + 5.6);
  }
  return P;
}

// ---------- Für die schnellen Stufen ----------
export const RUNDEN = {
  backen: () => ({ ab: 18, dauer: backplan(0).bis - 26 }),
  brote: () => ({ ab: 66, dauer: brotplan(0).bis - 70 }),
  zug: () => ({ ab: 8, dauer: zugplan(0).bis - 20 }),
  asara: () => ({ ab: zugplan(0).da - 16, dauer: zugplan(0).alle - zugplan(0).da + 50 }),
};
