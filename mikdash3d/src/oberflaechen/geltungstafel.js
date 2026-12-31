// Damals · Heute · Künftig zum Lesen: der Schalter mit den drei Zeiten und die Geltungsblätter (src/geltung/) als Text.
// Gebraucht von der Erklärkarte (erklaerung.js) und der Leseseite (dienstblaetter.js). Alles über textContent.
import { ZEITEN, lagetext } from '../daten/geltung.js';
import { zerlege } from '../daten/quellenangabe.js';
import { neu, setze } from './betrachten/hilfen.js';
import './geltungstafel.css';

const he = (text) => {
  const p = neu('p', 'ge-he', text);
  p.lang = 'he';
  p.dir = 'rtl';
  return p;
};
const verweis = (text, adresse) => {
  const a = neu('a', '', text);
  a.href = adresse;
  a.target = '_blank';
  a.rel = 'noopener';
  return a;
};
function stellen(angabe) {
  const p = neu('p', 'ge-quelle');
  zerlege(angabe).forEach((q, i) => p.append(i ? '; ' : '', q.adresse ? verweis(q.text, q.adresse) : q.text));
  return p;
}
const datum = (tag) =>
  new Date(`${tag}T12:00:00Z`).toLocaleDateString('de-DE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

/** Drei Knöpfe nebeneinander; gewaehlt(zeit) meldet den Druck, zeige(zeit) stellt sie */
export function erzeugeZeitwahl(gewaehlt) {
  const el = neu('div', 'ge-wahl'),
    knoepfe = Object.entries(ZEITEN).map(([zeit, name]) => {
      const k = neu('button', '', name);
      k.onclick = () => gewaehlt(zeit);
      el.append(k);
      return [zeit, k];
    });
  el.setAttribute('role', 'group');
  el.setAttribute('aria-label', 'Zeit der Erklärung');
  return { el, zeige: (zeit) => knoepfe.forEach(([z, k]) => setze(k, 'aria-pressed', z === zeit)) };
}

/** Eine Zeit eines Blattes: Lage, Punkte mit Stellen und Meinungen, beim Heute dazu die Handhabung mit Tag */
export function zeichneZeit(b, zeit) {
  const z = b[zeit],
    ul = neu('ul', 'ge-punkte'),
    erg = [neu('p', 'ge-kurz', neu('b', 'ge-lage', lagetext(zeit, z.lage)), ' ', z.kurz), ul];
  for (const p of z.punkte) {
    const li = neu('li', '', neu('p', '', p.text));
    if (p.he) li.append(he(p.he));
    if (p.quelle) li.append(stellen(p.quelle));
    if (p.annahme) li.append(neu('p', 'ge-annahme', neu('b', '', 'Annahme'), ` ${p.annahme}`));
    if (p.meinungen) {
      const l = neu('ul', 'ge-meinungen');
      for (const m of p.meinungen)
        l.append(neu('li', '', neu('p', '', neu('b', '', `${m.wer}:`), ` ${m.sagt}`), stellen(m.quelle)));
      li.append(l);
    }
    ul.append(li);
  }
  if (zeit !== 'heute') return erg;
  if (z.praxis) {
    const l = neu('ul', 'ge-punkte');
    for (const p of z.praxis)
      l.append(
        neu(
          'li',
          '',
          neu('p', '', p.text),
          neu('p', 'ge-quelle', verweis(p.seite, p.adresse), p.vom ? `, ${datum(p.vom)}` : ''),
        ),
      );
    erg.push(neu('section', 'ge-praxis', neu('h4', '', 'So wird es gehandhabt'), l));
  }
  erg.push(
    neu('p', 'ge-stand', `Nachgesehen am ${datum(z.stand)}. Zum Lernen gedacht; über die Ausführung entscheiden die Lehrer der Halacha.`), // prettier-ignore
  );
  return erg;
}

/** Das ganze Blatt für die Leseseite */
export function zeichneGeltung(b) {
  const h = neu('p', 'db-titel-he', b.he);
  h.lang = 'he';
  h.dir = 'rtl';
  return neu(
    'article',
    'db-blatt ge-blatt',
    neu('h2', '', b.name),
    h,
    neu('p', 'db-kurz', b.bild),
    ...Object.entries(ZEITEN).map(([zeit, name]) =>
      neu('section', 'db-teil', neu('h3', '', name), ...zeichneZeit(b, zeit)),
    ),
  );
}

/** Die drei Zeiten in je einem Satz, darunter der Weg zum ganzen Blatt; für das Ende eines Dienstblatts */
export function zeichneUebersicht(b, lies) {
  const dl = neu('dl', 'ge-uebersicht'),
    k = neu('button', 'ge-lies', `Geltungsblatt: ${b.name}`);
  for (const [zeit, name] of Object.entries(ZEITEN))
    dl.append(neu('dt', '', name), neu('dd', '', neu('b', 'ge-lage', lagetext(zeit, b[zeit].lage)), ' ', b[zeit].kurz));
  k.onclick = () => lies(b.id);
  return [dl, k];
}
