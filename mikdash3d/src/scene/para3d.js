// Para Aduma in 3D
import '../data/para.js'; // legt die Auswertungsreihenfolge fest – muss der erste Import bleiben
import { tier3 } from './agenten.js';
import { $ } from '../simulation/tagesablauf.js';
import { elapsed } from '../simulation/engine.js';
import { DPR, H, W, ctx, view } from '../ui/karte.js';
import { routePoint3 } from './landschaft.js';
import { royalRectOverlap } from './koenigsstadt.js';
import {
  GOLD3,
  Mesh3D,
  V3,
  camera3Matrices,
  drawSoftware3,
  drawWebGL3,
  ground3,
  olive3,
  pool3,
  scene3d,
} from './mesh3d.js';
import { buildWorld3, prismStrip3 } from './welt3d.js';
import { fire3, human3 } from './figuren3d.js';
import { ritual } from '../data/riten.js';
import { drawCompass3, drawLabels3, updateCamera3UI } from '../ui/kamera.js';
import { PARA_STAGES, PARA_TOTAL, paraPhase } from '../data/para.js';
import { updateParaUI } from '../ui/para.js';

const PARA_Y = 36,
  PARA_END = 196;
function paraDeck3(x) {
  return Math.max(13.3 + (x - 100) * 0.34, ground3(x, PARA_Y) + 10.5 * Math.min(1, Math.max(0, (x - 100) / 12)));
}
function paraRoute3() {
  return Array.from({ length: 49 }, (_, i) => {
    const x = 100 + i * 2;
    return [x, PARA_Y, paraDeck3(x)];
  });
}
function paraFloor3() {
  return paraDeck3(PARA_END);
}
function paraReservation3(r) {
  return (
    royalRectOverlap(r, { x: 100, y: 32, w: 97, d: 8 }, 1) || royalRectOverlap(r, { x: 185, y: 22, w: 26, d: 28 }, 2)
  );
}
function paraVault3(m, x1, x2, y, width, base, top, color) {
  const leg = 0.85,
    openingA = x1 + leg,
    openingB = x2 - leg,
    P = (x, z, v) => [x, z, y + v];
  for (const [a, b] of [
    [x1, openingA],
    [openingB, x2],
  ]) {
    const l = base(a),
      r = base(b),
      tl = top(a),
      tr = top(b);
    m.quad(P(a, l, 0), P(b, r, 0), P(b, tr, 0), P(a, tl, 0), color, 1);
    m.quad(P(a, l, width), P(a, tl, width), P(b, tr, width), P(b, r, width), color, 1);
    m.quad(P(a, l, 0), P(a, tl, 0), P(a, tl, width), P(a, l, width), color, 1);
    m.quad(P(b, r, 0), P(b, r, width), P(b, tr, width), P(b, tr, 0), color, 1);
  }
  const inner = (x) => {
    const u = (x - openingA) / (openingB - openingA),
      b = base(x),
      t = top(x);
    return b + Math.max(0.15, t - b - 0.65) * (0.42 + 0.58 * Math.sin(u * Math.PI));
  };
  for (let i = 0; i < 18; i++) {
    const a = openingA + ((openingB - openingA) * i) / 18,
      b = openingA + ((openingB - openingA) * (i + 1)) / 18,
      za = inner(a),
      zb = inner(b),
      ta = top(a),
      tb = top(b);
    m.quad(P(a, za, 0), P(b, zb, 0), P(b, tb, 0), P(a, ta, 0), color, 1);
    m.quad(P(a, za, width), P(a, ta, width), P(b, tb, width), P(b, zb, width), color, 1);
    m.quad(P(a, za, 0), P(a, za, width), P(b, zb, width), P(b, zb, 0), '#a79c87', 1);
    m.quad(P(a, ta, 0), P(b, tb, 0), P(b, tb, width), P(a, ta, width), color, 1);
  }
}
function paraBridge3(m, labels = true) {
  const low = (x) => paraDeck3(x) - 4.4,
    high = (x) => paraDeck3(x) - 0.45,
    base = (x) => Math.min(low(x) - 0.9, ground3(x, PARA_Y) + 0.12);
  for (let x = 106; x < 196; x += 10) paraVault3(m, x, x + 10, 33.7, 4.6, base, low, '#cbbd9f');
  for (let x = 111; x + 10 <= 196; x += 10) paraVault3(m, x, x + 10, 33.7, 4.6, low, high, '#e1cba5');
  for (const [a, b] of [
    [100, 111],
    [191, 196],
  ])
    prismStrip3(m, [a, PARA_Y, high(a)], [b, PARA_Y, high(b)], 4.6, 0.35, '#cfbd9c');
  const route = paraRoute3();
  for (let i = 1; i < route.length; i++) {
    const a = route[i - 1],
      b = route[i];
    prismStrip3(m, a, b, 4.6, 0.45, '#e3d0ac');
    for (const side of [-1, 1])
      m.beam([a[0], a[2] + 1, a[1] + side * 2.12], [b[0], b[2] + 1, b[1] + side * 2.12], 0.1, '#a39372');
    if (i % 3 === 0) for (const side of [-1, 1]) m.cylinder(b[0], b[1] + side * 2.12, b[2], 0.12, 1.05, '#bca786', 6);
  }
  if (labels) {
    m.label('paraBridge', 'Para Aduma · Bögen über Bögen', 137, PARA_Y, paraDeck3(137) + 5, 'para', 2);
    m.label('paraExit', 'Tempelberg · Ausgang nach Mischna', 100, PARA_Y, 20, 'para', 3);
    m.target('paraBridge', [106, 32, -16], [195, 40, 52], 'para', 2);
  }
}
function paraSite3(m, labels = true) {
  const z = paraFloor3();
  paraFloorCut3(m, 185, 22, z - 0.5, 26, 28, 0.5, [186, 23, 10, 9], '#d7c7a8');
  for (let y = 22; y < 50; y += 7)
    paraVault3(
      m,
      185,
      211,
      y,
      2.3,
      (x) => Math.min(z - 2, ground3(x, y)),
      () => z - 0.6,
      '#cbbb9d',
    );
  pool3(m, 187, 24, 8, 7, z + 0.2, 4);
  m.box(185, 22, z, 26, 0.35, 0.6, '#cabb9c');
  m.box(185, 49.6, z, 26, 0.4, 0.6, '#cabb9c');
  if (labels) {
    m.label('paraSite', 'Ölberg · unterhöhlte Ritualstätte', 204, 40, z + 5, 'para', 4);
    m.target('paraSite', [185, 22, z - 5], [211, 50, z + 8], 'para', 4);
  }
}
function paraWorld3(m) {
  paraBridge3(m);
  paraSite3(m);
}
function paraHeifer3(m, x, y, z, time = 0, prone = false, size = 1, charred = false) {
  if (!prone && !charred && tier3(m, 'para', x, y, z, size * 1.25, { gewand: '#a8452a' })) return;
  const q = new Mesh3D(),
    c = charred ? '#51483d' : '#ad5038',
    dark = charred ? '#3e3932' : '#823b2b';
  q.ellipsoid(0, 0, 2.15, 2.3, 0.92, 1.12, c, 12, 7);
  q.ellipsoid(1.7, 0, 2.45, 0.82, 0.62, 0.96, c, 10, 6);
  q.ellipsoid(2.5, 0, 2.8, 0.85, 0.64, 0.63, c, 10, 6);
  q.ellipsoid(3.07, 0, 2.57, 0.45, 0.48, 0.34, dark, 8, 5);
  for (const s of [-1, 1]) {
    q.ellipsoid(2.36, s * 0.76, 2.9, 0.43, 0.28, 0.17, c, 7, 4);
    q.ellipsoid(2.9, s * 0.52, 2.93, 0.095, 0.04, 0.075, '#26241b', 6, 4);
    q.beam([2.2, 3.18, s * 0.45], [2.02, 3.73, s * 0.62], 0.1, '#bd8463');
    for (const xx of [-1.4, 1.2]) {
      const move = prone ? 0 : Math.sin(time * 5 + xx + s) * 0.17;
      q.beam([xx, 1.7, s * 0.55], [xx + move, 0.25, s * 0.64], 0.19, c);
      q.box(xx + move - 0.26, s * 0.64 - 0.22, 0, 0.5, 0.44, 0.28, dark);
    }
  }
  q.beam([-2.15, 2.7, 0], [-2.75, 1.5, 0.18], 0.1, c);
  q.ellipsoid(-2.76, 0.18, 1.38, 0.2, 0.22, 0.37, dark, 6, 4);
  q.finish();
  // Raw geometry: standing heads east; the slaughtered body is rotated so head lies south, face west.
  for (let i = 0; i < q.vertices.length; i += 10) {
    let a = q.vertices[i],
      b = q.vertices[i + 1],
      d = q.vertices[i + 2],
      nx = q.vertices[i + 3],
      nz = q.vertices[i + 4],
      ny = q.vertices[i + 5];
    if (prone) {
      [a, b, d] = [-d, b * 0.52, a];
      [nx, nz, ny] = [-ny, nz, nx];
    }
    if (prone && d > 2.1) {
      a -= Math.max(0, d - 2.1) * 0.6;
      d = 2.1 + (d - 2.1) * 0.45;
    }
    m.data.push(
      x + a * size,
      z + b * size,
      y + d * size,
      nx,
      nz,
      ny,
      q.vertices[i + 6],
      q.vertices[i + 7],
      q.vertices[i + 8],
      q.vertices[i + 9],
    );
  }
}
function paraKing3(m, x, y, z, size = 1) {
  m.cylinder(x, y, z + 0.25, 0.7 * size, 2.9 * size, '#314d63', 12, 0.44 * size);
  m.cylinder(x, y, z + 0.2, 0.72 * size, 0.18 * size, GOLD3, 12);
  m.ellipsoid(x, y, z + 3.7 * size, 0.49 * size, 0.43 * size, 0.58 * size, '#c69b76', 10, 6);
  m.ellipsoid(x, y + 0.29 * size, z + 3.48 * size, 0.38 * size, 0.22 * size, 0.4 * size, '#594232', 9, 5);
  for (const s of [-1, 1])
    m.beam(
      [x + s * 0.5 * size, z + 2.75 * size, y],
      [x + s * 0.84 * size, z + 1.5 * size, y + 0.12 * size],
      0.21 * size,
      '#314d63',
    );
  m.cylinder(x, y, z + 4.02 * size, 0.48 * size, 0.23 * size, GOLD3, 12);
  for (let i = 0; i < 7; i++) {
    const a = (i * Math.PI * 2) / 7;
    m.cylinder(
      x + Math.cos(a) * 0.4 * size,
      y + Math.sin(a) * 0.4 * size,
      z + 4.2 * size,
      0.065 * size,
      0.3 * size,
      GOLD3,
      5,
      0.015 * size,
    );
  }
  m.label('paraKing', 'Mashiach ben David · Symbolfigur', x, y, z + 5.1 * size, 'ritualdetail', 'king');
}
function paraVessel3(m, x, y, z, water = false, ash = false, size = 1) {
  m.cylinder(x, y, z, 0.76 * size, 1.05 * size, '#bfb79f', 14, 0.98 * size);
  m.cylinder(x, y, z + 1.06 * size, 0.87 * size, 0.04 * size, '#4d5149', 14);
  if (water) m.cylinder(x, y, z + 1.115 * size, 0.81 * size, 0.025 * size, '#65aeb3', 14, 0.81 * size, 3);
  if (ash) m.cylinder(x, y, z + 1.115 * size, 0.81 * size, 0.025 * size, '#b6b0a4', 14);
}
function paraSprinklingKohen3(m, x, y, z, v) {
  const white = '#eee7d6',
    skin = '#cba985';
  m.cylinder(x, y, z, 0.64, 2.8, white, 12, 0.39);
  m.ellipsoid(x, y, z + 3.3, 0.39, 0.37, 0.48, skin, 10, 6);
  m.ellipsoid(x - 0.24, y, z + 3.15, 0.23, 0.25, 0.25, '#675342', 8, 4);
  m.cylinder(x, y, z + 3.6, 0.42, 0.22, white, 12, 0.4);
  m.cylinder(x, y, z + 1.7, 0.51, 0.16, white, 12);
  const flick = Math.sin(v * Math.PI),
    left = [x - 0.85, z + 2.4, y + 0.48],
    right = [x - 0.85 - flick * 1.25, z + 2.45 + flick * 0.42, y + 0.48 - flick * 0.75];
  m.beam([x, z + 2.45, y + 0.42], left, 0.17, white);
  m.beam([x, z + 2.45, y - 0.42], right, 0.16, white);
  m.ellipsoid(left[0], left[2], left[1], 0.22, 0.17, 0.09, skin, 8, 4);
  m.ellipsoid(left[0] - 0.03, left[2], left[1] + 0.1, 0.17, 0.13, 0.035, '#993c35', 8, 4);
  m.ellipsoid(right[0], right[2], right[1], 0.12, 0.13, 0.11, skin, 7, 4);
  m.beam(right, [right[0] - 0.32, right[1] + 0.01, right[2]], 0.043, skin, 6);
}
function paraPyre3(m, z, charred = false) {
  const c = charred ? '#514941' : '#8e6a43';
  for (let layer = 0; layer < 5; layer++) {
    const width = 7.4 - layer * 0.62;
    for (let i = 0; i < 5; i++) {
      const t = (i - 2) * (width / 4),
        h = z + 0.25 + layer * 0.57;
      if (layer % 2) m.beam([200 - width / 2, h, 36 + t], [200 + width / 2, h, 36 + t], 0.23, c, 8);
      else m.beam([200 + t, h, 36 - width / 2], [200 + t, h, 36 + width / 2], 0.23, c, 8);
    }
  }
}
function paraFloorCut3(m, x, y, z, w, d, h, hole, color) {
  const [a, b, ww, dd] = hole;
  for (const r of [
    [x, y, w, b - y],
    [x, b, a - x, dd],
    [a + ww, b, x + w - a - ww, dd],
    [x, b + dd, w, y + d - b - dd],
  ])
    if (r[2] > 0 && r[3] > 0) m.box(r[0], r[1], z, r[2], r[3], h, color, 2);
}
function paraLocalFloor3(m, water = false) {
  if (water) {
    paraFloorCut3(m, -3, -3, -0.55, 68, 55, 0.55, [42, 28, 17, 15], '#c8bda0');
    paraFloorCut3(m, -3, -3, -2.5, 68, 55, 1.9, [42, 28, 17, 15], '#b7ad95');
  } else {
    m.box(-3, -3, -0.55, 68, 55, 0.55, '#c8bda0', 2);
    m.box(-3, -3, -2.5, 68, 55, 1.9, '#b7ad95');
  }
  for (let i = 0; i < 8; i++) olive3(m, -5 + i * 10, 52, -0.5, i, 0.9);
}
function buildPara3(stage) {
  const m = new Mesh3D();
  if (stage === 2) {
    for (let x = 88; x < 219; x += 3)
      for (let y = 27; y < 46; y += 3)
        m.quad(
          [x, ground3(x, y), y],
          [x, ground3(x, y + 3), y + 3],
          [x + 3, ground3(x + 3, y + 3), y + 3],
          [x + 3, ground3(x + 3, y), y],
          '#b4b394',
          6,
        );
    paraBridge3(m);
    m.label('paraMount', 'Tempelberg', 98, 36, 19, 'ritualdetail', 'bridge');
    m.label('paraOlives', 'Ölberg', 194, 36, paraDeck3(194) + 5, 'ritualdetail', 'bridge');
    m.label(
      'paraUpper',
      'Obere Stützen über unteren Hohlräumen',
      140,
      32,
      paraDeck3(140) - 1.5,
      'ritualdetail',
      'bridge',
    );
    m.label('paraLower', 'Unteres Gewölbe · Hohlraum über dem Boden', 136, 32, -4, 'ritualdetail', 'bridge');
    return m.finish();
  }
  if ([0, 3].includes(stage)) {
    const world = buildWorld3();
    m.append(world);
    m.labels = world.labels.filter((l) => ['heichal', 'kidron', 'paraBridge', 'paraSite', 'paraExit'].includes(l.id));
    m.targets = world.targets.filter((t) => t.kind === 'para');
    if (stage === 2) {
      m.label(
        'paraUpper',
        'Obere Stützen über unteren Hohlräumen',
        140,
        32,
        paraDeck3(140) - 1.5,
        'ritualdetail',
        'bridge',
      );
      m.label('paraLower', 'Unteres Gewölbe · Hohlraum über dem Boden', 136, 32, -4, 'ritualdetail', 'bridge');
    }
    return m.finish();
  }
  if (stage === 1) {
    paraLocalFloor3(m);
    m.box(11, 10, 0, 27, 21, 0.25, '#dfd1b7', 2);
    m.box(11, 10, 0, 27, 0.6, 7, '#ddd2bc');
    m.box(11, 10, 0, 0.6, 21, 7, '#ddd2bc');
    m.box(37.4, 10, 0, 0.6, 21, 7, '#ddd2bc');
    for (let i = 0; i < 7; i++) m.cylinder(14 + i * 3.2, 15, 0.3, 0.9, 0.35, '#c7b178', 10);
    m.label('paraPrep', 'Beit Even · sieben Tage Vorbereitung', 25, 10, 9, 'ritualdetail', 'prep');
    m.label('paraPrevious', 'Vorhandenes Reinigungswasser früherer Färsen', 28, 26, 3, 'ritualdetail', 'prep');
    paraVessel3(m, 28, 26, 0.25, true);
    return m.finish();
  }
  if (stage <= 11) {
    for (let x = 178; x < 220; x += 3)
      for (let y = 16; y < 58; y += 3)
        m.quad(
          [x, ground3(x, y), y],
          [x, ground3(x, y + 3), y + 3],
          [x + 3, ground3(x + 3, y + 3), y + 3],
          [x + 3, ground3(x + 3, y), y],
          '#adb28e',
          6,
        );
    paraSite3(m, false);
    const z = paraFloor3();
    if (stage >= 5 && stage <= 10) paraPyre3(m, z, stage >= 10);
    m.label('paraPlatform', 'Hohlräume unter der Ritualstätte', 205, 49, z - 2, 'ritualdetail', 'bridge');
    m.label('paraMikveh', 'Tauchbad · Ölberg', 190, 24, z + 4, 'ritualdetail', 'immersion');
    if (stage >= 5 && stage <= 10)
      m.label('paraPyre', 'Holzaufbau · Verbrennung', 200, 36, z + 8, 'ritualdetail', 'wood');
    m.box(205, 25, z, 4, 4, 1, '#c3b496');
    if (stage === 11) {
      ['Chel · Aufbewahrung', 'Ölberg · Verwendung', 'Priesterwachen · Verwendung'].forEach((s, i) => {
        paraVessel3(m, 190 + i * 7, 38, z, false, true, 1.5);
        m.label('paraAsh' + i, s, 190 + i * 7, 38, z + 4, 'ritualdetail', 'ash');
      });
    }
    return m.finish();
  }
  paraLocalFloor3(m, true);
  pool3(m, 43, 29, 15, 13, 0.2, 5);
  m.label('paraWaterMikveh', 'Untertauchen am siebten Tag', 50, 34, 4, 'ritualdetail', 'sprinkle');
  m.ribbon(
    [
      [4, 5, 0.2],
      [6, 10, 0.2],
      [5, 16, 0.2],
      [7, 22, 0.2],
      [5, 29, 0.2],
      [7, 40, 0.2],
    ],
    4,
    '#65aeb3',
    3,
  );
  m.ellipsoid(5, 5, 0.5, 3, 2, 1.5, '#a79f87');
  m.label('paraSpring', 'Lebendiges Wasser · Quell-/Flussschema', 5, 12, 4, 'ritualdetail', 'water');
  m.box(17, 17, 0, 12, 7, 2, '#9f8055', 0);
  m.label(
    'paraKli',
    stage >= 13 ? 'Mei Chatat · Wasser + Asche' : 'Gefäß · Wasser zuerst',
    23,
    20,
    6,
    'ritualdetail',
    'water',
  );
  paraVessel3(m, 25, 21, 2, stage >= 13);
  paraVessel3(m, 19, 20, 2, false, true, 0.7);
  m.label('paraAshStock', 'Aschevorrat · kleine Entnahme', 19, 20, 5, 'ritualdetail', 'ash');
  return m.finish();
}
function buildParaMotion3(stage, u) {
  const m = new Mesh3D(),
    t = ritual.para.clock,
    z = paraFloor3(),
    human = (id, x, y, h, role = 'priest', working = false) =>
      human3(m, { id, role }, x, y, h, { moving: false, working }, 1.35, t);
  if (stage === 0) {
    paraHeifer3(m, 111, 36, paraDeck3(111), t, false, 1.1);
    human(710, 107, 36, paraDeck3(107));
    m.label('paraCow', 'Para Aduma · rote Färse', 111, 36, paraDeck3(111) + 5, 'ritualdetail', 'cow');
    if (ritual.para.king) paraKing3(m, 196, 43, z, 1.25);
  }
  if (stage === 1) {
    human(710, 23, 23, 0.25);
    human(713, 30, 28, 0.25, 'priest', true);
    for (let i = 0; i < 7; i++)
      if (i <= Math.floor(u * 7)) m.cylinder(14 + i * 3.2, 15, 0.7, 0.58, 0.25, '#789b83', 10);
  }
  if (stage === 3) {
    const path = paraRoute3(),
      p = routePoint3(path, 0.035 + u * 0.91);
    paraHeifer3(m, ...p, t, false, 1.1);
    human(710, p[0] + 4, p[1], paraDeck3(Math.min(196, p[0] + 4)));
    human(712, p[0] - 4, p[1], paraDeck3(Math.max(100, p[0] - 4)), 'worker');
    m.label('paraCow', 'Para Aduma', p[0], p[1], p[2] + 5, 'ritualdetail', 'cow');
    if (ritual.para.king) paraKing3(m, 197, 44, z, 1.25);
  }
  if (stage >= 4 && stage <= 11) {
    if (ritual.para.king) paraKing3(m, 205, 44, z, 1.12);
    human(718, 188, 45, z, 'scholar');
    human(719, 191, 45, z, 'scholar');
    m.label('paraKohen', 'Kohen · weiße Dienstkleidung', 205, 35, z + 6, 'ritualdetail', 'garments');
    if (stage === 4) {
      const submerged = u > 0.3 && u < 0.7;
      if (!submerged) human(710, 191, 28, z);
      paraHeifer3(m, 200, 43, z, t);
      human(712, 197, 43, z, 'worker');
    }
    if (stage === 5) {
      paraHeifer3(m, 201, 43, z, t);
      human(710, 206, 35, z);
      human(712, 197, 31, z, 'worker', true);
    }
    if (stage === 6 || stage === 7) {
      paraHeifer3(m, 200, 36, z + 2.7, 0, true);
      if (stage === 7) paraSprinklingKohen3(m, 205, 36, z, (u * 7) % 1);
      else human(710, 205, 36, z, 'priest', true);
    }
    if (stage === 7) {
      const shot = Math.min(6, Math.floor(u * 7)),
        v = (u * 7) % 1;
      for (let i = 0; i < 8; i++) {
        const q = i / 8;
        const x = 204.5 - q * (1.5 + v * 9),
          h = z + 2.8 + Math.sin(q * Math.PI) * v * 0.7;
        m.ellipsoid(x, 36, h, 0.09, 0.07, 0.085, '#9c3832', 6, 4, 4);
      }
      m.label('paraBlood', 'Blut · linke Hand → rechter Finger → Westen', 200, 31, z + 6, 'ritualdetail', 'blood');
    }
    if (stage === 8 || stage === 9) {
      const size = stage === 8 ? Math.max(0.2, u) : 1;
      human(710, 205, 35, z, 'priest', true);
      if (stage === 8) paraHeifer3(m, 200, 36, z + 2.7, 0, true, 1 - u * 0.42, u > 0.6);
      else paraHeifer3(m, 200, 36, z + 2.7, 0, true, 0.58 - u * 0.18, true);
      for (let i = 0; i < 6; i++)
        fire3(m, 198.1 + (i % 3) * 1.9, 34.8 + Math.floor(i / 3) * 2.3, z + 2.7, t + i, size * 3.4);
      for (let i = 0; i < 5; i++)
        m.ellipsoid(
          200 + Math.sin(t + i) * 0.5,
          36,
          z + 7 + i * 1.8,
          1.1 + i * 0.15,
          1.1 + i * 0.15,
          1,
          '#c0bdb3',
          8,
          5,
        );
      if (stage === 9) {
        const p = Math.min(1, Math.max(0, (u - 0.28) / 0.42)),
          xx = 205 - p * 5,
          zz = z + 4.6 + Math.sin(p * Math.PI) * 1.8;
        m.beam([xx, zz, 34.8], [xx + 0.7, zz + 0.5, 35.4], 0.14, '#8e6b3f');
        for (let k = 0; k < 3; k++) {
          m.beam([xx + 0.2, zz, 35 + k * 0.16], [xx + 0.3, zz + 1.4, 35 + k * 0.16], 0.035, '#557b45');
          m.ellipsoid(xx + 0.3, 35 + k * 0.16, zz + 1.25, 0.2, 0.07, 0.23, '#658455', 6, 4);
        }
        m.beam([xx - 0.1, zz + 0.4, 34.7], [xx + 0.9, zz + 0.4, 35.6], 0.12, '#b6383d');
        m.label('paraBundle', 'Zeder · Esow · scharlachrote Wolle', 205, 31, z + 7, 'ritualdetail', 'bundle');
      }
    }
    if (stage === 10) {
      m.ellipsoid(200, 36, z + 3, 0.9 + u * 1.8, 2.5, 0.25, '#b1aba0', 12, 5);
      human(710, 205, 35, z, 'priest', true);
      human(712, 203, 30, z, 'worker', true);
      m.beam([204.3, z + 3.1, 34.7], [203, z + 3 + Math.sin(t * 3) * 0.3, 35.1], 0.12, '#756951');
      for (let i = 0; i < 14; i++)
        m.ellipsoid(
          203.5 + Math.sin(i * 3) * 0.7,
          35.5 + Math.cos(i) * 0.6,
          z + 3.2 + ((t * 0.6 + i * 0.1) % 1) * 0.5,
          0.06,
          0.06,
          0.04,
          '#bdb5a7',
          5,
          3,
        );
      m.box(204, 25, z + 1, 3, 3, 0.12, '#84755d');
      for (let i = 0; i < 7; i++) {
        m.beam([204 + i * 0.5, z + 1.15, 25], [204 + i * 0.5, z + 1.15, 28], 0.025, '#d6c4a1');
        m.beam([204, z + 1.15, 25 + i * 0.5], [207, z + 1.15, 25 + i * 0.5], 0.025, '#d6c4a1');
      }
      paraVessel3(m, 208, 31, z, false, true);
    }
    if (stage === 11) {
      human(710, 198, 31, z);
      for (let i = 0; i < 3; i++) m.cylinder(190 + i * 7, 38, z + 1.58, 1.18, 0.06, '#b8b2a5', 14);
    }
  }
  if (stage >= 12) {
    human(721, 29, 24, 0, 'priest', true);
    if (stage !== 15) human(724, 37, 22, 0, 'visitor');
    if (stage === 12) {
      const p = u < 0.5 ? u * 2 : (1 - u) * 2,
        x = 25 - p * 19,
        y = 21 - p * 3;
      paraVessel3(m, x, y, 2, true, false, 0.75);
    }
    if (stage === 13) {
      const p = Math.min(1, u * 1.6);
      for (let i = 0; i < 18; i++) {
        const f = (p + i * 0.037) % 1;
        m.ellipsoid(19 + f * 6, 20 + f, 4.4 - Math.pow(f, 2) * 1.3, 0.08, 0.08, 0.07, '#b6b0a4', 5, 3);
      }
      m.cylinder(25, 21, 3.16, 0.72, 0.02, '#729fa2', 14, 0.72, 3);
    }
    if (stage === 14) {
      const cycle = u < 0.5 ? u * 2 : (u - 0.5) * 2,
        xx = 29 + Math.max(0, Math.sin(cycle * Math.PI)) * 2.1;
      for (let i = 0; i < 3; i++) {
        const dip = cycle < 0.35,
          leaf = dip
            ? [25, 21 + i * 0.13, 4.3 - Math.sin((cycle / 0.35) * Math.PI) * 1.16]
            : [xx + 1.2, 23 + i * 0.15, 4.2],
          handle = dip ? [26.2, 4.3, 21.3 + i * 0.13] : [xx, 3.2, 23 + i * 0.15];
        m.beam(handle, [leaf[0], leaf[2], leaf[1]], 0.04, '#557b45');
        m.ellipsoid(leaf[0], leaf[1], leaf[2], 0.25, 0.1, 0.3, '#678c54', 6, 4);
      }
      if (cycle > 0.45 && cycle < 0.8)
        for (let i = 0; i < 10; i++) {
          const f = i / 10;
          m.ellipsoid(31 + f * 5.5, 23 - f, 3.9 - Math.pow(f, 2) * 1.7, 0.065, 0.065, 0.075, '#66b9c0', 6, 4, 3);
        }
      m.label(
        'paraDay',
        (u < 0.5 ? '3. Tag' : '7. Tag') + ' · Besprengung mit Esow',
        37,
        22,
        7,
        'ritualdetail',
        'sprinkle',
      );
    }
    if (stage === 15) {
      if (u < 0.56) {
        if (!(u > 0.15 && u < 0.44)) human(724, 50, 35, 0, 'visitor');
      } else human(724, 39, 33, 0, 'visitor');
      m.label(
        'paraDay',
        u < 0.56
          ? '7. Tag · Untertauchen'
          : u < 0.94
            ? 'Warten bis Sonnenuntergang'
            : 'Am Abend · Reinigung abgeschlossen',
        48,
        27,
        6,
        'ritualdetail',
        'sprinkle',
      );
    }
  }
  return m.finish();
}
function paraCameraHome() {
  const p = paraPhase(),
    c = ritual.para.camera;
  let target,
    distance,
    yaw = 0.78,
    pitch = 0.65;
  if (p.stage === 0) {
    target = [151, 22, 36];
    distance = 190;
  } else if (p.stage === 2) {
    target = [143, 11, 36];
    distance = 175;
    yaw = Math.PI / 2;
    pitch = 0.32;
  } else if (p.stage === 3) {
    const q = routePoint3(paraRoute3(), 0.035 + p.u * 0.91);
    target = [q[0], q[2] + 2, q[1]];
    distance = 65;
    yaw = 1.72;
    pitch = 0.45;
  } else if (p.stage === 1) {
    target = [25, 3, 23];
    distance = 73;
  } else if (p.stage <= 11) {
    target = [198, paraFloor3() + 3, 36];
    distance = 61;
    yaw = 0.82;
    pitch = 0.68;
  } else if (p.stage <= 13) {
    target = [23, 3, 21];
    distance = 38;
    yaw = 0.9;
    pitch = 0.62;
  } else if (p.stage === 14) {
    target = [31, 3, 22];
    distance = 42;
    yaw = 0.9;
    pitch = 0.58;
  } else {
    target = [48, 2, 34];
    distance = 65;
    yaw = 0.9;
    pitch = 0.65;
  }
  Object.assign(c, {
    target,
    distance,
    yaw,
    pitch,
    lastPitch: pitch,
    bird: false,
    orbit: false,
  });
  updateCamera3UI();
}
function renderPara3(dt) {
  const r = ritual.para;
  if (r.running && !$('modal').open) {
    r.clock += dt * r.speed;
    if (r.clock >= PARA_TOTAL) {
      if (r.loop) {
        r.clock %= PARA_TOTAL;
        r.lastStage = -1;
      } else {
        r.clock = PARA_TOTAL;
        r.running = false;
      }
    }
  }
  const p = paraPhase();
  if (p.stage !== r.lastStage) {
    if (r.follow) paraCameraHome();
    r.lastStage = p.stage;
    scene3d.key = '';
  }
  if (r.follow && p.stage === 3 && !scene3d.drag) {
    const q = routePoint3(paraRoute3(), 0.035 + p.u * 0.91);
    r.camera.target = [q[0], q[2] + 2, q[1]];
  }
  if (r.camera.orbit && !scene3d.drag && !$('modal').open) r.camera.yaw += dt * 0.13;
  scene3d.time = r.clock;
  camera3Matrices();
  const key = 'para|' + p.stage;
  if (scene3d.key !== key) {
    scene3d.mesh = buildPara3(p.stage);
    scene3d.key = key;
    scene3d.upload = true;
  }
  scene3d.dynamic = buildParaMotion3(p.stage, p.u);
  const sunset = p.stage === 15 ? Math.max(0.26, 1 - Math.max(0, p.u - 0.55) * 1.6) : 1;
  scene3d.day = sunset;
  scene3d.sky =
    p.stage === 15 && p.u > 0.55 ? [0.47 - (p.u - 0.55) * 0.6, 0.44 - (p.u - 0.55) * 0.5, 0.45] : [0.69, 0.8, 0.84];
  scene3d.light = V3.norm([-0.6, 0.7, 0.35]);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.clearRect(0, 0, W, H);
  $('world3d').hidden = scene3d.backend !== 'webgl';
  if (scene3d.backend === 'webgl') drawWebGL3();
  else drawSoftware3();
  drawLabels3();
  drawCompass3();
  ctx.textAlign = 'left';
  ctx.font = 'bold 11px Segoe UI,Arial';
  ctx.fillStyle = p.stage === 15 && p.u > 0.7 ? '#f4e7cb' : '#273f37';
  if (view.randtexte) {
    ctx.fillText('PARA ADUMA · ZUKUNFTSSZENE · ' + (p.stage + 1) + ' / ' + PARA_STAGES.length, 18, 52);
    ctx.font = '11px Segoe UI,Arial';
    ctx.fillText('Überlieferter Ablauf · Architektur, Figuren und Zeitablauf schematisch', 18, H - 44);
  }
  if (view.randtexte && p.stage === 7) {
    ctx.font = 'bold 17px Segoe UI,Arial';
    ctx.fillText('Blutsprengung ' + Math.min(7, Math.floor(p.u * 7) + 1) + ' / 7 · zum Heiligtum im Westen', 18, 78);
  }
  if (view.randtexte && p.stage === 14) {
    ctx.font = 'bold 17px Segoe UI,Arial';
    ctx.fillText((p.u < 0.5 ? 'DRITTER TAG' : 'SIEBTER TAG') + ' · Wasserbesprengung', 18, 78);
  }
  updateParaUI();
  if (elapsed - scene3d.lastDraw > 0.3) {
    updateCamera3UI();
    scene3d.lastDraw = elapsed;
  }
}

export { paraCameraHome, paraReservation3, paraWorld3, renderPara3 };
