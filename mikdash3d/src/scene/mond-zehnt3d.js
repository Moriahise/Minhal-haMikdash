// Neumondsbestimmung und Zehntabgaben in 3D
import './bikkurim3d.js'; // legt die Auswertungsreihenfolge fest – muss der erste Import bleiben
import { $ } from '../simulation/tagesablauf.js';
import { DPR, H, W, ctx, view } from '../ui/karte.js';
import { routePoint3 } from './landschaft.js';
import { Mesh3D, STONE3, V3, arch3, camera3Matrices, drawSoftware3, drawWebGL3, ground3, scene3d } from './mesh3d.js';
import { buildWorld3 } from './welt3d.js';
import { fire3, human3 } from './figuren3d.js';
import { BIK_SPECIES, LAND_SITE_BY_ID, country, landCityPosition, landXY } from '../data/orte.js';
import { animal3, cityGround3, farmPlot3, leafTree3, palmTree3, regionalProfile } from './stadt3d.js';
import { landHeight } from './gelaende.js';
import { ritual, ritualKey, ritualPhase, ritualState, titheAmounts } from '../data/riten.js';
import { JUSTICE_SCOPES } from '../data/recht.js';
import { buildLand3, cityHouse3, landTravelPath } from './land3d.js';
import { fruit3 } from './bikkurim3d.js';
import {
  buildFirstborn3,
  buildFirstbornMotion3,
  buildPidyon3,
  buildPidyonMotion3,
  firstbornCameraHome,
} from './erstgeburt3d.js';
import { buildEglah3, buildEglahMotion3, buildRefuge3, buildRefugeMotion3, justiceCameraHome } from './recht3d.js';
import { drawCompass3, drawLabels3, updateCamera3UI } from '../ui/kamera.js';
import { numberDE, updateRitualUI } from '../ui/riten.js';
import { paraCameraHome, renderPara3 } from './para3d.js';

function ritualLabel3(m, id, name, x, y, z) {
  m.label(id, name, x, y, z, 'ritualdetail', id);
}
function moonCrescent3(m, x, y, z, cloud = false) {
  const r = 3.3;
  for (let i = 0; i < 28; i++) {
    const a = -r + (i * r * 2) / 28,
      b = -r + ((i + 1) * r * 2) / 28,
      A = Math.sqrt(Math.max(0, r * r - a * a)),
      B = Math.sqrt(Math.max(0, r * r - b * b));
    m.quad(
      [x, z + a, y + A],
      [x, z + b, y + B],
      [x + 0.04, z + b, y + B * 0.7],
      [x + 0.04, z + a, y + A * 0.7],
      '#f4e6bb',
      4,
    );
  }
  if (cloud)
    for (let i = 0; i < 4; i++)
      m.ellipsoid(x + 0.7, y - 1 + i * 1.1, z - 1 + (i % 2), 0.7, 1.9, 1.4, '#7b8993', 8, 4, 0);
}
function moonCourt3() {
  const m = new Mesh3D();
  m.box(-8, -5, -0.3, 89, 76, 0.3, '#c6bea0', 6);
  m.box(10, 7, 0, 49, 38, 0.22, '#deceae', 2);
  m.box(10, 7, 0.2, 49, 0.65, 7, STONE3);
  m.box(10, 7, 0.2, 0.65, 38, 7, STONE3);
  m.box(58.35, 7, 0.2, 0.65, 38, 2, STONE3);
  for (const yy of [22, 36]) m.box(10, yy, 0.2, 14, 0.5, 3.4, STONE3);
  for (let i = 0; i < 3; i++) {
    const x = 27 + i * 9,
      y = i === 1 ? 15 : 18;
    m.box(x - 1, y - 1, 0.3, 2.1, 2.1, 0.9, '#987d59');
    m.box(x - 1, y - 1, 1.1, 2.1, 0.35, 1.8, '#b19870');
    m.box(x - 1, y + 2, 0.3, 3.1, 1.8, 0.7, '#987956', 0);
  }
  m.box(49, 11, 0.3, 6, 3, 1.2, '#a3875e');
  for (let i = 0; i < 4; i++) m.cylinder(50 + i, 12, 1.5, 0.13, 0.75, '#e1cda9', 8);
  m.box(8, 50, 0.15, 27, 4, 1.1, '#987855');
  for (let i = 0; i < 7; i++) m.cylinder(10 + i * 3.5, 51, 1.3, 0.4, 0.15, '#d9bd83', 10, 0.4);
  leafTree3(m, 67, 25, 0, 5, 1.2);
  leafTree3(m, 4, 53, 0, 8, 1.25);
  arch3(m, 42, 45, 0, 10, 2, 6, STONE3, 'x', true);
  ritualLabel3(m, 'court', 'Beit Din · drei Richter', 36, 16, 6);
  ritualLabel3(m, 'waiting', 'Beit Ya’azek · Empfang & Warten', 22, 49, 4);
  ritualLabel3(m, 'questions', 'Getrennte Zeugenbefragung', 34, 31, 5);
  return m;
}
function buildMoon3(stage) {
  const r = ritual.moon;
  if (stage === 3) {
    const m = buildLand3(true);
    return m;
  }
  if (stage === 9 && r.signal === 'fires') {
    const m = new Mesh3D();
    m.box(-9, -3, -0.3, 99, 64, 0.3, '#8f9b73', 6);
    const names = ['Har HaMischcha · Ölberg', 'Sartava', 'Gripina', 'Chavran', 'Beit Baltin'];
    for (let i = 0; i < 5; i++) {
      const x = i * 18,
        y = 16 + (i % 2) * 9;
      m.ellipsoid(x, y, 2, 7, 9, 6 + (i % 2), '#8f9a70', 9, 4);
      m.box(x - 0.5, y - 0.5, 7 + (i % 2), 1, 1, 0.6, STONE3);
      ritualLabel3(m, 'signal' + i, names[i], x, y, 12 + (i % 2));
    }
    ritualLabel3(m, 'signalnote', 'Frühere Signalkette · Lage schematisch', 34, 44, 3);
    return m.finish();
  }
  if (stage >= 4 && stage <= 8) return moonCourt3().finish();
  if (stage === 9) {
    const m = buildLand3(true);
    return m;
  }
  const m = new Mesh3D();
  m.box(-32, -15, -0.3, 110, 90, 0.3, '#b2b28b', 6);
  for (let i = 0; i < 4; i++) {
    const x = -18 + i * 19;
    m.ellipsoid(x, 5, 0, 10, 8, 2 + (i % 2), '#929d77', 8, 4);
  }
  m.box(17, 18, 0, 34, 23, 0.25, '#d7c6a3', 2);
  m.box(17, 18, 0.25, 34, 0.55, 3.7, STONE3);
  for (let i = 0; i < 3; i++) m.box(20 + i * 9, 21, 0.3, 6, 3, 1.1, '#a68b62');
  leafTree3(m, 54, 17, 0, 4, 1.1);
  leafTree3(m, 58, 39, 0, 5, 1.1);
  moonCrescent3(m, -13, 8, 23, r.case === 'clouds' && stage === 1);
  ritualLabel3(m, 'west', 'Westen · junge Sichel am Abend', -13, 8, 28);
  ritualLabel3(m, 'calculation', 'Rechnung & erwartbare Mondlage', 34, 23, 5);
  if (stage === 0) {
    m.ellipsoid(29, 28, 2.6, 1, 1, 1, '#7aafb6', 16, 8);
    m.ellipsoid(39, 28, 2.6, 0.65, 0.65, 0.65, '#c8c2ac', 12, 6);
    m.ellipsoid(47, 28, 3, 1.7, 1.7, 1.7, '#d4b471', 16, 8, 4);
    m.ribbon(
      [
        [29, 28, 2.4],
        [47, 28, 2.4],
      ],
      0.08,
      '#dfc592',
      4,
    );
  }
  return m.finish();
}
function movingRitualPerson3(m, id, role, a, b, u, time, size = 1, carry = false) {
  u = Math.max(0, Math.min(1, u));
  const p = a.map((v, i) => v + (b[i] - v) * u);
  human3(
    m,
    { id, role },
    p[0],
    p[1],
    p[2],
    { moving: true, working: false, carry, step: { prop: 'basket' } },
    size,
    time,
  );
  return p;
}
function buildMoonMotion3(stage, u) {
  const m = new Mesh3D(),
    r = ritual.moon,
    t = r.clock,
    valid = r.case === 'valid';
  if (stage === 3 || (stage === 9 && r.signal === 'messengers')) {
    if (stage === 3 && r.case === 'clouds') return m.finish();
    const c = LAND_SITE_BY_ID.get('hebron'),
      path = landTravelPath(c).map((p) => [...p, landHeight(...p) + 0.8]);
    for (let i = 0; i < (stage === 3 ? 2 : 3); i++) {
      const p = routePoint3(
        stage === 9 ? [...path].reverse() : path,
        stage === 3 ? 0.1 + u * 0.78 : (u * 0.75 + i * 0.08) % 1,
      );
      human3(
        m,
        { id: 1900 + i, role: stage === 3 ? 'visitor' : 'scribe' },
        p[0] + i * 0.9,
        p[1],
        p[2],
        { moving: r.running },
        1.1,
        t,
      );
    }
    return m.finish();
  }
  if (stage === 9 && r.signal === 'fires') {
    for (let i = 0; i < 5; i++) {
      const x = i * 18,
        y = 16 + (i % 2) * 9;
      human3(
        m,
        { id: 1970 + i, role: 'worker' },
        x + 1.5,
        y,
        7 + (i % 2),
        { moving: false, working: valid && u > (i + 0.3) / 5 },
        0.8,
        t,
      );
      if (valid && u > (i + 0.3) / 5) fire3(m, x, y, 7.6 + (i % 2), t, 1.8);
    }
    return m.finish();
  }
  if (stage <= 2) {
    if (stage === 2 && r.case === 'clouds') return m.finish();
    for (let i = 0; i < (stage === 0 ? 3 : 2); i++) {
      const x = stage === 0 ? 23 + i * 9 : 28 + i * 5,
        y = stage === 0 ? 24 : 39;
      human3(
        m,
        { id: 1910 + i, role: stage === 0 ? 'judge' : 'visitor' },
        x,
        y,
        0.3,
        { moving: false, working: stage === 0 },
        1,
        t,
        stage === 0,
      );
      if (stage === 1) m.beam([x, 0.3 + 1.8, y], [x - 1.2, 2.5, y - 0.3], 0.12, '#cba985', 6);
    }
    return m.finish();
  }
  for (let i = 0; i < 3; i++)
    human3(
      m,
      { id: 1920 + i, role: 'judge' },
      27 + i * 9,
      i === 1 ? 16 : 19,
      1.2,
      { moving: false, working: stage >= 5 },
      1,
      t,
      true,
    );
  human3(m, { id: 1930, role: 'scribe' }, 51, 13, 0.3, { moving: false, working: true }, 0.9, t, true);
  if (stage === 4) {
    for (let i = 0; i < 8; i++)
      human3(m, { id: 1940 + i, role: 'visitor' }, 12 + i * 3.4, 54, 0.2, { moving: false }, 0.9, t, true);
    if (r.case !== 'clouds') {
      movingRitualPerson3(m, 1910, 'visitor', [48, 44, 0.3], [38, 37, 0.3], u, t);
      movingRitualPerson3(m, 1911, 'visitor', [53, 48, 0.3], [46, 40, 0.3], u, t);
    }
  }
  if ((stage === 5 || stage === 6) && r.case !== 'clouds') {
    const first = stage === 5;
    movingRitualPerson3(m, first ? 1910 : 1911, 'visitor', [46, 42, 0.3], [35, 30, 0.3], Math.min(1, u * 2), t);
    human3(
      m,
      { id: first ? 1911 : 1910, role: 'visitor' },
      first ? 21 : 16,
      first ? 40 : 51,
      0.3,
      { moving: false },
      0.95,
      t,
      true,
    );
  }
  if (stage >= 7) {
    for (let i = 0; i < 7; i++)
      human3(
        m,
        { id: 1940 + i, role: 'visitor' },
        22 + i * 4,
        37,
        0.3,
        { moving: false, working: stage === 8 && valid },
        0.9,
        t,
      );
    if (stage === 8)
      ritualLabel3(
        m,
        'declaration',
        valid ? (u < 0.45 ? 'מקודש · Mekuddasch' : 'מקודש מקודש') : 'Rosh Chodesh · nach vollem Monat',
        36,
        31,
        7,
      );
  }
  return m.finish();
}
function titheHeap3(m, x, y, z, amount, color, label) {
  if (amount > 0.01) {
    const k = Math.cbrt(amount) / 2.7;
    m.ellipsoid(x, y, z + 0.28 * k, k, k * 0.8, k * 0.55, color, 12, 5);
    for (let i = 0; i < 4; i++)
      m.ellipsoid(
        x + Math.sin(i * 2) * k * 0.7,
        y + Math.cos(i * 2) * k * 0.7,
        z + 0.45,
        0.45,
        0.35,
        0.6,
        '#bd9363',
        7,
        4,
      );
  }
  if (label) ritualLabel3(m, label.id, label.name, x, y, z + 4.8);
}
function titheDistribution3(stage) {
  const m = new Mesh3D(),
    a = titheAmounts(),
    r = ritual.tithes;
  m.box(-7, -8, -0.3, 100, 81, 0.3, '#bab087', 6);
  m.box(3, 10, 0, 82, 54, 0.2, '#dbc6a3', 2);
  for (const [x, y, w, d, c] of [
    [5, 12, 15, 18, '#bdb698'],
    [27, 12, 15, 18, '#97b3b6'],
    [51, 12, 23, 20, '#c8b485'],
    [56, 39, 24, 18, a.kind === 'ani' ? '#96b299' : '#d7bb78'],
  ]) {
    m.box(x, y, 0.2, w, d, 0.15, c, 2);
    m.box(x - 1, y - 1, 0.15, w + 2, 0.4, 0.5, STONE3);
  }
  cityHouse3(m, 4, -5, 16, 10, 5);
  cityHouse3(m, 62, -5, 18, 10, 5);
  leafTree3(m, -1, 35, 0, 2, 1);
  leafTree3(m, 87, 18, 0, 4, 1.3);
  m.box(34, 44, 0.25, 12, 5, 1.1, '#a38658');
  ritualLabel3(m, 'teruma', 'Kohen · Teruma', 12, 15, 7);
  ritualLabel3(m, 'levi', 'Levi · erster Zehnt', 34, 15, 7);
  ritualLabel3(m, 'owner', 'Besitzer · verbleibender Ertrag', 62, 15, 7);
  ritualLabel3(m, 'second', a.kind === 'ani' ? 'Bedürftige · Ma’aser Ani' : 'Jerusalem · Ma’aser Scheni', 68, 45, 8);
  if (stage === 6 && r.redeem && a.kind === 'sheni')
    ritualLabel3(m, 'redemption', 'Auslösung auf Geld · außerhalb Jerusalems', 40, 48, 5);
  return m.finish();
}
function titheFarm3() {
  const m = new Mesh3D(),
    c = LAND_SITE_BY_ID.get(ritual.tithes.origin);
  for (let x = -48; x < 80; x += 6)
    for (let y = -12; y < 78; y += 6)
      m.quad(
        [x, cityGround3(x, y, c) - 0.05, y],
        [x, cityGround3(x, y + 6, c) - 0.05, y + 6],
        [x + 6, cityGround3(x + 6, y + 6, c) - 0.05, y + 6],
        [x + 6, cityGround3(x + 6, y, c) - 0.05, y],
        regionalProfile(c).soil,
        6,
      );
  farmPlot3(m, -39, 12, 26, 23, 'wheat', c);
  farmPlot3(m, -39, 41, 26, 20, 'barley', c);
  farmPlot3(m, 50, 32, 23, 21, 'orchard', c);
  cityHouse3(m, 50, 4, 14, 12, 4.8);
  m.cylinder(21, 25, 0.1, 9, 0.2, '#dbc8a0', 24);
  m.box(28, 39, 0.2, 13, 6, 1, '#aa885a');
  palmTree3(m, 43, 56, cityGround3(43, 56, c), 0.9);
  ritualLabel3(m, 'farm', 'Ernte · Weizen, Gerste und Früchte', -25, 30, 6);
  ritualLabel3(m, 'tevel', 'Dreschplatz · Aufbereitung', 21, 25, 5);
  return m.finish();
}
function animalPen3() {
  const m = titheFarm3();
  return m;
}
function buildTithe3(stage) {
  const r = ritual.tithes,
    a = titheAmounts();
  if (stage === 7 && (r.kind === 'animals' || (r.year !== 7 && a.kind === 'sheni'))) return buildLand3(true);
  if (((stage === 8 || stage === 9) && r.kind === 'animals') || (stage === 8 && a.kind === 'sheni' && r.year !== 7)) {
    const m = buildWorld3();
    const extra = new Mesh3D();
    if (stage === 8 && r.kind === 'animals')
      ritualLabel3(extra, 'animalaltar', 'Ma’aser Behema · symbolische Darbringung', 55, 39, 23);
    else {
      const z = ground3(-18, 75);
      extra.box(-25, 68, z, 17, 17, 0.3, '#d3c098', 2);
      extra.box(-22, 74, z + 0.3, 11, 4, 1.1, '#a8885e');
      for (let i = 0; i < 6; i++) extra.cylinder(-21 + i * 1.6, 76, z + 1.45, 0.42, 0.12, '#dcc899', 12, 0.42);
      ritualLabel3(extra, 'meal', 'Jerusalem · Verzehr durch die Besitzer', -18, 76, z + 7);
    }
    const merged = new Mesh3D();
    merged.append(m);
    merged.append(extra.finish());
    merged.labels = [...m.labels.filter((l) => ['heichal', 'outerCouncil'].includes(l.id)), ...extra.labels];
    return merged.finish();
  }
  if (r.kind === 'animals') {
    const m = new Mesh3D();
    m.box(-10, -8, -0.3, 85, 72, 0.3, '#b8b586', 6);
    for (const [x, y, w, d] of [
      [8, 8, 33, 0.5],
      [8, 8, 0.5, 31],
      [8, 38.5, 33, 0.5],
      [40.5, 8, 0.5, 13.1],
      [40.5, 22.6, 0.5, 16.4],
    ])
      m.box(x, y, 0, w, d, 1.4, '#a99163');
    m.box(40.3, 20.8, 0, 0.6, 0.45, 3.5, STONE3);
    m.box(40.3, 22.6, 0, 0.6, 0.45, 3.5, STONE3);
    m.box(40.3, 20.8, 3.4, 0.6, 2.25, 0.35, STONE3);
    m.box(47, 33, 0.1, 10, 5, 0.4, '#b79765');
    leafTree3(m, 3, 29, 0, 5, 1.25);
    leafTree3(m, 64, 41, 0, 2, 1.2);
    ritualLabel3(m, 'pen', 'Pferch · ein Jahrgang', 22, 11, 4);
    ritualLabel3(m, 'staff', 'Einzeldurchgang · Zählung unter dem Stab', 41, 22, 6);
    ritualLabel3(m, 'mothers', 'Mütter außerhalb des Pferchs', 57, 18, 4);
    return m.finish();
  }
  if (stage <= 1 || r.year === 7) return titheFarm3();
  return titheDistribution3(stage);
}
function buildTitheMotion3(stage, u) {
  const m = new Mesh3D(),
    r = ritual.tithes,
    a = titheAmounts(),
    t = r.clock;
  if (stage === 7 && (r.kind === 'animals' || (r.year !== 7 && a.kind === 'sheni'))) {
    const path = landTravelPath(LAND_SITE_BY_ID.get(r.origin)).map((p) => [...p, landHeight(...p) + 0.7]),
      p = routePoint3(path, 0.05 + u * 0.85);
    for (let i = 0; i < 4; i++)
      human3(
        m,
        { id: 2040 + i, role: 'visitor' },
        p[0] + i * 0.8,
        p[1] + i * 0.5,
        p[2],
        {
          moving: r.running,
          carry: r.kind !== 'animals' && !r.redeem,
          step: { prop: 'basket' },
        },
        1.05,
        t,
      );
    if (r.kind === 'animals')
      for (let i = 0; i < 2; i++) animal3(m, r.animal, p[0] + i * 2, p[1] - 2, p[2], t, 0.8, true);
    return m.finish();
  }
  if (stage === 8 && r.kind === 'animals') {
    human3(m, { id: 2090, role: 'priest' }, 58, 39, 13.3, { moving: false, working: true }, 1, t);
    animal3(m, r.animal, 59, 40, 13.3, t, 0.95, true);
    fire3(m, 53, 30, 20.3, t, 1.2);
    return m.finish();
  }
  if ((stage === 8 && a.kind === 'sheni' && r.year !== 7) || (stage === 9 && r.kind === 'animals')) {
    const z = ground3(-18, 75) + 0.3;
    for (let i = 0; i < 5; i++)
      human3(
        m,
        { id: 2080 + i, role: 'visitor' },
        -22 + i * 2.2,
        73,
        z,
        { moving: false, working: true },
        0.95,
        t,
        true,
      );
    if (r.kind === 'produce' && r.redeem) {
      human3(m, { id: 2089, role: 'worker' }, -11, 81, z, { moving: false, working: true }, 0.9, t);
      for (let i = 0; i < 5; i++) m.cylinder(-12 + i * 0.4, 77, z + 1.5, 0.18, 0.09, '#d9bd72', 10, 0.18, 5);
      ritualLabel3(m, 'purchase', 'Auslösungsgeld → Nahrung → Verzehr', -17, 79, z + 5);
    }
    for (let i = 0; i < 5; i++) fruit3(m, BIK_SPECIES[(i % 5) + 2], -21 + i * 1.5, 75.8, z + 1.4, 0.7);
    return m.finish();
  }
  if (r.kind === 'animals') {
    let count =
      stage < 4
        ? 0
        : stage === 4
          ? Math.min(9, Math.floor(u * 10))
          : stage === 5
            ? 10
            : Math.min(20, 10 + Math.floor(u * 11));
    for (let i = 0; i < 20; i++) {
      const passed = i < count,
        active = count < 20 && i === count && (stage === 4 || stage === 6),
        markedAtGate = stage === 5 && i === 9,
        progress = (u * (stage === 4 ? 10 : 11)) % 1,
        x = markedAtGate ? 42 : active ? 36 + progress * 9 : passed ? 47 + (i % 5) * 3 : 13 + (i % 5) * 4.8,
        y = markedAtGate || active ? 21.9 : passed ? 15 + Math.floor(i / 5) * 5 : 13 + Math.floor(i / 5) * 5;
      animal3(m, r.animal, x, y, 0, r.running ? t + i : 0, 0.78, passed && (i === 9 || i === 19));
    }
    for (let i = 0; i < 4; i++) animal3(m, r.animal, 53 + (i % 2) * 4, 9 + Math.floor(i / 2) * 5, 0, t, 1.05);
    human3(m, { id: 2060, role: 'worker' }, 43.5, 25, 0, { moving: false, working: stage >= 4 }, 1, t);
    m.beam([43.5, 1.6, 25], [40.6, 2.8, 21.9], 0.075, '#967548', 6);
    ritualLabel3(m, 'animalcount', stage === 5 ? '10 · הרי זה מעשר' : count + ' Tiere gezählt', 42, 29, 5);
    return m.finish();
  }
  if (stage <= 1 || r.year === 7) {
    for (let i = 0; i < 4; i++)
      human3(
        m,
        { id: 2010 + i, role: r.year === 7 ? 'visitor' : 'worker' },
        stage === 0 ? -29 + i * 4 : 14 + i * 4,
        stage === 0 ? 30 : 24,
        stage === 0 ? cityGround3(-29 + i * 4, 30, LAND_SITE_BY_ID.get(r.origin)) : 0.3,
        { moving: r.running, working: stage <= 1 },
        0.95,
        t,
      );
    if (stage === 1)
      titheHeap3(m, 20, 28, 0.4, a.gross, '#d9ba73', {
        id: 'gross',
        name: a.gross + ' Ernte-Einheiten · Tevel',
      });
    return m.finish();
  }
  const remaining =
    stage < 2
      ? a.gross
      : stage === 2
        ? a.gross - a.teruma * u
        : stage === 3
          ? a.gross - a.teruma - a.first * u
          : stage < 5
            ? a.gross - a.teruma - a.first
            : stage === 5
              ? a.gross - a.teruma - a.first - a.second * u
              : a.owner;
  titheHeap3(m, 63, 24, 0.4, remaining, '#d1ad6c');
  if (stage >= 2)
    titheHeap3(m, 12, 23, 0.4, a.teruma * (stage === 2 ? u : 1), '#dacaa5', {
      id: 'terumacount',
      name: 'Teruma ' + numberDE(a.teruma),
    });
  if (stage >= 3)
    titheHeap3(m, 34, 23, 0.4, stage === 3 ? a.first * u : stage === 4 ? a.first - a.terumat * u : a.levi, '#9cb6ba', {
      id: 'levicount',
      name: 'Levi ' + numberDE(stage === 3 ? a.first * u : stage === 4 ? a.first - a.terumat * u : a.levi),
    });
  if (stage >= 4)
    titheHeap3(m, 17, 26, 0.4, a.terumat * (stage === 4 ? u : 1), '#e1d3b6', {
      id: 'terumatcount',
      name: 'Terumat Ma’aser ' + numberDE(a.terumat),
    });
  if (stage >= 5)
    titheHeap3(m, 68, 47, 0.4, a.second * (stage === 5 ? u : 1), a.kind === 'ani' ? '#9cb5a0' : '#d6b36e', {
      id: 'secondcount',
      name: (a.kind === 'ani' ? 'Ani ' : 'Scheni ') + numberDE(a.second),
    });
  human3(m, { id: 2020, role: 'priest' }, 11, 16, 0.35, { moving: false }, 1, t);
  human3(m, { id: 2021, role: 'levi' }, 33, 16, 0.35, { moving: false }, 1, t);
  human3(m, { id: 2022, role: 'worker' }, 58, 21, 0.35, { moving: false, working: true }, 1, t);
  if (stage >= 2 && stage <= 5) {
    const targets = {
      2: [12, 27, 0.4],
      3: [34, 27, 0.4],
      4: [17, 28, 0.4],
      5: [68, 45, 0.4],
    };
    movingRitualPerson3(
      m,
      2025,
      stage === 4 ? 'levi' : 'worker',
      stage === 4 ? [34, 27, 0.4] : [60, 31, 0.4],
      targets[stage],
      (u * 2) % 1,
      t,
      1,
      true,
    );
  }
  if (stage === 6 && r.redeem && a.kind === 'sheni') {
    for (let i = 0; i < 12; i++)
      m.cylinder(36 + (i % 6) * 0.7, 46 + Math.floor(i / 6) * 0.8, 1.42, 0.28, 0.12, '#d3bc75', 12, 0.28, 5);
    human3(m, { id: 2030, role: 'visitor' }, 39, 49, 0.4, { moving: false, working: true }, 1, t);
    ritualLabel3(m, 'money', 'Geldwert ' + numberDE(a.redemption) + ' · einschließlich Zusatz', 40, 47, 5);
  }
  if (stage >= 6 && a.kind === 'ani') {
    for (let i = 0; i < 4; i++)
      human3(m, { id: 2034 + i, role: 'visitor' }, 62 + i * 3, 55, 0.4, { moving: false }, 0.95, t);
    if (stage === 8) movingRitualPerson3(m, 2027, 'worker', [68, 47, 0.4], [68, 54, 0.4], u, t, 1, true);
  }
  if (stage === 9) human3(m, { id: 2095, role: 'scribe' }, 39, 49, 0.4, { moving: false, working: true }, 1, t, true);
  return m.finish();
}
function ritualCameraHome() {
  if (country.scope === 'para') {
    paraCameraHome();
    return;
  }
  if (JUSTICE_SCOPES.includes(country.scope)) {
    justiceCameraHome(ritualPhase().stage);
    return;
  }
  if (['firstborn', 'pidyon'].includes(country.scope)) {
    firstbornCameraHome(ritualPhase().stage);
    return;
  }
  const r = ritualState(),
    p = ritualPhase();
  let target = [35, 5, 29],
    distance = 86;
  if (country.scope === 'moon') {
    if (p.stage <= 2) {
      target = [21, 9, 23];
      distance = 115;
    }
    if (p.stage === 4) {
      target = [28, 3, 48];
      distance = 67;
    }
    if (p.stage === 5 || p.stage === 6) {
      target = [34, 3, 25];
      distance = 63;
    }
    if (p.stage === 7 || p.stage === 8) {
      target = [35, 4, 26];
      distance = 70;
    }
    if (p.stage === 3 || (p.stage === 9 && r.signal === 'messengers')) {
      const a = landCityPosition(LAND_SITE_BY_ID.get('hebron')),
        j = landXY(31.78, 35.235);
      target = [(a[0] + j[0]) / 2, 17, (a[1] + j[1]) / 2];
      distance = 165;
    }
    if (p.stage === 9 && r.signal === 'fires') {
      target = [36, 9, 25];
      distance = 127;
    }
  } else {
    target = [38, 4, 31];
    distance = r.kind === 'animals' ? 85 : 108;
    if (r.kind === 'animals' && p.stage >= 4 && p.stage <= 6) {
      target = [42, 3, 22];
      distance = 57;
    }
    if (r.kind === 'produce' && p.stage === 4) {
      target = [28, 3, 25];
      distance = 70;
    }
    if (p.stage <= 1 || (r.kind !== 'animals' && r.year === 7)) {
      target = [15, 4, 29];
      distance = 175;
    }
    if (p.stage === 7 && (r.kind === 'animals' || (r.year !== 7 && titheAmounts().kind === 'sheni'))) {
      const a = landCityPosition(LAND_SITE_BY_ID.get(r.origin)),
        j = landXY(31.78, 35.235);
      target = [(a[0] + j[0]) / 2, 20, (a[1] + j[1]) / 2];
      distance = Math.max(140, Math.hypot(a[0] - j[0], a[1] - j[1]) * 2.1);
    }
    if (p.stage === 8 && r.kind === 'animals') {
      target = [54, 16, 35];
      distance = 90;
    }
    if (
      (p.stage === 8 && r.kind === 'produce' && titheAmounts().kind === 'sheni' && r.year !== 7) ||
      (p.stage === 9 && r.kind === 'animals')
    ) {
      target = [-17, ground3(-18, 75) + 4, 75];
      distance = 88;
    }
  }
  Object.assign(r.camera, {
    target,
    distance,
    pitch: 0.65,
    lastPitch: 0.65,
    bird: false,
  });
  scene3d.key = '';
  if (globalThis.scene3dReady) updateCamera3UI();
}
function renderRitual3(dt) {
  if (country.scope === 'para') {
    renderPara3(dt);
    return;
  }
  const r = ritualState();
  if (r.running && !$('modal').open) r.clock += dt * r.speed;
  const p = ritualPhase();
  if (p.stage !== r.lastStage) {
    if (r.follow) ritualCameraHome();
    scene3d.key = '';
    r.lastStage = p.stage;
    updateRitualUI();
  }
  scene3d.time = r.clock;
  const c = r.camera;
  if (c.orbit && !scene3d.drag && !$('modal').open) c.yaw += dt * 0.13;
  camera3Matrices();
  const key = ritualKey();
  if (scene3d.key !== key) {
    scene3d.mesh =
      country.scope === 'refuge'
        ? buildRefuge3(p.stage)
        : country.scope === 'eglah'
          ? buildEglah3(p.stage)
          : country.scope === 'moon'
            ? buildMoon3(p.stage)
            : country.scope === 'firstborn'
              ? buildFirstborn3(p.stage)
              : country.scope === 'pidyon'
                ? buildPidyon3(p.stage)
                : buildTithe3(p.stage);
    scene3d.key = key;
    scene3d.upload = true;
  }
  scene3d.dynamic =
    country.scope === 'refuge'
      ? buildRefugeMotion3(p.stage, p.u)
      : country.scope === 'eglah'
        ? buildEglahMotion3(p.stage, p.u)
        : country.scope === 'moon'
          ? buildMoonMotion3(p.stage, p.u)
          : country.scope === 'firstborn'
            ? buildFirstbornMotion3(p.stage, p.u)
            : country.scope === 'pidyon'
              ? buildPidyonMotion3(p.stage, p.u)
              : buildTitheMotion3(p.stage, p.u);
  const night = country.scope === 'moon' && ([1, 2].includes(p.stage) || (p.stage === 9 && r.signal === 'fires'));
  scene3d.day = night ? 0.45 : 1;
  scene3d.light = V3.norm([-0.55, 0.82, 0.35]);
  scene3d.sky = night ? [0.1, 0.17, 0.25] : [0.69, 0.8, 0.84];
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.clearRect(0, 0, W, H);
  $('world3d').hidden = scene3d.backend !== 'webgl';
  if (scene3d.backend === 'webgl') drawWebGL3();
  else drawSoftware3();
  drawLabels3();
  drawCompass3();
  ctx.textAlign = 'left';
  ctx.font = '11px Segoe UI,Arial';
  ctx.fillStyle = night ? '#eee0b7' : '#273f37';
  if (view.randtexte) {
    ctx.fillText(
      country.scope === 'moon'
        ? 'KIDDUSCH HACHODESCH · ' + (p.stage + 1) + '/10'
        : (country.scope === 'refuge'
            ? 'IR MIKLAT'
            : country.scope === 'eglah'
              ? 'EGLAH ARUFAH'
              : country.scope === 'firstborn'
                ? 'BECHOR & PETER CHAMOR'
                : country.scope === 'pidyon'
                  ? 'PIDJON HABEN'
                  : 'TERUMOT & MA’ASROT') +
            ' · ' +
            (p.stage + 1) +
            '/10',
      18,
      52,
    );
    ctx.fillText('Historischer Lehrfall · eigener Ablauf · Geometrie und Reisezeiten schematisch', 18, H - 44);
  }
  updateRitualUI();
}

export { movingRitualPerson3, renderRitual3, ritualCameraHome, ritualLabel3 };
