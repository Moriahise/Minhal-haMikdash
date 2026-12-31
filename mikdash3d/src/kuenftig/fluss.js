// Der Strom aus dem Haus, wie man ihn zu Fuß erlebt (Jecheskel 47:1–12). Reine Rechnung in Ellen; x = Osten, y = Süden.
//
// Belegt: viermal tausend Ellen, gemessen vor der Mauer (Raschi 47:3); das Wasser reicht erst bis zu den Knöcheln, dann bis zu
// den Knien, dann bis zu den Hüften, dann kann man nur noch schwimmen (47:3–5); tiefer als bis zu den Hüften geht man nicht
// hinein (Joma 77b; Raschi 47:4); beim Zurückkommen stehen an beiden Ufern sehr viele Bäume (47:7), jeder mit essbarer Frucht (47:12).
// ANNAHME: Breite, Tiefe in Zahlen, Form der Ufer, Zahl und Arten der Bäume, Lauf und Lage der Mündung.
import { ELLE } from './masse.js';
import { gitter, strecke, zufall } from './ort.js';

const { min, max, abs, hypot, floor, PI, sin, cos } = Math;
export const weich = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

// ---------- Tiefe und Ufer ----------
export const TAUSEND = 1000;
/** Wassertiefe in der Mitte, s Ellen vor der Mauer */
const TIEFEN = [[0, 0.1], [1000, 0.24], [2000, 1.05], [3000, 2.05], [4000, 5], [6000, 9]]; // prettier-ignore
export function wassertiefe(s) {
  const i = max(
      1,
      TIEFEN.findIndex(([a]) => a >= s),
    ),
    [[a, p], [b, q]] = s >= 6000 ? TIEFEN.slice(-2) : [TIEFEN[i - 1], TIEFEN[i]];
  return p + (q - p) * max(0, min(1, (s - a) / (b - a)));
}
/** Weiter als bis zu den Hüften geht man nicht hinein (Joma 77b) */
export const HUEFTE = 2.3;
/** Wie weit das Wasser jemandem reicht: 0 trocken, 1 Knöchel, 2 Knie, 3 Hüften */
export const reicht = (t) => (t < 0.06 ? 0 : t < 0.5 ? 1 : t < 1.45 ? 2 : 3);
/** So breit ist der Streifen am Wasser, auf dem man geht und die Bäume stehen */
export const UFER = 66;
/** Höhe des Grundes über dem Wasserspiegel, a Ellen neben der Mitte; nur bis zum Ende des Ufers */
export function querschnitt(a, breit, tief) {
  const r = abs(a);
  if (r < breit) return -tief * weich((breit - r) / min(breit, 5 + 5 * tief));
  return min(0.9, (r - breit) * 0.16) + (r - breit) * 0.012;
}
/** Boden g neben dem Strom: Bett und Ufer genau, dahinter eine Böschung bis zum Gelände */
export function mitBett(g, spiegel, a, breit, tief) {
  const d = abs(a) - breit - UFER;
  if (d <= 0) return spiegel + querschnitt(a, breit, tief);
  const rand = spiegel + querschnitt(breit + UFER, breit, tief);
  return min(max(g, rand - 0.6 * d), rand + 1.2 * d);
}

// ---------- Bäume ----------
/** »Jeder Baum mit essbarer Frucht« (47:12); Radak: von allen Früchten der Welt. Welche hier stehen, ist Annahme.
 * Zahlen wie in pflanzform: 4 Ölbaum, 5 Feige, 6 Granatapfel, 7 Dattelpalme */
const ARTEN = [5, 7, 6, 4, 5, 6, 7];
/** lauf(s) → [x, y, Richtung], breite(s); frei(x, y) = darf hier ein Baum stehen? */
export function uferbaeume({ von, bis, schritt, reihen, lauf, breite, frei, saat = 0 }) {
  const aus = [];
  let k = saat;
  for (let s = von; s < bis; s += schritt)
    for (const seite of [-1, 1])
      for (let r = 0; r < reihen; r++) {
        const z = (q) => zufall(++k * 1.7 + q),
          a = s + (z(1) - 0.5) * schritt * 0.8,
          [x, y, w] = lauf(a),
          quer = seite * (breite(a) + 27 + r * 21 + (z(2) - 0.5) * 12),
          p = [x - sin(w) * quer, y + cos(w) * quer];
        if (frei(...p)) aus.push({ x: p[0], y: p[1], s: a, art: ARTEN[floor(z(3) * ARTEN.length)], g: 1 + z(4) * 0.55, dreh: z(5) * 7 }); // prettier-ignore
      }
  return aus;
}

// ---------- Die Mündung am Salzmeer ----------
const m = (meter) => meter / ELLE;
/** hoehe = entpacktes Gelände (blaupause/data/land/muendung.hoehe): x, y in Ellen um die Stelle, wo der Strom ins Meer geht */
export function erzeugeMuendung(hoehe) {
  const { fein, grob, wasser } = hoehe,
    h0 = wasser, // Nullhöhe ist der Spiegel des Meeres
    H = (z) => (z - h0) / ELLE,
    raster = (g) => gitter(g.n, m(g.schritt), -m(((g.n - 1) / 2) * g.schritt), -m(((g.n - 1) / 2) * g.schritt), Float32Array.from(g.z, H)), // prettier-ignore
    nah = raster(fein),
    weit = raster(grob),
    halb = -nah.x0,
    fenster = { x0: -halb, x1: halb, y0: -halb, y1: halb },
    grund = (x, y) => (max(abs(x), abs(y)) < halb ? nah : weit).hoehe(x, y);

  // Der Lauf: die berechneten Punkte rund gemacht, am Ende ein Stück ins Meer hinaus
  let p = hoehe.strom.map(([x, y]) => [m(x), m(y)]);
  p[0] = [-halb, p[0][1]];
  const [e0, e1] = p.slice(-2),
    raus = hypot(e1[0] - e0[0], e1[1] - e0[1]);
  p.push([e1[0] + ((e1[0] - e0[0]) / raus) * 700, e1[1] + ((e1[1] - e0[1]) / raus) * 700]);
  for (let k = 0; k < 4; k++) p = [p[0], ...p.slice(1).flatMap((b, i) => [0.25, 0.75].map((t) => [p[i][0] + (b[0] - p[i][0]) * t, p[i][1] + (b[1] - p[i][1]) * t])), p.at(-1)]; // prettier-ignore
  const lauf = strecke(p),
    // Wo der Lauf das Meer erreicht
    muendung = (() => {
      let s = 0;
      while (s < lauf.l && grund(...lauf.ort(s)) > 0) s += 10;
      return s;
    })(),
    breite = (s) => 78 + 62 * weich((s - muendung + 1900) / 1400) + 150 * weich((s - muendung + 260) / 420),
    tiefe = () => 7;
  // Der Spiegel folgt dem Gelände bergab und endet auf der Höhe des Meeres; er liegt ein wenig eingeschnitten
  const SCHRITT = 20,
    stufen = [];
  let tief = Infinity;
  for (let s = 0; s <= lauf.l + SCHRITT; s += SCHRITT) {
    let g = 0;
    for (let k = -3; k <= 3; k++) g += grund(...lauf.ort(s + k * 30)) / 7;
    stufen.push((tief = min(tief, max(0, g - 5 * min(1, max(0, muendung - s) / 400)))));
  }
  const spiegel = (s) => {
    const u = max(0, min(lauf.l, s)) / SCHRITT,
      i = floor(u);
    return stufen[i] + (stufen[min(stufen.length - 1, i + 1)] - stufen[i]) * (u - i);
  };
  /** Nächste Stelle des Laufs: [s, Abstand zur Mitte] */
  const teile = lauf.p.slice(1).map((b, i) => ({ a: lauf.p[i], b }));
  let summe = 0;
  for (const t of teile) {
    t.l = hypot(t.b[0] - t.a[0], t.b[1] - t.a[1]);
    t.s = summe;
    summe += t.l;
  }
  function naechst(x, y) {
    let beste = [0, Infinity];
    for (const { a, b, l, s } of teile) {
      if (abs(x - a[0]) - l > beste[1] || abs(y - a[1]) - l > beste[1]) continue;
      const t = max(0, min(1, ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / (l * l))),
        d = hypot(x - a[0] - t * (b[0] - a[0]), y - a[1] - t * (b[1] - a[1]));
      if (d < beste[1]) beste = [s + t * l, d];
    }
    return beste;
  }

  // Sümpfe und Lachen, die das Wasser des Stroms nicht erreicht: »zum Salz sind sie bestimmt« (47:11)
  const [mx, my, mw] = lauf.ort(muendung);
  const uferlinie = (y, von = -halb) => {
    let x = von;
    while (x < halb && grund(x, y) > 0) x += 8;
    return x;
  };
  const LACHEN = [[0, 30, 24, 50], [70, 27, 25, 54], [142, 33, 26, 56], [30, 24, 20, 116], [106, 26, 21, 120]].map(([dy, r, q, ab]) => {
    const y = my + 1010 + dy,
      x = uferlinie(y, mx - 1500) - ab;
    return { x, y, r, q, h: max(1.6, grund(x, y)) };
  }); // prettier-ignore
  // Der Strom teilt sich in Arme (Raschi 47:9): flache Sandbänke vor und in der Mündung; Lage auf dem Lauf, quer, Länge, Breite
  const INSELN = [[-235, -45, 95, 20], [-125, 52, 120, 24], [-15, -28, 110, 22], [55, 122, 105, 25], [75, -132, 110, 24]].map(([s, a, l, q]) => {
    const [x, y, w] = lauf.ort(muendung + s);
    return { x: x - sin(w) * a, y: y + cos(w) * a, w, l, q, h: max(0, spiegel(muendung + s)) + 0.7 };
  }); // prettier-ignore
  function rohboden(x, y) {
    let g = grund(x, y);
    if (max(abs(x), abs(y)) >= halb) return g;
    const [s, d] = naechst(x, y);
    if (d < 1500 && s > 0) {
      // Im Meer verliert sich das Bett
      const z = mitBett(g, spiegel(s), d, breite(s), tiefe(s)),
        k = 1 - weich((s - muendung - 60) / 260);
      g = g * (1 - k) + z * k;
    }
    for (const i of INSELN) {
      const [u, v] = [(x - i.x) * cos(i.w) + (y - i.y) * sin(i.w), (y - i.y) * cos(i.w) - (x - i.x) * sin(i.w)],
        k = weich(1.35 - hypot(u / (i.l / 2), v / i.q));
      if (k > 0) g += (max(g, i.h) - g) * weich(k * 1.5);
    }
    for (const l of LACHEN) {
      const q = hypot((x - l.x) / l.r, (y - l.y) / l.q);
      if (q < 2) g = g + (l.h - 0.9 * weich((1.02 - q) * 6) + 0.5 * weich(1 - abs(q - 1.12) * 7) - g) * (1 - weich((q - 1.3) / 0.7)); // prettier-ignore
    }
    return g;
  }
  const boden = rohboden;

  /** Wie tief das Wasser hier über dem Grund steht; ≤ 0 = trocken */
  function wasserBei(x, y) {
    const b = boden(x, y),
      [s, d] = naechst(x, y);
    return max(-b, s > 0 && s < muendung + 200 && d < breite(s) ? spiegel(s) - b : 0, ...LACHEN.map((l) => (hypot((x - l.x) / l.r, (y - l.y) / l.q) < 1 ? l.h - 0.35 - b : 0))); // prettier-ignore
  }
  const stand = boden;
  const frei = (x, y, vx = x, vy = y) =>
    max(abs(x), abs(y)) < halb - 60 && wasserBei(x, y) < HUEFTE && abs(boden(x, y) - boden(vx, vy)) < 0.4 + 0.75 * hypot(x - vx, y - vy); // prettier-ignore

  /** Punkt am Ufer: s auf dem Lauf, a Ellen neben dem Wasser; seite −1 = links (Norden), 1 = rechts (Süden) */
  const amUfer = (s, a, seite) => {
    const [x, y, w] = lauf.ort(s),
      q = seite * (breite(s) + a);
    return [x - sin(w) * q, y + cos(w) * q, w];
  };
  // Der Strand nördlich und südlich der Mündung
  const strand = (dy, a = 10) => [uferlinie(my + dy, mx - 1500) - a, my + dy];
  const FISCHER = [
    ...[-1, 1].flatMap((seite) =>
      [620, 520, 430, 330, 245].map((d, i) => {
        const [x, y, w] = amUfer(muendung - d - (seite > 0 ? 40 : 0), 3 + zufall(i + d) * 2, seite);
        return { x, y, w: w - (seite * PI) / 2 };
      }),
    ),
    // Am flachen Strand: so weit draußen, dass das Netz in tieferes Wasser fällt
    ...[-560, -480, -640, 340, 680].map((dy) => {
      let x = uferlinie(my + dy, mx - 1500) - 60;
      while (x < halb && boden(x + 20, my + dy) > -1) x += 2;
      return { x, y: my + dy, w: 0 };
    }),
  ].map((f, i) => ({ ...f, h: boden(f.x, f.y), takt: zufall(i + 0.4) * 9, farbe: zufall(i + 7) }));
  // Plätze zum Trocknen der Netze (47:10; Metzudat David): auf der Erde ausgebreitet und an Stangen
  const NETZE = [-1, 1].flatMap((seite) =>
    Array.from({ length: 9 }, (_, i) => {
      const [x, y] = strand(seite * (430 + (i % 5) * 62) + (seite < 0 ? -30 : 20), 58 + floor(i / 5) * 52);
      return { x, y, w: zufall(i + seite) * 0.5, haengt: i % 3 === 1 };
    }),
  );
  const BOOTE = Array.from({ length: 9 }, (_, i) => {
    const y = my + (i % 2 ? 1 : -1) * (420 + zufall(i) * 900);
    return { x: uferlinie(y, mx - 1500) + 90 + zufall(i + 3) * 700, y, w: zufall(i + 9) * 6 };
  });
  /** Wo Fische schwimmen: im Strom vor der Mündung und davor im Meer */
  const SCHWAERME = [
    ...[640, 500, 360, 230, 110].flatMap((d) => [-1, 1].map((seite) => [...amUfer(muendung - d, -26, seite), spiegel(muendung - d)])), // prettier-ignore
    ...[-600, -450, 420, 560].map((dy) => [strand(dy, -44)[0], my + dy, 0, 0]),
  ].map(([x, y, , h], i) => ({ x, y, h, r: 9 + zufall(i) * 12, n: 9, sinn: i % 2 ? 1 : -1 }));

  /** Wer hier ist: Fischer, Leute an den Netzen, Salzsammler, Wanderer unter den Bäumen */
  function leute(t, schabbat) {
    const steh = (x, y, w, i, geht = false, art = 'gross') => ({ x, y, h: stand(x, y), w, geht, art, farbe: zufall(i * 3.3 + 1) }); // prettier-ignore
    const aus = [];
    if (!schabbat) {
      FISCHER.forEach((f, i) => aus.push(steh(f.x, f.y, f.w, i)));
      NETZE.forEach((n, i) => i % 2 || aus.push(steh(n.x - 17, n.y + 4, n.w, i + 30)));
      LACHEN.forEach((l, i) => aus.push(steh(l.x - l.r * 1.18, l.y + 3, 0.2, i + 50), steh(l.x - l.r * 0.5, l.y - l.q * 1.2, 1.4, i + 60))); // prettier-ignore
    }
    for (let i = 0; i < 26; i++) {
      const seite = i % 2 ? 1 : -1,
        weg = 1500,
        u = (zufall(i) * 2 * weg + t * (2 + zufall(i + 0.3))) % (2 * weg),
        hin = u < weg,
        [x, y, w] = amUfer(muendung - 330 - (hin ? weg - u : u - weg), 13 + zufall(i + 0.6) * 5, seite);
      aus.push(steh(x, y, hin ? w : w + PI, i + 80, true, i % 5 === 2 ? 'kind' : 'gross'));
    }
    return aus;
  }
  const baeume = uferbaeume({
    von: 60,
    bis: muendung - 90,
    schritt: 25,
    reihen: 3,
    lauf: (s) => lauf.ort(s),
    breite,
    frei: (x, y) => {
      const [s, d] = naechst(x, y);
      return d > breite(s) + 18 && d < breite(s) + UFER + 24 && abs(boden(x + 6, y) - boden(x - 6, y)) < 9;
    },
  });
  return { id: 'muendung', plan: { regen_mm: 90 }, art: '', nah, weit, fenster, halb, pegel: 0, lauf, muendung, breite, tiefe, spiegel, naechst, boden, stand, frei, wasserBei, amUfer, strand, uferlinie, LACHEN, INSELN, FISCHER, NETZE, BOOTE, SCHWAERME, leute, baeume, ort: [mx, my, mw] }; // prettier-ignore
}

/** Der Wurf eines Netzes zur Zeit t: Lage vor dem Fischer, Größe und Höhe über dem Wasser; null = Pause */
export function wurf(t) {
  const u = t % 11;
  if (u < 1.1) return { vor: 3 + 17 * (u / 1.1), gross: 0.2 + 0.8 * weich(u / 0.9), hoch: 3 + 5 * sin((u / 1.1) * PI) * 0.9 - 2.8 * (u / 1.1) }; // prettier-ignore
  if (u < 3) return { vor: 20, gross: 1, hoch: 0.2 - 0.5 * (u - 1.1) };
  if (u < 7.5) return { vor: 20 - 16 * ((u - 3) / 4.5), gross: 1 - 0.78 * weich((u - 3) / 3.5), hoch: -0.75 + 1.6 * weich((u - 5) / 2.5) }; // prettier-ignore
  return null;
}
