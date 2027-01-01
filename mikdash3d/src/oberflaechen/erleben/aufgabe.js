// Der Aufgabenkasten einer Rolle: ein Satz, ein Spruch auf Hebräisch und Deutsch, die Quelle und der Knopf, der
// weiterführt; wo man wirklich wählen kann, stehen zwei. Was darin steht, sagen die Rollen (wache.js, pilger.js, kohen.js).
import { neu, schreibe, setze, zeichen } from '../betrachten/hilfen.js';
import { erzeugeSchleier } from './folgen.js';

let eingeklappt = false; // gilt bis zum Neuladen, auch für die nächste Rolle
/**
 * @param o.eltern Hülle der Ansicht
 * @param o.kopf Element über dem Satz, etwa der Stand des Fahrplans; darf angetippt werden
 * @param o.tue (kommando) => void: Der Knopf wurde gedrückt, mit Finger, Maus, Leertaste oder Eingabe
 */
export function erzeugeAufgabe({ eltern, tue, kopf = null }) {
  const text = neu('span', 'er-was'),
    he = neu('span', 'er-spruch'),
    de = neu('span', 'er-deutsch'),
    quelle = neu('small', 'er-quelle'),
    frist = neu('i', 'er-frist'),
    klappe = neu('button', 'er-klappe', zeichen('zu')),
    kasten = neu('div', 'er-kasten', ...(kopf ? [kopf] : []), text, he, de, quelle, frist, klappe),
    tat = neu('button', 'er-tat'),
    zweite = neu('button', 'er-tat er-zweite'),
    taten = neu('div', 'er-taten', tat, zweite),
    feld = neu('div', 'er-aufgabe', kasten, taten);
  he.lang = 'he';
  he.dir = 'rtl';
  kasten.setAttribute('role', 'status');
  // Wer mehr vom Bild sehen will, klappt den Kasten ein: Dann bleiben eine Zeile und die Knöpfe.
  const klappeUm = (zu) => {
    feld.classList.toggle('er-eingeklappt', zu);
    setze(klappe, 'aria-expanded', !zu);
    setze(klappe, 'aria-label', zu ? 'Text aufklappen' : 'Text einklappen');
    setze(eltern, 'style', `--bt-karte:${feld.offsetHeight}px`);
  };
  frist.setAttribute('aria-hidden', 'true');
  eltern.append(feld);
  klappeUm(eingeklappt);
  klappe.onclick = () => klappeUm((eingeklappt = !eingeklappt));
  eltern.classList.add('er-rolle');
  const schleier = erzeugeSchleier(eltern);
  let kommando = null,
    zweites = null,
    gewechselt = 0, // wann der Knopf zuletzt etwas anderes wurde
    ruhtBis = 0; // so lange ist das Bild dunkel, und kein Druck zählt
  const ruht = () => performance.now() < ruhtBis;

  function druecke(was) {
    // Wer im selben Augenblick tippt, in dem der Knopf wechselt, meinte den alten.
    if (!was || ruht() || performance.now() - gewechselt < 250) return;
    tue(was);
  }
  tat.onclick = () => druecke(kommando);
  zweite.onclick = () => druecke(zweites);
  zweite.hidden = true;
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
    druecke(kommando);
  };
  window.addEventListener('keydown', taste, true);

  return {
    schleier,
    /**
     * Dunkel, dann tu(), dann wieder hell. Solange ruht der Knopf, auch wenn zeige() dazwischenkommt: Sonst finge mit
     * jedem ungeduldigen Druck das Abdunkeln von vorn an. Bricht etwas anderes den Schleier ab, endet die Ruhe von selbst.
     */
    blende(tu, sekunden = 0.45) {
      ruhtBis = performance.now() + sekunden * 1000 + 400;
      setze(tat, 'disabled', '');
      setze(zweite, 'disabled', '');
      schleier.blende(() => {
        ruhtBis = 0;
        tu();
      }, sekunden);
    },
    /**
     * @param o.lage Kennung der Lage, für Gestaltung und Prüfungen
     * @param o.knopf Kommando oder null; aufschrift = was darauf steht; leise = man darf, muss aber nicht
     * @param o.zweiter zweites Kommando, wenn man wählen kann, mit zweiteAufschrift und zweiterLeise; Tasten gelten dem ersten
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
      if (o.knopf !== kommando || (o.zweiter ?? null) !== zweites) {
        kommando = o.knopf;
        zweites = o.zweiter ?? null;
        gewechselt = performance.now();
      }
      tat.hidden = !o.knopf;
      setze(tat, 'disabled', ruht() ? '' : null);
      if (o.knopf) schreibe(tat, o.aufschrift);
      tat.classList.toggle('er-leise', !!o.leise);
      zweite.hidden = !zweites;
      setze(zweite, 'disabled', ruht() ? '' : null);
      if (zweites) schreibe(zweite, o.zweiteAufschrift);
      zweite.classList.toggle('er-leise', !!o.zweiterLeise);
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
