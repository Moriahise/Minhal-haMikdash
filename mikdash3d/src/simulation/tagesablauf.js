// Orte im Tempelbezirk und Ablauf eines Diensttags
import { kippurtag } from './kippurtag.js';
import './kalender.js'; // legt die Auswertungsreihenfolge fest – muss der erste Import bleiben
import { DATA } from '../data/stammdaten.js';
import {
  DAY,
  STATE,
  addDays,
  backtagZweiBrote,
  bikkurimTag,
  dateOf,
  defaultState,
  emptyTotals,
  festInfo,
  heb,
  setSTATE,
  tagesplan,
} from './kalender.js';

// Separate simulation state. Never reads or writes the management application's store.
setSTATE(defaultState());
STATE.settings.refShabbat = '2026-09-12';
STATE.settings.refMishmar = 0;
const SIM_KEY = 'minhal_living_year_v1',
  $ = (id) => document.getElementById(id);
const resourceNames = {
  keves: 'Lämmer',
  ayil: 'Widder',
  par: 'Stiere',
  seir: 'Ziegenböcke',
  solet: 'Solet · Isaron',
  shemen: 'Öl · Log',
  yayin: 'Wein · Log',
  ketoret: 'Ketoret · Maneh',
  levona: 'Levona · Portionen',
  wasser: 'Wasser · Log',
  shemen_katit: 'Menora-Öl · Log',
  etzim: 'Holz · Modelllasten',
};
const sourceLinks = {
  tamid: 'https://www.sefaria.org/Mishnah_Tamid',
  pesach: 'https://www.sefaria.org/Mishnah_Pesachim.5.1',
  yk: 'https://www.sefaria.org/Mishnah_Yoma',
  sukkot: 'https://www.sefaria.org/Mishnah_Sukkah.4',
  musaf: 'https://www.sefaria.org/Numbers.28',
  shir: 'https://www.sefaria.org/Mishnah_Tamid.7.4',
};
const places = [
  {
    id: 'heichal',
    name: 'Heichal & Ulam',
    he: 'היכל ואולם',
    x: 23,
    y: 28,
    w: 14,
    d: 16,
    h: 26,
    color: '#d8c9a4',
    dept: 'Heichal',
    desc: 'Ketoret, Menora und Shulchan. Der westliche Bereich zeigt schematisch das Kodesh HaKodashim. Zugang zur innersten Kammer wird nur beim entsprechenden Yom-Kippur-Dienst dargestellt.',
    source: 'Middot 4; Tamid 6; Yoma 5',
  },
  {
    id: 'altar',
    name: 'Mizbe’ach',
    he: 'מזבח העולה',
    x: 50,
    y: 26,
    w: 9,
    d: 10,
    h: 7,
    color: '#c0b299',
    dept: 'Avoda',
    desc: 'Öffentlicher Opferdienst, Ma’aracha, Nesachim und Terumat HaDeshen. Der Aufgang liegt im Süden. Das Blut kommt an die Ecken und Hörner, jede Opferart nach ihrer Regel (Sewachim 5).',
    source: 'Middot 3:1–4; Tamid 1–7',
  },
  {
    id: 'levi',
    name: 'Duchan · Levi’im',
    he: 'דוכן הלויים',
    x: 65,
    y: 27,
    w: 4,
    d: 20,
    h: 2,
    color: '#b2afa0',
    dept: 'Levi’im',
    desc: 'Die Levi’im begleiten den öffentlichen Dienst mit Gesang. Angezeigt wird der reguläre Shir shel Yom; besondere Festgesänge sind hier nicht vollständig rekonstruiert.',
    source: 'Tamid 7:4; Arachin 2:3–6',
  },
  {
    id: 'women',
    name: 'Ezrat Nashim',
    he: 'עזרת נשים',
    x: 73,
    y: 23,
    w: 18,
    d: 24,
    h: 0.7,
    color: '#c3b592',
    dept: 'Besucher',
    desc: 'Schematischer Besucherbereich. An Sukkot wird die nächtliche Simchat Beit HaSho’eva an zulässigen Modellnächten sichtbar.',
    source: 'Middot 2:5; Sukka 5:1–4',
  },
  {
    id: 'moked',
    name: 'Beit HaMoked',
    he: 'בית המוקד',
    x: 37,
    y: 8,
    w: 14,
    d: 10,
    h: 8,
    color: '#b6a588',
    dept: 'Kohanim',
    desc: 'Nachtlager, Feuerraum und Vorbereitung der Kohanim. Die vier Payisot sind im Tagesablauf sichtbar; ihre Animation und Personenzahl sind schematisch.',
    source: 'Middot 1:6–9; Tamid 1:1–2; Yoma 2',
  },
  {
    id: 'gazit',
    name: 'Lishkat HaGazit',
    he: 'לשכת הגזית',
    x: 38,
    y: 57,
    w: 13,
    d: 10,
    h: 9,
    color: '#c1b48e',
    dept: 'Beit Din',
    desc: 'Lern- und Gerichtsbereich. Die Simulation stellt tagsüber die Arbeit des Beit Din schematisch dar. Die tatsächliche Mishmar-Rotation benötigt eine festgelegte Referenz.',
    source: 'Middot 5:4; Sanhedrin 11:2',
  },
  {
    id: 'stock',
    name: 'Lishkot · Lager',
    he: 'לשכות',
    x: 58,
    y: 9,
    w: 12,
    d: 9,
    h: 6,
    color: '#a79576',
    dept: 'Versorgung',
    desc: 'Vorräte für Solet, Öl, Wein und Kelim. Nachlieferungen erfolgen im Modell automatisch, außerhalb von Schabbat und Yom Tov. Mengenbedarf nach dem beiliegenden Tagesplan.',
    source: 'Tamid 3:4; Menachot 8; Shekalim 5',
  },
  {
    id: 'wood',
    name: 'Holz & Werkstätten',
    he: 'לשכת העצים',
    x: 78,
    y: 57,
    w: 12,
    d: 9,
    h: 5,
    color: '#a18e6d',
    dept: 'Handwerk',
    desc: 'Holzprüfung, Textilien, Metall, Reinigung und Vorbereitung. Werkstattaktivität und Verbrauchslogistik sind illustrative Modellabläufe.',
    source: 'Middot 2:5; Tamid 2:3',
  },
  {
    id: 'water',
    name: 'Kiyor · Wasser',
    he: 'כיור',
    x: 43,
    y: 39,
    w: 3,
    d: 3,
    h: 3,
    color: '#abac94',
    dept: 'Tahara',
    desc: 'Kiddush Yadayim veRaglayim vor dem Dienst. Wasserwege und die südlich dargestellte Wasserstelle sind schematisch.',
    source: 'Tamid 1:4; Yoma 3:10',
  },
  {
    id: 'animals',
    name: 'Geprüfte Tiere',
    he: 'לשכת הטלאים',
    x: 19,
    y: 9,
    w: 12,
    d: 9,
    h: 5,
    color: '#b49e7d',
    dept: 'Versorgung',
    desc: 'Vorbereitung und Prüfung der Tiere. Angezeigte Tiere sind Symbole; private Opfer und Pesach-Gruppengrößen sind nicht als reale Bestandszahlen angesetzt.',
    source: 'Middot 1:6; Tamid 3:3–4',
  },
];
const at = {
  watch: [55, 53],
  moked: [44, 21],
  altar: [53, 39],
  heichal: [34, 36],
  inner: [25, 36],
  levi: [66, 39],
  gazit: [45, 54],
  stock: [65, 21],
  wood: [84, 53],
  women: [82, 36],
  water: [45, 44],
  animals: [26, 21],
  gate: [97, 36],
  pool: [12, 57],
};
function yearStart(year) {
  let d = `${year - 3761}-08-01`;
  for (let i = 0; i < 100; i++, d = addDays(d, 1)) {
    const h = heb(d);
    if (h.year === year && h.month === 'Tishri' && h.day === 1) return d;
  }
  throw Error('Hebräisches Jahr außerhalb des unterstützten Bereichs');
}
function makeYear(year) {
  const start = yearStart(year),
    end = yearStart(year + 1),
    days = [],
    months = [];
  let totals = emptyTotals();
  for (let iso = start; iso < end; iso = addDays(iso, 1)) {
    const p = tagesplan(iso);
    days.push(p);
    for (const k in totals) totals[k] += p.totals[k];
    let m = months[months.length - 1];
    if (!m || m.month !== p.heb.month) {
      m = { month: p.heb.month, start: days.length - 1, days: [] };
      months.push(m);
    }
    m.days.push(p);
  }
  return { year, start, end, days, months, totals };
}
// Civil time in Jerusalem, including the date-dependent summer/winter offset.
const ISRAEL_CLOCK = new Intl.DateTimeFormat('en-CA-u-ca-gregory-nu-latn', {
  timeZone: 'Asia/Jerusalem',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});
function israelNow(at = new Date()) {
  const p = Object.fromEntries(
    ISRAEL_CLOCK.formatToParts(at)
      .filter((v) => v.type !== 'literal')
      .map((v) => [v.type, v.value]),
  );
  return {
    iso: p.year + '-' + p.month + '-' + p.day,
    h: Number(p.hour) + Number(p.minute) / 60 + Number(p.second) / 3600,
  };
}
function sunlight(iso) {
  const d = dateOf(iso),
    n = Math.round((d - Date.UTC(d.getUTCFullYear(), 0, 0)) / DAY),
    length = 12 + 2.15 * Math.sin((2 * Math.PI * (n - 80)) / 365.25),
    utcNoon = new Date(iso + 'T12:00:00Z'),
    offset = israelNow(utcNoon).h - 12,
    noon = 12 + offset - 35.235 / 15;
  return { rise: noon - length / 2, set: noon + length / 2, length };
}
/**
 * Eine Gruppe am Korban Pessach: lang = Stunden vom Eintreten bis zum Eintreten der nächsten, zu und auf = welcher Teil davon
 * vergeht, bis sich die Tore schließen und wieder öffnen (Pesachim 5:5). Zeiten: Annahme
 */
export const KITA = { lang: 0.42, zu: 0.16, auf: 0.86 };
function schedule(p) {
  const f = p.fest,
    c = f.code,
    sun = sunlight(p.iso),
    sr = sun.rise,
    ss = sun.set,
    sh = sun.length / 12,
    e = [];
  const put = (h, title, site, desc, source = 'Tamid 1–7; Yoma 33a', type = 'priest') =>
    e.push({ h, title, site, desc, source, type });
  put(
    0,
    'Nachtwache',
    'watch',
    'Kohanim und Levi’im halten Wache. Das Altarfeuer bleibt sichtbar.',
    'Middot 1:1–2',
    'guard',
  );
  if (c.includes('yk')) {
    // An Jom Kippur beginnt man um Mitternacht (Joma 1:8; Rambam, Awodat Jom HaKippurim 4:1)
    const mitternacht = Math.max(0.1, (sr + ss) / 2 - 12);
    DATA.checklisten.tamid.schritte
      .slice(0, 3)
      .forEach((text, i) =>
        put(
          mitternacht + i * 0.25,
          text.split(' – ')[0],
          ['moked', 'water', 'altar'][i],
          text,
          'Yoma 1:8; Rambam Avodat Yom HaKippurim 4:1',
        ),
      );
    for (const d of kippurtag(sr, ss)) put(d.h, d.title, d.site, d.desc, d.source, 'gadol');
  } else {
    const steps = DATA.checklisten.tamid.schritte;
    // An den Wallfahrtsfesten kommt so viel auf den Altar, dass man schon in der Nacht entascht: nach der Mischna ab der
    // ersten Nachtwache, nach Rambam ab dem mittleren Drittel. Gezeigt gleich nach Mitternacht, weil der Tag hier dann beginnt.
    const frueh = c.some((x) => /^(pesach|shavuot|sukkot|sa)$/.test(x));
    const hours = [
      ...(frueh ? [0.1, 0.35, 0.6] : [sr - 1.7, sr - 1.45, sr - 1.2]),
      sr - 0.9,
      sr - 0.45,
      sr - 0.25,
      sr + 0.15,
      sr + 0.4,
      sr + 0.65,
      sr + 0.9,
      sr + 1.1,
      sr + 1.25,
      sr + 1.45,
      sr + 1.7,
      sr + 2,
      sr + 2.3,
      sr + 3,
    ];
    const sites = [
      'moked',
      'water',
      'altar',
      'gazit',
      'watch',
      'animals',
      'heichal',
      'altar',
      'heichal',
      'gazit',
      'gazit',
      'heichal',
      'heichal',
      'altar',
      'levi',
      'altar',
      'altar',
    ];
    steps.slice(0, 17).forEach((text, i) => {
      // Private Korbanot verdrängen den Schabbat nicht (Temura 2:1), Gelübde und Gaben auch den Jom Tow nicht (Rambam,
      // Chagiga 1:8). An den Wallfahrtsfesten bringt man die Opfer des Festes dar, an Rosch HaSchana keine.
      if (i === 16 && (f.shabbat || c.includes('rh'))) return;
      if (i === 16 && f.regel)
        return put(
          hours[i],
          "Korbanot Yachid · Olat Re'ija, Chagiga, Simcha",
          sites[i],
          'Die Opfer der Pilger: eine Ola fürs Erscheinen, Schelamim der Chagiga und der Freude. Wer den ersten Tag versäumt hat, holt es am Fest nach.',
          'Chagiga 1:2; 1:6; Rambam Chagiga 1:1–8',
        );
      if (i === 15 && !p.items.some((it) => it.titel.startsWith('Musaf'))) return;
      put(
        hours[i],
        text.split(' – ')[0],
        sites[i],
        text,
        i === 14 ? 'Tamid 7:3–4' : frueh && i < 3 ? 'Yoma 1:8; Rambam Temidin 2:11' : 'Tamid 1–7; Yoma 33a',
        i === 14 ? 'levi' : 'priest',
      );
    });
    if (!f.shabbat && !f.yomTov && !c.includes('rh2'))
      put(
        12,
        'Lishkot & Werkstätten',
        'wood',
        'Lagerpflege, textile und handwerkliche Vorbereitung laufen im Hintergrund. Modellaktivität; keine festgelegte historische Uhrzeit.',
        'Middot 2:5; Shekalim 5',
        'worker',
      );
    let hour = c.includes('erevpesach') ? (dateOf(p.iso).getUTCDay() === 5 ? 6.5 : 7.5) : 8.5;
    put(
      sr + hour * sh,
      'Tamid · Nachmittag',
      'altar',
      `Shechita nach ${hour} saisonalen Stunden; Darbringung eine saisonale Stunde später. Anschließend${c.includes('erevpesach') ? ' Korban Pesach.' : ' Abschluss der Nachmittagsdienste.'}`,
      'Pesachim 5:1',
    );
    put(
      sr + (hour + 1) * sh,
      'Darbringung · Nachmittag',
      'altar',
      'Schematische Abschlussphase des Nachmittags-Tamid mit Mincha und Nesachim.',
      'Pesachim 5:1',
    );
    if (c.includes('erevpesach'))
      for (let i = 0; i < 3; i++)
        put(
          sr + (hour + 1.25) * sh + i * KITA.lang,
          `Korban Pesach · Gruppe ${i + 1}`,
          'altar',
          'Drei Kitot mit Hallel; Besucherzahlen und Dauer sind illustrative Modellwerte.',
          'Pesachim 5:5–7',
          'levi',
        );
    // »Das zweite Pessach nicht in drei Gruppen«, aber mit Hallel (Tosefta Pesachim 4:10; Mischna 9:3)
    if (c.includes('pesachsheni'))
      put(
        sr + (hour + 1.25) * sh,
        'Korban Pesach Sheni',
        'altar',
        'Eine einzige Gruppe mit Hallel; Besucherzahl und Dauer sind illustrative Modellwerte.',
        'Bamidbar 9:10–12; Pesachim 9:3; Tosefta Pesachim 4:10',
        'levi',
      );
    put(
      Math.min(ss - 0.4, sr + (hour + 1.1) * sh),
      'Ketoret & Menora · Abend',
      'heichal',
      'Abendliche Heichal-Dienste. Zeit und dargestellte Abfolge sind ein Modell; Einzelheiten folgen unterschiedlichen Shitot.',
      'Yoma 3:5; Rambam Temidin uMusafin 3:1',
    );
  }
  if (c.includes('sukkot')) {
    put(
      sr + 1.85,
      'Nisuch HaMayim',
      'altar',
      'Wasser aus dem Shiloach: 3 Log im beigefügten Datenmodell. Gegossen wird es zugleich mit dem Wein des Tamid am Morgen.',
      'Sukka 4:9',
      'priest',
    );
    if (f.shabbat) e.at(-1).schabbat = true; // dann kommt es aus der Kammer (Sukka 4:10): andere Blickpunkte
    // Am Schabbat nur, wenn der siebte Tag darauf fällt (Sukka 4:3)
    if (!f.shabbat || p.heb.day === 21)
      put(
        12.4,
        'Arava um den Mizbe’ach',
        'altar',
        p.heb.day === 21 ? 'Sieben Umgänge am siebten Tag.' : 'Ein Umgang mit Aravot.',
        'Sukka 4:5',
      );
  }
  if (c.includes('rh'))
    put(
      sr + 3.4,
      'Tekiat Schofar · mit zwei Chazozrot',
      'women',
      'Nach dem Mussaf, vor dem Tor Nikanor: in der Mitte das Schofar, an den Seiten zwei silberne Trompeten. Dreimal Tekia, Terua, Tekia; auch am Schabbat. Uhrzeit und Platz sind Annahmen.',
      'Rosch HaSchana 3:3; 4:1; 4:9; Rambam Schofar 1:2',
    );
  if (c.includes('shavuot')) {
    // Erst, was wegen des Tages kommt, dann, was wegen des Brotes kommt (Rambam, Temidin 9:9). Uhrzeiten: Annahme
    put(
      sr + 2.6,
      'Korbanot der Shtei HaLechem',
      'altar',
      'Zu den zwei Broten, für sich neben dem Musaf: ein Bock, ein Stier, zwei Widder und sieben Lämmer.',
      'Vayikra 23:18–19; Rambam Temidin 8:1; 9:9',
    );
    put(
      sr + 2.9,
      'Shtei HaLechem · zwei Brote und zwei Lämmer',
      'altar',
      'Tenufa der zwei Brote mit den beiden Lämmern der Shelamim, danach Schechita, zweite Tenufa und das Teilen der Brote.',
      'Vayikra 23:17–20; Menachot 5:6; Rambam Temidin 8:11',
    );
  }
  if (c.includes('omer')) {
    // Gebracht und zubereitet wird er in der Nacht (Menachot 10:4); hier, sobald die Tore der Asara offen stehen. Uhrzeit: Annahme
    put(
      sr - 2.6,
      'Omer · Zubereitung in der Nacht',
      'altar',
      'Schlagen mit Rohren, Rösten im Abuw, Ausbreiten im Wind, Mahlen, dreizehn Siebe: ein Isaron bleibt.',
      'Menachot 10:4; Rambam Temidin 7:12',
    );
    put(sr + 2.6, 'Minchat HaOmer', 'altar', DATA.checklisten.omer.schritte[2], 'Vayikra 23:10–14; Menachot 10');
    put(
      sr + 2.65,
      'Keves HaOmer',
      'altar',
      'Das Lamm als Ola, mit doppelter Mincha (zwei Isaron) und einem Viertel Hin Wein.',
      'Vayikra 23:12–13; Menachot 89b; Rambam Temidin 9:9',
    );
  }
  if (f.shabbat) {
    put(
      12.2,
      'Lechem HaPanim · Wechsel',
      'heichal',
      '12 Challot werden ausgewechselt, die Bezichin dargebracht.',
      'Menachot 11:7',
    );
    put(
      13,
      'Mishmar-Wechsel',
      'moked',
      'Morgendienst durch die abgehende, Nachmittagsdienst durch die ankommende Mishmar. Referenz: 12.09.2026 = Yehoyariv (Modellanker).',
      'Sukka 56b',
    );
  }
  for (const [code, title, site, source] of [
    ['tahara', 'Kelim · Tevila nach dem Regel', 'water', 'Chagiga 3:8'],
    ['bau', 'Mizbe’ach · Kalkpflege', 'wood', 'Middot 3:4'],
    ['etzim', 'Kurban Etzim · Holzversorgung', 'wood', 'Ta’anit 4:5'],
    ['shekalim', 'Shekalim · Sammlung', 'stock', 'Shekalim 1:1–3'],
    ['trumah', 'Terumat HaLishka', 'stock', 'Shekalim 3:1–4'],
  ])
    if (c.includes(code)) put(13.3, title, site, f.labels.join(' · '), source, 'worker');
  put(
    ss + 0.55,
    'Tore & Nachtwachen',
    'watch',
    'Übergang zur Nacht: Tore und Wachdienst. Der hebräische Kalendertag wechselt beim modellierten Sonnenuntergang.',
    'Tamid 1:1; Middot 1:1–2',
    'guard',
  );
  const tomorrow = festInfo(addDays(p.iso, 1));
  // Fällt der Schabbat in Sukkot, füllt man am Rüsttag ein goldenes Fass (Sukka 4:10). Uhrzeit: Annahme
  if (tomorrow.shabbat && tomorrow.code.includes('sukkot'))
    put(
      13,
      'Millui HeChavit · Wasser für den Schabbat',
      'altar',
      'Ein goldenes Fass, das kein geheiligtes Gerät ist, wird am Shiloach gefüllt, zugedeckt und in die Kammer am Wassertor gestellt.',
      'Sukka 4:10; Rambam Temidin 10:9',
      'priest',
    );
  // »Am Rüsttag des Schabbat fügt man sechs hinzu« (Sukka 5:5; Rambam, Klei HaMikdasch 7:6). Uhrzeiten: Annahme
  if (tomorrow.shabbat) {
    put(
      ss - 1.5,
      'Erev Shabbat · Ruf zur Ruhe',
      'watch',
      'Drei Tekiot von der Mauer: Auf den Feldern hört man auf, die Läden schließen, man zündet die Lichter an.',
      'Sukka 5:5; Shabbat 35b; Rambam Klei HaMikdash 7:6',
      'priest',
    );
    put(
      ss - 0.3,
      'Erev Shabbat · Shabbat beginnt',
      'watch',
      'Tekia, Terua, Tekia, um Heiliges und Alltägliches zu trennen; dann ruht man.',
      'Sukka 5:5; Shabbat 35b; Rambam Klei HaMikdash 7:6',
      'priest',
    );
  }
  if (tomorrow.code.includes('omer'))
    put(
      ss + 0.75,
      'Ketzirat HaOmer · Schnitt in der Nacht',
      'altar',
      'Drei Boten des Beit Din schneiden mit drei Sicheln in drei Körbe. Auf jede Frage antwortet das Volk dreimal.',
      'Menachot 10:1–3; Rambam Temidin 7:10–11',
    );
  // »Ihr Backen verdrängt weder das Fest noch den Schabbat« (Menachot 11:9; Rambam, Temidin 8:8–9). Uhrzeit: Annahme
  if (backtagZweiBrote(p.iso))
    put(
      sr + 4.5,
      'Backen der zwei Brote',
      'altar',
      'Neuer Weizen: gerieben, gestoßen, gemahlen und durch zwölf Siebe gegeben, dann ein Brot nach dem anderen, mit Sauerteig.',
      'Menachot 11:1–2; 11:9; Rambam Temidin 8:3–10',
    );
  // Private Gelübde bringt man nicht am Fest (Rambam, Chagiga 1:8–10); der Ochse vor dem Zug ist ein Schelamim-Opfer
  if (bikkurimTag(p.iso))
    put(
      sr + 2.75,
      'Bikkurim · der Zug mit den Erstlingen',
      'altar',
      'Der Ochse voraus, die Flöte bis zum Har HaBajit, die Körbe auf der Schulter; im Hof wird gelesen und geschwungen.',
      'Devarim 26:1–11; Bikkurim 3:2–8; Rambam Bikkurim 3–4',
    );
  if (tomorrow.code.includes('sukkot') && !tomorrow.shabbat && !tomorrow.yomTov)
    put(
      ss + 1.2,
      'Simchat Beit HaSho’eva',
      'women',
      'Festliche Nacht in Ezrat Nashim vor dem nächsten Sukkot-Diensttag; Modellnächte ohne Schabbat oder Yom Tov.',
      'Sukka 5:1–4',
      'levi',
    );
  e.sort((a, b) => a.h - b.h);
  if (c.includes('sukkot')) {
    // Das Wasser gießt man noch vor dem Lied. Im Menü beginnt der Dienst, wenn man am Schiloach schöpft (am Schabbat beim
    // goldenen Fass am Wassertor), und das Lied, wenn gegossen ist. anfang behält die Zeit, von der aus gerechnet wird.
    const lied = e.find((x) => /Shir shel Yom/.test(x.title)),
      wasser = e.find((x) => /^Nisuch HaMayim/.test(x.title)),
      { h } = lied;
    Object.assign(wasser, { anfang: wasser.h, h: h - (f.shabbat ? 4 : 759) / 3600 });
    Object.assign(lied, { anfang: h, h: h + 76 / 3600 });
  }
  return e;
}

export { $, SIM_KEY, at, israelNow, makeYear, places, resourceNames, schedule, sourceLinks, sunlight };
