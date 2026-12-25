// Stadtmauer, Palast, Ostverbindung
import './landschaft.js'; // legt die Auswertungsreihenfolge fest – muss der erste Import bleiben
import { places } from '../simulation/tagesablauf.js';
import { sim } from '../simulation/engine.js';
import { ROOMS, ROOM_BY_ID, fixture } from '../data/raeume.js';
import { PROPS, WORK_NAMES, makeWorkJob, roomAnimation } from '../simulation/raumarbeit.js';
import { OUTDOOR_ROOMS, ROOM_STYLES } from './figuren2d.js';
import {
  JERUSALEM_HOUSES,
  LANDSCAPE_PRESETS,
  LANDSCAPE_SOURCES,
  PILGRIM_BUILDING_CLEARANCE,
  PILGRIM_PATH,
  houseStreetEnvelope,
  pathCrossesRect,
  routePoint3,
} from './landschaft.js';
import { tribalDistance3, tribalPoint3, tribalRoadData3 } from './stammesstrasse.js';
import { STONE3, arch3, ground3 } from './mesh3d.js';
import { alignedArch3, prismStrip3, routeFrame3 } from './welt3d.js';
import { human3 } from './figuren3d.js';

// A civic design layer around the existing historical/future teaching model.
// Ezekiel supplies the gate names, not this compressed footprint or palace plan.
const ROYAL_SOURCES = {
  gates: 'Jecheskel 48:30–35 · https://www.chabad.org/library/bible_cdo/aid/16146',
  cedar: 'II Schmu’el 5:9–11 · https://www.chabad.org/library/bible_cdo/aid/15865/jewish/Chapter-5.htm',
};
const CITY_BOUNDARY = {
  west: -52,
  east: 118,
  north: -23,
  south: 149,
  width: 1.8,
  height: 6.8,
  gateWidth: 8,
};
// Reihenfolge im Vers, Lage nach Malbim zu 48:31: ab der Nordwestecke rundherum, also im Süden von Ost nach West und im
// Westen von Süd nach Nord.
const CITY_GATE_GROUPS = [
  [
    'north',
    'Norden',
    [
      ['reuven', 'Reuven', 'ראובן', -10],
      ['yehuda', 'Jehuda', 'יהודה', 41],
      ['levi', 'Levi', 'לוי', 92],
    ],
  ],
  [
    'east',
    'Osten',
    [
      ['yosef', 'Josef', 'יוסף', 17],
      ['binyamin', 'Binjamin', 'בנימין', 75],
      ['dan', 'Dan', 'דן', 132],
    ],
  ],
  [
    'south',
    'Süden',
    [
      ['shimon', 'Schimon', 'שמעון', 103],
      ['yissachar', 'Jissachar', 'יששכר', 54],
      ['zevulun', 'Zevulun', 'זבולן', 0],
    ],
  ],
  [
    'west',
    'Westen',
    [
      ['gad', 'Gad', 'גד', 119],
      ['asher', 'Ascher', 'אשר', 65],
      ['naftali', 'Naftali', 'נפתלי', 13],
    ],
  ],
];
const CITY_GATES = CITY_GATE_GROUPS.flatMap(([side, direction, rows]) =>
  rows.map(([tribe, name, he, pos]) => ({
    id: 'city_' + tribe,
    tribe,
    name: 'Stadttor ' + name,
    he: 'שער ' + he,
    side,
    direction,
    pos,
    x: ['north', 'south'].includes(side) ? pos : CITY_BOUNDARY[side],
    y: ['north', 'south'].includes(side) ? CITY_BOUNDARY[side] : pos,
  })),
);
const ROYAL_FOOTPRINT = { x: 89, y: 76, w: 25, d: 17 };
const CEDAR_FOOTPRINT = { x: 100, y: 109, w: 15, d: 9 };
const ROYAL_DESIGN_NOTE =
  'Entwurf: Standort in der Davidstadt, Raumplan, Zederngarten, Maße und Alltag sind gestalterische Annahmen. II Schmu’el 5:9–11 bezeugt Davids Wohnsitz und den Bau seines Hauses mit Zedernholz; es beschreibt keinen künftigen Palast des Mashiach.';
const CITY_DESIGN_NOTE =
  'Zwölf Stammesnamen und ihre Himmelsrichtungen folgen Jecheskel 48:30–35. Auf jeder Seite stehen sie nach dem Malbim zu 48:31: rundherum ab der Nordwestecke, im Süden also von Osten nach Westen, im Westen von Süden nach Norden. Der rechteckige Stadtumriss dieser verdichteten Jerusalem-Karte ist ein Entwurf. Die dort genannten 4.500 je Seite und 18.000 ringsum sind nach Raschi zu 48:30 Ruten und hier nicht maßstäblich umgesetzt. Die Stadttore gehören nicht zu den Tempeltoren; im Entwurf stehen ihre Flügel offen.';
function addRoyalRoom(id, name, he, desc, source, connections, fs, p = null, outdoor = false) {
  const r = {
    id,
    name,
    he,
    kind: id,
    group: id.startsWith('city_') ? 'Jerusalem · Stadtmauer & zwölf Tore' : 'Davidstadt · Palast & Zederngarten',
    external: true,
    royal: true,
    parent: null,
    desc,
    source,
    connections,
    fixtures: fs.map(([type, title, x, y, detail]) => fixture(type, title, x, y, detail || desc, source)),
  };
  ROOMS.push(r);
  ROOM_BY_ID.set(id, r);
  if (outdoor) OUTDOOR_ROOMS.add(id);
  ROOM_STYLES[id] = {
    floor: '#d5c7a6',
    wall: '#dacdb2',
    edge: '#9c8866',
    accent: '#739178',
    title: outdoor ? 'Davidstadt · Garten und Stadtwege' : 'Zedernholz · Kalkstein · Entwurf',
  };
  if (p)
    places.push({
      ...p,
      id,
      name,
      he,
      external: true,
      royal: true,
      color: '#d9c9a7',
      small: false,
    });
  return r;
}
addRoyalRoom(
  'city_wall',
  'Jerusalem · äußere Stadtmauer',
  'חומת ירושלים',
  CITY_DESIGN_NOTE,
  ROYAL_SOURCES.gates,
  CITY_GATES.map((g) => g.id),
  [
    ['citywall', 'Mauer, Wehrgang & Türme', 27, 18],
    ['reading', 'Zwölf Stadttore · Quellenplan', 29, 29],
  ],
  null,
  true,
);
for (const g of CITY_GATES)
  addRoyalRoom(
    g.id,
    g.name,
    g.he,
    g.direction + ' · ' + CITY_DESIGN_NOTE,
    ROYAL_SOURCES.gates,
    ['city_wall', 'royalAudience', 'shiloach'],
    [
      ['cityportal', g.name + ' · ' + g.he, 27, 16],
      ['watch', 'Stadtwache · Empfang', 42, 29],
    ],
    null,
    true,
  );
addRoyalRoom(
  'royalAudience',
  'Palast des Mashiach ben David · Audienzsaal',
  'ארמון משיח בן דוד',
  'Ein heller Saal mit Zedernbalken, erhöhtem Sitz, steinernen Säulen, Besucherbänken und aufmerksamen Wachen. Besucher treten vor, sprechen und werden empfangen. ' +
    ROYAL_DESIGN_NOTE,
  ROYAL_SOURCES.cedar,
  ['royalCourt', 'royalStudy', 'royalTerrace', 'cedarGarden'],
  [
    ['royalseat', 'Erhöhter königlicher Sitz', 28, 11],
    ['bench', 'Besucher warten und treten vor', 16, 26],
    ['scrolls', 'Schreiber dokumentiert Anliegen', 42, 26],
  ],
  { x: 89, y: 76, w: 25, d: 8, h: 10 },
);
addRoyalRoom(
  'royalStudy',
  'Palast · Beratung & Schriftrollen',
  'לשכת עצה',
  'Zedernregale und ein gemeinsamer Beratungstisch. Gelehrte lesen, beraten sich und holen Schriftrollen; ein Sofer schreibt. ' +
    ROYAL_DESIGN_NOTE,
  ROYAL_SOURCES.cedar,
  ['royalAudience', 'royalCourt', 'library'],
  [
    ['scrollrack', 'Schriftrollen in Zedernregalen', 16, 13],
    ['reading', 'Quellenvergleich & Beratung', 32, 25],
    ['scrolls', 'Sofer · Schreiben', 44, 12],
  ],
  { x: 89, y: 84, w: 6, d: 9, h: 6.2 },
);
addRoyalRoom(
  'royalCourt',
  'Palast · Empfangshof',
  'חצר הארמון',
  'Offener Säulenhof mit Schatten, einem kleinen Wasserbecken und Sitzplätzen. Wachen stehen am Zugang; Bedienstete bringen Wasser, Gäste bewegen sich im Hof. ' +
    ROYAL_DESIGN_NOTE,
  ROYAL_SOURCES.cedar,
  ['royalAudience', 'royalStudy', 'royalTerrace', 'pilgrimWay'],
  [
    ['royalpool', 'Wasserbecken · Gästeversorgung', 28, 18],
    ['bench', 'Rasten unter den Säulen', 16, 28],
    ['watch', 'Palastwache am Zugang', 44, 28],
  ],
  { x: 95, y: 84, w: 13, d: 9, h: 3 },
  true,
);
addRoyalRoom(
  'royalTerrace',
  'Palast · Terrasse zum Kidron',
  'מרפסת הארמון',
  'Eine steinerne Aussichtsterrasse mit Zedernpergola, Brüstung und Sitzbänken. Von der Davidstadt richtet sich der Blick nach Osten zum Kidron und Ölberg. ' +
    ROYAL_DESIGN_NOTE,
  ROYAL_SOURCES.cedar,
  ['royalCourt', 'cedarGarden', 'kidron'],
  [
    ['cedarpergola', 'Zedernpergola · Schattenplatz', 26, 16],
    ['bench', 'Ausblick & Gespräch', 28, 29],
  ],
  { x: 108, y: 84, w: 6, d: 9, h: 3 },
  true,
);
addRoyalRoom(
  'cedarGarden',
  'Zederngarten des Palasts',
  'גן הארזים',
  'Gestufter Garten südlich des Palasts, mit ausladenden Zedern, Steinwegen, einer Wasserstelle und ruhigen Sitzplätzen. Gärtner pflegen die Pflanzflächen, Besucher gehen zwischen den Bäumen und eine Wache begleitet den Eingang. ' +
    ROYAL_DESIGN_NOTE,
  ROYAL_SOURCES.cedar,
  ['royalTerrace', 'royalAudience', 'gihon', 'shiloach'],
  [
    ['cedargrove', 'Zedern · horizontale Astetagen', 26, 17],
    ['royalpool', 'Gartenwasser · Pflege', 42, 29],
    ['bench', 'Steinbank im Schatten', 14, 29],
  ],
  { ...CEDAR_FOOTPRINT, h: 8 },
  true,
);
// Relocate only generic model houses intersecting the palace/garden proposal.
const royalRects = [ROYAL_FOOTPRINT, CEDAR_FOOTPRINT];
function royalRectOverlap(a, b, margin = 0) {
  return a.x < b.x + b.w + margin && a.x + a.w > b.x - margin && a.y < b.y + b.d + margin && a.y + a.d > b.y - margin;
}
for (const house of JERUSALEM_HOUSES) {
  if (!royalRects.some((r) => royalRectOverlap(houseStreetEnvelope(house), r, 1))) continue;
  let placed = false;
  for (let y = 104; y <= 135 && !placed; y += 6.5)
    for (let x = 50; x <= 76 && !placed; x += 6.8) {
      const candidate = { ...house, x, y },
        envelope = houseStreetEnvelope(candidate);
      if (
        pathCrossesRect(PILGRIM_PATH, envelope, PILGRIM_BUILDING_CLEARANCE) ||
        royalRects.some((r) => royalRectOverlap(envelope, r, 1)) ||
        JERUSALEM_HOUSES.some((q) => q !== house && royalRectOverlap(envelope, houseStreetEnvelope(q), 0.4)) ||
        places.some((q) => q.external && !q.royal && royalRectOverlap(envelope, q, 0.5))
      )
        continue;
      house.x = x;
      house.y = y;
      placed = true;
    }
  if (!placed) throw Error('Kein freier Standort für Davidstadt-Modellhaus');
}
Object.assign(LANDSCAPE_PRESETS, {
  walls: {
    center: [33, 65],
    zoom: 0.45,
    title: 'Jerusalem · die zwölf Stadttore',
    caption: 'STADTMAUER · Jecheskel 48:30–35 · drei Tore je Himmelsrichtung · Stadtumriss als Entwurf',
  },
  david: {
    center: [96, 102],
    zoom: 0.9,
    title: 'Davidstadt · Palast und Zederngarten',
    caption: 'IR DAVID · südlich des Tempelbergs · westlich des Kidron · Palast und Garten als Entwurf',
  },
  palace: {
    center: [101, 85],
    zoom: 1.35,
    title: 'Palast des Mashiach ben David',
    caption: 'ENTWURF · Audienzsaal · Beratung · Empfangshof · Kidron-Terrasse · Räume anklicken',
  },
  cedars: {
    center: [108, 113],
    zoom: 1.7,
    title: 'Zederngarten · Leben zwischen den Bäumen',
    caption: 'GARTENENTWURF · Zedern, Terrassen und Gartenpflege · Garten anklicken',
  },
});
function royalJobs(r) {
  if (r.id.startsWith('city_')) {
    const f = r.fixtures.find((f) => f.type === 'watch') || r.fixtures[0];
    return [
      makeWorkJob(r, f, 0, {
        role: 'guard',
        work: 'watch',
        prop: 'key',
        label: 'Stadttor und Wehrgang beaufsichtigen',
        steps: [
          {
            at: [17, 31],
            duration: 4,
            kind: 'walk',
            label: 'Wachgang',
            prop: 'key',
          },
          {
            at: [40, 31],
            duration: 5,
            kind: 'walk',
            label: 'Zum Empfangsposten gehen',
            prop: 'key',
          },
          {
            at: [40, 31],
            duration: 6,
            kind: 'work',
            label: 'Ankommende Gäste empfangen',
            work: 'watch',
            prop: 'key',
          },
        ],
      }),
    ];
  }
  return r.fixtures
    .filter((f) => f.type !== 'royalseat')
    .map((f, i) =>
      makeWorkJob(r, f, i, {
        role:
          f.type === 'watch'
            ? 'guard'
            : r.id === 'royalStudy' || f.type === 'scrolls'
              ? 'scribe'
              : f.type === 'bench'
                ? 'visitor'
                : 'worker',
        work: ['reading', 'scrollrack', 'scrolls'].includes(f.type)
          ? 'write'
          : f.type === 'cedargrove'
            ? 'tools'
            : f.type,
        prop: f.type === 'cedargrove' ? 'bucket' : PROPS[f.type] || 'jar',
        label:
          f.type === 'cedargrove'
            ? 'Zedern pflegen & Wurzeln wässern'
            : WORK_NAMES[f.type] || 'Besucher empfangen & Wasser bereitstellen',
      }),
    );
}

// Connected eastern precinct: a design addition, not a verified ancient fortification.
const EAST_GATE_WINGS = [
  [118, 30, 143, 42],
  [158, 42, 181, 42],
  [181, 42, 181, 70],
  [181, 70, 118, 84],
];
const EAST_PRECINCT_OUTLINE = [
  [118, 30],
  [143, 42],
  [158, 42],
  [181, 42],
  [181, 70],
  [118, 84],
];
const EAST_BRIDGE_PATH = [
  [119, 75],
  [127, 75],
  [134, 67],
  [139, 57],
  [143, 51],
  [145, 47],
];
const EAST_WATER_WALK = [
  [155, 47],
  [162, 48],
  [165, 54],
  [166, 58],
  [168.3, 58],
];
const EAST_PUBLIC_APPROACH = [
  [190, 28],
  [174, 28],
  [163, 31],
  [150.5, 32],
  [150.5, 38],
];
const EAST_CONNECTION_NOTE =
  'Östlicher Vorhof als Entwurf: Mauerflügel schließen links und rechts an die Türme des äußeren Ost-Haupttors an und fassen die Ölberg-Zisterne ein. Eine gestufte Brücke verbindet den Vorhof durch das Stadttor Binjamin mit Jerusalem. Das Kidrontal bleibt darunter sichtbar. Umfriedung, Brücke, Wege und Arbeitsabläufe sind ergänzte Modellbauten, kein nachgewiesener antiker Mauerverlauf. Die Wasseranlage am Ölberg ist eine Modell-Zisterne; eine natürliche Quelle wird damit nicht behauptet.';
addRoyalRoom(
  'eastApproach',
  'Ostverbindung · Kidronbrücke & Ölbergvorhof',
  'דרך הר הזיתים',
  EAST_CONNECTION_NOTE,
  LANDSCAPE_SOURCES.model,
  ['city_binyamin', 'eastPortal', 'oliveWater', 'kidron'],
  [
    ['eastbridge', 'Gestufte Brücke · Stadt ↔ Ölberg', 26, 17],
    ['watch', 'Wache am Brückenkopf', 43, 28],
    ['channel', 'Wasser und Wege betreuen', 15, 29],
  ],
  null,
  true,
);
ROOM_BY_ID.get('eastApproach').group = 'Jerusalem · Außenanlagen';
WORK_NAMES.eastbridge = 'Brücke prüfen & Besucher begleiten';
PROPS.eastbridge = 'none';
ROOM_STYLES.eastApproach = {
  floor: '#d3c6a9',
  wall: '#cabb9c',
  edge: '#8f9d8b',
  accent: '#84a29a',
  title: 'Kidronbrücke · angeschlossener Vorhof · Entwurf',
};
for (const id of ['eastPortal', 'oliveWater']) {
  const r = ROOM_BY_ID.get(id);
  r.desc += ' ' + EAST_CONNECTION_NOTE;
  r.connections = [
    ...new Set([...r.connections, 'eastApproach', 'city_binyamin', id === 'eastPortal' ? 'oliveWater' : 'eastPortal']),
  ];
  for (const f of r.fixtures) f.desc += ' ' + EAST_CONNECTION_NOTE;
}
ROOM_BY_ID.get('city_binyamin').connections.push('eastApproach');
ROOM_BY_ID.get('city_wall').connections.push('eastApproach');
Object.assign(LANDSCAPE_PRESETS, {
  eastlink: {
    center: [148, 55],
    zoom: 1,
    title: 'Stadtmauer ↔ Ost-Haupttor ↔ Ölberg-Wasser',
    caption:
      'ÖSTLICHE VERBINDUNG · Stadttor Binjamin · gestufte Kidronbrücke · ummauerter Ölbergvorhof · Zisterne · Entwurf',
  },
});
function eastPortalFloor3() {
  const p = places.find((p) => p.id === 'eastPortal');
  return ground3(p.x + p.w / 2, p.y + p.d / 2);
}
function eastWaterFloor3() {
  const p = places.find((p) => p.id === 'oliveWater');
  return ground3(p.x + p.w / 2, p.y + p.d / 2) + 1.65;
}
function densifyEast3(path, step = 1) {
  const out = [];
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i],
      n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step);
    for (let j = 0; j < n; j++) out.push([a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n]);
  }
  out.push(path.at(-1).slice(0, 2));
  return out;
}
let eastBridgeCache3 = null,
  eastWaterWalkCache3 = null,
  eastForecourtCache3 = null;
function eastWalkProfile3(path, start, end, width) {
  const raw = densifyEast3(path, 0.28),
    dist = [0];
  for (let i = 1; i < raw.length; i++)
    dist.push(dist[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
  const length = dist.at(-1);
  return raw.map((p, i) => {
    const [a, b] = routeFrame3(raw, i, width),
      floor = Math.max(ground3(...a), ground3(...p), ground3(...b)) + 0.12,
      linear = start + ((end - start) * dist[i]) / length;
    return [...p, Math.ceil((Math.max(floor, linear) - 1e-8) / 0.2) * 0.2];
  });
}
function eastBridgeRoute3() {
  if (!eastBridgeCache3) {
    const join = tribalRoadData3().feeds[0].find((p) => p[0] === 119 && p[1] === 75);
    eastBridgeCache3 = eastWalkProfile3(EAST_BRIDGE_PATH, join[2], eastPortalFloor3() + 0.18, 4.2);
    eastBridgeCache3[0] = join.slice();
  }
  return eastBridgeCache3;
}
function eastWaterWalkRoute3() {
  if (!eastWaterWalkCache3)
    eastWaterWalkCache3 = eastWalkProfile3(EAST_WATER_WALK, eastPortalFloor3() + 0.18, eastWaterFloor3(), 1.9);
  return eastWaterWalkCache3;
}
function eastForecourtRoute3() {
  if (!eastForecourtCache3)
    eastForecourtCache3 = eastWalkProfile3(
      [
        [145, 47],
        [155, 47],
      ],
      eastBridgeRoute3().at(-1)[2],
      eastWaterWalkRoute3()[0][2],
      1.9,
    );
  return eastForecourtCache3;
}
function eastSupport3(m, a, b, width, depth, stone) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    length = Math.hypot(dx, dy),
    count = Math.max(1, Math.ceil(length / 4.2));
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) / count,
      x = a[0] + dx * u,
      y = a[1] + dy * u,
      base = ground3(x, y) - 0.25,
      top = Math.min(a[2] + ((b[2] - a[2]) * i) / count, a[2] + ((b[2] - a[2]) * (i + 1)) / count) - 1.3,
      h = top - base;
    if (h > 2.0) alignedArch3(m, [x, y], Math.atan2(dy, dx), length / count + 0.05, width * 0.85, h, base);
    else if (h > 0) m.box(x - 0.45, y - 0.45, base, 0.9, 0.9, h + 0.9, stone);
  }
}
function eastWallWing3(m, seg) {
  const [x1, y1, x2, y2] = seg,
    length = Math.hypot(x2 - x1, y2 - y1),
    start = ground3(x1, y1) + 0.08,
    end = ground3(x2, y2) + 0.08,
    gateFloor = eastPortalFloor3(),
    n = Math.ceil(length / 3.1),
    raw = densifyEast3(
      [
        [x1, y1],
        [x2, y2],
      ],
      length / n,
    ),
    route = raw.map((p, i) => {
      const u = i / (raw.length - 1);
      let z = start + (end - start) * u;
      if (i === raw.length - 1 && x2 === 143 && y2 === 42) z = gateFloor;
      if (i === 0 && x1 === 158 && y1 === 42) z = Math.max(z, gateFloor);
      return [...p, Math.max(z, ground3(...p) + 0.08)];
    });
  for (let i = 1; i < route.length; i++) {
    const a = route[i - 1],
      b = route[i],
      base = Math.min(a[2], b[2]),
      top = Math.max(a[2], b[2]) + 6.8;
    prismStrip3(m, [a[0], a[1], top], [b[0], b[1], top], 1.8, top - base, '#c9b99a');
    prismStrip3(m, [a[0], a[1], top + 0.22], [b[0], b[1], top + 0.22], 2, 0.25, '#e3d2b3');
    eastSupport3(m, [a[0], a[1], base], [b[0], b[1], base], 1.8, 0.35, STONE3);
    const p = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
      z = ground3(...p);
    for (let k = 0; k < 2; k++) {
      const u = (k + 0.25) / 2,
        x = a[0] + (b[0] - a[0]) * u,
        y = a[1] + (b[1] - a[1]) * u;
      m.box(x - 0.38, y - 0.38, top + 0.22, 0.76, 0.76, 0.95, '#d7c6a8');
    }
    if (i % 4 === 0 && top - z < 12) m.box(p[0] - 0.7, p[1] - 0.7, z - 0.15, 1.4, 1.4, Math.max(0.4, base - z), STONE3);
  }
}
function eastTreadWalk3(m, path, width, parapets = false) {
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i],
      fa = routeFrame3(path, i - 1, width),
      fb = routeFrame3(path, i, width),
      z = b[2],
      depth = Math.max(0.32, Math.abs(b[2] - a[2]) + 0.22);
    prismStrip3(m, [a[0], a[1], z], [b[0], b[1], z], width, depth, i % 7 ? '#ddcba8' : '#e8d8b7');
    if (parapets)
      for (const side of [0, 1])
        prismStrip3(m, [fa[side][0], fa[side][1], z + 1.4], [fb[side][0], fb[side][1], z + 1.4], 0.32, 1.5, '#cbb995');
  }
}
function eastConnectionsWorld3(m) {
  const begin = m.data.length / 10;
  for (const seg of EAST_GATE_WINGS) eastWallWing3(m, seg);
  const bridge = eastBridgeRoute3();
  eastTreadWalk3(m, bridge, 4.2, true);
  for (let i = 0; i < bridge.length - 1; i += 8)
    eastSupport3(m, bridge[i], bridge[Math.min(bridge.length - 1, i + 8)], 4.2, 0.35, STONE3);
  const portalZ = eastPortalFloor3(),
    water = eastWaterWalkRoute3(),
    forecourt = eastForecourtRoute3();
  eastTreadWalk3(m, forecourt, 1.9, false);
  for (let i = 0; i < forecourt.length - 1; i += 8)
    eastSupport3(m, forecourt[i], forecourt[Math.min(forecourt.length - 1, i + 8)], 1.9, 0.3, STONE3);
  eastTreadWalk3(m, water, 1.9, false);
  for (let i = 0; i < water.length - 1; i += 9)
    eastSupport3(m, water[i], water[Math.min(water.length - 1, i + 9)], 1.9, 0.3, STONE3);
  // A paved approach arrives at the existing gate aperture, not through a wall wing.
  const approach = EAST_PUBLIC_APPROACH.map((p, i) => [
    ...p,
    i === EAST_PUBLIC_APPROACH.length - 1 ? portalZ + 0.12 : ground3(...p) + 0.12,
  ]);
  m.ribbon(approach, 4.2, '#c9b795', 2);
  m.target('eastApproach', [117, 28, -18], [193, 86, 44]);
  m.targets.at(-1).range = [begin, m.data.length / 10];
  m.label('eastApproach', 'Stadtmauer ↔ Osttor · Kidronbrücke', 132, 65, routePoint3(bridge, 0.5)[2] + 4);
  m.label('eastApproach', 'Angebundener Ölbergvorhof · Entwurf', 174, 46, ground3(174, 46) + 7);
}
function eastTreadPoint3(route, t) {
  const p = routePoint3(route, t);
  let nearest = 1,
    distance = Infinity;
  for (let i = 1; i < route.length; i++) {
    const a = route[i - 1],
      b = route[i],
      dx = b[0] - a[0],
      dy = b[1] - a[1],
      u = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy))),
      d = Math.hypot(p[0] - a[0] - u * dx, p[1] - a[1] - u * dy);
    if (d < distance) {
      distance = d;
      nearest = i;
    }
  }
  const [a, b] = routeFrame3(route, nearest, 1);
  p[2] = route[nearest][2] + 0.03;
  return { p, lateral: [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2] };
}
function eastConnectionsMotion3(m, t) {
  const bridge = eastBridgeRoute3(),
    water = [...eastForecourtRoute3(), ...eastWaterWalkRoute3().slice(1)];
  const bridgeLength = tribalDistance3(bridge).length,
    arrival = tribalDistance3(
      [...bridge].reverse().concat(tribalRoadData3().journeys[0].path.filter((p) => p[0] < 119)),
    );
  for (let i = 0; i < 10; i++) {
    const d = (t * 1.45 + (i * arrival.length) / 10) % arrival.length,
      { p } = tribalPoint3(arrival, d);
    if (d < bridgeLength) p[2] = eastTreadPoint3(bridge, Math.min(0.999999, (bridgeLength - d) / bridgeLength)).p[2];
    human3(m, { id: 5900 + i, role: i % 5 === 0 ? 'worker' : 'visitor' }, ...p, { moving: sim.running }, 0.72, t);
  }
  for (let i = 0; i < 4; i++) {
    const { p } = eastTreadPoint3(water, t * 0.014 + i / 4);
    human3(m, { id: 5920 + i, role: i ? 'visitor' : 'worker' }, ...p, { moving: sim.running }, 0.79, t);
  }
  for (const [x, y, z] of [
    [117.5, 71, ground3(117.5, 71)],
    [143.5, 47.2, eastBridgeRoute3().at(-1)[2]],
    [156.5, 45.5, ground3(156.5, 45.5)],
  ])
    human3(m, { id: 5950 + Math.round(x + y), role: 'guard' }, x, y, z + 0.15, { moving: false }, 0.9, t);
}
function eastConnectionReservation3(p) {
  if (
    pathCrossesRect(EAST_BRIDGE_PATH, p, 2.3) ||
    pathCrossesRect(EAST_WATER_WALK, p, 1.5) ||
    pathCrossesRect(EAST_PUBLIC_APPROACH, p, 2.4)
  )
    return true;
  return EAST_GATE_WINGS.some(([x1, y1, x2, y2]) =>
    pathCrossesRect(
      [
        [x1, y1],
        [x2, y2],
      ],
      p,
      1.6,
    ),
  );
}
function eastBridgeRoomRoute3(x = 26, y = 17, z = 0, s = 1) {
  const path = [];
  for (let i = 0; i <= 136; i++) {
    const dx = -17 + i * 0.25,
      height = 0.25 + Math.min(5, (Math.max(0, 17 - Math.abs(dx)) * 5) / 8);
    path.push([x + dx * s, y, z + Math.ceil(height / 0.25) * 0.25 * s]);
  }
  return path;
}
function eastBridgeFixture3(m, f, z = 0, s = 1) {
  if (f.type !== 'eastbridge') return false;
  const path = eastBridgeRoomRoute3(f.x, f.y, z, s);
  eastTreadWalk3(m, path, 5 * s, true);
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i];
    if (a[0] < f.x - 9 * s || b[0] > f.x + 9 * s)
      prismStrip3(
        m,
        [a[0], a[1], b[2] - 0.3 * s],
        [b[0], b[1], b[2] - 0.3 * s],
        5 * s,
        Math.max(0.05, b[2] - z - 0.25 * s),
        STONE3,
      );
  }
  for (let i = 0; i < 3; i++)
    arch3(m, f.x + (-9 + i * 6) * s, f.y - 2.5 * s, z, 6 * s, 5 * s, 4 * s, STONE3, 'x', true);
  return true;
}
function eastBridgeRoomMotion3(m, r, t) {
  if (r.id !== 'eastApproach') return;
  const path = eastBridgeRoomRoute3();
  for (let i = 0; i < 5; i++) {
    const { p } = eastTreadPoint3(path, t * 0.025 + i / 5);
    human3(
      m,
      { id: 5990 + i, role: 'visitor' },
      p[0],
      p[1] + (i % 2 ? -0.8 : 0.8),
      p[2],
      { moving: roomAnimation.running },
      0.82,
      t,
    );
  }
}

// Inner city-wall road. Explicit travel order takes precedence over camera orientation.

export {
  CEDAR_FOOTPRINT,
  CITY_BOUNDARY,
  CITY_DESIGN_NOTE,
  CITY_GATES,
  CITY_GATE_GROUPS,
  EAST_CONNECTION_NOTE,
  ROYAL_DESIGN_NOTE,
  ROYAL_FOOTPRINT,
  densifyEast3,
  eastBridgeFixture3,
  eastBridgeRoomMotion3,
  eastConnectionReservation3,
  eastConnectionsMotion3,
  eastConnectionsWorld3,
  royalJobs,
  royalRectOverlap,
  royalRects,
};
