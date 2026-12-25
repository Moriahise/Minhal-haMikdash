// Erzeugt die Figuren und Tiere als GLB mit Skelett und Animationen:  node werkzeuge/figuren.mjs
// Maße in Metern, Füße auf y = 0, Blick nach +z. Zu jedem Netz gibt es eine einfache Fernfassung (_LOD1).
// Kleidung nach Schemot 28 und Rambam, Hilchot Klei HaMikdash 8–10.
// Nur die Bewegungen der Nachtwache und ihren Stab nachtragen, alles andere bleibt Byte für Byte:
//   node werkzeuge/figuren.mjs --nachtrag
import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';

globalThis.FileReader = class {
  readAsArrayBuffer(b) {
    b.arrayBuffer().then((r) => ((this.result = r), this.onloadend?.()));
  }
};
const ZIEL = path.resolve(import.meta.dirname, '../public/models');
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
  flaeche(name, f, nu, nv, gewicht, col, { zu = true, mu = 1, mv = 1, umkehr = false, hart = false } = {}) {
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
  rohr(name, punkte, radien, gewicht, col, nu = 8, nv = null, { flach = 1, ...o } = {}) {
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
          x = new THREE.Vector3(abs(t.y) > 0.9 ? 1 : 0, abs(t.y) > 0.9 ? 0 : 1, 0).cross(t).normalize(),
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
};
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
 * außen; die Füße stehen dann flach an ihrem Platz.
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
        V(...sk.b['foot' + s].welt),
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
const rockGewicht = (p) => {
  const [x, y] = p,
    links = stufe(-0.1, 0.1, x),
    b = stufe(0.98, 0.62, y),
    s = stufe(0.62, 0.32, y) * 0.85;
  if (y > 0.98) {
    const c = stufe(1.08, 1.26, y),
      d = stufe(0.98, 1.1, y);
    return [
      ['hips', 1 - d],
      ['spine', d * (1 - c)],
      ['chest', d * c],
    ];
  }
  const w = [['hips', 1 - 0.86 * b]];
  w.push(['thighL', 0.86 * b * links * (1 - s)], ['thighR', 0.86 * b * (1 - links) * (1 - s)]);
  w.push(['shinL', 0.86 * b * links * s], ['shinR', 0.86 * b * (1 - links) * s]);
  return w;
};
const rumpfGewicht = (p) => {
  const w = rockGewicht(p),
    a = stufe(0.12, 0.2, abs(p[0])) * stufe(1.24, 1.36, p[1]) * 0.55,
    n = stufe(1.45, 1.52, p[1]);
  return [...w.map(([k, g]) => [k, g * (1 - a) * (1 - n)]), [p[0] > 0 ? 'upperArmL' : 'upperArmR', a], ['neck', n]];
};
const armGewicht = (s) => (p) => {
  const e = stufe(1.2, 1.06, p[1]),
    h = stufe(0.9, 0.85, p[1]) * 0.5,
    c = stufe(1.36, 1.45, p[1]) * 0.45;
  return [
    ['upperArm' + s, (1 - e) * (1 - c)],
    ['chest', c],
    ['foreArm' + s, e * (1 - h)],
    ['hand' + s, e * h],
  ];
};
function kopf(b, { bart, frau }) {
  const K = fest('head'),
    m = [0, 1.635, 0.012];
  b.kugel('haut', m, [0.077, 0.112, 0.094], K, 'haut', 26, 20, ([x, y, z]) => {
    const vorn = max(0, z),
      nase = exp(-((x / 0.17) ** 2) - ((y + 0.1) / 0.2) ** 2) * 0.24 * stufe(0.5, 0.95, vorn),
      brau = exp(-(((y - 0.17) / 0.12) ** 2)) * 0.05 * stufe(0.4, 0.9, vorn),
      auge = exp(-(((abs(x) - 0.36) / 0.17) ** 2) - ((y - 0.03) / 0.12) ** 2) * 0.11 * stufe(0.5, 0.9, vorn),
      kinn = y < -0.35 ? 1 - 0.32 * stufe(-0.35, -1, y) : 1;
    return [x * kinn, y * (y < 0 ? 1.04 : 1), z * (y < -0.3 ? 1 + 0.05 * vorn : 1) + nase + brau - auge];
  });
  b.ringe(
    'haut',
    [
      [1.44, 0.056, 0.058],
      [1.5, 0.05, 0.054],
      [1.57, 0.05, 0.056, 0.004],
    ],
    14,
    (p) => [
      ['neck', 1 - stufe(1.5, 1.57, p[1])],
      ['head', stufe(1.5, 1.57, p[1])],
    ],
    'haut',
  );
  if (b.detail === 1)
    for (const x of [-1, 1]) {
      b.kugel('fest', [x * 0.028, 1.638, 0.0858], [0.0128, 0.0078, 0.0105], K, '#efe9df', 8, 6);
      b.kugel('fest', [x * 0.0275, 1.6385, 0.0935], [0.0058, 0.0064, 0.0045], K, 'augen', 8, 5);
      b.rohr(
        'haar',
        [
          [x * 0.012, 1.655, 0.1],
          [x * 0.03, 1.66, 0.0985],
          [x * 0.047, 1.652, 0.086],
        ],
        [0.0028, 0.0045, 0.002],
        K,
        '#e8e0d8',
        5,
        4,
      );
      b.kugel('haut', [x * 0.078, 1.628, 0.004], [0.011, 0.028, 0.017], K, 'haut', 8, 6);
    }
  b.rohr(
    'fest',
    [
      [-0.021, 1.583, 0.094],
      [0, 1.5835, 0.0995],
      [0.021, 1.583, 0.094],
    ],
    [0.002, 0.0055, 0.002],
    K,
    '#a8604f',
    6,
    4,
  );
  if (bart) {
    // Vollbart mit Schläfenhaar; die Pejot bleiben sichtbar
    b.flaeche(
      'haar',
      (u, v) => {
        const a = (u - 0.5) * 2 * 1.75,
          rand = stufe(0.55, 1, abs(a) / 1.75),
          oben = 1.577 + 0.072 * rand,
          unten = 1.532 - bart * cos(a * 0.8) * 0.072 + 0.05 * rand,
          y = oben + (unten - oben) * v,
          r = 1.045 + 0.13 * sin(v * PI * 0.8) * (1 - rand * 0.7) + 0.015 * sin(a * 23 + v * 9),
          e = sqrt(max(0.12, 1 - ((y - 1.635) / 0.135) ** 2));
        return [sin(a) * 0.076 * r * max(e, 0.74), y, 0.012 + cos(a) * 0.095 * r * max(e, 0.8) + 0.012 * v * cos(a)];
      },
      24,
      10,
      K,
      (p, u, v) => (v > 0.8 ? '#cfc6bc' : '#e6ded4'),
      { zu: false, umkehr: true },
    );
    b.rohr(
      'haar',
      [
        [-0.034, 1.588, 0.092],
        [0, 1.597, 0.106],
        [0.034, 1.588, 0.092],
      ],
      [0.004, 0.008, 0.004],
      K,
      '#ded5ca',
      6,
      6,
    );
    for (const x of [-1, 1])
      b.rohr(
        'haar',
        [
          [x * 0.076, 1.668, 0.026],
          [x * 0.0765, 1.62, 0.036],
          [x * 0.071, 1.565, 0.044],
        ],
        [0.005, 0.0065, 0.004],
        K,
        '#dcd3c8',
        6,
        4,
      );
  }
  if (!frau)
    b.flaeche(
      'haar',
      (u, v) => {
        const a = -u * 2 * PI,
          h = v * PI * 0.62,
          r = 1.05;
        return [
          cos(a) * sin(h) * 0.077 * r,
          1.64 + cos(h) * 0.112 * r,
          0.004 + sin(a) * sin(h) * 0.09 * r * (sin(a) > 0 ? 0.9 : 1.03),
        ];
      },
      18,
      8,
      K,
      '#e2dace',
      { umkehr: true },
    );
}
function haende(b, barfuss = true) {
  for (const s of ['L', 'R']) {
    const x = s === 'L' ? 1 : -1,
      H = fest('hand' + s);
    b.kugel('haut', [0.234 * x, 0.835, 0.012], [0.018, 0.05, 0.034], H, 'haut', 10, 7);
    if (b.detail === 1)
      for (let f = 0; f < 4; f++) {
        const z = 0.036 - f * 0.0165,
          l = [0.07, 0.078, 0.073, 0.058][f];
        b.rohr(
          'haut',
          [
            [0.236 * x, 0.8, z],
            [0.238 * x, 0.8 - l * 0.55, z + 0.002],
            [0.232 * x, 0.8 - l, z + 0.004],
          ],
          [0.0085, 0.008, 0.0062],
          H,
          'haut',
          6,
          3,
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
      [0.011, 0.0095, 0.007],
      H,
      'haut',
      6,
      3,
    );
    b.ringe(
      'haut',
      [
        [0.85, 0.024, 0.029, 0.012, 0.233 * x],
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
      ],
      10,
      (p) => [
        ['foot' + s, stufe(0.13, 0.07, p[1])],
        ['shin' + s, (1 - stufe(0.13, 0.07, p[1])) * (1 - stufe(0.44, 0.56, p[1]))],
        ['thigh' + s, stufe(0.44, 0.56, p[1])],
      ],
      'haut',
    );
    b.kugel('haut', [0.1 * x, 0.038, 0.045], [0.043, 0.042, 0.115], fest('foot' + s), 'haut', 12, 8, ([a, c, d]) => [
      a * (d > 0 ? 1 : 0.8),
      c * (d > 0 ? 1 - 0.45 * d : 1.15) - (d > 0 ? 0.28 * d : 0),
      d,
    ]);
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
const falten =
  (n, st, ph = 0) =>
  (a, y) =>
    stufe(1.08, 0.2, y) * st * (cos(a * n + ph) + 0.45 * cos(a * (n * 2 + 1) + y * 5 + ph * 2));
function kutte(b, name, { saum = 0.07, col = 'leinen', weite = 1, st = 0.055, webart = false }) {
  const r = [
    [saum, 0.215, 0.18],
    [0.25, 0.2, 0.168],
    [0.5, 0.182, 0.15],
    [0.78, 0.172, 0.138],
    [0.98, 0.165, 0.126],
    [1.1, 0.152, 0.114],
    [1.2, 0.163, 0.118],
    [1.3, 0.184, 0.12],
    [1.38, 0.19, 0.108],
    [1.435, 0.142, 0.086],
    [1.47, 0.078, 0.07],
    [1.5, 0.06, 0.062],
  ];
  b.ringe(
    name,
    r.filter((x) => x[0] >= saum).map(([y, x, z]) => [y, x * weite, z * weite]),
    48,
    rumpfGewicht,
    webart ? (p, u) => ((Math.floor(u * 60) + Math.floor(p[1] * 45)) % 2 ? '#f6f1e6' : '#ece5d6') : col,
    { falten: falten(9, st), unterteil: 3, mu: 5, mv: 7 },
  );
}
function aermel(b, name, { ende = 0.865, col = 'leinen', weit = 1 }) {
  for (const s of ['L', 'R']) {
    const x = s === 'L' ? 1 : -1,
      l = [
        [1.452, 0.012, 0.03, 0, 0.13],
        [1.435, 0.045, 0.058, 0, 0.152],
        [1.39, 0.062, 0.068, 0, 0.183],
        [1.28, 0.057, 0.063, 0, 0.2],
        [1.13, 0.054, 0.058, -0.005, 0.215],
        [1.0, 0.055, 0.058, 0.002, 0.224],
        [0.865, 0.06, 0.064, 0.01, 0.232],
      ].filter((r) => r[0] >= ende - 0.01);
    b.ringe(
      name,
      l.reverse().map(([y, a, c, z, m], i) => [y, a * (i < 2 ? weit : 1), c * (i < 2 ? weit : 1), z, m * x]),
      18,
      armGewicht(s),
      col,
      {
        falten: (a, y) => 0.05 * cos(a * 5 + y * 22),
        unterteil: 3,
        mu: 2,
        mv: 5,
      },
    );
  }
}
/** Gürtel in Höhe der Ellenbogen (Rambam 10:2; Sewachim 18b), drei Finger breit, Enden bis zu den Füßen. */
function awnet(b, bunt) {
  const M = ['#f1ece0', 'techelet', 'argaman', 'schani'],
    muster = (p, u) => (bunt ? M[Math.floor(u * 56) % 4] : '#efe8d8');
  b.ringe(
    'fest',
    [
      [1.095, 0.158, 0.12],
      [1.105, 0.171, 0.133],
      [1.15, 0.174, 0.135],
      [1.162, 0.162, 0.124],
    ],
    56,
    rumpfGewicht,
    muster,
    { unterteil: 1, hart: true },
  );
  b.kugel('fest', [0.02, 1.125, 0.135], [0.034, 0.03, 0.022], fest('spine'), bunt ? 'argaman' : '#e9e1d0', 10, 7);
  for (const x of [-0.005, 0.05])
    b.flaeche(
      'fest',
      (u, v) => [x + (u - 0.5) * 0.056 + v * 0.012, 1.12 - v * 0.98, 0.142 + 0.045 * v + 0.008 * sin(v * 9 + x * 40)],
      4,
      26,
      rockGewicht,
      (p, u, v) => (bunt ? M[(Math.floor(v * 30) + Math.floor(u * 3.9)) % 4] : '#efe8d8'),
      { zu: false, hart: true },
    );
}
/** Gewickelte Kopfbedeckung */
function wickel(b, name, { hoch, breit = 1, col = 'leinen', spitz = 0 }) {
  b.flaeche(
    name,
    (u, v) => {
      const a = -u * 2 * PI,
        h = v * PI * 0.5,
        w = 1 + 0.035 * sin(v * 26 + a * 2) * (1 - v * 0.6),
        r = cos(h) ** (0.55 + spitz * 0.6);
      return [
        cos(a) * 0.089 * breit * w * max(0.001, r) * (v < 0.03 ? 0.93 : 1),
        1.676 + sin(h) * hoch + 0.012 * sin(a) * (1 - v),
        0.006 + sin(a) * 0.107 * breit * w * max(0.001, r) * (v < 0.03 ? 0.93 : 1),
      ];
    },
    28,
    16,
    fest('head'),
    (p, u, v) => (sin(v * 26 + u * 12) > 0.75 ? '#ddd5c4' : col),
  );
}
function umhang(b, name, { col, streifen, kopfbedeckt = false, lang = 0.42, zizit = true }) {
  const f = (u, v) => {
    const a = (u - 0.5) * 2 * 2.55 + PI, // offen nach vorn
      y = 1.455 - (1.455 - lang) * v,
      sch = stufe(0, 0.16, v),
      rx = 0.085 + 0.155 * sch + 0.03 * v,
      rz = 0.085 + 0.075 * sch + 0.055 * v,
      fl = 1 + 0.05 * v * sin(a * 7);
    return [sin(a) * rx * fl, y + 0.02 * cos(a) * sch, cos(a) * rz * fl];
  };
  b.flaeche(
    name,
    f,
    40,
    20,
    (p, u, v) => {
      const w = rumpfGewicht([p[0] * 0.75, max(p[1], 0.75), p[2]]);
      return w;
    },
    (p, u, v) =>
      streifen && (abs(v - 0.9) < 0.02 || abs(v - 0.84) < 0.012 || abs(u - 0.04) < 0.018 || abs(u - 0.96) < 0.018)
        ? streifen
        : col,
    { zu: false, mu: 5, mv: 5, hart: !!streifen },
  );
  if (zizit)
    for (const [u, v] of [
      [0.02, 0.98],
      [0.98, 0.98],
      [0.3, 0.98],
      [0.7, 0.98],
    ]) {
      const [x, y, z] = f(u, v);
      for (let i = 0; i < 4; i++)
        b.rohr(
          'fest',
          [
            [x, y, z],
            [x + (i - 1.5) * 0.006, y - 0.13, z + 0.004],
          ],
          [0.0022],
          (p) => rumpfGewicht([p[0] * 0.75, 0.75, p[2]]),
          i ? '#f3eee2' : 'techelet',
          4,
          1,
        );
    }
  if (kopfbedeckt)
    b.flaeche(
      name,
      (u, v) => {
        const a = (u - 0.5) * 2 * 2.35 + PI,
          h = v * PI * 0.5;
        return v < 0.62
          ? [sin(a) * (0.115 + 0.03 * (0.62 - v)), 1.46 + v * 0.33, cos(a) * 0.128 - 0.004]
          : [
              sin(a) * 0.115 * cos((v - 0.62) * 4.13),
              1.664 + 0.098 * sin((v - 0.62) * 4.13),
              cos(a) * 0.128 * cos((v - 0.62) * 4.13) - 0.004,
            ];
      },
      26,
      14,
      (p) => [
        ['head', stufe(1.47, 1.58, p[1])],
        ['chest', 1 - stufe(1.47, 1.58, p[1])],
      ],
      col,
      { zu: false, umkehr: true },
    );
}
function hohepriester(b) {
  const T = 'techelet',
    E = ['gold', 'techelet', 'gold', 'argaman', 'gold', 'schani', 'gold', '#efe9da'];
  // Meil: ganz techelet, ohne Ärmel; am Saum 72 Schellen und Granatäpfel (Rambam 9:3–4)
  const mr = [
    [0.3, 0.232, 0.196],
    [0.5, 0.207, 0.174],
    [0.78, 0.19, 0.155],
    [0.98, 0.178, 0.14],
    [1.1, 0.164, 0.127],
    [1.2, 0.174, 0.13],
    [1.3, 0.196, 0.132],
    [1.385, 0.203, 0.12],
    [1.44, 0.15, 0.095],
    [1.468, 0.09, 0.08],
  ];
  b.ringe('fest', mr, 48, rumpfGewicht, T, {
    falten: falten(9, 0.045),
    unterteil: 3,
  });
  const n = 72;
  for (let i = 0; i < n * 2; i++) {
    if (b.detail < 1 && i % 6) continue;
    const a = (i / (n * 2)) * 2 * PI,
      f = 1 + falten(9, 0.045)(a, 0.3),
      p = [cos(a) * 0.234 * f, 0.292, sin(a) * 0.198 * f];
    i % 2
      ? b.kugel('gold', p, [0.0062, 0.0085, 0.0062], rockGewicht, 'gold', 6, 4)
      : b.kugel('fest', p, [0.0068, 0.0085, 0.0068], rockGewicht, [T, 'argaman', 'schani'][(i / 2) % 3], 6, 4);
  }
  // Ephod: hinten von den Ellenbogen bis zu den Füßen, mit Cheschew und zwei Schulterstücken (Rambam 9:9)
  b.flaeche(
    'fest',
    (u, v) => {
      const a = PI + (u - 0.5) * 2 * 1.75,
        y = 1.15 - v * 0.98,
        g = 1.045 + falten(9, 0.04)(PI / 2 - a, y) + 0.02;
      return [sin(a) * (0.166 + 0.075 * v) * g, y, cos(a) * (0.13 + 0.072 * v) * g];
    },
    30,
    40,
    rockGewicht,
    (p, u, v) => E[Math.floor(v * 40) % 8],
    { zu: false, hart: true },
  );
  b.ringe(
    'fest',
    [
      [1.1, 0.176, 0.139],
      [1.11, 0.181, 0.144],
      [1.155, 0.184, 0.146],
      [1.165, 0.178, 0.14],
    ],
    48,
    rumpfGewicht,
    (p, u) => E[Math.floor(u * 48) % 8],
    { unterteil: 1, hart: true },
  );
  for (const x of [-1, 1]) {
    b.flaeche(
      'fest',
      (u, v) => {
        const s = v * 2 - 1; // Rücken → Schulter → Brust
        return [x * (0.108 + (u - 0.5) * 0.05), 1.155 + 0.292 * sqrt(max(0, 1 - s * s)) ** 0.8, s * 0.15 + 0.0 * u];
      },
      3,
      20,
      rumpfGewicht,
      (p, u, v) => E[Math.floor(v * 20) % 8],
      { zu: false, umkehr: x > 0, hart: true },
    );
    b.kugel('gold', [x * 0.108, 1.452, 0.0], [0.03, 0.012, 0.03], fest('chest'), 'gold', 12, 6);
    b.kugel('stein', [x * 0.108, 1.461, 0.0], [0.021, 0.01, 0.021], fest('chest'), '#3d6b59', 10, 6);
    b.rohr(
      'gold',
      [
        [x * 0.105, 1.44, 0.06],
        [x * 0.09, 1.38, 0.132],
        [x * 0.072, 1.342, 0.152],
      ],
      [0.0042],
      fest('chest'),
      'gold',
      5,
      8,
    );
  }
  // Choschen: Spanne im Quadrat, vier Reihen zu drei Steinen (Schemot 28:15–20)
  b.quader('fest', [0, 1.255, 0.15], [0.17, 0.17, 0.014], fest('chest'), 'gold');
  const STEINE = [
    '#a3232c',
    '#5e8f3f',
    '#2f9e63',
    '#6a2f77',
    '#2c4f9f',
    '#dcdcd4',
    '#d98a2b',
    '#8a7f77',
    '#8b5fb0',
    '#7fb8b0',
    '#3c5b52',
    '#7a9a63',
  ];
  if (b.detail === 1)
    STEINE.forEach((c, i) => {
      // Lesefolge der Reihen von rechts (vom Träger aus gesehen links) nach links
      const p = [0.05 - (i % 3) * 0.05, 1.316 - Math.floor(i / 3) * 0.041, 0.158];
      b.quader('gold', p, [0.041, 0.034, 0.006], fest('chest'), 'gold');
      b.kugel('stein', [p[0], p[1], 0.161], [0.0155, 0.0125, 0.006], fest('chest'), c, 10, 6);
    });
  // Ziz: Goldplatte zwei Finger breit von Ohr zu Ohr, darüber die Miznefet; dazwischen Haar sichtbar (Sewachim 19a)
  b.flaeche(
    'gold',
    (u, v) => {
      const a = (u - 0.5) * 2 * 1.5;
      return [sin(a) * 0.083, 1.663 + v * 0.032, 0.012 + cos(a) * 0.101];
    },
    24,
    2,
    fest('head'),
    'gold',
    { zu: false },
  );
  b.flaeche(
    'fest',
    (u, v) => {
      const a = PI + (u - 0.5) * 2 * 1.66;
      return [sin(a) * 0.09, 1.676 + v * 0.008, cos(a) * 0.1];
    },
    14,
    1,
    fest('head'),
    T,
    { zu: false, umkehr: false },
  );
}
/** Gegenstände: im Endzustand der genannten Bewegung modelliert und an die Hand gebunden. */
function gegenstaende(b, sk, liste) {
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
      (o) =>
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
        ),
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
        o.flaeche(
          'g',
          (u, v) => {
            const a = -u * 2 * PI,
              r =
                [0.03, 0.06, 0.088, 0.105, 0.112][Math.floor(v * 3.999)] * (1 - ((v * 4) % 1)) +
                [0.03, 0.06, 0.088, 0.105, 0.112][min(4, Math.floor(v * 3.999) + 1)] * ((v * 4) % 1);
            return [cos(a) * r, v * 0.13, sin(a) * r];
          },
          22,
          8,
          fest(0),
          'gold',
        );
      },
      [0, 1.09, 0.38],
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
      [0, 1.05, 0.4],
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
    setzePose(sk, CLIPS[clip][1](0));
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
    wickel(b, 'fest', { hoch: 0.128, spitz: 0.5 });
  },
  kohen_gadol(b) {
    kopf(b, { bart: 1.25 });
    haende(b);
    kutte(b, 'fest', { webart: true, weite: 0.97, st: 0.045 });
    aermel(b, 'fest', {});
    hohepriester(b);
    wickel(b, 'fest', { hoch: 0.1, breit: 1.16, col: '#f7f3ea' });
  },
  kohen_gadol_weiss(b) {
    kopf(b, { bart: 1.25 });
    haende(b);
    kutte(b, 'fest', { col: '#fbf9f3' });
    aermel(b, 'fest', { col: '#fbf9f3' });
    awnet(b, false);
    wickel(b, 'fest', { hoch: 0.1, breit: 1.16, col: '#fbf9f3' });
  },
  levi(b) {
    kopf(b, { bart: 0.9 });
    haende(b);
    kutte(b, 'gewand', {});
    aermel(b, 'gewand', {});
    b.ringe(
      'fest',
      [
        [1.03, 0.166, 0.128],
        [1.04, 0.177, 0.139],
        [1.075, 0.176, 0.138],
        [1.085, 0.162, 0.125],
      ],
      40,
      rumpfGewicht,
      '#8d7a5c',
      { unterteil: 1 },
    );
    wickel(b, 'fest', { hoch: 0.1, breit: 1.03, col: '#efe8d8' });
  },
  pilger(b) {
    kopf(b, { bart: 1 });
    haende(b);
    kutte(b, 'gewand', { saum: 0.2 });
    aermel(b, 'gewand', { ende: 1.0 });
    b.ringe(
      'fest',
      [
        [1.03, 0.166, 0.128],
        [1.04, 0.176, 0.138],
        [1.07, 0.176, 0.138],
        [1.08, 0.162, 0.125],
      ],
      40,
      rumpfGewicht,
      '#8a5f3d',
      { unterteil: 1 },
    );
    umhang(b, 'mantel', { col: '#f0e8d6', streifen: '#5b4a3a' });
    wickel(b, 'fest', { hoch: 0.09, breit: 1.02, col: '#e6dcc6' });
  },
  pilgerin(b) {
    kopf(b, { frau: true });
    haende(b);
    kutte(b, 'gewand', { saum: 0.045, weite: 1.05, st: 0.065 });
    aermel(b, 'gewand', { weit: 1.15 });
    // Haar vollständig bedeckt: enges Untertuch, darüber der Schleier
    b.flaeche(
      'fest',
      (u, v) => {
        const a = -u * 2 * PI,
          h = v * PI * 0.5,
          vorn = max(0, sin(a));
        return [
          cos(a) * 0.084 * cos(h) ** 0.7,
          1.6 + 0.085 * vorn ** 0.6 + sin(h) * (0.165 - 0.085 * vorn ** 0.6),
          0.006 + sin(a) * 0.102 * cos(h) ** 0.7,
        ];
      },
      24,
      10,
      fest('head'),
      '#e9dfce',
    );
    b.ringe(
      'fest',
      [
        [1.44, 0.085, 0.085],
        [1.5, 0.064, 0.068, 0.002],
        [1.555, 0.07, 0.075, 0.004],
      ],
      18,
      (p) => [
        ['neck', 1 - stufe(1.5, 1.57, p[1])],
        ['head', stufe(1.5, 1.57, p[1])],
      ],
      '#e9dfce',
    );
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
    haende(b);
    kutte(b, 'gewand', { saum: 0.42, st: 0.04 });
    aermel(b, 'gewand', { ende: 1.13 });
    b.ringe(
      'fest',
      [
        [1.02, 0.168, 0.13],
        [1.03, 0.178, 0.14],
        [1.075, 0.178, 0.14],
        [1.085, 0.163, 0.126],
      ],
      40,
      rumpfGewicht,
      '#7a5638',
      { unterteil: 1 },
    );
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
const PROPS = {
  kohen: [
    'gefaess',
    'machta',
    'magrefa',
    'holz',
    'fackel',
    'kaf',
    'chazozra',
    'sudar',
    'korb',
    'arawa',
    'brot',
    'fackelhand',
    'stab:wache',
  ],
  kohen_gadol: ['kaf', 'gefaess', 'machta'],
  kohen_gadol_weiss: ['kaf', 'gefaess', 'machta', 'rolle'],
  levi: ['kinor', 'nevel', 'chalil', 'zelazal', 'chazozra', 'fackel', 'korb', 'fackelhand', 'stab:wache'],
  pilger: ['korb', 'korb_schulter', 'holz', 'gefaess', 'chalil', 'schofar', 'rolle', 'fackel'],
  pilgerin: ['korb', 'gefaess'],
  arbeiter: ['korb', 'korb_schulter', 'holz', 'gefaess', 'stab', 'fackel'],
  gelehrter: ['rolle', 'schofar', 'stab', 'fackel'],
};

// ---------- Tiere ----------
const TIERE = {
  schaf: { L: 1.0, H: 0.85, k: 0.2, wolle: 0.05, kopf: '#d8cbb4' },
  ziege: {
    L: 0.95,
    H: 0.88,
    k: 0.155,
    kopf: '#ffffff',
    hoerner: 'ziege',
    bart: true,
  },
  rind: { L: 1.85, H: 1.4, k: 0.33, kopf: '#ffffff', hoerner: 'rind' },
  rind_bikkurim: {
    L: 1.85,
    H: 1.4,
    k: 0.33,
    kopf: '#ffffff',
    hoerner: 'rind',
    schmuck: true,
  },
  para: {
    L: 1.8,
    H: 1.36,
    k: 0.31,
    kopf: '#ffffff',
    hoerner: 'rind',
    rot: true,
  },
  esel: {
    L: 1.35,
    H: 1.15,
    k: 0.225,
    kopf: '#ffffff',
    ohren: 2.6,
    maehne: true,
  },
};
function tier(b, { L, H, k, wolle = 0, kopf: kf, hoerner, bart, ohren = 1, maehne, schmuck, rot }) {
  const g = (p) => {
      const v = stufe(-L * 0.2, L * 0.25, p[2]),
        n = stufe(L * 0.4, L * 0.56, p[2]);
      return [
        ['hips', (1 - v) * (1 - n)],
        ['chest', v * (1 - n)],
        ['neck', n],
      ];
    },
    mitte = H * 0.72,
    w = (a, z) => (wolle ? 1 + wolle * (sin(a * 9 + z * 31) + sin(a * 5 - z * 47 + 2)) * 0.6 : 1);
  b.flaeche(
    'gewand',
    (u, v) => {
      const z = -L * 0.52 + v * L * 1.0,
        a = -u * 2 * PI,
        r = k * sqrt(max(0, 1 - (2 * v - 1) ** 6)) * (1 - 0.12 * v) * (1 + 0.12 * sin(v * PI)),
        q = w(a, z / L);
      return [cos(a) * r * 0.86 * q, mitte + sin(a) * r * 1.08 * q + (v > 0.7 ? (v - 0.7) * 0.18 * H : 0), z];
    },
    30,
    26,
    g,
    '#ffffff',
    { umkehr: true },
  );
  b.rohr(
    'gewand',
    [
      [0, H * 0.7, L * 0.22],
      [0, H * 0.8, L * 0.38],
      [0, H * 0.92, L * 0.52],
      [0, H * 1.03, L * 0.61],
    ],
    [k * 0.7, k * 0.74, k * 0.54, k * 0.44],
    (p) => [
      ['chest', 1 - stufe(L * 0.36, L * 0.5, p[2])],
      ['neck', stufe(L * 0.36, L * 0.5, p[2]) * (1 - stufe(L * 0.56, L * 0.64, p[2]))],
      ['head', stufe(L * 0.56, L * 0.64, p[2])],
    ],
    '#ffffff',
    16,
    8,
  );
  const h = fest('head'),
    kl = L * (0.2 + (maehne ? 0.05 : 0));
  b.rohr(
    'gewand',
    [
      [0, H * 1.05, L * 0.58],
      [0, H * 1.03, L * 0.58 + kl * 0.5],
      [0, H * 0.96, L * 0.58 + kl],
    ],
    [k * 0.44, k * 0.4, k * 0.24],
    h,
    (p, u, v) => (v > 0.82 ? '#b7a899' : kf),
    14,
    8,
  );
  b.kugel(
    'gewand',
    [0, H * 0.957, L * 0.58 + kl],
    [k * 0.245, k * 0.235, k * 0.17],
    h,
    maehne ? '#e9e4da' : '#a59688',
    12,
    8,
  );
  b.kugel('gewand', [0, H * 1.05, L * 0.575], [k * 0.42, k * 0.43, k * 0.34], h, wolle ? '#ffffff' : kf, 12, 8);
  for (const x of [-1, 1]) {
    b.kugel('fest', [x * k * 0.36, H * 1.055, L * 0.58 + kl * 0.32], [k * 0.05, k * 0.07, k * 0.07], h, 'augen', 8, 6);
    b.kugel(
      'fest',
      [x * k * 0.12, H * 0.965, L * 0.58 + kl + k * 0.14],
      [k * 0.035, k * 0.045, k * 0.03],
      h,
      rot ? '#7c3524' : '#4b3c35',
      6,
      5,
    );
    b.kugel(
      'gewand',
      ohren > 2 ? [x * k * 0.3, H * 1.05 + k * 0.85, L * 0.565] : [x * k * 0.62, H * 1.07, L * 0.565],
      ohren > 2 ? [k * 0.13, k * 0.62, k * 0.1] : [k * 0.32, k * 0.1, k * 0.16],
      h,
      '#d9cfc4',
      9,
      7,
    );
    if (hoerner === 'ziege')
      b.rohr(
        'fest',
        [
          [x * k * 0.18, H * 1.05 + k * 0.34, L * 0.575],
          [x * k * 0.3, H * 1.05 + k * 1.0, L * 0.53],
          [x * k * 0.52, H * 1.05 + k * 1.35, L * 0.42],
        ],
        [k * 0.12, k * 0.09, k * 0.02],
        h,
        '#6f604d',
        8,
        8,
      );
    if (hoerner === 'rind')
      b.rohr(
        schmuck ? 'gold' : 'fest',
        [
          [x * k * 0.3, H * 1.05 + k * 0.28, L * 0.57],
          [x * k * 0.78, H * 1.05 + k * 0.42, L * 0.585],
          [x * k * 0.9, H * 1.05 + k * 0.85, L * 0.6],
        ],
        [k * 0.095, k * 0.075, k * 0.02],
        h,
        schmuck ? 'gold' : rot ? '#a8553a' : '#d8cbb0',
        8,
        8,
      );
    for (const [v, kx] of [
      ['fl', L * 0.34],
      ['hl', -L * 0.36],
    ]) {
      const s = x > 0 ? 'L' : 'R',
        X = x * L * 0.13 * (hoerner === 'rind' ? 0.95 : 0.85),
        kn = v === 'fl' ? L * 0.35 : -L * 0.41,
        o = v === 'fl' ? 0.27 : 0.3;
      b.rohr(
        wolle ? 'fest' : 'gewand',
        [
          [X * 0.62, H * 0.78, kx],
          [X, H * 0.6, kx],
          [X, H * o, kn],
          [X, H * 0.09, v === 'fl' ? L * 0.35 : -L * 0.37],
          [X, H * 0.05, v === 'fl' ? L * 0.355 : -L * 0.365],
        ],
        [k * 0.3, k * (v === 'fl' ? 0.36 : 0.44), k * 0.2, k * 0.13, k * 0.15],
        (p) => [
          [v === 'fl' ? 'chest' : 'hips', stufe(H * 0.55, H * 0.66, p[1])],
          [v + '1' + s, (1 - stufe(H * 0.55, H * 0.66, p[1])) * stufe(H * (o - 0.05), H * (o + 0.05), p[1])],
          [v + '2' + s, 1 - stufe(H * (o - 0.05), H * (o + 0.05), p[1])],
        ],
        wolle ? '#cdbfa8' : '#eee6dc',
        10,
        12,
      );
      b.kugel(
        'fest',
        [X, H * 0.032, v === 'fl' ? L * 0.36 : -L * 0.36],
        [k * 0.17, H * 0.034, k * 0.22],
        fest(v + '2' + s),
        rot ? '#8a3f2a' : '#3f362e',
        9,
        6,
      );
      if (hoerner && b.detail === 1)
        b.quader(
          'fest',
          [X, H * 0.032, (v === 'fl' ? L * 0.36 : -L * 0.36) + k * 0.13],
          [k * 0.02, H * 0.05, k * 0.2],
          fest(v + '2' + s),
          rot ? '#6d2f1f' : '#1f1a16',
        );
    }
  }
  b.rohr(
    'gewand',
    [
      [0, H * 0.84, -L * 0.5],
      [0, H * 0.74, -L * 0.57],
      [0, H * (hoerner === 'rind' || maehne ? 0.36 : 0.62), -L * 0.565],
    ],
    [k * 0.11, k * 0.09, k * (wolle ? 0.14 : 0.05)],
    fest('tail'),
    '#ffffff',
    8,
    8,
  );
  if (hoerner === 'rind' || maehne)
    b.kugel(
      'fest',
      [0, H * 0.33, -L * 0.565],
      [k * 0.1, H * 0.07, k * 0.1],
      fest('tail'),
      rot ? '#a8452a' : '#5a4b3d',
      8,
      6,
    );
  if (schmuck)
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * 2 * PI;
      b.kugel(
        'fest',
        [cos(a) * k * 0.5, H * 1.05 + k * 0.33 + 0.02 * sin(i * 2.7), L * 0.575 + sin(a) * k * 0.42],
        [k * 0.16, k * 0.06, k * 0.08],
        h,
        i % 2 ? '#7f8f62' : '#9aa67c',
        6,
        4,
      );
    }
  if (bart)
    b.rohr(
      'gewand',
      [
        [0, H * 0.94, L * 0.58 + kl * 0.7],
        [0, H * 0.82, L * 0.58 + kl * 0.62],
      ],
      [k * 0.12, k * 0.02],
      h,
      '#e6ded2',
      7,
      3,
    );
  if (maehne)
    b.rohr(
      'fest',
      [
        [0, H * 1.05 + k * 0.42, L * 0.56],
        [0, H * 0.98 + k * 0.32, L * 0.5],
        [0, H * 0.82 + k * 0.5, L * 0.36],
      ],
      [k * 0.1, k * 0.15, k * 0.05],
      (p) => [
        ['neck', 0.6],
        ['chest', stufe(L * 0.5, L * 0.36, p[2])],
        ['head', stufe(L * 0.52, L * 0.57, p[2])],
      ],
      '#5f574d',
      7,
      8,
    );
}

// ---------- Ausgabe ----------
const STOFFE = {
  haut: { roughness: 0.62 },
  haar: { roughness: 0.95 },
  gewand: { roughness: 0.92 },
  mantel: { roughness: 0.92 },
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
    if (['gewand', 'mantel', 'fest'].includes(name)) g.setAttribute('uv', new THREE.Float32BufferAttribute(z.u, 2));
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
/**
 * Hängt die Bewegungen der Nachtwache samt NACHTGERAET an eine fertige, schon verdichtete Datei an. Alles Bisherige bleibt
 * Byte für Byte; ein zweiter Lauf ersetzt nur das Angehängte (Merkzettel in extras.nachtrag).
 */
async function nachtrag(name) {
  const datei = path.join(ZIEL, name + '.glb'),
    roh = fs.readFileSync(datei),
    lang = roh.readUInt32LE(12),
    j = JSON.parse(roh.subarray(20, 20 + lang)),
    LISTEN = ['accessors', 'bufferViews', 'meshes', 'nodes', 'animations'];
  let daten = roh.subarray(28 + lang, 28 + lang + j.buffers[0].byteLength);
  const wurzel = j.nodes[j.scenes[j.scene ?? 0].nodes[0]],
    alt = j.extras?.nachtrag;
  if (alt) {
    for (const k of LISTEN) j[k].length = alt[k];
    wurzel.children.length = alt.kinder;
    daten = daten.subarray(0, alt.bytes);
  }
  j.extras = {
    nachtrag: {
      ...Object.fromEntries(LISTEN.map((k) => [k, j[k].length])),
      kinder: wurzel.children.length,
      bytes: daten.length,
    },
  };
  const teile = [daten];
  let ort = daten.length;
  /** Legt Zahlen ab und liefert die Nummer ihrer Ansicht (bufferView). */
  const ablage = (feld, mehr) => {
    const luecke = -ort & 3;
    teile.push(Buffer.alloc(luecke), Buffer.from(feld.buffer, feld.byteOffset, feld.byteLength));
    ort += luecke;
    j.bufferViews.push({ buffer: 0, byteOffset: ort, byteLength: feld.byteLength, ...mehr });
    ort += feld.byteLength;
    return j.bufferViews.length - 1;
  };
  const zugriff = (o) => j.accessors.push(o) - 1,
    knoten = (n) => j.nodes.findIndex((k) => k.name === n);

  // Fackel und Stab: dieselben Einheiten wie die übrigen Netze, damit alle ein Skelett teilen
  const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js'),
    { MeshoptDecoder } = await import('three/examples/jsm/libs/meshopt_decoder.module.js'),
    gltf = await new GLTFLoader()
      .setMeshoptDecoder(MeshoptDecoder)
      .parseAsync(roh.buffer.slice(roh.byteOffset, roh.byteOffset + roh.length), '');
  gltf.scene.updateMatrixWorld(true);
  const muster = gltf.scene.getObjectByName('prop_fackel'),
    { bones, boneInverses } = muster.skeleton,
    inEinheiten = bones[0].matrixWorld.clone().multiply(boneInverses[0]).invert(),
    hand = j.skins[0].joints.indexOf(knoten('handR'));
  // Das Gerät ist so einfach, dass nah und fern dasselbe Netz genügt.
  {
    const sk = skelett(SKELETT),
      b = new Bau(sk.nr, 1);
    gegenstaende(b, sk, NACHTGERAET);
    for (const [netzname, z] of Object.entries(b.netze)) {
      const netz = netzname.replace('~', '__'),
        n = z.p.length / 3,
        p = new Float32Array(n * 3), // im Ruhestand ragt der Stab über den gerundeten Raum hinaus
        no = new Int8Array(n * 4),
        c = new Uint8Array(n * 4),
        ji = new Uint8Array(n * 4),
        jw = new Uint8Array(n * 4),
        lo = [9, 9, 9],
        hi = [-9, -9, -9];
      for (let i = 0; i < n; i++) {
        const q = V(...z.p.slice(i * 3, i * 3 + 3))
          .applyMatrix4(inEinheiten)
          .toArray();
        for (let k = 0; k < 3; k++) {
          const w = (p[i * 3 + k] = Math.fround(q[k]));
          lo[k] = min(lo[k], w);
          hi[k] = max(hi[k], w);
          no[i * 4 + k] = Math.round(z.n[i * 3 + k] * 127);
          c[i * 4 + k] = Math.round(max(0, min(1, z.c[i * 3 + k])) * 255);
        }
        ji[i * 4] = hand;
        jw[i * 4] = 255;
      }
      const ecken = { target: 34962 },
        a = (feld, componentType, type, mehr) =>
          zugriff({
            bufferView: ablage(feld, { ...ecken, byteStride: feld.byteLength / n }),
            componentType,
            type,
            count: n,
            ...mehr,
          });
      j.meshes.push({
        name: netz,
        primitives: [
          {
            attributes: {
              POSITION: a(p, 5126, 'VEC3', { min: lo, max: hi }),
              NORMAL: a(no, 5120, 'VEC3', { normalized: true }),
              COLOR_0: a(c, 5121, 'VEC3', { normalized: true }),
              JOINTS_0: a(ji, 5121, 'VEC4'),
              WEIGHTS_0: a(jw, 5121, 'VEC4', { normalized: true }),
            },
            indices: zugriff({
              bufferView: ablage(new Uint16Array(z.i), { target: 34963 }),
              componentType: 5123,
              type: 'SCALAR',
              count: z.i.length,
            }),
            material: j.materials.findIndex((m) => m.name === (netzname.split('~')[1] ?? 'prop')),
            mode: 4,
          },
        ],
      });
      for (const suffix of ['', '_LOD1']) {
        j.nodes.push({ name: netz + suffix, mesh: j.meshes.length - 1, skin: 0 });
        wurzel.children.push(j.nodes.length - 1);
      }
    }
  }

  // Bewegungen: Drehungen als 16-Bit-Zahlen. Wer ruht, bekommt nur ein Bild; gleiche Folgen stehen nur einmal da.
  const ART = {
      SCALAR: { feld: [], g: 1, bytes: 4, componentType: 5126 },
      VEC3: { feld: [], g: 3, bytes: 4, componentType: 5126 },
      VEC4: { feld: [], g: 4, bytes: 2, componentType: 5122, normalized: true },
    },
    schonDa = new Map();
  const folge = (type, w) => {
    const k = type + w.join();
    if (!schonDa.has(k)) {
      const { feld, g, bytes, ...art } = ART[type],
        grenzen = g === 1 ? { min: [w[0]], max: [w.at(-1)] } : {};
      schonDa.set(
        k,
        zugriff({ bufferView: 0, byteOffset: feld.length * bytes, ...art, type, count: w.length / g, ...grenzen }),
      );
      feld.push(...w);
    }
    return schonDa.get(k);
  };
  for (const clip of clips(skelett(SKELETT), NACHTCLIPS)) {
    const samplers = [],
      channels = [];
    for (const spur of clip.tracks) {
      const [ziel, art] = spur.name.split('.'),
        istOrt = art === 'position',
        type = istOrt ? 'VEC3' : 'VEC4',
        { g } = ART[type],
        w = Array.from(spur.values, (x) => (istOrt ? Math.fround(x) : Math.round(x * 32767))),
        ruht = w.every((x, i) => abs(x - w[i % g]) <= (istOrt ? 1e-6 : 1));
      samplers.push({
        input: folge('SCALAR', ruht ? [0] : Array.from(spur.times, Math.fround)),
        output: folge(type, ruht ? w.slice(0, g) : w),
      });
      channels.push({
        sampler: samplers.length - 1,
        target: { node: knoten(ziel), path: istOrt ? 'translation' : 'rotation' },
      });
    }
    j.animations.push({ name: clip.name, samplers, channels });
  }
  const ansicht = Object.fromEntries(
    Object.entries(ART).map(([k, { feld, bytes }]) => [k, ablage(new (bytes === 4 ? Float32Array : Int16Array)(feld))]),
  );
  for (const a of j.accessors.slice(j.extras.nachtrag.accessors)) a.bufferView ||= ansicht[a.type];

  j.buffers[0].byteLength = ort;
  teile.push(Buffer.alloc(-ort & 3));
  let text = Buffer.from(JSON.stringify(j));
  text = Buffer.concat([text, Buffer.alloc(-text.length & 3, 0x20)]);
  const bin = Buffer.concat(teile),
    kopfteil = Buffer.alloc(20),
    mitte = Buffer.alloc(8);
  kopfteil.write('glTF');
  kopfteil.writeUInt32LE(2, 4);
  kopfteil.writeUInt32LE(28 + text.length + bin.length, 8);
  kopfteil.writeUInt32LE(text.length, 12);
  kopfteil.write('JSON', 16);
  mitte.writeUInt32LE(bin.length, 0);
  mitte.write('BIN\0', 4);
  const neu = Buffer.concat([kopfteil, text, mitte, bin]);
  fs.writeFileSync(datei, neu);
  console.log(name.padEnd(18), roh.length >> 10, '→', neu.length >> 10, 'KB  Clips', j.animations.length);
}

if (process.argv.includes('--nachtrag')) for (const name of NACHTROLLEN) await nachtrag(name);
else {
  fs.mkdirSync(ZIEL, { recursive: true });
  for (const [name, bau] of Object.entries(ROLLEN))
    await schreibe(
      name,
      SKELETT,
      (b, sk) => (bau(b), gegenstaende(b, sk, PROPS[name])),
      NACHTROLLEN.includes(name) ? { ...CLIPS, ...NACHTCLIPS } : CLIPS,
    );
  for (const [name, t] of Object.entries(TIERE))
    await schreibe(name, VIERBEINER(t.L, t.H), (b) => tier(b, t), TIERCLIPS);
}
