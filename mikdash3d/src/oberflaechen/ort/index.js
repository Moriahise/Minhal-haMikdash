// Oberfläche »Ort der Welt«: vom Punkt (Even HaSchetija) in sieben Schritten bis zur Welt, nach Tanchuma, Kedoschim 10.
// Maßstäblicher Grundriss aus masse.js auf einer eigenen Zeichenfläche; die 3D-Ansicht ruht so lange.
import '../menue.css';
import './ort.css';
import { erzeugeMenue } from '../menue.js';
import { liste, wechsle } from '../rahmen.js';
import { zerlege } from '../erklaerung.js';
import { KREISE } from '../../daten/ort-der-welt.js';
import { STUFEN, rang, stufe } from '../../mikdash/kedusha.js';
import { ellenAn, zeichne } from './zeichnung.js';
import { fuelleRemes } from './remes.js';

const ADRESSEN = {
  'Tanchuma, Kedoschim 10': 'https://www.sefaria.org/Midrash_Tanchuma%2C_Kedoshim.10',
  'Bereschit Rabba 68:9': 'https://www.sefaria.org/Bereishit_Rabbah.68.9',
  'Awot 3:18': 'https://www.sefaria.org/Pirkei_Avot.3.18',
  'Eruvin 1:5': 'https://www.sefaria.org/Mishnah_Eruvin.1.5',
  'Rambam zu Eruvin 1:5': 'https://www.sefaria.org/Rambam_on_Mishnah_Eruvin.1.5',
};
const DAUER = 1900; // ms je Schritt
const RUHIG = matchMedia('(prefers-reduced-motion: reduce)');
const LETZTER = KREISE.length - 1;

const el = (art, klasse, text) => {
  const e = document.createElement(art);
  if (klasse) e.className = klasse;
  if (text != null) e.textContent = text;
  return e;
};
const knopf = (klasse, text, beschriftung) => {
  const b = el('button', 'ob-knopf ' + klasse, text);
  b.type = 'button';
  if (beschriftung) b.setAttribute('aria-label', beschriftung);
  return b;
};
function link(stelle) {
  const adresse = ADRESSEN[stelle] || zerlege(stelle)[0]?.adresse;
  if (!adresse) return el('span', '', stelle);
  const a = el('a', '', stelle);
  a.href = adresse;
  a.target = '_blank';
  a.rel = 'noopener';
  return a;
}

let haus = null; // Aufbau, solange die Oberfläche läuft

function baue() {
  const wurzel = el('main', 'ort');
  const flaeche = el('canvas', 'ort-bild');
  flaeche.setAttribute('role', 'img');
  const leiste = el('div', 'ort-leiste');
  const ansicht = knopf('ob-pfeil', 'Ort der Welt');
  const zahl = knopf('ob-pfeil', 'Punkt & Zahl');
  leiste.append(ansicht, zahl);

  const karte = el('section', 'ort-karte');
  karte.setAttribute('aria-live', 'polite');
  const titel = el('h2', 'ort-titel'),
    name = el('span', ''),
    he = el('span', 'ort-he'),
    text = el('p', 'ort-text'),
    fuss = el('p', 'ort-quellen');
  he.lang = 'he';
  he.dir = 'rtl';
  titel.append(name, he);
  const schritte = el('div', 'ort-schritte');
  const zurueck = knopf('ort-zurueck', '‹', 'Einen Kreis zurück'),
    punkte = el('div', 'ort-punkte'),
    weiter = knopf('ort-weiter', 'Weiter');
  KREISE.forEach((k, i) => {
    const p = el('button', 'ort-punkt');
    p.type = 'button';
    p.setAttribute('aria-label', k.name);
    p.onclick = () => geh(i);
    punkte.append(p);
  });
  schritte.append(zurueck, punkte, weiter);
  karte.append(titel, text, fuss, schritte);
  wurzel.append(flaeche, leiste, karte);
  document.body.append(wurzel);

  const ctx = flaeche.getContext('2d');
  let schritt = 0,
    von = 0, // gleitender Stand 0 … LETZTER
    stand = 0,
    start = 0,
    gewaehlt = null,
    bild = 0,
    masse = { w: 1, h: 1, dpr: 1, unten: 0, oben: 0 };

  function miss() {
    const dpr = Math.min(2, devicePixelRatio || 1),
      w = wurzel.clientWidth,
      h = wurzel.clientHeight,
      quer = w > 700 && w > h; // Karte steht dann links neben dem Bild
    const k = karte.getBoundingClientRect();
    masse = { w, h, dpr, oben: leiste.offsetHeight + 12, unten: quer ? 0 : h - k.top, links: quer ? k.right : 0 };
    flaeche.width = Math.round(w * dpr);
    flaeche.height = Math.round(h * dpr);
  }
  function takt(ms) {
    bild = requestAnimationFrame(takt);
    if (start) {
      const t = Math.min(1, (ms - start) / (DAUER * Math.max(1, Math.abs(schritt - von) ** 0.6)));
      const weich = t * t * (3 - 2 * t);
      stand = von + (schritt - von) * weich;
      if (t === 1) start = 0;
    } else if (RUHIG.matches && takt.fertig === zustand()) return;
    takt.fertig = zustand();
    zeichne(ctx, masse, stand, RUHIG.matches ? 0 : ms, gewaehlt);
  }
  const zustand = () => [stand, gewaehlt, masse.w, masse.h].join();

  function schreibe() {
    const k = KREISE[schritt],
      s = gewaehlt && STUFEN[rang(gewaehlt)];
    name.textContent = s ? s.name : k.name;
    he.textContent = s ? s.he : k.he;
    text.textContent = s ? s.regel : k.text;
    fuss.replaceChildren();
    const stellen = s ? [[s.stelle]] : k.stellen;
    stellen.forEach(([stelle, vermerk], i) => {
      const a = link(stelle);
      if (vermerk) a.title = vermerk;
      if (i) fuss.append(' · ');
      fuss.append(a);
    });
    if (!s && k.annahme) fuss.append(el('span', 'ort-annahme', 'Annahme: ' + k.annahme));
    [...punkte.children].forEach((p, i) => p.setAttribute('aria-current', i === schritt ? 'step' : 'false'));
    zurueck.disabled = schritt === 0;
    weiter.textContent = schritt === LETZTER ? 'Von vorn' : 'Weiter';
    flaeche.setAttribute('aria-label', `Grundriss: ${name.textContent}. ${text.textContent}`);
    miss();
  }
  function geh(i) {
    const ziel = Math.max(0, Math.min(LETZTER, i));
    gewaehlt = null;
    if (ziel !== schritt) {
      von = stand;
      schritt = ziel;
      start = RUHIG.matches ? 0 : performance.now();
      if (RUHIG.matches) stand = ziel;
    }
    schreibe();
  }
  zurueck.onclick = () => geh(schritt - 1);
  weiter.onclick = () => geh(schritt === LETZTER ? 0 : schritt + 1);

  let rad = 0;
  wurzel.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      if (start) return;
      rad += e.deltaY;
      if (Math.abs(rad) < 50) return;
      geh(schritt + Math.sign(rad));
      rad = 0;
    },
    { passive: false },
  );
  let druck = null;
  flaeche.addEventListener('pointerdown', (e) => (druck = [e.clientX, e.clientY]));
  flaeche.addEventListener('pointerup', (e) => {
    if (!druck) return;
    const dx = e.clientX - druck[0],
      dy = e.clientY - druck[1];
    druck = null;
    if (Math.hypot(dx, dy) > 45) return geh(schritt + ((Math.abs(dx) > Math.abs(dy) ? dx : dy) < 0 ? 1 : -1));
    // Tippen im Grundriss: Welche Stufe der Heiligkeit ist hier?
    if (KREISE[schritt].id !== 'mikdasch' && KREISE[schritt].id !== 'heichal') return;
    const id = stufe(...ellenAn(masse, stand, e.clientX, e.clientY));
    gewaehlt = id === gewaehlt || id === 'jerusalem' ? null : id;
    schreibe();
  });
  const taste = (e) => {
    if (e.target.closest?.('.ob-menue, dialog') || e.ctrlKey || e.metaKey || e.altKey) return;
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (d) geh(schritt + d);
    else if (e.key === 'Escape' && gewaehlt) geh(schritt);
  };
  addEventListener('keydown', taste);
  addEventListener('resize', miss);

  const menues = [
    erzeugeMenue({
      knopf: ansicht,
      titel: 'Ansicht',
      inhalt: () => liste().map(({ id, name }) => ({ text: name, aktiv: id === 'ort', wahl: () => wechsle(id) })),
    }),
    erzeugeMenue({ knopf: zahl, titel: 'Punkt, Kreis und Zahl', inhalt: (el) => fuelleRemes(el, link) }),
  ];
  schreibe();
  bild = requestAnimationFrame(takt);
  document.fonts?.ready.then(miss);
  return {
    entferne() {
      cancelAnimationFrame(bild);
      removeEventListener('keydown', taste);
      removeEventListener('resize', miss);
      for (const m of menues) m.entferne();
      wurzel.remove();
    },
  };
}

export const ort = {
  id: 'ort',
  name: 'Ort der Welt',
  start() {
    haus ||= baue();
  },
  stopp() {
    haus?.entferne();
    haus = null;
  },
};
