// Menü »Ort«: wohin man schauen kann, je nach Thema, und die wenigen Kamerabefehle, die man wirklich braucht.
import { country } from '../../data/orte.js';
import { ROOMS } from '../../data/raeume.js';
import { mikdash } from '../../mikdash/ansicht.js';
import { GERAETE } from '../../mikdash/geraetekarten.js';
import { BLICKE, MIKWENORTE, ORTE } from '../../mikdash/orte.js';
import { orbit3 } from '../../scene/mesh3d.js';
import { roomView } from '../../ui/raumpanel.js';
import { wechsle } from '../rahmen.js';
import {
  gelaende,
  jerusalemseite,
  kartenseite,
  landseite,
  raeume,
  raumseite,
  raumtempo,
  regionen,
} from '../themen/orte.js';
import { hatAblauf, themenliste, themenname } from '../themen/themen.js';
import { klicke, schalter, seitenmenue, unterseite } from './hilfen.js';
import { blickname, ortsname, richteAus, zeigeBlick, zeigeOrt } from './szene.js';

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
// Even HaSchetija liegt hinter dem Vorhang: Das Modell bleibt dort zu, der Punkt hat seine eigene Ansicht.
const schetija = (gruppe) => ({
  text: 'Even HaSchetija',
  unterzeile: 'Punkt und Ort der Welt',
  gruppe,
  wahl: () => wechsle('ort'),
});

const kuenftig = {
  text: 'Künftiges Jerusalem',
  unterzeile: 'Stadt und Land nach Jecheskel',
  gruppe: 'Künftig',
  wahl: () => wechsle('kuenftig'),
};

const kamera = () => {
  const c = orbit3();
  return [
    schalter('Vogelperspektive', c.bird, c.bird ? 'viewperspective' : 'viewbird', KAMERA),
    schalter('Rundfahrt', c.orbit, 'vieworbit', KAMERA),
    { text: 'Punkt heranziehen', gruppe: KAMERA, wahl: () => klicke('focuspoint') },
    { text: 'Bild ausrichten', gruppe: KAMERA, wahl: richteAus },
  ];
};
const blicke = () =>
  [...BLICKE]
    .sort((a, b) => rang(a) - rang(b))
    .map((b) => ({
      text: blickname(b),
      unterzeile: ZU[b.id]?.[1],
      gruppe: ZU[b.id]?.[0] ?? 'Weitere Blicke',
      aktiv: mikdash.blick === b.id,
      wahl: () => zeigeBlick(b.id),
    }));

export function ortmenue(knopf) {
  const themen = (gehe) => unterseite('Andere Themen', '', gehe, 'themen', ''),
    kammern = { text: 'Kammern von innen', zusatz: `${ROOMS.length} ›`, gruppe: '', wahl: () => raeume(knopf) };
  /** Je nachdem, wo man ist: Raum, Mikdash, Jerusalem, Land oder ein Ablauf */
  const haupt = (gehe) => {
    if (roomView) return [...raumseite(gehe), kammern, themen(gehe)];
    if (country.scope === 'mikdash')
      return [
        ...blicke(),
        schetija(HEILIGTUM),
        kuenftig,
        {
          ...themen(gehe),
          unterzeile: 'Jerusalem, Land, Bikkurim, Neumond, Zufluchtsstädte, Para Aduma …',
        },
        unterseite('Alle Orte', String(ORTE.length), gehe, 'orte', ''),
        {
          ...unterseite('Mikwen', String(MIKWENORTE.length), gehe, 'mikwen', ''),
          unterzeile: 'Dach der Parwa, Wassertor, unter dem Beit HaMoked, Ölberg …',
        },
        {
          ...unterseite('Geräte', String(GERAETE.length), gehe, 'geraete', ''),
          unterzeile: 'Becken, Krüge, Schaufeln, jedes an seinem Platz',
        },
        kammern,
      ];
    if (country.scope === 'jerusalem') return [...jerusalemseite(), kammern, themen(gehe)];
    if (country.scope === 'land') return [...landseite(gehe, knopf), themen(gehe)];
    return themenliste();
  };
  return seitenmenue({
    knopf,
    klasse: 'bt-ortsfeld',
    seiten: {
      haupt: {
        titel: () =>
          roomView ? ortsname() : hatAblauf() ? 'Themen' : country.scope === 'mikdash' ? 'Ort' : themenname(),
        inhalt: (gehe) => [...haupt(gehe), ...kamera()],
      },
      themen: { titel: () => 'Themen', inhalt: themenliste },
      raumtempo,
      regionen,
      gelaende,
      mikwen: {
        titel: () => 'Mikwen',
        inhalt: () =>
          MIKWENORTE.map((o) => ({
            text: o.name,
            zusatz: o.he,
            gruppe: null,
            aktiv: !roomView && mikdash.ort === o.id,
            wahl: () => zeigeOrt(o.id),
          })),
      },
      geraete: {
        titel: () => 'Geräte',
        inhalt: () =>
          GERAETE.map((g) => ({
            text: g.name,
            zusatz: g.he,
            gruppe: g.gruppe,
            aktiv: !roomView && mikdash.ort === g.id,
            wahl: () => zeigeOrt(g.id),
          })),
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
    },
  });
}
/** Zweites Menü im Land */
export const kartenmenue = (knopf) =>
  seitenmenue({
    knopf,
    klasse: 'bt-ortsfeld',
    seiten: { haupt: { titel: () => (country.city ? themenname() : 'Karte'), inhalt: () => kartenseite(knopf) } },
  });
