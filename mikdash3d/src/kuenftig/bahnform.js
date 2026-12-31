// Formen zur Bahn durch das Land: Boden an der Strecke, Damm, Brücke, Tunnel, Gleis, Bahnhof, Wagen, Tiere. Benutzt von
// bahnbau.js. Alles liegt um einen eigenen Nullpunkt [ox, oy], denn die Strecke ist zu lang für genaue Zahlen vom Haus aus.
import * as THREE from 'three';
import { Form, farbe } from './formen.js';
import { BAND, GLEIS, HOF, PLANUM, STEIG, UNTERBAU, ZUG } from './bahn.js';
import { zufall } from './ort.js';

const { min, max, abs, floor, round, hypot, sqrt, PI, sin, cos } = Math;
const T = Object.fromEntries(
  // prettier-ignore
  Object.entries({
    wald: '#66713f', busch: '#8f8453', gras: '#9d9754', acker: '#a8944f', kahl: '#bfa273', wasser: '#3d7f97', nord: '#918d5c', sued: '#bba273',
    fels: '#a58f69', schnee: '#eceff0', erde: '#a08660', stein: '#d8c9a6', kante: '#c3b088', dunkel: '#4b463d', schiene: '#8d8f90', mast: '#6f7672',
    holz: '#8a6642', weiss: '#f5f3ec', gold: '#c9a24a', glas: '#22323f', boden: '#8b7355', sitz: '#33507a', decke: '#efe9da', tafel: '#23364f',
    rahmen: '#c8ccd0', wolle: '#efe8d6', gesicht: '#4b4038', ziege: '#54443a', horn: '#b7a88a', kuh: '#9a6a43', kuhhell: '#d9c2a0', rot: '#c62f22',
    halm: '#d8b45c', stoppel: '#c4a862',
  }).map(([k, v]) => [k, farbe(v)]),
);
export const TON = T;
const mische = (a, b, u) => a.map((v, i) => v + (b[i] - v) * max(0, min(1, u)));
const KLASSEN = [T.wasser, T.wald, T.busch, T.gras, T.acker, T.kahl];
/** Farbe des Bodens und ob dort Felder liegen */
export function landfarbe(B, x, y, h, steil) {
  const k = B.klasse(x, y),
    v = 0.93 + zufall(round(x / 90) * 7 + round(y / 90) * 13) * 0.14,
    c = mische(KLASSEN[k], T.fels, k ? (steil - 0.22) * 2.2 : 0).map((q) => q * v);
  return [c, k === 4 && steil < 0.16 ? 1 : k === 3 && steil < 0.09 ? 0.35 : 0];
}
export function netzform(p, n, c, ix, acker, flur) {
  const f = new THREE.BufferGeometry();
  f.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  f.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  f.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  if (acker) f.setAttribute('acker', new THREE.Float32BufferAttribute(acker, 1));
  if (flur) f.setAttribute('flur', new THREE.Float32BufferAttribute(flur, 2));
  f.setIndex(ix);
  return f;
}
export const FLURMASS = 7680; // Das Muster der Felder wiederholt sich nach so vielen Ellen
/** Felder auf dem Ackerland: Parzellen mit eigener Farbe, aus der Nähe mit Reihen; überall feines Korn */
export const flurstoff = (krume) => (p) => {
  p.uniforms.krume = { value: krume };
  p.vertexShader = p.vertexShader
    .replace(
      '#include <common>',
      '#include <common>\nattribute float acker; attribute vec2 flur; varying float vAcker; varying vec2 vFlur; varying vec3 vAuge;',
    ) // prettier-ignore
    .replace('#include <fog_vertex>', '#include <fog_vertex>\nvAcker = acker; vFlur = flur; vAuge = mvPosition.xyz;');
  p.fragmentShader = p.fragmentShader
    .replace(
      '#include <common>',
      `#include <common>
      uniform sampler2D krume;
      varying float vAcker; varying vec2 vFlur; varying vec3 vAuge;
      float wurfel(vec2 q) { return fract(sin(dot(mod(q, vec2(24.0, 48.0)), vec2(12.99, 78.23))) * 43758.5); }`,
    )
    .replace(
      '#include <color_fragment>',
      `#include <color_fragment>
      {
        float d = length(vAuge);
        float a = texture2D(krume, vFlur * 0.1875).r, b = texture2D(krume, vFlur.yx * 0.03125).r, g = texture2D(krume, vFlur / 640.0).r;
        if (vAcker > 0.02) {
          vec2 z = vFlur / vec2(320.0, 160.0);
          z.x += 0.5 * mod(floor(z.y), 2.0);
          vec2 i = floor(z), f = fract(z);
          float w = wurfel(i), reihe = wurfel(i + 7.0) > 0.5 ? vFlur.x : vFlur.y;
          vec3 c = w < 0.3 ? vec3(0.69, 0.49, 0.17) : w < 0.5 ? vec3(0.34, 0.4, 0.13) : w < 0.68 ? vec3(0.45, 0.31, 0.17) : w < 0.86 ? vec3(0.24, 0.31, 0.1) : vec3(0.56, 0.47, 0.22);
          float nah = 1.0 - smoothstep(150.0, 1100.0, d);
          c *= 1.0 + nah * 0.24 * sin(reihe * (w > 0.68 ? 0.785 : 1.57)) + 0.16 * (wurfel(i + 3.0) - 0.5);
          vec2 rand = min(f, 1.0 - f) * vec2(320.0, 160.0);
          c = mix(vec3(0.4, 0.38, 0.2), c, smoothstep(1.5, 4.0 + d * 0.004, min(rand.x, rand.y)));
          diffuseColor.rgb = mix(diffuseColor.rgb, c, vAcker * 0.82);
        }
        float weg = 1.0 - smoothstep(60.0, 520.0, d);
        diffuseColor.rgb *= mix(1.0, (0.5 + a) * (0.62 + 0.76 * b), 0.25 + 0.6 * weg) * (0.78 + 0.46 * g);
      }`,
    );
};
const senkrecht = (B, x, y, d = 60) => {
  const v = [B.natur(x - d, y) - B.natur(x + d, y), 2 * d, B.natur(x, y - d) - B.natur(x, y + d)],
    l = hypot(...v);
  return v.map((q) => q / l);
};
const flurort = (o) => [floor(o[0] / FLURMASS) * FLURMASS, floor(o[1] / FLURMASS) * FLURMASS];

/** Eine Kachel von vier Kilometern; am Gleis ausgespart, dort liegt der genaue Boden */
export function kachelform(B, i0, j0) {
  const n = B.kopf.block,
    G = B.G,
    o = [i0 * n * G, j0 * n * G],
    fl = flurort(o),
    [p, no, c, ix, ac, fu, innen] = [[], [], [], [], [], [], []];
  for (let j = 0; j <= n; j++)
    for (let i = 0; i <= n; i++) {
      const [x, y] = [o[0] + i * G, o[1] + j * G],
        h = B.wert(i0 * n + i, j0 * n + j),
        nn = senkrecht(B, x, y, 260),
        [f, a] = landfarbe(B, x, y, h, 1 - nn[1] < 0 ? 0 : sqrt(1 - nn[1] ** 2)),
        q = B.naechst(x, y);
      p.push(x - o[0], h, y - o[1]);
      no.push(...nn);
      c.push(...f);
      ac.push(a);
      fu.push(x - fl[0], y - fl[1]);
      innen.push(q && abs(q.b) < BAND - 90 && q.s > 1 && q.s < B.LAENGE - 1);
      if (i && j) {
        const k = j * (n + 1) + i,
          [a1, b1, c1] = [k - n - 2, k - 1, k - n - 1];
        for (const d of [[a1, b1, c1], [c1, b1, k]]) if (!d.every((e) => innen[e])) ix.push(...d); // prettier-ignore
      }
    }
  return { form: netzform(p, no, c, ix, ac, fu), ort: o };
}
/** Bis zum Horizont: das Relief des Landes in Kilometern, um [x, y] herum */
export function fernform(B, land, x, y, deckt) {
  const E = B.G * 4,
    N = 46,
    [i0, j0] = [round(x / E), round(y / E)],
    o = [i0 * E, j0 * E],
    [p, no, c] = [[], [], []],
    H = (i, j) => land(i0 + i, j0 + j) / 0.48;
  for (let j = -N; j <= N; j++)
    for (let i = -N; i <= N; i++) {
      const h = H(i, j),
        v = [H(i - 1, j) - H(i + 1, j), 2 * E, H(i, j - 1) - H(i, j + 1)],
        l = hypot(...v),
        sued = max(0, min(1, (j0 + j + 10) / 60)),
        steil = sqrt(1 - (v[1] / l) ** 2);
      p.push(i * E, h - 9, j * E);
      no.push(v[0] / l, v[1] / l, v[2] / l);
      c.push(...(h === 0 ? T.wasser : mische(mische(mische(T.nord, T.sued, sued), T.fels, steil * 1.6), T.schnee, (h * 0.48 - 2350) / 250))); // prettier-ignore
    }
  const form = netzform(p, no, c, [], new Array(p.length / 3).fill(0), new Array((p.length / 3) * 2).fill(0)),
    b = 2 * N + 1;
  /** Welche Kilometer zu zeichnen sind, hängt davon ab, welche Kacheln schon liegen */
  const schneide = (liegt) => {
    const ix = [];
    for (let j = 1; j < b; j++)
      for (let i = 1; i < b; i++) {
        const [u, v] = [i0 + i - N - 1, j0 + j - N - 1];
        if (liegt(floor(u / 4), floor(v / 4))) continue;
        const k = j * b + i;
        ix.push(k - b - 1, k - 1, k - b, k - b, k - 1, k);
      }
    form.setIndex(ix);
  };
  schneide(deckt);
  return { form, ort: o, schneide };
}

const SPUREN = [0, 6, PLANUM, 17, 23, 31, 42, 56, 74, 100, 150, 220, 320, 460, 660, BAND];
const QUER = [
  ...SPUREN.slice(1)
    .map((v) => -v)
    .reverse(),
  ...SPUREN,
];
export const PORTAL = { h: 19, bogen: 9 };
/** Höhe der Tunnelöffnung über dem Unterbau im Abstand b */
const oeffnung = (b) => PORTAL.h - PORTAL.bogen + PORTAL.bogen * sqrt(max(0, 1 - (b / (PLANUM + 1)) ** 2));
const VIADUKT = 83; // Abstand der Pfeiler

/** Ein Abschnitt der Strecke von s0 bis s1: { boden, stein, gleis, licht, draht, ort } */
export function abschnitt(B, s0, s1, klein) {
  const m0 = B.ort((s0 + s1) / 2),
    o = [m0.x, m0.y],
    fl = flurort(o),
    [p, no, c, ix, ac, fu] = [[], [], [], [], [], []],
    stein = new Form(),
    licht = new Form(),
    draht = [],
    grenzen = B.stuecke.filter((q) => q.s0 > s0 && q.s0 < s1).map((q) => q.s0),
    teile = [s0, ...grenzen, s1].slice(0, -1).map((a, i, l) => ({ a, b: [...l, s1][i + 1], art: B.bauart((a + [...l, s1][i + 1]) / 2) })); // prettier-ignore
  const reihe = (s, art) => {
    const w = B.ort(s),
      planum = w.h - UNTERBAU;
    return QUER.map((b) => {
      const [x, y] = [w.x - w.ty * b, w.y + w.tx * b],
        g = B.natur(x, y),
        h = B.gebaut(g, art, planum, b);
      return { x: x - o[0], y: y - o[1], X: x, Y: y, b, g, h, planum };
    });
  };
  const fremd = (q, s) => {
    if (abs(q.b) < 150) return false;
    const n = B.naechst(q.X, q.Y);
    return n && abs(n.s - s) > 2 * BAND + 400 && abs(n.b) < abs(q.b) - 60;
  };
  for (const { a, b, art } of teile) {
    const n = max(1, round((b - a) / 104));
    let vor = -1;
    for (let k = 0; k <= n; k++) {
      const s = a + ((b - a) * k) / n,
        r = reihe(s, art),
        ab = p.length / 3;
      r.forEach((q, i) => {
        const [l, z] = [r[max(0, i - 1)], r[min(r.length - 1, i + 1)]],
          nn = senkrecht(B, q.X, q.Y),
          erde = q.h !== q.g,
          neig = (z.h - l.h) / (z.b - l.b);
        q.weg = fremd(q, s);
        let [f, acker] = landfarbe(B, q.X, q.Y, q.h, sqrt(max(0, 1 - nn[1] ** 2)));
        if (erde) [f, acker] = [mische(T.erde, f, abs(q.b) < 24 ? 0.15 : 0.45), 0];
        else if (abs(q.b) < 60) acker *= 0;
        if (erde) {
          const w = B.ort(s),
            e = hypot(neig, 1);
          no.push((w.ty * neig) / e, 1 / e, (-w.tx * neig) / e);
        } else no.push(...nn);
        p.push(q.x, q.h, q.y);
        c.push(...f);
        ac.push(acker);
        fu.push(q.X - fl[0], q.Y - fl[1]);
      });
      if (vor >= 0)
        for (let i = 1; i < r.length; i++) {
          const [q, w] = [vor + i, ab + i];
          if (r[i].weg && r[i - 1].weg) continue;
          ix.push(q - 1, q, w - 1, w - 1, q, w);
        }
      vor = ab;
    }
  }
  // Mauern, wo ein Tunnel oder eine Brücke beginnt
  for (const s of grenzen) {
    const [L, R] = [reihe(s, B.bauart(s - 60)), reihe(s, B.bauart(s + 60))],
      arten = [B.bauart(s - 60), B.bauart(s + 60)],
      tunnel = arten.includes(2);
    for (let i = 1; i < L.length; i++) {
      const [a, b] = [i - 1, i].map((k) => [L[k], R[k]]);
      if (abs(L[i].b) > 110 || abs(L[i - 1].b) > 110) continue;
      const teil = abs(L[i].b + L[i - 1].b) / 2 < PLANUM && tunnel ? 5 : 1;
      for (let k = 0; k < teil; k++) {
        const e = [k / teil, (k + 1) / teil].map((u) => {
          const w = (f) => a[0][f] + (b[0][f] - a[0][f]) * u,
            lh = a[0].h + (b[0].h - a[0].h) * u,
            rh = a[1].h + (b[1].h - a[1].h) * u;
          let [von, bis] = [min(lh, rh), max(lh, rh)];
          if (teil > 1) von = min(bis, L[0].planum + oeffnung(w('b')));
          return [w('x'), w('y'), von - (teil > 1 ? 0 : 1), bis + (bis - von > 1 ? 1.6 : 0)];
        });
        if (e[0][3] - e[0][2] < 1.2 && e[1][3] - e[1][2] < 1.2) continue;
        stein.viereck([e[0][0], e[0][1], e[0][2]], [e[1][0], e[1][1], e[1][2]], [e[1][0], e[1][1], e[1][3]], [e[0][0], e[0][1], e[0][3]], T.stein); // prettier-ignore
      }
    }
  }
  const an = (s, b, h) => {
    const w = B.ort(s);
    return [w.x - w.ty * b - o[0], w.y + w.tx * b - o[1], w.h + h];
  };
  /** Kante längs der Strecke zwischen zwei Punkten [b, h] des Querschnitts */
  const leiste = (a, b, [b0, h0], [b1, h1], ton, schritt = 42) => {
    const n = max(1, round((b - a) / schritt));
    for (let k = 0; k < n; k++) {
      const [u, v] = [a + ((b - a) * k) / n, a + ((b - a) * (k + 1)) / n];
      stein.viereck(an(u, b0, h0), an(v, b0, h0), an(v, b1, h1), an(u, b1, h1), ton);
    }
  };
  const halt = B.halte.find((h) => h.s > s0 - 500 && h.s < s1 + 500);
  for (const { a, b, art } of teile) {
    if (art === 1) {
      const W = PLANUM + 2,
        unten = -UNTERBAU - 3.4;
      for (const r of [-1, 1]) {
        leiste(a, b, [r * W, unten], [r * W, 2.1], T.stein);
        leiste(a, b, [r * W, 2.1], [r * (W - 1.1), 2.1], T.kante);
        leiste(a, b, [r * (W - 1.1), 2.1], [r * (W - 1.1), -UNTERBAU], T.stein);
        leiste(a, b, [r * (W - 1.1), -UNTERBAU], [r * PLANUM * 0.98, -UNTERBAU], T.kante);
      }
      const n = max(1, round((b - a) / VIADUKT)),
        J = (b - a) / n,
        P = 5.4; // halbe Dicke der Pfeiler
      for (let k = 0; k <= n; k++) {
        const s = a + k * J,
          w = B.ort(s),
          fuss = min(...[-W, 0, W].map((q) => B.natur(w.x - w.ty * q, w.y + w.tx * q))) - w.h - 3;
        if (k && k < n && fuss < unten - 4) {
          const t = -fuss / 260; // nach unten breiter
          for (const r of [-1, 1]) {
            stein.viereck(an(s + r * (P + t * 6), -W - t * 5, fuss), an(s + r * (P + t * 6), W + t * 5, fuss), an(s + r * P, W, unten), an(s + r * P, -W, unten), T.stein); // prettier-ignore
            stein.viereck(an(s - P - t * 6, r * (W + t * 5), fuss), an(s + P + t * 6, r * (W + t * 5), fuss), an(s + P, r * W, unten), an(s - P, r * W, unten), T.stein); // prettier-ignore
          }
        }
        if (k === n) break;
        // Bogen von Pfeiler zu Pfeiler
        const [u, v] = [s + (k ? P : 0), s + J - (k < n - 1 ? P : 0)],
          tief = min(30, max(4, (unten - fuss) * 0.55)),
          M = klein ? 6 : 9,
          hoch = (q) => unten - 2 - tief * (1 - sqrt(max(0, 1 - (2 * q - 1) ** 2)));
        for (let i = 0; i < M; i++) {
          const [e, f] = [i / M, (i + 1) / M],
            [x, z] = [u + (v - u) * e, u + (v - u) * f];
          for (const r of [-1, 1]) stein.viereck(an(x, r * W, hoch(e)), an(z, r * W, hoch(f)), an(z, r * W, unten), an(x, r * W, unten), T.stein); // prettier-ignore
          stein.viereck(an(x, -W, hoch(e)), an(z, -W, hoch(f)), an(z, W, hoch(f)), an(x, W, hoch(e)), T.kante);
        }
      }
    } else if (art === 2) {
      const N = 10,
        rohr = Array.from({ length: N + 1 }, (_, i) => {
          const q = -(PLANUM + 1) * cos((i / N) * PI);
          return [q, oeffnung(q) - UNTERBAU];
        }),
        zug = [[-PLANUM - 1, -UNTERBAU], ...rohr, [PLANUM + 1, -UNTERBAU]];
      for (let i = 1; i < zug.length; i++) leiste(a, b, zug[i - 1], zug[i], T.dunkel, 100);
      for (let s = a + 40; s < b; s += 120)
        for (const r of [-1, 1]) {
          const q = r * PLANUM * 0.97;
          licht.viereck(an(s, q, 11), an(s + 9, q, 11), an(s + 9, q, 12), an(s, q, 12), [1, 1, 1]);
        }
    }
  }
  // Schienen
  for (const g of [-1, 1])
    for (const r of [-1, 1]) {
      const q = (g * GLEIS) / 2 + r * 1.5;
      leiste(s0, s1, [q - 0.08, 0], [q + 0.08, 0], T.schiene, klein ? 104 : 52);
      leiste(s0, s1, [q - r * 0.08, 0], [q - r * 0.08, -0.4], T.schiene, klein ? 104 : 52);
    }
  // Masten und Fahrdraht: Die Bahn fährt mit Strom
  const stelle = 125;
  for (let s = Math.ceil(s0 / stelle) * stelle; s < s1; s += stelle) {
    const frei = B.bauart(s) !== 2 && !(halt && abs(halt.s - s) < STEIG.l / 2 + 10),
      w = B.ort(s);
    for (const r of [-1, 1]) {
      draht.push(...[s, s + stelle].flatMap((q) => (([x, y, h]) => [x, h, y])(an(q, (r * GLEIS) / 2, 11.4))));
      draht.push(...[s, s + stelle].flatMap((q) => (([x, y, h]) => [x, h, y])(an(q, (r * GLEIS) / 2, 13.6))));
      if (!frei) continue;
      const [x, y] = an(s, r * (PLANUM - 0.9), 0);
      stein.quader({ x, y, l: 0.6, t: 0.6, w: w.w }, w.h - UNTERBAU, w.h + 14.6, T.mast);
      const [e, f, g, h] = [an(s - 0.12, r * (PLANUM - 0.9), 13.4), an(s + 0.12, r * (PLANUM - 0.9), 13.4), an(s + 0.12, (r * GLEIS) / 2, 13.7), an(s - 0.12, (r * GLEIS) / 2, 13.7)]; // prettier-ignore
      stein.viereck(e, f, g, h, T.mast);
      stein.viereck([e[0], e[1], e[2] - 0.2], [h[0], h[1], h[2] - 0.2], h, e, T.mast);
    }
  }
  // Feste Fahrbahn mit Schwellen als Bild
  const [gp, gn, gu, gi] = [[], [], [], []],
    n = round((s1 - s0) / 52);
  for (let k = 0; k <= n; k++) {
    const s = s0 + ((s1 - s0) * k) / n;
    for (const r of [-1, 1]) {
      const [x, y, h] = an(s, r * PLANUM, -0.42);
      gp.push(x, h, y);
      gn.push(0, 1, 0);
      gu.push(r < 0 ? 0 : 1, (s - s0) / 20);
    }
    if (k) gi.push(2 * k - 2, 2 * k - 1, 2 * k, 2 * k, 2 * k - 1, 2 * k + 1);
  }
  const gleis = new THREE.BufferGeometry();
  gleis.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3));
  gleis.setAttribute('normal', new THREE.Float32BufferAttribute(gn, 3));
  gleis.setAttribute('uv', new THREE.Float32BufferAttribute(gu, 2));
  gleis.setIndex(gi);
  const drahtform = new THREE.BufferGeometry();
  drahtform.setAttribute('position', new THREE.Float32BufferAttribute(draht, 3));
  return {
    ort: o,
    boden: netzform(p, no, c, ix, ac, fu),
    stein: stein.fertig(),
    licht: licht.p.length ? licht.fertig() : null,
    draht: drahtform,
    gleis,
  };
}
/** Das Bild der Fahrbahn: zwei Gleise auf Platten mit Schwellen */
export function gleisbild() {
  const c = Object.assign(document.createElement('canvas'), { width: 256, height: 256 }),
    g = c.getContext('2d'),
    x = (b) => ((b + PLANUM) / (2 * PLANUM)) * 256;
  g.fillStyle = '#a89a80';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    const v = floor(110 + zufall(i) * 110);
    g.fillStyle = `rgba(${v},${floor(v * 0.94)},${floor(v * 0.82)},0.5)`;
    g.fillRect(zufall(i + 0.2) * 256, zufall(i + 0.7) * 256, 3, 3);
  }
  for (const r of [-1, 1]) {
    const m = (r * GLEIS) / 2;
    g.fillStyle = '#bdb6a6';
    g.fillRect(x(m - 2.7), 0, x(5.4) - x(0), 256);
    g.fillStyle = '#8f8778';
    for (let i = 0; i < 16; i++) g.fillRect(x(m - 2.4), i * 16 + 4, x(4.8) - x(0), 7);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Bahnsteige mit Dach aus Sonnentafeln; auf dem Feld nur ein kurzer Steig ohne Halle */
export function bahnhof(B, h) {
  const f = new Form(),
    w = B.ort(h.s),
    o = [w.x, w.y],
    lang = h.art === 'feld' ? 110 : STEIG.l,
    { innen, breit } = STEIG,
    an = (a, b, q) => {
      const v = B.ort(h.s + a);
      return [v.x - v.ty * b - o[0], v.y + v.tx * b - o[1], v.h + q];
    },
    N = 6;
  for (const r of [-1, 1]) {
    const q = (a) => r * a;
    for (let i = 0; i < N; i++) {
      const [a, b] = [i, i + 1].map((k) => (k / N - 0.5) * lang);
      f.viereck(an(a, q(innen), STEIG.h), an(b, q(innen), STEIG.h), an(b, q(innen + breit), STEIG.h), an(a, q(innen + breit), STEIG.h), T.stein); // prettier-ignore
      f.viereck(an(a, q(innen + 1.2), STEIG.h + 0.03), an(b, q(innen + 1.2), STEIG.h + 0.03), an(b, q(innen + 1.6), STEIG.h + 0.03), an(a, q(innen + 1.6), STEIG.h + 0.03), T.gold); // prettier-ignore
      f.viereck(an(a, q(innen), -2), an(b, q(innen), -2), an(b, q(innen), STEIG.h), an(a, q(innen), STEIG.h), T.kante);
      f.viereck(an(a, q(innen + breit), -14), an(b, q(innen + breit), -14), an(b, q(innen + breit), STEIG.h), an(a, q(innen + breit), STEIG.h), T.kante); // prettier-ignore
    }
    for (const e of [-1, 1]) {
      const a = (e * lang) / 2;
      // Rampe zum Boden
      f.viereck(an(a, q(innen), STEIG.h), an(a, q(innen + breit), STEIG.h), an(a + e * 24, q(innen + breit), -UNTERBAU - 0.6), an(a + e * 24, q(innen), -UNTERBAU - 0.6), T.stein); // prettier-ignore
      f.viereck(an(a, q(innen + breit), STEIG.h), an(a + e * 24, q(innen + breit), -UNTERBAU - 0.6), an(a + e * 24, q(innen + breit), -14), an(a, q(innen + breit), -14), T.kante); // prettier-ignore
    }
    if (h.art === 'feld') {
      // Eine Bank und ein kleines Schattendach
      const [x, y, z] = an(0, q(innen + 10), STEIG.h);
      f.quader({ x, y, l: 16, t: 1.6, w: w.w }, z, z + 0.95, T.holz);
      for (const a of [-11, 11]) {
        const [u, v] = an(a, q(innen + 11), 0);
        f.quader({ x: u, y: v, l: 0.7, t: 0.7, w: w.w }, z, z + 6.6, T.holz);
      }
      f.viereck(an(-13, q(innen + 5), 9.6), an(13, q(innen + 5), 9.6), an(13, q(innen + 13), 8.5), an(-13, q(innen + 13), 8.5), T.tafel); // prettier-ignore
      continue;
    }
    // Säulen, Bögen und Dach
    const L = lang * 0.76,
      J = 10;
    for (let i = 0; i <= J; i++) {
      const a = (i / J - 0.5) * L,
        [x, y, z] = an(a, q(innen + 9), STEIG.h);
      f.walze([x, y, z], [x, y, z + 7.4], 0.75, 0.62, T.stein, 8, false);
      f.quader({ x, y, l: 2, t: 2, w: w.w }, z + 7.4, z + 8.1, T.kante);
      if (i === J) break;
      for (let k = 0; k < 6; k++) {
        const u = (v) => a + (v / 6) * (L / J),
          b = (v) => 10.3 + 2.6 * sqrt(max(0, 1 - ((v - 3) / 3) ** 2));
        f.viereck(an(u(k), q(innen + 9), b(k)), an(u(k + 1), q(innen + 9), b(k + 1)), an(u(k + 1), q(innen + 9), 14), an(u(k), q(innen + 9), 14), T.stein); // prettier-ignore
      }
    }
    for (let i = 0; i < J; i++) {
      const [a, b] = [i / J - 0.5, (i + 1) / J - 0.5].map((v) => v * L * 1.05);
      f.viereck(an(a, q(innen + 0.6), 15.4), an(b, q(innen + 0.6), 15.4), an(b, q(innen + breit + 3), 13.6), an(a, q(innen + breit + 3), 13.6), T.decke); // prettier-ignore
      for (const [u, v] of [[0.8, 8.2], [8.8, 16.4]]) f.viereck(an(a + 0.5, q(innen + u), 15.6 - u * 0.11), an(b - 0.5, q(innen + u), 15.6 - u * 0.11), an(b - 0.5, q(innen + v), 15.6 - v * 0.11), an(a + 0.5, q(innen + v), 15.6 - v * 0.11), T.tafel); // prettier-ignore
    }
    for (const a of [-0.3, 0, 0.3]) {
      const [x, y, z] = an(a * L, q(innen + 11.4), STEIG.h);
      f.quader({ x, y, l: 7, t: 1.5, w: w.w }, z, z + 0.95, T.holz);
    }
  }
  return { form: f.fertig(), ort: o };
}

/** Ein Wagen von innen und außen; spitze: vorn (+x) ein Führerstand mit großer Scheibe */
export function wagenform(spitze) {
  const f = new Form(),
    { l, b, boden: B0, dach: D, fenster: [F0, F1] } = ZUG, // prettier-ignore
    L = l / 2,
    b2 = b / 2,
    innen = b2 - 0.16,
    vorn = spitze ? L - 6 : L;
  const wand = (x0, x1, h0, h1, ton, i = T.decke) => {
    for (const r of [-1, 1]) {
      f.viereck([x0, r * b2, h0], [x1, r * b2, h0], [x1, r * b2, h1], [x0, r * b2, h1], ton);
      f.viereck([x0, r * innen, h0], [x1, r * innen, h0], [x1, r * innen, h1], [x0, r * innen, h1], i);
    }
  };
  wand(-L, vorn, 0.9, 2.9, T.weiss);
  wand(-L, vorn, 2.9, 3.25, T.gold);
  wand(-L, vorn, 3.25, F0, T.weiss);
  wand(-L, vorn, F1, 7.8, T.weiss);
  const J = 7,
    w = (vorn + L) / J;
  for (let i = 0; i <= J; i++) {
    const x = -L + i * w;
    wand(max(-L, x - 0.32), min(vorn, x + 0.32), F0, F1, T.weiss);
  }
  // Fensterbank
  for (const r of [-1, 1]) f.viereck([-L, r * b2, F0], [vorn, r * b2, F0], [vorn, r * (innen - 0.25), F0], [-L, r * (innen - 0.25), F0], T.rahmen); // prettier-ignore
  f.viereck([-L, -b2, B0], [vorn + 2, -b2, B0], [vorn + 2, b2, B0], [-L, b2, B0], T.boden);
  f.viereck([-L, -b2, 0.9], [vorn, -b2, 0.9], [vorn, b2, 0.9], [-L, b2, 0.9], T.dunkel);
  // Dach, gewölbt, mit Tafeln; innen die helle Decke
  const R = 5;
  for (let i = 0; i < R; i++) {
    const q = (k) => [b2 * (2 * (k / R) - 1), 7.8 + (D - 7.8) * sqrt(max(0, 1 - (2 * (k / R) - 1) ** 2))],
      [[y0, h0], [y1, h1]] = [q(i), q(i + 1)]; // prettier-ignore
    f.viereck([-L, y0, h0], [vorn, y0, h0], [vorn, y1, h1], [-L, y1, h1], i && i < R - 1 ? T.tafel : T.weiss);
  }
  f.viereck([-L, -innen, 7.7], [vorn, -innen, 7.7], [vorn, innen, 7.7], [-L, innen, 7.7], T.decke);
  // Rückwand mit Durchgang
  const ende = (x) => {
    for (const r of [-1, 1])
      f.viereck([x, r * 0.95, B0], [x, r * b2, B0], [x, r * b2, 7.8], [x, r * 0.95, 7.8], T.decke);
    f.viereck([x, -0.95, 6.9], [x, 0.95, 6.9], [x, 0.95, 7.8], [x, -0.95, 7.8], T.decke);
  };
  ende(-L);
  if (!spitze) ende(L);
  else {
    // Die Nase: unten weiß und gold, oben Glas mit Rahmen
    const V = [[vorn, b2, 7.8], [L - 3.4, b2 * 0.94, 7.2], [L - 1.3, b2 * 0.72, 5.4], [L, b2 * 0.5, 3.6]]; // prettier-ignore
    for (let i = 0; i < 3; i++) {
      const [[x0, y0], [x1, y1]] = [V[i], V[i + 1]];
      for (const r of [-1, 1]) f.viereck([x0, r * y0, 0.9], [x1, r * y1, 0.9], [x1, r * y1, 3.6], [x0, r * y0, 3.6], i ? T.weiss : T.weiss); // prettier-ignore
      f.viereck([x0, -y0, 0.9], [x1, -y1, 0.9], [x1, y1, 0.9], [x0, y0, 0.9], T.dunkel);
    }
    f.viereck([L, -b2 * 0.5, 0.9], [L, b2 * 0.5, 0.9], [L, b2 * 0.5, 3.6], [L, -b2 * 0.5, 3.6], T.gold);
    for (const r of [-1, 1])
      for (let i = 0; i < 3; i++) f.walze(V[i].map((v, k) => (k === 1 ? v * r : v)), V[i + 1].map((v, k) => (k === 1 ? v * r : v)), 0.13, 0.13, T.weiss, 5, false); // prettier-ignore
    f.quader({ x: vorn + 1.6, y: 0, l: 1.1, t: b * 0.8 }, B0, 3.5, T.rahmen);
  }
  // Sitze: zwei und zwei, zum Fenster hin; hinter der Scheibe bleibt Platz zum Stehen
  for (let x = -L + 4; x < vorn - 7; x += 3.6)
    for (const r of [-1, 1]) {
      const y = r * (innen - 1.05);
      f.quader({ x, y, l: 1.05, t: 1.8 }, B0 + 0.35, B0 + 0.95, T.sitz);
      f.quader({ x: x - 0.55, y, l: 0.22, t: 1.8 }, B0 + 0.6, B0 + 2.45, T.sitz);
    }
  // Drehgestelle
  for (const x of [-L + 7, L - 9]) f.quader({ x, y: 0, l: 7, t: 3.4 }, 0.05, 0.9, T.dunkel);
  return f.fertig();
}
/** Sitze im ersten Wagen, wie in wagenform: [längs, quer] */
export const SITZE = Array.from({ length: 11 }, (_, i) => -ZUG.l / 2 + 4 + i * 3.6).flatMap((x) => [-1, 1].map((r) => [x, r * (ZUG.b / 2 - 1.2)])); // prettier-ignore

/** Reihen von Sonnentafeln auf einer Kachel von 500 Metern, nach Süden geneigt, auf Pfosten über dem Boden */
export function sonnenform(B, k) {
  const f = new Form(),
    A = B.G - 26;
  for (let y = -A; y <= A; y += 24)
    for (let x = -A; x < A - 1; x += 72) {
      const e = min(A, x + 69),
        h = (a, b) => B.natur(k.x + a, k.y + b),
        [l, r] = [h(x, y), h(e, y)];
      f.viereck([x, y + 5, l + 1.6], [e, y + 5, r + 1.6], [e, y - 4, r + 6], [x, y - 4, l + 6], T.tafel);
      f.viereck(
        [x, y + 5.05, l + 1.5],
        [e, y + 5.05, r + 1.5],
        [e, y + 5.05, r + 1.8],
        [x, y + 5.05, l + 1.8],
        T.rahmen,
      );
      f.viereck([x + 23, y - 3.95, l + 5.9], [x + 23.5, y - 3.95, l + 5.9], [x + 23.5, y + 5, l + 1.75], [x + 23, y + 5, l + 1.75].map((v, i) => (i === 2 ? v + 0.05 : v)), T.rahmen); // prettier-ignore
      for (const q of [x + 12, e - 12]) f.quader({ x: q, y: y + 0.4, l: 0.5, t: 0.5 }, h(q, y) - 1, h(q, y) + 3.6, T.rahmen); // prettier-ignore
    }
  return f.fertig();
}

const klumpen = (f, [x, y, h], r, k, t, n = 8) => {
  const ab = f.p.length;
  f.kugel([x, y, h], r, t, n);
  for (let i = ab; i < f.p.length; i += 3) {
    f.p[i] = x + (f.p[i] - x) * k[0];
    f.p[i + 1] = h + (f.p[i + 1] - h) * k[2];
    f.p[i + 2] = y + (f.p[i + 2] - y) * k[1];
  }
};
/** Schaf, Ziege oder Rind, Kopf nach +x; frisst: den Kopf am Boden */
export function tierform(art, frisst) {
  const f = new Form(),
    rind = art === 'rind',
    g = rind ? 1.62 : 1,
    [fell, kopf] = { schaf: [T.wolle, T.gesicht], ziege: [T.ziege, T.ziege], rind: [T.kuh, T.kuh] }[art],
    q = (x, y, h) => [x * g, y * g, h * g],
    dick = art === 'schaf' ? 1.12 : 0.92,
    k = frisst ? q(1.42, 0, 0.42) : q(1.5, 0, 1.95);
  klumpen(f, q(0, 0, 1.22), 0.52 * g * dick, [1.75, 0.92, 0.95], fell, 9);
  klumpen(f, q(0.55, 0, 1.28), 0.42 * g * dick, [1.1, 0.95, 1], fell);
  f.walze(q(0.72, 0, 1.4), k, 0.24 * g * dick, 0.16 * g, art === 'schaf' ? fell : kopf, 6, false);
  klumpen(f, k, 0.22 * g, [1.5, 0.8, 0.9], kopf);
  for (const s of [-1, 1]) {
    klumpen(f, [k[0] - 0.18 * g, s * 0.24 * g, k[2] + 0.08 * g], 0.1 * g, [0.7, 1.7, 0.5], kopf, 6);
    if (art !== 'schaf') f.walze([k[0] - 0.12 * g, s * 0.09 * g, k[2] + 0.16 * g], [k[0] - (rind ? 0.02 : 0.42) * g, s * (rind ? 0.36 : 0.16) * g, k[2] + 0.44 * g], 0.045 * g, 0.018 * g, T.horn, 5); // prettier-ignore
    for (const x of [-0.62, 0.62]) f.walze(q(x, s * 0.26, 1), q(x, s * 0.26, 0), 0.1 * g, 0.075 * g, art === 'schaf' ? T.gesicht : fell, 6, false); // prettier-ignore
  }
  if (rind) f.walze(q(-0.98, 0, 1.45), q(-1.1, 0, 0.6), 0.05 * g, 0.04 * g, fell, 5);
  else klumpen(f, q(-0.98, 0, 1.2), 0.14, [1, 0.7, 1.5], fell, 6);
  return f.fertig();
}
export const punktform = (r) => {
  const f = new Form();
  klumpen(f, [0, 0, 0], r, [1.5, 1, 0.5], T.rot, 6);
  return f.fertig();
};
/** Boden, Pferch, Wege und Hütte des Halts auf dem Feld; Lagen siehe bahn.js HOF */
export function hofform(B, H) {
  const { o, aus } = H,
    ort = [o.x, o.y],
    f = new Form(),
    steine = new Form(),
    h = (a, b, d = 0) => {
      const [x, y] = aus(a, b);
      return [x - o.x, y - o.y, B.boden(x, y) + d];
    },
    decke = (a0, a1, b0, b1, ton, d = 0.22, M = 10) => {
      for (let i = 0; i < M; i++)
        for (let j = 0; j < M; j++) {
          const [u, v] = [(k) => a0 + ((a1 - a0) * k) / M, (k) => b0 + ((b1 - b0) * k) / M],
            t = 0.93 + zufall(i * 11 + j * 3) * 0.13;
          f.viereck(h(u(i), v(j), d), h(u(i + 1), v(j), d), h(u(i + 1), v(j + 1), d), h(u(i), v(j + 1), d), ton.map((q) => q * t)); // prettier-ignore
        }
    },
    { korn: K, frucht: F, pferch: P } = HOF;
  decke(K.a0 - 1, K.a1 + 1, K.b0 - 1, K.b1 + 1, T.stoppel, 0.3);
  decke(F.a0 - 6, F.a1 + 6, F.b0 - 6, F.b1 + 6, mische(T.erde, farbe('#985837'), 0.4), 0.3);
  // Weg vom Steig zum Pferch und quer an den Feldern entlang
  decke(-6, 6, 18, P.b - P.t / 2 - 8, T.kahl, 0.36, 14);
  decke(-160, 160, 52, 62, T.kahl, 0.34, 14);
  // Pferch aus Feldsteinen mit einer engen Tür nach der Weide hin
  const seiten = [
    [-P.l / 2, -P.t / 2, P.l / 2, -P.t / 2],
    [-P.l / 2, -P.t / 2, -P.l / 2, P.t / 2],
    [P.l / 2, -P.t / 2, P.l / 2, P.t / 2],
    [-P.l / 2, P.t / 2, -P.tor / 2, P.t / 2],
    [P.tor / 2, P.t / 2, P.l / 2, P.t / 2],
  ];
  for (const [a0, b0, a1, b1] of seiten) {
    const l = hypot(a1 - a0, b1 - b0),
      n = round(l / 1.5);
    for (let i = 0; i <= n; i++)
      for (let k = 0; k < 3; k++) {
        const u = i / n,
          [x, y, z] = h(P.a + a0 + (a1 - a0) * u, P.b + b0 + (b1 - b0) * u),
          s = zufall(i * 7 + k * 3 + a0);
        klumpen(steine, [x + (s - 0.5) * 0.3, y, z + 0.4 + k * 0.72], 0.62 + s * 0.2, [1.15, 1.1, 0.75], mische(T.fels, T.stein, s), 6); // prettier-ignore
      }
  }
  // Schattendach der Hirten und Tränke
  {
    const [a, b] = [P.a + 34, P.b + 2],
      z = h(a, b)[2];
    for (const [i, j] of [
      [-6, -4],
      [6, -4],
      [-6, 4],
      [6, 4],
    ]) {
      const [x, y] = h(a + i, b + j);
      steine.quader({ x, y, l: 0.5, t: 0.5 }, z - 1, z + 5.6, T.holz);
    }
    const e = (i, j, d) => (([x, y]) => [x, y, z + d])(h(a + i, b + j));
    steine.viereck(e(-7, -5, 5.6), e(7, -5, 5.6), e(7, 5, 6.4), e(-7, 5, 6.4), T.halm);
    const [x, y, q] = h(P.a - 36, P.b + 30);
    steine.quader({ x, y, l: 12, t: 3 }, q - 1, q + 1.3, T.stein, { dach: T.wasser });
  }
  return { boden: f.fertig(), steine: steine.fertig(), ort };
}
/** Ein Haus aus der Ferne: Einheitswürfel, helle Wände mit dunklen Fensterbändern, auf dem Dach Tafeln */
export class Haus extends Form {
  /** schlicht: ohne Fensterbänder, für Häuser weit hinten */
  constructor(schlicht) {
    super();
    const [hell, dunkel] = [[1, 1, 1], [0.55, 0.56, 0.58]]; // prettier-ignore
    for (let i = 0; i < 4; i++) {
      const [a, b] = [i, i + 1].map((k) => (k * PI) / 2 + PI / 4),
        [p, q] = [a, b].map((w) => [cos(w) * Math.SQRT1_2, sin(w) * Math.SQRT1_2]);
      if (schlicht) this.viereck([...p, 0], [...q, 0], [...q, 1], [...p, 1], [0.88, 0.88, 0.88]);
      else
        for (let k = 0; k < 5; k++) {
          const [u, v, w] = [k / 5, (k + 0.38) / 5, (k + 0.78) / 5];
          this.viereck([...p, u], [...q, u], [...q, v], [...p, v], hell);
          this.viereck([...p, v], [...q, v], [...q, w], [...p, w], dunkel);
          this.viereck([...p, w], [...q, w], [...q, (k + 1) / 5], [...p, (k + 1) / 5], hell);
        }
    }
    const e = 0.5,
      d = 0.38;
    this.viereck([-e, e, 1], [e, e, 1], [e, -e, 1], [-e, -e, 1], [0.95, 0.93, 0.88]);
    if (!schlicht) this.viereck([-d, d, 1.02], [d, d, 1.02], [d, -d, 1.02], [-d, -d, 1.02], T.tafel);
  }
}
