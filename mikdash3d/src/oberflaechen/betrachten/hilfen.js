// Kleine Helfer der Ansicht »Betrachten«: Elemente bauen, nur Geändertes schreiben, Menüs mit Unterseiten.
import { erzeugeMenue } from '../menue.js';

/** Element mit Klasse und Inhalt (Text oder Elemente) */
export function neu(art, klasse = '', ...inhalt) {
  const e = document.createElement(art);
  if (klasse) e.className = klasse;
  if (art === 'button') e.type = 'button';
  e.append(...inhalt);
  return e;
}
export function schreibe(e, text) {
  if (e.textContent !== text) e.textContent = text;
}
export function setze(e, name, wert) {
  if (wert == null) {
    if (e.hasAttribute(name)) e.removeAttribute(name);
  } else if (e.getAttribute(name) !== String(wert)) e.setAttribute(name, wert);
}
const PFADE = {
  menue: 'M4 7h16M4 12h16M4 17h16',
  note: 'M9 17.5V5.5l10-2v12M9 17.5a2.5 2.5 0 1 1-2.5-2.5H9M19 15.5a2.5 2.5 0 1 1-2.5-2.5H19',
  pause: 'M8.5 6v12M15.5 6v12',
  weiter: 'M8 5.5v13l10.5-6.5z',
  zu: 'M6 9.5l6 6 6-6',
  zurueck: 'M14.5 5.5L8 12l6.5 6.5',
  kreuz: 'M6.5 6.5l11 11M17.5 6.5l-11 11',
};
/** Gezeichnete Zeichen statt Schriftzeichen: Die fehlen je nach Gerät oder sehen überall anders aus. */
export function zeichen(name) {
  const NS = 'http://www.w3.org/2000/svg',
    s = document.createElementNS(NS, 'svg'),
    p = document.createElementNS(NS, 'path');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('class', `bt-zeichen bt-z-${name}`);
  s.setAttribute('aria-hidden', 'true');
  p.setAttribute('d', PFADE[name]);
  s.append(p);
  return s;
}
/** Das Feld eines Menüs, um ihm eine eigene Klasse zu geben */
export const menuefeld = (knopf) => document.getElementById(knopf.getAttribute('aria-controls'));
/**
 * Auswahlmenü mit Unterseiten: seiten = { haupt: { titel(), inhalt(gehe) }, … }. Es öffnet immer auf »haupt«;
 * gehe(name) blättert, ohne das Menü zu schließen. Unterseiten beginnen von selbst mit »Zurück«.
 */
export function seitenmenue({ knopf, seiten, klasse = '' }) {
  let seite = 'haupt';
  const stelle = (name) => {
    seite = name;
    feld.dataset.seite = name;
  };
  const anfang = () => {
    if (!menue.offen) stelle('haupt');
  };
  const gehe = (name) => {
    stelle(name);
    menue.aktualisiere();
    const liste = feld.querySelector('.ob-menue-inhalt'),
      wahl = [...liste.querySelectorAll('.ob-eintrag')],
      aktiv = wahl.find((k) => k.matches('[role="menuitemradio"][aria-checked="true"]'));
    liste.scrollTop = aktiv && name !== 'haupt' ? aktiv.offsetTop - liste.clientHeight / 2 : 0;
    (aktiv ?? wahl[0])?.focus({ preventScroll: true });
  };
  // Vor dem Menü angemeldet, damit es beim Öffnen schon die richtige Seite zeichnet.
  knopf.addEventListener('click', anfang);
  knopf.addEventListener('keydown', anfang);
  const menue = erzeugeMenue({
    knopf,
    titel: () => seiten[seite].titel(),
    inhalt: () => [
      ...(seite === 'haupt'
        ? []
        : [
            {
              text: '‹ Zurück',
              gruppe: '',
              bleibtOffen: true,
              handlung: true,
              wahl: () => gehe(seiten[seite].zurueck ?? 'haupt'),
            },
          ]),
      ...seiten[seite].inhalt(gehe),
    ],
  });
  const feld = menuefeld(knopf);
  if (klasse) feld.classList.add(klasse);
  stelle('haupt');
  const { entferne } = menue;
  menue.entferne = () => {
    knopf.removeEventListener('click', anfang);
    knopf.removeEventListener('keydown', anfang);
    entferne();
  };
  return menue;
}
/** Eintrag, der auf eine Unterseite führt */
export const unterseite = (text, zusatz, gehe, name, gruppe) => ({
  text,
  zusatz: zusatz ? `${zusatz} ›` : '›',
  gruppe,
  bleibtOffen: true,
  wahl: () => gehe(name),
});

/** Einträge aus einem vorhandenen Auswahlfeld; die Wahl geht an das Feld selbst. */
export const auswahl = (id, gruppe = null) =>
  [...document.getElementById(id).options].map((o) => ({
    text: o.textContent[0].toUpperCase() + o.textContent.slice(1),
    gruppe,
    aktiv: o.selected,
    wahl: () => waehle(id, o.value),
  }));
export function waehle(id, wert) {
  const feld = document.getElementById(id);
  feld.value = wert;
  feld.dispatchEvent(new Event('change'));
}
export const klicke = (id) => document.getElementById(id).click();
/** Schalter, der einen vorhandenen Knopf oder ein Häkchen bedient */
export const schalter = (text, an, id, gruppe = null) => ({
  text,
  gruppe,
  aktiv: !!an,
  bleibtOffen: true,
  wahl: () => klicke(id),
});
/**
 * Leiht bestehende Teile der Seite als Ganzes aus. Sie behalten Kennung und Verhalten; die zurückgegebene Funktion setzt
 * jedes an genau die Stelle zurück, von der es kam.
 */
export function leihe(ziel, teile) {
  const plaetze = teile.map((t) => {
    const platz = document.createComment('');
    t.replaceWith(platz);
    return [platz, t];
  });
  ziel.append(...teile);
  return () => {
    for (const [platz, t] of plaetze.splice(0)) platz.replaceWith(t);
  };
}
