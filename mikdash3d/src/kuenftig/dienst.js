// Das Tamid am Morgen im künftigen Haus: wo jeder Schritt geschieht, auf welchem Weg man hinkommt und wer dabeisteht.
// Reine Rechnung ohne Zeichnung, in Ellen auf dem Blatt des Hauses (jecheskel.js). Der Dienst folgt Tora und Mischna
// (Tamid 1–7), die Orte folgen Jecheskel; die Quellen dazu stehen in dienstkarten.js und JECHESKEL.md.
//
// Hände, Blut und Glieder zeichnen dieselben Dateien wie im Zweiten Tempel. Sie rechnen in den Maßen der Mischna (Middot);
// zone = so viel liegt der Ort hier anders: [x, y, Höhe]. Altar und Rampe messen in beiden Häusern 32 und 32 Ellen.
import { ALTAR, HOCH, INNEN, KIJOR, LISCHKOT, MAARACHA, bodenhoehe } from './jecheskel.js';

const { PI, sin, cos, atan2, hypot, max, min } = Math,
  { innen: hi, ulam: hu, aussen: ha } = HOCH,
  oben = hi + ALTAR.hoch;
/** So hoch sind die Augen über den Füßen (reise.js) */
export const AUGE = 3.5;
/** So steil sieht man höchstens hinab, im Bogenmaß: genug für das, was vor den eigenen Füßen geschieht */
export const TIEF = 1.32;
const WASCHEN = LISCHKOT.find((l) => l.id === 'waschen');

// ---------- Wo die Zeichnungen der Mischna hier liegen ----------
const ZONE = {
  boden: [-149, -76.5, hi - 16],
  rampe: [-149, -76.5, hi - 16],
  /** Oben liegt die Fläche neun Ellen hoch statt acht und fünf Handbreit */
  wein: [-149, -76.5, oben - 24.833],
  feuer: [-150, -76.5, oben - 24.833],
  /** Der Jesod ist hier zwei Ellen hoch (43:14), dort fünf Handbreit */
  rest: [-149, -76.5, hi + ALTAR.jesod - 16.833],
  /** So hoch hält man das Becken, aus dem man darauf gießt */
  guss: [-149, -76.5, hi + 0.7 - 16],
  /** Der Platz der Schechita: beim Tamid am Morgen nordwestlich des Altars (Tamid 4:1), hier neben den Tischen am Nordtor (40:39–41) */
  schechita: [-141.7, -76, hi - 16],
  haken: [-141, -41.7, hi - 16],
  rauchaltar: [INNEN.rauchaltar.x - 78, INNEN.rauchaltar.y - 67.5, hu - 22],
  menora: [INNEN.menora.x - 76, INNEN.menora.y - 75, hu - 22],
  kijor: [0, 0, 0],
};
export { ZONE };
/** Mitte des Halses am Platz der Schechita */
export const HALS = [137.5 + ZONE.schechita[0], 37.75 + ZONE.schechita[1]];
export { MAARACHA };

// ---------- Höhe und Wege ----------
/** Worauf man hier steht: wie jecheskel.js, dazu Altar, Rampe und die Stufen vor der Menora */
export function hoeheBei(x, y) {
  const A = ALTAR,
    r = A.rampe;
  if (Math.abs(x) <= A.halb - 2 && Math.abs(y) <= A.halb - 2) return oben;
  if (Math.abs(x) <= r.halb && y > A.halb - 2 && y <= r.y1) return hi + (A.hoch * (r.y1 - y)) / (r.y1 - A.halb + 2);
  // Die Treppe des Ulam gleichmäßig, damit der Blick beim Steigen nicht springt
  if (x > -46 && x < -34 && Math.abs(y) <= 16) return hu - ((x + 46) / 12) * (hu - hi);
  return bodenhoehe(x, y);
}
/** Oft begangene Strecken */
// prettier-ignore
const P = {
  hinein: [[-33.5, -2], [-46, 0], [-56.4, 0], [-74.5, 0]],
  hinaus: [[-74.5, 0], [-56.4, 0], [-46, 0], [-33.5, -2]],
  hinauf: [[4.5, 47.3], [4.5, 46], [4.5, 14], [1, 11]], // auf der Rampe rechts (Sewachim 6:3)
  hinab: [[1, 11], [-4.5, 14], [-4.5, 46], [-6, 47.3]], // und links herunter
  westseite: [[-18.5, 44], [-18.5, 19], [-18.5, -18.5]],
  haken: [[-8, -22], [-8, -35.6]], // zwischen den Säulen hindurch
};
const zurueck = (w) => [...w].reverse();

// ---------- Die Schritte ----------
// hier = [x, y]; hin = Weg vom vorigen Schritt; schau = Punkt in den Maßen der Zone; w = Grad rechts von Norden, wo es
// keinen Punkt gibt; haelt = was man dabei in den Händen hat, danach = was man weiterträgt, ab = Anteil des Weges, von dem
// an man es trägt; bilder = Haltung der Figur (clip) dieses Dienstes
// prettier-ignore
const ORTE = [
  { id: 'kleider', hier: [-96.2, -93], w: -90, neigung: -0.45, dauer: 6, zone: 'kijor' },
  { id: 'kijor', hier: [KIJOR[0], KIJOR[1] + 3.6], w: 0, neigung: -0.88, dauer: 8, zone: 'kijor',
    hin: [[-90, -88], [-90, -84], [-90, -64.2], [-90, -56, hi], [-90, -47], [-64, -51.5], [-59, -52.5], [-49.5, -52.5], [-49.5, -45.6], [-31, -24], [-31, 13], [-28, 16]] },
  { id: 'holz', hier: [1.9, -3.4], schau: [156, 73, 27], dauer: 8, zone: 'feuer',
    hin: [[-22, 19], [-18.5, 44], [-6, 47.3], ...P.hinauf, [1, 2]] },
  { id: 'traenken', hier: [0, -71], schau: [1.15, -72.9, hi + 1.35], dauer: 10, zone: 'kijor', haelt: 'gefaess', geraet: 'becher', ab: 0.8,
    hin: [[1, 2], ...P.hinab, ...P.westseite, ...P.haken, [0, -44]] },
  { id: 'platz', hier: [-0.4, -36.2], w: -48, neigung: -0.18, zone: 'schechita', leine: true,
    hin: [[0, -50], [0.4, -40]] },
  { id: 'teni', nah: 2.3, hier: [-91.1, -1.5], schau: [78, 67.5, 23.7], dauer: 14, zone: 'rauchaltar', geraet: 'teni', haelt: 'korb', danach: null, ab: 0.5,
    hin: [[-8, -35.6], [-8, -22], [-18.5, -18.5], ...P.hinein, [-87, -1.5]] },
  { id: 'fuenf-lampen', hier: [-98.9, 5, hu + 0.9], schau: [76, 75, 25], dauer: 16, zone: 'menora', geraet: 'kus', haelt: 'gefaess', danach: null,
    hin: [[-91, 2.5], [-95, 5], [-97.7, 5]] },
  { id: 'halten', hier: [135.05, 36.82], schau: [136.9, 36.9, 16.7], dauer: 5, clip: 'Hold', zone: 'schechita',
    hin: [[-97.7, 5], [-95, 5], [-91, 2.5], ...P.hinaus, [-18.5, -18.5], [-8, -22], [-8, -36]] },
  { id: 'schechita', hier: [138.39, 37.75], schau: [137.5, 37.75, 16.55], dauer: 6, clip: 'Slaughter', haelt: 'messer', danach: null, zone: 'schechita',
    hin: [[-6.4, -35.8], [-3, -35.8]] },
  { id: 'kabala', hier: [136.22, 38.1], schau: [137.5, 37.75, 16.55], dauer: 10, clip: 'Receive', haelt: 'misrak', danach: ['misrak', 'blut'], zone: 'schechita',
    hin: [[-3, -35.8], [-5.6, -35.8]] },
  { id: 'nordost', hier: [167.3, 58.2], schau: [163.4, 62.2, 18.8], dauer: 4.2, clip: 'Throw', haelt: ['misrak', 'blut'], zone: 'boden',
    hin: [[-5, -36], [18.3, -36.5]] },
  { id: 'suedwest', hier: [130.7, 94.8], schau: [134.6, 90.8, 18.8], dauer: 4.2, clip: 'Throw', haelt: ['misrak', 'blut'], zone: 'boden',
    hin: [[18.3, -19.5], [-19, -19.5]] },
  { id: 'rest', hier: [132.35, 94.9], schau: [133.24, 92.1, 17.3], dauer: 5.4, clip: 'Pour', haelt: ['misrak', 'blut'], danach: 'misrak', zone: 'guss' },
  { id: 'zwei-lampen', hier: [-98.9, 5, hu + 0.9], schau: [76, 75, 25], dauer: 14, zone: 'menora', geraet: 'oelkrug', haelt: 'gefaess', danach: null, ab: 0.4,
    hin: [[-19, 17], [-21, 2], ...P.hinein, [-89, 2.5], [-95, 5], [-97.7, 5]] },
  { id: 'hafschata', hier: [135.9, 12.2], schau: [137, 10.5, 18.1], dauer: 12, zone: 'haken',
    hin: [[-97.7, 5], [-95, 5], [-91, 2.5], ...P.hinaus, [-18.5, -18.5], [-8, -22]] },
  { id: 'nituach', hier: [135.9, 12.2], schau: [137, 10.5, 18.1], dauer: 14, zone: 'haken' },
  { id: 'abspuelen', hier: [14.6, -46.75], schau: [14.6, WASCHEN.y0 + 1.4, hi + 1.75], dauer: 9, zone: 'kijor', haelt: 'basach', ab: 0.2,
    hin: [[-8, -29], [-8, -36], [7, -39.4], [8.45, -41], [8.45, -45], [11, -45.2]] },
  { id: 'rampe', hier: [144.05, 121.2], schau: [142.7, 121.2, 14.6], dauer: 6, zone: 'rampe', haelt: 'glied_kopf', danach: null, reihe: true,
    hin: [[11, -45.2], [8.45, -45], [8.45, -41], [0, -36.5], ...zurueck(P.haken), ...zurueck(P.westseite), [-6, 47.3]] },
  { id: 'kohlen', hier: [-4.4, 10.5], schau: [142.6, 86.2, 25.4], dauer: 13.6, clip: 'Stoke', zone: 'feuer', haelt: 'machta', danach: 'machta',
    hin: [[-4.5, 47.3], ...P.hinauf] },
  { id: 'umfuellen', hier: [135, 122], w: 90, neigung: -0.72, dauer: 6.2, zone: 'boden', haelt: 'machta', danach: 'machta', danachGeraet: 'machta_gold',
    hin: [[-1, 12], [-4.5, 14], [-4.5, 46], [-9, 47.3], [-15, 47]] },
  { id: 'glut', nah: 1.75, hier: [80.2, 67.3], schau: [78, 67.5, 23.7], dauer: 17.4, zone: 'rauchaltar', geraet: 'machta_gold', haelt: 'machta', danach: null,
    hin: [[-18.5, 44], [-19, 17], [-21, 2], ...P.hinein] },
  { id: 'ketoret', nah: 1.75, hier: [81.4, 67.3], schau: [78, 67.5, 23.7], dauer: 34, zone: 'rauchaltar', geraet: 'ketoret', haelt: 'kaf', danach: 'kaf', danachGeraet: 'kaf_leer' },
  { id: 'verneigen', hier: [80, 67.38], w: -90, neigung: -0.1, dauer: 9, clip: 'Prostrate', zone: 'rauchaltar', geraet: 'kaf_leer', haelt: 'kaf', danach: 'kaf', danachGeraet: 'kaf_leer' },
  { id: 'segen', hier: [-44.4, -3, hu - 1], w: 90, neigung: 0.03, dauer: 20, clip: 'Bless', zone: 'boden',
    hin: [[-74.5, 0], [-56.4, 0], [-48, -1]] },
  { id: 'feuer', hier: [2.3, 5.4], schau: [156, 75, 28], dauer: 4.4, clip: 'Throw', zone: 'feuer', haelt: 'glied_kopf', danach: null, ab: 0.55,
    hin: [[-33.5, -4], [-21, 2], [-19, 17], [-18.5, 44], [-6, 47.3], ...P.hinauf] },
  // Man beugt sich über den Rand hinaus (Tamid 7:3)
  { id: 'wein', steil: -1.22, hier: [-14.6, 12.35, oben], schau: [133.24, 91.88, 17.8], dauer: 15, clip: 'Pour', zone: 'wein', haelt: 'wein', danach: null, ab: 0.3,
    hin: [[1, 11.5], [-4, 12.8], [-11, 12.8]] },
  { id: 'lied', hier: [20.5, 1.5], w: 90, neigung: 0.02, dauer: 14, clip: 'Trumpet', zone: 'boden', haelt: 'chazozra', danach: 'chazozra', ab: 0.6,
    hin: [[-11, 12.8], [-4.5, 14], [-4.5, 46], [0, 47.3], [12, 47.3], [20.5, 38]] },
];
/** Länge eines Zuges von Punkten */
export const laenge = (z) => z.slice(1).reduce((s, p, i) => s + hypot(...p.map((v, j) => v - z[i][j])), 0);
const mitHoehe = ([x, y, h]) => [x, y, h ?? hoeheBei(x, y)];
/** Schritte mit Ort und Blick auf dem Blatt: steht = [x, y, h], w im Bogenmaß rechts von Norden, zug = Weg dorthin */
export const SCHRITTE = ORTE.map((o, nr) => {
  const [dx, dy, dz] = ZONE[o.zone],
    fremd = o.hier[0] > 100 || (o.zone === 'rauchaltar' && o.hier[0] > 0), // in den Maßen der Mischna angegeben
    ziel = o.schau && [o.schau[0] + dx, o.schau[1] + dy, o.schau[2] + dz],
    da = fremd ? [o.hier[0] + dx, o.hier[1] + dy] : o.hier,
    // nah = so weit tritt man heran, damit die Hände hinreichen
    heran = o.nah ? 1 - o.nah / hypot(ziel[0] - da[0], ziel[1] - da[1]) : 0,
    [x, y, h] = mitHoehe(heran ? da.map((v, i) => v + (ziel[i] - v) * heran) : da);
  return {
    dauer: 0,
    ab: 0,
    hin: [],
    ...o,
    nr,
    steht: [x, y, h],
    w: ziel ? atan2(ziel[0] - x, y - ziel[1]) : ((o.w ?? 0) * PI) / 180,
    neigung: ziel
      ? max(o.steil ?? -TIEF, atan2(ziel[2] - h - AUGE, hypot(ziel[0] - x, ziel[1] - y)))
      : (o.neigung ?? 0),
    ziel,
    zug: (o.hin ?? []).map(mitHoehe),
  };
});
export const nummer = (id) => SCHRITTE.findIndex((s) => s.id === id);
/** Der ganze Weg vom vorigen Schritt zu diesem, mit beiden Enden */
export const wegZu = (nr) => (nr ? [SCHRITTE[nr - 1].steht, ...SCHRITTE[nr].zug, SCHRITTE[nr].steht] : [SCHRITTE[nr].steht]); // prettier-ignore

// ---------- Der Ablauf ----------
/**
 * Bei welchem Schritt man ist: da = man liest und wartet, tut = die Handlung läuft, getan. Alles im Bild hängt nur von nr, phase
 * und s ab; was davor lag, gilt als geschehen. So kann man bei jedem Schritt beginnen.
 */
export function erzeugeDienst(schritte = SCHRITTE) {
  const z = { nr: 0, phase: 'da', s: -1 };
  return {
    z,
    get schritt() {
      return schritte[z.nr];
    },
    betrete(nr) {
      Object.assign(z, {
        nr: max(0, min(schritte.length - 1, nr)),
        phase: schritte[nr]?.dauer ? 'da' : 'getan',
        s: -1,
      });
    },
    tu() {
      if (z.phase === 'da') Object.assign(z, { phase: 'tut', s: 0 });
    },
    /** Die Zeit geht weiter; true = die Handlung ist eben zu Ende */
    geh(dt) {
      if (z.phase === 'da') return false;
      z.s += dt;
      if (z.phase !== 'tut' || z.s < schritte[z.nr].dauer) return false;
      z.phase = 'getan';
      return true;
    },
    /** Sekunden seit Beginn der Handlung id: −1 davor, 1000 wenn ein späterer Schritt dran ist */
    seit(id) {
      const n = schritte.findIndex((s) => s.id === id);
      return z.nr > n ? 1000 : z.nr < n || z.phase === 'da' ? -1 : z.s;
    },
  };
}

// ---------- Wer dabei ist ----------
const OST = PI / 2,
  WEST = -PI / 2,
  NORD = PI,
  SUED = 0;
/** Zwölf Leviim auf dem Duchan (Arachin 2:6): neun Kinnorot, zwei Newalim (2:3, 5), einer singt; [x, y, Gerät] */
export const LEVIIM = Array.from({ length: 12 }, (_, i) => {
  const seite = i % 2 ? 1 : -1,
    k = i >> 1;
  return [32.6, seite * (9.6 + k * 2.9), i < 2 ? 'nevel' : i < 11 ? 'kinnor' : null];
});
/** Ben Arza mit dem Zimbel (Tamid 7:3) und der zweite Bläser */
export const BENARZA = [22.6, 4.6];
export const BLAESER = [20.5, 7.6];
/** Israel auf seinem Platz, siebzehn Ellen tief im Osten (Zurat 26) */
export const ISRAEL = Array.from({ length: 21 }, (_, i) => [37 + (i % 3) * 4.2, -13.5 + Math.floor(i / 3) * 4.5 + (i % 3) * 1.1]); // prettier-ignore
/** Die Brüder auf den Stufen des Ulam, südlich die fünf mit den Geräten (Tamid 7:2) */
export const BRUEDER = [
  ...['gefaess', 'korb', 'machta', 'kaf', 'gefaess'].map((prop, i) => [-44.4, 0.2 + i * 2.6, prop]),
  ...[1, 2, 3].map((i) => [-44.4, -3 - i * 2.6, null]),
];
const GLIEDER = ['glied_kopf', 'glied_beine', 'glied_huefte', 'glied_brust', 'glied_seiten', 'basach', 'solet', 'chawitin', 'wein']; // prettier-ignore
/** So viele der neun Teile liegen schon auf der Rampe (Tamid 4:3) */
export const gelegt = (d) => max(0, min(9, Math.ceil((d.seit('rampe') - 1.9) / 0.5)));
/** Ein Punkt auf einem Zug nach s Ellen: [x, y, h, Richtung]; Richtung wie bei den Figuren: 0 = Süden, π/2 = Osten */
export function aufZug(z, s) {
  let i = 1,
    rest = max(0, s);
  const teil = (k) => hypot(z[k][0] - z[k - 1][0], z[k][1] - z[k - 1][1]);
  while (i < z.length - 1 && rest > teil(i)) rest -= teil(i++);
  const [a, b] = [z[i - 1], z[i]],
    k = min(1, rest / (teil(i) || 1)),
    p = [0, 1, 2].map((j) => a[j] + (b[j] - a[j]) * k);
  return [...p, atan2(b[0] - a[0], b[1] - a[1])];
}
/** Größe der Figuren wie im Zweiten Tempel */
const K = 1.13;
/** Liegt das Lamm schon? */
const liegt = (d) => d.seit('halten') > 1.4;

/**
 * Alle Figuren dieses Augenblicks außer einem selbst.
 * @param d aus erzeugeDienst(); o.geht = { s, lang } solange man zum Schritt unterwegs ist; o.ich = [x, y, w]; o.ring = amRing()
 * @returns Aufträge für Figuren.setze() (scene/three/figuren.js)
 */
export function besetzung(d, { geht = null, ich, ring }) {
  const { z, schritt } = d,
    bei = (...ids) => ids.includes(schritt.id),
    nach = (id) => z.nr > nummer(id),
    vor = (id) => z.nr < nummer(id),
    aus = [],
    steh = (id, x, y, { modell = 'kohen', h = hoeheBei(x, y), clip, prop, dreh = SUED, k = 1, ...rest } = {}) =>
      aus.push({ modell, id, x, y, z: h, k: K * k, clip: clip ?? (prop ? 'CarryIdle' : 'Idle'), dreh, props: [prop ?? []].flat(), weich: 0.35, ...rest }); // prettier-ignore
  const R = (p) => [p[0] + ZONE.schechita[0], p[1] + ZONE.schechita[1]];

  // Israel schaut zu; am Ende jeder Tekia wirft sich das Volk nieder (Tamid 7:3)
  if (z.nr >= nummer('platz')) {
    const u = d.seit('lied'),
      beugt = (u > 5 && u < 12) || (bei('verneigen') && z.phase !== 'da');
    ISRAEL.forEach(
      ([x, y], i) =>
      steh(8000 + i, x, y, { modell: i % 5 === 3 ? 'pilgerin' : 'pilger', dreh: WEST, clip: beugt ? 'Prostrate' : i % 4 ? 'Idle' : 'Pray', k: 0.97 }), // prettier-ignore
    );
  }
  // Die Leviim sind bereit, sobald der Wein hinaufkommt
  if (z.nr >= nummer('feuer')) {
    const u = d.seit('wein') > 4 || bei('lied');
    LEVIIM.forEach(
      ([x, y, was], i) =>
      steh(7000 + i, x, y, { modell: 'levi', h: hi + 2.5, dreh: WEST, prop: was ?? undefined, clip: !u ? (was ? 'CarryIdle' : 'Idle') : was ? 'PlayInstrument' : 'Sing' }), // prettier-ignore
    );
    steh(7020, ...BENARZA, { modell: 'levi', dreh: WEST, prop: 'zelazal', clip: u ? 'PlayCymbals' : 'CarryIdle' });
    const t = d.seit('lied');
    steh(7021, ...BLAESER, { dreh: OST, prop: 'chazozra', clip: t >= 0 && t < 14 ? 'Trumpet' : 'CarryIdle' });
  }

  // ---------- Das Lamm ----------
  const lamm = (x, y, h, mehr) => aus.push({ modell: 'schaf', id: 9001, x, y, z: h, k: 0.95, clip: 'Idle', dreh: 0, roll: 0, props: [], gewand: '#efe6d2', gleich: true, ...mehr }); // prettier-ignore
  if (bei('traenken')) {
    lamm(1.3, -74.2, hi, { dreh: 0.1 });
    steh(7030, -0.9, -75, { modell: 'levi', dreh: 0.5, clip: 'Idle' }); // er hat es bis in die Halle gebracht
  }
  if (bei('platz', 'teni', 'fuenf-lampen') || (bei('halten') && geht)) {
    const [hx, hy] = HALS;
    if (bei('platz') && geht) {
      const [x, y, w] = ich;
      lamm(x + sin(w) * 2.3 + cos(w) * 1, y - cos(w) * 2.3 + sin(w) * 1, hi, { clip: 'Walk', dreh: PI - w });
    } else lamm(hx - 0.1, hy - 1.8, hi, { dreh: 0 });
    if (!bei('platz') || !geht) {
      steh(6001, hx - 2.3, hy - 1.4, { dreh: OST });
      steh(6002, hx + 1.5, hy - 2.2, { dreh: WEST });
      steh(6000, hx + 3.1, hy - 3.7, { dreh: WEST + 0.5, prop: 'messer', clip: 'Idle' });
    }
  }
  const ts = d.seit('schechita'),
    tk = d.seit('kabala');
  if (!vor('halten') && !(bei('halten') && geht) && vor('zwei-lampen')) {
    const u = d.seit('halten') < 0 ? 0 : d.seit('halten') / 2.2,
      l = ring.liegend(ring.lamm, u, ts > 4);
    lamm(l.x + ZONE.schechita[0], l.y + ZONE.schechita[1], l.z + ZONE.schechita[2], { clip: l.clip, dreh: l.dreh, k: l.k * 0.95 * 1.05, roll: l.roll }); // prettier-ignore
  }
  if (bei('halten', 'schechita', 'kabala') && !(bei('halten') && geht)) {
    ring.haelt.forEach((p, i) => {
      if (!(bei('halten') && !i)) steh(6010 + i, ...R(p), { dreh: p[2], clip: liegt(d) ? 'Hold' : 'Idle' });
    });
    if (!bei('schechita')) steh(6000, ...R(ring.schochet), { dreh: ring.schochet[2], prop: 'messer', clip: 'Idle' });
    if (!bei('kabala')) steh(6020, ...R(ring.empfaengt), { dreh: ring.empfaengt[2], prop: ts > 3.5 ? ['misrak', 'blut'] : 'misrak', clip: ts >= 0 ? 'Receive' : 'CarryIdle', ...(ts >= 0 && { seit: ts }) }); // prettier-ignore
  }
  // An den Haken: einer hilft beim Enthäuten, zwei stehen an den Tischen
  if (bei('hafschata', 'nituach')) {
    steh(6030, -2.3, -29.9, { dreh: NORD + 0.5, clip: z.phase === 'tut' ? 'Work' : 'Idle' });
    steh(6031, -8.6, -45.2, { dreh: OST, clip: 'Work' });
    steh(6032, 5.2, -44.6, { dreh: OST, prop: 'misrak' });
  }
  if (bei('abspuelen')) steh(6033, 18.4, -45.6, { dreh: NORD, clip: 'Work' });
  // Neun in einer Reihe: die acht hinter einem (Tamid 4:3)
  if (bei('rampe')) {
    const weg = wegZu(z.nr),
      s = geht ? geht.s : laenge(weg);
    for (let i = 1; i < 9; i++) {
      const [x, y, h, w] = aufZug(weg, s - 2.6 * i);
      if (s - 2.6 * i > 0) steh(6040 + i, x, y, { h, dreh: w, prop: gelegt(d) > i ? undefined : GLIEDER[i], clip: geht ? 'Carry' : undefined }); // prettier-ignore
    }
  }
  // Unten wartet, wer die goldene Pfanne hält
  if (bei('umfuellen') && (z.phase === 'da' || geht)) steh(6050, -10.8, 47.6, { dreh: WEST });
  // Im Heichal ist man allein; die Brüder stehen danach auf den Stufen (Tamid 7:2)
  if (bei('segen')) {
    const t = d.seit('segen');
    BRUEDER.forEach(
      ([x, y, prop], i) =>
      steh(6060 + i, x, y, { h: hu - 1, dreh: OST, prop: prop ?? undefined, clip: !prop && t >= 0 && t < 20 ? 'Bless' : undefined }), // prettier-ignore
    );
  }
  // Oben: einer reicht das Nächste, der Segan wartet mit dem Tuch
  if (bei('feuer')) steh(6070, 5.2, 11.4, { dreh: NORD, prop: 'glied_beine' });
  if (bei('wein')) {
    const t = d.seit('wein');
    for (const i of [0, 1]) steh(6072 + i, -11.6, 38 + i * 2.2, { dreh: OST, prop: 'chazozra', clip: t >= 0 && t < 7 ? 'Trumpet' : 'CarryIdle' }); // prettier-ignore
    steh(6071, -9.6, 12.6, { dreh: WEST, prop: 'sudar', clip: t >= 2 && t < 9 ? 'Wave' : 'CarryIdle' });
  }
  // Wer gerade frei ist, steht im Norden des Hofes, nicht zwischen Ulam und Altar
  if (z.nr > 0 && !bei('segen') && !(bei('rampe') && geht))
    for (const [i, [x, y, w]] of [[19.5, -27, -1.9], [21.5, -25, -2.1], [-22.5, 33, 1.9], [-24, 35.6, 2.1]].entries())
      steh(6080 + i, x, y, { dreh: w }); // prettier-ignore
  return aus;
}
/** Sind die Lampen angezündet? Fünf beim ersten Mal, zwei beim zweiten; Platz von Süden gezählt, −3 … 3 */
export function lampen(d) {
  const fuenf = d.seit('fuenf-lampen'),
    zwei = d.seit('zwei-lampen'),
    an = [0, 1]; // die zwei brennen noch von der Nacht
  [-3, -2, -1, 2, 3].forEach((l, i) => fuenf > (i + 0.8) * 3.2 && an.push(l));
  // Beim Richten ist eine nach der anderen kurz dunkel
  return an.filter((l) => !(l < 2 && l >= 0 && zwei >= 0 && zwei < 14 && Math.floor(zwei / 7) === (l ? 0 : 1) && zwei % 7 < 4.5)); // prettier-ignore
}
