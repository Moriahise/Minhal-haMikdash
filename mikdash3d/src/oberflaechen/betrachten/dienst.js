// Menü »Dienst«: was war, was ist, was kommt; dazu alle Dienste des Tages und andere Tage.
import { mikdash } from '../../mikdash/ansicht.js';
import { Y, calendar, events, hh, plan, sim } from '../../simulation/engine.js';
import { hebDateDe } from '../../simulation/kalender.js';
import { jetztInJerusalem } from '../../simulation/zeit.js';
import { followService } from '../../ui/raumpanel.js';
import { schalter, seitenmenue, unterseite } from './hilfen.js';
import { dienstname, folge, gezeigt, setzeFolge, zeigeDienst, zeigeEintritt, zeigeTag } from './szene.js';

const FESTE = [
  ['rh', 'Rosch HaSchana'],
  ['yk', 'Jom Kippur'],
  ['sukkot', 'Sukkot'],
  ['sa', 'Schemini Azeret'],
  ['chanukka', 'Chanukka'],
  ['purim', 'Purim'],
  ['erevpesach', 'Erew Pessach'],
  ['pesach', 'Pessach'],
  ['omer', 'Korban HaOmer'],
  ['pesachsheni', 'Pessach Scheni'],
  ['shavuot', 'Schawuot'],
];
const AUSSCHNITT = 6; // Dienste auf der ersten Seite
const VON_HIER = 'Von hier aus',
  VON_SELBST = 'Von selbst';
const tag = (iso) => hebDateDe(iso).replace(/ \d+$/, ''); // ohne Jahr
const wort = (i, jetzt) => (i < jetzt ? 'erledigt' : i === jetzt ? 'jetzt' : i === jetzt + 1 ? 'als Nächstes' : '');
/** Was das Menü im Zweiten Tempel tut; »Erleben« im dritten Tempel gibt sein eigenes mit (../erleben3/index.js) */
const ZWEITER = {
  laufend: gezeigt,
  zeige: zeigeDienst,
  tag: zeigeTag,
  heute: jetztInJerusalem,
  dazu: () => vorfuehrung(),
  vonSelbst: () => vonSelbst(),
  eintritt: zeigeEintritt,
};
let T = ZWEITER;
const laufender = () => events.indexOf(T.laufend());

function dienste(von = 0, bis = events.length) {
  const jetzt = laufender();
  return events.slice(von, bis).map((e, k) => {
    const i = von + k,
      w = wort(i, jetzt);
    return {
      text: dienstname(e),
      zusatz: w ? `${w} · ${hh(e.h)}` : hh(e.h),
      unterzeile: T.unterzeile?.(e) ?? (i === jetzt ? e.source : ''),
      gruppe: null,
      aktiv: i === jetzt,
      gesperrt: T.gesperrt?.(e),
      wahl: () => T.zeige(i),
    };
  });
}
/** Die Schechita dauert keine zwei Minuten: Von hier aus sieht man sie zu jeder Uhrzeit, ohne sie im Tag zu suchen. */
function vorfuehrung() {
  const i = events.findIndex((e) => /^Shechitat HaTamid/.test(e.title)); // an Jom Kippur heißt der Dienst anders
  return i < 0
    ? []
    : [
        {
          text: 'Schechita und Blutdienst ansehen',
          unterzeile: 'von Anfang an, zu jeder Uhrzeit',
          gruppe: null,
          handlung: true,
          wahl: () => zeigeDienst(i),
        },
      ];
}
function festtage() {
  const heute = plan.fest.code,
    tage = FESTE.map(([code, name]) => ({ code, name, d: Y.days.find((d) => d.fest.code.includes(code)) }));
  return tage
    .filter(({ d }) => d)
    .sort((a, b) => (a.d.iso < b.d.iso ? -1 : 1))
    .map(({ code, name, d }) => ({
      text: name,
      zusatz: tag(d.iso),
      gruppe: null,
      aktiv: heute.includes(code),
      wahl: () => T.tag(d.iso, `${name} · ${hebDateDe(d.iso)}`),
    }));
}
function naechsteTage() {
  const suche = (code) => Y.days.find((d) => d.iso > sim.iso && (!code || d.fest.code.includes(code)));
  return [
    ['Nächster Tag', suche()],
    ['Nächster Schabbat', suche('shabbat')],
    ['Nächster Rosch Chodesch', suche('rc')],
  ]
    .filter(([, d]) => d)
    .map(([text, d]) => ({
      text,
      zusatz: tag(d.iso),
      gruppe: VON_HIER,
      wahl: () => T.tag(d.iso, hebDateDe(d.iso)),
    }));
}
const titel = () => `Dienste heute · ${hebDateDe(sim.iso)}`;

const vonSelbst = () => [
  {
    text: 'Dienst folgen',
    unterzeile: mikdash.fuss ? 'Du stehst immer beim laufenden Dienst' : 'Die Kamera geht mit der Uhr mit',
    gruppe: VON_SELBST,
    aktiv: folge.an,
    bleibtOffen: true,
    wahl: () => setzeFolge(!folge.an),
  },
  schalter('Von Raum zu Raum', followService, 'follow', VON_SELBST),
  {
    text: 'Dienst für Dienst',
    unterzeile: 'Zeigt den Tag nacheinander',
    gruppe: VON_SELBST,
    aktiv: mikdash.tour,
    bleibtOffen: true,
    wahl: () => {
      setzeFolge(false);
      document.getElementById('mikdashtour').click();
    },
  },
];

export const dienstmenue = (knopf, tu = ZWEITER) =>
  seitenmenue({
    knopf,
    klasse: 'bt-dienstfeld',
    seiten: {
      haupt: {
        titel,
        inhalt: (gehe) => {
          T = tu;
          const von = Math.max(0, Math.min(laufender() - 2, events.length - AUSSCHNITT));
          return [
            ...dienste(von, von + AUSSCHNITT),
            ...T.dazu(),
            unterseite('Alle Dienste des Tages', String(events.length), gehe, 'alle', ''),
            unterseite('Festtage, anderer Tag', '', gehe, 'tage', ''),
            ...T.vonSelbst(),
          ];
        },
      },
      alle: { titel, inhalt: () => dienste() },
      tage: {
        titel: () => `Festtage ${Y.year}`,
        inhalt: () => [
          ...festtage(),
          ...(T.eintritt
            ? [{ text: 'Jom Kippur · Eintritt ins Allerheiligste', gruppe: VON_HIER, handlung: true, wahl: T.eintritt }]
            : []),
          ...naechsteTage(),
          { text: 'Heute in Jerusalem', gruppe: VON_HIER, handlung: true, wahl: () => T.heute() },
          { text: 'Kalender öffnen …', gruppe: VON_HIER, handlung: true, wahl: () => calendar() },
        ],
      },
    },
  });
export { tag };
