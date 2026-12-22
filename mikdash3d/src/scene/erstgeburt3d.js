// Bechor, Peter Chamor, Pidjon HaBen in 3D
import './mond-zehnt3d.js'; // legt die Auswertungsreihenfolge fest – muss der erste Import bleiben
import { tier3 } from './agenten.js';
import { routePoint3 } from './landschaft.js';
import { Mesh3D, STONE3, WATER3, WOOD3, arch3, columns3, ground3, olive3, scene3d } from './mesh3d.js';
import { buildWorld3 } from './welt3d.js';
import { fire3, human3 } from './figuren3d.js';
import { LAND_SITE_BY_ID, country, landCityPosition, landXY } from '../data/orte.js';
import { animal3 } from './stadt3d.js';
import { landHeight } from './gelaende.js';
import {
  firstbornEligible,
  firstbornJourney,
  firstbornOutcome,
  pidyonEligible,
  ritual,
  ritualState,
} from '../data/riten.js';
import { buildLand3, cityHouse3, landRoad, landTravelPath } from './land3d.js';
import { ritualLabel3 } from './mond-zehnt3d.js';
import { updateCamera3UI } from '../ui/kamera.js';

function donkey3(m, x, y, z = 0, t = 0, k = 1, dead = false) {
  if (tier3(m, 'esel', x, y, z, k, { gewand: '#9b948a', liegt: dead })) return;
  const body = '#a79f91',
    mane = '#625f57',
    zz = dead ? z - 0.7 * k : z;
  m.ellipsoid(x, y, zz + 1.18 * k, 1.45 * k, 0.48 * k, 0.65 * k, body, 12, 6);
  m.ellipsoid(x + 1.22 * k, y, zz + 1.66 * k, 0.38 * k, 0.3 * k, 0.55 * k, '#b1a99a', 10, 5);
  m.ellipsoid(x + 1.56 * k, y, zz + 1.47 * k, 0.3 * k, 0.31 * k, 0.24 * k, '#d0c6b3', 8, 4);
  for (const s of [-1, 1]) {
    m.ellipsoid(x + 1.13 * k, y + s * 0.22 * k, zz + 2.34 * k, 0.14 * k, 0.11 * k, 0.49 * k, body, 8, 5);
    m.ellipsoid(x + 1.15 * k, y + s * 0.22 * k, zz + 2.35 * k, 0.06 * k, 0.115 * k, 0.29 * k, '#bb9b90', 6, 4);
    m.ellipsoid(
      x + 1.4 * k,
      y + s * 0.28 * k,
      zz + 1.78 * k,
      0.045 * k,
      0.04 * k,
      0.055 * k,
      dead ? mane : '#292f2c',
      5,
      3,
    );
    for (const e of [-1, 1]) {
      const stride = dead ? 0 : Math.sin(t * 4 + e + s) * 0.17 * k;
      m.beam(
        [x + e * 0.95 * k, zz + 0.95 * k, y + s * 0.32 * k],
        [x + e * 0.95 * k + stride, z + 0.15 * k, y + s * 0.32 * k],
        0.095 * k,
        mane,
        6,
      );
      m.box(x + e * 0.95 * k + stride - 0.13 * k, y + s * 0.32 * k - 0.1 * k, z, 0.25 * k, 0.22 * k, 0.16 * k, mane);
    }
  }
  m.beam([x + 1 * k, zz + 1.5 * k, y], [x + 0.65 * k, zz + 1.78 * k, y], 0.12 * k, mane, 6);
  m.beam([x - 1.2 * k, zz + 1.45 * k, y], [x - 1.55 * k, zz + 0.6 * k, y + 0.12 * k], 0.065 * k, mane, 6);
}
function firstbornFarm3() {
  const m = new Mesh3D();
  m.box(-6, -7, -0.3, 62, 56, 0.3, '#b5b28c', 6);
  m.box(4, 7, 0, 42, 31, 0.15, '#d4c4a1', 2);
  cityHouse3(m, 2, -5, 13, 11, 4.8);
  cityHouse3(m, 40, -3, 11, 9, 4.4);
  for (const [x, y] of [
    [0, 22],
    [51, 30],
    [39, 43],
  ])
    olive3(m, x, y, 0, 3, 1);
  m.box(7, 8, 0.15, 22, 0.45, 2.4, STONE3);
  m.box(7, 8, 0.15, 0.45, 21, 1.2, STONE3);
  m.box(7, 29, 0.15, 11, 0.45, 1.2, STONE3);
  m.box(23, 29, 0.15, 6, 0.45, 1.2, STONE3);
  m.box(29, 8, 0.15, 0.45, 7, 1.2, STONE3);
  m.box(29, 21, 0.15, 0.45, 8, 1.2, STONE3);
  for (let i = 0; i < 6; i++) m.box(8 + i * 3, 9, 0.15, 1.8, 3.5, 0.1, i % 2 ? '#bcb28a' : '#c9b68a', 6);
  m.box(8, 20, 0.2, 7, 1.4, 0.55, '#997b50');
  m.box(8.4, 20.3, 0.7, 6.2, 0.8, 0.1, '#c6b371');
  m.box(9, 26, 0.2, 4, 1, 0.5, '#7f927e');
  m.box(9.2, 26.1, 0.72, 3.6, 0.8, 0.05, WATER3, 3);
  m.box(34, 15, 0.2, 9, 4, 0.3, '#afbb9b', 2);
  m.box(35, 27, 0.2, 7, 3, 1, '#a38359');
  ritualLabel3(m, 'family', 'Besitzer · Herkunftshof', 14, 8, 6);
  ritualLabel3(m, 'priest', 'Kohen · Übergabeplatz', 39, 18, 6);
  return m;
}
function buildFirstborn3(stage) {
  const r = ritual.firstborn;
  if (firstbornJourney() && stage === 6) {
    const m = buildLand3(true),
      path = landTravelPath(LAND_SITE_BY_ID.get(r.origin));
    landRoad(m, path, 2.1, '#e5bc72', 4);
    return m.finish();
  }
  if (firstbornJourney() && stage >= 7) {
    const world = buildWorld3(),
      m = new Mesh3D();
    m.append(world);
    m.labels = world.labels.filter((l) => l.id === 'heichal');
    if (stage === 9) {
      const z = ground3(-18, 75);
      m.box(-27, 68, z, 20, 18, 0.3, '#d5c3a0', 2);
      m.box(-24, 73, z + 0.3, 14, 4, 1.05, '#a8885e');
      for (let i = 0; i < 5; i++) m.cylinder(-22 + i * 2.3, 75, z + 1.4, 0.55, 0.12, '#d6ba81', 12, 0.55);
      ritualLabel3(m, 'kohenmeal', 'Kohanim · Bechor-Fleisch', -17, 76, z + 7);
    } else ritualLabel3(m, 'altar', 'Bechor · Asara & Altardienst', 55, 40, 22);
    return m.finish();
  }
  const m = firstbornFarm3();
  if (r.kind === 'donkey' && r.way === 'arifah' && firstbornEligible() && stage >= 4) {
    m.box(18, 15, 0.15, 10, 0.5, 4.2, '#89988b');
    m.box(18, 15, 0.15, 0.5, 10, 4.2, '#89988b');
    m.box(27.5, 15, 0.15, 0.5, 10, 4.2, '#89988b');
    m.box(18, 24.5, 0.15, 3, 0.5, 4.2, '#89988b');
    m.box(25, 24.5, 0.15, 3, 0.5, 4.2, '#89988b');
    if (stage <= 5) m.box(21, 24.5, 0.15, 4, 0.5, 4.2, '#89988b');
    ritualLabel3(m, 'arifah', 'Arifa · Genickbruch · symbolisch verdeckt', 23, 20, 6);
    if (stage >= 7) {
      m.box(15, 34, 0.16, 9, 4, 0.18, '#8e8068', 6);
      ritualLabel3(m, 'burial', 'Begraben · kein Nutzen', 20, 35, 4);
    }
  } else
    ritualLabel3(
      m,
      'newborn',
      r.kind === 'donkey' ? 'Peter Chamor · Eselerstling' : 'Bechor · männlicher Erstling',
      22,
      21,
      4.5,
    );
  return m.finish();
}
function buildFirstbornMotion3(stage, u) {
  const m = new Mesh3D(),
    r = ritual.firstborn,
    t = r.clock,
    o = firstbornOutcome(stage, u),
    k = 0.72;
  if (firstbornJourney() && stage === 6) {
    const path = landTravelPath(LAND_SITE_BY_ID.get(r.origin)).map((p) => [...p, landHeight(...p) + 0.7]),
      p = routePoint3(path, 0.05 + u * 0.9);
    human3(m, { id: 4500, role: 'priest' }, p[0] - 2, p[1], p[2], { moving: r.running }, 1.1, t);
    animal3(m, r.animal, p[0], p[1] + 1, p[2], t, 0.9);
    return m.finish();
  }
  if (firstbornJourney() && stage >= 7) {
    if (stage === 9) {
      const z = ground3(-18, 75);
      for (let i = 0; i < 5; i++)
        human3(
          m,
          { id: 4500 + i, role: 'priest' },
          -22 + i * 2.4,
          77,
          z + 0.35,
          { moving: false, working: true },
          0.9,
          t,
          true,
        );
    } else {
      human3(m, { id: 4501, role: 'priest' }, 55, 43, 13, { moving: false, working: true }, 1.1, t);
      if (stage === 7 || (stage === 8 && u < 0.55)) {
        animal3(m, r.animal, 55, stage === 7 ? 60 - u * 15 : 45, 13, t, 0.85);
        human3(
          m,
          { id: 4502, role: 'priest' },
          57,
          stage === 7 ? 60 - u * 15 : 45,
          13,
          { moving: stage === 7 && r.running },
          1,
          t,
        );
      }
      if (stage === 8 && u >= 0.55) {
        m.cylinder(55, 42, 14.2, 0.3, 0.1, '#a88f62', 10);
        fire3(m, 55, 38, 20, t, 1.3);
      }
    }
    return m.finish();
  }
  human3(
    m,
    { id: 4500, role: 'worker' },
    stage >= 4 ? 30 : 15,
    22,
    0.2,
    { moving: false, working: stage === 2 || stage === 3 },
    1,
    t,
  );
  human3(m, { id: 4501, role: 'priest' }, 39, 18, 0.55, { moving: false, working: stage >= 4 }, 1, t);
  const grow = stage <= 1 ? 0.52 : k,
    donkey = r.kind === 'donkey';
  if (stage <= 3 || !o.eligible) {
    if (donkey) {
      donkey3(m, 16, 15, 0.2, t, 1.2);
      donkey3(m, 22, 21, 0.2, t, grow);
    } else {
      animal3(m, r.animal, 16, 15, 0.2, t, 1.3);
      animal3(m, r.animal, 22, 21, 0.2, t, grow);
    }
  } else if (donkey && r.way === 'arifah') {
    if (stage === 4 || (stage === 5 && u < 0.65)) donkey3(m, 23, 20, 0.2, t, k);
    if (o.dead && !o.buried) {
      const p = stage === 7 ? Math.min(1, u / 0.8) : 0;
      donkey3(m, 23 - 3 * p, 20 + 15 * p, 0.2, t, k, true);
      if (stage >= 6) {
        human3(
          m,
          { id: 4510, role: 'worker' },
          21 - 3 * p,
          20 + 15 * p,
          0.2,
          { moving: stage === 7, working: stage === 6 },
          1,
          t,
        );
        human3(
          m,
          { id: 4511, role: 'worker' },
          26 - 3 * p,
          20 + 15 * p,
          0.2,
          { moving: stage === 7, working: stage === 6 },
          1,
          t,
        );
      }
    }
    if (stage === 5) {
      const swing = Math.max(0, 1 - Math.abs(u - 0.55) / 0.1);
      m.beam([24, 3.6, 20], [24 + swing * 0.5, 4.8 - swing * 1.5, 20], 0.11, '#756c5b', 6);
      human3(m, { id: 4510, role: 'worker' }, 24, 20, 0.2, { moving: false, working: u < 0.65 }, 1, t);
    }
    if (o.buried) {
      m.ellipsoid(20, 35, 0.18, 4.5, 2, 0.45, '#ac997c', 12, 4);
      human3(m, { id: 4510, role: 'worker' }, 25, 35, 0.2, { moving: false, working: stage === 7 }, 1, t);
    }
  } else if (donkey) {
    donkey3(m, 21 + (stage >= 8 ? u * 4 : 0), 21, 0.2, t, k);
    if (stage >= 4) {
      const p = stage < 6 ? 0 : stage === 6 ? u : 1,
        x = 26 + 11 * p,
        y = 26 - 6 * p;
      animal3(m, r.seh, x, y, 0.3, t, 0.8);
      if (stage === 6) human3(m, { id: 4512, role: 'worker' }, x + 1.5, y, 0.3, { moving: r.running }, 1, t);
      if (stage === 7 && u > 0.6) m.cylinder(39, 22, 0.35, 3, 0.06, '#9cb5a0', 24, 3, 4);
    }
  } else {
    const p = stage === 4 ? u : stage >= 5 ? 1 : 0;
    animal3(m, r.animal, 22 + 15 * p, 21 - 2 * p, 0.3, t, k);
    if (stage === 5 && r.status === 'blemish') m.ellipsoid(38, 19, 1.7, 0.3, 0.1, 0.3, '#a99477', 8, 4);
    if (stage >= 7 && r.status === 'blemish')
      human3(m, { id: 4513, role: 'priest' }, 37, 27, 0.3, { moving: false, working: true }, 1, t);
  }
  if (stage === 2 && o.eligible) {
    const n = 1 + Math.floor(u * 6);
    for (let i = 0; i < n; i++) m.ellipsoid(21, 21, 3 + i * 0.2, 0.28, 0.28, 0.07, '#d8bd75', 9, 3, 4);
  }
  if (stage === 3 && r.kind === 'kosher')
    for (let i = 0; i < 8; i++)
      m.box(12 + i * 1.3, 34, 0.2, 1, 1, 0.15, i <= Math.floor(u * 7) ? '#a4b58d' : '#b4ac8c', 2);
  return m.finish();
}
function infant3(m, x, y, z, t) {
  const breath = Math.sin(t * 1.7) * 0.025;
  m.ellipsoid(x, y, z, 0.55, 1.1, 0.34 + breath, '#eee2c7', 14, 7);
  m.ellipsoid(x, y - 0.75, z + 0.2, 0.3, 0.32, 0.28, '#d8b893', 12, 6);
  m.ellipsoid(x, y - 0.88, z + 0.39, 0.32, 0.25, 0.1, '#c4c7ae', 10, 4);
  for (const s of [-1, 1])
    m.ellipsoid(x + s * 0.11, y - 0.96, z + 0.39, 0.035, 0.012, t % 5 < 0.35 ? 0.006 : 0.025, '#514f40', 5, 3);
  for (let i = 0; i < 3; i++)
    m.beam([x - 0.4, z + 0.24, y - 0.2 + i * 0.3], [x + 0.4, z + 0.24, y - 0.2 + i * 0.3], 0.025, '#c6c3aa', 5);
}
function mother3(m, x, y, z, t) {
  m.cylinder(x, y, z, 0.48, 1.8, '#78938a', 12, 0.28);
  m.ellipsoid(x, y, z + 2.18, 0.25, 0.24, 0.31, '#c7a27e', 10, 6);
  m.ellipsoid(x, y + 0.08, z + 2.22, 0.31, 0.26, 0.34, '#c3c5ad', 10, 6);
  m.ellipsoid(x, y - 0.15, z + 2.18, 0.19, 0.1, 0.23, '#d3ad88', 10, 6);
  for (const s of [-1, 1]) {
    const q = Math.sin(t * 1.2) * 0.1;
    m.beam([x + s * 0.3, z + 1.6, y], [x + s * 0.48, z + 1.0 + q, y - 0.3], 0.09, '#78938a', 7);
    m.ellipsoid(x + s * 0.48, y - 0.3, z + 1.0 + q, 0.11, 0.11, 0.12, '#d3ad88', 7, 4);
  }
}
function buildPidyon3(stage) {
  const m = new Mesh3D();
  m.box(-4, -6, -0.3, 61, 57, 0.3, '#acae8a', 6);
  m.box(3, 5, 0, 45, 33, 0.25, '#d6c6a7', 2);
  m.box(3, 5, 0.25, 45, 0.6, 5.7, STONE3);
  m.box(3, 5, 0.25, 0.6, 33, 3.7, STONE3);
  for (let i = 0; i < 11; i++) m.box(4 + i * 4, 5.65, 2.6, 2.8, 0.04, 0.055, '#b6a88e');
  arch3(m, 34, 5, 0.3, 9, 0.9, 5.1, STONE3, 'x', true);
  columns3(m, 8, 8, 18, 0, 0.3, 4.6);
  m.box(8, 8, 4.9, 18, 8, 0.1, '#b6b39b', 6);
  m.box(9, 19, 0.3, 9, 9, 0.12, '#8aaba4', 2);
  m.box(10, 20, 0.45, 7, 7, 0.07, '#b2c1ab', 2);
  m.box(13, 23, 0.55, 2.1, 3.7, 0.22, '#ad895e');
  for (const x of [13, 15]) for (const y of [23, 26.5]) m.cylinder(x, y, 0.45, 0.08, 0.75, WOOD3, 7);
  m.box(13, 23.05, 0.8, 2.1, 0.13, 0.5, WOOD3);
  m.box(13, 26.4, 0.8, 2.1, 0.13, 0.5, WOOD3);
  m.box(13.15, 23.25, 0.81, 1.8, 2.9, 0.12, '#ddd4b9', 2);
  m.box(22, 19, 0.25, 15, 8, 0.18, '#cbbd9b', 2);
  m.box(23, 22, 0.5, 13, 3.4, 1, '#9c7c53');
  m.box(23, 22, 1.52, 13, 3.4, 0.08, '#e3d7b8', 2);
  m.cylinder(23.9, 23.6, 1.62, 0.6, 0.1, '#ccb887', 14, 0.6);
  m.cylinder(35, 23.6, 1.62, 0.6, 0.1, '#b8c4b5', 14, 0.6);
  m.box(9, 32, 0.3, 9, 2, 0.8, WOOD3);
  m.box(35, 32, 0.3, 8, 2, 0.8, WOOD3);
  olive3(m, 52, 25, 0, 7, 1.1);
  m.cylinder(46, 11, 0.25, 0.5, 0.8, '#b29270', 12, 0.35);
  for (let i = 0; i < 30; i++)
    m.box(21 + (i % 10) * 1.7, 33 + Math.floor(i / 10) * 1.5, 0.25, 1.15, 0.9, 0.12, '#aba78d', 2);
  ritualLabel3(m, 'infant', 'Sohn · bei der Familie', 14, 25, 4);
  ritualLabel3(m, 'father', 'Vater · fünf Selaim', 23, 20, 5);
  ritualLabel3(m, 'kohen', 'Kohen · Empfänger', 37, 20, 5);
  if (stage >= 2 && stage <= 3) ritualLabel3(m, 'days', '30 Tage vollenden → 31. Lebenstag', 29, 36, 3);
  if (!pidyonEligible()) ritualLabel3(m, 'exemption', 'Befreiter Lehrfall · keine Auslösung', 29, 28, 4);
  return m.finish();
}
function buildPidyonMotion3(stage, u) {
  const m = new Mesh3D(),
    r = ritual.pidyon,
    t = r.clock,
    eligible = pidyonEligible();
  infant3(m, 14, 24.8, 1.05, t);
  mother3(m, 11, 25, 0.45, t);
  human3(
    m,
    { id: 4600, role: 'visitor' },
    stage === 5 ? 23 - u : 22,
    20,
    0.5,
    { moving: stage === 5 && r.running, working: stage === 6 && eligible },
    1.15,
    t,
  );
  human3(m, { id: 4601, role: 'priest' }, 37, 20, 0.5, { moving: false, working: stage === 7 && eligible }, 1.15, t);
  for (let i = 0; i < 2; i++)
    human3(
      m,
      { id: 4610 + i, role: 'visitor' },
      stage === 9 ? 10 + i * 28 : 7 + i * 36,
      stage === 9 ? 31 : 13,
      0.4,
      { moving: false, working: stage === 9 },
      0.95,
      t,
      stage === 9,
    );
  const days = stage < 2 ? 0 : stage === 2 ? Math.min(30, 1 + Math.floor(u * 30)) : 30;
  for (let i = 0; i < days; i++)
    m.box(21 + (i % 10) * 1.7, 33 + Math.floor(i / 10) * 1.5, 0.38, 1.15, 0.9, 0.06, '#a5c59b', 2);
  if (eligible && stage >= 3)
    m.box(38.8, 34, 0.3, 2.2, 2.3, 0.3, r.calendar === 'shabbat' && stage === 3 && u < 0.6 ? '#b29d75' : '#e5c980', 2);
  if (eligible && stage >= 4) {
    const progress = stage < 7 ? 0 : stage > 7 ? 5 : Math.min(5, u * 6);
    for (let i = 0; i < 5; i++) {
      const q = Math.max(0, Math.min(1, progress - i)),
        x = 24 + q * 11,
        y = 23.6,
        z = 1.75 + i * 0.13 + Math.sin(q * Math.PI) * 1.15;
      m.cylinder(x, y, z, 0.27, 0.105, '#cad6d3', 20, 0.27, 5);
      m.box(x - 0.13, y - 0.015, z + 0.106, 0.26, 0.025, 0.012, '#6e837c', 0);
    }
  }
  if (stage === 9 && eligible) {
    m.ellipsoid(29, 23.5, 1.9, 1.1, 0.7, 0.12, '#c4a477', 10, 4);
    m.cylinder(32, 23.5, 1.7, 0.5, 0.13, '#b49158', 10, 0.5);
  }
  return m.finish();
}
function firstbornCameraHome(stage) {
  const r = ritualState();
  let target = [25, 2.3, 21],
    distance = 48;
  if (country.scope === 'pidyon') {
    target = [25, 2.7, 23];
    distance = 65;
    if (stage === 7) {
      target = [29.5, 2.2, 23];
      distance = 42;
    }
  } else if (
    country.scope === 'firstborn' &&
    ritual.firstborn.kind === 'donkey' &&
    ritual.firstborn.way === 'redeem' &&
    stage >= 6
  ) {
    target = [32, 2.4, 21];
    distance = 43;
  } else if (
    country.scope === 'firstborn' &&
    ritual.firstborn.kind === 'donkey' &&
    ritual.firstborn.way === 'arifah' &&
    stage >= 7
  ) {
    target = [21, 2, 33];
    distance = 48;
  } else if (firstbornJourney() && stage === 6) {
    const a = landCityPosition(LAND_SITE_BY_ID.get(r.origin)),
      j = landXY(31.78, 35.235);
    target = [(a[0] + j[0]) / 2, 6, (a[1] + j[1]) / 2];
    distance = Math.max(140, Math.hypot(a[0] - j[0], a[1] - j[1]) * 2.1);
  } else if (firstbornJourney() && stage >= 7) {
    target = stage === 9 ? [-17, ground3(-18, 75) + 3, 75] : [55, 17, 44];
    distance = stage === 9 ? 75 : 82;
  }
  Object.assign(r.camera, {
    target,
    distance,
    pitch: 0.69,
    lastPitch: 0.69,
    bird: false,
  });
  scene3d.key = '';
  if (globalThis.scene3dReady) updateCamera3UI();
}

export { buildFirstborn3, buildFirstbornMotion3, buildPidyon3, buildPidyonMotion3, firstbornCameraHome };
