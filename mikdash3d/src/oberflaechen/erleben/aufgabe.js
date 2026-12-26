// Der Aufgabenkasten einer Rolle: ein Satz, ein Spruch auf Hebräisch und Deutsch, die Quelle und der eine Knopf, der
// weiterführt. Was darin steht, sagen die Rollen (wache.js, pilger.js).
import { neu, schreibe, setze } from '../betrachten/hilfen.js';
import { erzeugeSchleier } from './folgen.js';

/**
 * @param o.eltern Hülle der Ansicht
 * @param o.tue (kommando) => void: Der Knopf wurde gedrückt, mit Finger, Maus, Leertaste oder Eingabe
 */
export function erzeugeAufgabe({ eltern, tue }) {
  const text = neu('span', 'er-was'),
    he = neu('span', 'er-spruch'),
    de = neu('span', 'er-deutsch'),
    quelle = neu('small', 'er-quelle'),
    frist = neu('i', 'er-frist'),
    kasten = neu('div', 'er-kasten', text, he, de, quelle, frist),
    tat = neu('button', 'er-tat'),
    feld = neu('div', 'er-aufgabe', kasten, tat);
  he.lang = 'he';
  he.dir = 'rtl';
  kasten.setAttribute('role', 'status');
  frist.setAttribute('aria-hidden', 'true');
  eltern.append(feld);
  eltern.classList.add('er-rolle');
  const schleier = erzeugeSchleier(eltern);
  let kommando = null,
    gewechselt = 0; // wann der Knopf zuletzt etwas anderes wurde

  function druecke() {
    // Wer im selben Augenblick tippt, in dem der Knopf wechselt, meinte den alten.
    if (!kommando || performance.now() - gewechselt < 250) return;
    tue(kommando);
  }
  tat.onclick = druecke;
  const taste = (e) => {
    if (e.code !== 'Enter' && e.code !== 'Space') return;
    if (
      e.repeat ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.target.closest?.('button, a, input, select, dialog, .ob-menue')
    )
      return;
    e.preventDefault();
    druecke();
  };
  window.addEventListener('keydown', taste, true);

  return {
    schleier,
    /** Der Knopf ruht, bis zeige() das nächste Mal kommt, etwa während das Bild dunkel ist */
    ruhe() {
      kommando = null;
      setze(tat, 'disabled', '');
    },
    /**
     * @param o.lage Kennung der Lage, für Gestaltung und Prüfungen
     * @param o.knopf Kommando oder null; aufschrift = was darauf steht; leise = man darf, muss aber nicht
     * @param o.frist Anteil der Zeit, die noch bleibt, oder null
     */
    zeige(o) {
      schreibe(text, o.text);
      schreibe(he, o.he ?? '');
      schreibe(de, o.de ? `»${o.de}«` : '');
      schreibe(quelle, o.quelle);
      he.hidden = !o.he;
      de.hidden = !o.de;
      frist.hidden = o.frist == null;
      if (o.frist != null) frist.style.transform = `scaleX(${o.frist.toFixed(3)})`;
      if (o.knopf !== kommando) {
        kommando = o.knopf;
        gewechselt = performance.now();
      }
      tat.hidden = !o.knopf;
      setze(tat, 'disabled', null);
      if (o.knopf) schreibe(tat, o.aufschrift);
      tat.classList.toggle('er-leise', !!o.leise);
      setze(feld, 'data-lage', o.lage);
      setze(eltern, 'style', `--bt-karte:${feld.offsetHeight}px`);
    },
    entferne() {
      window.removeEventListener('keydown', taste, true);
      schleier.entferne();
      feld.remove();
      eltern.classList.remove('er-rolle');
      setze(eltern, 'style', null);
    },
  };
}
