// Landeskarte in 3D
import '../data/recht.js'; // legt die Auswertungsreihenfolge fest – muss der erste Import bleiben
import { sunlight } from '../simulation/tagesablauf.js';
import { Y, plan, sim } from '../simulation/engine.js';
import { Mesh3D, V3, arch3, olive3, pool3 } from './mesh3d.js';
import { human3 } from './figuren3d.js';
import { instrument3 } from './raum3d.js';
import {
  CITY_ROWS,
  LAND_CITIES,
  LAND_CITY_BY_ID,
  LAND_REGIONS,
  LAND_TOWNS,
  country,
  landCityPosition,
  landXY,
} from '../data/orte.js';
import { expandedCity3, expandedCityMotion3, regionalLandExtras3 } from './stadt3d.js';
import { geoColor3, geoExtras3, geoGridStep3, geoWater3, geoWaterMesh3, landHeight, landSurface3 } from './gelaende.js';

function landVisible(c) {
  const q = country.query.toLocaleLowerCase();
  return (
    (country.filter === 'all' ||
      (country.filter === 'priest' && c.priest) ||
      (country.filter === 'levi' && !c.priest) ||
      (country.filter === 'refuge' && c.refuge)) &&
    (!q || [c.name, c.he, c.tribe, c.family].join(' ').toLocaleLowerCase().includes(q))
  );
}
function landRoad(m, path, width = 1.5, color = '#cbb990', material = 2) {
  const dense = [];
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i],
      n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3));
    for (let j = 0; j <= n; j++) {
      const x = a[0] + ((b[0] - a[0]) * j) / n,
        y = a[1] + ((b[1] - a[1]) * j) / n;
      dense.push([x, y, landSurface3(x, y) + 0.55]);
    }
  }
  m.ribbon(dense, width, color, material);
  return dense;
}
function landTravelPath(c) {
  const a = landCityPosition(c),
    j = landXY(31.78, 35.235);
  if (c.lon > 35.6) return [a, landXY(32.05, 35.6), landXY(31.87, 35.47), landXY(31.83, 35.35), j];
  if (c.lat > 32) return [a, landXY(32.2, 35.28), landXY(32.06, 35.29), landXY(31.93, 35.23), j];
  return [a, landXY(31.61, 35.16), landXY(31.705, 35.2), j];
}
function landSettlement(m, c) {
  const [x, y] = landCityPosition(c),
    z = landSurface3(x, y),
    color = c.priest ? '#e7c780' : '#a7c6c5';
  m.cylinder(x, y, z + 0.6, c.refuge ? 3.2 : 1.8, 0.35, c.refuge ? '#8abda1' : color, 14);
  for (let i = 0; i < 4; i++) {
    const dx = (i % 2) * 1.6 - 1.7,
      dy = Math.floor(i / 2) * 1.4 - 1.3;
    m.box(x + dx, y + dy, z + 0.9, 1.2, 1.2, 1 + (i % 2) * 0.4, '#e0ccb0');
  }
  m.beam([x, z + 2, y], [x, z + 6, y], 0.18, color, 6, 4);
  m.ellipsoid(x, y, z + 6, 0.7, 0.7, 0.7, color, 7, 4, 4);
  if (c.refuge) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2,
        b = ((i + 1) / 8) * Math.PI * 2;
      m.beam(
        [x + 4 * Math.cos(a), z + 0.7, y + 4 * Math.sin(a)],
        [x + 4 * Math.cos(b), z + 0.7, y + 4 * Math.sin(b)],
        0.22,
        '#91c9a4',
        6,
        4,
      );
    }
  }
  m.target(c.id, [x - 3, y - 3, z], [x + 3, y + 3, z + 7], 'city', c);
  m.label(c.id, (c.refuge ? '◈ ' : c.priest ? '◆ ' : '') + c.name, x, y, z + 8, 'city', c);
}
function buildLand3(forceAll = false) {
  const m = new Mesh3D();
  for (let gx = -32; gx < 320; gx += 4)
    for (let gy = 0; gy < 552; gy += 4) {
      const step = geoGridStep3(gx + 2, gy + 2);
      for (let x = gx; x < gx + 4; x += step)
        for (let y = gy; y < gy + 4; y += step) {
          const w = geoWater3(x + step / 2, y + step / 2),
            med = w && w.id === 'med';
          const z = (px, py) => (med ? 0 : landHeight(px, py));
          const pts = [
              [x, z(x, y), y],
              [x, z(x, y + step), y + step],
              [x + step, z(x + step, y + step), y + step],
              [x + step, z(x + step, y), y],
            ],
            col = med ? '#4f8f9e' : geoColor3(x + step / 2, y + step / 2),
            start = m.data.length;
          m.quad(...pts, col, med ? 3 : 6);
          if (!med)
            for (let k = start; k < m.data.length; k += 10) {
              const px = m.data[k],
                py = m.data[k + 2],
                n = V3.norm([
                  landHeight(px - 0.6, py) - landHeight(px + 0.6, py),
                  1.2,
                  landHeight(px, py - 0.6) - landHeight(px, py + 0.6),
                ]);
              m.data[k + 3] = n[0];
              m.data[k + 4] = n[1];
              m.data[k + 5] = n[2];
            }
        }
    }
  geoWaterMesh3(m);
  for (const r of LAND_REGIONS) {
    const [x, y] = landXY(r[2], r[3]);
    m.label('region_' + r[0], r[1], x, y, landHeight(x, y) + 3, 'region', r);
  }
  for (const [id, name, lat, lon] of LAND_TOWNS) {
    const [x, y] = landXY(lat, lon),
      z = landSurface3(x, y);
    m.box(x - 1, y - 1, z, 2, 2, 2, id === 'jerusalem' ? '#edd2a0' : '#cbbb9a');
    m.label('town_' + id, name, x, y, z + 7, 'town', id);
    m.target('town_' + id, [x - 2, y - 2, z], [x + 2, y + 2, z + 6], 'town', id);
    if (id === 'jerusalem') {
      m.box(x - 1, y - 2, z + 2, 2, 4, 3, '#e5cca1');
      m.box(x - 0.3, y - 1, z + 5, 0.6, 2, 0.5, '#cba55e', 5);
    }
  }
  for (const c of LAND_CITIES.filter((c) => forceAll || landVisible(c))) {
    landSettlement(m, c);
    if (c.refuge) {
      const a = landCityPosition(c);
      landRoad(m, [[a[0] - 9, a[1] + 12], a], 2.5, '#e4d4ad');
    }
  }
  landRoad(
    m,
    [landXY(33.12, 35.54), landXY(32.21, 35.28), landXY(31.78, 35.235), landXY(31.53, 35.11), landXY(31.25, 34.8)],
    1.4,
  );
  regionalLandExtras3(m);
  geoExtras3(m);
  return m.finish();
}
function cityHouse3(m, x, y, w, d, h, color = '#d2c09e') {
  m.box(x, y, 0, w, d, h, color);
  m.box(x - 0.15, y - 0.15, h, w + 0.3, d + 0.3, 0.22, '#e0d0b2');
  m.box(x + w * 0.4, y - 0.03, 0.1, 1.3, 0.08, 2.3, '#594939', 0);
  m.box(x + 0.6, y - 0.06, h * 0.65, 0.7, 0.12, 0.7, '#534d3d', 0);
  for (let i = 0; i < 4; i++) m.box(x + i * (w / 4), y, h + 0.2, 0.4, 0.35, 0.35, '#cfbc9b');
}
function legacyCity3() {
  const c = LAND_CITY_BY_ID.get(country.city),
    m = new Mesh3D();
  m.box(-12, -14, -0.4, 110, 100, 0.4, '#b4b38b', 6);
  m.box(12, 8, 0, 52, 45, 0.12, '#ccbd99', 2);
  m.ribbon(
    [
      [38, 70, 0.14],
      [38, 51, 0.14],
      [38, 12, 0.14],
    ],
    c.refuge ? 9 : 5,
    '#e3d4b2',
  );
  for (const [x, y, w, d, h] of [
    [16, 12, 9, 8, 4],
    [16, 28, 10, 9, 5],
    [49, 12, 10, 10, 4.5],
    [49, 29, 9, 8, 4],
    [20, 42, 10, 7, 4],
    [48, 42, 12, 7, 4],
  ])
    cityHouse3(m, x, y, w, d, h);
  // Cutaway study house, water courtyard and generous open land.
  m.box(30, 12, 0, 15, 12, 0.2, '#d9caaa', 2);
  m.box(30, 12, 0.2, 15, 0.45, 4, '#cfbd9f');
  m.box(30, 12, 0.2, 0.45, 12, 4, '#cfbd9f');
  for (let i = 0; i < 5; i++) {
    m.box(32 + i * 2.1, 15, 0.2, 1.2, 4, 0.7, '#927b52', 0);
    m.cylinder(32.6 + i * 2.1, 17, 1, 0.18, 1.1, '#e2cd98', 8);
  }
  pool3(m, 63, 31, 10, 8, 1.2, 1);
  olive3(m, 68, 19, 0, 7, 1.3);
  olive3(m, 10, 38, 0, 8, 1.3);
  for (let i = 0; i < 9; i++) olive3(m, -2 + (i % 3) * 6, 7 + Math.floor(i / 3) * 9, 0, i, 0.9);
  arch3(m, 33, 51, 0, 10, 2.2, 5.6, '#c4b297', 'x', true);
  for (const xx of [31, 43]) m.box(xx, 50, 0, 2, 4, 6, '#c9b897');
  if (c.refuge) {
    m.box(22, 60, 0, 0.25, 0.25, 4, '#806846', 0);
    m.box(19.4, 59.7, 3.0, 5.5, 0.4, 1.4, '#68876a', 0);
    m.label('miklat', 'מקלט מקלט · Miklat →', 22, 60, 5, 'cityfeature', 'road');
    m.ribbon(
      [
        [38, 70, 0.2],
        [38, 61, 0.2],
        [38, 53, 0.2],
      ],
      9,
      '#e8d8b5',
    );
    m.box(34, 64, 0.3, 8, 4, 0.15, '#c9b78d');
    m.label('bridge', 'Freier Weg & Modellbrücke', 37, 66, 2, 'cityfeature', 'road');
  }
  for (const [id, name, x, y, z] of [
    ['study', c.priest ? 'Kohanim · Lehre & Vorbereitung' : 'Levi’im · Lehre & Musik', 37, 19, 5],
    ['water', 'Wasserplatz', 68, 35, 3],
    ['gate', c.refuge ? 'Stadttor · Zuflucht' : 'Stadttor', 38, 51, 7],
    ['pasture', 'Migrasch · offenes Umland', 4, 15, 6],
    ['house', 'Wohnhäuser · Schnittmodell', 21, 33, 6],
    ['bikkurim', 'Bikkurim-Feld & Reise beginnen', 15, 61, 3],
  ]) {
    m.label(id, name, x, y, z, 'cityfeature', id);
    m.target(id, [x - 4, y - 3, 0], [x + 4, y + 3, z], 'cityfeature', id);
  }
  // Crop strip outside the residential precinct.
  for (let i = 0; i < 30; i++) {
    const x = 5 + (i % 10) * 0.8,
      y = 54 + Math.floor(i / 10) * 1.2;
    m.beam([x, 0, y], [x, 1.5, y], 0.045, '#baad67', 4);
    m.ellipsoid(x, y, 1.7, 0.1, 0.09, 0.32, '#e5c984', 5, 3);
  }
  return m.finish();
}
function landInspectionActive() {
  return plan.heb.day === 15 && plan.heb.month === (Y.months.some((m) => m.month === 'Adar II') ? 'Adar II' : 'Adar');
}
function legacyCityMotion3() {
  const m = new Mesh3D(),
    t = country.clock,
    c = LAND_CITY_BY_ID.get(country.city),
    sun = sunlight(sim.iso),
    day = sim.h >= sun.rise && sim.h < sun.set,
    work = day && !plan.fest.shabbat && !plan.fest.yomTov;
  for (let i = 0; i < (day ? 14 : 2); i++) {
    const role = !day ? 'leviguard' : i < 5 ? (c.priest ? 'priest' : 'levi') : i < 8 && work ? 'worker' : 'visitor',
      x = i < 5 ? 32 + i * 2.1 : 22 + ((t * 0.6 + i * 5) % 28),
      y = i < 5 ? 19 : 26 + (i % 3) * 5;
    human3(m, { id: 1400 + i, role }, x, y, 0.25, { moving: i >= 5, working: i < 5 }, 1, t, i < 5);
    if (i < 3 && !c.priest) instrument3(m, i % 2 ? 'harp' : 'lyre', x + 0.7, y, 0.9, 0.7);
  }
  for (let i = 0; i < 3; i++) {
    const p = (t * 0.045 + i / 3) % 1;
    human3(m, { id: 1440 + i, role: 'visitor' }, 36 + i * 0.9, 67 - p * 15, 0.3, { moving: true }, 1, t);
  }
  if (c.refuge && landInspectionActive()) {
    human3(m, { id: 1460, role: 'worker' }, 22, 61, 0, { moving: false, working: true }, 1, t);
    m.ellipsoid(23 + Math.sin(t) * 0.3, 61, 1, 0.5, 0.2, 0.2, '#b6a581', 6, 3);
  }
  return m.finish();
}
function buildLandMotion3() {
  const m = new Mesh3D(),
    t = country.clock;
  for (const c of LAND_CITIES.filter(landVisible).filter((c) => c.refuge || c.priest)) {
    const [x, y] = landCityPosition(c),
      z = landSurface3(x, y);
    const p = t * 0.06 + c.lat;
    human3(
      m,
      {
        id: 1500 + CITY_ROWS.findIndex((r) => r[0] === c.id),
        role: c.priest ? 'priest' : 'levi',
      },
      x + Math.sin(p) * 3,
      y + Math.cos(p) * 3,
      z + 0.8,
      { moving: true },
      0.85,
      t,
    );
  }
  return m.finish();
}

function buildCity3() {
  return expandedCity3();
}
function buildCityMotion3() {
  return expandedCityMotion3();
}

export {
  buildCity3,
  buildCityMotion3,
  buildLand3,
  buildLandMotion3,
  cityHouse3,
  landInspectionActive,
  landRoad,
  landTravelPath,
  landVisible,
};
