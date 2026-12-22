// 2D-Raumarchitektur und Figuren
import '../ui/karte.js'; // legt die Auswertungsreihenfolge fest – muss der erste Import bleiben
import { sunlight } from '../simulation/tagesablauf.js';
import { sim } from '../simulation/engine.js';
import { roomView } from '../ui/raumpanel.js';
import { drawCarriedProp, roomEffectActive, sceneTime } from '../simulation/raumarbeit.js';
import { H, W, camera, ctx, elevated, glow, lineWorld, point, poly, rect, scale, textAt } from '../ui/karte.js';

// Materials, light and human figures are illustrative design, not archaeological findings.
const ROOM_STYLES = {
  heichal: {
    floor: '#ded3b6',
    wall: '#cdbf9d',
    edge: '#988868',
    accent: '#d9b55e',
    title: 'Gold · heller Kalkstein · Leinen',
  },
  ulam: {
    floor: '#d5c8aa',
    wall: '#c4b590',
    edge: '#968465',
    accent: '#c5ad74',
    title: 'Vorhalle · Stein · Marmortisch',
  },
  inner: {
    floor: '#ccbb96',
    wall: '#baab87',
    edge: '#85765a',
    accent: '#c7aa6e',
    title: 'Parochet · Stein · gedämpftes Licht',
  },
  gazit: {
    floor: '#c6baa0',
    wall: '#c7bba0',
    edge: '#98866a',
    accent: '#a88757',
    title: 'Beratung · Schriftrollen · Kalkstein',
  },
  moked: {
    floor: '#b7a389',
    wall: '#b5a18a',
    edge: '#83705b',
    accent: '#cb9b59',
    title: 'Feuerwärme · Steinbänke · Nachtwache',
  },
  immersion: {
    floor: '#aebcb1',
    wall: '#b9bfae',
    edge: '#798c83',
    accent: '#85b3ab',
    title: 'Wasser · Stein · Vorbereitung',
  },
  roofbath: {
    floor: '#c2c3b0',
    wall: '#bfc1a9',
    edge: '#8e9780',
    accent: '#96b7aa',
    title: 'Dachbereich · Wasser · Gewänder',
  },
  washing: {
    floor: '#acb6a5',
    wall: '#b9b9a0',
    edge: '#81947f',
    accent: '#8caf9e',
    title: 'Waschplätze · Wasser · Kelim',
  },
  avtinas: {
    floor: '#c4ae88',
    wall: '#c9b58c',
    edge: '#927a58',
    accent: '#c49758',
    title: 'Samanim · Vorratsgefäße · Mörser',
  },
  bread: {
    floor: '#c9b492',
    wall: '#ceba99',
    edge: '#987e5d',
    accent: '#d3ad6c',
    title: 'Solet · Brote · Ofenwärme',
  },
  workshop: {
    floor: '#bcae96',
    wall: '#bdb397',
    edge: '#8e7e64',
    accent: '#aa9369',
    title: 'Webstuhl · Werkzeuge · Holz',
  },
  instruments: {
    floor: '#b9b8a0',
    wall: '#c1baa0',
    edge: '#899380',
    accent: '#b2bd9f',
    title: 'Instrumente · Holz · Musik',
  },
  levi: {
    floor: '#c8c1a8',
    wall: '#c5bfa6',
    edge: '#919884',
    accent: '#9eada4',
    title: 'Duchan · Gesang · Aufstellung',
  },
};
const OUTDOOR_ROOMS = new Set(['altar', 'water', 'slaughter', 'women', 'levi', 'nicanor', 'roofbath']);
function roomStyle(r) {
  return (
    ROOM_STYLES[r.id] || {
      floor: r.group === 'Ezrat Nashim' ? '#c7b697' : '#c6b69a',
      wall: '#c7b899',
      edge: '#928168',
      accent: '#bea071',
      title: 'Kalkstein · Vorräte · täglicher Betrieb',
    }
  );
}
function surfaceShadow(x, y, w, d, h, z = 0) {
  const extent = Math.min(8, h * 0.55);
  poly(
    [
      [x + w, y, z],
      [x + w + extent, y + extent * 0.7, z],
      [x + w + extent, y + d + extent * 0.7, z],
      [x, y + d + extent * 0.7, z],
      [x, y + d, z],
    ],
    '#302b2326',
  );
}
function wallCourses(x, y, w, d, h, z = 0) {
  if (h < 4) return;
  const grout = '#71634c3b',
    light = '#eee0bd38';
  for (let level = 2; level < h; level += 2) {
    lineWorld(
      [
        [x, y + d, z + level],
        [x + w, y + d, z + level],
      ],
      grout,
      0.7,
    );
    lineWorld(
      [
        [x + w, y, z + level],
        [x + w, y + d, z + level],
      ],
      grout,
      0.7,
    );
    lineWorld(
      [
        [x, y + d, z + level + 0.06],
        [x + w, y + d, z + level + 0.06],
      ],
      light,
      0.5,
    );
    const shift = Math.round(level / 2) % 2 ? 2.5 : 0;
    for (let xx = x + shift; xx < x + w; xx += 5)
      lineWorld(
        [
          [xx, y + d, z + level - 1.9],
          [xx, y + d, z + level],
        ],
        grout,
        0.5,
      );
    for (let yy = y + shift; yy < y + d; yy += 5)
      lineWorld(
        [
          [x + w, yy, z + level - 1.9],
          [x + w, yy, z + level],
        ],
        grout,
        0.5,
      );
  }
}
function roomFloor(r, style) {
  rect(2, 2, 56, 40, 0, '#788077');
  surfaceShadow(5, 5, 48, 32, 4);
  rect(5, 5, 48, 32, 0.1, style.floor, style.edge);
  for (let row = 0; row < 8; row++)
    for (let col = 0; col < 12; col++) {
      const x = 5 + col * 4,
        y = 5 + row * 4,
        n = (row * 13 + col * 7) % 11;
      rect(
        x + 0.06,
        y + 0.06,
        3.88,
        3.88,
        0.12,
        n % 3 === 0 ? '#fff9dd0d' : n % 3 === 1 ? '#7e6a4e09' : '#dac9a90a',
        '#88765a26',
      );
      if (n === 2 || n === 6)
        lineWorld(
          [
            [x + 0.5, y + 1, 0.14],
            [x + 2, y + 1.4, 0.14],
            [x + 3.4, y + 1.1, 0.14],
          ],
          '#78654812',
          0.4,
        );
    }
  rect(6.2, 6.2, 46, 1, 0.14, style.accent + '55');
  rect(6.2, 6.2, 1, 29.5, 0.14, style.accent + '55');
  rect(6.2, 35.1, 46, 1, 0.14, style.accent + '55');
  rect(51.2, 6.2, 1, 29.5, 0.14, style.accent + '55');
}
function roomArchitecture(r, style) {
  if (OUTDOOR_ROOMS.has(r.id)) {
    const height = r.id === 'roofbath' ? 2.8 : 1.7;
    elevated(5, 5, 48, 1.2, height, 0, style.wall, style.edge, '#ad9c7f');
    elevated(5, 6.2, 1.2, 30.8, height, 0, style.wall, style.edge, '#ad9c7f');
    elevated(4.9, 4.9, 48.2, 1.4, 0.35, height, '#e0d0b0', style.edge, style.wall);
    elevated(4.9, 6.3, 1.4, 30.8, 0.35, height, '#e0d0b0', style.edge, style.wall);
    rect(6.2, 6.3, 45.8, 1, 0.16, '#48433018');
    return;
  }
  elevated(5, 5, 48, 1.2, 9, 0, style.wall, style.edge, '#ad9c7f');
  wallCourses(5, 5, 48, 1.2, 9);
  elevated(5, 6.2, 1.2, 30.8, 9, 0, style.wall, style.edge, '#ad9c7f');
  wallCourses(5, 6.2, 1.2, 30.8, 9);
  elevated(4.9, 4.9, 48.2, 1.4, 0.5, 8.8, '#e0d0b0', style.edge, style.wall);
  elevated(4.9, 6.3, 1.4, 30.8, 0.5, 8.8, '#e0d0b0', style.edge, style.wall);
  rect(6.2, 6.3, 45.8, 1.1, 0.16, '#48433024');
  rect(6.2, 6.3, 1.2, 29.7, 0.16, '#48433020');
  if (r.id !== 'inner') {
    const daylight = sunlight(sim.iso),
      lit = sim.h > daylight.rise && sim.h < daylight.set;
    const opacity = lit ? 0.16 : 0.06;
    poly(
      [
        [20, 6.3, 0.17],
        [25, 6.3, 0.17],
        [42, 30, 0.17],
        [30, 30, 0.17],
      ],
      `rgba(255,234,179,${opacity})`,
    );
    for (const x of [16, 34]) {
      poly(
        [
          [x, 6.23, 4.2],
          [x + 2, 6.23, 4.2],
          [x + 2, 6.23, 7.5],
          [x, 6.23, 7.5],
        ],
        lit ? '#ede3bc' : '#657c78',
        '#a09070',
      );
      lineWorld(
        [
          [x + 1, 6.25, 4.2],
          [x + 1, 6.25, 7.5],
        ],
        '#87795d',
        1,
      );
    }
  }
  for (const c of [
    [8, 8],
    [50, 8],
  ])
    elevated(c[0] - 0.45, c[1] - 0.45, 0.9, 0.9, 5.5, 0, style.wall, style.edge, style.edge);
}
function roomLight(r) {
  const sun = sunlight(sim.iso),
    night = sim.h < sun.rise || sim.h > sun.set,
    grad = ctx.createRadialGradient(W * 0.5, H * 0.43, 30, W * 0.5, H * 0.5, W * 0.73);
  grad.addColorStop(0, '#17251800');
  grad.addColorStop(1, night ? '#071a2b7a' : '#2e352b44');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  if (night) {
    ctx.fillStyle = '#16323b22';
    ctx.fillRect(0, 0, W, H);
  }
  if (['moked', 'bread', 'chavitin', 'immersion', 'nazir'].includes(r.id)) {
    const f = r.fixtures.find((f) => ['hearth', 'oven', 'pots'].includes(f.type));
    if (f) glow(f.x, f.y, 2, 130, '#e9a74e35');
  }
  if (r.id === 'heichal') {
    const f = r.fixtures.find((f) => f.type === 'menorah');
    if (night || roomEffectActive('menorah')) glow(f.x, f.y, 6, 100, '#f5ce7140');
  }
}
function humanStyle(role, id) {
  const palettes = {
    priest: ['#f1e5cb', '#e6dcc5', '#e9dfc9'],
    gadol: ['#d7b75c', '#bda050', '#e9cd86'],
    levi: ['#90c6d5', '#7aafc6', '#b7d6db'],
    singer: ['#9ccfd6', '#8bbfc8', '#b6d3d7'],
    musician: ['#89b0d4', '#9fc3dd', '#9bb8d6'],
    leviguard: ['#bba778', '#c4b385', '#aa9e79'],
    priestguard: ['#f1e5cb', '#e6dcc5'],
    visitor: ['#b89677', '#ac9671', '#aaa18a', '#bbac91'],
    worker: ['#9da486', '#a0ad95', '#aca387'],
    guard: ['#88998e', '#9aa696'],
    judge: ['#d3c9ae', '#b7b6a1', '#d8d0bb', '#acaa94'],
    scholar: ['#bfc3ac', '#ccc4ab', '#b7b8a2'],
    scribe: ['#b6bcaa', '#bfb59d'],
  };
  return {
    robe: (palettes[role] || palettes.visitor)[id % (palettes[role] || palettes.visitor).length],
    skin: ['#cba985', '#b58d6c', '#d4b38e', '#bc9a79'][id % 4],
    hair: id % 7 === 0 ? '#bbb5a1' : id % 3 === 0 ? '#8a806d' : '#645c4c',
  };
}
function drawHuman(a, x, y, options = {}) {
  const time = options.time ?? sceneTime(),
    base = Math.max(2, scale * camera.zoom),
    s = base * (options.factor ?? 1) * (1 + ((a.id % 3) - 1) * 0.035),
    p = point(x, y, options.z || 0),
    st = options.state,
    seat = options.seated,
    walk = st ? st.moving : options.moving !== false && sim.running,
    working = st?.working || options.speaking,
    stride = walk ? Math.sin(time * 7 + a.id) * 0.42 : 0,
    breath = Math.sin(time * 1.8 + a.id) * s * 0.025,
    face = options.face || 1,
    style = humanStyle(a.role, a.id),
    foot = seat ? -s * 0.32 : 0,
    head = seat ? -1.92 * s : -2.5 * s;
  ctx.fillStyle = '#15201733';
  ctx.beginPath();
  ctx.ellipse(p.x + s * 0.22, p.y + s * 0.22, s * 1.3, s * 0.4, 0, 0, 7);
  ctx.fill();
  ctx.strokeStyle = ['priest', 'gadol', 'priestguard'].includes(a.role) ? style.skin : '#665440';
  ctx.lineWidth = s * 0.28;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(p.x - s * 0.28, p.y - s * 0.45);
  ctx.lineTo(p.x - s * 0.3 + stride * s * 0.4, p.y + foot);
  ctx.moveTo(p.x + s * 0.28, p.y - s * 0.45);
  ctx.lineTo(p.x + s * 0.3 - stride * s * 0.4, p.y + foot);
  ctx.stroke();
  const robe = ctx.createLinearGradient(p.x - s, p.y, p.x + s, p.y);
  robe.addColorStop(0, style.robe);
  robe.addColorStop(0.55, style.robe);
  robe.addColorStop(1, '#a2967c');
  ctx.fillStyle = robe;
  ctx.beginPath();
  ctx.moveTo(p.x - s * 0.62, p.y - s * 0.24);
  ctx.quadraticCurveTo(
    p.x - s * 0.5,
    p.y - 1.45 * s + breath,
    p.x - s * 0.38,
    p.y + (seat ? -1.6 : -2.06) * s + breath,
  );
  ctx.lineTo(p.x + s * 0.36, p.y + (seat ? -1.6 : -2.06) * s + breath);
  ctx.quadraticCurveTo(p.x + s * 0.5, p.y - 1.4 * s, p.x + s * 0.65, p.y - s * 0.24);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#726b5340';
  ctx.lineWidth = 0.55 * camera.zoom;
  for (let k = -1; k <= 1; k++) {
    ctx.beginPath();
    ctx.moveTo(p.x + k * s * 0.22, p.y - 1.2 * s);
    ctx.lineTo(p.x + k * s * 0.38, p.y - s * 0.3);
    ctx.stroke();
  }
  ctx.fillStyle = style.skin;
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + head + breath, s * 0.39, s * 0.49, 0, 0, 7);
  ctx.fill();
  ctx.fillStyle = style.hair;
  ctx.beginPath();
  ctx.ellipse(p.x - face * s * 0.06, p.y + head - s * 0.3 + breath, s * 0.4, s * 0.18, 0, 0, 7);
  ctx.fill();
  if (a.id % 4 !== 2) {
    ctx.fillStyle = style.hair;
    ctx.beginPath();
    ctx.moveTo(p.x - s * 0.32, p.y + head + s * 0.15);
    ctx.lineTo(p.x + face * s * 0.1, p.y + head + s * 0.52);
    ctx.lineTo(p.x + s * 0.32, p.y + head + s * 0.15);
    ctx.fill();
  }
  ctx.fillStyle = style.skin;
  ctx.beginPath();
  ctx.arc(p.x + face * s * 0.39, p.y + head, s * 0.13, 0, 7);
  ctx.fill();
  if (s > 3) {
    ctx.fillStyle = '#514936';
    ctx.fillRect(p.x + face * s * 0.18, p.y + head - s * 0.07, Math.max(0.65, s * 0.08), Math.max(0.65, s * 0.08));
  }
  if (['priest', 'gadol', 'priestguard'].includes(a.role)) {
    ctx.fillStyle = a.role === 'gadol' ? '#d6bc75' : '#f0e7d3';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + head - s * 0.39, s * 0.48, s * 0.2, 0, 0, 7);
    ctx.fill();
    ctx.fillRect(p.x - s * 0.43, p.y + head - s * 0.52, s * 0.86, s * 0.2);
    ctx.fillStyle = roomView === 'inner' ? '#ded3bf' : '#ab838b';
    ctx.fillRect(p.x - s * 0.39, p.y - 1.08 * s, s * 0.78, s * 0.17);
    ctx.strokeStyle = '#cbb998';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(p.x - s * 0.4, p.y + head - s * 0.3);
    ctx.lineTo(p.x + s * 0.4, p.y + head - s * 0.3);
    ctx.stroke();
  }
  let gesture = st?.step.work || st?.job.work || (options.speaking ? 'speak' : ''),
    wave = working ? Math.sin(time * (gesture === 'write' ? 6 : 4) + a.id) : 0,
    armY = p.y - (seat ? 1.32 : 1.73) * s,
    handY = p.y - 1.12 * s + (working ? wave * s * 0.18 : stride * s * 0.2),
    handX = p.x + face * s * 0.85;
  if (['speak', 'learn'].includes(gesture) && working) {
    handY = p.y - 2.1 * s + wave * s * 0.18;
    handX = p.x + face * s * 0.95;
  }
  if (gesture === 'rest') {
    handY = p.y - s * 0.7;
    handX = p.x + face * s * 0.3;
  }
  ctx.strokeStyle = style.robe;
  ctx.lineWidth = s * 0.29;
  ctx.beginPath();
  ctx.moveTo(p.x + face * s * 0.34, armY);
  ctx.quadraticCurveTo(p.x + face * s * 0.58, armY + s * 0.3, handX, handY);
  ctx.moveTo(p.x - face * s * 0.35, armY);
  ctx.lineTo(p.x - face * s * 0.71, p.y - 1.05 * s - wave * s * 0.1);
  ctx.stroke();
  ctx.fillStyle = style.skin;
  ctx.beginPath();
  ctx.arc(handX, handY, s * 0.14, 0, 7);
  ctx.fill();
  ctx.lineCap = 'butt';
  if (st?.carry) drawCarriedProp(st.step.prop, p, s, wave * s * 0.15);
  if (options.selected) {
    ctx.strokeStyle = '#edd19a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, s * 1.3, s * 0.48, 0, 0, 7);
    ctx.stroke();
  }
}
function pottery(x, y, z = 0, size = 1, color = '#b79466') {
  const p = point(x, y, z),
    s = scale * camera.zoom * size;
  ctx.save();
  ctx.translate(p.x, p.y);
  const clay = ctx.createLinearGradient(-s, 0, s, 0);
  clay.addColorStop(0, '#866244');
  clay.addColorStop(0.42, color);
  clay.addColorStop(0.72, color);
  clay.addColorStop(1, '#937151');
  ctx.fillStyle = clay;
  ctx.beginPath();
  ctx.moveTo(-s * 0.32, -s * 2.25);
  ctx.bezierCurveTo(-s * 0.25, -s * 1.8, -s, -s * 1.9, -s * 0.88, -s * 0.85);
  ctx.quadraticCurveTo(-s * 0.84, 0, 0, 0.04 * s);
  ctx.quadraticCurveTo(s * 0.84, 0, s * 0.88, -s * 0.85);
  ctx.bezierCurveTo(s, -s * 1.9, s * 0.25, -s * 1.8, s * 0.32, -s * 2.25);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#aa875b';
  ctx.lineWidth = 1.3;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(dir * s * 0.33, -s * 1.95);
    ctx.bezierCurveTo(dir * s * 1.17, -s * 2.1, dir * s * 1.15, -s * 1.15, dir * s * 0.72, -s * 1.1);
    ctx.stroke();
  }
  ctx.fillStyle = '#70563b';
  ctx.beginPath();
  ctx.ellipse(0, -s * 2.24, s * 0.35, s * 0.14, 0, 0, 7);
  ctx.fill();
  ctx.strokeStyle = '#d2b185';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.ellipse(0, -s * 2.24, s * 0.35, s * 0.14, 0, 0, 7);
  ctx.stroke();
  ctx.restore();
}
function storageFixture(f) {
  const x = f.x,
    y = f.y,
    s = scale * camera.zoom,
    type = f.type;
  if (type === 'shelves') {
    for (let row = 0; row < 2; row++) {
      const xx = x - 4 + row * 6;
      for (const dx of [-2, 2]) elevated(xx + dx, y - 1.5, 0.4, 0.4, 6, 0, '#a88e64', '#826d4a', '#927e56');
      for (let level = 1; level <= 3; level++) {
        elevated(xx - 2, y - 1.5, 4.5, 2, 0.25, level * 1.6, '#af956b', '#8a724d', '#9d8359');
        for (let n = 0; n < 3; n++)
          elevated(
            xx - 1.6 + n * 1.25,
            y - 1.2,
            1,
            0.9,
            0.55,
            level * 1.6 + 0.25,
            n % 2 ? '#d4c8ad' : '#c8b996',
            '#998866',
            '#b4a280',
          );
      }
    }
    return;
  }
  const count = type === 'chests' ? 3 : type === 'logs' ? 8 : 6;
  for (let i = 0; i < count; i++) {
    const xx = x - 4 + (i % 3) * 3.3,
      yy = y - 2 + Math.floor(i / 3) * 3.5,
      p = point(xx, yy, 0.15);
    if (type === 'jars') {
      pottery(xx, yy, 0.2, 0.72, ['#b69971', '#c4ae85', '#aa8460'][i % 3]);
    } else if (type === 'sacks') {
      ctx.fillStyle = ['#c4b089', '#cbbb97', '#b7a77e'][i % 3];
      ctx.beginPath();
      ctx.moveTo(p.x - s * 0.2, p.y - 2.2 * s);
      ctx.bezierCurveTo(p.x - 1.2 * s, p.y - 1.5 * s, p.x - 1.0 * s, p.y + 0.2 * s, p.x, p.y + 0.1 * s);
      ctx.bezierCurveTo(p.x + 1.0 * s, p.y + 0.2 * s, p.x + 1.2 * s, p.y - 1.5 * s, p.x + s * 0.2, p.y - 2.2 * s);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#8b7854';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(p.x - s * 0.35, p.y - 1.9 * s);
      ctx.lineTo(p.x + s * 0.35, p.y - 1.9 * s);
      ctx.moveTo(p.x - s * 0.55, p.y - s * 0.6);
      ctx.quadraticCurveTo(p.x - s * 0.2, p.y - s * 0.7, p.x - s * 0.2, p.y - s * 1.5);
      ctx.stroke();
    } else if (type === 'chests') {
      ctx.fillStyle = '#b69c69';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y - s * 0.45, s * 1.5, s * 0.7, 0, 0, 7);
      ctx.fill();
      ctx.fillRect(p.x - s * 1.5, p.y - 1.7 * s, s * 3, s * 1.2);
      ctx.fillStyle = '#7e704f';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y - 1.65 * s, s * 1.5, s * 0.65, 0, 0, 7);
      ctx.fill();
      ctx.strokeStyle = '#d2b984';
      ctx.lineWidth = 0.6;
      for (let k = 0; k < 4; k++) {
        ctx.beginPath();
        ctx.moveTo(p.x - s * 1.45, p.y - s * 0.35 - k * s * 0.3);
        ctx.quadraticCurveTo(p.x, p.y + s * 0.25 - k * s * 0.3, p.x + s * 1.45, p.y - s * 0.35 - k * s * 0.3);
        ctx.stroke();
      }
      for (let k = -3; k <= 3; k++) {
        ctx.beginPath();
        ctx.moveTo(p.x + k * s * 0.42, p.y - 1.6 * s);
        ctx.lineTo(p.x + k * s * 0.42, p.y - s * 0.1);
        ctx.stroke();
      }
      textAt(['א', 'ב', 'ג'][i], xx, yy, 1.2, '#f6dfa2', 11, false);
    } else if (type === 'vessels') {
      ctx.fillStyle = '#b79248';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y - s * 0.4, s * 0.9, s * 0.5, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#e4c575';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y - s * 0.8, s * 1.1, s * 0.55, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#9f8041';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y - s * 0.9, s * 0.85, s * 0.37, 0, 0, 7);
      ctx.fill();
      ctx.strokeStyle = '#f0d9a4';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y - s * 0.86, s, s * 0.5, 0, 0, 7);
      ctx.stroke();
    } else if (type === 'instruments') {
      ctx.strokeStyle = '#b99861';
      ctx.lineWidth = 2 * camera.zoom;
      ctx.beginPath();
      ctx.moveTo(p.x - s * 0.75, p.y - s * 0.2);
      ctx.quadraticCurveTo(p.x, p.y + s * 0.2, p.x + s * 0.75, p.y - s * 0.2);
      ctx.lineTo(p.x + s * 0.6, p.y - 2.8 * s);
      ctx.quadraticCurveTo(p.x, p.y - 2 * s, p.x - s * 0.6, p.y - 2.8 * s);
      ctx.closePath();
      ctx.stroke();
      ctx.strokeStyle = '#d2c398';
      ctx.lineWidth = 0.6;
      for (let k = -2; k <= 2; k++) {
        ctx.beginPath();
        ctx.moveTo(p.x + k * s * 0.2, p.y - s * 0.25);
        ctx.lineTo(p.x + k * s * 0.2, p.y - 2.25 * s);
        ctx.stroke();
      }
    } else if (type === 'logs') {
      for (let j = 0; j < 2; j++) {
        elevated(xx, yy, 2.7, 1, 0.6, j * 0.6, '#a18355', '#806b46', '#977c50');
        lineWorld(
          [
            [xx + 0.2, yy + 0.35, 0.62 + j * 0.6],
            [xx + 2.4, yy + 0.35, 0.62 + j * 0.6],
          ],
          '#705f3b99',
          0.7,
        );
      }
      ctx.strokeStyle = '#d3b989';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.ellipse(p.x + 2.7 * s, p.y + 1.3 * s - 1.1 * s, s * 0.38, s * 0.2, 0, 0, 7);
      ctx.stroke();
    } else {
      elevated(xx, yy, 2.5, 2, 1.2, 0, '#aaa38e', '#8b8474', '#999380');
      lineWorld(
        [
          [xx + 0.4, yy + 0.5, 1.23],
          [xx + 1.3, yy + 1.0, 1.23],
          [xx + 2.1, yy + 0.6, 1.23],
        ],
        '#706d5e55',
        0.8,
      );
    }
  }
}

// Directional gates from Ezekiel; people/watch stations from the historical service model.

export {
  OUTDOOR_ROOMS,
  ROOM_STYLES,
  drawHuman,
  humanStyle,
  pottery,
  roomArchitecture,
  roomFloor,
  roomLight,
  roomStyle,
  storageFixture,
  surfaceShadow,
  wallCourses,
};
