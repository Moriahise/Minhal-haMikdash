// Städte, Felder, Tiere
import '../data/orte.js'; // legt die Auswertungsreihenfolge fest – muss der erste Import bleiben
import { tier3 } from './agenten.js';
import { $, sunlight } from '../simulation/tagesablauf.js';
import { plan, sim } from '../simulation/engine.js';
import { DREI, Mesh3D, arch3, pool3, scene3d } from './mesh3d.js';
import { human3 } from './figuren3d.js';
import { instrument3, modelFixture3 } from './raum3d.js';
import { BIOMES, LAND_CITY_BY_ID, LAND_SITE_BY_ID, country, landXY } from '../data/orte.js';
import { geoRock3, geoWater3, landHeight, landPatch3, landSurface3 } from './gelaende.js';
import { cityHouse3, landInspectionActive } from './land3d.js';
import { ritualLabel3 } from './mond-zehnt3d.js';
import { updateCamera3UI } from '../ui/kamera.js';

function regionalProfile(c) {
  if (c.id === 'dan') return BIOMES.sources;
  if (c.lat < 30.6) return BIOMES.arava;
  if (c.lat < 31.4) return BIOMES.desert;
  if (c.lon > 35.73 && c.lat > 32.65) return BIOMES.basalt;
  if (c.id === 'jericho' || (c.lon > 35.38 && c.lon < 35.66 && c.lat < 32.6)) return BIOMES.oasis;
  if (c.lat > 32.64) return BIOMES.galil;
  if (c.lon < 35.04 && c.lat > 31.55) return BIOMES.coast;
  return BIOMES.hills;
}
function biomeAt3(x, y) {
  return regionalProfile({
    lat: 33.8 - y / 125,
    lon: 34 + x / 119,
    id: y < 90 && x > 190 && x < 206 ? 'dan' : '',
  });
}
function waterOnLand3(x, y) {
  return !!geoWater3(x, y);
}
function seeded3(i, s = 0) {
  return (((Math.sin(i * 127.1 + s * 311.7) * 43758.5453) % 1) + 1) % 1;
}
function cityGround3(x, y, c = LAND_SITE_BY_ID.get(country.city)) {
  if ((x >= 6 && x <= 78 && y >= 0 && y <= 60) || (x >= 30 && x <= 48 && y >= 0 && y <= 138)) return 0;
  const p = regionalProfile(c),
    east = Math.max(0, (x - 70) / 45),
    north = Math.max(0, (-y + 2) / 40);
  return Math.max(
    -0.1,
    (Math.sin(x * 0.052) + Math.cos(y * 0.061) + 0.5) * p.relief * 0.25 + east * north * p.relief * 0.8,
  );
}
// Match every decoration to the triangulated six-unit terrain surface.
function citySurface3(x, y, c) {
  const a = Math.floor(x / 6) * 6,
    b = Math.floor(y / 6) * 6,
    u = (x - a) / 6,
    v = (y - b) / 6,
    A = cityGround3(a, b, c),
    B = cityGround3(a + 6, b, c),
    C = cityGround3(a + 6, b + 6, c),
    D = cityGround3(a, b + 6, c);
  return u >= v ? A + u * (B - A) + v * (C - B) : A + v * (D - A) + u * (C - D);
}
function farmSurface3(m, x, y, w, d, color, c) {
  for (let a = Math.floor(x / 6) * 6; a < x + w; a += 6)
    for (let b = Math.floor(y / 6) * 6; b < y + d; b += 6) {
      for (let poly of [
        [
          [a, b],
          [a, b + 6],
          [a + 6, b + 6],
        ],
        [
          [a, b],
          [a + 6, b + 6],
          [a + 6, b],
        ],
      ]) {
        for (const [axis, limit, dir] of [
          [0, x, 1],
          [0, x + w, -1],
          [1, y, 1],
          [1, y + d, -1],
        ]) {
          const out = [];
          for (let i = 0; i < poly.length; i++) {
            const A = poly[i],
              B = poly[(i + 1) % poly.length],
              insideA = (A[axis] - limit) * dir >= -1e-8,
              insideB = (B[axis] - limit) * dir >= -1e-8;
            if (insideA) out.push(A);
            if (insideA !== insideB) {
              const t = (limit - A[axis]) / (B[axis] - A[axis]);
              out.push(A.map((v, k) => v + (B[k] - v) * t));
            }
          }
          poly = out;
        }
        const point = (q) => [q[0], citySurface3(...q, c) + 0.09, q[1]];
        for (let i = 1; i < poly.length - 1; i++) {
          const A = poly[0],
            B = poly[i],
            C = poly[i + 1],
            area = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]);
          if (Math.abs(area) > 1e-8) m.tri(point(A), point(B), point(C), color, 6);
        }
      }
    }
}
function leafTree3(m, x, y, z, seed = 0, k = 1, color = '#55774f') {
  if (DREI.renderer) return m.fuege('baeume', { art: 'rund', x, y, z, seed, k });
  m.cylinder(x, y, z, 0.19 * k, 3.2 * k, '#7e684a', 7, 0.11 * k);
  for (let i = 0; i < 3; i++) {
    const a = i * 2.1 + seed * 0.2;
    m.beam(
      [x, z + 1.6 * k, y],
      [x + Math.cos(a) * 1.15 * k, z + 3 * k, y + Math.sin(a) * 1.15 * k],
      0.1 * k,
      '#8c7657',
      5,
    );
    m.ellipsoid(
      x + Math.cos(a) * 0.9 * k,
      y + Math.sin(a) * 0.9 * k,
      z + 3.7 * k,
      1.5 * k,
      1.3 * k,
      1.4 * k,
      i % 2 ? color : '#718b57',
      7,
      4,
    );
  }
}
function palmTree3(m, x, y, z, k = 1) {
  m.cylinder(x, y, z, 0.28 * k, 6.8 * k, '#9b7951', 9, 0.2 * k);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2,
      dx = Math.cos(a),
      dy = Math.sin(a),
      nx = -dy,
      ny = dx,
      point = (u, side) => {
        const w = (0.22 + Math.sin(u * Math.PI) * 0.38) * (1 - u) * k;
        return [
          x + dx * 3.8 * k * u + nx * w * side,
          z + 6.9 * k - 1.3 * k * u * u,
          y + dy * 3.8 * k * u + ny * w * side,
        ];
      };
    for (let j = 0; j < 4; j++) {
      const u = j / 4,
        v = (j + 1) / 4;
      m.quad(point(u, 1), point(v, 1), point(v, -1), point(u, -1), i % 2 ? '#587c45' : '#839650', 0);
    }
  }
  for (let i = 0; i < 5; i++)
    m.ellipsoid(
      x + Math.sin(i) * 0.55 * k,
      y + Math.cos(i) * 0.55 * k,
      z + 5.8 * k,
      0.22 * k,
      0.2 * k,
      0.52 * k,
      '#a2683e',
      6,
      3,
    );
}
function farmPlot3(m, x, y, w, d, type, c, detail = true) {
  const g = (a, b) => citySurface3(a, b, c) + 0.1,
    colors = {
      wheat: '#c9b46a',
      barley: '#b8aa63',
      vine: '#89965e',
      orchard: '#879a61',
      olive: '#8b9b73',
      palm: '#b6a478',
      pasture: '#8d9e6b',
    };
  farmSurface3(m, x, y, w, d, colors[type], c);
  for (let row = 0; row < 5; row++) {
    const yy = y + ((row + 0.5) * d) / 5;
    const line = [];
    for (let xx = x; xx < x + w; xx += 1.5) line.push([xx, yy, g(xx, yy) + 0.03]);
    line.push([x + w, yy, g(x + w, yy) + 0.03]);
    m.ribbon(line, 0.16, '#ab9366', 6);
  }
  if (!detail) return;
  if (type === 'wheat' || type === 'barley') {
    for (let i = 0; i < 320; i++) {
      const xx = x + 1 + ((i % 32) * (w - 2)) / 32,
        yy = y + 1 + (Math.floor(i / 32) * (d - 2)) / 10,
        z = g(xx, yy),
        h = 1.05 + (i % 3) * 0.08;
      m.beam([xx, z, yy], [xx, z + h, yy], 0.028, '#98915c', 4);
      m.ellipsoid(xx, yy, z + h, 0.065, 0.08, 0.22, type === 'barley' ? '#d4bd71' : '#e6c878', 5, 3);
      if (type === 'barley')
        for (const side of [-1, 1]) m.beam([xx, z + h, yy], [xx + side * 0.16, z + h + 0.4, yy], 0.014, '#e5d099', 3);
    }
  } else if (type === 'vine') {
    for (let row = 0; row < 3; row++) {
      const yy = y + 2 + (row * (d - 4)) / 2;
      m.beam([x + 2, g(x + 2, yy), yy], [x + 2, g(x + 2, yy) + 2.6, yy], 0.09, '#9a7850', 5);
      m.beam([x + w - 2, g(x + w - 2, yy), yy], [x + w - 2, g(x + w - 2, yy) + 2.6, yy], 0.09, '#9a7850', 5);
      for (let i = 0; i < 7; i++) {
        const xx = x + 2 + (i * (w - 4)) / 6,
          z = g(xx, yy);
        m.ellipsoid(xx, yy, z + 2.3, 1.3, 0.62, 0.45, '#69834f', 6, 3);
        for (let j = 0; j < 2; j++) m.ellipsoid(xx, yy + j * 0.4, z + 1.8, 0.2, 0.16, 0.26, '#79688f', 5, 3);
      }
    }
  } else if (type === 'palm') {
    for (let i = 0; i < 6; i++) {
      const xx = x + 3 + ((i % 3) * (w - 6)) / 2,
        yy = y + 3 + Math.floor(i / 3) * (d - 6);
      palmTree3(m, xx, yy, g(xx, yy), 0.85);
    }
  } else if (type === 'orchard' || type === 'olive') {
    for (let i = 0; i < 6; i++) {
      const xx = x + 3 + ((i % 3) * (w - 6)) / 2,
        yy = y + 3 + Math.floor(i / 3) * (d - 6),
        z = g(xx, yy);
      leafTree3(m, xx, yy, z, i, 0.83, i % 3 === 0 ? '#718863' : '#66824d');
      for (let j = 0; j < 3; j++)
        m.ellipsoid(
          xx + Math.sin(j * 2) * 0.85,
          yy + Math.cos(j * 2) * 0.85,
          z + 2.5,
          0.17,
          0.17,
          0.2,
          type === 'olive' ? '#596c43' : i % 3 === 0 ? '#849153' : i % 3 === 1 ? '#b17891' : '#c8694f',
          6,
          3,
        );
    }
  }
}
function animal3(m, kind, x, y, z = 0, time = 0, k = 1, marked = false) {
  const modell = kind === 'cattle' ? 'rind' : kind === 'goat' ? 'ziege' : 'schaf';
  if (
    tier3(m, modell, x, y, z, k * 0.92, {
      gewand: { rind: '#9a7650', ziege: '#7d6a52', schaf: '#efe6d2' }[modell],
      id: Math.round(x + y),
    })
  ) {
    // Zeichen mit roter Farbe (Sikra) am zehnten Tier, Bechorot 9:7
    if (marked)
      m.ellipsoid(x, y, z + (kind === 'cattle' ? 1.98 : 1.32) * k, 0.3 * k, 0.24 * k, 0.12 * k, '#c0392b', 9, 5);
    return;
  }
  const cow = kind === 'cattle',
    goat = kind === 'goat',
    color = cow ? '#967a59' : goat ? '#b1a185' : '#e8ddbd',
    len = cow ? 1.6 : 1.05,
    h = cow ? 1.8 : 1.28;
  m.ellipsoid(x, y, z + h * 0.7, len * k, 0.48 * k, h * 0.42 * k, color, 8, 4);
  m.ellipsoid(
    x + len * 0.78 * k,
    y,
    z + h * 0.9 * k,
    0.4 * k,
    0.32 * k,
    0.45 * k,
    cow ? '#aa8969' : goat ? '#87785f' : '#baa88c',
    7,
    4,
  );
  for (const side of [-1, 1])
    for (const end of [-1, 1]) {
      const stride = Math.sin(time * 3 + end + side) * 0.13 * k;
      m.beam(
        [x + end * len * 0.65 * k, z + h * 0.65 * k, y + side * 0.31 * k],
        [x + end * len * 0.65 * k + stride, z + 0.12 * k, y + side * 0.31 * k],
        0.09 * k,
        '#786c53',
        5,
      );
    }
  for (const side of [-1, 1]) {
    m.ellipsoid(x + len * 0.8 * k, y + side * 0.34 * k, z + h * 0.92 * k, 0.13 * k, 0.2 * k, 0.09 * k, '#ae9980', 5, 3);
    if (cow || goat)
      m.beam(
        [x + len * 0.7 * k, z + h * 1.07 * k, y + side * 0.23 * k],
        [x + len * 0.51 * k, z + h * 1.36 * k, y + side * 0.37 * k],
        0.05 * k,
        '#d2c5a8',
        5,
      );
  }
  if (goat)
    m.beam([x + len * k, z + h * 0.8 * k, y], [x + len * 0.9 * k, z + h * 0.53 * k, y], 0.075 * k, '#776b57', 5);
  if (!cow && !goat)
    for (let i = 0; i < 5; i++)
      m.ellipsoid(
        x + ((i % 3) - 1) * 0.5 * k,
        y + ((i % 2) - 0.5) * 0.45 * k,
        z + h * 0.86 * k,
        0.4 * k,
        0.35 * k,
        0.33 * k,
        '#f0e3c7',
        6,
        3,
      );
  if (marked) m.box(x - 0.3 * k, y - 0.39 * k, z + h * 0.91 * k, 0.75 * k, 0.8 * k, 0.09 * k, '#c25248', 0);
}
const CITY_VIEWS = {
  all: { target: [35, 5, 42], distance: 205 },
  gate: { target: [38, 4, 52], distance: 55 },
  study: { target: [38, 4, 19], distance: 58 },
  water: { target: [70, 3, 34], distance: 66 },
  fields: { target: [-21, 3, 37], distance: 94 },
  orchard: { target: [96, 5, 68], distance: 92 },
  pasture: { target: [40, 3, 96], distance: 105 },
  geology: { target: [99, 9, -20], distance: 88 },
};
const CITY_BUILDINGS = [
  [16, 10, 9, 9, 4],
  [16, 30, 10, 10, 5],
  [49, 10, 11, 10, 5],
  [49, 31, 10, 9, 4],
  [19, 44, 10, 7, 4],
  [48, 44, 12, 7, 4],
  [1, 10, 7, 9, 3.5],
  [1, 31, 7, 9, 4],
  [-10, 13, 7, 9, 3.8],
  [67, 7, 9, 8, 4],
  [69, 19, 8, 8, 3.8],
  [67, 43, 8, 8, 3.5],
  [15, -8, 10, 8, 4],
  [49, -8, 10, 8, 3.7],
].map((r, i) => ({
  id: 'cityhouse_' + i,
  x: r[0],
  y: r[1],
  w: r[2],
  d: r[3],
  h: r[4],
  name:
    i === 6
      ? 'Töpferwerkstatt'
      : i === 7
        ? 'Webhaus'
        : i === 9
          ? 'Vorratsraum'
          : i === 12
            ? 'Schreibhaus'
            : 'Wohnhaus ' + (i + 1),
  kind: i === 6 ? 'pottery' : i === 7 ? 'weave' : i === 9 ? 'storage' : i === 12 ? 'scribe' : 'home',
}));
function setCityView(id = 'all') {
  if (!country.city) return;
  const p = CITY_VIEWS[id];
  if (!p) return;
  country.cityBuilding = null;
  country.cityView = id;
  const target = id === 'water' && country.city === 'dan' ? [-21, 5, -16] : p.target;
  Object.assign(country.camera, {
    target: [...target],
    distance: p.distance,
    pitch: 0.72,
    lastPitch: 0.72,
    bird: false,
    orbit: false,
  });
  $('cityview').value = id;
  scene3d.key = '';
  $('citybackbuilding').hidden = true;
  updateCamera3UI();
}
function showCityBuilding(index) {
  const p = CITY_BUILDINGS[index];
  if (!p) return;
  country.cityBuilding = Number(index);
  const z = cityGround3(p.x + p.w / 2, p.y + p.d / 2);
  Object.assign(country.camera, {
    target: [p.x + p.w / 2, z + 1.4, p.y + p.d / 2],
    distance: 32,
    pitch: 0.8,
    lastPitch: 0.8,
    bird: false,
    orbit: false,
  });
  scene3d.key = '';
  $('citybackbuilding').hidden = false;
  $('viewtitle').textContent = LAND_SITE_BY_ID.get(country.city).name + ' · ' + p.name;
  updateCamera3UI();
}
function cityBuildingMesh3(m, p, index, c) {
  const z = cityGround3(p.x + p.w / 2, p.y + p.d / 2, c);
  if (country.cityBuilding !== index) {
    const part = new Mesh3D();
    cityHouse3(part, p.x, p.y, p.w, p.d, p.h, regionalProfile(c).stone);
    m.append(part.finish(), 0, z, 0);
  } else {
    const stone = regionalProfile(c).stone;
    m.box(p.x - 0.25, p.y - 0.25, z - 0.15, p.w + 0.5, p.d + 0.5, 0.4, '#d1b994', 2);
    const east = scene3d.eye[0] >= p.x + p.w / 2,
      south = scene3d.eye[2] >= p.y + p.d / 2;
    for (const [x, y, w, d, visible] of [
      [p.x, p.y, p.w, 0.4, !south],
      [p.x, p.y + p.d - 0.4, p.w, 0.4, south],
      [p.x, p.y, 0.4, p.d, !east],
      [p.x + p.w - 0.4, p.y, 0.4, p.d, east],
    ])
      m.box(x, y, z + 0.25, w, d, visible ? 1.05 : p.h, stone);
    m.box(p.x + 1, p.y + 1, z + 0.25, p.w - 2, 2, 0.4, '#9a815b');
    m.box(p.x + 2, p.y + p.d - 3.2, z + 0.25, 3, 1.6, 1, '#a5865c');
    for (let i = 0; i < 4; i++)
      m.ellipsoid(
        p.x + p.w - 1.5,
        p.y + 1 + i * 1.1,
        z + 0.55,
        0.4,
        0.4,
        0.65,
        p.kind === 'pottery' ? '#b77655' : '#b49469',
        7,
        4,
      );
    if (p.kind === 'weave') modelFixture3(m, { type: 'loom', x: p.x + 3, y: p.y + 4 }, z, 0.26);
    if (p.kind === 'scribe')
      for (let i = 0; i < 4; i++) m.cylinder(p.x + 2 + i * 0.4, p.y + p.d - 2.5, z + 1.25, 0.1, 0.65, '#e5c99a', 8);
    ritualLabel3(m, 'citybuilding', p.name + ' · animierte Innenansicht', p.x + p.w / 2, p.y + p.d / 2, z + p.h + 1);
  }
  m.target(p.id, [p.x - 0.25, p.y - 0.25, z], [p.x + p.w + 0.25, p.y + p.d + 0.25, z + p.h + 1], 'citybuilding', index);
}
function cityFeature3(m, id, name, x, y, z, size = 5) {
  m.label(id, name, x, y, z, 'cityfeature', id);
  m.target(id, [x - size, y - size, Math.max(0, z - 7)], [x + size, y + size, z + 2], 'cityfeature', id);
}
function expandedCity3() {
  const c = LAND_SITE_BY_ID.get(country.city),
    p = regionalProfile(c),
    m = new Mesh3D(),
    g = (x, y) => cityGround3(x, y, c);
  for (let x = -66; x < 138; x += 6)
    for (let y = -48; y < 144; y += 6) {
      m.quad(
        [x, g(x, y) - 0.05, y],
        [x, g(x, y + 6) - 0.05, y + 6],
        [x + 6, g(x + 6, y + 6) - 0.05, y + 6],
        [x + 6, g(x + 6, y) - 0.05, y],
        p.soil,
        6,
      );
    }
  m.box(11, 6, -0.05, 54, 49, 0.2, '#cdbb98', 2);
  m.ribbon(
    [
      [38, 129, 0.25],
      [38, 60, 0.25],
    ],
    c.refuge ? 9 : 5,
    '#e1cfa8',
  );
  const rw = c.refuge ? 4.5 : 2.5;
  m.quad([38 - rw, 0.25, 60], [38 + rw, 0.25, 60], [40.9, 0.25, 52], [35.1, 0.25, 52], '#e1cfa8', 2, [0, 1, 0]);
  m.ribbon(
    [
      [38, 52, 0.25],
      [38, 27, 0.25],
    ],
    5,
    '#e1cfa8',
  );
  m.ribbon(
    [
      [9, 27, 0.24],
      [76, 27, 0.24],
    ],
    3.6,
    '#ddc7a0',
  );
  CITY_BUILDINGS.forEach((b, i) => cityBuildingMesh3(m, b, i, c));
  // A visible court and study room; people and furnishings animate independently.
  m.box(30, 10, 0, 15, 13, 0.25, '#e2cfa8', 2);
  m.box(30, 10, 0.25, 15, 0.5, 4.4, p.stone);
  m.box(30, 10, 0.25, 0.5, 13, 4.4, p.stone);
  m.box(44.5, 10, 0.25, 0.5, 13, 2, p.stone);
  for (let i = 0; i < 5; i++) {
    m.box(32 + i * 2.1, 14, 0.25, 1.2, 4, 0.7, '#9f7851', 0);
    m.cylinder(32.6 + i * 2.1, 16, 1, 0.18, 1.1, '#e6cca1', 8);
  }
  for (const [x, y] of [
    [8, 25],
    [76, 25],
  ])
    leafTree3(m, x, y, 0, 4, 1.1, p.green);
  pool3(m, 65, 30, 11, 9, 1.6, 2);
  m.ribbon(
    [
      [77, 33, 1.4],
      [86, 31, g(86, 31) + 0.8],
      [94, 39, g(94, 39) + 0.4],
      [99, 59, g(99, 59) + 0.4],
    ],
    0.9,
    '#4e9ea7',
    3,
  );
  // Continuous town wall with exactly one gateway and a road through its clear opening.
  for (const [x, y, w, d] of [
    [11, 6, 54, 0.8],
    [11, 6, 0.8, 48],
    [64.2, 6, 0.8, 48],
    [11, 53, 22, 0.8],
    [43, 53, 22, 0.8],
  ])
    m.box(x, y, 0, w, d, 2.8, p.stone);
  arch3(m, 33, 52, 0, 10, 2.2, 6.3, p.stone, 'x', true);
  if (country.layers.geology)
    for (let i = 0; i < 6; i++) {
      const x = 81 + (i % 3) * 8,
        y = -26 + Math.floor(i / 3) * 10,
        z = g(x, y);
      m.ellipsoid(x, y, z + 1.2, 3.3, 2.8, 2.7, p.rock, 7, 4);
      if (p === BIOMES.basalt)
        for (let j = 0; j < 3; j++) m.cylinder(x + j * 1.2, y, z, 0.6, 3 + j * 0.65, p.rock, 6, 0.6, 1);
      else
        for (let j = 0; j < 3; j++) m.box(x - 2.6, y - 2.2, z + 0.5 + j * 0.8, 5.4 - j * 0.2, 4.5, 0.23, '#d2bda0', 1);
    }
  const plots = [
    [-42, 12, 31, 18, 'wheat'],
    [-42, 36, 31, 19, 'barley'],
    [-43, 65, 29, 17, 'vine'],
    [83, 55, 28, 21, 'orchard'],
    [82, 84, 30, 23, [BIOMES.oasis, BIOMES.desert, BIOMES.arava].includes(p) ? 'palm' : 'olive'],
    [18, 84, 13, 31, 'pasture'],
    [45, 84, 20, 31, 'pasture'],
  ];
  if (country.layers.agriculture)
    for (const [x, y, w, d, type] of plots) farmPlot3(m, x, y, w, d, type, c, country.layers.agriculture);
  for (const [x, y, w] of [
    [-43, 10, 33],
    [-43, 34, 33],
    [-43, 61, 33],
    [82, 52, 32],
    [82, 80, 32],
  ])
    for (let j = 0; j < 3; j++) m.box(x, y + j * 0.33, g(x, y) + j * 0.24, w, 0.5, 0.24, p.stone);
  m.cylinder(-6, 60, g(-6, 60) + 0.1, 4.8, 0.2, '#d8c5a0', 18);
  m.box(-11, 68, g(-11, 68), 9, 6, 3, p.stone);
  m.box(-11.2, 67.8, g(-11, 68) + 3, 9.4, 6.4, 0.25, '#decaac');
  // Keep trees clear of roads, fields, homes and the open view of water.
  if (country.layers.cover)
    for (let i = 0; i < p.trees; i++) {
      const x = -58 + seeded3(i, 2) * 183,
        y = -39 + seeded3(i, 5) * 165;
      if (x > -46 && x < 116 && y > 5 && y < 123) continue;
      leafTree3(m, x, y, g(x, y), i, 0.95 + seeded3(i, 8) * 0.55, p.green);
    }
  if (c.id === 'dan' && country.layers.cover)
    for (let i = 0; i < 24; i++) {
      const x = -61 + seeded3(i, 92) * 16,
        y = -39 + seeded3(i, 94) * 125;
      leafTree3(m, x, y, g(x, y), i, 1.05 + seeded3(i, 95) * 0.5, p.green);
    }
  if (c.id === 'dan') {
    m.ribbon(
      [
        [-30, -27, g(-30, -27) + 0.25],
        [-45, -10, g(-45, -10) + 0.25],
        [-49, 9, g(-49, 9) + 0.25],
        [-49, 38, g(-49, 38) + 0.25],
        [-48, 60, g(-48, 60) + 0.25],
        [-48, 88, g(-48, 88) + 0.25],
        [-27, 96, g(-27, 96) + 0.25],
      ],
      2.5,
      '#4b9aa5',
      3,
    );
    pool3(m, -30, -27, 9, 6, g(-26, -24) + 1, 2);
    cityFeature3(m, 'water', 'Dan · Quellarme & Wasserplatz', -21, -16, g(-21, -16) + 5);
  }
  if (country.layers.geology && (p === BIOMES.desert || p === BIOMES.arava))
    m.ribbon(
      [
        [90, -30, g(90, -30) + 0.08],
        [112, -2, g(112, -2) + 0.08],
        [128, 24, g(128, 24) + 0.08],
        [115, 43, g(115, 43) + 0.08],
      ],
      5,
      '#a48a6c',
      6,
    );
  if (c.refuge) {
    m.box(21, 63, g(21, 63), 0.25, 0.25, 4, '#89694a');
    m.box(18.3, 62.8, g(21, 63) + 2.8, 5.8, 0.4, 1.5, '#64877a');
    m.label('miklat', 'מקלט מקלט · Miklat →', 22, 63, 5, 'cityfeature', 'road');
    m.box(33.7, 70, 0.2, 8.6, 4, 0.2, '#ccb694');
  }
  for (const [id, name, x, y, z] of [
    ['study', c.priest ? 'Lehrhof · Kohanim' : 'Lehrhof & Ortsleben', 37, 17, 6],
    ['gate', c.refuge ? 'Stadttor · Zuflucht' : 'Stadttor & Häuser', 38, 53, 8],
    ['water', 'Zisterne & Bewässerung', 70, 34, 4],
    ['fields', 'Weizen · Gerste · Dreschplatz', -24, 35, g(-24, 35) + 5],
    [
      'orchard',
      [BIOMES.oasis, BIOMES.desert, BIOMES.arava].includes(p)
        ? 'Obstgärten · Reben · Palmen'
        : 'Obstgärten · Reben · Oliven',
      95,
      73,
      g(95, 73) + 9,
    ],
    ['pasture', 'Rinder · Schafe · Ziegen', 40, 97, g(40, 97) + 4],
    ['geology', p.name, 94, -16, g(94, -16) + 7],
    ['bikkurim', 'Bikkurim-Reise beginnen', -25, 67, g(-25, 67) + 4],
    ['tithes', 'Abgaben · Speicher & Übergabe', -7, 67, g(-7, 67) + 6],
  ])
    cityFeature3(m, id, name, x, y, z);
  return m.finish();
}
function expandedCityMotion3() {
  const c = LAND_SITE_BY_ID.get(country.city),
    m = new Mesh3D(),
    t = country.clock,
    sun = sunlight(sim.iso),
    day = sim.h >= sun.rise && sim.h < sun.set,
    work = day && !plan.fest.shabbat && !plan.fest.yomTov;
  for (let i = 0; i < (day ? 18 : 3); i++) {
    const fixed = i < 5,
      x = fixed ? 32 + i * 2.1 : 17 + ((t * 0.65 + i * 7) % 43),
      y = fixed ? 18 : 26.7 + ((i % 3) - 0.5) * 0.5;
    human3(
      m,
      {
        id: 1400 + i,
        role: !day
          ? 'leviguard'
          : fixed
            ? c.priest
              ? 'priest'
              : LAND_CITY_BY_ID.has(c.id)
                ? 'levi'
                : 'scholar'
            : work && i % 3 === 0
              ? 'worker'
              : 'visitor',
      },
      x,
      y,
      0.25,
      { moving: !fixed, working: fixed && day },
      0.95,
      t,
      fixed,
    );
    if (fixed && !c.priest && i < 2) instrument3(m, i ? 'lyre' : 'harp', x + 0.8, y, 0.8, 0.6);
  }
  for (let i = 0; i < 5; i++)
    human3(
      m,
      { id: 1440 + i, role: 'visitor' },
      36 + (i % 3) * 0.9,
      80 - ((t * 0.55 + i * 4) % 24),
      0.3,
      { moving: day },
      0.95,
      t,
    );
  if (country.layers.agriculture) {
    for (let i = 0; i < 19; i++) {
      const x = (i % 6 < 3 ? 21 + (i % 3) * 4 : 48 + (i % 3) * 4) + Math.sin(t * 0.23 + i) * 0.6,
        y = 89 + Math.floor(i / 6) * 7 + Math.cos(t * 0.2 + i) * 0.6;
      animal3(
        m,
        i < 5 ? 'cattle' : i < 13 ? 'sheep' : 'goat',
        x,
        y,
        cityGround3(x, y, c),
        country.running ? t + i : 0,
        i < 5 ? 0.8 : 0.95,
      );
    }
    human3(m, { id: 1498, role: 'worker' }, 19, 98, cityGround3(19, 98, c), { moving: false }, 0.9, t);
    if (work) {
      for (let i = 0; i < 3; i++) {
        const x = -33 + i * 9,
          y = 19 + Math.sin(t * 0.25 + i) * 4;
        human3(
          m,
          { id: 1480 + i, role: 'worker' },
          x,
          y,
          cityGround3(x, y, c),
          { moving: true, working: true },
          0.9,
          t,
        );
      }
      human3(m, { id: 1488, role: 'worker' }, 96, 72, cityGround3(96, 72, c), { moving: false, working: true }, 0.9, t);
    }
  }
  if (country.cityBuilding != null) {
    const b = CITY_BUILDINGS[country.cityBuilding],
      z = cityGround3(b.x + b.w / 2, b.y + b.d / 2, c);
    for (let i = 0; i < 3; i++) {
      const x = b.x + 2.1 + i * 1.5 + Math.sin(t * 0.25 + i) * 0.2,
        y = b.y + b.d - 2.7;
      human3(
        m,
        {
          id: 1600 + i,
          role: b.kind === 'scribe' ? 'scribe' : b.kind === 'home' ? 'visitor' : 'worker',
        },
        x,
        y,
        z + 0.45,
        { moving: false, working: day },
        i === 2 ? 0.7 : 0.9,
        t,
        b.kind === 'home',
      );
    }
  }
  if (c.refuge && landInspectionActive())
    human3(m, { id: 1460, role: 'worker' }, 22, 61, cityGround3(22, 61, c), { moving: false, working: true }, 1, t);
  return m.finish();
}
function regionalLandExtras3(m) {
  if (country.layers.cover)
    for (let i = 0; i < 420; i++) {
      const x = 55 + seeded3(i, 22) * 216,
        y = 25 + seeded3(i, 31) * 491,
        p = biomeAt3(x, y);
      if (
        waterOnLand3(x, y) ||
        p === BIOMES.desert ||
        p === BIOMES.arava ||
        p === BIOMES.oasis ||
        34 + x / 119 > 36.02 ||
        (33.8 - y / 125 < 31.9 && 34 + x / 119 > 35.29)
      )
        continue;
      leafTree3(m, x, y, landSurface3(x, y) + 0.1, i, 0.3 + seeded3(i, 14) * 0.35, p.green);
    }
  if (country.layers.agriculture)
    for (let i = 0; i < 70; i++) {
      const x = 80 + seeded3(i, 10) * 156,
        y = 55 + seeded3(i, 15) * 355,
        p = biomeAt3(x, y);
      if (
        [
          [x, y],
          [x + 7, y],
          [x, y + 5],
          [x + 7, y + 5],
        ].some((p) => waterOnLand3(...p)) ||
        p === BIOMES.arava ||
        p === BIOMES.desert ||
        (33.8 - y / 125 < 31.9 && 34 + x / 119 > 35.29)
      )
        continue;
      landPatch3(m, x, y, 7, 5, i % 3 ? '#bac07d' : '#d2bd77');
      for (let j = 0; j < 4; j++) {
        const pts = [];
        for (let k = 0; k <= 7; k++) pts.push([x + k, y + 0.7 + j, landSurface3(x + k, y + 0.7 + j) + 0.17]);
        m.ribbon(pts, 0.1, '#a79c6a', 6);
      }
    }
  if (country.layers.geology)
    for (let i = 0; i < 74; i++) {
      const x = 125 + seeded3(i, 39) * 128,
        y = 35 + seeded3(i, 43) * 479,
        p = biomeAt3(x, y);
      if (waterOnLand3(x, y)) continue;
      m.ellipsoid(x, y, landSurface3(x, y) + 0.7, 1.1, 1.6, 1.5, geoRock3(x, y).color, 6, 3);
    }
  const j = landXY(31.87, 35.44);
  if (country.layers.agriculture)
    for (let i = 0; i < 8; i++)
      palmTree3(
        m,
        j[0] + 3 + (i % 4) * 2,
        j[1] + 2 + Math.floor(i / 4) * 3,
        landHeight(j[0] + 3 + (i % 4) * 2, j[1] + 2 + Math.floor(i / 4) * 3),
        0.35,
      );
}

export {
  CITY_BUILDINGS,
  CITY_VIEWS,
  animal3,
  cityGround3,
  expandedCity3,
  expandedCityMotion3,
  farmPlot3,
  leafTree3,
  palmTree3,
  regionalLandExtras3,
  regionalProfile,
  seeded3,
  setCityView,
  showCityBuilding,
  waterOnLand3,
};
