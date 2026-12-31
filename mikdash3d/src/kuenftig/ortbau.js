// Die Formen einer Stadt der Blaupause: Gelände, Häuser mit Dachgärten, Synagogen, Bäume, dazu die großen Bauten nach
// den beiden Bildern: der Terrassenhügel von Massada und das Halbrund mit Kanal in der Ebene von Jericho.
import * as THREE from 'three';
import { Form, farbe } from './formen.js';
import { viertelNah } from './haeuser.js';
import { BAUMFREI, HALBRUND, HUEGEL, KANAL, RUNDBAU, abschnitte, imVieleck, schwerpunkt, vorderkante, zufall } from './ort.js'; // prettier-ignore
import { landton, steilheit } from './ortbild.js';

const { sin, cos, min, max, abs, PI, hypot, floor, round, asin, sqrt } = Math;
// prettier-ignore
const T = Object.fromEntries(Object.entries({ stein: '#ead9b2', hell: '#f4ead0', dunkel: '#c9b384', weiss: '#f8f1de', schatten: '#5d5140', glas: '#3f5e78', holz: '#7a5230', latte: '#8d6a40', gold: '#c9a24a', bronze: '#a97b3a', laub: '#5f8a45', laub2: '#7a9a50', hecke: '#567d3c', rasen: '#8fae63', erde: '#8a7350', blume: '#c4357e', blume2: '#e08a3c', wasser: '#58bcc4', becken: '#3a97a3', mast: '#5d5a50', stoff: '#efe3c4', stoff2: '#c98a52', bank: '#a78a5c', saeule: '#3c7a63', netz: '#b9a988', boot: '#7a5a38' }).map(([k, v]) => [k, farbe(v)]));

// ---------- Gelände ----------
/** Teil des feinen Gitters als Netz mit Bildkoordinaten auf bild = { x0, y0, weite } */
export function feld(ort, [i0, i1, j0, j1], bild, aussparung) {
  const { n, schritt, x0, y0, h } = ort.nah,
    [w, t] = [i1 - i0 + 1, j1 - j0 + 1],
    [p, no, uv, ix] = [new Float32Array(3 * w * t), new Float32Array(3 * w * t), new Float32Array(2 * w * t), []],
    H = (i, j) => h[max(0, min(n - 1, j)) * n + max(0, min(n - 1, i))];
  for (let j = 0; j < t; j++)
    for (let i = 0; i < w; i++) {
      const [a, b, k] = [i0 + i, j0 + j, j * w + i],
        [x, y] = [x0 + a * schritt, y0 + b * schritt],
        v = [H(a - 1, b) - H(a + 1, b), 2 * schritt, H(a, b - 1) - H(a, b + 1)],
        l = hypot(...v);
      p.set([x, H(a, b), y], 3 * k);
      no.set([v[0] / l, v[1] / l, v[2] / l], 3 * k);
      uv.set([(x - bild.x0) / bild.weite, 1 - (y - bild.y0) / bild.weite], 2 * k);
      if (i === w - 1 || j === t - 1 || aussparung?.(a, b)) continue;
      ix.push(k, k + w, k + 1, k + 1, k + w, k + w + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(no, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(ix);
  return g;
}
/** Die weite Umgebung bis zwanzig Kilometer, nur in Farben */
export function umgebung(ort) {
  const { n, schritt, x0, y0, h } = ort.weit,
    [p, no, co, ix] = [new Float32Array(3 * n * n), new Float32Array(3 * n * n), new Float32Array(3 * n * n), []],
    H = (i, j) => h[max(0, min(n - 1, j)) * n + max(0, min(n - 1, i))],
    f = new THREE.Color(),
    { fenster: F } = ort,
    // Punkte weit im feinen Fenster liegen tiefer, damit nichts durchscheint
    tief = (x, y) => (min(x - F.x0, F.x1 - x, y - F.y0, F.y1 - y) > schritt + 4 ? 260 : 0);
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const [x, y, k] = [x0 + i * schritt, y0 + j * schritt, j * n + i],
        v = [H(i - 1, j) - H(i + 1, j), 2 * schritt, H(i, j - 1) - H(i, j + 1)],
        l = hypot(...v),
        t = landton(ort, x, y, hypot(v[0], v[2]) / (2 * schritt));
      p.set([x, h[k] - tief(x, y), y], 3 * k);
      no.set([v[0] / l, v[1] / l, v[2] / l], 3 * k);
      f.setRGB(...t.map((q) => q / 255), THREE.SRGBColorSpace);
      co.set([f.r, f.g, f.b], 3 * k);
      if (i < n - 1 && j < n - 1) ix.push(k, k + n, k + 1, k + 1, k + n, k + n + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(no, 3));
  g.setAttribute('color', new THREE.BufferAttribute(co, 3));
  g.setIndex(ix);
  return g;
}

// ---------- Kleine Helfer ----------
/** Zeichnen im eigenen Achsenkreuz: a nach vorn, b nach rechts, z über h0 */
const kreuzung = (x, y, w, h0) => {
  const [c, s] = [cos(w), sin(w)];
  return (a, b, z) => [x + a * c - b * s, y + a * s + b * c, h0 + z];
};
/** Wand entlang einer Linie von Punkten [a, b] mit Dicke 0; Netze mit beidseitigem Stoff */
function wand(f, P, linie, z0, z1, ton, uv) {
  let s = 0;
  for (let i = 0; i < linie.length - 1; i++) {
    const [p, q] = [linie[i], linie[i + 1]],
      l = hypot(q[0] - p[0], q[1] - p[1]);
    f.viereck(P(...p, z0), P(...q, z0), P(...q, z1), P(...p, z1), ton, uv?.(s, s + l));
    s += l;
  }
}
/** Band zwischen zwei gleich langen Linien, etwa ein Weg oder ein Beet */
function band(f, P, a, b, za, zb, ton) {
  for (let i = 0; i < a.length - 1; i++) f.viereck(P(...a[i], za), P(...a[i + 1], za), P(...b[i + 1], zb), P(...b[i], zb), ton); // prettier-ignore
}
function kuppel(f, [x, y, h], r, ton, { hoch = 1, n = 18, reihen = 5 } = {}) {
  for (let j = 0; j < reihen; j++)
    for (let i = 0; i < n; i++) {
      const p = (a, b) => {
          const [u, v] = [(a / n) * 2 * PI, (b / reihen) * (PI / 2)];
          return [x + r * cos(v) * cos(u), y + r * cos(v) * sin(u), h + r * hoch * sin(v)];
        },
        e = [p(i + 1, j), p(i, j), p(i, j + 1), p(i + 1, j + 1)];
      f.viereck(...e, ton, undefined, e.map((q) => [(q[0] - x) / r, (q[2] - h) / r, (q[1] - y) / r])); // prettier-ignore
    }
}
/** Bogen als dunkle Öffnung vor einer Wand; u = Lage auf der Wand, P(u, z) → Punkt */
function bogenfeld(f, P, u, breit, hoch, ton, z0 = 0) {
  const r = breit / 2,
    n = 8,
    oben = z0 + hoch - r;
  f.viereck(P(u - r, z0), P(u + r, z0), P(u + r, oben), P(u - r, oben), ton);
  for (let i = 0; i < n; i++) {
    const [a, b] = [(i / n) * PI, ((i + 1) / n) * PI];
    f.viereck(P(u + r * cos(a), oben), P(u + r * cos(b), oben), P(u + r * cos(b), oben + r * sin(b)), P(u + r * cos(a), oben + r * sin(a)), ton); // prettier-ignore
  }
}

// ---------- Häuser ----------
/** Häuser in Kacheln: [[Wände, Erdgeschosse, Dächer], …]; Synagogen stehen in eigener Form */
export function haeuser(ort) {
  const kacheln = new Map(),
    K = 900;
  for (const h of ort.bauten) {
    if (h.was === 's') continue;
    const k = `${floor(h.x / K)}/${floor(h.y / K)}`;
    if (!kacheln.has(k)) kacheln.set(k, []);
    kacheln.get(k).push(h);
  }
  return [...kacheln.values()].map((liste) => viertelNah({ bloecke: [], haeuser: liste }).slice(1));
}
/** Gärten, Lauben und runde Aufbauten auf den Dächern, Markisen vor den Läden, Kuppeln über Lehrhaus und Rathaus */
export function schmuck(ort) {
  const f = new Form();
  for (const h of ort.bauten) {
    const P = kreuzung(h.x, h.y, h.w, h.h),
      q = (a, b, l, t, z0, z1, ton, dach) => {
        const [x, y] = P(a, b, 0);
        f.quader({ x, y, l, t, w: h.w }, h.h + z0, h.h + z1, ton, dach === undefined ? {} : { dach });
      },
      z = (n) => zufall(h.i * 7.3 + n);
    if (h.was === 'm' || h.was === 'z') {
      const r = min(h.t * 0.36, 9);
      f.walze(P(-h.l * 0.18, 0, 0), P(-h.l * 0.18, 0, 3), r + 0.8, r + 0.8, T.hell, 18, false);
      kuppel(f, P(-h.l * 0.18, 0, 3), r + 0.8, h.was === 'm' ? T.weiss : T.stoff, { hoch: 0.8 });
    }
    if (h.dach) {
      const [a0, a1, t] = [0, h.l / 2 - 6, h.t - 4],
        [m, l] = [(a0 + a1) / 2, a1 - a0];
      if (l < 7) continue;
      if (h.dach === 'gruen') {
        q(m, 0, l, t, 0, 0.7, T.erde, T.rasen);
        for (let i = 0; i < 9; i++) f.kugel(P(a0 + 1.5 + z(i) * (l - 3), (z(i + 20) - 0.5) * (t - 2), 1.1), 0.8 + z(i + 40), i % 3 ? T.laub : T.laub2, 5); // prettier-ignore
      } else if (h.dach === 'rund') {
        const r = min(t / 2, l / 2, 7) * 0.8;
        f.walze(P(m, 0, 0), P(m, 0, 2.6), r, r, T.hell, 18, false);
        f.walze(P(m, 0, 2.6), P(m, 0, 3.4), r * 0.95, r * 0.72, T.weiss, 18);
        if (z(5) < 0.4) f.walze(P(m, 0, 3.4), P(m, 0, 3.9), r * 0.6, r * 0.5, T.laub, 14);
      } else {
        // Laube: Pfosten, Latten und Weinlaub, darunter Bänke
        const L = min(l, 18),
          B = min(t, 13);
        for (const a of [-1, 1]) for (const b of [-1, 1]) q(m + (a * L) / 2, (b * B) / 2, 0.7, 0.7, 0, 5.6, T.holz);
        for (let i = 0; i <= 7; i++) q(m - L / 2 + (i * L) / 7, 0, 0.35, B + 1.6, 5.6, 6, T.latte);
        for (let i = 0; i < 10; i++) f.kugel(P(m + (z(i) - 0.5) * L, (z(i + 11) - 0.2) * B * 0.7, 6.1), 1 + z(i + 22) * 1.1, i % 3 ? T.laub : T.laub2, 5); // prettier-ignore
        q(m, -B * 0.25, L * 0.6, 1.4, 0, 1, T.stoff);
        // Beet an der Brüstung mit Blüten, die über die Wand hängen
        const s = z(33) < 0.5 ? 1 : -1;
        q(m, s * (h.t / 2 - 1.6), l, 1.5, 0, 1.6, T.erde, T.laub);
        if (z(34) < 0.55)
          for (let i = 0; i < 9; i++) f.kugel(P(a1 - 1 - z(i + 50) * 7, s * (h.t / 2 + 0.2), 2 - z(i + 60) * 8), 0.7 + z(i + 70) * 0.8, z(35) < 0.7 ? T.blume : T.blume2, 5); // prettier-ignore
      }
    }
    if (h.zone === 'misch' && !h.was)
      for (const s of [-1, 1])
        for (let i = 0; i < 3; i++) {
          const [u, br] = [(i - 1) * h.l * 0.3, h.l * 0.24],
            [y0, z0] = [(s * h.t) / 2, h.b - h.h + 6];
          f.viereck(P(u - br / 2, y0, z0), P(u + br / 2, y0, z0), P(u + br / 2, y0 + s * 5, z0 - 1.4), P(u - br / 2, y0 + s * 5, z0 - 1.4), i % 2 ? T.stoff2 : T.stoff); // prettier-ignore
        }
  }
  return f.fertig();
}
/** Synagogen: höher als alle Häuser, hohe Bogenfenster, der Schrein nach Jerusalem, das Tor gegenüber */
export function synagogen(ort) {
  const f = new Form();
  for (const h of ort.bauten) {
    if (h.was !== 's') continue;
    const [x, y, w] = [h.x, h.y, h.w];
    f.quader({ x, y, l: h.l + 1.4, t: h.t + 1.4, w }, h.unten, h.b, T.dunkel);
    f.quader({ x, y, l: h.l, t: h.t, w }, h.b, h.h, T.hell, { dach: T.stein });
    f.quader({ x, y, l: h.l + 1.2, t: h.t + 1.2, w }, h.h - 1.2, h.h + 1.8, T.stein);
    const r = min(h.t * 0.4, 13);
    f.walze([x, y, h.h + 1.8], [x, y, h.h + 6], r, r, T.hell, 20, false);
    kuppel(f, [x, y, h.h + 6], r, T.weiss, { hoch: 0.9, n: 22, reihen: 6 });
    for (let k = 0; k < 4; k++) {
      const quer = k % 2,
        // k = 0: Wand in Richtung +l; dreht mit k um je eine Vierteldrehung
        P0 = kreuzung(x, y, w + (k * PI) / 2, h.b),
        breite = quer ? h.l : h.t,
        tief = quer ? h.t : h.l,
        P = (vor) => (u, z) => P0(tief / 2 + vor, u, z);
      if (k === h.schrein) {
        // Nische des Schreins, außen als Vorsprung zu sehen
        const [nx, ny] = P0(tief / 2 + 1.4, 0, 0);
        f.quader({ x: nx, y: ny, l: 3.4, t: min(13, breite * 0.5), w: w + (k * PI) / 2 }, h.unten, h.h - 9, T.stein, { dach: T.weiss }); // prettier-ignore
        continue;
      }
      const tor = k === (h.schrein + 2) % 4,
        n = max(1, floor((breite - 6) / 9));
      for (let i = 0; i < n; i++) {
        const u = (i - (n - 1) / 2) * (breite / n);
        if (tor && abs(u) < 7) continue;
        bogenfeld(f, P(0.25), u, 4.6, h.hoch - 14, T.stein, 7);
        bogenfeld(f, P(0.4), u, 3.4, h.hoch - 16, T.glas, 8);
      }
      if (tor) {
        bogenfeld(f, P(0.6), 0, 9, 17, T.stein, 0);
        bogenfeld(f, P(0.8), 0, 6.4, 14.5, T.holz, 0);
      }
    }
  }
  return f.fertig();
}

// ---------- Bäume ----------
/** Formen: Palme, Laubbaum, Ölbaum, Zypresse; Höhe 1 */
export function baumformen(fein = 6) {
  const palme = new Form(),
    baum = new Form(),
    oel = new Form(),
    zypresse = new Form(),
    stamm = farbe('#8a6d4b');
  palme.walze([0, 0, 0], [0.02, 0, 0.42], 0.045, 0.036, stamm, 6, false);
  palme.walze([0.02, 0, 0.42], [0, 0, 0.76], 0.036, 0.034, stamm, 6, false);
  for (let i = 0; i < 13; i++) {
    const w = i * 2.4,
      steigt = 0.05 + (i % 3) * 0.055,
      ton = farbe(['#6d8f3f', '#5a7f38', '#7d9b4c'][i % 3]);
    let v = [0, 0.76];
    for (let k = 1; k <= 3; k++) {
      const r = k * 0.125,
        q = [r, 0.76 + steigt * k * 1.5 - 0.034 * k * k * (1 + (i % 3) * 0.2)],
        [b0, b1] = [[0.02, 0.055, 0.05][k - 1], [0.055, 0.05, 0.008][k - 1]],
        P = (rr, quer, z) => [rr * cos(w) - quer * sin(w), rr * sin(w) + quer * cos(w), z];
      // Wedel wie ein Dach: von beiden Seiten zur Rippe
      for (const s of [-1, 1]) {
        const e = [P(v[0], 0, v[1]), P(q[0], 0, q[1]), P(q[0], s * b1, q[1] - b1 * 0.7), P(v[0], s * b0, v[1] - b0 * 0.7)]; // prettier-ignore
        palme.viereck(...e, ton, undefined, e.map(() => [cos(w) * 0.3, 0.9, sin(w) * 0.3])); // prettier-ignore
      }
      v = q;
    }
  }
  palme.kugel([0, 0, 0.73], 0.05, farbe('#b9803a'), 5); // Datteln
  baum.walze([0, 0, 0], [0, 0, 0.42], 0.05, 0.04, stamm, 5, false);
  for (const [x, y, h, r, t] of [[0, 0, 0.7, 0.3, '#5f8d46'], [0.17, 0.08, 0.55, 0.22, '#54803e'], [-0.15, 0.1, 0.57, 0.21, '#6b984e']]) baum.kugel([x, y, h], r, farbe(t), fein); // prettier-ignore
  oel.walze([0, 0, 0], [0.05, 0, 0.42], 0.09, 0.06, farbe('#7a6a52'), 5, false);
  for (const [x, y, h, r, t] of [[0, 0, 0.72, 0.3, '#8a9a68'], [0.22, 0.1, 0.6, 0.23, '#7c8d5c'], [-0.18, -0.12, 0.62, 0.24, '#82935f']]) oel.kugel([x, y, h], r, farbe(t), fein); // prettier-ignore
  zypresse.walze([0, 0, 0], [0, 0, 0.14], 0.03, 0.03, stamm, 5, false);
  zypresse.walze([0, 0, 0.1], [0, 0, 0.45], 0.07, 0.11, farbe('#46653a'), 7, false);
  zypresse.walze([0, 0, 0.45], [0, 0, 1], 0.11, 0.01, farbe('#4d6e3f'), 7, false);
  return { palme: palme.fertig(), baum: baum.fertig(), oel: oel.fertig(), zypresse: zypresse.fertig() };
}
/** Wo Bäume stehen: [x, y, Größe, h] je Art. Rund um die Stadt bleibt ein Gürtel frei (Bawa Batra 2:7). */
export function baeume(ort, sparsam = 1) {
  const aus = { palme: [], baum: [], oel: [], zypresse: [] },
    regen = ort.plan.regen_mm,
    trocken = regen < 200,
    aussen = ort.ringe.at(-1).p,
    amRand = (x, y, r) => aussen.some((p) => hypot(p[0] - x, p[1] - y) < r),
    [erste, zweite] = trocken ? ['palme', 'oel'] : ['baum', 'oel'],
    dazu = (art, x, y, g, h) => {
      if (ort.hausBei(x, y, art === 'palme' ? 3 : g * 0.3) || ort.imWasser(x, y)) return;
      if (h === undefined && ort.rundbau && hypot(x - ort.rundbau.x, y - ort.rundbau.y) < (ort.rondell ? 84 : 42)) return; // prettier-ignore
      aus[art].push([x, y, g, h ?? ort.boden(x, y) - 0.4]);
    };
  ort.bloecke.forEach((b, i) => {
    const anzahl = { park: 34, gruen: 12, wald: 40, wohnen_hoch: 7, wohnen_mittel: 7, wohnen_niedrig: 6, gemeinbedarf: 6, misch: 3 }[b.zone]; // prettier-ignore
    if (!anzahl) return;
    // Jericho, die Palmenstadt (Dewarim 34:3): zwischen den Häusern dicht begrünt
    const dichte = ort.art === 'palmen' && !/park|gruen|wald/.test(b.zone) ? 3.2 : 1;
    const xs = b.p.map((p) => p[0]),
      ys = b.p.map((p) => p[1]),
      [x0, x1, y0, y1] = [min(...xs), max(...xs), min(...ys), max(...ys)];
    for (let n = 0; n < anzahl * dichte * sparsam; n++) {
      const z = (q) => zufall(i * 61 + n * 7.7 + q);
      for (let v = 0; v < 6; v++) {
        const [x, y] = [x0 + z(v) * (x1 - x0), y0 + z(v + 10) * (y1 - y0)];
        if (!imVieleck([x, y], b.p)) continue;
        const art = b.zone === 'gruen' ? zweite : z(20) < 0.6 ? erste : z(21) < 0.5 ? zweite : 'zypresse';
        dazu(art, x, y, (art === 'palme' ? 19 : art === 'zypresse' ? 17 : 11) * (0.8 + z(22) * 0.5));
        break;
      }
    }
  });
  ort.gaerten.forEach((p, i) => {
    const xs = p.map((q) => q[0]),
      ys = p.map((q) => q[1]),
      [x0, x1, y0, y1] = [min(...xs), max(...xs), min(...ys), max(...ys)];
    for (let n = 0; n < 60 * sparsam; n++) {
      const [x, y] = [x0 + zufall(i * 83 + n * 1.7) * (x1 - x0), y0 + zufall(i * 41 + n * 2.3 + 0.4) * (y1 - y0)];
      if (n % 3 || !imVieleck([x, y], p)) continue;
      const art = ['palme', 'oel', 'baum', 'zypresse'][floor(zufall(n + i * 7) * 4)];
      dazu(art, x, y, (art === 'palme' ? 21 : art === 'zypresse' ? 16 : 11) * (0.8 + zufall(n * 3 + i) * 0.4));
    }
  });
  // Alleen an den Achsen, auf den großen Bildern am Wasser vier Reihen Palmen
  for (const s of ort.radiale) {
    if (s.art !== 'achse') continue;
    const reihen = s.haupt && ort.art === 'palmen' ? [16, 37] : [s.breit / 2 - 3.4],
      art = s.haupt && ort.art === 'palmen' ? 'palme' : trocken ? 'palme' : 'zypresse';
    for (const [a, b] of abschnitte(ort, s))
      for (let d = a + 9; d < b - 6; d += (reihen.length > 1 ? 22 : 27) / min(1, sparsam + 0.25)) {
        const [x, y, w] = s.ort(d);
        for (const r of reihen)
          for (const q of [-1, 1]) {
            const p = [x - sin(w) * q * r, y + cos(w) * q * r];
            if (hypot(...p) > ort.platz * 0.9) dazu(art, ...p, art === 'palme' ? 23 + zufall(d + r) * 5 : 15);
          }
      }
  }
  // Freies Land: vereinzelt, mit Abstand zur Stadt
  const R = ort.radius;
  for (let i = 0; i < (trocken ? 260 : 620) * sparsam; i++) {
    const [w, r] = [zufall(i + 0.11) * 2 * PI, R * (0.6 + zufall(i + 0.29) * 1.5)],
      [x, y] = [r * cos(w), r * sin(w)];
    if (ort.innen(x, y) || amRand(x, y, BAUMFREI + 14) || steilheit(ort, x, y) > 0.45) continue;
    if (ort.pegel != null && ort.boden(x, y) < ort.pegel + 4) continue;
    if (ort.denkmale.some((d) => hypot(d.x - x, d.y - y) < d.r)) continue;
    if (ort.zufahrt?.p.some((p) => hypot(p[0] - x, p[1] - y) < 26)) continue;
    dazu(zweite, x, y, 9 + zufall(i + 0.5) * 5);
  }
  const garten = ort.sonder.find((s) => s.typ === 'garten');
  if (garten)
    for (let i = -9; i <= 9; i++)
      for (let j = -9; j <= 9; j++)
        if (i && j && (sparsam === 1 || (i + j) % 2)) dazu('palme', garten.x + i * 25, garten.y + j * 25, 22 + zufall(i * 31 + j) * 6); // prettier-ignore
  if (ort.art === 'terrassen') {
    // Bäume auf den Stufen
    for (let k = 0; k < HUEGEL.r.length; k++) {
      const r = HUEGEL.r[k] - 7,
        n = round((2 * PI * r) / 24);
      for (let i = 0; i < n * sparsam; i++) {
        const w = ((i + 0.5) / (n * sparsam)) * 2 * PI,
          [a, b] = [r * cos(w), r * sin(w)];
        if (a > 0 && abs(b) < HUEGEL.treppe + 5) continue;
        dazu(i % 3 ? 'oel' : 'zypresse', ...ort.aus(a, b), 8 + zufall(i + k * 40) * 4, ort.h0 + (k + 1) * HUEGEL.stufe + 1.4); // prettier-ignore
      }
    }
    for (let i = 0; i < 26 * sparsam; i++) {
      const [w, r] = [i * 2.4, 14 + sqrt(i / (26 * sparsam)) * 58];
      if (r > 34) dazu(i % 3 ? 'oel' : 'zypresse', ...ort.aus(r * cos(w), r * sin(w)), 8 + zufall(i) * 4, ort.h0 + HUEGEL.r.length * HUEGEL.stufe + HUEGEL.krone.h + 0.6); // prettier-ignore
    }
  }
  if (ort.art === 'palmen') {
    // Gärten auf den Stufen des Halbrunds und Palmen am Teich
    for (let k = 0; k < 2; k++)
      for (let i = 0; i < 34 * sparsam; i++) {
        const b = ((i + 0.5) / (34 * sparsam) - 0.5) * 2 * (HALBRUND.r[k] - 12);
        if (abs(b) < HALBRUND.tor.l / 2 + 6) continue;
        dazu(['oel', 'zypresse', 'baum'][i % 3], ...ort.aus(vorderkante(k, b) - 9, b), 8 + zufall(i + k * 9) * 4, ort.h0 + HALBRUND.h[k] + 1); // prettier-ignore
      }
    const { teich } = KANAL;
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) dazu('palme', ...ort.aus(teich.a0 + 6 + i * 13, s * (teich.halb + 13)), 24 + zufall(i) * 4); // prettier-ignore
  }
  if (!ort.art)
    for (let i = 0; i < 16; i++) {
      const w = ((i + 0.5) / 16) * 2 * PI;
      dazu(erste, ort.platz * 0.62 * cos(w), ort.platz * 0.62 * sin(w), erste === 'palme' ? 20 : 12);
    }
  return aus;
}

// ---------- Straßen, Plätze, Technik ----------
/** Lampen, Bänke, Ladesäulen, Brunnen, Becken: [fest, Licht, Wasser] */
export function ausstattung(ort) {
  const [f, licht, wasser] = [new Form(), new Form(), new Form()],
    lampe = (x, y, hoch) => {
      if (ort.hausBei(x, y, 0.6) || ort.imWasser(x, y)) return;
      if (ort.rondell && hypot(x - ort.rondell.x, y - ort.rondell.y) < 82) return;
      const h = ort.stand(x, y);
      f.walze([x, y, h - 1], [x, y, h + hoch], 0.3, 0.2, T.mast, 5, false);
      licht.kugel([x, y, h + hoch + 0.4], 0.65, [1, 1, 1], 6);
    },
    becken = (x, y, r, ton = T.wasser) => {
      let [lo, hi] = [1e9, -1e9];
      for (let i = 0; i < 12; i++) {
        const h = ort.boden(x + r * cos(i / 2), y + r * sin(i / 2));
        [lo, hi] = [min(lo, h), max(hi, h)];
      }
      f.walze([x, y, lo - 1], [x, y, hi + 1.6], r, r, T.stein, 26, false);
      f.walze([x, y, hi + 0.6], [x, y, hi + 1.6], r - 1.4, r - 1.4, T.dunkel, 26, false);
      wasser.walze([x, y, hi + 0.3], [x, y, hi + 1], r - 1.4, r - 1.4, ton, 26);
      return hi + 1.6;
    };
  ort.ringe.forEach((r, i) => {
    if (!i) return;
    for (let s = 20; s < r.l; s += 95) {
      const [x, y, w] = r.ort(s),
        q = (r.breit / 2 - 2.4) * ((s / 95) % 2 < 1 ? 1 : -1);
      if (ort.kreuzungen.some((k) => hypot(...[0, 1].map((n) => ort.aus(k.a, 0)[n] - [x, y][n])) < (ort.haupt.breit ?? 0) / 2 + 4)) continue; // prettier-ignore
      if (ort.rondell && hypot(x - ort.rondell.x, y - ort.rondell.y) < 84) continue;
      lampe(x - sin(w) * q, y + cos(w) * q, 11);
      if (r.art === 'hauptring' && i) {
        const h = ort.boden(x + sin(w) * q, y - cos(w) * q);
        f.quader({ x: x + sin(w) * q, y: y - cos(w) * q, l: 0.9, t: 0.9 }, h - 0.5, h + 3, T.saeule);
      }
    }
  });
  for (const s of ort.radiale) {
    if (s.art !== 'achse') continue;
    for (const [a, b] of abschnitte(ort, s))
      for (let d = a + 20; d < b; d += 54)
        for (const q of s.haupt && ort.art ? [-1, 1] : [1]) {
          const [x, y, w] = s.ort(d),
            r = q * (s.haupt && ort.art === 'palmen' ? 27 : s.breit / 2 - 6.4);
          lampe(x - sin(w) * r, y + cos(w) * r, 10);
          const [bx, by] = [x - sin(w) * r + 6 * cos(w), y + cos(w) * r + 6 * sin(w)],
            h = ort.stand(bx, by);
          if (!ort.hausBei(bx, by, 1) && !(ort.rondell && hypot(bx - ort.rondell.x, by - ort.rondell.y) < 82))
            f.quader({ x: bx, y: by, l: 6, t: 1.8, w }, h - 0.5, h + 1.1, T.bank);
        }
  }
  // Parks: Rundweg mit Bänken und einem Becken
  for (const b of ort.bloecke) {
    if (b.zone !== 'park') continue;
    const [mx, my] = schwerpunkt(b.p);
    if (!ort.hausBei(mx, my, 12) && imVieleck([mx, my], b.p)) becken(mx, my, 7);
    for (let i = 0; i < 8; i++) {
      const w = (i / 8) * 2 * PI,
        [x, y] = [mx + 29 * cos(w), my + 29 * sin(w)],
        h = ort.boden(x, y);
      if (imVieleck([x, y], b.p)) f.quader({ x, y, l: 6, t: 1.8, w: w + PI / 2 }, h - 0.6, h + 1.1, T.bank);
    }
  }
  if (!ort.art) {
    // Stadtplatz: Brunnen in der Mitte, Bänke im Kreis, Lampen
    const h = becken(0, 0, 11);
    f.walze([0, 0, h - 1.4], [0, 0, h + 5], 1.6, 1, T.stein, 10);
    f.walze([0, 0, h + 5], [0, 0, h + 5.8], 4, 4.6, T.stein, 16);
    for (let i = 0; i < 24; i++) {
      const w = (i / 24) * 2 * PI,
        r = ort.platz * 0.5;
      f.quader({ x: r * cos(w), y: r * sin(w), l: 6, t: 1.8, w: w + PI / 2 }, ort.boden(r * cos(w), r * sin(w)) - 0.4, ort.boden(r * cos(w), r * sin(w)) + 1.1, T.bank); // prettier-ignore
      if (i % 3 === 0) lampe(ort.platz * 0.74 * cos(w), ort.platz * 0.74 * sin(w), 12);
    }
  }
  for (const s of ort.sonder) {
    const { x, y } = s,
      h = ort.boden(x, y);
    if (s.typ === 'hochbehaelter') {
      f.walze([x, y, h - 14], [x, y, h + 13], 21, 21, T.stein, 28, false);
      for (let i = 0; i < 28; i++) f.quader({ x: x + 21 * cos(i * 0.2244), y: y + 21 * sin(i * 0.2244), l: 1.6, t: 1.2, w: i * 0.2244 }, h - 12, h + 13, T.hell); // prettier-ignore
      f.walze([x, y, h + 13], [x, y, h + 14.4], 22.6, 22.6, T.hell, 28);
      kuppel(f, [x, y, h + 14.4], 19, T.weiss, { hoch: 0.32, n: 28 });
    } else if (s.typ === 'klaeranlage') {
      for (const [a, b] of [[-26, 0], [26, 0], [0, 40]]) becken(x + a, y + b, 19, T.becken); // prettier-ignore
      f.quader({ x: x + 42, y: y + 40, l: 30, t: 18 }, h - 6, h + 9, T.stein, { dach: T.rasen });
    } else if (s.typ === 'rueckhalt') becken(x, y, 24);
  }
  if (ort.rondell) rundbau(f, licht, ort.rondell.x, ort.rondell.y, ort.boden(ort.rondell.x, ort.rondell.y), T.weiss, T.glas); // prettier-ignore
  if (ort.ufer) amMeer(f, ort);
  return [f.fertig(), licht.fertig(), wasser.fertig()];
}
/** Offener Rundbau auf Säulen mit Kuppel, zum Sitzen im Schatten */
function rundbau(f, licht, x, y, h, stein, dach) {
  const { r, h: hoch } = RUNDBAU;
  f.walze([x, y, h - 2], [x, y, h + 0.7], r + 5.5, r + 5.5, T.stein, 36);
  f.walze([x, y, h + 0.7], [x, y, h + 1.4], r + 4, r + 4, T.hell, 36);
  for (let i = 0; i < 16; i++) {
    const w = ((i + 0.5) / 16) * 2 * PI,
      [a, b] = [x + r * cos(w), y + r * sin(w)];
    f.quader({ x: a, y: b, l: 3, t: 3, w }, h + 1.4, h + 2.2, stein);
    f.walze([a, b, h + 2.2], [a, b, h + hoch - 1], 1.05, 0.9, stein, 10, false);
    f.quader({ x: a, y: b, l: 3, t: 3, w }, h + hoch - 1, h + hoch, stein);
  }
  f.walze([x, y, h + hoch], [x, y, h + hoch + 3], r + 2.4, r + 2.4, stein, 40, false);
  // Unterseite und Oberseite des Kranzes
  for (let i = 0; i < 40; i++) {
    const [a, b] = [(i / 40) * 2 * PI, ((i + 1) / 40) * 2 * PI],
      p = (w, q, z) => [x + q * cos(w), y + q * sin(w), z];
    f.viereck(p(a, r - 4, h + hoch), p(b, r - 4, h + hoch), p(b, r + 2.4, h + hoch), p(a, r + 2.4, h + hoch), stein);
    f.viereck(p(a, r - 5, h + hoch + 3), p(b, r - 5, h + hoch + 3), p(b, r + 2.4, h + hoch + 3), p(a, r + 2.4, h + hoch + 3), stein); // prettier-ignore
    f.viereck(p(a, r - 4, h + hoch), p(b, r - 4, h + hoch), p(b, r - 4, h + hoch + 3), p(a, r - 4, h + hoch + 3), T.stein); // prettier-ignore
  }
  f.walze([x, y, h + hoch + 3], [x, y, h + hoch + 5], r - 3, r - 3, stein, 36, false);
  kuppel(f, [x, y, h + hoch + 5], r - 3, dach, { hoch: 0.62, n: 28, reihen: 7 });
  for (let i = 0; i < 28; i += 2) {
    const w = (i / 28) * 2 * PI;
    for (let j = 0; j < 6; j++) {
      const q = (v) => [x + (r - 2.7) * cos(v) * cos(w), y + (r - 2.7) * cos(v) * sin(w), h + hoch + 5 + (r - 2.7) * 0.62 * sin(v)]; // prettier-ignore
      f.walze(q((j / 7) * (PI / 2)), q(((j + 1) / 7) * (PI / 2)), 0.28, 0.28, T.gold, 4, false);
    }
  }
  f.kugel([x, y, h + hoch + 5 + (r - 3) * 0.62 + 0.8], 1.1, T.gold, 8);
  for (let i = 0; i < 6; i++) {
    const w = (i / 6) * 2 * PI;
    f.quader({ x: x + 13 * cos(w), y: y + 13 * sin(w), l: 7, t: 2, w: w + PI / 2 }, h + 1.4, h + 2.6, T.bank);
    licht.kugel([x + 17 * cos(w + 0.5), y + 17 * sin(w + 0.5), h + hoch - 1.6], 0.6, [1, 1, 1], 6);
  }
}
/** »Von En Gedi bis En Eglajim breitet man Netze aus« (Jecheskel 47:10): Netze zum Trocknen und Boote am Ufer */
function amMeer(f, ort) {
  const { x, y, w } = ort.ufer,
    P = kreuzung(x, y, w, 0);
  for (let i = 0; i < 16; i++) {
    const b = (i - 7.5) * 38,
      [px, py] = P(-60 - zufall(i) * 20, b, 0),
      h = max(ort.boden(px, py), ort.pegel) - 1;
    for (const s of [-1, 1]) f.walze([px - sin(w) * s * 13, py + cos(w) * s * 13, h], [px - sin(w) * s * 13, py + cos(w) * s * 13, h + 8], 0.35, 0.3, T.holz, 5); // prettier-ignore
    for (let k = -6; k <= 6; k++) f.walze([px - sin(w) * k * 2.1, py + cos(w) * k * 2.1, h + 2], [px - sin(w) * k * 2.1, py + cos(w) * k * 2.1, h + 7.6], 0.09, 0.09, T.netz, 3, false); // prettier-ignore
    for (let k = 0; k < 5; k++) f.walze([px - sin(w) * 13, py + cos(w) * 13, h + 2.4 + k * 1.3], [px + sin(w) * 13, py - cos(w) * 13, h + 2.4 + k * 1.3], 0.09, 0.09, T.netz, 3, false); // prettier-ignore
    if (i % 2) continue;
    const [bx, by] = P(70 + zufall(i + 5) * 260, b * 1.6, 0),
      z = ort.pegel;
    f.quader({ x: bx, y: by, l: 15, t: 5, w: w + zufall(i) }, z - 0.4, z + 1.9, T.boot, { dach: T.latte });
    f.walze([bx, by, z + 1.8], [bx, by, z + 15], 0.3, 0.2, T.holz, 5);
    const [sx, sy] = [cos(w + zufall(i)), sin(w + zufall(i))];
    f.viereck([bx, by, z + 4], [bx + sx * 7, by + sy * 7, z + 4], [bx + sx * 1, by + sy, z + 14], [bx, by, z + 14], T.weiss); // prettier-ignore
  }
}

// ---------- Massada: Stadt auf Stufen ----------
/** → [Stein, Wände mit Fenstern, Bogengang, Licht] */
export function terrassen(ort) {
  const [f, wandf, bogenf, licht] = [new Form(), new Form(), new Form(), new Form()],
    { r: R, stufe, treppe, krone } = HUEGEL,
    P = kreuzung(0, 0, ort.vorn, ort.h0),
    // Kreislinie mit Lücke für die Treppe, von einer Seite der Treppe zur anderen
    kreis = (r, n, luecke = treppe) => {
      const a = asin(min(1, luecke / r));
      return Array.from({ length: n + 1 }, (_, i) => {
        const w = a + (i / n) * (2 * PI - 2 * a);
        return [r * cos(w), r * sin(w)];
      });
    },
    kiste = (a, b, l, t, z0, z1, ton, dach, dreh = 0) => {
      const [x, y] = P(a, b, 0);
      f.quader({ x, y, l, t, w: ort.vorn + dreh }, ort.h0 + z0, ort.h0 + z1, ton, dach === undefined ? {} : { dach });
    };
  R.forEach((r, i) => {
    const [z0, z1] = [i * stufe, (i + 1) * stufe],
      n = 96,
      aussen = kreis(r, n),
      innen = i < R.length - 1 ? R[i + 1] : krone.r - 1;
    if (!i) {
      // Unten ein Bogengang rundherum
      const joch = 11;
      wand(bogenf, P, aussen, z0 - 2, z1 - 1.4, T.hell, (s, t) => [s / (4 * joch), 0, t / (4 * joch), 1]);
      const zahl = round((2 * PI * r) / joch);
      for (let k = 0; k < zahl; k++) {
        const w = (k / zahl) * 2 * PI;
        if (abs(r * sin(w)) < treppe + 1 && cos(w) > 0) continue;
        kiste((r + 1) * cos(w), (r + 1) * sin(w), 2.6, 2, z0 - 2, z1 - 1.4, T.hell, null, w);
      }
    } else {
      wand(wandf, P, aussen, z0, z1 - 1.4, T.hell, (s, t) => [s / 32, 0, t / 32, 0.5]);
      const zahl = round((2 * PI * r) / 8);
      for (let k = 0; k < zahl; k++) {
        const w = ((k + 0.5) / zahl) * 2 * PI;
        if (abs(r * sin(w)) < treppe + 0.8 && cos(w) > 0) continue;
        kiste((r + 0.5) * cos(w), (r + 0.5) * sin(w), 1.6, 1.1, z0, z1 - 1.4, T.weiss, null, w);
      }
    }
    // Gesims, Brüstung, Hecke, Weg
    wand(f, P, kreis(r + 1.4, n), z1 - 1.6, z1 + 1.9, T.weiss);
    band(f, P, kreis(r + 1.4, n), kreis(r - 0.6, n), z1 + 1.9, z1 + 1.9, T.weiss);
    band(f, P, kreis(r + 1.4, n), kreis(r, n), z1 - 1.6, z1 - 1.6, T.dunkel);
    wand(f, P, kreis(r - 0.6, n), z1, z1 + 1.9, T.hell);
    band(f, P, kreis(r - 0.6, n), kreis(r - 10, n), z1 + 1.3, z1 + 1.3, T.erde);
    for (const [a, b, h] of [
      [-1, -4.6, 3],
      [-6.4, -9.6, 2.4],
    ]) {
      wand(f, P, kreis(r + a, n, treppe + 1), z1 + 1, z1 + h, T.hecke);
      band(f, P, kreis(r + a, n, treppe + 1), kreis(r + b, n, treppe + 1), z1 + h, z1 + h, i % 2 ? T.laub : T.hecke);
      wand(f, P, kreis(r + b, n, treppe + 1), z1 + 1, z1 + h, T.laub2);
    }
    wand(f, P, kreis(r - 10, n), z1, z1 + 1.3, T.hell);
    band(f, P, kreis(r - 10, n), kreis(innen, n), z1, z1, T.stein);
    // Überhängendes Grün
    for (let k = 0; k < 70; k++) {
      const w = zufall(k + i * 100) * 2 * PI;
      if (cos(w) > 0 && abs(r * sin(w)) < treppe + 4) continue;
      f.kugel(P((r + 1.6) * cos(w), (r + 1.6) * sin(w), z1 + 1 - zufall(k + 7) * 3.5), 1 + zufall(k + 3) * 1.3, k % 3 ? T.laub : T.laub2, 5); // prettier-ignore
    }
    for (let k = 0; k < 22; k++) {
      const w = ((k + 0.5) / 22) * 2 * PI;
      if (cos(w) > 0 && abs(r * sin(w)) < treppe + 6) continue;
      licht.kugel(P((r - 11.4) * cos(w), (r - 11.4) * sin(w), z1 + 2), 0.55, [1, 1, 1], 5);
    }
    // Die große Treppe: Lauf mit Wangen, dahinter der Absatz
    const [fuss, kopf] = [r + 9, r - 11],
      stufen = 20;
    for (let k = 0; k < stufen; k++) {
      const [a, b] = [fuss - (k * 20) / stufen, fuss - ((k + 1) * 20) / stufen],
        [u, v] = [z0 + (k * stufe) / stufen, z0 + ((k + 1) * stufe) / stufen];
      f.viereck(P(a, -treppe, u), P(a, treppe, u), P(a, treppe, v), P(a, -treppe, v), T.stein);
      f.viereck(P(a, -treppe, v), P(a, treppe, v), P(b, treppe, v), P(b, -treppe, v), T.weiss);
    }
    for (const s of [-1, 1]) {
      const b = s * (treppe + 0.7);
      kiste((fuss + kopf) / 2, b, 20, 1.4, z0 - 2, z1 + 1.9, T.hell);
      // Leuchte auf jeder Wange
      kiste(fuss + 1.2, b, 2.4, 2.4, z0 - 2, z0 + 6, T.weiss);
      licht.kugel(P(fuss + 1.2, b, z0 + 6.9), 0.9, [1, 1, 1], 6);
    }
    const a1 = i < R.length - 1 ? R[i + 1] + 9 : krone.r - 6;
    f.viereck(P(kopf, -treppe, z1), P(kopf, treppe, z1), P(a1, treppe, z1), P(a1, -treppe, z1), T.stein);
  });
  // Die Krone: Haus des Gebets und des Lernens, mit senkrechten Rippen und dem Bogen zur Treppe
  const z = R.length * stufe,
    n = 72,
    ring = kreis(krone.r, n, 0);
  wand(f, P, ring, z, z + krone.h, T.weiss);
  for (let k = 0; k < 84; k++) {
    const w = ((k + 0.5) / 84) * 2 * PI;
    if (cos(w) > 0 && abs(krone.r * sin(w)) < 20) continue;
    kiste((krone.r + 1) * cos(w), (krone.r + 1) * sin(w), 3, 1.7, z, z + krone.h + 2 + (k % 6 === 0 ? 2 : 0), T.hell, null, w); // prettier-ignore
    if (k % 2) kiste((krone.r + 0.2) * cos(w + 0.037), (krone.r + 0.2) * sin(w + 0.037), 0.6, 2.4, z + 4, z + krone.h - 4, T.glas, null, w + 0.037); // prettier-ignore
  }
  band(f, P, ring, kreis(0.01, n, 0), z + krone.h, z + krone.h, T.rasen);
  // Der Saal ragt über alles: die Synagoge an der höchsten Stelle der Stadt (Rambam, Tefilla 11:2)
  const saal = 27;
  f.walze(P(0, 0, z + krone.h), P(0, 0, z + krone.h + 14), saal, saal, T.weiss, 40, false);
  for (let k = 0; k < 20; k++) {
    const w = ((k + 0.5) / 20) * 2 * PI,
      Q = kreuzung(...P(saal * cos(w), saal * sin(w), 0).slice(0, 2), ort.vorn + w, ort.h0 + z + krone.h);
    bogenfeld(f, (u, h) => Q(0.6, u, h), 0, 4.4, 10, T.glas, 1.5);
  }
  f.walze(P(0, 0, z + krone.h + 14), P(0, 0, z + krone.h + 16), saal + 1.4, saal + 1.4, T.stein, 40);
  kuppel(f, P(0, 0, z + krone.h + 16), saal - 2, T.weiss, { hoch: 0.62, n: 36, reihen: 8 });
  // Tor
  kiste(krone.r - 4, 0, 14, 46, z, z + krone.h + 9, T.weiss, T.stein);
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) kiste(krone.r + 3.6, s * (13.5 + k * 2.7), 1, 1.5, z, z + krone.h + 5, T.gold); // prettier-ignore
  const vor = (a) => (u, h) => P(a, u, z + h);
  bogenfeld(f, vor(krone.r + 3.3), 0, 21, 30, T.stein);
  bogenfeld(f, vor(krone.r + 3.6), 0, 17, 27, T.schatten);
  bogenfeld(licht, vor(krone.r + 3.8), 0, 9, 17, [1, 0.86, 0.6]);
  auffahrt(f, ort, P);
  return [f, wandf, bogenf, licht].map((q) => q.fertig());
}
/** Die geschwungene Rampe auf Stützen, vom vierten Absatz hinab zum Platz */
function auffahrt(f, ort, P) {
  const N = 64,
    halb = 7,
    punkt = (u, quer) => {
      const [w, r, h] = HUEGEL.auffahrt(u);
      const [w2, r2] = HUEGEL.auffahrt(u + 0.004),
        [a, b] = [r * cos(w), r * sin(w)],
        [da, db] = [r2 * cos(w2) - a, r2 * sin(w2) - b],
        l = hypot(da, db) || 1;
      return [a - (db / l) * quer, b + (da / l) * quer, h];
    },
    boden = (a, b) => {
      const [x, y] = ort.aus(a, b);
      return ort.stand(x, y) - ort.h0;
    };
  for (let i = 0; i < N; i++) {
    const [u, v] = [i / N, (i + 1) / N],
      e = (t, q, z = 0) => {
        const [a, b, h] = punkt(t, q);
        return P(a, b, max(h, boden(a, b) + 0.25) + z);
      };
    f.viereck(e(u, -halb), e(v, -halb), e(v, halb), e(u, halb), T.dunkel);
    f.viereck(e(u, -halb, -2.2), e(v, -halb, -2.2), e(v, halb, -2.2), e(u, halb, -2.2), T.stein);
    for (const s of [-1, 1]) {
      f.viereck(e(u, s * halb, -2.2), e(v, s * halb, -2.2), e(v, s * halb, 1.7), e(u, s * halb, 1.7), T.weiss);
      f.viereck(e(u, s * (halb - 0.8)), e(v, s * (halb - 0.8)), e(v, s * (halb - 0.8), 1.7), e(u, s * (halb - 0.8), 1.7), T.weiss); // prettier-ignore
      f.viereck(e(u, s * halb, 1.7), e(v, s * halb, 1.7), e(v, s * (halb - 0.8), 1.7), e(u, s * (halb - 0.8), 1.7), T.weiss); // prettier-ignore
    }
    if (i % 5 === 2) {
      const [a, b, h] = punkt(u, 0),
        g = boden(a, b);
      if (h - g > 5) f.walze(P(a, b, g - 1), P(a, b, h - 1.5), 2.1, 2.8, T.hell, 10, false);
    }
  }
}

// ---------- Ebene von Jericho: Halbrund, Teich und Kanal ----------
/** → [Stein, Wände mit Fenstern, Bogengang, Licht, Wasser] */
export function palmenstadt(ort) {
  const [f, wandf, bogenf, licht, wasser] = [new Form(), new Form(), new Form(), new Form(), new Form()],
    { r: R, h: HOCH, hinten, tor } = HALBRUND,
    P = kreuzung(0, 0, ort.vorn, ort.h0),
    kiste = (a, b, l, t, z0, z1, ton, dach, dreh = 0) => {
      const [x, y] = P(a, b, 0);
      f.quader({ x, y, l, t, w: ort.vorn + dreh }, ort.h0 + z0, ort.h0 + z1, ton, dach === undefined ? {} : { dach });
    },
    /** Vorderlinie der Stufe i, rechts oder links vom Tor, von außen nach innen; ein = so viel weiter hinten */
    linie = (i, s, zurueck = 0, n = 30) =>
      Array.from({ length: n + 1 }, (_, k) => {
        const w = (k / n) * (PI / 2 - asin(tor.l / 2 / R[i])),
          b = (R[i] - zurueck) * cos(w);
        return [max(hinten, vorderkante(i, R[i] * cos(w)) - zurueck), s * max(b, tor.l / 2)];
      }),
    kern = tor.licht;
  for (let i = 0; i < R.length; i++)
    for (const s of [-1, 1]) {
      const [z0, z1] = [i ? HOCH[i - 1] : 0, HOCH[i]],
        l = linie(i, s);
      if (!i) wand(bogenf, P, l, -1, z1 - 2, T.hell, (a, b) => [a / 72, 0, b / 72, 1]);
      else wand(wandf, P, l, z0, z1 - 2, T.hell, (a, b) => [a / 32, 0, b / 32, 0.5]);
      wand(f, P, l, z1 - 2, z1 + 2, T.weiss);
      band(f, P, l, linie(i, s, 1), z1 + 2, z1 + 2, T.weiss);
      wand(f, P, linie(i, s, 1), z1, z1 + 2, T.hell);
      // Pfeiler unten, Rippen oben
      const pfeiler = i ? 6 : 18;
      let weg = 0;
      for (let k = 0; k < l.length - 1; k++) {
        const [p, q] = [l[k], l[k + 1]],
          d = hypot(q[0] - p[0], q[1] - p[1]),
          dreh = Math.atan2(q[1] - p[1], q[0] - p[0]);
        for (; weg < d; weg += pfeiler) kiste(p[0] + ((q[0] - p[0]) * weg) / d, p[1] + ((q[1] - p[1]) * weg) / d, i ? 1.3 : 3, i ? 2 : 3, z0 - 1, z1 - 2, T.weiss, null, dreh); // prettier-ignore
        weg -= d;
      }
      // Dach der Stufe: vorn Garten, dahinter Weg oder die nächste Wand
      band(f, P, linie(i, s, 1), linie(i, s, 17), z1 + 1, z1 + 1, T.rasen);
      wand(f, P, linie(i, s, 17), z1, z1 + 1, T.hell);
      const mitte = Array.from({ length: 31 }, () => [hinten, s * (tor.l / 2)]);
      band(f, P, linie(i, s, 17), mitte, z1, z1, T.stein);
      for (let k = 0; k < 26; k++) {
        const b = s * (tor.l / 2 + 3 + zufall(k + i * 40) * (R[i] - tor.l / 2 - 12));
        f.kugel(P(vorderkante(i, b) - 3 - zufall(k) * 12, b, z1 + 1.8), 1.2 + zufall(k + 9) * 1.6, k % 5 === 0 ? T.blume : k % 2 ? T.laub : T.hecke, 5); // prettier-ignore
        if (k % 3 === 0)
          f.kugel(P(vorderkante(i, b) + 0.8, b, z1 + 0.6 - zufall(k + 4) * 5), 1.2 + zufall(k + 2), T.laub, 5);
      }
      // Rückwand
      const br = R[i];
      wandf.viereck(P(hinten, s * (tor.l / 2), z0), P(hinten, s * br, z0), P(hinten, s * br, z1), P(hinten, s * (tor.l / 2), z1), T.hell, [0, 0, round((br - tor.l / 2) / 8) / 4, (z1 - z0) / 27.5]); // prettier-ignore
    }
  // Torbau mit dem großen Bogen, durch den man hindurchgeht
  const L = tor.vorn - hinten,
    m = (tor.vorn + hinten) / 2,
    seite = (tor.l / 2 - tor.licht) / 2;
  for (const s of [-1, 1]) {
    kiste(m, s * (tor.licht + seite), L, seite * 2, -1, tor.h, T.weiss, T.stein);
    // Goldene Gitter links und rechts
    for (let k = 0; k < 7; k++) kiste(tor.vorn + 0.7, s * (tor.licht + 5 + k * 3), 1.6, 1.4, 4, tor.h - 7, T.gold);
    for (let k = 0; k < 15; k++)
      kiste(tor.vorn + 0.4, s * (tor.licht + 14), 0.8, 20, 5 + k * 4.2, 5.7 + k * 4.2, T.bronze);
    for (let k = 0; k < 8; k++) licht.kugel(P(tor.vorn - 12 - k * 24, s * (tor.licht - 1), 15), 0.7, [1, 1, 1], 6);
  }
  // Gewölbe
  const kaempfer = 40,
    n = 12;
  for (let k = 0; k < n; k++) {
    const q = (i) => [tor.licht * cos((i / n) * PI), kaempfer + tor.licht * sin((i / n) * PI)],
      [a, b] = [q(k), q(k + 1)];
    f.viereck(P(hinten, ...a), P(tor.vorn, ...a), P(tor.vorn, ...b), P(hinten, ...b), T.stein);
    for (const x of [hinten, tor.vorn])
      f.viereck(P(x, ...a), P(x, a[0], tor.h), P(x, b[0], tor.h), P(x, ...b), T.weiss);
    // Bogenrahmen
    const g = (i, r) => [(tor.licht + r) * cos((i / n) * PI), kaempfer + (tor.licht + r) * sin((i / n) * PI)];
    f.viereck(P(tor.vorn + 0.8, ...g(k, 0)), P(tor.vorn + 0.8, ...g(k, 3)), P(tor.vorn + 0.8, ...g(k + 1, 3)), P(tor.vorn + 0.8, ...g(k + 1, 0)), T.stein); // prettier-ignore
  }
  f.viereck(P(hinten, -kern, tor.h), P(tor.vorn, -kern, tor.h), P(tor.vorn, kern, tor.h), P(hinten, kern, tor.h), T.stein); // prettier-ignore
  wand(f, P, [[hinten, -tor.l / 2], [tor.vorn, -tor.l / 2], [tor.vorn, tor.l / 2], [hinten, tor.l / 2], [hinten, -tor.l / 2]], tor.h, tor.h + 2.2, T.weiss); // prettier-ignore

  // Teich vor dem Tor
  const { teich, halb, tief } = KANAL,
    rand = (a0, a1, b0, b1, z0, z1, ton) => kiste((a0 + a1) / 2, (b0 + b1) / 2, a1 - a0, b1 - b0, z0, z1, ton);
  const eck = (g, a0, a1, b0, b1, z, ton) => g.viereck(P(a0, b0, z), P(a1, b0, z), P(a1, b1, z), P(a0, b1, z), ton);
  eck(f, teich.a0, teich.a1, -teich.halb, teich.halb, -3.4, T.becken);
  eck(wasser, teich.a0, teich.a1, -teich.halb, teich.halb, -0.7, T.wasser);
  for (const s of [-1, 1]) rand(teich.a0 - 2, teich.a1 + 2, s * teich.halb + (s > 0 ? 0 : -2), s * teich.halb + (s > 0 ? 2 : 0), -3.5, 1.1, T.hell); // prettier-ignore
  rand(teich.a0 - 2, teich.a0, -teich.halb - 2, teich.halb + 2, -3.5, 1.1, T.hell);
  for (const s of [-1, 1]) rand(teich.a1, teich.a1 + 2, s > 0 ? halb : -teich.halb - 2, s > 0 ? teich.halb + 2 : -halb, -3.5, 1.1, T.hell); // prettier-ignore
  // Kanal in kurzen Becken mit kleinen Fällen dazwischen
  const { becken, stege, decken, a0, a1 } = ort.kanal,
    hoehe = (a, b) => ort.boden(...ort.aus(a, b)) - ort.h0;
  becken.forEach((q, i) => {
    const z = q.h - ort.h0;
    eck(f, q.a0, q.a1, -halb, halb, z - tief + 1, T.becken);
    eck(wasser, q.a0, q.a1, -halb, halb, z, T.wasser);
    const vor = i ? becken[i - 1].h - ort.h0 : -0.7;
    if (abs(vor - z) > 0.05) f.viereck(P(q.a0, -halb, min(z, vor) - 0.4), P(q.a0, halb, min(z, vor) - 0.4), P(q.a0, halb, max(z, vor)), P(q.a0, -halb, max(z, vor)), T.weiss); // prettier-ignore
  });
  const offen = (a) => !decken.some((d) => abs(a - d.a) < d.halb);
  for (let a = a0; a < a1; a += 6) {
    const e = min(a1, a + 6),
      mitte = (a + e) / 2;
    if (!offen(mitte)) continue;
    for (const s of [-1, 1]) {
      const b = s * (halb + 0.9),
        z = max(hoehe(a, b), hoehe(e, b));
      kiste(mitte, b, 6.05, 1.8, z - 6, z + 1.1, T.hell);
      // Beet mit Blüten; vor den Stegen bleibt der Weg frei
      if (!stege.some((t) => abs(t.a - mitte) < t.halb + 6) && offen(mitte - 8) && offen(mitte + 8)) {
        kiste(mitte, s * (halb + 4.4), 6.05, 4.6, z - 4, z + 0.9, T.stein, T.erde);
        for (let k = 0; k < 3; k++) f.kugel(P(a + k * 2 + 1, s * (halb + 3.2 + zufall(a + k) * 2.4), z + 1.4), 0.9 + zufall(a * 3 + k) * 0.6, zufall(a + k * 7) < 0.3 ? T.blume : zufall(a - k) < 0.2 ? T.blume2 : T.laub, 5); // prettier-ignore
      }
    }
  }
  for (const d of [...decken.flatMap((q) => [q.a - q.halb, q.a + q.halb]), a1]) {
    const z = hoehe(d, 0);
    f.viereck(P(d, -halb, z - 7), P(d, halb, z - 7), P(d, halb, z + 0.05), P(d, -halb, z + 0.05), T.schatten);
    kiste(d, 0, 1.2, 2 * halb + 3.6, z - 1, z + 2.2, T.hell); // Brüstung der Straßenbrücke
  }
  for (const s of stege) {
    const N = 14,
      w = halb + 9,
      z = (b) => hoehe(s.a, b) + ort.steghoehe(b);
    for (let i = 0; i < N; i++) {
      const [b0, b1] = [-w + (2 * w * i) / N, -w + (2 * w * (i + 1)) / N],
        [p, q] = [z(b0), z(b1)];
      f.viereck(
        P(s.a - s.halb, b0, p),
        P(s.a + s.halb, b0, p),
        P(s.a + s.halb, b1, q),
        P(s.a - s.halb, b1, q),
        T.stein,
      );
      f.viereck(P(s.a - s.halb, b0, p - 1), P(s.a + s.halb, b0, p - 1), P(s.a + s.halb, b1, q - 1), P(s.a - s.halb, b1, q - 1), T.dunkel); // prettier-ignore
      for (const k of [-1, 1])
        for (const v of [0, 0.7]) {
          const a = s.a + k * (s.halb - v);
          f.viereck(P(a, b0, p - 1), P(a, b1, q - 1), P(a, b1, q + 2), P(a, b0, p + 2), T.hell);
          if (!v)
            f.viereck(P(a, b0, p + 2), P(a, b1, q + 2), P(a - k * 0.7, b1, q + 2), P(a - k * 0.7, b0, p + 2), T.weiss);
        }
    }
  }
  // Der offene Rundbau mit bronzener Kuppel
  const { x, y } = ort.rundbau;
  rundbau(f, licht, x, y, ort.boden(x, y), T.hell, T.bronze);
  return [f, wandf, bogenf, licht, wasser].map((q) => q.fertig());
}
