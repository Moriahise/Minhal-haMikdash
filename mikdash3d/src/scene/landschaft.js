// Jerusalem: Landschaft, Wege, Wasser, Außenanlagen
import './tore-wachen.js'; // legt die Auswertungsreihenfolge fest – muss der erste Import bleiben
import { $, places, sunlight } from '../simulation/tagesablauf.js';
import { closeModal, elapsed, modal, plan, sim } from '../simulation/engine.js';
import { ROOMS, ROOM_BY_ID, fixture } from '../data/raeume.js';
import { closeRoom, openRoom, renderRoomList, roomLink, roomView, setFollowService } from '../ui/raumpanel.js';
import { PROPS, WORK_NAMES, makeWorkJob, roomAnimation, sceneTime } from '../simulation/raumarbeit.js';
import { H, W, camera, ctx, elevated, lineWorld, point, poly, rect, scale, view } from '../ui/karte.js';
import { OUTDOOR_ROOMS, ROOM_STYLES, drawHuman, pottery, surfaceShadow, wallCourses } from './figuren2d.js';
import { templeDisplay } from './tore-wachen.js';
import { royalJobs } from './koenigsstadt.js';
import { showTribalRoute, tribalPoint3, tribalRoadData3 } from './stammesstrasse.js';
import { landscapeCamera3 } from '../ui/kamera.js';
import { countryToJerusalem } from '../ui/land.js';

const landscape = { mode: 'overview', water: false, vision: false },
  landscapeHits = [],
  landscapeLabelRects = [];
const LANDSCAPE_SOURCES = {
  aqueduct:
    'Israel Antiquities Authority · Jerusalem, Lower Aqueduct (2014); https://hadashot.iaa.org.il/report_detail_eng.aspx?id=8547&mag_id=121',
  shiloach: 'City of David / IAA · Siloam Pool; https://cityofdavid.org.il/en/siloam-pool-opened-eng/',
  road: 'City of David · Pilgrimage Road; https://cityofdavid.org.il/en/5-things-to-know-about-the-pilgrimage-road-eng/',
  model: 'Gestalterische Modellergänzung · Lage, Möblierung und Abläufe nicht archäologisch belegt',
};
const LANDSCAPE_PRESETS = {
  overview: {
    center: [62, 69],
    zoom: 0.44,
    title: 'Jerusalem. Wege, Wasser und Leben.',
    caption: 'HAR HABAYIT · Kidron im Osten · Gehinnom im Süden / Westen · räumlich verdichtetes Lernmodell',
  },
  temple: {
    center: [56, 35],
    zoom: 1,
    title: 'Har HaBayit · der lebendige Tempelberg',
    caption: 'TEMPELANLAGE · Gebäude betreten · Levi’im, Musiker und Wachen beobachten',
  },
  shiloach: {
    center: [83, 109],
    zoom: 1.16,
    title: 'Shiloach · der Weg hinauf',
    caption: 'PILGERWEG · Gihon → Shiloach → Aufstieg zum Har HaBayit · Verlauf schematisch',
  },
  olives: {
    center: [160, 31],
    zoom: 0.95,
    title: 'Ölberg · Terrassen und Olivenhaine',
    caption: 'HAR HAZEITIM · Kidrontal · lokale Zisterne → gemauerte Ölberg-Modellleitung → östliches äußeres Portal',
  },
  water: {
    center: [58, 76],
    zoom: 0.46,
    title: 'Das Wasser erreicht die Stadt.',
    caption:
      'WASSERVERSORGUNG · Salomonische Teiche → Unteres Aquädukt → Tempelzisternen · Westanschluss · Gihon → Shiloach · Ölberg = ergänztes Modell',
  },
};
function landscapeZoom(p) {
  return ['overview', 'water'].includes(landscape.mode) ? Math.min(p.zoom, (W - 28) / (445 * scale)) : p.zoom;
}
function setLandscape(mode) {
  if (globalThis.countryReady) countryToJerusalem();
  const p = LANDSCAPE_PRESETS[mode];
  if (!p) return false;
  if (roomView) closeRoom();
  setFollowService(false);
  $('follow').textContent = 'Dienst folgen: aus';
  landscape.mode = mode;
  landscape.water = mode === 'water';
  templeDisplay.focus = 'all';
  camera.zoom = landscapeZoom(p);
  camera.x = -(p.center[0] - p.center[1] - 13) * scale * camera.zoom;
  camera.y = H * 0.43 - H * 0.25 - (p.center[0] + p.center[1]) * scale * camera.zoom * 0.48;
  $('viewtitle').textContent = p.title;
  $('vieweyebrow').textContent = 'JERUSALEM · VERSION 14';
  $('landscapecaption').textContent = p.caption;
  $('focusmusic').classList.toggle('active', false);
  $('focuswatch').classList.toggle('active', false);
  document
    .querySelectorAll?.('[data-landscape]')
    .forEach((b) => b.classList.toggle('active', b.dataset.landscape === mode));
  if (globalThis.scene3dReady) landscapeCamera3(mode);
  return true;
}
const externalDefs = [
  [
    'outerCouncil',
    'Sanhedrin · äußeres Lehrhaus',
    'בית מדרש',
    -34,
    14,
    18,
    14,
    8,
    '#d5c6a5',
    'Ein ergänztes Lehrhaus vor der Tempelanlage: Quellenstudium, Austausch und Ausbildung. Dieses äußere Modellgebäude verlegt den überlieferten Sanhedrin HaGadol nicht aus der Lishkat HaGazit. Im Lehrkreis sind symbolische Lernende dargestellt.',
    LANDSCAPE_SOURCES.model,
    ['gazit', 'library', 'scribeHouse'],
    [
      ['studyhall', 'Lehrkreis · Beratung', 27, 17],
      ['scrolls', 'Sofrim · Quellenvergleich', 43, 27],
      ['scrollrack', 'Schriftrollen der Lehrenden', 13, 13],
    ],
  ],
  [
    'library',
    'Bibliothek · Schriftrollenarchiv',
    'אוצר הספרים',
    -40,
    36,
    16,
    13,
    7,
    '#c6c8b0',
    'Schriftrollen in Holzregalen, Lesepulte, Archivkörbe und ein ruhiger Innenhof. Leser holen Rollen, vergleichen Texte und bringen sie zurück. Die Bibliothek und ihre äußere Lage sind eine gestalterische Ergänzung.',
    LANDSCAPE_SOURCES.model,
    ['outerCouncil', 'scribeHouse'],
    [
      ['scrollrack', 'Archiv · gerollte Texte', 18, 12],
      ['reading', 'Lesepulte', 34, 22],
      ['scrolls', 'Ausgabe & Rücknahme', 45, 28],
    ],
  ],
  [
    'scribeHouse',
    'Schreibhaus · Sofrim',
    'בית הסופרים',
    -20,
    36,
    12,
    11,
    6,
    '#c8bca0',
    'Sofrim schreiben auf Rollen, bereiten Tinte vor und vergleichen Abschriften. Schriftrollen statt moderner gebundener Bücher. Gebäude, Werkplätze und Bewegungsabläufe sind Modellannahmen.',
    LANDSCAPE_SOURCES.model,
    ['library', 'outerCouncil'],
    [
      ['scrolls', 'Schreiben · Tinte & Feder', 22, 15],
      ['reading', 'Textvergleich', 37, 24],
      ['scrollrack', 'Fertige Rollen', 13, 28],
    ],
  ],
  [
    'pilgrimHouse',
    'Pilgerherberge · Gästehof',
    'אכסניית עולי רגל',
    -24,
    59,
    22,
    16,
    6,
    '#d0bca0',
    'Ein gastlicher Hof mit Steinbänken, Schlafplätzen, Wasserkrügen und einfachem Kochplatz. Pilger kommen an, ruhen sich aus und gehen weiter zum Tempelberg. Diese Herberge ist ein Modellgebäude.',
    LANDSCAPE_SOURCES.model,
    ['market', 'westPortal', 'shiloach'],
    [
      ['beds', 'Ruheplätze', 17, 12],
      ['pots', 'Gemeinsamer Kochplatz', 36, 14],
      ['jars', 'Wasser für die Gäste', 28, 28],
    ],
  ],
  [
    'market',
    'Pilgermarkt · Versorgung',
    'שוק עולי הרגל',
    49,
    88,
    22,
    12,
    3,
    '#b9a989',
    'Offener Markt am modellierten Aufstiegsweg: Krüge, Körbe, Tücher und Waage. Händler geben Waren aus, Pilger begegnen einander. Kommerzielle Tätigkeit am antiken Pilgerweg ist belegt; diese Stände und ihre Position sind ergänzt.',
    LANDSCAPE_SOURCES.road,
    ['pilgrimWay', 'shiloach', 'pilgrimHouse'],
    [
      ['marketstall', 'Tücher, Körbe & Waren', 20, 16],
      ['jars', 'Trinkwasser & Gefäße', 39, 26],
      ['desk', 'Waage & Ausgabe', 38, 12],
    ],
  ],
  [
    'outerWorkshop',
    'Werkhof · Stein, Holz & Textil',
    'חצר המלאכה',
    -3,
    86,
    17,
    13,
    5,
    '#b8b699',
    'Ein äußerer Werkhof mit Reparaturplatz, Holzvorräten und Textilarbeit. Die Handwerker arbeiten und tragen Material sichtbar durch den Hof. Gebäude und Logistik sind gestalterische Ergänzungen.',
    LANDSCAPE_SOURCES.model,
    ['pilgrimHouse', 'market', 'wood'],
    [
      ['tools', 'Werkbank · Reparaturen', 21, 16],
      ['loom', 'Textilarbeit', 39, 16],
      ['logs', 'Holzvorräte', 23, 28],
    ],
  ],
  [
    'westPortal',
    'Haupttor West · äußere Anlage',
    'שער מערב',
    -44,
    61,
    11,
    7,
    12,
    '#d4c19a',
    'Großes äußeres Zugangstor mit flankierenden Türmen, steinernem Bogen und Wache. Dieses Modelltor gehört zur erweiterten Umgebung und ist kein zusätzliches Jecheskel-Tempeltor.',
    LANDSCAPE_SOURCES.model,
    ['pilgrimHouse', 'outerCouncil'],
    [
      ['portal', 'Steinbogen & Torflügel', 27, 18],
      ['watch', 'Äußere Torwache', 43, 28],
    ],
  ],
  [
    'eastPortal',
    'Haupttor Ost · äußere Anlage',
    'שער מזרח',
    145,
    38,
    11,
    8,
    12,
    '#d4c19a',
    'Zugang von den Ölbergwegen zur äußeren Umgebung. Der Weg führt über das Kidron und um den Tempelbereich zum Nordzugang. Das äußere Tempel-Osttor nach Jecheskel 44 bleibt geschlossen.',
    LANDSCAPE_SOURCES.model,
    ['olives', 'kidron', 'ez_outer_north'],
    [
      ['portal', 'Östlicher Torbau', 27, 18],
      ['watch', 'Wache & Pilgerempfang', 43, 28],
    ],
  ],
  [
    'shiloach',
    'Shiloach · gestuftes Wasserbecken',
    'בריכת השילוח',
    79,
    123,
    28,
    18,
    1,
    '#9bc1b8',
    'Großes, neu gestaltetes Wasserbecken mit umlaufenden Steinstufen, sanfter Wasserbewegung, Zufluss und Aufenthaltsplätzen. Der Shiloach liegt südlich des Tempelbergs in der Davidstadt und erhält Wasser aus dem Gihon über den Shiloach-Tunnel. Form und Maßstab sind vereinfacht.',
    LANDSCAPE_SOURCES.shiloach,
    ['gihon', 'pilgrimWay', 'market'],
    [
      ['basin', 'Shiloach · Stufenbecken', 27, 19],
      ['channel', 'Gihon-Zufluss', 13, 12],
      ['bench', 'Pilger · Rast am Wasser', 43, 28],
    ],
  ],
  [
    'gihon',
    'Gihon · Quelle & Tunnel',
    'מעיין הגיחון',
    105,
    98,
    8,
    9,
    2,
    '#abc1b1',
    'Die Quelle an der östlichen Flanke der Davidstadt speist den Shiloach über einen unterirdischen Tunnel. Die blaue gestrichelte Linie macht den sonst verdeckten Wasserweg sichtbar; sie zeigt keinen offenen Kanal über den Hügel.',
    LANDSCAPE_SOURCES.shiloach,
    ['shiloach', 'kidron'],
    [
      ['spring', 'Gihon · Quellkammer', 25, 18],
      ['channel', 'Unterirdischer Wasserweg', 39, 28],
    ],
  ],
  [
    'solomonPools',
    'Salomonische Teiche · Reservoire',
    'בריכות שלמה',
    -27,
    152,
    40,
    36,
    1,
    '#8fafaa',
    'Südlich von Bethlehem gelegene Speicheranlage, hier als stark herangerücktes Landschaftsmotiv mit drei Becken. Die heutige Dreiteiligkeit wird nicht als gleichzeitiger antiker Bauzustand datiert. Die historisch belegte Zuleitung zum Tempelberg kommt von dieser südlichen Region, nicht vom Ölberg.',
    LANDSCAPE_SOURCES.aqueduct,
    ['aqueduct'],
    [
      ['reservoir', 'Speicherbecken · Wasser sammeln', 25, 18],
      ['channel', 'Zulauf & Weiterleitung', 43, 28],
    ],
  ],
  [
    'aqueduct',
    'Unteres Aquädukt · Wasser nach Jerusalem',
    'האמה התחתונה',
    -26,
    108,
    9,
    20,
    8,
    '#b4c5b0',
    'Die historische Leitung führte ungefähr 21 km von den Salomonischen Teichen zum Tempelberg. Sie folgt einem sanften Gefälle; Abschnitte waren gemauert oder in Fels gehauen. Der westliche Abschnitt ist archäologisch nachgewiesen; er läuft dort von Süden nach Norden. Die letzte Verbindung zur Westseite und das Brückenmotiv sind als schematischer Anschluss dargestellt. Der Verlauf ist räumlich verdichtet und illustrieren die Leitung, nicht einen vermessenen Bauplan.',
    LANDSCAPE_SOURCES.aqueduct,
    ['solomonPools', 'templeCistern'],
    [
      ['aqueductsection', 'Aquädukt · Schnitt & Gefälle', 27, 19],
      ['jars', 'Kontrollstelle · Wassergefäße', 44, 28],
    ],
  ],
  [
    'templeCistern',
    'Tempelzisternen · Wasserverteilung',
    'בורות המים',
    -4,
    47,
    9,
    8,
    3,
    '#bbc2aa',
    'Schnittansicht einer ergänzten Speicher- und Verteilstelle am Tempelberg. Unterirdische Versorgung wird im Modell zur Ansicht geöffnet. Die Zuleitung erreicht den Tempelberg von Westen, unterhalb des Pflasters. Die geöffnete Speicheransicht ist ergänzt; die einzelnen Speichergrößen und Verteilungswege sind Modellwerte.',
    LANDSCAPE_SOURCES.aqueduct,
    ['aqueduct', 'gola', 'water'],
    [
      ['reservoir', 'Zisterne · Speicher', 25, 18],
      ['wheel', 'Wasser bereitstellen', 42, 27],
    ],
  ],
  [
    'oliveWater',
    'Ölberg · Zisterne & Modellleitung',
    'בור מים בהר הזיתים',
    168,
    55,
    10,
    9,
    3,
    '#bbc5a4',
    'Regenwasserspeicher am Ölberg mit einer dauerhaft sichtbaren gemauerten Modellleitung: offene Wasserrinne, Stützbögen und ein Sammelbecken bei der östlichen äußeren Anlage. Für ein antikes Ölberg-Aquädukt zum Tempelberg wird hier kein historischer Nachweis behauptet. Diese Modellleitung ist ein eigener Wasserweg und speist nicht das historische Tempel-Aquädukt.',
    LANDSCAPE_SOURCES.model,
    ['olives', 'eastPortal'],
    [
      ['reservoir', 'Regenwasser · Zisterne', 25, 18],
      ['channel', 'Ölberg-Leitung · Modell', 42, 28],
    ],
  ],
];
for (const [id, name, he, x, y, w, d, h, color, desc, source, connections, fs] of externalDefs) {
  const r = {
    id,
    name,
    he,
    kind: id,
    group: 'Jerusalem · Außenanlagen',
    external: true,
    parent: null,
    desc,
    source,
    connections,
    fixtures: fs.map(([type, title, xx, yy]) => fixture(type, title, xx, yy, desc, source)),
  };
  ROOMS.push(r);
  ROOM_BY_ID.set(id, r);
  places.push({
    id,
    name,
    he,
    x,
    y,
    w,
    d,
    h,
    color,
    external: true,
    small: false,
  });
  if (
    [
      'market',
      'shiloach',
      'gihon',
      'solomonPools',
      'aqueduct',
      'templeCistern',
      'oliveWater',
      'outerWorkshop',
    ].includes(id)
  )
    OUTDOOR_ROOMS.add(id);
  ROOM_STYLES[id] = {
    floor: ['shiloach', 'gihon', 'solomonPools', 'aqueduct', 'templeCistern', 'oliveWater'].includes(id)
      ? '#bbcabc'
      : '#cabc9f',
    wall: '#c9c3a9',
    edge: '#8c9883',
    accent: '#a3b7a2',
    title: r.external ? 'Außenanlage · animiertes Lernmodell' : 'Kalkstein · Alltag',
  };
}
const regions = [
  [
    'olives',
    'Ölberg · Har HaZeitim',
    'הר הזיתים',
    [172, 14, 23],
    'Olivenhaine, trockene Steinmauern und Terrassen östlich des Kidrontals. Geländehöhen, Haine und Wege sind ein atmosphärisches Modell.',
    ['oliveWater', 'kidron', 'eastPortal'],
    'hillside',
  ],
  [
    'kidron',
    'Kidrontal',
    'נחל קדרון',
    [128, 77, -6],
    'Das Tal östlich des Tempelbergs trennt die Stadt vom Ölberg. Die Darstellung zeigt einen überwiegend trockenen Talgrund; die Stege und Wege sind ergänzt.',
    ['olives', 'gihon', 'eastPortal'],
    'valley',
  ],
  [
    'gehinnom',
    'Gehinnom · Hinnomtal',
    'גיא בן הינום',
    [-38, 106, -5],
    'Das Hinnomtal liegt südlich und westlich der alten Stadt. Felsflanken und Talweg verbinden sich im Modell südlich der Davidstadt mit der östlichen Tallandschaft.',
    ['aqueduct', 'shiloach'],
    'valley',
  ],
  [
    'pilgrimWay',
    'Pilgeraufstieg · vom Shiloach zum Berg',
    'דרך עולי הרגל',
    [83, 98, 0.5],
    'Der antike gestufte Pilgerweg verband den Shiloach mit dem Tempelberg. Die archäologische Straße war etwa 600 m lang. Die Modellstrecke ist verkürzt, mit breiten Steinabsätzen, Rastplätzen und gehenden Pilgern.',
    ['shiloach', 'market', 'ez_outer_south'],
    'pilgrimsteps',
  ],
];
for (const [id, name, he, pos, desc, connections, type] of regions) {
  const r = {
    id,
    name,
    he,
    kind: id,
    group: 'Jerusalem · Landschaft & Wege',
    external: true,
    desc,
    source:
      id === 'pilgrimWay' ? LANDSCAPE_SOURCES.road : 'Geographische Lage · Gelände, Vegetation und Bauten schematisch',
    parent: null,
    connections,
    fixtures: [
      fixture(type, name, 26, 19, desc, id === 'pilgrimWay' ? LANDSCAPE_SOURCES.road : LANDSCAPE_SOURCES.model),
      fixture(
        id === 'olives' ? 'bench' : 'stairs',
        'Weg & Aufenthalt',
        43,
        29,
        'Begehbarer Landschaftsausschnitt mit laufenden Menschen. Gelände und Wege sind ein Lernmodell.',
        LANDSCAPE_SOURCES.model,
      ),
    ],
  };
  ROOMS.push(r);
  ROOM_BY_ID.set(id, r);
  OUTDOOR_ROOMS.add(id);
}
Object.assign(WORK_NAMES, {
  scrollrack: 'Schriftrolle holen, prüfen & zurückstellen',
  reading: 'Lesen & Quellen vergleichen',
  studyhall: 'Lehren, zuhören & beraten',
  marketstall: 'Waren ordnen & Besucher empfangen',
  portal: 'Torwache & Empfang',
  basin: 'Wasser und Steinstufen betreuen',
  reservoir: 'Wasser speichern & verteilen',
  channel: 'Zufluss beobachten & reinigen',
  spring: 'Quelle und Tunnelzugang prüfen',
  aqueductsection: 'Wasserleitung kontrollieren',
  hillside: 'Weg durch die Olivenhaine',
  valley: 'Talweg & Landschaftspflege',
  pilgrimsteps: 'Als Pilger zum Tempelberg hinaufgehen',
});
Object.assign(PROPS, {
  scrollrack: 'scroll',
  reading: 'scroll',
  studyhall: 'scroll',
  marketstall: 'box',
  portal: 'key',
  basin: 'jar',
  reservoir: 'bucket',
  channel: 'water',
  spring: 'jar',
  aqueductsection: 'bucket',
  hillside: 'none',
  valley: 'none',
  pilgrimsteps: 'none',
});
function environmentJobs(r) {
  if (r.royal) return royalJobs(r);
  return r.fixtures.map((f, i) =>
    makeWorkJob(r, f, i, {
      role: ['outerCouncil', 'library', 'scribeHouse'].includes(r.id)
        ? i === 1
          ? 'scribe'
          : 'scholar'
        : ['westPortal', 'eastPortal'].includes(r.id)
          ? 'guard'
          : ['olives', 'kidron', 'gehinnom', 'pilgrimWay', 'pilgrimHouse'].includes(r.id)
            ? 'visitor'
            : 'worker',
      work: ['reading', 'scrollrack', 'scrolls'].includes(f.type) ? 'write' : f.type === 'studyhall' ? 'learn' : f.type,
      prop: PROPS[f.type] || 'scroll',
      label: WORK_NAMES[f.type] || 'Lernen & Vorbereitung',
    }),
  );
}
function terrainRibbon(path, width, color, edge) {
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i],
      dx = b[0] - a[0],
      dy = b[1] - a[1],
      n = Math.hypot(dx, dy),
      nx = ((-dy / n) * width) / 2,
      ny = ((dx / n) * width) / 2;
    poly(
      [
        [a[0] + nx, a[1] + ny, a[2] || 0],
        [b[0] + nx, b[1] + ny, b[2] || 0],
        [b[0] - nx, b[1] - ny, b[2] || 0],
        [a[0] - nx, a[1] - ny, a[2] || 0],
      ],
      color,
      edge,
    );
  }
}
const PILGRIM_PATH = [
  [93, 122, 0.25],
  [91, 117, 0.35],
  [88, 111, 0.45],
  [85, 105, 0.55],
  [82, 99, 0.65],
  [80, 91, 0.75],
  [77, 84, 0.85],
  [73, 78, 0.95],
  [70, 73, 1],
  [70, 70, 1],
];
const AQUEDUCT_PATH = [
  [1, 178, 6.75],
  [-6, 184, 6.7],
  [-20, 177, 6.6],
  [-32, 162, 6.4],
  [-37, 146, 6.2],
  [-33, 130, 5.8],
  [-30, 114, 5.4],
  [-31, 94, 4.9],
  [-19, 79, 4.2],
  [-9, 62, 3.5],
  [-4, 58, 3.2],
  [0, 55, 3],
  [4, 52, 2.7],
  [8, 51, 1.1],
];
const TEMPLE_WATER_PATH = [
  [8, 51, 1.1],
  [13, 54, 1],
  [45, 54, 0.8],
  [56, 61, 0.6],
];
const EZEKIEL_WATER_PATH = [
  [42, 36],
  [47, 40],
  [61, 44],
  [78, 44],
  [98, 44],
  [108, 47],
  [124, 58],
  [134, 84],
];
const GIHON_PATH = [
  [110, 102, 0.2],
  [102, 106, 0.15],
  [98, 115, 0.12],
  [93, 124, 0.1],
];
const OLIVE_PATH = [
  [168, 62, 2.9],
  [161, 62, 2.7],
  [155, 59, 2.5],
  [151, 54, 2.4],
  [151, 49, 2.3],
];
// Reserve the entire street width, roof overhang and entrance columns, not only house centres.
const PILGRIM_STREET_WIDTH = 6.6,
  PILGRIM_BUILDING_CLEARANCE = 4.4;
function pathCrossesRect(path, p, margin = 0) {
  const min = [p.x - margin, p.y - margin],
    max = [p.x + p.w + margin, p.y + p.d + margin];
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i];
    let lo = 0,
      hi = 1,
      hit = true;
    for (let k = 0; k < 2; k++) {
      const d = b[k] - a[k];
      if (Math.abs(d) < 1e-9) {
        if (a[k] < min[k] || a[k] > max[k]) {
          hit = false;
          break;
        }
      } else {
        let u = (min[k] - a[k]) / d,
          v = (max[k] - a[k]) / d;
        if (u > v) [u, v] = [v, u];
        lo = Math.max(lo, u);
        hi = Math.min(hi, v);
        if (lo > hi) {
          hit = false;
          break;
        }
      }
    }
    if (hit) return true;
  }
  return false;
}
function houseStreetEnvelope(p) {
  return { x: p.x - 0.8, y: p.y - 0.8, w: p.w + 1.6, d: p.d + 2.4 };
}
const JERUSALEM_HOUSES = Array.from({ length: 38 }, (_, i) => ({
  id: 'city_house_' + i,
  x: 68 + ((i * 17) % 37),
  y: 79 + ((i * 23) % 41),
  w: 3.2 + (i % 3),
  d: 3.4,
  h: 2.5 + (i % 3) * 0.8,
  color: ['#cab995', '#d2c0a1', '#bdb197'][i % 3],
})).filter((p) => !pathCrossesRect(PILGRIM_PATH, houseStreetEnvelope(p), PILGRIM_BUILDING_CLEARANCE));
function routePoint3(route, t) {
  t = ((t % 1) + 1) % 1;
  const distances = [];
  let total = 0;
  for (let i = 1; i < route.length; i++) {
    const d = Math.hypot(route[i][0] - route[i - 1][0], route[i][1] - route[i - 1][1]);
    distances.push(d);
    total += d;
  }
  let q = t * total;
  for (let i = 0; i < distances.length; i++) {
    if (q <= distances[i]) {
      const f = q / distances[i],
        a = route[i],
        b = route[i + 1];
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, (a[2] || 0) + ((b[2] || 0) - (a[2] || 0)) * f];
    }
    q -= distances[i];
  }
  return route[0];
}
function oliveTree(x, y, z = 0, seed = 0) {
  const p = point(x, y, z),
    s = scale * camera.zoom;
  ctx.strokeStyle = '#70664a';
  ctx.lineWidth = Math.max(1, s * 0.4);
  ctx.beginPath();
  ctx.moveTo(p.x, p.y);
  ctx.quadraticCurveTo(p.x - 1 * s, p.y - 3 * s, p.x + 0.3 * s, p.y - 7 * s);
  ctx.moveTo(p.x - 0.4 * s, p.y - 4 * s);
  ctx.lineTo(p.x - 2.8 * s, p.y - 6 * s);
  ctx.moveTo(p.x - 0.2 * s, p.y - 4 * s);
  ctx.lineTo(p.x + 3 * s, p.y - 6 * s);
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = ['#657c5d', '#839375', '#798c68', '#a4ac82'][(i + seed) % 4];
    ctx.beginPath();
    ctx.ellipse(
      p.x + Math.cos(i * 2.2) * 2.5 * s,
      p.y - 7 * s + Math.sin(i * 2.2) * 1.4 * s,
      3.8 * s,
      2.8 * s,
      0,
      0,
      7,
    );
    ctx.fill();
  }
}
function drawLandscapeTerrain() {
  landscapeHits.length = 0;
  landscapeLabelRects.length = 0;
  const green = plan.heb.month === 'Nisan' || plan.heb.month === 'Adar II' || plan.heb.month === 'Adar';
  poly(
    [
      [-65, -35, 0],
      [119, -35, 0],
      [214, 4, 0],
      [214, 131, 0],
      [134, 180, 0],
      [-17, 211, 0],
      [-75, 158, 0],
    ],
    green ? '#97a07b' : '#949778',
    '#737e66',
  );
  // Layered slopes and dry streambeds, rather than invented permanent rivers.
  const kid = [
    [119, -27, -6],
    [125, 8, -8],
    [124, 44, -9],
    [123, 81, -10],
    [117, 115, -10],
    [106, 147, -10],
  ];
  terrainRibbon(kid, 34, '#ab9b7a', '#7e816555');
  terrainRibbon(kid, 18, '#897e61', '#6e775c');
  terrainRibbon(kid, 5, '#c6b792', '#9b9072');
  for (let k = 0; k < 5; k++)
    lineWorld(
      kid.map((p) => [p[0] + 13 + k * 2, p[1], p[2] + 2 + k]),
      '#c8bb9488',
      0.7,
    );
  const hin = [
    [-53, 50, -5],
    [-51, 83, -7],
    [-31, 112, -9],
    [3, 140, -9],
    [44, 151, -10],
    [106, 147, -10],
  ];
  terrainRibbon(hin, 28, '#b3a285', '#7f8369');
  terrainRibbon(hin, 14, '#8b8269');
  terrainRibbon(hin, 4, '#cbbb97');
  for (let k = 0; k < 8; k++) {
    const z = k * 2.8;
    poly(
      [
        [137 + k * 3, -21 + k, z],
        [192 - k * 0.9, -12 + k * 0.5, z],
        [200 - k, 68 - k * 0.8, z],
        [163 + k, 85 - k * 3, z],
        [138 + k * 3, 56 - k * 0.4, z],
      ],
      ['#b3ad85', '#a5a67f', '#a1a17a', '#979e73', '#919970', '#8f956c', '#9ea178', '#adb38d'][k],
      '#6e7d5e44',
    );
    lineWorld(
      [
        [138 + k * 3, 56 - k * 0.4, z + 0.1],
        [163 + k, 85 - k * 3, z + 0.1],
        [200 - k, 68 - k * 0.8, z + 0.1],
      ],
      '#d0c39b88',
      0.8,
    );
  }
  // Davidstadt ridge south of the mount; high terraces give way to Siloam.
  for (let k = 0; k < 5; k++)
    poly(
      [
        [58 + k * 3, 75 + k * 4, k * 0.7],
        [102 - k * 2, 78 + k * 3, k * 0.7],
        [107 - k * 3, 115 - k * 2, k * 0.7],
        [76 + k, 133 - k * 5, k * 0.7],
      ],
      ['#a2a384', '#aaab8b', '#b4b497', '#b5b398', '#bab59a'][k],
      '#7f8e7033',
    );
  for (let i = 0; i < 42; i++) {
    const x = 149 + ((i * 17) % 42),
      y = -8 + ((i * 23) % 66),
      z = x > 157 && x < 188 && y < 55 ? 17 : 6;
    oliveTree(x, y, z, i);
  }
  for (let i = 0; i < 30; i++) {
    const x = -36 + ((i * 13) % 139),
      y = 150 + ((i * 29) % 30);
    if (x < 17) continue;
    oliveTree(x, y, 0, i);
  }
  for (const p of JERUSALEM_HOUSES) {
    const { x, y, w, d, h } = p;
    elevated(x, y, w, d, h, 0.4, p.color, '#a99e83', '#b1a587');
    rect(x + 0.35, y + 0.35, w - 0.7, d - 0.7, h + 0.5, '#d6c5a4', '#9b896e');
  }
  terrainRibbon(
    [
      [-59, 65, 0.1],
      [-38, 65, 0.1],
      [-10, 71, 0.1],
      [9, 72, 0.1],
      [30, 74, 0.1],
      [70, 74, 0.1],
    ],
    5,
    '#c7b691',
    '#9e997866',
  );
  terrainRibbon(
    [
      [189, 30, 17],
      [172, 38, 12],
      [151, 42, 0],
      [129, 41, -4],
      [111, 37, 0],
      [106, -4, 0],
      [55, -4, 0],
      [55, 5, 1],
    ],
    5,
    '#c0b192',
    '#a9a47d',
  );
  const tribal = tribalRoadData3();
  terrainRibbon(tribal.path, 2.8, '#ddcba6', '#9d9479');
  for (const feed of tribal.feeds) terrainRibbon(feed, 1.8, '#ddcba6', '#9d9479');
  terrainRibbon(PILGRIM_PATH, 7, '#d2c1a0', '#9d9479');
  for (let i = 0; i < 32; i++) {
    const p = routePoint3(PILGRIM_PATH, i / 32);
    lineWorld(
      [
        [p[0] - 3.3, p[1] + 1.7, p[2] + 0.1],
        [p[0] + 3.3, p[1] - 1.7, p[2] + 0.1],
      ],
      i % 4 ? '#a6977966' : '#f1dec188',
      0.7,
    );
  }
  // Masonry retaining walls on the approaches, and olive groves outside the enclosure.
  for (const [x, y, w, d] of [
    [-43, 29, 29, 1],
    [-44, 51, 31, 1],
    [-27, 78, 34, 1],
    [50, 102, 20, 1],
  ]) {
    elevated(x, y, w, d, 1.4, 0, '#d0c5a5', '#a7a28a', '#b8ae90');
    for (let j = 0; j < w; j += 3)
      lineWorld(
        [
          [x + j, y + d, 0],
          [x + j, y + d, 1.4],
        ],
        '#82775e66',
        0.5,
      );
  }
  for (let i = 0; i < 13; i++) oliveTree(-47 + (i % 4) * 9, 6 + Math.floor(i / 4) * 14, 0, i);
  // Small limestone outcrops and low shrubs add texture along the dry valleys.
  for (let i = 0; i < 76; i++) {
    const route = i % 2 ? kid : hin,
      p = routePoint3(route, (i * 0.618) % 1),
      side = i % 3 === 0 ? -1 : 1,
      xx = p[0] + side * (5 + (i % 5)),
      yy = p[1] + ((i % 4) - 2),
      z = p[2] + 0.2;
    poly(
      [
        [xx - 0.8, yy - 0.6, z],
        [xx + 0.8, yy - 0.3, z + 0.25],
        [xx + 1, yy + 0.6, z],
        [xx - 0.4, yy + 0.8, z],
      ],
      i % 3 ? '#c1b38f' : '#aea583',
      '#928b6b44',
    );
    if (i % 7 === 0) {
      const q = point(xx + 1, yy + 1, z);
      ctx.fillStyle = '#78876b';
      ctx.beginPath();
      ctx.ellipse(q.x, q.y, 2 * camera.zoom, 1.2 * camera.zoom, 0, 0, 7);
      ctx.fill();
    }
  }
  for (let i = 0; i < 12; i++) {
    const p = routePoint3(PILGRIM_PATH, (i + 0.5) / 12);
    elevated(p[0] + 4.5, p[1], 0.7, 0.7, 1.7, 0, '#d3c5a4', '#a7a087', '#b5aa8e');
  }
}
function landscapeWater(x, y, w, d, z = 0) {
  rect(x, y, w, d, z, '#619b99', '#e0d6b2');
  const a = point(x, y, z),
    b = point(x + w, y + d, z);
  const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
  grad.addColorStop(0, '#bad9c522');
  grad.addColorStop(0.6, '#4b8e9322');
  grad.addColorStop(1, '#234d6133');
  poly(
    [
      [x, y, z],
      [x + w, y, z],
      [x + w, y + d, z],
      [x, y + d, z],
    ],
    grad,
  );
  for (let i = 0; i < 8; i++) {
    const yy = y + 0.8 + ((i + 0.2) * d) / 9 + Math.sin(sceneTime() * 0.6 + i) * 0.2;
    lineWorld(
      [
        [x + 1, yy, z + 0.02],
        [x + w - 1, yy, z + 0.02],
      ],
      `rgba(219,241,222,${0.2 + Math.sin(sceneTime() + i) * 0.1})`,
      0.7,
    );
  }
  for (let i = 0; i < 4; i++) {
    const t = (sceneTime() * 0.09 + i / 4) % 1;
    lineWorld(
      [
        [x + w * 0.15 + t * w * 0.45, y + d * 0.35, z + 0.03],
        [x + w * 0.2 + t * w * 0.45, y + d * 0.35, z + 0.03],
      ],
      '#e5efd39c',
      1,
    );
  }
}
function steppedPool(x, y, w, d, z = 0, n = 5) {
  rect(x - 1, y - 1, w + 2, d + 2, z, '#b4ae90', '#837f66');
  for (let k = 0; k < n; k++) {
    const inset = k * 0.8;
    rect(
      x + inset,
      y + inset,
      w - 2 * inset,
      d - 2 * inset,
      z + 0.15 - k * 0.035,
      k % 2 ? '#d1c3a2' : '#ddd0b0',
      '#9a9478aa',
    );
  }
  landscapeWater(x + n * 0.8, y + n * 0.8, w - n * 1.6, d - n * 1.6, z + 0.04);
}
function stonePortal(x, y, z = 0, factor = 1) {
  const w = 11 * factor,
    d = 7 * factor,
    h = 12 * factor;
  for (const xx of [x, x + w - 3 * factor]) {
    elevated(xx, y, 3 * factor, d, h, z, '#d9c9a6', '#afa080', '#bdaa88');
    for (let k = 2; k < h; k += 2)
      lineWorld(
        [
          [xx, y + d, z + k],
          [xx + 3 * factor, y + d, z + k],
        ],
        '#8e7c5d55',
        0.6,
      );
    for (let c = 0; c < 3; c++)
      elevated(xx + c * factor, y + d - 0.6 * factor, 0.6 * factor, 0.6 * factor, 1, z + h, '#d5c3a0');
  }
  elevated(x + 3 * factor, y, 5 * factor, d, 2.4 * factor, z + 8 * factor, '#d4c3a3', '#b2a27e', '#c7b591');
  poly(
    [
      [x + 3 * factor, y + d, z],
      [x + 8 * factor, y + d, z],
      [x + 8 * factor, y + d, z + 7.8 * factor],
      [x + 3 * factor, y + d, z + 7.8 * factor],
    ],
    '#343e32',
  );
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI,
      b = ((i + 1) / 12) * Math.PI,
      cx = x + 5.5 * factor,
      cy = y + d + 0.02;
    poly(
      [
        [cx + Math.cos(a) * 2.5 * factor, cy, z + 5.5 * factor + Math.sin(a) * 2.5 * factor],
        [cx + Math.cos(b) * 2.5 * factor, cy, z + 5.5 * factor + Math.sin(b) * 2.5 * factor],
        [cx + Math.cos(b) * 3.3 * factor, cy, z + 5.5 * factor + Math.sin(b) * 3.3 * factor],
        [cx + Math.cos(a) * 3.3 * factor, cy, z + 5.5 * factor + Math.sin(a) * 3.3 * factor],
      ],
      i % 2 ? '#d9c6a3' : '#caba98',
      '#948366',
    );
  }
  for (const xx of [x + 3.1 * factor, x + 7.2 * factor])
    poly(
      [
        [xx, y + d + 0.03, z + 0.1],
        [xx + 0.7 * factor, y + d + 0.03, z + 0.1],
        [xx + 0.7 * factor, y + d + 0.03, z + 5.6 * factor],
        [xx, y + d + 0.03, z + 5.6 * factor],
      ],
      '#957b51',
      '#bb9d6e',
    );
}
function drawAqueduct() {
  for (let i = 1; i < AQUEDUCT_PATH.length; i++) {
    const a = AQUEDUCT_PATH[i - 1],
      b = AQUEDUCT_PATH[i],
      count = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4.5);
    for (let j = 0; j < count; j++) {
      const f = j / count,
        x = a[0] + (b[0] - a[0]) * f,
        y = a[1] + (b[1] - a[1]) * f,
        z = a[2] + (b[2] - a[2]) * f;
      elevated(x - 0.45, y - 0.5, 0.9, 1, z, 0, '#c4b393', '#9e9678', '#b0a183');
    }
    terrainRibbon([a, b], 2.3, '#cbbf9e', '#8e8b6d');
    terrainRibbon(
      [
        [a[0], a[1], a[2] + 0.12],
        [b[0], b[1], b[2] + 0.12],
      ],
      0.8,
      '#77b6b2',
    );
  }
  // Short arcade at the Hinnom crossing, illustrating the channel support.
  for (let j = 0; j < 4; j++) {
    const p = routePoint3(AQUEDUCT_PATH, 0.49 + j * 0.033),
      q = point(...p);
    ctx.strokeStyle = '#d3c6a5';
    ctx.lineWidth = Math.max(1, scale * camera.zoom * 0.65);
    ctx.beginPath();
    ctx.arc(q.x, q.y + scale * camera.zoom * 2.7, scale * camera.zoom * 2, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
}
function flowAlong(path, color, dashed = false) {
  ctx.setLineDash(dashed ? [5, 5] : []);
  lineWorld(path, color, landscape.water ? 2.3 : 1.3);
  ctx.setLineDash([]);
  for (let i = 0; i < 12; i++) {
    const pos = routePoint3(path, (sceneTime() * 0.023 + i / 12) % 1),
      p = point(...pos);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, landscape.water ? 2.1 : 1.1, landscape.water ? 1.4 : 0.7, 0, 0, 7);
    ctx.fill();
  }
}
function drawExternalBuilding(p) {
  const { x, y, w, d, h, id } = p;
  if (id === 'shiloach') {
    steppedPool(x, y, w, d, 0.2, 5);
    for (let i = 0; i < 4; i++) {
      elevated(x - 1 + i * 8, y - 3, 1, 1, 4, 0, '#d9c9a4');
      oliveTree(x - 5 + i * 11, y + d + 4, 0, i);
    }
    return;
  }
  if (id === 'solomonPools') {
    for (let i = 0; i < 3; i++) steppedPool(x + i * 5, y + i * 11, 27 - i * 2, 9, 7 - i * 0.8, 2);
    return;
  }
  if (['westPortal', 'eastPortal'].includes(id)) {
    stonePortal(x, y);
    return;
  }
  if (id === 'aqueduct') return;
  if (['gihon', 'templeCistern', 'oliveWater'].includes(id)) {
    elevated(x, y, w, d, 1, 0, '#c6c6aa', '#8b9882', '#a6aa90');
    steppedPool(x + 0.8, y + 0.8, w - 1.6, d - 1.6, 1.1, 1);
    elevated(x + w - 1.4, y + 1, 1, 1, 3, 1, '#c5bba1');
    return;
  }
  if (id === 'market') {
    for (let i = 0; i < 4; i++) {
      const xx = x + (i % 2) * 11,
        yy = y + Math.floor(i / 2) * 6;
      for (const dx of [0, 8]) elevated(xx + dx, yy, 0.3, 0.3, 3, 0, '#957d56');
      poly(
        [
          [xx - 0.5, yy - 0.8, 3],
          [xx + 8.8, yy - 0.8, 3],
          [xx + 8.8, yy + 4, 2.6],
          [xx - 0.5, yy + 4, 2.6],
        ],
        i % 2 ? '#aa8e72' : '#bda774',
        '#8f775a',
      );
      elevated(xx + 1, yy + 2, 6, 2, 0.7, 0, '#aa9169');
      for (let k = 0; k < 4; k++) pottery(xx + 2 + k * 1.2, yy + 3, 0.7, 0.35);
    }
    return;
  }
  surfaceShadow(x, y, w, d, h);
  elevated(x, y, w, d, h, 0, p.color, '#ada182', '#b4a789');
  wallCourses(x, y, w, d, h);
  rect(x + 0.5, y + 0.5, w - 1, d - 1, h + 0.2, '#e0d1b0', '#9b896e');
  if (view.interior) {
    rect(x + 2, y + 2, w - 4, d - 4, h + 0.23, id === 'library' ? '#717865' : '#b9ab8d');
    if (id === 'library' || id === 'scribeHouse')
      for (let i = 0; i < 4; i++) elevated(x + 3 + i * 2.5, y + 2, 1.6, 3, 1.2, h + 0.24, '#b0996c');
    if (id === 'outerCouncil') {
      for (let i = 0; i < 12; i++) {
        const a = (i / 11) * Math.PI;
        drawHuman({ id: 300 + i, role: 'scholar' }, x + w / 2 + Math.cos(a) * 6, y + d / 2 - Math.sin(a) * 4, {
          factor: 0.55,
          z: h + 0.25,
          seated: true,
          moving: false,
          speaking: i === Math.floor(sceneTime() / 3) % 12,
        });
      }
    }
    if (id === 'pilgrimHouse') {
      rect(x + 3, y + 3, w - 6, d - 6, h + 0.25, '#a3a786');
      oliveTree(x + w / 2, y + d / 2, h + 0.25, 1);
    }
  }
  for (let i = 0; i < Math.floor(w / 4); i++) {
    const q = point(x + 2 + i * 4, y + d + 0.05, 3);
    ctx.fillStyle = '#69705a';
    ctx.fillRect(q.x - 1.8 * camera.zoom, q.y - 3 * camera.zoom, 3.6 * camera.zoom, 5 * camera.zoom);
  }
  for (let i = 0; i < 4; i++)
    elevated(x + 1 + (i * (w - 2)) / 3, y + d + 0.3, 0.55, 0.55, h - 0.8, 0, '#d9cbab', '#b2a484', '#c6b894');
}
function drawLandscapeBuildings(front) {
  for (const p of places.filter((p) => p.external && p.x + p.y >= 45 === front).sort((a, b) => a.x + a.y - b.x - b.y))
    drawExternalBuilding(p);
  if (front) {
    drawAqueduct();
    flowAlong(AQUEDUCT_PATH, '#a5e2d2');
    if (landscape.water) flowAlong(TEMPLE_WATER_PATH, '#a3d7d1', true);
    flowAlong(GIHON_PATH, '#8bc8dc', true);
    flowAlong(OLIVE_PATH, '#dbc888', true);
  }
}
function drawLandscapePeople() {
  const sun = sunlight(sim.iso),
    day = sim.h >= sun.rise && sim.h < sun.set;
  if (!day) return;
  const t = sim.running ? elapsed : landscapeLastTime;
  if (sim.running) landscapeLastTime = elapsed;
  for (const [g, route] of tribalRoadData3().journeys.entries())
    for (let i = 0; i < 3; i++) {
      const { p } = tribalPoint3(route, (t * 1.65 + (i * route.length) / 3 + g * 1.7) % route.length);
      drawHuman({ id: 6100 + g * 8 + i, role: 'visitor' }, p[0], p[1], {
        factor: 0.72,
        z: p[2],
        time: t,
        moving: sim.running,
      });
    }
  for (let i = 0; i < 26; i++) {
    const pos = routePoint3(PILGRIM_PATH, (t * 0.014 + i * 0.039) % 1);
    drawHuman({ id: 310 + i, role: 'visitor' }, pos[0] + ((i % 3) - 1) * 1.5, pos[1], {
      factor: 0.78,
      z: pos[2],
      time: t,
      moving: sim.running,
    });
  }
  const paths = [
    [
      [145, 46, 0],
      [130, 41, -4],
      [111, 37, 0],
      [106, -4, 0],
      [55, -4, 0],
      [55, 5, 1],
    ],
    [
      [-43, 69, 0],
      [-23, 78, 0],
      [-8, 79, 0],
      [-13, 62, 0],
      [-43, 69, 0],
    ],
    [
      [60, 102, 0],
      [76, 104, 0],
      [85, 116, 0],
      [60, 102, 0],
    ],
  ];
  for (let j = 0; j < paths.length; j++)
    for (let i = 0; i < 7; i++) {
      const p = routePoint3(paths[j], t * 0.01 + i / 7);
      drawHuman({ id: 350 + j * 10 + i, role: i % 4 === 0 ? 'worker' : 'visitor' }, p[0], p[1], {
        factor: 0.76,
        z: p[2],
        time: t,
        moving: sim.running,
      });
    }
  for (let i = 0; i < 7; i++)
    drawHuman({ id: 375 + i, role: 'visitor' }, 77 + i * 4.4, 143, {
      factor: 0.72,
      moving: false,
      seated: true,
      z: 0.6,
      speaking: i === Math.floor(t / 3) % 7,
    });
  for (const id of ['westPortal', 'eastPortal']) {
    const p = places.find((p) => p.id === id);
    drawHuman({ id: 390, role: 'guard' }, p.x + 2, p.y + p.d + 1, {
      factor: 0.9,
      moving: false,
    });
  }
}
let landscapeLastTime = 0;
function landscapeLabel(id, name, x, y, z = 0, priority = true) {
  const q = point(x, y, z);
  if (!view.labels || !priority || q.x < -100 || q.x > W + 100 || q.y < 12 || q.y > H - 30) return;
  ctx.font = `${id === 'olives' || id === 'shiloach' ? 11 : 10}px Segoe UI, Arial`;
  const tw = ctx.measureText(name).width,
    w = tw + 18,
    h = 20,
    candidates = [];
  for (const yy of [0, -23, 23, -46, 46, -69, 69, -92, 92, -115, 115, -138, 138, -161, 161, -184, 184])
    for (const xx of [0, -30, 30, -60, 60, -90, 90, -120, 120, -180, 180]) {
      const cx = Math.max(w / 2 + 12, Math.min(W - w / 2 - 12, q.x + xx)),
        cy = Math.max(76, Math.min(H - 65, q.y + yy));
      candidates.push({
        cx,
        cy,
        score: Math.abs(cx - q.x) + Math.abs(cy - q.y) * 1.4,
      });
    }
  candidates.sort((a, b) => a.score - b.score);
  const at =
    candidates.find(
      (a) => !landscapeLabelRects.some((r) => Math.abs(a.cx - r.cx) < (w + r.w) / 2 + 6 && Math.abs(a.cy - r.cy) < 22),
    ) || candidates[0];
  landscapeLabelRects.push({ ...at, w });
  if (Math.hypot(at.cx - q.x, at.cy - q.y) > 12) {
    ctx.strokeStyle = '#ddd0a777';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(q.x, q.y);
    ctx.lineTo(at.cx, at.cy);
    ctx.stroke();
  }
  ctx.fillStyle = '#243b30eb';
  ctx.strokeStyle = '#c6b07c66';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.roundRect(at.cx - w / 2, at.cy - 10, w, h, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f1e3bd';
  ctx.textAlign = 'center';
  ctx.fillText(name, at.cx, at.cy + 3);
  landscapeHits.push({ id, x: at.cx, y: at.cy, w, h: 24 });
}
function drawLandscapeLabels() {
  if (view.labels) {
    for (const [id, name, he, pos] of regions) {
      if (id === 'pilgrimWay' && landscape.mode === 'overview') continue;
      landscapeLabel(id, name, ...pos);
    }
    for (const p of places.filter((p) => p.external)) {
      const priority =
        camera.zoom > 0.75 ||
        ['outerCouncil', 'library', 'westPortal', 'eastPortal', 'shiloach', 'solomonPools', 'aqueduct'].includes(
          p.id,
        ) ||
        landscape.water;
      landscapeLabel(
        p.id,
        p.id === 'solomonPools'
          ? 'Salomonische Teiche'
          : p.id === 'shiloach'
            ? 'Shiloach · Stufenbecken'
            : p.id === 'outerCouncil'
              ? 'Sanhedrin · Lehrhaus'
              : p.id === 'library'
                ? 'Bibliothek · Schriftrollen'
                : p.name,
        p.x + p.w / 2,
        p.y + p.d / 2,
        p.h + 5,
        priority,
      );
    }
    if (camera.zoom < 0.8) landscapeLabel('heichal', 'HAR HABAYIT', 55, 35, 32);
    if (landscape.water) {
      landscapeLabel('gihon', 'Gihon → Shiloach · Tunnel', 108, 115, 4);
      landscapeLabel('oliveWater', 'Ölberg-Leitung · MODELL', 163, 68, 6);
      landscapeLabel('aqueduct', 'SÜDZULEITUNG · 21 km verdichtet', -15, 142, 10);
    }
  }
  // Compass uses projected world axes: east +x, north -y.
  const o = { x: W - 58, y: 90 },
    s = 24;
  ctx.strokeStyle = '#e4d8b5';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(o.x, o.y);
  ctx.lineTo(o.x + s, o.y - s * 0.48);
  ctx.lineTo(o.x + s - 7, o.y - s * 0.48 + 1);
  ctx.moveTo(o.x, o.y);
  ctx.lineTo(o.x + s, o.y + s * 0.48);
  ctx.stroke();
  ctx.font = '10px Segoe UI';
  ctx.fillStyle = '#f0e0b9';
  ctx.textAlign = 'center';
  ctx.fillText('N', o.x + s + 7, o.y - s * 0.48);
  ctx.fillText('O', o.x + s + 7, o.y + s * 0.48 + 3);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#dbcaa8';
  ctx.fillText('Landschaft & Entfernungen schematisch', 18, H - 42);
}
function environmentClick(x, y) {
  for (let i = landscapeHits.length - 1; i >= 0; i--) {
    const h = landscapeHits[i];
    if (Math.abs(x - h.x) < h.w / 2 && Math.abs(y - h.y) < h.h / 2) {
      openRoom(h.id);
      return true;
    }
  }
  return false;
}
function landscapeSources() {
  modal(
    'Jerusalem · Landschaft und Wasser',
    `<p>Der Tempelbetrieb bleibt automatisch. Die Umgebung verbindet bezeugte Orte mit ergänzten, begehbaren Außenanlagen. Die Übersicht verkürzt Entfernungen stark und ist kein maßstäblicher Rekonstruktionsplan.</p><div class="landscapesourcegrid"><article><h3>Osten ist die Vorderseite</h3><p>Vom Osten nach Westen: Osttor → Hof und Altarbereich → Ulam → Heichal → Allerheiligstes. Die Vorderseite des Hauses schaut nach Osten; das Allerheiligste liegt im Westen. Die Kompassrose folgt der Kamera. Abstände und einzelne Bauformen bleiben schematisch.</p><a href="https://www.chabad.org/library/bible_cdo/aid/16145/jewish/Chapter-47.htm" target="_blank" rel="noopener">Jecheskel 47:1 · Eingang nach Osten</a></article><article><h3>Welches Osttor ist geschlossen?</h3><p>Im Jecheskel-Torbild bleibt der äußere Ost-Durchgang geschlossen (44:1–3); der Nasi nutzt die Torhalle, ohne einen allgemeinen Durchgang zu eröffnen. Das innere Osttor öffnet an Schabbat und Rosh Chodesh bis zum Abend (46:1–3). Die Sonderöffnung in 46:12 wird erklärt, aber ohne erfundenen Termin. Besucher gehen durch Nord- oder Südtor, nicht durch das äußere Osttor. Middot 4:2 und Raschi beziehen die Schließung auch auf den südlichen Pishpesh des Heichal; dieser bleibt in der Architektur geschlossen.</p><a href="https://www.chabad.org/library/bible_cdo/aid/16142/jewish/Chapter-44.htm" target="_blank" rel="noopener">Jecheskel 44 mit Raschi</a> · <a href="https://www.chabad.org/library/bible_cdo/aid/16144/jewish/Chapter-46.htm" target="_blank" rel="noopener">Jecheskel 46</a></article><article><h3>Jecheskel 47 · Wasser nach Osten</h3><p>Hier kommt das Wasser nicht von Osten in den Tempel: Es tritt unter der Schwelle hervor, zieht südlich am Altar vorbei und fließt nach Osten. Die zuschaltbare lavendelblaue gestrichelte Linie zeigt diesen prophetischen Wasserweg. Sie ist keine historische Versorgungsleitung von den Salomonischen Teichen und verändert deren Versorgung nicht.</p><a href="https://www.chabad.org/library/bible_cdo/aid/16145/jewish/Chapter-47.htm" target="_blank" rel="noopener">Jecheskel 47:1–2</a></article><article><h3>Die südliche Wasserleitung</h3><p>Das Untere Aquädukt führte von den Salomonischen Teichen südlich von Bethlehem zum Tempelberg: etwa 21 km, ungefähr 765 → 738 m über dem Meer. Die Leitung ist archäologisch belegt. Ein Abschnitt westlich des Tempelbergs wurde an der Westmauer-Plaza ausgegraben und fällt dort von Süden nach Norden ab. Die letzte Verbindung zur Westseite ist im Bild als schematischer Anschluss ausgeführt. Die Karte verdichtet den Verlauf. Die drei sichtbaren Speicherbecken sind ein Landschaftsmotiv der heutigen Anlage, keine Datierung sämtlicher Becken auf dieselbe Bauphase.</p><a href="https://hadashot.iaa.org.il/report_detail_eng.aspx?id=8547&mag_id=121" target="_blank" rel="noopener">Grabungsbericht · Israel Antiquities Authority</a><br><a href="https://hadashot.iaa.org.il/Report_Detail_Eng.aspx?id=1219" target="_blank" rel="noopener">Aquädukt westlich des Tempelbergs · IAA 2009</a></article><article><h3>Gihon, Shiloach und Pilger</h3><p>Der Gihon speist den Shiloach über den unterirdischen Tunnel. Der gestufte Pilgerweg führte vom Becken zum Tempelberg. Das Modell trennt diesen Wasserweg von der südlichen Tempelversorgung.</p><a href="https://cityofdavid.org.il/en/siloam-pool-opened-eng/" target="_blank" rel="noopener">Shiloach · City of David</a><br><a href="https://cityofdavid.org.il/en/5-things-to-know-about-the-pilgrimage-road-eng/" target="_blank" rel="noopener">Pilgerweg · City of David</a></article><article><h3>Ölberg · ergänzte Leitung</h3><p>Der Ölberg liegt östlich des Kidrontals. Die lokale Regenwasserzisterne, die gemauerte Leitung mit Stützbögen und das kleine Empfangsbecken bei der äußeren Anlage sind gestalterische Ergänzungen. Die Rinne ist auch ohne Wasserwege-Filter sichtbar; der Wasserfluss wird animiert. Ein historisch belegtes Ölberg-Aquädukt zum Tempel wird damit nicht behauptet.</p></article><article><h3>Äußere Gebäude und Tore</h3><p>Sanhedrin-Lehrhaus, Schriftrollenbibliothek, Schreibhaus, Herberge, Werkhof und äußere West-/Ostportale sind ergänzte Modellbauten. Der Sanhedrin in der Lishkat HaGazit bleibt gesondert erhalten. Die äußeren Haupttore ersetzen keine Tempeltore; das Jecheskel-Osttor bleibt geschlossen.</p></article></div><p>${roomLink('shiloach')} ${roomLink('library')} ${roomLink('aqueduct')}</p>`,
  );
}
// Resizing changes canvas projection; preserve the manually selected camera.
$('tribalroute').onclick = showTribalRoute;
$('landscapesources').onclick = landscapeSources;
document.addEventListener?.('click', (e) => {
  const b = e.target.closest?.('[data-landscape]');
  if (b) {
    if ($('modal').open) closeModal();
    setLandscape(b.dataset.landscape);
  }
});
renderRoomList();
setLandscape('overview');

// Close-up fixtures share the room clock, pause and clickable detail system.
function drawEnvironmentFixture(f) {
  const x = f.x,
    y = f.y;
  if (f.type === 'scrollrack') {
    for (let row = 0; row < 3; row++) {
      const xx = x - 7 + row * 6;
      for (const dx of [0, 4.3]) elevated(xx + dx, y - 2, 0.45, 0.45, 7, 0, '#9c8058');
      for (let level = 0; level < 4; level++) {
        const z = 1 + level * 1.6;
        elevated(xx, y - 2, 4.8, 3, 0.25, z, '#b29b70', '#7e6848', '#9c805a');
        for (let i = 0; i < 4; i++) {
          const px = xx + 0.65 + i * 1.05;
          const a = point(px, y - 0.4, z + 0.9),
            b = point(px, y + 1, z + 0.9);
          ctx.strokeStyle = i % 2 ? '#ded0ad' : '#c9b889';
          ctx.lineWidth = Math.max(2, scale * camera.zoom * 0.65);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
          ctx.fillStyle = '#806b49';
          ctx.beginPath();
          ctx.ellipse(a.x, a.y, scale * camera.zoom * 0.32, scale * camera.zoom * 0.16, 0, 0, 7);
          ctx.fill();
        }
      }
    }
    return true;
  }
  if (f.type === 'reading') {
    for (let k = 0; k < 3; k++) {
      const xx = x - 7 + k * 6;
      elevated(xx, y - 2, 4, 4, 0.6, 2.1, '#aa9069', '#8a7251', '#9e825c');
      for (const dx of [0, 3.5]) elevated(xx + dx, y - 2, 0.45, 0.5, 2.1, 0, '#a9916b');
      rect(xx + 0.5, y - 1.6, 3, 3, 2.75, '#e2d4b0', '#b19b72');
      for (let i = 0; i < 6; i++)
        lineWorld(
          [
            [xx + 0.8, y - 1.2 + i * 0.35, 2.76],
            [xx + 3, y - 1.2 + i * 0.35, 2.76],
          ],
          '#7b6a4a',
          0.6,
        );
    }
    return true;
  }
  if (f.type === 'studyhall') {
    const seats = [];
    for (let i = 0; i < 15; i++) {
      const a = Math.PI * 0.12 + (i / 14) * Math.PI * 0.76;
      seats.push({ x: x + Math.cos(a) * 14, y: y - Math.sin(a) * 8, id: i });
    }
    for (const p of seats.sort((a, b) => a.x + a.y - b.x - b.y)) {
      elevated(p.x, p.y, 1.6, 1.7, 1, 0, '#b7a984');
      drawHuman({ id: 400 + p.id, role: 'scholar' }, p.x + 0.7, p.y + 0.6, {
        factor: 0.58,
        z: 1,
        seated: true,
        moving: false,
        speaking: p.id === Math.floor(roomAnimation.clock / 2.8) % 15,
      });
    }
    elevated(x - 5, y + 4, 10, 4, 0.6, 2, '#b9a279');
    for (let i = 0; i < 3; i++) rect(x - 4 + i * 3, y + 4.5, 2, 2.5, 2.7, '#e2d3ad');
    return true;
  }
  if (f.type === 'marketstall') {
    for (let row = 0; row < 2; row++) {
      const xx = x - 8 + row * 10;
      elevated(xx, y - 2, 8, 4, 1.3, 0, '#ad9169');
      for (const dx of [0, 7.5]) elevated(xx + dx, y - 2, 0.5, 0.5, 7, 0, '#9b835e');
      poly(
        [
          [xx - 0.6, y - 2.6, 7],
          [xx + 8.5, y - 2.6, 7],
          [xx + 8.5, y + 3, 5.7],
          [xx - 0.6, y + 3, 5.7],
        ],
        row ? '#aa8971' : '#cbb88f',
        '#9f8765',
      );
      for (let i = 0; i < 4; i++) pottery(xx + 1.5 + i * 1.5, y + 1, 1.5, 0.7);
    }
    return true;
  }
  if (f.type === 'portal') {
    stonePortal(x - 12, y - 5, 0, 2);
    return true;
  }
  if (['basin', 'reservoir'].includes(f.type)) {
    steppedPool(x - 13, y - 8, 26, 16, 0.3, f.type === 'basin' ? 5 : 3);
    return true;
  }
  if (f.type === 'spring') {
    poly(
      [
        [x - 7, y - 4, 0],
        [x + 6, y - 4, 0],
        [x + 8, y + 3, 0],
        [x - 7, y + 6, 0],
      ],
      '#a8b29c',
    );
    elevated(x - 6, y - 4, 12, 4, 6, 0, '#b8b89d', '#929779', '#a3a285');
    poly(
      [
        [x - 4, y + 0.1, 0],
        [x + 4, y + 0.1, 0],
        [x + 4, y + 0.1, 4],
        [x - 4, y + 0.1, 4],
      ],
      '#304c44',
    );
    landscapeWater(x - 5, y + 1, 10, 4, 0.2);
    return true;
  }
  if (f.type === 'channel') {
    const route = [
      [x - 7, y - 4, 0.6],
      [x - 3, y - 1, 0.5],
      [x + 4, y + 3, 0.3],
    ];
    terrainRibbon(route, 2.5, '#c5bfa4', '#8a967b');
    terrainRibbon(route, 1.5, '#5b9b99');
    flowAlong(route, '#b9e8d7', roomView === 'gihon' || roomView === 'oliveWater');
    return true;
  }
  if (f.type === 'aqueductsection') {
    for (let j = 0; j < 5; j++) stonePortal(x - 14 + j * 6, y - 3, 0, 0.55);
    terrainRibbon(
      [
        [x - 15, y, 7],
        [x + 15, y, 6.4],
      ],
      3,
      '#cbbb96',
      '#91876c',
    );
    terrainRibbon(
      [
        [x - 15, y, 7.1],
        [x + 15, y, 6.5],
      ],
      1.6,
      '#5d9d9b',
    );
    flowAlong(
      [
        [x - 15, y, 7.2],
        [x + 15, y, 6.6],
      ],
      '#c0e9d9',
    );
    return true;
  }
  if (f.type === 'hillside') {
    for (let k = 0; k < 5; k++)
      elevated(
        x - 15 + k * 2,
        y - 10 + k,
        30 - k * 4,
        17 - k * 2,
        1,
        k * 0.9,
        ['#b5b58d', '#a7ab82', '#9dA379', '#949b70', '#aab187'][k],
        '#95997c',
        '#a0a581',
      );
    for (let i = 0; i < 10; i++) oliveTree(x - 10 + (i % 5) * 5, y - 6 + Math.floor(i / 5) * 9, 4, i);
    terrainRibbon(
      [
        [x + 12, y + 5, 0.2],
        [x + 6, y + 1, 2],
        [x, y - 2, 4],
      ],
      3,
      '#d1c29f',
    );
    return true;
  }
  if (f.type === 'valley') {
    terrainRibbon(
      [
        [x - 15, y - 8, 0],
        [x - 2, y + 1, -1],
        [x + 15, y + 10, -1],
      ],
      17,
      '#afa382',
    );
    terrainRibbon(
      [
        [x - 15, y - 8, 0],
        [x - 2, y + 1, -1],
        [x + 15, y + 10, -1],
      ],
      6,
      '#d5c6a1',
    );
    for (let i = 0; i < 8; i++) oliveTree(x - 11 + i * 3, y - 9, 1, i);
    return true;
  }
  if (f.type === 'pilgrimsteps') {
    for (let j = 0; j < 20; j++) rect(x - 6, y - 10 + j, 12, 1, (20 - j) * 0.2, '#d1c09d', '#988c72');
    for (let i = 0; i < 8; i++) {
      const u = (roomAnimation.clock * 0.035 + i / 8) % 1;
      drawHuman({ id: 420 + i, role: 'visitor' }, x - 4 + (i % 3) * 4, y + 10 - u * 20, {
        z: u * 4,
        factor: 0.75,
        time: roomAnimation.clock,
        moving: roomAnimation.running,
      });
    }
    return true;
  }
  return false;
}

export {
  AQUEDUCT_PATH,
  EZEKIEL_WATER_PATH,
  GIHON_PATH,
  JERUSALEM_HOUSES,
  LANDSCAPE_PRESETS,
  LANDSCAPE_SOURCES,
  OLIVE_PATH,
  PILGRIM_BUILDING_CLEARANCE,
  PILGRIM_PATH,
  PILGRIM_STREET_WIDTH,
  drawEnvironmentFixture,
  drawLandscapeBuildings,
  drawLandscapeLabels,
  drawLandscapePeople,
  drawLandscapeTerrain,
  environmentClick,
  environmentJobs,
  houseStreetEnvelope,
  landscape,
  landscapeSources,
  pathCrossesRect,
  regions,
  routePoint3,
  setLandscape,
};
