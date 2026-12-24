// Menü »Ort«: Blicke, alle Orte, Kammern von innen und die wenigen Kamerabefehle, die man wirklich braucht.
import { ROOMS } from '../../data/raeume.js';
import { mikdash } from '../../mikdash/ansicht.js';
import { BLICKE, ORTE } from '../../mikdash/orte.js';
import { orbit3 } from '../../scene/mesh3d.js';
import { roomView } from '../../ui/raumpanel.js';
import { wechsle } from '../rahmen.js';
import { seitenmenue, unterseite } from './hilfen.js';
import { betreteRaum, blickname, inDenMikdash, richteAus, zeigeBlick, zeigeOrt } from './szene.js';

const klicke = (id) => document.getElementById(id).click();
const UEBERBLICK = 'Überblick',
  HEILIGTUM = 'Im Heiligtum',
  KAMERA = 'Kamera';
// [Gruppe, Erklärung]; ein neuer Blick ohne Eintrag erscheint unter »Weitere Blicke«
const ZU = {
  gesamt: [UEBERBLICK, 'Der ganze Berg'],
  asara: [UEBERBLICK, 'Innerer Hof'],
  tore: [UEBERBLICK, 'Eingang im Süden'],
  gang: [UEBERBLICK, 'Vom Tor zum Altar'],
  altar: [HEILIGTUM, 'Altar'],
  heichal: [HEILIGTUM, 'Ulam und Tor'],
  innen: [HEILIGTUM, 'Menora, Schulchan'],
  duchan: [HEILIGTUM, 'Gesang der Levi’im'],
  nashim: [HEILIGTUM, 'Äußerer Hof'],
};
const REIHE = Object.keys(ZU);
const rang = (b) => (REIHE.includes(b.id) ? REIHE.indexOf(b.id) : REIHE.length);
// Kammern des Mikdash; Jerusalem, Palast und die Tore nach Jecheskel gehören zu den übrigen Themen.
const kammern = ROOMS.filter((r) => !/Jerusalem|Davidstadt|Dritter Tempel/.test(r.group));

// Even HaSchetija liegt hinter dem Vorhang: Das Modell bleibt dort zu, der Punkt hat seine eigene Ansicht.
const schetija = (gruppe) => ({
  text: 'Even HaSchetija',
  unterzeile: 'Punkt und Ort der Welt',
  gruppe,
  wahl: () => wechsle('ort'),
});

const schalter = (text, an, id) => ({
  text,
  gruppe: KAMERA,
  aktiv: !!an,
  bleibtOffen: true,
  wahl: () => klicke(id),
});

export const ortmenue = (knopf) =>
  seitenmenue({
    knopf,
    klasse: 'bt-ortsfeld',
    seiten: {
      haupt: {
        titel: () => 'Ort',
        inhalt: (gehe) => [
          ...(roomView ? [{ text: '‹ Zurück zum Mikdash', gruppe: null, handlung: true, wahl: inDenMikdash }] : []),
          ...[...BLICKE]
            .sort((a, b) => rang(a) - rang(b))
            .map((b) => ({
              text: blickname(b),
              unterzeile: ZU[b.id]?.[1],
              gruppe: ZU[b.id]?.[0] ?? 'Weitere Blicke',
              aktiv: !roomView && mikdash.blick === b.id,
              wahl: () => zeigeBlick(b.id),
            })),
          schetija(HEILIGTUM),
          unterseite('Alle Orte', String(ORTE.length), gehe, 'orte', ''),
          unterseite('Kammern von innen', String(kammern.length), gehe, 'kammern', ''),
          schalter('Vogelperspektive', orbit3().bird, orbit3().bird ? 'viewperspective' : 'viewbird'),
          schalter('Rundfahrt', orbit3().orbit, 'vieworbit'),
          { text: 'Bild ausrichten', gruppe: KAMERA, wahl: richteAus },
        ],
      },
      orte: {
        titel: () => 'Alle Orte',
        inhalt: () =>
          ORTE.flatMap((o) => [
            {
              text: o.name,
              zusatz: o.he,
              gruppe: null,
              aktiv: !roomView && mikdash.ort === o.id,
              wahl: () => zeigeOrt(o.id),
            },
            ...(o.id === 'parochet' ? [{ ...schetija(null), text: 'Kodesch HaKodaschim · Even HaSchetija' }] : []),
          ]),
      },
      kammern: {
        titel: () => 'Kammern von innen',
        inhalt: () =>
          kammern.map((r) => ({
            text: r.name,
            gruppe: r.group,
            aktiv: roomView === r.id,
            wahl: () => betreteRaum(r.id),
          })),
      },
    },
  });
