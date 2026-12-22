// Levitenstädte, Regionen, Bikkurim-Arten, Naturräume
import '../scene/palast3d.js'; // legt die Auswertungsreihenfolge fest – muss der erste Import bleiben
import { heb } from '../simulation/kalender.js';
import { sim } from '../simulation/engine.js';
import { geoWater3 } from '../scene/gelaende.js';

// Joshua 21, with the four Reuben cities supplied explicitly by I Chronicles 6:63–64.
// Positions are rounded educational model points, never archaeological survey coordinates.
const CITY_ROWS = [
  ['hebron', 'Hebron / Chevron', 'חברון', 'Jehuda', 31.53, 35.11, 1, 'Kiryat Arba; Zuflucht im Bergland Jehudas.'],
  [
    'libnah',
    'Libna',
    'לבנה',
    'Jehuda',
    31.64,
    34.89,
    0,
    'Lokalisierung umstritten; regionaler Modellpunkt in der Schefela.',
  ],
  ['jattir', 'Jattir / Yattir', 'יתיר', 'Jehuda', 31.35, 35.06, 0, 'Traditionelle Zuordnung im südlichen Bergland.'],
  ['eshtemoa', 'Eshtemoa', 'אשתמוע', 'Jehuda', 31.41, 35.01, 0, 'Traditionelle Zuordnung bei es-Samu.'],
  [
    'holon',
    'Holon',
    'חלון',
    'Jehuda',
    31.5,
    34.96,
    0,
    'Antikes Holon; nicht mit der heutigen Küstenstadt gleichgesetzt. Lage unsicher.',
  ],
  ['debir', 'Debir', 'דביר', 'Jehuda', 31.42, 34.96, 0, 'Mehrere vorgeschlagene Ortslagen; regionaler Modellpunkt.'],
  [
    'ain',
    'Ain / Ayin',
    'עין',
    'Jehuda / Schimon',
    31.35,
    34.87,
    0,
    'Priesterort aus der gemeinsamen Zuteilungsgruppe Jehuda–Schimon; Lage unsicher.',
  ],
  ['juttah', 'Jutta / Yutta', 'יטה', 'Jehuda', 31.45, 35.09, 0, 'Traditionelle Zuordnung bei Yatta.'],
  ['bethshemesh', 'Beit Schemesch', 'בית שמש', 'Jehuda', 31.75, 34.98, 0, 'Antiker Tell bei Beit Schemesch.'],
  ['gibeon', 'Givon / Gibeon', 'גבעון', 'Binjamin', 31.85, 35.18, 0, 'Traditionelle Zuordnung bei el-Jib.'],
  ['geba', 'Geva / Geba', 'גבע', 'Binjamin', 31.86, 35.26, 0, 'Traditionelle Zuordnung bei Jaba.'],
  ['anathoth', 'Anatot', 'ענתות', 'Binjamin', 31.81, 35.26, 0, 'Traditionelle Zuordnung im Gebiet von Anata.'],
  [
    'almon',
    'Almon',
    'עלמון',
    'Binjamin',
    31.83,
    35.3,
    0,
    'Parallelname Alemet in Divrei HaYamim; genaue Lage umstritten.',
  ],
  [
    'shechem',
    'Schechem / Schchem',
    'שכם',
    'Efraim',
    32.21,
    35.28,
    1,
    'Zuflucht im Bergland Efraims; Tell Balata im Tal zwischen Gerisim und Eival.',
  ],
  ['gezer', 'Gezer', 'גזר', 'Efraim', 31.86, 34.92, 0, 'Antiker Tell Gezer am westlichen Zugang zum Bergland.'],
  ['kibzaim', 'Kivzaim / Kibzaim', 'קבצים', 'Efraim', 31.97, 35.04, 0, 'Lage unsicher; regionaler Modellpunkt.'],
  [
    'bethhoron',
    'Beit Choron',
    'בית חורון',
    'Efraim',
    31.89,
    35.12,
    0,
    'Oberes und unteres Beit Choron; Kartensymbol fasst den Ortsbereich zusammen.',
  ],
  ['eltekeh', 'Elteke', 'אלתקא', 'Dan', 31.89, 34.79, 0, 'Lage umstritten; regionaler Modellpunkt im Gebiet Dans.'],
  ['gibbethon', 'Gibbeton', 'גבתון', 'Dan', 31.94, 34.81, 0, 'Vorgeschlagene Zuordnung bei Tel Malot; Modelllage.'],
  ['aijalon', 'Ajalon', 'אילון', 'Dan', 31.84, 35.01, 0, 'Traditionelle Zuordnung im Ajalon-Tal.'],
  [
    'gathrimmon_dan',
    'Gat Rimmon · Dan',
    'גת רמון',
    'Dan',
    32.03,
    34.85,
    0,
    'Lage umstritten; getrennt vom gleichnamigen Eintrag in Menasche.',
  ],
  ['taanach', 'Taanach', 'תענך', 'Menasche · West', 32.52, 35.22, 0, 'Antiker Tell Taanach am Rand der Jesreel-Ebene.'],
  [
    'gathrimmon_manasseh',
    'Gat Rimmon · Menasche',
    'גת רמון',
    'Menasche · West',
    32.56,
    35.3,
    0,
    'Jehoschua 21 nennt diesen Namen erneut. Parallelüberlieferung und Lokalisierung abweichend; regionaler Modellpunkt.',
  ],
  [
    'golan',
    'Golan im Baschan',
    'גולן',
    'Menasche · Ost',
    32.8,
    35.9,
    1,
    'Zuflucht östlich des Jordans; genaue antike Ortslage unsicher.',
  ],
  [
    'beeshterah',
    'Beeschtera',
    'בעשתרה',
    'Menasche · Ost',
    32.82,
    36.02,
    0,
    'Parallelname Aschtarot; Zuordnung im Baschan nur schematisch.',
  ],
  ['kishion', 'Kischjon', 'קשיון', 'Jissachar', 32.65, 35.34, 0, 'Lage unsicher; regionaler Modellpunkt.'],
  ['daberath', 'Daverat / Daberat', 'דברת', 'Jissachar', 32.69, 35.37, 0, 'Traditionelle Zuordnung am Fuß des Tavor.'],
  [
    'jarmuth',
    'Jarmut · Jissachar',
    'ירמות',
    'Jissachar',
    32.6,
    35.37,
    0,
    'Nicht mit Jarmut in Jehuda gleichgesetzt; Lage unsicher.',
  ],
  ['engannim', 'En Gannim', 'עין גנים', 'Jissachar', 32.46, 35.3, 0, 'Traditionelle Zuordnung bei Jenin; Modellpunkt.'],
  ['helkath', 'Chelkat', 'חלקת', 'Ascher', 32.8, 35.18, 0, 'Mehrere Zuordnungen; regionaler Modellpunkt.'],
  [
    'rehob',
    'Rechov · Ascher',
    'רחוב',
    'Ascher',
    32.91,
    35.13,
    0,
    'Nicht mit allen gleichnamigen Orten gleichgesetzt; Lage unsicher.',
  ],
  ['mishal', 'Mischal', 'משאל', 'Ascher', 32.88, 35.07, 0, 'Lage unsicher; regionaler Modellpunkt.'],
  ['abdon', 'Avdon', 'עבדון', 'Ascher', 33.05, 35.18, 0, 'Traditionelle Zuordnung im westlichen Galil.'],
  [
    'kedesh',
    'Kedesch im Galil',
    'קדש',
    'Naftali',
    33.11,
    35.53,
    1,
    'Nördliche Zuflucht; antiker Ortsbereich von Tel Kedesch.',
  ],
  [
    'hammothdor',
    'Chammot Dor',
    'חמת דאר',
    'Naftali',
    32.77,
    35.55,
    0,
    'Traditionell bei den heißen Quellen am Kinneret; genaue Gleichsetzung unsicher.',
  ],
  ['kartan', 'Kartan', 'קרתן', 'Naftali', 32.83, 35.53, 0, 'Parallelname Kirjatajim; Lage unsicher.'],
  ['jokneam', 'Jokneam / Yokneam', 'יקנעם', 'Zevulun', 32.66, 35.11, 0, 'Antiker Tell Jokneam am Karmel.'],
  ['kartah', 'Karta', 'קרתה', 'Zevulun', 32.72, 35.0, 0, 'Lage unsicher; regionaler Modellpunkt.'],
  [
    'dimnah',
    'Dimna',
    'דמנה',
    'Zevulun',
    32.76,
    35.18,
    0,
    'Textüberlieferung und Lokalisierung unsicher; regionaler Modellpunkt.',
  ],
  [
    'nahalal',
    'Nahalal',
    'נהלל',
    'Zevulun',
    32.69,
    35.2,
    0,
    'Antiker Ortsbereich im Jesreel-Tal; genaue Zuordnung unsicher.',
  ],
  [
    'bezer',
    'Bezer / Betzer',
    'בצר',
    'Reuven',
    31.7,
    35.91,
    1,
    'Zuflucht im östlichen Hochland; genaue Ortslage unsicher.',
  ],
  ['jahaz', 'Jahaz / Jahza', 'יהצה', 'Reuven', 31.53, 35.98, 0, 'Lage umstritten; regionaler Modellpunkt.'],
  ['kedemoth', 'Kedemot', 'קדמות', 'Reuven', 31.49, 35.94, 0, 'Lage unsicher; regionaler Modellpunkt.'],
  [
    'mephaath',
    'Mefaat',
    'מיפעת',
    'Reuven',
    31.87,
    35.94,
    0,
    'Vorgeschlagene Zuordnungen umstritten; regionaler Modellpunkt.',
  ],
  [
    'ramothgilead',
    'Ramot Gilead',
    'רמות גלעד',
    'Gad',
    32.49,
    36.01,
    1,
    'Zuflucht im Gilead; mehrere vorgeschlagene antike Ortslagen.',
  ],
  [
    'mahanaim',
    'Machanajim',
    'מחנים',
    'Gad',
    32.21,
    35.7,
    0,
    'Lage im Jabbok-Gebiet umstritten; regionaler Modellpunkt.',
  ],
  ['heshbon', 'Cheschbon / Heschbon', 'חשבון', 'Gad', 31.8, 35.81, 0, 'Traditionelle Zuordnung bei Tell Hesban.'],
  ['jazer', 'Jaser / Jazer', 'יעזר', 'Gad', 31.98, 35.76, 0, 'Lage umstritten; regionaler Modellpunkt.'],
];
const LAND_CITIES = CITY_ROWS.map((r, i) => ({
  id: r[0],
  name: r[1],
  he: r[2],
  tribe: r[3],
  lat: r[4],
  lon: r[5],
  refuge: !!r[6],
  note: r[7],
  priest: i < 13,
  family: i < 13 ? 'Aharon · Kohanim' : i < 23 ? 'Kehat' : i < 36 ? 'Gerschon' : 'Merari',
  source: i >= 40 && i <= 43 ? 'Divrei HaYamim I 6:63–64 (hebräische Zählung)' : 'Jehoschua 21',
  location: 'Ungefährer Modellpunkt; keine vermessene Ortskoordinate',
}));
const LAND_CITY_BY_ID = new Map(LAND_CITIES.map((c) => [c.id, c]));
const LAND_REGIONS = [
  ['galil', 'Galil · הגליל', 32.98, 35.37],
  ['golan', 'Baschan / Golan', 33.0, 35.92],
  ['shomron', 'Schomron · שומרון', 32.2, 35.13],
  ['judea', 'Jehuda / Judea · יהודה', 31.5, 35.14],
  ['shefela', 'Schefela', 31.63, 34.85],
  ['sharon', 'Scharon', 32.31, 34.89],
  ['negev', 'Negev · הנגב', 30.85, 34.82],
  ['arava', 'Arava', 30.64, 35.2],
  ['gilead', 'Gilead', 32.21, 35.91],
  ['plateau', 'Östliches Hochland', 31.57, 36.04],
];
const LAND_TOWNS = [
  ['jerusalem', 'Jeruschalajim · ירושלים', 31.78, 35.235],
  ['bethlehem', 'Beit Lechem', 31.705, 35.2],
  ['shiloh', 'Schilo', 32.06, 35.29],
  ['jericho', 'Jericho / Yericho', 31.87, 35.44],
  ['beersheba', 'Be’er Scheva', 31.25, 34.8],
  ['dan', 'Dan', 33.25, 35.65],
  ['elath', 'Elat / Eilat', 29.55, 34.96],
];
const BIK_SPECIES = [
  {
    id: 'wheat',
    name: 'Weizen',
    he: 'חיטה',
    color: '#d9b86f',
    kind: 'grain',
    mark: 'Frühe Ähren auswählen; sichtbare Feldmarkierung ist eine Modellhilfe. Ein vorgeschriebenes Binden jeder Ähre wird nicht behauptet.',
  },
  {
    id: 'barley',
    name: 'Gerste',
    he: 'שעורה',
    color: '#c9b06c',
    kind: 'grain',
    mark: 'Frühe Gerstenähren erkennen. Nach dem Reifen: schneiden, dreschen, worfeln und gereinigte Körner sammeln.',
  },
  {
    id: 'grapes',
    name: 'Trauben',
    he: 'גפן',
    color: '#786d9c',
    kind: 'vine',
    mark: 'An der ersten sich entwickelnden Traube ein Gemi-Zeichen anbringen und sie als Bikkurim bestimmen.',
  },
  {
    id: 'figs',
    name: 'Feigen',
    he: 'תאנה',
    color: '#b47d9e',
    kind: 'tree',
    mark: 'Die erste sich entwickelnde Feige noch am Baum mit Gemi kenntlich machen.',
  },
  {
    id: 'pomegranates',
    name: 'Granatäpfel',
    he: 'רימון',
    color: '#c96753',
    kind: 'tree',
    mark: 'Den ersten sich entwickelnden Granatapfel noch am Baum mit Gemi markieren.',
  },
  {
    id: 'olives',
    name: 'Öl-Oliven',
    he: 'זית שמן',
    color: '#849758',
    kind: 'tree',
    mark: 'Ölreiche Oliven gehören zu den sieben Arten. Die sichtbare Schlaufe ist ein illustratives Erkennungszeichen; die Mischna nennt hier keine eigene Bindevorschrift.',
  },
  {
    id: 'dates',
    name: 'Datteln',
    he: 'תמר',
    color: '#a96e40',
    kind: 'palm',
    mark: 'Die Honig-Art ist die Dattel. Auswahl am Baum; das sichtbare Zeichen ist illustrativ, keine zusätzlich erfundene Vorschrift.',
  },
];
const BIK_STAGES = [
  [
    'Erste Entwicklung erkennen',
    'Die ersten Früchte erscheinen noch an der Pflanze. Die sieben Arten reifen zu unterschiedlichen Zeiten; die Artenauswahl ist eine Lernansicht, keine gemeinsame Erntewoche.',
    'Mischna Bikkurim 1:3; 3:1; Devarim 8:8',
  ],
  [
    'Kennzeichnen & bestimmen',
    'Gemi = Schilf-/Binsenband. Die Mischna zeigt es an Feige, Traube und Granatapfel. Erklärung: „הרי אלו ביכורים“ · Harei elu Bikkurim. Noch nicht pflücken.',
    'Mischna Bikkurim 3:1; Rambam Bikkurim 2:19',
  ],
  [
    'Reifen lassen & ernten',
    'Erst voll ausgereift pflücken. Nach Rambam muss die Bestimmung beim Pflücken nicht wiederholt werden. Getreide wird geschnitten, gedroschen und geworfelt.',
    'Rambam Bikkurim 2:19',
  ],
  [
    'Körbe vorbereiten',
    'Bevorzugt je Art ein eigener Korb. Alternative im Schnittkorb: Gerste → Weizen → Oliven → Datteln → Granatäpfel → Feigen; Blätter trennen, Trauben außen herum. Flechtkorb geht mit der Gabe an den Kohen, Metallkorb wird zurückgegeben.',
    'Rambam Bikkurim 3:7–8',
  ],
  [
    'Sammelnacht im Bezirk',
    'Gruppen des Ma’amad sammeln sich in dessen Stadt und übernachten auf dem öffentlichen Platz. Der gezeigte Sammelort ist ein Beispiel, kein rekonstruierter Ma’amad-Verbund der 48 Städte.',
    'Mischna Bikkurim 3:2; Rambam Bikkurim 4:16',
  ],
  [
    'Gemeinsam nach Jerusalem',
    'Ein Ochse mit vergoldeten Hörnern und Olivenkranz führt die Gruppe; eine Flöte begleitet sie. Nahe Orte bringen frische Feigen und Trauben, ferne getrocknete Feigen und Rosinen. Reiseweg und Dauer sind Modellannahmen.',
    'Mischna Bikkurim 3:3–4; Rambam Bikkurim 4:16–17',
  ],
  [
    'Empfang in Jerusalem',
    'Boten kündigen die Ankunft an. Amtsträger und Handwerker begrüßen die Pilger; die Früchte werden geschmückt. Die Flöte begleitet den Einzug zum Tempelberg.',
    'Mischna Bikkurim 3:3; Rambam Bikkurim 4:17',
  ],
  [
    'Korb auf die eigene Schulter',
    'Am Tempelberg übernimmt der Bringer den Korb selbst, selbst wenn zuvor ein Helfer trug. In der Azara singen die Levi’im Psalm 30. Die Gesänge sind hier als sichtbare Musikerbewegung dargestellt.',
    'Mischna Bikkurim 3:4; Rambam Bikkurim 3:12; 4:17',
  ],
  [
    'Erklärung, Tenufa & Übergabe',
    'Soweit zur Lesung berechtigt: Beginn mit Devarim 26:3 auf der Schulter; Korb absenken, Kohen darunter, gemeinsam schwingen; 26:5–10 sprechen. An der Südseite der südwestlichen Altarecke abstellen, sich verneigen. Früchte werden dem Kohen gegeben, nicht verbrannt.',
    'Rambam Bikkurim 3:12; Devarim 26',
  ],
  [
    'Übernachten & Abschluss',
    'Linah: in Jerusalem übernachten. Zu Bikkurim gehören auch Schelamim, Gesang und Tenufa; das Schelamim-Tier bleibt symbolisch. Die Früchte sind für die Kohanim der diensthabenden Mischmar.',
    'Rambam Bikkurim 3:1; 4:1',
  ],
];
const country = {
  scope: 'jerusalem',
  city: null,
  focusPlace: null,
  cityView: 'all',
  layers: { cover: true, geology: true, agriculture: true },
  filter: 'all',
  query: '',
  clock: 0,
  speed: 1,
  running: true,
  lastPanel: -1,
  templeCamera: null,
  camera: {
    target: [168, 10, 268],
    distance: 960,
    yaw: Math.PI / 2,
    pitch: 1.2,
    lastPitch: 1.2,
    bird: false,
    orbit: false,
  },
  bik: {
    clock: 0,
    running: true,
    speed: 1,
    species: 3,
    origin: 'hebron',
    stage: 0,
    lastStage: -1,
    season: 'shavuot',
    presenter: 'owner',
    basket: 'separate',
    follow: true,
    camera: {
      target: [24, 4, 20],
      distance: 74,
      yaw: Math.PI / 4,
      pitch: 0.65,
      lastPitch: 0.65,
      bird: false,
      orbit: false,
    },
  },
};
function landXY(lat, lon) {
  return [(lon - 34) * 119, (33.8 - lat) * 125];
}
function landCityPosition(c) {
  const p = landXY(c.lat, c.lon);
  if (['hammothdor', 'kartan'].includes(c.id)) {
    for (let i = 0; i < 20 && geoWater3(...p); i++) p[0] -= 0.5;
  }
  return p;
}
function bikkurimSeason(h = heb(sim.iso)) {
  const m = h.month,
    d = h.day;
  if ((m === 'Sivan' && d >= 6) || ['Tamuz', 'Av', 'Elul'].includes(m) || (m === 'Tishri' && d <= 21))
    return {
      bring: true,
      read: true,
      text: 'Shavuot bis Ende Sukkot · Bringen und Lesung',
    };
  if ((m === 'Tishri' && d > 21) || m === 'Heshvan' || (m === 'Kislev' && d < 25))
    return {
      bring: true,
      read: false,
      text: 'Nach Sukkot bis vor Chanukka · Bringen ohne Lesung',
    };
  return {
    bring: false,
    read: false,
    text: 'Außerhalb der regulären Bringzeit · Lernvorschau',
  };
}
function bikkurimEligibility() {
  const b = country.bik,
    s =
      b.season === 'current'
        ? bikkurimSeason()
        : b.season === 'shavuot'
          ? { bring: true, read: true, text: 'Beispiel: Erntezeit ab Shavuot' }
          : {
              bring: true,
              read: false,
              text: 'Beispiel: nach Sukkot, vor Chanukka',
            };
  return {
    ...s,
    read: s.read && !['woman', 'agent'].includes(b.presenter),
    reason: ['woman', 'agent'].includes(b.presenter)
      ? 'Dieser Bringer bringt ohne Mikra Bikkurim.'
      : s.read
        ? 'Lesung im Modell: erste jährliche Darbringung eines berechtigten Landbesitzers.'
        : 'In dieser Jahresphase keine Lesung.',
  };
}

// Regional scenery is an educational synthesis, not a surveyed geological map.
const EXTRA_SITES = LAND_TOWNS.map((t) => ({
  id: t[0],
  name: t[1],
  he: {
    dan: 'דן',
    jericho: 'יריחו',
    elath: 'אילת',
    beersheba: 'באר שבע',
    shiloh: 'שילה',
    bethlehem: 'בית לחם',
    jerusalem: 'ירושלים',
  }[t[0]],
  lat: t[2],
  lon: t[3],
  priest: false,
  refuge: false,
  tribe: 'Orientierungsort',
  family: 'Siedlung & Umland',
  note:
    t[0] === 'dan'
      ? 'Dan / Tel Dan · Quellgebiet am nördlichen Jordan.'
      : 'Eigenes Stadt- und Landschaftsmodell; kein zusätzlicher Eintrag unter den 48 Levitenstädten.',
  source:
    t[0] === 'dan'
      ? 'Israel Nature and Parks Authority · Tel Dan; Shoftim 18'
      : 'Biblisch-topografischer Orientierungsort',
  location: 'Lage ungefähr; Stadtbild, Felder und Bauzustand sind Modellergänzungen',
}));
const LAND_SITE_BY_ID = new Map([...LAND_CITIES, ...EXTRA_SITES].map((c) => [c.id, c]));
const BIOMES = {
  sources: {
    name: 'Dan · Quellen & Auwald',
    soil: '#74926a',
    stone: '#bfb493',
    rock: '#9a9f8a',
    green: '#486d4c',
    note: 'Quellen, Bacharme, feuchte Ufer und dichter Laubwald. Der Dan speist den Jordan.',
    trees: 54,
    relief: 2,
  },
  galil: {
    name: 'Galil · Wald & Kalkhänge',
    soil: '#95a574',
    stone: '#d4c5a3',
    rock: '#c2c0a7',
    green: '#547448',
    note: 'Grüne Hänge, mediterraner Laubwald, offene Weiden und Kalkfelsgruppen.',
    trees: 38,
    relief: 5,
  },
  basalt: {
    name: 'Golan · Basalt & Hochweiden',
    soil: '#91966d',
    stone: '#777d70',
    rock: '#626f68',
    green: '#657a4e',
    note: 'Dunkles vulkanisches Basaltgestein, felsiges Hochland und Weideflächen.',
    trees: 22,
    relief: 5,
  },
  coast: {
    name: 'Küstenland · Sand & Ackerboden',
    soil: '#b7b78a',
    stone: '#d5c6a6',
    rock: '#c9ba91',
    green: '#6c8b51',
    note: 'Sandige Küstenräume und fruchtbare Modellfelder weiter landeinwärts.',
    trees: 23,
    relief: 1.8,
  },
  hills: {
    name: 'Bergland · Kalk & Terrassen',
    soil: '#a8a375',
    stone: '#d6c4a4',
    rock: '#c7bca2',
    green: '#71824e',
    note: 'Heller Kalkfels, Trockenmauern, Terrassen, Oliven und Weinreben.',
    trees: 28,
    relief: 6,
  },
  oasis: {
    name: 'Jordantal · Palmen & Wasser',
    soil: '#cbb27c',
    stone: '#d4ba92',
    rock: '#c4ab85',
    green: '#788b4f',
    note: 'Trockenes Tal mit bewässerten Oasenflächen, Dattelpalmen und offenen Weiden.',
    trees: 14,
    relief: 2.5,
  },
  desert: {
    name: 'Negev · Wüste & Wadis',
    soil: '#c4ac7f',
    stone: '#d0b18c',
    rock: '#c3a185',
    green: '#8a9060',
    note: 'Trockene Fels- und Schotterflächen, Wadis und wenige Gehölze. Modellacker nur am Wasserplatz.',
    trees: 9,
    relief: 7,
  },
  arava: {
    name: 'Arava / Elat · Fels & Schotter',
    soil: '#c19c73',
    stone: '#c1a17e',
    rock: '#b28470',
    green: '#879363',
    note: 'Trockene Tal- und Felsräume; Palmen und Kulturflächen nur als bewässertes Modell.',
    trees: 7,
    relief: 9,
  },
};

export {
  BIK_SPECIES,
  BIK_STAGES,
  BIOMES,
  CITY_ROWS,
  EXTRA_SITES,
  LAND_CITIES,
  LAND_CITY_BY_ID,
  LAND_REGIONS,
  LAND_SITE_BY_ID,
  LAND_TOWNS,
  bikkurimEligibility,
  country,
  landCityPosition,
  landXY,
};
