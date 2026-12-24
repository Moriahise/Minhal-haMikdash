// Die Erklärkarte (../erklaerung.js) unten links: hier bekommt sie ihren Platz und lässt sich zuklappen.
import { erzeugeKarte } from '../erklaerung.js';
import { schliesseAlle } from '../menue.js';
import { menuefeld, neu, setze, zeichen } from './hilfen.js';

const SPEICHER = 'minhal_3d_karte';
const gemerkt = () => {
  try {
    return localStorage.getItem(SPEICHER) === 'zu';
  } catch {
    return false; // Speicher gesperrt: Karte offen
  }
};

export function baueKarte(eltern) {
  const karte = erzeugeKarte(),
    klappe = neu('button', 'bt-klappe', zeichen('zu')),
    huelle = neu('div', 'bt-karte ob-farben', karte.el, klappe);
  eltern.append(huelle);
  // »Mehr« öffnet am PC über der Karte statt auf ihr; das Feld muss dafür ihre Höhe kennen.
  const feld = menuefeld(karte.el.querySelector('.ob-karte-mehr'));
  feld.classList.add('bt-erklaerungsfeld');
  const waechter = new ResizeObserver(() => setze(feld.parentElement, 'style', `--bt-karte:${huelle.offsetHeight}px`));
  waechter.observe(huelle);

  let zu;
  const stelle = (soll) => {
    if (soll === zu) return;
    zu = soll;
    if (zu) schliesseAlle();
    huelle.classList.toggle('bt-zu', zu);
    setze(klappe, 'aria-expanded', !zu);
    setze(klappe, 'aria-label', zu ? 'Erklärung aufklappen' : 'Erklärung zuklappen');
  };
  stelle(gemerkt());
  klappe.onclick = () => {
    stelle(!zu);
    try {
      localStorage.setItem(SPEICHER, zu ? 'zu' : 'offen');
    } catch {
      // ohne Speicher gilt es nur für diese Sitzung
    }
  };
  return {
    /** Etwas im Bild wurde angetippt: Die Antwort steht in der Karte, also muss sie offen sein. */
    oeffne: () => stelle(false),
    entferne() {
      waechter.disconnect();
      karte.entferne();
      huelle.remove();
    },
  };
}
