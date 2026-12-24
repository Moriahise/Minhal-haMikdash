// Was das Menü »Ort« in Jerusalem, im Land und in einem Raum zeigt.
import { LAND_CITIES, LAND_CITY_BY_ID, country } from '../../data/orte.js';
import { ROOM_BY_ID } from '../../data/raeume.js';
import { landscape } from '../../scene/landschaft.js';
import { templeDisplay } from '../../scene/tore-wachen.js';
import { roomAnimation } from '../../simulation/raumarbeit.js';
import { fixtureDetail, holyAccess, openRoom, renderRoomList, roomView, selectedFixture } from '../../ui/raumpanel.js';
import { auswahl, klicke, leihe, neu, schalter, unterseite, waehle } from '../betrachten/hilfen.js';
import { oeffneTafel } from '../verwaltung/tafel.js';

const $ = (id) => document.getElementById(id);

// ---- Raum ----

export const raumseite = (gehe) => {
  const r = ROOM_BY_ID.get(roomView);
  return [
    ...r.fixtures.map((f, i) => ({
      text: f.title,
      gruppe: 'Einrichtung',
      aktiv: selectedFixture === i,
      wahl: () => fixtureDetail(i),
    })),
    ...[...new Set([r.parent, ...r.connections])].filter(Boolean).map((id) => ({
      text: ROOM_BY_ID.get(id).name,
      gruppe: 'Weitergehen',
      zusatz: id === 'inner' && !holyAccess() ? 'verschlossen' : '',
      wahl: () => openRoom(id),
    })),
    schalter('Bewegung im Raum', roomAnimation.running, 'roomanimplay', ''),
    unterseite('Tempo der Bewegung', $('roomanimspeed').selectedOptions[0].textContent, gehe, 'raumtempo', ''),
  ];
};
export const raumtempo = { titel: () => 'Tempo der Bewegung', inhalt: () => auswahl('roomanimspeed') };

/** Raumverzeichnis mit Suche */
export const raeume = (knopf) =>
  oeffneTafel({
    titel: 'Kammern und Räume',
    knopf,
    klasse: 'bt-verzeichnis',
    baue(el) {
      renderRoomList($('roomsearch').value); // der Bestand zählt die später ergänzten Räume erst beim nächsten Zeichnen
      return leihe(el, [$('roomsearch'), $('roomcount'), $('roomlist')]);
    },
    schliesstBei: '[data-room]',
  });

// ---- Jerusalem ----

export const jerusalemseite = () => {
  const betrete = (text, id) => ({
    text,
    gruppe: 'Betreten',
    wahl: () => document.querySelector(`.royalnav [data-room="${id}"]`).click(),
  });
  return [
    ...[...document.querySelectorAll('.landscapetabs [data-landscape]')].map((k) => ({
      text: k.textContent,
      gruppe: 'Gegend',
      aktiv: landscape.mode === k.dataset.landscape,
      wahl: () => k.click(),
    })),
    betrete('Zwölf Stadttore', 'city_wall'),
    betrete('Palast', 'royalAudience'),
    betrete('Zederngarten', 'cedarGarden'),
    { text: 'Tore des Tempels', gruppe: 'Betreten', wahl: () => klicke('gatedirectory') },
    { text: 'Tore → Shiloach', gruppe: 'Betreten', wahl: () => klicke('tribalroute') },
    schalter('Levi’im und Musiker', templeDisplay.focus === 'music', 'focusmusic', 'Im Bild'),
    schalter('Wachen', templeDisplay.focus === 'watch', 'focuswatch', 'Im Bild'),
    schalter('Wasser nach Osten · Jecheskel 47', landscape.vision, 'visionwater', 'Im Bild'),
    ...auswahl('gatemodel', 'Namen der Tore').map((e) => ({ ...e, text: e.text.replace(/^Tore · /, 'Nach ') })),
  ];
};

// ---- Land ----

/** Städteverzeichnis mit Suche und Gruppen */
export const staedte = (knopf) =>
  oeffneTafel({
    titel: 'Levitenstädte',
    knopf,
    klasse: 'bt-verzeichnis',
    baue: (el) => leihe(el, [$('citysearch'), $('cityfilter'), $('citydirectory')]),
    schliesstBei: '[data-city]',
  });
const gruppe = (nr) => $('placechoice').querySelectorAll('optgroup')[nr];
const amOrt = (o, gruppe, knopf) => ({
  text: o.textContent,
  gruppe,
  aktiv: country.focusPlace === o.value || country.city === o.value,
  wahl: () => (waehle('placechoice', o.value), klicke(knopf)),
});
export const landseite = (gehe, knopf) => [
  {
    text: 'Das ganze Land',
    gruppe: '',
    aktiv: !country.city && !country.focusPlace,
    wahl: () => klicke('landoverview'),
  },
  { text: 'Stadt suchen …', zusatz: `${LAND_CITIES.length} Städte`, gruppe: '', wahl: () => staedte(knopf) },
  unterseite('Regionen', String(gruppe(1).children.length), gehe, 'regionen', ''),
  unterseite('Berge, Täler, Gewässer', String(gruppe(2).children.length), gehe, 'gelaende', ''),
  ...[...gruppe(0).children]
    .filter((o) => !LAND_CITY_BY_ID.has(o.value) && o.value !== 'jerusalem') // Jerusalem ist ein eigenes Thema
    .map((o) => amOrt(o, 'Weitere Orte', 'placecity')),
];
export const regionen = {
  titel: () => 'Regionen',
  inhalt: () => [...gruppe(1).children].map((o) => amOrt(o, null, 'placefocus')),
};
export const gelaende = {
  titel: () => 'Berge, Täler, Gewässer',
  inhalt: () => [...gruppe(2).children].map((o) => amOrt(o, null, 'placefocus')),
};
/** Farben und Zeichen der Landkarte */
const legende = (knopf) =>
  oeffneTafel({
    titel: 'Farben und Zeichen',
    knopf,
    baue(el) {
      const zeichen = ['◆ Stadt der Kohanim', '• Stadt der Levi’im', '◈ Zufluchtsstadt'];
      el.append(neu('p', 'bt-tafeltext bt-zeichenliste', ...zeichen.map((z) => neu('span', '', z))));
      return leihe(el, [$('geolegend'), $('croplegend')]);
    },
  });
/** Zweites Menü im Land: Stadt oder Karte */
export const kartenseite = (knopf) => {
  const c = country.city,
    von = (text, id) => ({ text, gruppe: 'Von hier aus', wahl: () => klicke(id) });
  return [
    ...(c
      ? [
          ...auswahl('cityview', 'Bereich der Stadt'),
          ...(country.cityBuilding == null
            ? []
            : [{ text: 'Haus verlassen', gruppe: '', handlung: true, wahl: () => klicke('citybackbuilding') }]),
          von('Bikkurim', 'citystartbik'),
          von('Zehntabgaben', 'citystarttithe'),
          von('Erstgeburt', 'citystartfirstborn'),
          von('Ir Miklat', 'citystartrefuge'),
          { text: 'Ort und Quellen', gruppe: '', wahl: () => klicke('citydetails') },
          {
            text: 'Auf der Landkarte zeigen',
            gruppe: '',
            wahl: () => (waehle('placechoice', c), klicke('placefocus')),
          },
        ]
      : [
          schalter('Wald und Gehölze', country.layers.cover, 'layercover', 'Auf der Karte'),
          schalter('Gestein und Felsgruppen', country.layers.geology, 'layergeology', 'Auf der Karte'),
          schalter('Landwirtschaft und Tiere', country.layers.agriculture, 'layeragriculture', 'Auf der Karte'),
          ...auswahl('cityfilter', 'Städte'),
        ]),
    schalter('Bewegung', country.running, 'landanimation', ''),
    { text: 'Farben und Zeichen …', gruppe: '', wahl: () => legende(knopf) },
  ];
};
