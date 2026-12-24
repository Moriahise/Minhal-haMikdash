// Zeitraffer, Tageswechsel, Lager, Sicherung, Dialoge
import './tagesablauf.js'; // legt die Auswertungsreihenfolge fest – muss der erste Import bleiben
import {
  MONTH_DE,
  addDays,
  bereichsplan,
  dateOf,
  dayNum,
  emptyTotals,
  esc,
  festInfo,
  fmtDate,
  fmtNum,
  heb,
  hebDateDe,
  isoOf,
  pad,
  tagesplan,
  todayISO,
} from './kalender.js';
import {
  $,
  SIM_KEY,
  israelNow,
  makeYear,
  places,
  resourceNames,
  schedule,
  sourceLinks,
  sunlight,
} from './tagesablauf.js';
import { lastRoomEvent, setLastRoomEvent } from '../ui/raumpanel.js';

// Sekunden je Tag. Ab NACH_UHR folgt die Uhr der Geräteuhr (zeit.js), darunter zählt die Schleife Bild für Bild.
const ECHTZEIT = 86400,
  NACH_UHR = 8640,
  STUFEN = [ECHTZEIT, NACH_UHR, 180, 60, 10, 0.8];
let Y = makeYear(heb(todayISO()).year),
  sim = {
    iso: Y.start,
    h: 4.25,
    running: true,
    speed: 60,
    loop: true,
    completed: [],
    actual: emptyTotals(),
    stock: {},
    deliveries: 0,
    log: [],
  },
  plan,
  events,
  eventIndex = -1,
  lastUI = 0,
  lastSave = 0,
  elapsed = 0;
function initStock() {
  for (const k in resourceNames) sim.stock[k] = Math.ceil((Y.totals[k] / Y.days.length) * 30) + 10;
}
/** Die Archivfassung 13.1 teilt den Speicherplatz und kennt die langsamen Stufen nicht: Sie stehen deshalb daneben. */
const sicherung = () => ({
  format: 'minhal-living-year-1',
  stufe: sim.speed,
  sim: { ...sim, speed: Math.min(sim.speed, 180) },
});
function validateSave(o) {
  if (!o || o.format !== 'minhal-living-year-1' || !o.sim) throw Error('Keine passende Simulationssicherung');
  const s = o.sim;
  if (s.speed === 180 && o.stufe >= NACH_UHR) s.speed = o.stufe;
  if (
    !/^\d{4}-\d\d-\d\d$/.test(s.iso) ||
    !Number.isFinite(s.h) ||
    s.h < 0 ||
    s.h >= 24 ||
    !STUFEN.includes(s.speed) ||
    typeof s.running !== 'boolean' ||
    typeof s.loop !== 'boolean' ||
    !Array.isArray(s.completed) ||
    s.completed.length > 400 ||
    !Array.isArray(s.log) ||
    s.log.length > 50 ||
    !Number.isFinite(s.deliveries)
  )
    throw Error('Ungültiger Spielstand');
  const hy = heb(s.iso).year;
  if (hy < 5700 || hy > 5900 || isoOf(dateOf(s.iso)) !== s.iso) throw Error('Datum außerhalb 5700–5900');
  const yy = makeYear(hy);
  if (
    s.completed.some((d) => typeof d !== 'string' || d < yy.start || d >= yy.end) ||
    new Set(s.completed).size !== s.completed.length
  )
    throw Error('Ungültige Tagesbilanz');
  for (const obj of [s.stock, s.actual])
    for (const k in resourceNames)
      if (!obj || !Number.isFinite(obj[k]) || obj[k] < 0) throw Error('Ungültiger Bestand');
  if (s.log.some((x) => !x || typeof x.iso !== 'string' || typeof x.text !== 'string' || !Number.isFinite(x.h)))
    throw Error('Ungültige Chronik');
  return { s, yy };
}
initStock();
try {
  const raw = localStorage.getItem(SIM_KEY);
  if (raw) {
    const v = validateSave(JSON.parse(raw));
    sim = v.s;
    Y = v.yy;
  }
} catch (e) {}
function applyIsraelTime(now) {
  const year = heb(now.iso).year;
  if (Y.year !== year) {
    Y = makeYear(year);
    sim.completed = [];
    sim.actual = emptyTotals();
    sim.stock = {};
    sim.deliveries = 0;
    sim.log = [];
    initStock();
  }
  sim.iso = now.iso;
  sim.h = now.h;
  sim.running = true;
}
const startupIsraelTime = israelNow();
applyIsraelTime(startupIsraelTime);
function log(text) {
  sim.log.unshift({ iso: sim.iso, h: sim.h, text });
  sim.log = sim.log.slice(0, 30);
}
function hh(h) {
  let m = Math.floor(h * 60);
  return pad(Math.floor(m / 60) % 24) + ':' + pad(m % 60);
}
/** Echtzeit mit Sekunden, sonst scheint die Uhr zu stehen */
function uhrzeit() {
  if (sim.speed !== ECHTZEIT) return hh(sim.h);
  const s = Math.floor(sim.h * 3600 + 1e-4); // Rundungsrest: 14:03:00 soll nicht als 14:02:59 erscheinen
  return [s / 3600, (s / 60) % 60, s % 60].map((v) => pad(Math.floor(v))).join(':');
}
function save() {
  try {
    localStorage.setItem(SIM_KEY, JSON.stringify(sicherung()));
    $('storage').textContent = 'Jahresbilanz lokal gesichert. Beim Öffnen: aktuelle Israel-Zeit.';
  } catch (e) {
    $('storage').textContent = 'Automatisches Speichern nicht verfügbar. Bitte Sicherung exportieren.';
  }
}
function setDay(iso, h = 4.25) {
  if (typeof lastRoomEvent !== 'undefined') setLastRoomEvent(-1);
  sim.iso = iso;
  sim.h = h;
  const hy = heb(iso).year;
  if (Y.year !== hy) Y = makeYear(hy);
  plan = tagesplan(iso);
  events = schedule(plan);
  eventIndex = -1;
  renderDay();
  refresh(true);
}
function finishDay() {
  if (!sim.completed.includes(sim.iso)) {
    sim.completed.push(sim.iso);
    for (const k in resourceNames) {
      sim.actual[k] += plan.totals[k];
      sim.stock[k] = Math.max(0, sim.stock[k] - plan.totals[k]);
    }
  }
  const next = addDays(sim.iso, 1),
    nextF = festInfo(next);
  if (!nextF.shabbat && !nextF.yomTov && !nextF.code.includes('rh2')) {
    let changed = false;
    const needs = bereichsplan(next, addDays(next, 13)).totals;
    for (const k in resourceNames)
      if (sim.stock[k] < needs[k]) {
        sim.stock[k] = Math.ceil(needs[k] * 2) + 10;
        changed = true;
      }
    if (changed) {
      sim.deliveries++;
      log('Automatische Nachlieferung · 14-Tage-Bedarf vorausschauend aufgefüllt');
    }
  }
  if (next === Y.end) {
    log(`Jahr ${Y.year} abgeschlossen · ${sim.completed.length} Diensttage beobachtet`);
    if (!sim.loop) {
      sim.running = false;
      sim.h = 23.999;
      save();
      return false;
    }
    const old = Y.year;
    Y = makeYear(old + 1);
    sim.completed = [];
    sim.actual = emptyTotals();
    sim.deliveries = 0;
    log(`Neues Jahr ${Y.year} · Jahresbilanz beginnt neu`);
    toast('Neuer Jahreskreis · ' + Y.year);
  }
  setDay(next, 0);
  return true;
}
function advance(hours) {
  if (!Number.isFinite(hours) || hours < 0) return;
  while (hours > 0) {
    const left = 24 - sim.h;
    if (hours < left) {
      sim.h += hours;
      hours = 0;
    } else {
      hours -= left;
      sim.h = 24;
      if (!finishDay()) break;
    }
  }
}
function activeIndex() {
  let i = 0;
  for (let k = 0; k < events.length; k++) if (events[k].h <= sim.h) i = k;
  return i;
}
function trackTimelineButton(index) {
  const timeline = $('timeline'),
    button = timeline.children[index];
  if (!button) return;
  const width = timeline.clientWidth || timeline.getBoundingClientRect().width,
    buttonWidth = button.offsetWidth || 100;
  timeline.scrollLeft = Math.max(0, (button.offsetLeft || 0) - (width - buttonWidth) / 2);
}
function refresh(force = false) {
  const i = activeIndex(),
    ev = events[i];
  if (i !== eventIndex) {
    eventIndex = i;
    log(ev.title);
    $('eventname').textContent = ev.title;
    $('eventdesc').textContent = ev.desc;
    $('eventsource').textContent = ev.source + ' · Uhrzeit modelliert';
    $('stepcount').textContent = `${i + 1}/${events.length}`;
    $('timeline')
      .querySelectorAll('button')
      .forEach((b, k) => (b.className = k === i ? 'current' : k < i ? 'done' : ''));
    if (sim.speed >= 10) {
      trackTimelineButton(i);
    }
  }
  $('clock').textContent = uhrzeit();
  $('civilIsrael').textContent = sim.iso.split('-').reverse().join('.') + ' · Israel / Simulation';
  $('time').value = Math.floor(sim.h * 60);
  const sun = sunlight(sim.iso);
  $('sunlabel').textContent =
    sim.h < sun.rise ? 'Nacht / Morgendämmerung' : sim.h < sun.set ? 'Tagesdienst' : 'Abend / Nacht';
  $('nowHeb').textContent = 'Datum jetzt: ' + hebDateDe(sim.h >= sun.set ? addDays(sim.iso, 1) : sim.iso);
  $('play').textContent = sim.running ? 'Ⅱ Pause' : '▶ Weiter';
  $('status').textContent = sim.running ? '● Läuft automatisch' : 'Ⅱ Angehalten';
  $('speed').value = sim.speed;
  $('loop').checked = sim.loop;
  const idx = dayNum(sim.iso) - dayNum(Y.start);
  $('yearprogress').textContent = `Diensttag ${idx + 1} von ${Y.days.length} · ${sim.completed.length} Tage bilanziert`;
  $('yearend').textContent = `${((100 * (idx + sim.h / 24)) / Y.days.length).toFixed(1)} % des Jahres`;
  $('yearbar')
    .querySelectorAll('button')
    .forEach((b, j) => {
      const m = Y.months[j];
      b.className = plan.heb.month === m.month ? 'current' : '';
      b.querySelector('i').style.width =
        (idx >= m.start + m.days.length
          ? 100
          : idx < m.start
            ? 0
            : (100 * (idx - m.start + sim.h / 24)) / m.days.length) + '%';
    });
  const ms = plan.mishmar;
  let tr = ms.tr;
  if (ms.shabbatWechsel && sim.h < 13) tr = ms.prevTr;
  $('mishmar').textContent =
    (ms.regel ? 'Regel · alle Mishmarot beteiligt' : 'Mishmar: ' + tr) + (ms.beitAv ? ' · Beit Av ' + ms.beitAv : '');
  const dept = places.find((p) => p.id === ev.site)?.dept || 'Wache';
  $('departments').innerHTML = [
    ['♜', 'Avoda', 'Öffentlicher Opferdienst'],
    ['✦', 'Heichal', 'Ketoret · Menora · Shulchan'],
    ['♫', 'Levi’im', 'Gesang & Tore'],
    ['▥', 'Versorgung', 'Vorräte & Nachlieferung'],
    ['⚒', 'Handwerk', 'Textil · Holz · Kelim'],
    ['◉', 'Beit Din', 'Lernen & Gericht'],
  ]
    .map(
      ([icon, name, desc]) =>
        `<div class="department ${name === dept ? 'on' : ''}"><span class="icon">${icon}</span><div><b>${name}</b><small>${name === dept ? '● Aktiv · ' : ''}${desc}</small></div></div>`,
    )
    .join('');
  $('resources').innerHTML = ['keves', 'solet', 'shemen', 'yayin', 'ketoret', 'etzim']
    .map(
      (k) =>
        `<div class="resource"><div class="spread"><span>${resourceNames[k]}</span><strong>${fmtNum(plan.totals[k])}</strong></div><div class="meter"><i style="width:${Math.max(5, Math.min(100, (sim.stock[k] / ((Y.totals[k] / Y.days.length) * 30 + 10)) * 100))}%"></i></div><div class="small muted">Modellvorrat: ${fmtNum(sim.stock[k])}</div></div>`,
    )
    .join('');
  $('log').innerHTML = sim.log
    .slice(0, 5)
    .map((x) => `<div class="logitem"><b>${esc(hebDateDe(x.iso))} · ${hh(x.h)}</b>${esc(x.text)}</div>`)
    .join('');
  const mon = dateOf(sim.iso).getUTCMonth();
  $('season').textContent = [11, 0, 1].includes(mon)
    ? 'WINTER · REGENZEIT'
    : [2, 3, 4].includes(mon)
      ? 'FRÜHLING · ERNTEZEIT'
      : [5, 6, 7].includes(mon)
        ? 'SOMMER · TROCKENZEIT'
        : 'HERBST · JAHRESBEGINN';
}
function renderDay() {
  $('hebdate').textContent = hebDateDe(sim.iso);
  $('civil').textContent = fmtDate(sim.iso);
  $('fest').textContent = plan.fest.labels.filter((x) => !x.startsWith('Sefirat')).join(' · ') || 'Regulärer Diensttag';
  $('shir').textContent = `Shir shel Yom: Psalm ${plan.shir.psalm} · ${plan.shir.he}`;
  $('yeartitle').textContent = `Hebräisches Jahr ${Y.year} · ${Y.months.length} Monate`;
  $('timeline').innerHTML = events
    .map((e, i) => `<button data-step="${i}"><b>${hh(e.h)}</b>${esc(e.title)}</button>`)
    .join('');
  $('yearbar').innerHTML = Y.months
    .map(
      (m, i) =>
        `<button style="flex:${m.days.length}" data-month="${i}" title="${MONTH_DE[m.month]}">${esc(MONTH_DE[m.month])}<i class="fill"></i></button>`,
    )
    .join('');
}
function toast(t) {
  $('toast').textContent = t;
  $('toast').style.opacity = 1;
  setTimeout(() => ($('toast').style.opacity = 0), 3500);
}
let modalWasRunning = false;
function modal(title, body) {
  modalWasRunning = sim.running;
  sim.running = false;
  $('modaltitle').textContent = title;
  $('modalbody').innerHTML = body;
  $('modal').showModal();
  refresh();
}
function closeModal() {
  $('modal').close();
  sim.running = modalWasRunning;
  refresh();
}
function calendar(year = Y.year) {
  const y = makeYear(year);
  modal(
    'Der hebräische Jahreskreis',
    `<div class="yearcontrols"><label>Jahr <input id="chooseyear" type="number" min="5700" max="5900" value="${year}"></label><button id="showyear">Anzeigen</button><span class="small muted">${y.days.length} Tage · ${y.months.length} Monate · Israel</span></div><p class="small">Einen Tag anklicken: Simulation springt zum Diensttag. Gold = Fest / Rosh Chodesh; heller Rand = Schabbat.</p><div class="gridmonths">${y.months.map((m) => `<div class="month"><h3>${MONTH_DE[m.month]}</h3><div class="days">${['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'].map((x) => `<span class="small muted">${x}</span>`).join('')}${'<span></span>'.repeat(dateOf(m.days[0].iso).getUTCDay())}${m.days.map((p) => `<button data-date="${p.iso}" title="${esc(p.fest.labels.join(' · ') || 'Regulärer Diensttag')}" class="${p.fest.code.some((c) => c !== 'sefira' && c !== 'shabbat') ? 'festday' : ''} ${p.fest.shabbat ? 'shabbat' : ''} ${p.iso === sim.iso ? 'selected' : ''}">${p.heb.day}</button>`).join('')}</div></div>`).join('')}</div>`,
  );
}
function showDemand() {
  modal(
    'Öffentlicher Tagesbedarf · ' + hebDateDe(sim.iso),
    `<p>Stammdaten aus dem beigefügten Minhal-haMikdash. Private Opfer und Pesach-Chaburot werden als Ablauf dargestellt, ohne erfundene Gesamtmengen.</p><table><thead><tr><th>Dienst</th><th>Mekor</th></tr></thead><tbody>${plan.items.map((it) => `<tr><td>${esc(it.titel)}</td><td>${esc(it.mekor)}</td></tr>`).join('')}</tbody></table><h3 style="margin-top:20px">Bedarf & Modellvorräte</h3><table><tr><th>Material</th><th>Tagesbedarf</th><th>Vorrat</th></tr>${Object.keys(
      resourceNames,
    )
      .map(
        (k) =>
          `<tr><td>${resourceNames[k]}</td><td>${fmtNum(plan.totals[k])}</td><td>${fmtNum(sim.stock[k])}</td></tr>`,
      )
      .join('')}</table>`,
  );
}
function report() {
  modal(
    'Jahresbilanz · ' + Y.year,
    `<div class="statsgrid"><div class="stat"><strong>${Y.days.length}</strong>Kalendertage</div><div class="stat"><strong>${sim.completed.length}</strong>vollständig durchlaufene Tage</div><div class="stat"><strong>${sim.deliveries}</strong>Modell-Nachlieferungen</div></div><p>Die Planbilanz umfasst das ganze hebräische Jahr. Die Durchlaufbilanz zählt jeden vollständig beendeten Diensttag einmal; Zeitsprünge buchen keine übersprungenen Tage.</p><table><tr><th>Bedarf</th><th>Jahresplan</th><th>Durchlaufbilanz</th></tr>${Object.keys(
      resourceNames,
    )
      .map(
        (k) => `<tr><td>${resourceNames[k]}</td><td>${fmtNum(Y.totals[k])}</td><td>${fmtNum(sim.actual[k])}</td></tr>`,
      )
      .join(
        '',
      )}</table><div class="modalinfo small">Yom-Kippur-Ketoret folgt der Näherung deines Stammprojekts (Melo Chofnav als etwa 1 Maneh). Vorräte, Lieferungen und Holzlasten sind Modellwerte. Keine Finanz- oder Psak-Bilanz.</div>`,
  );
}
function help() {
  modal(
    'Eigenständig starten · beobachten · lernen',
    `<p>Diese Datei läuft direkt per Doppelklick in Edge, Chrome oder Firefox, ohne Installation und ohne Internet. Im ZIP öffnet <b>Start_Simulation.bat</b> ein eigenes Programmfenster. Das ursprüngliche Verwaltungsprogramm bleibt im Unterordner <b>app</b>.</p><ol><li><b>3D-Kamera:</b> Ziehen dreht und neigt die Ansicht; Umschalt + Ziehen oder rechte Maustaste verschiebt. Mausrad zoomt. Zwei Finger zoomen und verschieben. <b>Vogelperspektive</b> zeigt die senkrechte Übersicht; <b>Rundfahrt</b> dreht automatisch 360°. Q/E drehen, R/F neigen, V/P wechseln die Ansicht. Diese Steuerung gilt auch in Gebäuden.</li><li>Bei jedem Öffnen startet der Ablauf automatisch mit dem aktuellen Datum und der aktuellen Uhrzeit in Israel (Asia/Jerusalem), aus der Geräteuhr einschließlich Sommer-/Winterzeit. Danach läuft der gewählte Zeitraffer. <b>Jetzt in Israel</b> setzt die Zeit erneut auf jetzt; <b>Pause</b> hält die Zeit an.</li><li>Mit <b>Zeitraffer</b> zwischen einzelnen Handgriffen und Jahresüberblick wechseln. Bei 0,8 Sekunden je Tag dauert ein Jahr ungefähr fünf Minuten.</li><li>Gebäude anklicken: eigene animierte Innenansicht öffnen. Über <b>Alle Räume</b> oder das Raumverzeichnis jede Kammer auswählen. Einrichtungen und Türen anklicken. <b>Dienst folgen</b> wechselt automatisch zum aktiven Dienstort. <b>Einblick</b> schaltet die Schnittansicht auf der Gesamtkarte um.</li><li>Innenräume zeigen eigene Arbeitszyklen: Gehen, Tragen und Handgriffe an den Einrichtungen. <b>Raumanimation</b> hält diese Bewegung separat an; die Auswahl daneben ändert ihr Tempo. Bei angehaltener Jahreszeit läuft die Raumanimation weiter. Außerhalb der Dienstzeit ist sie als <b>Lernanimation</b> gekennzeichnet und bucht weder Bestände noch ausgeführte Dienste. Im Sanhedrin wechseln Sprecher, Sofrim schreiben und Schüler holen Schriftrollen.</li><li><b>Levi’im & Musiker</b> vergrößert die Dienstgruppe; <b>Wachen</b> hebt die Wachposten hervor. Figuren anklicken: Musiker öffnen den Duchan, Wachen ihre Erklärung. <b>Tore</b> öffnet das Torverzeichnis. Die Auswahl daneben wechselt zwischen Jecheskel und Middot. Torzeichen öffnen eine eigene Toransicht mit zweisprachigem Namen und Zustand.</li><li>Über <b>Kalender</b>, die Monatsleiste oder die Tagesleiste zu jedem Zeitpunkt springen.</li><li>Der Fortschritt wird lokal gesichert. <b>Sicherung</b> lädt eine JSON-Datei für ein anderes Gerät oder einen anderen Browser herunter.</li></ol><div class="modalinfo"><b>Modell & Quellen</b><p>Dreidimensionale Lernsimulation mit schematischen Proportionen, kein maßstabgetreuer Bauplan des dritten Tempels. Die Darstellung greift historische Tempeldienste auf. Die Torbeschriftung für den dritten Tempel folgt Jecheskel 40–46; Lage und Bauform in der bestehenden Karte bleiben schematisch. Das äußere Osttor bleibt nach 44:1–3 geschlossen. Das innere Osttor zeigt den regulären Schabbat-/Rosh-Chodesh-Rhythmus aus 46:1–3; die Sonderöffnung für freiwillige Gaben des Nasi (46:12) wird erläutert, ohne dafür Termine zu erfinden. Die historischen Torbezeichnungen aus Middot lassen sich separat anzeigen. Wache und Musik folgen dem historischen Dienstmodell. Die Figurenanzahl bei Gesang und Instrumenten ist eine Symbolbesetzung; Wachplätze nach Middot 1:1 sind schematisch angeordnet. Steinoberflächen, Lichtöffnungen, genaue Möblierung, Gewandfarben und individuelle Gesichter sind gestalterische Ergänzungen, keine archäologisch gesicherten Befunde. Im Sanhedrin zeigt das Modell zwei Sofrim; Rabbi Yehudas abweichende Angabe von drei bleibt in der Quelle dokumentiert. Die drei Schülerreihen haben eine verkleinerte Symbolbesetzung. Uhrzeiten, Laufwege, Besucherzahlen und Logistik sind schematisch. Sonnenaufgang/-untergang sind saisonale Modellwerte, auf die israelische Zivilzeit einschließlich Sommer-/Winterzeit ausgerichtet; keine genauen Zmanim.</p><p>Der Kalender verwendet den heutigen festen hebräischen Kalender für Israel. In einem historischen Tempelkontext richteten sich Monatsbeginn und Festtage nach Kiddush HaChodesh. Rosh HaShana Tag 2 bleibt wie im Stammprojekt als Statusfrage markiert.</p><p>Mishmar-Anker: Schabbat 12.09.2026 = Yehoyariv, ein gewählter Modellanker. Bei Regalim werden alle Mishmarot berücksichtigt. Yom Kippur zeigt vier Eintritte ins Allerheiligste: Ketoret, Blut des Par, Blut des Se’ir und Herausnahme von Kaf und Machta. Außerhalb dieser Phasen ist seine Innenansicht verschlossen. Menora, Shulchan und Ketoret-Altar stehen im Heichal; die beiden Transporttische stehen im Ulam. Die Einrichtung des innersten Raums folgt dem historischen Zweiten Tempel mit Even HaShetiya. Die Kammern der Azara haben in Middot Nord-/Süd-Textvarianten; die Übersicht behält die Fassung des Stammprojekts bei.</p><p>Nach Schließen des Fensters ruht die Simulation. Beim Öffnen wird die Uhr auf die aktuelle Israel-Zeit gestellt. Jahresbilanz und Bestände bleiben im selben hebräischen Jahr erhalten; ein Jahreswechsel beginnt eine neue Bilanz. Manuelles Laden einer Sicherung stellt deren Zeitpunkt wieder her. Stadtmauer, Palast und Garten werden unter „Stadtmauer & Palast · Quellen“ erläutert. Bestehende Verwaltungsdaten werden nicht verändert.</p></div><ul><li><a href="https://www.sefaria.org/Mishnah_Sanhedrin.1.6" target="_blank" rel="noopener">Sanhedrin 1:6</a> · 71 Mitglieder des großen Gerichts</li><li><a href="https://www.sefaria.org/Mishnah_Sanhedrin.4.3-4" target="_blank" rel="noopener">Sanhedrin 4:3–4</a> · Halbkreis, Sofrim und Schülerreihen</li><li><a href="${sourceLinks.tamid}" target="_blank" rel="noopener">Mishnah Tamid</a> · Tagesdienst</li><li><a href="${sourceLinks.pesach}" target="_blank" rel="noopener">Pesachim 5:1</a> · 8½, 7½ und am Freitag vor Pesach 6½ saisonale Stunden</li><li><a href="${sourceLinks.shir}" target="_blank" rel="noopener">Tamid 7:4</a> · Shir shel Yom</li><li><a href="${sourceLinks.yk}" target="_blank" rel="noopener">Mishnah Yoma</a> · Yom Kippur</li><li><a href="${sourceLinks.sukkot}" target="_blank" rel="noopener">Sukka 4–5</a> · Wasser, Arava, Simchat Beit HaSho’eva</li><li><a href="${sourceLinks.musaf}" target="_blank" rel="noopener">Bamidbar 28–29</a> · Korbanot Tzibur</li></ul><p class="small muted">Die vollständigen Stammangaben mit Mekor aus deinem ZIP sind in dieser Datei eingebettet. Quellenlinks benötigen Internet; die Simulation selbst benötigt es nicht.</p>`,
  );
}
$('play').onclick = () => {
  sim.running = !sim.running;
  refresh();
  save();
};
$('speed').onchange = (e) => {
  sim.speed = Number(e.target.value);
  save();
};
$('loop').onchange = (e) => {
  sim.loop = e.target.checked;
  save();
};
$('next').onclick = () => {
  advance(24 - sim.h);
  refresh(true);
  save();
};
$('time').oninput = (e) => {
  sim.h = Number(e.target.value) / 60;
  refresh(true);
};
$('time').onchange = save;
$('timeline').onclick = (e) => {
  const b = e.target.closest('[data-step]');
  if (b) {
    sim.h = Math.max(0, events[Number(b.dataset.step)].h);
    refresh(true);
    save();
  }
};
$('yearbar').onclick = (e) => {
  const b = e.target.closest('[data-month]');
  if (b) {
    let d = Y.months[Number(b.dataset.month)].days[0].iso;
    setDay(d);
    save();
  }
};
$('calendar').onclick = () => calendar();
$('report').onclick = report;
$('demand').onclick = showDemand;
$('help').onclick = help;
$('close').onclick = closeModal;
$('modal').addEventListener('cancel', (e) => {
  e.preventDefault();
  closeModal();
});
$('modalbody').onclick = (e) => {
  const b = e.target.closest('[data-date]');
  if (b) {
    const hy = heb(b.dataset.date).year;
    if (hy !== Y.year) {
      Y = makeYear(hy);
      sim.completed = [];
      sim.actual = emptyTotals();
      sim.deliveries = 0;
      initStock();
    }
    setDay(b.dataset.date);
    closeModal();
    save();
  }
  if (e.target.id === 'showyear') {
    const yr = Number($('chooseyear').value);
    if (Number.isInteger(yr) && yr >= 5700 && yr <= 5900) {
      const run = modalWasRunning;
      $('modal').close();
      calendar(yr);
      modalWasRunning = run;
    }
  }
};
$('reset').onclick = () => {
  modal(
    'Neuer Jahreslauf',
    `<p>Der aktuelle Simulationsfortschritt wird zurückgesetzt. Eine exportierte Sicherung kann später wieder geladen werden.</p><div class="yearcontrols"><label>Hebräisches Jahr <input id="resyear" type="number" min="5700" max="5900" value="${Y.year}"></label><button id="doreset">Jahr neu starten</button></div>`,
  );
  $('doreset').onclick = () => {
    const yr = Number($('resyear').value);
    if (!Number.isInteger(yr) || yr < 5700 || yr > 5900) return;
    Y = makeYear(yr);
    sim.completed = [];
    sim.actual = emptyTotals();
    sim.deliveries = 0;
    sim.log = [];
    initStock();
    setDay(Y.start);
    modalWasRunning = true;
    closeModal();
    save();
  };
};
$('export').onclick = () => {
  const blob = new Blob([JSON.stringify(sicherung(), null, 2)], {
      type: 'application/json',
    }),
    url = URL.createObjectURL(blob),
    a = document.createElement('a');
  a.href = url;
  a.download = `Minhal_Simulation_${Y.year}_${sim.iso}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
$('importbtn').onclick = () => $('importfile').click();
$('importfile').onchange = async (e) => {
  try {
    const f = e.target.files[0];
    if (!f) return;
    if (f.size > 2000000) throw Error('Sicherung ist zu groß');
    const v = validateSave(JSON.parse(await f.text()));
    sim = v.s;
    Y = v.yy;
    setDay(sim.iso, sim.h);
    save();
    toast('Sicherung geladen');
  } catch (err) {
    toast('Sicherung nicht geladen: ' + err.message);
  }
  e.target.value = '';
};
$('full').onclick = () => {
  const p = document.fullscreenElement ? document.exitFullscreen?.() : document.documentElement.requestFullscreen?.();
  p?.catch(() => toast('Vollbild ist in dieser Ansicht nicht verfügbar'));
};
// Every represented room has its own fixtures, service state and navigable connections.

export function setLastUI(wert) {
  return (lastUI = wert);
}

export function setLastSave(wert) {
  return (lastSave = wert);
}

export function setElapsed(wert) {
  return (elapsed = wert);
}

export function setModalWasRunning(wert) {
  return (modalWasRunning = wert);
}

export {
  ECHTZEIT,
  NACH_UHR,
  Y,
  activeIndex,
  advance,
  applyIsraelTime,
  calendar,
  closeModal,
  elapsed,
  events,
  help,
  hh,
  lastSave,
  lastUI,
  modal,
  plan,
  refresh,
  report,
  save,
  setDay,
  showDemand,
  sim,
  toast,
};
