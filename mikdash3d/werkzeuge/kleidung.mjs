// Kleidung der Figuren: Gewänder der Kohanim, des Hohepriesters, der Leviten und der Pilger. Maße in Metern.
// Belege und Annahmen je Stück: QUELLEN.md, Abschnitt »Gewänder, Menschen und Tiere«.
const { sin, cos, asin, PI, abs, max, min, sqrt, exp } = Math;
const stufe = (a, b, x) => {
  const t = max(0, min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const glocke = (x, m, s) => exp(-(((x - m) / s) ** 2));
const mische = (a, b, t) => a + (b - a) * t;
const fest = (k) => () => [[k, 1]];
/** Durch eine Tabelle [Stelle, Werte …] gleiten */
const gleite = (T, x) => {
  let i = 0;
  while (i < T.length - 2 && x > T[i + 1][0]) i++;
  // halb gerade, halb weich: Ganz weich stünde die Fläche an den Stützstellen still und hätte dort keine Richtung
  const g = max(0, min(1, (x - T[i][0]) / (T[i + 1][0] - T[i][0]))),
    t = 0.5 * g + 0.5 * stufe(0, 1, g);
  return T[i].slice(1).map((w, k) => mische(w, T[i + 1][k + 1], t));
};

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
export const armGewicht = (s) => (p) => {
  const e = stufe(1.2, 1.06, p[1]),
    h = 0.5 * stufe(0.91, 0.865, p[1]) + 0.5 * stufe(0.862, 0.835, p[1]),
    c = stufe(1.36, 1.45, p[1]) * 0.45;
  return [
    ['upperArm' + s, (1 - e) * (1 - c)],
    ['chest', c],
    ['foreArm' + s, e * (1 - h)],
    ['hand' + s, e * h],
  ];
};

/**
 * Faltenwurf: Der Stoff fällt vom Gürtel in Röhren herab, die nach unten weiter werden, jede anders tief;
 * über dem Gürtel nur feine Züge. n Falten im Umlauf, st = Tiefe am Saum als Anteil der Weite.
 */
const falten =
  (n, st, ph = 0) =>
  (a, y) => {
    const t = 0.3 * stufe(1.1, 1.0, y) + 0.7 * stufe(1.0, 0.25, y),
      w = a * n + ph + 0.5 * sin(a * 2 + ph) + 0.35 * sin(a * 3 + y * 2.4),
      rund = 1 - 1.9 * abs(sin(w / 2)) ** 1.35, // runde Rücken, enge Täler
      tief = 0.72 + 0.28 * sin(a * 3 + ph * 2 + 1),
      oben = 0.011 * stufe(1.1, 1.16, y) * stufe(1.42, 1.24, y) * sin(a * n * 1.0 + 2 * sin(y * 9 + a));
    // Feine Schrägzüge zum Awnet und flachere Nebenfalten zwischen den langen Falten.
    const zug = 0.023 * glocke(y, 1.18, 0.097) * sin(76 * y + 5 * sin(a * 2 + 0.5) + cos(7 * a)),
      neben = 0.021 * t * cos(2 * w + 2 * sin(4 * y + a));
    return t * st * tief * rund + oben + neben + zug;
  };
/** Kutonet und die Hemdkleider: bis über die Ferse; bausch: über dem Gürtel etwas weiter */
export function kutte(b, name, { saum = 0.07, col = 'leinen', weite = 1, st = 0.075, webart = false, bausch = true }) {
  const fall = falten(10, st),
    v = bausch ? 1 : 0,
    r = [
      [saum, 0.215, 0.18],
      [0.25, 0.202, 0.17],
      [0.5, 0.184, 0.153],
      [0.78, 0.174, 0.141],
      [0.98, 0.166, 0.128],
      [1.1, 0.15, 0.112],
      [1.165, 0.158 + 0.008 * v, 0.116 + 0.012 * v],
      [1.22, 0.168 + 0.005 * v, 0.119 + 0.008 * v],
      [1.3, 0.184, 0.122],
      [1.38, 0.197, 0.113],
      [1.435, 0.153, 0.09],
      [1.47, 0.078, 0.07],
      [1.5, 0.06, 0.062],
    ];
  b.ringe(
    name,
    r.filter((x) => x[0] >= saum).map(([y, x, z]) => [y, x * weite, z * weite]),
    60,
    rumpfGewicht,
    // Kästchen (Taschbez) deutet die Stoffkarte an; hier nur ein Hauch heller und dunkler
    webart
      ? (p, u) => {
          const y = p[1],
            tiefe = fall(-2 * PI * u, y);
          if (y < saum + 0.003 || y > 1.485) return '#e0d6c5';
          if (tiefe < -0.032 || abs(y - 1.11) < 0.049) return '#dfd6c8';
          return tiefe > 0.012 ? '#faf7f0' : '#f1ecdf';
        }
      : col,
    { falten: fall, unterteil: 2, mu: 5, mv: 7, fern: [20, 12] },
  );
}
/** Ärmel: eigens gewebt und angenäht, bis zur Handwurzel, so weit wie die Hand (Rambam, Klei HaMikdasch 8:16–17) */
export function aermel(b, name, { ende = 0.865, col = 'leinen', weit = 1 }) {
  for (const s of ['L', 'R']) {
    const x = s === 'L' ? 1 : -1,
      l = [
        [1.452, 0.0005, 0.0005, 0, 0.128],
        [1.449, 0.024, 0.04, 0, 0.134],
        [1.432, 0.047, 0.06, 0, 0.153],
        [1.39, 0.062, 0.068, 0, 0.182],
        [1.28, 0.057, 0.063, 0, 0.2],
        [1.13, 0.054, 0.058, -0.005, 0.215],
        [1.0, 0.054, 0.057, 0.002, 0.224],
        [0.865, 0.057, 0.061, 0.01, 0.232],
      ].filter((r) => r[0] >= ende - 0.01);
    b.ringe(
      name,
      l.reverse().map(([y, a, c, z, m], i) => [y, a * (i < 2 ? weit : 1), c * (i < 2 ? weit : 1), z, m * x]),
      20,
      armGewicht(s),
      col,
      {
        // Querzüge in der Ellenbeuge, sonst lange weiche Falten
        falten: (a, y) =>
          0.045 * cos(a * 4 + y * 9 + x) + 0.03 * cos(a * 7 - y * 14) + 0.085 * glocke(y, 1.12, 0.093) * sin(y * 85 + 2 * sin(a)) + 0.035 * glocke(y,0.93,0.06) * sin(y*94 + 3*a), // prettier-ignore
        unterteil: 3,
        mu: 2,
        mv: 5,
        fern: [8, 7],
      },
    );
  }
}
/** Einfacher Gürtel */
export function guertel(b, col) {
  b.ringe(
    'fest',
    [
      [1.055, 0.156, 0.118],
      [1.062, 0.174, 0.136],
      [1.085, 0.177, 0.139],
      [1.108, 0.174, 0.136],
      [1.116, 0.156, 0.12],
    ],
    40,
    rumpfGewicht,
    col,
    { unterteil: 1, fern: [16, 4] },
  );
  b.kugel('fest', [0.05, 1.084, 0.135], [0.026, 0.022, 0.016], fest('spine'), col, 9, 6);
  for (const [x, l] of [
    [0.04, 0.2],
    [0.066, 0.17],
  ])
    b.flaeche(
      'fest',
      (u, v) => [x + (u - 0.5) * 0.026 + v * 0.01, 1.075 - v * l, 0.148 + 0.02 * v + 0.004 * sin(v * 8 + x * 50)],
      2,
      8,
      rockGewicht,
      col,
      { zu: false },
    );
}
/**
 * Awnet: drei Finger breit, 32 Ellen lang, Windung über Windung (Rambam 8:19), in Höhe der Ellenbogen (10:2; Sewachim 18b).
 * Die herabhängenden Enden nach Josephus, Altertümer 3,7,2.
 */
export function awnet(b, bunt) {
  const M = ['#ede3cc', '#36518a', '#703358', '#9c3834'],
    muster = (p, u, v) =>
      bunt ? M[[1, 0, 3, 2, 0, 1][Math.min(5, Math.floor(v * 6))]] : v % 0.34 < 0.17 ? '#efe8d8' : '#e6decb';
  b.ringe(
    'fest',
    [
      [1.09, 0.15, 0.112],
      [1.096, 0.171, 0.133],
      [1.115, 0.179, 0.141],
      [1.121, 0.176, 0.138],
      [1.142, 0.181, 0.143],
      [1.16, 0.173, 0.135],
      [1.167, 0.155, 0.118],
    ],
    72,
    rumpfGewicht,
    muster,
    { unterteil: 1, hart: true, fern: [20, 3] },
  );
  b.kugel(
    'fest',
    [0.02, 1.127, 0.142],
    [0.036, 0.033, 0.019],
    fest('spine'),
    bunt ? (p, u, v) => M[[1, 0, 2, 3, 0, 1][Math.min(5, Math.floor(6 * v))]] : '#e9e1d0',
    12,
    8,
  );
  for (const [x, l] of [
    [-0.004, 0.96],
    [0.05, 0.99],
  ])
    b.flaeche(
      'fest',
      (u, v) => {
        const s = u - 0.5;
        return [
          x + s * mische(0.034, 0.058, stufe(0, 0.12, v)) + v * 0.012 + 0.006 * sin(v * 5 + x * 60),
          1.12 - v * l,
          0.15 + 0.05 * v + 0.007 * sin(v * 9 + x * 40) + 0.006 * cos(s * PI * 2) * (1 - v * 0.6),
        ];
      },
      6,
      24,
      rockGewicht,
      (p, u, v) =>
        bunt ? M[[1,0,2,3,0,1][Math.min(5,Math.floor(u*6))]] : v % 0.12 < 0.06 ? '#efe8d8' : '#e9e1d0', // prettier-ignore
      { zu: false, hart: true, fern: [2, 10] },
    );
}
/**
 * Gewickelte Kopfbedeckung aus lagen Bahnen. Der Hohepriester wickelt sie wie einen Verband (kreuz: über der Stirn
 * überkreuzt), die übrigen Kohanim wie einen Hut, daher Migbaat (Rambam 8:2); beide 16 Ellen lang (8:19).
 */
export function wickel(b, name, { hoch, breit = 1, col = 'leinen', spitz = 0, lagen = 6, kreuz = false, ab = 1.676 }) {
  const lage = (a, v) => {
    const q =
        v * lagen +
        0.14 * sin(a * 2 + v * 5) * sin(PI * v) +
        (kreuz ? 0.9 * (1 - abs(sin(a / 2 - PI / 4))) * (1 - v) : -a / (2 * PI)),
      i = q - Math.floor(q);
    return [i, (4 * i * (1 - i)) ** 0.6];
  };
  b.flaeche(
    name,
    (u, v) => {
      const a = -u * 2 * PI,
        h = v * PI * 0.5,
        [, wulst] = lage(a, v),
        w = 1 + 0.032 * (wulst - 0.35) * (1 - v * 0.55) + 0.007 * sin(9 * a + 3 * v),
        r = max(0.001, cos(h) ** (0.55 + spitz * 0.6)),
        saum = v < 0.03 ? 0.93 : 1;
      return [
        cos(a) * 0.089 * breit * w * r * saum,
        ab + sin(h) * hoch + 0.012 * sin(a) * (1 - v) + 0.002 * wulst * v + 0.007 * sin(a + 5 * v) * (1 - v),
        0.006 + sin(a) * 0.107 * breit * w * r * saum,
      ];
    },
    36,
    lagen * 4,
    fest('head'),
    (p, u, v) => (b.detail === 1 && lage(-u * 2 * PI, v)[0] < 0.12 ? '#d8cfbd' : col),
    { fern: [14, 7] },
  );
}
/** Enges Tuch, das das Haar ganz bedeckt, mit Halstuch */
export function untertuch(b, col) {
  b.flaeche(
    'fest',
    (u, v) => {
      const a = -u * 2 * PI,
        h = v * PI * 0.5,
        vorn = max(0, sin(a)),
        f = 1 + 0.012 * sin(v * 24 + 3 * cos(a)) * (1 - v);
      return [
        cos(a) * 0.086 * cos(h) ** 0.7 * f,
        1.6 + 0.09 * vorn ** 0.6 + sin(h) * (0.168 - 0.09 * vorn ** 0.6),
        0.008 + sin(a) * 0.104 * cos(h) ** 0.7 * f,
      ];
    },
    30,
    14,
    fest('head'),
    col,
    { fern: [10, 5] },
  );
  b.ringe(
    'fest',
    [
      [1.44, 0.088, 0.086],
      [1.49, 0.068, 0.07, 0.002],
      [1.53, 0.066, 0.07, 0.004],
      [1.565, 0.07, 0.076, 0.004],
    ],
    24,
    (p) => [
      ['neck', 1 - stufe(1.5, 1.57, p[1])],
      ['head', stufe(1.5, 1.57, p[1])],
    ],
    col,
    { falten: (a, y) => 0.05 * sin(y * 95 + 2 * sin(a)), unterteil: 4 },
  );
}

// So weit nach vorn und hinten reicht der Umhang in jeder Höhe, damit Hemd und Gürtel darunter Platz haben
const HINTEN = [
    [0.3, 0.232],
    [0.5, 0.21],
    [0.78, 0.19],
    [1.0, 0.17],
    [1.2, 0.158],
    [1.36, 0.142],
  ],
  VORN = [
    [0.3, 0.222],
    [0.5, 0.2],
    [0.78, 0.178],
    [1.0, 0.162],
    [1.2, 0.152],
    [1.36, 0.132],
  ];
/**
 * Umhang aus einem viereckigen Tuch: Rücken, über die Schultern gelegt, vorn zwei Bahnen; die Arme bleiben frei.
 * An den vier Ecken Zizit mit einem Faden Techelet (Bamidbar 15:38; Dewarim 22:12).
 */
export function umhang(b, name, { col, streifen, kopfbedeckt = false, lang = 0.42, zizit = true }) {
  const grat = (x) => 1.507 - 0.3 * abs(x) - 0.03 * stufe(0.15, 0.215, abs(x)),
    hals = (x) => 0.082 * sqrt(max(0, 1 - (x / 0.082) ** 2)),
    /** x quer, v vom Schultergrat zum Saum, r = -1 Rücken, +1 vorn; w = Wurf der Falten */
    bahn = (x, v, r, w, saum) => {
      const y0 = grat(x),
        y1 = 1.36,
        z0 = r < 0 ? -hals(x) : 0,
        tief = (y) => r * gleite(r < 0 ? HINTEN : VORN, y)[0] * (1 - 0.34 * min(1, abs(x) / 0.23) ** 3),
        m = 0.16;
      if (v < m) {
        const q = (v / m) * PI * 0.5;
        return [y0 - (y0 - y1) * (1 - cos(q)), z0 + (tief(y1) - z0) * sin(q) + r * w * 0.45 * sin(q)];
      }
      const t = (v - m) / (1 - m),
        y = y1 - (y1 - saum) * t;
      return [y, tief(y) + r * w * (0.45 + 0.55 * t)];
    },
    ruecken = (u, v) => {
      const s = (u - 0.5) * 2,
        x = s * mische(0.212, 0.25, stufe(0.1, 1, v)),
        w = 0.013 * (1 - 1.7 * abs(sin(s * 6.2 + 0.7 * sin(v * 4 + s))) ** 1.3) + 0.006 * sin(s * 3 - v * 5),
        [y, z] = bahn(x, v, -1, w, lang - 0.012 * s * s);
      return [x + 0.006 * sin(v * 6 + s * 5) * v, y, z];
    },
    vorne = (r) => (u, v) => {
      const innen = mische(0.066, 0.092, stufe(0, 0.3, v)) + 0.01 * sin(v * 5 + r),
        aussen = mische(0.212, 0.19, stufe(0, 0.25, v)) + 0.022 * stufe(0.4, 1, v),
        x = mische(innen, aussen, u),
        w = 0.011 * (1 - 1.8 * abs(sin(u * 8.4 + 0.5 * sin(v * 5 + r))) ** 1.3),
        [y, z] = bahn(x, v, 1, w, lang - 0.03 * (1 - u));
      return [r * x, y, z];
    },
    gewicht = (p) => rumpfGewicht([p[0] * 0.78, max(p[1], 0.75), p[2]]),
    // Streifen nahe dem Saum
    farbe = (p, u, v) => (streifen && (abs(v - 0.93) < 0.02 || abs(v - 0.865) < 0.017) ? streifen : col),
    o = { zu: false, mv: 6 };
  b.flaeche(name, ruecken, 30, 32, gewicht, farbe, { ...o, mu: 3, fern: [9, 12] });
  for (const r of [-1, 1])
    b.flaeche(name, vorne(r), 10, 32, gewicht, farbe, { ...o, mu: 1, umkehr: r > 0, fern: [3, 12] });
  if (zizit)
    for (const [x, y, z] of [
      ruecken(0.03, 0.985),
      ruecken(0.97, 0.985),
      vorne(-1)(0.06, 0.985),
      vorne(1)(0.06, 0.985),
    ]) {
      const an = (p) => rumpfGewicht([p[0] * 0.78, 0.75, p[2]]);
      // Geknotetes Stück, darunter die acht Fäden, hier vier
      b.rohr('fest', [[x, y + 0.01, z], [x, y - 0.045, z]], [0.0042, 0.0036], an, '#efe9db', 5, 2); // prettier-ignore
      for (let i = 0; i < 4; i++)
        b.rohr(
          'fest',
          [
            [x, y - 0.045, z],
            [x + (i - 1.5) * 0.008, y - 0.14, z + 0.004 * (i % 2)],
          ],
          [0.0021],
          an,
          i ? '#f3eee2' : 'techelet',
          4,
          1,
        );
    }
  if (!kopfbedeckt) return;
  // Schleier oder über den Kopf gezogenes Tuch: vom Scheitel über die Schläfen auf die Schultern
  const T = [
    // Höhe von oben nach unten: halbe Breite, vorn und hinten, Mitte, halbe Öffnung vor dem Gesicht
    [0, 1.783, 0.002, 0.002, 0.0, 0.0],
    [0.08, 1.776, 0.05, 0.062, 0.002, 0.0],
    [0.17, 1.748, 0.083, 0.102, 0.004, 0.0],
    [0.25, 1.709, 0.098, 0.119, 0.005, 0.0],
    [0.29, 1.688, 0.101, 0.121, 0.004, 0.5],
    [0.4, 1.63, 0.105, 0.121, 0.0, 0.92],
    [0.54, 1.55, 0.103, 0.115, -0.004, 1.0],
    [0.66, 1.495, 0.125, 0.12, -0.006, 0.98],
    [0.76, 1.462, 0.2, 0.146, -0.004, 0.82],
    [0.88, 1.402, 0.28, 0.182, 0, 0.76],
    [1, 1.27, 0.296, 0.21, 0, 0.72],
  ];
  b.flaeche(
    name,
    (u, v) => {
      const [y, rx, rz, mz, auf] = gleite(T, v),
        a = (u - 0.5) * 2 * (PI - auf) + PI,
        unten = stufe(0.45, 1, v),
        f = 1 + (0.012 + 0.05 * unten) * sin(a * 8 + 1.2 * sin(v * 7 + a)) * stufe(0.1, 0.3, v);
      return [sin(a) * rx * f, y + 0.03 * unten * cos(a), mz + cos(a) * rz * f];
    },
    36,
    25,
    (p) => {
      const o = stufe(1.47, 1.6, p[1]),
        c = stufe(0.12, 0.24, abs(p[0])) * (1 - o) * 0.2;
      return [
        ['head', o],
        ['chest', (1 - o) * (1 - c)],
        [p[0] > 0 ? 'upperArmL' : 'upperArmR', c],
      ];
    },
    (p, u, v) => (streifen && abs(v - 0.955) < 0.016 ? streifen : col),
    { zu: false, umkehr: true, mu: 4, mv: 3, fern: [12, 10] },
  );
}
export function hohepriester(b) {
  const SCHOHAM = '#17161a',
    // Farben nach Bamidbar Rabba 2:7: rot, grün, Bareket weiß-schwarz-rot (hier das Rote), Himmel, dunkles Blau, weiß,
    // Leschem wie Sapir, Schewo zwischen Weiß und Schwarz, Achlama wie klarer Wein, Tarschisch, Schoham schwarz, Jaschpe bunt
    STEINE = [
      '#a3232c',
      '#3f8f4a',
      '#c9b4ae',
      '#6fa8d8',
      '#1f3570',
      '#eeeeea',
      '#2d4f9c',
      '#8b8a88',
      '#c98aa0',
      '#7fc0b4',
      SCHOHAM,
      '#a88a5a',
    ],
    T = 'techelet',
    E = ['gold', 'techelet', 'gold', 'argaman', 'gold', 'schani', 'gold', '#efe9da'];
  // Meil: ganz Techelet, ohne Ärmel, nur am Hals verbunden und darunter in zwei Flügel geteilt, vorn und hinten;
  // am Saum jedes Flügels 36 Schellen zwischen 36 Granatäpfeln (Rambam 9:3–4; Schemot 28:31–35; Sewachim 88b)
  const mr = [
      [0.3, 0.234, 0.2],
      [0.5, 0.208, 0.178],
      [0.78, 0.191, 0.158],
      [0.98, 0.179, 0.142],
      [1.1, 0.165, 0.128],
      [1.2, 0.178, 0.136],
      [1.3, 0.198, 0.136],
      [1.385, 0.205, 0.122],
      [1.44, 0.154, 0.098],
      [1.468, 0.09, 0.08],
    ],
    wurf = falten(9, 0.06),
    /** halbe Breite eines Flügels als Winkel: oben geschlossen, ab der Achsel mit Schlitz */
    halb = (y) => PI / 2 - 0.2 * stufe(1.425, 1.36, y) - 0.05 * stufe(0.9, 0.3, y),
    fluegel = (vorn) => (u, v) => {
      const y = 1.468 - v * (1.468 - 0.3),
        [rx, rz] = gleite(mr, y),
        a = (vorn ? PI / 2 : -PI / 2) + (u - 0.5) * 2 * halb(y),
        f = 1 + wurf(a, y);
      return [cos(a) * rx * f, y, sin(a) * rz * f];
    };
  for (const vorn of [true, false]) {
    b.flaeche('fest', fluegel(vorn), 36, 32, rumpfGewicht, (p, u, v) => (v < 0.02 || v > 0.985 ? '#1f3f86' : T), {
      zu: false,
      umkehr: false,
      mu: 3,
      mv: 7,
    });
    const n = 72;
    for (let i = 0; i < n; i++) {
      if (b.detail < 1 && i % 6) continue;
      const [x, y, z] = fluegel(vorn)((i + 0.5) / n, 1),
        p = [x * 1.008, y - 0.008, z * 1.008];
      i % 2
        ? b.kugel('gold', p, [0.0064, 0.0088, 0.0064], rockGewicht, 'gold', 6, 4)
        : b.kugel('fest', p, [0.007, 0.0088, 0.007], rockGewicht, [T, 'argaman', 'schani'][(i / 2) % 3], 6, 4);
    }
  }
  // Ephod: hinten von den Ellenbogen bis zu den Füßen, mit Cheschew und zwei Schulterstücken (Rambam 9:9)
  b.flaeche(
    'fest',
    (u, v) => {
      const a = PI + (u - 0.5) * 2 * 1.75,
        y = 1.15 - v * 0.98,
        g = 1.06 + 0.02 * v + wurf(PI / 2 - a, y);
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
        return [x * (0.108 + (u - 0.5) * 0.05), 1.155 + 0.298 * sqrt(max(0, 1 - s * s)) ** 0.62, s * 0.158];
      },
      3,
      20,
      rumpfGewicht,
      (p, u, v) => E[Math.floor(v * 20) % 8],
      { zu: false, umkehr: x > 0, hart: true },
    );
    // Schoham, viereckig, in goldener Fassung (Rambam 9:9)
    b.quader('gold', [x * 0.108, 1.456, 0.0], [0.056, 0.014, 0.056], fest('chest'), 'gold');
    b.quader('stein', [x * 0.108, 1.464, 0.0], [0.042, 0.012, 0.042], fest('chest'), SCHOHAM);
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
  if (b.detail === 1)
    STEINE.forEach((c, i) => {
      // Lesefolge der Reihen von rechts (vom Träger aus gesehen links) nach links
      const p = [0.05 - (i % 3) * 0.05, 1.316 - Math.floor(i / 3) * 0.041, 0.158];
      b.quader('gold', p, [0.041, 0.034, 0.006], fest('chest'), 'gold');
      b.kugel('stein', [p[0], p[1], 0.161], [0.0155, 0.0125, 0.006], fest('chest'), c, 10, 6);
    });
  // Vier Ringe an den Ecken; unten hält eine Schnur aus Techelet den Choschen am Ephod (Schemot 28:28)
  for (const x of [-1, 1]) {
    for (const y of [1.176, 1.334])
      b.kugel('gold', [x * 0.083, y, 0.156], [0.0085, 0.0085, 0.005], fest('chest'), 'gold', 8, 5);
    b.rohr(
      'fest',
      [
        [x * 0.083, 1.174, 0.158],
        [x * 0.1, 1.166, 0.146],
        [x * 0.116, 1.158, 0.126],
      ],
      [0.0034],
      fest('chest'),
      T,
      5,
      6,
    );
  }
  // Ziz: Goldplatte zwei Finger breit von Ohr zu Ohr, darüber die Miznefet; dazwischen Haar sichtbar (Rambam 9:1; 10:3; Sewachim 19a)
  b.flaeche(
    'gold',
    (u, v) => {
      const a = (u - 0.5) * 2 * 1.5;
      return [sin(a) * 0.082, 1.664 + v * 0.03, 0.012 + cos(a) * (0.1 - 0.004 * v)];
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
