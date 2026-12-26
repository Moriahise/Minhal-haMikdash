// Der Morgen des Kohen im Rechenkern (npm run test:kohen): die vier Lose, der Gang zur Asche, Regeln, Zeiten der
// Tagesordnung. Reines Node, kein Server.
import { SAETZE, ZAHLEN } from '../src/dienste/vier-lose.js';
import { quellenFehler } from '../src/dienste/schema.js';
import { erzeugeGelaende } from '../src/kern/gelaende.js';
import { SCHRITT, erzeugeKern, pruefsumme } from '../src/kern/kern.js';
import { ausweichen, erzeugeWege } from '../src/kern/wege.js';
import { ANDERE, GANG, HAUFEN, ICH, MEMUNE, beiWem, erzeugeKohen, fingerreihe, gasit, imKreis, lageDesKohen } from '../src/kern/rollen/kohen.js'; // prettier-ignore
import { haelt } from '../src/kern/zugang.js';
import { ALTAR } from '../src/mikdash/masse.js';
import { TORSTAND } from '../src/mikdash/tore.js';
import { tagesplan } from '../src/simulation/kalender.js';
import { schedule, sunlight } from '../src/simulation/tagesablauf.js';

let zahl = 0,
  fehler = 0;
const pruefe = (name, ja, mehr = '') => {
  zahl++;
  if (ja) return;
  fehler++;
  if (fehler < 40) console.log('FEHLT', name, typeof mehr === 'string' ? mehr : JSON.stringify(mehr));
};
const WELT = Object.fromEntries(
  ['mischna', 'rambam'].map((kammern) => {
    const g = erzeugeGelaende({ kammern, torOffen: TORSTAND.zu });
    return [kammern, { g, w: erzeugeWege(g) }];
  }),
);
function kernFuer({ kammern = 'mischna', startwert = 1, ...o } = {}) {
  const r = erzeugeKohen({ kammern, ...o }),
    { g, w } = WELT[kammern];
  return erzeugeKern({
    gelaende: r.gelaende(g),
    wege: { weg: w.weg, ausweichen },
    startwert,
    figuren: r.figuren,
    regeln: [r.regel],
    befehle: r.befehle,
  });
}
const weit = (a, [x, y]) => Math.hypot(a.x - x, a.y - y);

/** Spielt durch. wahl(lage, k) = Knopf statt des ersten; @returns alles, was geschah, und alle Lagen in ihrer Folge */
function spiele(o, wahl = () => null, dauer = 700, jeSchritt = () => {}) {
  const k = kernFuer(o),
    geschah = [],
    lagen = [];
  let gewartet = 0;
  for (let i = 0; i < dauer / SCHRITT; i++) {
    for (const e of k.schritt()) geschah.push({ ...e, t: i * SCHRITT });
    const l = lageDesKohen(k.zustand);
    if (lagen.at(-1)?.lage !== l.lage) {
      lagen.push({ lage: l.lage, knopf: l.knopf, zweiter: l.zweiter, station: l.station, t: i * SCHRITT });
      gewartet = 0;
    }
    jeSchritt(k, l);
    if (l.lage === 'fertig' || l.knopf === 'beenden') break;
    if (l.knopf && ++gewartet % 6 === 3) {
      const was = wahl(l, k) ?? (l.knopf === 'voraus' ? null : l.knopf);
      if (was) k.befehl({ art: 'kohen', wer: ICH, was });
    }
  }
  return { k, z: k.zustand, w: k.zustand.kohen, geschah, lagen, hat: (l) => lagen.some((e) => e.lage === l) };
}

// ---------- Das Los selbst ----------
{
  const w = { ring: ['a', 'b', 'c'], beginn: 1, finger: { a: 1, b: 2, c: 1 }, zahl: 0 };
  pruefe('Finger der Reihe nach, vom ersten an', fingerreihe(w).join('') === 'bbca');
  pruefe('gezählt werden Finger, nicht Menschen (Joma 22b)', [1, 2, 3, 4, 5, 80].map((n) => beiWem(w, n)).join('') === 'bbcaba'); // prettier-ignore
}
for (const s of Object.values(SAETZE)) pruefe(`Satz ${s.he}: Quelle`, !quellenFehler(s.quelle), quellenFehler(s.quelle) ?? ''); // prettier-ignore

/** Der Ausgang stimmt mit der Rechnung überein, und jeder kann gewinnen. */
const treffer = new Map(),
  LOSE_JE = 150;
let nichtAusgemacht = 0;
for (let n = 0; n < LOSE_JE; n++) {
  const { w, geschah } = spiele(
    { los: 4, startwert: n * 7919 + 13 },
    (l) => (l.lage === 'zaehlen' ? 'voraus' : l.zweiter && n % 2 ? l.zweiter : null),
    60,
  );
  treffer.set(w.gewinner, (treffer.get(w.gewinner) ?? 0) + 1);
  if (beiWem(w, w.zahl) !== w.gewinner || w.zahl !== ZAHLEN[n % 2]) nichtAusgemacht++;
  if (w.finger[ICH] !== 1 + (n % 2) || Object.values(w.finger).some((f) => f !== 1 && f !== 2)) nichtAusgemacht++;
  if (geschah.some((e) => /abgelehnt|haengt|keinWeg/.test(e.art))) nichtAusgemacht++;
}
pruefe(
  `${LOSE_JE} Lose: Ergebnis ist nachrechenbar, eigene Finger zählen mit`,
  !nichtAusgemacht,
  String(nichtAusgemacht),
);
pruefe('Lose: der Spieler gewinnt manchmal, aber selten', treffer.get(ICH) >= 1 && treffer.get(ICH) < LOSE_JE / 6, String(treffer.get(ICH))); // prettier-ignore
pruefe('Lose: es trifft viele verschiedene', treffer.size > 16, String(treffer.size));

// ---------- Erstes Los: die ganze Nacht, in beiden Lagen der Kammern ----------
const FOLGE = [
  'liegt',
  'tewila',
  'klopft',
  'ruf',
  'schluessel',
  'friede',
  'kreis',
  'mizneffet',
  'zahl',
  'finger',
  'zaehlen',
];
const ASCHE = GANG.flatMap((s) => s.tut);
const RECHTS_HERAUF = (ALTAR.rampe.x0 + ALTAR.rampe.x1) / 2;
const summen = new Set();
for (const [kammern, startwert, gruppe, ende] of [
  ['mischna', 1, 'ost', 'tauschen'],
  ['mischna', 4, 'west', 'warten'],
  ['rambam', 2, 'west', 'tauschen'],
  ['rambam', 3, 'ost', 'warten'],
]) {
  const name = `${kammern}, ${gruppe}, ${ende}`,
    waehle = (l) =>
      l.lage === 'schluessel' ? gruppe : l.lage === 'verloren' ? ende : l.lage === 'gewonnen' ? 'gewand' : null;
  let drin = 0,
    falsch = 0,
    auf = [],
    ab = [],
    imFeuer = 0,
    maxTraege = 0;
  const lauf = spiele({ kammern, startwert }, waehle, 700, (k) => {
      const { figuren: f, kohen: w } = k.zustand;
      if (!w.getaucht && f[ICH].y > -16) drin++; // im heiligen Teil, ohne untergetaucht zu sein
      const wer = w.gang && f[w.gang.wer];
      if (!wer) return;
      const [x0, x1] = [ALTAR.rampe.x0, ALTAR.rampe.x1],
        aufRampe = wer.y > 100 && wer.y < 118 && wer.x > x0 && wer.x < x1;
      if (aufRampe) (w.glut ? ab : auf).push(wer.x);
      if (w.glut !== (wer.prop === 'machta' && w.glut)) falsch++;
      maxTraege = Math.max(maxTraege, Object.values(f).filter((g) => [g.prop].flat().includes('machta')).length);
      // Niemand sonst zwischen Ulam und Altar oder auf dem Altar, solange er dient (Tamid 1:4)
      if (!w.unten)
        for (const id of [MEMUNE, ...ANDERE, ICH]) if (f[id] !== wer && f[id].x < 160 && f[id].y > 40) imFeuer++;
    }),
    { w, geschah, lagen, z } = lauf,
    tage = geschah.filter((e) => e.art === 'getan' && e.wer === w.gang.wer && ASCHE.includes(e.was)).map((e) => e.was),
    stellen = FOLGE.map((l) => lagen.findIndex((e) => e.lage === l));
  pruefe(`${name}: endet`, w.phase === 'fertig', lagen.at(-1));
  pruefe(
    `${name}: Reihenfolge der Nacht`,
    stellen.every((s, i) => s >= 0 && (!i || s > stellen[i - 1])),
    stellen,
  );
  pruefe(`${name}: Asche in der Folge der Mischna`, tage.length >= ASCHE.length - 1 && tage.every((was, i) => was === ASCHE[i]), tage); // prettier-ignore
  pruefe(`${name}: nie ungetaucht im Hof`, !drin, String(drin));
  pruefe(`${name}: rechts hinauf, links hinab (Sewachim 6:3)`, auf.length > 10 && ab.length > 10 && auf.every((x) => x > RECHTS_HERAUF) && ab.every((x) => x < RECHTS_HERAUF), [Math.min(...auf), Math.max(...ab), auf.length, ab.length]); // prettier-ignore
  pruefe(`${name}: allein beim Dienst`, !imFeuer && maxTraege === 1, [imFeuer, maxTraege]);
  pruefe(`${name}: Schaufel und Glut passen zusammen`, !falsch, String(falsch));
  pruefe(
    `${name}: die Asche liegt neben der Rampe`,
    w.haufen && HAUFEN[0] > ALTAR.rampe.x1 && HAUFEN[0] < ALTAR.rampe.x1 + 1.6,
  );
  pruefe(`${name}: das Rad ist zu hören`, geschah.filter((e) => e.art === 'klang' && e.klang === 'rad').length === 1);
  pruefe(
    `${name}: geklopft`,
    geschah.some((e) => e.art === 'klang' && e.klang === 'stab'),
  );
  pruefe(`${name}: Brüder laufen erst, wenn er unten ist (Tamid 2:1)`, geschah.findIndex((e) => e.art === 'unten') > geschah.findIndex((e) => e.was === 'asche-heben' && e.art === 'getan')); // prettier-ignore
  pruefe(`${name}: nichts abgelehnt, überall ein Weg`, !geschah.some((e) => /abgelehnt|keinWeg/.test(e.art)), geschah.filter((e) => /abgelehnt|keinWeg/.test(e.art)).slice(0, 4)); // prettier-ignore
  const hing = geschah.filter((e) => e.art === 'haengt');
  pruefe(`${name}: niemand bleibt lange hängen`, hing.length <= 12 && !hing.some((e) => e.wer === ICH), hing.length + ' ' + JSON.stringify(hing.slice(0, 3))); // prettier-ignore
  pruefe(`${name}: Hände und Füße geheiligt`, w.geheiligt && z.figuren[ICH]);
  pruefe(`${name}: Dauer ohne Springen vertretbar`, lagen.at(-1).t < 480, String(lagen.at(-1).t));
  summen.add(pruefsumme(z));
}
pruefe('jeder Lauf ist ein anderer', summen.size === 4);
{
  const lauf = () => pruefsumme(spiele({ startwert: 9 }, (l) => (l.lage === 'verloren' ? 'warten' : null), 300).z);
  pruefe('gleicher Startwert, gleicher Morgen', lauf() === lauf());
}
// Springen, wo es angeboten wird
{
  const { w, lagen, geschah } = spiele({ startwert: 6 }, (l) => (l.knopf === 'voraus' ? 'voraus' : l.lage === 'verloren' ? 'warten' : null)); // prettier-ignore
  pruefe('mit Springen: endet viel früher', w.phase === 'fertig' && lagen.at(-1).t < 230, lagen.at(-1));
  pruefe(
    'mit Springen: das Rad gehört dazu',
    geschah.some((e) => e.klang === 'rad') && lagen.some((l) => l.lage === 'gehoert'),
  );
  pruefe('mit Springen: die Asche liegt da', w.haufen || w.glut);
}

// ---------- Regeln ----------
{
  const k = kernFuer();
  for (let i = 0; i < 20; i++) k.schritt();
  k.befehl({ art: 'kohen', wer: ICH, was: 'aufstehen' });
  for (let i = 0; i < 90; i++) k.schritt();
  let regel = null;
  k.befehl({ art: 'geheZu', wer: ICH, ziel: [33.3, -9] });
  for (let i = 0; i < 400; i++) for (const e of k.schritt()) if (e.art === 'angehalten') regel ??= e.regel;
  pruefe('ungetaucht: an den Mosaiksteinen ist Schluss (Joma 3:3)', (regel?.id ?? regel) === 'ungetaucht' && k.zustand.figuren[ICH].y < -14.5, [regel, k.zustand.figuren[ICH].y]); // prettier-ignore
  pruefe('ungetaucht: der Ausweg wird genannt', lageDesKohen(k.zustand).lage !== 'liegt');
  const abgelehnt = [];
  for (const was of ['tauchen', 'oeffnen', 'gewand', 'eins', 'rad', 'los2', 'unsinn', 'schaufel-nehmen', 'warten']) {
    k.befehl({ art: 'kohen', wer: ICH, was });
    abgelehnt.push(k.schritt().some((e) => e.art === 'abgelehnt'));
  }
  pruefe('was gerade nicht an der Reihe ist, geschieht nicht', abgelehnt.every(Boolean), abgelehnt);
}
pruefe('Zugang: getaucht darf in den Hof, ungetaucht nicht', !haelt({ herkunft: 'kohen', anlass: 'dienst', getaucht: true }, 'kohanim') && haelt({ herkunft: 'kohen', anlass: 'dienst', getaucht: false }, 'jisrael')?.id === 'ungetaucht'); // prettier-ignore
// Wer nach der Schaufel greift, ehe er sich geheiligt hat
{
  let gegriffen = false,
    zurueck = 0;
  const { w, hat, geschah } = spiele({ startwert: 3 }, (l, k) => {
    if (l.lage === 'verloren') return 'tauschen';
    if (l.lage === 'greifen') return ((gegriffen = true), 'greifen');
    if (l.lage === 'gehen' && l.station === 'kijor' && !gegriffen) {
      const [x, y] = GANG[1].ort;
      if (!k.zustand.figuren[ICH].auftrag) k.befehl({ art: 'geheZu', wer: ICH, ziel: [x, y + 1] });
      return 'aufstehen'; // wird abgelehnt: Man geht selbst
    }
    if (l.lage === 'folge') zurueck++;
    return null;
  });
  pruefe('ungeheiligt: Folge als Text, dann noch einmal', gegriffen && hat('folge') && zurueck > 0 && w.irrtum === 1, [gegriffen, w.irrtum]); // prettier-ignore
  pruefe('ungeheiligt: danach gelingt es', w.phase === 'fertig' && w.geheiligt, w.phase);
  pruefe(
    'ungeheiligt: die Folge steht im Dienstblatt',
    geschah.some((e) => e.art === 'folge' && e.id === 'ungeheiligt'),
  );
}
// Kein Feuer am Schabbat, Jom Kippur nur das erste Los
{
  let fackel = 0,
    mit = 0;
  const zaehle = (o) => (k) => (o === 'ohne' ? (fackel += traegt(k)) : (mit = Math.max(mit, traegt(k)))),
    traegt = (k) => Object.values(k.zustand.figuren).filter((f) => f.prop === 'fackel').length;
  const jk = spiele({ fackeln: false, jomKippur: true, startwert: 5 }, (l) => (l.lage === 'verloren' ? 'tauschen' : l.knopf), 420, zaehle('ohne')); // prettier-ignore
  spiele({ startwert: 5 }, () => null, 120, zaehle('mit'));
  pruefe('Schabbat und Jom Kippur: niemand trägt eine Fackel', !fackel, String(fackel));
  pruefe('sonst zwei Fackeln, eine je Gruppe (Tamid 1:3)', mit === 2, String(mit));
  jk.k.befehl({ art: 'kohen', wer: ICH, was: 'los2' });
  pruefe(
    'Jom Kippur: kein zweites Los',
    jk.w.phase === 'fertig' && jk.k.schritt().some((e) => e.art === 'abgelehnt'),
    jk.w.phase,
  );
}

// ---------- Zweites bis viertes Los ----------
for (const kammern of ['mischna', 'rambam']) {
  const raum = gasit(kammern);
  let dienste = 0,
    ohne = 0;
  for (let n = 0; n < 12; n++) {
    const { w, z, geschah } = spiele({ los: 2, kammern, startwert: n + 1 }, (l, k) => (/^los/.test(l.knopf) ? 'halt' : null), 45); // prettier-ignore
    w.dienst >= 0 ? dienste++ : ohne++;
    const platz = (w.ring.indexOf(ICH) - w.ring.indexOf(w.gewinner) + 22) % 22;
    pruefe(
      `${kammern}, zweites Los ${n}: die Zwölf neben dem Gewinner (Joma 2:3)`,
      w.dienst === (platz < 13 ? platz : -1),
    );
    pruefe(`${kammern}, zweites Los ${n}: alle bleiben in der Gasit`, [ICH, MEMUNE, ...ANDERE].every((id) => weit(z.figuren[id], raum.mitte) < 12)); // prettier-ignore
    pruefe(`${kammern}, zweites Los ${n}: niemand hängt`, !geschah.some((e) => /haengt|keinWeg/.test(e.art)));
  }
  pruefe(`${kammern}: beim zweiten Los hat man oft, aber nicht immer einen Dienst`, dienste > 1 && ohne > 1, [
    dienste,
    ohne,
  ]);
  for (const antwort of ['neu', 'alt']) {
    const { w, lagen, geschah } = spiele({ los: 3, kammern, startwert: 8 }, (l) => (l.lage === 'aufruf' ? antwort : /^los/.test(l.knopf) ? 'halt' : null), 60); // prettier-ignore
    pruefe(`${kammern}, drittes Los, ${antwort}: nur Neue im Kreis (Joma 2:4)`, w.ring.length === 9 && w.ring.includes(ICH) === (antwort === 'neu')); // prettier-ignore
    pruefe(`${kammern}, drittes Los, ${antwort}: endet`, !!w.gewinner && w.ring.includes(w.gewinner), lagen.at(-1));
    pruefe(
      `${kammern}, drittes Los, ${antwort}: gerufen`,
      geschah.some((e) => e.art === 'sagt' && e.satz === 'neue'),
    );
    pruefe(`${kammern}, drittes Los, ${antwort}: niemand hängt`, !geschah.some((e) => /haengt|keinWeg/.test(e.art)));
  }
  // Vom ersten bis zum vierten Los in einem Zug
  const { w, lagen } = spiele({ los: 1, kammern, startwert: 12 }, (l) => (l.lage === 'verloren' && l.zweiter ? 'warten' : l.knopf === 'voraus' ? 'voraus' : null), 300), // prettier-ignore
    k = spiele({ los: 2, kammern, startwert: 12 }, (l) => (l.lage === 'zaehlen' ? 'voraus' : null), 200);
  pruefe(`${kammern}: nach dem ersten geht es weiter`, w.phase === 'fertig', lagen.at(-1));
  pruefe(
    `${kammern}: vom zweiten bis zum vierten`,
    k.w.los === 4 && k.lagen.at(-1).knopf === 'beenden',
    k.lagen.at(-1),
  );
  // Plätze im Kreis: frei, Abstand, Blick zur Mitte
  for (const n of [9, 22]) {
    const l = Array.from({ length: n }, (_, i) => imKreis(i, n, raum.mitte));
    pruefe(
      `${kammern}: ${n} Plätze sind frei`,
      l.every(([x, y]) => !WELT[kammern].g.stoesst(x, y, WELT[kammern].g.boden(x, y), { r: 0.45 })),
    );
    pruefe(`${kammern}: ${n} stehen nicht ineinander`, l.every(([x, y], i) => l.every(([a, b], j) => i === j || Math.hypot(a - x, b - y) > 1.3))); // prettier-ignore
  }
  pruefe(`${kammern}: Abseits ist frei`, raum.abseits.every(([x, y]) => !WELT[kammern].g.stoesst(x, y, WELT[kammern].g.boden(x, y), { r: 0.4 }))); // prettier-ignore
}

// ---------- Tagesordnung (Joma 1:8) ----------
for (const [iso, art] of [
  ['2026-06-10', 'werktag'],
  ['2026-06-13', 'werktag'],
  ['2026-05-22', 'fest'],
  ['2026-04-02', 'fest'],
  ['2026-04-05', 'fest'],
  ['2026-09-28', 'fest'],
  ['2026-10-03', 'fest'],
  ['2026-09-21', 'jk'],
]) {
  const l = schedule(tagesplan(iso)),
    h = (r) => l.find((e) => r.test(e.title))?.h,
    [eins, asche, holz, zwei] = [/Payis 1/, /Terumat HaDeshen$/, /Sidur Ma.aracha/, /Payis 2/].map(h),
    { rise } = sunlight(iso);
  pruefe(`${iso}: Los, Asche, Holz in dieser Folge`, eins < asche && asche < holz && (art === 'jk' || holz < zwei), [eins, asche, holz, zwei]); // prettier-ignore
  pruefe(`${iso}: ${art === 'werktag' ? 'kurz vor dem Morgen' : 'schon in der Nacht'}`, art === 'werktag' ? rise - eins < 2 : eins < 1); // prettier-ignore
  pruefe(`${iso}: die übrigen Lose ${art === 'jk' ? 'fallen aus' : 'bleiben am Morgen'}`, art === 'jk' ? zwei === undefined : rise - zwei < 1.2 && h(/Payis 3/) > zwei); // prettier-ignore
}

console.log(fehler ? `${fehler} von ${zahl} Prüfungen fehlgeschlagen` : `Kohen in Ordnung: ${zahl} Prüfungen`);
process.exit(fehler ? 1 : 0);
