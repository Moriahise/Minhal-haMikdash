// Damals · Heute · Künftig: welche Zeit gewählt ist und welches Geltungsblatt (src/geltung/) zu welchem Thema gehört.
// Die Blätter selbst werden erst geladen, wenn jemand danach fragt.
export const ZEITEN = { damals: 'Damals', heute: 'Heute', kuenftig: 'Künftig' };
/** Wie es um ein Gebot in einer Zeit steht */
export const LAGEN = { gilt: 'gilt', teils: 'gilt zum Teil', ruht: 'ruht' };
/** Dasselbe im Satz, je Zeit */
export const lagetext = (zeit, lage) =>
  zeit === 'damals'
    ? { gilt: 'galt', teils: 'galt zum Teil', ruht: 'ruhte' }[lage]
    : zeit === 'kuenftig'
      ? { gilt: 'wird gelten', teils: 'wird zum Teil gelten', ruht: 'wird ruhen' }[lage]
      : LAGEN[lage];

/** Kennung → Name, in der Reihenfolge der Übersicht; hier noch einmal, damit eine Liste ohne die Blätter auskommt */
export const BLATTNAMEN = {
  'beit-hamikdasch': 'Beit HaMikdasch',
  jeruschalajim: 'Jeruschalajim',
  'land-und-staedte': 'Land und Levitenstädte',
  bikkurim: 'Bikkurim',
  'teruma-und-zehnte': 'Teruma und Zehnte',
  bechor: 'Bechor, die Erstgeburt der Tiere',
  'pidjon-haben': 'Pidjon HaBen',
  gerichte: 'Gerichte',
  neumond: 'Heiligung des Neumonds',
  zufluchtsstaedte: 'Zufluchtsstädte',
  'egla-arufa': 'Egla Arufa',
  'para-aduma': 'Para Aduma',
  korbanot: 'Korbanot',
  ketoret: 'Ketoret',
  feste: 'Feste und Wallfahrt',
};

/** Thema der Seite (country.scope) → Geltungsblatt. Ein Thema ohne Blatt lässt das Prüfprogramm nicht durch. */
export const ZUM_THEMA = {
  mikdash: 'beit-hamikdasch',
  jerusalem: 'jeruschalajim',
  land: 'land-und-staedte',
  bikkurim: 'bikkurim',
  tithes: 'teruma-und-zehnte',
  firstborn: 'bechor',
  pidyon: 'pidjon-haben',
  moon: 'neumond',
  refuge: 'zufluchtsstaedte',
  eglah: 'egla-arufa',
  para: 'para-aduma',
};
/** Dienstblatt (src/dienste/) → Geltungsblatt */
export const ZUM_DIENSTBLATT = Object.fromEntries(
  Object.entries({
    korbanot: 'ola chatat ascham schelamim toda mincha ken',
    feste:
      'opfer-der-pilger mussaf-schabbat mussaf-rosch-chodesch korban-pessach mussaf-pessach omer mussaf-schawuot schte-halechem mussaf-rosch-haschana schofar-rosch-haschana awodat-jom-kippur jom-kippur-blut mussaf-sukkot nisuch-hamajim arawa simchat-beit-haschoewa mussaf-schemini-azeret',
    ketoret: 'ketoret-herstellen',
    bikkurim: 'bikkurim',
    'beit-hamikdasch': 'lechem-hapanim tekiot vier-lose terumat-hadeschen nachtwache nacht-im-beit-hamoked pilgerweg',
  }).flatMap(([geltung, blaetter]) => blaetter.split(' ').map((b) => [b, geltung])),
);

let blaetter = null,
  laedt = null;
/** Lädt alle Geltungsblätter: Map Kennung → Blatt */
export const ladeGeltung = () =>
  (laedt ??= import('../geltung/alle.js').then(
    (m) => (blaetter = new Map(m.GELTUNG.map((b) => [b.id, b]))),
    (e) => {
      laedt = null; // beim nächsten Mal noch einmal versuchen
      throw e;
    },
  ));
/** Das Blatt, wenn es schon da ist, sonst null */
export const geltung = (id) => blaetter?.get(id) ?? null;

/** Welche Zeit das Bild zu einem Thema zeigt. Nur die Para Aduma ist schon die künftige, die zehnte. */
export const bildzeit = (thema) => (thema === 'para' ? 'kuenftig' : 'damals');
/** Die gewählte Zeit gilt für die ganze Seite. null = die Zeit des Bildes: So beginnt es, und so ist es nach jedem Tipp. */
export const wahl = { zeit: null };
