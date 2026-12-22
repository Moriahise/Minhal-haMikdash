// Stadtmauer, Palast und Zederngarten in 3D
import './raum3d.js'; // legt die Auswertungsreihenfolge fest – muss der erste Import bleiben
import { places } from '../simulation/tagesablauf.js';
import { sim } from '../simulation/engine.js';
import { roomAnimation } from '../simulation/raumarbeit.js';
import { view } from '../ui/karte.js';
import { OUTDOOR_ROOMS } from './figuren2d.js';
import { routePoint3 } from './landschaft.js';
import { CEDAR_FOOTPRINT, CITY_BOUNDARY, CITY_GATES, ROYAL_FOOTPRINT } from './koenigsstadt.js';
import { tribalGateFloor3, tribalGateFoundations3 } from './stammesstrasse.js';
import { DREI, GOLD3, STONE3, arch3, columns3, ground3, house3, pool3 } from './mesh3d.js';
import { prismStrip3 } from './welt3d.js';
import { human3 } from './figuren3d.js';

function royalBase3(p) {
  return (
    Math.max(
      ...[
        [p.x, p.y],
        [p.x + p.w, p.y],
        [p.x, p.y + p.d],
        [p.x + p.w, p.y + p.d],
        [p.x + p.w / 2, p.y + p.d / 2],
      ].map((q) => ground3(...q)),
    ) + 1.0
  );
}
function cedar3(m, x, y, z, seed = 0, size = 1) {
  if (DREI.renderer) return m.fuege('baeume', { art: 'zeder', x, y, z, seed, k: size });
  const wood = '#79634a',
    greens = ['#496657', '#557360', '#607c67'];
  m.cylinder(x, y, z, 0.32 * size, 9.1 * size, wood, 9, 0.12 * size);
  for (let level = 0; level < 4; level++) {
    const h = (3.1 + level * 1.65) * size,
      r = (3.1 - level * 0.52) * size;
    for (let j = 0; j < 5; j++) {
      const a = (j * Math.PI * 2) / 5 + seed * 0.4 + level * 0.21,
        xx = x + Math.cos(a) * r * 0.7,
        yy = y + Math.sin(a) * r * 0.7;
      m.beam([x, z + h, y], [xx, z + h + 0.25 * size, yy], 0.11 * size, wood, 6);
      m.ellipsoid(xx, yy, z + h + 0.45 * size, r * 0.64, r * 0.54, 0.35 * size, greens[(level + j) % 3], 7, 3);
    }
  }
  m.ellipsoid(x, y, z + 8.8 * size, 0.8 * size, 0.75 * size, 1.2 * size, '#607c67', 7, 4);
}
function cityWallRuns3() {
  const b = CITY_BOUNDARY,
    runs = [];
  for (const side of ['north', 'east', 'south', 'west']) {
    const axis = ['north', 'south'].includes(side) ? 'x' : 'y',
      min = axis === 'x' ? b.west : b.north,
      max = axis === 'x' ? b.east : b.south;
    let lo = min;
    for (const g of CITY_GATES.filter((g) => g.side === side).sort((a, c) => a.pos - c.pos)) {
      if (g.pos - b.gateWidth / 2 > lo)
        runs.push({
          side,
          axis,
          fixed: b[side],
          lo,
          hi: g.pos - b.gateWidth / 2,
        });
      lo = g.pos + b.gateWidth / 2;
    }
    if (lo < max) runs.push({ side, axis, fixed: b[side], lo, hi: max });
  }
  return runs;
}
function cityWallSegment3(m, r) {
  const b = CITY_BOUNDARY,
    n = Math.ceil((r.hi - r.lo) / 3.4);
  for (let i = 0; i < n; i++) {
    const lo = r.lo + ((r.hi - r.lo) * i) / n,
      hi = r.lo + ((r.hi - r.lo) * (i + 1)) / n,
      x = r.axis === 'x' ? lo : r.fixed - b.width / 2,
      y = r.axis === 'x' ? r.fixed - b.width / 2 : lo,
      w = r.axis === 'x' ? hi - lo : b.width,
      d = r.axis === 'x' ? b.width : hi - lo,
      levels = [
        [x, y],
        [x + w, y],
        [x, y + d],
        [x + w, y + d],
      ].map((p) => ground3(...p)),
      base = Math.min(...levels) - 0.4,
      top = Math.max(...levels) + b.height;
    m.box(x, y, base, w, d, top - base, '#c8b998');
    m.box(x - 0.08, y - 0.08, top, w + 0.16, d + 0.16, 0.32, '#e0d1b2');
    for (let k = 0; k < 2; k++) {
      const q = lo + ((hi - lo) * (k + 0.25)) / 2,
        xx = r.axis === 'x' ? q : r.fixed - b.width / 2,
        yy = r.axis === 'x' ? r.fixed - b.width / 2 : q;
      m.box(xx, yy, top + 0.3, r.axis === 'x' ? 0.72 : b.width, r.axis === 'x' ? b.width : 0.72, 0.95, '#d3c4a5');
    }
  }
}
function cityGate3(m, g) {
  const northSouth = ['north', 'south'].includes(g.side),
    z = tribalGateFloor3(g),
    x = northSouth ? g.x - 4 : g.x - 1.0,
    y = northSouth ? g.y - 1 : g.y - 4;
  tribalGateFoundations3(m, g, z);
  arch3(m, x, y, z, 8, 2, 7.0, '#ded0b3', northSouth ? 'x' : 'y', true);
  for (const sign of [-1, 1]) {
    const xx = g.x + (northSouth ? sign * 5.7 : 0),
      yy = g.y + (northSouth ? 0 : sign * 5.7);
    m.box(xx - 1.7, yy - 1.7, z - 0.4, 3.4, 3.4, 9.5, '#cbbc9c');
    m.box(xx - 1.85, yy - 1.85, z + 9.1, 3.7, 3.7, 0.35, '#e5d5b8');
    for (let k = 0; k < 3; k++) {
      m.box(xx - 1.6 + k * 1.1, yy - 1.7, z + 9.45, 0.65, 0.6, 0.9, STONE3);
      m.box(xx - 1.6 + k * 1.1, yy + 1.1, z + 9.45, 0.65, 0.6, 0.9, STONE3);
    }
    if (northSouth) {
      m.box(g.x + sign * 2.55 - 0.1, g.y - 1, z, 0.2, 2.6, 4.8, '#937049', 0);
      m.box(xx - 0.6, yy + 1.72, z + 4, 0.6, 0.04, 1.4, '#536455', 0);
    } else {
      m.box(g.x - 1, g.y + sign * 2.55 - 0.1, z, 2.6, 0.2, 4.8, '#937049', 0);
      m.box(xx + 1.72, yy - 0.6, z + 4, 0.04, 0.6, 1.4, '#536455', 0);
    }
  }
  m.target(
    g.id,
    [g.x - (northSouth ? 7.5 : 2), g.y - (northSouth ? 2 : 7.5), z],
    [g.x + (northSouth ? 7.5 : 2), g.y + (northSouth ? 2 : 7.5), z + 10.8],
  );
  m.label(g.id, g.name + ' · ' + g.he, g.x, g.y, z + 12);
}
function stoneTerrace3(m, p, z) {
  const low =
    Math.min(
      ...[
        [p.x, p.y],
        [p.x + p.w, p.y],
        [p.x, p.y + p.d],
        [p.x + p.w, p.y + p.d],
      ].map((q) => ground3(...q)),
    ) - 0.4;
  m.box(p.x - 0.25, p.y - 0.25, low, p.w + 0.5, p.d + 0.5, z - low, '#b8a88b');
  m.box(p.x - 0.35, p.y - 0.35, z - 0.2, p.w + 0.7, p.d + 0.7, 0.35, '#e0d0af', 2);
}
function palaceComplex3(m) {
  const p = ROYAL_FOOTPRINT,
    z = royalBase3(p),
    cut = view.interior;
  stoneTerrace3(m, p, z);
  const audience = places.find((p) => p.id === 'royalAudience');
  if (cut) {
    m.box(89, 76, z + 0.18, 25, 0.55, 10, STONE3);
    m.box(89, 76, z + 0.18, 0.55, 8, 10, STONE3);
    m.box(113.45, 76, z + 0.18, 0.55, 8, 10, STONE3);
    m.box(89.55, 76.55, z + 0.18, 23.9, 6.9, 0.18, '#d6c5a0', 2);
    for (let xx = 91; xx < 114; xx += 4) m.box(xx, 76, z + 9.8, 0.3, 8, 0.3, '#9c794e', 0);
    royalFixture3(m, { type: 'royalseat', x: 101.5, y: 78 }, z + 0.35, 0.43);
    for (const xx of [92, 109]) m.box(xx, 80, z + 0.35, 3, 1, 0.6, '#bba686');
  } else house3(m, audience, z + 0.18);
  // Cedar shutters, carved cornices and a shaded courtyard facing south.
  for (let xx = 91; xx < 113; xx += 3.7) {
    m.box(xx, 75.91, z + 4.4, 1.3, 0.14, 2.9, '#706249', 0);
    m.box(xx - 0.12, 75.8, z + 7.5, 1.54, 0.22, 0.3, '#b79764');
  }
  for (const yy of [84.35, 92.3]) columns3(m, 95.7, yy, 11.7, 0, z + 0.18, 4.9);
  for (let i = 0; i < 5; i++) m.box(95.5 + i * 2.8, 84.0, z + 5.25, 0.35, 8.9, 0.35, '#926e48', 0);
  house3(
    m,
    places.find((p) => p.id === 'royalStudy'),
    z + 0.18,
  );
  m.box(90, 85, z + 6.7, 4, 6.6, 0.2, '#b08c5f', 0);
  m.box(98, 86, z + 0.28, 7, 4, 0.25, '#b0a186');
  pool3(m, 99.3, 87.0, 4.4, 2.2, z + 0.82, 1);
  for (let i = 0; i < 3; i++) m.box(98 + i * 2.7, 93, z - 0.2 - i * 0.2, 2.6, 1.1, 0.25 + i * 0.2, STONE3);
  // Terrace canopy, an unobstructed eastern connection to the garden.
  for (const xx of [108.5, 113.5])
    for (const yy of [85, 91.8]) m.cylinder(xx, yy, z + 0.18, 0.21, 4.7, '#d8c8aa', 10, 0.18);
  for (let i = 0; i < 5; i++) m.box(108, 85 + i * 1.6, z + 4.9, 6, 0.2, 0.22, '#96744c', 0);
  m.box(113.7, 84, z + 0.18, 0.32, 9, 1.15, STONE3);
  m.box(108, 92.7, z + 0.18, 6, 0.3, 1.15, STONE3);
  m.box(109, 88, z + 0.3, 3.8, 1.1, 0.6, '#bca887');
  for (const id of ['royalAudience', 'royalStudy', 'royalCourt', 'royalTerrace']) {
    const q = places.find((p) => p.id === id);
    m.target(id, [q.x, q.y, z], [q.x + q.w, q.y + q.d, z + q.h + 0.8]);
    m.label(
      id,
      id === 'royalAudience'
        ? 'Mashiach ben David · Palastentwurf'
        : id === 'royalCourt'
          ? 'Empfangshof'
          : id === 'royalStudy'
            ? 'Beratung & Schriftrollen'
            : 'Kidron-Terrasse',
      q.x + q.w / 2,
      q.y + q.d / 2,
      z + q.h + 2.5,
    );
  }
  const gp = CEDAR_FOOTPRINT,
    gz = royalBase3(gp),
    connection = [
      [114.8, 91.8, z + 0.28],
      [114.8, 98, z - 1.7],
      [114.8, 106, gz + 1.6],
      [113, 109, gz + 0.2],
    ];
  for (let i = 1; i < connection.length; i++) prismStrip3(m, connection[i - 1], connection[i], 1.5, 0.4, '#d6c7a6');
}
function cedarGarden3(m) {
  const p = CEDAR_FOOTPRINT,
    z = royalBase3(p);
  stoneTerrace3(m, p, z);
  m.box(p.x, p.y, z, p.w, p.d, 0.16, '#9fa582', 6);
  m.box(105.5, 109, z + 0.17, 3.1, 9, 0.12, '#dbcba9', 2);
  m.box(100, 114, z + 0.17, 15, 2, 0.12, '#dbcba9', 2);
  for (const [x, y] of [
    [102.3, 111.1],
    [111.7, 111.1],
    [102.3, 116.0],
    [111.7, 116.0],
  ]) {
    m.box(x - 1.6, y - 1.6, z + 0.16, 3.2, 3.2, 0.18, '#8a9470', 6);
    cedar3(m, x, y, z + 0.34, Math.round(x + y), 0.6);
  }
  for (const [x, y, w, d] of [
    [100, 109, 0.4, 9],
    [114.6, 109, 0.4, 9],
    [100, 117.6, 15, 0.4],
  ])
    m.box(x, y, z + 0.2, w, d, 1.2, '#c8b997');
  m.box(100.7, 115.9, z + 0.3, 2.7, 0.8, 0.65, '#b6a78a');
  m.box(110, 115.9, z + 0.3, 3.4, 0.8, 0.65, '#b6a78a');
  pool3(m, 105.6, 115.8, 2.7, 1.7, z + 0.7, 1);
  m.target('cedarGarden', [100, 109, z], [115, 118, z + 7.5]);
  m.label('cedarGarden', 'Zederngarten · Entwurf', 107.5, 113, z + 8);
}
function royalCityWorld3(m) {
  for (const r of cityWallRuns3()) cityWallSegment3(m, r);
  for (const g of CITY_GATES) cityGate3(m, g);
  const b = CITY_BOUNDARY;
  for (const [x, y] of [
    [b.west, b.north],
    [b.east, b.north],
    [b.east, b.south],
    [b.west, b.south],
  ]) {
    const z = ground3(x, y);
    m.box(x - 2, y - 2, z - 0.3, 4, 4, 9.6, '#cbbd9e');
    m.box(x - 2.2, y - 2.2, z + 9.3, 4.4, 4.4, 0.4, '#e1d1b2');
  }
  m.target('city_wall', [-48, -24, ground3(-45, -23) + 5], [-35, -22, ground3(-45, -23) + 8]);
  m.label('city_wall', 'Jerusalem · äußere Stadtmauer', -40, -23, ground3(-40, -23) + 11);
  palaceComplex3(m);
  cedarGarden3(m);
}
function royalCityMotion3(m, t) {
  const z = royalBase3(ROYAL_FOOTPRINT),
    gz = royalBase3(CEDAR_FOOTPRINT);
  for (let i = 0; i < CITY_GATES.length; i++) {
    const g = CITY_GATES[i],
      ns = ['north', 'south'].includes(g.side);
    for (const s of [-1, 1])
      human3(
        m,
        { id: 5200 + i * 2 + (s + 1) / 2, role: 'guard' },
        g.x + (ns ? s * 3.4 : 2.2),
        g.y + (ns ? 2.2 : s * 3.4),
        ground3(g.x, g.y),
        { moving: false },
        0.85,
        t,
      );
  }
  for (const x of [98, 105]) human3(m, { id: 5300 + x, role: 'guard' }, x, 93, z + 0.25, { moving: false }, 0.83, t);
  for (let i = 0; i < 6; i++) {
    const x = 98 + (i % 3) * 2.6 + Math.sin(t * 0.4 + i) * 0.3,
      y = 85.6 + Math.floor(i / 3) * 5.4;
    human3(m, { id: 5400 + i, role: i === 2 ? 'worker' : 'visitor' }, x, y, z + 0.3, { moving: sim.running }, 0.8, t);
  }
  const gardenPath = [
    [107, 110, gz + 0.3],
    [107, 114.7, gz + 0.3],
    [111, 114.7, gz + 0.3],
    [107, 114.7, gz + 0.3],
    [103, 114.7, gz + 0.3],
    [107, 117, gz + 0.3],
  ];
  for (let i = 0; i < 3; i++) {
    const q = routePoint3(gardenPath, t * 0.022 + i / 3);
    human3(m, { id: 5500 + i, role: i ? 'visitor' : 'worker' }, ...q, { moving: sim.running }, 0.85, t);
  }
  human3(m, { id: 5505, role: 'worker' }, 103.6, 111.8, gz + 0.35, { moving: false, working: sim.running }, 0.78, t);
  human3(m, { id: 5510, role: 'guard' }, 113, 109, gz + 0.3, { moving: false }, 0.83, t);
}
function royalFixture3(m, f, z, s) {
  const x = f.x,
    y = f.y;
  if (f.type === 'royalseat') {
    for (let i = 0; i < 3; i++)
      m.box(
        x - 4 * s + i * 0.5 * s,
        y - 2 * s + i * 0.3 * s,
        z + i * 0.35 * s,
        8 * s - i * s,
        6 * s - i * 0.6 * s,
        0.4 * s,
        '#c2b28f',
      );
    m.box(x - 1.25 * s, y - 0.6 * s, z + 1.2 * s, 2.5 * s, 2 * s, 1.1 * s, '#987449', 0);
    m.box(x - 1.25 * s, y - 0.75 * s, z + 2.3 * s, 2.5 * s, 0.22 * s, 3 * s, '#a78854', 0);
    for (const sign of [-1, 1])
      m.box(x + sign * 1.1 * s, y - 0.55 * s, z + 2.1 * s, 0.25 * s, 2.2 * s, 0.65 * s, '#b29762', 0);
    m.box(x - 1.35 * s, y - 0.87 * s, z + 5.4 * s, 2.7 * s, 0.4 * s, 0.35 * s, GOLD3, 5);
  } else if (f.type === 'royalpool') pool3(m, x - 3 * s, y - 2 * s, 6 * s, 4 * s, z + 0.7 * s, 1);
  else if (f.type === 'cedargrove') {
    for (const [dx, dy] of [
      [-12, -6],
      [12, -6],
      [-12, 5],
      [12, 5],
      [0, -6],
    ])
      cedar3(m, x + dx * s, y + dy * s, z, Math.round(x + dx + dy + 100), 0.7 * s);
    m.box(x - 15 * s, y + 1 * s, z + 0.04, 30 * s, 2 * s, 0.1 * s, '#d2c19b', 2);
  } else if (f.type === 'cedarpergola') {
    for (const dx of [-10, 10])
      for (const dy of [-6, 6]) m.cylinder(x + dx * s, y + dy * s, z, 0.25 * s, 6 * s, STONE3, 10, 0.2 * s);
    for (let i = 0; i < 8; i++)
      m.box(x - 10 * s, y + (-6 + i * 1.7) * s, z + 6 * s, 20 * s, 0.25 * s, 0.3 * s, '#987449', 0);
  } else if (f.type === 'citywall') {
    for (let i = 0; i < 10; i++) {
      const h = 7 + (i % 3) * 0.4;
      m.box(x + (-18 + i * 3.6) * s, y - 2 * s, z, 3.6 * s, 4 * s, h * s, '#cbbc9b');
      m.box(x + (-18 + i * 3.6) * s, y - 2 * s, z + h * s, 1.6 * s, 4 * s, 1 * s, STONE3);
    }
    for (const dx of [-18, 15]) m.box(x + dx * s, y - 3 * s, z, 5 * s, 6 * s, 11 * s, '#d1c1a1');
  } else if (f.type === 'cityportal') arch3(m, x - 12 * s, y - 3 * s, z, 24 * s, 6 * s, 14 * s, STONE3, 'x', true);
  else return false;
  return true;
}
function royalRoomDecor3(m, r) {
  if (!r.royal) return;
  const outdoor = OUTDOOR_ROOMS.has(r.id);
  if (!outdoor) {
    for (let x = 9; x < 51; x += 6) {
      m.box(x, 5.7, 8.5, 0.35, 29.8, 0.38, '#99794e', 0);
      m.cylinder(x, 7, 0.25, 0.4, 7.8, '#d6c5a7', 12, 0.32);
      m.box(x - 0.62, 6.4, 7.8, 1.25, 1.2, 0.45, '#bba078');
    }
    if (r.id === 'royalAudience') {
      m.box(23, 13, 0.21, 10, 19, 0.025, '#a08365', 0);
      for (const sign of [-1, 1]) m.box(28 + sign * 4.7, 13, 0.25, 0.08, 18.8, 0.03, '#d7bb82', 0);
    }
  } else if (r.id === 'cedarGarden') {
    m.box(5.8, 5.8, 0.21, 46.4, 30.4, 0.04, '#a9b08a', 6);
    m.box(25.5, 5.8, 0.28, 3, 30.4, 0.06, '#e1cfab', 2);
  }
}
function royalRoomMotion3(m, r, time) {
  if (!r.royal) return;
  if (r.id === 'royalAudience') {
    human3(m, { id: 5631, role: 'judge' }, 28, 11.6, 1.6, { moving: false, working: true }, 1, time, true);
    for (const x of [8.5, 48.5])
      human3(m, { id: 5600 + Math.round(x), role: 'guard' }, x, 29, 0.3, { moving: false }, 1, time);
    const q = routePoint3(
      [
        [28, 32, 0.3],
        [28, 24, 0.3],
        [28, 18, 0.3],
        [28, 24, 0.3],
      ],
      time * 0.032,
    );
    human3(m, { id: 5610, role: 'visitor' }, ...q, { moving: roomAnimation.running, working: q[1] < 19 }, 0.94, time);
  }
  if (r.id === 'royalStudy') {
    for (let i = 0; i < 3; i++)
      human3(
        m,
        { id: 5650 + i, role: i === 2 ? 'scribe' : 'scholar' },
        25 + i * 4,
        28,
        0.3,
        { moving: false, working: Math.floor(time / 3) % 3 === i },
        0.8,
        time,
        true,
      );
  }
  if (r.id === 'cedarGarden') {
    const path = [
      [28, 31, 0.3],
      [28, 10, 0.3],
      [28, 22, 0.3],
      [44, 22, 0.3],
      [28, 22, 0.3],
      [13, 22, 0.3],
    ];
    for (let i = 0; i < 4; i++) {
      const q = routePoint3(path, time * 0.023 + i / 4);
      human3(
        m,
        { id: 5680 + i, role: i === 0 ? 'worker' : 'visitor' },
        ...q,
        { moving: roomAnimation.running },
        0.9,
        time,
      );
    }
    human3(m, { id: 5690, role: 'guard' }, 48, 32, 0.3, { moving: false }, 0.94, time);
  }
  if (r.id.startsWith('city_')) {
    for (const x of [15, 38]) human3(m, { id: 5700 + x, role: 'guard' }, x, 26, 0.3, { moving: false }, 0.94, time);
  }
}

export { royalCityMotion3, royalCityWorld3, royalFixture3, royalRoomDecor3, royalRoomMotion3 };
