// Das Taubenpaar am Mizbeach, Handgriff für Handgriff: Chatat unten im Südwesten, Ola oben im Südosten (Sewachim 6:2–5;
// Wajikra 1:14–17; 5:7–10; Rambam, Maasse HaKorbanot 6:20–23; 7:6–8). Einmal gebaut für alle, die es zeigen: den Tagesablauf
// (jachid.js), den Fahrplan (opfergang-gaben.js), die Lehrtafel (blutlehre.js) und die eigenen Hände (haende.js).
//
// ANNAHME sind Tempo, genauer Fleck an der Wand, Umriss der Spuren und wie weit man sich zum Feuer wendet.
import { ECKEN, FRISCH, blickZu, rest, ton, wuerfel, wurfspur } from './blutdienst.js';
import { ALTAR, HOEHE } from './masse.js';
import { LEUCHT } from './stoffe.js';

const { sin, cos, max, min, PI } = Math,
  A = ALTAR,
  SW = ECKEN.suedwest,
  SO = ECKEN.suedost;
const klemme = (v) => max(0, min(1, v)),
  weich = (u) => ((u = klemme(u)), u * u * (3 - 2 * u));

/** Unten: an der Kante der Ecke, tiefer als das Blut der Tiere; davor liegt der Jesod, auf den der Rest rinnt. fleck = [x, y, Höhe] */
const FLECK_UNTEN = [SW.x, SW.y, A.z + 1.95],
  /** Oben: an der Wand über dem Sowew, nahe dem Horn und über dem roten Faden (Wajikra 1:15; Kinnim 1:1) */
  FLECK_OBEN = [SO.x - A.einzug, SO.y - 2.5, A.z + A.sowew + 1.75];
export const VOGEL_UNTEN = { x: SW.x - 1.65, y: SW.y + 1.65, z: HOEHE.kohanim, fleck: FLECK_UNTEN };
VOGEL_UNTEN.d = Math.atan2(FLECK_UNTEN[0] - VOGEL_UNTEN.x, FLECK_UNTEN[1] - VOGEL_UNTEN.y);
export const VOGELORT = { x: SO.x - 0.42, y: SO.y - 3.6, z: A.z + A.sowew, fleck: FLECK_OBEN };
VOGELORT.d = Math.atan2(FLECK_OBEN[0] - VOGELORT.x, FLECK_OBEN[1] - VOGELORT.y);
/**
 * Wohin Kopf und Leib fliegen: auf die große Maaracha. Der Kropf kommt »zum Platz der Asche« (Wajikra 1:16), östlich der
 * Rampe und zehn Ellen von ihrem Fuß (Tamid 1:4); »manchmal wirft ihn der Kohen mehr als dreißig Ellen« (Sewachim 64a).
 */
export const VOGELFEUER = [160.2, 78.2, HOEHE.kohanim + A.maaracha + 3.3],
  VOGELASCHE = [161, 121.2, HOEHE.kohanim + 0.3];
/** Sekunden je Handgriff; bei den drei Würfen: wann er sich wendet und wann es die Hand verlässt */
export const VOGELZEIT = { melika: 7, hasaa: 4, mizui: 7, melika2: 7, dam: 7, rosch: 6.6, mura: 7.6, schissua: 8.6 };
export const VOGELWURF = {
  rosch: { wendet: 3.4, los: 4.3, ziel: VOGELFEUER, flug: 1.25, hoch: 1.5 },
  mura: { wendet: 2.8, los: 3.9, ziel: VOGELASCHE, flug: 2.3, hoch: 2.6 },
  schissua: { wendet: 4.9, los: 5.8, ziel: VOGELFEUER, flug: 1.25, hoch: 1.5 },
};

// ---------- Der Vogel ----------
const FARBEN = (art) => (art === 'tor' ? ['#c9a98c', '#d9b49a', '#9a7458'] : ['#d5d8dc', '#a9b7c4', '#aab0b8']),
  FLEISCH = '#8e3f38',
  SCHNITT = '#6d1a18';
/** Kopf mit Schnabel; ab = abgetrennt, die Schnittstelle liegt hinten unten */
export function zeichneKopf(m, x, y, z, d, art, k = 1, ab = false) {
  const [f, hals] = FARBEN(art),
    [dx, dy] = [sin(d) * k, cos(d) * k];
  m.ellipsoid(x, y, z, 0.062 * k, 0.062 * k, 0.058 * k, f, 10, 6);
  m.beam([x + dx * 0.05, z, y + dy * 0.05], [x + dx * 0.12, z - 0.01 * k, y + dy * 0.12], 0.014 * k, '#4a4038', 5);
  for (const s of [-1, 1]) m.ellipsoid(x + dx * 0.03 + dy * 0.05 * s, y + dy * 0.03 - dx * 0.05 * s, z + 0.012 * k, 0.012 * k, 0.012 * k, 0.012 * k, '#b4532a', 5, 4); // prettier-ignore
  if (!ab) return;
  m.ellipsoid(x - dx * 0.045, y - dy * 0.045, z - 0.03 * k, 0.05 * k, 0.05 * k, 0.045 * k, hals, 8, 5);
  m.ellipsoid(x - dx * 0.085, y - dy * 0.085, z - 0.045 * k, 0.032 * k, 0.032 * k, 0.03 * k, SCHNITT, 7, 4);
}
/**
 * Eine Taube, sitzend oder gehalten; d = wohin sie schaut.
 * @param o.kopf 'ganz' · 'haengt' (Melika der Chatat: getrennt, aber nicht abgelöst) · 'ab'
 * @param o.offen 0 … 1: an den Flügeln gespalten, in einem Stück (Wajikra 1:17)
 */
export function zeichneTaube(m, x, y, z, d, art, k = 1, { kopf = 'ganz', offen = 0 } = {}) {
  const [f, hals, fluegel] = FARBEN(art),
    [dx, dy] = [sin(d) * k, cos(d) * k],
    auf = weich(offen);
  if (!auf) m.ellipsoid(x, y, z + 0.13 * k, 0.17 * k, 0.17 * k, 0.13 * k, f, 12, 7);
  else {
    // Wie ein Buch aufgeklappt: Der Rücken hält beide Hälften zusammen, dazwischen liegt das Fleisch frei.
    for (const l of [-0.09, 0.02, 0.11]) m.ellipsoid(x + dx * l, y + dy * l, z + (0.1 + 0.02 * auf) * k, 0.085 * k, 0.085 * k, (0.075 - 0.02 * auf) * k, FLEISCH, 9, 5); // prettier-ignore
    for (const s of [-1, 1]) for (const l of [-0.08, 0.07]) m.ellipsoid(x + dy * s * (0.06 + 0.1 * auf) + dx * l, y - dx * s * (0.06 + 0.1 * auf) + dy * l, z + (0.13 - 0.03 * auf) * k, 0.105 * k, 0.105 * k, (0.12 - 0.035 * auf) * k, f, 10, 6); // prettier-ignore
  }
  m.ellipsoid(x - dx * 0.2, y - dy * 0.2, z + 0.13 * k, 0.1 * k, 0.1 * k, 0.045 * k, fluegel, 8, 4);
  m.ellipsoid(x - dx * 0.29, y - dy * 0.29, z + 0.12 * k, 0.07 * k, 0.07 * k, 0.03 * k, hals, 7, 4);
  for (const s of [-1, 1])
    for (let i = 0; i <= (auf ? 3 : 0); i++) {
      const aus = 0.12 + (0.13 + i * 0.09) * auf;
      m.ellipsoid(x + dy * aus * s - dx * 0.035 * i, y - dx * aus * s - dy * 0.035 * i, z + (0.16 - (0.05 + 0.025 * i) * auf) * k, (0.09 - 0.012 * i) * k, (0.09 - 0.012 * i) * k, (0.09 - 0.05 * auf) * k, i % 2 ? hals : fluegel, 8, 5); // prettier-ignore
    }
  if (kopf === 'ab') return m.ellipsoid(x + dx * 0.15, y + dy * 0.15, z + 0.19 * k, 0.045 * k, 0.045 * k, 0.045 * k, SCHNITT, 8, 5); // prettier-ignore
  if (kopf === 'haengt') {
    m.ellipsoid(x + dx * 0.16, y + dy * 0.16, z + 0.19 * k, 0.055 * k, 0.055 * k, 0.055 * k, SCHNITT, 8, 5);
    m.ellipsoid(x + dx * 0.21, y + dy * 0.21, z + 0.13 * k, 0.045 * k, 0.045 * k, 0.07 * k, hals, 8, 5);
    return zeichneKopf(m, x + dx * 0.25, y + dy * 0.25, z + 0.05 * k, d, art, k);
  }
  m.ellipsoid(x + dx * 0.15, y + dy * 0.15, z + 0.24 * k, 0.07 * k, 0.07 * k, 0.09 * k, hals, 8, 5);
  zeichneKopf(m, x + dx * 0.19, y + dy * 0.19, z + 0.33 * k, d, art, k);
}
/** Haut, Federn, Kropf und Gedärm in einem (Sewachim 6:5) */
export function zeichneKropf(m, x, y, z, k = 1) {
  m.ellipsoid(x, y, z, 0.08 * k, 0.07 * k, 0.06 * k, '#b98f74', 9, 5);
  m.ellipsoid(x + 0.05 * k, y - 0.03 * k, z - 0.05 * k, 0.045 * k, 0.045 * k, 0.05 * k, FLEISCH, 7, 4);
  for (let i = 0; i < 7; i++) m.beam([x, z + 0.02 * k, y], [x + 0.17 * k * sin(i * 0.9), z + 0.07 * k * cos(i * 2.1), y + 0.17 * k * cos(i * 0.9)], 0.014 * k, i % 2 ? '#d5d8dc' : '#a9b7c4', 4); // prettier-ignore
}

// ---------- Die Spuren ----------
/** Blut an der Wand, die nach Osten schaut, rund um fleck = [x, y, Höhe] */
function wandblut(m, [x, y, h], { flaeche, tropfen, rinnt, bis, alt, saat }) {
  const f = ton(alt),
    ab = x + 0.022,
    normale = [1, 0, 0],
    vieleck = (py, ph, r, lang = 1) => {
      const p = Array.from({ length: 6 }, (_, i) => [
        ab,
        ph + sin((i / 3) * PI) * r * lang,
        py + cos((i / 3) * PI) * r,
      ]);
      for (const i of [0, 3]) m.quad(p[i], p[i + 1], p[i + 2], p[(i + 3) % 6], f, 0, normale);
    };
  if (flaeche > 0)
    for (let i = 0; i < 12; i++) {
      const rand = (j, oben) => {
        const a = (j / 12) * 2 - 1;
        return h + (oben ? 0.3 : -0.26) * flaeche * Math.pow(max(0, 1 - a * a), 0.6) * (0.78 + 0.3 * wuerfel(saat + j * 3 + oben)); // prettier-ignore
      };
      const [a, b] = [i, i + 1].map((j) => y + ((j / 12) * 2 - 1) * 0.42 * flaeche);
      m.quad([ab, rand(i, 0), a], [ab, rand(i + 1, 0), b], [ab, rand(i + 1, 1), b], [ab, rand(i, 1), a], f, 0, normale);
    }
  for (let i = 0; i < 26 * tropfen; i++) {
    const a = wuerfel(saat + 40 + i) * 2 * PI,
      r = 0.1 + 0.75 * wuerfel(saat + 70 + i);
    vieleck(y + cos(a) * r, h + sin(a) * r * 0.8, 0.016 + 0.05 * wuerfel(saat + 90 + i) * (1.1 - r), 1.3);
  }
  for (let i = 0; i < 9; i++) {
    const lang = klemme(rinnt * 1.35 - 0.35 * wuerfel(saat + 110 + i));
    if (!lang) continue;
    const py = y + (wuerfel(saat + 120 + i) - 0.5) * 0.74,
      oben = h - 0.05,
      unten = oben - (oben - bis) * lang * (0.25 + 0.75 * wuerfel(saat + 130 + i)),
      g = 0.014 + 0.024 * wuerfel(saat + 140 + i);
    m.quad([ab, unten, py - g * 0.6], [ab, unten, py + g * 0.6], [ab, oben, py + g * 1.5], [ab, oben, py - g * 1.5], f, 0, normale); // prettier-ignore
    vieleck(py, unten, g * 1.15, 1.3);
  }
}
/** Unten: erst die Spritzer vom Vogel selbst, dann der Rest, der auf den Jesod rinnt; th, tm = Sekunden seit dem Treffen */
export function chatatspur(m, th, tm, alt = klemme(th / 240)) {
  if (th <= 0) return;
  wurfspur(m, 'suedwest', 0.4 * klemme(th / 0.7) + 0.6 * klemme(tm / 4), alt, 8, 0.36 + 0.1 * weich(tm / 3), FLECK_UNTEN[2] - A.z); // prettier-ignore
  rest(m, 0.45 * klemme((tm - 1.2) / 4), alt);
}
/** Oben: vom Kopf und vom Leib an die Wand gedrückt; t = Sekunden, seit der Vogel an der Wand liegt */
export function olaspur(m, t, alt = klemme(t / 240)) {
  if (t > 0) wandblut(m, FLECK_OBEN, { flaeche: weich(t / 1.6), tropfen: 0.35 * klemme(t / 2), rinnt: klemme(t / 4.5), bis: A.z + A.sowew + 0.1, alt, saat: 31 }); // prettier-ignore
}

// ---------- Was fliegt und liegen bleibt ----------
/** Vom Kohen zum Ziel; bei 0 verlässt es seine Hand */
function flugort(tat, u) {
  const { ziel, hoch } = VOGELWURF[tat],
    d = blickZu([VOGELORT.x, VOGELORT.y], { x: ziel[0], y: ziel[1] }),
    von = [VOGELORT.x + sin(d) * 0.75 - cos(d) * 0.34, VOGELORT.y + cos(d) * 0.75 + sin(d) * 0.34, VOGELORT.z + 3.15];
  return [0, 1, 2].map((i) => von[i] + (ziel[i] - von[i]) * u + (i === 2 ? hoch * sin(PI * u) : 0));
}
/**
 * Alles außer dem Kohen selbst: Spuren, Würfe, was im Feuer brennt und was bei der Asche liegt.
 * @param seit (Name des Handgriffs) => Sekunden seit seinem Beginn, davor negativ
 */
export function vogelfolge(m, seit, art, zeit) {
  chatatspur(m, seit('hasaa') - 1.5, seit('mizui') - 1.2);
  olaspur(m, seit('dam') - 1.2);
  for (const tat of ['rosch', 'schissua']) {
    const { los, flug, ziel } = VOGELWURF[tat],
      s = seit(tat) - los,
      k = tat === 'rosch' ? 1.5 : 1.35;
    if (s > 0 && s < flug) {
      const [x, y, z] = flugort(tat, s / flug);
      if (tat === 'rosch') zeichneKopf(m, x, y, z, s * 9, art, k, true);
      else zeichneTaube(m, x, y, z - 0.15, -2 + s * 1.5, art, k, { kopf: 'ab', offen: 1 });
    }
    // Im Feuer: Die Flamme schlägt hoch, dann verzehrt sie es.
    const brennt = s - flug;
    const lang = tat === 'rosch' ? 9 : 26;
    if (brennt > 0 && brennt < lang) {
      const rest = 1 - brennt / lang,
        [x, y, z] = tat === 'rosch' ? [ziel[0] - 0.8, ziel[1] + 0.3, ziel[2]] : ziel;
      if (tat === 'rosch') m.ellipsoid(x, y, z, 0.1 * rest, 0.1 * rest, 0.08 * rest, '#7a3a20', 7, 4, LEUCHT);
      else for (const w of [-0.16, 0, 0.16]) m.ellipsoid(x + w, y, z, 0.17 * rest, 0.17 * rest, 0.1 * rest, w ? '#7a4326' : '#b04a20', 8, 5, w ? 0 : LEUCHT); // prettier-ignore
      const schlag = klemme(brennt / 0.25) * (1 - klemme((brennt - 0.6) / 2.4)) * (tat === 'rosch' ? 0.6 : 1);
      if (schlag > 0)
        for (let i = 0; i < 9; i++) {
          const h = schlag * (0.5 + 0.9 * wuerfel(i + 3)) * (0.85 + 0.15 * sin(zeit * 11 + i));
          m.ellipsoid(x + 0.34 * sin(i * 2.4), y + 0.3 * cos(i * 2.4), z + h * 0.5, 0.09 * schlag, 0.09 * schlag, h * 0.55, i % 3 ? '#f08a2c' : '#ffc65a', 7, 5, LEUCHT); // prettier-ignore
        }
    }
  }
  const { los, flug, ziel } = VOGELWURF.mura,
    s = seit('mura') - los,
    [x, y, z] = ziel;
  if (s > 0 && s < flug) zeichneKropf(m, ...flugort('mura', s / flug), 1.9);
  if (s >= flug) zeichneKropf(m, x, y, z + 0.08, 1.7);
  // Einzelne Federn lösen sich und sinken langsamer.
  if (s > 0)
    for (let i = 0; i < 11; i++) {
      const u = klemme((s - 0.15 - i * 0.05) / (flug + 0.8 + 1.6 * wuerfel(i + 60))),
        [fx, fy, fz] = flugort('mura', u);
      if (!u) continue;
      const w = (wuerfel(i + 20) - 0.5) * 1.5 * u + 0.12 * sin(s * 4 + i) * (1 - u),
        v = (wuerfel(i + 30) - 0.5) * 1.3 * u + 0.12 * cos(s * 3 + i) * (1 - u),
        a = i * 1.3 + (u < 1 ? s * 2 : 0);
      m.beam([fx + w - 0.09 * sin(a), fz, fy + v - 0.09 * cos(a)], [fx + w + 0.09 * sin(a), fz + 0.01, fy + v + 0.09 * cos(a)], 0.022, i % 2 ? '#e4e6e9' : '#a9b7c4', 4); // prettier-ignore
    }
}

// ---------- Der Kohen, von außen gesehen ----------
const UNTEN = new Set(['melika', 'hasaa', 'mizui']);
/** Wendet sich weich von a nach b, auf dem kürzeren Weg */
const wende = (a, b, u) => a + (((b - a + 3 * PI) % (2 * PI)) - PI) * weich(u);
/**
 * Der Kohen mit dem Vogel; tat = Name des Handgriffs aus VOGELZEIT, s = Sekunden seit seinem Beginn.
 * @param o.steh Figuren aus dienst.js; o.zeit für kleine Bewegungen
 */
export function vogelkohen(m, { steh, id, art, zeit = 0 }, tat, s) {
  const platz = UNTEN.has(tat) ? VOGEL_UNTEN : VOGELORT,
    wurf = VOGELWURF[tat],
    dw = wurf && blickZu([platz.x, platz.y], { x: wurf.ziel[0], y: wurf.ziel[1] }),
    d = wurf ? wende(platz.d, dw, (s - wurf.wendet) / 0.8) : platz.d,
    fort = wurf ? s - wurf.los : -1,
    // An der Wand: so weit streckt er die Hände vor
    drueckt = tat === 'mizui' || tat === 'dam' ? weich((s - 0.4) / 0.8) * (1 - weich((s - 4.6) / 0.9)) : tat === 'hasaa' ? sin(PI * klemme((s - 0.9) / 1.1)) : 0, // prettier-ignore
    weit = 0.86 + (UNTEN.has(tat) ? 0.3 : 0.26) * drueckt,
    // Unten beugt er sich dafür über den Jesod.
    vor = UNTEN.has(tat) ? 0.8 * drueckt : 0,
    ort = { x: platz.x + sin(d) * vor, y: platz.y + cos(d) * vor, z: platz.z },
    // Beim Wurf hebt sich, was er wirft, mit dem Arm.
    hebt = wurf ? weich((s - wurf.los + 0.6) / 0.5) : 0,
    P = (rechts, weg, hoch) => [ort.x - cos(d) * rechts + sin(d) * weg, ort.y + sin(d) * rechts + cos(d) * weg, ort.z + hoch], // prettier-ignore
    K = 1.25;
  const wirft = wurf && s > wurf.los - 0.75 && s < wurf.los + 1.85,
    arbeitet = /melika/.test(tat) ? s > 1 && s < 6 : tat === 'schissua' ? s < 4.6 : tat === 'mura' ? s < 2.8 : false;
  steh(id, ort.x, ort.y, { z: ort.z, dreh: d, clip: wirft ? 'Throw' : arbeitet ? 'Work' : 'CarryIdle', ...(wirft ? { seit: s - wurf.los + 0.75 } : {}) }); // prettier-ignore
  const vogel = (rechts, o, hoch = 2.2) => zeichneTaube(m, ...P(rechts, weit, hoch), d, art, K, o);
  if (tat === 'melika') vogel(0, { kopf: s > 5 ? 'haengt' : 'ganz' });
  else if (tat === 'hasaa') {
    vogel(0, { kopf: 'haengt' });
    const flug = (s - 1.15) / 0.35;
    if (flug > 0 && flug < 1) spritzer(m, P(0, weit + 0.2, 2.4), FLECK_UNTEN, flug);
  } else if (tat === 'mizui') {
    vogel(0, { kopf: 'haengt' });
    if (s > 1.2 && s < 6)
      tropft(m, [FLECK_UNTEN[0] - 0.1, FLECK_UNTEN[1] + 0.1, FLECK_UNTEN[2] - 0.2], A.z + A.jesod, zeit);
  } else if (tat === 'melika2') {
    vogel(0, { kopf: s > 5 ? 'ab' : 'ganz' });
    if (s > 5) zeichneKopf(m, ...P(0.3 * weich((s - 5) / 1), weit + 0.24, 2.62), d, art, K, true);
  } else {
    if (tat !== 'schissua') vogel(tat === 'dam' ? -0.12 : -0.26, { kopf: 'ab' });
    if (tat === 'dam') {
      zeichneKopf(m, ...P(0.2, weit + 0.1, 2.35), d, art, K, true);
      if (s > 1.4 && s < 6) tropft(m, [FLECK_OBEN[0] + 0.1, FLECK_OBEN[1], FLECK_OBEN[2] - 0.2], A.z + A.sowew, zeit);
    }
    if (tat === 'rosch' && fort < 0) {
      // Erst die Schnittstelle an den Altar, dann in Salz (Sewachim 6:5)
      const wand = weich(s / 0.5) * (1 - weich((s - 1.4) / 0.5));
      zeichneKopf(m, ...P(0.24, 0.86 + 0.26 * wand, 2.4 + 0.75 * hebt), d, art, K, true);
      if (s > 1.9 && s < 3.4) salz(m, P(0.24, 0.86, 2.4), zeit);
    }
    if (tat === 'mura' && s > 1.2 && fort < 0) zeichneKropf(m, ...P(0.24, 0.9, 2.35 + 0.8 * hebt), 1.4);
    if (tat === 'schissua' && fort < 0) {
      vogel(0, { kopf: 'ab', offen: (s - 0.6) / 2.4 }, 2.2 + 0.75 * hebt);
      if (s > 3.3 && s < 4.8) salz(m, P(0, 0.86, 2.4), zeit);
    }
  }
}
/** Tropfen im Flug von a nach ziel = [x, y, Höhe] */
export function spritzer(m, a, ziel, u) {
  for (let i = 0; i < 14; i++) {
    const v = klemme(u * 1.25 - i * 0.02),
      z = [ziel[0], ziel[1] + 0.7 * (wuerfel(i) - 0.5), ziel[2] + 0.6 * (wuerfel(i + 40) - 0.5)],
      [x, y, h] = a.map((w, k) => w + (z[k] - w) * v);
    m.ellipsoid(x, y, h + 0.12 * sin(PI * v), 0.026, 0.026, 0.026, FRISCH, 6, 4);
  }
}
/** Es rinnt am Stein hinab. */
export function tropft(m, [x, y, z], bis, zeit) {
  for (let i = 0; i < 6; i++) {
    const w = (zeit * 0.9 + i / 6) % 1;
    m.ellipsoid(x, y + 0.24 * (wuerfel(i + 5) - 0.5), z - (z - bis) * w * w, 0.02, 0.02, 0.045, FRISCH, 6, 4);
  }
}
/** Salz darauf (Wajikra 2:13; Sewachim 6:5) */
function salz(m, [x, y, z], zeit) {
  for (let i = 0; i < 14; i++) {
    const w = (zeit * 1.5 + i / 14) % 1;
    m.ellipsoid(x + 0.16 * sin(i * 4), y + 0.16 * cos(i * 3), z + 0.45 - 0.35 * w * w, 0.014, 0.014, 0.014, '#ffffff', 4, 3); // prettier-ignore
  }
}
