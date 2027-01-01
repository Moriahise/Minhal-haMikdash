// Das Wegenetz von Jerusalem und der Hebe: womit man wohin kommt. Reine Rechnung in Ellen; x = Osten, y = Süden.
//
// Belegt: Auf den Berg des Hauses geht man zu Fuß, ohne Stab, Schuhe und Geldgürtel, und kürzt nicht über ihn ab (Berachot 9:5).
// Am Schabbat gehen auch die Tiere und Wagen nicht (Dewarim 5:14); zu Fuß geht man 2.000 Ellen über den Ort hinaus (Rambam
// Schabbat 27:1–2). ANNAHME: jede Linie, jeder Halt, jeder Weg, jedes Tempo.
import { ELLE, HALB, HAUS, HEILIG, NORDRAND, TORACHSEN, TORE } from './masse.js';
import { FELD } from './plan.js';
import { GRENZEN } from './verkehr.js';
import * as HEBE from './hebe.js';
import { AM_BERG, FESTWEG, nachWelt } from './jecheskel.js';
import { HANGSTRASSEN } from './hangstrassen.js';

const { min, max, abs, hypot, floor, sqrt, PI, atan2, ceil } = Math;
const H = HEILIG / 2,
  { TALPLATZ, BAHNHOF, HAUPTWEG, ACHSE, VERSATZ } = HEBE;

// ---------- Womit ----------
/** v = Ellen je Sekunde in Wirklichkeit; darf = auf welchen Wegen; auge = Höhe der Augen über der Fahrbahn */
const WAGEN = ['tor', 'ring', 'haupt', 'neben', 'land', 'berg', 'gasse'];
export const MITTEL = {
  fuss: { name: 'Zu Fuß', v: 3.1, darf: ['tor', 'ring', 'haupt', 'steil', 'neben', 'land', 'pfad', 'steg', 'gasse', 'heilig'], auge: 3.5, bremst: 9 }, // prettier-ignore
  rad: { name: 'Fahrrad', v: 12.5, darf: ['tor', 'ring', 'haupt', 'neben', 'land', 'berg', 'pfad', 'gasse'], auge: 3.6, bremst: 4, selbst: true }, // prettier-ignore
  auto: { name: 'Auto', v: 52, darf: WAGEN, auge: 2.55, bremst: 6, selbst: true },
  taxi: { name: 'Taxi', v: 46, darf: WAGEN, auge: 2.6, bremst: 5 },
  shuttle: { name: 'Shuttle', v: 40, darf: WAGEN, auge: 3.7, bremst: 4 },
  bus: { name: 'Autobus', v: 40, darf: WAGEN, auge: 5, bremst: 3, breit: 16 },
  bahn: { name: 'Bahn', v: 80, darf: ['tor', 'haupt', 'steil'], auge: 5, bremst: 3 },
};

// ---------- Wege ----------
/** Punkt auf dem Uferweg: s Ellen vor der Mauer; seite −1 = Norden, 1 = Süden; lauf 1 = Osten, −1 = Westen */
export const amUferweg = (s, seite, lauf) => HEBE.amStrom(s, HEBE.uferversatz(lauf, s), seite, lauf);
export const UFERENDE = { 1: 115000, '-1': 120300 };
const uferweg = (seite, lauf) => {
  const p = [];
  for (let s = 46; s < UFERENDE[lauf]; s += s < 6000 ? 40 : 100) p.push(amUferweg(s, seite, lauf));
  p.push(amUferweg(UFERENDE[lauf], seite, lauf));
  return p;
};
const M = [HAUS.x, HAUS.y],
  R = H + 46, // im freien Raum um die Mauer (45:2)
  HOFPLATZ = nachWelt(0, 190), // vor den Stufen des Südtors
  VORFAHRT = HEBE.BERGSTRASSE.oben, // hier halten Busse und Wagen
  TEICH = [M[0] + 40, VERSATZ.weg.y + 1708];
/** Am Mittelmeer, südlich der Mündung, einen Schritt vor dem Wasser */
const STRAND = [-122060, amUferweg(UFERENDE[-1], 1, -1)[1] + 95];
/** Wege nur für Fußgänger (steg) oder auch für Räder (pfad); alle werden gezeichnet, soweit nicht schon Pflaster liegt */
export const PFADE = [
  ...[1, -1].flatMap((lauf) => [1, -1].map((seite) => ({ id: `ufer${lauf}${seite}`, art: 'pfad', w: 7, p: uferweg(seite, lauf) }))), // prettier-ignore
  {
    id: 'vorplatz',
    art: 'steg',
    w: 9,
    p: [VORFAHRT, [95, -101915], [60, -101950], [60, -102095], [40, -102105], TEICH],
  },
  { id: 'aufgang', art: 'steg', w: 0, p: [TEICH, [40, M[1] + R]] },
  // Auf dem Berg selbst: nur für den, der dorthin will. Als Abkürzung geht man nicht hinüber, man geht außen herum (Rambam,
  // Beit HaBechira 7:2)
  { id: 'stufen', art: 'heilig', w: 0, p: [[40, M[1] + R], [40, M[1] + 300], HOFPLATZ] }, // prettier-ignore
  // In den Höfen: durch das Südtor hinein und auf dem Festweg außen herum (46:9); in den inneren Hof bis zum Platz Israels
  { id: 'aeussererhof', art: 'heilig', w: 0, p: [HOFPLATZ, ...[...FESTWEG].reverse().slice(1, -1).map(([x, y]) => nachWelt(x, y)), nachWelt(0, -190)] }, // prettier-ignore
  { id: 'vordemosttor', art: 'heilig', w: 0, p: [HOFPLATZ, nachWelt(195, 190), nachWelt(214, 170), nachWelt(214, 6)] },
  // Zur Synagoge am Berg: vom Osttor der Höfe nach Norden, zu ihrem Tor im Osten
  {
    id: 'amberg',
    art: 'heilig',
    w: 0,
    p: [nachWelt(214, 6), nachWelt(300, -140), nachWelt(AM_BERG.x + 62, AM_BERG.y + 8)],
  },
  { id: 'innererhof', art: 'heilig', w: 0, p: [nachWelt(0, 116), nachWelt(0, 52), nachWelt(0, 48.6), nachWelt(3, 48), nachWelt(33, 48), nachWelt(36.5, 46), nachWelt(36.5, 4)] }, // prettier-ignore
  {
    id: 'bahnsteig',
    art: 'steg',
    w: 0,
    p: [
      [BAHNHOF.x, BAHNHOF.y],
      [60, -101950],
    ],
  },
  // Rund um den Berg im freien Raum; im Süden zu beiden Seiten hinab zum Vorplatz
  { id: 'ring', art: 'steg', w: 9, p: [[95, -101915], [330, -102050], [330, -102700], [250, M[1] + R], [R, M[1] + R], [R, M[1] - R], [-R, M[1] - R], [-R, M[1] + R], [-250, M[1] + R], [-330, -102700], [-330, -102050], [-95, -101915], [-60, -101950], [-60, -101990], [0, -101985]] }, // prettier-ignore
  { id: 'kiponos', art: 'heilig', w: 0, p: [[-R, ACHSE], [-H + 100, ACHSE], [-400, HOFPLATZ[1]], HOFPLATZ] },
  { id: 'schuschan', art: 'heilig', w: 0, p: [[R, ACHSE], [H - 100, ACHSE], [400, HOFPLATZ[1]], HOFPLATZ] },
  { id: 'oelberg', art: 'steg', w: 7, p: [amUferweg(700, 1, 1), [2500, -104350], [3000, -104230], [3300, -104300]] },
  { id: 'uferzugang', art: 'pfad', w: 9, p: [[115600, -104900], amUferweg(UFERENDE[1], 1, 1)] },
  { id: 'strandweg', art: 'pfad', w: 9, p: [[-120700, -104200], amUferweg(UFERENDE[-1], 1, -1)] },
  { id: 'meer', art: 'pfad', w: 7, p: [amUferweg(UFERENDE[-1], 1, -1), STRAND] },
];
for (const q of PFADE)
  if (q.w)
    for (let i = 0; i < q.p.length - 1; i++) if (hypot(q.p[i][0] - q.p[i + 1][0], q.p[i][1] - q.p[i + 1][1]) > 1) HEBE.wegmerken([...q.p[i], ...q.p[i + 1], q.w + 4]); // prettier-ignore

const gerade = (art, w, x0, y0, x1, y1) => ({ art, w, p: [[x0, y0], [x1, y1]] }); // prettier-ignore
const LINIEN = [
  ...TORACHSEN.flatMap((a) => [
    gerade('tor', 96, a, -HALB - 3000, a, HALB + 3000),
    gerade('tor', 96, -HALB - 3000, a, HALB + 3000, a),
  ]),
  ...GRENZEN.flatMap((a) => [gerade('ring', 37, a, -HALB + 40, a, HALB - 40), gerade('ring', 37, -HALB + 40, a, HALB - 40, a)]), // prettier-ignore
  gerade('haupt', 96, HAUPTWEG.x, HAUPTWEG.y0, HAUPTWEG.x, TALPLATZ),
  gerade('steil', 160, BAHNHOF.x, TALPLATZ, BAHNHOF.x, BAHNHOF.y),
  ...HEBE.NEBENWEGE.map((q) => gerade('neben', 48, ...q)),
  ...HEBE.LANDWEGE.map(([x0, y0, x1, y1, w]) => gerade(w < 11 ? 'pfad' : 'land', w, x0, y0, x1, y1)),
  // Durch die Städte der Leviim und die Orte der Kohanim führen ihre beiden Achsen
  ...HEBE.ORTE.flatMap(({ x, y }) => [gerade('gasse', 33, x, y - FELD / 2, x, y + FELD / 2), gerade('gasse', 33, x - FELD / 2, y, x + FELD / 2, y)]), // prettier-ignore
  { art: 'berg', w: 22, p: HEBE.bergbau().p },
  // Am Hang: die Straße in Kehren, und geradeaus Stufen für alle, die zu Fuß gehen
  ...HANGSTRASSEN.flatMap(({ p }) => [{ art: 'land', w: HEBE.HANG_BREIT, p }, ...(p.length > 2 ? [{ art: 'steg', w: 8, p: [p[0], p.at(-1)] }] : [])]), // prettier-ignore
  ...PFADE.map(({ id, art, w, p }) => ({ id, art, w: w || 9, p })),
];

// ---------- Netz: an jeder Kreuzung ein Knoten ----------
const NAH = 30; // Enden, die so nah an einem anderen Weg liegen, münden dort ein
function knuepfe() {
  const stuecke = []; // { q, i, a, b, t: [Teilpunkte] }
  LINIEN.forEach((q, n) => q.p.slice(1).forEach((b, i) => stuecke.push({ n, q, a: q.p[i], b, teil: [], rand: (i === 0 ? 1 : 0) + (i === q.p.length - 2 ? 2 : 0) }))); // prettier-ignore
  const fach = new Map(),
    G = 3000;
  stuecke.forEach((s, k) => {
    for (let u = floor((min(s.a[0], s.b[0]) - NAH) / G); u <= (max(s.a[0], s.b[0]) + NAH) / G; u++)
      for (let v = floor((min(s.a[1], s.b[1]) - NAH) / G); v <= (max(s.a[1], s.b[1]) + NAH) / G; v++) {
        const f = u * 1000 + v;
        if (!fach.has(f)) fach.set(f, []);
        fach.get(f).push(k);
      }
  });
  const lot = (s, [x, y]) => {
    const [u, v] = [s.b[0] - s.a[0], s.b[1] - s.a[1]],
      t = min(1, max(0, ((x - s.a[0]) * u + (y - s.a[1]) * v) / (u * u + v * v)));
    return [t, hypot(x - s.a[0] - t * u, y - s.a[1] - t * v)];
  };
  const fertig = new Set();
  for (const l of fach.values())
    for (let i = 0; i < l.length; i++)
      for (let j = i + 1; j < l.length; j++) {
        const [s, r] = [stuecke[l[i]], stuecke[l[j]]];
        if (s.n === r.n) continue;
        const k = l[i] * 1e5 + l[j];
        if (fertig.has(k)) continue;
        fertig.add(k);
        const [ux, uy, vx, vy] = [s.b[0] - s.a[0], s.b[1] - s.a[1], r.b[0] - r.a[0], r.b[1] - r.a[1]],
          det = ux * vy - uy * vx,
          [dx, dy] = [r.a[0] - s.a[0], r.a[1] - s.a[1]];
        if (abs(det) > 1e-6 * hypot(ux, uy) * hypot(vx, vy)) {
          const t = (dx * vy - dy * vx) / det,
            w = (dx * uy - dy * ux) / det;
          if (t >= 0 && t <= 1 && w >= 0 && w <= 1) {
            const p = [s.a[0] + ux * t, s.a[1] + uy * t];
            s.teil.push([t, p]);
            r.teil.push([w, p]);
            continue;
          }
        }
        for (const [a, b] of [
          [s, r],
          [r, s],
        ])
          // prettier-ignore
          for (const [bit, p] of [[1, a.a], [2, a.b]]) { // prettier-ignore
            if (!(a.rand & bit)) continue;
            const [t, d] = lot(b, p);
            if (d < NAH) b.teil.push([t, p]);
          }
      }
  const knoten = [],
    nr = new Map(),
    knotenBei = (p) => {
      const k = Math.round(p[0] * 2) + ',' + Math.round(p[1] * 2);
      if (!nr.has(k)) {
        nr.set(k, knoten.length);
        knoten.push({ p, an: [] });
      }
      return nr.get(k);
    },
    kanten = [];
  const kante = (q, pts) => {
    let l = 0;
    for (let i = 1; i < pts.length; i++) l += hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (l < 0.5) return;
    const k = { a: knotenBei(pts[0]), b: knotenBei(pts.at(-1)), l, p: pts, art: q.art, w: q.w, id: q.id };
    if (k.a === k.b) return;
    knoten[k.a].an.push(kanten.length);
    knoten[k.b].an.push(kanten.length);
    kanten.push(k);
  };
  let [linie, n] = [[], -1];
  for (const s of stuecke) {
    if (s.n !== n) [linie, n] = [[s.a], s.n];
    for (const [, p] of s.teil.sort((a, b) => a[0] - b[0])) {
      if (hypot(p[0] - linie.at(-1)[0], p[1] - linie.at(-1)[1]) < 0.5 && linie.length > 1) linie.pop();
      linie.push(p);
      kante(s.q, linie);
      linie = [p];
    }
    linie.push(s.b);
    if (s.rand & 2) kante(s.q, linie);
  }
  return { knoten, kanten };
}
let netz = null;
export const wegenetz = () => (netz ??= knuepfe());

const erlaubt = (k, mittel) => {
  const m = MITTEL[mittel];
  return m.darf.includes(k.art) && (!m.breit || k.w >= m.breit);
};
/** Nächste Stelle des Netzes für dieses Mittel: { kante, i, t, p, d } */
export function anschluss([x, y], mittel) {
  let beste = null;
  wegenetz().kanten.forEach((k, n) => {
    if (!erlaubt(k, mittel)) return;
    let l = 0;
    for (let i = 1; i < k.p.length; i++) {
      const [a, b] = [k.p[i - 1], k.p[i]],
        [u, v] = [b[0] - a[0], b[1] - a[1]],
        ll = u * u + v * v,
        t = ll ? min(1, max(0, ((x - a[0]) * u + (y - a[1]) * v) / ll)) : 0,
        d = hypot(x - a[0] - t * u, y - a[1] - t * v);
      if (!beste || d < beste.d) beste = { n, i, t, s: l + t * sqrt(ll), p: [a[0] + t * u, a[1] + t * v], d };
      l += sqrt(ll);
    }
  });
  return beste;
}
/**
 * Wie weit ist es von hier? Einmal gerechnet, dann für viele Ziele: gibt nach => { weg, zu } in Ellen; zu = was dabei zu Fuß zu
 * gehen bleibt. null: Dafür taugt dieses Mittel nicht.
 */
export function weiten(start, mittel) {
  const halte = { bahn: BAHNHOEFE, bus: HALTESTELLEN }[mittel],
    ab = halte && haltBei(halte, start),
    von = ab?.p ?? start,
    oben = aufBerg(von);
  const { knoten, kanten } = wegenetz(),
    A = anschluss(von, mittel),
    weit = new Float64Array(knoten.length).fill(Infinity);
  const ka = kanten[A.n];
  let rand = new Set([ka.a, ka.b]);
  [weit[ka.a], weit[ka.b]] = [A.s, ka.l - A.s];
  while (rand.size) {
    const neu = new Set();
    for (const n of rand)
      for (const k of knoten[n].an) {
        const q = kanten[k],
          z = q.a === n ? q.b : q.a;
        if (weit[n] + q.l < weit[z] - 0.01 && erlaubt(q, mittel) && (oben || q.art !== 'heilig'))
          ((weit[z] = weit[n] + q.l), neu.add(z));
      }
    rand = neu;
  }
  return (ziel) => {
    const an = halte && haltBei(halte, ziel);
    if (halte && an === ab) return null;
    const nach = an?.p ?? ziel,
      B = anschluss(nach, mittel),
      kb = kanten[B.n],
      weg = B.n === A.n ? abs(A.s - B.s) : min(weit[kb.a] + B.s, weit[kb.b] + kb.l - B.s),
      zu = hypot(start[0] - A.p[0], start[1] - A.p[1]) + hypot(ziel[0] - B.p[0], ziel[1] - B.p[1]);
    if (weg === Infinity || (mittel !== 'fuss' && (weg < 200 || zu > ABWEG * hypot(start[0] - ziel[0], start[1] - ziel[1])))) return null; // prettier-ignore
    return { weg, zu };
  };
}
/** Kürzester Weg im Netz: [{ p: [[x, y]…], art, w }] oder null */
const aufBerg = ([x, y]) => max(abs(x - M[0]), abs(y - M[1])) < H + 8;
export function suche(von, nach, mittel) {
  const hinauf = aufBerg(von) || aufBerg(nach);
  const { knoten, kanten } = wegenetz(),
    [A, B] = [anschluss(von, mittel), anschluss(nach, mittel)];
  if (!A || !B) return null;
  const teil = (k, s0, i0, p0, s1, i1, p1) =>
    s0 <= s1 ? [p0, ...k.p.slice(i0, i1), p1] : [p0, ...k.p.slice(i1, i0).reverse(), p1];
  const [ka, kb] = [kanten[A.n], kanten[B.n]];
  if (A.n === B.n) return { A, B, teile: [{ p: teil(ka, A.s, A.i, A.p, B.s, B.i, B.p), art: ka.art, w: ka.w }] };
  const weit = new Float64Array(knoten.length).fill(Infinity),
    her = new Int32Array(knoten.length).fill(-1),
    halde = [];
  const rein = (n, d, k) => {
    if (d >= weit[n]) return;
    weit[n] = d;
    her[n] = k;
    let i = halde.push([d, n]) - 1;
    while (i && halde[(i - 1) >> 1][0] > halde[i][0]) ([halde[i], halde[(i - 1) >> 1]] = [halde[(i - 1) >> 1], halde[i]], (i = (i - 1) >> 1)); // prettier-ignore
  };
  rein(ka.a, A.s, -2);
  rein(ka.b, ka.l - A.s, -2);
  while (halde.length) {
    const [d, n] = halde[0],
      z = halde.pop();
    if (halde.length) {
      halde[0] = z;
      for (let i = 0; ;) {
        let k = i;
        for (const c of [2 * i + 1, 2 * i + 2]) if (c < halde.length && halde[c][0] < halde[k][0]) k = c;
        if (k === i) break;
        [halde[i], halde[k]] = [halde[k], halde[i]];
        i = k;
      }
    }
    if (d > weit[n]) continue;
    if (d > min(weit[kb.a] + B.s, weit[kb.b] + kb.l - B.s)) break;
    for (const k of knoten[n].an) {
      const q = kanten[k];
      // Über den Berg des Hauses geht nur, wer dorthin will oder von dort kommt
      if (erlaubt(q, mittel) && (hinauf || q.art !== 'heilig'))
        rein(q.a === n ? q.b : q.a, d + q.l * (q.art === 'steil' && mittel === 'fuss' ? 1.4 : 1), k);
    }
  }
  const ende = weit[kb.a] + B.s <= weit[kb.b] + kb.l - B.s ? 0 : 1;
  let n = ende ? kb.b : kb.a;
  if (weit[n] === Infinity) return null;
  const teile = [{ p: ende ? teil(kb, kb.l, kb.p.length - 1, kb.p.at(-1), B.s, B.i, B.p) : teil(kb, 0, 1, kb.p[0], B.s, B.i, B.p), art: kb.art, w: kb.w }]; // prettier-ignore
  while (her[n] >= 0) {
    const k = kanten[her[n]];
    teile.unshift({ p: k.b === n ? k.p : [...k.p].reverse(), art: k.art, w: k.w });
    n = k.b === n ? k.a : k.b;
  }
  teile.unshift({ p: n === ka.a ? teil(ka, A.s, A.i, A.p, 0, 1, ka.p[0]) : teil(ka, A.s, A.i, A.p, ka.l, ka.p.length - 1, ka.p.at(-1)), art: ka.art, w: ka.w }); // prettier-ignore
  return { A, B, teile };
}

// ---------- Spur und Fahrt ----------
/** So weit rechts von der Mitte fährt oder geht man auf diesem Weg */
export function spur(art, w, mittel) {
  if (mittel === 'fuss') return { tor: 43, ring: 16, gasse: 13, haupt: 45, steil: 66, neben: 20.5, land: w / 2 - 1.4, pfad: 0, steg: 0 }[art] ?? 0; // prettier-ignore
  if (mittel === 'bahn') return 5;
  if (mittel === 'rad') return { tor: 34, ring: 13.5, gasse: 9.5, haupt: 36, neben: 15.5, land: w / 2 - 2.2, berg: 8.6, pfad: 0 }[art] ?? 0; // prettier-ignore
  if (art === 'tor' || art === 'haupt') return mittel === 'bus' || mittel === 'shuttle' ? 24 : 15;
  return { ring: 5, neben: 6.5, berg: 5 }[art] ?? min(5, w / 4);
}
/** Geht man mehr als diesen Teil der Luftlinie zu Fuß, lohnt sich die Fahrt nicht */
const ABWEG = 0.8;
const SCHRITT = 8;
/** Aus den Teilen des Weges eine glatte Linie auf der rechten Spur: { l, ort(s) → { x, y, w }, tempo(s) } */
export function linie(teile, mittel) {
  const roh = []; // [x, y, Versatz auf dem Stück danach]
  for (const { p, art, w } of teile) {
    const o = spur(art, w, mittel);
    for (let i = 0; i < p.length - 1; i++) {
      if (hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]) < 0.5) continue;
      roh.push([p[i], p[i + 1], o]);
    }
  }
  if (!roh.length) return null;
  const richt = ([a, b]) => {
      const l = hypot(b[0] - a[0], b[1] - a[1]);
      return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    },
    // Rechts der Fahrtrichtung (x, y) liegt (−y, x), denn y zeigt nach Süden
    neben = (p, [u, v], o) => [p[0] - v * o, p[1] + u * o],
    q = [neben(roh[0][0], richt(roh[0]), roh[0][2])];
  for (let i = 1; i < roh.length; i++) {
    const [d0, d1] = [richt(roh[i - 1]), richt(roh[i])],
      P = roh[i][0],
      [a, b] = [neben(P, d0, roh[i - 1][2]), neben(P, d1, roh[i][2])],
      kreuz = d0[0] * d1[1] - d0[1] * d1[0],
      eben = d0[0] * d1[0] + d0[1] * d1[1];
    if (abs(kreuz) > 0.35) {
      const t = ((b[0] - a[0]) * d1[1] - (b[1] - a[1]) * d1[0]) / kreuz;
      q.push([a[0] + d0[0] * t, a[1] + d0[1] * t]);
    } else if (eben > 0 && hypot(a[0] - b[0], a[1] - b[1]) < 1.5) q.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
    else {
      // Spurwechsel: schräg hinüber statt mit einem Sprung, und zwar auf der breiteren der beiden Straßen
      const quer = 3 * hypot(a[0] - b[0], a[1] - b[1]),
        lang = ([u, v]) => hypot(v[0] - u[0], v[1] - u[1]) * 0.45;
      if (eben > 0 && roh[i - 1][2] > roh[i][2]) {
        const z = min(lang(roh[i - 1]), quer);
        q.push([a[0] - d0[0] * z, a[1] - d0[1] * z], b);
      } else {
        const z = min(lang(roh[i]), quer);
        q.push(a, [b[0] + d1[0] * z, b[1] + d1[1] * z]);
      }
    }
  }
  q.push(neben(roh.at(-1)[1], richt(roh.at(-1)), roh.at(-1)[2]));
  // Ecken runden
  const eng = { fuss: 6, rad: 12, auto: 22, taxi: 22, shuttle: 24, bus: 28, bahn: 70 }[mittel],
    r = [q[0]];
  for (let i = 1; i < q.length - 1; i++) {
    const [a, b, c] = [q[i - 1], q[i], q[i + 1]],
      [l0, l1] = [hypot(b[0] - a[0], b[1] - a[1]), hypot(c[0] - b[0], c[1] - b[1])];
    if (l0 < 0.01 || l1 < 0.01) continue;
    const d = min(eng, l0 * 0.48, l1 * 0.48),
      [e, f] = [[b[0] + ((a[0] - b[0]) * d) / l0, b[1] + ((a[1] - b[1]) * d) / l0], [b[0] + ((c[0] - b[0]) * d) / l1, b[1] + ((c[1] - b[1]) * d) / l1]]; // prettier-ignore
    for (const t of [0, 0.25, 0.5, 0.75, 1]) r.push([(1 - t) ** 2 * e[0] + 2 * t * (1 - t) * b[0] + t * t * f[0], (1 - t) ** 2 * e[1] + 2 * t * (1 - t) * b[1] + t * t * f[1]]); // prettier-ignore
  }
  r.push(q.at(-1));
  // Gleiche Schritte
  const X = [r[0][0]],
    Y = [r[0][1]];
  let rest = SCHRITT;
  for (let i = 1; i < r.length; i++) {
    const [a, b] = [r[i - 1], r[i]],
      l = hypot(b[0] - a[0], b[1] - a[1]);
    let s = rest;
    for (; s <= l; s += SCHRITT) (X.push(a[0] + ((b[0] - a[0]) * s) / l), Y.push(a[1] + ((b[1] - a[1]) * s) / l));
    rest = s - l;
  }
  const uebrig = hypot(r.at(-1)[0] - X.at(-1), r.at(-1)[1] - Y.at(-1));
  if (uebrig > 0.5 || X.length < 2) (X.push(r.at(-1)[0]), Y.push(r.at(-1)[1]));
  const n = X.length,
    l = (n - 2) * SCHRITT + (uebrig > 0.5 ? uebrig : SCHRITT),
    { v, bremst } = MITTEL[mittel],
    tempo = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    // In Kurven langsamer
    const [a, c] = [max(0, i - 2), min(n - 1, i + 2)],
      w0 = atan2(Y[i] - Y[a], X[i] - X[a]),
      w1 = atan2(Y[c] - Y[i], X[c] - X[i]),
      knick = i === a || i === c ? 0 : abs(((((w1 - w0 + PI) % (2 * PI)) + 2 * PI) % (2 * PI)) - PI) / (2 * SCHRITT);
    tempo[i] = max(mittel === 'fuss' ? v : 5, min(v, knick > 1e-5 ? sqrt(7 / knick) : v));
  }
  const ort = (s) => {
    const u = max(0, min(l, s)) / SCHRITT,
      i = min(n - 2, floor(u)),
      k = min(1, (u - i) * (i === n - 2 ? SCHRITT / max(0.5, l - i * SCHRITT) : 1));
    return { x: X[i] + (X[i + 1] - X[i]) * k, y: Y[i] + (Y[i + 1] - Y[i]) * k };
  };
  const zug = { fuss: 1.5, rad: 5, bahn: 60, bus: 14 }[mittel] ?? 7;
  return {
    l,
    n,
    X,
    Y,
    /** Ort und Richtung (0 = Norden, wie beim Gehen), auf der Länge des Fahrzeugs gemittelt */
    ort(s) {
      const p = ort(s),
        [a, b] = [ort(s - zug / 2), ort(s + zug / 2)];
      return { ...p, w: atan2(b.x - a.x, a.y - b.y) };
    },
    /** So schnell darf man hier sein, damit man in Kurven und bis zum Halt bei bis rechtzeitig langsam wird */
    tempo(s, bis = l) {
      let t = Infinity;
      const i0 = floor(max(0, s) / SCHRITT),
        voraus = ceil((v * v) / (2 * bremst) / SCHRITT) + 1;
      for (let i = i0; i <= min(n - 1, i0 + voraus); i++) t = min(t, sqrt(tempo[i] ** 2 + 2 * bremst * max(0, i * SCHRITT - s))); // prettier-ignore
      return min(t, sqrt(2 * bremst * max(0, bis - s)));
    },
  };
}
/** Fahrzeit in Wirklichkeit, in Sekunden */
export const dauer = (l, mittel) => l / (MITTEL[mittel].v * 0.92) + (mittel === 'fuss' ? 0 : 12);
/** So stark gerafft, dass keine Fahrt länger als gut eine Minute dauert */
export const RAFFUNG = { fuss: [1, 10, 40, 200], rad: [1, 10, 40, 100], sonst: [1, 10, 40] };
export const raffungen = (mittel) => RAFFUNG[mittel] ?? RAFFUNG.sonst;
export const raffung = (sekunden, mittel) =>
  raffungen(mittel).find((r) => sekunden / r < 75) ?? raffungen(mittel).at(-1);
export const kilometer = (l) => (l * ELLE) / 1000;

// ---------- Selbst fahren ----------
/** Halbe Breite der Fahrbahn ohne Rad- und Gehwege; wo nichts steht, gehört die ganze Straße den Wagen */
const FAHRBAHN = { tor: 31.5, haupt: 31.5, ring: 13.2, neben: 15.2 };
let faecher = null;
/** Steht hier Pflaster für Wagen? Mit rand bleibt so viel Abstand zur Kante */
export function aufStrasse(x, y, rand = 2.2) {
  const G = 400;
  if (!faecher) {
    faecher = new Map();
    for (const { p, art, w } of LINIEN) {
      if (!WAGEN.includes(art)) continue;
      for (let i = 1; i < p.length; i++) {
        const [a, b] = [p[i - 1], p[i]],
          l = hypot(b[0] - a[0], b[1] - a[1]),
          drin = new Set();
        for (let s = 0; s <= l + 80; s += 80)
          for (const u of [-1, 0, 1])
            for (const v of [-1, 0, 1]) {
              const k = min(1, s / l);
              drin.add(floor((a[0] + (b[0] - a[0]) * k + u * 60) / G) * 1e4 + floor((a[1] + (b[1] - a[1]) * k + v * 60) / G)); // prettier-ignore
            }
        for (const k of drin) {
          if (!faecher.has(k)) faecher.set(k, []);
          faecher.get(k).push([...a, ...b, FAHRBAHN[art] ?? w / 2]);
        }
      }
    }
  }
  return (faecher.get(floor(x / G) * 1e4 + floor(y / G)) ?? []).some(([a, b, c, d, r]) => {
    const [u, v] = [c - a, d - b],
      t = min(1, max(0, ((x - a) * u + (y - b) * v) / (u * u + v * v)));
    return hypot(x - a - t * u, y - b - t * v) <= r - rand;
  });
}
/** Darf man hier mit diesem Mittel selbst fahren? Auf den Berg des Hauses geht man nur zu Fuß. */
export function fahrbar(x, y, vx, vy, mittel) {
  if (!HEBE.frei(x, y, vx, vy)) return false;
  if (max(abs(x - M[0]), abs(y - M[1])) < H + 12) return false;
  if (abs(x) < 330 && y < BAHNHOF.y - 45 && y > M[1]) return false; // vor den Toren und am Schiloach
  if (HEBE.stromtiefe(x, y) > 0.6) return false;
  return mittel === 'rad' || aufStrasse(x, y);
}

// ---------- Halte ----------
/** Bahnhöfe der Bahn von den Toren durch die Stadt bis zum Schiloach */
export const BAHNHOEFE = [
  { id: 'schiloach', name: 'Schiloach', p: [BAHNHOF.x, BAHNHOF.y] },
  { id: 'talplatz', name: 'Talplatz am Fuß des Berges', p: [0, TALPLATZ] },
  { id: 'kohanim', name: 'Straße der Kohanim', p: [0, HEBE.KOHENSTRASSE] },
  { id: 'leviim', name: 'Straße der Leviim', p: [0, HEBE.LEVISTRASSE] },
  { id: 'mitte', name: 'Stadtmitte', p: [0, 0] },
  ...TORE.map((t) => ({ id: 'tor-' + t.id, name: 'Tor ' + t.name, p: [t.x, t.y].map((v) => (abs(v) === HALB ? v * (1 - 260 / HALB) : v)) })), // prettier-ignore
];
/** Haltestellen der Busse */
export const HALTESTELLEN = [
  { id: 'schiloach', name: 'Schiloach', p: VORFAHRT },
  ...BAHNHOEFE.slice(1),
  ...HEBE.ORTE.map((o, i) => ({ id: 'ort-' + i, name: o.stamm === 'levi' ? `Stadt der Leviim ${i + 1}` : `Ort der Kohanim ${i - 19}`, p: o.stamm === 'levi' ? [o.x, o.y + (o.y > HEBE.LEVISTRASSE ? -1 : 1) * (FELD / 2 + 60)] : [o.x, o.y + FELD / 2 + 60] })), // prettier-ignore
  { id: 'mittelmeer', name: 'Strand am Mittelmeer', p: [-120700, -104200] },
  { id: 'uferost', name: 'Ostufer', p: [115600, -104900] },
  ...HEBE.STANDORTE.map(([art, [x, y]]) => ({ id: art + x, name: 'Landstraße', p: [x, y + 140] })),
].filter((h) => anschluss(h.p, 'bus').d < 60); // die Mühlen und Keltern abseits der Straßen haben keinen Halt
const haltBei = (liste, [x, y]) => liste.reduce((a, b) => (hypot(b.p[0] - x, b.p[1] - y) < hypot(a.p[0] - x, a.p[1] - y) ? b : a)); // prettier-ignore

// ---------- Ziele ----------
/** fuss = wo man am Ende steht und wohin man blickt; blick = Ansicht mit ihrem Text (karten.js) */
export const ZIELE = [
  { id: 'schiloach', gruppe: 'Zum Haus hinauf', name: 'Schiloach', blick: 'schiloach', fuss: [...TEICH, 0] },
  {
    id: 'haus',
    gruppe: 'Zum Haus hinauf',
    name: 'Auf den Berg, vor die Höfe',
    blick: 'berg',
    fuss: [HOFPLATZ[0], HOFPLATZ[1] + 24, 0],
  },
  { id: 'quelle', gruppe: 'Zum Haus hinauf', name: 'Wo der Strom beginnt', fuss: [...amUferweg(60, 1, 1), -1.1] },
  { id: 'aussicht', gruppe: 'Zum Haus hinauf', name: 'Aussicht vom Ölberg', fuss: [3300, -104300, -1.35] },
  { id: 'talplatz', gruppe: 'Zum Haus hinauf', name: 'Talplatz am Fuß des Berges', fuss: [66, TALPLATZ + 60, 0] },
  { id: 'mitte', gruppe: 'Jerusalem', name: 'Mitte der Stadt', fuss: [43, -330, -0.25] },
  ...TORE.map((t) => {
    const [x, y] = [t.x, t.y].map((v) => (abs(v) === HALB ? v * (1 - 200 / HALB) : v)),
      quer = t.seite === 'ost' || t.seite === 'west';
    return { id: 'tor-' + t.id, gruppe: 'Jerusalem', name: 'Tor ' + t.name, fuss: quer ? [x, y + 43, t.seite === 'ost' ? PI / 2 : -PI / 2] : [x + 43, y, t.seite === 'nord' ? 0 : PI] }; // prettier-ignore
  }),
  { id: 'mittelmeer', gruppe: 'Am Strom', name: 'Strand am Mittelmeer', blick: 'west-meer', fuss: [...STRAND, -1.35] }, // prettier-ignore
  {
    id: 'uferwest',
    gruppe: 'Am Strom',
    name: 'Westufer',
    blick: 'west-ufer',
    fuss: [...amUferweg(15000, 1, -1), -1.4],
  },
  { id: 'uferost', gruppe: 'Am Strom', name: 'Ostufer vor der Arawa', fuss: [...amUferweg(UFERENDE[1], 1, 1), PI / 2] }, // prettier-ignore
];
ZIELE.push({ id: 'quellewest', gruppe: 'Am Strom', name: 'Wo der Strom nach Westen beginnt', blick: 'west-quelle', fuss: [...amUferweg(70, 1, -1), -1.2] }); // prettier-ignore
/** Orte aus den Ansichten, die einen Platz zum Gehen haben, kommen in karten.js dazu */
export const dazu = (z) => ZIELE.some((q) => q.id === z.id) || ZIELE.push(z);

export const WANDERUNGEN = [
  { id: 'aufstieg', name: 'Vom Schiloach zum Haus', text: 'Die Stufen hinauf und durch das Chulda-Tor', mittel: ['fuss'], ueber: ['schiloach', 'haus'] }, // prettier-ignore
  { id: 'rundweg', name: 'Rund um den Berg', text: 'Im freien Raum vor der Mauer, mit Blick auf das Haus', mittel: ['fuss'], punkte: [[95, -101915], [R, M[1]], [0, M[1] - R], [-R, M[1]], [-95, -101915]], ende: 0 }, // prettier-ignore
  { id: 'oelberg', name: 'Auf den Ölberg', text: 'Am jungen Strom entlang und hinauf zur Aussicht', mittel: ['fuss'], ueber: ['quelle', 'aussicht'] }, // prettier-ignore
  { id: 'strom-west', name: 'Am Strom zum Mittelmeer', text: 'Vom Berg bis an den Strand', mittel: ['fuss', 'rad'], punkte: [amUferweg(60, 1, -1), amUferweg(60000, 1, -1), amUferweg(UFERENDE[-1], 1, -1)], ende: -PI / 2 }, // prettier-ignore
  { id: 'strom-ost', name: 'Am Strom nach Osten', text: 'Vom Berg bis vor den Abstieg zur Arawa', mittel: ['fuss', 'rad'], punkte: [amUferweg(60, 1, 1), amUferweg(60000, 1, 1), amUferweg(UFERENDE[1], 1, 1)], ende: PI / 2 }, // prettier-ignore
  { id: 'muehlen', name: 'Mühlen und Keltern', text: 'Rundfahrt über Landstraßen, Felder und Höfe', mittel: ['rad', 'fuss'], punkte: [[-34500, -34360], [-38900, -50300], [-53900, -41220], [-53900, -20320], [-38900, -5420], [-48000, -2860]], ende: 0 }, // prettier-ignore
  { id: 'leviim', name: 'Durch die Städte der Leviim', text: 'Auf der Straße zwischen den beiden Reihen', mittel: ['rad', 'fuss'], punkte: [[-37500, HEBE.LEVISTRASSE], [0, HEBE.LEVISTRASSE], [37500, HEBE.LEVISTRASSE]], ende: PI / 2 }, // prettier-ignore
];

/** Zwischen zwei Punkten, die nicht am Netz liegen: gerade, oder um Häuser herum (Breitensuche) */
export function fusspfad(a, b) {
  const n = max(1, ceil(hypot(b[0] - a[0], b[1] - a[1]) / 1.5)),
    bei = (i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n];
  let ok = true;
  for (let i = 1; i <= n && ok; i++) ok = HEBE.frei(...bei(i), ...bei(i - 1));
  if (ok) return [a, b];
  const S = 5,
    von = new Map([[0, null]]),
    K = (i, j) => i * 4000 + j;
  let rand = [[0, 0]];
  while (rand.length && von.size < 60000) {
    const neu = [];
    for (const [i, j] of rand) {
      const [x, y] = [a[0] + i * S, a[1] + j * S];
      if (hypot(x - b[0], y - b[1]) < S * 1.5) {
        const w = [b];
        for (let k = [i, j]; k; k = von.get(K(...k))) w.unshift([a[0] + k[0] * S, a[1] + k[1] * S]);
        return w.filter((p, m) => m % 4 === 0 || m >= w.length - 2 || aufBerg(p)); // zwischen den Mauern zählt jeder Schritt
      }
      for (const [u, v] of [
        [0, 1],
        [1, 0],
        [0, -1],
        [-1, 0],
        [1, 1],
        [1, -1],
        [-1, 1],
        [-1, -1],
      ]) {
        // prettier-ignore
        const k = K(i + u, j + v);
        if (von.has(k) || !HEBE.frei(x + u * S, y + v * S, x, y)) continue;
        von.set(k, [i, j]);
        neu.push([i + u, j + v]);
      }
    }
    rand = neu;
  }
  return [a, b];
}

/**
 * Eine Reise: zu Fuß zum Weg oder Halt, dann mit dem gewählten Mittel, am Ende zu Fuß ans Ziel.
 * Gibt [{ mittel, bahn: linie(), halte: [{ s, name }] }] zurück, oder null, wenn dieses Mittel nichts nützt.
 */
export function plane(von, nach, mittel) {
  const aus = [],
    zuFuss = (a, b) => {
      const d = hypot(a[0] - b[0], a[1] - b[1]);
      if (d < 3) return true;
      const w = suche(a, b, 'fuss');
      if (!w || w.A.d + w.B.d > d * 0.9) return (aus.push({ mittel: 'fuss', bahn: linie([{ p: fusspfad(a, b), art: 'steg', w: 0 }], 'fuss') }), true); // prettier-ignore
      // Auf die Spur des Weges, nicht auf seine Mitte
      const mitte = linie(w.teile, 'fuss'),
        [p0, p1] = mitte ? [mitte.ort(0), mitte.ort(mitte.l)] : [null, null];
      const teile = [];
      if (p0) {
        teile.push(...fusspfad(a, [p0.x, p0.y]));
        // Draußen genügt jede dritte Stelle; in Toren und Höfen zählt jede
        for (let s = 24; s < mitte.l - 12; s += 8) {
          const q = [mitte.X[s / 8], mitte.Y[s / 8]];
          if (s % 24 === 0 || aufBerg(q)) teile.push(q);
        }
        teile.push(...fusspfad([p1.x, p1.y], b));
      } else teile.push(a, b);
      aus.push({ mittel: 'fuss', bahn: linie([{ p: teile, art: 'steg', w: 0 }], 'fuss') });
      return true;
    };
  if (mittel === 'fuss') return zuFuss(von, nach) && aus.length ? aus : null;
  const liste = { bahn: BAHNHOEFE, bus: HALTESTELLEN }[mittel],
    [a, b] = liste ? [haltBei(liste, von), haltBei(liste, nach)] : [{ p: von }, { p: nach }];
  if (liste && a === b) return null;
  const w = suche(a.p, b.p, mittel);
  if (!w) return null;
  const fahrt = linie(w.teile, mittel);
  if (!fahrt || fahrt.l < 200) return null;
  // Lohnt es sich? Wer länger zu Fuß geht als ohne Fahrzeug, bleibt besser gleich dabei
  const gerade0 = hypot(von[0] - nach[0], von[1] - nach[1]),
    [s, e] = [fahrt.ort(0), fahrt.ort(fahrt.l)],
    zu = hypot(von[0] - s.x, von[1] - s.y) + hypot(nach[0] - e.x, nach[1] - e.y);
  if (zu > gerade0 * ABWEG) return null;
  zuFuss(von, [s.x, s.y]);
  const halte = [];
  if (liste)
    for (const h of liste) {
      if (h === a || h === b) continue;
      let [nah, wo] = [60, 0];
      for (let i = 0; i < fahrt.n; i += 3) {
        const d = hypot(fahrt.X[i] - h.p[0], fahrt.Y[i] - h.p[1]);
        if (d < nah) [nah, wo] = [d, i * SCHRITT];
      }
      if (nah < 60 && wo > 600 && wo < fahrt.l - 600 && !halte.some((q) => abs(q.s - wo) < 900)) halte.push({ s: wo, name: h.name }); // prettier-ignore
    }
  aus.push({ mittel, bahn: fahrt, halte: halte.sort((p, q) => p.s - q.s), von: a.name, bis: b.name });
  zuFuss([e.x, e.y], nach);
  return aus;
}
/** Eine Wanderung über mehrere Punkte, ganz mit einem Mittel */
export function planeWeg(punkte, mittel) {
  const teile = [];
  for (let i = 1; i < punkte.length; i++) {
    const w = suche(punkte[i - 1], punkte[i], mittel);
    if (!w) return null;
    teile.push(...w.teile);
  }
  const bahn = linie(teile, mittel);
  return bahn && [{ mittel, bahn, halte: [] }];
}

// ---------- Schabbat ----------
export const SCHABBATWEG = 2000;
/** Der Ort, von dem aus man am Schabbat rechnet: die ganze Stadt zählt wie vier Ellen */
export function schabbatort([x, y]) {
  const k = (x0, x1, y0, y1) => ({ x0, x1, y0, y1 }),
    in_ = (q) => x >= q.x0 && x <= q.x1 && y >= q.y0 && y <= q.y1,
    orte = [k(-HALB, HALB, -HALB, HALB), k(-H, H, HAUS.y - H, HAUS.y + H), ...HEBE.ORTE.map((o) => k(o.x - FELD / 2, o.x + FELD / 2, o.y - FELD / 2, o.y + FELD / 2))]; // prettier-ignore
  return orte.find(in_) ?? k(x, x, y, y);
}
/** So weit steht jemand außerhalb des Ortes: gemessen in einem Quadrat mit den Ecken (Eruwin 4:8) */
export const ausserhalb = (o, x, y) => max(o.x0 - x, x - o.x1, o.y0 - y, y - o.y1, 0);
export const IN_HEBE = (x, y) => y > NORDRAND.kohanim - 60000;
