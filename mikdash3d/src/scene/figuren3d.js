// Schematische 3D-Figuren und Bewegung in Jerusalem
import './welt3d.js'; // legt die Auswertungsreihenfolge fest – muss der erste Import bleiben
import { figur3, gewandJomKippur } from './agenten.js';
import { at, sunlight } from '../simulation/tagesablauf.js';
import { activeIndex, events, plan, sim } from '../simulation/engine.js';
import { sceneTime } from '../simulation/raumarbeit.js';
import { actorPosition, people } from '../ui/karte.js';
import { humanStyle } from './figuren2d.js';
import {
  MUSICIANS,
  PRIEST_WATCHES,
  SINGERS,
  WATCH_POSTS,
  gateStatus,
  templeDisplay,
  watchPosition,
} from './tore-wachen.js';
import { AQUEDUCT_PATH, GIHON_PATH, landscape, routePoint3 } from './landschaft.js';
import { eastConnectionsMotion3 } from './koenigsstadt.js';
import { tribalRoadMotion3 } from './stammesstrasse.js';
import { DREI, Mesh3D, WOOD3, ground3, scene3d } from './mesh3d.js';
import { AQUEDUCT_BASE3, oliveWaterRoute3, pilgrimRoute3, visionRoute3, worldGates3 } from './welt3d.js';
import { instrument3 } from './raum3d.js';
import { royalCityMotion3 } from './palast3d.js';

function buildHuman3Raw(m, a, x, y, z = 0, state = null, size = 1, time = sceneTime(), seated = false) {
  const style = humanStyle(a.role, a.id),
    moving = state ? state.moving : sim.running,
    walk = state?._stride3 ?? (moving ? Math.sin(time * 6 + a.id) * 0.28 * size : 0),
    robe = style.robe,
    bodyZ = z + (seated ? 0.48 : 0),
    height = (seated ? 1.55 : 2.12) * size,
    gesture = state?._gesture3 ?? (state?.working ? Math.sin(time * 4 + a.id) * 0.22 * size : 0);
  m.cylinder(x, y, bodyZ, 0.49 * size, height, robe, 9, 0.29 * size, 0);
  m.ellipsoid(x, y, bodyZ + height + 0.36 * size, 0.29 * size, 0.27 * size, 0.38 * size, style.skin, 8, 5);
  m.ellipsoid(
    x,
    y + 0.025 * size,
    bodyZ + height + 0.57 * size,
    0.3 * size,
    0.28 * size,
    0.15 * size,
    style.hair,
    8,
    3,
  );
  if (a.id % 4 !== 2)
    m.ellipsoid(
      x,
      y + 0.23 * size,
      bodyZ + height + 0.16 * size,
      0.2 * size,
      0.12 * size,
      0.18 * size,
      style.hair,
      7,
      3,
    );
  if (['priest', 'priestguard', 'gadol'].includes(a.role))
    m.cylinder(x, y, bodyZ + height + 0.58 * size, 0.34 * size, 0.18 * size, '#eee3cb', 10, 0.32 * size);
  for (const sign of [-1, 1]) {
    m.beam(
      [x + sign * 0.3 * size, bodyZ + 0.45 * size, y],
      [x + sign * 0.31 * size, z + 0.08 * size, y + sign * walk],
      0.13 * size,
      '#897252',
    );
    m.beam(
      [x + sign * 0.27 * size, bodyZ + height - 0.21 * size, y],
      [x + sign * 0.64 * size, bodyZ + height - 0.77 * size + gesture, y + 0.2 * size],
      0.15 * size,
      robe,
    );
    m.ellipsoid(
      x + sign * 0.64 * size,
      y + 0.2 * size,
      bodyZ + height - 0.78 * size + gesture,
      0.12 * size,
      0.12 * size,
      0.12 * size,
      style.skin,
      5,
      3,
    );
  }
  if (state?.carry) {
    const xx = x + 0.62 * size,
      yy = y + 0.2,
      zz = bodyZ + height - 0.8 * size;
    if (['scroll', 'pen'].includes(state.step.prop))
      m.cylinder(xx, yy, zz, 0.14 * size, 0.65 * size, '#d8c59b', 6, 0.14 * size);
    else if (['jar', 'water', 'oil', 'bucket'].includes(state.step.prop))
      m.ellipsoid(xx, yy, zz, 0.27 * size, 0.27 * size, 0.42 * size, '#b48b5e', 7, 4);
    else m.box(xx - 0.2 * size, yy - 0.2 * size, zz - 0.1 * size, 0.5 * size, 0.5 * size, 0.5 * size, WOOD3, 0);
  }
}
const humanCache3 = new Map();
function human3(m, a, x, y, z = 0, state = null, size = 1, time = sceneTime(), seated = false) {
  if (DREI.renderer && figur3(m, a, x, y, z, state, size, seated)) {
    // Einmalige Bewegung und weicher Wechsel, siehe Figuren.ablauf in three/figuren.js
    const f = m.agenten.at(-1);
    if (a.seit !== undefined) f.seit = a.seit;
    if (a.weich !== undefined) f.weich = a.weich;
    return;
  }
  const style = humanStyle(a.role, a.id),
    moving = state ? state.moving : sim.running,
    walk = moving ? (Math.round(Math.sin(time * 6 + a.id) * 4) / 4) * 0.28 * size : 0,
    gesture = state?.working ? (Math.round(Math.sin(time * 4 + a.id) * 4) / 4) * 0.22 * size : 0,
    beard = a.id % 4 !== 2,
    key = [
      a.role,
      style.robe,
      style.skin,
      style.hair,
      size,
      seated,
      walk,
      gesture,
      beard,
      state?.carry ? state.step.prop : '',
    ].join('|');
  let cached = humanCache3.get(key);
  if (!cached) {
    cached = new Mesh3D();
    buildHuman3Raw(cached, a, 0, 0, 0, { ...state, moving, _stride3: walk, _gesture3: gesture }, size, time, seated);
    cached.finish();
    if (humanCache3.size > 2600) humanCache3.clear();
    humanCache3.set(key, cached);
  }
  m.append(cached, x, z, y);
}
function fire3(m, x, y, z, time, size = 1) {
  if (DREI.renderer)
    return m.fuege('flammen', {
      x,
      y,
      z: z - 0.1 * size,
      breite: size * 1.5,
      hoehe: size * 1.9,
      licht: size,
    });
  for (let i = 0; i < 3; i++) {
    const a = time * 3 + i * 2;
    m.cylinder(
      x + Math.sin(a) * size * 0.13,
      y + Math.cos(a) * size * 0.13,
      z,
      0.22 * size,
      (0.6 + Math.sin(a) * 0.13) * size,
      i === 1 ? '#ffe2a1' : '#dc9d47',
      6,
      0,
      4,
    );
  }
}
function buildWorldMotion3(dt) {
  const m = new Mesh3D(),
    ev = events[activeIndex()],
    sun = sunlight(sim.iso),
    day = sim.h >= sun.rise && sim.h < sun.set,
    t = sim.running ? scene3d.time : scene3d.lastPeopleTime || 0;
  if (sim.running) scene3d.lastPeopleTime = scene3d.time;
  for (const a of people.filter((a) => !['guard', 'levi'].includes(a.role))) {
    if (a.role === 'visitor' && !day) continue;
    if (a.role === 'worker' && (!day || plan.fest.shabbat || plan.fest.yomTov)) continue;
    if (a.role === 'priest' && !day && a.id > 4) continue;
    if (sim.running) a.phase += dt * a.speed;
    const pos = actorPosition(a, ev);
    human3(m, a, ...pos, 13.4, null, 0.85, t);
  }
  for (const post of [...WATCH_POSTS, ...PRIEST_WATCHES]) {
    const pos = watchPosition(post, t);
    const z = 13.3 + post.z;
    human3(m, post.person, ...pos, z, { moving: false }, 0.95, t);
    m.target(
      'watch_' + post.id,
      [pos[0] - 0.75, pos[1] - 0.75, z],
      [pos[0] + 0.75, pos[1] + 0.75, z + 3.1],
      'watch',
      post,
    );
    if (templeDisplay.focus === 'watch') {
      m.cylinder(pos[0], pos[1], z + 0.03, 0.9, 0.08, '#d9bf7d', 12, 0.9, 5);
      m.label(
        'watch_' + post.id,
        post.person.role === 'leviguard' ? 'L · Wache' : 'K · Wache',
        pos[0],
        pos[1],
        z + 3.5,
        'watch',
        post,
      );
    }
  }
  if (day || ev.site === 'women') {
    for (const a of SINGERS) {
      const x = a.at[0] + (ev.site === 'women' ? 14 : 0),
        y = a.at[1] + (ev.site === 'women' ? 2 : 0);
      const z = ev.site === 'women' ? 13.5 : 15;
      human3(m, a, x, y, z, { moving: false, working: ev.type === 'levi' }, 0.95, t);
      m.target('singer_' + a.id, [x - 0.7, y - 0.7, z], [x + 0.7, y + 0.7, z + 3], 'music', a);
      if (templeDisplay.focus === 'music') m.label('singer_' + a.id, '♪ Levi', x, y, z + 3.5, 'music', a);
    }
    for (const a of MUSICIANS) {
      const x = a.at[0] + (ev.site === 'women' ? 13 : 0),
        y = a.at[1] + (ev.site === 'women' ? 2 : 0);
      const z = ev.site === 'women' ? 13.5 : 15;
      human3(m, a, x, y, z, { moving: false, working: true }, 0.95, t);
      instrument3(m, a.instrument, x + 0.6, y + 0.3, z + 1, 0.85);
      m.target('musician_' + a.id, [x - 0.7, y - 0.7, z], [x + 1.5, y + 0.7, z + 3], 'music', a);
      if (templeDisplay.focus === 'music') m.label('musician_' + a.id, '♫ Musiker', x, y, z + 3.5, 'music', a);
    }
  }
  if (day) {
    const pp = pilgrimRoute3();
    for (let i = 0; i < 27; i++) {
      const p = routePoint3(pp, t * 0.012 + i / 27);
      human3(m, { id: 310 + i, role: 'visitor' }, p[0] + ((i % 3) - 1) * 1.3, p[1], p[2], null, 0.85, t);
    }
    for (let i = 0; i < 13; i++) {
      const x = -33 + ((i * 11) % 35),
        y = 55 + ((i * 7) % 34);
      human3(
        m,
        { id: 360 + i, role: i % 3 ? 'visitor' : 'worker' },
        x + Math.sin(t * 0.2 + i),
        y,
        ground3(x, y),
        null,
        0.85,
        t,
      );
    }
  }
  for (const g of worldGates3()) {
    const st = gateStatus(g);
    if (!st.open) {
      const axis = g.axis === 'east' ? 'y' : 'x',
        leg = 1.44;
      for (let i = 0; i < 12; i++) {
        const u = leg + (i * (8 - 2 * leg)) / 12,
          v = u + (8 - 2 * leg) / 24,
          h = 7.5 - 2.56 + Math.sqrt(Math.max(0, 2.56 * 2.56 - (v - 4) * (v - 4)));
        if (axis === 'x')
          m.box(g.x - 4 + u, g.y + 0.22, 13, (8 - 2 * leg) / 12 + 0.025, 0.22, h, i % 2 ? '#b79364' : '#a98758', 0);
        else m.box(g.x + 0.22, g.y - 4 + u, 13, 0.22, (8 - 2 * leg) / 12 + 0.025, h, i % 2 ? '#b79364' : '#a98758', 0);
      }
      for (const h of [15.3, 18.1]) {
        if (axis === 'x') m.box(g.x - 2.6, g.y + 0.47, h, 5.2, 0.08, 0.22, '#c1a270', 5);
        else m.box(g.x + 0.47, g.y - 2.6, h, 0.08, 5.2, 0.22, '#c1a270', 5);
      }
    }
  }
  if (ev.type === 'gadol') {
    const d = at[ev.site] || at.altar;
    human3(
      m,
      {
        id: 99,
        role: gewandJomKippur(events, ev) ? 'priest' : 'gadol',
        weiss: gewandJomKippur(events, ev),
      },
      d[0],
      d[1],
      13.4,
      { moving: false },
      1.05,
      t,
    );
  }
  fire3(m, 53, 29, 20.3, scene3d.time, 1.5);
  fire3(m, 55, 32, 20.3, scene3d.time, 1.6);
  if (landscape.water) {
    for (const [routeIndex, path] of [
      AQUEDUCT_PATH.map((p) => [p[0], p[1], p[2] + AQUEDUCT_BASE3 + 0.15]),
      GIHON_PATH.map((p) => [p[0], p[1], ground3(p[0], p[1]) + 1]),
    ].entries())
      for (let i = 0; i < 18; i++) {
        const p = routePoint3(path, scene3d.time * 0.025 + i / 18);
        m.ellipsoid(p[0], p[1], p[2], 0.22, 0.22, 0.14, routeIndex === 2 ? '#d9bf74' : '#c2e3d5', 5, 3, 4);
      }
  }
  const oliveRoute = oliveWaterRoute3();
  for (let i = 0; i < 16; i++) {
    const p = routePoint3(oliveRoute, t * 0.04 + i / 16);
    m.ellipsoid(p[0], p[1], p[2] + 0.1, 0.16, 0.16, 0.075, '#c9efdf', 5, 3, 4);
  }
  if (landscape.vision && templeDisplay.gateModel === 'ezekiel') {
    const route = visionRoute3();
    for (let i = 0; i < 18; i++) {
      const p = routePoint3(route, scene3d.time * 0.024 + i / 18);
      m.ellipsoid(p[0], p[1], p[2] + 0.12, 0.18, 0.18, 0.1, '#c1cbff', 5, 3, 4);
    }
  }
  royalCityMotion3(m, t);
  eastConnectionsMotion3(m, t);
  tribalRoadMotion3(m, t);
  return m.finish();
}

export { buildWorldMotion3, fire3, human3 };
