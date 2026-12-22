// Raumverzeichnis, Raumansicht, Zugangsregeln
import '../data/raeume.js'; // legt die Auswertungsreihenfolge fest – muss der erste Import bleiben
import { DATA } from '../data/stammdaten.js';
import { addDays, dateOf, esc, hebDateDe, lechemBackTag } from '../simulation/kalender.js';
import { $, schedule, sunlight } from '../simulation/tagesablauf.js';
import {
  Y,
  activeIndex,
  closeModal,
  elapsed,
  events,
  hh,
  modal,
  plan,
  save,
  setDay,
  setModalWasRunning,
  sim,
  toast,
} from '../simulation/engine.js';
import { ROOMS, ROOM_BY_ID } from '../data/raeume.js';
import { prepareRoomAnimation, roomAnimation, updateMotionPanel } from '../simulation/raumarbeit.js';
import { gateStatus } from '../scene/tore-wachen.js';
import { LANDSCAPE_PRESETS, landscape } from '../scene/landschaft.js';
import { roomCamera3Opened } from './kamera.js';
import { countryToJerusalem } from './land.js';

let roomView = null,
  selectedFixture = null,
  followService = false,
  roomEpoch = 0,
  lastRoomEvent = -1,
  lastRoomDraw = 0;
function holyAccess() {
  const e = events?.[activeIndex()],
    sun = sunlight(sim.iso);
  return !!(
    plan?.fest.code.includes('yk') &&
    sim.h >= sun.rise &&
    sim.h < sun.set &&
    e?.type === 'gadol' &&
    e.site === 'inner'
  );
}
function holyEntryCount() {
  return events.filter((e) => e.type === 'gadol' && e.site === 'inner').length;
}
function activity(r) {
  if (r.external) {
    const sun = sunlight(sim.iso),
      day = sim.h >= sun.rise && sim.h < sun.set;
    return {
      active: day,
      label: day ? 'Außenanlage · animiertes Lernmodell' : 'Nacht · ruhige Lernansicht',
      role: 'worker',
    };
  }
  if (r.gate) {
    const status = gateStatus(r.gate);
    return { active: true, label: status.label, role: 'leviguard' };
  }
  const ev = events[activeIndex()],
    sun = sunlight(sim.iso),
    day = sim.h >= sun.rise && sim.h < sun.set,
    work = day && !plan.fest.shabbat && !plan.fest.yomTov && !plan.fest.code.includes('rh2'),
    yk = plan.fest.code.includes('yk'),
    related =
      ev.site === r.id ||
      (r.id === 'avtinas' && /Ketoret/.test(ev.title)) ||
      (r.id === 'pinchas' && /Tevila|Gewand/.test(ev.title));
  if (r.id === 'inner')
    return {
      active: holyAccess(),
      label: holyAccess() ? 'Kohen Gadol · ' + ev.title : 'Innenansicht verschlossen',
      role: 'priest',
    };
  if (r.id === 'stones')
    return {
      active: false,
      label: 'Verwahrte Altarsteine · keine Bearbeitung',
      role: 'guard',
    };
  if (r.id === 'roofbath')
    return {
      active: yk && day,
      label: yk ? 'Yom Kippur · Tevila & Gewandwechsel' : 'Tevila-Einrichtung · kein Kohen-Gadol-Dienst heute',
      role: 'priest',
    };
  if (r.id === 'parhedrin')
    return {
      active: plan.heb.month === 'Tishri' && plan.heb.day >= 3 && plan.heb.day <= 10,
      label:
        plan.heb.month === 'Tishri' && plan.heb.day >= 3 && plan.heb.day <= 9
          ? 'Sieben Tage Perishut · Lernen & Vorbereitung'
          : yk
            ? 'Yom-Kippur-Dienst des Kohen Gadol'
            : 'Bereit für die Vorbereitungswoche',
      role: 'priest',
    };
  if (r.id === 'bread') {
    const next = addDays(sim.iso, (6 - dateOf(sim.iso).getUTCDay() + 7) % 7),
      baking = lechemBackTag(next) === sim.iso && day;
    return {
      active: baking,
      label: baking
        ? 'Beit Garmo · Backtag für Lechem HaPanim'
        : plan.fest.shabbat
          ? 'Schabbat · Brotwechsel im Heichal'
          : 'Formen, Vorräte & Vorbereitung',
      role: 'worker',
    };
  }
  if (r.id === 'heichal')
    return {
      active: related,
      label: related
        ? ev.title
        : plan.fest.shabbat
          ? 'Lechem HaPanim · Schabbatwechsel im Tagesplan'
          : 'Menora, Shulchan & innerer Altar · Dienst nach Tagesplan',
      role: 'priest',
    };
  if (['moked', 'nitzotz'].includes(r.id))
    return {
      active: true,
      label: day ? 'Kohanim · Vorbereitung und Wache' : 'Nachtwache · Ruhe- und Feuerraum',
      role: 'priest',
    };
  if (r.id === 'women')
    return {
      active: day || ev.site === 'women',
      label:
        ev.site === 'women'
          ? ev.title
          : day
            ? plan.fest.regel
              ? 'Regel · Pilger im Vorhof'
              : 'Besucher im Vorhof'
            : 'Vorhof bei Nacht',
      role: ev.site === 'women' ? 'levi' : 'visitor',
    };
  if (['levi', 'instruments'].includes(r.id))
    return {
      active: ev.type === 'levi' || work,
      label: ev.type === 'levi' ? `Shir shel Yom · Psalm ${plan.shir.psalm}` : 'Instrumente, Proben & Aufstellung',
      role: 'levi',
    };
  if (['altar', 'water', 'animals', 'slaughter', 'salt', 'washing'].includes(r.id))
    return {
      active: day || related,
      label: related ? ev.title : day ? 'Vorbereitung für die öffentliche Avoda' : 'Nacht · Geräte und Vorräte bereit',
      role: 'priest',
    };
  if (r.id === 'gazit')
    return {
      active: related || work,
      label: related ? ev.title : work ? 'Beit Din · Lernen und Beratung' : 'Kammer außerhalb des Sitzungsbetriebs',
      role: 'priest',
    };
  if (r.id === 'chavitin')
    return {
      active: day,
      label: day ? 'Minchat Chavitin · Hälfte morgens, Hälfte nachmittags' : 'Vorbereitung abgeschlossen',
      role: 'priest',
    };
  return {
    active: related || work,
    label: related
      ? ev.title
      : work
        ? 'Vorbereitung, Prüfung und Ausgabe'
        : 'Dienstbereit · keine Werkstattarbeit jetzt',
    role: r.group === 'Levi’im & Tore' ? 'levi' : 'worker',
  };
}
function roomLink(id) {
  const r = ROOM_BY_ID.get(id);
  return `<button data-room="${id}">${id === 'inner' && !holyAccess() ? '🔒 ' : '↗ '}${esc(r.name)}</button>`;
}
function renderRoomList(filter = '') {
  const q = filter.toLocaleLowerCase(),
    filtered = ROOMS.filter((r) => (r.name + ' ' + r.he + ' ' + r.group).toLocaleLowerCase().includes(q)),
    groups = [...new Set(filtered.map((r) => r.group))];
  $('roomcount').textContent = `${ROOMS.length} Räume & Bereiche`;
  $('roomlist').innerHTML =
    groups
      .map(
        (g) =>
          `<div class="roomgroup"><h4>${esc(g)}</h4>${filtered
            .filter((r) => r.group === g)
            .map(
              (r) =>
                `<button class="roomnav ${roomView === r.id ? 'chosen' : ''}" data-room="${r.id}">${r.id === 'inner' && !holyAccess() ? '🔒 ' : ''}${esc(r.name)}</button>`,
            )
            .join('')}</div>`,
      )
      .join('') || 'Kein passender Raum';
}
function updateRoomPanel() {
  if (!roomView) return;
  const r = ROOM_BY_ID.get(roomView),
    a = activity(r);
  $('roomlive').innerHTML =
    `<span class="roompulse ${a.active ? 'on' : ''}"></span><div><b>${esc(a.label)}</b><div class="small muted">${hebDateDe(sim.iso)} · ${hh(sim.h)} · ${sim.running ? 'Automatik läuft' : 'Zeit angehalten'}</div></div>`;
  $('roomaccess').textContent =
    r.id === 'inner'
      ? 'Nur Kohen Gadol · Yom Kippur'
      : r.gate && !gateStatus(r.gate).open
        ? 'Durchgang gesperrt · Lernansicht'
        : r.external
          ? 'Ergänztes Lernmodell'
          : 'Lernansicht';
  $('roomsource').textContent = r.source;
  if (selectedFixture != null) {
    const f = r.fixtures[selectedFixture];
    if (f) {
      $('fixturedetail').innerHTML =
        `<h3>${esc(f.title)}</h3><p>${esc(f.desc)}</p><div class="source">${esc(f.source)}</div>${f.target ? roomLink(f.target) : ''}${f.type === 'spices' ? `<div class="small spicelist">${DATA.ketoret.samanim.map((s) => `${esc(s.de)} · ${s.maneh} Maneh`).join('<br>')}</div>` : ''}`;
    }
  }
}
function openRoom(id, { auto = false } = {}) {
  const r = ROOM_BY_ID.get(id);
  if (!r) return false;
  if (id === 'inner' && !holyAccess()) {
    lockedHoly();
    return false;
  }
  if (globalThis.countryReady) countryToJerusalem();
  roomView = id;
  selectedFixture = null;
  roomEpoch = elapsed;
  roomAnimation.running = true;
  prepareRoomAnimation(r, true);
  $('roompanel').hidden = false;
  $('backmap').hidden = false;
  $('viewtitle').textContent = r.name;
  $('vieweyebrow').textContent = r.group.toUpperCase();
  $('roomname').textContent = r.name;
  $('roomdescription').textContent = r.desc;
  $('roombreadcrumb').innerHTML =
    `<button data-room="map">Umgebung</button>${r.parent ? ' / ' + roomLink(r.parent) : ''} / <span>${esc(r.he)}</span>`;
  $('roomconnections').innerHTML =
    `<div class="eyebrow">WEITERGEHEN</div><div class="roomdoors">${r.connections.map(roomLink).join('')}</div>`;
  $('fixturebuttons').innerHTML = r.fixtures
    .map((f, i) => `<button data-fixture="${i}">${esc(f.title)}</button>`)
    .join('');
  $('fixturedetail').innerHTML =
    '<p class="small muted">Eine Einrichtung in der Ansicht oder in dieser Liste anklicken.</p>';
  $('hint').textContent = 'Einrichtungen anklicken · Ziehen dreht · Umschalt verschiebt';
  $('world').setAttribute?.('aria-label', 'Innenansicht: ' + r.name);
  updateRoomPanel();
  updateMotionPanel();
  renderRoomList($('roomsearch').value || '');
  roomCamera3Opened();
  return true;
}
function closeRoom() {
  roomView = null;
  selectedFixture = null;
  $('roompanel').hidden = true;
  $('backmap').hidden = true;
  $('viewtitle').textContent = 'Ein Jahr. Tausende Handgriffe.';
  $('vieweyebrow').textContent = 'BEIT HAMIKDASH · VERSION 13';
  $('hint').textContent = 'Gebäude anklicken · Ziehen dreht · Mausrad zoomt';
  $('viewtitle').textContent = LANDSCAPE_PRESETS[landscape.mode].title;
  $('vieweyebrow').textContent = 'JERUSALEM · VERSION 13';
  renderRoomList($('roomsearch').value || '');
}
function lockedHoly() {
  modal(
    'Allerheiligstes · geschlossen',
    `<div class="lockedview"><div class="lockedcurtain"></div><h2>Nur am Yom Kippur</h2><p>Die Innenansicht bleibt während des übrigen Jahres verdeckt. Am Yom Kippur öffnet sie sich ausschließlich während der vier Eintrittsphasen des Kohen Gadol.</p><p class="small">Ein Tag im Jahr; mehrere Eintritte an diesem Tag: Ketoret, Dam HaPar, Dam HaSe’ir und Herausnahme von Kaf und Machta.</p><button id="gotoYK">Zum Yom-Kippur-Dienst wechseln</button></div><div class="source">Vayikra 16; Yoma 5:1–4; 7:4</div>`,
  );
  $('gotoYK').onclick = () => {
    const p = Y.days.find((p) => p.fest.code.includes('yk')),
      ev = schedule(p).find((e) => e.type === 'gadol' && e.site === 'inner');
    setDay(p.iso, ev.h + 0.01);
    sim.speed = 180;
    setModalWasRunning(false);
    closeModal();
    openRoom('inner');
    save();
    toast('Yom Kippur · Eintritt zur Ketoret. Mit Weiter den Dienst beobachten.');
  };
}
function fixtureDetail(i) {
  const r = ROOM_BY_ID.get(roomView);
  if (!r || !r.fixtures[i]) return;
  selectedFixture = i;
  updateRoomPanel();
}
function roomTick() {
  const i = activeIndex();
  if (roomView === 'inner' && !holyAccess()) {
    openRoom('heichal', { auto: true });
    toast('Kohen Gadol außerhalb des Allerheiligsten · Parochet geschlossen');
  }
  if (followService && lastRoomEvent !== i) {
    const ev = events[i],
      id =
        ev.site === 'inner' ? 'inner' : ROOM_BY_ID.has(ev.site) ? ev.site : ev.site === 'watch' ? 'nitzotz' : 'moked';
    openRoom(id, { auto: true });
  }
  lastRoomEvent = i;
  if (elapsed - lastRoomDraw > 0.25) {
    lastRoomDraw = elapsed;
    updateRoomPanel();
  }
}
function roomIndex() {
  modal(
    'Alle Gebäude, Kammern und Einrichtungen',
    `<p>Jeder Bereich besitzt eine animierte Innenansicht mit anklickbaren Einrichtungen. Die Zeit läuft dort weiter. Das Allerheiligste ist außerhalb der Yom-Kippur-Dienstphasen verschlossen.</p><div class="roomcatalog">${[
      ...new Set(ROOMS.map((r) => r.group)),
    ]
      .map(
        (g) =>
          `<section><h3>${esc(g)}</h3>${ROOMS.filter((r) => r.group === g)
            .map((r) => roomLink(r.id))
            .join('')}</section>`,
      )
      .join('')}</div>`,
  );
}
document.addEventListener?.('click', (e) => {
  const b = e.target.closest?.('[data-room]');
  if (b) {
    const id = b.dataset.room;
    if ($('modal').open) closeModal();
    id === 'map' ? closeRoom() : openRoom(id);
  }
  const f = e.target.closest?.('[data-fixture]');
  if (f) fixtureDetail(Number(f.dataset.fixture));
});
$('backmap').onclick = closeRoom;
$('allrooms').onclick = roomIndex;
$('roomsearch').oninput = (e) => renderRoomList(e.target.value);
$('follow').onclick = () => {
  followService = !followService;
  lastRoomEvent = -1;
  $('follow').textContent = 'Dienst folgen: ' + (followService ? 'an' : 'aus');
};
renderRoomList();

export function setFollowService(wert) {
  return (followService = wert);
}

export function setLastRoomEvent(wert) {
  return (lastRoomEvent = wert);
}

export {
  activity,
  closeRoom,
  fixtureDetail,
  followService,
  holyAccess,
  lastRoomEvent,
  openRoom,
  renderRoomList,
  roomLink,
  roomTick,
  roomView,
  selectedFixture,
};
