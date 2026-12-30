// Ansicht »Mikdash · maßstäblich«: Kamera, Dienstfolge, Pilgerweg und Erklärtafel.
import { addDays, backtagZweiBrote, dayNum, esc, festInfo } from '../simulation/kalender.js';
import { $, sunlight } from '../simulation/tagesablauf.js';
import { activeIndex, elapsed, events, plan, sim } from '../simulation/engine.js';
import { ANSICHT, DREI, V3, camera3Matrices, drawSoftware3, drawWebGL3, orbit3, scene3d } from '../scene/mesh3d.js';
import { DPR, H, W, ctx } from '../ui/karte.js';
import { setCountryScope } from '../ui/land.js';
import { baueMikdash, leuchtenglanz, zeichneNikanor, zeichnePforte } from './bau.js';
import { kammerleben } from './kammerleben.js';
import { PFORTE, TORSTAND } from './tore.js';
import { nikanorOffen, torstand, torzeiten } from './torzeiten.js';
import { WACHT } from './tageslauf.js';
import { geraeteschilder, zeigeGeraete } from './geraete.js';
import { lehrblick } from './blutlehre.js';
import { WIRKLICH, aufWeg, baueDienst, laenge } from './dienst.js';
import { BLICKE, ORT } from './orte.js';
import { TAKT } from '../ui/musiktakt.js';
import { standhoehe } from './masse.js';
import { grosseFlaechen, verdeckt } from './verdeckung.js';

const SPEICHER = 'minhal_3d_mikdash';
// Zugehörige Innenräume der Lernansicht
const RAUM = {
  heichal: 'heichal',
  ulam: 'ulam',
  altar: 'altar',
  kijor: 'water',
  ringe: 'slaughter',
  duchan: 'levi',
  nikanor: 'nicanor',
  nashim: 'women',
  nesirim: 'nazir',
  ezim: 'woodroom',
  mezoraim: 'metzora',
  schemanja: 'oils',
  schofarot: 'shekalim',
  moked: 'moked',
  avtinas: 'avtinas',
  nizoz: 'nitzotz',
  gasit: 'gazit',
  parwa: 'parvah',
};
// Der Bau wechselt mit jedem Zustand der Tore. Die letzten bleiben liegen, damit es dabei nicht jedes Mal stockt;
// ebenso viele behält der Renderer auf der Grafikkarte.
const bauten = new Map();
function bau(key, o) {
  const m = bauten.get(key) ?? baueMikdash(o);
  bauten.delete(key);
  bauten.set(key, m);
  if (bauten.size > 3) bauten.delete(bauten.keys().next().value);
  return m;
}
let zeiten = null;
/** Wann in den Kammern geschlafen, gesessen und gearbeitet wird; einmal je Tag aus der Tagesordnung */
function kammerzeiten() {
  if (zeiten?.iso === sim.iso) return zeiten;
  const wann = (r, sonst) => events.find((e) => r.test(e.title))?.h ?? sonst,
    { fest } = plan,
    { rise, set } = sunlight(sim.iso);
  return (zeiten = {
    iso: sim.iso,
    auf: wann(/Payis 1/, rise - 1.6),
    morgen: wann(/Shechitat HaTamid|Evarim/, rise),
    abend: wann(/Tamid · Nachmittag/, set - 3),
    nacht: torzeiten(sim.iso).hofZu + 0.6,
    ruhetag: !!(fest.shabbat || fest.yomTov || fest.code.includes('yk')),
    erev: new Date(sim.iso + 'T12:00Z').getUTCDay() === 5 && !fest.yomTov && !(sim.h < 12 && backtagZweiBrote(sim.iso)), // vormittags stehen dort die zwei Brote im Ofen (schawuot.js)
    absonderung: [1, 2, 3, 4, 5, 6, 7].some((n) => festInfo(addDays(sim.iso, n)).code.includes('yk')),
  });
}
export const mikdash = {
  camera: {
    yaw: 0.72,
    pitch: 0.42,
    distance: 420,
    target: [150, 16, 85],
    bird: false,
    orbit: false,
    lastPitch: 0.42,
  },
  blick: 'asara',
  schnitt: false,
  kammern: 'mischna',
  dienst: null, // fest gewählter Dienst (Index) oder null = folgt der Tageszeit
  tour: false,
  tourSeit: 0,
  gang: null,
  ort: null,
  lehrblick: undefined, // zuletzt angeflogener Blick einer Lehrtafel; null = man schaut selbst
  szene: -1,
  szeneSeit: -99,
  stunde: NaN, // zuletzt gezeigte Uhrzeit in Stunden, um einen Griff an die Uhr zu erkennen
  tafel: '',
  flug: null,
  tore: 'offen', // Zustand der Tore, siehe tore.js
  pforte: 0, // wie weit das Pförtchen zum Beit HaMoked offen steht, 0 … 1
  simcha: false, // die großen Leuchter stehen in der Ezrat Naschim
  // Wer zu Fuß unterwegs ist (oberflaechen/erleben): bild(dt) stellt vor jedem Bild camera.ich, figuren(netz) zeichnet
  // die Figuren aus dem Kern zu den bisherigen Szenen.
  fuss: null,
};
try {
  if (localStorage.getItem(SPEICHER) === 'rambam') mikdash.kammern = 'rambam';
} catch {
  /* Speicher nicht verfügbar */
}
// Weg eines Pilgers mit Haltepunkten (Middot 1:3; 2:2–6)
const GANG = [
  [190, 392, 'chulda'],
  [190, 352],
  [220, 300, 'stoa'],
  [366, 240],
  [366, 100, 'soreg'],
  [364, 67.5],
  [330, 67.5],
  [285, 67.5, 'nashim'],
  [222, 67.5],
  [207, 67.5, 'stufen'],
  [190, 67.5, 'nikanor'],
  [181, 67.5, 'jisrael'],
  [177.5, 67.5, 'altar'],
];
export function mikdashStart() {
  waehleBlick(mikdash.blick, true);
  mikdash.tafel = '';
  $('vieweyebrow').textContent = 'BEIT HAMIKDASCH · MASSSTÄBLICH NACH MIDDOT';
  $('viewtitle').textContent = 'Das Haus, Elle für Elle.';
}
export function waehleBlick(id, sofort) {
  const b = BLICKE.find((v) => v.id === id) || BLICKE[1],
    c = mikdash.camera;
  mikdash.blick = b.id;
  mikdash.gang = b.gang ? { s: 0, halt: 0, naechster: 0 } : null;
  if (b.schnitt !== undefined || mikdash.schnitt) mikdash.schnitt = !!b.schnitt;
  c.bird = c.orbit = false;
  mikdash.flug = {
    von: {
      target: [...c.target],
      distance: c.distance,
      yaw: c.yaw,
      pitch: c.pitch,
    },
    nach: b,
    u: sofort ? 1 : 0,
  };
  if (sofort) fliege(1);
  mikdash.ort = null;
  zeichneTafel();
}
function fliegeNach(nach) {
  const { target, distance, yaw, pitch } = mikdash.camera;
  mikdash.flug = { u: 0, von: { target: [...target], distance, yaw, pitch }, nach };
}
function fliege(dt) {
  const f = mikdash.flug,
    c = mikdash.camera;
  if (!f) return;
  f.u = Math.min(1, f.u + dt / 1.6);
  const e = f.u * f.u * (3 - 2 * f.u),
    mix = (a, b) => a + (b - a) * e;
  let d = f.nach.yaw - f.von.yaw;
  d = ((d + Math.PI * 9) % (2 * Math.PI)) - Math.PI;
  c.target = f.von.target.map((v, i) => mix(v, f.nach.ziel[i]));
  c.distance = Math.exp(mix(Math.log(f.von.distance), Math.log(f.nach.abstand)));
  c.yaw = f.von.yaw + d * e;
  c.pitch = mix(f.von.pitch, f.nach.pitch);
  if (f.nach.bogen) {
    // Mitten im Flug höher und weiter weg: über den Altar hinweg statt hindurch
    const b = f.nach.bogen * Math.sin(Math.PI * e);
    c.distance *= 1 + b;
    c.pitch += (1.3 - c.pitch) * Math.min(1, b * 1.4);
  }
  if (f.u >= 1) mikdash.flug = null;
}
function gehe(dt) {
  const g = mikdash.gang;
  if (!g || mikdash.flug) return;
  const c = mikdash.camera;
  if (g.halt > 0) g.halt -= dt;
  else {
    const vorher = g.s;
    g.s = Math.min(laenge(GANG), g.s + dt * 13);
    let l = 0;
    for (let i = 0; i < GANG.length; i++) {
      if (i) l += Math.hypot(GANG[i][0] - GANG[i - 1][0], GANG[i][1] - GANG[i - 1][1]);
      if (GANG[i][2] && l <= g.s + 0.001 && i >= g.naechster && (l > vorher || i === 0)) {
        g.naechster = i + 1;
        g.halt = 7;
        zeigeOrt(GANG[i][2]);
      }
    }
  }
  const [x, y, d] = aufWeg(GANG, g.s),
    z = standhoehe(x, y);
  g.ort = [x, y, z, d];
  // Kamera geht hinter dem Pilger her: yaw zeigt vom Ziel zur Kamera
  if (!scene3d.drag) {
    const ziel = Math.atan2(-Math.cos(d), -Math.sin(d)),
      v = ((ziel - c.yaw + Math.PI * 9) % (2 * Math.PI)) - Math.PI;
    c.yaw += v * Math.min(1, dt * 1.4);
  }
  const k = Math.min(1, dt * 5);
  c.target = [
    c.target[0] + (x - c.target[0]) * k,
    c.target[1] + (z + 4.5 - c.target[1]) * k,
    c.target[2] + (y - c.target[2]) * k,
  ];
}
/** Das Pförtchen geht auf, wenn jemand davorsteht, und hinter ihm wieder zu. */
function bewegePforte(dt) {
  if (TORSTAND[mikdash.tore].moked !== false) return void (mikdash.pforte = 0);
  const x = (PFORTE.x0 + PFORTE.x1) / 2,
    nah = (px, py) => Math.hypot(px - x, py - PFORTE.y) < 4.5,
    ich = mikdash.camera.ich?.auge,
    jemand = (scene3d.dynamic.agenten ?? []).some((a) => nah(a.x, a.y)) || (ich && nah(ich[0], ich[2]));
  mikdash.pforte = Math.max(0, Math.min(1, mikdash.pforte + (jemand ? dt : -dt) * 1.4));
  zeichnePforte(scene3d.dynamic, mikdash.pforte);
}
export function mikdashLoslassen() {
  mikdash.lehrblick = null;
  mikdash.flug = null;
}
// Reihum werden je Bild wenige Schilder geprüft; das bleibt auch auf dem Telefon unmerklich.
const sicht = { flaechen: null, mesh: null, frei: new Map(), i: 0 };
function pruefeSicht() {
  const L = scene3d.mesh.labels;
  if (sicht.mesh !== scene3d.mesh) {
    sicht.mesh = scene3d.mesh;
    sicht.flaechen = grosseFlaechen(scene3d.mesh.vertices);
    sicht.frei.clear();
    sicht.i = 0;
  }
  const c = mikdash.camera,
    nah = c.distance < 60,
    n = sicht.frei.size < L.length ? L.length : 4;
  for (let k = 0; k < n; k++) {
    const l = L[sicht.i++ % L.length],
      p = l.position,
      weit = nah && Math.hypot(p[0] - c.target[0], p[2] - c.target[2]) > 75;
    sicht.frei.set(l.id, !weit && !verdeckt(sicht.flaechen, scene3d.eye, p));
  }
}
function zeigeOrt(id) {
  mikdash.ort = id;
  zeichneTafel();
}
export { zeigeOrt as zeigeMikdashOrt };
function dienstWaehlen(i) {
  mikdash.dienst = i;
  mikdash.szene = -1;
  const e = events[i];
  if (!e) return;
  sim.running = false;
  // In Echtzeit und Ruhig beginnt der gewählte Dienst von vorn, sonst zeigt ihn die geraffte Szene.
  sim.h = Math.min(23.95, sim.speed >= WIRKLICH ? e.h : e.h + 0.02);
  $('play').textContent = '▶ Fortsetzen';
  // Ort des Dienstes ins Bild nehmen, wenn der Dienst Schritt für Schritt läuft
  const im = /heichal|inner/.test(e.site),
    ziel = /Simchat/.test(e.title)
      ? 'nashim'
      : /Shir|Mayim/.test(e.title)
        ? 'altar'
        : /Birkat/.test(e.title)
          ? 'heichal'
          : im && e.type !== 'gadol'
            ? 'innen'
            : e.site === 'women'
              ? 'nashim'
              : e.type === 'guard'
                ? 'gesamt'
                : 'asara';
  if (mikdash.tour && mikdash.blick !== ziel) waehleBlick(ziel);
  mikdash.tafel = '';
}
function zeichneTafel() {
  const o = ORT.get(mikdash.ort),
    e = events[mikdash.szene];
  let html = '';
  if (o)
    html = `<h3>${esc(o.name)} <span lang="he" dir="rtl">${esc(o.he)}</span></h3><p>${esc(o.text)}</p><div class="source">${esc(o.quelle)}</div>${RAUM[o.id] ? `<button class="raumlink" data-room="${RAUM[o.id]}">Raum von innen ansehen ↗</button>` : ''}`;
  else if (e)
    html = `<h3>${esc(e.title)}</h3>${e.desc !== e.title ? `<p>${esc(e.desc)}</p>` : ''}<div class="source">${esc(e.source)}</div>`;
  if (html !== mikdash.tafel) $('mikdashinfo').innerHTML = mikdash.tafel = html;
  for (const b of document.querySelectorAll('[data-mikdashblick]'))
    b.classList.toggle('active', b.dataset.mikdashblick === mikdash.blick);
  $('mikdashschnitt').classList.toggle('active', mikdash.schnitt);
  $('mikdashtour').textContent = mikdash.tour ? 'Ⅱ Dienstfolge' : '▶ Dienst für Dienst';
  $('mikdashtour').classList.toggle('active', mikdash.tour);
  $('mikdashkammern').value = mikdash.kammern;
}
let auswahlFuer = '';
function dienstliste() {
  const k = plan.iso + events.length;
  if (k === auswahlFuer) return;
  auswahlFuer = k;
  const uhr = (h) => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')}`;
  $('mikdashdienst').innerHTML =
    '<option value="">Dienst nach Tageszeit</option>' +
    events.map((e, i) => `<option value="${i}">${uhr(e.h)} · ${esc(e.title)}</option>`).join('');
}
/** Hat jemand seit dem letzten Bild an der Uhr gestellt (Regler, Tagesleiste, »nächster Dienst«)? */
function uhrGestellt(dt) {
  const stunde = dayNum(sim.iso) * 24 + sim.h,
    weiter = stunde - mikdash.stunde;
  mikdash.stunde = stunde;
  return !(weiter >= -1e-6 && weiter <= ((dt * 24) / sim.speed) * 1.02 + 0.003);
}
/**
 * Uhr, nach der die Figuren handeln. Ein fest gewählter Dienst läuft bei stehender Uhr in wirklicher Länge ab, bis der
 * nächste beginnen würde; die Dienstfolge (»Dienst für Dienst«) zeigt ihn weiter gerafft.
 */
function dienstUhr() {
  if (mikdash.dienst === null || sim.speed < WIRKLICH) return sim;
  if (mikdash.tour) return { h: sim.h, speed: 180 };
  const bis = events[mikdash.dienst + 1]?.h ?? 24,
    h = sim.h + (Math.max(0, elapsed - mikdash.szeneSeit) * 24) / sim.speed;
  return { h: Math.min(h, bis - 1e-5), speed: sim.speed };
}
export function rendereMikdash(dt) {
  dienstliste();
  if (sim.running && mikdash.dienst !== null) {
    // Weiter geht es dort, wo der gewählte Dienst gerade steht.
    if (!mikdash.tour && mikdash.szene === mikdash.dienst) sim.h = dienstUhr().h;
    mikdash.dienst = null;
  }
  const gestellt = uhrGestellt(dt);
  const c = orbit3(),
    offen = $('modal').open;
  if (mikdash.tour && !offen && elapsed - mikdash.tourSeit > 16 && !TAKT.wartet()) {
    mikdash.tourSeit = elapsed;
    const i = ((mikdash.dienst ?? activeIndex()) + 1) % events.length;
    dienstWaehlen(i);
  }
  // Im Zeitraffer wechseln Dienste schneller, als man sie sehen kann: jede Szene bleibt mindestens acht Sekunden.
  // In Echtzeit und Ruhig, bei angehaltener Zeit und wenn jemand an der Uhr stellt, gilt ein Wechsel sofort.
  const soll = mikdash.dienst ?? activeIndex();
  if (
    soll !== mikdash.szene &&
    (mikdash.szene < 0 ||
      !sim.running ||
      sim.speed >= WIRKLICH ||
      gestellt ||
      mikdash.dienst !== null ||
      elapsed - mikdash.szeneSeit > 8 ||
      mikdash.szene >= events.length)
  ) {
    mikdash.szene = soll;
    mikdash.szeneSeit = elapsed;
    zeichneTafel();
  }
  $('mikdashdienst').value = mikdash.dienst === null ? '' : String(mikdash.dienst);
  if (scene3d.drag?.moved) mikdash.flug = mikdash.lehrblick = null;
  if (mikdash.lehrblick !== null) {
    const b = lehrblick(mikdash.ort, elapsed);
    if (b && b !== mikdash.lehrblick) fliegeNach((mikdash.lehrblick = b));
  }
  fliege(dt);
  gehe(dt);
  if (c.orbit && !scene3d.drag && !offen) c.yaw += dt * 0.1;
  if (mikdash.fuss) {
    // Zu Fuß führt niemand die Kamera, und das Haus bleibt geschlossen.
    mikdash.flug = mikdash.gang = null;
    mikdash.schnitt = c.bird = c.orbit = false;
    mikdash.fuss.bild(dt);
  }
  camera3Matrices();
  scene3d.time = elapsed;
  const ev = events[mikdash.szene] || events[0],
    sonne = sunlight(sim.iso),
    // Lehrtafeln am Altar zeigen Dienste des Tages, also bei Tageslicht (Megilla 2:5).
    lehre = (scene3d.tageslicht = !mikdash.fuss && !!ORT.get(mikdash.ort)?.lehre),
    nacht = !lehre && (sim.h < sonne.rise - 0.4 || sim.h > sonne.set + 0.3),
    simcha = (mikdash.simcha = plan.fest.code.includes('sukkot') || /Simchat/.test(ev.title)),
    stand = torstand(sim.iso, sim.h),
    // Der gezeigte Gang eines Pilgers führt immer durch offene Tore.
    tore = (mikdash.tore = mikdash.gang && stand !== 'offen' ? 'hof' : stand),
    ohneDach = !mikdash.fuss && /^Payis|Kriat Shma/.test(ev.title), // von oben sieht man in die Gasit hinein
    amma = !mikdash.fuss && mikdash.ort === 'amma', // Blick unter den Boden
    key = ['mikdash', mikdash.schnitt, mikdash.kammern, simcha, tore, ohneDach, amma].join('|');
  if (key !== scene3d.key) {
    scene3d.mesh = bau(key, {
      schnitt: mikdash.schnitt,
      kammern: mikdash.kammern,
      simcha,
      offen: ohneDach,
      amma,
      torOffen: TORSTAND[tore],
      nikanorBewegt: true,
    });
    scene3d.key = key;
    scene3d.upload = true;
  }
  scene3d.dynamic = baueDienst(elapsed, ev, events, mikdash.kammern, dienstUhr(), mikdash.fuss ? null : mikdash.ort);
  if (mikdash.fuss) {
    const [x, y] = mikdash.fuss.ort();
    kammerleben(scene3d.dynamic, [x, y], {
      zeit: elapsed,
      h: sim.h,
      wach: WACHT.kohen === 1,
      leer: WACHT.moked,
      kammern: mikdash.kammern,
      ...kammerzeiten(),
    });
    mikdash.fuss.figuren(scene3d.dynamic);
  }
  zeichneNikanor(scene3d.dynamic, TORSTAND[tore].nikanor !== false && torstand(sim.iso, sim.h) !== tore ? 1 : nikanorOffen(sim.iso, sim.h)); // prettier-ignore
  if (sim.h >= sonne.rise && sim.h < sonne.rise + 0.75 && DREI.renderer)
    leuchtenglanz(scene3d.dynamic, DREI.renderer.lichtlage().sonne, scene3d.eye);
  zeigeGeraete(scene3d.dynamic, { zeit: elapsed, ich: mikdash.fuss?.ich?.() });
  geraeteschilder(scene3d.dynamic, mikdash.fuss ? mikdash.fuss.ort() : [c.target[0], c.target[2]], mikdash.fuss ? null : c.distance); // prettier-ignore
  bewegePforte(dt);
  scene3d.dynamic.finish(); // erst jetzt sind Bettzeug, Leuchter, Abgelegtes, Geräte und das Pförtchen dabei
  if (mikdash.gang?.ort && DREI.renderer) {
    const [x, y, z, d] = mikdash.gang.ort;
    scene3d.dynamic.fuege('agenten', {
      modell: 'pilger',
      id: 7000,
      x,
      y,
      z,
      k: 1.13,
      clip: 'Walk',
      dreh: d,
      props: [],
      gewand: '#c8b48c',
    });
  }
  scene3d.day = nacht ? 0.35 : 1;
  scene3d.light = V3.norm([-0.5, 0.85, 0.45]);
  scene3d.sky = nacht ? [0.1, 0.16, 0.25] : [0.69, 0.79, 0.84];
  pruefeSicht();
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.clearRect(0, 0, W, H);
  $('world3d').hidden = scene3d.backend !== 'webgl';
  if (scene3d.backend === 'webgl') drawWebGL3();
  else drawSoftware3();
}
export function mikdashUnterschrift() {
  return [
    'BEIT HAMIKDASCH · 1 : 1 IN ELLEN NACH MIDDOT',
    'Maße: Mischna Middot, Rambam Beit HaBechira · Annahmen im Quellenteil gekennzeichnet',
  ];
}
export function mikdashQuellen() {
  return `<h2>Mikdash · Maße, Quellen, Annahmen</h2>
  <p>Eine Einheit entspricht einer Elle (6 Tefachim, je nach Berechnung etwa 48 bis 58 cm). Eine Figur ist dreieinhalb Ellen groß.</p>
  <h3>Nach den Quellen gebaut</h3><ul>
  <li>Tempelberg 500 × 500, Asara 187 × 135, Ezrat Naschim 135 × 135 (Middot 2:1, 2:5, 5:1)</li>
  <li>West–Ost 11 + 100 + 22 + 32 + 11 + 11 = 187 (Middot 5:1)</li>
  <li>Nord–Süd 8 + 12½ + 8 + 24 + 8 + 32 + 30 + 12½ = 135 (Middot 5:2; Aufteilung nach Rambam 5:13–15)</li>
  <li>Heichal 100 × 100 × 100, hinten 70 breit (Middot 4:6–7)</li>
  <li>Bodenhöhen 0 / 6 / 13½ / 16 / 22 (Rambam 6:1–5)</li>
  <li>Altar 58 Tefachim hoch, Rampe 32 × 16 (Middot 3; Rambam 2)</li></ul>
  <h3>Unterschiedliche Meinungen</h3><ul>
  <li><b>Kammern der Asara:</b> Der gedruckte Mischnatext nennt Melach, Parwa und Madichin im Norden und Ez, Gola und Gasit im Süden; Rambam (5:17) umgekehrt. Umschaltbar.</li>
  <li><b>Tore der Asara:</b> sieben (Middot 1:4) oder dreizehn (Middot 2:6). Gezeigt sind sieben.</li>
  <li><b>Menora:</b> gerade Arme nach der Zeichnung Rambams; Aufstellung Nord–Süd nach Rambam 3:12, Ost–West nach anderer Meinung (Menachot 98b).</li>
  <li><b>Ringe:</b> sechs Reihen zu vier oder vier zu sechs (Middot 3:5).</li>
  <li><b>Stufen des Ulam:</b> Auftritte nach Bartenura zu Middot 3:6; Rambam (6:4) liest anders.</li></ul>
  <h3>Modellannahmen, weil Middot schweigt</h3><ul>
  <li>Umriss und Größe der Blutspuren am Altar; Ort, Zahl und Reihenfolge der Gaben sind belegt (Sewachim 5–6; Tamid 4; Joma 5)</li>
  <li>Dicke (5) und Höhe der Hofmauern (innen 25, nach Josephus), Höhe der Hallen und der Empore</li>
  <li>Höhe der seitlichen Kammerreihen des Heichal (60, nach Josephus)</li>
  <li>genaue Lage der Tore und Kammern entlang der Mauern, Lage der Höfe auf dem Berg nach Tosafot Jom Tow zu Middot 2:1</li>
  <li>Anstieg des Berges um 10 Ellen nach Westen, damit zwölf Stufen vor den Seitentoren passen</li>
  <li>Gelände, Bewuchs, Steinmuster und Farbtöne</li>
  <li>Kleidung der Levi’im: Der Talmud kennt keine vorgeschriebenen Dienstkleider für sie; schlichtes Weiß ist eine Annahme</li></ul>
  <h3>Bewusst nicht gezeigt</h3>
  <p>Das Innere des Kodesch HaKodaschim bleibt verhüllt. Diese Darstellung ist ein Lernmodell; sie ersetzt weder das Studium der Quellen noch eine halachische Auskunft.</p>
  <p class="small muted">Das Haus der Zukunft: Jechezkel 40–48 ist nach Rambam (Beit HaBechira 1:4) »nicht ausgeführt und nicht erklärt«; darum folgt dieses Modell dem Zweiten Haus nach Middot. Jechezkels Tormodell bleibt in »Jerusalem &amp; Tempel« wählbar.</p>`;
}
function bedienung() {
  $('mikdashblicke').innerHTML = BLICKE.map((b) => `<button data-mikdashblick="${b.id}">${b.name}</button>`).join('');
  $('mikdashort').innerHTML =
    '<option value="">Ort erklären …</option>' +
    [...ORT.values()].map((o) => `<option value="${o.id}">${esc(o.name)}</option>`).join('');
  $('mikdashblicke').onclick = (e) => {
    const b = e.target.closest('[data-mikdashblick]');
    if (b) waehleBlick(b.dataset.mikdashblick);
  };
  $('mikdashort').onchange = (e) => {
    const o = ORT.get(e.target.value);
    if (!o) return;
    const [x, y, z] = o.pos,
      innen = ['menora', 'schulchan', 'ketoret', 'parochet'].includes(o.id) || (o.geraet && x < 95);
    mikdash.gang = null;
    mikdash.schnitt = innen;
    const c = mikdash.camera;
    fliegeNach({
      ziel: [x, z - (o.geraet ? 1.2 : innen ? 1 : 6), y],
      abstand: o.geraet ? 11 : innen ? 18 : 95,
      yaw: innen ? 1.0 : o.geraet ? (o.yaw ?? 2.6) : c.yaw,
      pitch: innen ? 0.3 : 0.5,
      ...o.blick,
    });
    mikdash.lehrblick = undefined;
    mikdash.blick = '';
    zeigeOrt(o.id);
  };
  $('mikdashdienst').onchange = (e) => {
    mikdash.ort = null;
    if (e.target.value === '') {
      mikdash.dienst = null;
      mikdash.tour = false;
    } else dienstWaehlen(Number(e.target.value));
    zeichneTafel();
  };
  $('mikdashtour').onclick = () => {
    mikdash.tour = !mikdash.tour;
    mikdash.ort = null;
    mikdash.gang = null;
    if (mikdash.tour) {
      mikdash.tourSeit = elapsed;
      dienstWaehlen(mikdash.dienst ?? Math.min(1, events.length - 1));
    } else mikdash.dienst = mikdash.szene;
    zeichneTafel();
  };
  $('mikdashschnitt').onclick = () => {
    mikdash.schnitt = !mikdash.schnitt;
    zeichneTafel();
  };
  $('mikdashkammern').onchange = (e) => {
    mikdash.kammern = e.target.value;
    try {
      localStorage.setItem(SPEICHER, mikdash.kammern);
    } catch {
      /* Speicher nicht verfügbar */
    }
  };
}
bedienung();
ANSICHT.mikdash = {
  kamera: mikdash.camera,
  zeichne: rendereMikdash,
  start: mikdashStart,
  heim: () => waehleBlick(mikdash.blick || 'asara'),
  loslassen: mikdashLoslassen,
  ort: zeigeOrt,
  sichtbar: (l) => sicht.frei.get(l.id) !== false,
  unterschrift: mikdashUnterschrift,
  quellen: mikdashQuellen,
};
// Startansicht; die Rückfallebene beginnt wie Version 13.1 mit Jerusalem.
if (DREI.aktiv) setCountryScope('mikdash');
