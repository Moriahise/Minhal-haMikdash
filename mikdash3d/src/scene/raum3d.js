// 3D-Einrichtung der Räume
import './figuren3d.js'; // legt die Auswertungsreihenfolge fest – muss der erste Import bleiben
import { spieler3 } from './agenten.js';
import { activeIndex, events } from '../simulation/engine.js';
import { ROOM_BY_ID } from '../data/raeume.js';
import { holyAccess, roomView } from '../ui/raumpanel.js';
import { roomAnimation, roomEffectActive, roomWorkStates } from '../simulation/raumarbeit.js';
import { view } from '../ui/karte.js';
import { OUTDOOR_ROOMS, roomStyle } from './figuren2d.js';
import { MUSICIANS, SINGERS, gateStatus } from './tore-wachen.js';
import { eastBridgeFixture3, eastBridgeRoomMotion3 } from './koenigsstadt.js';
import { tribalGateRoomMotion3, tribalGateRoomWorld3 } from './stammesstrasse.js';
import { DREI, GOLD3, Mesh3D, STONE3, WATER3, WOOD3, arch3, olive3, pool3, scene3d } from './mesh3d.js';
import { fire3, human3 } from './figuren3d.js';
import { royalFixture3, royalRoomDecor3, royalRoomMotion3 } from './palast3d.js';

function lyre3(m, x, y, z, s = 1) {
  for (const dx of [-0.6, 0.6]) m.cylinder(x + dx * s, y, z, 0.07 * s, 1.6 * s, WOOD3, 6, 0.07 * s);
  m.beam([x - 0.6 * s, z + 0.1 * s, y], [x + 0.6 * s, z + 0.1 * s, y], 0.13 * s, GOLD3);
  m.beam([x - 0.6 * s, z + 1.5 * s, y], [x + 0.6 * s, z + 1.5 * s, y], 0.08 * s, GOLD3);
  for (let i = 0; i < 5; i++)
    m.beam(
      [x - 0.45 * s + i * 0.225 * s, z + 0.2 * s, y],
      [x - 0.45 * s + i * 0.225 * s, z + 1.45 * s, y],
      0.018 * s,
      '#dec693',
      4,
    );
}
function instrument3(m, type, x, y, z, s = 1) {
  if (DREI.renderer && spieler3(m, type, x, y)) return;
  if (type === 'cymbals') {
    for (const side of [-1, 1])
      m.ellipsoid(x + side * 0.35 * s, y, z + 0.5 * s, 0.35 * s, 0.1 * s, 0.46 * s, GOLD3, 9, 5, 5);
  } else if (type === 'harp') {
    m.beam([x - 0.55 * s, z, y], [x + 0.5 * s, z, y], 0.13 * s, WOOD3);
    m.beam([x - 0.55 * s, z, y], [x - 0.35 * s, z + 1.8 * s, y], 0.1 * s, WOOD3);
    m.beam([x - 0.35 * s, z + 1.8 * s, y], [x + 0.5 * s, z, y], 0.11 * s, GOLD3);
    for (let i = 0; i < 6; i++)
      m.beam(
        [x + (-0.46 + i * 0.15) * s, z + 0.1 * s, y],
        [x + (-0.35 + i * 0.1) * s, z + (1.6 - i * 0.24) * s, y],
        0.018 * s,
        '#dfce9f',
        4,
      );
  } else lyre3(m, x, y, z, s);
}
function modelFixture3(m, f, z = 0, s = 1) {
  if (eastBridgeFixture3(m, f, z, s) || royalFixture3(m, f, z, s)) return;
  const x = f.x,
    y = f.y,
    t = f.type,
    B = (a, b, h, w, d, hh, c = STONE3, mat = 1) =>
      m.box(x + a * s, y + b * s, z + h * s, w * s, d * s, hh * s, c, mat),
    C = (a, b, h, r, hh, c = GOLD3, n = 10, top = r, mat = 0) =>
      m.cylinder(x + a * s, y + b * s, z + h * s, r * s, hh * s, c, n, top * s, mat),
    E = (a, b, h, rx, ry, rz, c, mat = 0) =>
      m.ellipsoid(x + a * s, y + b * s, z + h * s, rx * s, ry * s, rz * s, c, 9, 5, mat),
    table = (color = WOOD3) => {
      for (const dx of [-3.4, 3]) for (const dy of [-1.8, 1.4]) B(dx, dy, 0, 0.45, 0.45, 2.4, color, 0);
      B(-3.8, -2.1, 2.4, 7.6, 4.2, 0.42, color, 0);
    },
    scroll = (dx, dy, h) => {
      B(dx, dy, h, 1.5, 2.2, 0.1, '#ded0ab', 0);
      for (const yy of [dy, dy + 2.1])
        m.beam(
          [x + dx * s, z + (h + 0.1) * s, y + yy * s],
          [x + (dx + 1.5) * s, z + (h + 0.1) * s, y + yy * s],
          0.09 * s,
          WOOD3,
        );
    };
  switch (t) {
    case 'menorah':
      C(0, 0, 0, 0.75, 0.25, GOLD3, 12, 0.75, 5);
      C(0, 0, 0.2, 0.13, 6, GOLD3, 10, 0.13, 5);
      for (const sign of [-1, 1])
        for (let i = 1; i <= 3; i++) {
          let prev = [x, z + (0.7 + i * 0.48) * s, y];
          for (let j = 1; j <= 12; j++) {
            const a = ((j / 12) * Math.PI) / 2,
              point = [
                x + sign * i * 1.12 * Math.sin(a) * s,
                z + (0.7 + i * 0.48 + (5.1 - i * 0.48) * (1 - Math.cos(a))) * s,
                y,
              ];
            m.beam(prev, point, 0.09 * s, GOLD3, 6, 5);
            prev = point;
          }
        }
      for (let i = -3; i <= 3; i++) {
        C(i * 1.12, 0, 5.75, 0.25, 0.25, GOLD3, 8, 0.25, 5);
        C(i * 1.12, 0, 6, 0.09, 0.3, '#e9c881', 6, 0, 4);
      }
      break;
    case 'breadtable':
    case 'goldtable':
    case 'marbletable':
      table(t === 'marbletable' ? '#ded8c5' : GOLD3);
      if (t === 'breadtable')
        for (let k = 0; k < 2; k++)
          for (let j = 0; j < 6; j++) B(-2.5 + k * 3, -1.2, 2.9 + j * 0.33, 1.8, 2.4, 0.26, '#d5b482', 0);
      break;
    case 'incense':
      B(-1.5, -1.5, 0, 3, 3, 3.7, GOLD3, 5);
      B(-1.7, -1.7, 3.6, 3.4, 3.4, 0.3, GOLD3, 5);
      for (const dx of [-1.5, 1]) for (const dy of [-1.5, 1]) B(dx, dy, 3.9, 0.5, 0.5, 0.65, GOLD3, 5);
      B(-1.15, -1.15, 3.94, 2.3, 2.3, 0.08, '#987347', 0);
      break;
    case 'curtain':
      B(-0.13, -8, 0, 0.26, 16, 9, '#835b70', 0);
      for (let i = 0; i < 20; i++) C(0.08, -7.8 + i * 0.78, 0.2, 0.08, 8.6, i % 2 ? '#926a7c' : '#795166', 6, 0.08);
      break;
    case 'stone':
      B(-4, -3, 0, 8, 6, 0.7, '#ada68c');
      break;
    case 'pan':
      C(0, 0, 0.1, 1.2, 0.35, GOLD3, 12, 1.4, 5);
      m.beam([x + s, z + 0.35 * s, y], [x + 4 * s, z + 0.35 * s, y], 0.14 * s, GOLD3, 6, 5);
      break;
    case 'hearth':
    case 'oven':
    case 'pots':
      B(-3, -2.4, 0, 6, 4.8, 3.4, '#b6a17f');
      B(-1.5, 2.41, 0.3, 3, 0.03, 2, '#3c3629', 0);
      C(0, 0, 3.2, 1.7, 0.3, '#786b51', 12, 1.7);
      if (t === 'pots') E(0, 0, 4, 1.5, 1.3, 1.1, '#66664f');
      break;
    case 'bath':
    case 'vats':
      pool3(m, x - 5 * s, y - 3.5 * s, 10 * s, 7 * s, z + 0.6 * s, 3);
      break;
    case 'basin':
    case 'reservoir':
      pool3(m, x - 12 * s, y - 7.5 * s, 24 * s, 15 * s, z + 1.1 * s, t === 'basin' ? 5 : 3);
      break;
    case 'well':
    case 'wheel':
    case 'kiyor':
      C(0, 0, 0, 2, 1.2, t === 'kiyor' ? '#a38c55' : STONE3, 16, 2.2, t === 'kiyor' ? 5 : 1);
      C(0, 0, 1.22, 1.65, 0.05, WATER3, 16, 1.65, 3);
      if (t === 'kiyor') {
        for (let i = 0; i < 12; i++) {
          const a = (i * Math.PI) / 6;
          m.beam(
            [x + Math.cos(a) * 2 * s, z + 0.8 * s, y + Math.sin(a) * 2 * s],
            [x + Math.cos(a) * 2.45 * s, z + 0.8 * s, y + Math.sin(a) * 2.45 * s],
            0.07 * s,
            GOLD3,
            5,
            5,
          );
        }
      } else {
        for (const dx of [-2, 2]) B(dx, -0.15, 0, 0.45, 0.45, 6, WOOD3, 0);
        m.beam([x - 2 * s, z + 6 * s, y], [x + 2 * s, z + 6 * s, y], 0.22 * s, WOOD3);
        m.beam([x, z + 6 * s, y], [x, z + 1.1 * s, y], 0.045 * s, '#af9972', 4);
      }
      break;
    case 'council':
    case 'studyhall': {
      const n = t === 'council' ? 71 : 15,
        rx = t === 'council' ? 17 : 14,
        ry = t === 'council' ? 10 : 8;
      for (let i = 0; i < n; i++) {
        const a = Math.PI * 0.06 + (i / (n - 1)) * Math.PI * 0.88,
          xx = Math.cos(a) * rx,
          yy = -Math.sin(a) * ry;
        B(xx - 0.48, yy - 0.5, 0, 0.96, 1.2, 1, '#b6a079', 0);
        B(xx - 0.48, yy - 0.55, 1, 0.96, 0.13, 1.25, WOOD3, 0);
      }
      if (t === 'council') for (let k = 0; k < 3; k++) B(-8, 3 + k * 2.4, 0, 16, 1, 0.65, '#baa98a');
      else {
        B(-5, 4, 2, 10, 4, 0.5, WOOD3, 0);
        for (let i = 0; i < 3; i++) scroll(-4 + i * 3, 4.5, 2.6);
      }
      break;
    }
    case 'scrollrack':
    case 'shelves': {
      const rows = t === 'scrollrack' ? 3 : 2;
      for (let row = 0; row < rows; row++) {
        const xx = -7 + row * 6;
        for (const dx of [xx, xx + 4.5]) B(dx, -2, 0, 0.4, 0.4, 7, WOOD3, 0);
        for (let k = 0; k < 4; k++) {
          B(xx, -2, 1 + k * 1.5, 4.9, 3, 0.25, '#ae9269', 0);
          for (let j = 0; j < 4; j++) {
            if (t === 'scrollrack')
              m.beam(
                [x + (xx + 0.7 + j) * s, z + (1.65 + k * 1.5) * s, y - 1.5 * s],
                [x + (xx + 0.7 + j) * s, z + (1.65 + k * 1.5) * s, y + 0.6 * s],
                0.24 * s,
                j % 2 ? '#dacaa5' : '#c9b78f',
                8,
              );
            else B(xx + 0.5 + j, -1.5, 1.25 + k * 1.5, 0.8, 1.6, 0.8, '#d2c4a7', 0);
          }
        }
      }
      break;
    }
    case 'reading':
      for (let i = 0; i < 3; i++) {
        const xx = -7 + i * 6;
        for (const dx of [xx, xx + 3.5]) B(dx, -2, 0, 0.4, 0.4, 2.2, WOOD3, 0);
        B(xx, -2, 2.2, 4, 4, 0.35, '#ac946c', 0);
        scroll(xx + 0.5, -1.5, 2.65);
      }
      break;
    case 'scrolls':
    case 'desk':
    case 'inspection':
      table();
      for (let i = 0; i < 3; i++) scroll(-2.7 + i * 1.9, -1.1, 2.88);
      C(2.5, 1, 2.9, 0.22, 0.4, '#44463a', 8, 0.18);
      break;
    case 'tools':
      table();
      for (let i = 0; i < 4; i++) {
        m.beam(
          [x + (-2.4 + i * 1.5) * s, z + 3 * s, y - s],
          [x + (-2.4 + i * 1.5) * s, z + 3 * s, y + s],
          0.08 * s,
          WOOD3,
          5,
        );
        B(-2.7 + i * 1.5, -1.2, 3, 0.7, 0.6, 0.32, '#888879', 0);
      }
      break;
    case 'marketstall':
      table();
      for (const dx of [-4, 3.6]) B(dx, -2.1, 0, 0.4, 0.4, 6.2, WOOD3, 0);
      m.quad(
        [x - 4.5 * s, z + 6.3 * s, y - 2.7 * s],
        [x + 4.5 * s, z + 6.3 * s, y - 2.7 * s],
        [x + 4.5 * s, z + 5.5 * s, y + 3 * s],
        [x - 4.5 * s, z + 5.5 * s, y + 3 * s],
        '#b79a78',
        0,
      );
      for (let i = 0; i < 5; i++) E(-2.8 + i * 1.4, 0, 3.3, 0.37, 0.37, 0.54, '#b68e61');
      break;
    case 'portal':
      arch3(m, x - 12 * s, y - 4 * s, z, 24 * s, 7 * s, 16 * s, STONE3, 'x', true);
      break;
    case 'gatehouse': {
      const r = ROOM_BY_ID.get(roomView);
      for (const side of [-1, 1]) for (let i = 0; i < 3; i++) B(-14 + i * 8, side < 0 ? -10 : 4, 0, 6, 6, 4, STONE3);
      for (const yy of [-10, 4]) B(10, yy, 0, 3, 6, 8, STONE3);
      arch3(m, x + 10 * s, y - 4 * s, z, 8 * s, 3 * s, 8 * s, STONE3, 'y', gateStatus(r.gate).open);
      for (let i = 0; i < (r.gate.court === 'inner' ? 8 : 7); i++)
        B(13 + i * 0.55, -3, (7 - i) * 0.2, 0.6, 6, 0.18, STONE3);
      break;
    }
    case 'spring':
      B(-6, -4, 0, 12, 4, 5, '#b9b99f');
      arch3(m, x - 4 * s, y - 0.2 * s, z, 8 * s, 1 * s, 4 * s, '#aaa98d', 'x');
      pool3(m, x - 5 * s, y + 2 * s, 10 * s, 4 * s, z + 0.3 * s, 1);
      break;
    case 'channel':
      m.ribbon(
        [
          [x - 7 * s, y - 4 * s, z + 0.4 * s],
          [x - 2 * s, y - 0.7 * s, z + 0.3 * s],
          [x + 6 * s, y + 4 * s, z + 0.2 * s],
        ],
        2.4 * s,
        STONE3,
        1,
      );
      m.ribbon(
        [
          [x - 7 * s, y - 4 * s, z + 0.43 * s],
          [x - 2 * s, y - 0.7 * s, z + 0.33 * s],
          [x + 6 * s, y + 4 * s, z + 0.23 * s],
        ],
        1.6 * s,
        WATER3,
        3,
      );
      break;
    case 'aqueductsection':
      for (let i = 0; i < 5; i++) arch3(m, x + (-15 + i * 6) * s, y - 1.5 * s, z, 6 * s, 3 * s, 5.5 * s, STONE3);
      B(-15, -1.5, 6.2, 30, 3, 0.5, STONE3);
      B(-15, -0.8, 6.72, 30, 1.6, 0.06, WATER3, 3);
      break;
    case 'hillside':
      for (let k = 0; k < 5; k++)
        B(
          -15 + k * 2,
          -10 + k,
          0,
          30 - k * 4,
          18 - k * 2,
          1 + k * 0.7,
          ['#b3b28e', '#a2a882', '#949e75', '#939e74', '#a3af85'][k],
          0,
        );
      for (let i = 0; i < 10; i++)
        olive3(m, x + (-10 + (i % 5) * 5) * s, y + (-6 + Math.floor(i / 5) * 8) * s, z + 3.7 * s, i, 0.55 * s);
      break;
    case 'valley':
      for (const dx of [-12, 9]) B(dx, -9, 0, 3, 19, 4, '#afa383');
      m.ribbon(
        [
          [x - 12 * s, y - 8 * s, z + 0.15],
          [x, y, z + 0.15],
          [x + 12 * s, y + 8 * s, z + 0.15],
        ],
        5 * s,
        '#c4b695',
      );
      break;
    case 'pilgrimsteps':
    case 'stairs':
    case 'steps':
    case 'ramp': {
      const n = t === 'steps' ? 15 : t === 'pilgrimsteps' ? 20 : 7;
      for (let i = 0; i < n; i++) B(-5, -7 + (i * 14) / n, 0, 10, 14 / n + 0.02, (n - i) * 0.2, STONE3);
      break;
    }
    case 'altar':
      B(-5, -4, 0, 10, 8, 5, STONE3);
      B(-4, -3, 5.1, 8, 6, 0.1, '#675642');
      for (const dx of [-5, 4]) for (const dy of [-4, 3]) B(dx, dy, 5, 1, 1, 1, STONE3);
      break;
    case 'instruments':
      for (let i = 0; i < 6; i++)
        lyre3(m, x + (-5 + (i % 3) * 5) * s, y + (-2 + Math.floor(i / 3) * 4) * s, z, 0.85 * s);
      break;
    case 'jars':
    case 'vessels':
    case 'spices':
    case 'sacks':
    case 'chests':
    case 'logs':
    case 'stones': {
      const n = t === 'spices' ? 11 : t === 'chests' ? 3 : 6;
      for (let i = 0; i < n; i++) {
        const dx = -4 + (i % 3) * 3.4,
          dy = -2 + Math.floor(i / 3) * 3.4;
        if (t === 'jars' || t === 'spices') {
          E(dx, dy, 1, 0.8, 0.8, 1, '#b79a70');
          C(dx, dy, 1.65, 0.35, 0.5, '#c5aa7f', 8, 0.4);
          C(dx, dy, 2.16, 0.29, 0.02, '#6c6044');
        } else if (t === 'vessels') {
          C(dx, dy, 0.1, 0.7, 0.4, GOLD3, 12, 1.05, 5);
        } else if (t === 'sacks') {
          E(dx, dy, 1.1, 0.85, 0.7, 1.1, '#c3b28b');
          C(dx, dy, 2, 0.16, 0.3, '#98855f', 6, 0.12);
        } else if (t === 'logs') {
          for (let k = 0; k < 3; k++)
            m.beam(
              [x + (dx - 1) * s, z + (0.5 + k * 0.4) * s, y + dy * s],
              [x + (dx + 2) * s, z + (0.5 + k * 0.4) * s, y + dy * s],
              0.29 * s,
              WOOD3,
              8,
            );
        } else B(dx, dy, 0, 2.5, 2, 1.3, t === 'stones' ? '#a7a591' : '#b5a078', t === 'stones' ? 1 : 0);
      }
      break;
    }
    case 'beds':
    case 'bench':
      for (let i = 0; i < 3; i++) {
        B(-6 + i * 4, -2, 0, 3, 5, 0.8, STONE3);
        if (t === 'beds') {
          B(-5.9 + i * 4, -1.9, 0.85, 2.8, 4.8, 0.12, '#cfc8b1', 0);
          B(-5.9 + i * 4, -1.9, 1, 2.8, 0.8, 0.2, '#e3dac3', 0);
        }
      }
      break;
    case 'clothes':
    case 'hides':
    case 'loom':
      for (let i = 0; i < 4; i++) {
        B(-5 + i * 3, -0.2, 0, 0.3, 0.3, 6, WOOD3, 0);
        B(-5 + i * 3, -1, 5.8, 2.5, 0.3, 0.3, WOOD3, 0);
        B(-4.8 + i * 3, 0.1, 1.5, 2, 0.1, 3.8, t === 'hides' ? '#a88c65' : i === 3 ? '#b59b63' : '#e0d5bd', 0);
      }
      if (t === 'loom')
        for (let j = 0; j < 15; j++)
          m.beam(
            [x - 4.7 * s + j * 0.55 * s, z + 1.5 * s, y + 0.12 * s],
            [x - 4.7 * s + j * 0.55 * s, z + 5.2 * s, y + 0.12 * s],
            0.025 * s,
            '#c7ab7a',
            4,
          );
      break;
    case 'mortar':
      C(0, 0, 0.1, 2, 1.8, '#aaa68c', 14, 2.4);
      C(0, 0, 1.92, 1.7, 0.03, '#6f715c');
      m.beam([x, z + 2 * s, y], [x + 2 * s, z + 5.5 * s, y], 0.28 * s, WOOD3, 8);
      break;
    case 'sheep':
      for (let i = 0; i < 6; i++) {
        const dx = -4 + (i % 3) * 3.4,
          dy = -2 + Math.floor(i / 3) * 4;
        E(dx, dy, 1.2, 1, 0.6, 0.7, '#e8dfc9');
        E(dx + 1, dy, 1.5, 0.36, 0.34, 0.38, '#b1a58c');
        for (const sign of [-1, 1]) B(dx + sign * 0.55, dy - 0.4, 0.1, 0.16, 0.16, 0.8, '#a89b7b', 0);
      }
      break;
    case 'rings':
      for (let i = 0; i < 24; i++) {
        C(-5 + (i % 4) * 3.3, -5 + Math.floor(i / 4) * 2, 0.1, 0.4, 0.1, '#8e8a79', 10, 0.4);
        C(-5 + (i % 4) * 3.3, -5 + Math.floor(i / 4) * 2, 0.2, 0.24, 0.02, '#bdb197');
      }
      break;
    case 'hooks':
      for (let i = 0; i < 8; i++) {
        const dx = -5 + (i % 4) * 3,
          dy = -2 + Math.floor(i / 4) * 4;
        B(dx, dy, 0, 0.45, 0.45, 4.5, STONE3);
        m.beam([x + dx * s, z + 4 * s, y + dy * s], [x + (dx + 1) * s, z + 4 * s, y + dy * s], 0.06 * s, '#8c8975');
      }
      B(-5, -1, 2, 11, 2, 0.4, STONE3);
      break;
    case 'lamps':
      for (const dx of [-5, 5])
        for (const dy of [-3, 3]) {
          C(dx, dy, 0, 0.2, 6, GOLD3, 10, 0.16, 5);
          C(dx, dy, 6, 0.6, 0.25, GOLD3, 12, 0.8, 5);
        }
      break;
    case 'watch':
    case 'door':
      arch3(m, x - 4 * s, y - s, z, 8 * s, 2 * s, 8 * s, STONE3, 'x');
      break;
    case 'shofarot':
      for (let i = 0; i < 13; i++) {
        C(-6 + (i % 5) * 3, -4 + Math.floor(i / 5) * 3.5, 0, 0.85, 2.5, GOLD3, 10, 0.22, 5);
      }
      break;
    case 'keys':
      table();
      for (let i = 0; i < 4; i++)
        m.beam(
          [x + (-2 + i * 1.4) * s, z + 3 * s, y - s],
          [x + (-2 + i * 1.4) * s, z + 3 * s, y + s],
          0.07 * s,
          GOLD3,
          6,
          5,
        );
      break;
    case 'lottery':
      B(-3, -2, 0.1, 6, 4, 0.15, '#bfae8d', 2);
      break;
    default:
      table();
      scroll(-1, -1, 2.9);
  }
}
function buildRoom3() {
  const m = new Mesh3D(),
    r = ROOM_BY_ID.get(roomView);
  if (!r || (r.id === 'inner' && !holyAccess())) return m.finish();
  const style = roomStyle(r),
    eye = scene3d.eye || [70, 60, 70],
    outdoor = OUTDOOR_ROOMS.has(r.id),
    wallHeight = outdoor ? 1.7 : 9;
  m.box(5, 5, -0.8, 48, 32, 1, style.floor, 2);
  for (const [side, x, y, w, d] of [
    ['north', 5, 5, 48, 0.75],
    ['south', 5, 36.25, 48, 0.75],
    ['west', 5, 5, 0.75, 32],
    ['east', 52.25, 5, 0.75, 32],
  ]) {
    const near =
        (side === 'west' && eye[0] < 28) ||
        (side === 'east' && eye[0] >= 28) ||
        (side === 'north' && eye[2] < 21) ||
        (side === 'south' && eye[2] >= 21),
      h = near && view.interior ? 0.55 : wallHeight;
    m.box(x, y, 0.2, w, d, h, style.wall);
    m.box(x - 0.12, y - 0.12, h + 0.2, w + 0.24, d + 0.24, 0.25, '#e0d3b4');
    if (h > 3) {
      if (w > 5) for (let i = 0; i < 3; i++) m.box(x + 9 + i * 12, y - 0.05, 4, 1.6, 0.9, 3, '#8ca599', 0);
      else for (let i = 0; i < 3; i++) m.box(x - 0.05, y + 6 + i * 8, 4, 0.9, 1.5, 3, '#8ca599', 0);
    }
  }
  if (!view.interior && !outdoor) m.box(5, 5, 9.4, 48, 32, 0.5, '#cab99a');
  for (const [xx, yy] of [
    [7, 7],
    [50, 7],
    [7, 34],
    [50, 34],
  ]) {
    m.cylinder(xx, yy, 0.3, 0.43, outdoor ? 3 : 7.7, style.wall, 12, 0.36, 1);
    m.box(xx - 0.6, yy - 0.6, outdoor ? 3.1 : 7.8, 1.2, 1.2, 0.5, STONE3);
  }
  royalRoomDecor3(m, r);
  tribalGateRoomWorld3(m, r);
  r.fixtures.forEach((f, i) => {
    const start = m.data.length / 10;
    modelFixture3(m, f);
    if (f.type === 'gatehouse' && r.gate.axis !== 'east') {
      const a = r.gate.axis === 'north' ? -Math.PI / 2 : Math.PI / 2,
        c = Math.cos(a),
        sn = Math.sin(a);
      for (let k = start * 10; k < m.data.length; k += 10) {
        const dx = m.data[k] - f.x,
          dy = m.data[k + 2] - f.y,
          nx = m.data[k + 3],
          ny = m.data[k + 5];
        m.data[k] = f.x + dx * c - dy * sn;
        m.data[k + 2] = f.y + dx * sn + dy * c;
        m.data[k + 3] = nx * c - ny * sn;
        m.data[k + 5] = nx * sn + ny * c;
      }
    }
    const large = [
        'council',
        'studyhall',
        'basin',
        'reservoir',
        'aqueductsection',
        'hillside',
        'portal',
        'gatehouse',
        'cityportal',
        'citywall',
        'cedargrove',
        'cedarpergola',
        'eastbridge',
      ].includes(f.type),
      radius = large
        ? ['council', 'eastbridge'].includes(f.type)
          ? 19
          : f.type === 'gatehouse'
            ? 22
            : 14
        : ['scrollrack', 'reading', 'marketstall', 'beds', 'bench'].includes(f.type)
          ? 10
          : 5;
    m.target(
      String(i),
      [f.x - radius, f.y - (f.type === 'gatehouse' ? 22 : large ? 10 : 5), 0.1],
      [
        f.x + radius,
        f.y + (f.type === 'gatehouse' ? 22 : large ? 10 : 5),
        ['portal', 'cityportal'].includes(f.type)
          ? 18
          : f.type === 'citywall'
            ? 12
            : f.type === 'cedargrove'
              ? 10
              : large
                ? 7
                : 6,
      ],
      'fixture',
      i,
    );
    m.targets[m.targets.length - 1].range = [start, m.data.length / 10];
    m.label(
      String(i),
      f.title,
      f.x,
      f.y,
      ['portal', 'cityportal'].includes(f.type) ? 18 : f.type === 'citywall' ? 13 : f.type === 'cedargrove' ? 11 : 8,
      'fixture',
      i,
    );
  });
  return m.finish();
}
function buildRoomMotion3() {
  const m = new Mesh3D(),
    r = ROOM_BY_ID.get(roomView);
  if (!r || (r.id === 'inner' && !holyAccess())) return m.finish();
  const time = roomAnimation.clock;
  for (const state of roomWorkStates()) {
    human3(m, { id: state.job.id + 3, role: state.job.role }, state.x, state.y, 0.25, state, 1, time);
    if (state.working && ['incense', 'pan'].includes(state.job.fixture.type)) {
      const f = state.job.fixture;
      for (let i = 0; i < 5; i++) {
        const u = (time * 0.18 + i / 5) % 1;
        m.ellipsoid(f.x + Math.sin(i) * 0.4, f.y, 4 + u * 4, 0.35 + u * 0.3, 0.3, 0.4, '#b9b9a3', 6, 4);
      }
    }
  }
  for (const f of r.fixtures) {
    if (['council', 'studyhall'].includes(f.type)) {
      const n = f.type === 'council' ? 71 : 15,
        rx = f.type === 'council' ? 17 : 14,
        ry = f.type === 'council' ? 10 : 8;
      for (let i = 0; i < n; i++) {
        const a = Math.PI * 0.06 + (i / (n - 1)) * Math.PI * 0.88;
        human3(
          m,
          { id: 400 + i, role: 'judge' },
          f.x + Math.cos(a) * rx,
          f.y - Math.sin(a) * ry,
          1,
          { moving: false, working: i === Math.floor(time / 2.5) % n },
          0.65,
          time,
          true,
        );
      }
      if (f.type === 'council')
        for (let k = 0; k < 3; k++)
          for (let i = 0; i < 6; i++)
            human3(
              m,
              { id: 480 + k * 6 + i, role: 'scholar' },
              f.x - 7 + i * 2.7,
              f.y + 3.4 + k * 2.4,
              0.65,
              { moving: false },
              0.58,
              time,
              true,
            );
    }
    if (['hearth', 'oven', 'pots'].includes(f.type) && (f.type === 'hearth' || roomEffectActive(f.type)))
      fire3(m, f.x, f.y, 3.5, time, 1.2);
    if (f.type === 'lamps' && events[activeIndex()].site === 'women')
      for (const dx of [-5, 5]) for (const dy of [-3, 3]) fire3(m, f.x + dx, f.y + dy, 6.3, time, 0.8);
    if (f.type === 'pilgrimsteps')
      for (let i = 0; i < 8; i++) {
        const u = (time * 0.025 + i / 8) % 1;
        human3(
          m,
          { id: 510 + i, role: 'visitor' },
          f.x - 3 + (i % 3) * 3,
          f.y + 6 - u * 12,
          u * 4 + 0.2,
          { moving: roomAnimation.running },
          0.8,
          time,
        );
      }
  }
  if (r.id === 'levi' || r.id === 'instruments') {
    const count = r.id === 'levi' ? 12 : 4;
    for (let i = 0; i < count; i++)
      human3(
        m,
        SINGERS[i],
        17 + (i % 6) * 3.3,
        11 + Math.floor(i / 6) * 4,
        0.3,
        { moving: false, working: i % 3 === Math.floor(time) % 3 },
        0.9,
        time,
      );
    for (let i = 0; i < 6; i++) {
      human3(m, MUSICIANS[i], 17 + i * 4, 25, 0.3, { moving: false, working: true }, 1, time);
      instrument3(m, MUSICIANS[i].instrument, 17.7 + i * 4, 25.3, 1.4, 0.9);
    }
  }
  if (r.id === 'nitzotz') {
    human3(m, { id: 178, role: 'priestguard' }, 27, 19, 5.8, { moving: false }, 1, time);
    human3(m, { id: 145, role: 'leviguard' }, 23, 26, 0.3, { moving: false }, 1, time);
  }
  if (r.gate || ['westPortal', 'eastPortal', 'nicanor'].includes(r.id))
    human3(m, { id: 144, role: r.external ? 'guard' : 'leviguard' }, 15, 30, 0.3, { moving: false }, 1, time);
  royalRoomMotion3(m, r, time);
  eastBridgeRoomMotion3(m, r, time);
  tribalGateRoomMotion3(m, r, time);
  return m.finish();
}

// Limestone civic walls and a cedar/limestone palace proposal on the David ridge.

export { buildRoom3, buildRoomMotion3, instrument3, modelFixture3 };
