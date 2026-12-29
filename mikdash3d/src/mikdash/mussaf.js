// Der Mussaf in wirklicher Zeit: jedes Tier einzeln, vom Niederlegen bis ins Feuer. Bisher für Schabbat, Rosch Chodesch, die
// sieben Tage Pessach, Schawuot, Sukkot und Schemini Azeret; die Zahl der Tiere kommt aus dem Tagesplan (Bamidbar 28:9–29:38),
// damit die übrigen Feste darauf aufbauen können.
//
// Belegt:
// - Reihenfolge: nach dem Tamid; Schabbat vor Rosch Chodesch, das Häufigere zuerst (Sewachim 10:1; Rambam, Temidin 9:2).
// - Das Blut der Chatat vor dem der Ola, die Glieder der Ola vor den Fettteilen der Chatat (Sewachim 10:2). Unter den Olot
//   die Stiere vor den Widdern und die Widder vor den Lämmern, denn zu ihnen gehört mehr Mehl und Wein (Rambam, Temidin 9:9).
// - Schechita im Norden; Ola: zwei Gaben, die vier sind; Chatat: vier Gaben an vier Hörnern (Sewachim 5:3–4). Enthäutet wird
//   erst nach der Gabe des Blutes; ein Stier wird dazu nicht aufgehängt (Rambam, Maasse HaKorbanot 5:18; 6:4–5).
// - Schabbat: Wer am Morgen einen Dienst am Tamid gewonnen hat, tut ihn auch an den beiden Lämmern (Rambam, Temidin 4:9).
//   Ihre Glieder liegen auf der unteren Hälfte der Rampe im Osten (6:3; Schekalim 8:8 nennt Westen). Der Wein kommt erst nach
//   den Schalen mit Lewona (6:11).
// - Rosch Chodesch: Die Glieder liegen oben auf dem Mizbeach, zwischen Horn und Horn, wo die Kohanim gehen, damit alle es
//   erfahren; dort salzt man sie (Rambam, Temidin 6:3; Sukka 55a).
// - Pessach: jeden Tag dieselben Tiere wie an Rosch Chodesch (Rambam, Temidin 7:3); ihre Glieder liegen wie die jedes anderen
//   Mussaf auf der unteren Hälfte der Rampe im Osten (6:3).
// - Schawuot: der Mussaf mit denselben Tieren (Rambam, Temidin 8:1) und danach, für sich, die Opfer zu den zwei Broten: ein
//   Stier, zwei Widder, sieben Lämmer und ein zweiter Bock (Wajikra 23:18–19). »Was wegen des Tages kommt, geht dem voran, was
//   wegen des Brotes kommt« (Temidin 9:9). Die beiden Lämmer der Schelamim stehen in schawuot.js.
// - Rosch HaSchana: ein Stier, ein Widder, sieben Lämmer, ein Bock, »außer der Ola des Monats« (Bamidbar 29:1–6). Fällt er auf
//   einen Schabbat, sind es drei Mussafim: Schabbat, Rosch Chodesch, dann der des Tages (Sewachim 10:1; Temidin 9:1–2). Man bläst
//   für alle zusammen nur neun Töne (Klei HaMikdasch 7:5); darum fließt hier der Wein aller zu einem Lied.
// - Sukkot: dreizehn Stiere am ersten Tag und jeden Tag einer weniger, dazu immer zwei Widder, vierzehn Lämmer und ein Bock
//   (Bamidbar 29:12–34; Rambam, Temidin 10:3–4). Alle vierundzwanzig Mischmarot dienen: je eine an jedem Stier, an jedem Widder
//   und am Bock, die übrigen teilen sich die Lämmer (Sukka 5:6). Darum folgt hier ein Tier dichter auf das andere.
// - Schemini Azeret: ein Stier, ein Widder, sieben Lämmer, ein Bock, ein Mussaf für sich (Temidin 10:5); man lost neu (Sukka 5:6).
// - Für ein Lamm acht, für einen Widder elf, für einen Stier vierundzwanzig (Joma 2:5–7; Rambam, Maasse HaKorbanot 6:10–19).
//   An Rosch Chodesch und an Pessach ergibt das 115, die gerechnet sind, nicht überliefert; der Bock kommt hinzu.
// ANNAHME: dass jede Mischmar an Sukkot einen Ring hat (vierundzwanzig Ringe, vierundzwanzig Wachen; Bilgas Ring ist
// festgemacht, Sukka 5:8); dass die Glieder dann mehrfach übereinander liegen. Tor und Weg der Tiere, welcher Ring und Haken, wer das Tier hält, alle Abstände und das Tempo; dass man mit den
// Gliedern oben im Kreis geht, folgt dem Gang bei der Chatat (Sewachim 5:3; 6:3).
import { HAKEN, WEINORT, amBoden, amRing, blickZu, fell, glied, kleinglied, salz } from './blutdienst.js';
import { weinguss } from './blutlehre.js';
import { TEMPO, hoehe, laenge, planen, stelle } from './handlung.js';
import { blutAnHoernern, hoernergang, hornboden } from './jachid.js';
import { ALTAR } from './masse.js';
import {
  FELL_AB,
  GUSS,
  M_BODEN,
  WURF,
  amHakenZerlegt,
  amRingLiegend,
  behalte,
  blutAmMisbeach,
  blutgang,
  getragen,
  restAmJesod,
  tischplatz,
  zumHaken,
} from './ringdienst.js';
import {
  HEIM,
  HINAB,
  HINAUF,
  KAMMER,
  KORBANTOR,
  MOKED,
  NORD,
  OST,
  SUED,
  T,
  VOR_KAMMER,
  WEST,
  durchMoked,
  floor,
  m,
  male,
  max,
  min,
  zeigeTier,
} from './szene.js';

/** Nummern der Dienenden; tageslauf.js und daten/mussaf.js zählen darauf */
export const TIERE = 6400, // je Tier sechs: +0 schächtet, +1 empfängt, +2 führt und hält, +3 hält
  TRAEGER = 6500, // die mit den Gliedern an Rosch Chodesch und an den Festen
  WERFER = 6600,
  EMURIM = 6626,
  MEHL = 6630,
  WEIN = 6650,
  OMERLAMM = 900, // so viel weiter zählt, wer am Lamm des Omer dient
  ZUM_BROT = OMERLAMM,
  NEUJAHR = OMERLAMM; // ebenso an den Opfern zu den zwei Broten: Beides gibt es nie am selben Tag
/** Nummern eines Plans; an Sukkot sind es so viele, dass sie eigene brauchen */
const NUMMERN = (basis = 0) => ({
  tiere: TIERE + basis,
  traeger: TRAEGER + basis,
  werfer: WERFER + basis,
  emurim: EMURIM + basis,
  mehl: MEHL + basis,
  wein: WEIN + basis,
});
export const SUKKOT = { tiere: 11000, traeger: 11200, werfer: 11600, emurim: 11680, mehl: 11700, wein: 11800 };
const OBEN = M_BODEN + ALTAR.maaracha,
  FEUER = OBEN + 3.1,
  ZURUECK = [[166, 29.4], [170.8, 31], [170.8, 124], VOR_KAMMER, KAMMER], // prettier-ignore
  NACH_NORDEN = [VOR_KAMMER, [169, 124], [169, 27.6]],
  SILBERTISCH = [[133, 121], [137.5, 116.6]], // prettier-ignore
  klemme = (v) => max(0, min(1, v));

/** Wie viele die Glieder tragen und was: Lamm fünf und einer mit den Eingeweiden, Widder 5 + 2, Stier 15 + 3 (Joma 2:6–7) */
const K = 'glied_kopf',
  B = 'glied_beine',
  H = 'glied_huefte',
  R = 'glied_brust',
  S = 'glied_seiten',
  I = 'basach';
export const LAST = {
  keves: [K, B, H, R, S, I],
  ayil: [K, B, H, R, S, I, I],
  par: [K, B, B, H, H, B, B, R, R, R, R, H, H, S, S, I, I, I],
  schelamim: [R, B, I, S, H, K], // Brust und Schenkel zur Tenufa, die Fettteile aufs Feuer; das Übrige essen die Kohanim
};
const ART = { par: 'cattle', ayil: 'ram', keves: 'sheep', seir: 'goat', schelamim: 'sheep' };
/** Alle, die Glieder, Mehl und Wein der Olot bringen: 8 für ein Lamm, 11 für einen Widder, 24 für einen Stier */
export const KOHANIM = { keves: 8, ayil: 11, par: 24 };
/** Mehl und Wein gehen je Tier durch so viele Hände (Joma 2:5–7) */
const NESACHIM = { keves: 1, ayil: 2, par: 3 };
export const nesachimZahl = (tiere) => tiere.reduce((n, t) => n + (NESACHIM[t] ?? 0), 0);

// ---------- Oben zwischen den Hörnern ----------
/**
 * Der Umlauf auf dem Mizbeach: im Osten hinauf, rechts herum an der Ost-, Nord- und Westseite, im Westen hinab. Stelle n von
 * zahl: wo das Glied liegt, wo man steht und wohin man blickt.
 */
const RAND = { o: 162.3, n: 64, w: 136.2 },
  SEITEN = [22, 23, 19.4];
export function randplatz(n, zahl) {
  let s = ((n + 0.5) / zahl) * (SEITEN[0] + SEITEN[1] + SEITEN[2]);
  if (s < SEITEN[0]) return { seite: 'o', steht: [RAND.o, 86.5 - s], liegt: [163, 86.5 - s], d: OST };
  s -= SEITEN[0];
  if (s < SEITEN[1]) return { seite: 'n', steht: [160.5 - s, RAND.n], liegt: [160.5 - s, 62.9], d: NORD };
  s -= SEITEN[1];
  return { seite: 'w', steht: [RAND.w, 64.6 + s], liegt: [135.1, 64.6 + s], d: WEST };
}
const ECKE_NO = [RAND.o, RAND.n],
  ECKE_NW = [RAND.w, RAND.n],
  RUNTER = [[RAND.w, 88.9], [138, 89.7], ...HINAB]; // prettier-ignore
const hinRand = ({ seite, steht }) => [
  [160.5, 89.4],
  [RAND.o, 87.6],
  ...(seite === 'o' ? [] : [ECKE_NO]),
  ...(seite === 'w' ? [ECKE_NW] : []),
  steht,
];
const vonRand = ({ seite }) => [...(seite === 'o' ? [ECKE_NO] : []), ...(seite === 'w' ? [] : [ECKE_NW]), ...RUNTER];
/** Von der Stelle am Rand zum Feuer: Platz und Blick */
function amFeuer({ seite, steht: [x, y] }) {
  if (seite === 'o') return { weg: [[RAND.o, max(71.5, min(78, y))]], d: WEST };
  const fx = seite === 'n' ? max(153.6, min(161, x)) : 153.6;
  return seite === 'n'
    ? { weg: [...(x < 145.5 ? [[145.5, RAND.n]] : []), [fx, 68.6]], d: SUED }
    : { weg: [[RAND.w, 69.2], [145, 69], [fx, 68.6]], d: SUED }; // prettier-ignore
}
const vomFeuer = (von, zu) => [
  ...(zu.seite === 'w'
    ? von.seite === 'o'
      ? [ECKE_NO, ECKE_NW]
      : [[145, 69], [RAND.w, 69.2]] // prettier-ignore
    : zu.seite === 'n' && von.seite === 'o'
      ? [ECKE_NO]
      : zu.seite === 'n' && zu.steht[0] < 145.5
        ? [[145.5, 68.6], [145.5, RAND.n]] // prettier-ignore
        : []),
  zu.steht,
];
/** Rosch Chodesch: rings um den Rand. Wo ein Glied liegt, wie man hinkommt, wieder geht und es zum Feuer bringt */
const OBENAUF = {
  viele: 16, // so viele werfen reihum ins Feuer
  vorher: 34,
  platz: randplatz,
  hin: (ort) => [...HINAUF, ...hinRand(ort)],
  weg: (ort) => [...vonRand(ort), ...HEIM],
  herauf: (ort) => [VOR_KAMMER, ...HINAUF, ...hinRand(ort)],
  feuer: amFeuer,
  naechster: (n, von, zu) => vomFeuer(von, zu),
  ende: ({ seite }) => [...(seite === 'o' ? [ECKE_NO, ECKE_NW] : [[145, 69], [RAND.w, 69.2]]), ...RUNTER, ...HEIM], // prettier-ignore
  boden: () => OBEN + 0.02,
};
// ---------- Auf der unteren Hälfte der Rampe, im Osten ----------
/**
 * Spalten von Osten nach Westen, in jeder von oben nach unten gefüllt; genommen wird umgekehrt. So steht jeder westlich von
 * dem, was er hinlegt oder nimmt, und niemand steigt über etwas. n zählt vom zuletzt Hingelegten.
 */
const ZEILEN = 13,
  SPALTEN = 9;
export function rampenplatz(n, zahl) {
  const k = zahl - 1 - n,
    lagen = Math.ceil(zahl / (ZEILEN * SPALTEN)), // an Sukkot liegt mehr übereinander, als nebeneinander Platz hat
    x = 156.3 - floor(k / (ZEILEN * lagen)) * 1.05,
    y = 107.9 + (k % ZEILEN) * 1.14,
    lage = floor(k / ZEILEN) % lagen;
  return { steht: [x - 1.25, y], liegt: [x, y], d: OST, hoch: lage * 0.3, drauf: lagen - 1 - lage };
}
const AM_FEUER = [[151.3, 73], [151.6, 77], [151.9, 81], [152.3, 84.6]]; // prettier-ignore
export const AUF_DER_RAMPE = {
  viele: 24,
  vorher: 12,
  platz: rampenplatz,
  hin: ({ steht: [x, y] }) => [[x, 124.8], [x, y]], // prettier-ignore
  weg: ({ steht: [x, y] }) => [[x - 1.3, y], [x - 1.3, 125.2], ...HEIM], // prettier-ignore
  herauf: ({ steht: [x, y] }) => [VOR_KAMMER, [160, 127], [x, 124.8], [x, y]],
  feuer: ({ steht: [x] }, n) => ({ weg: [[x, 105.8], [152.8, 101], [152.8, 88], AM_FEUER[n % 4]], d: blickZu(AM_FEUER[n % 4], { x: 157, y: 75 }) }), // prettier-ignore
  naechster: (n, von, { steht: [x, y] }) => [[149, 86], [146.5, 90.4], ...HINAB, [147.4, 127.4], [x, 125], [x, y]], // prettier-ignore
  ende: () => [[149, 86], [146.5, 90.4], ...HINAB, ...HEIM], // prettier-ignore
  boden: ([x, y]) => hoehe(x, y) + 0.02,
};

// ---------- Ein Tier ----------
/**
 * Ein Tier von der Tür bis an die Haken. da = Schechita, bis = zerlegt (auch als Funktion der Zeit, zu der das Blut
 * gegeben ist); chatat = vier Hörner statt zweier Ecken. nr zählt die Tiere des Tages. von = das Tier steht schon im Hof:
 * { ort, weg, vorher }, vorher = was sein Führer bis dahin tut; er beginnt bei von.ab. gassen = rings um die Ringe liegen andere
 * Tiere: Man geht nur in den Gassen dazwischen.
 */
export function tierdienst(
  nr,
  tier,
  { ring, haken, da, dauer, basis = 0, von = null, gassen = false, ids = NUMMERN(basis), gadol = null },
) {
  const art = ART[tier],
    klein = tier !== 'par', // »ein Stier wird enthäutet, ohne ihn aufzuhängen«
    chatat = tier === 'seir',
    [rx, ry] = ring,
    lager = amRing(ring),
    gasse = rx - 2.3, // zwischen zwei Ringen
    tierort = [rx + 0.3, ry - 1.7],
    weg = von?.weg ?? [[80, 7], [118, 8], [126.4, 16], [126.4, 28 + (nr % 2)], [gasse, 28 + (nr % 2)], ...(ry > 40 ? [[gasse, ry - 3.4]] : [])], // prettier-ignore
    start = von?.ort ?? KORBANTOR,
    tierweg = [...weg, tierort],
    los = da - 17 - laenge([start, ...tierweg]) / 2.3,
    id = ids.tiere + nr * 6,
    seite = gassen ? 2.9 : 3.4;
  // An Jom Kippur schächtet, empfängt und sprengt der Kohen Gadol (kippur.js): Einer reicht ihm das Becken, einer schächtet zu Ende.
  const blut = planen(
      KAMMER,
      [
        { w: [VOR_KAMMER, ...SILBERTISCH] },
        { h: 3, min: 1, d: NORD, clip: 'Work' }, // ein Becken vom Silbertisch (Schekalim 6:4)
        { w: [[133, 118], [131.2, 100], [131.2, 30], [rx - seite, 30]], prop: 'misrak' }, // prettier-ignore
        { b: da - 9, d: SUED },
        { w: [[rx - seite, ry + 1.4]] },
        ...(gadol
          ? [{ b: da + 4.6, d: OST }, { h: 3, d: OST, prop: undefined }, { w: [[rx - seite, 30], ...ZURUECK] }]
          : []),
        ...(gadol ? [] : blutgang(rx, ry, da + 0.5, da + 12, chatat ? hoernergang() : null, gassen)),
        ...(gadol
          ? []
          : [
              { w: [[133, 112], [133, 118], [137.5, 116.6]] }, // prettier-ignore
              { h: 3, d: NORD, clip: 'Work', prop: undefined },
              { w: [[134, 122], ...HEIM] },
            ]),
      ],
      da - 78,
    ),
    offen = (gadol ?? blut.zeit).rest + 4, // enthäutet wird erst nach der Gabe des Blutes
    bis = offen + dauer;
  const schochet = planen(
    KAMMER,
    [
      { w: [...NACH_NORDEN, [rx + 3.4, 28.4]] },
      { b: da - 7, d: WEST },
      {
        w: [
          ...(gassen
            ? [
                [rx + 2.3, 30],
                [rx + 2.3, ry - 1.6],
              ]
            : ry > 40
              ? [[rx + 2.3, 34]]
              : []),
          gadol ? [rx + 2.5, ry + 0.9] : lager.schochet.slice(0, 2),
        ],
        v: 1.8,
        prop: 'messer',
      },
      ...(gadol
        ? [
            { b: da + 3.5, d: WEST }, // »er schächtet das meiste, und ein anderer vollendet für ihn« (Joma 3:4)
            { w: [lager.schochet.slice(0, 2)], v: 1.8 },
            { h: 3, min: 3, d: WEST, clip: 'Slaughter', einmal: 3, ab: 2, n: 'schechita' },
          ]
        : [
            { b: da, d: WEST },
            { h: 6, min: 5, d: WEST, clip: 'Slaughter', einmal: 5, n: 'schechita' },
          ]),
      { h: 5, d: WEST },
      { w: [...(gassen ? [[rx + 2.3, ry - 1.6]] : []), [rx + 2.3, 28.8], ...ZURUECK], prop: undefined }, // prettier-ignore
    ],
    da - 74,
  );
  const halter = [0, 1].map((i) => {
    const [x, y, d] = lager.haelt[i * 2];
    return planen(
      i ? KAMMER : KORBANTOR,
      [
        ...(von && !i ? [...von.vorher, { b: los }] : []),
        i ? { w: [...NACH_NORDEN, [rx + 1.6, 28.4]] } : { w: [...weg.map(([a, b]) => [a + 1.4, b - 1]), [rx - 2.2, ry - 2.6]], v: 2.3 }, // prettier-ignore
        { b: da - 12, d: i ? SUED : OST },
        { w: i ? [...(gassen ? [[rx + 2.3, 30]] : []), [rx + (gassen ? 2.3 : 0), ry - 4.6], [x, y]] : [[x, y]], v: 1.8 }, // prettier-ignore
        { b: da - 3, d },
        { b: da + 14, d, clip: 'Hold' },
        ...(klein
          ? [
              { w: zumHaken(haken, ry, i ? 1.1 : -1.1), v: 1.9, clip: 'CarryIdle', n: 'hebt' },
              { w: [[haken.x + (i ? 1.3 : -1.1), 12.2]], v: 1.9, n: 'haengt' },
              { b: offen, d: NORD },
              { b: bis, d: i ? -2.6 : 2.6, clip: 'Work' },
              { w: [[haken.x + 1.3, 17], [haken.x + 1.3, 26.2]], n: 'fertig' }, // prettier-ignore
              { h: 5 + i, d: NORD, clip: 'Work' },
            ]
          : [{ b: offen, d }, { b: bis, d, clip: 'Work' }, { h: 0, n: 'fertig' }, { w: [...(gassen ? [[gasse + i * 4.6, ry - 1.6]] : []), [gasse + i * 4.6, 28.8]] }]), // prettier-ignore
        { w: ZURUECK },
      ],
      i ? da - 74 : (von?.ab ?? los - 1),
    );
  });
  return {
    nr,
    tier,
    art,
    klein,
    chatat,
    ring,
    haken,
    da,
    los,
    start,
    tierweg,
    lager,
    id,
    blut,
    schochet,
    halter,
    offen,
    bis,
    zeit: gadol ?? blut.zeit,
    gadol: !!gadol,
  };
}
/** Zeichnet das Tier und die vier, die daran dienen; fort(i) = wann das Teil i vom Tisch genommen wird */
export function zeigeTierdienst(t, fort, juengste, zweite = false) {
  const { nr, tier, art, klein, chatat, ring, haken, da, los, start, tierweg, lager, id, blut, zeit, schochet, halter, offen, bis } = t, // prettier-ignore
    nummer = 40 + nr + (t.gadol ? floor(id / 1000) * 10 : id >= TIERE + OMERLAMM && id < SUKKOT.tiere ? 20 : 0),
    gross = klein ? (tier === 'keves' || tier === 'schelamim' ? 0.92 : 1.05) : 1.35;
  if (T < min(los, da - 80, halter[0].ab)) return;
  if (T > zeit.traegt) {
    if (chatat) blutAnHoernern(zeit, 5400);
    else if (juengste) blutAmMisbeach(zeit, 3 + nr);
    if (chatat) restAmJesod(zeit, 5400);
  }
  const letztes = max(...(LAST[tier] ?? [0, 0]).map((_, i) => fort(i)));
  if (T > max(letztes, halter[1].ende, blut.ende)) return;
  zeigeTier(art, nummer, los, da - 5, start, [
    { w: tierweg, v: 2.3 },
    { b: da - 9, d: WEST },
    { w: [[ring[0], lager.lamm.y]], v: 0.9 },
    { b: da - 5, d: SUED },
  ]);
  male(id, stelle(schochet, T));
  const traeger = stelle(blut, T);
  male(id + 1, traeger, chatat && traeger && !t.gadol ? { boden: hornboden(traeger) } : undefined);
  halter.forEach((p, i) => male(id + 2 + i, stelle(p, T)));
  if (!klein) {
    amRingLiegend(art, nummer, ring, da, offen + (bis - offen) * 0.45, gross);
    if (T >= offen + (bis - offen) * 0.45 && T < letztes) amBoden(m, lager.lamm.x, lager.lamm.y);
    return;
  }
  const { hebt, haengt } = halter[0].zeit,
    an = haengt + 1.5;
  amRingLiegend(art, nummer, ring, da, hebt, gross);
  if (T >= hebt && T < an) getragen(art, nummer, halter, 0.86);
  if (T >= an && T < bis) amHakenZerlegt(art, nummer, haken, klemme((T - offen) / (bis - offen)));
  else if (T >= bis && T < letztes) fell(m, haken);
  const teile = LAST[tier] ?? ['basach', R];
  teile.forEach((teil, i) => {
    if (T > offen + (bis - offen) * (FELL_AB + 0.2 + (i / teile.length) * 0.4) && T < fort(i))
      kleinglied(m, teil, haken.tisch[0] + 0.55 + (i % 4) * 0.62, haken.tisch[1] + 0.45 + floor(i / 4) * 0.7, M_BODEN + (zweite ? 2.14 : 1.82)); // prettier-ignore
  });
}

// ---------- Schabbat ----------
const RINGE_S = [[137.5, 37.5], [146.7, 37.5]], // prettier-ignore
  HAKEN_S = [1, 3];
/** Untere Hälfte der Rampe, im Osten: das Glied i des Lamms k */
const imOsten = (i, k) => [156.2 - k * 2.6, 121.4 - i * 1.4];
/** Sechs Teile und das Mehl; der Wein folgt nach den Schalen */
const SIEBEN = [...LAST.keves, 'solet'];
/**
 * Die beiden Lämmer des Schabbat, nacheinander, von denselben, die das Tamid dargebracht haben (Rambam, Temidin 4:9):
 * Nummern 3540 ff. wie in tageslauf.js.
 */
function schabbatplan(a) {
  const da1 = a + 92,
    [r1, r2] = RINGE_S,
    [l1, l2] = RINGE_S.map((r) => amRing(r)),
    haken = HAKEN_S.map(HAKEN),
    zug = [[35, 7], [57, 8], [112, 8], [126.5, 16], [126.5, 27.6]], // prettier-ignore
    abstellen = [
      { w: [[133, 112], [133, 118], [137.5, 116.6]] }, // prettier-ignore
      { h: 3, d: NORD, clip: 'Work' },
    ];
  // Er empfängt und sprengt zweimal; aus der Länge des ersten Gangs ergibt sich, wann das zweite Lamm geschächtet wird.
  const kopf = [
      { w: [VOR_KAMMER, ...SILBERTISCH] },
      { h: 3, min: 1, d: NORD, clip: 'Work' },
      { w: [[133, 118], [131.2, 100], [131.2, 30], [r1[0] - 3.4, 32]], prop: 'misrak' }, // prettier-ignore
      { b: da1 - 9, d: OST },
      { w: [[r1[0] - 3.4, r1[1] + 1.4]] },
      ...blutgang(...r1, da1 + 0.5, da1 + 12),
    ],
    erst = planen(KAMMER, kopf, a),
    da2 = erst.zeit.rest + 6 + 46, // hinauf in den Norden mit leerem, abgespültem Becken
    zweit = planen(
      erst.linie.at(-1),
      [
        { w: [[131.2, 92], [131.2, 42], [r2[0] - 3.4, r2[1] + 1.4]], prop: 'misrak' }, // prettier-ignore
        ...blutgang(...r2, da2 + 0.5, da2 + 12),
        ...abstellen.slice(0, 1),
        { ...abstellen[1], prop: undefined },
        { w: [[134, 122], ...HEIM] },
      ],
      erst.ende,
    ),
    offen = zweit.zeit.rest + 4,
    bis = offen + 80,
    da = [da1, da2],
    lager = [l1, l2];
  const [sx, sy] = l1.schochet,
    [tx, ty] = l2.schochet;
  const schaechtet = (n) => [
    { h: 6, min: 5, d: WEST, clip: 'Slaughter', einmal: 5, n },
    { h: 6, min: 2, d: WEST },
  ];
  const schochet = planen(
    KAMMER,
    [
      { w: [...NACH_NORDEN, [sx + 3, 28.6]] },
      { b: da1 - 7, d: WEST },
      { w: [[sx, sy]], v: 1.8, prop: 'messer' },
      { b: da1, d: WEST },
      ...schaechtet('schechita'),
      { w: [[sx + 1.6, 32], [tx + 1.6, 32]] }, // prettier-ignore
      { b: da2 - 7, d: WEST },
      { w: [[tx, ty]], v: 1.8 },
      { b: da2, d: WEST },
      ...schaechtet('schechita2'),
      { w: [[tx + 1.6, 28.8], ...ZURUECK], prop: undefined },
    ],
    a + 14,
  );
  const lamm = (k) => ({ los: a + k * 9, ziel: k ? [r2[0] + 0.3, r2[1] - 1.7] : [r1[0] + 0.3, r1[1] - 1.7] });
  const sieben = SIEBEN.map((_, i) => {
    const hebt = i < 2, // sie halten, tragen zu den Haken und enthäuten
      fuehrt = i === 4 || i === 5, // sie holen die Lämmer aus der Lischkat HaTla’im
      warte = [128.6 + i * 2.2, 34 - (i % 2) * 1.6],
      haelt = (k) => [
        { w: [[lager[k].haelt[i * 2][0], lager[k].haelt[i * 2][1]]], v: 1.9 },
        { b: da[k] - 4, d: lager[k].haelt[i * 2][2] },
        { b: da[k] + 14.5, d: lager[k].haelt[i * 2][2], clip: 'Hold' },
        { w: zumHaken(haken[k], 37.5, i ? 1.1 : -1.1), v: 1.9, clip: 'CarryIdle', n: 'hebt' + k },
        { w: [[haken[k].x + (i ? 1.3 : -1.1), 12.2]], v: 1.9, n: 'haengt' + k },
      ],
      tisch = (k) => [haken[k].tisch[0] - 0.8 + (i % 4) * 1.4 + floor(i / 4) * 0.7, 26.2 + floor(i / 4) * 0.9],
      runde = (k, ab) => {
        const [lx, ly] = imOsten(i, k);
        return [
          { w: [tisch(k)] },
          { b: ab, d: NORD, clip: 'Work' },
          { w: [[131 + i * 0.4, 30], [131.4, 100], [134, 123], [lx - 2.7, 125], [lx - 2.7, ly], [lx - 1.35, ly]], prop: SIEBEN[i], n: 'nimmt' + k }, // prettier-ignore
          { h: 4, min: 2, d: OST, clip: 'Work', prop: undefined, n: 'legt' + k }, // legt es hin und salzt es
        ];
      };
    return planen(
      fuehrt ? MOKED : KAMMER,
      durchMoked(fuehrt ? MOKED : KAMMER, [
        ...(fuehrt
          ? [{ w: [...zug.map(([x, y]) => [x + 1.3, y - 1]), [lamm(i - 4).ziel[0] - 1.8, lamm(i - 4).ziel[1] - 0.6]], v: 2.2 }, { b: da[i - 4] - 12, d: OST }] // prettier-ignore
          : [{ w: [...NACH_NORDEN, [140 + i * 2, 28.6]] }]),
        ...(hebt
          ? [...haelt(0), { b: da2 - 26, d: NORD }, { w: [[haken[0].x + 1.3, 15], [haken[0].x + 1.3, 28.6]] }, ...haelt(1), { b: offen, d: NORD }, ...(i ? [] : [{ w: [[haken[0].x + 1.3, 12.4]] }]), { b: bis, d: i ? 2.6 : -2.6, clip: 'Work' }, { w: [[haken[i ? 1 : 0].x + 1.3, 17], [haken[i ? 1 : 0].x + 1.3, 26.2]] }] // prettier-ignore
          : [{ w: [warte] }, { b: offen + 30, d: OST }]),
        ...runde(0, bis + 6 + i * 1.6),
        { w: [[150.6, imOsten(i, 0)[1]], [150.6, 125], [160, 126.4], [170.8, 124], [170.8, 31], [166, 29.4]] }, // prettier-ignore
        ...runde(1, bis + 132 + i * 1.6),
        { w: [[149.3, imOsten(i, 1)[1]], [149.3, 125], ...HEIM] },
      ]),
      fuehrt ? lamm(i - 4).los - 1.4 : a + 20 + i * 1.6,
    );
  });
  const gelegt = max(...sieben.map((p) => p.zeit.legt1)) + 4;
  // Vierzehn Teile von der Rampe ins Feuer; jeder steigt rechts hinauf und links hinab.
  const werfer = [0, 1].flatMap((k) =>
    SIEBEN.map((prop, i) => {
      const [lx, ly] = imOsten(i, k),
        n = k * 7 + i,
        d = n % 2 ? OST : OST + 0.6;
      return planen(
        KAMMER,
        [
          { w: [VOR_KAMMER, [150, 127], [lx - 1.35, 124.6], [lx - 1.35, ly]] },
          { h: 2, min: 1, d: OST, clip: 'Work', n: 'nimmt' },
          { w: [[152.8, 104], [152.8, 88], n % 2 ? [151.4, 74] : [152.4, 81.6]], prop }, // prettier-ignore
          { h: 1, min: 0.3, d },
          { h: 1.7, min: 1.5, d, ...WURF, n: 'wirft' },
          { h: 3, min: 1, d, clip: 'Work', prop: undefined },
          { w: [[151.6, 83], [146.5, 90.4], ...HINAB, ...HEIM] },
        ],
        gelegt - 24 + n * 2.6,
      );
    }),
  );
  return { a, da, lager, haken, offen, bis, erst, zweit, schochet, sieben, lamm, zug, werfer, frei: werfer.at(-1).zeit.wirft + 12 }; // prettier-ignore
}
function zeigeSchabbat(P) {
  const { a, da, lager, haken, offen, bis, erst, zweit, schochet, sieben, lamm, zug, werfer } = P;
  if (T < a - 5) return;
  for (const [k, p] of [erst, zweit].entries()) if (T > p.zeit.traegt) blutAmMisbeach(p.zeit, 5 + k);
  if (T > P.frei + 400) return;
  for (const k of [0, 1]) {
    const { los, ziel } = lamm(k),
      { ['hebt' + k]: hebt, ['haengt' + k]: h } = sieben[0].zeit,
      haengt = h + 1.5;
    zeigeTier('sheep', 40 + k, los, da[k] - 5, MOKED, [
      { w: [...zug, [ziel[0] - 4, 28.6], ziel], v: 2.2 },
      { b: da[k] - 9, d: WEST },
      { w: [[RINGE_S[k][0], lager[k].lamm.y]], v: 0.9 },
      { b: da[k] - 5, d: SUED },
    ], 0.86); // prettier-ignore
    amRingLiegend('sheep', 40 + k, RINGE_S[k], da[k], hebt, 0.92);
    if (T >= hebt && T < haengt) getragen('sheep', 40 + k, sieben.slice(0, 2), 0.86);
    if (T >= haengt && T < bis) amHakenZerlegt('sheep', 40 + k, haken[k], klemme((T - offen) / (bis - offen)));
    else if (T >= bis && T < P.frei) fell(m, haken[k]);
    const [tx, ty] = haken[k].tisch;
    SIEBEN.forEach((teil, i) => {
      const { ['nimmt' + k]: fort, ['legt' + k]: legt } = sieben[i].zeit;
      if (T > offen + (bis - offen) * (0.5 + i * 0.06) && T < fort)
        glied(m, teil, tx + 0.5 + (i % 4) * 0.7, ty + 0.45 + floor(i / 4) * 0.7, M_BODEN + 1.82, 0.9);
      if (T > legt + 1.4 && T < werfer[k * 7 + i].zeit.nimmt + 1) {
        const [x, y] = imOsten(i, k);
        glied(m, teil, x, y, hoehe(x, y) + 0.02, 1.05);
        if (i < 6) salz(m, x, y, hoehe(x, y) + 0.2, i + k * 7);
      }
    });
  }
  male(3540, stelle(schochet, T));
  male(3541, stelle(T < erst.ende ? erst : zweit, T));
  sieben.forEach((p, i) => male(3542 + i, stelle(p, T)));
  werfer.forEach((p, i) => {
    male(3580 + i, stelle(p, T));
    brennt(SIEBEN[i % 7], T - p.zeit.wirft - 1.3, 155 + (i % 3) * 1.6, 72.5 + floor(i / 3) * 1.5, 330);
  });
}
/** Es verbrennt, und der Rauch steigt auf (Wajikra 1:9). */
function brennt(teil, liegt, x, y, lang, klein = false) {
  if (liegt <= 0 || liegt >= lang) return;
  const k = 1 - (liegt / lang) * 0.6;
  if (klein) kleinglied(m, teil, x, y, FEUER, k);
  else glied(m, teil, x, y, FEUER, k, false);
}

// ---------- Rosch Chodesch und die Feste ----------
const RINGE = { seir: [[146.7, 37.5]], par: [[137.5, 43.5], [160.5, 43.5]], ayil: [[151.3, 37.5], [146.7, 37.5]], keves: [[142.1, 37.5], [146.7, 37.5], [151.3, 37.5], [155.9, 37.5]] }; // prettier-ignore
/** An Sukkot dienen alle Mischmarot nebeneinander: die Stiere an den Ringen näher am Altar, die übrigen Tiere in der Reihe davor. */
const WACHRINGE = [
    ...[0, 2, 4, 1, 3, 5].flatMap((i) => [[137.5 + i * 4.6, 49.5], [137.5 + ((i + 1) % 6) * 4.6, 43.5]]), // prettier-ignore
    [137.5, 37.5],
  ],
  KLEINE = [1, 3, 5, 2, 4].map((i) => [137.5 + i * 4.6, 37.5]);
/** Sekunden von einem zum nächsten: Tiere, Träger, Mehl; wie viele zugleich ins Feuer werfen und in welchem Abstand sie beginnen */
const EINZELN = { par: 36, ayil: 30, keves: 24, traegt: 1.7, mehl: 3.2, beginnt: 1.7 },
  WACHEN = { par: 17, ayil: 15, keves: 13, traegt: 1.05, mehl: 1.75, beginnt: 0.95, viele: 40 };
/**
 * Bock, Stiere, Widder und Lämmer. wachen = an Sukkot, vierundzwanzig Mischmarot zugleich. eng 0 … 1: wie viel Zeit zwischen den Tieren bleibt (in der Stufe Ruhig ist
 * die Stunde nur sechs Minuten lang). ort = wo die Glieder liegen, ehe sie ins Feuer kommen.
 * gadol = an Jom Kippur: { tiere: [{ da, ring, haken, zeit }], oben, dazu } – er schächtet und sprengt zu diesen Zeiten, steht ab
 * »oben« am Feuer, und man reicht ihm alles, was hineinkommt (Tamid 7:3); dazu = was außerdem gebracht wird.
 */
export function festplan(a, tiere, eng, ort, basis = 0, wachen = false, gadol = null) {
  const takt = wachen ? WACHEN : EINZELN,
    ids = wachen ? SUKKOT : NUMMERN(basis),
    viele = takt.viele ?? ort.viele,
    abstand = (n) => n * (0.62 + 0.38 * eng),
    zerlegt = 46 + 34 * eng,
    zahl = {},
    liste = [];
  let da = a + 62,
    haken = 0,
    nr = 0,
    holt = 0; // wann das letzte Teil des vorigen Tiers vom Tisch genommen wird, im selben Takt wie unten
  const frei = {}; // Haken und Tisch sind wieder leer
  const nimm = (tier) => {
    if (gadol) {
      const g = gadol.tiere[nr];
      const t = tierdienst(nr++, tier, { ...g, gadol: g.zeit, basis, dauer: tier === 'par' ? zerlegt * 1.5 : tier === 'seir' ? 46 : zerlegt }); // prettier-ignore
      liste.push(t);
      return t;
    }
    const n = (zahl[tier] = (zahl[tier] ?? 0) + 1) - 1,
      ringe = !wachen ? RINGE[tier] : tier === 'par' ? WACHRINGE : KLEINE,
      platz = wachen && tier !== 'par' ? (zahl.klein = (zahl.klein ?? 0) + 1) - 1 : n,
      // Der zweite Widder kommt an den Haken neben dem ersten.
      h = tier === 'par' ? null : tier === 'keves' ? haken++ % 7 : 7 - n;
    da = max(da, (frei[h] ?? -Infinity) - 28);
    const t = tierdienst(nr++, tier, {
      ring: ringe[platz % ringe.length],
      gassen: wachen,
      ids,
      haken: h === null ? null : HAKEN(h),
      da,
      basis,
      dauer: tier === 'par' ? zerlegt * 1.5 : tier === 'seir' ? 46 : zerlegt,
    });
    for (const _ of LAST[tier] ?? []) holt = max(holt + takt.traegt, t.bis + 5);
    // Dicht an dicht wartet niemand, bis der Tisch leer ist: Die Teile des zweiten Lamms kommen dazu.
    if (h !== null) frei[h] = wachen ? t.bis + 3 : LAST[tier] ? holt + 3 : -Infinity;
    t.zweite = tier === 'keves' && wachen && n >= 7;
    liste.push(t);
    return t;
  };
  // Jom Kippur am Schabbat: Das Häufigere zuerst (Sewachim 10:1).
  for (let i = 0; i < (tiere.schabbat ?? 0); i++) nimm('keves');
  // Erst der Bock: Sein Blut geht dem Blut der Olot voraus (Sewachim 10:2; Rambam, Temidin 9:5–6).
  for (let i = 0; i < (tiere.seir ?? 0); i++) da = nimm('seir').zeit.rest - 18;
  for (let i = 0; i < (tiere.par ?? 0); i++, da += abstand(takt.par)) nimm('par');
  // Der Widder braucht den Haken, an dem der Bock hing.
  for (let i = 0; i < (tiere.ayil ?? 0); i++, da += abstand(takt.ayil)) nimm('ayil');
  for (let i = 0; i < (tiere.keves ?? 0); i++, da += abstand(takt.keves)) nimm('keves');

  // Die Glieder: 18 je Stier, 7 je Widder, 6 je Lamm, einer hinter dem anderen
  const olot = liste.filter((t) => LAST[t.tier]),
    teile = olot.flatMap((t) => LAST[t.tier].map((prop, i) => ({ t, prop, i }))),
    n = teile.length,
    platz = Array.from({ length: n }, (_, k) => ort.platz(k, n));
  let geht = 0;
  const traeger = teile.map(({ t, prop, i }, k) => {
    geht = max(geht + takt.traegt, t.bis + 5);
    const hier = platz[n - 1 - k], // die Ersten gehen am weitesten, so steigt niemand über etwas
      [bx, by] = t.ring,
      holt = t.klein
        ? [tischplatz(HAKENNR(t))[0] - 1.4 + (i % 4) * 0.95, 26.2 + (i % 2) * 0.7]
        : [bx - 1.6 + (i % 5) * 1, by - 4 + (i % 3) * 0.5];
    return planen(
      KAMMER,
      [
        { w: [...NACH_NORDEN, ...(t.klein ? [] : [[bx - 2.3, 28.4], ...(wachen ? [[bx - 2.3, by - 4]] : [])]), holt] }, // prettier-ignore
        { b: geht, d: t.klein ? NORD : SUED },
        { h: 1.4, min: 1, d: t.klein ? NORD : SUED, clip: 'Work', n: 'nimmt' },
        {
          w: [
            ...(t.klein ? [] : [...(wachen ? [[bx + 2.3, by - 4]] : []), [bx + 2.3, 31]]),
            ...ZURUECK.slice(0, 3),
            [160, 126.4],
            ...ort.hin(hier),
          ],
          prop,
        },
        { h: 1.8, min: 1.4, d: hier.d, clip: 'Work', prop: undefined, n: 'legt' },
        ...(k ? [] : [{ h: 3.4, min: 2.6, d: hier.d, clip: 'Work' }]), // der Erste salzt gleich, was er hingelegt hat
        { w: ort.weg(hier) },
      ],
      geht - 48,
    );
  });
  const gelegt = max(...traeger.map((p) => p.zeit.legt)) + 6;
  // Danach ins Feuer: Einige nehmen reihum, was daliegt.
  // An Jom Kippur gibt man dem Kohen Gadol eines nach dem anderen in die Hand.
  const wirft = [],
    gibt = gadol && Array.from({ length: n }, (_, k) => max(gelegt + 14, gadol.oben) + k * REICHT.takt),
    werfer = Array.from({ length: min(viele, n) }, (_, s) => {
      const schritte = [],
        meine = [];
      for (let k = s; k < n; k += viele) meine.push(k);
      meine.forEach((k, r) => {
        const feuer = gadol ? { weg: [[platz[k].steht[0], 105.8], [150.2, 101], [150.6, 88], REICHT.ort], d: NORD } : ort.feuer(platz[k], k), // prettier-ignore
          geht = gadol && gibt[k] - laenge([platz[k].steht, ...feuer.weg]) / TEMPO - 1.7;
        schritte.push(
          { w: r ? ort.naechster(k, platz[meine[r - 1]], platz[k]) : ort.herauf(platz[k]) },
          ...(gadol ? [{ b: geht, d: platz[k].d }] : []),
          { h: 1.4, min: 1.2, d: platz[k].d, clip: 'Work', n: 'nimmt' + k },
          { w: feuer.weg, prop: teile[n - 1 - k].prop },
          ...(gadol
            ? [
                { b: gibt[k], d: NORD },
                { h: 0.6, d: NORD, prop: undefined, n: 'wirft' + k },
              ]
            : [
                { h: 1.7, min: 1.5, d: feuer.d, ...WURF, n: 'wirft' + k },
                { h: 0.8, d: feuer.d, prop: undefined },
              ]),
        );
      });
      schritte.push({ w: ort.ende(platz[meine.at(-1)]) });
      const p = planen(KAMMER, schritte, gadol ? gibt[s] - 78 : gelegt - ort.vorher + s * takt.beginnt);
      for (const k of meine) wirft[k] = { nimmt: p.zeit['nimmt' + k], wirft: p.zeit['wirft' + k] };
      return p;
    });
  const letzter = n ? max(...wirft.map((z) => z.wirft)) : da + 60;
  // Erst jetzt die Fettteile der Chatat (Sewachim 10:2); das Fleisch essen die Kohanim im Hof (5:3).
  // Was dem Kohen Gadol nach den Gliedern gereicht wird: Fettteile, Mehl und Chawitin, jedes zu seiner Zeit
  const fluss = gadol ? gibt.map((t, k) => ({ t, prop: teile[n - 1 - k].prop })) : null;
  if (gadol) {
    const zahl = nesachimZahl(olot.map((t) => t.tier)),
      dazu = [
        ...liste
          .filter((t) => t.chatat)
          .map((t) => ({
            prop: 'basach',
            weg: [
              [169, 124],
              [169, 27.6],
              [tischplatz(HAKENNR(t))[0] - 1, 26.2],
            ],
          })),
        ...(gadol.dazu ?? []),
        ...Array.from({ length: zahl }, () => ({ prop: 'solet' })),
        ...(gadol.zuletzt ?? []),
      ],
      ab = (gibt.at(-1) ?? gadol.oben) + 6,
      bringt = dazu.map(({ prop, weg }, i) => {
        const t = ab + i * REICHT.takt;
        fluss.push({ t, prop });
        return planen(
          KAMMER,
          [
            { w: [VOR_KAMMER, ...(weg ?? [SILBERTISCH[0], [137.4, 116.6]])] },
            { h: 3, min: 1, d: NORD, clip: 'Work' },
            { w: [...(weg ? [[169, 29], [169, 124]] : [[146, 127]]), ...HINAUF, [150.6, 90 + (i % 2)], [151.2, 83]], prop }, // prettier-ignore
            { b: t - 1.8, d: NORD },
            { w: [REICHT.ort] },
            { b: t, d: NORD },
            { h: 0.6, d: NORD, prop: undefined, n: 'wirft' },
            { w: [[149, 84], [146.5, 90.4], ...HINAB, ...HEIM] },
          ],
          t - (weg ? 150 : 84), // aus dem Norden rechts um den Altar herum
        );
      });
    return { a, ids, liste, teile, platz, boden: ort.boden, traeger, werfer, wirft, emurim: [], mehl: bringt, was: dazu, fluss, frei: ab + dazu.length * REICHT.takt + 1 }; // prettier-ignore
  }
  const emurim = liste
    .filter((t) => t.chatat)
    .flatMap((t) => {
      const [x] = tischplatz(HAKENNR(t));
      return [
        planen(
          KAMMER,
          [
            { w: [...NACH_NORDEN, [x - 1, 26.2]] },
            { h: 3, min: 1, d: NORD, clip: 'Work', n: 'nimmt' },
            { w: [...ZURUECK.slice(0, 3), [160, 126.4], ...HINAUF, [152.6, 88], [151.9, 77]], prop: 'basach' }, // prettier-ignore
            { b: letzter + 8, d: OST },
            { h: 1.7, min: 1.5, d: OST, ...WURF, n: 'wirft' },
            { h: 2, d: OST, prop: undefined },
            { w: [[147, 90.4], ...HINAB, ...HEIM] },
          ],
          letzter - 100,
        ),
        planen(
          KAMMER,
          [
            { w: [...NACH_NORDEN, [x + 0.6, 26.2]] },
            { h: 3, min: 1, d: NORD, clip: 'Work', n: 'nimmt' },
            { w: ZURUECK, prop: 'glied_brust' },
          ],
          letzter - 97,
        ),
      ];
    });
  const mehlAb = letzter + 8 + (emurim.length ? 7 : 0),
    mehl = Array.from({ length: nesachimZahl(olot.map((t) => t.tier)) }, (_, i) =>
      planen(
        KAMMER,
        [
          { w: [VOR_KAMMER, SILBERTISCH[0], [136.4 + (i % 3) * 1.1, 116.6]] },
          { h: 3, min: 1, d: NORD, clip: 'Work' },
          { w: [[137.5, 118], [146, 127], ...HINAUF, [152.6, 88], [152.1 - (i % 2) * 0.7, i % 2 ? 74 : 77.6]], prop: 'solet' }, // prettier-ignore
          { b: mehlAb + i * takt.mehl, d: OST },
          { h: 1.7, min: 1.5, d: OST, ...WURF, n: 'wirft' },
          { h: 1.4, d: OST, prop: undefined },
          { w: [[152.4, 84], [147, 90.4], ...HINAB, ...HEIM] },
        ],
        mehlAb + i * takt.mehl - 54,
      ),
    );
  return {
    a,
    ids,
    liste,
    teile,
    platz,
    boden: ort.boden,
    traeger,
    werfer,
    wirft,
    emurim,
    mehl,
    frei: mehlAb + mehl.length * takt.mehl + 4,
  };
}
/** Hier nimmt ihm der Kohen Gadol an Jom Kippur ab, was ins Feuer kommt; Sekunden von einem zum nächsten (Annahme) */
export const REICHT = { ort: [151.4, 78.6], takt: 1.9 };
/** Der Haken eines Tiers als Nummer 0 … 7 */
const HAKENNR = (t) => Math.round((t.haken.x - 131.8) / 5.2);
export function zeigeFest(P) {
  const { liste, teile, platz, boden, traeger, werfer, wirft, emurim, mehl, ids } = P,
    n = teile.length;
  if (T < P.a - 20) return;
  let k = 0;
  const olot = liste.filter((t) => !t.chatat && T > t.zeit.traegt),
    juengste = new Set([olot[0], ...olot.slice(-3)]); // darunter liegt, was früher gesprengt wurde
  for (const t of liste) {
    const erste = k;
    if (!t.chatat) k += LAST[t.tier].length;
    zeigeTierdienst(t, t.chatat ? (i) => (P.fluss ? t.bis + 40 : emurim[i % 2].zeit.nimmt + 1) : (i) => traeger[erste + i].zeit.nimmt + 1, juengste.has(t), t.zweite); // prettier-ignore
  }
  if (T > P.frei + 400) return;
  // Liegt das Teil an der Stelle k gerade da? Auf der Rampe liegt k − ZEILEN über k.
  const legt = (k) => T > traeger[n - 1 - k]?.zeit.legt + 0.9 && T < wirft[k].nimmt + 0.7;
  traeger.forEach((p, i) => {
    male(ids.traeger + i, stelle(p, T));
    // gesalzen, bis man es nimmt
    const k = n - 1 - i,
      z = wirft[k];
    if (T > p.zeit.legt + 0.9 && T < z.nimmt + 0.7) {
      const { liegt, hoch = 0, drauf = 0 } = platz[k];
      // Was unter anderem liegt, sieht man nur vom Rand her: ein Körper genügt.
      if (drauf && legt(k - ZEILEN))
        m.ellipsoid(...liegt, boden(liegt) + hoch + 0.09, 0.32, 0.36, 0.1, '#b0675a', 6, 3);
      else kleinglied(m, teile[i].prop, ...liegt, boden(liegt) + hoch, 0.95, true);
    }
    brennt(teile[i].prop, T - z.wirft - 1.3, 154.6 + (k % 5) * 1.5, 71.6 + (k % 7), 60, true);
  });
  werfer.forEach((p, i) => male(ids.werfer + i, stelle(p, T)));
  emurim.forEach((p, i) => male(ids.emurim + i, stelle(p, T)));
  if (emurim[0]) brennt('basach', T - emurim[0].zeit.wirft - 1.3, 155.4, 77, 200);
  mehl.forEach((p, i) => {
    male(ids.mehl + i, stelle(p, T));
    brennt(P.was?.[i].prop ?? 'solet', T - p.zeit.wirft - 1.3, 155.2 + (i % 2), i % 2 ? 74 : 77.6, 40);
  });
}

// ---------- Der ganze Mussaf ----------
/** Der Wein: hinauf, zum Horn im Südwesten, einer nach dem anderen; auf demselben Weg zurück (Sewachim 6:2–3) */
const dw = blickZu(WEINORT.stand, WEINORT);
/** Sekunden von einem Krug zum nächsten; an Sukkot sind es bis zu siebenundfünfzig */
const weintakt = (zahl) => (zahl > 30 ? 5.7 : 8.6);
/** So lange dauert der ganze Wein; so lange reicht auch das Lied */
export const weindauer = (zahl) => zahl * weintakt(zahl);
const weinplan = (ab, zahl) =>
  Array.from({ length: zahl }, (_, i) => {
    const gibt = ab + i * weintakt(zahl),
      dicht = zahl > 30;
    return planen(
      KAMMER,
      [
        { w: [VOR_KAMMER, SILBERTISCH[0], [138.2 + (i % 2), 116.6]] },
        { h: 3, min: 1, d: NORD, clip: 'Work' },
        { w: [[138.7, 118], [143.4, 125], [143, 96], [142.4, 89.4]], prop: 'wein' }, // prettier-ignore
        { b: gibt - 2.6, d: WEST },
        { w: [[139, 89], WEINORT.stand] },
        { b: gibt, d: dw },
        { h: dicht ? 4.2 : 6, min: dicht ? 4 : 5, d: dw, ...GUSS, n: 'giesst' },
        { w: [[137.4, 90.2], [141.6, 90.6], [144.6, 96], [144.6, 126], ...HEIM] }, // prettier-ignore
      ],
      gibt - 48,
    );
  });
/**
 * Der Plan des Tages. teile = [{ was: 'schabbat' | 'rosch' | 'neujahr' | 'pessach' | 'schawuot' | 'sukkot' | 'schemini', tiere: { par, ayil, keves, seir } }] in der Reihenfolge der
 * Darbringung; schalen = wann die beiden Schalen mit Lewona brennen (nur am Schabbat), vorher gibt es keinen Wein.
 */
export function mussafplan({ a, D }, teile, schalen = null) {
  return behalte(['mussaf', a, D, schalen, teile.map((t) => t.was + t.tiere.par)].join(), () => {
    const eng = klemme((D - 250) / 1400);
    let ab = a + 4;
    const p = {};
    for (const { was, tiere } of teile) {
      p[was] =
        was === 'schabbat'
          ? schabbatplan(ab)
          : festplan(
              ab,
              tiere,
              eng,
              was === 'rosch' ? OBENAUF : AUF_DER_RAMPE,
              was === 'neujahr' ? NEUJAHR : 0,
              was === 'sukkot',
            );
      ab = p[was].frei + 6;
    }
    const zahl = teile.reduce((n, { tiere }) => n + nesachimZahl(['par', 'ayil', 'keves'].flatMap((t) => Array(tiere[t] ?? 0).fill(t))), 0); // prettier-ignore
    return {
      ...p,
      // Rosch HaSchana ist auch Rosch Chodesch: Seine Tiere sind eine eigene Gruppe nach denen des Monats.
      danach: p.neujahr,
      fest: p.rosch ?? p.pessach ?? p.schawuot ?? p.sukkot ?? p.schemini,
      zahl,
      fertig: ab,
      lied: max(ab, schalen ?? 0),
    };
  });
}
/**
 * Das Lamm des Omer, eine Ola: ein Rumpf wie im Mussaf; dazu doppelte Mincha, zwei Zehntel, aber nur ein Viertel Hin Wein
 * (Wajikra 23:12–13; Menachot 9:4; 89b). Zu verwenden wie ein Plan von mussafplan().
 */
export function omerlamm(a) {
  return behalte(['omerlamm', a].join(), () => {
    const fest = festplan(a, { keves: 1 }, 1, AUF_DER_RAMPE, OMERLAMM);
    return { fest, basis: OMERLAMM, zahl: 1, fertig: fest.frei, lied: fest.frei };
  });
}
/** Schawuot: die Olot und der Bock zu den zwei Broten (Wajikra 23:18–19), eine Gruppe für sich nach dem Mussaf */
export function brotopfer(a, D, tiere) {
  return behalte(['brotopfer', a, D].join(), () => {
    const fest = festplan(a, tiere, klemme((D - 250) / 1400), AUF_DER_RAMPE, ZUM_BROT),
      zahl = nesachimZahl(['par', 'ayil', 'keves'].flatMap((t) => Array(tiere[t] ?? 0).fill(t)));
    return { fest, basis: ZUM_BROT, zahl, fertig: fest.frei, lied: fest.frei };
  });
}
export function mussafWein(P, ab) {
  P.wein ??= weinplan(ab, P.zahl);
  return P.wein;
}
export function mussaf(P) {
  if (P.schabbat) zeigeSchabbat(P.schabbat);
  if (P.fest) zeigeFest(P.fest);
  if (P.danach) zeigeFest(P.danach);
  P.wein?.forEach((p, i) => {
    const q = stelle(p, T);
    male((P.sukkot ? SUKKOT.wein : WEIN + (P.basis ?? 0)) + i, q);
    const u = q?.s.n === 'giesst' ? q.vor / q.dauer : 0;
    if (u > 0.36 && u < 0.78) weinguss(m);
  });
}
