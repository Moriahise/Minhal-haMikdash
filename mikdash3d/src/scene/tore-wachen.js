// Tore (Jecheskel / Middot), Wachen, Sänger, Musiker
import './figuren2d.js'; // legt die Auswertungsreihenfolge fest – muss der erste Import bleiben
import { esc } from '../simulation/kalender.js';
import { $, places, sunlight } from '../simulation/tagesablauf.js';
import { activeIndex, elapsed, events, modal, plan, sim } from '../simulation/engine.js';
import { ROOMS, ROOM_BY_ID, fixture } from '../data/raeume.js';
import { closeRoom, openRoom, renderRoomList, roomLink, roomView } from '../ui/raumpanel.js';
import { drawCarriedProp, roomAnimation, sceneTime } from '../simulation/raumarbeit.js';
import { H, camera, ctx, elevated, lineWorld, point, poly, rect, scale, textAt } from '../ui/karte.js';
import { drawHuman } from './figuren2d.js';
import { setLandscape } from './landschaft.js';
import { insidePolygon } from './raum2d.js';
import { scene3d } from './mesh3d.js';

const templeDisplay = { gateModel: 'ezekiel', focus: 'all' },
  templeHits = [];
const EZEKIEL_GATES = [
  {
    id: 'ez_outer_east',
    name: 'Äußeres Osttor',
    he: 'שער החצר החיצונה המזרחי',
    short: 'Ost · außen',
    x: 97,
    y: 36,
    z: 0,
    axis: 'east',
    court: 'outer',
    source: 'Jecheskel 40:6–16; 44:1–3',
    verse: 'Ezekiel.44.1-3',
    desc: 'Östliches Tor des äußeren Heiligtumsbereichs. In Jecheskel 44 bleibt dieser Durchgang geschlossen. Die Torhalle und die Sonderstellung des Nasi werden im Quellentext behandelt.',
  },
  {
    id: 'ez_outer_north',
    name: 'Äußeres Nordtor',
    he: 'שער החצר החיצונה הצפוני',
    short: 'Nord · außen',
    x: 55,
    y: 5,
    z: 0,
    axis: 'north',
    court: 'outer',
    source: 'Jecheskel 40:20–23',
    verse: 'Ezekiel.40.20-23',
    desc: 'Nördliches Tor des äußeren Hofs. Der Text nennt drei Torkammern auf jeder Seite, eine Torhalle und sieben Aufgangsstufen.',
  },
  {
    id: 'ez_outer_south',
    name: 'Äußeres Südtor',
    he: 'שער החצר החיצונה הדרומי',
    short: 'Süd · außen',
    x: 70,
    y: 70,
    z: 0,
    axis: 'south',
    court: 'outer',
    source: 'Jecheskel 40:24–27',
    verse: 'Ezekiel.40.24-27',
    desc: 'Südliches Tor des äußeren Hofs. Sieben Stufen führen hinauf; der Text stellt ihm ein südliches Tor des inneren Hofs gegenüber.',
  },
  {
    id: 'ez_inner_east',
    name: 'Inneres Osttor',
    he: 'שער החצר הפנימית המזרחי',
    short: 'Ost · innen',
    x: 71,
    y: 36,
    z: 0,
    axis: 'east',
    court: 'inner',
    source: 'Jecheskel 40:32–34; 46:1–3,12',
    verse: 'Ezekiel.46.1-12',
    desc: 'Östliches Tor des inneren Hofs. Der reguläre Rhythmus ist: an den sechs Werktagen geschlossen, an Schabbat und Rosh Chodesh geöffnet. Die Sonderöffnung für eine freiwillige Gabe des Nasi in 46:12 wird erklärt, aber nicht als erfundener Termin gebucht.',
  },
  {
    id: 'ez_inner_north',
    name: 'Inneres Nordtor',
    he: 'שער החצר הפנימית הצפוני',
    short: 'Nord · innen',
    x: 53,
    y: 22,
    z: 0,
    axis: 'north',
    court: 'inner',
    source: 'Jecheskel 40:35–43',
    verse: 'Ezekiel.40.35-43',
    desc: 'Nördliches Tor des inneren Hofs. Acht Stufen, Torkammern, Torhalle und die zugeordneten Tische werden im Text beschrieben.',
  },
  {
    id: 'ez_inner_south',
    name: 'Inneres Südtor',
    he: 'שער החצר הפנימית הדרומי',
    short: 'Süd · innen',
    x: 53,
    y: 51,
    z: 0,
    axis: 'south',
    court: 'inner',
    source: 'Jecheskel 40:27–31',
    verse: 'Ezekiel.40.27-31',
    desc: 'Südliches Tor des inneren Hofs. Acht Stufen führen hinauf. Die Halle weist zum äußeren Hof.',
  },
];
const HISTORICAL_GATES = [
  {
    id: 'hist_nicanor',
    name: 'Sha’ar Nikanor',
    he: 'שער ניקנור',
    short: 'Nikanor',
    x: 71,
    y: 36,
    z: 0,
    axis: 'east',
    court: 'inner',
    source: 'Middot 1:4; 2:3',
    target: 'nicanor',
  },
  {
    id: 'hist_water',
    name: 'Sha’ar HaMayim',
    he: 'שער המים',
    short: 'HaMayim',
    x: 63,
    y: 51,
    z: 0,
    axis: 'south',
    court: 'inner',
    source: 'Middot 1:4',
    target: 'water',
  },
  {
    id: 'hist_nitzotz',
    name: 'Sha’ar HaNitzotz',
    he: 'שער הניצוץ',
    short: 'HaNitzotz',
    x: 79,
    y: 18,
    z: 0,
    axis: 'north',
    court: 'inner',
    source: 'Middot 1:5',
    target: 'nitzotz',
  },
  {
    id: 'hist_korban',
    name: 'Sha’ar HaKorban',
    he: 'שער הקרבן',
    short: 'HaKorban',
    x: 53,
    y: 22,
    z: 0,
    axis: 'north',
    court: 'inner',
    source: 'Middot 1:4',
    target: 'animals',
  },
  {
    id: 'hist_moked',
    name: 'Sha’ar Beit HaMoked',
    he: 'שער בית המוקד',
    short: 'Beit HaMoked',
    x: 45,
    y: 19,
    z: 0,
    axis: 'north',
    court: 'inner',
    source: 'Middot 1:4–6',
    target: 'moked',
  },
  {
    id: 'hist_delek',
    name: 'Sha’ar HaDelek',
    he: 'שער הדלק',
    short: 'HaDelek',
    x: 44,
    y: 51,
    z: 0,
    axis: 'south',
    court: 'inner',
    source: 'Middot 1:4',
    target: 'woodroom',
  },
  {
    id: 'hist_bechorot',
    name: 'Sha’ar HaBechorot',
    he: 'שער הבכורות',
    short: 'HaBechorot',
    x: 53,
    y: 51,
    z: 0,
    axis: 'south',
    court: 'inner',
    source: 'Middot 1:4',
    target: 'altar',
  },
];
for (const g of EZEKIEL_GATES) {
  const fixtures = [
    fixture(
      'gatehouse',
      g.name + ' · Torbau',
      28,
      17,
      g.desc +
        ' Torbau, Raummaße und genaue Lage in der bestehenden Karte sind schematische Ergänzungen. Die Beschriftung folgt Jecheskel; diese Ansicht ist keine vollständige Neuplanung aller Gebäude des dritten Tempels.',
      g.source,
    ),
    fixture(
      'watch',
      'Levi’im · Torwache',
      40,
      28,
      'Die Wache begleitet den Tempelbetrieb. Wachstellen und Personen werden nach dem historischen Lernmodell dargestellt; keine vollständige Übertragung der 21 Middot-Wachplätze in den Jecheskel-Plan.',
      'Middot 1:1–2',
    ),
  ];
  const r = {
    id: g.id,
    name: g.name + ' · Jecheskel',
    he: g.he,
    group: 'Tore · Dritter Tempel',
    kind: 'ezekielGate',
    gate: g,
    desc: g.desc,
    source: g.source,
    parent: null,
    connections: g.court === 'inner' ? ['altar', 'levi'] : ['women', 'nitzotz'],
    fixtures,
  };
  ROOMS.push(r);
  ROOM_BY_ID.set(r.id, r);
}
function activeGates() {
  return templeDisplay.gateModel === 'ezekiel' ? EZEKIEL_GATES : HISTORICAL_GATES;
}
function gateStatus(g, p = plan, h = sim.h) {
  if (!g.id.startsWith('ez_'))
    return {
      open: h >= sunlight(p.iso).rise && h < sunlight(p.iso).set,
      label: 'Historischer Tagesdienst',
    };
  if (g.id === 'ez_outer_east') return { open: false, label: 'Geschlossen · Jecheskel 44' };
  if (g.id === 'ez_inner_east') {
    const daytime = h >= sunlight(p.iso).rise && h < sunlight(p.iso).set,
      festival = p.fest.shabbat || p.fest.roshChodesh || p.fest.code.includes('rc');
    return {
      open: !!(daytime && festival),
      label: festival
        ? daytime
          ? 'Geöffnet · Schabbat / Rosh Chodesh'
          : 'Abends geschlossen'
        : 'Regulär geschlossen · Werktag',
    };
  }
  const day = h >= sunlight(p.iso).rise && h < sunlight(p.iso).set;
  return {
    open: day,
    label: day ? 'Geöffnet · Modell-Tagesbetrieb' : 'Nachtwache · Modellschließung',
  };
}
const WATCH_POSTS = [
  ...[
    [97, 30],
    [97, 43],
    [56, 7],
    [70, 68],
    [13, 36],
  ].map((at, i) => ({
    id: 'mountGate' + i,
    at,
    group: 'Tore des Har HaBayit',
  })),
  ...[
    [14, 8],
    [93, 8],
    [93, 66],
    [14, 66],
  ].map((at, i) => ({
    id: 'mountCorner' + i,
    at,
    group: 'Innere Ecken des Har HaBayit',
  })),
  ...[
    [70, 31],
    [70, 44],
    [54, 23],
    [54, 51],
    [43, 51],
  ].map((at, i) => ({ id: 'courtGate' + i, at, group: 'Tore der Azara' })),
  ...[
    [43, 23],
    [63, 23],
    [63, 49],
    [43, 49],
  ].map((at, i) => ({
    id: 'courtCorner' + i,
    at,
    group: 'Äußere Ecken der Azara',
  })),
  { id: 'korban', at: [35, 20], group: 'Lishkat HaKorban' },
  { id: 'parochet', at: [22, 43], group: 'Lishkat HaParochet' },
  { id: 'west', at: [22, 29], group: 'Hinter Beit HaKapporet' },
].map((p, i) => ({ ...p, person: { id: 130 + i, role: 'leviguard' }, z: 0 }));
const PRIEST_WATCHES = [
  { id: 'moked', at: [46, 19], z: 0 },
  { id: 'avtinas', at: [18, 40], z: 8 },
  { id: 'nitzotz', at: [79, 14], z: 9 },
].map((p, i) => ({
  ...p,
  group: ROOM_BY_ID.get(p.id).name,
  person: { id: 170 + i, role: 'priestguard' },
}));
const SINGERS = Array.from({ length: 12 }, (_, i) => ({
  id: 200 + i,
  role: 'singer',
  at: [65.9 + (i % 2) * 1.8, 28 + Math.floor(i / 2) * 2.8],
}));
const MUSICIANS = Array.from({ length: 6 }, (_, i) => ({
  id: 220 + i,
  role: 'musician',
  instrument: ['lyre', 'harp', 'cymbals', 'lyre', 'lyre', 'harp'][i],
  at: [68.8, 27.5 + i * 3.1],
}));
function watchOccluded(at) {
  for (const p of places) {
    if (p.h < 4) continue;
    if (at[0] >= p.x - 0.4 && at[0] <= p.x + p.w + 0.4 && at[1] >= p.y - 0.4 && at[1] <= p.y + p.d + 0.4) return true;
    const verts = [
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
      [1, 2, 6, 5],
      [2, 3, 7, 6],
    ];
    if (
      [point(...at), point(at[0], at[1], 2)].some((q) =>
        surfaces.some((ids) =>
          insidePolygon(
            q.x,
            q.y,
            ids.map((j) => verts[j]),
          ),
        ),
      )
    )
      return true;
  }
  return false;
}
function visibleWatchPlace(post) {
  if (post.z) return post.at;
  if (post.visibleAt) return post.visibleAt;
  const candidates = [post.at];
  for (let ring = 2; ring <= 50; ring += 2)
    for (let dy = -ring; dy <= ring; dy += 2)
      for (let dx = -ring; dx <= ring; dx += 2) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== ring) continue;
        candidates.push([post.at[0] + dx, post.at[1] + dy]);
      }
  post.visibleAt =
    candidates.find(
      (at) =>
        at[0] >= 12 &&
        at[0] <= 99 &&
        at[1] >= 7 &&
        at[1] <= 69 &&
        !watchOccluded(at) &&
        ![...WATCH_POSTS, ...PRIEST_WATCHES].some(
          (p) => p !== post && p.visibleAt && Math.hypot(p.visibleAt[0] - at[0], p.visibleAt[1] - at[1]) < 1.5,
        ),
    ) || post.at;
  return post.visibleAt;
}
function watchPosition(post, t = elapsed) {
  const travel = Math.sin(t * 0.33 + post.person.id) * 0.25,
    pos = visibleWatchPlace(post);
  return [pos[0] + travel, pos[1]];
}
function groupRoleTag(x, y, z, symbol, color, selected = false) {
  if (camera.zoom < 0.75) return;
  const p = point(x, y, z),
    s = scale * camera.zoom;
  ctx.fillStyle = color + (selected ? 'dd' : 'bb');
  ctx.beginPath();
  ctx.arc(p.x, p.y - s * 4.1, selected ? 7 : 5.5, 0, 7);
  ctx.fill();
  ctx.font = (selected ? '11' : '9') + 'px Segoe UI';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#10211e';
  ctx.fillText(symbol, p.x, p.y - s * 4.1 + 3);
}
function drawMusicalInstrument(type, p, s, time = sceneTime()) {
  ctx.save();
  ctx.translate(p.x + s * 0.75, p.y - s * 1.4);
  const wave = Math.sin(time * 5) * 0.12 * s;
  ctx.strokeStyle = '#e1c28b';
  ctx.fillStyle = '#ad8550';
  ctx.lineWidth = Math.max(1, s * 0.13);
  if (type === 'cymbals') {
    for (const d of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(d * (s * 0.55 + wave), 0, s * 0.39, s * 0.75, d * 0.4, 0, 7);
      ctx.fill();
      ctx.stroke();
    }
  } else if (type === 'flute') {
    ctx.beginPath();
    ctx.moveTo(-s * 0.7, -s * 0.85);
    ctx.lineTo(s * 0.95, -s * 0.2);
    ctx.stroke();
    for (let j = 0; j < 3; j++) {
      ctx.fillStyle = '#80643e';
      ctx.beginPath();
      ctx.arc(j * s * 0.25, -s * 0.52 + j * s * 0.09, s * 0.07, 0, 7);
      ctx.fill();
    }
  } else {
    const high = type === 'harp' ? s * 1.65 : s * 1.15;
    ctx.beginPath();
    ctx.moveTo(-s * 0.6, s * 0.7);
    ctx.quadraticCurveTo(0, s, s * 0.6, s * 0.7);
    ctx.lineTo(s * 0.55, -high);
    ctx.quadraticCurveTo(0, -high + s * 0.4, -s * 0.55, -high);
    ctx.closePath();
    ctx.stroke();
    ctx.lineWidth = 0.65;
    for (let k = -2; k <= 2; k++) {
      ctx.beginPath();
      ctx.moveTo(k * s * 0.2, s * 0.7);
      ctx.lineTo(k * s * 0.2, -high + s * 0.15);
      ctx.stroke();
    }
  }
  ctx.restore();
}
function musicNotes(x, y, z = 0, time = sceneTime(), amount = 3) {
  const p = point(x, y, z);
  ctx.font = '17px Georgia';
  for (let i = 0; i < amount; i++) {
    const u = (time * 0.3 + i / amount) % 1;
    ctx.fillStyle = `rgba(185,226,227,${0.8 * (1 - u)})`;
    ctx.fillText(i % 2 ? '♪' : '♫', p.x + Math.sin(i) * 8 + u * 16, p.y - 18 - u * 28);
  }
  ctx.globalAlpha = 1;
}
function drawServicePeople() {
  const ev = events[activeIndex()],
    performing = ev.type === 'levi',
    sun = sunlight(sim.iso),
    day = sim.h >= sun.rise && sim.h < sun.set,
    showMusic = day || ev.site === 'women',
    focus = templeDisplay.focus;
  for (const post of [...WATCH_POSTS, ...PRIEST_WATCHES]) {
    const pos = watchPosition(post);
    drawHuman(post.person, ...pos, {
      factor: 1.12,
      z: post.z,
      moving: false,
      selected: focus === 'watch',
    });
    const p = point(...pos, post.z);
    drawCarriedProp(day ? 'key' : 'lantern', p, scale * camera.zoom * 0.95);
    groupRoleTag(
      ...pos,
      post.z,
      post.person.role === 'leviguard' ? 'L' : 'K',
      post.person.role === 'leviguard' ? '#f3c884' : '#ece0b5',
      focus === 'watch',
    );
    templeHits.push({ kind: 'watch', post, x: p.x, y: p.y - 10, w: 16, h: 26 });
  }
  if (showMusic) {
    const stageZ = ev.site === 'women' ? 0.8 : 2;
    for (const a of SINGERS) {
      const pos = ev.site === 'women' ? [a.at[0] + 14, a.at[1] + 2] : a.at;
      drawHuman(a, ...pos, {
        factor: 1.12,
        z: stageZ,
        moving: false,
        speaking: performing && a.id % 3 === Math.floor(elapsed * 2) % 3,
        selected: focus === 'music',
      });
      const p = point(...pos, stageZ);
      templeHits.push({
        kind: 'music',
        person: a,
        x: p.x,
        y: p.y - 10,
        w: 14,
        h: 25,
      });
      if (a.id % 4 === 0) groupRoleTag(...pos, stageZ, '♪', '#a1dce3', focus === 'music');
    }
    for (const a of MUSICIANS) {
      const pos = ev.site === 'women' ? [a.at[0] + 13, a.at[1] + 2] : a.at,
        s = scale * camera.zoom;
      const state = {
        moving: false,
        working: true,
        step: { work: 'music' },
        job: { work: 'music' },
      };
      drawHuman(a, ...pos, {
        factor: 1.15,
        z: stageZ,
        moving: false,
        state,
        selected: focus === 'music',
      });
      drawMusicalInstrument(a.instrument, point(...pos, stageZ), s * 0.95, elapsed);
      const p = point(...pos, stageZ);
      templeHits.push({
        kind: 'music',
        person: a,
        x: p.x,
        y: p.y - 10,
        w: 18,
        h: 28,
      });
      if (a.id % 2 === 0) groupRoleTag(...pos, stageZ, '♫', '#b8d9ff', focus === 'music');
    }
    musicNotes(ev.site === 'women' ? 81 : 68, ev.site === 'women' ? 38 : 36, 5, elapsed, performing ? 5 : 2);
  }
}
function gateMarkers() {
  for (const g of activeGates()) {
    const p = point(g.x, g.y, g.z),
      status = gateStatus(g),
      color = status.open ? '#c0d299' : '#d2b181';
    ctx.fillStyle = '#16271bdc';
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(p.x, p.y - 15, 9, 0, 7);
    ctx.fill();
    ctx.stroke();
    ctx.font = '12px Segoe UI';
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(p.x - 4, p.y - 10);
    ctx.lineTo(p.x - 4, p.y - 19);
    ctx.lineTo(p.x + 4, p.y - 19);
    ctx.lineTo(p.x + 4, p.y - 10);
    if (!status.open) {
      ctx.moveTo(p.x, p.y - 19);
      ctx.lineTo(p.x, p.y - 10);
    }
    ctx.stroke();
    const tw = ctx.measureText(g.short).width;
    ctx.fillStyle = '#182a22ed';
    ctx.fillRect(p.x - tw / 2 - 7, p.y - 48, tw + 14, 20);
    ctx.font = 'bold 10px Segoe UI';
    ctx.fillStyle = '#f2ddb2';
    ctx.fillText(g.short, p.x, p.y - 34);
    ctx.strokeStyle = '#d6bf8977';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 28);
    ctx.lineTo(p.x, p.y - 24);
    ctx.stroke();
    templeHits.push({
      kind: 'gate',
      gate: g,
      x: p.x,
      y: p.y - 28,
      w: Math.max(44, tw + 18),
      h: 48,
    });
  }
}
function drawServiceOverlay() {
  templeHits.length = 0;
  drawServicePeople();
  if (camera.zoom > 0.75) gateMarkers();
  ctx.textAlign = 'left';
  ctx.font = '10px Segoe UI';
  ctx.fillStyle = '#ede0bf';
  ctx.fillText(
    camera.zoom < 0.75
      ? 'JERUSALEM · LANDSCHAFT & AUSSENANLAGEN'
      : templeDisplay.gateModel === 'ezekiel'
        ? 'TORBILD · JECHESKEL 40–46 · LAGE SCHEMATISCH'
        : 'TORBILD · MIDDOT · HISTORISCHES MODELL',
    18,
    55,
  );
}
function templeClick(x, y) {
  for (let i = templeHits.length - 1; i >= 0; i--) {
    const h = templeHits[i];
    if (Math.abs(x - h.x) < h.w / 2 && Math.abs(y - h.y) < h.h / 2) {
      if (h.kind === 'gate') showGate(h.gate);
      else if (h.kind === 'music') openRoom('levi');
      else showWatch(h.post);
      return true;
    }
  }
  return false;
}
function showGate(g) {
  if (g.id.startsWith('ez_')) {
    openRoom(g.id);
    return;
  }
  modal(
    g.name + ' · ' + g.he,
    `<p>Historische Torbezeichnung nach ${esc(g.source)}. Die Lage im Modell ist schematisch.</p><div class="source">${esc(g.source)}</div><p>${roomLink(g.target)}</p>`,
  );
}
function showWatch(post) {
  modal(
    'Tempelwache · ' + post.group,
    `<p><b>${post.person.role === 'leviguard' ? 'Levitischer Wachposten' : 'Kohanitischer Wachposten'}</b></p><p>Die Wache schützt und ehrt den Tempelbereich. Schichtwechsel, kurze Kontrollgänge und Schlüssel oder Nachtlicht verdeutlichen die Tätigkeit.</p><p>Middot nennt 21 levitische und drei kohanitische Wachorte. Die sichtbaren Figuren stehen symbolisch für Wachplätze; ihre genaue Lage in dieser Karte ist schematisch.</p><div class="source">Middot 1:1–2 · <a href="https://www.sefaria.org/Mishnah_Middot.1.1" target="_blank" rel="noopener">Quelle öffnen</a></div><p>${roomLink(post.id === 'moked' || post.id === 'avtinas' || post.id === 'nitzotz' ? post.id : 'nitzotz')}</p>`,
  );
}
function gateDirectory() {
  modal(
    'Tore · Tempelbild nach Jecheskel',
    `<p>Beschriftung des dritten Tempels nach Jecheskel 40–46. Die übrige Architektur und der Tagesdienst bleiben das historische Lernmodell. Torpositionen und genaue Bauform sind schematisch.</p><div class="gatecatalog">${EZEKIEL_GATES.map(
      (g) => {
        const state = gateStatus(g);
        return `<button data-room="${g.id}"><b>${esc(g.name)}</b><span lang="he" dir="rtl">${g.he}</span><small>${esc(state.label)}</small></button>`;
      },
    ).join(
      '',
    )}</div><p>Jecheskel 48:30–35 nennt außerdem zwölf Stadttore nach den Stämmen Israels. Diese gehören zur Stadt und werden nicht als Namen der sechs Tempeltore verwendet.</p><div class="source"><a href="https://mechon-mamre.org/p/pt/pt1240.htm" target="_blank" rel="noopener">Jecheskel 40</a> · <a href="https://mechon-mamre.org/p/pt/pt1244.htm" target="_blank" rel="noopener">44</a> · <a href="https://mechon-mamre.org/p/pt/pt1246.htm" target="_blank" rel="noopener">46</a></div>`,
  );
}
function focusService(kind) {
  setLandscape('temple');
  if (roomView) closeRoom();
  templeDisplay.focus = kind;
  camera.zoom = kind === 'music' ? 1.45 : 1;
  const center = events[activeIndex()].site === 'women' ? [82, 38] : [67, 36];
  camera.x = kind === 'music' ? -(center[0] - center[1] - 13) * scale * camera.zoom : 0;
  camera.y = kind === 'music' ? H * 0.34 - (center[0] + center[1]) * scale * camera.zoom * 0.48 : 0;
  $('focusmusic').classList.toggle('active', kind === 'music');
  $('focuswatch').classList.toggle('active', kind === 'watch');
  $('peoplecaption').textContent =
    kind === 'music'
      ? 'Levi’im am Duchan · Sänger und Instrumentalisten · Figuren anklicken'
      : kind === 'watch'
        ? 'L: levitische Wache · K: kohanitische Wache · 24 symbolische Wachplätze'
        : '♫ Gesang & Instrumente · L: Levi-Wache · K: Kohen-Wache';
  if (globalThis.scene3dReady && scene3d.enabled) {
    scene3d.camera.target = kind === 'music' ? [center[0], 16, center[1]] : [54, 19, 35];
    scene3d.camera.distance = kind === 'music' ? 52 : 140;
  }
}
$('focusmusic').onclick = () => focusService(templeDisplay.focus === 'music' ? 'all' : 'music');
$('focuswatch').onclick = () => focusService(templeDisplay.focus === 'watch' ? 'all' : 'watch');
$('gatedirectory').onclick = gateDirectory;
$('gatemodel').onchange = (e) => {
  templeDisplay.gateModel = e.target.value;
};
renderRoomList();
function drawGatehouse(f) {
  const r = ROOM_BY_ID.get(roomView),
    g = r.gate,
    status = gateStatus(g),
    cx = f.x,
    cy = f.y;
  rect(cx - 15, cy - 3, 30, 6, 0.3, '#c6baa0', '#9d8c70');
  for (let side = 0; side < 2; side++)
    for (let cell = 0; cell < 3; cell++) {
      const xx = cx - 13 + cell * 8,
        yy = cy + (side ? 4 : -10);
      elevated(xx, yy, 6, 6, 3.8, 0, '#cbbfa5', '#a19275', '#b2a184');
      rect(xx + 0.6, yy + 0.6, 4.8, 4.8, 3.9, '#786e5922');
      lineWorld(
        [
          [xx + 0.4, yy + 6.05, 1],
          [xx + 5.5, yy + 6.05, 1],
        ],
        '#e6d6b6',
        0.8,
      );
    }
  const n = g.court === 'inner' ? 8 : 7;
  for (let i = 0; i < n; i++) rect(cx + 14 + i * 0.55, cy - 3, 0.6, 6, (n - i) * 0.18, '#cdbb99', '#9e8c6e');
  for (const yy of [cy - 4, cy + 3]) elevated(cx + 11, yy, 1.4, 1.4, 8, 0, '#d6c5a4', '#a39374', '#baab8d');
  elevated(cx + 10.7, cy - 4.3, 2, 9, 1, 7.5, '#d9c9a8', '#b5a282', '#bdac8b');
  const swing = status.open ? Math.min(1, roomAnimation.clock * 0.7) : 0;
  const left = [
      [cx + 11.8, cy - 2.9, 0.2],
      [cx + 11.8 - swing * 2.5, cy - 0.2 - swing * 2.3, 0.2],
      [cx + 11.8 - swing * 2.5, cy - 0.2 - swing * 2.3, 7],
      [cx + 11.8, cy - 2.9, 7],
    ],
    right = [
      [cx + 11.8, cy + 0.2, 0.2],
      [cx + 11.8 - swing * 2.5, cy + 2.9 - swing * 0.8, 0.2],
      [cx + 11.8 - swing * 2.5, cy + 2.9 - swing * 0.8, 7],
      [cx + 11.8, cy + 0.2, 7],
    ];
  poly(left, status.open ? '#a9986e' : '#9a875e', '#d2bb82');
  poly(right, status.open ? '#baa779' : '#ac9466', '#d2bb82');
  for (const yy of [cy - 3.7, cy + 3.4]) {
    lineWorld(
      [
        [cx + 12.45, yy + 0.5, 3],
        [cx + 12.45, yy + 0.5, 6.8],
      ],
      '#997d4d',
      1.4,
    );
    for (const sign of [-1, 1])
      lineWorld(
        [
          [cx + 12.45, yy + 0.5, 6],
          [cx + 12.45, yy + 0.5 + sign * 0.5, 6.7],
        ],
        '#bea268',
        1.1,
      );
  }
  textAt(status.open ? 'GEÖFFNET' : 'GESCHLOSSEN', cx + 11, cy, 9, status.open ? '#d8e8b3' : '#f0d298', 11, true);
}
function drawRoomService(r) {
  const t = roomAnimation.clock;
  if (r.id === 'levi' || r.id === 'instruments') {
    const choir = r.id === 'levi';
    const singers = choir ? SINGERS : SINGERS.slice(0, 4);
    for (let i = 0; i < singers.length; i++) {
      const a = singers[i],
        x = choir ? 18 + (i % 6) * 3.2 : 16 + (i % 4) * 4,
        y = choir ? 12 + Math.floor(i / 6) * 4 : 10;
      drawHuman(a, x, y, {
        factor: 0.9,
        moving: false,
        speaking: i % 3 === Math.floor(t) % 3,
        selected: false,
      });
      if (i % 5 === 0) groupRoleTag(x, y, 0, '♪', '#a1dce3');
    }
    for (let i = 0; i < 6; i++) {
      const a = MUSICIANS[i],
        x = 18 + i * 4,
        y = 24.5,
        state = {
          moving: false,
          working: true,
          step: { work: 'music' },
          job: { work: 'music' },
        };
      drawHuman(a, x, y, { factor: 1.08, state, moving: false });
      drawMusicalInstrument(a.instrument, point(x, y), scale * camera.zoom * 0.9, t);
      if (i % 2 === 0) musicNotes(x, y, 4, t, 1);
    }
    return;
  }
  if (r.id === 'nitzotz') {
    drawHuman({ id: 178, role: 'priestguard' }, 27, 19, {
      z: 5.9,
      factor: 1,
      moving: false,
    });
    groupRoleTag(27, 19, 5.9, 'K', '#ece0b5');
    drawHuman({ id: 145, role: 'leviguard' }, 23, 26, {
      factor: 1.12,
      moving: false,
    });
    drawCarriedProp('key', point(23, 26), scale * camera.zoom);
    groupRoleTag(23, 26, 0, 'L', '#f3c884');
  } else if (r.gate || r.id === 'nicanor') {
    drawHuman({ id: 144, role: 'leviguard' }, 17, 30, {
      factor: 1.12,
      moving: false,
    });
    drawCarriedProp('key', point(17, 30), scale * camera.zoom);
    groupRoleTag(17, 30, 0, 'L', '#f3c884');
  }
}

// Jerusalem landscape: geographic relationships are schematic; model buildings are identified.

export {
  EZEKIEL_GATES,
  MUSICIANS,
  PRIEST_WATCHES,
  SINGERS,
  WATCH_POSTS,
  activeGates,
  drawGatehouse,
  drawRoomService,
  drawServiceOverlay,
  gateDirectory,
  gateStatus,
  showGate,
  showWatch,
  templeClick,
  templeDisplay,
  watchPosition,
};
