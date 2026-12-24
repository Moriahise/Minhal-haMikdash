// Messseite (?messen=1): feste Kamerafahrt durch das Mikdash, danach eine Zusammenfassung zum Kopieren.
// Gezählt werden wirklich gezeichnete Bilder. Es wird nichts gesendet und nichts gespeichert.
// ?messen=kurz ist ein verkürzter Probelauf für tests/messen.mjs.
import './messen.css';
import { DREI, scene3d } from './scene/mesh3d.js';
import { H, W } from './ui/karte.js';
import { roomView } from './ui/raumpanel.js';
import { setCountryScope } from './ui/land.js';
import { country } from './data/orte.js';
import { elapsed, lastUI, refresh, setDay, setElapsed, setLastSave, sim } from './simulation/engine.js';
import { mikdash } from './mikdash/ansicht.js';
import { HOEHE } from './mikdash/masse.js';
import { BLICKE } from './mikdash/orte.js';

const KURZ = new URLSearchParams(location.search).get('messen') === 'kurz';
// Sekunden je Station; die erste braucht länger, weil die Automatik dort ihre Stufe sucht.
const DAUER = KURZ ? { erste: 1, warm: 0.5, messen: 1.5 } : { erste: 9, warm: 5, messen: 8 };
// Ein Tag in Sukkot: mittags am Altar besonders viele Figuren, abends Feuerschein in der Ezrat Naschim.
const TAG = '2026-09-28';
const blick = (id) => {
  const b = BLICKE.find((v) => v.id === id);
  return { ziel: b.ziel, abstand: b.abstand, yaw: b.yaw, pitch: b.pitch };
};
// »auge« statt »ziel«: Standpunkt der Augen [x, Höhe, y] in Ellen. Eine Figur ist dreieinhalb Ellen groß.
const STATIONEN = [
  {
    name: 'Tempelberg gesamt',
    h: 12.5,
    von: blick('gesamt'),
    nach: { ...blick('gesamt'), abstand: 480, yaw: 1.25 },
  },
  {
    name: 'Asara mit Altar, viele Figuren',
    h: 12.5,
    von: blick('asara'),
    nach: { ...blick('altar'), abstand: 90, yaw: 1.05 },
  },
  {
    name: 'Zu Fuß auf Augenhöhe',
    h: 12.5,
    // Freier Streifen im Hof der Kohanim: der Weg bleibt mindestens sechs Ellen von jeder Figur entfernt.
    von: { auge: [171, HOEHE.kohanim + 3.3, 22], yaw: -1.24, pitch: 0.14 },
    nach: { auge: [168, HOEHE.kohanim + 3.3, 44], yaw: -0.38, pitch: 0.14 },
  },
  {
    name: 'Nacht mit Feuerschein',
    h: 19.8,
    von: blick('nashim'),
    nach: { ...blick('nashim'), abstand: 95, yaw: 0.95, pitch: 0.4 },
  },
];
// Leistungsgrenzen aus PLAN.md. Ein 60-Hz-Schirm liefert nie ganz 60 Bilder, daher 5 % Spielraum.
const GRENZEN = {
  Telefon: { bilder: 30, p95: 40, mb: 5 },
  PC: { bilder: 60, p95: 20, mb: 8 },
};
const SPIELRAUM = 0.95,
  RUCKLER = 50, // ms
  STILLSTAND = 60000; // so lange darf ein einzelnes Bild höchstens ausbleiben
const AMPEL = {
  gruen: { wort: 'gut', satz: 'Läuft auf diesem Gerät flüssig.' },
  gelb: { wort: 'mäßig', satz: 'Läuft, aber nicht überall flüssig.' },
  rot: { wort: 'zu langsam', satz: 'Läuft auf diesem Gerät zu langsam.' },
};

const zahl = (n, stellen = 0) =>
  Number.isFinite(n)
    ? n.toLocaleString('de-DE', { minimumFractionDigits: stellen, maximumFractionDigits: stellen })
    : '–';
const esc = (t) => String(t).replace(/[&<>"]/g, (z) => `&#${z.charCodeAt(0)};`);
const mb = (bytes) => (bytes ? bytes / 1e6 : NaN);
const geraeteart = matchMedia('(pointer: coarse)').matches ? 'Telefon' : 'PC';
const grenze = GRENZEN[geraeteart];

/** Zusammenfassung des letzten vollständigen Durchlaufs oder null */
export let ergebnis = null;
let lauf = null,
  durchlauf = 0,
  geladenNach = NaN,
  erstesBild = NaN,
  imHintergrund = document.hidden;

/* ---------- Oberfläche ---------- */

const flaeche = document.querySelector('.mapwrap'),
  feld = document.createElement('div');
feld.className = 'messen';
document.body.append(feld);

function zeige(zustand, html) {
  feld.dataset.zustand = zustand;
  feld.innerHTML = html;
  // Ohne sichtbare Fläche zeichnet der Renderer nicht; das schont nach der Messung den Akku.
  flaeche.classList.toggle('messen-aus', zustand === 'ergebnis' || zustand === 'abbruch');
  const titel = feld.querySelector('h1');
  titel?.focus();
  for (const b of feld.querySelectorAll('[data-tat]')) b.onclick = TATEN[b.dataset.tat];
}
const normaleAdresse = () => {
  const u = new URL(location.href);
  u.searchParams.delete('messen');
  return esc(u.href);
};
const ENTHALTEN =
  'Bildraten, Ladezeit, Bildschirmgröße, Name der Grafikkarte, Browser mit Hauptversion, Betriebssystem, ' +
  'Prozessorkerne und Arbeitsspeicher. Kein Name, kein Standort, keine Kennung.';

function zeigeStart() {
  const sekunden = STATIONEN.length * (DAUER.warm + DAUER.messen) + DAUER.erste - DAUER.warm;
  zeige(
    'start',
    `<div class="messen-karte">
      <p class="messen-marke">Beit HaMikdash 3D · Messung</p>
      <h1 tabindex="-1">Wie flüssig läuft das Mikdash bei dir?</h1>
      <p>Die Kamera fährt von selbst über ${STATIONEN.length} Stationen und zählt dabei die Bilder je Sekunde.
        Das dauert etwa ${KURZ ? sekunden + ' Sekunden' : 'eine Minute'}. Danach kannst du das Ergebnis kopieren und uns schicken.</p>
      <ul>
        <li>Lass die Seite offen und den Bildschirm an.</li>
        <li>${geraeteart === 'PC' ? 'Mache das Fenster so groß wie sonst auch.' : 'Schalte den Stromsparmodus aus und drehe das Gerät nicht.'}</li>
        <li>Schließe andere Spiele und Videos.</li>
      </ul>
      <button class="messen-haupt" data-tat="start" disabled>3D wird geladen …</button>
      <p class="messen-klein"><b>Es wird nichts gesendet.</b> Dein gespeicherter Stand bleibt unverändert. Im Text stehen nur: ${ENTHALTEN}</p>
      <a class="messen-link" href="${normaleAdresse()}">Zur normalen Ansicht</a>
    </div>`,
  );
}
function startFrei(text = 'Messung starten') {
  const b = feld.querySelector('[data-tat=start]');
  if (!b) return;
  b.disabled = false;
  b.textContent = text;
}
function zeigeFahrt() {
  zeige(
    'fahrt',
    `<div class="messen-leiste">
      <div class="messen-lage"><span role="status"></span><i><b></b></i></div>
      <button data-tat="abbruch">Abbrechen</button>
    </div>`,
  );
}
function zeigeAbbruch(grund, ohneNeu) {
  zeige(
    'abbruch',
    `<div class="messen-karte">
      <p class="messen-marke">Beit HaMikdash 3D · Messung</p>
      <h1 tabindex="-1">Messung abgebrochen</h1>
      <p>${esc(grund)}</p>
      ${ohneNeu ? '' : '<button class="messen-haupt" data-tat="start">Noch einmal</button>'}
      <a class="messen-link" href="${normaleAdresse()}">Zur normalen Ansicht</a>
    </div>`,
  );
}
const lampe = (a) => `<span class="messen-ampel" data-ampel="${a}">${AMPEL[a].wort}</span>`;
function zeigeErgebnis() {
  const e = ergebnis,
    zeile = (name, wert) => `<div><dt>${name}</dt><dd>${esc(wert)}</dd></div>`;
  zeige(
    'ergebnis',
    `<div class="messen-karte messen-breit">
      <p class="messen-marke">Beit HaMikdash 3D · Messung${KURZ ? ' · Probelauf, nicht vergleichbar' : ''}</p>
      <h1 tabindex="-1" data-ampel="${e.ampel}">${AMPEL[e.ampel].satz}</h1>
      <p>Ziel für ${e.art === 'PC' ? 'einen PC' : 'ein Telefon'}: mindestens ${grenze.bilder} Bilder je Sekunde,
        und 95 von 100 Bildern in höchstens ${grenze.p95}&nbsp;ms.</p>
      <div class="messen-knoepfe">
        <button class="messen-haupt" data-tat="kopieren">Ergebnis kopieren</button>
        <button data-tat="start">Noch einmal</button>
        <a class="messen-link" href="${normaleAdresse()}">Zur normalen Ansicht</a>
      </div>
      <p class="messen-meldung" role="status"></p>
      <table>
        <thead><tr><th>Station</th><th>Bilder/s</th><th>95&nbsp;%<small>in ms</small></th><th>99&nbsp;%<small>in ms</small></th><th>Ruckler</th></tr></thead>
        <tbody>${e.stationen
          .map(
            (s) => `<tr><th scope="row">${s.name}<small>${lampe(s.ampel)}</small><small>${s.stufe}</small></th>
              <td>${zahl(s.bilder, s.bilder < 10 ? 1 : 0)}</td><td>${zahl(s.p95)}</td><td>${zahl(s.p99)}</td><td>${s.ruckler}</td></tr>`,
          )
          .join('')}</tbody>
      </table>
      <p class="messen-klein">95 % und 99 %: So lange brauchten 95 bzw. 99 von 100 Bildern höchstens.
        Ruckler: Bilder, die länger als ${RUCKLER} ms brauchten.</p>
      <dl>
        ${zeile('Erstes 3D-Bild', e.ladezeit)}
        ${zeile('Daten bis dahin', e.daten)}
        ${zeile('Bildschirm', e.schirm)}
        ${zeile('Grafik', e.grafik)}
        ${zeile('Browser', e.browser)}
        ${zeile('Rechner', e.rechner)}
      </dl>
      <details><summary>Dieser Text wird kopiert</summary>
        <textarea readonly rows="16" aria-label="Ergebnis als Text">${esc(e.text)}</textarea></details>
      <p class="messen-klein"><b>Es wird nichts gesendet.</b> Nur wenn du den Text selbst
        verschickst, sehen wir ihn. Er enthält: ${ENTHALTEN}</p>
    </div>`,
  );
}
async function kopiere() {
  const meldung = feld.querySelector('.messen-meldung'),
    text = feld.querySelector('textarea');
  let ok = false;
  try {
    await navigator.clipboard.writeText(ergebnis.text);
    ok = true;
  } catch {
    // Zwischenablage gesperrt: Text zeigen und markieren, dann den alten Weg versuchen.
    feld.querySelector('details').open = true;
    text.focus();
    text.select();
    text.setSelectionRange(0, text.value.length);
    try {
      ok = document.execCommand('copy');
    } catch {
      /* dann von Hand */
    }
  }
  meldung.textContent = ok
    ? 'Kopiert. Du kannst den Text jetzt in eine Nachricht einfügen.'
    : 'Automatisches Kopieren ist hier gesperrt. Der Text unten ist markiert: bitte von Hand kopieren.';
}

/* ---------- Zustand merken und zurückgeben ---------- */

function merke() {
  const R = DREI.renderer;
  return {
    sim: structuredClone(sim),
    elapsed,
    bereich: country.scope,
    mikdash: { ...structuredClone({ ...mikdash, flug: null }), flug: null },
    wahl: R.wahl,
    automatik: R.automatik,
    dreid: scene3d.enabled,
  };
}
function stelleHer(m) {
  const R = DREI.renderer;
  delete R.zeichne; // die gezählte Fassung überdeckt nur die der Klasse
  R.wahl = m.wahl;
  R.automatik = m.automatik;
  R.automatik.neu();
  R.uebernimm();
  scene3d.enabled = m.dreid;
  if (country.scope !== m.bereich) setCountryScope(m.bereich);
  const { camera, ...rest } = m.mikdash;
  Object.assign(mikdash.camera, camera);
  Object.assign(mikdash, rest, { szene: -1, tafel: '' }); // Dienst und Tafel beim nächsten Bild neu bestimmen
  setElapsed(m.elapsed);
  // setDay schreibt in die Chronik; danach gilt wieder genau der gemerkte Stand.
  setDay(m.sim.iso, m.sim.h);
  Object.assign(sim, m.sim);
  refresh(true);
}

/* ---------- Fahrt ---------- */

const mische = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * u) : a + (b - a) * u);
function stelleKamera(s, u) {
  const c = mikdash.camera,
    e = u * u * (3 - 2 * u);
  c.bird = c.orbit = false;
  c.yaw = mische(s.von.yaw, s.nach.yaw, e);
  c.pitch = mische(s.von.pitch, s.nach.pitch, e);
  if (s.von.auge) {
    // Im Hochformat rückt camera3Matrices das Auge weiter weg; hier soll es auf jedem Gerät gleich stehen.
    const d = 10,
      a = mische(s.von.auge, s.nach.auge, e);
    c.distance = d / Math.max(1, (1.18 * H) / W);
    c.target = [
      a[0] - Math.cos(c.yaw) * Math.cos(c.pitch) * d,
      a[1] - Math.sin(c.pitch) * d,
      a[2] - Math.sin(c.yaw) * Math.cos(c.pitch) * d,
    ];
  } else {
    c.distance = mische(s.von.abstand, s.nach.abstand, e);
    c.target = mische(s.von.ziel, s.nach.ziel, e);
  }
}
function beginneStation(i) {
  const s = STATIONEN[i];
  Object.assign(lauf, { i, phase: 'warm', beginn: null, dauern: [], wechsel: 0 });
  lauf.warm = (i ? DAUER.warm : DAUER.erste) * 1000;
  setDay(TAG, s.h);
  sim.running = false;
  setElapsed(1000 + i * 100); // gleiche Bewegung der Figuren in jedem Durchlauf
  mikdash.szene = -1;
  stelleKamera(s, 1);
  feld.querySelector('.messen-lage span').textContent = `Station ${i + 1} von ${STATIONEN.length} · ${s.name}`;
  const balken = feld.querySelector('.messen-lage b'),
    neu = balken.cloneNode();
  neu.style.animationDuration = lauf.warm + DAUER.messen * 1000 + 'ms';
  balken.replaceWith(neu);
}
/** Nach jedem gezeichneten Bild; t ist der Zeitstempel des Bildtakts. */
function bild(t) {
  if (!lauf) return;
  const l = lauf,
    s = STATIONEN[l.i],
    ziel = DAUER.messen * 1000;
  l.lebt = performance.now();
  if (l.beginn === null) l.beginn = l.letztes = t;
  if (l.phase === 'warm') {
    // Aufwärmen fährt den Weg rückwärts ab: Alles, was gleich zu sehen ist, war dann schon einmal im Bild.
    const u = (t - l.beginn) / l.warm;
    if (u < 1) return stelleKamera(s, 1 - u);
    Object.assign(l, { phase: 'messen', beginn: t, letztes: t, wechsel: 0 });
    return stelleKamera(s, 0);
  }
  l.dauern.push(t - l.letztes);
  l.letztes = t;
  if (t - l.beginn < ziel) return stelleKamera(s, (t - l.beginn) / ziel);
  l.werte.push(werteAus(s, l));
  if (l.i + 1 < STATIONEN.length) beginneStation(l.i + 1);
  else beende();
}
function werteAus(s, l) {
  const R = DREI.renderer,
    sortiert = [...l.dauern].sort((a, b) => a - b),
    anteil = (p) => sortiert[Math.ceil(sortiert.length * p) - 1],
    summe = sortiert.reduce((a, b) => a + b, 0),
    bilder = (sortiert.length * 1000) / summe,
    p95 = anteil(0.95);
  return {
    name: s.name,
    bilder,
    p95,
    p99: anteil(0.99),
    ruckler: sortiert.filter((d) => d > RUCKLER).length,
    gezeichnet: sortiert.length,
    sekunden: summe / 1000,
    stufe: `Grafik »${R.stufe}«, Auflösung ${zahl(R.skala * 100)} %`,
    sprosse: R.automatik.sprosse,
    aufloesung: `${R.r.domElement.width} × ${R.r.domElement.height}`,
    wechsel: l.wechsel,
    festerTakt: !!R.automatik.fest,
    ampel:
      bilder >= grenze.bilder * SPIELRAUM && p95 <= grenze.p95
        ? 'gruen'
        : bilder >= grenze.bilder * 0.7 && p95 <= grenze.p95 * 2
          ? 'gelb'
          : 'rot',
  };
}
function starte() {
  if (lauf) return;
  const R = DREI.renderer;
  zeigeFahrt();
  lauf = { stand: merke(), werte: [], lebt: performance.now(), takte: [], groesse: innerWidth + '|' + innerHeight };
  if (country.scope !== 'mikdash' || roomView) setCountryScope('mikdash');
  scene3d.enabled = true;
  Object.assign(mikdash, { schnitt: false, kammern: 'mischna', dienst: null, tour: false });
  Object.assign(mikdash, { gang: null, ort: null, flug: null });
  // Immer die Automatik und immer vom selben Startpunkt, damit Durchläufe vergleichbar sind (wie renderer.js).
  R.wahl = 'auto';
  // Die Klasse kommt vom Renderer: Ein eigener Import ergäbe für alle Besucher eine weitere Datei.
  R.automatik = new R.automatik.constructor(geraeteart === 'Telefon' ? 3 : 2, () => lauf && lauf.wechsel++);
  R.uebernimm();
  R.zeichne = function () {
    const vorher = this.r.info.render.frame;
    Object.getPrototypeOf(this).zeichne.call(this);
    if (this.r.info.render.frame > vorher) bild(lastUI);
  };
  window.dispatchEvent(new Event('resize')); // die Fläche füllt jetzt sicher den Schirm
  beginneStation(0);
  wacht(lauf);
}
/** Bildtakt des Schirms mitschreiben, Schirm wachhalten, Stillstand erkennen */
function wacht(l) {
  let zuvor = 0;
  const takt = (ms) => {
    if (lauf !== l) return;
    if (zuvor && l.phase === 'messen') l.takte.push(ms - zuvor);
    zuvor = ms;
    requestAnimationFrame(takt);
  };
  requestAnimationFrame(takt);
  const uhr = setInterval(() => {
    if (lauf !== l) clearInterval(uhr);
    else if (performance.now() - l.lebt > STILLSTAND) brichAb('Es kam eine Minute lang kein neues Bild.');
  }, 2000);
  navigator.wakeLock?.request('screen').then(
    (w) => (lauf === l ? (l.wach = w) : w.release()),
    () => {}, // nicht erlaubt: dann eben ohne
  );
}
function raeumeAuf() {
  const l = lauf;
  lauf = null;
  l.wach?.release().catch(() => {});
  stelleHer(l.stand);
  return l;
}
function brichAb(grund) {
  if (!lauf) return;
  raeumeAuf();
  zeigeAbbruch(grund);
}
function beende() {
  const l = raeumeAuf();
  durchlauf++;
  ergebnis = fasseZusammen(l);
  zeigeErgebnis();
}

/* ---------- Angaben zum Gerät ---------- */

function browserKurz() {
  const k = navigator.userAgent,
    [name, , fassung] = [
      ['Edge', /Edg(A|iOS)?\/(\d+)/],
      ['Samsung Internet', /Samsung(B)rowser\/(\d+)/],
      ['Opera', /OP(R|X)\/(\d+)/],
      ['Firefox', /F(irefox|xiOS)\/(\d+)/],
      ['Chrome', /C(hrome|riOS)\/(\d+)/],
      ['Safari', /V(ersion)\/(\d+).*Safari/],
    ]
      .map(([n, r]) => [n, ...(k.match(r)?.slice(1) || [])])
      .find((t) => t.length > 1) || ['unbekannt'],
    system = /Android/.test(k)
      ? 'Android'
      : /iPhone|iPod/.test(k)
        ? 'iPhone'
        : /iPad/.test(k) || (/Macintosh/.test(k) && navigator.maxTouchPoints > 1)
          ? 'iPad'
          : /Windows/.test(k)
            ? 'Windows'
            : /CrOS/.test(k)
              ? 'ChromeOS'
              : /Mac/.test(k)
                ? 'macOS'
                : /Linux/.test(k)
                  ? 'Linux'
                  : 'unbekanntes System';
  return `${name}${fassung ? ' ' + fassung : ''} · ${system}`;
}
function grafikkarte() {
  const gl = DREI.renderer.r.getContext(),
    ext = gl.getExtension('WEBGL_debug_renderer_info');
  return String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || 'nicht genannt').slice(0, 160);
}
/** Bytes bis zu einem Zeitpunkt: gepackte Größe (auch aus dem Zwischenspeicher) und wirklich übertragen */
function datenmenge(bis) {
  const l = [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')].filter(
      (e) => /^http/.test(e.name) && e.responseEnd && e.responseEnd <= bis,
    ),
    summe = (n) => l.reduce((a, e) => a + (e[n] || 0), 0);
  return { umfang: mb(summe('encodedBodySize')), uebertragen: summe('transferSize') / 1e6 };
}
function fasseZusammen(l) {
  const stationen = l.werte,
    ersteDaten = datenmenge(erstesBild),
    alleDaten = datenmenge(Infinity),
    takte = l.takte.sort((a, b) => a - b),
    hz = 1000 / takte[Math.floor(takte.length * 0.1)],
    e = {
      art: geraeteart,
      ampel: ['rot', 'gelb', 'gruen'].find((a) => stationen.some((s) => s.ampel === a)), // die schwächste zählt
      stationen,
      ladezeit: imHintergrund
        ? 'unbekannt (Seite war im Hintergrund)'
        : `nach ${zahl(erstesBild / 1000, 1)} s, mit allen Figuren nach ${zahl(geladenNach / 1000, 1)} s`,
      daten:
        `${zahl(ersteDaten.umfang, 1)} MB (Ziel: höchstens ${grenze.mb} MB), insgesamt ${zahl(alleDaten.umfang, 1)} MB, ` +
        `davon jetzt übertragen ${zahl(alleDaten.uebertragen, 1)} MB`,
      schirm:
        `${screen.width} × ${screen.height}, Fenster ${innerWidth} × ${innerHeight}, ` +
        `Pixeldichte ${devicePixelRatio.toLocaleString('de-DE', { maximumFractionDigits: 2 })}, Bildtakt etwa ${zahl(hz)} Hz`,
      grafik: grafikkarte(),
      browser: browserKurz(),
      rechner:
        `${navigator.hardwareConcurrency || 'unbekannt viele'} Kerne, Arbeitsspeicher ` +
        (navigator.deviceMemory ? `${navigator.deviceMemory} GB (gerundet)` : 'nicht genannt'),
      hinweise: [
        KURZ && 'verkürzter Probelauf, nicht vergleichbar',
        l.groesse !== innerWidth + '|' + innerHeight && 'Fenstergröße hat sich während der Messung geändert',
        stationen.some((s) => s.festerTakt) && 'fester Bildtakt erkannt, vielleicht Stromsparmodus',
        stationen.some((s) => s.gezeichnet < 100) && 'wenige Bilder je Station, 99-%-Werte sind unsicher',
      ].filter(Boolean),
    };
  const fassung = document.querySelector('script[type=module][src*="index-"]')?.src.split('/').pop();
  e.text = [
    `Beit HaMikdash 3D · Messung${KURZ ? ' (Probelauf)' : ''} · Durchlauf ${durchlauf}`,
    `Gesamt: ${AMPEL[e.ampel].wort.toUpperCase()} (Ziel ${e.art}: ${grenze.bilder} Bilder/s, 95 % in ${grenze.p95} ms)`,
    '',
    ...stationen.flatMap((s, i) => [
      `${i + 1}. ${s.name}: ${AMPEL[s.ampel].wort}`,
      `   ${zahl(s.bilder, 1)} Bilder/s · 95 %: ${zahl(s.p95, 1)} ms · 99 %: ${zahl(s.p99, 1)} ms · Ruckler: ${s.ruckler}`,
      `   ${s.stufe} (Sprosse ${s.sprosse + 1}, ${s.wechsel} Wechsel) · ${s.aufloesung} · ` +
        `${s.gezeichnet} gezeichnete Bilder in ${zahl(s.sekunden, 1)} s`,
    ]),
    '',
    `Erstes 3D-Bild: ${e.ladezeit}`,
    `Daten bis dahin: ${e.daten}`,
    `Bildschirm: ${e.schirm}`,
    `Grafik: ${e.grafik}`,
    `Browser: ${e.browser}`,
    `Rechner: ${e.rechner}`,
    `Programm: ${fassung || 'Entwicklung'}`,
    ...e.hinweise.map((h) => `Hinweis: ${h}`),
  ].join('\n');
  return e;
}

/* ---------- Ablauf ---------- */

const TATEN = { start: starte, abbruch: () => brichAb('Du hast die Messung beendet.'), kopieren: kopiere };
document.documentElement.classList.add('messen-an');
flaeche.inert = true;
// Ab hier sichert die Bildschleife nicht mehr: Der Stand des Nutzers bleibt, wie er beim Öffnen war.
setLastSave(Infinity);
performance.setResourceTimingBufferSize?.(1000);
zeigeStart();
window.dispatchEvent(new Event('resize'));
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return;
  if (!Number.isFinite(erstesBild)) imHintergrund = true;
  brichAb('Die Seite war im Hintergrund. Dort hält der Browser die Bilder an, das Ergebnis wäre falsch.');
});
document.getElementById('world3d').addEventListener('webglcontextlost', () => {
  const grund = 'Der Browser hat die 3D-Grafik beendet, vermutlich fehlt Speicher. Lade die Seite bitte neu.';
  if (lauf) raeumeAuf();
  zeigeAbbruch(grund, true);
});
(function warteAufBild() {
  const R = DREI.renderer;
  if (!DREI.aktiv)
    return zeigeAbbruch(
      'Dieser Browser bietet die nötige 3D-Grafik (WebGL 2) nicht an. Messen ist hier nicht möglich.',
      true,
    );
  if (R) R.automatik.gemerkt = () => {}; // auch die Grafikstufe nicht speichern
  if (!R?.r.info.render.frame || !R.bereit) return requestAnimationFrame(warteAufBild);
  erstesBild = performance.now();
  R.bereit.then(
    () => {
      geladenNach = performance.now();
      startFrei();
    },
    () => startFrei('Messung starten (ohne Figuren)'),
  );
})();
