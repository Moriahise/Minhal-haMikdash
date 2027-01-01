// Die Tora-Abschnitte der Wochen und ihre Aufnahmen aus dem Projekt Azara. Hier liegen nur Adressen: Der Ton kommt vom Ort, an dem
// er veröffentlicht ist. Azara selbst nennt zu den eigenen Dateien keine Stimmen; die ganzen Lesungen liest Abe Zami (Sephardic
// Pizmonim Project, Überlieferung aus Aleppo). Es sind keine Stimmen der Gestalten im Saal.
const AZARA = 'https://moriahise.github.io/azara/parashat/',
  PIZMONIM = 'https://www.pizmonim.org/MP3/';
// Name, Datei bei Azara (ohne .mp3), Datei bei Pizmonim (ohne » Full.mp3«)
// prettier-ignore
const LISTE = [
  ['Bereschit', '', 'Bereshit'], ['Noach', 'Parashat Noach', 'Noah'], ['Lech Lecha', 'Parashat Lekh Lekha', 'Lekh Lekha'], ['Wajera', 'Parachat Vayéra', 'Vayera'],
  ['Chajei Sara', '', 'Haye Sarah'], ['Toldot', 'Parshath Toldot', 'Toledot'], ['Wajeze', 'Parshath Wajizeh', 'Vayesse'], ['Wajischlach', 'Parshath Wajishlach', 'Vayishlah'],
  ['Wajeschew', 'Parshath Wajishev', 'Vayesheb'], ['Mikez', 'Parshath Mikez', 'Miqes'], ['Wajigasch', 'Parshath Wjigesh', 'Vayigash'], ['Wajechi', 'Parshath Wajechi', 'Vayehi'],
  ['Schemot', 'Parshath Shemot', 'Shemot'], ['Waera', 'Parshath Waera', 'Vaera'], ['Bo', 'Parshath Bo', 'Bo'], ['Beschalach', 'Parshath BaShelah', 'Beshalah'],
  ['Jitro', 'Parshath Ytro', 'Yitro'], ['Mischpatim', 'Parshath Mishbatim', 'Mishpatim'], ['Teruma', 'Parshath Terumah', 'Terumah'], ['Tezawe', 'Parshath Tetsaveh', 'Tessave'],
  ['Ki Tisa', 'Parshath Ki Tissa', 'Ki Tisa'], ['Wajakhel', 'Parshath Vayakhel', 'Vayaqhel'], ['Pekudei', 'Parashath Pékoudé', 'Pequdei'], ['Wajikra', 'Parshath Vayikra', 'Vayiqra'],
  ['Zaw', 'Parshath Tsav – Shabbat Hagadol', 'Sav'], ['Schemini', 'Parshath Chemini', 'Shemini'], ['Tasria', 'Parshath Tazria', 'Tazria'], ['Mezora', '', 'Mesora'],
  ['Acharei Mot', 'Parshath Acharei Mot', 'Ahare'], ['Kedoschim', '', 'Qedoshim'], ['Emor', 'Parshath Émor', 'Emor'], ['Behar', 'Parshath Behar', 'Behar'],
  ['Bechukotai', '', 'Behuqotai'], ['Bamidbar', 'Parshath Bamidbar', 'Bemidbar'], ['Nasso', '', 'Naso'], ['Behaalotcha', "Paracha Beha'aloté'ha", 'Behaalotekha'],
  ['Schelach Lecha', 'Parachat Chela’h Lecha', 'Shelah'], ['Korach', 'Parachat Korach', 'Qorah'], ['Chukat', 'Parachat Choukat', 'Huqat'], ['Balak', 'Parachat Balak', 'Balaq'],
  ['Pinchas', 'Parachat Pin’has', 'Pinehas'], ['Matot', 'Parachat Matot', 'Matot'], ['Masei', '', 'Masei'], ['Devarim', 'Parachat Devarim', 'Debarim'],
  ['Waetchanan', "Parshat Va'etchanan", 'Vaethanan'], ['Ekew', 'Parashat Ekev', 'Eqeb'], ['Re’eh', 'Parashat Réé', 'Reeh'], ['Schoftim', 'Parashat Shoftim', 'Shofetim'],
  ['Ki Teze', '', 'Ki Tesse'], ['Ki Tawo', 'Parashat Ki Tavo', 'Ki Tabo'], ['Nizawim', '', 'Nissabim'], ['Wajelech', '', 'Vayelekh'], ['Haasinu', '', 'Haazinu'],
];
export const ABSCHNITTE = LISTE.map(([name, kurz, ganz]) => ({
  name,
  kurz: kurz && AZARA + encodeURIComponent(kurz) + '.mp3',
  ganz: PIZMONIM + encodeURIComponent(ganz) + '%20Full.mp3',
}));
/** Gesungenes aus dem Gebet, aus dem Projekt Azara */
export const GESANG = [
  ['Mismor LeDawid', "Mizmor L'Dovid"],
  ['Kaddisch', 'Kaddish Pessach El Elyon'],
  ['Hawdala', 'Havdala'],
].map(([name, datei]) => ({ name, url: AZARA + encodeURIComponent(datei) + '.mp3' }));
export const HERKUNFT = {
  azara: ['Projekt Azara', 'https://moriahise.github.io/azara/'],
  pizmonim: ['Sephardic Pizmonim Project', 'https://www.pizmonim.org/section.php?maqam=Pentateuch'],
};

// ---------- Welcher Abschnitt an welchem Schabbat ----------
const FORM = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }); // prettier-ignore
const TAG = 86400000;
/** Tage seit 1970 → [Tag, Monat] des jüdischen Kalenders */
const jued = (t) => {
  const o = Object.fromEntries(FORM.formatToParts(new Date(t * TAG)).map((p) => [p.type, p.value]));
  return [+o.day, o.month];
};
/** Feiertage im Land Israel, an denen am Schabbat nicht der Abschnitt der Woche gelesen wird */
const fest = ([d, m]) =>
  (m === 'Tishri' && (d < 3 || d === 10 || (d > 14 && d < 23))) ||
  (m === 'Nisan' && d > 14 && d < 22) ||
  (m === 'Sivan' && d === 6);
/** Die Schabbatot von einem Simchat Tora bis zum nächsten: Map Tag → Nummern der Abschnitte */
function jahr(simchat) {
  const S = [];
  let schalt = false,
    vorPessach = 0,
    nachNeujahr = 0;
  for (let t = simchat + 1; ; t++) {
    const h = jued(t);
    if (h[1] === 'Adar I') schalt = true;
    if (h[1] === 'Tishri' && h[0] === 22) break;
    if (new Date(t * TAG).getUTCDay() !== 6) continue;
    if (!fest(h)) S.push(t);
    if (h[1] === 'Nisan' && h[0] < 15) vorPessach = S.length;
    if (h[1] === 'Tishri' && h[0] < 15 && !fest(h)) nachNeujahr++;
  }
  // So viele Paare liest man zusammen, damit die Runde aufgeht: zuerst die mit fester Regel, dann der Reihe nach
  const paare = new Set();
  if (nachNeujahr < 2) paare.add(50); // Nizawim und Wajelech
  if (!schalt && vorPessach < 25) paare.add(21); // Wajakhel und Pekudei: Zaw steht vor Pessach
  for (const p of [41, 26, 28, 31]) if (LISTE.length - paare.size > S.length) paare.add(p);
  const plan = new Map();
  let n = 0;
  for (const t of S) {
    plan.set(t, paare.has(n) ? [n, n + 1] : [n]);
    n += paare.has(n) ? 2 : 1;
  }
  return plan;
}
const jahre = new Map();
/** Der nächste gelesene Wochenabschnitt ab einem Tag (Date): Nummern in ABSCHNITTE */
export function wochenabschnitt(datum = new Date()) {
  const t0 = Math.floor(Date.UTC(datum.getFullYear(), datum.getMonth(), datum.getDate()) / TAG);
  for (let t = t0; t < t0 + 40; t++) {
    if (new Date(t * TAG).getUTCDay() !== 6 || fest(jued(t))) continue;
    let s = t;
    while (String(jued(s)) !== '22,Tishri') s--;
    if (!jahre.has(s)) jahre.set(s, jahr(s));
    return jahre.get(s).get(t);
  }
  return [0];
}
