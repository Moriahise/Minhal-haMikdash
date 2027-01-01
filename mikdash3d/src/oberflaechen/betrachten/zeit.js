// Menü »Zeit«: Uhr, Regler, Stufen, Pause, nächster Dienst und »Jetzt in Jerusalem«.
import { ECHTZEIT, activeIndex, events, hh, sim } from '../../simulation/engine.js';
import { sunlight } from '../../simulation/tagesablauf.js';
import { ZEITSTUFEN, jetztInJerusalem, laeuft, mitlaufend, setzeLauf, setzeStufe } from '../../simulation/zeit.js';
import { erzeugeMenue, schliesseAlle } from '../menue.js';
import { tag } from './dienst.js';
import { menuefeld, neu, schreibe, setze, zeichen } from './hilfen.js';
import { dienstname, stelleUhr, zeigeNaechsten, zeigeSofort } from './szene.js';

/** Laufende Sekunden der Stufe Echtzeit */
export const sekunden = () => `:${String(Math.floor((sim.h * 3600 + 1e-4) % 60)).padStart(2, '0')}`;
export const stufe = () => ZEITSTUFEN.find((s) => s.speed === sim.speed);
/** Im Jahreslauf fliegen die Tage vorbei: Das Datum sagt dann mehr als die Uhrzeit. */
export const tageFliegen = () => sim.speed <= 10 && laeuft();

function eintrag(text, zusatz, wahl, klasse = '') {
  const k = neu('button', `ob-eintrag ${klasse}`.trim());
  k.append(neu('span', 'ob-eintrag-text', text), neu('span', 'ob-eintrag-zusatz', zusatz));
  k.onclick = wahl;
  return k;
}

const ZWEITER = { naechster: zeigeNaechsten, jetzt: () => (jetztInJerusalem(), zeigeSofort()) };
function baue(el, tu) {
  const uhr = neu('span', 'bt-grossuhr'),
    lage = neu('span', 'bt-zeitlage'),
    pause = neu('button', 'bt-rundknopf', zeichen('pause'), zeichen('weiter')),
    regler = neu('input', 'bt-regler bt-tagregler'),
    stufen = neu('div', 'bt-stufen'),
    weiter = eintrag('Zum nächsten Dienst', '', () => (schliesseAlle(), tu.naechster()), 'ob-handlung'),
    jetzt = eintrag('Jetzt in Jerusalem', '', () => (tu.jetzt(), zeige()), 'ob-handlung');
  Object.assign(regler, { type: 'range', min: 0, max: 1439 });
  regler.setAttribute('aria-label', 'Uhrzeit');
  regler.oninput = () => (stelleUhr(regler.value), zeige());
  regler.onchange = () => stelleUhr(regler.value, true);
  pause.onclick = () => (setzeLauf(!laeuft()), zeige());

  stufen.setAttribute('role', 'radiogroup');
  stufen.setAttribute('aria-label', 'Wie schnell die Zeit läuft');
  const knoepfe = ZEITSTUFEN.map((s) =>
    eintrag(s.name, s.zusatz, () => {
      setzeStufe(s.speed);
      if (!laeuft()) setzeLauf(true); // Wer ein Tempo wählt, will die Zeit laufen sehen.
      zeige();
    }),
  );
  for (const k of knoepfe) k.setAttribute('role', 'radio');
  stufen.append(...knoepfe);
  stufen.onkeydown = (e) => {
    const weg = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!weg) return;
    e.preventDefault();
    const n = knoepfe.length,
      k = knoepfe[(knoepfe.indexOf(document.activeElement) + weg + n) % n];
    k.focus();
    k.click();
  };
  const stunden = neu('div', 'bt-stunden', ...['0', '6', '12', '18', '24'].map((t) => neu('span', '', t)));
  stunden.setAttribute('aria-hidden', 'true');
  el.append(
    neu('div', 'bt-zeitkopf', neu('div', '', uhr, lage), pause),
    neu('div', 'bt-reglerfeld', regler, stunden),
    stufen,
    neu('div', 'bt-taten', weiter, jetzt),
  );

  function zeige() {
    const sonne = sunlight(sim.iso),
      minute = Math.floor(sim.h * 60),
      an = laeuft(),
      mit = mitlaufend(),
      n = events[activeIndex() + 1],
      anteil = (h) => `${((h / 24) * 100).toFixed(1)}%`;
    schreibe(uhr, hh(sim.h) + (sim.speed === ECHTZEIT ? sekunden() : ''));
    schreibe(
      lage,
      `${tag(sim.iso)} · ${sim.h < sonne.rise ? 'vor Sonnenaufgang' : sim.h < sonne.set ? 'Tag' : 'nach Sonnenuntergang'}`,
    );
    if (Number(regler.value) !== minute) regler.value = minute;
    setze(regler, 'aria-valuetext', hh(sim.h));
    setze(regler, 'style', `--auf:${anteil(sonne.rise)};--unter:${anteil(sonne.set)}`);
    setze(pause, 'aria-label', an ? 'Zeit anhalten' : 'Zeit weiterlaufen lassen');
    setze(pause, 'title', an ? 'Anhalten' : 'Weiter');
    setze(pause, 'data-laeuft', an);
    knoepfe.forEach((k, i) => {
      const aktiv = ZEITSTUFEN[i].speed === sim.speed;
      setze(k, 'aria-checked', aktiv);
      setze(k, 'tabindex', aktiv ? 0 : -1);
    });
    schreibe(weiter.children[1], n ? `${hh(n.h)} · ${dienstname(n)}` : 'morgen');
    schreibe(jetzt.children[1], mit ? 'läuft mit' : '');
    setze(jetzt, 'data-an', mit || null);
  }
  zeige();
  return zeige;
}
export function zeitmenue(knopf, tu = ZWEITER) {
  const m = erzeugeMenue({ knopf, titel: 'Zeit', inhalt: (el) => baue(el, tu) });
  menuefeld(knopf).classList.add('bt-zeitfeld');
  return m;
}
