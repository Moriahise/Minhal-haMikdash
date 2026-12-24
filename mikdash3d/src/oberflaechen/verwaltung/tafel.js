// Ruhige Tafel für alles, was mehr Platz braucht als ein Menü: am PC rechts neben dem Bild, am Telefon über den ganzen
// Schirm. Es gibt immer nur eine.
//
//   oeffneTafel({ titel, knopf, baue(el), klasse?, schliesstBei? })
//
// knopf         bekommt nach dem Schließen den Fokus zurück.
// baue          füllt el; was es zurückgibt, wird beim Schließen gerufen und bringt geliehene Teile an ihren Platz.
// schliesstBei  Selektor: Ein Klick darauf in der Tafel wählt etwas im Bild und schließt sie.
import './tafel.css';
import { neu, zeichen } from '../betrachten/hilfen.js';
import { schliesseAlle } from '../menue.js';

let offen = null;
let zaehler = 0;

export function oeffneTafel({ titel, knopf, baue, klasse = '', schliesstBei = '' }) {
  schliesseAlle();
  schliesseTafel({ fokus: false });
  const kopf = neu('h2', 'bt-tafel-titel', titel),
    zu = neu('button', 'bt-tafel-zu', zeichen('kreuz')),
    inhalt = neu('div', 'bt-tafel-inhalt bt-form'),
    el = neu('section', `bt-tafel ob-farben ${klasse}`.trim(), neu('header', 'bt-tafel-kopf', kopf, zu), inhalt);
  kopf.id = `bt-tafel-${++zaehler}`;
  kopf.tabIndex = -1;
  zu.setAttribute('aria-label', 'Schließen');
  zu.onclick = () => schliesseTafel();
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-labelledby', kopf.id);
  // Tasten in der Tafel steuern nicht zugleich das Bild.
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !e.defaultPrevented) schliesseTafel();
    e.stopPropagation();
  });
  // Erst nach den Klickfunktionen des Bestands, denn die hängen am Dokument und brauchen das Element noch hier.
  let gewaehlt = false; // vorher festgestellt: Der Bestand baut Listen beim Klick neu, dann ist das Ziel schon fort
  inhalt.addEventListener('click', (e) => (gewaehlt = !!schliesstBei && !!e.target.closest(schliesstBei)), true);
  const nachKlick = (e) => {
    if (gewaehlt) schliesseTafel();
    else if (e.target.closest?.('.bt .ob-knopf, .bt-fuss .ob-knopf')) schliesseTafel({ fokus: false });
  };
  window.addEventListener('click', nachKlick);
  document.body.append(el);
  offen = { el, knopf, nachKlick, hole: baue(inhalt) };
  kopf.focus({ preventScroll: true });
}
export function schliesseTafel({ fokus = true } = {}) {
  if (!offen) return;
  const { el, knopf, nachKlick, hole } = offen,
    hatte = el.contains(document.activeElement);
  offen = null;
  window.removeEventListener('click', nachKlick);
  hole?.();
  el.remove();
  if (fokus && (hatte || document.activeElement === document.body)) knopf?.focus({ preventScroll: true });
}
export const tafelOffen = () => !!offen;
