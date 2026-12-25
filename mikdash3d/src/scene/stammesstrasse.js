// Straße der zwölf Stammestore
import './koenigsstadt.js'; // legt die Auswertungsreihenfolge fest – muss der erste Import bleiben
import { places, sunlight } from '../simulation/tagesablauf.js';
import { modal, sim } from '../simulation/engine.js';
import { ROOM_BY_ID } from '../data/raeume.js';
import { roomAnimation } from '../simulation/raumarbeit.js';
import {
  JERUSALEM_HOUSES,
  LANDSCAPE_PRESETS,
  PILGRIM_BUILDING_CLEARANCE,
  PILGRIM_PATH,
  houseStreetEnvelope,
  pathCrossesRect,
} from './landschaft.js';
import { CITY_GATES, densifyEast3, royalRectOverlap, royalRects } from './koenigsstadt.js';
import { ground3 } from './mesh3d.js';
import { prismStrip3, routeFrame3 } from './welt3d.js';
import { human3 } from './figuren3d.js';

const TRIBAL_ROAD_ORDER = [
  'binyamin',
  'yosef',
  'levi',
  'yehuda',
  'reuven',
  'naftali',
  'asher',
  'gad',
  'zevulun',
  'yissachar',
  'shimon',
  'dan',
];
const TRIBAL_ROAD_NODES = [
  [114.8, 74],
  [114.8, 17],
  [114.8, -15],
  [92, -15],
  [41, -15],
  [-10, -15],
  [-44, -15],
  [-44, 13],
  [-44, 52],
  [-48.5, 56],
  [-48.5, 65],
  [-48.5, 73],
  [-44, 78],
  [-44, 119],
  [-44, 144],
  [0, 144],
  [54, 144],
  [103, 144],
  [111, 144],
  [114.8, 140],
  [114.8, 132],
  [114.8, 121.5],
  [110.5, 119.8],
  [93, 119.8],
  [93, 122],
  [93, 123.3],
];
const TRIBAL_ROAD_JOIN_NODES = [0, 1, 3, 4, 5, 7, 10, 13, 15, 16, 17, 20];
const TRIBAL_ROAD_NOTE =
  'Stammesstraße als Modellweg: innen an der äußeren Stadtmauer, in der Richtung Binjamin → Josef → Levi → Jehuda → Reuven → Naftali → Ascher → Gad → Zevulun → Jissachar → Schimon → Dan → Shiloach. Jedes Stadttor hat einen eigenen Anschluss. Hinter Dan führt der Weg südlich am Zederngarten vorbei zum nördlichen Beckenrand und zum bestehenden Pilgeraufstieg. Die Engstellen neben Palast und Garten bleiben als schmaler Gehweg frei. Straßenverlauf, Wegweiser und Pilgerbewegungen sind gestalterische Ergänzungen.';
const TRIBAL_ROAD_GATES = TRIBAL_ROAD_ORDER.map((tribe) => CITY_GATES.find((g) => g.tribe === tribe));
let tribalRoadCache3 = null;
function tribalRoadWidth3(p) {
  if (p[0] > 114) return 1.4;
  if (p[1] > 118 && p[1] < 124 && p[0] > 88) return 1.6;
  if (p[0] < -46 && p[1] > 53 && p[1] < 76) return 3;
  if (p[1] > 141 && p[0] > -41 && p[0] < -32) return 2.2;
  return 4.2;
}
function tribalGateRaw3(index) {
  const g = TRIBAL_ROAD_GATES[index],
    join = TRIBAL_ROAD_NODES[TRIBAL_ROAD_JOIN_NODES[index]],
    out = { north: [0, -5], east: [5, 0], south: [0, 5], west: [-5, 0] }[g.side];
  return [[g.x + out[0], g.y + out[1]], ...(index === 0 ? [[119, 75]] : []), [g.x, g.y], join];
}
function tribalRoadReservation3(rect, margin = 0.5) {
  return (
    pathCrossesRect(TRIBAL_ROAD_NODES, rect, 2.1 + margin) ||
    TRIBAL_ROAD_GATES.some((g, i) => pathCrossesRect(tribalGateRaw3(i), rect, 1 + margin))
  );
}
// Keep generic houses intact by relocating only those on the new approach.
for (const house of JERUSALEM_HOUSES) {
  if (!tribalRoadReservation3(houseStreetEnvelope(house), 0.45)) continue;
  let placed = false;
  for (let y = 85; y <= 135 && !placed; y += 6.5)
    for (let x = 20; x <= 76 && !placed; x += 6.8) {
      const candidate = { ...house, x, y },
        envelope = houseStreetEnvelope(candidate);
      if (
        tribalRoadReservation3(envelope, 0.45) ||
        pathCrossesRect(PILGRIM_PATH, envelope, PILGRIM_BUILDING_CLEARANCE) ||
        royalRects.some((r) => royalRectOverlap(envelope, r, 1)) ||
        JERUSALEM_HOUSES.some((q) => q !== house && royalRectOverlap(envelope, houseStreetEnvelope(q), 0.4)) ||
        places.some((q) => q.external && royalRectOverlap(envelope, q, 0.8))
      )
        continue;
      Object.assign(house, { x, y });
      placed = true;
    }
  if (!placed) throw Error('Kein freier Standort neben der Stammesstraße');
}
// Match the actual triangulated terrain, including the sharp mount/valley transition.
function tribalTerrain3(x, y) {
  const a = Math.floor((x + 65) / 5) * 5 - 65,
    b = Math.floor((y + 35) / 5) * 5 - 35,
    u = (x - a) / 5,
    v = (y - b) / 5,
    A = ground3(a, b),
    B = ground3(a + 5, b),
    C = ground3(a + 5, b + 5),
    D = ground3(a, b + 5);
  return u >= v ? A + u * (B - A) + v * (C - B) : A + v * (D - A) + u * (C - D);
}
function tribalProfile3(nodes, widthAt) {
  const raw = densifyEast3(nodes, 0.28);
  return raw.map((p, i) => {
    const w = widthAt(p),
      [a, b] = routeFrame3(raw, i, w),
      floor = Math.max(...[a, p, b].map((q) => tribalTerrain3(...q)));
    return [...p, Math.ceil((floor + 0.3) / 0.16) * 0.16];
  });
}
function tribalDistance3(path) {
  let total = 0;
  const distances = [0];
  for (let i = 1; i < path.length; i++) {
    total += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
    distances.push(total);
  }
  return { path, distances, length: total };
}
function tribalPoint3(route, distance) {
  const d = Math.max(0, Math.min(route.length, distance));
  let lo = 1,
    hi = route.path.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (route.distances[mid] < d) lo = mid + 1;
    else hi = mid;
  }
  const a = route.path[lo - 1],
    b = route.path[lo],
    n = route.distances[lo] - route.distances[lo - 1],
    u = n ? (d - route.distances[lo - 1]) / n : 0,
    dx = b[0] - a[0],
    dy = b[1] - a[1],
    len = Math.hypot(dx, dy) || 1;
  return {
    p: [a[0] + dx * u, a[1] + dy * u, b[2] + 0.025],
    direction: [dx / len, dy / len],
    index: lo,
  };
}
function tribalRoadData3() {
  if (tribalRoadCache3) return tribalRoadCache3;
  const path = tribalProfile3(TRIBAL_ROAD_NODES, tribalRoadWidth3),
    pool = places.find((p) => p.id === 'shiloach'),
    poolLevel = ground3(pool.x + pool.w / 2, pool.y + pool.d / 2) + 1.62;
  // Shared, level arrival apron touches the existing stair road and the first pool tread.
  for (const p of path) if (p[0] === 93 && p[1] >= 119.8) p[2] = poolLevel;
  const joins = TRIBAL_ROAD_JOIN_NODES.map((i) =>
    path.findIndex((p) => Math.hypot(p[0] - TRIBAL_ROAD_NODES[i][0], p[1] - TRIBAL_ROAD_NODES[i][1]) < 1e-7),
  );
  const feeds = TRIBAL_ROAD_GATES.map((g, i) => {
    const feed = tribalProfile3(tribalGateRaw3(i), () => 1.8),
      target = path[joins[i]];
    target[2] = Math.max(target[2], feed.at(-1)[2]);
    feed[feed.length - 1] = target;
    return feed;
  });
  // One connected height graph: a junction is literally the same vertex in both roads.
  // Raise the minimum terrain envelope until no tread rises by more than 0.16.
  const edges = new Map();
  for (const route of [path, ...feeds])
    for (let i = 1; i < route.length; i++) {
      const a = route[i - 1],
        b = route[i];
      if (!edges.has(a)) edges.set(a, []);
      if (!edges.has(b)) edges.set(b, []);
      edges.get(a).push(b);
      edges.get(b).push(a);
    }
  const queue = [...edges.keys()];
  for (let head = 0; head < queue.length; head++) {
    const p = queue[head];
    for (const q of edges.get(p)) {
      const floor = p[2] - 0.16;
      if (q[2] < floor - 1e-8) {
        q[2] = floor;
        queue.push(q);
      }
    }
  }
  return (tribalRoadCache3 = {
    path,
    joins,
    feeds,
    road: tribalDistance3(path),
    journeys: feeds.map((feed, i) => tribalDistance3([...feed, ...path.slice(joins[i] + 1)])),
    poolLevel,
  });
}
function tribalGateFloor3(g) {
  const i = TRIBAL_ROAD_GATES.findIndex((q) => q.id === g.id),
    ns = ['north', 'south'].includes(g.side),
    feed = tribalRoadData3().feeds[i];
  let floor = ground3(g.x, g.y);
  for (let k = 1; k < feed.length; k++) {
    const a = feed[k - 1],
      b = feed[k],
      normal = ns ? (a[1] + b[1]) / 2 - g.y : (a[0] + b[0]) / 2 - g.x;
    if (Math.abs(normal) <= 1.3) floor = Math.max(floor, b[2] - 0.1);
  }
  return floor;
}
function tribalGateFoundations3(m, g, z) {
  const base = ground3(g.x, g.y) - 0.4,
    ns = ['north', 'south'].includes(g.side);
  if (z <= base) return;
  for (const sign of [-1, 1]) {
    const xx = g.x + (ns ? sign * 5.7 : 0),
      yy = g.y + (ns ? 0 : sign * 5.7);
    m.box(xx - 1.7, yy - 1.7, base, 3.4, 3.4, z - base, '#cbbc9c');
  }
  for (const offset of [-4, 2.56])
    if (ns) m.box(g.x + offset, g.y - 1, base, 1.44, 2, z - base, '#ded0b3');
    else m.box(g.x - 1, g.y + offset, base, 2, 1.44, z - base, '#ded0b3');
}
function tribalPave3(m, path, widthAt) {
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i],
      w = Math.min(widthAt(a), widthAt(b)),
      edges = [...routeFrame3(path, i - 1, w), ...routeFrame3(path, i, w)],
      floor = Math.min(...edges.map((q) => tribalTerrain3(...q))) - 0.08,
      top = b[2],
      depth = Math.max(0.25, top - floor);
    prismStrip3(m, [a[0], a[1], top], [b[0], b[1], top], w, depth, i % 9 ? '#ddcba6' : '#eee0bd', 2);
  }
}
function tribalArrow3(m, p, dir, size = 1) {
  const [dx, dy] = dir,
    nx = -dy,
    ny = dx,
    pt = (along, side) => [p[0] + dx * along + nx * side, p[2] + 0.018, p[1] + dy * along + ny * side];
  m.quad(
    pt(-0.7 * size, -0.12 * size),
    pt(0.2 * size, -0.12 * size),
    pt(0.2 * size, 0.12 * size),
    pt(-0.7 * size, 0.12 * size),
    '#9b7439',
    4,
  );
  m.tri(pt(0.2 * size, -0.4 * size), pt(0.8 * size, 0), pt(0.2 * size, 0.4 * size), '#9b7439', 4, [0, 1, 0]);
}
function tribalSign3(m, x, y, z, dir, size = 0.8) {
  m.cylinder(x, y, z, 0.075 * size, 2.9 * size, '#826a42', 6, 0.075 * size);
  const [dx, dy] = dir;
  prismStrip3(
    m,
    [x - dx * 0.65 * size, y - dy * 0.65 * size, z + 2.8 * size],
    [x + dx * 0.65 * size, y + dy * 0.65 * size, z + 2.8 * size],
    0.38 * size,
    0.5 * size,
    '#c3a260',
    0,
  );
  m.tri(
    [x + dx * 0.65 * size - dy * 0.25 * size, z + 2.82 * size, y + dy * 0.65 * size + dx * 0.25 * size],
    [x + dx * 1.1 * size, z + 2.82 * size, y + dy * 1.1 * size],
    [x + dx * 0.65 * size + dy * 0.25 * size, z + 2.82 * size, y + dy * 0.65 * size - dx * 0.25 * size],
    '#e5c980',
    4,
    [0, 1, 0],
  );
}
function tribalRoadWorld3(m) {
  const data = tribalRoadData3();
  tribalPave3(m, data.path, tribalRoadWidth3);
  data.feeds.forEach((feed) => tribalPave3(m, feed, () => 1.8));
  for (let d = 7; d < data.road.length - 3; d += 16) {
    const q = tribalPoint3(data.road, d);
    tribalArrow3(m, q.p, q.direction, tribalRoadWidth3(q.p) < 2 ? 0.7 : 1.1);
  }
  for (let i = 0; i < TRIBAL_ROAD_GATES.length; i++) {
    const join = data.path[data.joins[i]],
      dir = tribalPoint3(data.road, data.road.distances[data.joins[i]] + 0.5).direction,
      ns = ['north', 'south'].includes(TRIBAL_ROAD_GATES[i].side),
      x = join[0] + (ns ? 2.8 : 0),
      y = join[1] + (ns ? 0 : 2.5),
      z = tribalTerrain3(x, y) + 0.12;
    tribalSign3(m, x, y, z, dir);
    m.label(
      TRIBAL_ROAD_GATES[i].id,
      '→ Shiloach · ' + (i < 11 ? TRIBAL_ROAD_GATES[i + 1].name.replace('Stadttor ', '') : 'Becken & Aufstieg'),
      x,
      y,
      z + 3.1,
    );
  }
  const p = data.path.at(-1);
  m.box(89.7, 121.2, data.poolLevel - 0.2, 6.6, 2.4, 0.2, '#e6d5b4', 2);
  m.label('tribalRoad', 'Stammesstraße · Tore → Shiloach', 22, -15, tribalTerrain3(22, -15) + 4, 'tribalroad');
  m.label('shiloach', 'Dan → Shiloach · Ankunft am Becken', p[0], p[1], p[2] + 3.5);
}
function tribalRoadMotion3(m, t) {
  const sun = sunlight(sim.iso);
  if (sim.h < sun.rise || sim.h >= sun.set) return;
  const data = tribalRoadData3();
  for (let g = 0; g < data.journeys.length; g++) {
    const route = data.journeys[g];
    for (let i = 0; i < 5; i++) {
      const distance = (t * 1.65 + (i * route.length) / 5 + g * 1.7) % route.length,
        q = tribalPoint3(route, distance);
      human3(m, { id: 6100 + g * 8 + i, role: 'visitor' }, ...q.p, { moving: sim.running }, 0.72, t);
    }
  }
  for (let i = 0; i < 4; i++)
    human3(
      m,
      { id: 6240 + i, role: 'visitor' },
      82 + i * 7,
      124.1,
      data.poolLevel - 0.19 + 0.025,
      { moving: false },
      0.7,
      t,
    );
}
function tribalGateRoomWorld3(m, r) {
  if (!TRIBAL_ROAD_GATES.some((g) => g.id === r.id)) return;
  const path = [
    [27, 7, 0.26],
    [27, 23, 0.26],
    [48, 23, 0.26],
  ];
  m.ribbon(path, 2.5, '#dfcfae', 2);
  for (const x of [31, 38, 45]) tribalArrow3(m, [x, 23, 0.26], [1, 0], 1.2);
  tribalSign3(m, 46, 20, 0.26, [1, 0], 1.05);
  const i = TRIBAL_ROAD_GATES.findIndex((g) => g.id === r.id);
  m.label(
    r.id,
    '→ ' + (i < 11 ? TRIBAL_ROAD_GATES[i + 1].name.replace('Stadttor ', '') + ' → ' : '') + 'Shiloach',
    44,
    20,
    4.2,
  );
}
function tribalGateRoomMotion3(m, r, t) {
  const index = TRIBAL_ROAD_GATES.findIndex((g) => g.id === r.id);
  if (index < 0) return;
  const route = tribalDistance3([
    [27, 7, 0.26],
    [27, 23, 0.26],
    [48, 23, 0.26],
  ]);
  for (let i = 0; i < 5; i++) {
    const q = tribalPoint3(route, (t * 1.5 + (i * route.length) / 5) % route.length);
    human3(m, { id: 6300 + index * 8 + i, role: 'visitor' }, ...q.p, { moving: roomAnimation.running }, 0.83, t);
  }
}
function showTribalRoute() {
  modal(
    'Tore → Shiloach',
    `<p>${TRIBAL_ROAD_NOTE}</p><ol>${TRIBAL_ROAD_GATES.map((g, i) => `<li><button class="textbtn" data-room="${g.id}">${g.name} · <span lang="he" dir="rtl">${g.he}</span></button> → ${i < 11 ? TRIBAL_ROAD_GATES[i + 1].name.replace('Stadttor ', '') : 'Shiloach'}</li>`).join('')}</ol><p><button data-room="shiloach">Shiloach · Ankunft am Wasserbecken</button> <button data-landscape="tribalroad">Stammesstraße · Gesamtansicht</button></p>`,
  );
}
for (let i = 0; i < TRIBAL_ROAD_GATES.length; i++) {
  const r = ROOM_BY_ID.get(TRIBAL_ROAD_GATES[i].id);
  r.desc +=
    ' Ankommende folgen dem eigenen Toranschluss nach ' +
    (i < 11 ? TRIBAL_ROAD_GATES[i + 1].name.replace('Stadttor ', '') + ' und weiter zum Shiloach.' : 'Shiloach.');
  r.connections = [...new Set([...(i < 11 ? [TRIBAL_ROAD_GATES[i + 1].id] : []), 'shiloach', ...r.connections])];
}
ROOM_BY_ID.get('shiloach').desc +=
  ' Hier endet die innere Stammesstraße nach dem Tor Dan. Der gemeinsame Ankunftsplatz schließt an den Pilgeraufstieg an.';
Object.assign(LANDSCAPE_PRESETS, {
  tribalroad: {
    center: [33, 65],
    zoom: 0.45,
    title: 'Stammesstraße · zwölf Tore → Shiloach',
    caption: 'BINJAMIN → JOSEF → LEVI → alle weiteren Stammestore → DAN → SHILOACH · innen an der Stadtmauer',
  },
});

export {
  TRIBAL_ROAD_NOTE,
  showTribalRoute,
  tribalDistance3,
  tribalGateFloor3,
  tribalGateFoundations3,
  tribalGateRoomMotion3,
  tribalGateRoomWorld3,
  tribalPoint3,
  tribalRoadData3,
  tribalRoadMotion3,
  tribalRoadReservation3,
  tribalRoadWorld3,
};
