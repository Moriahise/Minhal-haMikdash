// Bausteine der Szene »Künftiges Jerusalem«: Formen sammeln, Stoffe malen. x = Osten, y = Süden, h = Höhe (Ellen).
import * as THREE from 'three';

export const farbe = (hex) => new THREE.Color(hex).toArray();
/** Sammelt Vierecke und Vielecke zu einer einzigen Form mit Farbe je Ecke */
export class Form {
  constructor() {
    this.p = [];
    this.n = [];
    this.c = [];
    this.u = [];
  }
  /** Ecken a, b, c, d gegen den Uhrzeiger von außen; jede [x, y, h] */
  viereck(a, b, c, d, f, uv = [0, 0, 0, 0], rund) {
    const [u0, v0, u1, v1] = uv,
      e1 = [b[0] - a[0], b[2] - a[2], b[1] - a[1]],
      e2 = [d[0] - a[0], d[2] - a[2], d[1] - a[1]],
      n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]],
      l = Math.hypot(...n) || 1;
    // rund: je Ecke eine eigene Richtung [x, h, y], damit Walzen und Kugeln glatt aussehen
    const [na, nb, nc, nd] = rund ?? [];
    for (const [q, u, v, m] of [
      [a, u0, v0, na],
      [b, u1, v0, nb],
      [c, u1, v1, nc],
      [a, u0, v0, na],
      [c, u1, v1, nc],
      [d, u0, v1, nd],
    ]) {
      this.p.push(q[0], q[2], q[1]);
      if (m) this.n.push(...m);
      else this.n.push(n[0] / l, n[1] / l, n[2] / l);
      this.c.push(...f);
      this.u.push(u, v);
    }
  }
  /** Waagrechte Fläche aus einem Vieleck ohne Löcher */
  flaeche(ecken, h, f) {
    const v = ecken.map(([x, y]) => new THREE.Vector2(x, y));
    for (const drei of THREE.ShapeUtils.triangulateShape(v, [])) {
      const [a, b, c] = drei.map((i) => ecken[i]),
        rechts = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0;
      for (const q of rechts ? [a, c, b] : [a, b, c]) {
        this.p.push(q[0], h, q[1]);
        this.n.push(0, 1, 0);
        this.c.push(...f);
        this.u.push(0, 0);
      }
    }
  }
  /**
   * Quader über dem gedrehten Rechteck { x, y, l, t, w } von h0 bis h1, ohne Boden. o.wand(länge, höhe) → uv der Wände,
   * o.dach: Farbe des Daches, null = offen
   */
  quader({ x, y, l, t, w = 0 }, h0, h1, f, { dach = f, wand } = {}) {
    const [c, s] = [Math.cos(w), Math.sin(w)],
      e = [
        [-l / 2, t / 2],
        [l / 2, t / 2],
        [l / 2, -t / 2],
        [-l / 2, -t / 2],
      ].map(([a, b]) => [x + a * c - b * s, y + a * s + b * c]);
    for (let i = 0; i < 4; i++) {
      const [a, b] = [e[i], e[(i + 1) % 4]],
        uv = wand?.(i % 2 ? t : l, h1 - h0, i);
      this.viereck([...a, h0], [...b, h0], [...b, h1], [...a, h1], f, uv);
    }
    if (dach) this.viereck([...e[0], h1], [...e[1], h1], [...e[2], h1], [...e[3], h1], dach);
    return e;
  }
  /** Liegende oder stehende Walze: Achse von a nach b, [x, y, h] */
  walze(a, b, r0, r1, f, n = 10, deckel = true) {
    const [A, B] = [a, b].map(([x, y, h]) => new THREE.Vector3(x, h, y)),
      d = B.clone().sub(A).normalize(),
      s = new THREE.Vector3(Math.abs(d.y) > 0.9 ? 1 : 0, Math.abs(d.y) > 0.9 ? 0 : 1, 0).cross(d).normalize(),
      q = d.clone().cross(s),
      punkt = (m, r, i) => {
        const w = (i / n) * 2 * Math.PI,
          v = m
            .clone()
            .addScaledVector(s, r * Math.cos(w))
            .addScaledVector(q, r * Math.sin(w));
        return [v.x, v.z, v.y];
      };
    const n3 = (i) => {
      const w = (i / n) * 2 * Math.PI;
      return s.clone().multiplyScalar(Math.cos(w)).addScaledVector(q, Math.sin(w)).toArray();
    };
    for (let i = 0; i < n; i++) {
      const [u, v] = [n3(i), n3(i + 1)];
      this.viereck(punkt(A, r0, i), punkt(A, r0, i + 1), punkt(B, r1, i + 1), punkt(B, r1, i), f, undefined, [u, v, v, u]); // prettier-ignore
      if (deckel) this.dreieck([B.x, B.z, B.y], punkt(B, r1, i), punkt(B, r1, i + 1), f, d.toArray());
    }
  }
  dreieck(a, b, c, f, n) {
    // Die Reihenfolge folgt der gewünschten Richtung
    const k = new THREE.Vector3(b[0] - a[0], b[2] - a[2], b[1] - a[1]).cross(
      new THREE.Vector3(c[0] - a[0], c[2] - a[2], c[1] - a[1]),
    );
    for (const q of k.dot(new THREE.Vector3(...n)) > 0 ? [a, b, c] : [a, c, b]) {
      this.p.push(q[0], q[2], q[1]);
      this.n.push(...n);
      this.c.push(...f);
      this.u.push(0, 0);
    }
  }
  kugel([x, y, h], r, f, n = 8) {
    for (let j = 0; j < n / 2; j++)
      for (let i = 0; i < n; i++) {
        const p = (a, b) => {
          const [u, v] = [(a / n) * 2 * Math.PI, (b / (n / 2)) * Math.PI];
          return [x + r * Math.sin(v) * Math.cos(u), y - r * Math.sin(v) * Math.sin(u), h - r * Math.cos(v)];
        };
        const e = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)];
        this.viereck(...e, f, undefined, e.map((q) => [(q[0] - x) / r, (q[2] - h) / r, (q[1] - y) / r])); // prettier-ignore
      }
  }
  fertig() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    if (this.u.some(Boolean)) g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    return g;
  }
}

const leinwand = (b, h) => Object.assign(document.createElement('canvas'), { width: b, height: h });
const wuerfel = (saat) => () => ((saat = (saat * 16807) % 2147483647) - 1) / 2147483646;
export const JOCH = 8; // Ellen je Fensterachse
/** Hausteinwand mit Fenstern: 4 Achsen × 4 Geschosse; art 'erd' malt Türen und Bögen. → { bild, licht } */
export function wandstoff(art) {
  const N = 512,
    k = N / 4,
    [c, l] = [leinwand(N, art === 'erd' ? k : N), leinwand(N, art === 'erd' ? k : N)],
    [g, e] = [c.getContext('2d'), l.getContext('2d')],
    z = wuerfel(art === 'erd' ? 71 : 23),
    reihen = c.height / k;
  g.fillStyle = '#fff';
  g.fillRect(0, 0, N, c.height);
  e.fillStyle = '#000';
  e.fillRect(0, 0, N, c.height);
  for (let r = 0; r < c.height / 16; r++)
    for (let i = -1; i < 14; i++) {
      const b = 38;
      g.fillStyle = `rgba(${z() < 0.5 ? '150,120,80' : '255,250,235'},${0.05 + z() * 0.15})`;
      g.fillRect(i * b + (r % 2 ? 19 : 0) + 1, r * 16 + 1, b - 2, 14);
    }
  const bogen = (x, y, b, h, f) => {
    g.fillStyle = f;
    g.beginPath();
    g.moveTo(x, y + h);
    g.lineTo(x, y + b / 2);
    g.arc(x + b / 2, y + b / 2, b / 2, Math.PI, 0);
    g.lineTo(x + b, y + h);
    g.fill();
  };
  for (let r = 0; r < reihen; r++)
    for (let i = 0; i < 4; i++) {
      const [x, y] = [i * k, r * k];
      if (art === 'erd') {
        const tuer = i === 1;
        bogen(x + 22, y + 26, 84, 104, '#c9b48b');
        bogen(x + 30, y + 34, 68, 96, tuer ? '#6b4a2c' : '#4d5a60');
        if (!tuer) {
          e.fillStyle = '#ffc979';
          e.fillRect(x + 32, y + 62, 64, 62);
        }
      } else {
        bogen(x + 38, y + 24, 52, 76, '#d3bf97');
        bogen(x + 44, y + 30, 40, 68, '#46586a');
        g.fillStyle = '#e6d9ba';
        g.fillRect(x + 62, y + 32, 4, 66);
        g.fillStyle = '#cdb98f';
        g.fillRect(x + 34, y + 99, 60, 6);
        if (z() < 0.55) {
          e.fillStyle = z() < 0.5 ? '#ffc470' : '#ffdfa6';
          e.fillRect(x + 45, y + 36, 16, 60);
          e.fillRect(x + 67, y + 36, 16, 60);
        }
      }
    }
  const stoff = (q) => {
    const t = new THREE.CanvasTexture(q);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
  return { bild: stoff(c), licht: stoff(l) };
}
/** Namensschild, immer gleich groß im Bild */
export function schild(zeilen, { gross = 0.05, ton = '#fff6dd', grund = '#1d2a33d9' } = {}) {
  const c = leinwand(4, 4),
    g = c.getContext('2d'),
    art = (i) => `${i ? 500 : 700} ${i ? 34 : 44}px "Noto Serif Hebrew", "Frank Ruhl Libre", Georgia, serif`;
  const breit = Math.max(...zeilen.map((t, i) => ((g.font = art(i)), g.measureText(t).width))) + 44,
    hoch = 26 + zeilen.length * 48;
  Object.assign(c, { width: Math.ceil(breit), height: hoch });
  g.fillStyle = grund;
  g.beginPath();
  g.roundRect(0, 0, c.width, hoch, 18);
  g.fill();
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  zeilen.forEach((t, i) => {
    g.font = art(i);
    g.fillStyle = i ? '#e9d9a8' : ton;
    g.fillText(t, c.width / 2, 38 + i * 48);
  });
  const bild = new THREE.CanvasTexture(c);
  bild.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: bild, sizeAttenuation: false, depthTest: false, transparent: true, fog: false }),
  );
  s.center.set(0.5, 0);
  s.scale.set((gross * c.width) / 100, (gross * hoch) / 100, 1);
  s.renderOrder = 10;
  return s;
}
