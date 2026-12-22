// 2D-Darstellung der Räume
import './stammesstrasse.js'; // legt die Auswertungsreihenfolge fest – muss der erste Import bleiben
import { places, sunlight } from '../simulation/tagesablauf.js';
import { activeIndex, events, sim } from '../simulation/engine.js';
import { ROOM_BY_ID } from '../data/raeume.js';
import { activity, fixtureDetail, holyAccess, openRoom, roomView, selectedFixture } from '../ui/raumpanel.js';
import {
  councilSpeaker,
  drawWorkEffect,
  drawWorkingActor,
  prepareRoomAnimation,
  roomAnimation,
  roomEffectActive,
  roomWorkStates,
  sceneTime,
} from '../simulation/raumarbeit.js';
import {
  DPR,
  H,
  W,
  camera,
  ctx,
  elevated,
  flame,
  glow,
  lineWorld,
  point,
  poly,
  rect,
  scale,
  setScale,
  textAt,
  view,
} from '../ui/karte.js';
import { drawHuman, roomArchitecture, roomFloor, roomLight, roomStyle, storageFixture } from './figuren2d.js';
import { drawGatehouse, drawRoomService } from './tore-wachen.js';
import { drawEnvironmentFixture } from './landschaft.js';

const roomHits = [],
  roomCamera = { zoom: 1, x: 0, y: 0 };
function roomObject(f, active) {
  const x = f.x,
    y = f.y,
    gold = '#d9b15b',
    bronze = '#b99b63',
    ivory = '#d6ceb6',
    green = '#86948b',
    s = scale * camera.zoom;
  if (drawEnvironmentFixture(f)) return;
  switch (f.type) {
    case 'gatehouse': {
      drawGatehouse(f);
      break;
    }
    case 'keys': {
      elevated(x - 4, y - 3, 8, 6, 0.65, 0, '#d7d1be', '#b4ae9c', '#c2bba7');
      for (let i = 0; i < 4; i++) {
        const p = point(x - 2 + i * 1.5, y, 1);
        ctx.strokeStyle = '#c8a459';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, 7);
        ctx.moveTo(p.x, p.y + 4);
        ctx.lineTo(p.x + 5, p.y + 10);
        ctx.lineTo(p.x + 8, p.y + 8);
        ctx.stroke();
      }
      break;
    }
    case 'shofarot': {
      for (let i = 0; i < 13; i++) {
        const xx = x - 6 + (i % 5) * 3,
          yy = y - 4 + Math.floor(i / 5) * 3.5;
        poly(
          [
            [xx - 1, yy - 1, 0],
            [xx + 1, yy - 1, 0],
            [xx + 1, yy + 1, 0],
            [xx - 1, yy + 1, 0],
          ],
          gold,
        );
        poly(
          [
            [xx - 1, yy + 1, 0],
            [xx + 1, yy + 1, 0],
            [xx + 0.35, yy + 0.35, 3],
            [xx - 0.35, yy + 0.35, 3],
          ],
          '#b29353',
        );
        poly(
          [
            [xx + 1, yy - 1, 0],
            [xx + 1, yy + 1, 0],
            [xx + 0.35, yy + 0.35, 3],
            [xx + 0.35, yy - 0.35, 3],
          ],
          '#c6a760',
        );
        rect(xx - 0.35, yy - 0.35, 0.7, 0.7, 3, '#625136', '#e0be72');
      }
      break;
    }
    case 'menorah': {
      const p = point(x, y, 5);
      ctx.strokeStyle = '#e1bc64';
      ctx.lineWidth = 3 * camera.zoom;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y + 4 * s);
      ctx.lineTo(p.x, p.y - 5 * s);
      for (let i = 1; i <= 3; i++) {
        ctx.moveTo(p.x - i * 1.4 * s, p.y - 4.5 * s);
        ctx.quadraticCurveTo(p.x - i * 1.4 * s, p.y + i * 0.2 * s, p.x, p.y + i * 0.2 * s);
        ctx.quadraticCurveTo(p.x + i * 1.4 * s, p.y + i * 0.2 * s, p.x + i * 1.4 * s, p.y - 4.5 * s);
      }
      ctx.stroke();
      elevated(x - 1.4, y - 1, 2.8, 2, 0.7, 0, gold);
      for (let i = -3; i <= 3; i++) {
        const px = p.x + i * 1.4 * s;
        ctx.fillStyle = '#ebd58c';
        ctx.fillRect(px - s * 0.35, p.y - 4.7 * s, s * 0.7, s * 0.25);
        if (sim.h > sunlight(sim.iso).set || active || sim.h < sunlight(sim.iso).rise) {
          ctx.fillStyle = '#ffdf8a';
          ctx.beginPath();
          ctx.ellipse(px, p.y - 5.5 * s, 0.3 * s, 0.8 * s * (1 + Math.sin(sceneTime() * 6 + i) * 0.1), 0, 0, 7);
          ctx.fill();
        }
      }
      break;
    }
    case 'breadtable':
    case 'goldtable':
    case 'marbletable': {
      const c = f.type === 'marbletable' ? '#ddd8c6' : gold;
      for (const dx of [-3, 3]) for (const dy of [-1.5, 1.5]) elevated(x + dx, y + dy, 0.6, 0.6, 3, 0, c);
      elevated(x - 3.5, y - 2, 7, 4, 0.5, 3, c, '#b69a57', '#ac9053');
      if (f.type === 'breadtable')
        for (let stack = 0; stack < 2; stack++)
          for (let i = 0; i < 6; i++)
            elevated(x - 2 + stack * 3, y - 0.8, 1.8, 1.6, 0.3, 3.6 + i * 0.35, '#dfc08e', '#b69b6e', '#bca476');
      if (f.type === 'breadtable')
        for (let i = 0; i < 2; i++) elevated(x - 2 + i * 4, y - 1.7, 0.8, 0.65, 0.6, 3.6, '#e7cc89');
      break;
    }
    case 'incense': {
      elevated(x - 1.6, y - 1.6, 3.2, 3.2, 4, 0, gold, '#b38e46', '#a7813c');
      for (let i = 0; i < 4; i++)
        elevated(x - 1.6 + (i % 2) * 2.6, y - 1.6 + Math.floor(i / 2) * 2.6, 0.6, 0.6, 1, 4, gold);
      rect(x - 1.1, y - 1.1, 2.2, 2.2, 4.1, '#a66b3c');
      if (roomEffectActive('incense')) smokeAt(x, y, 5);
      break;
    }
    case 'curtain': {
      poly(
        [
          [x, y - 8, 0],
          [x, y + 8, 0],
          [x, y + 8, 10],
          [x, y - 8, 10],
        ],
        '#8c6070',
        '#c09a81',
      );
      for (let j = 0; j < 12; j++)
        lineWorld(
          [
            [x + 0.05, y - 7 + j * 1.25, 0],
            [x + 0.05, y - 7 + j * 1.25, 10],
          ],
          j % 2 ? '#b48691' : '#684757',
          1,
        );
      const q = point(x, y, 5);
      ctx.font = 'bold 12px Segoe UI';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#e4c18c';
      ctx.fillText(f.target === 'inner' ? (holyAccess() ? 'YOM KIPPUR' : 'VERSCHLOSSEN') : 'PAROCHET', q.x, q.y);
      break;
    }
    case 'stone': {
      elevated(x - 4, y - 3, 8, 6, 0.7, 0, '#a59a85', '#817965', '#8b806b');
      break;
    }
    case 'pan': {
      elevated(x - 1.4, y - 1, 2.8, 2, 0.6, 0.8, gold, '#aa8242', '#ad8444');
      lineWorld(
        [
          [x + 1, y, 1.5],
          [x + 5, y, 1.5],
        ],
        '#d5b46d',
        3,
      );
      const title = events[activeIndex()].desc;
      if (roomEffectActive('stone') || roomEffectActive('pan')) smokeAt(x, y, 2);
      break;
    }
    case 'hearth':
    case 'oven':
    case 'pots': {
      elevated(x - 3, y - 2.4, 6, 4.8, 3.5, 0, '#c4b18b', '#998367', '#a78d6a');
      const q = point(x + 1, y + 2.5, 1.8);
      ctx.fillStyle = '#4d3425';
      ctx.fillRect(q.x - 1.3 * s, q.y - 1.3 * s, 2.6 * s, 2.6 * s);
      if (f.type === 'hearth' || active) {
        flame(x - 0.8, y + 0.3, 3.7, true);
        flame(x + 0.9, y, 3.7, true);
        glow(x, y, 3.7, 40, '#ffbe5c44');
      }
      if (f.type === 'pots') elevated(x - 2, y - 1.5, 4, 3, 2, 3.5, '#6e6b59', '#4d5449', '#575a4c');
      break;
    }
    case 'bath':
    case 'vats': {
      rect(x - 5, y - 3.5, 10, 7, 0.2, '#566f73', '#b9b295');
      for (const [xx, yy, w, d] of [
        [x - 5, y - 3.5, 10, 0.5],
        [x - 5, y + 3, 10, 0.5],
        [x - 5, y - 3.5, 0.5, 7],
        [x + 4.5, y - 3.5, 0.5, 7],
      ])
        elevated(xx, yy, w, d, 0.9, 0, ivory);
      for (let j = 0; j < 5; j++)
        lineWorld(
          [
            [x - 4, y - 2.5 + j * 1.1, 0.3],
            [x + 4, y - 2.5 + j * 1.1, 0.3],
          ],
          `rgba(180,211,203,${0.35 + Math.sin(sceneTime() * 2 + j) * 0.1})`,
          0.7,
        );
      for (let j = 0; j < 3; j++) rect(x - 4.7 + j, y - 2.7, 1, 5, 0.4 + j * 0.15, '#86a3a0');
      break;
    }
    case 'well':
    case 'wheel':
    case 'kiyor': {
      const p = point(x, y, 3),
        r = 3 * s;
      ctx.fillStyle = f.type === 'kiyor' ? bronze : ivory;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, r, r * 0.45, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#577e7a';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y - 2, r * 0.65, r * 0.28, 0, 0, 7);
      ctx.fill();
      if (f.type === 'kiyor') {
        elevated(x - 1, y - 1, 2, 2, 3, 0, bronze);
        for (let j = 0; j < 12; j++) {
          const t = (j * Math.PI) / 6;
          ctx.fillStyle = '#d7be80';
          ctx.beginPath();
          ctx.arc(p.x + Math.cos(t) * r * 0.8, p.y + Math.sin(t) * r * 0.36, 1.5, 0, 7);
          ctx.fill();
        }
      } else {
        const q = point(x + 3, y, 6);
        ctx.strokeStyle = '#947545';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(q.x, q.y, 2.3 * s, 0, 7);
        ctx.stroke();
        for (let j = 0; j < 8; j++) {
          const t = (j * Math.PI) / 4 + (active ? sceneTime() * 0.3 : 0);
          ctx.beginPath();
          ctx.moveTo(q.x, q.y);
          ctx.lineTo(q.x + Math.cos(t) * 2.3 * s, q.y + Math.sin(t) * 2.3 * s);
          ctx.stroke();
        }
        lineWorld(
          [
            [x, y, 1],
            [x, y, 8],
          ],
          '#806e4c',
          2,
        );
      }
      break;
    }
    case 'council': {
      const time = roomAnimation.clock,
        spokesperson = councilSpeaker(time),
        payis = activity(ROOM_BY_ID.get('gazit')).active && /Payis/.test(events[activeIndex()].title),
        seats = [];
      for (let i = 0; i < 71; i++) {
        const theta = Math.PI * 0.04 + (i / 70) * Math.PI * 0.92;
        seats.push({
          i,
          x: x + Math.cos(theta) * 17,
          y: y - Math.sin(theta) * 10,
        });
      }
      seats.sort((a, b) => a.x + a.y - b.x - b.y);
      for (const c of seats) {
        elevated(c.x, c.y, 0.9, 1.15, 1.1, 0, '#b9a47e', '#8b7758', '#998567');
      }
      if (!payis)
        for (const c of seats)
          drawHuman({ id: c.i, role: 'judge' }, c.x + 0.45, c.y + 0.5, {
            factor: 0.36,
            seated: true,
            z: 1,
            speaking: c.i === spokesperson,
            moving: false,
            selected: c.i === spokesperson,
            face: c.x > x ? -1 : 1,
          });
      for (let j = 0; j < 3; j++) {
        elevated(x - 8, y + 3 + j * 2.4, 16, 0.9, 0.65, 0, '#b9aa8d', '#a09176', '#a8997e');
        if (!payis)
          for (let k = 0; k < 6; k++)
            drawHuman({ id: 80 + k + j * 6, role: 'scholar' }, x - 7 + k * 2.7, y + 3.4 + j * 2.4, {
              factor: 0.43,
              seated: true,
              z: 0.7,
              moving: false,
              speaking: k === (Math.floor(time / 4) + j) % 6,
              face: 1,
            });
      }
      break;
    }

    case 'rings': {
      for (let i = 0; i < 24; i++) {
        const p = point(x - 5 + (i % 4) * 3.3, y - 5 + Math.floor(i / 4) * 2, 0);
        ctx.strokeStyle = '#8b806a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, s * 0.6, s * 0.3, 0, 0, 7);
        ctx.stroke();
      }
      break;
    }
    case 'hooks': {
      for (let i = 0; i < 8; i++) {
        const xx = x - 5 + (i % 4) * 3,
          yy = y - 2 + Math.floor(i / 4) * 4;
        elevated(xx, yy, 0.45, 0.45, 5, 0, ivory);
        lineWorld(
          [
            [xx, yy, 4],
            [xx + 1, yy, 4],
            [xx + 1, yy, 3.6],
          ],
          '#6b6652',
          1.5,
        );
      }
      elevated(x - 5, y - 1, 11, 2, 0.4, 2, '#d0cbbb');
      break;
    }
    case 'sheep': {
      for (let i = 0; i < 6; i++) {
        const px = x - 4 + (i % 3) * 3.2,
          py = y - 2 + Math.floor(i / 3) * 4,
          p = point(px, py, 0.8),
          bob = Math.sin(sceneTime() * 1.5 + i) * camera.zoom * 0.8;
        ctx.fillStyle = '#f0e4c7';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, 9 * camera.zoom, 5 * camera.zoom, 0, 0, 7);
        ctx.fill();
        ctx.fillStyle = '#b2a68c';
        ctx.beginPath();
        ctx.arc(p.x + 8 * camera.zoom, p.y - 1 + bob, 3 * camera.zoom, 0, 7);
        ctx.fill();
        ctx.strokeStyle = '#988c73';
        ctx.lineWidth = 1.5 * camera.zoom;
        for (const dx of [-5, 5]) {
          ctx.beginPath();
          ctx.moveTo(p.x + dx * camera.zoom, p.y + 2 * camera.zoom);
          ctx.lineTo(p.x + dx * camera.zoom, p.y + 6 * camera.zoom);
          ctx.stroke();
        }
      }
      break;
    }
    case 'spices': {
      for (let i = 0; i < 11; i++) {
        const xx = x - 5 + (i % 4) * 3,
          yy = y - 3 + Math.floor(i / 4) * 3.2;
        elevated(xx, yy, 2.2, 2.2, 0.8, 0, ['#9b784b', '#a78e64', '#697448', '#b37e4e'][i % 4]);
        const p = point(xx + 1, yy + 1, 1);
        ctx.fillStyle = '#d6bb84';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, 3 * camera.zoom, 1.5 * camera.zoom, 0, 0, 7);
        ctx.fill();
      }
      break;
    }
    case 'mortar': {
      elevated(x - 3, y - 2, 6, 4, 2.5, 0, '#baab8b');
      const p = point(x, y, 3);
      ctx.fillStyle = '#756f58';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, 2 * s, s, 0, 0, 7);
      ctx.fill();
      lineWorld(
        [
          [x, y, 3],
          [x + 2, y, 7 + (active ? Math.sin(sceneTime() * 5) * 0.5 : 0)],
        ],
        '#9d8052',
        4,
      );
      break;
    }
    case 'beds':
    case 'bench': {
      for (let j = 0; j < 3; j++) {
        elevated(x - 6 + j * 4, y - 2, 3, 5, 1.2, 0, '#b8ae94');
        if (f.type === 'beds') {
          rect(x - 5.8 + j * 4, y - 1.8, 2.6, 4.5, 1.3, '#b9b59e');
          rect(x - 5.8 + j * 4, y - 1.8, 2.6, 1.1, 1.4, '#e1d7be');
        }
      }
      break;
    }
    case 'clothes':
    case 'hides':
    case 'loom': {
      elevated(x - 5, y - 1, 10, 2, 1, 0, '#b29b72');
      for (let j = 0; j < 4; j++) {
        const xx = x - 4 + j * 2.5;
        lineWorld(
          [
            [xx, y, 1],
            [xx, y, 7],
          ],
          '#99845f',
          2,
        );
        poly(
          [
            [xx - 0.9, y + 0.2, 2],
            [xx + 0.9, y + 0.2, 2],
            [xx + 0.9, y + 0.2, 6],
            [xx - 0.9, y + 0.2, 6],
          ],
          f.type === 'hides' ? '#a68557' : j === 3 ? '#b6904c' : '#e5dac4',
          '#96856f',
        );
        if (f.type === 'loom')
          for (let k = 0; k < 8; k++)
            lineWorld(
              [
                [xx - 0.8 + k * 0.2, y + 0.25, 2],
                [xx - 0.8 + k * 0.2, y + 0.25, 6],
              ],
              '#c5ab86',
              0.6,
            );
      }
      break;
    }
    case 'chests':
    case 'stones':
    case 'logs':
    case 'sacks':
    case 'shelves':
    case 'jars':
    case 'vessels':
    case 'instruments': {
      storageFixture(f);
      break;
    }

    case 'steps':
    case 'stairs':
    case 'ramp': {
      const n = f.type === 'steps' ? 15 : f.type === 'ramp' ? 1 : 7;
      for (let j = 0; j < n; j++) rect(x - 4, y - 3 + j * (6 / n), 8, 6 / n, (n - j) * 0.22, '#c3b797', '#aa9c7d');
      if (f.type === 'ramp')
        poly(
          [
            [x - 4, y - 4, 3],
            [x + 4, y - 4, 3],
            [x + 4, y + 4, 0],
            [x - 4, y + 4, 0],
          ],
          '#bba888',
        );
      break;
    }
    case 'altar': {
      elevated(x - 5, y - 4, 10, 8, 5, 0, '#c6baa1', '#a6977b', '#b2a387');
      rect(x - 4, y - 3, 8, 6, 5.1, '#68513d');
      for (let i = 0; i < 4; i++) elevated(x - 5 + (i % 2) * 9, y - 4 + Math.floor(i / 2) * 7, 1, 1, 1, 5, '#d0c3a9');
      flame(x - 1, y, 5.5);
      flame(x + 2, y + 1, 5.5);
      smokeAt(x, y, 6);
      break;
    }
    case 'door':
    case 'watch': {
      elevated(x - 4, y - 1, 1, 2, 9, 0, ivory);
      elevated(x + 3, y - 1, 1, 2, 9, 0, ivory);
      elevated(x - 4, y - 1, 8, 2, 1, 9, ivory);
      if (f.type === 'watch') elevated(x - 3, y - 1, 6, 3, 0.7, 5, '#b4a584');
      break;
    }
    case 'lottery': {
      const payis = activity(ROOM_BY_ID.get('gazit')).active && /Payis/.test(events[activeIndex()].title);
      if (payis) {
        for (let i = 0; i < 13; i++) {
          const t = (i / 13) * 2 * Math.PI;
          drawHuman({ id: i, role: 'priest' }, x + Math.cos(t) * 4, y + Math.sin(t) * 3, {
            factor: 0.7,
            moving: false,
            speaking: Math.floor(roomAnimation.clock) % 13 === i,
          });
        }
      } else {
        rect(x - 3, y - 2, 6, 4, 0.2, '#bbad8f', '#95896e');
        lineWorld(
          [
            [x - 2, y, 1],
            [x + 2, y, 1],
          ],
          '#9b8c6d',
          1,
        );
      }
      break;
    }

    case 'lamps': {
      for (let i = 0; i < 4; i++) {
        const xx = x - 5 + (i % 2) * 10,
          yy = y - 3 + Math.floor(i / 2) * 6;
        elevated(xx, yy, 0.8, 0.8, 7, 0, bronze);
        if (active || events[activeIndex()].site === 'women') {
          flame(xx + 0.4, yy + 0.4, 7);
          glow(xx, yy, 7, 45, '#ffcc7766');
        }
      }
      break;
    }
    default: {
      elevated(x - 4, y - 2, 8, 4, 0.5, 2.7, '#b7a079', '#9a805b', '#a48a62');
      for (const dx of [-3, 3]) for (const dy of [-1.5, 1.5]) elevated(x + dx, y + dy, 0.5, 0.5, 2.7, 0, '#a18a64');
      if (['scrolls', 'desk', 'inspection', 'tools', 'keys'].includes(f.type)) {
        for (let i = 0; i < 3; i++)
          elevated(
            x - 2 + i * 1.8,
            y - 1,
            1.4,
            2,
            0.2,
            3.3,
            f.type === 'tools' ? '#858b7e' : f.type === 'keys' ? gold : '#dbcfad',
          );
      }
    }
  }
}
function smokeAt(x, y, z) {
  for (let i = 0; i < 8; i++) {
    const t = (sceneTime() * 0.23 + i * 0.13) % 1,
      p = point(x + Math.sin(t * 5 + i) * 0.6, y, z + t * 9);
    ctx.fillStyle = `rgba(221,213,186,${(1 - t) * 0.35})`;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 3 + t * 10, 2 + t * 7, 0, 0, 7);
    ctx.fill();
  }
}
function drawRoom(dt) {
  const r = ROOM_BY_ID.get(roomView);
  if (!r) return;
  if (r.id === 'inner' && !holyAccess()) {
    openRoom('heichal', { auto: true });
    return;
  }
  prepareRoomAnimation(r);
  const a = activity(r),
    old = { scale, ...camera };
  setScale(Math.min(W / 82, H / 70));
  camera.zoom = roomCamera.zoom;
  camera.x = roomCamera.x;
  camera.y = roomCamera.y;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const style = roomStyle(r),
    bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#1c2b2c');
  bg.addColorStop(1, '#344339');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  roomFloor(r, style);
  roomArchitecture(r, style);
  if (r.id === 'inner') {
    rect(8, 8, 43, 26, 0.3, '#bdaf8d');
    lineWorld(
      [
        [7, 7, 7],
        [7, 35, 7],
      ],
      '#d5ba86',
      3,
    );
  }
  if (r.id === 'gazit') rect(12, 10, 33, 20, 0.3, '#d0c3a3');
  roomHits.length = 0;
  const fixtures = r.fixtures.map((f, i) => ({ f, i })).sort((a, b) => a.f.x + a.f.y - b.f.x - b.f.y);
  for (const { f, i } of fixtures) {
    roomObject(f, roomEffectActive(f.type));
    const p = point(f.x, f.y, 0),
      label = point(f.x, f.y, 11);
    roomHits.push({
      i,
      x: p.x,
      y: p.y - 20,
      w: f.type === 'council' ? 150 : 70,
      h: f.type === 'council' ? 110 : 80,
      labelX: label.x,
      labelY: label.y,
    });
    if (selectedFixture === i) {
      ctx.strokeStyle = '#f4dc9d';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, 45 * camera.zoom, 20 * camera.zoom, 0, 0, 7);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  const workStates = roomWorkStates().sort((a, b) => a.x + a.y - b.x - b.y);
  for (const state of workStates) drawWorkEffect(state);
  for (const state of workStates) drawWorkingActor(state);
  drawRoomService(r);
  roomLight(r);
  for (const { f, i } of fixtures) {
    if (view.labels) {
      textAt(f.title, f.x, f.y, 11, selectedFixture === i ? '#ffeab4' : '#ede1c2', 10, true);
    }
  }
  for (let i = 0; i < r.connections.length; i++) {
    const id = r.connections[i],
      rr = ROOM_BY_ID.get(id),
      x = 11 + i * 6,
      y = 36;
    const p = point(x, y, 1);
    rect(x - 2, y - 1, 4, 2, 0.5, id === 'inner' && !holyAccess() ? '#796675' : '#9da388', '#68745e');
    roomHits.push({ target: id, x: p.x, y: p.y, w: 22, h: 17 });
    if (r.connections.length <= 4)
      textAt(id === 'inner' && !holyAccess() ? 'Gesperrt' : '→', x, y, 1, '#f1e5c6', 10, false);
  }
  ctx.font = '11px Segoe UI';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#d4c5a4';
  ctx.fillText(style.title, 20, 55);
  ctx.font = '11px Segoe UI';
  ctx.fillStyle = '#d6cba9';
  ctx.textAlign = 'left';
  ctx.fillText('Innenansicht · Einrichtungen anklicken', 20, H - 47);
  ctx.textAlign = 'right';
  ctx.fillText(roomAnimation.running ? '● Raumanimation läuft' : 'Ⅱ Raumanimation angehalten', W - 20, H - 47);
  setScale(old.scale);
  camera.zoom = old.zoom;
  camera.x = old.x;
  camera.y = old.y;
}
function insidePolygon(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i],
      b = poly[j];
    if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}
function footprintHit(x, y) {
  for (let i = places.length - 1; i >= 0; i--) {
    const p = places[i],
      verts = [
        [p.x, p.y, 0],
        [p.x + p.w, p.y, 0],
        [p.x + p.w, p.y + p.d, 0],
        [p.x, p.y + p.d, 0],
        [p.x, p.y, p.h],
        [p.x + p.w, p.y, p.h],
        [p.x + p.w, p.y + p.d, p.h],
        [p.x, p.y + p.d, p.h],
      ].map((v) => point(...v));
    const surfaces = [
      [4, 5, 6, 7],
      [0, 1, 5, 4],
      [1, 2, 6, 5],
      [2, 3, 7, 6],
    ];
    if (
      surfaces.some((ids) =>
        insidePolygon(
          x,
          y,
          ids.map((j) => verts[j]),
        ),
      )
    )
      return p;
  }
  return null;
}
function roomClick(x, y) {
  for (let i = roomHits.length - 1; i >= 0; i--) {
    const h = roomHits[i],
      nearLabel = h.labelX != null && Math.abs(x - h.labelX) < 85 && Math.abs(y - h.labelY) < 10;
    if (nearLabel || (Math.abs(x - h.x) < h.w / 2 && Math.abs(y - h.y) < h.h / 2)) {
      h.target ? openRoom(h.target) : fixtureDetail(h.i);
      return true;
    }
  }
  return false;
}

// Dependency-free 3D geometry, perspective camera and WebGL depth renderer.

export { drawRoom, footprintHit, insidePolygon, roomCamera, roomClick, smokeAt };
