// Verwaltung: Tag, Vorräte, Jahr, Chronik und Sicherung der klassischen Seite in einer Tafel mit Reitern.
import { calendar, report } from '../../simulation/engine.js';
import { leihe, neu, setze } from '../betrachten/hilfen.js';
import { oeffneTafel } from './tafel.js';

const $ = (id) => document.getElementById(id);
const abschnitt = (id) => $(id).closest('section');
const SEITEN = [
  {
    id: 'tag',
    name: 'Heute',
    teile: () => [
      ...['hebdate', 'civil', 'fest'].map($),
      ...['mishmar', 'shir'].map((id) => $(id).parentElement),
      $('departments'),
    ],
  },
  { id: 'vorraete', name: 'Vorräte', teile: () => [$('demand'), $('resources')] },
  { id: 'jahr', name: 'Jahr', teile: () => [document.querySelector('.yearpanel')] },
  { id: 'chronik', name: 'Chronik', teile: () => [document.querySelector('.logsection')] },
  { id: 'sicherung', name: 'Sicherung', teile: () => [abschnitt('loop'), $('reset'), $('archivlink')] },
];

export function verwaltung(knopf, anfang) {
  oeffneTafel({
    titel: 'Verwaltung',
    knopf,
    klasse: 'bt-verwaltung',
    baue(el) {
      const leiste = neu('div', 'bt-reiter'),
        feld = neu('div', 'bt-reiterfeld');
      let hole = null;
      leiste.setAttribute('role', 'tablist');
      feld.setAttribute('role', 'tabpanel');
      feld.id = 'bt-reiterfeld';
      const knoepfe = SEITEN.map((s) => {
        const k = neu('button', '', s.name);
        k.id = `bt-reiter-${s.id}`;
        k.setAttribute('role', 'tab');
        k.setAttribute('aria-controls', feld.id);
        k.onclick = () => zeige(s);
        return k;
      });
      function zeige(seite) {
        hole?.();
        feld.replaceChildren();
        feld.dataset.seite = seite.id;
        hole = leihe(feld, seite.teile());
        SEITEN.forEach((s, i) => {
          setze(knoepfe[i], 'aria-selected', s === seite);
          knoepfe[i].tabIndex = s === seite ? 0 : -1;
        });
        setze(feld, 'aria-labelledby', `bt-reiter-${seite.id}`);
        el.scrollTop = 0;
      }
      leiste.onkeydown = (e) => {
        const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!d) return;
        e.preventDefault();
        const i = (knoepfe.indexOf(document.activeElement) + d + SEITEN.length) % SEITEN.length;
        zeige(SEITEN[i]);
        knoepfe[i].focus();
      };
      leiste.append(...knoepfe);
      el.append(leiste, feld);
      zeige(SEITEN.find((s) => s.id === anfang) ?? SEITEN[0]);
      return () => hole?.();
    },
  });
}
/** Einträge für das Menü ☰ */
export const verwaltungsliste = (knopf) => {
  const gruppe = 'Verwaltung',
    seite = (text, unterzeile, id) => ({ text, unterzeile, gruppe, wahl: () => verwaltung(knopf, id) });
  return [
    seite('Heute', 'Mischmar, Psalm', 'tag'),
    seite('Vorräte', 'Bedarf und Bestand', 'vorraete'),
    { text: 'Kalender', unterzeile: 'Jeder Tag des Jahres', gruppe, wahl: () => calendar() },
    seite('Jahr', 'Monate und Stand', 'jahr'),
    { text: 'Jahresbilanz', unterzeile: 'Verbrauch im Jahr', gruppe, wahl: report },
    seite('Chronik', 'Die letzten Dienste', 'chronik'),
    seite('Sicherung', 'Speichern und laden', 'sicherung'),
    { text: 'Neues Jahr …', unterzeile: 'Von vorn beginnen', gruppe, wahl: () => $('reset').click() },
  ];
};
