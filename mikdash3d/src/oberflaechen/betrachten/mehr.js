// Die Menüs »Ansicht«, »♫« und »☰«.
import { country } from '../../data/orte.js';
import { mikdash } from '../../mikdash/ansicht.js';
import { view } from '../../ui/karte.js';
import { roomView } from '../../ui/raumpanel.js';
import { blaetterEintrag } from '../dienstblaetter.js';
import { erzeugeMenue } from '../menue.js';
import { aktuelle, liste, wechsle } from '../rahmen.js';
import { verwaltungsliste } from '../verwaltung/index.js';
import { anleitung } from './anleitung.js';
import { datenschutz } from './datenschutz.js';
import { DREI } from '../../scene/mesh3d.js';
import { ohneChip } from '../../scene/three/grafikchip.js';
import { auswahl, klicke, menuefeld, schalter, seitenmenue, unterseite } from './hilfen.js';

const $ = (id) => document.getElementById(id);

const WOZU = {
  betrachten: 'Von außen, mit freier Kamera',
  erleben: 'Zweiter Tempel: zu Fuß, aus Augenhöhe',
  'kuenftig-erleben': 'Dritter Tempel: zu Fuß, mit allen Diensten und Rollen',
  kuenftig: 'Stadt, Tempel und Land nach Jecheskel',
  klassisch: 'Alles auf einer langen Seite',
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

function messen() {
  const u = new URL(location.href);
  u.searchParams.set('messen', '1');
  location.href = u.href;
}
/** Ausführliche Quellendialoge zu dem, was gerade im Bild ist */
function quellen() {
  const s = country.scope,
    zeile = (text, id) => ({ text, gruppe: 'Quellen', wahl: () => klicke(id) });
  if (s === 'jerusalem' || roomView)
    return [zeile('Landschaft und Wasser', 'landscapesources'), zeile('Stadtmauer und Palast', 'royalcitysources')];
  if (s === 'land') return [zeile('Land und Bikkurim', 'countrysources'), zeile('Relief und Gestein', 'geosources')];
  if (s === 'bikkurim') return [zeile('Land und Bikkurim', 'countrysources')];
  if (s === 'mikdash') return [zeile('Maße, Quellen, Annahmen', 'countrysources')];
  return [zeile('Quellen zum Thema', 'expansionsources')];
}

/** Bei »Automatisch« steht dabei, warum ein Gerät geschont wird. */
function grafikstufen() {
  const R = DREI.renderer,
    [auto, ...rest] = auswahl('grafikwahl');
  if (R && ohneChip(R.chip))
    auto.unterzeile = 'Der Browser nutzt keinen Grafikchip: Hardwarebeschleunigung einschalten';
  else if (auto.aktiv && R?.sparsam) auto.unterzeile = 'Eingebaute Grafik erkannt: sparsam, kühl und leise';
  return [auto, ...rest];
}
export const hauptmenue = (knopf, hilfe = anleitung) =>
  seitenmenue({
    knopf,
    klasse: 'bt-mehrfeld',
    seiten: {
      haupt: {
        titel: () => 'Mehr',
        inhalt: (gehe) => [
          schalter('Ortsnamen im Bild', view.labels, 'labels'),
          ...(roomView
            ? [schalter('Wände öffnen', view.interior, 'interior')]
            : country.scope === 'mikdash'
              ? [
                  ...(mikdash.fuss ? [] : [schalter('Heichal öffnen', mikdash.schnitt, 'mikdashschnitt')]),
                  unterseite(
                    'Lage der Kammern',
                    mikdash.kammern === 'rambam' ? 'Rambam' : 'Mischna',
                    gehe,
                    'kammern',
                    null,
                  ),
                ]
              : []),
          ...(document.fullscreenEnabled ? [schalter('Vollbild', document.fullscreenElement, 'full')] : []),
          ...($('grafikfeld').hidden
            ? []
            : [unterseite('Grafikqualität', $('grafikwahl').selectedOptions[0]?.textContent, gehe, 'grafik', null)]),
          ...verwaltungsliste(knopf),
          ...quellen(),
          blaetterEintrag('Quellen'),
          { text: 'Anleitung', gruppe: '', wahl: hilfe },
          { text: 'Leistung messen', gruppe: '', wahl: messen },
          { text: 'Datenschutz', gruppe: '', wahl: datenschutz },
        ],
      },
      kammern: { titel: () => 'Lage der Kammern', inhalt: () => auswahl('mikdashkammern') },
      grafik: { titel: () => 'Grafikqualität', inhalt: grafikstufen },
    },
  });
