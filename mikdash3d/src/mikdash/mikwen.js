// Die Mikwen: wo sie liegen, wie sie gebaut und ausgestattet sind.
//
// Wie in kammern.js ist jedes Bauteil nur einmal beschrieben. bau.js zeichnet daraus das Bild, kern/mikwen.js macht daraus
// für jeden Ort ein eigenes Gelände: Das große Gelände kennt an jeder Stelle nur einen Boden, diese Orte aber liegen auf
// einem Dach, über einem Tor, unter der Erde und außerhalb des Berges. Was einen Namen trägt, hält auf.
//
// Belegt ist, wo sie lagen und wozu sie dienten:
//   parwa    »auf ihrem Dach war das Beit HaTewila des Kohen Gadol an Jom Kippur« (Middot 5:3; Joma 3:3)
//   majim    »im Profanen, über dem Wassertor, und zur Seite seiner Kammer« (Joma 19a, 31a); Raschi: »auf der Mauer«.
//            Abaje rechnet: 20 Ellen das Tor, drei Ellen das Wasser, also liegt der Spiegel 23 Ellen über der Asara.
//   moked    unten, am Ende der »Mesiba, die unter der Bira geht« (Tamid 1:1; Middot 1:9)
//   oelberg  auf dem Har HaMischcha, »und ein Beit Tewila war dort« (Para 3:7)
//   stadt    in Jerusalem, mit einem Weg hinab und einem Weg herauf (Schekalim 8:2)
// Das Bad der Mezoraim (Middot 2:5; Negaim 14:8) steht in kammern.js, weil man es vom Hof aus betritt.
// ANNAHME sind alle Maße außer der Höhe des Bades über dem Wassertor, die Lage von Stufen, Bänken und Handtüchern, der
// Verlauf des Gangs und der Platz in der Stadt.
import { seite, tuchstange } from './kammern.js';
import { ASARA, HOEHE, REIHE, WAND } from './masse.js';
import { BRONZE, F, GOLDM, HOLZ, LEUCHT, MARMOR, PFLASTER, QUADER, STOFF, WASSER } from './stoffe.js';

const { PI, atan2, cos, min, sin } = Math,
  Z = HOEHE.kohanim,
  NORD = PI,
  SUED = 0,
  OST = PI / 2,
  WEST = -PI / 2,
  LEINEN = '#f2ede1',
  DUNKEL = '#17130f',
  FLACH = '#7fb2bd', // Wasser über den Stufen
  TIEF = '#2f6b7a';
/** Boden, auf dem man steht; die Höhe über dem Wassertor folgt aus Joma 31a */
export const BODEN = { parwa: Z + 16, majim: Z + 21.2, moked: -6, oelberg: 67.5, stadt: -8.5 };
export const SPIEGEL = Z + 23; // Joma 31a
export const EIGEN = Object.keys(BODEN);
/** Fläche jedes Ortes [x0, x1, y0, y1]; weiter hinaus geht man dort nicht. */
export const flaeche = (id, kammern = 'mischna') =>
  ({
    parwa: kammern === 'rambam' ? [REIHE.x0, REIHE.x1, 140, 154] : [REIHE.x0, REIHE.x1, -19, -5],
    majim: [111, 133, 135, 148],
    moked: [-9, 17, -29, 41],
    oelberg: [884, 912, 53, 82],
    stadt: [104, 146, 440, 463],
  })[id];

// ---------- Was mehrfach vorkommt ----------
const mische = (u) => {
  const teil = (c, i) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
  return '#' + [0, 1, 2].map((i) => Math.round(teil(FLACH, i) * (1 - u) + teil(TIEF, i) * u).toString(16).padStart(2, '0')).join(''); // prettier-ignore
};
/**
 * Becken: Wände, Stufen und Wasser. innen = [x0, x1, y0, y1]; rand, wasser, grund = Höhen; ab = Seite, von der die Stufen
 * hinabführen ('o', 'w', 'n', 's'); dicke der Wände. Über den Stufen ist das Wasser heller, dort ist es flach.
 */
export function becken(
  b,
  [x0, x1, y0, y1],
  { rand, wasser, grund, ab, dicke = 0.6, tritt = 0.8, unten = grund - 0.3 },
) {
  const w = x1 - x0,
    t = y1 - y0;
  if (dicke)
    for (const [x, y, bb, d] of [
      [x0 - dicke, y0 - dicke, w + 2 * dicke, dicke],
      [x0 - dicke, y1, w + 2 * dicke, dicke],
      [x0 - dicke, y0, dicke, t],
      [x1, y0, dicke, t],
    ])
      b.kasten(x, y, unten, bb, d, rand - unten, F.marmor, MARMOR);
  b.kasten(x0, y0, unten, w, t, grund - unten, F.marmor, MARMOR);
  const quer = ab === 'o' || ab === 'w',
    lang = quer ? w : t,
    n = min(6, Math.floor((lang - 1.6) / tritt)),
    streifen = (von, bis, z, h, farbe, stoff) => {
      if (ab === 'o') b.kasten(x1 - bis, y0, z, bis - von, t, h, farbe, stoff);
      else if (ab === 'w') b.kasten(x0 + von, y0, z, bis - von, t, h, farbe, stoff);
      else if (ab === 'n') b.kasten(x0, y0 + von, z, w, bis - von, h, farbe, stoff);
      else b.kasten(x0, y1 - bis, z, w, bis - von, h, farbe, stoff);
    };
  for (let i = 0; i < n; i++) {
    const oben = wasser + 0.14 - i * 0.55;
    streifen(i * tritt, (i + 1) * tritt, grund, Math.max(0.05, oben - grund), F.marmor, MARMOR); // die erste steht trocken
    if (i) streifen(i * tritt, (i + 1) * tritt, wasser - 0.02, 0.02, mische(i / n), WASSER);
  }
  streifen(n * tritt, lang, wasser - 0.02, 0.02, TIEF, WASSER);
}
export function bank(b, x, y, z, w, d, name = 'Bank für die Gewänder') {
  b.kasten(x + 0.1, y + 0.1, z, w - 0.2, d - 0.2, 0.75, F.stein2, QUADER);
  b.kasten(x, y, z + 0.75, w, d, 0.18, F.marmor, MARMOR);
  b.kasten(x, y, z, w, d, 1.2, null, 0, name);
}
/** Zusammengelegtes Gewand: eine Lage je Farbe */
export function gewand(b, x, y, z, farben, w = 1.3, d = 0.95) {
  farben.forEach((f, i) => b.kasten(x + (i % 2) * 0.05, y + (i % 3) * 0.03, z + i * 0.16, w - (i % 2) * 0.1, d - (i % 3) * 0.06, 0.15, f, STOFF)); // prettier-ignore
}
/** Goldener Krug mit Schale, um Hände und Füße zu heiligen (Joma 4:5) */
function kiton(b, x, y, z) {
  b.zeichne((m) => {
    m.cylinder(x, y, z, 0.5, 0.2, F.marmor, 12, 0.42, MARMOR);
    m.cylinder(x, y, z + 0.2, 0.3, 1.5, F.marmor, 12, 0.26, MARMOR);
    m.cylinder(x, y, z + 1.7, 0.75, 0.14, F.marmor, 16, 0.75, MARMOR);
    m.cylinder(x, y, z + 1.84, 0.28, 0.24, F.gold, 14, 0.66, GOLDM);
    m.cylinder(x, y, z + 1.98, 0.2, 0.34, F.gold, 12, 0.32, GOLDM);
    m.ellipsoid(x, y, z + 2.48, 0.36, 0.36, 0.34, F.gold, 14, 8, GOLDM);
    m.cylinder(x, y, z + 2.76, 0.16, 0.34, F.gold, 12, 0.24, GOLDM);
    m.beam([x + 0.2, z + 3.04, y], [x + 0.46, z + 2.5, y], 0.045, F.gold, 6, GOLDM);
  });
  b.rund(x, y, z, 0.8, 3, null, 0, 'Goldener Krug auf einem Ständer');
}
/** Kohlebecken; eisen: Eisenstücke liegen darin, mit denen man das Wasser wärmt (Rambam, Awodat Jom HaKippurim 2:4) */
function kohlebecken(b, x, y, z, eisen, licht = 0.7) {
  b.zeichne((m) => {
    for (let i = 0; i < 3; i++) {
      const w = (i / 3) * 2 * PI;
      m.beam([x + cos(w) * 0.75, z, y + sin(w) * 0.75], [x + cos(w) * 0.5, z + 1, y + sin(w) * 0.5], 0.07, F.bronze, 6, BRONZE); // prettier-ignore
    }
    m.cylinder(x, y, z + 0.85, 0.5, 0.45, F.bronze, 16, 0.95, BRONZE);
    for (let i = 0; i < 9; i++) {
      const w = i * 2.4,
        r = 0.2 + (i % 3) * 0.2;
      m.ellipsoid(x + cos(w) * r, y + sin(w) * r, z + 1.3, 0.2, 0.18, 0.14, i % 2 ? '#c9541c' : '#4a3a32', 7, 4, i % 2 ? LEUCHT : 0); // prettier-ignore
    }
    if (eisen)
      for (const [dx, dy] of [[-0.25, 0.1], [0.25, -0.15], [0.1, 0.35]]) m.box(x + dx - 0.16, y + dy - 0.12, z + 1.4, 0.32, 0.24, 0.2, '#e0662a', LEUCHT); // prettier-ignore
    m.fuege('flammen', { x, y, z: z + 1.35, breite: 0.7, hoehe: 0.55, licht });
  });
  b.rund(x, y, z, 0.95, 1.5, null, 0, 'Kohlebecken');
}
/** Öllampe in einer Mauernische; nx, ny zeigt in den Raum, raum = [x0, x1, y0, y1, oben] */
function wandlampe(b, x, y, z, nx, ny, raum, licht = 0.3) {
  b.zeichne((m) => {
    m.beam([x, z, y], [x + nx * 0.4, z, y + ny * 0.4], 0.07, F.bronze, 6, BRONZE);
    m.cylinder(x + nx * 0.45, y + ny * 0.45, z, 0.16, 0.2, F.bronze, 10, 0.3, BRONZE);
    m.fuege('flammen', { x: x + nx * 0.45, y: y + ny * 0.45, z: z + 0.18, breite: 0.35, hoehe: 0.55, licht, raum });
  });
}
/** Leuchte an einer Kette, mitten im Raum: Von dort streift das Licht keine Wand. */
export function haengelampe(b, x, y, D, oben, raum, licht) {
  b.zeichne((m) => {
    m.beam([x, oben, y], [x, D + 5.9, y], 0.04, F.bronze, 5, BRONZE);
    m.cylinder(x, y, D + 5.4, 0.2, 0.3, F.bronze, 12, 0.5, BRONZE);
    m.fuege('flammen', { x, y, z: D + 5.7, breite: 0.45, hoehe: 0.6, licht, raum });
  });
}
export const krug = (b, x, y, z, k = 1, farbe = '#b8794c') =>
  b.zeichne((m) => {
    m.cylinder(x, y, z, 0.18 * k, 0.12 * k, farbe, 10, 0.3 * k);
    m.ellipsoid(x, y, z + 0.42 * k, 0.36 * k, 0.36 * k, 0.36 * k, farbe, 12, 7);
    m.cylinder(x, y, z + 0.7 * k, 0.15 * k, 0.26 * k, farbe, 10, 0.19 * k);
  });
/** Unsichtbarer Rand der Fläche */
export function rand(b, [x0, x1, y0, y1], z) {
  for (const r of [
    [x0 - 3, y0 - 3, x1 - x0 + 6, 3],
    [x0 - 3, y1, x1 - x0 + 6, 3],
    [x0 - 3, y0, 3, y1 - y0],
    [x1, y0, 3, y1 - y0],
  ])
    b.kasten(r[0], r[1], z - 20, r[2], r[3], 60, null, 0, 'Rand');
}

// ---------- Die Orte ----------
const BAUTEN = {
  // Das Dach über Melach, Parwa und Madichin; der Turm der Mesiba und die Brüstung stehen in kammern.js.
  parwa(b, kammern) {
    const nord = kammern !== 'rambam',
      s = seite(b, nord),
      D = BODEN.parwa,
      { x0, x1, tief: T } = REIHE;
    // Öffnung in der Mauer der Asara: Hier hängt das Leinentuch zwischen ihm und dem Volk (Joma 3:6). ANNAHME
    s.kiste(148.4, 0, D - 1, 15.2, WAND, 2.6, F.stein, QUADER, 'Mauer der Asara');
    for (const x of [148.4, 161.6]) s.kiste(x, 0, D + 1.6, 2, WAND, 7.4, F.stein, QUADER);
    s.kiste(150.4, -0.2, D + 1.5, 11.2, WAND + 0.4, 0.2, F.sims, MARMOR);
    s.kiste(149.9, WAND + 0.16, D + 8.4, 12.2, 0.16, 0.16, F.zeder, HOLZ); // Stange für das Tuch
    // Das Becken steht auf dem Dach; von Osten steigt man hinauf und innen wieder hinab.
    const [u0, u1] = [s.Y(8.6), s.Y(13.4)].sort((p, q) => p - q);
    becken(b, [151.6, 158.4, u0, u1], { rand: D + 2.4, wasser: D + 2.05, grund: D - 0.8, unten: D, ab: 'o' });
    s.kiste(151, 8, D, 8, 6, 2.3, null, 0, 'Becken');
    const [p0, p1] = [s.Y(9.4), s.Y(12.6)].sort((p, q) => p - q);
    b.kasten(159, p0, D, 1.5, p1 - p0, 2, F.marmor, MARMOR, 'Stufen zum Becken', { steig: true });
    b.platte(159, 160.5, p0, p1, D + 2);
    b.treppe('Stufen zum Becken', 160.5, 163.2, p0, p1, D, D + 1.5, 'w', 3);
    // Bank, Handtücher, der goldene Krug und das Kohlebecken mit dem Eisen
    const [b0] = [s.Y(16.4), s.Y(17.8)].sort((p, q) => p - q);
    bank(b, 150.6, b0, D, 7.4, 1.4);
    gewand(b, 151, b0 + 0.2, D + 0.93, [LEINEN, '#e9e2d2', LEINEN, '#f7f3ea']);
    tuchstange(b, 146.6, min(s.Y(9), s.Y(13)), D, 4, true);
    kiton(b, 161.4, s.Y(7.4), D);
    kohlebecken(b, 147, s.Y(15.8), D, true);
    // nur für das Gelände: Mauer, Brüstung und Turm
    s.kiste(x0, WAND - 0.4, D, x1 - x0, 0.4, 1.7, null, 0, 'Mauer der Asara');
    s.kiste(x0, WAND, D, 0.8, T - WAND, 2, null, 0, 'Brüstung');
    s.kiste(x1 - 0.8, WAND, D, 0.8, T - WAND, 2, null, 0, 'Brüstung');
    s.kiste(x0, T - 0.8, D, x1 - x0, 0.8, 2, null, 0, 'Brüstung');
    b.rund(167.2, s.Y(14.9), D, 2.6, 7, null, 0, 'Turm der Mesiba');
  },
  // Über dem Wassertor: Das Becken steht genau auf dem Tor, in der Dicke der Mauer; davor seine Kammer.
  majim(b) {
    const D = BODEN.majim,
      [x0, x1, y0, y1] = [110, 134, 140, 149],
      oben = Z + 28;
    b.kasten(x0, y0, D - 1.2, x1 - x0, y1 - y0, 1.2, F.sims, MARMOR);
    b.kasten(117, 135, D - 1.2, 10, WAND, 0.3, F.sims, MARMOR);
    // zur Asara hin eine Brüstung, darüber offen: dort hängt das Leinentuch
    b.kasten(117, 135, D - 0.9, 10, 0.8, SPIEGEL + 0.5 - D + 0.9, F.stein, QUADER);
    b.kasten(116.8, 134.8, SPIEGEL + 0.5, 10.4, 1.2, 0.2, F.sims, MARMOR);
    b.kasten(116.6, 134.7, oben - 1.4, 10.8, 0.14, 0.14, F.zeder, HOLZ);
    becken(b, [117, 127, 135.8, 139.7], { rand: SPIEGEL + 0.4, wasser: SPIEGEL, grund: SPIEGEL - 3, unten: D - 0.9, ab: 'o', dicke: 0 }); // prettier-ignore
    b.kasten(117, 139.7, D - 0.9, 10, 0.5, SPIEGEL + 0.4 - D + 0.9, F.marmor, MARMOR, 'Becken');
    b.kasten(123.2, 140.2, D, 3.8, 1.6, 2, F.marmor, MARMOR, 'Stufen zum Becken', { steig: true });
    b.platte(123.2, 127, 140.2, 141.8, D + 2);
    b.treppe('Stufen zum Becken', 123.2, 127, 141.8, 144.2, D, D + 1.5, 'n', 3);
    // Wände mit Fenstern nach Süden, Zwischenwand zu seiner Kammer
    const fenster = [115, 120, 125, 130.7].map((x) => [x, 1.6, D + 2.6, D + 5]);
    b.mauer('Wand über dem Wassertor', false, x0, x1, y1 - 1.4, 1.4, D, oben, fenster, F.stein2, QUADER);
    b.mauer('Wand über dem Wassertor', true, y0, y1 - 1.4, x0, 1.4, D, oben, [], F.stein2, QUADER);
    b.mauer('Wand über dem Wassertor', true, y0, y1 - 1.4, x1 - 1.4, 1.4, D, oben, [], F.stein2, QUADER);
    b.mauer('Wand seiner Kammer', true, y0, y1 - 1.4, 128, 0.7, D, oben, [[145.6, 2.8, D, D + 5.4]], F.stein2, QUADER);
    b.kasten(x0 + 1.4, 142.2, D, 0.1, 2.2, 5, DUNKEL, 0); // Aufgang; wo er lag, ist nicht überliefert
    for (const y of [141.9, 144.4]) b.kasten(x0 + 1.4, y, D, 0.25, 0.3, 5.3, F.sims, MARMOR);
    b.kasten(x0 + 1.4, 141.9, D + 5, 0.25, 2.8, 0.3, F.sims, MARMOR);
    // Die Leitung vom Ejn Etam (Joma 31a mit Raschi)
    b.zeichne((m) => {
      m.beam([116.8, SPIEGEL + 1.7, 137.7], [118, SPIEGEL + 1.6, 137.7], 0.2, F.bronze, 10, BRONZE);
      m.beam([118, SPIEGEL + 1.55, 137.7], [118.3, SPIEGEL, 137.7], 0.13, '#9fd0dc', 8, WASSER);
    });
    tuchstange(b, 113, 140.7, D, 3.6);
    bank(b, 112, 146.1, D, 5.4, 1.4);
    gewand(b, 112.3, 146.3, D + 0.93, [LEINEN, '#e9e2d2', LEINEN]);
    kiton(b, 119.4, 146.3, D);
    haengelampe(b, 119.5, 143.5, D, oben, [111.4, 128, 135, 147.6, oben], 0.5);
    // Sturz über dem Lager: Er verdeckt, wo Mauerkrone und Torbau in die Kammer ragen, und schließt sie nach oben.
    b.kasten(128.6, 139.9, Z + 24.95, 4.1, 0.85, oben - Z - 24.95, F.stein2, QUADER);
    // Seine Kammer: Lager, Leuchte, eine Rolle, aus der man vor ihm liest (Joma 1:3)
    b.kasten(130.6, 140.3, D, 2, 4.2, 0.9, F.zeder, HOLZ, 'Lager');
    b.kasten(130.7, 140.4, D + 0.9, 1.8, 4, 0.3, '#d9cdb4', STOFF);
    b.kasten(130.8, 140.5, D + 1.2, 1.6, 0.9, 0.25, LEINEN, STOFF);
    b.kasten(129, 140.4, D, 1.1, 1.3, 1.7, F.zeder, HOLZ, 'Pult');
    b.zeichne((m) => {
      for (const u of [140.6, 141.4]) m.beam([129.15, D + 1.85, u], [129.95, D + 1.85, u], 0.12, F.schesch, 8, 0);
      m.quad([129.15, D + 1.8, 140.6], [129.15, D + 1.8, 141.4], [129.95, D + 1.8, 141.4], [129.95, D + 1.8, 140.6], '#f1e4c3', 0, [0, 1, 0]); // prettier-ignore
    });
    haengelampe(b, 130.2, 145.4, D, oben, [128.7, 132.6, 140, 147.6, oben], 0.4);
    b.kasten(111, 135, D, 6, 5.1, 6, null, 0, 'Mauer der Asara');
    b.kasten(127, 135, D, 6, 5.1, 6, null, 0, 'Mauer der Asara');
  },
  // Unter dem Beit HaMoked: Treppe, Gang, Tauchbad, Feuer und das Beit Kisse schel Kawod
  moked(b) {
    const D = BODEN.moked;
    stollen(b, D, GANG);
    for (let i = 0; i < 8; i++) {
      b.kasten(10 + i * 0.75, -25, D, 0.75, 2.4, (i + 1) * 0.5, F.sims, PFLASTER, 'Treppe hinauf', { steig: true });
      b.platte(10 + i * 0.75, 10.75 + i * 0.75, -25, -22.6, D + (i + 1) * 0.5);
    }
    b.kasten(15.9, -25, D + 4, 0.1, 2.4, 6, DUNKEL, 0);
    const lampe = (x, y, nx, ny, raum, h = 3.3) => wandlampe(b, x, y, D + h, nx, ny, raum);
    lampe(4, -26, 1, 0, [4, 10, -28, -20, D + 6]);
    lampe(12.6, -25, 0, 1, [10, 16, -25, -22.6, D + 9.6], 5.4);
    for (const y of [-16, -10.5, -5]) {
      lampe(5.4, y, 1, 0, [5.4, 8.6, -20, 3.2, D + 5]);
      lampe(8.6, y, -1, 0, [5.4, 8.6, -20, 3.2, D + 5]);
    }
    lampe(3, 0, 0, 1, [-2.6, 8.6, 0, 3.2, D + 5]);
    lampe(3, 3.2, 0, -1, [-2.6, 8.6, 0, 3.2, D + 5]);
    for (const y of [6.5, 12, 17.5]) {
      lampe(-2.6, y, 1, 0, [-2.6, 0.6, 0, 22, D + 5]);
      lampe(0.6, y, -1, 0, [-2.6, 0.6, 0, 22, D + 5]);
    }
    const raum = [-8, 18, 22, 40, D + 7.4];
    lampe(-8, 30, 1, 0, raum, 3.8);
    lampe(-3, 40, 0, -1, raum, 3.8);
    lampe(4.4, 40, 0, -1, raum, 3.8);
    // Tauchbad im Boden, Stufen von Norden
    becken(b, [-6, 2, 31, 38.4], { rand: D + 0.35, wasser: D - 0.35, grund: D - 3.6, ab: 'n', tritt: 0.9 });
    b.kasten(-6.6, 30.6, D, 9.2, 8.4, 0.4, null, 0, 'Tauchbad', { niedrig: true });
    tuchstange(b, 5, 34, D, 4.2, true, 4);
    bank(b, -7.4, 23, D, 1.4, 5);
    gewand(b, -7.3, 23.4, D + 0.93, ['#c9b48c', '#bda67c', '#d5c5a4'], 1.1, 1.1);
    gewand(b, -7.3, 25.6, D + 0.93, [LEINEN, '#ece5d6'], 1.1, 1.1);
    // »und ein Feuer war dort«
    b.zeichne((m) => {
      for (let i = 0; i < 12; i++) {
        const w = (i / 12) * 2 * PI;
        m.ellipsoid(14 + cos(w) * 1.6, 33 + sin(w) * 1.6, D + 0.2, 0.44, 0.4, 0.34, '#8f8470', 8, 5);
      }
      for (let i = 0; i < 6; i++) {
        const w = i * 1.05;
        m.beam([14 + cos(w) * 1.2, D + 0.15, 33 + sin(w) * 1.2], [14 - cos(w) * 0.3, D + 0.9, 33 - sin(w) * 0.3], 0.16, '#5a3f27', 6); // prettier-ignore
      }
      m.fuege('flammen', { x: 14, y: 33, z: D + 0.4, breite: 2, hoehe: 2.4, licht: 0.9, raum });
    });
    b.rund(14, 33, D, 2, 1.5, null, 0, 'Feuer');
    bank(b, 9.4, 38, D, 7, 1.4, 'Bank am Feuer');
    // »und ein Beit Kisse schel Kawod«: Die Tür steht einen Spalt offen, also ist niemand darin.
    b.mauer('Beit Kisse schel Kawod', false, 11, 18, 26.6, 0.6, D, D + 6, [[14.2, 2, D, D + 4.8]], F.stein2, QUADER);
    b.mauer('Beit Kisse schel Kawod', true, 22, 26.6, 11, 0.6, D, D + 6, [], F.stein2, QUADER);
    b.kasten(11, 22, D + 6, 7, 5.2, 0.25, F.eiche, HOLZ);
    b.kasten(13.2, 26.8, D, 2, 0.4, 4.8, null, 0, 'Tür des Beit Kisse');
    b.kasten(13.2, 26.75, D, 2, 0.05, 4.8, DUNKEL, 0);
    b.zeichne((m) => {
      const [u, v] = [cos(0.5) * 1.9, sin(0.5) * 1.9];
      m.quad([13.2, D, 27.2], [13.2 + u, D, 27.2 + v], [13.2 + u, D + 4.7, 27.2 + v], [13.2, D + 4.7, 27.2], F.eiche, HOLZ); // prettier-ignore
      m.ellipsoid(13.2 + u * 0.88, 27.24 + v * 0.88, D + 2.3, 0.1, 0.1, 0.16, F.bronze, 8, 5, BRONZE);
    });
    krug(b, 7.6, 23.4, D, 1.7, '#a86f49');
    krug(b, 8.9, 23, D, 1.4);
  },
  // Har HaMischcha: Beit Tewila, der Holzstoß »wie ein Turm« und die niedrige Brüstung nach Westen
  oelberg(b) {
    const D = BODEN.oelberg,
      [x0, x1, y0, y1] = flaeche('oelberg');
    const haus = [900.6, 911.2, 54.6, 67.4];
    // Terrasse, das Becken ausgespart
    const bad = [904.6, 909.6, 57.4, 64.6];
    um(b, [x0 - 1, x1 + 1, y0 - 1, y1 + 1], bad, D - 26, 26, F.stein2, QUADER);
    um(b, [x0 - 1, x1 + 1, y0 - 1, y1 + 1], bad, D - 0.02, 0.02, F.boden, PFLASTER);
    b.kasten(x0 - 1, y0 - 1, D, 1, y1 - y0 + 2, 1.1, F.sims, MARMOR, 'Brüstung');
    for (const y of [y0 - 1, y1]) b.kasten(x0, y, D, x1 - x0, 1, 1.1, F.sims, MARMOR, 'Brüstung');
    b.kasten(x1, y0 - 1, D, 1, y1 - y0 + 2, 5, F.stein2, QUADER, 'Mauer');
    const [hx, hx1, hy, hy1] = haus,
      name = 'Beit Tewila';
    b.mauer(name, false, hx, hx1, hy, 0.8, D, D + 6.6, [], F.stein2, QUADER);
    b.mauer(name, false, hx, hx1, hy1 - 0.8, 0.8, D, D + 6.6, [], F.stein2, QUADER);
    b.mauer(name, true, hy, hy1, hx1 - 0.8, 0.8, D, D + 6.6, [], F.stein2, QUADER);
    b.mauer(name, true, hy, hy1, hx, 0.8, D, D + 6.6, [[61, 7, D, D + 5.6]], F.stein2, QUADER);
    b.kasten(hx - 0.5, hy - 0.5, D + 6.6, hx1 - hx + 1, hy1 - hy + 1, 0.7, F.sims, MARMOR);
    becken(b, bad, { rand: D + 0.3, wasser: D - 0.35, grund: D - 3.4, ab: 'w', dicke: 0.4 });
    b.kasten(bad[0] - 0.4, bad[2] - 0.4, D, 5.8, 8, 0.35, null, 0, 'Tauchbad', { niedrig: true });
    tuchstange(b, 901.8, 65.9, D, 2.8, false, 2);
    bank(b, 901.8, 55.6, D, 2.4, 1.1);
    gewand(b, 902.1, 55.7, D + 0.93, [LEINEN, '#e9e2d2', LEINEN, '#f7f3ea'], 1.3, 0.85);
    wandlampe(b, 910.4, 56.4, D + 3.8, -1, 0, [hx + 0.8, hx1 - 0.8, hy + 0.8, hy1 - 0.8, D + 6.6], 0.9);
    // »Man legt das Holz wie einen Turm und öffnet darin Fenster, und seine Front ist nach Westen« (Para 3:8)
    const [tx, ty, w, t] = [892, 74, 5.4, 4.4],
      holz = ['#8d5a36', '#a8693f', '#7a5a3a', '#96744d']; // Zeder, Pinie, Zypresse, glatter Feigenbaum
    b.zeichne((m) => {
      for (let i = 0; i < 9; i++) {
        const z = D + 0.35 + i * 0.68,
          k = 1 - i * 0.045,
          n = 6;
        for (let j = 0; j < n; j++) {
          const f = holz[(i + j) % 4];
          if (i % 2) {
            const y = ty + ((j / (n - 1)) * 2 - 1) * (t / 2 - 0.3) * k;
            m.beam([tx - (w / 2) * k, z, y], [tx + (w / 2) * k, z, y], 0.33, f, 7, HOLZ);
          } else {
            const x = tx + ((j / (n - 1)) * 2 - 1) * (w / 2 - 0.3) * k;
            m.beam([x, z, ty - (t / 2) * k], [x, z, ty + (t / 2) * k], 0.33, f, 7, HOLZ);
          }
        }
      }
      for (const [y, z] of [
        [72.8, 1.1],
        [74.6, 1.1],
        [73.7, 3.1],
      ])
        m.box(tx - w / 2 - 0.28, y, D + z, 0.5, 0.75, 1, '#1d140d', 0); // Fenster // prettier-ignore
    });
    b.kasten(tx - w / 2 - 0.2, ty - t / 2, D, w + 0.4, t, 6.5, null, 0, 'Holzstoß');
    for (let i = 0; i < 7; i++) b.zeichne((m) => m.beam([898 + (i % 4) * 0.7, D + 0.3 + Math.floor(i / 4) * 0.55, 77.4], [898 + (i % 4) * 0.7, D + 0.3 + Math.floor(i / 4) * 0.55, 81], 0.3, holz[i % 4], 7, HOLZ)); // prettier-ignore
    b.kasten(897.6, 77.4, D, 2.9, 3.6, 1.6, null, 0, 'Holz');
  },
  // Eine Mikwe in Jerusalem, südlich des Berges: links hinab, rechts herauf, dazwischen eine niedrige Wand
  stadt(b) {
    const D = BODEN.stadt,
      [x0, x1, y0, y1] = flaeche('stadt'),
      schacht = [120, 128, 446, 459.4],
      stein = '#d6c6a2';
    um(b, [x0 - 1, x1 + 1, y0 - 1, y1 + 1], schacht, D - 20, 20, stein, PFLASTER);
    const w = 'Mauer';
    b.mauer(w, false, x0 - 1, x1 + 1, y0 - 1, 1, D, D + 3.4, [[124, 5, D, D + 3.4]], stein, QUADER);
    b.kasten(121.5, y0 - 1, D, 5, 1, 3, null, 0, 'Tor');
    for (const x of [120.7, 126.5]) b.kasten(x, y0 - 1.15, D, 0.8, 1.3, 5.6, F.sims, QUADER);
    b.kasten(120.3, y0 - 1.15, D + 5.6, 7.4, 1.3, 0.8, F.sims, QUADER);
    b.mauer(w, false, x0 - 1, x1 + 1, y1, 1, D, D + 5, [], stein, QUADER);
    b.mauer(w, true, y0, y1, x0 - 1, 1, D, D + 5, [], stein, QUADER);
    b.mauer(w, true, y0, y1, x1, 1, D, D + 5, [], stein, QUADER);
    // Brüstung um den Schacht
    for (const [x, y, bb, t] of [
      [119.4, 446, 0.6, 14],
      [128, 446, 0.6, 14],
      [120, 459.4, 8, 0.6],
    ])
      b.kasten(x, y, D, bb, t, 1.3, F.sims, MARMOR, 'Brüstung');
    // zehn Stufen, unten ein Absatz, dann das Wasser
    const n = 10,
      f = 0.55,
      tief = D - n * 0.5;
    b.kasten(120, 446, tief - 6, 8, 7.4, 6, stein, PFLASTER);
    for (let i = 0; i < n; i++) {
      const z = D - (i + 1) * 0.5;
      b.kasten(120, 446 + i * f, tief, 8, f, z - tief, i % 2 ? '#e2d5b6' : F.sims, PFLASTER, 'Stufen', { steig: true });
      b.platte(120, 128, 446 + i * f, 446 + (i + 1) * f, z);
      b.kasten(123.75, 446 + i * f, tief, 0.5, f, z - tief + 1.3, F.stein, QUADER, 'Wand zwischen den Wegen');
    }
    b.platte(120, 128, 446 + n * f, 460, tief);
    b.kasten(123.75, 446 + n * f, tief, 0.5, 453.4 - 446 - n * f, 1.3, F.stein, QUADER, 'Wand zwischen den Wegen');
    becken(b, [120, 128, 453.4, 459.4], { rand: tief + 0.1, wasser: tief - 0.3, grund: tief - 3.6, ab: 'n', dicke: 0 });
    b.kasten(120, 453.4, tief, 8, 6, 0.6, null, 0, 'Wasser', { niedrig: true });
    // Was man auf den Wegen findet (Schekalim 8:2)
    const auf = (i) => D - (i + 1) * 0.5;
    krug(b, 120.5, 446 + 3.5 * f, auf(3), 1);
    krug(b, 120.45, 446 + 6.5 * f, auf(6), 0.8, '#a4643c');
    krug(b, 127.5, 446 + 4.5 * f, auf(4), 1, '#c98f5e');
    // Raum zum Entkleiden: Dach auf Pfosten, Bank, Handtücher, Kohlebecken
    b.mauer('Wand', true, 441, 455, 145, 1, D, D + 5.6, [], stein, QUADER);
    for (const y of [441.4, 448, 454.4]) b.kasten(135, y, D, 0.5, 0.5, 5.6, F.zeder, HOLZ, 'Pfosten');
    b.kasten(134.4, 440.8, D + 5.6, 11.6, 14.6, 0.35, F.eiche, HOLZ);
    b.kasten(135, 447.6, D, 4, 0.2, 4.6, '#d9cdb4', STOFF, 'Vorhang');
    bank(b, 143.4, 442, D, 1.5, 5);
    gewand(b, 143.6, 442.3, D + 0.93, ['#c9b48c', '#8d6f94', '#d5c5a4'], 1.1, 1.2);
    gewand(b, 143.6, 444.4, D + 0.93, ['#6f86a0', '#d5c5a4'], 1.1, 1.2);
    tuchstange(b, 143.2, 449, D, 4.6, true, 4);
    kohlebecken(b, 139.6, 452.4, D, false);
    krug(b, 137, 442, D, 1.8, '#a86f49');
  },
};
/** Rechteck a ohne das Rechteck c darin */
function um(b, [x0, x1, y0, y1], [a0, a1, b0, b1], z, h, farbe, stoff) {
  b.kasten(x0, y0, z, x1 - x0, b0 - y0, h, farbe, stoff);
  b.kasten(x0, b1, z, x1 - x0, y1 - b1, h, farbe, stoff);
  b.kasten(x0, b0, z, a0 - x0, b1 - b0, h, farbe, stoff);
  b.kasten(a1, b0, z, x1 - a1, b1 - b0, h, farbe, stoff);
}

// Unter der Erde: [x0, x1, y0, y1, Höhe]
const GANG = [
    [4, 10, -28, -20, 6],
    [10, 16, -25, -22.6, 9.6],
    [5.4, 8.6, -20, 3.2, 5],
    [-2.6, 5.4, 0, 3.2, 5],
    [-2.6, 0.6, 3.2, 22, 5],
    [-8, 18, 22, 40, 7.4],
  ],
  BECKEN_MOKED = [-6, 2, 31, 38.4];
/** Räume im Fels: Boden, Decke und überall dort eine Wand, wo kein anderer Raum anschließt */
function stollen(b, D, raeume) {
  const werte = (i) => [...new Set([...raeume, BECKEN_MOKED].flatMap((r) => [r[i], r[i + 1]]))].sort((p, q) => p - q),
    [X, Y] = [werte(0), werte(2)],
    hoch = (x, y) => raeume.find(([a, c, d, e]) => x > a && x < c && y > d && y < e)?.[4] ?? 0,
    F_WAND = '#cbbd9c',
    F_DECKE = '#a99b7e';
  for (let i = 0; i < X.length - 1; i++)
    for (let j = 0; j < Y.length - 1; j++) {
      const [x0, x1, y0, y1] = [X[i], X[i + 1], Y[j], Y[j + 1]],
        [mx, my] = [(x0 + x1) / 2, (y0 + y1) / 2],
        h = hoch(mx, my);
      if (!h) continue;
      const [a0, a1, b0, b1] = BECKEN_MOKED,
        nass = mx > a0 && mx < a1 && my > b0 && my < b1;
      if (!nass) b.kasten(x0, y0, D - 0.4, x1 - x0, y1 - y0, 0.4, F.boden, PFLASTER);
      b.kasten(x0, y0, D + h, x1 - x0, y1 - y0, 0.4, F_DECKE, QUADER);
      for (const [nx, ny] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        // prettier-ignore
        const nah = hoch(mx + nx * ((x1 - x0) / 2 + 0.01), my + ny * ((y1 - y0) / 2 + 0.01));
        if (nah >= h) continue;
        const d = 1,
          k = nx
            ? [nx > 0 ? x1 : x0 - d, y0 - (nah ? 0 : 0.4), d, y1 - y0 + (nah ? 0 : 0.8)]
            : [x0 - (nah ? 0 : 0.4), ny > 0 ? y1 : y0 - d, x1 - x0 + (nah ? 0 : 0.8), d];
        b.kasten(k[0], k[1], D + (nah || -0.4), k[2], k[3], h - (nah || -0.4) + 0.4, F_WAND, QUADER, 'Wand des Gangs');
      }
    }
}

/** Ein Ort allein, mit dem unsichtbaren Rand: für das Gelände in kern/mikwen.js */
export function baueMikwe(b, id, kammern) {
  BAUTEN[id](b, kammern);
  rand(b, flaeche(id, kammern), BODEN[id]);
}
/** Alle Orte: für das Bild */
export function baueMikwen(b, kammern) {
  for (const id of EIGEN) BAUTEN[id](b, kammern);
}
/** Wo kein Baum stehen darf */
export const freiVonBaeumen = (x, y) =>
  (x > 868 && x < 928 && y > 38 && y < 96) || (x > 96 && x < 154 && y > 430 && y < 474);

// ---------- Das Leinentuch ----------
/**
 * »Man breitete ein Leinentuch zwischen ihm und dem Volk aus« (Joma 3:4, 3:6). offen 0 … 1: wie weit es zugezogen ist.
 * @param id 'parwa' oder 'majim'
 */
export function zeichneTuch(m, id, kammern, zu) {
  if (zu < 0.02) return;
  const parwa = id === 'parwa',
    [x, breite] = parwa ? [150, 12] : [116.8, 10.4],
    y = parwa ? (kammern === 'rambam' ? ASARA.y1 + 5.24 : -5.24) : 134.72,
    [unten, oben] = parwa ? [BODEN.parwa + 0.9, BODEN.parwa + 8.5] : [SPIEGEL - 0.6, Z + 26.7],
    n = 20;
  for (let i = 0; i < n; i++) {
    const w = (breite * zu) / n;
    m.box(x + i * w, y - 0.05 - (i % 2) * 0.09, unten, w, 0.1 + (i % 2) * 0.1, oben - unten, i % 2 ? '#fbf9f3' : '#f0ebdf', STOFF); // prettier-ignore
  }
}
/** Was man ihm bringt: goldene oder weiße Gewänder, auf der Bank; art 'gold' | 'weiss' */
export function zeichneGewaender(m, id, kammern, art) {
  const b = { kasten: (x, y, z, w, d, h, f, s) => m.box(x, y, z, w, d, h, f, s) },
    [x, y] = id === 'majim' ? [114.6, 146.3] : [154.6, kammern === 'rambam' ? ASARA.y1 + 16.6 : -17.6],
    z = BODEN[id] + 0.93;
  if (art === 'weiss') return gewand(b, x, y, z, ['#fdfcf8', '#f6f2e8', '#fdfcf8', '#f6f2e8', '#fdfcf8'], 1.6, 1);
  gewand(b, x, y, z, [F.schesch, '#efe9da', F.techelet, F.techelet, F.argaman], 1.6, 1);
  m.box(x + 0.3, y + 0.15, z + 0.8, 1, 0.7, 0.16, F.gold, GOLDM);
  m.box(x + 0.5, y + 0.3, z + 0.96, 0.6, 0.12, 0.1, F.gold, GOLDM); // Ziz
}

// ---------- Wo man steht ----------
const zu = (x, y, zx, zy, neige = 0) => [x, y, atan2(zx - x, zy - y), neige];
/** Plätze jedes Ortes: [x, y, Blick, Neigung] */
export function plaetzeDerMikwe(id, kammern = 'mischna') {
  if (id === 'parwa') {
    const y = (t) => (kammern === 'rambam' ? ASARA.y1 + t : -t),
      hof = kammern === 'rambam' ? NORD : SUED;
    return {
      an: [163.4, y(9.4), WEST - 0.15 * (hof === SUED ? -1 : 1), -0.12],
      fenster: [156, y(6.4), hof, -0.16],
      becken: [159.8, y(11), WEST, -0.5],
      bank: zu(160.2, y(15.4), 155.4, y(17.2), -0.3),
      krug: zu(163, y(8.2), 161.4, y(7.4), -0.3),
      weiss: zu(160.4, y(15.4), 156, y(15.3), -0.06),
      gadol: [158.8, y(6.5), OST],
      gadolWeiss: [155.8, y(15.2), OST],
      gadolBecken: [159.8, y(11), WEST],
      eins: [149.2, y(7.2), hof],
      zwei: [148.8, y(15.4), hof],
      mesiba: [165.6, y(11.4), WEST],
    };
  }
  return {
    majim: {
      an: [113.6, 144, 1.75, -0.1],
      fenster: [125.2, 141.1, NORD - 0.25, -0.22],
      becken: zu(126.6, 142, 121.4, 137.7, -0.4),
      bank: zu(115, 144.4, 115.2, 146.8, -0.45),
      kammer: zu(129.9, 146.4, 130.6, 141, -0.2),
      gadol: [121.6, 142.4, WEST],
      gadolBecken: [125.6, 141.1, NORD],
      eins: [121.7, 146.6, SUED],
      zwei: [125.6, 146.4, SUED],
    },
    moked: {
      an: [7, -24, SUED, -0.02],
      gang: [7, -14, SUED, -0.02],
      tuer: zu(13.4, 30, 14.2, 27, 0),
      becken: [-2, 29.7, SUED, -0.42],
      tuch: zu(7.4, 35.6, 5.2, 36, -0.08),
      feuer: zu(9.8, 33.6, 14, 33, -0.2),
      treppe: [8.6, -23.8, OST, 0.1],
    },
    mezoraim: {
      an: [207, 27, 2.6, -0.2],
      becken: [216.7, 15, WEST, -0.42],
      tuch: zu(222.6, 14.6, 220.4, 14.6, -0.1),
      nikanor: [195.6, 67.5, WEST, 0.06],
    },
    oelberg: {
      an: [894, 62, WEST, -0.04],
      blick: [885.4, 67.5, WEST, -0.045],
      kohen: zu(894.4, 66, 891.6, 65, -0.02),
      becken: [903.2, 61, OST, -0.4],
      stoss: zu(885.4, 75.6, 892, 74, 0),
      priester: [891.4, 64.6, OST],
      priesterBad: [897.4, 63.6, WEST],
      haus: zu(892, 65, 898.4, 63, -0.04),
      zaken1: [890.4, 67, NORD],
      zaken2: [889.6, 57.4, 0.9],
      zaken3: [893.2, 68.4, NORD],
    },
    stadt: {
      an: [124, 442.4, SUED, -0.22],
      bank: zu(139.8, 446.2, 144, 444.2, -0.2),
      hinab: [121.9, 444.9, SUED, -0.5],
      unten: [121.9, 452.3, SUED, -0.42],
      herauf: [126.1, 452.3, NORD, 0.2],
      tuch: zu(141, 451, 143.2, 451.2, -0.1),
      haus: [124, 443.2, NORD, 0.2],
      eins: [113.6, 445.6, OST],
      zwei: [112.4, 447.6, OST - 0.4],
    },
  }[id];
}
