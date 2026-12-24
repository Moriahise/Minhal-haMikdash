// Die Menüs »Ansicht«, »♫« und »☰«.
import { mikdash } from '../../mikdash/ansicht.js';
import { view } from '../../ui/karte.js';
import { roomView } from '../../ui/raumpanel.js';
import { erzeugeMenue } from '../menue.js';
import { aktuelle, liste, wechsle } from '../rahmen.js';
import { menuefeld, seitenmenue, unterseite } from './hilfen.js';

const $ = (id) => document.getElementById(id);
const klicke = (id) => () => $(id).click();

const WOZU = {
  betrachten: 'Das Bild füllt den Schirm',
  klassisch: 'Alle Themen auf einer Seite',
  ort: 'Vom Punkt in Kreisen zur Welt',
};
export const ansichtmenue = (knopf) =>
  erzeugeMenue({
    knopf,
    titel: 'Ansicht',
    inhalt: () =>
      liste()
        .sort((a, b) => (a.id === 'klassisch') - (b.id === 'klassisch')) // die alte Seite zuletzt
        .map(({ id, name }) => ({
          text: name,
          unterzeile: WOZU[id],
          aktiv: id === aktuelle(),
          wahl: () => id !== aktuelle() && wechsle(id),
        })),
  });

/** Die vorhandene Musiksteuerung zieht als Ganzes ins Menü; hole() bringt sie an ihren Platz zurück. */
export function musikmenue(knopf) {
  const musik = $('musik'),
    platz = document.createComment('Musik');
  const menue = erzeugeMenue({
    knopf,
    titel: 'Musik',
    inhalt: (el) => {
      musik.before(platz);
      el.append(musik);
      return () => {};
    },
  });
  menuefeld(knopf).classList.add('bt-musikfeld');
  return { menue, hole: () => platz.isConnected && platz.replaceWith(musik) };
}

const auswahl = (id) =>
  [...$(id).options].map((o) => ({
    text: o.textContent[0].toUpperCase() + o.textContent.slice(1),
    gruppe: null,
    aktiv: o.selected,
    wahl: () => {
      $(id).value = o.value;
      $(id).dispatchEvent(new Event('change'));
    },
  }));
function messen() {
  const u = new URL(location.href);
  u.searchParams.set('messen', '1');
  location.href = u.href;
}
const schalter = (text, an, id) => ({ text, gruppe: null, aktiv: !!an, bleibtOffen: true, wahl: klicke(id) });
const befehl = (text, id) => ({ text, gruppe: '', wahl: klicke(id) });

export const hauptmenue = (knopf) =>
  seitenmenue({
    knopf,
    seiten: {
      haupt: {
        titel: () => 'Mehr',
        inhalt: (gehe) => [
          schalter('Ortsnamen im Bild', view.labels, 'labels'),
          roomView
            ? schalter('Wände öffnen', view.interior, 'interior')
            : schalter('Heichal öffnen', mikdash.schnitt, 'mikdashschnitt'),
          ...(document.fullscreenEnabled ? [schalter('Vollbild', document.fullscreenElement, 'full')] : []),
          unterseite('Lage der Kammern', mikdash.kammern === 'rambam' ? 'Rambam' : 'Mischna', gehe, 'kammern', null),
          ...($('grafikfeld').hidden
            ? []
            : [unterseite('Grafikqualität', $('grafikwahl').selectedOptions[0]?.textContent, gehe, 'grafik', null)]),
          befehl('Anleitung', 'help'),
          befehl('Maße, Quellen, Annahmen', 'countrysources'),
          befehl('Jahresbilanz', 'report'),
          befehl('Sicherung speichern', 'export'),
          befehl('Sicherung laden …', 'importbtn'),
          { text: 'Leistung messen', gruppe: '', wahl: messen },
          {
            text: 'Alle Themen · klassische Ansicht',
            unterzeile: 'Jerusalem, Land, Bikkurim, Neumond, Verwaltung …',
            gruppe: null,
            handlung: true,
            wahl: () => wechsle('klassisch'),
          },
        ],
      },
      kammern: { titel: () => 'Lage der Kammern', inhalt: () => auswahl('mikdashkammern') },
      grafik: { titel: () => 'Grafikqualität', inhalt: () => auswahl('grafikwahl') },
    },
  });
