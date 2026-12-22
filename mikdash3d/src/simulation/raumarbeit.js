// Arbeitsabläufe in den Räumen
import '../ui/raumpanel.js'; // legt die Auswertungsreihenfolge fest – muss der erste Import bleiben
import { $ } from './tagesablauf.js';
import { activeIndex, elapsed, events, sim } from './engine.js';
import { ROOM_BY_ID } from '../data/raeume.js';
import { activity, holyAccess, roomView } from '../ui/raumpanel.js';
import { camera, ctx, lineWorld, point, routePoint, scale } from '../ui/karte.js';
import { drawHuman } from '../scene/figuren2d.js';
import { gateStatus } from '../scene/tore-wachen.js';
import { environmentJobs } from '../scene/landschaft.js';
import { smokeAt } from '../scene/raum2d.js';

// Independent, visible room work cycles. Preview motion never books a ritual or inventory event.
const roomAnimation = {
  clock: 0,
  running: true,
  speed: 1,
  key: '',
  jobs: [],
  mode: 'preview',
};
function councilSpeaker(time = roomAnimation.clock) {
  return Math.floor(time / 2.5) % 71;
}
function sceneTime() {
  return roomView ? roomAnimation.clock : elapsed;
}
const WORK_NAMES = {
  menorah: 'Nerot pflegen & Öl bereitstellen',
  breadtable: 'Brote ordnen & bereitstellen',
  incense: 'Ketoret zum inneren Altar bringen',
  curtain: 'Dienstweg an der Parochet',
  marbletable: 'Lechem HaPanim hineintragen',
  goldtable: 'Lechem HaPanim hinaustragen',
  stone: 'Dienst am Even HaShetiya',
  pan: 'Machta und Kaf bereitstellen',
  hearth: 'Feuer betreuen',
  beds: 'Nachtlager & Vorbereitung',
  keys: 'Schlüssel prüfen',
  sheep: 'Lämmer betreuen',
  inspection: 'Prüfen & vorbereiten',
  oven: 'Teig formen & am Ofen arbeiten',
  sacks: 'Vorräte tragen & ausgeben',
  stones: 'Wachrunde bei der Genizah',
  stairs: 'Zugang & Vorbereitung',
  bath: 'Wasser & Tevila-Vorbereitung',
  council: 'Beraten & zuhören',
  scrolls: 'Schreiben & lesen',
  lottery: 'Payis · Dienste zuweisen',
  well: 'Wasser schöpfen',
  jars: 'Gefäße füllen & tragen',
  desk: 'Prüfen & protokollieren',
  hides: 'Häute vorbereiten',
  clothes: 'Gewänder ausgeben & ordnen',
  vats: 'Waschplätze reinigen',
  steps: 'Tor- und Wegdienst',
  lamps: 'Festlichter & Vorhof',
  shofarot: 'Spendengefäße betreuen',
  pots: 'Am Kochplatz arbeiten',
  bench: 'Vorbereitung & Aufenthalt',
  logs: 'Holz prüfen & bereitstellen',
  spices: 'Samanim abmessen',
  mortar: 'Ketoret zerstoßen',
  watch: 'Wache & Kontrolle',
  chests: 'Zählen & verwahren',
  shelves: 'Ausgabe & Aufbewahrung',
  vessels: 'Kelim prüfen & reinigen',
  rings: 'Dienstplätze vorbereiten',
  hooks: 'Haken & Tische reinigen',
  instruments: 'Instrumente spielen & stimmen',
  altar: 'Ma’aracha & öffentlichen Dienst betreuen',
  ramp: 'Aufgang & Dienstweg',
  kiyor: 'Kiddush Yadayim veRaglayim',
  wheel: 'Wassermechanik bedienen',
  door: 'Tore beaufsichtigen',
  loom: 'Weben & Textilien vorbereiten',
  tools: 'Geräte bearbeiten & prüfen',
};
const PROPS = {
  menorah: 'oil',
  breadtable: 'bread',
  incense: 'pan',
  marbletable: 'bread',
  goldtable: 'bread',
  pan: 'pan',
  oven: 'bread',
  sacks: 'sack',
  sheep: 'none',
  inspection: 'scroll',
  bath: 'jar',
  vats: 'jar',
  well: 'bucket',
  jars: 'jar',
  desk: 'scroll',
  clothes: 'cloth',
  hides: 'cloth',
  logs: 'wood',
  spices: 'bowl',
  mortar: 'pestle',
  chests: 'coin',
  shelves: 'box',
  vessels: 'bowl',
  rings: 'brush',
  hooks: 'brush',
  instruments: 'instrument',
  altar: 'wood',
  kiyor: 'water',
  wheel: 'bucket',
  loom: 'cloth',
  tools: 'hammer',
  scrolls: 'pen',
  council: 'scroll',
  keys: 'key',
  watch: 'lantern',
  stones: 'lantern',
  lamps: 'lantern',
  pots: 'bowl',
  beds: 'none',
  stairs: 'lantern',
  steps: 'none',
  door: 'none',
  curtain: 'none',
  bench: 'none',
  hearth: 'wood',
  ramp: 'wood',
  lottery: 'none',
  shofarot: 'coin',
  stone: 'pan',
};
function station(f) {
  const offsets = {
    council: [0, 8],
    breadtable: [0, 4],
    menorah: [3, 3],
    curtain: [4, 0],
    stone: [5, 1],
    altar: [6, 3],
    bath: [7, 3],
    vats: [7, 3],
    well: [4, 3],
    kiyor: [4, 3],
    sheep: [6, 3],
    rings: [6, 4],
    stairs: [5, 3],
    beds: [6, 4],
  };
  const o = offsets[f.type] || [3, 4];
  return [Math.max(8, Math.min(49, f.x + o[0])), Math.max(8, Math.min(33, f.y + o[1]))];
}
function makeWorkJob(r, f, index, override = {}) {
  const target = station(f),
    home = [43 - index * 3, 34],
    supply = [49 - index * 2, 31],
    type = f.type,
    prop = override.prop || PROPS[type] || 'box',
    label = override.label || WORK_NAMES[type] || 'Vorbereitung',
    role = override.role || (r.id === 'inner' ? 'priest' : activity(r).role),
    work = override.work || type;
  const steps = override.steps || [
    {
      at: supply,
      duration: 2.5,
      kind: 'walk',
      label: 'Zum Vorbereitungsplatz gehen',
      prop: 'none',
    },
    {
      at: supply,
      duration: 1.8,
      kind: 'pick',
      label: 'Material aufnehmen',
      prop,
    },
    {
      at: target,
      duration: 3.5,
      kind: 'walk',
      label: prop === 'none' ? 'Zum Dienstort gehen' : 'Material zur Einrichtung tragen',
      prop,
    },
    { at: target, duration: 5, kind: 'work', label, prop, work },
    {
      at: target,
      duration: 1.2,
      kind: 'place',
      label: 'Arbeitsschritt abschließen',
      prop,
    },
    {
      at: home,
      duration: 3,
      kind: 'walk',
      label: 'Zum nächsten Arbeitsschritt zurückkehren',
      prop: 'none',
    },
  ];
  return {
    id: index,
    fixture: f,
    fixtureIndex: r.fixtures.indexOf(f),
    role,
    prop,
    label,
    work,
    home,
    steps,
    total: steps.reduce((n, s) => n + s.duration, 0),
    offset: index * 4.1 + 1.5,
  };
}
function makeRoomJobs(r) {
  if (r.external) return environmentJobs(r);
  const a = activity(r),
    ev = events[activeIndex()];
  let fs = r.fixtures.filter((f) => !['curtain', 'door', 'stairs', 'steps', 'ramp', 'bench'].includes(f.type));
  if (!fs.length) fs = r.fixtures;
  if (r.gate) {
    const f = r.fixtures.find((f) => f.type === 'watch'),
      state = gateStatus(r.gate);
    return [
      makeWorkJob(r, f, 0, {
        role: 'leviguard',
        work: 'watch',
        prop: 'key',
        label: state.open ? 'Torwache · Zugang beobachten' : 'Geschlossenes Tor kontrollieren',
        steps: [
          {
            at: [35, 31],
            duration: 5,
            kind: 'walk',
            label: 'Torhalle kontrollieren',
            prop: 'key',
          },
          {
            at: [35, 31],
            duration: 4,
            kind: 'work',
            label: state.open ? 'Geöffneten Durchgang beaufsichtigen' : 'Tor bleibt geschlossen',
            work: 'watch',
            prop: 'key',
          },
          {
            at: [17, 31],
            duration: 5,
            kind: 'walk',
            label: 'Wachgang fortsetzen',
            prop: 'key',
          },
          {
            at: [17, 31],
            duration: 3,
            kind: 'work',
            label: 'Wachposten halten',
            work: 'watch',
            prop: 'key',
          },
        ],
      }),
    ];
  }
  if (r.id === 'inner') {
    const f = r.fixtures.find((f) => f.type === 'stone'),
      label = /Herausnahme/.test(ev.desc)
        ? 'Kaf & Machta herausnehmen'
        : /Se'ir/.test(ev.desc)
          ? 'Avoda · Dam HaSe’ir'
          : /Dam HaPar/.test(ev.desc)
            ? 'Avoda · Dam HaPar'
            : 'Ketoret lifnai veLifnim';
    return [
      makeWorkJob(r, f, 0, {
        label,
        work: /Herausnahme/.test(ev.desc) ? 'retrieve' : /Haza|Dam/.test(ev.desc) ? 'sprinkle' : 'incense',
        prop: /Haza|Dam/.test(ev.desc) ? 'bowl' : 'pan',
        steps: [
          {
            at: [44, 25],
            duration: 2,
            kind: 'walk',
            label: 'Der Kohen Gadol tritt ein',
            prop: 'pan',
          },
          {
            at: [30, 22],
            duration: 4,
            kind: 'walk',
            label: 'Zum Even HaShetiya gehen',
            prop: 'pan',
          },
          {
            at: [30, 22],
            duration: 7,
            kind: 'work',
            label,
            work: /Herausnahme/.test(ev.desc) ? 'retrieve' : /Haza|Dam/.test(ev.desc) ? 'sprinkle' : 'incense',
            prop: /Haza|Dam/.test(ev.desc) ? 'bowl' : 'pan',
          },
          {
            at: [44, 25],
            duration: 4,
            kind: 'walk',
            label: 'In Richtung Heichal zurückkehren',
            prop: /Herausnahme/.test(ev.desc) ? 'pan' : 'none',
          },
        ],
      }),
    ];
  }
  if (['levi', 'instruments'].includes(r.id))
    return [
      makeWorkJob(
        r,
        r.fixtures.find((f) => f.type === 'instruments'),
        0,
        {
          role: 'musician',
          work: 'music',
          prop: 'instrument',
          label: 'Levi’im · Instrument stimmen & spielen',
        },
      ),
    ];
  if (r.id === 'nitzotz')
    return [
      makeWorkJob(
        r,
        r.fixtures.find((f) => f.type === 'watch'),
        0,
        {
          role: 'leviguard',
          work: 'watch',
          prop: 'key',
          label: 'Levi’im · Kontrollgang an der Wache',
        },
      ),
    ];
  if (r.id === 'stones')
    return [
      makeWorkJob(r, fs[0], 0, {
        label: 'Wachrunde · verwahrte Steine bleiben unberührt',
        work: 'watch',
        role: 'guard',
        prop: 'lantern',
        steps: [
          {
            at: [17, 31],
            duration: 5,
            kind: 'walk',
            label: 'Genizah bewachen',
            prop: 'lantern',
          },
          {
            at: [17, 31],
            duration: 3,
            kind: 'work',
            label: 'Wachposten kontrollieren',
            work: 'watch',
            prop: 'lantern',
          },
          {
            at: [41, 30],
            duration: 5,
            kind: 'walk',
            label: 'Wachrunde fortsetzen',
            prop: 'lantern',
          },
          {
            at: [41, 30],
            duration: 3,
            kind: 'work',
            label: 'Genizah verwahrt',
            work: 'watch',
            prop: 'lantern',
          },
        ],
      }),
    ];
  if (r.id === 'heichal' && a.active) {
    if (/Ketoret/.test(ev.title)) fs = fs.filter((f) => f.type === 'incense');
    else if (/Lechem/.test(ev.title)) fs = fs.filter((f) => f.type === 'breadtable');
    else if (/Nerot|Menora/.test(ev.desc)) fs = fs.filter((f) => f.type === 'menorah');
  }
  if (r.id === 'roofbath') fs = fs.filter((f) => f.type === 'bath' || f.type === 'clothes');
  if (r.id === 'moked')
    return fs.map((f, i) =>
      makeWorkJob(r, f, i, {
        role: 'priest',
        work: f.type === 'beds' ? 'rest' : f.type === 'keys' ? 'keys' : f.type,
      }),
    );
  if (r.id === 'gazit' && a.active && /Payis/.test(ev.title))
    return [
      makeWorkJob(
        r,
        r.fixtures.find((f) => f.type === 'lottery'),
        0,
        {
          role: 'priest',
          work: 'lottery',
          prop: 'none',
          label: 'Payis · Finger anzeigen & Dienste zuweisen',
        },
      ),
    ];
  if (r.id === 'gazit') {
    const council = r.fixtures.find((f) => f.type === 'council'),
      scrolls = r.fixtures.find((f) => f.type === 'scrolls'),
      secondScribe = r.fixtures.filter((f) => f.type === 'scrolls')[1],
      payis = r.fixtures.find((f) => f.type === 'lottery');
    return [
      makeWorkJob(r, council, 0, {
        role: 'judge',
        work: 'speak',
        prop: 'scroll',
        label: 'Sanhedrin · Vortrag & Beratung',
        steps: [
          {
            at: [27, 28],
            duration: 3,
            kind: 'walk',
            label: 'Zum Beratungsplatz gehen',
            prop: 'scroll',
          },
          {
            at: [27, 28],
            duration: 7,
            kind: 'work',
            label: 'Dajanim beraten · wechselnde Sprecher',
            work: 'speak',
            prop: 'scroll',
          },
          {
            at: [42, 30],
            duration: 4,
            kind: 'walk',
            label: 'Schriftrolle an die Sofrim übergeben',
            prop: 'scroll',
          },
          {
            at: [42, 30],
            duration: 3,
            kind: 'place',
            label: 'Protokoll zur Beratung bereitstellen',
            prop: 'scroll',
          },
        ],
      }),
      makeWorkJob(r, scrolls, 1, {
        role: 'scribe',
        work: 'write',
        prop: 'pen',
        label: 'Sofrim · Aussagen schriftlich festhalten',
      }),
      makeWorkJob(r, scrolls, 2, {
        role: 'scholar',
        work: 'learn',
        prop: 'scroll',
        label: 'Schüler · Quellen vergleichen',
        steps: [
          {
            at: [43, 30],
            duration: 3,
            kind: 'walk',
            label: 'Schriftrolle holen',
            prop: 'none',
          },
          {
            at: [43, 30],
            duration: 2,
            kind: 'pick',
            label: 'Quelle auswählen',
            prop: 'scroll',
          },
          {
            at: [29, 31],
            duration: 4,
            kind: 'walk',
            label: 'Zur Schülerreihe gehen',
            prop: 'scroll',
          },
          {
            at: [29, 31],
            duration: 6,
            kind: 'work',
            label: 'Schüler lesen & besprechen die Quelle',
            work: 'learn',
            prop: 'scroll',
          },
        ],
      }),
      makeWorkJob(r, payis, 3, {
        role: 'priest',
        work: /Payis/.test(ev.title) ? 'lottery' : 'learn',
        prop: 'scroll',
        label: /Payis/.test(ev.title) ? 'Payis · Dienste zuweisen' : 'Lernen in der Lishkat HaGazit',
      }),
      makeWorkJob(r, secondScribe, 4, {
        role: 'scribe',
        work: 'write',
        prop: 'pen',
        label: 'Sofrim · zweite Mitschrift',
      }),
    ];
  }
  return fs.slice(0, 4).map((f, i) =>
    makeWorkJob(r, f, i, {
      work:
        f.type === 'instruments'
          ? 'music'
          : f.type === 'desk' || f.type === 'scrolls'
            ? 'write'
            : f.type === 'beds'
              ? 'rest'
              : f.type === 'inspection'
                ? 'inspect'
                : f.type === 'vessels' || f.type === 'vats' || f.type === 'hooks' || f.type === 'rings'
                  ? 'clean'
                  : f.type,
    }),
  );
}
function motionKey(r) {
  if (r.gate) return r.id + '|' + gateStatus(r.gate).label + '|' + sim.iso;
  const ev = events[activeIndex()],
    a = activity(r);
  return r.id + '|' + (a.active ? ev.title + '|' + ev.desc : 'preview') + '|' + sim.iso;
}
function prepareRoomAnimation(r, reset = false) {
  const key = motionKey(r);
  if (reset || key !== roomAnimation.key) {
    roomAnimation.key = key;
    roomAnimation.jobs = makeRoomJobs(r);
    if (reset) roomAnimation.clock = 0;
  }
  roomAnimation.mode = r.id === 'inner' ? 'live' : activity(r).active ? 'live' : 'preview';
}
function workActorState(job, time = roomAnimation.clock) {
  let t = (((time + job.offset) % job.total) + job.total) % job.total,
    index = 0;
  for (let i = 0; i < job.steps.length; i++) {
    if (t < job.steps[i].duration) {
      index = i;
      break;
    }
    t -= job.steps[i].duration;
  }
  const step = job.steps[index],
    prev = index ? job.steps[index - 1].at : job.steps[job.steps.length - 1].at,
    fraction = t / step.duration,
    at = step.kind === 'walk' ? routePoint([prev, [prev[0], 34], [step.at[0], 34], step.at], fraction) : step.at;
  return {
    job,
    step,
    index,
    fraction,
    x: at[0],
    y: at[1],
    carry: step.prop && step.prop !== 'none',
    moving: step.kind === 'walk',
    working: ['work', 'pick', 'place'].includes(step.kind),
  };
}
function roomWorkStates() {
  return roomAnimation.jobs.map((j) => workActorState(j));
}
function roomEffectActive(type) {
  return roomWorkStates().some((s) => s.working && s.job.fixture.type === type);
}
function tickRoomAnimation(dt) {
  if (!roomView) return;
  const r = ROOM_BY_ID.get(roomView);
  if (r.id === 'inner' && !holyAccess()) return;
  prepareRoomAnimation(r);
  if (roomAnimation.running && !$('modal').open) roomAnimation.clock += Math.max(0, dt) * roomAnimation.speed;
}
function updateMotionPanel() {
  if (!roomView) return;
  const state = roomWorkStates()[0];
  $('roomanimplay').textContent = roomAnimation.running ? 'Ⅱ Raumanimation' : '▶ Raumanimation';
  $('roomanimmode').textContent = ROOM_BY_ID.get(roomView)?.external
    ? 'Alltag & Landschaft · Modellanimation'
    : roomAnimation.mode === 'preview'
      ? 'Lernanimation · außerhalb der Dienstzeit'
      : 'Raumablauf zum Tagesplan';
  $('roomaction').textContent = state ? state.step.label : 'Wache und Vorbereitung';
  $('roomactionprogress').style.width = state ? Math.round(state.fraction * 100) + '%' : '0%';
}
$('roomanimplay').onclick = () => {
  roomAnimation.running = !roomAnimation.running;
  updateMotionPanel();
};
$('roomanimspeed').onchange = (e) => (roomAnimation.speed = Number(e.target.value));
function drawCarriedProp(prop, p, s, bob = 0) {
  ctx.save();
  ctx.translate(p.x + s * 0.75, p.y - s * 1.25 + bob);
  switch (prop) {
    case 'bread':
      ctx.fillStyle = '#d1ae73';
      ctx.fillRect(-s * 0.8, -s * 0.5, s * 1.7, s * 0.6);
      ctx.strokeStyle = '#8e7144';
      ctx.lineWidth = 1;
      ctx.strokeRect(-s * 0.8, -s * 0.5, s * 1.7, s * 0.6);
      break;
    case 'wood':
      ctx.strokeStyle = '#9b7246';
      ctx.lineWidth = s * 0.4;
      ctx.beginPath();
      ctx.moveTo(-s, -s * 0.7);
      ctx.lineTo(s, s * 0.7);
      ctx.moveTo(-s * 0.7, -s * 0.8);
      ctx.lineTo(s * 0.9, s * 0.4);
      ctx.stroke();
      break;
    case 'cloth':
      ctx.fillStyle = '#e0d5bf';
      ctx.fillRect(-s * 0.65, -s * 0.7, s * 1.5, s * 1.1);
      ctx.strokeStyle = '#ab9070';
      ctx.strokeRect(-s * 0.65, -s * 0.7, s * 1.5, s * 1.1);
      break;
    case 'scroll':
    case 'pen':
      ctx.fillStyle = '#ddceaa';
      ctx.fillRect(-s * 0.6, -s * 0.7, s * 1.25, s * 0.85);
      ctx.strokeStyle = '#716347';
      ctx.beginPath();
      ctx.moveTo(-s * 0.3, -s * 0.3);
      ctx.lineTo(s * 0.3, -s * 0.3);
      ctx.stroke();
      break;
    case 'lantern':
      ctx.fillStyle = '#ba9654';
      ctx.fillRect(-s * 0.45, -s * 0.6, s * 0.9, s * 1.2);
      ctx.fillStyle = '#ffda78';
      ctx.fillRect(-s * 0.2, -s * 0.4, s * 0.4, s * 0.7);
      break;
    case 'key':
      ctx.strokeStyle = '#d4bc7e';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, -s * 0.45, s * 0.4, 0, 7);
      ctx.moveTo(0, 0);
      ctx.lineTo(0, s * 0.85);
      ctx.moveTo(0, s * 0.5);
      ctx.lineTo(s * 0.35, s * 0.5);
      ctx.moveTo(0, s * 0.8);
      ctx.lineTo(s * 0.35, s * 0.8);
      ctx.stroke();
      break;
    case 'hammer':
    case 'pestle':
    case 'brush':
      ctx.strokeStyle = '#ac8b58';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.5);
      ctx.lineTo(0, -s * 0.8);
      ctx.stroke();
      ctx.fillStyle = prop === 'brush' ? '#c6b993' : '#91978b';
      ctx.fillRect(-s * 0.45, -s, s * 0.9, s * 0.45);
      break;
    case 'instrument':
      ctx.strokeStyle = '#d0ae6e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.7, s, 0, 0, 7);
      ctx.moveTo(-s * 0.4, -s * 0.8);
      ctx.lineTo(-s * 0.4, s * 0.8);
      ctx.moveTo(s * 0.15, -s * 0.8);
      ctx.lineTo(s * 0.15, s * 0.8);
      ctx.stroke();
      break;
    case 'coin':
      ctx.fillStyle = '#e6c879';
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.55, 0, 7);
      ctx.fill();
      break;
    case 'pan':
    case 'bowl':
      ctx.fillStyle = '#caa24e';
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.9, s * 0.45, 0, 0, 7);
      ctx.fill();
      ctx.strokeStyle = '#e3bf76';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(s * 0.5, 0);
      ctx.lineTo(s * 1.5, 0);
      ctx.stroke();
      break;
    case 'jar':
    case 'bucket':
    case 'oil':
    case 'water':
      ctx.fillStyle = prop === 'oil' ? '#ae9c62' : prop === 'bucket' ? '#9d8562' : '#b58c60';
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.6, s * 0.85, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = prop === 'oil' ? '#e3c780' : '#77aaa6';
      ctx.fillRect(-s * 0.35, -s * 0.75, s * 0.7, s * 0.2);
      break;
    default:
      ctx.fillStyle = prop === 'sack' ? '#c2ae87' : '#b2996b';
      ctx.fillRect(-s * 0.6, -s * 0.6, s * 1.2, s * 1.2);
  }
  ctx.restore();
}
function drawWorkingActor(st) {
  drawHuman({ id: st.job.id + 3, role: st.job.role }, st.x, st.y, {
    factor: 1.03,
    state: st,
    selected: st.job.id === 0 && st.working,
    face: st.job.fixture.x < st.x ? -1 : 1,
  });
}

function drawWorkEffect(st) {
  if (!st.working) return;
  const f = st.job.fixture,
    t = roomAnimation.clock,
    q = point(f.x, f.y, 3),
    s = scale * camera.zoom;
  ctx.strokeStyle = '#d6bd7877';
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  ctx.ellipse(point(f.x, f.y).x, point(f.x, f.y).y, 18, 8, 0, 0, 7);
  ctx.stroke();
  ctx.setLineDash([]);
  const type = st.step.work || st.job.work;
  if (['well', 'bath', 'kiyor', 'vats', 'clean', 'jars', 'wheel'].includes(type)) {
    for (let i = 0; i < 7; i++) {
      const u = (t * 0.8 + i * 0.17) % 1;
      ctx.fillStyle = '#a9d3cc';
      ctx.beginPath();
      ctx.ellipse(q.x + Math.sin(i) * 8, q.y + u * 19, 1, 2, 0, 0, 7);
      ctx.fill();
    }
  }
  if (['oven', 'sacks', 'spices', 'mortar', 'breadtable'].includes(type)) {
    for (let i = 0; i < 9; i++) {
      const u = (t * 0.6 + i * 0.17) % 1;
      ctx.fillStyle = `rgba(224,207,170,${(1 - u) * 0.7})`;
      ctx.beginPath();
      ctx.arc(q.x + Math.sin(i * 3) * 14 + u * 5, q.y - u * 17, 1.3, 0, 7);
      ctx.fill();
    }
  }
  if (['incense', 'pan'].includes(type)) smokeAt(f.x, f.y, roomView === 'inner' ? 1 : 5);
  if (type === 'sprinkle') {
    for (let i = 0; i < 5; i++) {
      const u = (t * 0.6 + i * 0.17) % 1;
      ctx.fillStyle = '#d7b785';
      ctx.beginPath();
      ctx.arc(q.x + u * 18, q.y - u * 12, 1, 0, 7);
      ctx.fill();
    }
  }
  if (type === 'music' || type === 'instruments') {
    ctx.font = '19px Georgia';
    ctx.fillStyle = '#d6c58f';
    for (let i = 0; i < 3; i++) {
      const u = (t * 0.35 + i * 0.33) % 1;
      ctx.globalAlpha = 1 - u;
      ctx.fillText(i % 2 ? '♪' : '♫', q.x - 8 + u * 17, q.y - u * 35);
    }
    ctx.globalAlpha = 1;
  }
  if (type === 'write') {
    const u = Math.sin(t * 4);
    ctx.strokeStyle = '#5c4f31';
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(q.x - 9, q.y + 2 + i * 3);
      ctx.lineTo(q.x - 9 + (10 + u * 4), q.y + 2 + i * 3);
      ctx.stroke();
    }
  }
  if (type === 'loom') {
    const u = Math.sin(t * 4) * 2;
    lineWorld(
      [
        [f.x - 4, f.y, 4 + u],
        [f.x + 4, f.y, 4 + u],
      ],
      '#d2b789',
      3,
    );
  }
  if (type === 'tools') {
    for (let i = 0; i < 5; i++) {
      const u = (t + i * 0.17) % 1;
      ctx.fillStyle = `rgba(240,202,117,${1 - u})`;
      ctx.fillRect(q.x + Math.cos(i) * u * 12, q.y - Math.sin(i) * u * 14, 2, 2);
    }
  }
  if (['inspect', 'sheep', 'logs', 'keys', 'vessels'].includes(type)) {
    ctx.fillStyle = '#b9d38a';
    ctx.font = '16px Segoe UI';
    ctx.fillText('✓', q.x + 12, q.y - 7 - Math.sin(t * 2) * 2);
  }
  if (type === 'chests' || type === 'shofarot') {
    ctx.fillStyle = '#e4c772';
    for (let i = 0; i < 3; i++) {
      const u = (t * 0.4 + i * 0.33) % 1;
      ctx.beginPath();
      ctx.arc(q.x + u * 14, q.y - 8 + u * 12, 2, 0, 7);
      ctx.fill();
    }
  }
}

export {
  PROPS,
  WORK_NAMES,
  councilSpeaker,
  drawCarriedProp,
  drawWorkEffect,
  drawWorkingActor,
  makeWorkJob,
  prepareRoomAnimation,
  roomAnimation,
  roomEffectActive,
  roomWorkStates,
  sceneTime,
  tickRoomAnimation,
  updateMotionPanel,
};
