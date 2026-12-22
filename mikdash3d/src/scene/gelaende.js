// Relief, Gewässer und Geologie des Landes
import './stadt3d.js'; // legt die Auswertungsreihenfolge fest – muss der erste Import bleiben
import { country, landXY } from '../data/orte.js';
import { seeded3, waterOnLand3 } from './stadt3d.js';

// Geographic coordinates are real-world reference points. Relief and boundaries are simplified.
const GEO_ROCKS = {
  limestone: { name: 'Kalk & Dolomit', color: '#c3b894' },
  basalt: { name: 'Basalt', color: '#757f70' },
  chalk: { name: 'Kreide & Mergel', color: '#d5c6a2' },
  alluvium: { name: 'Talablagerungen', color: '#a9ae81' },
  sand: { name: 'Sand & Küstenkurkar', color: '#d3c79c' },
  sandstone: { name: 'Sandstein & Ton', color: '#bc8e71' },
  granite: { name: 'Kristallines Gestein', color: '#a47770' },
};
const GEO_FEATURES = [
  [
    'hermon',
    'Chermon · חרמון',
    33.4,
    35.85,
    150,
    'Hoher Kalkgebirgsstock; Schnee ist hier ein saisonales Gestaltungsmotiv.',
    'limestone',
  ],
  [
    'hula',
    'Hula · historischer See & Sümpfe',
    33.12,
    35.61,
    95,
    'Historische Wasser- und Sumpflandschaft vor der modernen Trockenlegung; Dan, Banias und Hasbani speisen den oberen Jordan.',
    'alluvium',
  ],
  [
    'uppergalil',
    'Obergalil · הגליל העליון',
    33.0,
    35.39,
    160,
    'Höheres, überwiegend karbonatisches Bergland mit mediterranem Wald und Felshängen.',
    'limestone',
  ],
  [
    'golan',
    'Golan · רמת הגולן',
    32.98,
    35.85,
    165,
    'Vulkanische Hochfläche mit dunklem Basalt; der Chermon ist eine andere Gesteinslandschaft.',
    'basalt',
  ],
  [
    'kinneret',
    'Kinneret · כנרת',
    32.81,
    35.59,
    110,
    'See im Jordangraben unter Meereshöhe. Der Jordan fließt von Norden hinein und am Südende hinaus.',
    'alluvium',
  ],
  [
    'carmel',
    'Karmel · כרמל',
    32.69,
    35.02,
    135,
    'Kalkgebirgszug nahe dem Mittelmeer; bewaldete Rücken und steilere Küstenhänge.',
    'limestone',
  ],
  [
    'jezreel',
    'Jesreel-Ebene · עמק יזרעאל',
    32.61,
    35.28,
    160,
    'Breite, vergleichsweise flache Senke zwischen Galil, Karmel und Schomron; fruchtbare Talböden.',
    'alluvium',
  ],
  [
    'coastal',
    'Küstenebene · השרון',
    32.17,
    34.89,
    175,
    'Sandküste, Kurkarzüge und weiter landeinwärts Ackerflächen; Meer westlich des Landes.',
    'sand',
  ],
  [
    'shomron',
    'Schomron · שומרון',
    32.17,
    35.24,
    170,
    'Karbonatisches Bergland mit gegliederten Rücken, Tälern und Terrassen.',
    'limestone',
  ],
  [
    'jordan',
    'Jordangraben · בקעת הירדן',
    32.05,
    35.55,
    190,
    'Langgestreckte Senke des Transformsystems; der Fluss verläuft von Kinneret zum Toten Meer.',
    'alluvium',
  ],
  [
    'judea',
    'Jehuda · הרי יהודה',
    31.65,
    35.13,
    175,
    'Kalk- und Dolomitberge; Jerusalem und Hebron liegen auf dem westlichen Bergland.',
    'limestone',
  ],
  [
    'judeandesert',
    'Judäische Wüste · מדבר יהודה',
    31.6,
    35.35,
    140,
    'Trockene Osthänge mit Kreide, Mergel und tief eingeschnittenen Wadis.',
    'chalk',
  ],
  [
    'deadsea',
    'Totes Meer · ים המלח',
    31.4,
    35.49,
    155,
    'Tiefes Becken im Jordangraben. Die zusammenhängende Wasserfläche ist ein historisches Schema, keine heutige Uferkartierung.',
    'alluvium',
  ],
  [
    'negev',
    'Negev-Hochland · הר הנגב',
    30.85,
    34.72,
    200,
    'Trockene Kalk- und Kreiderücken, Schotter, Wadis und einzelne Wasserplätze.',
    'chalk',
  ],
  [
    'ramon',
    'Machtesch Ramon · מכתש רמון',
    30.59,
    34.86,
    145,
    'Durch Erosion geöffnetes Becken: heller Kalkrand, im Inneren ältere Sandstein- und Tonschichten.',
    'sandstone',
  ],
  [
    'arava',
    'Arava · הערבה',
    30.38,
    35.1,
    180,
    'Trockene Senke mit Schwemmfächern und Schotter; Oasenlandwirtschaft am Wasser.',
    'alluvium',
  ],
  [
    'eilat',
    'Elat-Berge · הרי אילת',
    29.67,
    34.88,
    110,
    'Im Süden liegen kristalline Gesteine und farbige Sandsteine neben hellen Sedimentbergen.',
    'granite',
  ],
  [
    'gulf',
    'Golf von Elat · מפרץ אילת',
    29.48,
    34.96,
    110,
    'Schmaler Meeresarm am südlichen Ende der Landesansicht.',
    'sandstone',
  ],
].map(([id, name, lat, lon, distance, note, rock]) => ({
  id,
  name,
  lat,
  lon,
  distance,
  note,
  rock,
}));
const GEO_BY_ID = new Map(GEO_FEATURES.map((f) => [f.id, f]));
const GEO_COAST = [
  [33.8, 35.22],
  [33.35, 35.16],
  [33.02, 35.06],
  [32.86, 35.04],
  [32.83, 34.96],
  [32.62, 34.93],
  [32.1, 34.75],
  [31.67, 34.55],
  [31.5, 34.44],
  [31.25, 34.23],
  [30.75, 33.73],
  [29.35, 32.5],
].map(([la, lo]) => {
  const p = landXY(la, lo);
  return [p[1], p[0]];
});
const GEO_WATERS = [
  {
    id: 'hula',
    level: 1.3,
    shape: [
      [33.18, 35.6],
      [33.15, 35.64],
      [33.08, 35.64],
      [33.055, 35.61],
      [33.09, 35.585],
      [33.15, 35.58],
    ],
  },
  {
    id: 'kinneret',
    level: -4.2,
    shape: [
      [32.91, 35.6],
      [32.89, 35.65],
      [32.82, 35.66],
      [32.74, 35.63],
      [32.705, 35.57],
      [32.74, 35.53],
      [32.83, 35.51],
      [32.88, 35.54],
    ],
  },
  {
    id: 'deadsea',
    level: -7.9,
    shape: [
      [31.76, 35.5],
      [31.71, 35.57],
      [31.55, 35.56],
      [31.38, 35.53],
      [31.25, 35.5],
      [31.09, 35.47],
      [31.045, 35.4],
      [31.12, 35.37],
      [31.29, 35.4],
      [31.45, 35.43],
      [31.64, 35.45],
      [31.73, 35.46],
    ],
  },
  {
    id: 'gulf',
    level: 0,
    shape: [
      [29.55, 34.96],
      [29.54, 35.0],
      [29.38, 35.07],
      [29.33, 34.96],
      [29.48, 34.93],
    ],
  },
].map((w) => ({ ...w, points: w.shape.map((p) => landXY(...p)) }));
function geoInside3(x, y, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[i],
      b = pts[j];
    if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) inside = !inside;
  }
  return inside;
}
function landCoast(y) {
  for (let i = 1; i < GEO_COAST.length; i++)
    if (y <= GEO_COAST[i][0]) {
      const a = GEO_COAST[i - 1],
        b = GEO_COAST[i];
      return a[1] + ((b[1] - a[1]) * (y - a[0])) / (b[0] - a[0]);
    }
  return -180;
}
function geoWater3(x, y) {
  if (x < landCoast(y)) return { id: 'med', level: 0 };
  return GEO_WATERS.find((w) => geoInside3(x, y, w.points)) || null;
}
function geoRiftLon3(lat) {
  const p = [
    [33.8, 35.7],
    [33.1, 35.61],
    [32.8, 35.59],
    [32.5, 35.56],
    [31.8, 35.53],
    [31.4, 35.49],
    [31, 35.45],
    [30.5, 35.18],
    [30, 35.08],
    [29.55, 34.99],
  ];
  for (let i = 1; i < p.length; i++)
    if (lat >= p[i][0]) {
      const a = p[i - 1],
        b = p[i];
      return a[1] + ((b[1] - a[1]) * (lat - a[0])) / (b[0] - a[0]);
    }
  return 34.98;
}
function geoRock3(x, y) {
  const lat = 33.8 - y / 125,
    lon = 34 + x / 119,
    rift = geoRiftLon3(lat),
    e = (la, lo, sy, sx) => Math.pow((lat - la) / sy, 2) + Math.pow((lon - lo) / sx, 2),
    j = 0.07 * Math.sin(y * 0.075) + 0.04 * Math.sin(x * 0.085);
  if (Math.abs(lon - rift) < (lat > 31 ? 0.105 : 0.13)) return GEO_ROCKS.alluvium;
  if (e(32.96, 35.87, 0.42, 0.27) < 1 + j || e(32.65, 35.44, 0.13, 0.1) < 1 + j) return GEO_ROCKS.basalt;
  if (e(29.68, 34.88, 0.21, 0.17) < 1 + j) return GEO_ROCKS.granite;
  if (e(30.59, 34.86, 0.105, 0.255) < 1 + j) return GEO_ROCKS.sandstone;
  if (lon < 34.94 + 0.03 * Math.sin(lat * 7) && lat > 31.28) return GEO_ROCKS.sand;
  if (e(32.61, 35.26, 0.085, 0.29) < 1 + j) return GEO_ROCKS.alluvium;
  if (lat < 31.27 + 0.06 * Math.sin(lon * 8) || (lat < 31.88 && lon > 35.29 && lon < 35.46)) return GEO_ROCKS.chalk;
  return GEO_ROCKS.limestone;
}
function landHeight(x, y) {
  const w = geoWater3(x, y);
  if (w) return w.level - 2;
  const lat = 33.8 - y / 125,
    lon = 34 + x / 119,
    b = (la, lo, sy, sx, h) => h * Math.exp(-Math.pow((lat - la) / sy, 2) - Math.pow((lon - lo) / sx, 2));
  let h =
    1.5 +
    b(33.4, 35.84, 0.2, 0.16, 44) +
    b(33.01, 35.37, 0.24, 0.26, 23) +
    b(32.75, 35.33, 0.2, 0.22, 9) +
    b(32.7, 35.04, 0.2, 0.1, 10) +
    b(32.21, 35.24, 0.32, 0.22, 19) +
    b(31.59, 35.12, 0.43, 0.2, 22) +
    b(32.9, 35.87, 0.44, 0.23, 22) +
    b(32.13, 35.92, 0.5, 0.2, 20) +
    b(31.32, 35.84, 0.5, 0.24, 20) +
    b(30.75, 34.78, 0.57, 0.52, 18) +
    b(29.74, 34.87, 0.21, 0.18, 16);
  const rift = geoRiftLon3(lat),
    v = Math.exp(-Math.pow((lon - rift) / 0.115, 2)),
    floor =
      lat > 32.96
        ? 1.4
        : lat > 32.7
          ? 1.4 - ((32.96 - lat) / 0.26) * 5.6
          : lat > 31.78
            ? -4.2 - (32.7 - lat) * 3.5
            : lat > 31.03
              ? -7.9
              : lat > 30.2
                ? -7.9 + ((31.03 - lat) / 0.83) * 9.4
                : 1.5 - (30.2 - lat) * 2.3;
  h = h * (1 - v) + floor * v;
  h -= b(32.61, 35.28, 0.07, 0.34, 9);
  const rp = landXY(30.59, 34.86),
    rr = Math.sqrt(((x - rp[0]) / 26) ** 2 + ((y - rp[1]) / 9) ** 2);
  h -= rr < 1.05 ? Math.min(1, (1.05 - rr) / 0.27) * 9 : 0;
  h += 1.5 * Math.exp(-Math.pow((rr - 1.05) / 0.1, 2));
  const detail = (Math.sin(x * 0.23 + Math.sin(y * 0.12) * 2) + Math.sin(y * 0.19 + Math.sin(x * 0.08) * 3)) * 0.27;
  return h + detail * (1 - v) * Math.min(1, Math.max(0, (x - landCoast(y)) / 9));
}
function geoGridStep3(x, y) {
  const gx = -32 + Math.floor((x + 32) / 4) * 4,
    gy = Math.floor(y / 4) * 4,
    r = landXY(30.59, 34.86);
  return Math.abs(gx + 2 - r[0]) < 35 && Math.abs(gy + 2 - r[1]) < 17 ? 1 : 4;
}
function landSurface3(x, y) {
  const step = geoGridStep3(x, y),
    gx = -32 + Math.floor((x + 32) / step) * step,
    gy = Math.floor(y / step) * step,
    u = (x - gx) / step,
    v = (y - gy) / step,
    med = geoWater3(gx + step / 2, gy + step / 2)?.id === 'med';
  if (med) return 0;
  const a = landHeight(gx, gy),
    b = landHeight(gx + step, gy),
    c = landHeight(gx + step, gy + step),
    d = landHeight(gx, gy + step);
  return v >= u ? a * (1 - v) + d * (v - u) + c * u : a * (1 - u) + b * (u - v) + c * v;
}
function landPatch3(m, x, y, w, d, color) {
  const xs = [x],
    ys = [y];
  for (let p = Math.ceil((x + 32) / 4) * 4 - 32; p < x + w; p += 4) if (p > x) xs.push(p);
  xs.push(x + w);
  for (let p = Math.ceil(y / 4) * 4; p < y + d; p += 4) if (p > y) ys.push(p);
  ys.push(y + d);
  for (let i = 1; i < xs.length; i++)
    for (let j = 1; j < ys.length; j++) {
      const a = xs[i - 1],
        b = xs[i],
        c = ys[j - 1],
        e = ys[j];
      m.quad(
        [a, landSurface3(a, c) + 0.12, c],
        [a, landSurface3(a, e) + 0.12, e],
        [b, landSurface3(b, e) + 0.12, e],
        [b, landSurface3(b, c) + 0.12, c],
        color,
        6,
      );
    }
}
function geoColor3(x, y) {
  const rock = geoRock3(x, y),
    lat = 33.8 - y / 125,
    lon = 34 + x / 119;
  if (!country.layers.geology) return lat > 31.5 ? '#a4ae82' : '#c6b18c';
  if (rock === GEO_ROCKS.alluvium && lat < 31.2) return '#cbb391';
  if (lat > 32.65 && rock === GEO_ROCKS.limestone) return '#a5b28b';
  if (lat < 31.3 && rock === GEO_ROCKS.chalk) return '#caba98';
  if (lat > 31.4 && lat < 31.95 && lon > 35.29 && lon < 35.46) return '#d3bf99';
  return rock.color;
}
function geoWaterMesh3(m) {
  for (const w of GEO_WATERS) {
    const center = w.points.reduce((a, p) => [a[0] + p[0] / w.points.length, a[1] + p[1] / w.points.length], [0, 0]);
    for (let i = 0; i < w.points.length; i++) {
      const a = w.points[i],
        b = w.points[(i + 1) % w.points.length];
      m.tri(
        [center[0], w.level, center[1]],
        [b[0], w.level, b[1]],
        [a[0], w.level, a[1]],
        w.id === 'deadsea' ? '#609da7' : '#4d92a0',
        3,
        [0, 1, 0],
      );
    }
  }
  const river = (path, levels, width) => {
    const dense = [];
    for (let i = 1; i < path.length; i++) {
      const a = landXY(...path[i - 1]),
        b = landXY(...path[i]),
        n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2);
      for (let j = 0; j <= n; j++) {
        const u = j / n;
        dense.push([
          a[0] + (b[0] - a[0]) * u,
          a[1] + (b[1] - a[1]) * u,
          levels[i - 1] + (levels[i] - levels[i - 1]) * u,
        ]);
      }
    }
    m.ribbon(dense, width, '#69afb5', 3);
  };
  river(
    [
      [33.21, 35.62],
      [33.18, 35.6],
    ],
    [landHeight(...landXY(33.21, 35.62)) + 0.6, 1.3],
    1.1,
  );
  for (const path of [
    [
      [33.25, 35.65],
      [33.21, 35.62],
    ],
    [
      [33.34, 35.75],
      [33.25, 35.65],
      [33.21, 35.62],
    ],
    [
      [33.42, 35.64],
      [33.21, 35.62],
    ],
  ])
    river(
      path,
      path.map((p) => landHeight(...landXY(...p)) + 0.35),
      0.8,
    );
  river(
    [
      [33.055, 35.61],
      [32.98, 35.63],
      [32.91, 35.6],
    ],
    [1.3, -0.8, -4.2],
    1.1,
  );
  river(
    [
      [32.705, 35.57],
      [32.6, 35.56],
      [32.42, 35.555],
      [32.2, 35.565],
      [31.96, 35.54],
      [31.76, 35.5],
    ],
    [-4.2, -4.55, -5.1, -5.8, -6.65, -7.9],
    1.3,
  );
}
function geoExtras3(m) {
  const h = landXY(33.19, 35.6);
  for (let i = 0; i < 48; i++) {
    const x = h[0] - 4 + seeded3(i, 81) * 8,
      y = h[1] - 4 + seeded3(i, 82) * 7;
    if (waterOnLand3(x, y)) continue;
    const z = landHeight(x, y);
    m.beam([x, z, y], [x, z + 1.5, y], 0.055, '#718755', 4);
  }
  if (country.layers.geology) {
    const r = landXY(30.59, 34.86);
    for (let i = 0; i < 12; i++) {
      const a = ((i + seeded3(i, 87) * 0.7) * Math.PI * 2) / 12,
        x = r[0] + Math.cos(a) * (26 + seeded3(i, 88) * 1.5),
        y = r[1] + Math.sin(a) * (9 + seeded3(i, 89));
      m.ellipsoid(x, y, landSurface3(x, y), 1.2, 1, 1.4, '#d5c5a3', 6, 3);
    }
    for (let i = 0; i < 46; i++) {
      const x = r[0] - 19 + seeded3(i, 83) * 38,
        y = r[1] - 6 + seeded3(i, 84) * 12;
      m.ellipsoid(
        x,
        y,
        landHeight(x, y),
        1.3,
        0.7,
        0.25,
        i % 3 === 0 ? '#986e67' : i % 3 === 1 ? '#cda276' : '#c2b292',
        6,
        3,
      );
    }
  }
  for (const f of GEO_FEATURES) {
    const p = landXY(f.lat, f.lon),
      w = geoWater3(...p),
      z = w ? w.level : landHeight(...p);
    m.label('geo_' + f.id, f.name, p[0], p[1], z + 4, 'landfeature', f.id);
    m.target('geo_' + f.id, [p[0] - 4, p[1] - 4, z], [p[0] + 4, p[1] + 4, z + 4], 'landfeature', f.id);
  }
}

export {
  GEO_BY_ID,
  GEO_FEATURES,
  GEO_ROCKS,
  geoColor3,
  geoExtras3,
  geoGridStep3,
  geoRock3,
  geoWater3,
  geoWaterMesh3,
  landHeight,
  landPatch3,
  landSurface3,
};
