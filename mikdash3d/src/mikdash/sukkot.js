// Sukkot in wirklicher Zeit: das Wasser aus dem Schiloach, die Arawa, die Nächte des Wasserschöpfens. Dazu die Tekiot, die zu
// denen des Tamid kommen: an den Wallfahrtsfesten an beiden Toren, am Rüsttag des Schabbat sechs von der Mauer.
//
// Belegt:
// - Das Wasser gießt man alle sieben Tage zugleich mit dem Wein des Tamid am Morgen (Rambam, Temidin 10:6): Krug von drei Log aus
//   dem Schiloach, am Wassertor Tekia, Terua, Tekia, die Rampe hinauf und nach links; zwei silberne Schalen, im Westen Wasser,
//   im Osten Wein (Sukka 4:9; Temidin 10:7). »Hebe deine Hand!« (10:8).
// - Am Schabbat kommt es aus einem goldenen Fass, das man am Freitag gefüllt und in die Kammer gestellt hat (Sukka 4:10;
//   Temidin 10:9); für das Füllen bläst man an diesem Tag nicht (Klei HaMikdasch 7:6).
// - Drei Tekiot auf dem Altar, während man das Wasser gießt; am Wallfahrtsfest drei am unteren und drei am oberen Tor; am Rüsttag
//   des Schabbat drei, damit das Volk die Arbeit lässt, und drei, um Heiliges und Alltägliches zu trennen (Klei HaMikdasch 7:6).
//   So sind es am Rüsttag des Schabbat in Sukkot achtundvierzig (Sukka 5:5). Die Arawa zählt dabei nicht (Raschi, Sukka 54a, fragt
//   danach und lässt es offen).
// - Die ersten drei des Rüsttags liegen auseinander: Auf den Feldern hört man auf, die Läden schließen, die Lichter brennen; dann
//   Tekia, Terua, Tekia, und der Schabbat beginnt (Schabbat 35b; Rambam, Schabbat 5:18–20).
// ANNAHME: wer mitgeht und wo man wartet; der Platz der Bläser auf dem Altar; dass die Tekiot kommen, bevor die Levi’im
// anheben; der Ort der sechs am Eck der Mauer (Inschrift »Zum Haus der Tekia«); alle Uhrzeiten.
import { SCHALEN, WEINROT, blickZu, guss } from './blutdienst.js';
import { ALTAR, HOEHE, LEITER, LEUCHTER, SCHILOACH, SCHOEPFORT, TEKIAHAUS, leiterwinkel } from './masse.js';
import { blaeser } from './festlauf.js';
import { GUSS, behalte } from './ringdienst.js';
import { GOLDM, WASSER } from './stoffe.js';
import { aufWeg, hoehe as hoeheBei, laenge, planen, stelle } from './handlung.js';
import {
  AUGE,
  CHULDA_O,
  HEIM,
  HEREIN,
  HERUM,
  INS_OSTTOR,
  KAMMER,
  M,
  MAJIM,
  NORD,
  OST,
  SUED,
  T,
  VOR_KAMMER,
  WEST,
  f,
  floor,
  m,
  male,
  max,
  min,
  reihe,
  spur,
  zeige,
} from './szene.js';

// ---------- Das Wasser ----------
export const WASSERTRAEGER = 3860;
/** So viele Sekunden vor dem Lied beginnt an Sukkot das Gießen, damit die Tekiot auf dem Altar vor dem Gesang erklingen */
export const VOR_DEM_LIED = 13;
/** Vom Schiloach die Straße und die Treppe hinauf zu den Chulda-Toren, über den Berg zur Öffnung des Soreg und durch den Chel zum Wassertor */
const STRASSE_HINAUF = [[176, 1721], [184, 1708], [190, 1696], [190, 441], CHULDA_O], // prettier-ignore
  HINAUFZUG = [...STRASSE_HINAUF, [188.4, 376], [188.4, 362], [206, 340], [361, 180], [361, 80], [357, M], [345, M], [345, 158], [340, 162.5], [124, 162.5], [122, 156], [122, 147.5], [122, 139.5]], // prettier-ignore
  VOM_TOR = [[122, 129], [131, 127.4], [145, 126], [145, 92], [141, 90.3], [139, 88.4], SCHALEN.wasser.stand], // hinauf und nach links
  ZURUECK = [[139, 88.4], [141, 90.3], [145, 92], [145, 126], ...HEIM],
  FASS = [118.6, 131.4]; // in der Kammer am Wassertor; hier steht es offen, damit man es sieht
/** Alles, was mit dem Wasser geschieht; giesst = Beginn des Gießens, frueh = nicht vor dieser Zeit aufbrechen */
export function wasserplan(giesst, schabbat, frueh = -Infinity) {
  return behalte(['wasser', giesst, schabbat, frueh].join(), () => {
    const vomTor = laenge([[122, 131.6], ...VOM_TOR]) / 2.8,
      ruf = giesst - vomTor - 26, // so verklingt es, ehe die beiden auf dem Marmortisch rufen
      d = blickZu(SCHALEN.wasser.stand, SCHALEN.wasser),
      weg = laenge([SCHOEPFORT, ...HINAUFZUG, [122, 131.6]]) / 2.9,
      ab = max(frueh, ruf - weg - 42);
    const traeger = planen(
      schabbat ? MAJIM : [174, 1714],
      [
        ...(schabbat
          ? [
              { w: [[120.4, 131.4]], v: 2 },
              { h: 5, min: 4, d: WEST, clip: 'Work', n: 'fass' },
              { w: [[122, 131.6]], prop: 'wein', v: 1.6 },
              { b: ruf + 3, d: NORD },
            ]
          : [
              { b: ab, d: SUED },
              { w: [[172, 1722], SCHOEPFORT], v: 1.9 },
              { h: 12, min: 8, d: SUED, clip: 'Work', n: 'schoepft' },
              { h: 3, min: 2, d: SUED, prop: 'wein', n: 'gefuellt' },
              { w: [...HINAUFZUG, [122, 131.6]], v: 2.9, n: 'zieht' }, // goldener Krug von drei Log
              { b: ruf + 9.5, d: NORD, n: 'wassertor' },
            ]),
        { w: VOM_TOR, v: 2.8, n: 'hinauf' },
        { b: giesst, d },
        { h: 14, min: 9, d, ...GUSS, n: 'wasser' },
        { h: 4, min: 1, d, prop: undefined },
        { w: ZURUECK },
      ],
      schabbat ? ruf - 12 : ab - 90, // so lange warten sie schon am Teich
    );
    return { ruf, ab: schabbat ? traeger.ab : ab, traeger, giesst, schabbat };
  });
}
/** Wasser oder Wein in der silbernen Schale: Aus ihrer »Nase« läuft es in das Loch im Altar; beide werden zugleich leer. */
export function schalenguss(schale, farbe, u) {
  const { stand } = schale,
    d = blickZu(stand, schale),
    ich = AUGE.steht && AUGE.stand && Math.hypot(AUGE.stand.x - stand[0], AUGE.stand.y - stand[1]) < 0.4;
  if (u > 0.36 && u < 0.78)
    guss(m, ich ? [...schale.mund, SCHALEN.z + SCHALEN.hoch] : [stand[0] + Math.sin(d) * 1.0, stand[1] + Math.cos(d) * 1.0, SCHALEN.z + 1.7], [schale.x, schale.y, SCHALEN.z + 0.35], farbe); // prettier-ignore
  if (u > 0.42 && u < 0.96)
    m.beam([schale.x, SCHALEN.z + 0.13, schale.y + 0.36], [schale.x, SCHALEN.z, schale.y + SCHALEN.loch], 0.035, farbe, 6, WASSER); // prettier-ignore
}
export const schalenwein = (u) => schalenguss(SCHALEN.wein, WEINROT, u);
export function nisuchHaMajim(giesst, schabbat, frueh) {
  const P = wasserplan(giesst, schabbat, frueh),
    { ruf } = P;
  if (schabbat && T < giesst + 60) {
    // Zugedeckt stand es über Nacht; zum Füllen des Krugs nimmt man den Deckel ab.
    const { fass: t } = P.traeger.zeit,
      auf = T > t + 0.8 && T < t + 5.6;
    goldfass(...FASS, HOEHE.kohanim, { deckel: !auf, voll: 1 });
    if (auf) deckel(FASS[0] + 0.2, FASS[1] + 1, HOEHE.kohanim);
  }
  if (T < min(P.ab - 95, ruf - 60) || T > giesst + 700) return;
  if (!schabbat)
    // Wer den Krug am Wassertor empfängt: zwei mit Trompeten (Sukka 4:9)
    for (const i of [0, 1])
      zeige(3862 + i, ruf - 26 + i, Infinity, KAMMER, [
        { w: [VOR_KAMMER, [150, 128], [128, 126.4 - i * 2]], prop: 'chazozra', v: 3 },
        { b: ruf, d: SUED - 0.7 },
        { h: 9, min: 9, d: SUED - 0.7, clip: 'Trumpet', klang: 'tekiot', n: 'wassertor' }, // Tekia, Terua, Tekia
        { h: 5, d: SUED - 0.7 },
        { w: [[150, 128], VOR_KAMMER, KAMMER] },
      ]);
  // Zwei auf dem Altar, während man gießt (Rambam, Klei HaMikdasch 7:6)
  for (const i of [0, 1]) {
    const ort = [136.6 + i * 1.7, 83.6 - i * 0.9], // westlich der Holzordnung für das Ketoret
      d = blickZu(ort, SCHALEN.wasser);
    zeige(3864 + i, giesst - 44 + i, Infinity, KAMMER, [
      {
        w: [VOR_KAMMER, [147.6, 126], [147.6, 93], [141, 90], [139.4, 88.6], [139.4, 85], ort],
        prop: 'chazozra',
        v: 3,
      },
      { b: giesst + 2, d },
      { h: 9, min: 9, d, clip: 'Trumpet', klang: 'tekiot', n: 'altar' },
      { h: 4, d },
      { w: [[139.4, 85], [139.4, 88.6], [141, 90], [145, 91], [145, 126], ...HEIM] },
    ]);
  }
  const p = male(WASSERTRAEGER, stelle(P.traeger, T));
  if (p?.s.n === 'wasser') schalenguss(SCHALEN.wasser, '#a9cfe0', p.vor / p.dauer);
  if (T > giesst - 5 && T < giesst + 4) m.label('hebe', '»Hebe deine Hand!«', 137, 100, HOEHE.kohanim + 9, 'mikdash', 'altar'); // prettier-ignore
  // Einige gehen mit hinab und bis zum Wassertor; im Chel bleiben sie stehen.
  if (!schabbat)
    reihe(12, (i) => {
      const quer = ((i % 3) - 1) * 2.1,
        versetzt = HINAUFZUG.slice(0, -4).map(([x, y]) => (y > 385 ? [x + quer * 0.8, y] : [x + quer, y + (y < 170 ? quer * 0.5 : 0)])), // prettier-ignore
        steht = [181 + (i % 6) * 2.4 - (i % 2), 1713.4 - floor(i / 6) * 2.2],
        los = P.traeger.zeit.zieht + 3 + floor(i / 3) * 1.1;
      zeige(
        3900 + i,
        P.ab - 90 + i * 0.4,
        Infinity,
        steht,
        [
          { b: los, d: WEST + 0.6 },
          { w: [...versetzt.slice(1), [131, 162.2], [125.4 + (i % 4) * 2.6, 158.6 - floor(i / 4) * 2.7]], v: 2.9 },
          { b: giesst + 24 + i, d: NORD },
          { w: [[131, 162.2], [340, 162], [345, 150], [345, M + 1], [361, M + 1], ...spur(HERUM, i)], v: 2.7 },
        ],
        { role: 'visitor', frau: i % 4 === 1 },
      );
    });
}

/** Das goldene Fass, kein heiliges Gerät (Rambam, Temidin 10:9); voll = Stand des Wassers, wenn der Deckel fehlt */
function goldfass(x, y, z, { deckel: zu = true, voll = 0 } = {}) {
  m.cylinder(x, y, z, 0.4, 0.2, '#c79a35', 18, 0.52, GOLDM);
  m.cylinder(x, y, z + 0.2, 0.52, 0.8, '#d8ab42', 18, 0.56, GOLDM);
  m.cylinder(x, y, z + 1, 0.56, 0.2, '#c79a35', 18, 0.44, GOLDM);
  if (zu) deckel(x, y, z + 1.2);
  else
    m.cylinder(x, y, z + 1.2, 0.38, 0.01, voll > 0.05 ? '#8fbcc4' : '#6b4f1c', 18, 0.38, voll > 0.05 ? WASSER : GOLDM);
}
function deckel(x, y, z) {
  m.cylinder(x, y, z, 0.47, 0.08, '#e0b650', 18, 0.42, GOLDM);
  m.cylinder(x, y, z + 0.08, 0.1, 0.12, '#c79a35', 10, 0.07, GOLDM);
}
// ---------- Das Fass am Rüsttag ----------
export const FASSTRAEGER = 3912; // der vordere; der hintere +1, der mit dem Krug +2
const ABSTAND = 5.2, // zwischen den beiden an der Stange
  AM_TEICH = [172, 1741.2],
  IN_DIE_KAMMER = [...HINAUFZUG, [122, 133.4]];
/**
 * »Am Rüsttag des Schabbat füllte man ein goldenes Fass aus dem Schiloach und stellte es in die Kammer« (Sukka 4:10). Zwei tragen es
 * an einer Stange, einer schöpft; danach liegt ein Deckel darauf, denn Wasser, das offen stand, ist für den Altar untauglich.
 * ANNAHME: die Stunde, wer trägt und wie; wie oft man schöpft. Geblasen wird nicht: Die Tekiot gelten dem Wasser, das man heute gießt.
 */
export function fassplan(a) {
  return behalte('fass|' + a, () => {
    const zug = [[172, 1736], ...IN_DIE_KAMMER],
      // vier Sekunden zum Anheben; der Vordere beginnt schon um die Länge der Stange voraus
      weg = 4 + (laenge([AM_TEICH, ...zug]) - ABSTAND) / 2.7,
      gefuellt = a + 40;
    return {
      a,
      gefuellt,
      los: gefuellt + 12,
      da: gefuellt + 12 + weg,
      ende: gefuellt + weg + 60,
      zug: [AM_TEICH, ...zug],
    };
  });
}
const FASSORT = [AM_TEICH[0], AM_TEICH[1] - 0.6, SCHILOACH.z - 5];
/** Wo der Deckel ist, u Sekunden nachdem man nach ihm greift: vom Boden im Bogen auf das Fass */
export function deckelort(u) {
  const w = min(1, max(0, (u - 0.7) / 2.3)),
    k = w * w * (3 - 2 * w);
  return [FASSORT[0] - 1.1 * (1 - k), FASSORT[1] - 0.6 * (1 - k), FASSORT[2] + 1.2 * k + 0.7 * Math.sin(Math.PI * k)];
}
export function fassFuellen(a) {
  const P = fassplan(a),
    lang = laenge(P.zug),
    { gefuellt, los, da } = P;
  if (T < a - 60) return;
  const [fx, fy] = FASS,
    unterwegs = T >= los && T < da,
    s = max(0, (T - los) * 2.7), // so weit ist der Vordere
    schulter = 2.62;
  // Die beiden Träger: Am Teich stehen sie nebeneinander, das Fass zwischen ihnen auf der Stufe.
  for (const i of [0, 1]) {
    const id = FASSTRAEGER + i,
      amTeich = [AM_TEICH[0] + (i ? 2.6 : -2.6), AM_TEICH[1] - 0.4];
    if (T < los - 5)
      zeige(id, a - 60 + i, los - 5, amTeich, [{ b: a, d: SUED }, { r: 1, d: i ? WEST : OST }]); // prettier-ignore
    else if (T < los + 4)
      zeige(id, los - 5, los + 4, amTeich, [{ w: [aufWeg(P.zug, i ? 0 : ABSTAND).slice(0, 2)], v: 2.2 }, { b: los + 4, d: NORD, clip: 'ShoulderIdle' }]); // prettier-ignore
    else if (T < da) {
      const q = min(lang, s - 4 * 2.7 + (i ? 0 : ABSTAND)),
        [x, y, d] = aufWeg(P.zug, max(i ? 0 : ABSTAND, q));
      male(id, { x, y, d, hub: 0, geht: q < lang, dauer: 0, vor: T - los, s: { gang: 'CarryShoulder', clip: 'ShoulderIdle', n: 'traegt' } }); // prettier-ignore
    } else
      zeige(id, da, Infinity, aufWeg(P.zug, i ? lang - ABSTAND : lang).slice(0, 2), [
        { h: 5, min: 5, d: WEST, clip: 'Work', n: 'setzt' },
        { h: 4, d: WEST },
        { w: i ? [MAJIM] : [[122, 131], MAJIM], v: 2 },
      ]);
  }
  // Er schöpft mit dem Krug und gießt ein, viermal, dann legt er den Deckel auf.
  const runde = 8.5,
    k = zeige(
      FASSTRAEGER + 2,
      a - 60,
      Infinity,
      [173.8, 1739.6],
      [
        { b: a, d: SUED, prop: 'gefaess' },
        ...[0, 1, 2, 3].flatMap((n) => [
          { w: [[173.6, 1741.4]], v: 2.4 },
          { h: 3.4, min: 3.4, d: SUED, clip: 'Work', n: 'schoepft' + n },
          { w: [[173.1, 1740.6]], v: 2.4 },
          { b: a + (n + 1) * runde, d: WEST - 0.35, clip: 'Pour', einmal: 5, n: 'giesst' + n },
        ]),
        { h: 4, min: 4, d: WEST - 0.35, clip: 'Work', prop: undefined, n: 'deckel' },
        { b: los + 9, d: NORD },
        { w: IN_DIE_KAMMER.slice(0, -1), v: 2.72, n: 'folgt' },
        { w: [[125, 131], [122.4, 133]], v: 2 }, // prettier-ignore
        { h: 7, d: WEST, n: 'kammer' },
        { w: [MAJIM], v: 2 },
      ],
    ),
    voll = T > a + runde * 0.6 ? 1 : 0;
  if (k?.s.n?.startsWith('giesst') && k.vor / k.dauer > 0.35 && k.vor / k.dauer < 0.8)
    guss(
      m,
      [172.35, 1740.75, SCHILOACH.z - 5 + 1.75],
      [AM_TEICH[0], AM_TEICH[1] - 0.6, SCHILOACH.z - 5 + 1.1],
      '#a9cfe0',
    );
  if (T < los + 4) {
    const u = T - (a + 4 * runde); // seit er den Krug abgestellt hat
    goldfass(...FASSORT, { deckel: u > 3, voll });
    if (u <= 3) deckel(...deckelort(u));
  } else if (unterwegs) {
    // Es hängt in der Mitte der Stange, die auf beiden rechten Schultern liegt.
    const q = max(ABSTAND, min(lang, s - 4 * 2.7 + ABSTAND)),
      [v, h] = [aufWeg(P.zug, q), aufWeg(P.zug, max(0, q - ABSTAND))],
      auf = ([x, y, d]) => [x - Math.cos(d) * 0.42, hoeheBei(x, y) + schulter, y + Math.sin(d) * 0.42],
      [p, r] = [auf(v), auf(h)],
      mitte = p.map((c, j) => (c + r[j]) / 2),
      ueber = p.map((c, j) => c + (c - r[j]) * 0.13),
      hinter = r.map((c, j) => c + (c - p[j]) * 0.13);
    m.beam(ueber, hinter, 0.07, '#7a5a34', 7);
    const z = mitte[1] - 1.75;
    goldfass(mitte[0], mitte[2], z);
    for (const w of [-0.5, 0.5]) m.beam([mitte[0] + w, z + 1.05, mitte[2]], mitte, 0.025, '#cbb68a', 5);
  } else {
    goldfass(fx, fy, HOEHE.kohanim);
  }
}

// ---------- Die Arawa ----------
const KREIS = [[132.6, 125.4], [131.6, 97], [131.6, 57.2], [168, 57.2], [168, 97], [160, 125.4], [132.6, 125.4]], // prettier-ignore
  RUNDE = laenge(KREIS),
  arawazeiten = ({ a, D }, runden) => {
    const gelegt = a + min(80, D * 0.25),
      ruf = gelegt + 12;
    return { gelegt, ruf, los: ruf + 10, um: (runden * RUNDE) / 2.6 };
  };
/** Wann der Umgang vorbei ist und der Hof wieder frei */
export const arawaEnde = (tag, runden) => {
  const { los, um } = arawazeiten(tag, runden);
  return los + um + 60;
};
/**
 * Zweige an den Seiten des Altars, die Spitzen über ihn geneigt; Umgang einmal, am siebten Tag siebenmal (Sukka 4:5), nach
 * Rambam (Lulaw 7:23) mit dem Lulaw in der Hand; andere sagen: mit der Arawa (Sukka 43b).
 */
export function arawa({ a, D }, runden) {
  const n = 28,
    [E] = KREIS,
    lang = RUNDE,
    bogen = (von, bis) => {
      // Weg auf dem Umlauf von Bogenlänge von bis bis, auch über mehrere Runden
      const p = [];
      for (let r = floor(von / lang); r <= floor(bis / lang); r++) {
        let s = r * lang;
        for (let i = 1; i < KREIS.length; i++) {
          s += Math.hypot(KREIS[i][0] - KREIS[i - 1][0], KREIS[i][1] - KREIS[i - 1][1]);
          if (s > von + 0.01 && s < bis - 0.01) p.push(KREIS[i]);
        }
      }
      const e = bis % lang;
      return [...p, aufWeg(KREIS, e).slice(0, 2)];
    },
    { gelegt, ruf, los, um } = arawazeiten({ a, D }, runden);
  if (T > gelegt - 12)
    for (let i = 0; i < 30; i++) {
      const s = floor(i / 10), // Osten, Norden, Westen; im Süden liegt die Rampe
        u = 62.6 + (i % 10) * 3.05,
        // Auf dem Jesod (Sukka 45a); im Osten, wo er fehlt (Middot 3:1), auf dem Boden
        [x, y, dx, dy, z] = [
          [ALTAR.x1 - 0.4, u, -1, 0, ALTAR.z],
          [u + 73, ALTAR.y0 + 0.5, 0, 1, ALTAR.z + ALTAR.jesod],
          [ALTAR.x0 + 0.5, u, 1, 0, ALTAR.z + ALTAR.jesod],
        ][s],
        h = 11 * min(1, max(0, (T - gelegt + 12 - (i % 7)) / 5)); // elf Ellen hoch (Sukka 45a)
      if (h < 0.4) continue;
      m.beam([x, z, y], [x + dx * 0.3, z + h * 0.86, y + dy * 0.3], 0.07, '#6d7a45', 5);
      m.beam([x + dx * 0.3, z + h * 0.86, y + dy * 0.3], [x + dx * 1.7, z + h, y + dy * 1.7], 0.13, '#7f9350', 5);
    }
  if (T < a || T > los + um + 200) return;
  blaeser(3866, [ruf], los + 4);
  reihe(n, (i) => {
    const s = 6 + (n - 1 - i) * (lang / n);
    zeige(3870 + i, a + i * 0.9, Infinity, MAJIM, [
      { w: [[122, 131], E, ...bogen(0, s)], prop: 'arawa', v: 3 },
      { b: gelegt - 8, d: aufWeg(KREIS, s)[2] },
      { h: 6, min: 6, d: aufWeg(KREIS, s)[2] + OST, clip: 'Work', prop: undefined, n: 'stellt' },
      { h: 3, min: 3, d: aufWeg(KREIS, s)[2], prop: ['lulaw', 'etrog'] },
      { b: los, d: aufWeg(KREIS, s)[2] },
      { w: bogen(s, s + runden * lang), v: 2.6, n: 'umgang' },
      { h: 8, min: 5, d: aufWeg(KREIS, s)[2] + OST, n: 'abschied' }, // »Schönheit dir, Altar!«
      { w: [...bogen(s, lang), VOR_KAMMER, KAMMER], v: 2.6 },
    ]);
  });
  // Beim Umgang rufen sie, beim Weggehen loben sie den Altar (Sukka 4:5)
  const ruft = (text) => m.label('arawaruf', text, 149, 60, HOEHE.kohanim + 17, 'mikdash', 'altar');
  if (T > los && T < los + um) ruft('»Ani waho, hoschia na!«');
  else if (T >= los + um && T < los + um + 14) ruft('»Schönheit dir, Altar! Schönheit dir, Altar!«');
}

// ---------- Tekiot an den Toren und am Rüsttag des Schabbat ----------
const TOR_OBEN = 189.6,
  TOR_UNTEN = 319;
/** Am Wallfahrtsfest gehen die beiden, die eben das Öffnen der Tore geblasen haben, zum oberen und zum unteren Tor. */
export const festtoene = (s, ab) => [
  { w: [[TOR_OBEN, M + s * 1.8]], v: 2.4 },
  { b: ab + 7, d: OST },
  { h: 8, min: 8, d: OST, clip: 'Trumpet', klang: 'tekiot', n: 'oben' },
  { w: [[TOR_UNTEN, M + s * 1.8]], v: 3 },
  { b: ab + 60, d: OST },
  { h: 8, min: 8, d: OST, clip: 'Trumpet', klang: 'tekiot', n: 'unten' },
  { h: 3, d: OST },
  { w: [[188, M + s * 1.8]], v: 3 },
];
/**
 * Sechs von der Mauer am Eck des Berges. arbeit = die erste (auf den Feldern hört man auf), beginnt = Tekia, Terua, Tekia;
 * dazwischen die zweite (die Läden schließen) und die dritte (man zündet die Lichter an).
 */
export function rufeVorSchabbat(arbeit, beginnt) {
  if (T < arbeit - 40 || T > beginnt + 60) return;
  const lichter = beginnt - min(720, (beginnt - arbeit) * 0.25),
    rufe = [arbeit, (arbeit + lichter) / 2, lichter],
    { x, y, z, turm } = TEKIAHAUS;
  for (const i of [0, 1]) {
    const ort = [x + i * 2.2 - 0.8, y - i * 0.4],
      d = SUED - 0.35;
    zeige(
      3868 + i,
      arbeit - 32 + i * 2,
      Infinity,
      [x, turm - 1],
      [
        { w: [[x, turm + 4], ort], prop: 'chazozra' },
        ...rufe.flatMap((t, k) => [
          { b: t, d },
          { h: 4, min: 4, d, clip: 'Trumpet', klang: 'tekia', laut: 3, n: 'ruf' + k },
        ]),
        { b: beginnt, d },
        { h: 9, min: 9, d, clip: 'Trumpet', klang: 'tekiot', laut: 3, n: 'schabbat' },
        { h: 3, d },
        { w: [[x, turm + 4], [x, turm - 1]] }, // prettier-ignore
      ],
      { boden: z },
    );
  }
}

// ---------- Die goldenen Leuchter ----------
/** Das Öl in den Schalen: hundertzwanzig Log an jedem Leuchter */
function oelspiegel() {
  for (const [x, y] of LEUCHTER)
    for (let i = 0; i < 4; i++) {
      const w = leiterwinkel(i);
      m.cylinder(x + Math.cos(w) * LEITER.schale, y + Math.sin(w) * LEITER.schale, HOEHE.nashim + 50.41, 1.04, 0.01, '#b8922a', 14, 1.04, WASSER); // prettier-ignore
    }
}
/** Sie brennen, sobald die Dochte im Öl liegen. */
export function leuchterflammen() {
  for (const [x, y] of LEUCHTER)
    for (let i = 0; i < 4; i++) {
      const w = leiterwinkel(i);
      m.fuege('flammen', { x: x + Math.cos(w) * LEITER.schale, y: y + Math.sin(w) * LEITER.schale, z: HOEHE.nashim + 50.1, breite: 2.6, hoehe: 4.6, licht: i ? 0 : 13 }); // prettier-ignore
    }
}
export const OELTRAEGER = 3920;
/**
 * Vier junge Kohanim an jedem Leuchter, jeder auf seiner Leiter und mit einem Krug von dreißig Log (Sukka 5:2; 52b). Oben gießen sie
 * das Öl in die Schale und legen den Docht ein, dann steigen sie herab. ANNAHME: eine Sprosse je gut einer Sekunde.
 */
export function leuchteroel(a) {
  const { unten, oben, hoch, sprossen } = LEITER,
    steigen = ((hoch - 1.1) / hoch) * (sprossen / 2) * 2.4, // Sekunden: zwei Sprossen in einem Durchgang der Bewegung
    u = (hoch - 1.1) / hoch,
    vor = 0.72; // so weit steht der Leib vor den Sprossen
  reihe(8, (i) => {
    const [cx, cy] = LEUCHTER[floor(i / 4)],
      w = leiterwinkel(i % 4),
      [c, s] = [Math.cos(w), Math.sin(w)],
      bei = (r) => [cx + c * r, cy + s * r],
      fuss = bei(unten + vor),
      kopf = bei(unten - (unten - oben) * u + vor),
      d = Math.atan2(-c, -s),
      innen = cy < M ? 57.4 : 77.6, // zwischen den Leuchtern hindurch
      zum = [
        ...[[180.2, 91.5], [180.2, M + 2], [189, M + 2], [206, M + 2]], // prettier-ignore
        [c < 0 ? 236 : 262, innen],
        [c < 0 ? 238 : 262, cy + s * 10],
        bei(unten + 2.6),
        fuss,
      ].filter(([x, y], k, p) => !k || Math.hypot(x - p[k - 1][0], y - p[k - 1][1]) > 0.05);
    const p = zeige(
      OELTRAEGER + i,
      a - 268 + i * 1.6,
      a + 240,
      [184, 91.5],
      [
        { w: zum, prop: 'gefaess', v: 3 },
        { b: a - 98 - steigen + (i % 4), d, n: 'unten' },
        { w: [kopf], hub: hoch * u, v: Math.hypot(kopf[0] - fuss[0], kopf[1] - fuss[1]) / steigen, blick: d, gang: 'Klettern', n: 'steigt' }, // prettier-ignore
        { h: 7, min: 7, d, hub: hoch * u, clip: 'Pour', einmal: 5, n: 'oel' },
        { h: 20, min: 16, d, hub: hoch * u, clip: 'Work', prop: undefined, n: 'docht' },
        { w: [fuss], hub: 0.01, v: Math.hypot(kopf[0] - fuss[0], kopf[1] - fuss[1]) / (steigen * 0.8), blick: d, gang: 'Klettern', n: 'herab' }, // prettier-ignore
        { w: [...zum.slice(0, -1).reverse(), [184, 91.5]], v: 3, hub: 0 },
      ],
    );
    if (p?.s.n === 'oel' && p.vor > 1.9 && p.vor < 4.2)
      guss(
        m,
        [...bei(LEITER.schale + 0.55), HOEHE.nashim + hoch * u + 2.5],
        [...bei(LEITER.schale), HOEHE.nashim + 50],
        '#e2c04a',
      );
  });
}

// ---------- Die Nächte des Wasserschöpfens ----------
/** Freude des Wasserschöpfens: die Nacht hindurch in der Esrat Naschim bis zum Hahnenruf (Sukka 5:2–4; 51b). */
export function simchaNacht({ a }, ruf) {
  // ruf = Hahnenruf am Morgen; die Tore der Asara hat man da schon geöffnet (Joma 1:8; Sukka 5:5)
  const ende = ruf + 78,
    vorher = a - min(400, f * 0.55); // so früh kommen die Ersten, damit der Hof zu Beginn voll ist
  if (T < min(vorher, a - 250) - 20 || T > ende + 800) return; // die Kohanim mit dem Öl kommen vor allen anderen
  const z = HOEHE.nashim;
  leuchteroel(a);
  if (T > a - 95 && T < ende + 300) oelspiegel();
  if (T > a - 82 && T < ende + 300) leuchterflammen();
  // Levi’im auf den fünfzehn Stufen
  reihe(40, (i) => {
    const r = 10.4 + (i % 5) * 1.5,
      w0 = -1.25 + ((i * 0.618) % 1) * 2.5,
      p = [192 + Math.cos(w0) * r, M + Math.sin(w0) * r],
      ins = ['kinor', 'nevel', 'chalil', 'kinor', 'zelazal', null, null, 'chalil'][i % 8],
      weg = [
        [180.2, 43.5],
        [180.2, M - 1.5 + (i % 4)],
        [188, M - 1.5 + (i % 4)],
        [200, M + (p[1] - M) * 0.4],
      ],
      // Lied um Lied, dazwischen eine Pause; dieselben Lieder für alle
      singt = T > a + 20 && T < ruf - 6 && (T - a) % 150 < 126;
    zeige(
      3700 + i,
      a - 50 + i * 1.1,
      Infinity,
      [184, 43.5],
      [
        { w: [...weg, p], v: 3 },
        { b: ruf + 20 + i * 0.6, d: OST, ...(singt ? (ins ? { instrument: ins } : { clip: 'Sing' }) : {}) },
        { w: [...weg.slice().reverse(), [184, 43.5]], v: 3 },
      ],
      { role: ins ? (singt ? 'musician' : 'levi') : 'singer' },
    );
  });
  // Mit dem Hahnenruf: Tekia, Terua, Tekia am oberen Tor, dann hinab bis zum Osttor (5:4)
  for (const s of [-1.6, 1.6])
    zeige(
      s < 0 ? 3930 : 3931,
      ruf - 40,
      Infinity,
      [184, 91.5],
      [
        {
          w: [
            [180.2, 91.5],
            [180.2, M + s],
            [187, M + s],
          ],
          prop: 'chazozra',
          v: 2.8,
        },
        { b: ruf, d: OST },
        { h: 8, min: 8, d: OST, clip: 'Trumpet', klang: 'tekiot', n: 'oben' },
        // Drei am unteren Tor, dem der Esrat Naschim (Rambam, Klei HaMikdasch 7:6). Die Mischna nennt dazu die zehnte Stufe und
        // den Hof; wer die Tekiot auf dem Altar zählt, wie hier mit Rambam, zählt die auf der Stufe nicht (Sukka 54a).
        { w: [[319, M + s]], v: 3 },
        { h: 8, min: 8, d: OST, clip: 'Trumpet', klang: 'tekiot', n: 'unten' },
        { w: [[325, M + s]], v: 2.4 },
        { h: 14, min: 14, d: WEST, starr: true, n: 'gewandt' }, // »Unsere Augen sind auf Ihn gerichtet«
        { w: [[333, M + s]], v: 2.4 },
      ],
    );
  // Fromme und Männer der Tat tanzen mit Fackeln in den Händen; nach je drei Minuten ruhen sie eine
  for (const [r, n, richtung, id] of [
    [9, 14, 1, 4000],
    [15, 22, -1, 4020],
  ])
    reihe(n, (i) => {
      const cx = 268,
        v = 1.9,
        takt = 240,
        von = a + 25,
        bogen = (t) => floor((t - von) / takt) * 180 * v + min(180, (t - von) % takt) * v,
        ort = (t) => (i / n) * 2 * Math.PI + (richtung * bogen(t)) / r,
        stelleBei = (q) => [cx + Math.cos(q) * r, M + Math.sin(q) * r],
        p0 = stelleBei(ort(von)),
        p1 = stelleBei(ort(ruf)),
        o = { role: i % 2 ? 'visitor' : 'scholar', frau: false, licht: i % 7 ? 0 : 0.6 },
        fackel = i % 2 ? undefined : 'fackel',
        aussen = (p) => [[cx + 17, p[1] < M ? M - 1 : M + 1]];
      if (T >= von && T < ruf) {
        const tanzt = (T - von) % takt < 180,
          q = ort(T),
          [x, y] = stelleBei(q);
        male(
          id + i,
          {
            x,
            y,
            hub: 0,
            d: tanzt ? (richtung > 0 ? -q : Math.PI - q) : Math.atan2(cx - x, M - y),
            geht: tanzt,
            dauer: 0,
            prop: fackel,
            s: { clip: tanzt || i % 3 ? undefined : 'Sing' },
          },
          o,
        );
        return;
      }
      // Die Fackeln werden am Ort entzündet und vor dem Heimweg gelöscht
      if (T < von)
        zeige(
          id + i,
          vorher - 15 + i * 1.7,
          von,
          CHULDA_O,
          [
            {
              w: [
                ...spur(HEREIN, i),
                ...INS_OSTTOR.slice(0, 3).map(([x, y]) => [x, y + (i % 3) - 1]),
                ...aussen(p0),
                p0,
              ],
              v: 3,
            },
            { b: von, d: Math.atan2(cx - p0[0], M - p0[1]), prop: fackel },
          ],
          o,
        );
      else
        zeige(
          id + i,
          ruf,
          Infinity,
          p1,
          [
            { b: ende - 6 + (i % 9), d: WEST, prop: fackel },
            { w: [...aussen(p1), ...INS_OSTTOR.slice(0, 3).reverse(), ...spur(HERUM, i)], v: 2.9, prop: undefined },
          ],
          o,
        );
    });
  // Männer unten; sie kommen von den Chulda-Toren und gehen nach dem Hahnenruf
  reihe(54, (i) => {
    const s = i % 2,
      p = [232 + ((i * 11) % 80), s ? 85.6 + (i % 4) * 2.2 : 43.2 + (i % 4) * 2.2];
    if (Math.hypot(p[0] - 250, p[1] - (s ? 90 : 45)) < 9) return;
    const schritte = [
      {
        w: [
          ...spur(HEREIN, i),
          ...INS_OSTTOR.slice(0, 3).map(([x, y]) => [x, y + (i % 5) * 0.7 - 1.4]),
          [319, s ? 83.4 : 51.6],
          [p[0], s ? 83.4 : 51.6],
          p,
        ],
        v: 3,
      },
      { b: ende + i * 0.8, d: s ? NORD : SUED, da: true },
      {
        w: [[p[0], s ? 83.4 : 51.6], [319, s ? 83.4 : 51.6], ...INS_OSTTOR.slice(0, 3).reverse(), ...spur(HERUM, i)],
        v: 2.9,
      },
    ];
    const q = T < vorher + i * 1.4 ? null : stelle(planen(CHULDA_O, schritte, vorher + i * 1.4), T);
    if (q?.s.da && i % 3 === 0 && (T - a + i * 7) % 60 < 34) q.s = { ...q.s, clip: 'Sing' };
    male(4100 + i, q, { role: 'visitor', frau: false });
  });
  // Frauen oben auf der Empore (Sukka 51b); die Treppen dorthin liegen in den Eckkammern
  reihe(44, (i) => {
    const s = i % 2,
      x = 234 + floor(i / 2) * 2.4,
      y = s ? 128.4 : 6.6;
    zeige(
      4200 + i,
      a - 40 + i,
      ende + 60 - i,
      [i < 22 ? 232 : 288, y],
      [
        { w: [[x, y]], v: 1.8 },
        { b: ende + 10, d: s ? NORD : SUED },
        { r: 1, d: s ? NORD : SUED },
      ],
      { role: 'visitor', frau: true, boden: z + 13.3 },
    );
  });
}
