// Erzeugt die Figuren und Tiere als GLB mit Skelett und Animationen:  node werkzeuge/figuren.mjs
// Maße in Metern, Füße auf y = 0, Blick nach +z. Zu jedem Netz gibt es eine einfache Fernfassung (_LOD1).
// Kleidung nach Schemot 28 und Rambam, Hilchot Klei HaMikdash 8–10.
// Kopf: kopf.mjs, Kleidung: kleidung.mjs, Tiere: tiere.mjs. Danach verkleinern: node werkzeuge/verdichten.mjs
import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { kopf } from './kopf.mjs';
import { armGewicht, aermel, awnet, guertel, hohepriester, kutte, umhang, untertuch, wickel } from './kleidung.mjs';
import { TIERE, tier } from './tiere.mjs';

globalThis.FileReader = class {
  readAsArrayBuffer(b) {
    b.arrayBuffer().then((r) => ((this.result = r), this.onloadend?.()));
  }
};
const ZIEL = process.env.ZIEL || path.resolve(import.meta.dirname, '../public/models');
const { sin, cos, PI, abs, max, min, sqrt, exp } = Math;
const stufe = (a, b, x) => {
  const t = max(0, min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const FARBEN = {
  leinen: '#f4efe2',
  techelet: '#2a4f9e',
  argaman: '#7c2a5e',
  schani: '#b3262b',
  gold: '#d9a531',
  haut: '#ffffff',
  augen: '#2b211b',
  leder: '#7a5638',
  holz: '#8a5a33',
  silber: '#c9ccd0',
  bronze: '#a9713a',
};
const farbe = (c) => new THREE.Color(FARBEN[c] || c).toArray();

/** Sammelt Geometrie je Material; Gewichte je Ecke als [[Knochen, Anteil], …]. */
class Bau {
  constructor(knochen, detail) {
    this.knochen = knochen;
    this.detail = detail;
    this.netze = {};
  }
  netz(n) {
    return (this.netze[n] ||= {
      p: [],
      n: [],
      c: [],
      u: [],
      i: [],
      ji: [],
      jw: [],
    });
  }
  ecke(z, p, n, c, u, w) {
    z.p.push(...p);
    z.n.push(...n);
    z.c.push(...c);
    z.u.push(...u);
    const s = [...w].sort((a, b) => b[1] - a[1]).slice(0, 4),
      g = s.reduce((x, y) => x + y[1], 0) || 1;
    for (let k = 0; k < 4; k++) {
      z.ji.push(s[k] ? this.knochen[s[k][0]] : 0);
      z.jw.push(s[k] ? s[k][1] / g : 0);
    }
  }
  /** Parametrische Fläche f(u,v)→[x,y,z]; u läuft um (geschlossen), v längs. */
  flaeche(
    name,
    f,
    nu,
    nv,
    gewicht,
    col,
    { zu = true, mu = 1, mv = 1, umkehr = false, hart = false, fern = null } = {},
  ) {
    // fern: eigene Teilung für die leichte Fassung, wo die feine Teilung nur Falten zeigt
    if (fern && this.detail < 1) [nu, nv] = [fern[0] / this.detail, fern[1] / (this.detail * 1.3)];
    nu = max(zu ? 5 : 1, Math.round(nu * this.detail));
    nv = max(1, Math.round(nv * (this.detail < 1 ? this.detail * 1.3 : 1)));
    const z = this.netz(name),
      b = z.p.length / 3,
      e = 1e-3,
      setze = (u, v, uf = u, vf = v) => {
        const p = f(u, v),
          a = new THREE.Vector3(...f(zu ? u + e : min(1, u + e), v)).sub(
            new THREE.Vector3(...f(zu ? u - e : max(0, u - e), v)),
          ),
          d = new THREE.Vector3(...f(u, min(1, v + e))).sub(new THREE.Vector3(...f(u, max(0, v - e)))),
          n = a.cross(d);
        if (n.length() < 1e-9) n.set(0, v > 0.5 ? 1 : -1, 0);
        n.normalize().multiplyScalar(umkehr ? -1 : 1);
        this.ecke(
          z,
          p,
          n.toArray(),
          farbe(typeof col === 'function' ? col(p, uf, vf) : col),
          [u * mu, v * mv],
          gewicht(p, u, v),
        );
      };
    if (hart) {
      // Webmuster: eine Farbe je Feld, scharfe Kanten
      for (let j = 0; j < nv; j++)
        for (let i = 0; i < nu; i++) {
          const q = z.p.length / 3,
            m = [(i + 0.5) / nu, (j + 0.5) / nv];
          for (const [a, c] of [
            [0, 0],
            [1, 0],
            [0, 1],
            [1, 1],
          ])
            setze((i + a) / nu, (j + c) / nv, ...m);
          umkehr ? z.i.push(q, q + 2, q + 1, q + 1, q + 2, q + 3) : z.i.push(q, q + 1, q + 2, q + 1, q + 3, q + 2);
        }
      return;
    }
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) setze(i / nu, j / nv);
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const q = b + j * (nu + 1) + i,
          r = q + nu + 1;
        umkehr ? z.i.push(q, r, q + 1, q + 1, r, r + 1) : z.i.push(q, q + 1, r, q + 1, r + 1, r);
      }
  }
  /** Ringfolge [y, rx, rz, mz=0, mx=0]. Umlauf so, dass die Normalen nach außen zeigen. */
  ringe(name, liste, nu, gewicht, col, { falten = () => 0, unterteil = 2, ...o } = {}) {
    const k = (v) => {
      const t = v * (liste.length - 1),
        i = min(liste.length - 2, Math.floor(t)),
        s = t - i,
        g = (q) => {
          const a = liste[max(0, i - 1)][q] || 0,
            b = liste[i][q] || 0,
            c = liste[i + 1][q] || 0,
            d = liste[min(liste.length - 1, i + 2)][q] || 0;
          return (
            0.5 * (2 * b + (c - a) * s + (2 * a - 5 * b + 4 * c - d) * s * s + (3 * b - a - 3 * c + d) * s * s * s)
          );
        };
      return [liste[i][0] + (liste[i + 1][0] - liste[i][0]) * s, g(1), g(2), g(3), g(4)];
    };
    this.flaeche(
      name,
      (u, v) => {
        const [y, rx, rz, mz, mx] = k(v),
          a = -u * 2 * PI,
          f = 1 + falten(a, y);
        return [mx + cos(a) * rx * f, y, mz + sin(a) * rz * f];
      },
      nu,
      (liste.length - 1) * unterteil,
      gewicht,
      col,
      o,
    );
  }
  kugel(name, [x, y, z], [a, b, c], gewicht, col, nu = 14, nv = 9, form = (p) => p) {
    this.flaeche(
      name,
      (u, v) => {
        const t = -u * 2 * PI,
          h = v * PI,
          p = form([cos(t) * sin(h), -cos(h), sin(t) * sin(h)]);
        return [x + p[0] * a, y + p[1] * b, z + p[2] * c];
      },
      nu,
      nv,
      gewicht,
      col,
    );
  }
  rohr(name, punkte, radien, gewicht, col, nu = 8, nv = null, { flach = 1, bezug = null, ...o } = {}) {
    const kurve =
        punkte.length > 2
          ? new THREE.CatmullRomCurve3(punkte.map((p) => new THREE.Vector3(...p)))
          : new THREE.LineCurve3(new THREE.Vector3(...punkte[0]), new THREE.Vector3(...punkte[1])),
      r = (v) => {
        const t = v * (radien.length - 1),
          i = min(radien.length - 2, Math.floor(t));
        return radien.length === 1 ? radien[0] : radien[i] + (radien[i + 1] - radien[i]) * (t - i);
      };
    nv = nv || max(1, (punkte.length - 1) * 3);
    this.flaeche(
      name,
      (u, w) => {
        // erste und letzte Reihe schließen das Rohr
        const j = w * (nv + 2),
          v = max(0, min(1, (j - 1) / nv)),
          zu = max(0.001, min(1, j, nv + 2 - j)),
          p = kurve.getPoint(v),
          t = kurve.getTangent(v),
          x = (
            bezug ? new THREE.Vector3(...bezug) : new THREE.Vector3(abs(t.y) > 0.9 ? 1 : 0, abs(t.y) > 0.9 ? 0 : 1, 0)
          )
            .cross(t)
            .normalize(),
          y = t.clone().cross(x),
          a = u * 2 * PI;
        return p
          .addScaledVector(x, cos(a) * r(v) * zu)
          .addScaledVector(y, sin(a) * r(v) * zu * flach)
          .toArray();
      },
      nu,
      nv + 2,
      gewicht,
      col,
      o,
    );
  }
  quader(name, [x, y, z], [w, h, d], gewicht, col) {
    const g = new THREE.BoxGeometry(w, h, d).translate(x, y, z);
    this.geo(name, g, gewicht, col);
  }
  geo(name, g, gewicht, col) {
    const z = this.netz(name),
      b = z.p.length / 3,
      p = g.attributes.position,
      n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      const q = [p.getX(i), p.getY(i), p.getZ(i)];
      this.ecke(
        z,
        q,
        [n.getX(i), n.getY(i), n.getZ(i)],
        farbe(typeof col === 'function' ? col(q) : col),
        [0, 0],
        gewicht(q),
      );
    }
    for (let i = 0; i < g.index.count; i++) z.i.push(b + g.index.getX(i));
  }
}
const fest = (k) => () => [[k, 1]];

// ---------- Menschliches Skelett ----------
const SKELETT = [
  ['root', null, [0, 0, 0]],
  ['hips', 'root', [0, 0.95, 0]],
  ['spine', 'hips', [0, 1.1, 0]],
  ['chest', 'spine', [0, 1.28, 0]],
  ['neck', 'chest', [0, 1.47, 0]],
  ['head', 'neck', [0, 1.54, 0.01]],
  ...['L', 'R'].flatMap((s) => {
    const x = s === 'L' ? 1 : -1;
    return [
      ['upperArm' + s, 'chest', [0.185 * x, 1.41, 0]],
      ['foreArm' + s, 'upperArm' + s, [0.215 * x, 1.13, -0.005]],
      ['hand' + s, 'foreArm' + s, [0.232 * x, 0.88, 0.01]],
      ['thigh' + s, 'hips', [0.09 * x, 0.92, 0]],
      ['shin' + s, 'thigh' + s, [0.095 * x, 0.5, 0.005]],
      ['foot' + s, 'shin' + s, [0.098 * x, 0.08, -0.01]],
    ];
  }),
];
const VIERBEINER = (L, H) => [
  ['root', null, [0, 0, 0]],
  ['hips', 'root', [0, H * 0.72, -L * 0.36]],
  ['chest', 'hips', [0, H * 0.72, L * 0.3]],
  ['neck', 'chest', [0, H * 0.82, L * 0.44]],
  ['head', 'neck', [0, H * 1.02, L * 0.62]],
  ['tail', 'hips', [0, H * 0.82, -L * 0.52]],
  ...['L', 'R'].flatMap((s) => {
    const x = (s === 'L' ? 1 : -1) * L * 0.13;
    return [
      ['fl1' + s, 'chest', [x, H * 0.55, L * 0.34]],
      ['fl2' + s, 'fl1' + s, [x, H * 0.27, L * 0.35]],
      ['hl1' + s, 'hips', [x, H * 0.57, -L * 0.36]],
      ['hl2' + s, 'hl1' + s, [x, H * 0.3, -L * 0.41]],
    ];
  }),
];
function skelett(def) {
  const b = {},
    liste = def.map(([n, e, p]) => {
      const k = (b[n] = new THREE.Bone());
      k.name = n;
      k.welt = p;
      if (e) {
        b[e].add(k);
        k.position.set(p[0] - b[e].welt[0], p[1] - b[e].welt[1], p[2] - b[e].welt[2]);
      } else k.position.set(...p);
      return k;
    });
  liste[0].updateMatrixWorld(true);
  return { b, liste, nr: Object.fromEntries(liste.map((k, i) => [k.name, i])) };
}

// ---------- Bewegungen ----------
// Drehungen in rad; x < 0 = nach vorn, z = seitlich (links positiv = nach außen).
const S = (t, k = 1, p = 0) => sin((t * k + p) * 2 * PI);
const arm = (o, s, ob, un, hand) => {
  const v = s === 'L' ? 1 : -1;
  o['upperArm' + s] = [ob[0], (ob[1] || 0) * v, (ob[2] || 0) * v];
  o['foreArm' + s] = [un[0], (un[1] || 0) * v, (un[2] || 0) * v];
  if (hand) o['hand' + s] = [hand[0], (hand[1] || 0) * v, (hand[2] || 0) * v];
};
function gang(t, o = {}) {
  for (const [s, p] of [
    ['L', 0],
    ['R', 0.5],
  ]) {
    const w = S(t, 1, p),
      heb = max(0, S(t, 1, p + 0.25));
    o['thigh' + s] = [-0.4 * w - 0.05];
    o['shin' + s] = [0.12 + 0.75 * heb];
    o['foot' + s] = [-0.1 + 0.3 * w * -1 * (w < 0 ? 1 : 0.6) + heb * 0.1];
  }
  o.hips = [0.02, 0.07 * S(t), 0.02 * S(t)];
  o.chest = [0.03, -0.1 * S(t), 0];
  o._hoehe = -0.018 + 0.016 * cos(t * 4 * PI);
  return o;
}
const CLIPS = {
  Idle: [
    4,
    (t) => {
      const o = {
        chest: [0.02 + 0.012 * S(t), 0.02 * S(t), 0],
        head: [0.03, 0.1 * S(t), 0],
        hips: [0, 0, 0.012 * S(t)],
      };
      arm(o, 'L', [-0.05 + 0.02 * S(t), 0, 0.1], [-0.28, 0, 0]);
      arm(o, 'R', [-0.05 + 0.02 * S(t, 1, 0.2), 0, 0.1], [-0.28, 0, 0]);
      return o;
    },
  ],
  // Andere Arten zu stehen und zu gehen; figuren.js teilt sie nach der Person zu
  Idle2: [
    7,
    (t) => {
      const o = {
        hips: [0, 0.03 * S(t), 0.02 + 0.008 * S(t)],
        chest: [0.03 + 0.012 * S(t, 2), -0.03 * S(t), -0.015],
        head: [0.05, 0.28 * S(t) + 0.1 * S(t, 2), 0.02],
      };
      // die Hände vor dem Leib ineinandergelegt
      arm(o, 'L', [-0.3 + 0.01 * S(t, 2), 0, 0.1], [-1.0, 0, -0.76], [0, 0, -0.1]);
      arm(o, 'R', [-0.36 + 0.01 * S(t, 2), 0, 0.1], [-1.0, 0, -0.76], [0, 0, -0.1]);
      return o;
    },
  ],
  Idle3: [
    6,
    (t) => {
      const o = {
        hips: [0, -0.02 * S(t), -0.022 + 0.006 * S(t)],
        chest: [0.01 + 0.012 * S(t, 2), 0.05 + 0.03 * S(t), 0.015],
        head: [0.02 + 0.03 * S(t, 2), -0.05 - 0.2 * S(t), -0.03],
      };
      // die Rechte auf der Brust, die Linke hängt
      arm(o, 'L', [-0.03 + 0.02 * S(t), 0, 0.09], [-0.24, 0, 0]);
      arm(o, 'R', [-0.3 + 0.02 * S(t, 2), 0, 0.14], [-1.75 + 0.02 * S(t, 2), 0, -0.72], [0, 0, -0.1]);
      return o;
    },
  ],
  Walk2: [
    1.05,
    (t) => {
      const o = gang(t);
      o.head = [0.05, 0.04 * S(t), 0];
      arm(o, 'L', [-0.32 + 0.03 * S(t, 2), 0, 0.13], [-1.68, 0, -0.7], [0, 0, -0.1]);
      arm(o, 'R', [-0.24 * S(t), 0, 0.09], [-0.28 - 0.1 * S(t), 0, 0]);
      return o;
    },
  ],
  Walk: [
    1.05,
    (t) => {
      const o = gang(t);
      arm(o, 'L', [0.36 * S(t), 0, 0.09], [-0.3 - 0.15 * S(t, 1, 0.5), 0, 0]);
      arm(o, 'R', [-0.36 * S(t), 0, 0.09], [-0.3 - 0.15 * S(t), 0, 0]);
      return o;
    },
  ],
  Carry: [
    1.15,
    (t) => {
      const o = gang(t);
      arm(o, 'L', [-0.55, 0, 0.12], [-1.15, 0, -0.32]);
      arm(o, 'R', [-0.55, 0, 0.12], [-1.15, 0, -0.32]);
      return o;
    },
  ],
  CarryIdle: [
    4,
    (t) => {
      const o = { chest: [0.012 * S(t), 0, 0], head: [0.05, 0.05 * S(t), 0] };
      arm(o, 'L', [-0.55, 0, 0.12], [-1.15, 0, -0.32]);
      arm(o, 'R', [-0.55, 0, 0.12], [-1.15, 0, -0.32]);
      return o;
    },
  ],
  CarryShoulder: [
    1.15,
    (t) => {
      const o = gang(t);
      arm(o, 'L', [0.3 * S(t), 0, 0.09], [-0.3, 0, 0]);
      arm(o, 'R', [-2.1, 0, 0.5], [-1.5, 0, -0.3]);
      o.head = [0, 0.06, 0.1];
      return o;
    },
  ],
  Sing: [
    3.2,
    (t) => {
      const o = {
        chest: [-0.03 + 0.02 * S(t), 0.04 * S(t), 0],
        head: [-0.1 + 0.05 * S(t, 2), 0.06 * S(t), 0],
      };
      arm(o, 'L', [-0.45 - 0.08 * S(t), 0, 0.22], [-1.05 + 0.1 * S(t), 0, 0.1]);
      arm(o, 'R', [-0.45 - 0.08 * S(t), 0, 0.22], [-1.05 + 0.1 * S(t), 0, 0.1]);
      return o;
    },
  ],
  PlayInstrument: [
    1.6,
    (t) => {
      const o = {
        chest: [0.03, 0.04 * S(t), 0],
        head: [0.1, 0.12 + 0.04 * S(t), 0],
      };
      arm(o, 'L', [-0.35, 0, 0.28], [-1.55 + 0.05 * S(t, 2), 0, -0.55], [0.1 * S(t, 2), 0, 0]);
      arm(o, 'R', [-0.62 + 0.06 * S(t, 2), 0, 0.1], [-1.3 + 0.16 * S(t, 2), 0, -0.55], [0.25 * S(t, 2), 0, 0]);
      return o;
    },
  ],
  PlayFlute: [
    2,
    (t) => {
      const o = {
        chest: [0.02 + 0.02 * S(t), 0.03 * S(t), 0],
        head: [0.12 + 0.02 * S(t), 0, 0],
      };
      arm(o, 'L', [-0.85 + 0.03 * S(t), 0, 0.12], [-1.5, 0, -0.62], [0.08 * S(t, 3), 0, 0]);
      arm(o, 'R', [-0.62 + 0.03 * S(t), 0, 0.12], [-1.42, 0, -0.6], [0.08 * S(t, 3, 0.4), 0, 0]);
      return o;
    },
  ],
  PlayCymbals: [
    2.4,
    (t) => {
      const a = 0.5 + 0.5 * cos(t * 2 * PI),
        z = a ** 3,
        o = { chest: [0, 0, 0], head: [0, 0.03 * S(t), 0] };
      arm(o, 'L', [-0.75, 0, 0.5 - 0.42 * z], [-1.05, 0, -0.32 - 0.06 * z]);
      arm(o, 'R', [-0.75, 0, 0.5 - 0.42 * z], [-1.05, 0, -0.32 - 0.06 * z]);
      return o;
    },
  ],
  Trumpet: [
    4,
    (t) => {
      const h = 0.03 * S(t),
        o = { chest: [-0.06 + 0.02 * S(t), 0, 0], head: [-0.05, 0, 0] };
      arm(o, 'L', [-1.25 + h, 0, 0.1], [-0.8, 0, -0.5]);
      arm(o, 'R', [-0.85 + h, 0, 0.1], [-1.75, 0, -0.5]);
      return o;
    },
  ],
  Work: [
    2,
    (t) => {
      const o = {
        spine: [0.14 + 0.05 * S(t), 0.05 * S(t), 0],
        head: [0.22, 0, 0],
      };
      arm(o, 'L', [-0.75 + 0.14 * S(t), 0, 0.1], [-0.85 + 0.2 * S(t, 1, 0.1), 0, -0.2]);
      arm(o, 'R', [-0.75 - 0.18 * S(t), 0, 0.1], [-0.85 - 0.25 * S(t, 1, 0.1), 0, -0.2]);
      return o;
    },
  ],
  Stoke: [
    2.6,
    (t) => {
      const o = {
        spine: [0.2 + 0.1 * S(t), 0.18, 0],
        head: [0.1, -0.1, 0],
        thighL: [-0.25],
        shinL: [0.25],
        thighR: [0.12],
        shinR: [0.1],
      };
      arm(o, 'L', [-0.85 - 0.22 * S(t), 0, 0.1], [-0.55 + 0.2 * S(t), 0, -0.35]);
      arm(o, 'R', [-0.35 - 0.25 * S(t), 0, 0.15], [-1.0 + 0.3 * S(t), 0, -0.35]);
      return o;
    },
  ],
  Sit: [
    4,
    (t) => {
      const o = {
        _hoehe: -0.44,
        chest: [0.04 + 0.012 * S(t), 0, 0],
        head: [0.1, 0.07 * S(t), 0],
      };
      for (const s of ['L', 'R']) {
        o['thigh' + s] = [-1.5, 0, s === 'L' ? 0.1 : -0.1];
        o['shin' + s] = [1.48];
        arm(o, s, [-0.42, 0, 0.1], [-0.95, 0, -0.3]);
      }
      return o;
    },
  ],
  Bless: [
    5,
    (t) => {
      const o = {
        chest: [-0.03 + 0.01 * S(t), 0, 0],
        head: [0.18, 0.03 * S(t), 0],
      };
      arm(o, 'L', [-2.55, 0, 0.12], [-0.42, 0, -0.18], [-0.3, 0, 0]);
      arm(o, 'R', [-2.55, 0, 0.12], [-0.42, 0, -0.18], [-0.3, 0, 0]);
      return o;
    },
  ],
  // Betender Mensch: Hände vor der Brust, leichte Neigung
  Pray: [
    4,
    (t) => {
      const o = { spine: [0.05 + 0.04 * S(t), 0, 0], head: [0.24, 0, 0] };
      arm(o, 'L', [-0.45, 0, 0.06], [-1.75, 0, -0.62]);
      arm(o, 'R', [-0.45, 0, 0.06], [-1.75, 0, -0.62]);
      return o;
    },
  ],
  // Vollständige Niederwerfung mit ausgestreckten Händen und Füßen (Schewuot 16b)
  Prostrate: [
    12,
    (t) => {
      const a = stufe(0.02, 0.2, t) * (1 - stufe(0.82, 0.98, t)),
        k = sin(a * PI) * 0.9,
        o = {
          root: [a * PI * 0.5],
          _hoehe: 0.13 * a - 0.42 * k * (1 - a),
          _vor: -0.75 * a,
        };
      for (const s of ['L', 'R']) {
        o['thigh' + s] = [-0.95 * k];
        o['shin' + s] = [1.5 * k];
        o['foot' + s] = [1.2 * a];
        arm(o, s, [-2.75 * a - 0.05, 0, 0.18], [-0.25 * (1 - a), 0, 0]);
      }
      o.head = [-0.22 * a];
      return o;
    },
  ],
  Wave: [
    1.4,
    (t) => {
      const o = { chest: [0, 0.05 * S(t), 0], head: [-0.05, 0, 0] };
      arm(o, 'L', [-0.05, 0, 0.1], [-0.3, 0, 0]);
      arm(o, 'R', [-2.5, 0, 0.35 + 0.35 * S(t)], [-0.35, 0, 0.25 * S(t)]);
      return o;
    },
  ],
  Point: [
    4,
    (t) => {
      const o = { chest: [0.01 * S(t), 0.1, 0], head: [0, 0.1, 0] };
      arm(o, 'L', [-0.05, 0, 0.1], [-0.28, 0, 0]);
      arm(o, 'R', [-1.3 + 0.03 * S(t), 0, 0.15], [-0.2, 0, 0]);
      return o;
    },
  ],
};
const TIERCLIPS = {
  Idle: [
    5,
    (t) => ({
      neck: [0.1 + 0.1 * S(t)],
      head: [0.15 + 0.08 * S(t, 1, 0.2), 0.12 * S(t)],
      tail: [0.1, 0, 0.35 * S(t, 3)],
    }),
  ],
  Walk: [
    1.2,
    (t) => {
      const o = {
        neck: [0.05 * S(t, 2)],
        tail: [0.1, 0, 0.12 * S(t)],
        _hoehe: 0.008 * cos(t * 4 * PI),
      };
      for (const [n, p] of [
        ['fl1L', 0],
        ['hl1L', 0.75],
        ['fl1R', 0.5],
        ['hl1R', 0.25],
      ]) {
        o[n] = [-0.36 * S(t, 1, p)];
        o[n.replace('1', '2')] = [(n[0] === 'f' ? 0.7 : 0.55) * max(0, S(t, 1, p + 0.25))];
      }
      return o;
    },
  ],
  Graze: [
    4,
    (t) => ({
      neck: [1.05 + 0.04 * S(t)],
      head: [0.25 + 0.08 * S(t, 3)],
      tail: [0.1, 0, 0.35 * S(t, 2)],
    }),
  ],
  // Liegend (die Darstellung dreht das Tier auf die Seite): Vorder- und Hinterfuß werden zusammengehalten, »sie banden
  // das Lamm nicht, sondern hielten Hand und Fuß zusammen« (Tamid 4:1); der Hals ist gestreckt.
  Held: [
    3,
    (t) => ({
      ...beine([0.95, 0.35], [-0.95, 0.4]),
      chest: [0.012 * S(t)],
      neck: [-0.5 + 0.015 * S(t)],
      head: [-0.35],
      tail: [0.1, 0, 0.1 * S(t)],
    }),
  ],
  // Still: nach der Schechita, liegend
  Still: [2, () => ({ ...beine([0.25, 0.25], [-0.3, 0.3]), neck: [-0.35], head: [-0.2], tail: [0.05] })],
  // An den Haken: Die Hinterfüße hängen oben, Kopf und Vorderfüße nach unten.
  Hang: [2, () => ({ ...beine([-1.15, 0.2], [1.3, -0.15]), neck: [0.35], head: [0.5], tail: [0.9] })],
};
/** Vorder- und Hinterbeine auf beiden Seiten gleich: [oben, unten]; negativ = nach vorn */
function beine(vorn, hinten) {
  return Object.fromEntries(
    ['L', 'R'].flatMap((s) => [
      ['fl1' + s, [vorn[0]]],
      ['fl2' + s, [vorn[1]]],
      ['hl1' + s, [hinten[0]]],
      ['hl2' + s, [hinten[1]]],
    ]),
  );
}
// ---------- Bewegungen der Nachtwache (nur ROLLEN in NACHTROLLEN) ----------
// Hände und Füße haben feste Ziele; Ober- und Unterarm, Ober- und Unterschenkel werden daraus berechnet. So gleitet kein
// Fuß, und Fackel und Stab bleiben aufrecht. Eine fertige Haltung trägt ihre Drehungen in _q.
const NACHTROLLEN = ['kohen', 'levi'],
  NACHTGERAET = ['fackelhand', 'stab:wache'];
const V = (...a) => new THREE.Vector3(...a),
  dreh = (x = 0, y = 0, z = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)),
  /** Drehung, die Richtung a und Scharnier b des Knochens in Ruhe auf die gewünschten bringt */
  richte = (a, b, a2, b2) => {
    const basis = (r, q) => {
      const x = r.clone().normalize(),
        z = q.clone().addScaledVector(x, -q.dot(x)).normalize();
      return new THREE.Matrix4().makeBasis(x, z.clone().cross(x), z);
    };
    return new THREE.Quaternion().setFromRotationMatrix(basis(a2, b2).multiply(basis(a, b).transpose()));
  };
const PROBE = skelett(SKELETT); // Skelett zum Rechnen
/** Führt das Ende einer zweiteiligen Kette (Arm, Bein) an den Ort ziel; pol = wohin Knie oder Ellbogen zeigt. */
function greife(sk, [oben, mitte, ende], ziel, pol, vorn, lage) {
  const [o, m, e] = [oben, mitte, ende].map((n) => sk.b[n]),
    A = V().setFromMatrixPosition(o.matrixWorld),
    r1 = m.position.clone(),
    r2 = e.position.clone(),
    l1 = r1.length(),
    l2 = r2.length(),
    weg = ziel.clone().sub(A),
    d = min(weg.length(), (l1 + l2) * 0.99999),
    zu = weg.clone().normalize(),
    seit = pol.clone().addScaledVector(zu, -pol.dot(zu)).normalize(),
    c = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d),
    B = zu
      .clone()
      .multiplyScalar(c * l1)
      .addScaledVector(seit, sqrt(max(0, 1 - c * c)) * l1),
    scharnier = seit.clone().cross(zu).multiplyScalar(vorn),
    q1 = richte(r1, V(1, 0, 0), B, scharnier),
    q2 = richte(r2, V(1, 0, 0), zu.clone().multiplyScalar(d).sub(B), scharnier);
  o.quaternion.copy(o.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q1));
  m.quaternion.copy(q1.clone().invert().multiply(q2));
  if (lage) e.quaternion.copy(q2.clone().invert().multiply(lage));
  sk.liste[0].updateMatrixWorld(true);
}
/**
 * Fertige Haltung. pose wie in CLIPS, dazu _hand: { L|R: { ort, lage, pol } } und _fuesse: Knie zeigen so weit nach
 * außen; die Füße stehen dann flach an ihrem Platz, oder mit _fuss: { L|R: Ort } dort.
 */
function haltung(pose) {
  const sk = PROBE;
  setzePose(sk, pose);
  for (const [s, x] of [
    ['L', 1],
    ['R', -1],
  ]) {
    if (pose._fuesse !== undefined)
      greife(
        sk,
        ['thigh' + s, 'shin' + s, 'foot' + s],
        pose._fuss?.[s] ?? V(...sk.b['foot' + s].welt),
        V(pose._fuesse * x, 1, 1),
        1,
        dreh(),
      );
    const h = pose._hand?.[s];
    if (h) greife(sk, ['upperArm' + s, 'foreArm' + s, 'hand' + s], h.ort, h.pol, -1, h.lage);
  }
  return {
    _q: Object.fromEntries(sk.liste.map((k) => [k.name, k.quaternion.clone()])),
    _hoehe: pose._hoehe || 0,
    _vor: pose._vor || 0,
    _fuesse: pose._fuesse,
  };
}
/** Weicher Verlauf durch Haltungen [[t, Haltung], …]; am Anfang und am Ende in Ruhe. Die Füße bleiben stehen. */
function verlauf(folge, t) {
  const i = max(
      0,
      folge.findLastIndex(([z], j) => z <= t && j < folge.length - 1),
    ),
    b = folge.length - 1,
    [t0, t1] = [folge[i][0], folge[i + 1][0]],
    u = (t - t0) / (t1 - t0),
    kurve = (wert) => {
      const steigung = (j) =>
          j === 0 || j === b
            ? 0
            : ((wert(j + 1) - wert(j)) / (folge[j + 1][0] - folge[j][0]) +
                (wert(j) - wert(j - 1)) / (folge[j][0] - folge[j - 1][0])) /
              2,
        h = t1 - t0;
      return (
        (2 * u ** 3 - 3 * u ** 2 + 1) * wert(i) +
        (u ** 3 - 2 * u ** 2 + u) * h * steigung(i) +
        (3 * u ** 2 - 2 * u ** 3) * wert(i + 1) +
        (u ** 3 - u ** 2) * h * steigung(i + 1)
      );
    },
    q = {};
  for (const { name } of PROBE.liste) {
    const w = folge.map(([, h]) => h._q[name].toArray());
    for (let j = 1; j <= b; j++) if (w[j].reduce((s, x, k) => s + x * w[j - 1][k], 0) < 0) w[j] = w[j].map((x) => -x);
    q[name] = new THREE.Quaternion(...[0, 1, 2, 3].map((k) => kurve((j) => w[j][k]))).normalize();
  }
  const fuss = (j) => folge[j][1]._fuesse ?? 0;
  return haltung({
    _q: q,
    _hoehe: kurve((j) => folge[j][1]._hoehe),
    _vor: kurve((j) => folge[j][1]._vor),
    _fuesse: kurve(fuss),
  });
}
const RUHE = haltung({ ...CLIPS.Idle[1](0), _fuesse: 0 });

// Was eine Hand allein hält, liegt quer in ihr, zwischen Handfläche und Daumen: Ort und Richtung im Maß des Handknochens.
const IN_DER_HAND = { ort: V(0.034, -0.085, 0.004), dreh: dreh(PI / 2) },
  WACHSTAB = { griff: 1.12, laenge: 1.5 };
/** Rechte Hand, die einen solchen Gegenstand senkrecht am Ort (x, y, z) hält; Finger und Unterarm zeigen nach vorn. */
const griff = (x, y, z, gier) => {
  const lage = dreh(0, gier).multiply(IN_DER_HAND.dreh.clone().invert());
  return {
    R: { lage, ort: V(x, y, z).sub(IN_DER_HAND.ort.clone().applyQuaternion(lage)), pol: V(-0.35, -1, -0.3) },
  };
};
const fackelhand = (hub) => griff(-0.21, 1.31 + hub, 0.42, 0.1),
  stabhand = (hub) => griff(-0.25, WACHSTAB.griff + hub, 0.36, 0.1);

// Beim Beugen kippt das Becken nach hinten und der Rücken gleicht es aus; so folgt der Rock den Beinen und bedeckt sie.
const knie = (y, z, senke) => ({
  L: { ort: V(0.125, y, z), lage: dreh(senke, 0, 0.12), pol: V(0.8, -1, -0.4) },
  R: { ort: V(-0.125, y, z), lage: dreh(senke, 0, -0.12), pol: V(-0.8, -1, -0.4) },
});
/** Schlaf im Sitzen auf dem Boden, Rücken leicht angelehnt, Hände auf den Knien, Kinn auf der Brust; a = Atem */
const schlaf = (a) =>
  haltung({
    _hoehe: -0.8,
    _vor: -0.37,
    _fuesse: 0.12,
    hips: [-1.3],
    spine: [1.18 + 0.008 * a],
    chest: [0.18 - 0.022 * a],
    neck: [0.3 + 0.012 * a],
    head: [0.36 + 0.02 * a, 0, 0.05],
    _hand: knie(0.6, -0.1, -0.75),
  });
const SCHLAF = schlaf(0),
  WACH = haltung({
    _hoehe: -0.8,
    _vor: -0.37,
    _fuesse: 0.12,
    hips: [-1.3],
    spine: [1.24],
    chest: [0.08],
    neck: [0.04],
    head: [0.0],
    _hand: knie(0.6, -0.1, -0.75),
  }),
  STUETZE = haltung({
    _hoehe: -0.76,
    _vor: -0.35,
    _fuesse: 0.12,
    hips: [-1.2],
    spine: [1.34],
    chest: [0.14],
    head: [-0.05],
    _hand: {
      ...knie(0.6, -0.1, -0.75),
      R: { ort: V(-0.33, 0.17, -0.4), lage: dreh(0.15, 0, -0.2), pol: V(-0.6, 0.2, -1) },
    },
  }),
  HOCKE = haltung({
    _hoehe: -0.42,
    _vor: -0.24,
    _fuesse: 0.12,
    hips: [-0.75],
    spine: [1.3],
    chest: [0.16],
    head: [-0.25],
    _hand: knie(0.66, 0.2, -0.6),
  });
const HINSETZEN = [
    [0, RUHE],
    [0.36, HOCKE],
    [0.62, STUETZE],
    [0.8, WACH],
    [1, SCHLAF],
  ],
  AUFSTEHEN = [
    [0, SCHLAF],
    [0.2, WACH],
    [0.42, STUETZE],
    [0.66, HOCKE],
    [1, RUHE],
  ];
// Finger zur linken Seite und leicht nach oben, Handfläche zur Brust
const HAND_ZUR_BRUST = dreh(0, 0, 0.3).multiply(
  new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 0, -1), V(-1, 0, 0), V(0, 1, 0))),
);
const GRUSS = haltung({
  _fuesse: 0,
  hips: [0.03],
  spine: [0.05],
  chest: [0.07],
  neck: [0.12],
  head: [0.24],
  upperArmL: [-0.05, 0, 0.1],
  foreArmL: [-0.28],
  _hand: { R: { ort: V(-0.115, 1.255, 0.195), lage: HAND_ZUR_BRUST, pol: V(-1, -0.7, -0.1) } },
});
/** Name: [Dauer, Haltung(t), Zahl der Schritte oder ihre Zeitpunkte (0 bis 1)]; geprüft in tests/bewegungen.mjs */
const NACHTCLIPS = {
  // Im Stehen müde werden: Der Kopf sinkt, ein kleines Zusammenzucken, er richtet sich auf.
  Doze: [
    8,
    (t) => {
      const s = stufe(0, 0.62, t) * (1 - stufe(0.7, 0.755, t)) * (0.94 + 0.06 * cos(t * 10 * PI)),
        ruck = stufe(0.7, 0.75, t) * (1 - stufe(0.76, 0.95, t)),
        ruhe = CLIPS.Idle[1](0),
        o = {
          ...ruhe,
          _fuesse: 0,
          _hoehe: -0.012 * s,
          hips: [0.02 * s],
          spine: [0.04 * s - 0.02 * ruck],
          chest: [0.02 + 0.09 * s - 0.03 * ruck],
          neck: [0.24 * s - 0.03 * ruck],
          head: [0.03 + 0.36 * s - 0.07 * ruck, 0.05 * s, 0.05 * s],
        };
      arm(o, 'L', [-0.05 - 0.05 * s, 0, 0.1 + 0.05 * ruck], [-0.28 + 0.1 * s - 0.12 * ruck, 0, 0]);
      const r = ruhe.upperArmR[0];
      arm(o, 'R', [r - 0.05 * s, 0, 0.1 + 0.05 * ruck], [-0.28 + 0.1 * s - 0.12 * ruck, 0, 0]);
      return haltung(o);
    },
    [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.56, 0.62, 0.66, 0.7, 0.714, 0.728, 0.742, 0.76, 0.79, 0.83, 0.87, 0.91, 0.95, 1],
  ],
  Sleep: [5, (t) => schlaf(sin(t * 2 * PI)), 10],
  SitDown: [3.6, (t) => verlauf(HINSETZEN, t), 20],
  StandUp: [4.2, (t) => verlauf(AUFSTEHEN, t), 22],
  // Hand zur Brust und den Kopf neigen; kein Winken, kein Niederwerfen
  Greet: [
    2.8,
    (t) =>
      verlauf(
        [
          [0, RUHE],
          [0.36, GRUSS],
          [0.62, GRUSS],
          [1, RUHE],
        ],
        t,
      ),
    20,
  ],
  TorchWalk: [
    1.05,
    (t) => {
      const o = CLIPS.Walk[1](t);
      o.chest = [0.02, -0.05 * S(t), 0];
      o._hand = fackelhand(0.006 * cos(t * 4 * PI));
      return haltung(o);
    },
    16,
  ],
  TorchIdle: [
    4,
    (t) => {
      const o = { ...CLIPS.Idle[1](t), _fuesse: 0 };
      o._hand = fackelhand(0.005 * S(t));
      return haltung(o);
    },
    8,
  ],
  StaffWalk: [
    1.05,
    (t) => {
      const o = CLIPS.Walk[1](t);
      o.chest = [0.02, -0.05 * S(t), 0];
      // Der Stab wird mit dem linken Bein vorgesetzt und knapp über dem Boden geführt.
      o._hand = stabhand(0.03 + 0.02 * S(t));
      return haltung(o);
    },
    16,
  ],
  StaffIdle: [4, (t) => haltung({ ...CLIPS.Idle[1](t), _fuesse: 0, _hand: stabhand(0) }), 8],
  // Einmal kurz mit dem Stab anstoßen: anheben, aufsetzen, stehen lassen
  StaffTap: [
    1.2,
    (t) => {
      const hub = 0.085 * stufe(0.08, 0.42, t) * (1 - stufe(0.44, 0.6, t));
      return haltung({ ...CLIPS.Idle[1](0), _fuesse: 0, head: [0.03 + 0.5 * hub], _hand: stabhand(hub) });
    },
    20,
  ],
};
// ---------- Bewegungen des Opferdienstes (nur kohen) ----------
// Ein Gefäß zwischen beiden Händen: Der Ort und die Neigung des Gefäßes bestimmen, wo die Hände sind. So kippt es beim
// Sprengen und Ausgießen mit ihnen. Die Gegenstände liegen in der Haltung CarryIdle bei GEFAESS zwischen den Händen.
const GEFAESS = [0, 1.09, 0.38];
let anGefaess = null;
function haendeAm(ort, neige = 0, wende = 0) {
  if (!anGefaess) {
    setzePose(PROBE, CLIPS.CarryIdle[1](0));
    const zurueck = new THREE.Matrix4().makeTranslation(...GEFAESS).invert();
    anGefaess = Object.fromEntries(
      ['L', 'R'].map((s) => [s, zurueck.clone().multiply(PROBE.b['hand' + s].matrixWorld)]),
    );
  }
  const M = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(neige, wende, 0, 'YXZ')).setPosition(...ort);
  return Object.fromEntries(
    ['L', 'R'].map((s) => {
      const H = M.clone().multiply(anGefaess[s]);
      return [
        s,
        {
          ort: V().setFromMatrixPosition(H),
          lage: new THREE.Quaternion().setFromRotationMatrix(H),
          pol: V(s === 'L' ? 0.8 : -0.8, -1, -0.35),
        },
      ];
    }),
  );
}
/** Aufrecht, ein Gefäß in den Händen; beugt = wie weit sich der Rücken neigt */
const traegt = (ort, neige = 0, { beugt = 0, wende = 0, kopf = 0.1 } = {}) =>
  haltung({
    _fuesse: 0.08,
    _hoehe: -0.16 * beugt,
    _vor: -0.16 * beugt,
    hips: [-0.2 * beugt],
    spine: [0.95 * beugt, wende * 0.5],
    chest: [0.25 * beugt, wende * 0.5],
    head: [kopf - 0.2 * beugt, 0, 0],
    _hand: haendeAm(ort, neige, wende),
  });
/** Tief gebückt neben dem liegenden Tier; hand = Ziele der Hände */
const gebueckt = (hand, a = 0) =>
  haltung({
    _hoehe: -0.46,
    _vor: -0.3,
    _fuesse: 0.2,
    hips: [-0.5],
    spine: [1.5 + a],
    chest: [0.44],
    neck: [0.02],
    head: [-0.2],
    _hand: hand,
  });
const griffAn = (x, y, z, lage) => ({ ort: V(x, y, z), lage: dreh(...lage), pol: V(x < 0 ? -0.9 : 0.9, 0.2, -0.6) }),
  RUHIG = traegt(GEFAESS);
/** Das Messer in der rechten Hand; schub = vor und zurück quer vor dem Körper */
const schnitt = (schub, tief = 0) =>
  gebueckt(
    {
      R: griffAn(-0.13 + schub, 0.36 - tief, 0.44, [-0.95, 0, -0.25]),
      L: griffAn(0.2, 0.3, 0.5, [-0.75, 0, 0.35]),
    },
    0.02,
  );
/** Die Linke hält das Becken, die Rechte arbeitet mit dem Zeigefinger; Marken: [Anteil, Ort der Hand, Lage, Kopf] */
const mitFinger = (marken, t) =>
  verlauf(
    marken.map(([wann, ort, lage, kopf]) => [
      wann,
      haltung({
        _fuesse: 0.08,
        head: [kopf, 0, 0],
        _hand: {
          L: haendeAm([0.1, 1.12, 0.36]).L,
          R: { ort: V(...ort), lage: dreh(...lage), pol: V(-0.8, -0.8, -0.3) },
        },
      }),
    ]),
    t,
  );
/** Der Omer: tief gebückt im Korn, die Linke fasst die Halme, die Rechte führt die Sichel; l und r = Ort der Hände */
const halme = (l, r, a = 0) => gebueckt({ L: griffAn(...l, [-0.9, 0, 0.2]), R: griffAn(...r, [-1.1, 0.5, -0.2]) }, a);
/** Mit dem Rohr auf die Ähren schlagen: y und z der rechten Hand, hoch = wie weit das Rohr nach oben zeigt */
const schlag = (y, z, hoch, beugt) =>
  haltung({
    _fuesse: 0.14,
    _hoehe: -0.1 * beugt,
    _vor: -0.1 * beugt,
    hips: [-0.15 * beugt],
    spine: [0.75 * beugt],
    chest: [0.2 * beugt],
    head: [0.3, 0, 0],
    _hand: { R: griffAn(-0.14, y, z, [-1.2 - hoch, 0, 0]), L: griffAn(0.2, 0.92, 0.26, [-0.8, 0, 0.3]) },
  });
/** Aufrecht am Mörser, der Stößel senkrecht zwischen den Händen; y = Höhe der unteren Hand */
const stoss = (y) =>
  haltung({
    _fuesse: 0.12,
    spine: [0.2 - 0.36 * (y - 1)],
    chest: [0.08],
    head: [0.3, 0, 0],
    _hand: { R: griffAn(-0.035, y, 0.46, [-1.45, 0, 0.1]), L: griffAn(0.035, y + 0.2, 0.46, [-1.45, 0, -0.1]) },
  });
const DIENSTCLIPS = {
  // Bikkurim: mit dem Korb auf der Schulter stehen; die Flöte im Gehen spielen (Bikkurim 3:3–6)
  ShoulderIdle: [
    4,
    (t) => {
      const o = { chest: [0.02 + 0.012 * S(t), 0.02 * S(t), 0], head: [0.02, 0.06, 0.1] };
      arm(o, 'L', [-0.05 + 0.02 * S(t), 0, 0.1], [-0.28, 0, 0]);
      arm(o, 'R', [-2.1, 0, 0.5], [-1.5, 0, -0.3]);
      return o;
    },
  ],
  FluteWalk: [
    1.15,
    (t) => {
      const o = gang(t);
      o.chest = [0.02, -0.04 * S(t), 0];
      o.head = [0.12, 0.03 * S(t), 0];
      arm(o, 'L', [-0.85, 0, 0.12], [-1.5, 0, -0.62], [0.08 * S(t, 2), 0, 0]);
      arm(o, 'R', [-0.62, 0, 0.12], [-1.42, 0, -0.6], [0.08 * S(t, 2, 0.4), 0, 0]);
      return o;
    },
  ],
  // Vor und zurück, ohne Druck und ohne abzusetzen (Chullin 1:1; 2:3)
  Slaughter: [
    5,
    (t) =>
      verlauf(
        [
          [0, schnitt(0.02)],
          [0.3, schnitt(-0.02)],
          [0.46, schnitt(0.17, 0.01)],
          [0.62, schnitt(-0.13, 0.03)],
          [0.78, schnitt(0.12, 0.045)],
          [1, schnitt(-0.02)],
        ],
        t,
      ),
    20,
  ],
  // Empfangen: Das Gefäß wird unter den Hals gehalten.
  Receive: [4, (t) => gebueckt(haendeAm([0, 0.17 + 0.006 * S(t), 0.52], 0.1), 0.12), 8],
  // Sie halten Vorder- und Hinterfuß zusammen.
  Hold: [
    4,
    (t) =>
      gebueckt(
        {
          L: griffAn(0.12, 0.3 + 0.006 * S(t), 0.5, [-0.85, 0, 0.25]),
          R: griffAn(-0.12, 0.3 + 0.006 * S(t), 0.5, [-0.85, 0, -0.25]),
        },
        0.05,
      ),
    8,
  ],
  // Auf der Leiter, den Krug in der Rechten vor der Brust, die Linke an den Sprossen. In einem Durchgang geht es zwei Sprossen
  // hinauf, das sind 74 Zentimeter; Fuß und Hand an der Sprosse bleiben dabei stehen, während der Leib steigt.
  Klettern: [
    2.4,
    (t) => {
      const HUB = 0.74,
        an = (versatz, fest) => {
          const u = (t + versatz) % 1;
          return u < fest ? (0.5 - u / fest) * HUB * fest : (stufe(0, 1, (u - fest) / (1 - fest)) - 0.5) * HUB * fest;
        },
        fuss = (s, x, versatz) => {
          const u = (t + versatz) % 1,
            y0 = PROBE.b['foot' + s].welt[1];
          return V(x, y0 + 0.24 + an(versatz, 0.62), 0.24 - (u > 0.62 ? 0.1 * sin(((u - 0.62) / 0.38) * PI) : 0));
        },
        zug = (t * 1) % 1;
      const o = haltung({
        _fuesse: 0.35,
        _fuss: { L: fuss('L', 0.1, 0), R: fuss('R', -0.1, 0.5) },
        spine: [0.06, 0.03 * S(t)],
        chest: [0.04, 0.05],
        head: [-0.22, 0, 0],
        _hand: {
          L: griffAn(0.17, 1.5 + an(0.45, 0.72), zug > 0.27 && zug < 0.55 ? 0.33 : 0.37, [-1.5, 0, -0.05]),
          R: haendeAm([-0.07, 1.1, 0.3], 0, 0.15).R,
        },
      });
      return { ...o, _fuesse: undefined };
    },
    24,
  ],
  // Zerika: aus dem Gefäß, schräg nach oben gegen die Ecke
  Throw: [
    2.6,
    (t) =>
      verlauf(
        [
          [0, RUHIG],
          [0.3, traegt([-0.1, 0.86, 0.3], -0.25, { beugt: 0.22, wende: -0.3 })],
          [0.46, traegt([0.02, 1.14, 0.56], 1.15, { beugt: 0.2, wende: 0.08, kopf: 0.02 })],
          [0.6, traegt([0.05, 1.22, 0.55], 1.3, { beugt: 0.14, wende: 0.14, kopf: 0 })],
          [1, RUHIG],
        ],
        t,
      ),
    26,
  ],
  // Tenufa: die Hände darunter, hin und her, hinauf und hinab (Menachot 5:6; 62a)
  Tenufa: [
    8,
    (t) =>
      verlauf(
        [
          [0, RUHIG],
          [0.1, traegt([0, 1.12, 0.36], 0)],
          [0.23, traegt([0, 1.14, 0.62], 0, { beugt: 0.14 })],
          [0.36, traegt([0, 1.12, 0.32], 0)],
          [0.48, traegt([0, 1.12, 0.36], 0)],
          [0.63, traegt([0, 1.5, 0.4], 0, { kopf: -0.12 })],
          [0.8, traegt([0, 0.96, 0.4], 0, { beugt: 0.06, kopf: 0.16 })],
          [1, RUHIG],
        ],
        t,
      ),
    32,
  ],
  // Chatat: Der Zeigefinger der Rechten taucht ein, streicht das Blut am Horn hinab und wird am Rand abgewischt; das Gefäß
  // ruht in der Linken (Rambam, Maase HaKorbanot 5:7–8).
  Smear: [
    7,
    (t) => {
      const links = haendeAm([0.1, 1.12, 0.36]).L,
        rechts = (x, y, z, lage, kopf) =>
          haltung({
            _fuesse: 0.08,
            head: [kopf, 0, 0],
            _hand: { L: links, R: { ort: V(x, y, z), lage: dreh(...lage), pol: V(-0.8, -0.8, -0.3) } },
          }),
        ein = rechts(-0.02, 1.3, 0.33, [-0.35, 0, 0.5], 0.24);
      return verlauf(
        [
          [0, rechts(-0.14, 1.32, 0.3, [-0.6, 0, 0.4], 0.12)],
          [0.16, ein],
          [0.22, ein],
          [0.4, rechts(-0.05, 1.86, 0.4, [-2.4, 0, 0.05], -0.3)],
          [0.66, rechts(-0.05, 1.64, 0.43, [-2.2, 0, 0.05], -0.14)],
          [0.82, rechts(0.0, 1.31, 0.34, [-0.45, 0, 0.5], 0.22)],
          [1, rechts(-0.14, 1.32, 0.3, [-0.6, 0, 0.4], 0.12)],
        ],
        t,
      );
    },
    30,
  ],
  // Eine Haza’a im Haus: Der Zeigefinger taucht für jede neu ein und sprengt nach vorn, »wie einer, der peitscht«; das
  // Becken ruht in der Linken (Joma 5:3–4).
  Sprengen: [2.4, (t) => mitFinger([[0, [-0.14, 1.32, 0.3], [-0.6, 0, 0.4], 0.12], [0.24, [-0.02, 1.3, 0.33], [-0.35, 0, 0.5], 0.24], [0.36, [-0.02, 1.3, 0.33], [-0.35, 0, 0.5], 0.24], [0.5, [-0.16, 1.5, 0.3], [-2.2, 0, 0.1], 0.02], [0.62, [-0.12, 1.36, 0.56], [-1.35, 0, 0.05], 0.06], [0.76, [-0.12, 1.3, 0.54], [-1.15, 0, 0.05], 0.1], [1, [-0.14, 1.32, 0.3], [-0.6, 0, 0.4], 0.12]], t), 24], // prettier-ignore
  // An einem Horn des goldenen Altars, zwei Ellen über dem Boden: von unten nach oben (Joma 5:5)
  HornInnen: [5, (t) => mitFinger([[0, [-0.14, 1.32, 0.3], [-0.6, 0, 0.4], 0.12], [0.16, [-0.02, 1.3, 0.33], [-0.35, 0, 0.5], 0.24], [0.24, [-0.02, 1.3, 0.33], [-0.35, 0, 0.5], 0.24], [0.44, [-0.12, 0.9, 0.5], [-1.1, 0, 0.05], 0.34], [0.68, [-0.12, 1.06, 0.5], [-1.3, 0, 0.05], 0.3], [0.84, [0, 1.31, 0.34], [-0.45, 0, 0.5], 0.22], [1, [-0.14, 1.32, 0.3], [-0.6, 0, 0.4], 0.12]], t), 30], // prettier-ignore
  // Im Mörser stoßen (Keritot 6b): beide Hände am langen Stößel, langsam hinauf, kräftig hinab
  Stossen: [
    1.6,
    (t) =>
      verlauf(
        [
          [0, stoss(0.98)],
          [0.12, stoss(0.99)],
          [0.6, stoss(1.32)],
          [0.68, stoss(1.32)],
          [0.86, stoss(0.97)],
          [1, stoss(0.98)],
        ],
        t,
      ),
    20,
  ],
  // Ein Griff Gerste und ein Schnitt (Menachot 10:3)
  Ernten: [
    3.2,
    (t) =>
      verlauf(
        [
          [0, halme([0.2, 0.52, 0.5], [-0.3, 0.42, 0.34])],
          [0.22, halme([0.1, 0.44, 0.58], [-0.26, 0.3, 0.46])],
          [0.42, halme([0.09, 0.44, 0.56], [0.05, 0.27, 0.56], 0.03)],
          [0.56, halme([0.1, 0.45, 0.54], [0.02, 0.29, 0.44], 0.02)],
          [0.8, halme([0.3, 0.62, 0.46], [-0.26, 0.46, 0.32], -0.12)],
          [1, halme([0.2, 0.52, 0.5], [-0.3, 0.42, 0.34])],
        ],
        t,
      ),
    26,
  ],
  // Die frische Gerste schlägt man mit Rohren und Stängeln, damit das Korn nicht zerdrückt wird (Menachot 10:4)
  Schlagen: [
    1.7,
    (t) =>
      verlauf(
        [
          [0, schlag(0.86, 0.52, 0, 0.5)],
          [0.5, schlag(1.34, 0.36, 0.95, 0.16)],
          [0.62, schlag(1.34, 0.36, 0.95, 0.16)],
          [0.84, schlag(0.84, 0.54, -0.04, 0.52)],
          [1, schlag(0.86, 0.52, 0, 0.5)],
        ],
        t,
      ),
    20,
  ],
  // Ausgießen: das übrige Blut auf den Jesod, der Wein an der Ecke
  Pour: [
    5,
    (t) =>
      verlauf(
        [
          [0, RUHIG],
          [0.24, traegt([0, 0.86, 0.5], 0.7, { beugt: 0.4 })],
          [0.42, traegt([0, 0.82, 0.52], 1.75, { beugt: 0.45 })],
          [0.74, traegt([0, 0.82, 0.52], 2.0, { beugt: 0.45 })],
          [1, RUHIG],
        ],
        t,
      ),
    26,
  ],
};
function setzePose(sk, pose) {
  for (const k of sk.liste) {
    const r = pose[k.name];
    if (pose._q) k.quaternion.copy(pose._q[k.name]);
    else k.rotation.set(...(r ? [r[0] || 0, r[1] || 0, r[2] || 0] : [0, 0, 0]));
  }
  const h = sk.b.root.welt;
  sk.b.root.position.set(h[0], h[1] + (pose._hoehe || 0), h[2] + (pose._vor || 0));
  sk.liste[0].updateMatrixWorld(true);
}
function clips(sk, def, auswahl) {
  return Object.entries(def)
    .filter(([n]) => !auswahl || auswahl.includes(n))
    .map(([name, [dauer, f, schritte]]) => {
      const n = schritte ?? (name === 'Prostrate' ? 24 : 16),
        anteile = Array.isArray(n) ? n : Array.from({ length: n + 1 }, (_, i) => i / n),
        zeiten = anteile.map((t) => t * dauer),
        dreh = {},
        ort = [];
      for (const t of anteile) {
        setzePose(sk, f(t));
        // Bei diesen Griffen kann die Linke zwischen den Haltungen vom starren Gefäß abheben.
        // Nur den linken Griff an den bereits animierten rechten anlegen, mit dem bisherigen Ellbogenpol.
        if (['Tenufa', 'Throw', 'Pour'].includes(name) && t > 0 && t < 1) {
          const locker = sk.b.handL.quaternion.clone(),
            links = sk.b.handR.matrixWorld.clone().multiply(anGefaess.R.clone().invert()).multiply(anGefaess.L);
          greife(
            sk,
            ['upperArmL', 'foreArmL', 'handL'],
            V().setFromMatrixPosition(links),
            V(0.8, -1, -0.35),
            -1,
            new THREE.Quaternion().setFromRotationMatrix(links),
          );
          // Beim schnellen Kippen etwas Spiel im Handgelenk lassen.
          if (name === 'Throw') sk.b.handL.quaternion.slerp(locker, 0.22);
        }
        for (const k of sk.liste) (dreh[k.name] ||= []).push(...k.quaternion.toArray());
        ort.push(...sk.b.root.position.toArray());
      }
      const spuren = Object.entries(dreh)
        .filter(([k, w]) => name === 'Idle' || w.some((x, i) => abs(x - (i % 4 === 3 ? 1 : 0)) > 1e-5))
        .map(([k, w]) => new THREE.QuaternionKeyframeTrack(k + '.quaternion', zeiten, w));
      spuren.push(new THREE.VectorKeyframeTrack('root.position', zeiten, ort));
      return new THREE.AnimationClip(name, dauer, spuren);
    });
}

// ---------- Mensch ----------
/** Hände, Unterarme, Füße, Beine; das Knie nur, wo der Rock es freilässt, sonst träte es im Sitzen durch den Stoff */
function haende(b, knie = false) {
  for (const s of ['L', 'R']) {
    const x = s === 'L' ? 1 : -1,
      H = fest('hand' + s);
    b.kugel('haut', [0.234 * x, 0.835, 0.012], [0.018, 0.05, 0.034], H, 'haut', 10, 7);
    if (b.detail === 1)
      for (let f = 0; f < 4; f++) {
        const z = 0.037 - f * 0.0169,
          l = [0.07, 0.078, 0.073, 0.058][f];
        b.rohr(
          'haut',
          [
            [0.236 * x, 0.807, z],
            [0.24 * x, 0.8 - l * 0.35, z + 0.001],
            [(0.235 - f * 0.0018) * x, 0.8 - l * 0.76, z + 0.002],
            [(0.228 - f * 0.003) * x, 0.8 - l, z + 0.004],
          ],
          [0.0091, 0.0086, 0.0078, 0.0081, 0.0075, 0.0069, 0.0044],
          H,
          (p, u, v) => (v > 0.72 && p[0] * x > 0.234 - f * 0.002 ? '#fff1e9' : v < 0.2 ? '#dfc7ba' : 'haut'),
          6,
          6,
          { bezug: [0, 0, 1] },
        );
      }
    else b.kugel('haut', [0.236 * x, 0.765, 0.012], [0.012, 0.045, 0.03], H, 'haut', 8, 5);
    b.rohr(
      'haut',
      [
        [0.226 * x, 0.85, 0.036],
        [0.215 * x, 0.815, 0.058],
        [0.213 * x, 0.785, 0.062],
      ],
      [0.014, 0.0105, 0.0085],
      H,
      'haut',
      6,
      3,
    );
    b.ringe(
      'haut',
      [
        [0.795, 0.011, 0.034, 0.012, 0.2365 * x],
        [0.825, 0.0165, 0.035, 0.012, 0.235 * x],
        [0.855, 0.021, 0.0285, 0.012, 0.233 * x],
        [0.92, 0.027, 0.03, 0.008, 0.23 * x],
        [1.05, 0.038, 0.041, 0, 0.221 * x],
        [1.16, 0.04, 0.044, -0.004, 0.213 * x],
      ],
      10,
      armGewicht(s),
      'haut',
    );
    // Beine und Füße
    b.ringe(
      'haut',
      [
        [0.07, 0.036, 0.042, -0.012, 0.098 * x],
        [0.12, 0.034, 0.038, -0.01, 0.097 * x],
        [0.33, 0.052, 0.056, -0.006, 0.096 * x],
        [0.5, 0.05, 0.053, 0.004, 0.095 * x],
        [0.72, 0.066, 0.07, 0, 0.092 * x],
      ].filter(([y]) => knie || y < 0.4),
      10,
      (p) => [
        ['foot' + s, stufe(0.13, 0.07, p[1])],
        ['shin' + s, (1 - stufe(0.13, 0.07, p[1])) * (1 - stufe(0.44, 0.56, p[1]))],
        ['thigh' + s, stufe(0.44, 0.56, p[1])],
      ],
      'haut',
    );
    // Fuß: Ferse, Spann, Ballen; vorn die fünf Zehen
    b.flaeche(
      'haut',
      (u, v) => {
        const a = -u * 2 * PI,
          F = [
            [-0.064, 0.002, 0.002, 0.03],
            [-0.058, 0.026, 0.028, 0.03],
            [-0.03, 0.034, 0.05, 0.046],
            [0.0, 0.034, 0.055, 0.054],
            [0.04, 0.036, 0.042, 0.042],
            [0.08, 0.042, 0.03, 0.03],
            [0.115, 0.046, 0.021, 0.021],
            [0.135, 0.044, 0.016, 0.017],
            [0.142, 0.03, 0.006, 0.012],
          ],
          t = v * (F.length - 1),
          i = min(F.length - 2, Math.floor(t)),
          q = F[i].map((w, k) => w + (F[i + 1][k] - w) * (t - i));
        // Die innere Fußkante hebt sich zwischen Ferse und Ballen.
        const innen = max(0, -x * cos(a)),
          bruecke = exp(-(((q[0] - 0.037) / 0.045) ** 2));
        return [
          0.1 * x + cos(a) * q[1] * (1 - 0.14 * innen * bruecke) + 0.004 * x * stufe(0.03, 0.13, q[0]),
          max(0.002, q[3] + sin(a) * q[2]) + 0.011 * innen * bruecke,
          q[0],
        ];
      },
      14,
      16,
      fest('foot' + s),
      (p) => (p[1] < 0.013 ? '#dec1ae' : p[2] > 0.115 ? '#efd5c7' : 'haut'),
      { umkehr: true },
    );
    if (b.detail === 1)
      for (let i = 0; i < 5; i++)
        b.kugel(
          'haut',
          [(0.1 + 0.004 - 0.034 + i * 0.0172 + (i ? 0.004 : 0)) * x, 0.0125 - i * 0.0007, 0.148 - i * i * 0.0015],
          [i ? 0.0088 : 0.013, i ? 0.0095 : 0.0125, i ? 0.019 : 0.024],
          fest('foot' + s),
          (p) => (p[2] > 0.151 - i * i * 0.0015 && p[1] > 0.015 ? '#fff8ef' : p[1] < 0.009 ? '#dfbca8' : '#f6ded4'),
          7,
          6,
        );
    b.quader('prop_sandalen', [0.1 * x, 0.004, 0.045], [0.088, 0.016, 0.24], fest('foot' + s), 'leder');
    b.rohr(
      'prop_sandalen',
      [
        [0.054 * x, 0.02, 0.05],
        [0.1 * x, 0.082, 0.045],
        [0.146 * x, 0.02, 0.05],
      ],
      [0.007],
      fest('foot' + s),
      'leder',
      5,
      8,
    );
  }
}
/** Gegenstände: im Endzustand der genannten Bewegung modelliert und an die Hand gebunden. */
/** Drehkörper um die Hochachse: Halbmesser von unten nach oben, Höhe, Beginn */
const drehkoerper =
  (r, hoehe, ab = 0) =>
  (u, v) => {
    const a = -u * 2 * PI,
      i = min(r.length - 2, Math.floor(v * (r.length - 1))),
      t = v * (r.length - 1) - i,
      w = r[i] * (1 - t) + r[i + 1] * t;
    return [cos(a) * w, ab + v * hoehe, sin(a) * w];
  };
/** Eine Keule, schräg nach vorn gehalten */
function keule(o, x, k = 1) {
  o.kugel('p', [x, 0.05, -0.03], [0.068 * k, 0.06 * k, 0.1 * k], 0, '#a8584c', 14, 9);
  o.kugel('p', [x, 0.075, -0.05], [0.05 * k, 0.04 * k, 0.07 * k], 0, '#e8d5b4', 10, 6);
  o.rohr('p', [[x, 0.05, 0.04 * k], [x, 0.06, 0.14 * k], [x, 0.055, 0.24 * k]], [0.036 * k, 0.022 * k, 0.017 * k], 0, '#d9c2a6', 9, 5); // prettier-ignore
}
function gegenstaende(b, sk, liste) {
  // Lokale Sitzhöhe und Tiefe der Gefäße im bestehenden Griff. Das Blut folgt beiden Schalenformen.
  const sitz = (hoch, vor) => [GEFAESS[0], GEFAESS[1] + hoch, GEFAESS[2] + vor],
    blutschale = sitz(0.035, 0.111);
  const G = {
    kinor: [
      'PlayInstrument',
      'handL',
      (o) => {
        o.rohr(
          'p',
          [
            [-0.13, 0.1, 0],
            [-0.15, 0.25, 0],
            [-0.115, 0.4, 0],
          ],
          [0.011, 0.012, 0.01],
          0,
          'holz',
        );
        o.rohr(
          'p',
          [
            [0.13, 0.1, 0],
            [0.15, 0.25, 0],
            [0.115, 0.4, 0],
          ],
          [0.011, 0.012, 0.01],
          0,
          'holz',
        );
        o.rohr(
          'p',
          [
            [-0.16, 0.395, 0],
            [0.16, 0.395, 0],
          ],
          [0.011],
          0,
          '#6d4526',
          8,
          1,
        );
        o.kugel('p', [0, 0.06, 0], [0.155, 0.075, 0.034], 0, '#9a6535', 18, 9);
        for (let i = 0; i < 10; i++)
          o.rohr(
            'p',
            [
              [(i - 4.5) * 0.014, 0.07, 0.034],
              [(i - 4.5) * 0.02, 0.395, 0.006],
            ],
            [0.0011],
            0,
            '#eadfbe',
            4,
            1,
          );
      },
      [0.02, 1.07, 0.27],
      [0.1, 0.35, -0.12],
    ],
    nevel: [
      'PlayInstrument',
      'handL',
      (o) => {
        o.rohr(
          'p',
          [
            [-0.08, -0.12, 0],
            [-0.17, 0.25, 0],
            [-0.13, 0.6, 0],
          ],
          [0.035, 0.045, 0.014],
          0,
          '#8f5c30',
          9,
          10,
        );
        o.rohr(
          'p',
          [
            [-0.13, 0.6, 0],
            [0.05, 0.56, 0],
            [0.19, 0.42, 0],
          ],
          [0.014, 0.013, 0.011],
          0,
          '#7b4d28',
          8,
          8,
        );
        o.rohr(
          'p',
          [
            [-0.08, -0.12, 0],
            [0.06, -0.1, 0],
          ],
          [0.02, 0.01],
          0,
          '#7b4d28',
          8,
          1,
        );
        for (let i = 0; i < 12; i++) {
          const u = (i + 0.6) / 12.4;
          o.rohr(
            'p',
            [
              [-0.145 + 0.07 * (1 - u) ** 2 + 0.01, -0.06 + u * 0.55, 0],
              [0.18 - u * 0.27, 0.43 + u * 0.15 - 0.02 * u * u, 0],
            ],
            [0.0011],
            0,
            '#efe5c8',
            4,
            1,
          );
        }
      },
      [0.1, 0.93, 0.28],
      [0.05, 0.55, 0],
    ],
    chalil: [
      'PlayFlute',
      'handR',
      (o) => {
        o.rohr(
          'p',
          [
            [0, 0, 0],
            [0, 0, 0.42],
          ],
          [0.008, 0.011],
          0,
          '#caa56a',
          9,
          1,
        );
        o.rohr(
          'p',
          [
            [0, 0, 0.4],
            [0, 0, 0.44],
          ],
          [0.011, 0.018],
          0,
          '#a9804a',
          9,
          1,
        );
      },
      [0, 1.565, 0.115],
      [0.75, 0, 0],
    ],
    chazozra: [
      'Trumpet',
      'handL',
      (o) => {
        o.rohr(
          'm',
          [
            [0, 0, 0],
            [0, 0, 0.62],
          ],
          [0.007, 0.012],
          0,
          'silber',
          10,
          1,
        );
        o.rohr(
          'm',
          [
            [0, 0, 0.62],
            [0, 0, 0.68],
            [0, 0, 0.72],
          ],
          [0.012, 0.028, 0.058],
          0,
          'silber',
          14,
          5,
        );
      },
      [0, 1.6, 0.125],
      [-0.16, 0, 0],
    ],
    schofar: [
      'Trumpet',
      'handL',
      (o) => {
        o.rohr(
          'p',
          [
            [0, 0, 0],
            [0, 0.0, 0.2],
            [0, 0.06, 0.36],
            [0, 0.2, 0.46],
          ],
          [0.009, 0.016, 0.026, 0.042],
          0,
          '#b89a6c',
          10,
          12,
        );
        // Mit Gold belegt, aber nicht dort, wo der Mund anliegt (Rosch HaSchana 27a)
        o.rohr('g', [[0, 0, 0.045], [0, 0, 0.085]], [0.0135, 0.0145], 0, 'gold', 12, 1); // prettier-ignore
      },
      [0, 1.595, 0.12],
      [0.05, 0, 0],
    ],
    zelazal: [
      'PlayCymbals',
      'beide',
      (o, s) => {
        o.flaeche(
          'b',
          (u, v) => {
            const a = -u * 2 * PI,
              r = 0.105 * v;
            return [s * (0.004 + 0.022 * exp(-((v / 0.3) ** 2))), cos(a) * r, sin(a) * r];
          },
          22,
          5,
          fest(0),
          'bronze',
          { umkehr: s > 0 },
        );
      },
    ],
    gefaess: [
      'CarryIdle',
      'handR',
      (o) => {
        o.flaeche('g', drehkoerper([0.03, 0.084, 0.122, 0.14, 0.153], 0.13), 20, 4, fest(0), 'gold');
      },
      sitz(0.025, 0.111),
      [0, 0, 0],
    ],
    // Misrak: Das Blut wird darin empfangen, getragen und gesprengt. Unten rund, damit ihn niemand abstellt und das Blut
    // nicht gerinnt (so von den Gefäßen an Pessach, Pesachim 5:5).
    misrak: [
      'CarryIdle',
      'handR',
      (o) => {
        o.flaeche('m', drehkoerper([0, 0.065, 0.104, 0.128, 0.144, 0.151], 0.12), 20, 5, fest(0), 'silber');
        o.flaeche('m', drehkoerper([0.15, 0.135, 0.114, 0.068, 0], -0.105, 0.12), 20, 4, fest(0), 'silber');
      },
      blutschale,
      [0, 0, 0],
    ],
    // Bazich für Pessach: unten spitz, »sie hatten keine Böden« (Pesachim 5:5); eine Reihe silbern, eine golden
    ...Object.fromEntries(
      ['silber', 'gold'].map((stoff) => [
        'basich_' + stoff,
        [
          'CarryIdle',
          'handR',
          (o) => {
            o.flaeche(stoff[0] === 'g' ? 'g' : 'm', drehkoerper([0, 0.052, 0.096, 0.122, 0.141, 0.151], 0.15, -0.03), 20, 5, fest(0), stoff); // prettier-ignore
            o.flaeche(stoff[0] === 'g' ? 'g' : 'm', drehkoerper([0.15, 0.133, 0.108, 0.06, 0], -0.132, 0.12), 20, 4, fest(0), stoff); // prettier-ignore
          },
          blutschale,
          [0, 0, 0],
        ],
      ]),
    ),
    // Was darin ist; eigener Gegenstand, damit es nach dem Ausgießen fehlt
    blut: [
      'CarryIdle',
      'handR',
      (o) => o.kugel('p', [0, 0.066, 0], [0.119, 0.012, 0.119], 0, '#7d1114', 16, 5),
      blutschale,
      [0, 0, 0],
    ],
    // Beim Chatat hält ihn die Linke, die Rechte taucht den Finger ein.
    misrak_links: [
      'Smear',
      'handL',
      (o) => {
        o.flaeche('m', drehkoerper([0.012, 0.06, 0.098, 0.122, 0.134, 0.13], 0.12), 24, 10, fest(0), 'silber');
        o.flaeche('m', drehkoerper([0.12, 0.112, 0.088, 0.05, 0.008], -0.1, 0.118), 24, 8, fest(0), 'silber');
        o.kugel('p', [0, 0.066, 0], [0.108, 0.012, 0.108], 0, '#7d1114', 20, 5);
      },
      [0.1, 1.12, 0.36],
      [0, 0, 0],
    ],
    // Stößel für den kupfernen Mörser (Arachin 10b)
    stoessel: [
      'Stossen',
      'handR',
      (o) => {
        o.rohr('p', [[0, 0.52, 0], [0, -0.42, 0]], [0.02, 0.022], 0, 'holz', 10, 1); // prettier-ignore
        o.rohr('b', [[0, -0.4, 0], [0, -0.58, 0]], [0.03, 0.046], 0, 'bronze', 12, 1); // prettier-ignore
        o.kugel('b', [0, -0.58, 0], [0.046, 0.03, 0.046], 0, 'bronze', 12, 6);
      },
      [0, 0.98, 0.47],
      [0, 0, 0],
    ],
    // Für den Omer: Sichel (Menachot 10:1; 10:3) und Rohr (10:4)
    sichel: [
      'Ernten',
      'handR',
      (o) => {
        o.rohr('p', [[-0.1, 0, 0], [0.04, 0, 0]], [0.015, 0.013], 0, 'holz', 9, 1); // prettier-ignore
        const bogen = Array.from({ length: 9 }, (_, i) => {
          const w = -0.5 + (i / 8) * 2.5;
          return [0.04 + 0.16 * (sin(w) + sin(0.5)), 0, 0.16 * (cos(0.5) - cos(w))];
        });
        o.rohr('m', bogen, [0.012, 0.018, 0.02, 0.02, 0.018, 0.015, 0.011, 0.007, 0.003], 0, 'silber', 7, 1);
      },
      'hand',
    ],
    rohr: [
      'Schlagen',
      'handR',
      (o) => {
        o.rohr('p', [[0, 0, -0.16], [0, 0.01, 0.4], [0, 0, 0.98]], [0.013, 0.011, 0.007], 0, '#b9a064', 8, 1); // prettier-ignore
        for (const z of [0.12, 0.38, 0.62, 0.82])
          o.kugel('p', [0, 0.006, z], [0.015, 0.015, 0.008], 0, '#9c8448', 8, 4);
      },
      [-0.14, 0.86, 0.52],
      [0.3, 0, 0],
    ],
    messer: [
      'Slaughter',
      'handR',
      (o) => {
        o.quader('m', [0.15, 0, 0], [0.26, 0.036, 0.005], 0, 'silber');
        o.rohr(
          'p',
          [
            [-0.09, 0, 0],
            [0.03, 0, 0],
          ],
          [0.014, 0.012],
          0,
          'holz',
          8,
          1,
        );
      },
      'hand',
    ],
    // Die Glieder, je nach dem Dienst, der jedem zugefallen ist (Joma 2:3; Tamid 4:3)
    glied_kopf: [
      'CarryIdle',
      'handR',
      (o) => {
        o.kugel('p', [-0.13, 0.05, 0.02], [0.062, 0.066, 0.1], 0, '#e2d6c2', 14, 9); // Kopf, die Nase nach vorn
        o.kugel('p', [-0.13, 0.03, 0.11], [0.036, 0.036, 0.055], 0, '#d8c9b4', 12, 8);
        for (const x of [-1, 1])
          o.kugel('p', [-0.13 + x * 0.075, 0.07, -0.02], [0.034, 0.012, 0.02], 0, '#cfc0aa', 8, 5);
        o.kugel('p', [-0.13, 0.115, 0.0], [0.06, 0.018, 0.075], 0, '#efe3c4', 12, 6); // das Fett auf dem Schnitt (Tamid 4:2)
        keule(o, 0.12);
      },
      GEFAESS,
      [0, 0, 0],
    ],
    glied_beine: [
      'CarryIdle',
      'handR',
      (o) => {
        for (const x of [-0.12, 0.12]) keule(o, x, 0.8);
      },
      GEFAESS,
      [0, 0, 0],
    ],
    glied_huefte: [
      'CarryIdle',
      'handR',
      (o) => {
        o.kugel('p', [-0.12, 0.03, 0.02], [0.075, 0.055, 0.1], 0, '#ecdcbb', 12, 8); // Oketz mit dem Fettschwanz
        o.kugel('p', [-0.12, 0.05, 0.13], [0.05, 0.035, 0.06], 0, '#f0e4c8', 10, 7);
        keule(o, 0.12);
      },
      GEFAESS,
      [0, 0, 0],
    ],
    glied_brust: [
      'CarryIdle',
      'handR',
      (o) => {
        o.kugel('p', [0, 0.04, 0.03], [0.1, 0.05, 0.13], 0, '#b0655a', 14, 8);
        o.kugel('p', [0, 0.062, 0.06], [0.07, 0.036, 0.08], 0, '#ecdcbb', 12, 6);
        o.rohr(
          'p',
          [
            [-0.12, 0.05, -0.02],
            [-0.2, 0.06, 0.03],
          ],
          [0.035, 0.03],
          0,
          '#a8584c',
          9,
          2,
        );
      },
      GEFAESS,
      [0, 0, 0],
    ],
    glied_seiten: [
      'CarryIdle',
      'handR',
      (o) => {
        for (const x of [-1, 1]) {
          o.kugel('p', [x * 0.12, 0.04, 0.03], [0.1, 0.028, 0.15], 0, '#a8584c', 14, 7);
          for (let i = 0; i < 5; i++)
            o.rohr(
              'p',
              [
                [x * 0.05, 0.066, -0.07 + i * 0.05],
                [x * 0.19, 0.06, -0.06 + i * 0.05],
              ],
              [0.008],
              0,
              '#eadfca',
              6,
              2,
            );
        }
      },
      GEFAESS,
      [0, 0, 0],
    ],
    // Die Innereien im Basach, die Unterschenkel obenauf (Tamid 4:3)
    basach: [
      'CarryIdle',
      'handR',
      (o) => {
        o.flaeche('g', drehkoerper([0.09, 0.15, 0.185, 0.2], 0.09), 24, 7, fest(0), 'gold');
        for (let i = 0; i < 9; i++)
          o.kugel(
            'p',
            [cos(i * 2.4) * 0.1 * sqrt(i / 9), 0.07 + (i % 3) * 0.008, sin(i * 2.4) * 0.1 * sqrt(i / 9)],
            [0.05, 0.03, 0.05],
            0,
            ['#c9a08c', '#d8b7a2', '#b98474'][i % 3],
            9,
            6,
          );
        for (const x of [-0.06, 0, 0.06])
          o.rohr(
            'p',
            [
              [x, 0.115, -0.11],
              [x * 1.2, 0.115, 0.11],
            ],
            [0.017, 0.013],
            0,
            '#e2d6c2',
            7,
            2,
          );
      },
      sitz(0.011, 0.02),
      [0, 0, 0],
    ],
    solet: [
      'CarryIdle',
      'handR',
      (o) => {
        o.flaeche('g', drehkoerper([0, 0.088, 0.116, 0.129, 0.139, 0.144, 0.153], 0.09), 24, 6, fest(0), 'gold');
        o.kugel('p', [0, 0.074, 0], [0.137, 0.042, 0.137], 0, '#f2e6c4', 18, 7);
      },
      sitz(0.065, 0.111),
      [0, 0, 0],
    ],
    // Zwölf Chawitin, von denen morgens und abends je zwölf Hälften dargebracht werden (Menachot 4:5; Rambam, Maase HaKorbanot 13:2–4)
    chawitin: [
      'CarryIdle',
      'handR',
      (o) => {
        o.quader('g', [0, 0.012, 0.04], [0.4, 0.016, 0.26], 0, 'gold');
        for (let i = 0; i < 12; i++)
          o.kugel(
            'p',
            [((i % 4) - 1.5) * 0.092, 0.036, 0.04 + (Math.floor(i / 4) - 1) * 0.08],
            [0.042, 0.018, 0.036],
            0,
            i % 2 ? '#b47a3c' : '#c08a49',
            10,
            6,
          );
      },
      GEFAESS,
      [0, 0, 0],
    ],
    wein: [
      'CarryIdle',
      'handR',
      (o) => {
        o.flaeche('g', drehkoerper([0.05, 0.075, 0.09, 0.082, 0.056, 0.05, 0.062], 0.21), 20, 6, fest(0), 'gold');
        // Zwei seitliche Bügel am schlanken Weingefäß.
        for (const x of [-1, 1])
          o.rohr(
            'g',
            [
              [x * 0.05, 0.15, 0],
              [x * 0.124, 0.158, 0],
              [x * 0.141, 0.123, 0],
              [x * 0.139, 0.073, 0],
              [x * 0.077, 0.049, 0],
            ],
            [0.012, 0.009, 0.012],
            fest(0),
            'gold',
            7,
            12,
            { bezug: [0, 0, 1] },
          );
        o.kugel('p', [0, 0.192, 0], [0.05, 0.008, 0.05], 0, '#5b1230', 14, 4);
      },
      sitz(0.021, 0.118),
      [0, 0, 0],
    ],
    korb: [
      'CarryIdle',
      'handR',
      (o) => {
        o.flaeche(
          'p',
          (u, v) => {
            const a = -u * 2 * PI,
              r = 0.12 + 0.05 * v + 0.005 * sin(a * 16 + Math.floor(v * 8) * PI);
            return [cos(a) * r, v * 0.16, sin(a) * r];
          },
          44,
          9,
          fest(0),
          (p, u, v) => ((Math.floor(v * 9) + Math.floor(u * 22)) % 2 ? '#b98d55' : '#99703d'),
        );
        for (let i = 0; i < 11; i++)
          o.kugel(
            'p',
            [
              cos(i * 2.4) * 0.085 * sqrt(i / 11 + 0.1),
              0.15 + (i % 3) * 0.012,
              sin(i * 2.4) * 0.085 * sqrt(i / 11 + 0.1),
            ],
            [0.034, 0.032, 0.034],
            0,
            ['#7a2d4d', '#a53b30', '#5d7a35', '#c99a3a'][i % 4],
            9,
            6,
          );
      },
      sitz(-0.02, 0.04),
      [0, 0, 0],
    ],
    korb_gold: [
      'CarryIdle',
      'handR',
      (o) => {
        o.flaeche(
          'g',
          (u, v) => {
            const a = -u * 2 * PI,
              r = 0.12 + 0.05 * v + 0.005 * sin(a * 16 + Math.floor(v * 8) * PI);
            return [cos(a) * r, v * 0.16, sin(a) * r];
          },
          44,
          9,
          fest(0),
          'gold',
        );
        for (let i = 0; i < 11; i++)
          o.kugel(
            'p',
            [
              cos(i * 2.4) * 0.085 * sqrt(i / 11 + 0.1),
              0.15 + (i % 3) * 0.012,
              sin(i * 2.4) * 0.085 * sqrt(i / 11 + 0.1),
            ],
            [0.034, 0.032, 0.034],
            0,
            ['#7a2d4d', '#a53b30', '#5d7a35', '#c99a3a'][i % 4],
            9,
            6,
          );
      },
      sitz(-0.02, 0.04),
      [0, 0, 0],
    ],
    korb_schulter: [
      'CarryShoulder',
      'handR',
      (o) => {
        o.flaeche(
          'p',
          (u, v) => {
            const a = -u * 2 * PI,
              r = 0.11 + 0.05 * v;
            return [cos(a) * r, v * 0.16, sin(a) * r];
          },
          30,
          7,
          fest(0),
          (p, u, v) => ((Math.floor(v * 9) + Math.floor(u * 22)) % 2 ? '#b98d55' : '#99703d'),
        );
        for (let i = 0; i < 11; i++)
          o.kugel(
            'p',
            [
              cos(i * 2.4) * 0.085 * sqrt(i / 11 + 0.1),
              0.15 + (i % 3) * 0.012,
              sin(i * 2.4) * 0.085 * sqrt(i / 11 + 0.1),
            ],
            [0.034, 0.032, 0.034],
            0,
            ['#7a2d4d', '#a53b30', '#5d7a35', '#c99a3a'][i % 4],
            9,
            6,
          );
      },
      [-0.26, 1.52, 0.02],
      [0, 0, 0],
    ],
    // »Die Reichen bringen ihre Bikkurim in Körben aus Silber und Gold« (Bikkurim 3:8)
    korb_schulter_gold: [
      'CarryShoulder',
      'handR',
      (o) => {
        o.flaeche(
          'g',
          (u, v) => {
            const a = -u * 2 * PI,
              r = 0.11 + 0.05 * v;
            return [cos(a) * r, v * 0.16, sin(a) * r];
          },
          30,
          7,
          fest(0),
          'gold',
        );
        for (let i = 0; i < 11; i++)
          o.kugel(
            'p',
            [
              cos(i * 2.4) * 0.085 * sqrt(i / 11 + 0.1),
              0.15 + (i % 3) * 0.012,
              sin(i * 2.4) * 0.085 * sqrt(i / 11 + 0.1),
            ],
            [0.034, 0.032, 0.034],
            0,
            ['#7a2d4d', '#a53b30', '#5d7a35', '#c99a3a'][i % 4],
            9,
            6,
          );
      },
      [-0.26, 1.52, 0.02],
      [0, 0, 0],
    ],
    holz: [
      'CarryIdle',
      'handR',
      (o) => {
        for (let i = 0; i < 5; i++)
          o.rohr(
            'p',
            [
              [-0.3, 0.035 + Math.floor(i / 3) * 0.055, (i % 3) * 0.058 - 0.058 + (i > 2 ? 0.029 : 0)],
              [0.3, 0.035 + Math.floor(i / 3) * 0.055, (i % 3) * 0.058 - 0.058 + (i > 2 ? 0.029 : 0)],
            ],
            [0.027],
            0,
            i % 2 ? '#8b6a45' : '#a07d53',
            8,
            1,
          );
      },
      [0, 1.06, 0.37],
      [0, 0, 0],
    ],
    machta: [
      'CarryIdle',
      'handR',
      (o) => {
        o.quader('m', [0, 0.02, 0.12], [0.15, 0.015, 0.17], 0, 'silber');
        for (const x of [-1, 1]) o.quader('m', [x * 0.073, 0.045, 0.12], [0.008, 0.05, 0.17], 0, 'silber');
        o.quader('m', [0, 0.045, 0.037], [0.15, 0.05, 0.008], 0, 'silber');
        o.rohr(
          'm',
          [
            [0, 0.03, 0.04],
            [0, 0.03, -0.18],
          ],
          [0.011],
          0,
          'silber',
          8,
          1,
        );
        for (let i = 0; i < 9; i++)
          o.kugel(
            'glut',
            [((i % 3) - 1) * 0.04, 0.04, 0.07 + Math.floor(i / 3) * 0.045],
            [0.022, 0.018, 0.022],
            0,
            i % 2 ? '#ff7a24' : '#d6430f',
            7,
            5,
          );
      },
      [0, 1.08, 0.33],
      [0, 0, 0],
    ],
    // Dieselbe Pfanne ohne Kohlen: auf dem Weg vom und zum Winkel westlich der Rampe (Tamid 1:4)
    machta_leer: [
      'CarryIdle',
      'handR',
      (o) => {
        o.quader('m', [0, 0.02, 0.12], [0.15, 0.015, 0.17], 0, 'silber');
        for (const x of [-1, 1]) o.quader('m', [x * 0.073, 0.045, 0.12], [0.008, 0.05, 0.17], 0, 'silber');
        o.quader('m', [0, 0.045, 0.037], [0.15, 0.05, 0.008], 0, 'silber');
        o.rohr(
          'm',
          [
            [0, 0.03, 0.04],
            [0, 0.03, -0.18],
          ],
          [0.011],
          0,
          'silber',
          8,
          1,
        );
      },
      [0, 1.08, 0.33],
      [0, 0, 0],
    ],
    magrefa: [
      'Stoke',
      'handR',
      (o) => {
        o.rohr(
          'p',
          [
            [0, 0, -0.55],
            [0, 0, 0.75],
          ],
          [0.014],
          0,
          'holz',
          8,
          1,
        );
        o.quader('b', [0, -0.03, 0.86], [0.17, 0.02, 0.24], 0, 'bronze');
      },
      [0.06, 0.95, 0.42],
      [0.42, 0.12, 0],
    ],
    fackel: [
      'CarryIdle',
      'handR',
      (o, _, hoch = 0) => {
        o.rohr(
          'p',
          [
            [0, hoch - 0.25, 0],
            [0, hoch + 0.22, 0],
          ],
          [0.014, 0.022],
          0,
          '#6f4c2b',
          8,
          1,
        );
        o.kugel('glut', [0, hoch + 0.3, 0], [0.035, 0.1, 0.035], 0, '#ffb04a', 10, 8);
      },
      [-0.09, 1.12, 0.33],
      [0.1, 0, 0],
    ],
    kaf: [
      'CarryIdle',
      'handR',
      (o) => {
        o.flaeche(
          'g',
          (u, v) => [
            cos(-u * 2 * PI) * 0.075 * sin(v * PI * 0.5),
            0.05 * (1 - cos(v * PI * 0.5)),
            sin(-u * 2 * PI) * 0.075 * sin(v * PI * 0.5),
          ],
          18,
          6,
          fest(0),
          'gold',
        );
        o.rohr(
          'g',
          [
            [0, 0.045, -0.07],
            [0, 0.05, -0.2],
          ],
          [0.009],
          0,
          'gold',
          7,
          1,
        );
        o.kugel('p', [0, 0.05, 0], [0.055, 0.03, 0.055], 0, '#8a5a35', 12, 6);
      },
      [0, 1.09, 0.38],
      [0, 0, 0],
    ],
    arawa: [
      'CarryIdle',
      'handR',
      (o) => {
        for (let z = 0; z < 4; z++) {
          const w = z * 1.6;
          o.rohr(
            'p',
            [
              [0, -0.15, 0],
              [cos(w) * 0.05, 0.6, sin(w) * 0.05],
              [cos(w) * 0.2, 1.25, sin(w) * 0.2],
            ],
            [0.009, 0.004],
            0,
            '#7d6b45',
            5,
            6,
          );
          for (let i = 0; i < 16; i++) {
            const v = 0.25 + (i / 16) * 0.75,
              x = cos(w) * 0.2 * v * v,
              y = -0.15 + 1.4 * v,
              q = sin(w) * 0.2 * v * v;
            o.kugel(
              'p',
              [x + cos(i * 2.4) * 0.045, y, q + sin(i * 2.4) * 0.045],
              [0.014, 0.06, 0.014],
              0,
              i % 3 ? '#7f9a55' : '#98ad72',
              5,
              4,
            );
          }
        }
      },
      [-0.05, 1.1, 0.34],
      [0.1, 0, 0],
    ],
    // Rechts der Lulaw mit drei Hadassim und zwei Zweigen der Arawa, links der Etrog (Sukka 3:4; Rambam, Lulaw 7:9)
    lulaw: [
      'CarryIdle',
      'handR',
      (o) => {
        o.rohr(
          'p',
          [
            [0, -0.14, 0],
            [0, 0.3, 0],
            [0.008, 0.78, 0],
          ],
          [0.017, 0.014, 0.003],
          0,
          '#8fa14d',
          7,
          8,
        );
        for (const s of [-1, 1])
          for (let i = 0; i < 9; i++)
            o.kugel(
              'p',
              [s * 0.012, 0.08 + i * 0.072, 0],
              [0.009, 0.075, 0.02],
              0,
              i % 2 ? '#9fb05a' : '#7f9345',
              5,
              4,
            );
        const zweig = (x, z, hoch, blatt, farbe, schmal) => {
          o.rohr(
            'p',
            [
              [x * 0.4, -0.12, z],
              [x, hoch * 0.6, z],
              [x * 1.7, hoch, z * 1.4],
            ],
            [0.005, 0.003],
            0,
            '#6b5a36',
            5,
            5,
          );
          for (let i = 0; i < blatt; i++) {
            const v = (i + 1) / blatt,
              w = i * 2.4;
            o.kugel(
              'p',
              [x * (0.5 + 1.2 * v) + cos(w) * 0.02, hoch * v, z * (1 + 0.4 * v) + sin(w) * 0.02],
              schmal ? [0.008, 0.045, 0.008] : [0.015, 0.024, 0.01],
              0,
              farbe[i % 2],
              5,
              4,
            );
          }
        };
        for (const z of [-0.022, 0, 0.022]) zweig(0.034, z, 0.3, 12, ['#3f6b3a', '#527f48'], false);
        for (const z of [-0.014, 0.014]) zweig(-0.034, z, 0.27, 9, ['#8aa45c', '#6f8c48'], true);
      },
      [-0.12, 1.12, 0.34],
      [0.12, 0, 0.1],
    ],
    etrog: [
      'CarryIdle',
      'handL',
      (o) => {
        o.kugel('p', [0, 0.035, 0.03], [0.036, 0.05, 0.036], 0, '#e2c93c', 12, 9);
        o.kugel('p', [0, 0.092, 0.03], [0.008, 0.014, 0.008], 0, '#b09a3a', 6, 5);
      },
      [0.12, 1.12, 0.34],
      [0, 0, 0],
    ],
    brot: [
      'CarryIdle',
      'handR',
      (o) => {
        for (let i = 0; i < 6; i++)
          o.quader('p', [0, 0.03 + i * 0.045, 0], [0.42, 0.036, 0.24], 0, i % 2 ? '#c98f4f' : '#bb8143');
      },
      [0, 1.06, 0.36],
      [0, 0, 0],
    ],
    /** Der Anteil eines Kohen am Lechem HaPanim: ein Stück eines Brotes */
    brotstueck: [
      'CarryIdle',
      'handR',
      (o) => o.quader('p', [0, 0.05, 0], [0.17, 0.045, 0.13], 0.2, '#c98f4f'),
      [0, 1.06, 0.36],
      [0, 0, 0],
    ],
    sudar: [
      'Wave',
      'handR',
      (o) =>
        o.flaeche(
          'p',
          (u, v) => [(u - 0.5) * 0.3 * (0.35 + v * 0.65), 0.02 + v * 0.42, 0.03 * sin(v * 7 + u * 3)],
          8,
          12,
          fest(0),
          '#f4efe4',
          { zu: false },
        ),
      null,
      null,
    ],
    rolle: [
      'CarryIdle',
      'handR',
      (o) => {
        for (const x of [-1, 1]) {
          o.rohr(
            'p',
            [
              [x * 0.1, 0.0, 0],
              [x * 0.1, 0.27, 0],
            ],
            [0.028],
            0,
            '#e9dcbb',
            12,
            1,
          );
          o.rohr(
            'p',
            [
              [x * 0.1, -0.05, 0],
              [x * 0.1, 0.32, 0],
            ],
            [0.009],
            0,
            'holz',
            8,
            1,
          );
        }
        o.flaeche('p', (u, v) => [(u - 0.5) * 0.2, 0.01 + v * 0.25, 0.02], 1, 1, fest(0), '#efe4c6', { zu: false });
      },
      [0, 1.0, 0.36],
      [-0.55, 0, 0],
    ],
    stab: [
      'Point',
      'handR',
      (o) =>
        o.rohr(
          'p',
          [
            [0, -0.2, 0.0],
            [0, -0.05, 0.9],
          ],
          [0.013, 0.01],
          0,
          'holz',
          8,
          1,
        ),
      null,
      null,
    ],
    // Langer Stab des Isch Har HaBajit; steht in StaffIdle senkrecht auf dem Boden. Das Netz heißt prop_stab.
    'stab:wache': [
      'CarryIdle',
      'handR',
      (o) => {
        const unten = -WACHSTAB.griff;
        o.rohr(
          'p',
          [
            [0, unten, 0],
            [0, unten + WACHSTAB.laenge, 0],
          ],
          [0.013, 0.016],
          0,
          'holz',
          8,
          1,
        );
        o.kugel('p', [0, unten + WACHSTAB.laenge, 0], [0.024, 0.026, 0.024], 0, '#6d4526', 10, 7);
      },
      'hand',
    ],
    // Dieselbe Fackel für eine Hand (TorchWalk, TorchIdle); »fackel« selbst liegt zwischen den Händen von Carry.
    fackelhand: ['CarryIdle', 'handR', (o) => G.fackel[2](o, 1, 0.09), 'hand'],
  };
  for (const n of liste) {
    const [clip, hand, bau, ort, dreh] = G[n],
      netzname = 'prop_' + n.split(':')[0];
    setzePose(sk, (CLIPS[clip] ?? DIENSTCLIPS[clip])[1](0));
    for (const [h, s] of hand === 'beide'
      ? [
          ['handL', 1],
          ['handR', -1],
        ]
      : [[hand, 1]]) {
      const o = new Bau({ 0: 0 }, b.detail < 1 ? 0.5 : 1);
      const alt = o.ecke;
      o.ecke = (z, p, no, c, u) => alt.call(o, z, p, no, c, u, [[0, 1]]);
      for (const f of ['rohr', 'kugel', 'quader']) {
        const g = o[f].bind(o);
        o[f] = (...a) => ((a[f === 'rohr' ? 3 : 3] = fest(0)), g(...a));
      }
      bau(o, s);
      const k = sk.b[h],
        ruhe = new THREE.Matrix4().makeTranslation(...k.welt),
        ziel =
          ort === 'hand'
            ? k.matrixWorld
                .clone()
                .multiply(new THREE.Matrix4().makeRotationFromQuaternion(IN_DER_HAND.dreh).setPosition(IN_DER_HAND.ort))
            : ort
              ? new THREE.Matrix4().compose(
                  new THREE.Vector3(...ort),
                  new THREE.Quaternion().setFromEuler(new THREE.Euler(...dreh)),
                  new THREE.Vector3(1, 1, 1),
                )
              : new THREE.Matrix4().makeTranslation(
                  ...new THREE.Vector3(hand === 'beide' ? 0 : 0, -0.09, 0.02).applyMatrix4(k.matrixWorld).toArray(),
                ),
        M = ruhe.multiply(k.matrixWorld.clone().invert()).multiply(ziel),
        N = new THREE.Matrix3().getNormalMatrix(M);
      const ART = {
        p: '',
        g: '~gold',
        m: '~silber',
        b: '~bronze',
        glut: '~glut',
      };
      for (const [t, q] of Object.entries(o.netze)) {
        const z = b.netz(netzname + ART[t]),
          basis = z.p.length / 3;
        for (let i = 0; i < q.p.length; i += 3) {
          z.p.push(...new THREE.Vector3(...q.p.slice(i, i + 3)).applyMatrix4(M).toArray());
          z.n.push(...new THREE.Vector3(...q.n.slice(i, i + 3)).applyMatrix3(N).normalize().toArray());
          z.ji.push(b.knochen[h], 0, 0, 0);
          z.jw.push(1, 0, 0, 0);
        }
        z.c.push(...q.c);
        z.u.push(...q.u);
        z.i.push(...q.i.map((x) => x + basis));
      }
    }
  }
  setzePose(sk, {});
}
const ROLLEN = {
  kohen(b) {
    kopf(b, { bart: 1 });
    haende(b);
    kutte(b, 'gewand', { webart: true });
    aermel(b, 'gewand', {});
    awnet(b, true);
    wickel(b, 'fest', { hoch: 0.128, spitz: 0.5, lagen: 7 });
  },
  kohen_gadol(b) {
    kopf(b, { bart: 1.25 });
    haende(b);
    kutte(b, 'fest', { webart: true, weite: 0.97, st: 0.045 });
    aermel(b, 'fest', {});
    hohepriester(b);
    wickel(b, 'fest', { hoch: 0.086, breit: 1.12, col: '#f7f3ea', kreuz: true, ab: 1.699 });
  },
  kohen_gadol_weiss(b) {
    kopf(b, { bart: 1.25 });
    haende(b);
    kutte(b, 'fest', { col: '#fbf9f3' });
    aermel(b, 'fest', { col: '#fbf9f3' });
    awnet(b, false);
    wickel(b, 'fest', { hoch: 0.1, breit: 1.16, col: '#fbf9f3', kreuz: true });
  },
  levi(b) {
    kopf(b, { bart: 0.9 });
    haende(b);
    kutte(b, 'gewand', {});
    aermel(b, 'gewand', {});
    guertel(b, '#8d7a5c');
    wickel(b, 'fest', { hoch: 0.1, breit: 1.03, col: '#efe8d8' });
  },
  pilger(b) {
    kopf(b, { bart: 1 });
    haende(b);
    kutte(b, 'gewand', { saum: 0.2 });
    aermel(b, 'gewand', { ende: 1.0 });
    guertel(b, '#8a5f3d');
    umhang(b, 'mantel', { col: '#f0e8d6', streifen: '#5b4a3a' });
    wickel(b, 'fest', { hoch: 0.09, breit: 1.02, col: '#e6dcc6' });
  },
  pilgerin(b) {
    kopf(b, { frau: true });
    haende(b);
    kutte(b, 'gewand', { saum: 0.045, weite: 1.05, st: 0.065 });
    aermel(b, 'gewand', { weit: 1.15 });
    untertuch(b, '#e9dfce');
    umhang(b, 'mantel', {
      col: '#efe6d6',
      streifen: '#8a6b7a',
      kopfbedeckt: true,
      lang: 0.5,
      zizit: false,
    });
  },
  arbeiter(b) {
    kopf(b, { bart: 0.7 });
    haende(b, true);
    kutte(b, 'gewand', { saum: 0.42, st: 0.04 });
    aermel(b, 'gewand', { ende: 1.13 });
    guertel(b, '#7a5638');
    wickel(b, 'fest', { hoch: 0.075, breit: 1, col: '#d9ccb2' });
  },
  gelehrter(b) {
    kopf(b, { bart: 1.5 });
    haende(b);
    kutte(b, 'gewand', { saum: 0.1 });
    aermel(b, 'gewand', {});
    umhang(b, 'fest', {
      col: '#f3ecdc',
      streifen: '#33425e',
      kopfbedeckt: true,
      lang: 0.36,
    });
  },
};
/** Wer welche Bewegung des Opferdienstes braucht: Der Eigentümer schwingt mit, der Kohen Gadol sprengt im Haus. */
const DIENST = {
  kohen: ['Slaughter', 'Receive', 'Hold', 'Throw', 'Tenufa', 'Smear', 'Pour', 'Stossen', 'Schlagen', 'Klettern', 'ShoulderIdle'], // prettier-ignore
  // An Jom Kippur schächtet, empfängt und sprengt er selbst (Rambam, Awodat Jom HaKippurim 1:2; 4:1).
  kohen_gadol: ['Slaughter', 'Receive', 'Throw', 'Smear', 'Pour'],
  kohen_gadol_weiss: ['Sprengen', 'HornInnen', 'Pour', 'Slaughter', 'Receive'],
  pilger: ['Tenufa', 'Slaughter', 'Hold', 'Ernten', 'ShoulderIdle', 'FluteWalk'], // »ein Jisrael schlachtet« (Pessachim 5:6); die Boten des Beit Din am Omer
};
const PROPS = {
  kohen: [
    'gefaess',
    'machta',
    'machta_leer',
    'magrefa',
    'holz',
    'fackel',
    'kaf',
    'chazozra',
    'schofar',
    'sudar',
    'korb',
    'arawa',
    'lulaw',
    'etrog',
    'brot',
    'brotstueck',
    'fackelhand',
    'stab:wache',
    'misrak',
    'blut',
    'misrak_links',
    'messer',
    'glied_kopf',
    'glied_beine',
    'glied_huefte',
    'glied_brust',
    'glied_seiten',
    'basach',
    'solet',
    'chawitin',
    'wein',
    'stoessel',
    'rohr',
    'basich_silber',
    'basich_gold',
  ],
  kohen_gadol: ['kaf', 'gefaess', 'machta', 'messer', 'misrak', 'blut', 'misrak_links', 'glied_kopf', 'glied_beine', 'glied_huefte', 'glied_brust', 'glied_seiten', 'basach', 'solet', 'chawitin', 'wein'], // prettier-ignore
  kohen_gadol_weiss: ['kaf', 'gefaess', 'machta', 'rolle', 'misrak', 'blut', 'misrak_links', 'messer'],
  levi: ['kinor', 'nevel', 'chalil', 'zelazal', 'chazozra', 'fackel', 'korb', 'fackelhand', 'stab:wache'],
  pilger: [
    'korb',
    'korb_schulter',
    'korb_schulter_gold',
    'korb_gold',
    'holz',
    'gefaess',
    'chalil',
    'schofar',
    'rolle',
    'fackel',
    'glied_brust',
    'solet',
    'messer',
    'sichel',
  ],
  pilgerin: ['korb', 'gefaess'],
  arbeiter: ['korb', 'korb_schulter', 'holz', 'gefaess', 'stab', 'fackel'],
  gelehrter: ['rolle', 'schofar', 'stab', 'fackel'],
};

// ---------- Ausgabe ----------
const STOFFE = {
  haut: { roughness: 0.62 },
  haar: { roughness: 0.78 },
  lid: { roughness: 0.62 },
  auge: { roughness: 0.32 },
  gewand: { roughness: 0.92 },
  mantel: { roughness: 0.9 }, // nicht gleich »gewand«, sonst legt verdichten.mjs beide zusammen und der Umhang verliert seine Farbe
  fest: { roughness: 0.88 },
  gold: { roughness: 0.28, metalness: 1 },
  silber: { roughness: 0.25, metalness: 1 },
  bronze: { roughness: 0.35, metalness: 1 },
  stein: { roughness: 0.12 },
  glut: { roughness: 1, emissive: '#ff7a1c', emissiveIntensity: 2.2 },
  prop: { roughness: 0.75 },
};
function netze(gruppe, sk, b, suffix) {
  const skeleton = new THREE.Skeleton(sk.liste);
  for (const [name, z] of Object.entries(b.netze)) {
    const g = new THREE.BufferGeometry(),
      art = name.includes('~') ? name.split('~')[1] : name.startsWith('prop_') ? 'prop' : name,
      s = STOFFE[art];
    g.setAttribute('position', new THREE.Float32BufferAttribute(z.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(z.n, 3));
    g.setAttribute(
      'color',
      new THREE.Uint8BufferAttribute(
        z.c.map((c) => Math.round(max(0, min(1, c)) * 255)),
        3,
        true,
      ),
    );
    if (['gewand', 'mantel', 'fest', 'haar'].includes(name))
      g.setAttribute('uv', new THREE.Float32BufferAttribute(z.u, 2));
    g.setAttribute('skinIndex', new THREE.Uint8BufferAttribute(z.ji, 4));
    g.setAttribute('skinWeight', new THREE.Uint8BufferAttribute(runde(z.jw), 4, true));
    g.setIndex(z.i);
    const m = (gruppe.stoffe[art] ||= new THREE.MeshStandardMaterial({
        name: art,
        vertexColors: true,
        side: THREE.DoubleSide,
        metalness: 0,
        ...s,
        ...(s.emissive ? { emissive: new THREE.Color(s.emissive) } : {}),
      })),
      n = new THREE.SkinnedMesh(g, m);
    n.name = name.replace('~', '__') + suffix;
    gruppe.add(n);
    n.bind(skeleton, new THREE.Matrix4());
  }
}
function runde(w) {
  const a = [];
  for (let i = 0; i < w.length; i += 4) {
    const r = w.slice(i, i + 4).map((x) => Math.round(x * 255));
    r[0] += 255 - r.reduce((x, y) => x + y, 0);
    a.push(...r);
  }
  return a;
}
async function schreibe(name, def, bau, clipdef, auswahl) {
  const sk = skelett(def),
    gruppe = new THREE.Group();
  gruppe.name = name;
  gruppe.stoffe = {};
  gruppe.add(sk.liste[0]);
  let ecken = [];
  for (const [detail, suffix] of [
    [1, ''],
    [0.42, '_LOD1'],
  ]) {
    const b = new Bau(sk.nr, detail);
    bau(b, sk);
    setzePose(sk, {});
    ecken.push(
      Object.entries(b.netze)
        .filter(([n]) => !n.startsWith('prop_'))
        .reduce((a, [, z]) => a + z.i.length / 3, 0),
    );
    netze(gruppe, sk, b, suffix);
  }
  const animations = clips(sk, clipdef, auswahl);
  setzePose(sk, {});
  const glb = await new GLTFExporter().parseAsync(gruppe, {
    binary: true,
    animations,
    onlyVisible: false,
  });
  fs.writeFileSync(path.join(ZIEL, name + '.glb'), Buffer.from(glb));
  console.log(
    name.padEnd(18),
    (glb.byteLength / 1024).toFixed(0).padStart(5),
    'KB  Dreiecke',
    ecken.join(' / '),
    ' Clips',
    animations.length,
  );
}
fs.mkdirSync(ZIEL, { recursive: true });
for (const [name, bau] of Object.entries(ROLLEN))
  await schreibe(name, SKELETT, (b, sk) => (bau(b), gegenstaende(b, sk, PROPS[name])), {
    ...CLIPS,
    ...(NACHTROLLEN.includes(name) && NACHTCLIPS),
    ...Object.fromEntries(Object.entries(DIENSTCLIPS).filter(([n]) => DIENST[name]?.includes(n))),
  });
for (const [name, t] of Object.entries(TIERE)) await schreibe(name, VIERBEINER(t.L, t.H), (b) => tier(b, t), TIERCLIPS);
