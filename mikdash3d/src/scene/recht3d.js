// Ir Miklat und Eglah Arufah in 3D
import './erstgeburt3d.js'; // legt die Auswertungsreihenfolge fest – muss der erste Import bleiben
import { tier3 } from './agenten.js';
import { routePoint3 } from './landschaft.js';
import { Mesh3D, STONE3, WATER3, WOOD3, arch3, columns3, olive3, pool3, scene3d } from './mesh3d.js';
import { prismStrip3 } from './welt3d.js';
import { human3 } from './figuren3d.js';
import { BIOMES, LAND_CITIES, LAND_CITY_BY_ID, LAND_SITE_BY_ID, country, landCityPosition } from '../data/orte.js';
import { animal3, leafTree3, regionalProfile } from './stadt3d.js';
import { geoWater3, landSurface3 } from './gelaende.js';
import { ritual, ritualState } from '../data/riten.js';
import {
  EGLAH_CITIES,
  EGLAH_FIND,
  eglahMeasurements,
  eglahOutcome,
  eglahResponsible,
  justiceMapStage,
  refugeCity,
  refugeEligible,
  refugeOutcome,
} from '../data/recht.js';
import { buildLand3, cityHouse3 } from './land3d.js';
import { movingRitualPerson3, ritualLabel3 } from './mond-zehnt3d.js';
import { updateCamera3UI } from '../ui/kamera.js';
import { numberDE } from '../ui/riten.js';

function justiceTerrain3(m, soil = '#b3b48a') {
  m.box(-20, -20, -0.5, 122, 117, 0.5, soil, 6);
  for (let i = 0; i < 42; i++) {
    const x = -14 + ((i * 29) % 107),
      y = -13 + ((i * 19) % 98);
    if (x > 5 && x < 74 && y > 4 && y < 67) continue;
    m.ellipsoid(x, y, -0.1, 2 + (i % 3), 1.3, 1.1 + (i % 2) * 0.7, ['#bdb69a', '#a89e83', '#cfc5a6'][i % 3], 7, 4);
  }
  for (const [x, y] of [
    [-5, 16],
    [80, 12],
    [82, 50],
    [-6, 62],
    [57, 79],
    [5, -7],
  ])
    olive3(m, x, y, 0, Math.abs(Math.round(x + y)), 1.15);
}
function justiceSign3(m, x, y, text) {
  m.cylinder(x, y, 0, 0.14, 4.4, WOOD3, 8);
  m.box(x - 2.2, y - 0.15, 3.2, 4.4, 0.3, 1.2, '#c5b58c');
  ritualLabel3(m, 'sign', text, x, y, 5);
}
function justiceCloth3(m, x, y, z = 0) {
  m.ellipsoid(x, y, z + 0.3, 0.65, 1.75, 0.35, '#cbc7b7', 14, 6);
  for (let i = 0; i < 4; i++)
    m.beam([x - 0.52, z + 0.53, y - 0.9 + i * 0.55], [x + 0.52, z + 0.53, y - 0.9 + i * 0.55], 0.028, '#abae9d', 5);
}
function justiceCourt3() {
  const m = new Mesh3D();
  justiceTerrain3(m);
  m.box(7, 5, 0.02, 66, 52, 0.2, '#dfceaa', 2);
  m.box(7, 5, 0.22, 66, 0.65, 8.2, STONE3);
  m.box(7, 5, 0.22, 0.65, 52, 6, STONE3);
  m.box(72.35, 5, 0.22, 0.65, 52, 2.1, STONE3);
  columns3(m, 11, 10, 58, 0, 0.3, 5.6);
  m.box(10, 8, 5.9, 60, 8, 0.22, '#aaac92', 6);
  for (let i = 0; i < 23; i++) {
    const a = Math.PI + (i / 22) * Math.PI,
      x = 40 + 27 * Math.cos(a),
      y = 31 + 19 * Math.sin(a);
    m.box(x - 0.9, y - 0.8, 0.23, 1.8, 1.7, 0.8, WOOD3);
    m.box(x - 0.9, y - 0.95, 1, 1.8, 0.25, 1.9, '#ae9770');
  }
  m.box(20, 37, 0.3, 7, 3, 1, '#ad8d60');
  m.box(54, 37, 0.3, 7, 3, 1, '#ad8d60');
  for (const x of [22, 55]) {
    m.cylinder(x, 38, 1.32, 0.13, 1.3, '#e1cfad', 8);
    m.box(x + 1, 37.5, 1.32, 1.6, 1.1, 0.025, '#daccab');
  }
  arch3(m, 36, 56, 0.2, 9, 1.2, 6, STONE3, 'x', true);
  m.box(29, 41, 0.24, 23, 11, 0.1, '#b5bea5', 2);
  ritualLabel3(m, 'court', 'Beit Din · Tat, Zeugen und Urteil', 40, 13, 8);
  ritualLabel3(m, 'witness', 'Getrennte Aussagen · zwei Sofrim', 40, 37, 5);
  return m;
}
function refugeTown3(stage) {
  const m = new Mesh3D(),
    c = refugeCity(),
    bio = regionalProfile(c);
  justiceTerrain3(m, bio.soil);
  for (let i = 0; i < 7; i++)
    m.ellipsoid(-9 + i * 14, 75, 0, 2.2, 1.3, 1.7, bio === BIOMES.basalt ? '#666d5a' : '#c3b899', 7, 4);
  m.box(1, 1, 0.02, 73, 61, 0.18, '#d4c5a5', 2);
  for (const [x, y, w, d] of [
    [1, 1, 73, 0.7],
    [1, 1, 0.7, 61],
    [73.3, 1, 0.7, 61],
    [1, 61.3, 27, 0.7],
    [40, 61.3, 34, 0.7],
  ])
    m.box(x, y, 0.2, w, d, 3.2, STONE3);
  arch3(m, 28, 61.3, 0.2, 12, 1.5, 6.2, STONE3, 'x', true);
  for (const [x, y, w, d] of [
    [6, 7, 15, 13],
    [6, 35, 15, 13],
    [50, 6, 18, 14],
    [53, 39, 15, 13],
  ])
    cityHouse3(m, x, y, w, d, 5.2);
  m.box(25, 6, 0.2, 23, 19, 0.18, '#daceaa', 2);
  m.box(25, 6, 0.4, 23, 0.5, 4.8, STONE3);
  columns3(m, 27, 9, 18, 0, 0.4, 4.4);
  m.box(26, 9, 4.9, 21, 9, 0.17, '#a4aa88', 6);
  for (let i = 0; i < 3; i++) m.box(28 + i * 6, 17, 0.4, 4, 2, 0.9, WOOD3);
  pool3(m, 27, 31, 14, 12, 1.1, 3);
  m.box(46, 30, 0.2, 8, 3, 1.1, '#a78a60');
  for (let i = 0; i < 5; i++) m.cylinder(47 + i * 1.2, 31, 1.38, 0.42, 0.1, '#d2b383', 12, 0.42);
  m.box(44, 32, 3.7, 12, 5, 0.1, '#a5b1a0', 6);
  for (const [x, y] of [
    [44, 32],
    [56, 32],
    [44, 37],
    [56, 37],
  ])
    m.cylinder(x, y, 0.2, 0.09, 3.5, WOOD3, 6);
  m.box(25, 44, 0.2, 23, 12, 0.1, '#c4b8a0', 2);
  m.box(27, 46, 0.3, 17, 3, 0.8, '#a18a63');
  m.ribbon(
    [
      [-16, 76, 0.06],
      [90, 76, 0.06],
    ],
    2.8,
    WATER3,
    3,
  );
  m.box(31.2, 72, 0.22, 5.6, 8, 0.13, STONE3);
  for (const x of [31.2, 36.45]) m.box(x, 72, 0.35, 0.35, 8, 0.65, STONE3);
  ritualLabel3(m, 'bridge', 'Freier Weg · Brücke', 34, 77, 4);
  justiceSign3(m, 26, 65, 'מקלט מקלט · zur Zuflucht');
  ritualLabel3(m, 'city', c.name + ' · ' + c.he, 37, 3, 8);
  ritualLabel3(m, 'study', 'Lehrer & Schüler · Tora', 37, 14, 7);
  ritualLabel3(m, 'water', 'Wasser & Versorgung', 34, 37, 4);
  ritualLabel3(m, 'home', 'Wohnung · Leben in der Stadt', 13, 41, 7);
  if (stage === 2) ritualLabel3(m, 'gate', 'Ankunft · vorläufige Aufnahme', 34, 65, 6);
  if (stage === 7) {
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2,
        b = ((i + 0.6) / 32) * Math.PI * 2;
      m.ribbon(
        [
          [37 + 51 * Math.cos(a), 31 + 42 * Math.sin(a), 0.18],
          [37 + 51 * Math.cos(b), 31 + 42 * Math.sin(b), 0.18],
        ],
        0.38,
        '#d5a960',
        4,
      );
    }
    justiceSign3(m, 83, 39, 'Techum · Schutzgrenze, schematisch');
    ritualLabel3(m, 'boundary', '2000 Amot · keine vermessene Grenze', 74, 62, 5);
  }
  return m;
}
let refugeRouteCache3 = null;
function justiceDrySegment3(a, b) {
  const n = Math.max(1, Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) * 2));
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    if (geoWater3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u)) return false;
  }
  return true;
}
function justiceDryRoute3(a, b) {
  if (justiceDrySegment3(a, b)) return [a, b];
  const step = 3,
    key = (i, j) => i + ',' + j,
    heap = [],
    cost = new Map(),
    parent = new Map(),
    nodes = new Map(),
    closed = new Set(),
    push = (v) => {
      heap.push(v);
      let k = heap.length - 1;
      while (k > 0) {
        const p = (k - 1) >> 1;
        if (heap[p].f <= v.f) break;
        heap[k] = heap[p];
        k = p;
      }
      heap[k] = v;
    },
    pop = () => {
      const top = heap[0],
        last = heap.pop();
      if (heap.length) {
        let k = 0;
        while (k * 2 + 1 < heap.length) {
          let j = k * 2 + 1;
          if (j + 1 < heap.length && heap[j + 1].f < heap[j].f) j++;
          if (last.f <= heap[j].f) break;
          heap[k] = heap[j];
          k = j;
        }
        heap[k] = last;
      }
      return top;
    };
  const start = {
    i: 0,
    j: 0,
    p: a,
    k: '0,0',
    g: 0,
    f: Math.hypot(a[0] - b[0], a[1] - b[1]),
  };
  push(start);
  nodes.set(start.k, start);
  cost.set(start.k, 0);
  const minX = Math.min(a[0], b[0]) - 65,
    maxX = Math.max(a[0], b[0]) + 65,
    minY = Math.min(a[1], b[1]) - 65,
    maxY = Math.max(a[1], b[1]) + 65;
  let end = null;
  while (heap.length && closed.size < 40000) {
    const q = pop();
    if (closed.has(q.k)) continue;
    closed.add(q.k);
    if (Math.hypot(q.p[0] - b[0], q.p[1] - b[1]) <= step * 1.45 && justiceDrySegment3(q.p, b)) {
      end = q;
      break;
    }
    for (const [di, dj] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ]) {
      const i = q.i + di,
        j = q.j + dj,
        k = key(i, j),
        p = [a[0] + i * step, a[1] + j * step];
      if (closed.has(k) || p[0] < minX || p[0] > maxX || p[1] < minY || p[1] > maxY || !justiceDrySegment3(q.p, p))
        continue;
      const g = q.g + Math.hypot(di, dj) * step;
      if (g >= (cost.get(k) ?? Infinity)) continue;
      const v = { i, j, p, k, g, f: g + Math.hypot(p[0] - b[0], p[1] - b[1]) };
      cost.set(k, g);
      parent.set(k, q.k);
      nodes.set(k, v);
      push(v);
    }
  }
  if (!end) throw new Error('Kein trockener Modellweg zur Zufluchtsstadt');
  const result = [b];
  for (let q = end; q; q = nodes.get(parent.get(q.k))) result.push(q.p);
  return result.reverse();
}
function refugeRoute3() {
  const r = ritual.refuge,
    key = r.origin + '|' + r.city;
  if (refugeRouteCache3?.key === key) return refugeRouteCache3.path;
  const a = landCityPosition(LAND_SITE_BY_ID.get(r.origin)),
    b = landCityPosition(refugeCity()),
    route = justiceDryRoute3(a, b),
    path = [];
  for (let j = 1; j < route.length; j++) {
    const a = route[j - 1],
      b = route[j],
      n = Math.max(1, Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 1.5));
    for (let i = 0; i < n; i++) {
      const u = i / n,
        x = a[0] + (b[0] - a[0]) * u,
        y = a[1] + (b[1] - a[1]) * u;
      path.push([x, y, landSurface3(x, y) + 0.7]);
    }
  }
  path.push([b[0], b[1], landSurface3(...b) + 0.7]);
  refugeRouteCache3 = { key, path };
  return path;
}
function buildRefuge3(stage) {
  const r = ritual.refuge;
  if (justiceMapStage(stage)) {
    const m = buildLand3(true),
      path = refugeRoute3();
    for (let i = 1; i < path.length; i++) prismStrip3(m, path[i - 1], path[i], 2.4, 0.3, '#dfb46d', 4);
    m.labels = m.labels.filter((l) => l.kind === 'landfeature' || LAND_CITY_BY_ID.get(l.id)?.refuge);
    for (const c of LAND_CITIES.filter((c) => c.refuge)) {
      const p = landCityPosition(c);
      m.cylinder(p[0], p[1], landSurface3(...p) + 1, 3, 0.13, c.id === r.city ? '#f2d597' : '#aec8b8', 20, 3, 4);
    }
    const a = path[0],
      b = path.at(-1);
    ritualLabel3(m, 'origin', 'Herkunft · ' + LAND_SITE_BY_ID.get(r.origin).name, a[0], a[1], a[2] + 6);
    ritualLabel3(m, 'destination', 'Zuflucht · ' + refugeCity().name, b[0], b[1], b[2] + 6);
    return m.finish();
  }
  if (stage === 3 || (stage >= 4 && !refugeEligible())) return justiceCourt3().finish();
  if (stage === 0) {
    const m = new Mesh3D();
    justiceTerrain3(m);
    cityHouse3(m, 5, 6, 18, 13, 5);
    m.box(26, 13, 0.1, 21, 22, 0.15, '#d6c5a3', 2);
    m.box(32, 20, 0.2, 6, 2.3, 1.1, WOOD3);
    m.box(40, 18, 0.2, 3, 3, 1.7, '#b4a885');
    justiceSign3(m, 57, 35, 'Zufluchtsweg · Gericht prüft');
    ritualLabel3(m, 'incident', 'Arbeitsplatz · angenommener Todesfall', 33, 26, 6);
    return m.finish();
  }
  const m = refugeTown3(stage);
  if (stage === 8 && refugeEligible()) {
    m.box(27, 45, 0.4, 19, 11, 0.08, '#bbc8b0', 2);
    ritualLabel3(
      m,
      'hp',
      r.hp === 'death'
        ? 'Nachricht · Tod des maßgeblichen Kohen Gadol'
        : r.hp === 'none'
          ? 'Beim Urteil kein Kohen Gadol'
          : 'Kohen Gadol lebt · Aufenthalt dauert an',
      37,
      51,
      6,
    );
  }
  return m.finish();
}
function buildRefugeMotion3(stage, u) {
  const m = new Mesh3D(),
    r = ritual.refuge,
    t = r.clock,
    o = refugeOutcome(stage, u);
  if (justiceMapStage(stage)) {
    let path = refugeRoute3();
    if (stage === 9) path = [...path].reverse();
    const p = routePoint3(path, 0.04 + u * 0.91);
    human3(m, { id: 5100, role: 'worker' }, p[0], p[1], p[2], { moving: r.running }, 1.55, t);
    if (stage === 4)
      for (const s of [-1, 1])
        human3(m, { id: 5105 + s, role: 'scribe' }, p[0] + s * 2.4, p[1] + 1, p[2], { moving: r.running }, 1.35, t);
    if (stage === 1) {
      const q = routePoint3(path, Math.max(0.01, u * 0.7 - 0.08));
      human3(m, { id: 5119, role: 'visitor' }, q[0], q[1], q[2], { moving: r.running }, 1.15, t);
      ritualLabel3(m, 'avenger', 'Go’el HaDam · Schutz vor Vergeltung', q[0], q[1], q[2] + 6);
    }
    return m.finish();
  }
  if (stage === 3 || (stage >= 4 && !o.eligible)) {
    for (let i = 0; i < 23; i++) {
      const a = Math.PI + (i / 22) * Math.PI;
      human3(
        m,
        { id: 5120 + i, role: 'judge' },
        40 + 27 * Math.cos(a),
        31 + 19 * Math.sin(a),
        1.1,
        { moving: false, working: i % 5 === Math.floor(t) % 5 },
        0.9,
        t,
        true,
      );
    }
    for (const [i, x] of [
      [0, 22],
      [1, 55],
    ])
      human3(m, { id: 5150 + i, role: 'scribe' }, x, 40, 0.3, { moving: false, working: true }, 0.9, t, true);
    if (!(stage >= 4 && o.free))
      human3(m, { id: 5100, role: 'worker' }, 40, 47, 0.35, { moving: false, working: stage === 3 && u < 0.6 }, 1.1, t);
    human3(m, { id: 5160, role: 'visitor' }, 18, 49, 0.3, { moving: false }, 0.95, t);
    human3(m, { id: 5161, role: 'visitor' }, 63, 49, 0.3, { moving: false }, 0.95, t);
    if (stage >= 4 && o.free) movingRitualPerson3(m, 5100, 'worker', [40, 48, 0.35], [40, 66, 0.35], u, t, 1.1);
    if (o.judged)
      ritualLabel3(
        m,
        'verdict',
        o.eligible
          ? 'Galut · zurück zur Zufluchtsstadt'
          : o.free
            ? 'Nahe Ones · keine Galut'
            : 'Kein Schutz durch Galut',
        40,
        36,
        6,
      );
    return m.finish();
  }
  if (stage === 0) {
    human3(m, { id: 5100, role: 'worker' }, 30, 22, 0.2, { moving: false, working: u < 0.3 }, 1.1, t);
    if (u < 0.35 && r.case !== 'intentional') m.box(34, 24, 3.1 - u * 7, 4, 0.65, 0.4, WOOD3);
    else justiceCloth3(m, 36, 26, 0.25);
    human3(m, { id: 5101, role: 'visitor' }, 43, 29, 0.2, { moving: false, working: u > 0.35 }, 1, t);
    return m.finish();
  }
  for (let i = 0; i < 7; i++)
    human3(
      m,
      { id: 5170 + i, role: i % 3 === 0 ? 'levi' : 'visitor' },
      i % 2 ? 44 : 21,
      12 + i * 6,
      0.35,
      { moving: r.running && i % 3 === 0, working: i % 3 === 1 },
      0.9,
      t + i,
    );
  if (stage === 2) {
    movingRitualPerson3(m, 5100, 'worker', [34, 75, 0.3], [34, 55, 0.3], Math.min(1, u * 1.4), t, 1.1);
    for (let i = 0; i < 3; i++)
      human3(m, { id: 5180 + i, role: 'judge' }, 28 + i * 6, 55, 0.3, { moving: false, working: true }, 0.95, t);
  } else if (stage === 6) {
    for (let i = 0; i < 3; i++)
      human3(
        m,
        { id: i === 1 ? 5100 : 5185 + i, role: i === 0 ? 'scribe' : 'visitor' },
        29 + i * 6,
        20,
        1.3,
        { moving: false, working: true },
        1,
        t,
        true,
      );
    for (let i = 0; i < 2; i++) m.cylinder(29 + i * 6, 18, 1.4, 0.12, 1.4, '#e2cda9', 8);
  } else if (stage === 7) {
    movingRitualPerson3(m, 5100, 'worker', [35, 54, 0.3], [62, 54, 0.3], u < 0.5 ? u * 2 : 2 - u * 2, t, 1.1);
    human3(m, { id: 5119, role: 'visitor' }, 89, 57, 0.2, { moving: false }, 1, t);
    ritualLabel3(m, 'safe', 'Innerhalb des Techum · Wohnen in der Stadt', 49, 55, 5);
  } else if (stage === 8) {
    human3(m, { id: 5100, role: 'worker' }, 35, 52, 0.5, { moving: false, working: o.released }, 1.1, t);
    movingRitualPerson3(m, 5190, 'scribe', [36, 65, 0.3], [40, 52, 0.5], Math.min(1, u * 2), t, 1.1);
    m.cylinder(40, 51, 1.5, 0.12, 1.3, '#e3cfad', 8);
    if (o.released) ritualLabel3(m, 'release', 'Galut beendet · Heimkehr erlaubt', 36, 47, 6);
  } else
    human3(
      m,
      { id: 5100, role: 'worker' },
      stage === 5 ? 15 : 34,
      stage === 5 ? 47 : 51,
      0.3,
      { moving: false, working: true },
      1.1,
      t,
    );
  return m.finish();
}
const JUSTICE_STREAM = [
  [5, 80, -0.15],
  [18, 66, -0.15],
  [37, 53, -0.15],
  [49, 34, -0.15],
  [66, 14, -0.15],
  [72, -9, -0.15],
];
function eglahMiniTown3(m, c) {
  const dx = c.x - EGLAH_FIND[0],
    dy = c.y - EGLAH_FIND[1],
    n = Math.hypot(dx, dy),
    vx = dx / n,
    vy = dy / n;
  m.cylinder(c.x, c.y, 0.03, 4.4, 0.1, '#d2c4a5', 24, 4.4, 2);
  for (let i = 0; i < 5; i++) {
    const side = (i % 2 ? 1 : -1) * (4 + (i % 3) * 2),
      back = 5 + Math.floor(i / 2) * 5,
      x = c.x + vx * back - vy * side,
      y = c.y + vy * back + vx * side;
    cityHouse3(m, x - 2.5, y - 2.3, 5, 4.6, 3.2 + (i % 2) * 0.5);
  }
  for (let i = 0; i < 2; i++)
    olive3(m, c.x + vx * 14 - vy * (i ? 13 : -13), c.y + vy * 14 + vx * (i ? 13 : -13), 0, i + 7, 0.7);
  m.cylinder(c.x + vx * 3, c.y + vy * 3, 0.18, 0.65, 0.65, '#9f9f86', 12, 0.65);
  m.cylinder(c.x + vx * 3, c.y + vy * 3, 0.86, 0.48, 0.045, WATER3, 12, 0.48, 3);
}
function eglahField3(stage) {
  const m = new Mesh3D();
  justiceTerrain3(m, '#b6b18b');
  for (const c of EGLAH_CITIES) {
    eglahMiniTown3(m, c);
    ritualLabel3(m, 'measure-' + c.id, c.name + ' · Gericht 23', c.x, c.y, 7);
  }
  if (stage <= 2) {
    ritualLabel3(m, 'find', 'Fundort · Täter unbekannt', ...EGLAH_FIND, 4);
    const a = eglahMeasurements();
    if (stage === 2) {
      const city = eglahResponsible();
      m.cylinder(city.x, city.y, 0.1, 8, 0.08, '#d9be79', 30, 8, 4);
      ritualLabel3(m, 'responsible', city.name + ' · verantwortlich', city.x, city.y, 8);
    }
  }
  return m;
}
function eglahValley3(stage) {
  const m = new Mesh3D();
  justiceTerrain3(m, '#b7ad8c');
  m.ribbon(
    JUSTICE_STREAM.map((p) => [p[0], p[1], 0.03]),
    7,
    '#a7b4a5',
    2,
  );
  m.ribbon(
    JUSTICE_STREAM.map((p) => [p[0], p[1], 0.1]),
    4.3,
    WATER3,
    3,
  );
  for (let i = 0; i < 26; i++) {
    const p = routePoint3(JUSTICE_STREAM, (i + 0.3) / 27);
    for (const s of [-1, 1]) m.ellipsoid(p[0] + s * 4.3, p[1], 0.1, 1.1 + (i % 2) * 0.3, 0.8, 0.5, '#c4bba1', 7, 4);
  }
  for (const [x, y] of [
    [5, 61],
    [59, 27],
    [68, 42],
    [38, 75],
  ])
    leafTree3(m, x, y, 0, x, 1.2);
  cityHouse3(m, 2, 5, 16, 12, 5.2);
  m.ribbon(
    [
      [12, 22, 0.12],
      [23, 34, 0.12],
      [39, 43, 0.12],
      [48, 42, 0.12],
    ],
    3,
    '#d7c6a0',
    2,
  );
  ritualLabel3(m, 'stream', 'Nachal Eitan · kräftige Strömung', 36, 58, 5);
  ritualLabel3(m, 'heifer', 'Färse · ohne Arbeit, ohne Joch', 29, 32, 5);
  if (stage >= 5 && !eglahOutcome(stage).cancelled) {
    const x = 40,
      y = 40;
    for (const [xx, yy, w, d] of [
      [x, y, 9, 0.35],
      [x, y, 0.35, 8],
      [x + 8.65, y, 0.35, 8],
      [x, y + 7.65, 9, 0.35],
    ])
      m.box(xx, yy, 0, w, d, stage === 5 ? 3.8 : 0.3, '#8d9c8b');
    if (stage === 5) m.box(x, y, 3.8, 9, 8, 0.14, '#adb8a2');
    ritualLabel3(
      m,
      'arifah',
      stage === 5 ? 'Arifa · verdeckte Symbolszene' : 'Ort der Arifa · kein Tempelaltar',
      44,
      44,
      5,
    );
  }
  if (stage >= 6 && !eglahOutcome(stage).cancelled) {
    ritualLabel3(m, 'washing', 'Stadtälteste · Händewaschung', 42, 52, 6);
    ritualLabel3(m, 'kohanim', 'Kohanim · Sühnebitte', 57, 50, 6);
  }
  if (stage === 9 && eglahOutcome(stage).dead) {
    for (const [x, y] of [
      [33, 39],
      [53, 40],
      [53, 57],
      [33, 58],
    ])
      justiceSign3(m, x, y, 'Keine Bodenarbeit · keine Aussaat');
  }
  return m;
}
function heifer3(m, x, y, z, t, dead = false) {
  if (tier3(m, 'rind', x, y, z, 0.85, { gewand: '#c3a47c', liegt: dead })) return;
  const col = '#c7b291',
    k = 0.88;
  if (dead) {
    m.ellipsoid(x, y, z + 0.32, 1.5, 0.67, 0.35, col, 12, 6);
    m.ellipsoid(x + 1.35, y, z + 0.35, 0.42, 0.42, 0.25, '#dbc5a3', 10, 5);
    return;
  }
  m.ellipsoid(x, y, z + 1.1, 1.4 * k, 0.61 * k, 0.7 * k, col, 12, 7);
  m.ellipsoid(x + 1.22 * k, y, z + 1.54, 0.46 * k, 0.4 * k, 0.46 * k, '#ccb999', 10, 6);
  m.ellipsoid(x + 1.5 * k, y, z + 1.37, 0.24 * k, 0.38 * k, 0.2 * k, '#e1cdab', 9, 5);
  for (const s of [-1, 1]) {
    m.ellipsoid(x + 1.2 * k, y + s * 0.45 * k, z + 1.7, 0.26 * k, 0.2 * k, 0.11 * k, col, 8, 4);
    m.ellipsoid(x + 1.42 * k, y + s * 0.31 * k, z + 1.65, 0.05, 0.04, 0.065, '#383d32', 6, 4);
    for (const a of [-1, 1]) {
      const swing = Math.sin(t * 3.5 + a + s) * 0.14;
      m.beam(
        [x + a * 0.86 * k, z + 0.92, y + s * 0.42 * k],
        [x + a * 0.86 * k + swing, z + 0.13, y + s * 0.42 * k],
        0.1,
        '#9b8c73',
        7,
      );
      m.box(x + a * 0.86 * k + swing - 0.13, y + s * 0.42 * k - 0.1, z, 0.26, 0.22, 0.14, '#615e4b');
    }
  }
  m.beam([x - 1.1 * k, z + 1.3, y], [x - 1.52 * k, z + 0.7, y + 0.12 * Math.sin(t)], 0.06, '#927d62', 6);
}
function justicePour3(m, x, y, z, t) {
  const tilt = 0.08 * Math.sin(t * 1.7);
  m.cylinder(x, y, z + 2, 0.24, 0.6, '#b48e60', 10, 0.17);
  m.beam([x + 0.2, z + 2.1, y], [x + 0.5, z + 1.8, y], 0.07, '#bda17b', 6);
  for (let i = 0; i < 8; i++) {
    const h = (i * 0.19 + t * 0.7) % 1.2;
    m.ellipsoid(x + 0.52 + tilt, y, z + 1.8 - h, 0.033, 0.033, 0.085, '#afd5d0', 6, 4, 3);
  }
  m.ellipsoid(x + 0.55, y, z + 0.12, 0.25, 0.22, 0.018, '#95bdb2', 10, 3, 3);
}
function buildEglah3(stage) {
  const m = stage <= 2 ? eglahField3(stage) : eglahValley3(stage);
  if (stage === 3) {
    m.box(22, 26, 0.1, 14, 15, 0.15, '#cbbf9f', 2);
    ritualLabel3(m, 'heifer-check', 'Höchstens 2 Jahre · Eignung prüfen', 29, 33, 6);
  }
  if (eglahOutcome(stage).cancelled) ritualLabel3(m, 'cancel', 'Täter bekannt · Färse zur Herde', 22, 29, 6);
  return m.finish();
}
function buildEglahMotion3(stage, u) {
  const m = new Mesh3D(),
    r = ritual.eglah,
    t = r.clock,
    o = eglahOutcome(stage, u);
  if (stage <= 2) {
    if (stage < 2 || u < 0.4) justiceCloth3(m, ...EGLAH_FIND, 0.12);
    for (let i = 0; i < 5; i++) {
      const cities = eglahMeasurements(),
        c = cities[Math.min(2, Math.floor(u * 3))],
        v = Math.min(1, (u * 3) % 1);
      let x = 25 + i * 3,
        y = 38 + (i % 2) * 3;
      if (stage === 1) {
        x = EGLAH_FIND[0] + (c.x - EGLAH_FIND[0]) * v + (i - 2) * 1.1;
        y = EGLAH_FIND[1] + (c.y - EGLAH_FIND[1]) * v + 1;
      }
      human3(
        m,
        { id: 5300 + i, role: 'judge' },
        x,
        y,
        0.25,
        { moving: stage === 1 && r.running, working: stage === 1 },
        1,
        t,
      );
    }
    if (stage === 0) {
      movingRitualPerson3(m, 5310, 'visitor', [48, 41, 0.2], [38, 32, 0.2], u, t, 1.1);
    }
    if (stage === 1 || stage === 2) {
      const cities = eglahMeasurements(),
        completed = stage === 2 ? 3 : Math.floor(u * 3),
        active = Math.min(2, Math.floor(u * 3));
      for (let i = 0; i < 3; i++) {
        const c = cities[i],
          v = stage === 2 || i < completed ? 1 : i === active ? (u * 3) % 1 : 0;
        if (v <= 0) continue;
        m.ribbon(
          [
            [32, 31, 0.62],
            [32 + (c.x - 32) * v, 31 + (c.y - 31) * v, 0.62],
          ],
          0.12,
          i === active ? '#e3c47e' : '#ece0bf',
          4,
        );
        if (v > 0.15)
          ritualLabel3(
            m,
            'distance-' + c.id,
            c.name + ' · ' + numberDE(c.distance * v) + ' Modelleinheiten',
            32 + ((c.x - 32) * v) / 2,
            31 + ((c.y - 31) * v) / 2,
            3.6,
          );
      }
    }
    if (stage === 2 && u > 0.4) {
      m.ellipsoid(32, 31, 0.1, 1.1, 2.1, 0.4, '#a49578', 10, 4);
    }
    if (stage === 2 && u > 0.4) ritualLabel3(m, 'burial-person', 'Bestattung des Getöteten', 32, 31, 5);
    return m.finish();
  }
  const elders = 5;
  for (let i = 0; i < elders; i++) {
    const a = Math.PI * 0.25 + i * Math.PI * 0.4,
      x = stage === 6 ? 44 + 3 * Math.cos(a) : stage < 5 ? 24 + i * 3 : 33 + i * 4,
      y = stage === 6 ? 44 + 3 * Math.sin(a) : stage < 5 ? 38 : 53;
    human3(
      m,
      { id: 5320 + i, role: 'judge' },
      x,
      y,
      0.22,
      {
        moving: stage === 4 && u < 0.5 && r.running,
        working: stage === 6 || stage === 7,
      },
      1.05,
      t,
    );
    if (stage === 6 && !o.cancelled) justicePour3(m, x - 0.6 * Math.cos(a), y - 0.6 * Math.sin(a), 0.2, t + i);
  }
  for (let i = 0; i < 2; i++)
    human3(
      m,
      { id: 5330 + i, role: 'priest' },
      55 + i * 4,
      49,
      0.2,
      { moving: false, working: stage === 8 && !o.cancelled },
      1.08,
      t,
    );
  for (let i = 0; i < 4; i++)
    human3(m, { id: 5340 + i, role: 'visitor' }, 18 + i * 7, 64, 0.15, { moving: false }, 0.92, t);
  if (o.cancelled) {
    const q = Math.max(0, Math.min(1, stage === 4 ? (u - 0.5) * 2 : stage === 5 ? u : 1));
    heifer3(m, 44 - 24 * q, 43 - 19 * q, 0.15, t);
    if (stage >= 5) for (let i = 0; i < 2; i++) animal3(m, 'cattle', 9 + i * 5, 25, 0.15, t, 0.95);
    human3(m, { id: 5350, role: 'scribe' }, 50, 38, 0.2, { moving: false, working: true }, 1, t);
    ritualLabel3(m, 'witness-new', 'Anerkannter Hinweis → Gericht', 51, 38, 6);
    return m.finish();
  }
  if (stage === 3) heifer3(m, 29, 32, 0.25, t);
  if (stage === 4) {
    heifer3(m, 29 + u * 15, 32 + u * 12, 0.18, t);
    movingRitualPerson3(m, 5329, 'worker', [30, 35, 0.2], [48, 43, 0.2], u, t, 1.1);
  }
  if (stage === 5) {
    if (!o.dead) heifer3(m, 44, 44, 0.15, t);
    human3(m, { id: 5329, role: 'worker' }, 44, 43, 0.15, { moving: false, working: u < 0.65 }, 1, t);
    if (u >= 0.4 && u < 0.65) m.box(40, 40, 3.93, 9, 8, 0.04, '#bdc0a5', 4);
  }
  if (o.dead && !o.buried) heifer3(m, 44, 44, 0.15, 0, true);
  if (o.buried) m.ellipsoid(44, 44, 0.14, 2.6, 1.65, 0.48, '#a99a7d', 12, 5);
  if (stage === 7) ritualLabel3(m, 'declaration', 'ידינו לא שפכו את הדם הזה', 42, 56, 7);
  if (stage === 8) ritualLabel3(m, 'atonement', 'כפר לעמך ישראל · Sühnebitte', 57, 52, 7);
  if (stage === 9) {
    if (!o.buried) human3(m, { id: 5329, role: 'worker' }, 49, 44, 0.15, { moving: false, working: true }, 1, t);
    if (o.known) {
      movingRitualPerson3(m, 5350, 'scribe', [20, 33, 0.2], [33, 45, 0.2], Math.min(1, u * 1.6), t, 1.1);
      ritualLabel3(m, 'prosecution', 'Täter später bekannt · keine Amnestie', 27, 43, 6);
    }
    ritualLabel3(m, 'burial-heifer', 'Färse hier bestatten · kein Nutzen', 44, 44, 6);
  }
  // Visible flowing water and ripples use this scenario's clock, so Pause freezes them too.
  for (let i = 0; i < 18; i++) {
    const p = routePoint3(JUSTICE_STREAM, (i / 18 + t * 0.024) % 1);
    m.ellipsoid(p[0] + Math.sin(i) * 0.9, p[1], 0.13, 0.45, 0.8, 0.024, i % 2 ? '#9ec7bf' : '#b2d2c5', 8, 3, 3);
  }
  return m.finish();
}
function justiceCameraHome(stage) {
  const r = ritualState();
  let target = [37, 3, 33],
    distance = 99,
    pitch = 0.68;
  if (country.scope === 'refuge') {
    if (justiceMapStage(stage)) {
      const path = refugeRoute3(),
        a = path[0],
        b = path.at(-1);
      target = [(a[0] + b[0]) / 2, Math.max(a[2], b[2]) + 4, (a[1] + b[1]) / 2];
      distance = Math.max(83, Math.hypot(a[0] - b[0], a[1] - b[1]) * 1.9);
      pitch = 0.88;
    } else if (stage === 0) {
      target = [34, 2, 25];
      distance = 68;
    } else if (stage === 3 || (stage >= 4 && !refugeEligible())) {
      target = [40, 3, 31];
      distance = 85;
    } else if (stage === 6) {
      target = [36, 2.8, 17];
      distance = 47;
    } else if (stage === 7) {
      target = [52, 3, 37];
      distance = 143;
    } else if (stage === 8) {
      target = [37, 3, 50];
      distance = 56;
    } else if (stage === 2) {
      target = [35, 3, 57];
      distance = 59;
    }
  } else {
    target = stage <= 2 ? [39, 3, 34] : stage === 3 ? [31, 2.5, 33] : [44, 3, 47];
    distance = stage <= 2 ? 125 : stage === 3 ? 58 : 72;
    if (stage === 6 || stage === 7) {
      target = [44, 2.8, 45];
      distance = 38;
    }
  }
  Object.assign(r.camera, {
    target,
    distance,
    pitch,
    lastPitch: pitch,
    bird: false,
  });
  scene3d.key = '';
  if (globalThis.scene3dReady) updateCamera3UI();
}

export { buildEglah3, buildEglahMotion3, buildRefuge3, buildRefugeMotion3, justiceCameraHome };
