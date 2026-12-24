// Neumond, Zehnt, Erstgeburt, Pidjon HaBen: Schritte und Regeln
import '../scene/gelaende.js'; // legt die Auswertungsreihenfolge fest – muss der erste Import bleiben
import { scene3d } from '../scene/mesh3d.js';
import { country } from './orte.js';
import { eglahStepData, refugeStepData } from './recht.js';
import { ritualCameraHome } from '../scene/mond-zehnt3d.js';
import { updateRitualUI } from '../ui/riten.js';
import { PARA_STAGES, paraJump, paraPhase } from './para.js';

const RITUAL_DURATIONS = [15, 19, 17, 18, 17, 23, 23, 20, 22, 24];
const RITUAL_TOTAL = RITUAL_DURATIONS.reduce((a, b) => a + b, 0);
const ritualCamera = () => ({
  target: [35, 5, 26],
  distance: 110,
  yaw: Math.PI / 4,
  pitch: 0.65,
  lastPitch: 0.65,
  bird: false,
  orbit: false,
});
const ritual = {
  moon: {
    clock: 0,
    running: true,
    speed: 1,
    follow: true,
    lastStage: -1,
    case: 'valid',
    signal: 'messengers',
    camera: ritualCamera(),
  },
  tithes: {
    clock: 0,
    running: true,
    speed: 1,
    follow: true,
    lastStage: -1,
    kind: 'produce',
    year: 1,
    amount: 1000,
    origin: 'hebron',
    redeem: false,
    animal: 'sheep',
    camera: ritualCamera(),
  },
};
const MOON_STAGES = [
  [
    'Rechnung vor der Beobachtung',
    'Drei Richter prüfen die rechnerisch erwartbare Mondlage. Die Rechnung hilft, Aussagen zu prüfen; die Szene ist keine astronomische Sichtbarkeitsprognose.',
    'Rambam Kiddusch HaChodesch 2:4,8',
  ],
  [
    'Die erste Sichel sehen',
    'Nach dem 29. Tag: zu Beginn der 30. Nacht nach der jungen Sichel im Westen suchen. Das Sichtmodell zeigt eine unmittelbare Beobachtung am Himmel.',
    'Rambam Kiddusch HaChodesch 2:5–6',
  ],
  [
    'Zwei geeignete Zeugen',
    'Zwei geeignete, nicht miteinander verwandte Zeugen machen sich bereit. Ist ihre Eignung unbekannt, begleiten andere Zeugen sie zur Bestätigung ihrer Person.',
    'Rambam Kiddusch HaChodesch 2:1–3',
  ],
  [
    'Zum Gericht aufbrechen',
    'Die Zeugen reisen zum zuständigen Gericht. Hier ist Jerusalem als historisches Beispiel gewählt; Ort und Dauer der gezeigten Strecke sind schematisch.',
    'Mischna Rosh HaShana 1:9; 2:5',
  ],
  [
    'Ankunft im Beit Ya’azek',
    'Die Zeugen sammeln sich im Hof. Essen und ein freundlicher Empfang sollen sie ermutigen, auch künftig zu kommen. Das erste Paar wird zuerst gehört.',
    'Mischna Rosh HaShana 2:5–6',
  ],
  [
    'Erster Zeuge · einzeln befragen',
    'Der ältere Zeuge wird zuerst allein befragt: Lage zur Sonne, Höhe, Breite der Sichel und Richtung ihrer Hörner. Der zweite wartet außerhalb.',
    'Mischna Rosh HaShana 2:6; Rambam Kiddusch HaChodesch 2:7',
  ],
  [
    'Zweiter Zeuge · abgleichen',
    'Nun kommt der zweite Zeuge allein hinein. Das Gericht vergleicht die Aussagen mit der erwartbaren Mondlage und miteinander.',
    'Rambam Kiddusch HaChodesch 2:4,7',
  ],
  [
    'Gericht entscheidet bei Tag',
    'Stimmige, rechtzeitig gehörte Zeugenaussagen erlauben die Heiligung des 30. Tages. Fehlt die rechtzeitige Entscheidung, hat der bisherige Monat 30 Tage.',
    'Rambam Kiddusch HaChodesch 2:8',
  ],
  [
    'Mekuddasch · Verkündung',
    'Der Vorsitzende erklärt „מקודש“. Die Versammelten antworten „מקודש מקודש“. Das geschieht am Tag, nicht in der Beobachtungsnacht.',
    'Mischna Rosh HaShana 2:7',
  ],
  [
    'Die Nachricht weitergeben',
    'Boten verbreiten die Festsetzung. Die frühere Fackelkette kann als eigene historische Variante betrachtet werden; beide Systeme werden nicht gleichzeitig betrieben.',
    'Mischna Rosh HaShana 1:3; 2:2–4; Rambam Kiddusch HaChodesch 3:8–9',
  ],
];
const TITHE_STAGES = [
  [
    'Ernte & Erntejahr',
    'Eine zugeordnete Ernte eines Besitzers in Eretz Jisrael wird eingebracht. Art, Reife, Besitz und Abgabenpflicht sind für diesen Lehrfall angenommen.',
    'Rambam Ma’aser 2–3; Ma’aser Scheni 1:2',
  ],
  [
    'Aufbereitung & Tevel',
    'Dreschen, Reinigen und Abschluss der Verarbeitung. Vor der erforderlichen Abtrennung ist die Ernte Tevel; der Lehrfall zeigt danach die vorgeschriebene Reihenfolge.',
    'Rambam Ma’aser 3; Terumot 3:23',
  ],
  [
    'Teruma Gedola → Kohen',
    'Zuerst die Teruma Gedola abtrennen. Hier wird das mittlere rabbinische Maß 1/50 als Lernbeispiel verwendet; es ist keine allgemeine Zehn-Prozent-Abgabe.',
    'Rambam Terumot 3:2,4',
  ],
  [
    'Ma’aser Rischon → Levi',
    'Ein Zehntel des nach der Teruma verbliebenen Ertrags wird als erster Zehnt dem Levi zugeteilt.',
    'Bamidbar 18:21–24; Rambam Ma’aser 1:1',
  ],
  [
    'Terumat Ma’aser → Kohen',
    'Der Levi trennt aus seinem ersten Zehnt wiederum ein Zehntel für den Kohen ab. Diese Gabe stammt aus dem Levi-Anteil, nicht nochmals aus der ganzen Ernte.',
    'Bamidbar 18:26–28; Rambam Terumot 3:12',
  ],
  [
    'Der Jahreszweig',
    'Jahre 1, 2, 4, 5: Ma’aser Scheni. Jahre 3, 6: Ma’aser Ani an die Bedürftigen, anstelle des zweiten Zehnts. Auch dieser Zehnt stammt aus dem verbleibenden Ertrag.',
    'Rambam Ma’aser Scheni 1:1; Devarim 14:22–29',
  ],
  [
    'Früchte oder Auslösung',
    'Ma’aser Scheni kann unter den passenden Voraussetzungen außerhalb Jerusalems auf Geld ausgelöst werden. Bei eigener Auslösung: ein Fünftel des neuen Gesamtwerts zusätzlich, also 25 % des Grundwerts.',
    'Devarim 14:24–26; Rambam Ma’aser Scheni 4–5',
  ],
  [
    'Zum jeweiligen Empfänger',
    'Ma’aser Scheni bzw. sein Geld wird nach Jerusalem gebracht. Teruma und erster Zehnt gehen an Kohen und Levi; Ma’aser Ani wird Bedürftigen übergeben.',
    'Devarim 14:26–29; Bamidbar 18',
  ],
  [
    'Übergabe & Verwendung',
    'Ma’aser Scheni wird von den Besitzern in Jerusalem in Reinheit verzehrt; Auslösungsgeld dient dort dem zugelassenen Erwerb von Nahrung. Ma’aser Ani gehört den Bedürftigen.',
    'Rambam Ma’aser Scheni 2; Devarim 14:26–29',
  ],
  [
    'Abschluss & Bi’ur',
    'Alle Anteile sind zugeordnet; der Rest bleibt dem Besitzer. Bi’ur erfolgt zu Pessach in den Jahren 4 und 7; Vidui Ma’aser am Nachmittag des letzten Festtags, wenn alle Voraussetzungen erfüllt sind. Der gewählte Erntefall wird hier abgeschlossen; die eigene Kalenderfrist bleibt getrennt.',
    'Devarim 26:12–15; Rambam Ma’aser Scheni 11',
  ],
];
const ANIMAL_STAGES = [
  [
    'Jahresnachwuchs sammeln',
    'Die im Lehrfall abgabenpflichtigen, eigenen Jungtiere eines Jahrgangs bilden die Gruppe. Rinder und Kleinvieh werden getrennt gezählt.',
    'Rambam Bechorot 6; 7:1',
  ],
  [
    'Eine Tiergruppe bilden',
    'Rinder werden nicht mit Schafen und Ziegen vermischt gezählt. Die Ansicht zeigt die ausgewählte Tiergruppe und einen vorgesehenen Ausgang.',
    'Rambam Bechorot 6:1',
  ],
  [
    'Den Pferch vorbereiten',
    'Die Jungtiere kommen in den Pferch; die Mütter warten draußen. Im Beispiel werden zwanzig Jungtiere gezeigt.',
    'Rambam Bechorot 7:1',
  ],
  [
    'Nur einzeln hinausgehen',
    'Der Ausgang ist so schmal, dass zwei Tiere nicht gemeinsam hindurchgehen können. Die Tiere gehen von selbst hinaus.',
    'Rambam Bechorot 7:1',
  ],
  [
    'Unter dem Stab zählen',
    'Der Besitzer zählt die einzeln austretenden Tiere mit dem Stab: eins bis neun. Es wird kein besonders gutes Tier von Hand ausgesucht.',
    'Vayikra 27:32–33; Rambam Bechorot 7:1',
  ],
  [
    'Das zehnte Tier markieren',
    'Das zehnte austretende Tier bekommt ein rotes Zeichen: „הרי זה מעשר“. Der Vorgang wiederholt sich beim zwanzigsten Tier.',
    'Rambam Bechorot 7:1',
  ],
  [
    'Die bestimmten Tiere',
    'Die markierten Tiere sind Ma’aser Behema. Die Abgabe ist eine eigene Tierheiligung und keine Teruma, kein Levi-Anteil und keine Geldspende.',
    'Vayikra 27:32–33; Rambam Bechorot 6',
  ],
  [
    'Mit den Tieren nach Jerusalem',
    'Die unversehrten bestimmten Tiere werden zum Tempel gebracht. Strecke und Reisezeit werden für die Lernansicht verdichtet.',
    'Rambam Bechorot 6:4',
  ],
  [
    'Darbringung im Tempel',
    'Im Lehrfall ohne Makel: Darbringung als eigenes Opfer mit Dienst des Kohen. Die Darstellung bleibt symbolisch. Für Tiere mit Makel gelten andere Regeln.',
    'Rambam Bechorot 6:4',
  ],
  [
    'Das Fleisch der Besitzer',
    'Das Fleisch gehört den Besitzern zum Verzehr in Jerusalem. Ein Viehzehnt wird nicht wie Ma’aser Scheni auf Geld ausgelöst.',
    'Rambam Bechorot 6:4; Vayikra 27:33',
  ],
];
function ritualState() {
  return ritual[country.scope] || ritual.tithes;
}
function ritualPhase() {
  if (country.scope === 'para') return paraPhase();
  let t = ritualState().clock % RITUAL_TOTAL;
  for (let i = 0; i < 10; i++) {
    if (t < RITUAL_DURATIONS[i]) return { stage: i, u: t / RITUAL_DURATIONS[i] };
    t -= RITUAL_DURATIONS[i];
  }
  return { stage: 0, u: 0 };
}
function ritualJump(n) {
  if (country.scope === 'para') {
    paraJump(n);
    return;
  }
  const r = ritualState(),
    stage = Math.max(0, Math.min(9, n));
  r.clock = RITUAL_DURATIONS.slice(0, stage).reduce((a, b) => a + b, 0) + 0.01;
  r.lastStage = -1;
  scene3d.key = '';
  if (r.follow) ritualCameraHome();
  updateRitualUI();
}
function titheAmounts(amount = ritual.tithes.amount, year = ritual.tithes.year) {
  const gross = Number(amount);
  if (Number(year) === 7)
    return {
      gross,
      teruma: 0,
      first: 0,
      terumat: 0,
      levi: 0,
      second: 0,
      owner: gross,
      kind: 'hefker',
      redemption: 0,
    };
  const teruma = gross / 50,
    first = (gross - teruma) / 10,
    terumat = first / 10,
    second = (gross - teruma - first) / 10;
  return {
    gross,
    teruma,
    first,
    terumat,
    levi: first - terumat,
    second,
    owner: gross - teruma - first - second,
    kind: [3, 6].includes(Number(year)) ? 'ani' : 'sheni',
    redemption: second * 1.25,
  };
}
function ritualStepData() {
  if (country.scope === 'para') return PARA_STAGES[paraPhase().stage];
  const p = ritualPhase(),
    r = ritualState();
  if (country.scope === 'refuge') return refugeStepData(p.stage);
  if (country.scope === 'eglah') return eglahStepData(p.stage);
  if (country.scope === 'firstborn') return firstbornStepData(p.stage);
  if (country.scope === 'pidyon') return pidyonStepData(p.stage);
  if (country.scope === 'moon') {
    const s = [...MOON_STAGES[p.stage]];
    if (r.case !== 'valid') {
      const delay = r.case === 'late';
      if (p.stage === 1)
        s[1] = delay
          ? 'Die Sichel wird gesehen. Im Beispiel wird die Gerichtsentscheidung jedoch nicht rechtzeitig abgeschlossen.'
          : 'Wolken verdecken die junge Sichel. Es gibt im Lehrfall keine unmittelbare, verwertbare Sichtung.';
      if (p.stage >= 2 && p.stage <= 4 && !delay) {
        s[0] =
          p.stage === 2
            ? 'Keine bestätigten Beobachter'
            : p.stage === 3
              ? 'Das Gericht wartet'
              : 'Empfang der anderen Zeugen';
        s[1] =
          'Im dargestellten Wolkenfall gibt es keine geeignete unmittelbare Sichtung. Es wird kein gültiges Zeugenpaar aus diesem Ort zum Gericht geschickt; andere Zeugen können weiterhin eintreffen.';
      }
      if (p.stage >= 5 && p.stage <= 7)
        s[1] = delay
          ? 'Der 30. Tag geht zu Ende, bevor eine gültige Verkündung erfolgen konnte. Der bisherige Monat wird voll.'
          : 'Keine rechtzeitig bestätigte Sichtung. Das Gericht heiligt den 30. Tag im dargestellten Fall nicht; der bisherige Monat bleibt 30 Tage lang.';
      if (p.stage === 8) {
        s[0] = 'Voller Monat · der 31. Tag';
        s[1] =
          'Der auf den 30. Tag folgende Tag ist der neue Monatserste. Hier wird keine nachträgliche Heiligung bei Nacht dargestellt.';
      }
      if (p.stage === 9 && r.signal === 'fires') {
        s[0] = 'Voller Monat · kein Fackelsignal';
        s[1] =
          'Die frühere Fackelkette meldete den verkürzten Monat. Bei diesem vollen Monat bleibt sie unbeleuchtet. Die Lage der Stationen ist ein schematischer Vergleich.';
      }
    }
    if (p.stage === 9 && r.signal === 'fires' && r.case === 'valid')
      s[1] =
        'Frühere Übermittlung: Har HaMischcha (Ölberg) → Sartava → Gripina → Chavran → Beit Baltin. Ein Signal nach dem anderen. Stationen und Abstände sind hier ein Lernschema.';
    return s;
  }
  if (r.kind === 'animals') return ANIMAL_STAGES[p.stage];
  if (r.year === 7)
    return [
      'Schemitta · frei zugängliche Ernte',
      'Die herrenlose Schemitta-Ernte ist im gezeigten Normalfall von Teruma und Zehnten befreit. Die Ansicht zeigt Zugang und gemeinsames Sammeln, keine private Zehntverteilung. Sonderfälle sind nicht Gegenstand dieser Szene.',
      'Rambam Matnot Anijim 6:5; Terumot 2:11',
    ];
  const s = [...TITHE_STAGES[p.stage]],
    a = titheAmounts();
  if (p.stage === 6 && a.kind === 'ani') {
    s[0] = 'Ma’aser Ani · zum Übergeben';
    s[1] =
      'Der Armenzehnt wird zur Übergabe bereitgestellt. Hier gibt es keine Auslösung auf Geld und keine Pflichtreise dieses Anteils nach Jerusalem.';
  }
  if (p.stage === 8 && r.redeem && a.kind === 'sheni')
    s[1] =
      'Das Auslösungsgeld wird in Jerusalem für zugelassene Nahrung verwendet. Diese wird von den Besitzern in Reinheit verzehrt; die Darstellung zeigt Einkauf und gemeinsames Essen.';
  if (p.stage === 8 && a.kind === 'ani') {
    s[0] = 'Ma’aser Ani · empfangen';
    s[1] =
      'Die Bedürftigen übernehmen ihren Anteil. Er ist nicht dem Kohen oder dem Levi zugeteilt und wird nicht auf dem Altar verbrannt.';
  }
  return s;
}
function ritualKey() {
  const p = ritualPhase(),
    r = ritualState();
  return (
    country.scope +
    '|' +
    p.stage +
    '|' +
    r.case +
    '|' +
    r.signal +
    '|' +
    r.kind +
    '|' +
    r.year +
    '|' +
    r.amount +
    '|' +
    r.redeem +
    '|' +
    r.animal +
    '|' +
    r.origin +
    '|' +
    r.status +
    '|' +
    r.way +
    '|' +
    r.seh +
    '|' +
    r.calendar +
    '|' +
    r.city +
    '|' +
    r.hp +
    '|' +
    r.population
  );
}

const RITUAL_SCOPES = ['moon', 'tithes', 'firstborn', 'pidyon', 'refuge', 'eglah', 'para'];
ritual.firstborn = {
  clock: 0,
  running: true,
  speed: 1,
  follow: true,
  lastStage: -1,
  kind: 'kosher',
  animal: 'sheep',
  status: 'whole',
  way: 'redeem',
  seh: 'sheep',
  origin: 'hebron',
  camera: ritualCamera(),
};
ritual.pidyon = {
  clock: 0,
  running: true,
  speed: 1,
  follow: true,
  lastStage: -1,
  case: 'eligible',
  calendar: 'weekday',
  camera: ritualCamera(),
};
const BECHOR_STAGES = [
  [
    'Mutter & erstes Jungtier',
    'Erste natürliche Geburt der Mutter: ein männliches Kalb, Lamm oder Zicklein.',
    'Schemot 13:2; Rambam Bechorot 1:1',
  ],
  [
    'Den Bechor erkennen',
    'Die Kennzeichnung erklärt den Status; sie macht ein beliebiges Tier nicht zum Bechor.',
    'Rambam Bechorot 1:1,4',
  ],
  [
    'Heilig von Geburt',
    'Der Bechor ist bereits von Geburt geheiligt; der Besitzer spricht seine Heiligkeit aus.',
    'Rambam Bechorot 1:4',
  ],
  [
    'Bewahren & versorgen',
    'Füttern und pflegen; keine Arbeit und keine Schur am geheiligten Erstling.',
    'Devarim 15:19',
  ],
  [
    'Dem Kohen geben',
    'Der Bechor gehört dem Kohen. Hier ist ein Tier aus Eretz Jisrael zur Tempelzeit angenommen.',
    'Bamidbar 18:15–18; Rambam Bechorot 1',
  ],
  [
    'Makel fachkundig prüfen',
    'Ohne Makel führt der Weg zum Tempel; ein anerkannter bleibender Makel führt in einen anderen Zweig.',
    'Rambam Bechorot 1:2–3; 3:1',
  ],
  [
    'Zum Tempel aufbrechen',
    'Die Reise wird verdichtet gezeigt. Das Tier wird nicht durch Geld ausgelöst.',
    'Bamidbar 18:17',
  ],
  ['Ankunft in der Asara', 'Der Kohen übernimmt das unversehrte Tier für die Darbringung.', 'Rambam Bechorot 1:2'],
  [
    'Darbringung · symbolisch',
    'Blutdienst und Eimurim gehören zum Altardienst. Die Szene zeigt dies ohne Schlachtdarstellung.',
    'Bamidbar 18:17; Rambam Bechorot 1:2',
  ],
  ['Fleisch für die Kohanim', 'Die Kohanim verzehren das Fleisch in Jerusalem.', 'Bamidbar 18:18; Rambam Bechorot 1:2'],
];
const DONKEY_STAGES = [
  [
    'Eselin & erstes Fohlen',
    'Erstes männliches Fohlen einer Eselin im angenommenen abgabenpflichtigen Fall.',
    'Schemot 13:13',
  ],
  [
    'Peter Chamor erkennen',
    'Mütterliche Erstgeburt; andere Tierarten werden hier nicht als Eselerstling behandelt.',
    'Rambam Bikkurim 12:1,3',
  ],
  ['Nutzung bleibt gesperrt', 'Bis zur Auslösung bleibt der Nutzen am Eselerstling verboten.', 'Rambam Bikkurim 12:4'],
  [
    'Den Weg bestimmen',
    'Die Auslösung hat Vorrang. Der zweite auswählbare Weg zeigt Arifa bei unterlassener Auslösung.',
    'Rambam Bikkurim 12:1',
  ],
  [
    'Ein Seh bereitstellen',
    'Ein lebendes Schaf oder eine lebende Ziege dient im gezeigten Fall zur Auslösung.',
    'Rambam Bikkurim 12:8',
  ],
  ['Pidjon · Auslösung', 'Das Seh wird als Auslösung bestimmt; der Esel wird frei.', 'Rambam Bikkurim 12:1–5'],
  ['Das Seh zum Kohen führen', 'Das Auslösungstier geht zum Kohen.', 'Rambam Bikkurim 12:2'],
  [
    'Der Kohen übernimmt',
    'Das Seh wird als gewöhnliches Eigentum des Kohen gezeigt.',
    'Mischna Bechorot 1:5; Rambam Bikkurim 12',
  ],
  [
    'Der Esel bleibt beim Besitzer',
    'Nach der Auslösung kann der Besitzer seinen Esel nutzen.',
    'Rambam Bikkurim 12:4–5',
  ],
  [
    'Auslösung abgeschlossen',
    'Lebender Esel beim Besitzer; Seh beim Kohen. Kein Tempelopfer dieses Auslösungstiers.',
    'Rambam Bikkurim 12:1–5',
  ],
];
const ARIFAH_STAGES = [
  ...DONKEY_STAGES.slice(0, 4),
  [
    'Keine Auslösung gewählt',
    'In diesem Zweig wird kein Seh als Auslösung bestimmt.',
    'Schemot 13:13; Rambam Bikkurim 12:1',
  ],
  [
    'Arifa · Genickbruch',
    'Arifa: Tötung am Nacken, traditionell „Genickbrechen“ genannt. Hinter der Blende symbolisch animiert; keine Auslösung.',
    'Schemot 13:13; Rambam Bikkurim 12:7',
  ],
  [
    'Danach · kein Nutzen',
    'Der nicht ausgelöste Esel bleibt auch nach Arifa zur Nutzung verboten.',
    'Rambam Bikkurim 12:4',
  ],
  ['Begraben', 'Die Szene zeigt das Begraben des nicht ausgelösten Tiers.', 'Rambam Bikkurim 12:4'],
  ['Kein Anteil für den Kohen', 'Es wurde kein Auslösungstier übergeben.', 'Rambam Bikkurim 12:1–4'],
  ['Arifa-Zweig abgeschlossen', 'Der Esel ist begraben; Nutzen bleibt verboten.', 'Rambam Bikkurim 12:4'],
];
const PIDYON_STAGES = [
  [
    'Ein Sohn wird geboren',
    'Der Lehrfall beginnt mit dem ersten natürlich geborenen Sohn seiner Mutter.',
    'Rambam Bikkurim 11:1,16',
  ],
  [
    'Voraussetzungen klären',
    'Familienstatus und frühere Geburten entscheiden über die Pflicht. Die Auswahl zeigt einfache Fälle.',
    'Rambam Bikkurim 11:9–16',
  ],
  [
    'Dreißig Tage vollenden',
    'Die Tagessteine zählen bis dreißig. Vorher erfolgt hier keine Auslösung.',
    'Rambam Bikkurim 11:17–18',
  ],
  [
    'Der Termin',
    'Ab dem 31. Lebenstag; an Schabbat oder Jom Tov wird auf den nächsten Werktag verschoben.',
    'Rambam Bikkurim 11:17; Schabbat-Terminregel',
  ],
  [
    'Fünf Selaim bereitlegen',
    'Fünf Silber-Selaim werden als Modellmünzen gezeigt; Zahl und Silberwert sind maßgeblich.',
    'Bamidbar 18:16; Rambam Bikkurim 11:6',
  ],
  [
    'Vater & Kohen begegnen sich',
    'Der Vater bringt die Auslösung zum Kohen; das Kind bleibt bei seiner Familie.',
    'Rambam Bikkurim 11:1,5',
  ],
  [
    'Berachot vor der Übergabe',
    'Der Vater spricht die Beracha zur Auslösung und Schehechejanu.',
    'Rambam Bikkurim 11:5',
  ],
  ['Fünf Selaim übergeben', 'Die fünf Selaim wechseln vollständig vom Vater zum Kohen.', 'Rambam Bikkurim 11:5–8'],
  ['Pidjon HaBen abgeschlossen', 'Der Kohen hat die Gabe erhalten; der Sohn ist ausgelöst.', 'Rambam Bikkurim 11:5–6'],
  [
    'Freude im Familienhof',
    'Gemeinsames Essen als Festmotiv; die Auslösung ist bereits erfolgt.',
    'Festmotiv; Bauform und Gäste modellhaft',
  ],
];
const PIDYON_CASES = {
  eligible: 'Erster Sohn · Israelitenfamilie',
  father: 'Vater ist Kohen oder Levi',
  mother: 'Mutter ist Bat Kohen oder Bat Levi',
  section: 'Geburt durch Kaiserschnitt',
  earlier: 'Mutter hatte bereits eine Geburt',
};
function firstbornEligible() {
  return ritual.firstborn.status !== 'exempt';
}
function firstbornJourney() {
  const r = ritual.firstborn;
  return r.kind === 'kosher' && r.status === 'whole';
}
function pidyonEligible() {
  return ritual.pidyon.case === 'eligible';
}
function firstbornSteps() {
  const r = ritual.firstborn;
  return r.kind === 'donkey' ? (r.way === 'arifah' ? ARIFAH_STAGES : DONKEY_STAGES) : BECHOR_STAGES;
}
function firstbornStepData(stage) {
  const r = ritual.firstborn,
    s = [...firstbornSteps()[stage]];
  if (!firstbornEligible() && stage >= 1)
    return [
      'Kein männlicher Peter Rechem',
      'Dieser Beispielnachwuchs ist nicht die erste männliche Geburt der Mutter. Der gezeigte Erstgeburtsweg entfällt.',
      'Schemot 13:2; Rambam Bechorot 1:1',
    ];
  if (r.kind === 'kosher' && r.status === 'blemish' && stage >= 6)
    return [
      stage === 6 ? 'Anerkannter bleibender Makel' : stage === 9 ? 'Eigentum des Kohen' : 'Kein Altargang',
      'Nach fachkundiger Anerkennung des bleibenden Makels: beim Kohen; Verzehr außerhalb des Tempels nach den einschlägigen Regeln.',
      'Rambam Bechorot 1:3; 3:1',
    ];
  return s;
}
function pidyonStepData(stage) {
  const s = [...PIDYON_STAGES[stage]],
    r = ritual.pidyon;
  if (!pidyonEligible() && stage >= 1)
    return [
      'Im ausgewählten Fall befreit',
      PIDYON_CASES[r.case] +
        '. Die Pflicht zur Auslösung entfällt in diesem vereinfachten Fall; keine Münzübergabe und keine Auslösungsberachot.',
      'Rambam Bikkurim 11:9–16',
    ];
  if (stage === 3 && r.calendar === 'shabbat')
    s[1] =
      'Der 31. Tag fällt im Beispiel auf Schabbat. Die Auslösung wartet auf den nächsten Werktag; danach läuft die Feier weiter.';
  return s;
}
function firstbornOutcome(stage, u) {
  const r = ritual.firstborn,
    eligible = firstbornEligible(),
    donkey = r.kind === 'donkey',
    arifah = donkey && r.way === 'arifah',
    redeemed = eligible && donkey && !arifah && (stage > 5 || (stage === 5 && u >= 0.65)),
    dead = eligible && arifah && (stage > 5 || (stage === 5 && u >= 0.65));
  return {
    eligible,
    redeemed,
    dead,
    buried: dead && (stage > 7 || (stage === 7 && u >= 0.8)),
    benefit: eligible && donkey ? redeemed : true,
    kohenSeh: redeemed && (stage > 7 || (stage === 7 && u >= 0.65)),
    altar: eligible && !donkey && r.status === 'whole' && stage >= 8,
    meatRecipient: eligible && !donkey && stage === 9 ? 'Kohanim' : null,
  };
}
function pidyonCoins(stage, u) {
  if (!pidyonEligible()) return { father: 5, kohen: 0 };
  const n = stage < 7 ? 0 : stage > 7 ? 5 : Math.min(5, Math.floor(u * 6));
  return { father: 5 - n, kohen: n };
}

// Separate educational clocks. Neither a death nor an exile is inserted into the annual service ledger.

export {
  ANIMAL_STAGES,
  MOON_STAGES,
  PIDYON_CASES,
  PIDYON_STAGES,
  RITUAL_SCOPES,
  TITHE_STAGES,
  firstbornEligible,
  firstbornJourney,
  firstbornOutcome,
  firstbornSteps,
  pidyonCoins,
  pidyonEligible,
  ritual,
  ritualCamera,
  ritualJump,
  ritualKey,
  ritualPhase,
  ritualState,
  ritualStepData,
  titheAmounts,
};
