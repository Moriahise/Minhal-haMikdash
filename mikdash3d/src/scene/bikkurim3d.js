// Bikkurim-Reise in 3D
import './land3d.js'; // legt die Auswertungsreihenfolge fest – muss der erste Import bleiben
import { tier3 } from './agenten.js';
import { routePoint3 } from './landschaft.js';
import { Mesh3D, arch3, olive3, pool3, scene3d } from './mesh3d.js';
import { buildWorld3 } from './welt3d.js';
import { human3 } from './figuren3d.js';
import { instrument3 } from './raum3d.js';
import { BIK_SPECIES, LAND_SITE_BY_ID, bikkurimEligibility, country } from '../data/orte.js';
import { landHeight } from './gelaende.js';
import { buildLand3, cityHouse3, landRoad, landTravelPath } from './land3d.js';
import { updateCountryUI } from '../ui/land.js';

const BIK_LENGTHS = [12, 18, 18, 22, 16, 25, 16, 16, 30, 14];
const BIK_TOTAL = BIK_LENGTHS.reduce((a, b) => a + b, 0);
function bikPhase() {
  let t = country.bik.clock % BIK_TOTAL;
  for (let i = 0; i < BIK_LENGTHS.length; i++) {
    if (t < BIK_LENGTHS[i]) return { stage: i, u: t / BIK_LENGTHS[i] };
    t -= BIK_LENGTHS[i];
  }
  return { stage: 0, u: 0 };
}
function bikStageStart(n) {
  return BIK_LENGTHS.slice(0, n).reduce((a, b) => a + b, 0);
}
function bikJump(n) {
  country.bik.clock = bikStageStart(Math.max(0, Math.min(9, n))) + 0.01;
  country.bik.lastStage = -1;
  scene3d.key = '';
  updateCountryUI();
}
function fruit3(m, s, x, y, z, k = 1, unripe = false) {
  const col = unripe ? '#8b9f58' : s.color;
  if (s.kind === 'grain') {
    for (let i = 0; i < 7; i++)
      m.ellipsoid(
        x + ((i % 3) - 1) * 0.11 * k,
        y + (Math.floor(i / 3) - 1) * 0.09 * k,
        z + (i % 2) * 0.12 * k,
        0.1 * k,
        0.07 * k,
        0.17 * k,
        col,
        5,
        3,
      );
    return;
  }
  if (s.id === 'grapes') {
    for (let row = 0; row < 4; row++)
      for (let j = 0; j < 4 - row; j++)
        m.ellipsoid(
          x + (j - (3 - row) / 2) * 0.2 * k,
          y + (row % 2) * 0.13 * k,
          z - row * 0.19 * k,
          0.15 * k,
          0.15 * k,
          0.16 * k,
          col,
          7,
          4,
        );
    m.beam([x, z + 0.2 * k, y], [x, z + 0.65 * k, y], 0.045 * k, '#8b8557', 5);
    return;
  }
  const dims =
    s.id === 'olives'
      ? [0.19, 0.16, 0.28]
      : s.id === 'dates'
        ? [0.18, 0.16, 0.36]
        : s.id === 'figs'
          ? [0.39, 0.34, 0.44]
          : [0.45, 0.42, 0.46];
  m.ellipsoid(x, y, z, ...dims.map((v) => v * k), col, 10, 6);
  if (s.id === 'figs') m.cylinder(x, y, z + 0.28 * k, 0.19 * k, 0.36 * k, col, 8, 0.05 * k);
  if (s.id === 'pomegranates') {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * 6.28;
      m.cylinder(x + Math.cos(a) * 0.09 * k, y + Math.sin(a) * 0.09 * k, z + 0.42 * k, 0.06 * k, 0.18 * k, col, 4, 0);
    }
  }
}
function gemi3(m, x, y, z, r = 0.25, progress = 1) {
  z += 0.75;
  const n = 32;
  for (let i = 0; i < Math.floor(n * progress); i++) {
    const a = (i / n) * 6.28,
      b = ((i + 1) / n) * 6.28;
    m.beam(
      [x + Math.cos(a) * r, z, y + Math.sin(a) * r],
      [x + Math.cos(b) * r, z, y + Math.sin(b) * r],
      0.048,
      '#efd59b',
      5,
    );
  }
  if (progress > 0.94) {
    m.beam([x + r, z, y], [x + r + 0.45, z - 0.1, y + 0.04], 0.065, '#efd59b', 5);
    m.beam([x + r, z, y], [x + r + 0.35, z - 0.43, y + 0.08], 0.065, '#efd59b', 5);
  }
}
function basket3(m, x, y, z, s = null, k = 1, cut = false, metal = false) {
  const color = metal ? '#d6bc7c' : '#ac8052';
  m.cylinder(x, y, z, 0.7 * k, 0.14 * k, color, 18, 0.7 * k, metal ? 5 : 0);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * 6.28;
    if (cut && Math.sin(a) > 0.2) continue;
    m.beam(
      [x + 0.68 * k * Math.cos(a), z, y + 0.68 * k * Math.sin(a)],
      [x + 0.95 * k * Math.cos(a), z + 1.05 * k, y + 0.95 * k * Math.sin(a)],
      0.055 * k,
      color,
      5,
      metal ? 5 : 0,
    );
  }
  for (let j = 0; j < 6; j++)
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * 6.28,
        b = ((i + 1) / 24) * 6.28;
      if (cut && Math.sin(a) > 0.2) continue;
      const r = (0.7 + j * 0.047) * k;
      m.beam(
        [x + r * Math.cos(a), z + j * 0.18 * k, y + r * Math.sin(a)],
        [x + r * Math.cos(b), z + j * 0.18 * k, y + r * Math.sin(b)],
        0.04 * k,
        j % 2 ? color : '#c39a67',
        5,
        metal ? 5 : 0,
      );
    }
  if (s) {
    for (let i = 0; i < 8; i++)
      fruit3(
        m,
        s,
        x + Math.cos(i * 2.4) * 0.43 * k,
        y + Math.sin(i * 2.4) * 0.43 * k,
        z + 0.9 * k + (i % 3) * 0.1 * k,
        0.65 * k,
      );
  }
}
function crop3(m, s, x, y) {
  if (s.kind === 'grain') {
    for (let i = 0; i < 38; i++) {
      const px = x + (i % 8) * 0.6 - 2.4,
        py = y + Math.floor(i / 8) * 0.7 - 1.4,
        h = 2.2 + (i % 4) * 0.16;
      m.beam([px, 0, py], [px, h, py], 0.045, '#aaa968', 4);
      for (let j = 0; j < 7; j++) {
        const side = j % 2 ? 1 : -1,
          zz = h - 0.4 + j * 0.12;
        m.ellipsoid(px + side * 0.1, py, zz, 0.1, 0.09, 0.14, s.color, 5, 3);
        if (s.id === 'barley')
          m.beam([px + side * 0.1, zz, py], [px + side * 0.3, zz + 0.7, py + 0.1], 0.016, '#d1c084', 4);
      }
    }
    return;
  }
  if (s.kind === 'vine') {
    for (const xx of [x - 3, x + 3]) m.beam([xx, 0, y], [xx, 5.1, y], 0.14, '#927048', 7);
    m.beam([x - 3, 4.7, y], [x + 3, 4.7, y], 0.09, '#8b6f43', 6);
    for (let i = 0; i < 8; i++) {
      const xx = x - 2.6 + i * 0.75;
      m.ellipsoid(xx, y, 4.9, 0.9, 0.5, 0.15, '#657e48', 8, 3);
      fruit3(m, s, xx, y, 4.3, 1.3, i % 2 === 0);
    }
    return;
  }
  if (s.kind === 'palm') {
    m.cylinder(x, y, 0, 0.5, 8, '#8b7652', 12, 0.3);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * 6.28;
      m.beam([x, 8, y], [x + Math.cos(a) * 4, 7.6, y + Math.sin(a) * 4], 0.13, '#6d8852', 6);
      for (let j = 1; j < 5; j++) {
        const xx = x + Math.cos(a) * j * 0.75,
          yy = y + Math.sin(a) * j * 0.75;
        m.beam(
          [xx, 8 - j * 0.12, yy],
          [xx + Math.cos(a + 0.7) * 1.2, 7.4 - j * 0.15, yy + Math.sin(a + 0.7) * 1.2],
          0.065,
          '#789257',
          5,
        );
      }
    }
    for (let i = 0; i < 18; i++) fruit3(m, s, x + Math.sin(i) * 0.6, y + 0.5, 6.7 - (i % 6) * 0.25, 0.8);
    return;
  }
  m.cylinder(x, y, 0, 0.45, 4.2, '#897254', 12, 0.22);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * 6.28,
      xx = x + Math.cos(a) * 2.4,
      yy = y + Math.sin(a) * 2.4;
    m.beam([x, 2.3, y], [xx, 4.5, yy], 0.18, '#897254', 7);
    m.ellipsoid(xx, yy, 5.6, 2.3, 1.8, 1.5, s.id === 'olives' ? '#7c8d64' : '#67804c', 10, 6);
    fruit3(m, s, xx, yy + 1.3, 4.8, 1.2, i % 2 === 0);
  }
}
function bikFruitAt() {
  const s = BIK_SPECIES[country.bik.species];
  return s.kind === 'grain' ? [24, 24.8, 2.8] : s.kind === 'palm' ? [24, 24.8, 6.2] : [24, 24.8, 4.2];
}
function buildBikFarm3() {
  const m = new Mesh3D(),
    s = BIK_SPECIES[country.bik.species];
  m.box(-12, -8, -0.4, 85, 70, 0.4, '#b6ad7b', 6);
  for (let i = 0; i < 5; i++) m.box(5, 4 + i * 9, 0, 44, 0.9, 0.55, '#c3b494');
  m.ribbon(
    [
      [7, 10, 0.1],
      [8, 42, 0.1],
      [48, 42, 0.1],
    ],
    3,
    '#d9c69f',
  );
  crop3(m, s, 24, 20);
  if (s.kind !== 'grain') {
    const f = bikFruitAt();
    m.beam([24, s.kind === 'palm' ? 7.8 : 4.7, 20], [f[0], f[2] + 0.6, f[1]], 0.11, '#8b7650', 7);
    m.beam([f[0], f[2] + 0.6, f[1]], [f[0], f[2], f[1]], 0.05, '#89965b', 6);
  }
  if (s.kind === 'palm') {
    for (let i = 0; i < 6; i++) m.box(21.2, 25.7 - i * 0.15, i * 0.55, 1.6, 1.5, 0.13, '#ac8d5c', 0);
    for (const x of [21.2, 22.8]) m.beam([x, 0, 26], [x, 3.5, 25.3], 0.08, '#a7875c', 6);
  }
  if (s.kind === 'grain') {
    for (let i = 0; i < 4; i++) crop3(m, s, 14 + i * 7, 12);
    m.box(20, 24, 0, 0.18, 0.18, 3.3, '#8b724d', 0);
    m.box(20, 23.8, 2.7, 2, 0.2, 0.65, '#d1b36e', 0);
  }
  cityHouse3(m, 43, 8, 10, 8, 5);
  pool3(m, 43, 22, 6, 5, 0.8, 0.6);
  olive3(m, 8, 31, 0, 4, 1);
  m.cylinder(37, 30, 0.1, 3.3, 0.12, '#ddd0ac', 18);
  m.label('thresh', 'Dreschplatz & Worfschaufel', 37, 30, 1.6, 'bikdetail', 'grain');
  m.box(7, 35, 0.1, 9, 4, 0.7, '#927451', 0);
  basket3(m, 12, 37, 0.9, s, 1.2);
  m.label('farm_species', s.name + ' · ' + s.he, 24, 20, s.kind === 'palm' ? 11 : 8, 'bikdetail', 'species');
  m.label('fruit', 'Erstling · noch an der Pflanze', 24, 24.8, 6, 'bikdetail', 'mark');
  m.target('fruit', [22, 22, 1], [26, 27, 8], 'bikdetail', 'mark');
  return m.finish();
}
function buildBikBasket3() {
  const m = new Mesh3D();
  m.box(-8, -6, -0.3, 70, 55, 0.3, '#b8af89', 6);
  m.box(7, 8, 0, 43, 24, 0.25, '#ddccaa', 2);
  if (country.bik.basket === 'separate') {
    for (let i = 0; i < 7; i++) {
      const x = 14 + (i % 4) * 10,
        y = 14 + Math.floor(i / 4) * 13;
      basket3(m, x, y, 0.3, BIK_SPECIES[i], 2.3);
      m.label('basket_' + i, BIK_SPECIES[i].name, x, y, 4.5, 'species', i);
      m.target('basket_' + i, [x - 2, y - 2, 0.2], [x + 2, y + 2, 4], 'species', i);
    }
  } else {
    const order = [1, 0, 5, 6, 4, 3],
      x = 28,
      y = 20,
      k = 7;
    basket3(m, x, y, 0.3, null, k, true);
    for (let j = 0; j < 6; j++) {
      const sp = BIK_SPECIES[order[j]],
        z = 0.6 + j * 0.95;
      for (let i = 0; i < 19; i++) {
        const a = i * 2.4,
          r = Math.sqrt((i + 1) / 19) * 4.2;
        fruit3(m, sp, x + Math.cos(a) * r, y + Math.sin(a) * r, z, 0.95);
      }
      if (j < 5) {
        for (let n = 0; n < 24; n++) {
          const a = (n / 24) * 6.28,
            b = ((n + 1) / 24) * 6.28;
          if (Math.sin((a + b) / 2) > 0.15) continue;
          m.tri(
            [x, z + 0.5, y],
            [x + Math.cos(a) * 4.35, z + 0.5, y + Math.sin(a) * 4.35],
            [x + Math.cos(b) * 4.35, z + 0.5, y + Math.sin(b) * 4.35],
            '#829754',
            0,
            [0, 1, 0],
          );
        }
      }
      m.label('layer_' + j, j + 1 + '. ' + sp.name, x + 9, y - j * 2, z + 1, 'bikdetail', 'basket');
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.28;
      fruit3(m, BIK_SPECIES[2], x + Math.cos(a) * 6.6, y + Math.sin(a) * 6.6, 7, 1.4);
    }
    m.label('outside', 'Trauben außen herum', 28, 13, 10, 'bikdetail', 'basket');
  }
  m.label(
    'basketnote',
    country.bik.basket === 'separate'
      ? 'JE ART EIN KORB · bevorzugte Ordnung'
      : 'SCHNITTKORB · Schichten von unten nach oben',
    27,
    6,
    5,
    'bikdetail',
    'basket',
  );
  return m.finish();
}
function ox3(m, x, y, z, t, k = 1) {
  if (
    tier3(m, 'rind_bikkurim', x, y, z, k * 0.95, {
      gewand: '#8d6a48',
      dreh: Math.PI,
    })
  )
    return;
  m.ellipsoid(x, y, z + 1.1 * k, 1.1 * k, 1.8 * k, 0.85 * k, '#8d7560', 12, 6);
  m.ellipsoid(x, y - 1.6 * k, z + 1.45 * k, 0.6 * k, 0.8 * k, 0.5 * k, '#a1886b', 10, 5);
  for (const dx of [-0.65, 0.65])
    for (const dy of [-0.9, 0.9])
      m.beam(
        [x + dx * k, z + 0.9 * k, y + dy * k],
        [x + dx * k, z + 0.1 * k, y + dy * k + Math.sin(t * 4 + dx + dy) * 0.12 * k],
        0.15 * k,
        '#806951',
        7,
      );
  for (const sign of [-1, 1])
    m.beam(
      [x + sign * 0.45 * k, z + 1.8 * k, y - 1.6 * k],
      [x + sign * 0.85 * k, z + 2.25 * k, y - 1.75 * k],
      0.1 * k,
      '#e8c879',
      8,
      5,
    );
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * 6.28;
    m.ellipsoid(
      x + Math.cos(a) * 0.53 * k,
      y - 1.6 * k + Math.sin(a) * 0.47 * k,
      z + 1.94 * k,
      0.18 * k,
      0.1 * k,
      0.1 * k,
      '#8b9b5b',
      6,
      3,
    );
  }
}
function bikPerson3(m, id, x, y, z, t, shoulder = false, role = 'visitor', moving = true, k = 1) {
  human3(m, { id, role }, x, y, z, { moving, working: !moving }, k, t);
  const s = BIK_SPECIES[country.bik.species];
  basket3(m, x + 0.6 * k, y + 0.05 * k, z + (shoulder ? 2.7 : 1) * k, s, 0.75 * k);
  if (shoulder) {
    m.beam([x - 0.3 * k, z + 1.9 * k, y], [x + 0.3 * k, z + 3.1 * k, y], 0.12 * k, '#af8d68', 7);
    m.beam([x + 0.3 * k, z + 3.1 * k, y], [x + 0.6 * k, z + 3 * k, y], 0.12 * k, '#af8d68', 7);
  }
}
function flutePlayer3(m, x, y, z, t, k = 1) {
  human3(m, { id: 1800, role: 'levi' }, x, y, z, { moving: true, working: true }, k, t);
  m.beam([x + 0.25 * k, z + 2.2 * k, y + 0.3 * k], [x + 1.25 * k, z + 1.9 * k, y + 0.55 * k], 0.08 * k, '#d5bd86', 7);
  for (const xx of [0.55, 0.87])
    m.ellipsoid(x + xx * k, y + 0.4 * k, z + 2.08 * k, 0.13 * k, 0.13 * k, 0.13 * k, '#b9946a', 5, 3);
}
function buildBikGather3() {
  const m = new Mesh3D();
  m.box(-8, -10, -0.4, 75, 65, 0.4, '#b9b088', 6);
  m.box(9, 10, 0, 43, 34, 0.2, '#d0bd9d', 2);
  for (const [x, y] of [
    [10, 5],
    [41, 5],
    [9, 38],
    [43, 38],
  ])
    cityHouse3(m, x, y, 10, 7, 5);
  pool3(m, 51, 19, 7, 6, 1.1, 1);
  for (let i = 0; i < 9; i++) m.box(17 + (i % 3) * 7, 17 + Math.floor(i / 3) * 6, 0.25, 3, 1.2, 0.12, '#947956', 0);
  m.label('square', 'Öffentlicher Platz · Sammelnacht', 30, 24, 6, 'bikdetail', 'gather');
  m.label(
    'origin',
    LAND_SITE_BY_ID.get(country.bik.origin).name + ' · Beispiel eines Sammelortes',
    30,
    6,
    8,
    'bikdetail',
    'gather',
  );
  return m.finish();
}
function buildBikWelcome3() {
  const m = new Mesh3D();
  m.box(-10, -8, -0.5, 95, 80, 0.5, '#b4ad87', 6);
  m.ribbon(
    [
      [35, 62, 0.1],
      [35, 5, 0.1],
    ],
    10,
    '#d6c39f',
  );
  for (let i = 0; i < 4; i++) {
    cityHouse3(m, 12, 8 + i * 12, 14, 9, 6 + (i % 2));
    cityHouse3(m, 45, 8 + i * 12, 15, 9, 5 + (i % 2));
  }
  arch3(m, 30, 8, 0, 10, 3, 9, '#d6c29e', 'x', true);
  for (const x of [28, 41]) m.box(x, 6, 0, 3, 7, 10, '#c7b598');
  for (let i = 0; i < 6; i++) m.box(15 + (i % 2) * 36, 22 + Math.floor(i / 2) * 10, 0, 5, 3, 1, '#a0875d', 0);
  m.label('welcome', 'Jerusalem · Handwerker stehen zur Begrüßung', 36, 11, 11, 'bikdetail', 'welcome');
  return m.finish();
}
function buildBikTemple3() {
  if (country.bik.stage !== 8) {
    const m = buildWorld3();
    m.labels = m.labels.filter((l) => ['altar', 'levi', 'women', 'nicanor'].includes(l.id));
    m.targets = m.targets.filter((t) => t.id !== 'inner');
    return m;
  }
  const m = new Mesh3D();
  m.box(30, 17, 12.7, 43, 40, 0.3, '#d5c6a7', 2);
  m.box(50, 26, 13, 9, 10, 7, '#cbbfa5');
  m.box(51, 27, 20, 7, 8, 0.12, '#66533e');
  for (const dx of [0, 8]) for (const dy of [0, 9]) m.box(50 + dx, 26 + dy, 20, 1, 1, 1, '#d2c4a8');
  m.quad([52, 20, 36], [57, 20, 36], [57, 13, 47], [52, 13, 47], '#c5b394', 1);
  m.box(51.8, 36, 13, 0.2, 11, 0.5, '#cbbb9a');
  m.box(57, 36, 13, 0.2, 11, 0.5, '#cbbb9a');
  for (let i = 0; i < 7; i++) m.box(40 - i * 0.5, 28, 13 + i * 0.45, 1, 16, 0.45, '#ddccac');
  m.box(34, 26, 16.1, 5, 20, 0.2, '#d8c69f', 2);
  m.label('bik_altar', 'Mizbe’ach · Westen links / Süden vorn', 54, 31, 22, 'bikdetail', 'delivery');
  m.label('bik_delivery', 'Südseite der südwestlichen Ecke', 50, 36.8, 18, 'bikdetail', 'delivery');
  m.target('bik_delivery', [47, 36, 13], [52, 41, 19], 'bikdetail', 'delivery');
  return m.finish();
}
function bikCameraHome(stage = country.bik.stage) {
  const c = country.bik.camera,
    bird = c.bird,
    origin = LAND_SITE_BY_ID.get(country.bik.origin);
  const route = landTravelPath(origin),
    mid = routePoint3(
      route.map((p) => [...p, landHeight(...p) + 2]),
      0.55,
    );
  let target = [24, 3, 23],
    distance = 56,
    yaw = Math.PI / 4,
    pitch = 0.62;
  if (stage === 1) {
    target = [24, BIK_SPECIES[country.bik.species].kind === 'palm' ? 5.3 : 3.4, 24.8];
    distance = 18;
    pitch = 0.4;
    yaw = Math.PI / 2 + 0.28;
  }
  if (stage === 2) {
    target = [28, 2.2, 25];
    distance = 42;
  }
  if (stage === 3) {
    target = [28, 2.8, 19];
    distance = 67;
    if (country.bik.basket === 'layers') {
      target = [28, 3.4, 20];
      distance = 34;
      yaw = Math.PI / 2;
      pitch = 0.32;
    }
  }
  if (stage === 4) {
    target = [32, 3, 25];
    distance = 79;
  }
  if (stage === 5) {
    target = [mid[0], mid[2] + 8, mid[1]];
    distance = 60;
    pitch = 0.66;
  }
  if (stage === 6) {
    target = [34, 3, 28];
    distance = 94;
  }
  if (stage === 7) {
    target = [71, 15, 36];
    distance = 70;
    yaw = Math.PI / 4;
  }
  if (stage === 8) {
    target = [49.8, 15.5, 38];
    distance = 20;
    yaw = Math.PI / 2;
    pitch = 0.35;
  }
  if (stage === 9) {
    target = [32, 3, 25];
    distance = 79;
  }
  Object.assign(c, {
    target,
    distance,
    yaw,
    pitch: bird ? Math.PI / 2 - 0.008 : pitch,
    lastPitch: pitch,
  });
}
function buildBik3(stage) {
  if (stage <= 2) return buildBikFarm3();
  if (stage === 3) return buildBikBasket3();
  if (stage === 4 || stage === 9) return buildBikGather3();
  if (stage === 5) {
    const m = buildLand3(true);
    m.labels = m.labels.filter((l) => l.kind === 'region' || l.id === 'town_jerusalem' || l.id === country.bik.origin);
    m.targets = [];
    const route = landRoad(m, landTravelPath(LAND_SITE_BY_ID.get(country.bik.origin)), 3, '#d7b874');
    m.label(
      'route',
      'Bikkurim → Jeruschalajim · Beispielroute',
      route[0][0],
      route[0][1],
      route[0][2] + 9,
      'bikdetail',
      'route',
    );
    return m.finish();
  }
  if (stage === 6) return buildBikWelcome3();
  return buildBikTemple3();
}
function buildBikMotion3(stage, u) {
  const m = new Mesh3D(),
    b = country.bik,
    t = b.clock,
    s = BIK_SPECIES[b.species],
    f = bikFruitAt();
  if (stage <= 2) {
    human3(
      m,
      { id: 1700, role: 'worker' },
      22,
      25.8,
      s.kind === 'palm' ? 3.3 : 0,
      { moving: false, working: true },
      1.2,
      t,
    );
    if (stage < 2) {
      fruit3(m, s, ...f, 1.75, stage === 0);
      if (stage === 1 && s.kind !== 'grain') {
        gemi3(m, ...f, 0.23, Math.min(1, u * 2));
        const a = Math.min(1, u * 2) * 6.28;
        m.beam(
          [22, 2 + (s.kind === 'palm' ? 3.3 : 0), 25.8],
          [f[0] + Math.cos(a) * 0.7, f[2] + Math.sin(a) * 0.7, f[1]],
          0.15,
          '#bd9870',
          8,
        );
      }
      if (stage === 1 && s.kind === 'grain') {
        m.box(20, 23.6, 3.0, 1.5, 0.2, 0.3, '#edd998', 0);
        m.label('grainmark', 'Erkennungszeichen · illustrativ', 22, 24, 4, 'bikdetail', 'grain');
      }
      if (stage === 1 && s.kind !== 'grain')
        m.label('gemi', 'Gemi · Schilf-/Binsenband', f[0] + 1.8, f[1], f[2] + 0.5, 'bikdetail', 'mark');
      if (stage === 1)
        m.label(
          'designation',
          'הרי אלו ביכורים · Harei elu Bikkurim',
          24,
          24.8,
          BIK_SPECIES[b.species].kind === 'palm' ? 8 : 6.4,
          'bikdetail',
          'mark',
        );
    } else {
      if (s.kind === 'grain') {
        const cut = Math.min(1, u * 3);
        for (let i = 0; i < 8; i++) {
          const x = 25 + i * 0.19;
          m.beam([x, 1.7 - cut * 1.6, 21], [x + 0.6, 2.5 - cut * 1.6, 21.3], 0.06, '#d6ba74', 5);
        }
        m.beam([22.4, 1.5, 22], [24.7, 1.8, 21], 0.1, '#aaaeb0', 6);
        for (let i = 0; i < 16; i++) fruit3(m, s, 36.5 + Math.sin(i) * 1.4, 30 + Math.cos(i) * 1.2, 0.3, 0.55);
        human3(m, { id: 1701, role: 'worker' }, 37, 32, 0, { moving: false, working: true }, 1.1, t);
        const loft = Math.sin(u * Math.PI * 6) ** 2;
        for (let i = 0; i < 9; i++) fruit3(m, s, 37 + Math.sin(i) * 0.7, 30, 0.7 + loft * (1 + (i % 3) * 0.3), 0.5);
        m.label('cleaning', 'Schneiden → Dreschen → Worfeln → Körner', 36, 30, 4, 'bikdetail', 'grain');
      } else {
        const h = Math.max(1.3, f[2] - Math.max(0, u - 0.3) * 5);
        fruit3(m, s, 24, 24.8, h, 1.5);
        if (u < 0.5) gemi3(m, 24, 24.8, h, 0.23, 1);
        basket3(m, 24, 23, 0.2, s, 1.2);
      }
      m.label('ripe', 'Nur voll ausgereift ernten', 24, 21, 8, 'bikdetail', 'harvest');
    }
    return m.finish();
  }
  if (stage === 3) {
    human3(m, { id: 1730, role: 'worker' }, 9, 29, 0, { moving: false, working: true }, 1.3, t);
    m.ellipsoid(10 + Math.sin(t) * 0.4, 29, 1.4, 0.5, 0.5, 0.15, '#8fa060', 8, 3);
    return m.finish();
  }
  if (stage === 4 || stage === 9) {
    for (let i = 0; i < 12; i++) {
      const x = 18 + (i % 4) * 6,
        y = 18 + Math.floor(i / 4) * 7;
      human3(m, { id: 1740 + i, role: 'visitor' }, x, y, 0.3, { moving: false, working: false }, 1, t, true);
      basket3(m, x + 1.3, y + 0.5, 0.3, s, 0.65);
    }
    ox3(m, 40, 27, 0, t, 1.2);
    if (stage === 9) {
      m.ellipsoid(45, 33, 1, 0.6, 1, 0.7, '#c9bea0', 9, 5);
      m.label('linah', 'Linah · Übernachtung / Schelamim symbolisch', 32, 31, 5, 'bikdetail', 'linah');
    }
    return m.finish();
  }
  if (stage === 5) {
    const route = landTravelPath(LAND_SITE_BY_ID.get(b.origin)).map((p) => [...p, landHeight(...p) + 0.9]);
    const p = routePoint3(route, 0.04 + u * 0.89);
    ox3(m, p[0], p[1], p[2], t, 1.45);
    flutePlayer3(m, p[0] + 2, p[1] + 3, p[2], t, 1.3);
    for (let i = 0; i < 14; i++) {
      const length = route.slice(1).reduce((v, p, i) => v + Math.hypot(p[0] - route[i][0], p[1] - route[i][1]), 0);
      const q = routePoint3(route, Math.max(0, 0.04 + u * 0.89 - ((Math.floor(i / 3) + 1) * 3) / length));
      bikPerson3(
        m,
        1770 + i,
        q[0] + ((i % 3) - 1) * 2.1,
        q[1] + 4,
        q[2],
        t,
        false,
        i % 5 === 0 ? 'levi' : 'visitor',
        true,
        1.2,
      );
    }
    return m.finish();
  }
  if (stage === 6) {
    ox3(m, 35, 17 + (1 - u) * 20, 0, t, 1.2);
    flutePlayer3(m, 37, 23 + (1 - u) * 20, 0, t, 1.1);
    for (let i = 0; i < 12; i++)
      bikPerson3(m, 1810 + i, 33 + (i % 3) * 2, 29 + Math.floor(i / 3) * 3 - u * 10, 0.2, t, false, 'visitor');
    for (let i = 0; i < 10; i++)
      human3(
        m,
        { id: 1830 + i, role: i < 3 ? 'priest' : 'worker' },
        i % 2 ? 43 : 26,
        17 + Math.floor(i / 2) * 5,
        0,
        { moving: false, working: true },
        1,
        t,
      );
    return m.finish();
  }
  if (stage === 7) {
    for (let i = 0; i < 7; i++)
      bikPerson3(
        m,
        1850 + i,
        79 - u * 9 + (i % 2) * 2,
        33 + Math.floor(i / 2) * 2,
        13.4,
        t,
        true,
        'visitor',
        true,
        1.0,
      );
    for (let i = 0; i < 8; i++) {
      human3(m, { id: 1870 + i, role: 'levi' }, 66, 27 + i * 2, 15, { moving: false, working: true }, 1, t);
      if (i < 3) instrument3(m, 'lyre', 66.7, 27 + i * 2, 16, 0.7);
    }
    m.label('psalm30', 'Levi’im · Psalm 30', 66, 35, 20, 'bikdetail', 'song');
    return m.finish();
  }
  // Offering phases: shoulder declaration -> shared waving -> SW placement -> bow / priest ownership.
  const canRead = bikkurimEligibility().read,
    base = 13.4,
    ownerX = 49.3,
    ownerY = 38.5,
    priestX = 51.3;
  human3(
    m,
    {
      id: b.presenter === 'woman' ? 1902 : 1900,
      role: b.presenter === 'kohen' ? 'priest' : b.presenter === 'levi' ? 'levi' : 'visitor',
    },
    ownerX,
    ownerY,
    base,
    { moving: false, working: true },
    1,
    t,
  );
  if (b.presenter === 'woman') m.ellipsoid(ownerX, ownerY - 0.03, base + 2.6, 0.36, 0.3, 0.2, '#d6c6a7', 9, 4);
  human3(m, { id: 1901, role: 'priest' }, priestX, ownerY, base, { moving: false, working: true }, 1, t);
  if (u < 0.2) {
    basket3(m, ownerX + 0.6, ownerY, base + 2.7, s, 0.85);
    m.label(
      'bikphase',
      canRead ? 'Beginn der Erklärung · Devarim 26:3' : 'Bringen ohne Lesung · Korb auf der Schulter',
      48,
      41,
      19,
      'bikdetail',
      'delivery',
    );
  } else if (u < 0.68) {
    const wave = (u - 0.2) / 0.48,
      ang = wave * 6.28 * 2,
      x = 50.3 + Math.sin(ang) * 0.7,
      y = 38.5 + Math.cos(ang) * 0.6,
      z = base + 1.2 + Math.sin(wave * 6.28 * 3) * 0.55;
    basket3(m, x, y, z, s, 0.85);
    for (const [xx, col] of [
      [ownerX, '#b59470'],
      [priestX, '#e9dcc5'],
    ])
      m.beam([xx, base + 1.9, ownerY], [x, z + 0.05, y], 0.13, col, 8);
    m.label('bikphase', 'Tenufa · Kohen trägt unter dem Korb', 49, 41, 19, 'bikdetail', 'delivery');
  } else {
    const x = u > 0.88 ? 51.0 : 50.5;
    basket3(m, x, 36.8, 13.4, s, 0.85);
    if (u < 0.84 && canRead)
      m.label('bikphase', 'Devarim 26:5–10 · Dank & Erinnerung', 49, 41, 19, 'bikdetail', 'delivery');
    else
      m.label(
        'bikphase',
        u > 0.88 ? 'Übergabe an Kohen · Verneigung' : 'Abstellen · Südseite der Südwestecke',
        49,
        41,
        19,
        'bikdetail',
        'delivery',
      );
    if (u > 0.84) {
      m.beam([48.8, base + 1.9, 38.5], [49.2, base + 1.5, 38], 0.25, '#bd9771', 8);
    }
  }
  return m.finish();
}

export { bikCameraHome, bikJump, bikPhase, buildBik3, buildBikMotion3, fruit3 };
