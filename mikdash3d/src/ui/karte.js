// 2D-Karte, Zeichenhilfen, Zeigereingaben
import '../simulation/raumarbeit.js'; // legt die Auswertungsreihenfolge fest – muss der erste Import bleiben
import { $, at, places, sunlight } from '../simulation/tagesablauf.js';
import { gewandJomKippur } from '../scene/agenten.js';
import { activeIndex, elapsed, events, plan, sim } from '../simulation/engine.js';
import { closeRoom, holyAccess, openRoom, roomView } from './raumpanel.js';
import { drawCarriedProp, sceneTime } from '../simulation/raumarbeit.js';
import { drawHuman, surfaceShadow, wallCourses } from '../scene/figuren2d.js';
import { drawServiceOverlay, templeClick, templeDisplay } from '../scene/tore-wachen.js';
import {
  drawLandscapeBuildings,
  drawLandscapeLabels,
  drawLandscapePeople,
  drawLandscapeTerrain,
  environmentClick,
  landscape,
  setLandscape,
} from '../scene/landschaft.js';
import { drawRoom, footprintHit, roomCamera, roomClick } from '../scene/raum2d.js';
import { scene3d } from '../scene/mesh3d.js';
import {
  camera3Home,
  cancelPointer3,
  keyCamera3,
  pointer3Down,
  pointer3Move,
  pointer3Up,
  renderScene3,
  zoom3,
} from './kamera.js';

const canvas = $('world'),
  ctx = canvas.getContext('2d'),
  camera = { zoom: 1, x: 0, y: 0 },
  view = {
    labels: true,
    interior: true,
    randtexte: true, // Unterschriften am Bildrand; Oberflächen mit eigener Leiste schalten sie ab
    passung: (voll) => voll, // Rückzug der Kamera auf hohen Schirmen: (Faktor für die volle Breite, Abstand)
    kompass: { rechts: 70, oben: 105, mass: 1 }, // Mitte des Kompasses, gemessen von rechts oben
  },
  hits = [];
let W = 900,
  H = 535,
  DPR = 1,
  scale = 3.8,
  drag = null,
  moved = false,
  selected = null;
function resize() {
  const r = canvas.getBoundingClientRect();
  W = r.width || 900;
  H = r.height || 535;
  DPR = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = W * DPR;
  canvas.height = H * DPR;
  scale = Math.min(W / 158, H / 117);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
}
window.addEventListener('resize', resize);
resize();
function point(x, y, z = 0) {
  const s = scale * camera.zoom;
  return {
    x: W / 2 + (x - y - 13) * s + camera.x,
    y: H * 0.25 + (x + y) * s * 0.48 - z * s + camera.y,
  };
}
function poly(points, fill, stroke) {
  ctx.beginPath();
  points.forEach((p, i) => {
    const q = point(...p);
    i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y);
  });
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 0.6;
    ctx.stroke();
  }
}
function rect(x, y, w, d, z, color, line) {
  poly(
    [
      [x, y, z],
      [x + w, y, z],
      [x + w, y + d, z],
      [x, y + d, z],
    ],
    color,
    line,
  );
}
function box(x, y, w, d, h, color, side = '#a59270', front = '#8e7d60') {
  if (h > 4 && w > 4 && d > 3) surfaceShadow(x, y, w, d, h);
  rect(x, y, w, d, h, color, '#564c3a55');
  poly(
    [
      [x, y + d, 0],
      [x + w, y + d, 0],
      [x + w, y + d, h],
      [x, y + d, h],
    ],
    front,
    '#534b3a66',
  );
  poly(
    [
      [x + w, y, 0],
      [x + w, y + d, 0],
      [x + w, y + d, h],
      [x + w, y, h],
    ],
    side,
    '#534b3a66',
  );
  if (w > 7 && d > 4) wallCourses(x, y, w, d, h);
}
function elevated(x, y, w, d, h, z, color, side = '#a59270', front = '#8e7d60') {
  rect(x, y, w, d, z + h, color, '#564c3a55');
  poly(
    [
      [x, y + d, z],
      [x + w, y + d, z],
      [x + w, y + d, z + h],
      [x, y + d, z + h],
    ],
    front,
  );
  poly(
    [
      [x + w, y, z],
      [x + w, y + d, z],
      [x + w, y + d, z + h],
      [x + w, y, z + h],
    ],
    side,
  );
}
function lineWorld(points, color, width = 1) {
  ctx.beginPath();
  points.forEach((p, i) => {
    const q = point(...p);
    i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y);
  });
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}
function textAt(text, x, y, z, color = '#f0e8cd', size = 10, bg = true) {
  const p = point(x, y, z);
  ctx.font = `${size}px Segoe UI, Arial`;
  ctx.textAlign = 'center';
  const tw = ctx.measureText(text).width;
  if (bg) {
    ctx.fillStyle = '#162219df';
    ctx.fillRect(p.x - tw / 2 - 7, p.y - 11, tw + 14, 18);
  }
  ctx.fillStyle = color;
  ctx.fillText(text, p.x, p.y + 2);
}
function tree(x, y, seed) {
  let p = point(x, y);
  ctx.strokeStyle = '#625638';
  ctx.lineWidth = 2 * camera.zoom;
  ctx.beginPath();
  ctx.moveTo(p.x, p.y);
  ctx.lineTo(p.x, p.y - 10 * camera.zoom);
  ctx.stroke();
  ctx.fillStyle = seed % 2 ? '#536944' : '#66734c';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y - 13 * camera.zoom, 7 * camera.zoom, 10 * camera.zoom, 0, 0, Math.PI * 2);
  ctx.fill();
}
function glow(x, y, z, r, color) {
  const p = point(x, y, z),
    rad = r * camera.zoom,
    g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);
  g.addColorStop(0, color);
  g.addColorStop(1, '#fbae4400');
  ctx.fillStyle = g;
  ctx.fillRect(p.x - rad, p.y - rad, rad * 2, rad * 2);
}
function flame(x, y, z, small = false) {
  const p = point(x, y, z),
    s = scale * camera.zoom,
    f = (small ? 0.55 : 1) * (1 + Math.sin(sceneTime() * 8 + x) * 0.15);
  ctx.fillStyle = '#d47730';
  ctx.beginPath();
  ctx.moveTo(p.x - 1.1 * s, p.y);
  ctx.quadraticCurveTo(p.x - 1.5 * s, p.y - 2.5 * s, p.x, p.y - 4 * s * f);
  ctx.quadraticCurveTo(p.x + 1.8 * s, p.y - 1.5 * s, p.x + 1.1 * s, p.y);
  ctx.fill();
  ctx.fillStyle = '#ffe39a';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y - s, 0.55 * s, 1.1 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}
function drawTemple() {
  const p = places[0];
  box(p.x, p.y, p.w, p.d, p.h, p.color, '#b8a67c', '#a79571');
  box(37, 26, 5, 6, 28, '#d7c9a0', '#bbad86', '#bfac82');
  box(37, 40, 5, 6, 28, '#d7c9a0', '#bbad86', '#bfac82');
  elevated(37, 32, 5, 8, 10, 18, '#d7c9a0', '#bbad86', '#bfac82');
  poly(
    [
      [42, 32, 0],
      [42, 40, 0],
      [42, 40, 18],
      [42, 32, 18],
    ],
    '#615b43',
    '#d4c39d',
  );
  poly(
    [
      [37, 33, 0],
      [37, 39, 0],
      [37, 39, 18],
      [37, 33, 18],
    ],
    '#b89451',
    '#d5ba75',
  );
  lineWorld(
    [
      [37.03, 36, 0.2],
      [37.03, 36, 18],
    ],
    '#e2c785',
    1.2,
  );
  for (let j = 0; j < 5; j++) rect(42 + j, 27, 1, 18, 5 - j, '#c4b392', '#b3a17e');
  if (view.interior) {
    rect(24, 29, 12, 14, 27, '#382f27', '#b39b62');
    elevated(24, 29, 5, 14, 1.2, 27, holyAccess() ? '#b6a47b' : '#796575', '#685260', '#685260');
    lineWorld(
      [
        [29, 29, 28],
        [29, 43, 28],
      ],
      '#9b6f73',
      3,
    );
    elevated(34, 35, 2, 2, 2, 27, '#d5a846', '#b7863e', '#bf913d');
    elevated(31, 30, 4, 2, 2, 27, '#d2b154', '#a7833e', '#b99145');
    const m = point(33, 41, 30),
      s = scale * camera.zoom;
    ctx.strokeStyle = '#e7c875';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(m.x, m.y + 2 * s);
    ctx.lineTo(m.x, m.y - 3 * s);
    for (let i = 1; i <= 3; i++) {
      ctx.moveTo(m.x - i * s, m.y - 2.6 * s);
      ctx.quadraticCurveTo(m.x - i * s, m.y + 0.3 * s, m.x, m.y + 0.3 * s);
      ctx.quadraticCurveTo(m.x + i * s, m.y + 0.3 * s, m.x + i * s, m.y - 2.6 * s);
    }
    ctx.stroke();
  }
}
const people = Array.from({ length: 74 }, (_, i) => ({
  id: i,
  phase: (i * 0.618) % 1,
  role: i < 22 ? 'priest' : i < 34 ? 'levi' : i < 58 ? 'visitor' : i < 68 ? 'worker' : 'guard',
  speed: 0.025 + (i % 5) * 0.003,
}));
function routePoint(route, t) {
  t = ((t % 1) + 1) % 1;
  const dist = [];
  let total = 0;
  for (let i = 1; i < route.length; i++) {
    let d = Math.hypot(route[i][0] - route[i - 1][0], route[i][1] - route[i - 1][1]);
    dist.push(d);
    total += d;
  }
  let target = t * total;
  for (let i = 0; i < dist.length; i++) {
    if (target <= dist[i]) {
      let a = route[i],
        b = route[i + 1],
        f = dist[i] ? target / dist[i] : 0;
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    }
    target -= dist[i];
  }
  return route[0];
}
function actorPosition(a, ev) {
  const i = a.id,
    offset = ((i % 4) - 1.5) * 0.9;
  let dest = at[ev.site] || at.altar,
    route;
  if (a.role === 'priest') {
    if (ev.type === 'gadol') dest = at.moked;
    if (ev.site === 'inner' && ev.type !== 'gadol') dest = at.heichal;
    route = [at.moked, [44, 49], [dest[0], 49], dest, [dest[0], 49], [44, 49], at.moked];
  } else if (a.role === 'levi')
    route =
      ev.site === 'women'
        ? [at.levi, [70, 49], [82, 49], at.women, [82, 49], [70, 49], at.levi]
        : [at.levi, [67, 47], [70, 47], [70, 30], [67, 30], at.levi];
  else if (a.role === 'visitor')
    route =
      templeDisplay.gateModel === 'ezekiel'
        ? [[70, 77], [70, 70], [73, 56], [92, 56], [92, 36], at.women, [92, 36], [92, 56], [73, 56], [70, 70], [70, 77]]
        : [at.gate, [92, 36], at.women, [78, 45], [88, 45], [92, 36], at.gate];
  else if (a.role === 'worker')
    route = [[95, 71], [70, 71], [70, 49], [64, 49], at.stock, [64, 49], at.wood, [90, 70], [95, 71]];
  else
    route = [
      [15 + i, 51],
      [18 + i, 51],
      [18 + i, 52],
      [15 + i, 52],
      [15 + i, 51],
    ];
  const pos = routePoint(route, a.phase);
  return [pos[0] + offset, pos[1] + offset];
}
function drawActor(a, x, y, night) {
  drawHuman(a, x, y, { factor: 0.85 });
  if (a.role === 'worker') {
    drawCarriedProp('box', point(x, y), Math.max(2, scale * camera.zoom) * 0.85);
  }
  if (a.role === 'levi') {
    drawCarriedProp('instrument', point(x, y), Math.max(2, scale * camera.zoom) * 0.85);
  }
}

function draw(dt) {
  if (scene3d.enabled) {
    renderScene3(dt);
    return;
  }
  if (roomView) {
    drawRoom(dt);
    return;
  }
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const sun = sunlight(sim.iso),
    day = sim.h > sun.rise - 0.6 && sim.h < sun.set + 0.6,
    twilight = Math.max(0, 1 - Math.min(Math.abs(sim.h - sun.rise), Math.abs(sim.h - sun.set)) / 1.5),
    night = !day,
    ev = events[activeIndex()];
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, night ? '#182e38' : twilight > 0.2 ? '#798275' : '#729081');
  g.addColorStop(1, night ? '#182923' : '#334c37');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  drawLandscapeTerrain();
  drawLandscapeBuildings(false);
  rect(5, 4, 99, 70, 0.4, '#8c8a68', '#495843');
  rect(12, 6, 84, 64, 0.7, '#c5b795', '#ab9b7e');
  for (let x = 14; x < 95; x += 4)
    lineWorld(
      [
        [x, 7, 1],
        [x, 69, 1],
      ],
      '#a99b8077',
      0.5,
    );
  for (let y = 8; y < 70; y += 4)
    lineWorld(
      [
        [13, y, 1],
        [95, y, 1],
      ],
      '#a99b8077',
      0.5,
    );
  rect(16, 48, 80, 4, 1, '#bbaa89');
  rect(43, 19, 3, 32, 1, '#bbaa89');
  rect(69, 20, 3, 31, 1, '#bbaa89');
  rect(95, 33, 26, 7, 0.6, '#bba982');
  rect(99, 60, 17, 4, 0.6, '#9c9571');
  for (let i = 0; i < 22; i++) {
    const x = i % 2 ? 108 : -1,
      y = (i * 13) % 76;
    tree(x, y, i);
  }
  for (let i = 0; i < 8; i++) tree(8 + i * 12, 83, i);
  box(10, 4, 88, 2, 5, '#cabb98', '#ab9c7d', '#b5a583');
  box(10, 6, 2, 64, 4, '#cabb98', '#ab9c7d', '#b5a583');
  box(96, 6, 2, 25, 5, '#cabb98', '#ab9c7d', '#b5a583');
  box(96, 41, 2, 29, 5, '#cabb98', '#ab9c7d', '#b5a583');
  rect(9, 56, 8, 8, 1, '#568a93', '#cdbb8e');
  for (let i = 0; i < 4; i++)
    lineWorld(
      [
        [9, 58 + i * 1.3, 1.1],
        [17, 58 + i * 1.3, 1.1],
      ],
      '#a2c1b1',
      0.5,
    );
  rect(72, 22, 20, 26, 1, '#cbbb97', '#998d72');
  for (let y = 24; y < 47; y += 3) {
    box(73, y, 0.55, 0.6, 5, '#cdbd97', '#b5a382', '#bbaa88');
    box(91, y, 0.55, 0.6, 5, '#cdbd97', '#b5a382', '#bbaa88');
  }
  for (let i = 0; i < 5; i++) rect(66 + i, 24, 1, 23, 1 + i * 0.25, '#bfb295', '#a5997f');
  for (const p of places
    .filter((p) => !p.external && !['heichal', 'ulam', 'women', 'levi', 'altar', 'water'].includes(p.id))
    .sort((a, b) => a.x + a.y - b.x - b.y)) {
    box(p.x, p.y, p.w, p.d, p.h, p.color, '#9d8c6c', '#8b7c61');
    rect(p.x + 1, p.y + 1, p.w - 2, p.d - 2, p.h + 0.2, '#baaa84', '#8a7959');
    for (let j = 0; j < 3; j++) {
      const q = point(p.x + 2 + j * 2.5, p.y + p.d + 0.1, 3);
      ctx.fillStyle = '#514d3a';
      ctx.fillRect(q.x - 2, q.y - 4, 4, 6);
    }
  }
  for (let i = 0; i < 7; i++) {
    const q = point(20 + (i % 4) * 2, 10 + Math.floor(i / 4) * 3, 7);
    ctx.fillStyle = '#e3d6ae';
    ctx.beginPath();
    ctx.ellipse(q.x, q.y, 4 * camera.zoom, 2.5 * camera.zoom, 0, 0, 7);
    ctx.fill();
  }
  box(50, 26, 9, 10, 7, '#d0c4a8', '#b9a98c', '#ad9c7f');
  rect(51, 27, 7, 8, 7.2, '#65513d');
  for (let i = 0; i < 4; i++)
    box(50 + (i % 2) * 8, 26 + Math.floor(i / 2) * 9, 1, 1, 8, '#cfc0a1', '#b9a98c', '#b3a081');
  poly(
    [
      [52, 36, 7],
      [57, 36, 7],
      [57, 47, 0],
      [52, 47, 0],
    ],
    '#bbaa88',
    '#978469',
  );
  box(43, 39, 3, 3, 2, '#947d51', '#83663f', '#a58b56');
  rect(43.3, 39.3, 2.4, 2.4, 2.1, '#629ca0');
  const normal = people.filter((a) => {
    if (['levi', 'guard'].includes(a.role)) return false;
    if (a.role === 'visitor') return !night && (plan.fest.regel || a.id < 43);
    if (a.role === 'worker') return day && !plan.fest.shabbat && !plan.fest.yomTov && !plan.fest.code.includes('rh2');
    if (a.role === 'priest' && night) return a.id < 4;
    return true;
  });
  const entities = normal.map((a) => {
    if (sim.running) a.phase += dt * a.speed * (sim.speed < 10 ? 2 : 1);
    const pos = actorPosition(a, ev);
    return { a, pos };
  });
  entities.sort((a, b) => a.pos[0] + a.pos[1] - b.pos[0] - b.pos[1]);
  entities.forEach(({ a, pos }) => drawActor(a, ...pos, night));
  drawTemple();
  if (ev.type === 'gadol') {
    const dest = at[ev.site] || at.altar;
    if (ev.site === 'inner') {
      const p = point(27, 28, 28);
      ctx.fillStyle = '#f7e8c7';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, 7);
      ctx.fill();
    } else
      drawActor(
        {
          id: 99,
          role: gewandJomKippur(events, ev) ? 'priest' : 'gadol',
        },
        ...dest,
        night,
      );
  }
  box(10, 69, 88, 1.5, 2.3, '#cbbb97', '#a89879', '#b8a987');
  drawLandscapeBuildings(true);
  drawLandscapePeople();
  if (night) {
    ctx.fillStyle = '#08192466';
    ctx.fillRect(0, 0, W, H);
  } else if (twilight > 0.3) {
    ctx.fillStyle = `rgba(219,152,69,${twilight * 0.1})`;
    ctx.fillRect(0, 0, W, H);
  }
  glow(54, 30, 8, 50, '#ffc66044');
  flame(53, 29, 8);
  flame(55, 32, 8);
  for (let i = 0; i < 9; i++) {
    const t = (elapsed * 0.2 + i * 0.14) % 1,
      q = point(54 + Math.sin(t * 7 + i) * 1.1, 30, 8 + t * 18);
    ctx.fillStyle = `rgba(203,202,175,${(1 - t) * 0.24})`;
    ctx.beginPath();
    ctx.ellipse(q.x, q.y, 5 + t * 14, 3 + t * 8, 0, 0, 7);
    ctx.fill();
  }
  if (night) {
    for (const p of [
      [44, 13, 9],
      [96, 31, 6],
      [96, 40, 6],
      [45, 58, 10],
    ]) {
      glow(...p, 35, '#ffcd6255');
      const q = point(...p);
      ctx.fillStyle = '#f4d28a';
      ctx.fillRect(q.x - 1, q.y - 2, 3, 5);
    }
    if (ev.site === 'women') {
      for (let i = 0; i < 4; i++) {
        let x = 77 + (i % 2) * 11,
          y = 28 + Math.floor(i / 2) * 13;
        glow(x, y, 6, 55, '#f4c97577');
        box(x, y, 1, 1, 6, '#b9995d', '#947b4d', '#a38753');
        flame(x + 0.5, y + 0.5, 6);
      }
    }
  }
  const ep = point(...(at[ev.site] || at.altar));
  ctx.strokeStyle = '#f4da98';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([3, 4]);
  ctx.beginPath();
  ctx.ellipse(ep.x, ep.y, 18 * camera.zoom, 8 * camera.zoom, 0, 0, 7);
  ctx.stroke();
  ctx.setLineDash([]);
  hits.length = 0;
  for (const p of places.filter((p) => !p.external)) {
    const labelZ = p.h + (['altar', 'heichal'].includes(p.id) ? 12 : 3),
      q = point(p.x + p.w / 2, p.y + p.d / 2, labelZ);
    hits.push({ p, x: q.x, y: q.y });
    if (
      view.labels &&
      camera.zoom > 0.75 &&
      (templeDisplay.focus !== 'music' || ['levi', 'altar', 'women', 'nicanor'].includes(p.id)) &&
      (!p.small || camera.zoom > 1.3 || p.id === selected)
    ) {
      textAt(
        p.name,
        p.x + p.w / 2,
        p.y + p.d / 2,
        labelZ,
        p.id === selected ? '#ffedae' : '#ecdfc2',
        p.id === 'heichal' ? 11 : 9,
      );
    }
  }
  drawServiceOverlay();
  drawLandscapeLabels();
}
function buildingDetails(p) {
  selected = p.id;
  openRoom(p.id);
}
canvas.addEventListener('pointerdown', (e) => {
  if (scene3d.enabled) {
    pointer3Down(e);
    return;
  }
  const c = roomView ? roomCamera : camera;
  drag = { x: e.clientX, y: e.clientY, cx: c.x, cy: c.y };
  moved = false;
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  if (scene3d.enabled) {
    pointer3Move(e);
    return;
  }
  const c = roomView ? roomCamera : camera;
  if (drag) {
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 5) moved = true;
    c.x = drag.cx + dx;
    c.y = drag.cy + dy;
  }
  canvas.style.cursor = drag ? 'grabbing' : 'grab';
});
canvas.addEventListener('pointerup', (e) => {
  if (scene3d.enabled) {
    pointer3Up(e);
    return;
  }
  if (!moved) {
    const r = canvas.getBoundingClientRect(),
      x = e.clientX - r.left,
      y = e.clientY - r.top;
    if (roomView) {
      roomClick(x, y);
    } else {
      if (environmentClick(x, y) || templeClick(x, y)) {
        drag = null;
        return;
      }
      const physical = footprintHit(x, y);
      if (physical) {
        buildingDetails(physical);
      } else {
        const best = hits.reduce(
          (a, h) => {
            const d = Math.hypot(x - h.x, y - h.y);
            return d < a.d ? { d, h } : a;
          },
          { d: 40, h: null },
        );
        if (best.h) buildingDetails(best.h.p);
      }
    }
  }
  drag = null;
});
canvas.addEventListener('pointercancel', () => {
  if (scene3d.enabled) cancelPointer3();
  drag = null;
});
canvas.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    if (scene3d.enabled) {
      zoom3(e.deltaY > 0 ? 1.1 : 0.91);
      return;
    }
    const c = roomView ? roomCamera : camera;
    c.zoom = Math.min(2.5, Math.max(0.3, c.zoom * (e.deltaY > 0 ? 0.92 : 1.08)));
  },
  { passive: false },
);
$('home').onclick = () => {
  if (scene3d.enabled) {
    camera3Home();
    return;
  }
  if (!roomView) {
    setLandscape(landscape.mode);
    return;
  }
  roomCamera.zoom = 1;
  roomCamera.x = roomCamera.y = 0;
};
$('zoomin').onclick = () => {
  if (scene3d.enabled) {
    zoom3(0.88);
    return;
  }
  const c = roomView ? roomCamera : camera;
  c.zoom = Math.min(2.5, c.zoom * 1.15);
};
$('zoomout').onclick = () => {
  if (scene3d.enabled) {
    zoom3(1.13);
    return;
  }
  const c = roomView ? roomCamera : camera;
  c.zoom = Math.max(0.3, c.zoom / 1.15);
};
$('labels').onclick = () => {
  view.labels = !view.labels;
  $('labels').classList.toggle('active', view.labels);
};
$('interior').onclick = () => {
  view.interior = !view.interior;
  $('interior').classList.toggle('active', view.interior);
};
canvas.addEventListener('keydown', (e) => {
  if (scene3d.enabled) {
    keyCamera3(e);
    return;
  }
  const c = roomView ? roomCamera : camera;
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', '+', '-', 'Escape'].includes(e.key)) e.preventDefault();
  if (e.key === 'Escape') closeRoom();
  if (e.key === '+') $('zoomin').click();
  if (e.key === '-') $('zoomout').click();
  if (e.key === 'ArrowLeft') c.x += 20;
  if (e.key === 'ArrowRight') c.x -= 20;
  if (e.key === 'ArrowUp') c.y += 20;
  if (e.key === 'ArrowDown') c.y -= 20;
});

export function setScale(wert) {
  return (scale = wert);
}

export {
  DPR,
  H,
  W,
  actorPosition,
  camera,
  canvas,
  ctx,
  draw,
  elevated,
  flame,
  glow,
  lineWorld,
  people,
  point,
  poly,
  rect,
  routePoint,
  scale,
  textAt,
  view,
};
