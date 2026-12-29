// Tiere: Rumpf, Hals und Kopf als durchgehende Haut, Beine mit Gelenken, Hufe, Fell. Maße: L = Länge, H = Höhe, k = Dicke.
const { sin, cos, PI, abs, max, min, sqrt, exp, sign, hypot } = Math;
const stufe = (a, b, x) => {
  const t = max(0, min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const glocke = (x, m, s) => exp(-(((x - m) / s) ** 2));
const fest = (k) => () => [[k, 1]];
const grau = (h, w = 1) =>
  '#' +
  [h, h * (0.985 + 0.015 * w), h * (0.96 + 0.04 * w)]
    .map((k) =>
      Math.round(max(0, min(1, k)) * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
/** Weiche Kurve durch die Zeilen einer Tabelle (Catmull-Rom) */
function weich(T, v) {
  const t = max(0, min(1, v)) * (T.length - 1),
    i = min(T.length - 2, Math.floor(t)),
    s = t - i,
    [a, b, c, d] = [T[max(0, i - 1)], T[i], T[i + 1], T[min(T.length - 1, i + 2)]];
  return b.map(
    (_, q) =>
      0.5 *
      (2 * b[q] +
        (c[q] - a[q]) * s +
        (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * s * s +
        (3 * b[q] - a[q] - 3 * c[q] + d[q]) * s ** 3),
  );
}
/** Haut um eine Mittellinie in der Ebene des Tiers; T: [y, z, halbe Breite, nach oben, nach unten] */
function schlauch(b, name, T, nu, nv, gewicht, col, form = () => 0, mu = 3, mv = 4) {
  b.flaeche(
    name,
    (u, v) => {
      const [y, z, r, o, un] = weich(T, v),
        [y1, z1] = weich(T, v + 0.004),
        [y0, z0] = weich(T, v - 0.004),
        l = hypot(y1 - y0, z1 - z0) || 1,
        [ty, tz] = [(y1 - y0) / l, (z1 - z0) / l],
        a = -u * 2 * PI,
        f = 1 + form(a, v),
        c = cos(a),
        s = sin(a),
        // etwas kantiger als eine Ellipse
        q = 1 / (abs(c) ** 2.3 + abs(s) ** 2.3) ** (1 / 2.3),
        h = s * q * (s > 0 ? max(0, o) : max(0, un)) * f;
      return [c * q * max(0, r) * f, y + tz * h, z - ty * h];
    },
    nu,
    nv,
    (p, u, v) => gewicht(p, weich(T, v)[1], u, v),
    (p, u, v) => col(p, -u * 2 * PI, v, weich(T, v)[1]),
    { umkehr: true, mu, mv, fern: [12, 16] },
  );
}
/** Ohr als gewölbtes Blatt: Ansatz, Richtung, Länge, Breite; hohl: wohin die Muschel offen ist */
function ohr(b, stoff, von, ri, hohl, lang, breit, aussen, innen) {
  const n = hypot(...ri),
    d = ri.map((x) => x / n),
    k = d[0] * hohl[0] + d[1] * hohl[1] + d[2] * hohl[2],
    h0 = hohl.map((x, i) => x - k * d[i]),
    m = hypot(...h0),
    h = h0.map((x) => x / m),
    q = [d[1] * h[2] - d[2] * h[1], d[2] * h[0] - d[0] * h[2], d[0] * h[1] - d[1] * h[0]];
  for (const dick of [0, 1])
    b.flaeche(
      stoff,
      (u, v) => {
        const s = (u - 0.5) * 2,
          w = breit * sqrt(max(0, sin(PI * min(1, 0.16 + v * 0.84)))) * (1 - 0.25 * v),
          t = breit * 0.91 * (s * s - 1) * (1 - 0.6 * v) - dick * breit * 0.16 * (1 - s * s) * (1 - v);
        return von.map((x, i) => x + d[i] * lang * v + q[i] * s * w + h[i] * t);
      },
      6,
      8,
      fest('head'),
      dick ? aussen : (p, u, v) => (abs(u - 0.5) > 0.32 || v > 0.88 ? aussen : innen),
      { zu: false, umkehr: !!dick },
    );
}

export const TIERE = {
  schaf: { L: 1.0, H: 0.85, k: 0.2, art: 'schaf' },
  widder: { L: 1.08, H: 0.93, k: 0.215, art: 'schaf', gehoernt: true },
  ziege: { L: 0.95, H: 0.88, k: 0.155, art: 'ziege' },
  rind: { L: 1.85, H: 1.4, k: 0.33, art: 'rind' },
  rind_bikkurim: { L: 1.85, H: 1.4, k: 0.33, art: 'rind', schmuck: true },
  para: { L: 1.8, H: 1.36, k: 0.31, art: 'rind', rot: true },
  esel: { L: 1.35, H: 1.15, k: 0.225, art: 'esel' },
};
// [Höhe, Länge, halbe Breite, oben, unten], Höhe in H, Länge in L, der Rest in k
const RUMPF = {
  schaf: [
    [0.78, -0.545, 0.05, 0.05, 0.05],
    [0.77, -0.53, 0.55, 0.5, 0.55],
    [0.74, -0.46, 0.86, 0.72, 0.85],
    [0.725, -0.33, 0.97, 0.78, 1.0],
    [0.715, -0.12, 1.02, 0.78, 1.1],
    [0.71, 0.08, 1.02, 0.78, 1.12],
    [0.72, 0.24, 0.94, 0.8, 1.06],
    [0.75, 0.35, 0.78, 0.8, 0.96],
    [0.81, 0.44, 0.58, 0.64, 0.78],
    [0.89, 0.505, 0.44, 0.46, 0.6],
    [0.965, 0.555, 0.35, 0.34, 0.42],
    [1.015, 0.59, 0.27, 0.26, 0.3],
  ],
  ziege: [
    [0.8, -0.54, 0.05, 0.05, 0.05],
    [0.79, -0.525, 0.42, 0.42, 0.55],
    [0.765, -0.46, 0.68, 0.66, 0.86],
    [0.745, -0.33, 0.8, 0.74, 1.0],
    [0.735, -0.12, 0.9, 0.74, 1.14],
    [0.73, 0.08, 0.94, 0.76, 1.18],
    [0.735, 0.24, 0.84, 0.84, 1.1],
    [0.76, 0.35, 0.68, 0.82, 0.98],
    [0.82, 0.44, 0.48, 0.6, 0.78],
    [0.9, 0.505, 0.35, 0.42, 0.56],
    [0.97, 0.555, 0.29, 0.34, 0.4],
    [1.02, 0.59, 0.25, 0.28, 0.3],
  ],
  rind: [
    [0.81, -0.54, 0.05, 0.05, 0.05],
    [0.8, -0.53, 0.46, 0.38, 0.5],
    [0.775, -0.48, 0.74, 0.58, 0.82],
    [0.755, -0.37, 0.86, 0.62, 0.94],
    [0.74, -0.18, 0.88, 0.62, 1.02],
    [0.725, 0.04, 0.96, 0.68, 1.1],
    [0.73, 0.2, 0.88, 0.76, 1.06],
    [0.75, 0.32, 0.76, 0.84, 1.06],
    [0.79, 0.41, 0.56, 0.74, 1.02],
    [0.855, 0.485, 0.42, 0.52, 0.84],
    [0.935, 0.54, 0.34, 0.4, 0.58],
    [1.0, 0.58, 0.3, 0.32, 0.38],
  ],
  esel: [
    [0.81, -0.54, 0.05, 0.05, 0.05],
    [0.8, -0.525, 0.45, 0.45, 0.6],
    [0.775, -0.46, 0.74, 0.68, 0.9],
    [0.755, -0.34, 0.84, 0.7, 1.0],
    [0.74, -0.14, 0.86, 0.66, 1.06],
    [0.735, 0.06, 0.9, 0.68, 1.1],
    [0.74, 0.22, 0.82, 0.76, 1.06],
    [0.765, 0.34, 0.66, 0.78, 0.96],
    [0.82, 0.43, 0.48, 0.66, 0.8],
    [0.9, 0.5, 0.36, 0.5, 0.62],
    [0.98, 0.555, 0.3, 0.4, 0.46],
    [1.035, 0.59, 0.27, 0.32, 0.34],
  ],
};
// Kopf vom Genick zum Maul, Höhe in H, Länge in L ab dem Genick, Dicken in k
const KOPF = {
  schaf: [
    [1.0, 0.552, 0.03, 0.03, 0.03],
    [1.015, 0.565, 0.38, 0.32, 0.36],
    [1.03, 0.605, 0.42, 0.34, 0.46],
    [1.01, 0.65, 0.35, 0.33, 0.44],
    [0.975, 0.695, 0.27, 0.27, 0.34],
    [0.94, 0.735, 0.225, 0.2, 0.25],
    [0.92, 0.76, 0.19, 0.15, 0.18],
    [0.91, 0.772, 0.03, 0.03, 0.03],
  ],
  ziege: [
    [1.0, 0.55, 0.03, 0.03, 0.03],
    [1.015, 0.565, 0.4, 0.36, 0.38],
    [1.03, 0.605, 0.42, 0.36, 0.48],
    [1.005, 0.655, 0.34, 0.31, 0.45],
    [0.97, 0.7, 0.27, 0.26, 0.36],
    [0.935, 0.742, 0.22, 0.2, 0.26],
    [0.915, 0.766, 0.19, 0.15, 0.18],
    [0.905, 0.777, 0.03, 0.03, 0.03],
  ],
  rind: [
    [1.015, 0.553, 0.03, 0.03, 0.03],
    [1.03, 0.565, 0.33, 0.28, 0.34],
    [1.035, 0.6, 0.41, 0.31, 0.45],
    [1.01, 0.645, 0.36, 0.28, 0.46],
    [0.965, 0.695, 0.27, 0.23, 0.36],
    [0.925, 0.74, 0.245, 0.2, 0.26],
    [0.898, 0.77, 0.255, 0.19, 0.22],
    [0.884, 0.785, 0.17, 0.12, 0.13],
    [0.88, 0.79, 0.03, 0.03, 0.03],
  ],
  esel: [
    [1.03, 0.55, 0.03, 0.03, 0.03],
    [1.045, 0.565, 0.33, 0.34, 0.36],
    [1.05, 0.605, 0.39, 0.38, 0.52],
    [1.02, 0.66, 0.34, 0.36, 0.52],
    [0.965, 0.72, 0.27, 0.29, 0.38],
    [0.905, 0.775, 0.245, 0.23, 0.28],
    [0.872, 0.805, 0.24, 0.2, 0.23],
    [0.855, 0.82, 0.03, 0.03, 0.03],
  ],
};
// Beine: [Höhe in H, Lage in L, halbe Breite, halbe Tiefe in k, wie weit außen]
const VORN = [
    [0.045, 0.362, 0.125, 0.15, 0.94],
    [0.08, 0.354, 0.14, 0.155, 0.94],
    [0.12, 0.35, 0.1, 0.12, 0.93],
    [0.24, 0.349, 0.105, 0.125, 0.92],
    [0.29, 0.353, 0.15, 0.165, 0.92],
    [0.34, 0.348, 0.14, 0.165, 0.91],
    [0.45, 0.342, 0.185, 0.24, 0.88],
    [0.56, 0.336, 0.24, 0.38, 0.68],
    [0.65, 0.322, 0.24, 0.46, 0.55],
    [0.74, 0.31, 0.12, 0.3, 0.4],
  ],
  HINTEN = [
    [0.045, -0.36, 0.13, 0.155, 0.94],
    [0.08, -0.37, 0.145, 0.16, 0.94],
    [0.13, -0.381, 0.105, 0.125, 0.93],
    [0.25, -0.405, 0.11, 0.14, 0.92],
    [0.305, -0.42, 0.145, 0.2, 0.92],
    [0.36, -0.412, 0.135, 0.22, 0.91],
    [0.45, -0.375, 0.19, 0.29, 0.88],
    [0.55, -0.35, 0.27, 0.45, 0.76],
    [0.65, -0.35, 0.28, 0.56, 0.56],
    [0.75, -0.365, 0.14, 0.38, 0.42],
  ];

export function tier(b, { L, H, k, art, schmuck, rot, gehoernt }) {
  const nah = b.detail === 1,
    schaf = art === 'schaf',
    ziege = art === 'ziege',
    rind = art === 'rind',
    esel = art === 'esel',
    h = fest('head'),
    mass = (T) => T.map(([y, z, r, o, u]) => [y * H, z * L, r * k, o * k, u * k]),
    /** Locken: runde, dicht gedrängte Büschel, unregelmäßig versetzt; 0 … 1 */
    locke = (a, z) => {
      const p = a * 8 + 1.1 * sin(z * 29 + 1) + 0.5 * sin(a * 2 + z * 11),
        q = z * 58 + 0.9 * sin(a * 3 + 2) + 0.5 * sin(z * 17 + a);
      return 0.5 + 0.28 * sin(p) * cos(q) + 0.16 * sin(p * 0.5 + q * 0.7) + 0.1 * cos(p + q * 1.6);
    },
    // Fellfarbe: Bauch und Beine heller oder dunkler, feine Unruhe; die Grundfarbe kommt von der Instanz
    fell = (p, a, v, z) => {
      const unten = stufe(0.1, -0.9, sin(a)),
        zl = z / L;
      if (schaf) {
        const l = locke(a, z / L);
        return grau((nah ? 0.8 + 0.2 * l : 0.89) - 0.1 * unten, 1);
      }
      let g = 0.93 + 0.035 * sin(a * 3 + zl * 17) + 0.03 * sin(zl * 41 + a * 5);
      if (esel) {
        // Aalstrich und Schulterkreuz, heller Bauch
        g = 0.81 + 0.19 * unten;
        g -= 0.42 * glocke(sin(a), 1, 0.012) * stufe(-0.5, -0.45, zl);
        g -= 0.36 * glocke(zl, 0.3, 0.022) * stufe(-0.2, 0.2, sin(a));
      }
      if (rind) g -= 0.1 * unten * (rot ? 0 : 1) + 0.1 * stufe(0.38, 0.52, zl) * (rot ? 0 : 1);
      if (ziege) g -= 0.2 * glocke(sin(a), 1, 0.065);
      // Schulter und Flanke. Die Para behält ihre durchgehende rote Fellfarbe.
      if (!rot) g -= 0.077 * glocke(zl, 0.19, 0.117) * glocke(sin(a), -0.24, 0.6);
      return grau(g, rot ? 1 : 0.8);
    };
  schlauch(
    b,
    'gewand',
    mass(RUMPF[art]),
    schaf ? 46 : 32,
    schaf ? 50 : 34,
    (p, z) => {
      const v = stufe(-L * 0.2, L * 0.25, z),
        n = stufe(L * 0.36, L * 0.5, z),
        o = stufe(L * 0.555, L * 0.6, z);
      return [
        ['hips', (1 - v) * (1 - n)],
        ['chest', v * (1 - n)],
        ['neck', n * (1 - o)],
        ['head', n * o],
      ];
    },
    fell,
    (a, v) => {
      const zl = v - 0.5;
      // Schulterblatt und Keule treten hervor
      const seite = glocke(sin(a), -0.32, 0.55) * (glocke(v, 0.63, 0.08) + 1.15 * glocke(v, 0.25, 0.085));
      if (schaf) return (nah ? 0.135 : 0.04) * (locke(a, zl * 1.1) - 0.3) * stufe(1, 0.86, v) + 0.04 * seite;
      const flanke = glocke(v, 0.43, 0.15) * glocke(sin(a), 0, 0.56),
        rest = (rind || esel ? 0.18 : 0.16) * seite - flanke * (0.05 + 0.012 * cos(86 * v + sin(a) * 3));
      // Wamme des Rinds, Rippen und Flanke nur angedeutet, Zotteln der Ziege
      if (rind) return rest + 0.2 * glocke(sin(a), -1, 0.08) * glocke(v, 0.78, 0.13);
      return rest + (ziege ? 0.065 * abs(sin(a * 6 + v * 7)) * stufe(0.2, -0.7, sin(a)) : 0);
    },
    schaf ? 4 : 3,
    4,
  );
  // Kopf mit Stirn, Nasenrücken und Maul
  const maul = rind ? (rot ? '#b9836f' : '#a8958a') : esel ? '#f2ede4' : schaf ? '#cdb9a4' : '#c9bfb4',
    gesicht = schaf ? '#ddd0ba' : '#f2ede6';
  schlauch(
    b,
    schaf ? 'fest' : 'gewand',
    mass(KOPF[art]),
    nah ? 24 : 18,
    nah ? 26 : 16,
    h,
    (p, a, v) => {
      const s = sin(a);
      if (abs(s + 0.47) < 0.095 && v > 0.68) return rot ? '#ad705e' : '#715449';
      if (v > (esel ? 0.72 : 0.84)) return maul;
      if (rot) return gesicht;
      // Schatten am Augenrand, dunkler Nasenrücken der Ziege, hellere Eselsbrille
      if (abs(v - 0.37) < 0.096 && abs(s - 0.28) < 0.36) return esel ? '#fff9ed' : schaf ? '#ab9481' : '#c6afa0';
      if (ziege && v > 0.31 && s > 0.48 && s < 0.92) return '#a39380';
      return s < -0.75 ? '#cab7a4' : gesicht;
    },
    (a, v) =>
      -0.083 * glocke(sin(a), 0.28, 0.29) * glocke(v, 0.37, 0.082) +
      0.089 * glocke(sin(a), 0.61, 0.26) * glocke(v, 0.33, 0.095) +
      0.068 * glocke(sin(a), -0.16, 0.41) * glocke(v, 0.46, 0.094) -
      0.09 * glocke(sin(a), -0.47, 0.09) * stufe(0.65, 0.77, v),
  );
  if (schaf)
    b.kugel('gewand', [0, H * 1.045, L * 0.572], [k * 0.4, k * 0.36, k * 0.4], h, '#f2eee6', 18, 12, (p) => {
      const l = 0.92 + 0.2 * locke(Math.atan2(p[2], p[0]), p[1] * 0.25);
      return p.map((q) => q * l);
    });
  for (const x of [-1, 1]) {
    const K = KOPF[art],
      an = (v) => mass([weich(K, v)])[0],
      [ay, az, ar] = an(0.37);
    if (nah) {
      // Querovale Pupille mit irisfarbenem Saum und kleinem Glanz an der Hornhaut.
      const auge = ay + k * 0.1;
      b.kugel(
        'auge',
        [x * ar * 0.916, auge, az],
        [k * 0.055, k * 0.062, k * 0.086],
        h,
        ([px, py, pz]) => {
          if (py > auge + k * 0.031 && x * px > ar * 0.99 && pz > az) return '#c7ae89';
          return abs(py - auge) < k * 0.021 && abs(pz - az) < k * 0.064 ? '#130d0a' : ziege ? '#a5793f' : '#563722';
        },
        10,
        8,
      );
      // Lider: schmaler Wulst um das Auge
      b.rohr(
        'fest',
        Array.from({ length: 9 }, (_, i) => {
          const w = (i / 8) * 2 * PI;
          return [x * (ar * 0.943 + k * 0.004), ay + k * 0.1 + sin(w) * k * 0.064, az + cos(w) * k * 0.092];
        }),
        [k * 0.014],
        h,
        rot ? '#8f3c28' : esel ? '#e9e3d8' : '#6d5b4d',
        5,
        16,
      );
      const [ny, nz, nr] = an(rind ? 0.89 : 0.9);
      b.kugel(
        'fest',
        [x * nr * 0.68, ny + k * 0.078, nz + k * 0.066],
        [k * 0.052, k * 0.031, k * 0.045],
        h,
        (p, u, v) => (rot ? '#602312' : v > 0.77 ? '#4a3228' : '#211815'),
        8,
        5,
        ([a, c, d]) => [a, c + x * a * 0.49, d - x * a * 0.58],
      );
    }
    const [oy, oz, or] = an(0.15);
    if (esel)
      ohr(b, schaf ? 'fest' : 'gewand', [x * k * 0.2, oy + k * 0.28, oz], [x * 0.24, 1, -0.05], [x * 0.35, 0.1, 1], k * 1.25, k * 0.2, '#e4dfd6', '#cbbfb2'); // prettier-ignore
    else if (ziege)
      ohr(b, schaf ? 'fest' : 'gewand', [x * or * 0.85, oy + k * 0.05, oz], [x * 0.75, -0.75, 0.1], [x * 0.2, 0.2, 1], k * 1.05, k * 0.2, '#efe9e1', '#d8c3b4'); // prettier-ignore
    else
      ohr(b, schaf ? 'fest' : 'gewand', [x * or * 0.8, oy + k * 0.12, oz], [x, schaf ? -0.35 : -0.06, -0.1], [0, 0.15, 1], k * (schaf ? 0.62 : 0.66), k * 0.17, schaf ? '#d9ccb6' : '#efe9e1', '#d3b8a8'); // prettier-ignore
    if (ziege)
      b.rohr(
        'fest',
        [
          [x * k * 0.18, oy + k * 0.26, oz + L * 0.02],
          [x * k * 0.27, oy + k * 0.85, oz - L * 0.02],
          [x * k * 0.42, oy + k * 1.3, oz - L * 0.1],
          [x * k * 0.62, oy + k * 1.42, oz - L * 0.2],
        ],
        [k * 0.13, k * 0.105, k * 0.075, k * 0.02],
        h,
        (p, u, v) => (Math.floor(v * 26) % 2 ? '#7a6a56' : '#5d5042'),
        8,
        24,
        { flach: 0.75, bezug: [1, 0, 0] },
      );
    // Der Widder: gewundene Hörner, vom Scheitel nach hinten hinab und am Ohr vorbei wieder nach vorn
    if (gehoernt)
      b.rohr(
        'fest',
        Array.from({ length: 13 }, (_, i) => {
          const u = i / 12,
            w = 2.05 - u * 5.5,
            r = k * (0.46 - 0.2 * u);
          return [x * k * (0.17 + 0.52 * u ** 0.8), oy + k * 0.02 + Math.sin(w) * r, oz - k * 0.12 + Math.cos(w) * r];
        }),
        Array.from({ length: 7 }, (_, i) => k * (0.15 - 0.021 * i) * (1 + 0.08 * cos(PI * i))),
        h,
        (p, u, v) => (Math.floor(v * 30) % 2 ? '#a08b6c' : '#85714f'),
        8,
        36,
        { flach: 0.8, bezug: [1, 0, 0] },
      );
    if (rind)
      b.rohr(
        schmuck ? 'gold' : 'fest',
        [
          [x * k * 0.24, oy + k * 0.2, oz + L * 0.008],
          [x * k * 0.62, oy + k * 0.3, oz + L * 0.012],
          [x * k * 0.92, oy + k * 0.55, oz + L * 0.025],
          [x * k * 0.92, oy + k * 0.95, oz + L * 0.035],
        ],
        [k * 0.11, k * 0.095, k * 0.065, k * 0.015],
        h,
        schmuck ? 'gold' : (p, u, v) => (rot ? '#a8553a' : v > 0.8 ? '#5a4a3b' : v > 0.55 ? '#b7a788' : '#d8cbb0'),
        10,
        14,
        { bezug: [0, 0, 1] },
      );
    for (const [v, T] of [
      ['fl', VORN],
      ['hl', HINTEN],
    ]) {
      const s = x > 0 ? 'L' : 'R',
        X = x * L * 0.13 * (rind ? 0.92 : 0.84),
        o = v === 'fl' ? 0.27 : 0.3,
        dick = schaf ? 1.05 : ziege ? 1.15 : 1;
      b.ringe(
        schaf ? 'fest' : 'gewand',
        T.map(([y, z, rx, rz, w]) => [y * H, rx * k * dick, rz * k * dick, z * L, X * w]),
        nah ? 14 : 10,
        (p) => [
          [v === 'fl' ? 'chest' : 'hips', stufe(H * 0.55, H * 0.68, p[1])],
          [v + '1' + s, (1 - stufe(H * 0.55, H * 0.68, p[1])) * stufe(H * (o - 0.045), H * (o + 0.045), p[1])],
          [v + '2' + s, 1 - stufe(H * (o - 0.045), H * (o + 0.045), p[1])],
        ],
        (p) =>
          schaf
            ? '#d2c5ae'
            : grau((esel ? 0.96 : 0.9) - (rot || esel ? 0 : 0.2 * stufe(H * 0.3, H * 0.08, p[1])), rot ? 1 : 0.8),
        { unterteil: 2 },
      );
      // Paarhufer mit zwei Klauen, der Esel mit einem Huf
      const [, hz] = T[0];
      for (const q of esel ? [0] : [-1, 1])
        b.ringe(
          'fest',
          [
            [0, 0.001, 0.001, hz * L + k * 0.05, X * 0.94 + q * k * 0.075],
            [0.001, esel ? k * 0.19 : k * 0.085, k * 0.2, hz * L + k * 0.05, X * 0.94 + q * k * 0.075],
            [H * 0.03, esel ? k * 0.165 : k * 0.08, k * 0.165, hz * L + k * 0.02, X * 0.94 + q * k * 0.068],
            [H * 0.056, esel ? k * 0.13 : k * 0.07, k * 0.13, hz * L, X * 0.94 + q * k * 0.055],
          ],
          nah ? 9 : 6,
          fest(v + '2' + s),
          (p) => (rot ? '#8a3f2a' : p[1] > H * 0.04 ? '#675747' : p[1] < H * 0.012 ? '#302924' : '#493c32'),
          { unterteil: 1 },
        );
    }
  }
  // Schwanz: beim Schaf die breite Fettquaste (Wajikra 3:9), bei der Ziege kurz, sonst lang mit Quaste
  if (schaf)
    b.flaeche(
      'gewand',
      (u, v) => {
        const a = -u * 2 * PI,
          r = sin(PI * min(1, 0.1 + v * 0.9)) ** 0.6 * (0.62 + 0.5 * sin(v * PI * 0.9)),
          f = 1 + 0.12 * (locke(a, v * 0.8) - 0.3);
        return [
          cos(a) * r * k * 0.62 * f * (1 - 0.3 * glocke(abs(cos(a)), 0, 0.25) * stufe(0.5, 1, v)),
          H * (0.82 - 0.4 * v) - 0.02 * H * (1 - abs(cos(a))) * v,
          -L * (0.505 + 0.055 * sin(v * PI * 0.8)) + sin(a) * r * k * 0.24 * f,
        ];
      },
      24,
      18,
      (p) => [
        ['tail', stufe(0.85, 0.7, p[1] / H)],
        ['hips', stufe(0.7, 0.85, p[1] / H)],
      ],
      (p, u, v) => grau(nah ? 0.83 + 0.15 * locke(-u * 2 * PI, v * 0.8) : 0.89),
    );
  else
    b.rohr(
      'gewand',
      ziege
        ? [
            [0, H * 0.83, -L * 0.51],
            [0, H * 0.9, -L * 0.56],
            [0, H * 0.93, -L * 0.61],
          ]
        : [
            [0, H * 0.84, -L * 0.515],
            [0, H * 0.79, -L * 0.555],
            [0, H * 0.6, -L * 0.572],
            [0, H * 0.38, -L * 0.57],
          ],
      ziege ? [k * 0.2, k * 0.2, k * 0.06] : [k * 0.13, k * 0.085, k * 0.06, k * 0.045],
      fest('tail'),
      '#e9e4dc',
      8,
      10,
    );
  if (rind || esel)
    b.ringe(
      'fest',
      [
        [H * 0.2, 0.001, 0.001],
        [H * 0.24, k * 0.07, k * 0.07],
        [H * 0.32, k * 0.12, k * 0.11],
        [H * 0.39, k * 0.075, k * 0.07],
        [H * 0.42, k * 0.03, k * 0.03],
      ].map((r) => [...r, -L * 0.57]),
      10,
      fest('tail'),
      rot ? '#a8452a' : '#5a4b3d',
      { falten: (a, y) => 0.14 * cos(a * 5 + y * 20) },
    );
  if (schmuck)
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * 2 * PI;
      b.kugel(
        'fest',
        [cos(a) * k * 0.44, H * 1.03 + k * 0.34 + 0.02 * sin(i * 2.7), L * 0.578 + sin(a) * k * 0.4],
        [k * 0.15, k * 0.05, k * 0.075],
        h,
        ['#7f8f62', '#9aa67c', '#6c7c50'][i % 3],
        6,
        4,
      );
    }
  if (ziege)
    b.rohr(
      'gewand',
      [
        [0, H * 0.925, L * 0.715],
        [0, H * 0.86, L * 0.71],
        [0, H * 0.79, L * 0.695],
      ],
      [k * 0.13, k * 0.1, k * 0.015],
      h,
      '#d9d0c4',
      8,
      8,
    );
  if (esel)
    // Stehmähne vom Schopf bis zum Widerrist
    b.flaeche(
      'fest',
      (u, v) => {
        const [y, z, , o] = mass([weich(RUMPF.esel, 1 - v * 0.36)])[0],
          s = (u - 0.5) * 2,
          hoch = k * 0.3 * stufe(0, 0.12, v) * stufe(1, 0.8, v) * (1 - s * s) * (0.88 + 0.12 * sign(sin(v * 150)));
        return [s * k * 0.075, y + (o * 0.93 + hoch) * 0.72, z - (o * 0.93 + hoch) * 0.62 * (1 - v)];
      },
      4,
      40,
      (p) => [
        ['chest', stufe(L * 0.5, L * 0.36, p[2])],
        ['neck', stufe(L * 0.36, L * 0.5, p[2]) * (1 - stufe(L * 0.52, L * 0.58, p[2]))],
        ['head', stufe(L * 0.52, L * 0.58, p[2])],
      ],
      '#5f574d',
      { zu: false, umkehr: true },
    );
}
