// Der Blutdienst am äußeren Mizbeach, wie er zu sehen ist: Schechita am Ring, Empfangen, die Würfe an die Ecken, der Rest
// auf dem Jesod, die Hörner; dazu das Enthäuten und die Glieder. Nur Orte, Maße und Zeichnen; wann etwas geschieht, sagen
// tageslauf.js, dienst.js und der Kern (kern/rollen/tamid.js).
//
// Belegt: Ort und Art der Gaben (Sewachim 5; Tamid 4:1–3; Middot 3:1–2; Rambam, Maase HaKorbanot 5). ANNAHME sind Umriss
// und Größe der Flecken. Zeichnen heißt hier immer: in ein Netz mit quad, beam, ellipsoid … (scene/mesh3d.js).
import { ALTAR, HOEHE, LOECHER } from './masse.js';
export { SCHALEN } from './masse.js';
export { FRISCH };
import { KALK, WASSER } from './stoffe.js';

const { sin, cos, min, max, floor } = Math,
  A = ALTAR,
  FRISCH = '#8c1216',
  DUNKEL = '#661c18';
const TON = ['#8c1216', '#7c1415', '#6c1514', DUNKEL];
/** Farbe nach Alter: 0 = eben gesprengt, 1 = getrocknet */
export const ton = (alt) => TON[max(0, min(3, floor(alt * 4)))];
/** Der Anfang der Farbstufe, zu der dieses Alter gehört */
export const stufe = (alt) => max(0, min(3, floor(alt * 4))) / 4;
const klemme = (v) => max(0, min(1, v));
/** Feste, unregelmäßige Zahl von 0 bis 1 */
export const wuerfel = (i) => {
  const v = sin(i * 91.7 + 13.1) * 9631.17;
  return v - floor(v);
};

// ---------- Ecken und Hörner ----------
/**
 * Die vier Ecken der Wand zwischen Jesod und Sowew; [sx, sy] zeigt nach außen. An der Südostecke ist kein Jesod
 * (Middot 3:1; Sewachim 53b), deshalb wird dort bei Ola und Schelamim nicht gesprengt.
 */
export const ECKEN = {
  nordost: { x: A.x1 - A.einzug, y: A.y0 + A.einzug, sx: 1, sy: -1 },
  nordwest: { x: A.x0 + A.einzug, y: A.y0 + A.einzug, sx: -1, sy: -1 },
  suedwest: { x: A.x0 + A.einzug, y: A.y1 - A.einzug, sx: -1, sy: 1 },
  suedost: { x: A.x1 - A.einzug, y: A.y1 - A.einzug, sx: 1, sy: 1 },
};
/** Wo man beim Sprengen steht: auf dem Boden, der Ecke gegenüber, damit das Blut beide Wände trifft */
export const STAND = {
  nordost: [167.3, 58.2],
  suedwest: [130.7, 94.8],
};
export const blickZu = ([x, y], e) => Math.atan2(e.x - x, e.y - y);
/** Mitte des Horns auf jeder Ecke: eine Elle im Geviert (Middot 3:1), innerhalb des Umgangs */
export const HOERNER = Object.fromEntries(
  Object.entries(ECKEN).map(([n, e]) => [
    n,
    { x: e.x - e.sx * (A.einzug + 0.5), y: e.y - e.sy * (A.einzug + 0.5), sx: e.sx, sy: e.sy },
  ]),
);
/** Reihenfolge an den Hörnern beim Chatat, vom Aufgang her rechts herum (Sewachim 5:3) */
export const HORNFOLGE = ['suedost', 'nordost', 'nordwest', 'suedwest'];
/** Der südliche Jesod; dort sind die zwei Löcher »wie feine Nasenlöcher« (Middot 3:2; Joma 5:6). */
export const RESTORT = { x: A.x0 + 0.5, y: A.y1 - 0.45, stand: [133.5, 94.6] };

/**
 * »Er hebt die Hand und gießt auf den Jesod, und es fließt in die Schitin« (Rambam, Maase HaKorbanot 2:1): Er steht oben
 * nördlich neben dem Horn, und der Strahl fällt am Horn vorbei in das vordere der beiden Löcher (LOECHER).
 */
export const WEINORT = { stand: [135, 88.6], x: LOECHER[0][0], y: LOECHER[0][1] };
/** Die Öffnung des Krugs dabei: [x, y, z] */
export const WEINMUND = [134.54, 89.62, A.z + A.maaracha + 1.7];
export const WEINROT = '#5b1230';

/** Punkt auf einer der beiden Wände an der Ecke e: wand 0 = die Wand mit Blick nach Osten/Westen, 1 = Norden/Süden */
const anWand = (e, wand, weit, hoch, ab = 0.02) =>
  wand ? [e.x - e.sx * weit, A.z + hoch, e.y + e.sy * ab] : [e.x + e.sx * ab, A.z + hoch, e.y - e.sy * weit];
const normale = (e, wand) => (wand ? [0, 0, e.sy] : [e.sx, 0, 0]);

const MITTE = 2.95, // Höhe über dem Hof: deutlich unter dem Faden, der bei 29 Tefachim läuft
  BREIT = 1.75;
/**
 * Das Blut eines Wurfs. Er trifft die Kante und liegt wie ein Winkel (»wie ein Gam«) auf beiden Wänden zugleich; zwei
 * Würfe an gegenüberliegenden Ecken ergeben so vier (Sewachim 5:4; 53b; Rambam, Maase HaKorbanot 5:6).
 * @param u 0 … 1: wie weit es sich ausgebreitet hat und herabgelaufen ist
 * @param alt 0 … 1: trocknet
 * @param mitte Höhe über dem Hof
 */
export function wurfspur(m, name, u = 1, alt = 0, saat = 0, klein = 1, mitte = MITTE) {
  const e = typeof name === 'string' ? ECKEN[name] : name,
    farbe = ton(alt),
    auf = klemme(u * 2.4) * klein,
    N = 16,
    kante = -0.02; // bis über die Ecke, damit beide Wände lückenlos zusammenhängen
  /** Unregelmäßiger, rundlicher Fleck aus sechs Ecken, in Wurfrichtung gestreckt */
  const tropfen = (wand, n, w, h, g, lang) => {
    const p = Array.from({ length: 6 }, (_, i) => {
      const a = (i / 6) * 2 * Math.PI;
      return anWand(e, wand, max(kante, w + cos(a) * g * lang), h + sin(a) * g, 0.024);
    });
    for (const [i, j] of [[0, 1], [3, 4]]) m.quad(p[i], p[j], p[(j + 1) % 6], p[(j + 2) % 6], farbe, 0, n); // prettier-ignore
  };
  for (const wand of e.waende || [0, 1]) {
    const n = normale(e, wand),
      s = saat * 40 + wand * 17 + e.sx * 3 + e.sy * 5,
      rand = (a, oben) => {
        const welle = 0.8 + 0.13 * sin(a * 9 + s) + 0.1 * sin(a * 21 + s * 2.3 + oben) + 0.06 * sin(a * 43 + s);
        return mitte + (oben ? 0.78 : -0.74) * Math.pow(1 - a * a, 0.7) * welle * auf;
      };
    for (let i = 0; i < N; i++) {
      const [a, b] = [i / N, (i + 1) / N],
        [x, y] = [a, b].map((v) => (v ? v * BREIT * auf : kante));
      m.quad(anWand(e, wand, x, rand(a, 0)), anWand(e, wand, y, rand(b, 0)), anWand(e, wand, y, rand(b, 1)), anWand(e, wand, x, rand(a, 1)), farbe, 0, n); // prettier-ignore
    }
    // Spritzer ringsum, nach außen kleiner
    for (let i = 0; i < 34; i++) {
      const weit = 0.75 + wuerfel(s + 50 + i) ** 1.6 * 0.95,
        a = (wuerfel(s + 70 + i) - 0.5) * 2.5;
      tropfen(
        wand,
        n,
        cos(a) * weit * BREIT * auf,
        min(4.6, mitte + sin(a) * weit * 1.15 * auf),
        (0.02 + wuerfel(s + 90 + i) * 0.055) * (1.7 - weit * 0.75),
        1 + 0.9 * cos(a),
      );
    }
    // Es läuft herab bis auf den Jesod.
    for (let i = 0; i < 11; i++) {
      const a = wuerfel(s + 120 + i) * 0.86,
        lang = klemme(u * 1.3 - 0.3 - wuerfel(s + 130 + i) * 0.35),
        oben = rand(a, 0) + 0.12,
        unten = oben - (oben - A.jesod) * lang * (0.2 + 0.8 * wuerfel(s + 140 + i) ** 1.4),
        w = a * BREIT * klein,
        g = 0.012 + wuerfel(s + 150 + i) * 0.026;
      if (!lang) continue;
      m.quad(anWand(e, wand, w - g * 0.7, unten, 0.022), anWand(e, wand, w + g * 0.7, unten, 0.022), anWand(e, wand, w + g * 1.7, oben, 0.022), anWand(e, wand, w - g * 1.7, oben, 0.022), farbe, 0, n); // prettier-ignore
      tropfen(wand, n, w, unten, g * 1.25, 1);
    }
  }
}
/** Der Wurf in der Luft: Aus dem Gefäß fächert er auf und trifft beide Wände im selben Augenblick. u 0 … 1 */
export function wurfstrahl(m, name, [vx, vy, vz], u) {
  if (u <= 0 || u >= 1) return;
  const e = ECKEN[name],
    ende = klemme(u * 1.7),
    anfang = klemme(u * 1.7 - 0.7);
  for (let i = 0; i < 7; i++) {
    const wand = i % 2,
      z = anWand(e, wand, i === 6 ? 0 : 0.25 + floor(i / 2) * 0.6, MITTE + (wuerfel(i) - 0.5) * 1.3),
      ort = (t) => [vx + (z[0] - vx) * t, vz + (z[1] - vz) * t + sin(t * Math.PI) * 0.35, vy + (z[2] - vy) * t];
    for (let k = 0; k < 6; k++) {
      const [a, b] = [k / 6, (k + 1) / 6].map((v) => anfang + (ende - anfang) * v);
      if (b - a > 0.005) m.beam(ort(a), ort(b), 0.045 + 0.025 * wuerfel(i + k), FRISCH, 5);
    }
  }
}
/** Eine Gabe mitten an der Nordwand, dem Jesod gegenüber: zwei gespiegelte Hälften */
export function wandspur(m, x, u, alt = 0.2) {
  for (const sx of [-1, 1]) wurfspur(m, { x, y: ECKEN.nordost.y, sx, sy: -1, waende: [1] }, u, alt, 9);
}
/**
 * Ein dünner Strahl vom Rand eines Gefäßes bis (x, y, unten), im Bogen, wie etwas fällt: seitwärts gleichmäßig, abwärts immer
 * schneller; n = Stücke
 */
export function guss(m, [vx, vy, vz], [x, y, unten], farbe = FRISCH, dick = 0.05, n = 6) {
  const ort = (u) => [vx + (x - vx) * u, vz + (unten - vz) * u * (0.12 + 0.88 * u), vy + (y - vy) * u];
  for (let i = 0; i < n; i++)
    m.beam(ort(i / n), ort((i + 1) / n), dick * (1 - (0.4 * i) / n), farbe, 6, farbe === FRISCH ? 0 : WASSER);
}
/** Der Strahl aus dem Gefäß dessen, der bei RESTORT.stand den Rest ausgießt: in das südliche der beiden Löcher; mehr = so viel höher liegt der Jesod (drittes Haus) */
export const RESTMUND = [RESTORT.stand[0] - 0.1, RESTORT.stand[1] - 1.05, HOEHE.kohanim + 1.75];
export const restguss = (m, mehr = 0) => guss(m, RESTMUND, [...LOECHER[1], A.z + A.jesod + mehr]);
/** Das übrige Blut auf dem südlichen Jesod; es läuft zu den beiden Löchern und weiter zum Kanal (Middot 3:2). */
export function rest(m, u = 1, alt = 0) {
  const z = A.z + A.jesod + 0.012 + 0.005 * (1 - klemme(alt)), // Frisches liegt auf Getrocknetem
    f = ton(alt),
    k = klemme(u);
  if (!k) return;
  // Eine unregelmäßige Lache rings um die Löcher, südlich länger als breit; der Stein neigt sich zu ihnen
  const N = 16,
    mitte = [A.x0 + 0.34, A.y1 - 0.43],
    rand = Array.from({ length: N }, (_, i) => {
      const a = (i / N) * 2 * Math.PI,
        r = (0.8 + 0.3 * wuerfel(i + 7)) * (0.35 + 0.65 * k);
      return [max(A.x0 + 0.03, mitte[0] + cos(a) * r * 0.3), z, min(A.y1 - 0.03, mitte[1] + sin(a) * r * 0.36)];
    });
  for (let i = 0; i < N; i += 2)
    m.quad([mitte[0], z, mitte[1]], rand[i], rand[i + 1], rand[(i + 2) % N], f, 0, [0, 1, 0]);
}
/**
 * Blut an einem Horn: beim Chatat streicht der Kohen es mit dem Zeigefinger an die Spitze des Horns und taucht für jedes
 * Horn neu ein (Wajikra 4:25; Sewachim 5:3; Rambam, Maase HaKorbanot 5:7–8). Es sitzt auf der Kante, über dem Faden.
 */
export function hornspur(m, name, u = 1, alt = 0) {
  const h = HOERNER[name],
    e = { x: h.x + h.sx * 0.5, y: h.y + h.sy * 0.5, sx: h.sx, sy: h.sy },
    oben = A.hoerner - 0.06,
    lang = 0.5 * klemme(u);
  if (!lang) return;
  for (const wand of [0, 1]) {
    const n = normale(e, wand);
    m.quad(anWand(e, wand, 0, oben - lang), anWand(e, wand, 0.16, oben - lang * 0.8), anWand(e, wand, 0.2, oben), anWand(e, wand, 0, oben), ton(alt), 0, n); // prettier-ignore
  }
}

// ---------- Am Ring ----------
/** Maße der Figuren im Bild: Meter der Modelle → Ellen (scene/three/figuren.js) */
const MENSCH = 1.94,
  LAMM = 1.5;
/**
 * Alle Plätze an einem Ring: Der Hals liegt im Ring, Kopf nach Süden, Gesicht und Füße nach Westen; der Schochet steht im
 * Osten und schaut nach Westen (Tamid 4:1). Der Empfangende steht ihm gegenüber, die anderen halten.
 */
export function amRing([rx, ry]) {
  const hals = [rx, ry + 0.25];
  return {
    hals,
    lamm: { x: rx - 0.62 * LAMM, y: hals[1] - 0.52 * LAMM, d: 0, k: 0.86 },
    schochet: [rx + 0.46 * MENSCH, hals[1], -Math.PI / 2],
    empfaengt: [rx - 0.66 * MENSCH, hals[1] + 0.35, Math.PI / 2],
    haelt: [
      [rx - 1.05 * LAMM - 0.45 * MENSCH, hals[1] - 0.62 * LAMM, Math.PI / 2], // Vorder- und Hinterfuß
      [rx + 0.55 * MENSCH, hals[1] - 0.8 * LAMM, -Math.PI / 2], // Rücken
      [rx - 0.35 * LAMM, hals[1] - 1.1 * LAMM - 0.5 * MENSCH, 0], // Hüfte
    ],
  };
}
/** Das liegende Tier; u 0 … 1 = wie weit es niedergelegt ist, still = nach der Schechita. Ein Auftrag für tier3(). */
export function liegend(platz, u = 1, still = false) {
  const { x, y, d, k } = platz,
    a = klemme(u);
  return {
    x: x + (1 - a) * 0.62 * LAMM,
    y,
    z: HOEHE.kohanim + 0.13 * LAMM * a * k,
    dreh: d,
    k,
    roll: (-Math.PI / 2) * a,
    clip: a < 0.5 ? 'Idle' : still ? 'Still' : 'Held',
  };
}
/** Was am Ring vom Schnitt an zu sehen ist: das Blut, das ins Gefäß fließt, und wenig davon auf dem Marmor */
export function schnittblut(m, [hx, hy], u, fliesst) {
  const z = HOEHE.kohanim;
  if (fliesst)
    for (const s of [-0.05, 0.04])
      guss(m, [hx - 0.12, hy + s, z + 0.52], [hx - 0.36, hy + 0.14 + s, z + 0.4], FRISCH, 0.035);
  const g = klemme(u);
  if (!g) return;
  m.ellipsoid(hx - 0.02, hy + 0.05, z + 0.07, 0.3 * g, 0.24 * g, 0.008, ton(u - 1), 12, 3);
  for (let i = 0; i < 5; i++)
    m.ellipsoid(hx - 0.35 + wuerfel(i) * 0.7, hy - 0.15 + wuerfel(i + 9) * 0.6, z + 0.066, 0.05 * g, 0.04 * g, 0.006, ton(u - 1), 7, 2); // prettier-ignore
}

// ---------- Enthäuten und Zerlegen (Tamid 4:2–3; Middot 3:5) ----------
/** Haken an der Zwergsäule i (0 … 7) und der Marmortisch davor */
export const HAKEN = (i) => ({ x: 130.5 + i * 5.2 + 1.3, y: 10, z: HOEHE.kohanim + 3.7, tisch: [129 + i * 5.2, 23] });
/** Das Tier am Haken, noch im Fell; Auftrag für tier3() */
export const amHaken = ({ x, y, z }, k = 0.86) => ({
  x,
  y: y + 0.62,
  z: z - 1.35 * k,
  dreh: Math.PI,
  neige: Math.PI / 2,
  k,
  clip: 'Hang',
});
const FLEISCH = '#b0675a',
  FETT = '#ead9b6',
  BEIN = '#dccab0';
/** Das enthäutete Tier am Haken; wenig = Kopf und Keulen sind schon abgenommen */
export function rumpf(m, { x, y, z }, wenig = false) {
  const o = y + 0.45;
  for (const s of [-1, 1]) {
    m.beam([x + s * 0.1, z - 0.05, o - 0.1], [x + s * 0.17, z - 0.75, o], 0.07, BEIN, 7);
    if (!wenig) m.ellipsoid(x + s * 0.18, o, z - 0.95, 0.17, 0.2, 0.34, FLEISCH, 10, 7);
  }
  m.ellipsoid(x, o, z - 1.55, 0.32, 0.28, 0.72, FLEISCH, 14, 9);
  m.ellipsoid(x, o + 0.14, z - 1.35, 0.2, 0.17, 0.42, FETT, 10, 7);
  if (wenig) return;
  for (const s of [-1, 1]) {
    m.ellipsoid(x + s * 0.27, o, z - 2.02, 0.11, 0.16, 0.26, FLEISCH, 9, 6);
    m.beam([x + s * 0.27, z - 2.2, o + 0.03], [x + s * 0.24, z - 2.75, o + 0.1], 0.05, BEIN, 6);
  }
  m.beam([x, z - 2.15, o], [x, z - 2.55, o + 0.02], 0.11, FLEISCH, 8);
}
/** Das abgezogene Fell, zusammengelegt; bei Ola und Chatat gehört es den Kohanim (Sewachim 12:2–3). */
export function fell(m, { x, y }) {
  const z = HOEHE.kohanim;
  m.ellipsoid(x + 1.1, y + 1.5, z, 0.62, 0.5, 0.17, '#e9dfcc', 12, 5);
  m.ellipsoid(x + 1.15, y + 1.45, z + 0.13, 0.44, 0.36, 0.13, '#f2ebdd', 11, 5);
}
/** Haut und Teile eines großen Tiers, das am Ring zerlegt wurde */
export function amBoden(m, x, y) {
  const z = HOEHE.kohanim;
  m.ellipsoid(x + 0.9, y - 1.4, z, 1.1, 0.8, 0.2, '#6d4a30', 14, 5);
  m.ellipsoid(x + 1.0, y - 1.3, z + 0.14, 0.75, 0.55, 0.15, '#d9c7ae', 12, 5);
  ['glied_kopf', 'glied_huefte', 'glied_seiten'].forEach((a, i) =>
    glied(m, a, x - 1 + i * 0.95, y + 0.1, z + 0.02, 1.5),
  );
}
/** Ein Teil des Tiers, liegend: auf dem Marmortisch, der Rampe oder dem Feuer (dort ohne Gefäß). art = Name des Gegenstands (figuren.mjs) */
export function glied(m, art, x, y, z, k = 1, gefaess = true) {
  const keule = (dx) => {
    m.ellipsoid(x + dx * k, y - 0.08 * k, z + 0.1 * k, 0.13 * k, 0.2 * k, 0.11 * k, FLEISCH, 10, 6);
    m.ellipsoid(x + dx * k, y + 0.13 * k, z + 0.085 * k, 0.085 * k, 0.17 * k, 0.075 * k, FLEISCH, 9, 6);
    m.ellipsoid(x + dx * k, y - 0.14 * k, z + 0.16 * k, 0.09 * k, 0.12 * k, 0.06 * k, FETT, 8, 5);
    m.ellipsoid(x + dx * k, y + 0.32 * k, z + 0.065 * k, 0.042 * k, 0.13 * k, 0.042 * k, BEIN, 8, 5);
    m.ellipsoid(x + dx * k, y + 0.45 * k, z + 0.06 * k, 0.055 * k, 0.05 * k, 0.05 * k, BEIN, 7, 5);
  };
  if (art === 'glied_kopf') {
    m.ellipsoid(x - 0.2 * k, y, z + 0.13 * k, 0.13 * k, 0.21 * k, 0.13 * k, '#e2d6c2', 10, 7);
    m.ellipsoid(x - 0.2 * k, y - 0.02, z + 0.24 * k, 0.12 * k, 0.15 * k, 0.03 * k, FETT, 9, 4); // Fett auf dem Schnitt
    keule(0.18);
  } else if (art === 'glied_beine') [-0.18, 0.18].forEach(keule);
  else if (art === 'glied_huefte') {
    m.ellipsoid(x - 0.2 * k, y, z + 0.09 * k, 0.16 * k, 0.22 * k, 0.1 * k, FETT, 10, 6);
    keule(0.18);
  } else if (art === 'glied_brust') {
    m.ellipsoid(x, y, z + 0.1 * k, 0.21 * k, 0.27 * k, 0.1 * k, FLEISCH, 11, 6);
    m.ellipsoid(x, y + 0.06 * k, z + 0.15 * k, 0.14 * k, 0.16 * k, 0.07 * k, FETT, 9, 5);
  } else if (art === 'glied_seiten')
    for (const s of [-0.22, 0.22]) {
      m.ellipsoid(x + s * k, y, z + 0.06 * k, 0.19 * k, 0.29 * k, 0.06 * k, FLEISCH, 11, 5);
      for (let i = 0; i < 4; i++) m.beam([x + (s - 0.13) * k, z + 0.115 * k, y + (i * 0.11 - 0.17) * k], [x + (s + 0.13) * k, z + 0.11 * k, y + (i * 0.11 - 0.15) * k], 0.016 * k, BEIN, 4); // prettier-ignore
    }
  else if (art === 'basach') {
    if (gefaess) m.cylinder(x, y, z, 0.22 * k, 0.15 * k, '#e8b84a', 16, 0.36 * k, 5);
    m.ellipsoid(x, y, z + (gefaess ? 0.14 : 0.06) * k, 0.3 * k, 0.3 * k, 0.09 * k, '#c9a08c', 12, 5);
  } else if (art === 'solet') {
    if (gefaess) m.cylinder(x, y, z, 0.17 * k, 0.16 * k, '#e8b84a', 16, 0.28 * k, 5);
    m.ellipsoid(x, y, z + (gefaess ? 0.14 : 0.04) * k, 0.25 * k, 0.25 * k, 0.09 * k, '#f2e6c4', 12, 5);
  } else if (art === 'chawitin') {
    if (gefaess) m.box(x - 0.36 * k, y - 0.24 * k, z, 0.72 * k, 0.48 * k, 0.03, '#e8b84a', 5);
    for (let i = 0; i < 12; i++) m.ellipsoid(x + ((i % 4) - 1.5) * 0.17 * k, y + (floor(i / 4) - 1) * 0.15 * k, z + 0.05, 0.078 * k, 0.066 * k, 0.03 * k, i % 2 ? '#b47a3c' : '#c08a49', 8, 4); // prettier-ignore
  } else if (art === 'wein') m.cylinder(x, y, z, 0.12 * k, 0.4 * k, '#e8b84a', 14, 0.13 * k, 5);
}
/** Dasselbe Teil in wenigen Flächen, wenn viele zugleich zu sehen sind; mitSalz = es ist gesalzen (Wajikra 2:13) */
export function kleinglied(m, art, x, y, z, k = 1, mitSalz = false) {
  m.vorlage(`${art} ${mitSalz}`, x, y, z, k, (n) => baueKleinglied(n, art, mitSalz));
}
function baueKleinglied(m, art, mitSalz) {
  const el = (dx, dy, dz, a, b, c, farbe) => m.ellipsoid(dx, dy, dz, a, b, c, farbe, 7, 4);
  if (art === 'glied_kopf') {
    el(-0.18, 0, 0.13, 0.13, 0.2, 0.13, '#e2d6c2');
    el(0.18, -0.05, 0.1, 0.12, 0.25, 0.1, FLEISCH);
  } else if (art === 'glied_beine' || art === 'glied_huefte')
    for (const s of [-0.17, 0.17]) {
      el(s, -0.05, 0.1, 0.13, 0.24, 0.11, art === 'glied_huefte' && s < 0 ? FETT : FLEISCH);
      el(s, 0.3, 0.07, 0.045, 0.17, 0.045, BEIN);
    }
  else if (art === 'glied_brust' || art === 'glied_seiten') {
    el(0, 0, 0.09, 0.3, 0.26, 0.09, FLEISCH);
    el(0, 0.04, 0.14, 0.17, 0.15, 0.06, FETT);
  } else el(0, 0, 0.07, 0.3, 0.3, 0.09, art === 'solet' ? '#f2e6c4' : '#c9a08c');
  if (mitSalz) el(0.02, -0.02, 0.18, 0.12, 0.1, 0.02, '#ffffff');
}
/** Salz auf einem Teil, einzelne Körner */
export function salz(m, x, y, z, saat) {
  for (let j = 0; j < 9; j++)
    m.ellipsoid(x - 0.3 + wuerfel(saat * 9 + j) * 0.6, y - 0.25 + wuerfel(saat * 7 + j + 3) * 0.5, z, 0.018, 0.018, 0.012, '#ffffff', 5, 3); // prettier-ignore
}
/** Was jeder der neun trägt, in der Reihenfolge ihrer Dienste (Joma 2:3; Tamid 4:3) */
export const GLIEDER = ['glied_kopf', 'glied_beine', 'glied_huefte', 'glied_brust', 'glied_seiten', 'basach', 'solet', 'chawitin', 'wein']; // prettier-ignore
/** Platz des Glieds i auf der Rampe: untere Hälfte, im Westen (Tamid 4:3) */
export const aufDerRampe = (i) => [142.7 + (i % 2) * 1.3, 121.2 - floor(i / 2) * 1.7];
/** Auf der Rampe liegt alles auf einer schiefen Fläche; dort wird es gesalzen (Wajikra 2:13; Tamid 4:3). */
export function rampenglieder(m, welche, hoehe, gesalzen = true) {
  for (const i of welche) {
    const [x, y] = aufDerRampe(i),
      z = hoehe(x, y);
    glied(m, GLIEDER[i], x, y, z + 0.02, 1.05);
    if (gesalzen && i < 6) salz(m, x, y, z + 0.2, i);
  }
}
/** Ein Lechem HaPanim: zehn Handbreiten lang, an beiden Enden hochgebogen (Menachot 11:4) */
export function laib(m, x, y, z, k = 1) {
  for (const [dx, a, c, h] of [
    [0, 0.44, 0.045, 0.045],
    [-0.39, 0.06, 0.05, 0.1],
    [0.39, 0.06, 0.05, 0.1],
  ])
    m.ellipsoid(x + dx * k, y, z + h * k, a * k, 0.25 * k, c * k, dx ? '#c4935a' : '#d9ad72', 12, 6, KALK);
}
