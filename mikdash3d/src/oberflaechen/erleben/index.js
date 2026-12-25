// Ansicht »Erleben«: zu Fuß durch das Mikdasch, aus Augenhöhe. Leiste, Menüs und Karte kommen von »Betrachten«; eigen
// sind das Gehen (gehen.js), das Ortsmenü und die Tafel, die beim Betreten einer Stufe der Heiligkeit erscheint.
import './erleben.css';
import { country } from '../../data/orte.js';
import { mikdash, waehleBlick, zeigeMikdashOrt } from '../../mikdash/ansicht.js';
import { STUFEN, imMoked, stufe } from '../../mikdash/kedusha.js';
import { events, modal, toast } from '../../simulation/engine.js';
import { roomView } from '../../ui/raumpanel.js';
import { erzeugeAnsicht } from '../betrachten/index.js';
import { neu, schreibe, seitenmenue } from '../betrachten/hilfen.js';
import { dienstname, gezeigt, inDenMikdash } from '../betrachten/szene.js';
import { wechsle } from '../rahmen.js';
import { erzeugeGang } from './gehen.js';
import { ORTE_ZU_FUSS, platzZum } from './orte.js';

const WIPPEN = 'minhal_3d_wippen';
const RUHIG = matchMedia('(prefers-reduced-motion: reduce)');
const GROB = matchMedia('(pointer: coarse)');
const STUFE = new Map(STUFEN.map((s) => [s.id, s]));
STUFE.set('moked-profan', {
  name: 'Beit HaMoked',
  he: 'בֵּית הַמּוֹקֵד',
  regel: 'Nördlich der Mosaiksteine ist der Raum profan: Hier schlafen die Ältesten des Beit Aw auf den Steinstufen.',
  stelle: 'Middot 1:6–8; Tamid 1:1',
});
STUFE.set('moked-heilig', {
  name: 'Beit HaMoked · im Heiligen',
  he: 'בֵּית הַמּוֹקֵד',
  regel:
    'Mosaiksteine trennen Heiliges und Profanes (nach Bartenura: Balkenköpfe). Südlich davon gilt die Heiligkeit der Asara.',
  stelle: 'Middot 1:6',
});
/** Stufe der Heiligkeit; im Beit HaMoked genauer, weil die Grenze durch den Raum läuft */
const wo = (x, y) => (imMoked(x, y) ? `moked-${imMoked(x, y)}` : stufe(x, y));

let gang = null,
  huelle = null,
  letzte = null, // Stufe, auf der man zuletzt stand
  zuletzt = null, // wo man die Ansicht verlassen hat
  gefragt = null, // wo man stand, als man ein Ortsschild antippte
  uhr = 0;

const wippt = () => {
  try {
    const g = localStorage.getItem(WIPPEN);
    return g ? g === 'an' : !RUHIG.matches;
  } catch {
    return !RUHIG.matches;
  }
};
function setzeWippen(an) {
  gang.wippen = an;
  try {
    localStorage.setItem(WIPPEN, an ? 'an' : 'aus');
  } catch {
    // ohne Speicher gilt es nur für diese Sitzung
  }
}

/** Nachts ist der Heichal geschlossen; wer dorthin will, steht vor dem Ulam. */
const offenerPlatz = (ort) =>
  !mikdash.torOffen && stufe(...ort) === 'heichal' ? ORTE_ZU_FUSS.find((o) => o.id === 'ulam').ort : ort;
const ortsmenue = (knopf) =>
  seitenmenue({
    knopf,
    klasse: 'bt-ortsfeld',
    seiten: {
      haupt: {
        titel: () => 'Zu Fuß',
        inhalt: () => [
          {
            text: 'Zum Dienst',
            unterzeile: dienstname(gezeigt()),
            gruppe: 'Jetzt',
            handlung: true,
            wahl: () => gang?.stelle(offenerPlatz(platzZum(gezeigt() ?? events[0]))),
          },
          ...ORTE_ZU_FUSS.map((o) => ({
            text: o.name,
            unterzeile: offenerPlatz(o.ort) === o.ort ? o.zusatz : 'nachts geschlossen',
            gesperrt: offenerPlatz(o.ort) !== o.ort,
            gruppe: o.gruppe,
            handlung: true,
            wahl: () => gang?.stelle(o.ort),
          })),
          {
            text: 'Kopf wippt beim Gehen',
            gruppe: 'Einstellung',
            aktiv: gang?.wippen,
            bleibtOffen: true,
            wahl: () => setzeWippen(!gang.wippen),
          },
          { text: 'Von außen betrachten', gruppe: 'Einstellung', handlung: true, wahl: () => wechsle('betrachten') },
        ],
      },
    },
  });

/** Beim Übertreten einer Grenze: Name der Stufe, wer sie nicht überschreitet, Quelle */
function zeigeStufe(id) {
  const s = STUFE.get(id);
  if (!s || !huelle) return;
  schreibe(huelle.name, s.name);
  schreibe(huelle.he, s.he);
  schreibe(huelle.regel, s.regel);
  schreibe(huelle.quelle, s.stelle);
  huelle.tafel.classList.add('er-da');
  clearTimeout(uhr);
  uhr = setTimeout(() => huelle?.tafel.classList.remove('er-da'), 7000);
}

function beginne(eltern) {
  inDenMikdash();
  const griff = neu('div', 'er-griff'),
    feld = neu('div', 'er-daumen', neu('i')),
    [name, he, regel, quelle] = ['b', 'span', 'span', 'small'].map((art, i) =>
      neu(art, ['er-name', 'er-he', 'er-regel', 'er-quelle'][i]),
    ),
    tafel = neu('div', 'er-tafel', name, he, regel, quelle);
  he.lang = 'he';
  he.dir = 'rtl';
  tafel.setAttribute('role', 'status');
  griff.setAttribute('aria-hidden', 'true');
  document.body.prepend(griff);
  eltern.append(feld, tafel);
  huelle = { griff, feld, tafel, name, he, regel, quelle };
  gang = erzeugeGang(griff, {
    start: offenerPlatz(zuletzt ?? ORTE_ZU_FUSS[0].ort),
    wippen: wippt(),
    hinaus: () => toast('Das Tor des Heichal wird geschlossen. Du stehst jetzt im Ulam.'),
    schild(ort) {
      zeigeMikdashOrt(ort);
      gefragt = gang.ort;
    },
    daumen(stand) {
      feld.classList.toggle('er-an', !!stand);
      feld.style.left = stand ? `${stand.x}px` : '';
      feld.style.top = stand ? `${stand.y}px` : '';
      feld.firstChild.style.transform = stand ? `translate(${stand.dx}px, ${stand.dy}px)` : '';
    },
  });
  letzte = null;
}
/** Viermal je Sekunde, zusammen mit der Leiste */
function takt() {
  if (!gang) return;
  // Raum von innen oder ein anderes Thema: Dort gilt die gewöhnliche Kamera.
  const hier = !roomView && country.scope === 'mikdash';
  huelle.griff.hidden = huelle.feld.hidden = huelle.tafel.hidden = !hier;
  if (!hier) return gang.los();
  const [x, y] = gang.ort,
    s = wo(x, y);
  // Wer weitergeht, liest wieder, wo er ist.
  if (gefragt && Math.hypot(x - gefragt[0], y - gefragt[1]) > 8) {
    gefragt = null;
    zeigeMikdashOrt(null);
  }
  if (s !== letzte) {
    letzte = s;
    zeigeStufe(s);
  }
}
function ende() {
  clearTimeout(uhr);
  zuletzt = gang.ort;
  gang.ende();
  huelle.griff.remove();
  gang = huelle = null;
  mikdash.blick = '';
  if (roomView || country.scope !== 'mikdash') waehleBlick('asara', true);
}

function anleitung() {
  const zeilen = GROB.matches
    ? [
        ['Gehen', 'Daumen links unten auflegen und in die Richtung ziehen. Am oberen Rand geht es zügig.'],
        ['Umsehen', 'Rechts über das Bild streichen.'],
        ['Hingehen', 'Eine Stelle am Boden antippen: Der Weg wird von selbst gesucht.'],
      ]
    : [
        ['Gehen', 'W A S D oder Pfeil auf und ab; mit Umschalt zügig.'],
        ['Umsehen', 'Mit der Maus ziehen, oder Q und E, oder Pfeil links und rechts.'],
        ['Hingehen', 'Eine Stelle am Boden anklicken: Der Weg wird von selbst gesucht.'],
      ];
  zeilen.push(
    ['Ort', 'Stellt dich an ein Tor, in einen Hof oder zu dem Dienst, der gerade geschieht.'],
    [
      'Tore',
      'Das Tor des Heichal ist nachts geschlossen und morgens offen (Tamid 3:7). Die Uhrzeit stellst du unter »Zeit«.',
    ],
    [
      'Wer hier stehen darf',
      'Du gehst als Lernender durch ein Modell. An jeder Grenze steht, wen sie zurückhält (Kelim 1:8–9). Das Kodesch HaKodaschim bleibt verschlossen.',
    ],
  );
  modal(
    'Zu Fuß durch das Mikdasch',
    `<ol>${zeilen.map(([k, t]) => `<li><b>${k}:</b> ${t}</li>`).join('')}</ol>
    <p>Man betritt den Tempelberg nicht mit Stab, Schuhen, Geldgürtel oder Staub an den Füßen und nimmt ihn nicht als Abkürzung (Berachot 9:5). Wer eintritt, geht rechts herum und links hinaus; wen etwas getroffen hat, der geht links herum, damit man ihn anspricht und tröstet (Middot 2:2).</p>`,
  );
}

export const erleben = erzeugeAnsicht({
  id: 'erleben',
  name: 'Erleben',
  ortsmenue,
  karteZu: () => GROB.matches, // der Daumen braucht den Platz
  anleitung,
  hinweis: {
    speicher: 'minhal_3d_hinweis_gehen',
    maus: 'W A S D gehen · Ziehen schaut',
    finger: 'Links gehen · rechts umsehen',
  },
  ortsname: () => (gang && letzte ? STUFE.get(letzte).name : 'Ort'),
  beginne,
  takt,
  ende,
});
