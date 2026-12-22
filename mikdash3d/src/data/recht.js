// Ir Miklat und Eglah Arufah: Schritte und Regeln
import './riten.js'; // legt die Auswertungsreihenfolge fest – muss der erste Import bleiben
import { LAND_CITY_BY_ID, country } from './orte.js';
import { ritual, ritualCamera } from './riten.js';

const JUSTICE_SCOPES = ['refuge', 'eglah'];
ritual.refuge = {
  clock: 0,
  running: true,
  speed: 1,
  follow: true,
  lastStage: -1,
  city: 'hebron',
  origin: 'bethlehem',
  case: 'shogeg',
  hp: 'death',
  camera: ritualCamera(),
};
ritual.eglah = {
  clock: 0,
  running: true,
  speed: 1,
  follow: true,
  lastStage: -1,
  case: 'unknown',
  population: 'equal',
  camera: ritualCamera(),
};
const REFUGE_CASES = {
  shogeg: 'Schogeg · Galut-pflichtiger Lehrfall',
  ones: 'Nahe Ones · außergewöhnlicher Unfall',
  negligence: 'Nahe Vorsatz · schwere Fahrlässigkeit',
  intentional: 'Vorsätzliche Tötung',
};
const REFUGE_STAGES = [
  [
    'Ein Todesfall · die Umstände',
    'Ein Arbeitsunfall wird nur symbolisch gezeigt. Ob Galut greift, klärt das Gericht.',
    'Devarim 19:4–6; Rambam Rotzeach 6:1–4',
  ],
  [
    'Flucht auf dem vorbereiteten Weg',
    'Wegweiser „מקלט מקלט“, freie Zufahrt und Brücken erleichtern die Flucht vor dem Go’el HaDam.',
    'Devarim 19:3; Rambam Rotzeach 8:5–6',
  ],
  [
    'Ankunft am Stadttor',
    'Der Flüchtende berichtet den Stadtältesten. Die erste Aufnahme ersetzt kein Urteil.',
    'Jehoschua 20:4–6; Mischna Makkot 2:6',
  ],
  [
    'Das Gericht prüft den Fall',
    'Das zuständige Gericht lässt den Flüchtenden holen und prüft Tat, Zeugen und Umstände.',
    'Bamidbar 35:24–25; Mischna Makkot 2:6',
  ],
  [
    'Begleitete Rückführung',
    'Bei Galut-Pflicht begleiten zwei Toragelehrte den Verurteilten zurück und vermitteln gegenüber dem Bluträcher.',
    'Mischna Makkot 2:5–6',
  ],
  [
    'Wohnen in der Ir Miklat',
    'Wohnung, Wasser, Brot und Arbeit gehören zum Leben in der Zufluchtsstadt.',
    'Bamidbar 35:25; Rambam Rotzeach 8:8,10',
  ],
  [
    'Lernen & Gemeinschaft',
    'Ein verbannter Schüler erhält auch Zugang zu seinem Lehrer. Hier wird ein gemeinsamer Lehrhof gezeigt.',
    'Rambam Rotzeach 7:1',
  ],
  [
    'Die Schutzgrenze',
    'Auch der Techum nimmt auf. Wohnen muss man in der Stadt; die Schutzgrenze darf nicht eigenmächtig verlassen werden.',
    'Bamidbar 35:26–28; Rambam Rotzeach 8:11',
  ],
  [
    'Nachricht vom Kohen Gadol',
    'Im Grundfall beendet der Tod des maßgeblichen Hohenpriesters die Galut. Die Beispielzeit springt hier vor.',
    'Bamidbar 35:25,28; Rambam Rotzeach 7:9–12',
  ],
  [
    'Rückkehr in die Heimat',
    'Nach rechtmäßigem Ende der Galut ist die Heimkehr erlaubt; Blutrache gegen den Rückkehrer bleibt verboten.',
    'Bamidbar 35:28; Rambam Rotzeach 7:13–14',
  ],
];
const EGLAH_STAGES = [
  [
    'Ein Getöteter wird gefunden',
    'Ein bedeckter Fund auf freiem Feld: der Täter ist zunächst unbekannt. Die Voraussetzungen sind angenommen.',
    'Devarim 21:1; Rambam Rotzeach 9:1,11–12',
  ],
  [
    'Fünf Älteste messen',
    'Fünf Älteste des großen Gerichts messen vom Fund zu den berücksichtigten Städten – auch bei scheinbar klarer Nähe.',
    'Devarim 21:2; Rambam Rotzeach 9:1,4–9',
  ],
  [
    'Verantwortliche Stadt bestimmen',
    'Das Beispiel nimmt geeignete Stadtgerichte an. Der Getötete wird bestattet; die Jerusalemer Delegation kehrt zurück.',
    'Rambam Rotzeach 9:2,4–8',
  ],
  [
    'Die Färse bereitstellen',
    'Eine Färse von höchstens zwei Jahren: ohne Arbeit und ohne Joch. Die Stadtgemeinschaft stellt sie bereit.',
    'Devarim 21:3; Rambam Rotzeach 10:2–4',
  ],
  [
    'Hinab zum Nachal Eitan',
    'Nach Rambam: ein kräftig strömender Bach. Tal, Fels und Wasser sind ein Ortsmodell.',
    'Devarim 21:4; Rambam Rotzeach 9:2',
  ],
  [
    'Arifa · verdeckte Symbolszene',
    'Tötung am Nacken von hinten, traditionell „Genickbrechen“. Kein Tempelaltar. Die Handlung bleibt hinter der Blende.',
    'Devarim 21:4; Rambam Rotzeach 9:3',
  ],
  [
    'Die Stadtältesten waschen die Hände',
    'Stadtgericht und Stadtälteste waschen ihre Hände über der Färse am Ort der Arifa.',
    'Devarim 21:6; Mischna Sotah 9:5',
  ],
  [
    'Die Erklärung der Ältesten',
    '„ידינו לא שפכו את הדם הזה ועינינו לא ראו“ – Nahrung und Begleitung des Reisenden stehen im Mittelpunkt.',
    'Devarim 21:7; Mischna Sotah 9:6',
  ],
  [
    'Die Kohanim sprechen',
    'Die Kohanim bitten um Sühne: „כפר לעמך ישראל“. Ihre Worte folgen auf die Erklärung der Ältesten.',
    'Devarim 21:5,8; Rambam Rotzeach 9:3',
  ],
  [
    'Bestattung & bleibende Verantwortung',
    'Die Färse wird am Ort begraben. Ihr Nutzen ist verboten; der Ort bleibt von Bodenarbeit und Aussaat ausgenommen.',
    'Rambam Rotzeach 10:6,8–9',
  ],
];
function refugeCity() {
  return LAND_CITY_BY_ID.get(ritual.refuge.city) || LAND_CITY_BY_ID.get('hebron');
}
function refugeEligible() {
  return ritual.refuge.case === 'shogeg';
}
function refugeOutcome(stage, u = 1) {
  const r = ritual.refuge,
    eligible = refugeEligible(),
    judged = stage > 3 || (stage === 3 && u >= 0.6),
    released = eligible && r.hp === 'death' && (stage > 8 || (stage === 8 && u >= 0.5));
  return {
    eligible,
    judged,
    released,
    exile: eligible && judged && !released,
    deathNotice: eligible && r.hp === 'death' && stage >= 8,
    trial: !eligible && judged && r.case !== 'ones',
    free: judged && r.case === 'ones',
    noHighPriest: eligible && r.hp === 'none',
  };
}
function refugeStepData(stage) {
  const r = ritual.refuge,
    s = [...REFUGE_STAGES[stage]];
  if (stage === 0 && r.case !== 'shogeg')
    s[1] =
      'Der gewählte Gegenfall wird ohne Gewaltdarstellung vorgestellt: ' +
      REFUGE_CASES[r.case] +
      '. Die Gerichtsprüfung folgt.';
  if (stage >= 4 && !refugeEligible()) {
    s[0] = r.case === 'ones' ? 'Keine Galut · Freigabe' : 'Kein Ir-Miklat-Schutz nach dem Urteil';
    s[1] =
      r.case === 'ones'
        ? 'Der außergewöhnliche Unfall liegt nahe Ones: keine Verbannung. Blutrache ist nicht erlaubt.'
        : r.case === 'negligence'
          ? 'Schwere Fahrlässigkeit liegt nahe Vorsatz: keine Galut und kein Schutz durch die Ir Miklat.'
          : 'Vorsatz führt nicht zur Galut. Das zuständige Gericht behandelt den Fall nach den Beweis- und Verfahrensregeln; keine Strafbefreiung durch Flucht.';
    s[2] = 'Rambam Rotzeach 6:3–4; Mischna Makkot 2:6';
  } else if (stage >= 8 && r.hp !== 'death') {
    s[0] = r.hp === 'none' ? 'Kein Kohen Gadol beim Urteil' : 'Die Galut dauert an';
    s[1] =
      r.hp === 'none'
        ? 'Im gewählten Sonderfall gab es beim Galut-Urteil keinen maßgeblichen Kohen Gadol. Die spätere Amtsbesetzung eröffnet nach Rambam keine Entlassung.'
        : 'Der maßgebliche Kohen Gadol lebt. Jahre können verstreichen; es gibt keine automatische jährliche Heimkehr.';
    s[2] = 'Rambam Rotzeach 7:8–12';
  }
  return s;
}
// A virtual measurement field, expressly not an archaeological identification or a distance survey.
const EGLAH_CITIES = [
  { id: 'north', name: 'Stadt A', x: 11, y: 7, population: 1000, court: 23 },
  { id: 'east', name: 'Stadt B', x: 68, y: 18, population: 1000, court: 23 },
  { id: 'south', name: 'Stadt C', x: 21, y: 64, population: 1000, court: 23 },
];
const EGLAH_FIND = [32, 31];
function eglahMeasurements() {
  return EGLAH_CITIES.map((c) => ({
    ...c,
    population: ritual.eglah.population === 'majority' && c.id === 'east' ? 3000 : 1000,
    distance: Math.hypot(c.x - EGLAH_FIND[0], c.y - EGLAH_FIND[1]),
  }));
}
function eglahResponsible() {
  const a = eglahMeasurements(),
    majority = ritual.eglah.population === 'majority';
  return [...a].sort((a, b) =>
    majority ? b.population - a.population || a.distance - b.distance : a.distance - b.distance,
  )[0];
}
function eglahOutcome(stage, u = 1) {
  const r = ritual.eglah,
    cancelled = r.case === 'before' && (stage > 4 || (stage === 4 && u >= 0.5)),
    dead = r.case !== 'before' && (stage > 5 || (stage === 5 && u >= 0.65)),
    buried = dead && (stage > 9 || (stage === 9 && u >= 0.7)),
    known = cancelled || (r.case === 'after' && stage === 9 && u >= 0.35);
  return {
    cancelled,
    dead,
    buried,
    known,
    benefitForbidden: !cancelled && stage >= 4,
    soilForbidden: dead,
    prosecution: known,
    ritual: !cancelled,
  };
}
function eglahStepData(stage) {
  const r = ritual.eglah,
    s = [...EGLAH_STAGES[stage]],
    city = eglahResponsible();
  if (stage === 2)
    s[1] =
      r.population === 'majority'
        ? 'Stadt B besitzt im Modell die größere Bevölkerung. Mehrheit hat nach Rambam Vorrang vor bloßer Nähe; Stadt B stellt die Färse.'
        : 'Bei gleicher Bevölkerung ist ' +
          city.name +
          ' am nächsten. Die drei Städte sind fiktive Messpunkte mit angenommenem Gericht von 23 Richtern.';
  if (r.case === 'before' && stage >= 4) {
    s[0] = stage === 4 ? 'Der Täter wird rechtzeitig identifiziert' : 'Ritual entfällt · Färse lebt';
    s[1] =
      'Ein anerkannter Hinweis identifiziert den Täter vor Arifa. Die Färse kehrt lebend zur Herde zurück; der Fall geht an das Gericht.';
    s[2] = 'Rambam Rotzeach 9:11–12; 10:8';
  }
  if (r.case === 'after' && stage === 9) {
    s[0] = 'Täter später gefunden · Verfahren bleibt';
    s[1] =
      'Nach Arifa trifft der Hinweis ein. Die Färse wird dennoch hier begraben. Der Täter bleibt dem gerichtlichen Verfahren unterworfen; das Ritual schafft keine Amnestie.';
    s[2] = 'Devarim 21:9; Rambam Rotzeach 10:8';
  }
  return s;
}
function justiceMapStage(stage) {
  return (
    country.scope === 'refuge' &&
    (stage === 1 || (refugeEligible() && stage === 4) || (refugeOutcome(stage).released && stage === 9))
  );
}

export {
  EGLAH_CITIES,
  EGLAH_FIND,
  EGLAH_STAGES,
  JUSTICE_SCOPES,
  REFUGE_CASES,
  REFUGE_STAGES,
  eglahMeasurements,
  eglahOutcome,
  eglahResponsible,
  eglahStepData,
  justiceMapStage,
  refugeCity,
  refugeEligible,
  refugeOutcome,
  refugeStepData,
};
