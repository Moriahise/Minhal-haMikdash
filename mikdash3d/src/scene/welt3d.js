// Jerusalem und Tempelberg als 3D-Welt
import './mesh3d.js'; // legt die Auswertungsreihenfolge fest – muss der erste Import bleiben
import { places } from '../simulation/tagesablauf.js';
import { holyAccess } from '../ui/raumpanel.js';
import { view } from '../ui/karte.js';
import { EZEKIEL_GATES, activeGates, templeDisplay } from './tore-wachen.js';
import {
  AQUEDUCT_PATH,
  EZEKIEL_WATER_PATH,
  GIHON_PATH,
  JERUSALEM_HOUSES,
  OLIVE_PATH,
  PILGRIM_PATH,
  PILGRIM_STREET_WIDTH,
  landscape,
  pathCrossesRect,
  regions,
  routePoint3,
} from './landschaft.js';
import { eastConnectionReservation3, eastConnectionsWorld3 } from './koenigsstadt.js';
import { tribalRoadReservation3, tribalRoadWorld3 } from './stammesstrasse.js';
import {
  GOLD3,
  Mesh3D,
  STONE3,
  V3,
  WATER3,
  WOOD3,
  arch3,
  columns3,
  ground3,
  house3,
  olive3,
  pool3,
  rgb3,
} from './mesh3d.js';
import { modelFixture3 } from './raum3d.js';
import { royalCityWorld3 } from './palast3d.js';
import { paraReservation3, paraWorld3 } from './para3d.js';

// East-facing entrance; west is the rear of the sanctuary. No generic south door.
const TEMPLE_AXIS3 = 36,
  AQUEDUCT_BASE3 = 11.4;
function temple3(m) {
  const z = 13,
    cut = view.interior;
  const walls = [
    ['west', 23, 28, 0.65, 16, 26],
    ['north', 23, 28, 14, 0.65, 26],
    ['south', 23, 43.35, 14, 0.65, cut ? 3 : 26],
  ];
  m.box(22.75, 27.75, z - 0.3, 14.5, 16.5, 0.5, '#bba98b');
  m.box(23.65, 28.65, z + 0.2, 12.7, 14.7, 0.2, '#c7b897', 2);
  for (const [side, x, y, w, d, h] of walls) m.box(x, y, z, w, d, h, STONE3);
  if (!cut) m.box(22.8, 27.8, z + 26, 14.4, 16.4, 0.7, '#e6d8b9');
  // Heichal east wall, great gold doors and the two pishpeshim (Middot 4:2).
  m.box(36.35, 28, z, 0.65, 5, 26, STONE3);
  m.box(36.35, 39, z, 0.65, 5, 26, STONE3);
  m.box(36.35, 33, z + 18, 0.65, 6, 8, STONE3);
  for (const yy of [33, 36]) {
    m.box(37, yy, z, 0.18, 3, 18, GOLD3, 5);
    for (let h = 2; h < 18; h += 4) m.box(37.19, yy + 0.22, z + h, 0.04, 2.55, 0.09, '#f1d99d', 5);
  }
  for (const yy of [30, 40]) m.box(37.03, yy, z, 0.18, 1.2, 3.3, WOOD3, 0);
  // Ulam has an open eastern portal, rather than a second invented gold door.
  m.box(37, 26, z, 5, 6, 28, STONE3);
  m.box(37, 40, z, 5, 6, 28, STONE3);
  m.box(37, 32, z + 18, 5, 8, 10, STONE3);
  m.box(36.6, 25.6, z + 28, 5.8, 20.8, 1.2, '#e6d8b9');
  for (const yy of [27.5, 30, 42, 44.5]) {
    m.box(41.8, yy, z, 0.6, 0.65, 23, '#ddd0b1');
    m.box(41.6, yy - 0.2, z + 23, 1, 0.95, 0.7, '#e3d6ba');
  }
  for (let i = 0; i < 5; i++) m.box(42 + i, 27, z - i * 0.4, 1, 18, 1 - i * 0.05, STONE3);
  if (cut) {
    if (!holyAccess()) m.box(23.65, 28.65, z + 0.4, 5.35, 14.7, 25, STONE3);
    else m.box(25, 32, z + 0.45, 3.8, 6, 0.7, '#a39d8a');
    m.box(29, 28.65, z + 0.4, 0.12, 14.7, 11, '#7d596a', 0);
    modelFixture3(m, { type: 'menorah', x: 33, y: 40 }, z, 0.5);
    modelFixture3(m, { type: 'breadtable', x: 33, y: 31 }, z, 0.58);
    modelFixture3(m, { type: 'incense', x: 35, y: 36 }, z, 0.55);
  }
  m.label('heichal', 'Ostfassade · Eingang zum Heiligtum', 42.2, 36, z + 20);
  m.label('heichal', 'Südlicher Pishpesh · geschlossen', 37.3, 40.6, z + 4.5);
}
function dashedWater3(m, path, width, color, material = 3) {
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i],
      length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let q = 0; q < length; q += 2) {
      const f = q / length,
        g = Math.min(q + 1.15, length) / length,
        p = (u) => a.map((v, k) => v + (b[k] - v) * u);
      m.ribbon([p(f), p(g)], width, color, material);
    }
  }
}
function visionRoute3() {
  return EZEKIEL_WATER_PATH.map((p) => [p[0], p[1], p[0] <= 98 ? 13.32 : ground3(p[0], p[1]) + 0.35]);
}
// Each tread, guard wall and walker uses this one elevation profile.
let pilgrimRouteCache3 = null;
function pilgrimWidth3(p) {
  return p[1] >= 74 ? PILGRIM_STREET_WIDTH : 4.8 + (PILGRIM_STREET_WIDTH - 4.8) * Math.max(0, (p[1] - 70) / 4);
}
function pilgrimRoute3() {
  if (pilgrimRouteCache3) return pilgrimRouteCache3;
  const raw = [];
  for (let i = 1; i < PILGRIM_PATH.length; i++) {
    const a = PILGRIM_PATH[i - 1],
      b = PILGRIM_PATH[i],
      length = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.ceil(length / 0.8);
    for (let j = 0; j < n; j++) {
      const u = j / n;
      raw.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]);
    }
  }
  raw.push(PILGRIM_PATH.at(-1).slice(0, 2));
  const pool = places.find((p) => p.id === 'shiloach');
  let height = ground3(pool.x + pool.w / 2, pool.y + pool.d / 2) + 1.62;
  const route = raw.map((p, i) => {
    const before = raw[Math.max(0, i - 1)],
      after = raw[Math.min(raw.length - 1, i + 1)],
      dx = after[0] - before[0],
      dy = after[1] - before[1],
      n = Math.hypot(dx, dy) || 1,
      nx = -dy / n,
      ny = dx / n,
      w = pilgrimWidth3(p) / 2;
    let floor = Math.max(...[-1, 0, 1].map((v) => ground3(p[0] + nx * w * v, p[1] + ny * w * v) + 0.2));
    if (p[1] <= 73) floor = Math.max(floor, 13.35);
    height = Math.max(height, Math.ceil(floor / 0.16) * 0.16);
    return [...p, height];
  });
  return (pilgrimRouteCache3 = route);
}
function routeFrame3(path, i, width) {
  const p = path[i],
    a = path[Math.max(0, i - 1)],
    b = path[Math.min(path.length - 1, i + 1)],
    dx = b[0] - a[0],
    dy = b[1] - a[1],
    n = Math.hypot(dx, dy) || 1;
  return [
    [p[0] - ((dy / n) * width) / 2, p[1] + ((dx / n) * width) / 2],
    [p[0] + ((dy / n) * width) / 2, p[1] - ((dx / n) * width) / 2],
  ];
}
function prismStrip3(m, a, b, width, depth, color = STONE3, material = 1) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    n = Math.hypot(dx, dy) || 1,
    nx = ((-dy / n) * width) / 2,
    ny = ((dx / n) * width) / 2,
    A = [a[0] + nx, a[2], a[1] + ny],
    B = [b[0] + nx, b[2], b[1] + ny],
    C = [b[0] - nx, b[2], b[1] - ny],
    D = [a[0] - nx, a[2], a[1] - ny],
    low = (p) => [p[0], p[1] - depth, p[2]];
  m.quad(A, B, C, D, color, material, [0, 1, 0]);
  m.quad(low(D), low(C), low(B), low(A), color, material);
  for (const [p, q] of [
    [A, B],
    [B, C],
    [C, D],
    [D, A],
  ])
    m.quad(p, low(p), low(q), q, color, material);
}
function pilgrimStreet3(m) {
  const path = pilgrimRoute3();
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i],
      fa = routeFrame3(path, i - 1, pilgrimWidth3(a)),
      fb = routeFrame3(path, i, pilgrimWidth3(b)),
      z = b[2],
      bottom = Math.min(...[...fa, ...fb].map((p) => ground3(...p))) - 0.05,
      top = [...fa, ...fb].map((p) => [p[0], z, p[1]]),
      [A, D, B, C] = top;
    m.quad(A, B, C, D, i % 6 ? '#dfcfae' : '#eadbbb', 1, [0, 1, 0]);
    for (const [p, q] of [
      [A, B],
      [B, C],
      [C, D],
      [D, A],
    ])
      m.quad(p, [p[0], bottom, p[2]], [q[0], bottom, q[2]], q, STONE3, 1);
    if (b[1] > 75) {
      for (let side = 0; side < 2; side++) {
        const aa = [...fa[side], z + 0.7],
          bb = [...fb[side], z + 0.7];
        prismStrip3(m, aa, bb, 0.35, z + 0.7 - bottom, '#c9b895');
      }
    }
  }
  const first = path[0];
  m.box(first[0] - 3.3, first[1] - 0.8, first[2] - 0.18, 6.6, 2, 0.18, '#e6d5b4', 1);
  m.label('pilgrimWay', 'Shiloach → freier gestufter Pilgeraufstieg', 83, 103, ground3(83, 103) + 4.5);
}
// Shared gate geometry defines both wall gaps and door panels.
function worldGates3() {
  const gates = activeGates();
  if (templeDisplay.gateModel === 'ezekiel') return gates;
  return [
    ...gates,
    ...EZEKIEL_GATES.filter((g) => g.court === 'outer').map((g) => ({
      ...g,
      id: 'model_' + g.id,
      modelOnly: true,
    })),
  ];
}
function worldWallRuns3() {
  const gates = worldGates3(),
    runs = [],
    add = (axis, fixed, min, max, matching, height, thickness = 1.5) => {
      const holes = matching
        .map((g) => ({
          lo: (axis === 'x' ? g.x : g.y) - 4,
          hi: (axis === 'x' ? g.x : g.y) + 4,
        }))
        .sort((a, b) => a.lo - b.lo);
      let pos = min;
      for (const h of holes) {
        const lo = Math.max(min, h.lo),
          hi = Math.min(max, h.hi);
        if (hi <= min || lo >= max) continue;
        if (lo > pos) runs.push({ axis, fixed, lo: pos, hi: lo, height, thickness });
        pos = Math.max(pos, hi);
      }
      if (pos < max) runs.push({ axis, fixed, lo: pos, hi: max, height, thickness });
    };
  add(
    'x',
    5,
    10,
    98,
    gates.filter((g) => g.court === 'outer' && g.axis === 'north'),
    5.4,
  );
  add(
    'x',
    70,
    10,
    98,
    gates.filter((g) => g.court === 'outer' && g.axis === 'south'),
    5.4,
  );
  add(
    'y',
    97,
    4,
    70,
    gates.filter((g) => g.court === 'outer' && g.axis === 'east'),
    5.4,
  );
  add('y', 10.75, 4, 70, [], 5.4);
  if (templeDisplay.gateModel === 'ezekiel') {
    add(
      'x',
      22,
      43,
      71,
      gates.filter((g) => g.court === 'inner' && g.axis === 'north'),
      4.4,
      1.2,
    );
    add(
      'x',
      51,
      43,
      71,
      gates.filter((g) => g.court === 'inner' && g.axis === 'south'),
      4.4,
      1.2,
    );
    add(
      'y',
      71,
      22,
      51,
      gates.filter((g) => g.court === 'inner' && g.axis === 'east'),
      4.4,
      1.2,
    );
  } else
    for (const g of gates.filter((g) => g.court === 'inner')) {
      const axis = g.axis === 'east' ? 'y' : 'x',
        fixed = axis === 'x' ? g.y : g.x,
        c = axis === 'x' ? g.x : g.y;
      for (const sign of [-1, 1])
        runs.push({
          axis,
          fixed,
          lo: sign < 0 ? c - 7 : c + 4,
          hi: sign < 0 ? c - 4 : c + 7,
          height: 4.4,
          thickness: 1.2,
        });
    }
  return runs;
}
function enclosureWalls3(m) {
  for (const r of worldWallRuns3()) {
    const x = r.axis === 'x' ? r.lo : r.fixed - r.thickness / 2,
      y = r.axis === 'x' ? r.fixed - r.thickness / 2 : r.lo,
      w = r.axis === 'x' ? r.hi - r.lo : r.thickness,
      d = r.axis === 'x' ? r.thickness : r.hi - r.lo;
    m.box(x, y, 13, w, d, r.height, STONE3);
    m.box(x - 0.05, y - 0.05, 13 + r.height, w + 0.1, d + 0.1, 0.22, '#e1d2b6');
  }
}
function oliveWaterRoute3() {
  const p = places.find((p) => p.id === 'oliveWater'),
    start = ground3(p.x + p.w / 2, p.y + p.d / 2) + 1.17,
    last = OLIVE_PATH.at(-1),
    end = ground3(last[0], last[1]) + 1.5,
    dist = [];
  let length = 0;
  for (let i = 1; i < OLIVE_PATH.length; i++) {
    length += Math.hypot(OLIVE_PATH[i][0] - OLIVE_PATH[i - 1][0], OLIVE_PATH[i][1] - OLIVE_PATH[i - 1][1]);
    dist.push(length);
  }
  return OLIVE_PATH.map((p, i) => [p[0], p[1], start + (end - start) * (i ? dist[i - 1] / length : 0)]);
}
function alignedArch3(m, center, axis, width, depth, height, base) {
  const tmp = new Mesh3D();
  arch3(tmp, -width / 2, -depth / 2, base, width, depth, height, STONE3, 'x', true);
  const co = Math.cos(axis),
    sn = Math.sin(axis);
  for (let k = 0; k < tmp.data.length; k += 10) {
    const x = tmp.data[k],
      y = tmp.data[k + 2],
      nx = tmp.data[k + 3],
      ny = tmp.data[k + 5];
    tmp.data[k] = center[0] + x * co - y * sn;
    tmp.data[k + 2] = center[1] + x * sn + y * co;
    tmp.data[k + 3] = nx * co - ny * sn;
    tmp.data[k + 5] = nx * sn + ny * co;
  }
  m.append(tmp.finish());
}
function oliveAqueduct3(m) {
  const path = oliveWaterRoute3();
  m.ribbon([[169.4, 62, path[0][2] + 0.025], path[0].map((v, i) => (i === 2 ? v + 0.025 : v))], 1.4, WATER3, 3);
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i],
      dx = b[0] - a[0],
      dy = b[1] - a[1],
      length = Math.hypot(dx, dy),
      nx = -dy / length,
      ny = dx / length;
    prismStrip3(m, a, b, 2.4, 0.35, '#d8c6a4');
    for (const sign of [-1, 1])
      prismStrip3(
        m,
        [a[0] + nx * sign, a[1] + ny * sign, a[2] + 0.45],
        [b[0] + nx * sign, b[1] + ny * sign, b[2] + 0.45],
        0.3,
        0.5,
        '#cfba94',
      );
    m.ribbon(
      [
        [a[0], a[1], a[2] + 0.025],
        [b[0], b[1], b[2] + 0.025],
      ],
      1.4,
      '#73bfc0',
      3,
    );
    const count = Math.ceil(length / 3.4);
    for (let j = 0; j < count; j++) {
      const u = (j + 0.5) / count,
        x = a[0] + dx * u,
        y = a[1] + dy * u,
        base = ground3(x, y) - 0.3,
        top = Math.min(a[2] + ((b[2] - a[2]) * j) / count, a[2] + ((b[2] - a[2]) * (j + 1)) / count) - 0.6,
        height = top - base,
        width = length / count + 0.05;
      if (height > 2.0) alignedArch3(m, [x, y], Math.atan2(dy, dx), width, 1.35, height, base);
      else m.box(x - 0.55, y - 0.55, base, 1.1, 1.1, Math.max(0.2, height + 0.35), STONE3);
    }
  }
  const end = path.at(-1);
  pool3(m, end[0] - 2, end[1] - 1, 4, 3, end[2] + 0.23, 2);
  m.label('oliveWater', 'Ölberg-Aquädukt · sichtbare MODELLLEITUNG', 160, 61, path[2][2] + 2);
}
function buildWorld3() {
  const m = new Mesh3D(),
    step = 5;
  for (let x = -65; x < 215; x += step)
    for (let y = -35; y < 205; y += step) {
      const a = [x, ground3(x, y), y],
        b = [x + step, ground3(x + step, y), y],
        c = [x + step, ground3(x + step, y + step), y + step],
        d = [x, ground3(x, y + step), y + step],
        noise = (Math.sin(x * 0.09) + Math.sin(y * 0.13)) * 0.25 + 0.5,
        color = rgb3('#b6ad88').map((v, i) => v * (0.98 + noise * 0.04) * (i === 1 ? 1.01 : 1));
      m.quad(a, d, c, b, color, 6);
    }
  for (let k = 0; k < m.data.length; k += 10) {
    const xx = m.data[k],
      yy = m.data[k + 2],
      dx = (ground3(xx + 0.4, yy) - ground3(xx - 0.4, yy)) / 0.8,
      dy = (ground3(xx, yy + 0.4) - ground3(xx, yy - 0.4)) / 0.8,
      n = V3.norm([-dx, 1, -dy]);
    m.data[k + 3] = n[0];
    m.data[k + 4] = n[1];
    m.data[k + 5] = n[2];
  }
  m.box(8, 2, 9, 92, 71, 4, '#c8b894');
  m.box(10, 4, 13, 88, 66, 0.25, '#dacbac', 2);
  // Porticoes and outer limestone enclosure, with architectural gate openings.
  enclosureWalls3(m);
  for (const y of [7, 67]) columns3(m, 15, y, 76, 0, 13, 4.6);
  for (const x of [13, 94]) columns3(m, x, 12, 0, 50, 13, 4.6);
  for (const p of places.filter(
    (p) =>
      !p.external && !['heichal', 'ulam', 'altar', 'water', 'women', 'levi', 'slaughter', 'nicanor'].includes(p.id),
  ))
    house3(m, p, 13);
  const ng = places.find((p) => p.id === 'nicanor');
  for (const [y, d] of [
    [ng.y, 2],
    [40, ng.y + ng.d - 40],
  ])
    m.box(ng.x, y, 13, ng.w, d, 8.4, STONE3);
  m.box(ng.x - 0.25, ng.y - 0.25, 21.4, ng.w + 0.5, ng.d + 0.5, 0.5, '#e2d4b8');
  temple3(m);
  const alt = places.find((p) => p.id === 'altar');
  m.box(alt.x, alt.y, 13, alt.w, alt.d, 7, '#cbbfa5');
  m.box(51, 27, 20, 7, 8, 0.12, '#66533e');
  for (const dx of [0, 8]) for (const dy of [0, 9]) m.box(50 + dx, 26 + dy, 20, 1, 1, 1, STONE3);
  m.quad([52, 20, 36], [57, 20, 36], [57, 13, 47], [52, 13, 47], '#c5b394', 1);
  m.box(43, 39, 13, 3, 3, 2, '#ab8a50', 5);
  m.cylinder(44.5, 40.5, 15, 1.35, 0.35, WATER3, 16, 1.35, 3);
  for (let i = 0; i < 5; i++) m.box(65 + i * 0.65, 24, 13, 0.65, 23, 0.3 + i * 0.3, '#cbbb9d');
  m.box(72, 22, 13, 20, 26, 0.15, '#d5c6a7', 2);
  // Historic quarter and external model buildings retain their clickable room identities.
  for (const p of places.filter((p) => p.external && !p.royal)) {
    const z = ground3(p.x + p.w / 2, p.y + p.d / 2),
      id = p.id;
    if (id === 'shiloach') {
      pool3(m, p.x, p.y, p.w, p.d, z + 1.4, 5);
      columns3(m, p.x - 2, p.y - 3, p.w + 4, 0, z + 1, 4.4);
      for (let i = 0; i < 4; i++) {
        const x = p.x - 5 + i * 11,
          y = p.y + p.d + 5;
        if (!tribalRoadReservation3({ x: x - 0.35, y: y - 0.35, w: 0.7, d: 0.7 }, 0.2))
          olive3(m, x, y, ground3(x, y), i);
      }
    } else if (id === 'solomonPools') {
      for (let i = 0; i < 3; i++) pool3(m, p.x + i * 5, p.y + i * 11, 27 - i * 2, 9, 20 - i * 0.8, 2);
    } else if (['westPortal', 'eastPortal'].includes(id)) {
      arch3(m, p.x, p.y, z, 11, 7, 11, STONE3, 'x', true);
      for (const xx of [p.x - 2, p.x + 9]) {
        m.box(xx, p.y - 1, z, 4, 9, 13, STONE3);
        for (let k = 0; k < 4; k++) m.box(xx + k, p.y - 1, z + 13, 0.6, 0.65, 1, STONE3);
      }
    } else if (id === 'aqueduct') {
    } else if (['gihon', 'templeCistern', 'oliveWater'].includes(id)) {
      pool3(m, p.x, p.y, p.w, p.d, z + 1.4, 2, id === 'oliveWater' ? { y: 62, width: 3.4 } : null);
      arch3(m, p.x, p.y - 2, z, p.w, 2, 4, STONE3, 'x');
    } else if (id === 'market') {
      for (let i = 0; i < 4; i++)
        modelFixture3(
          m,
          {
            type: 'marketstall',
            x: p.x + 5 + (i % 2) * 11,
            y: p.y + 3 + Math.floor(i / 2) * 6,
          },
          z,
          0.5,
        );
    } else house3(m, p, z + 0.3);
    m.target(
      id,
      [p.x - 1, p.y - 1, z - 0.5],
      [p.x + p.w + 1, p.y + p.d + 1, Math.max(z + p.h + 1, id === 'solomonPools' ? 23 : 0)],
    );
    m.label(id, p.name, p.x + p.w / 2, p.y + p.d / 2, Math.max(z + p.h + 2, id === 'solomonPools' ? 24 : 0));
  }
  for (const p of JERUSALEM_HOUSES) house3(m, p, ground3(p.x, p.y));
  pilgrimStreet3(m);
  oliveAqueduct3(m);
  const roads = [
    [
      [-62, 65],
      [-42, 65],
      [-23, 78],
      [-9, 79],
      [9, 74],
      [70, 75],
    ],
    [
      [109, 75],
      [105, 75],
      [72, 75],
      [55, 75],
      [55, 70],
    ],
  ];
  for (const road of roads)
    m.ribbon(
      road.map(([x, y]) => [x, y, ground3(x, y) + 0.12]),
      4.7,
      '#c7b594',
    );
  // The southern aqueduct is a masonry channel, occasionally carried on arches.
  const aqua = AQUEDUCT_PATH.map((p) => [p[0], p[1], p[2] + AQUEDUCT_BASE3]);
  for (let i = 1; i < aqua.length; i++) {
    const a = aqua[i - 1],
      b = aqua[i],
      length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    m.ribbon([a, b], 2.4, '#d0c1a1', 1);
    m.ribbon(
      aqua.slice(i - 1, i + 1).map((p) => [p[0], p[1], p[2] + 0.12]),
      1.3,
      WATER3,
      3,
    );
    for (let t = 0; t < length; t += 4) {
      const f = t / length,
        x = a[0] + (b[0] - a[0]) * f,
        y = a[1] + (b[1] - a[1]) * f,
        z = a[2] + (b[2] - a[2]) * f,
        g = ground3(x, y);
      if (z > g + 0.6) m.box(x - 0.45, y - 0.45, g, 0.9, 0.9, z - g - 0.1, STONE3);
    }
  }
  for (let i = 0; i < 5; i++) {
    const p = routePoint3(aqua, 0.35 + i * 0.045),
      z = ground3(p[0], p[1]);
    if (p[2] - z > 3) arch3(m, p[0] - 0.6, p[1], z, 4.2, 1.2, Math.max(3, p[2] - z - 0.5), STONE3, 'y');
  }
  // West-side intake, and visible study overlays for underground/local water routes.
  arch3(m, 7.6, 49.8, 11.4, 2.4, 0.45, 1.2, STONE3, 'y', true);
  m.box(8.06, 50.22, 11.5, 0.05, 1.55, 0.7, '#3d514e', 0);
  m.label('templeCistern', 'Aquädukt · Anschluss im Westen', 8, 51, 15.5);
  if (landscape.water) {
    dashedWater3(
      m,
      GIHON_PATH.map((p) => [p[0], p[1], ground3(p[0], p[1]) + 0.6]),
      0.4,
      '#80c0d7',
    );
    m.label('aqueduct', 'Salomonische Teiche → Westanschluss', -16, 121, 17);
  }
  if (landscape.vision && templeDisplay.gateModel === 'ezekiel') {
    dashedWater3(m, visionRoute3(), 0.6, '#9aa7ef', 4);
    m.label('heichal', 'Jecheskel 47 · Wasser AUS dem Heiligtum → Osten', 74, 44, 17);
  }
  for (let i = 0; i < 85; i++) {
    const x = 146 + ((i * 19) % 58),
      y = -13 + ((i * 29) % 82);
    const crown = { x: x - 3.2, y: y - 3.2, w: 6.4, d: 6.4 };
    if (
      paraReservation3(crown) ||
      eastConnectionReservation3(crown) ||
      pathCrossesRect(OLIVE_PATH, crown, 1.8) ||
      places.some(
        (p) =>
          ['oliveWater', 'eastPortal'].includes(p.id) &&
          crown.x < p.x + p.w + 1 &&
          crown.x + crown.w > p.x - 1 &&
          crown.y < p.y + p.d + 1 &&
          crown.y + crown.d > p.y - 1,
      )
    )
      continue;
    olive3(m, x, y, ground3(x, y), i, 0.75 + (i % 4) * 0.08);
  }
  for (let i = 0; i < 36; i++) {
    const x = -41 + ((i * 13) % 132),
      y = 147 + ((i * 31) % 30);
    if (x < 20 || tribalRoadReservation3({ x: x - 0.35, y: y - 0.35, w: 0.7, d: 0.7 }, 0.2)) continue;
    olive3(m, x, y, ground3(x, y), i, 0.85);
  }
  for (let i = 0; i < 18; i++) {
    const x = -45 + (i % 5) * 8,
      y = 4 + Math.floor(i / 5) * 14;
    if (!tribalRoadReservation3({ x: x - 0.35, y: y - 0.35, w: 0.7, d: 0.7 }, 0.2))
      olive3(m, x, y, ground3(x, y), i, 0.78);
  }
  for (let i = 0; i < 90; i++) {
    const x = 114 + ((i * 11) % 16),
      y = -20 + ((i * 17) % 168);
    if (tribalRoadReservation3({ x: x - 0.3, y: y - 0.3, w: 0.6, d: 0.6 }, 0.1)) continue;
    m.ellipsoid(x, y, ground3(x, y) + 0.3, 0.5 + (i % 3) * 0.3, 0.7, 0.45, '#bbb08f', 5, 3);
  }
  for (const p of places.filter((p) => !p.external)) {
    m.target(p.id, [p.x, p.y, 13], [p.x + p.w, p.y + p.d, 13 + p.h + 1]);
    if (!p.small || ['gazit', 'moked', 'nicanor'].includes(p.id))
      m.label(p.id, p.name, p.x + p.w / 2, p.y + p.d / 2, 15 + p.h);
  }
  for (const [id, name, he, pos] of regions) {
    const [x, y] = pos;
    m.label(id, name, x, y, ground3(x, y) + 4);
  }
  const gates = worldGates3();
  for (const g of gates) {
    const axis = g.axis === 'east' ? 'y' : 'x',
      x = g.axis === 'east' ? g.x - 1 : g.x - 4,
      y = g.axis === 'east' ? g.y - 4 : g.y - 1;
    arch3(m, x, y, 13, 8, 2.3, 7.5, STONE3, axis, true);
    if (g.modelOnly) continue;
    m.target(g.id, [x, y, 13], [x + (axis === 'x' ? 8 : 2.3), y + (axis === 'x' ? 2.3 : 8), 22], 'gate', g);
    m.label(g.id, g.name, g.x, g.y, 23, 'gate', g);
  }
  royalCityWorld3(m);
  eastConnectionsWorld3(m);
  tribalRoadWorld3(m);
  paraWorld3(m);
  return m.finish();
}

export {
  AQUEDUCT_BASE3,
  alignedArch3,
  buildWorld3,
  oliveWaterRoute3,
  pilgrimRoute3,
  prismStrip3,
  routeFrame3,
  visionRoute3,
  worldGates3,
};
