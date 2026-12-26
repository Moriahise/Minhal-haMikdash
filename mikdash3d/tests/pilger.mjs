// Der Weg des Pilgers im Rechenkern (npm run test:pilger): Zugangsregeln, alle Personen, alle Wege. Reines Node, kein Server.
import { quellenFehler } from '../src/dienste/schema.js';
import blatt, { LINKS, SAETZE } from '../src/dienste/pilgerweg.js';
import { erzeugeGelaende } from '../src/kern/gelaende.js';
import { SCHRITT, erzeugeKern, pruefsumme } from '../src/kern/kern.js';
import { ausweichen, erzeugeWege } from '../src/kern/wege.js';
import { ICH, PERSONEN, erzeugePilger, lageDesPilgers, stationenFuer } from '../src/kern/rollen/pilger.js';
import { REGELN, haelt, regelZu, zugangsstufe } from '../src/kern/zugang.js';
import { STUFEN, rang } from '../src/mikdash/kedusha.js';

let zahl = 0,
  fehler = 0;
const pruefe = (name, ja, mehr = '') => {
  zahl++;
  if (ja) return;
  fehler++;
  if (fehler < 40) console.log('FEHLT', name, typeof mehr === 'string' ? mehr : JSON.stringify(mehr));
};
const G = erzeugeGelaende({}),
  W = erzeugeWege(G);

// ---------- Zugang (Kelim 1:6–9) ----------
for (const r of REGELN) {
  pruefe(`${r.id}: Quelle lesbar`, !quellenFehler(r.quelle), quellenFehler(r.quelle) ?? '');
  pruefe(`${r.id}: Stufe, Grund und Ausweg`, rang(r.ab) >= 0 && r.grund.length > 20 && r.dann.length > 15);
}
const KOHEN = { herkunft: 'kohen', anlass: 'dienst', geheiligt: true };
for (const [wer, mensch, bis, regel] of [
  ['wer Zaraat hat', { herkunft: 'jisrael', zustand: 'mezora' }, 'land', 'mezora'],
  ['Saw', { herkunft: 'jisrael', zustand: 'saw' }, 'jerusalem', 'saw'],
  ['Wöchnerin aus Kohanim', { herkunft: 'kohen', frau: true, zustand: 'saw' }, 'jerusalem', 'saw'],
  ['Besucher aus den Völkern', { herkunft: 'nichtjude' }, 'berg', 'nichtjude'],
  ['Unreiner durch einen Toten', { herkunft: 'jisrael', zustand: 'met' }, 'berg', 'met'],
  ['Kohen, unrein durch einen Toten', { ...KOHEN, zustand: 'met' }, 'berg', 'met'],
  ['Tewul Jom', { herkunft: 'jisrael', zustand: 'tewul-jom' }, 'chel', 'tewul-jom'],
  ['Sühnopfer fehlt', { herkunft: 'jisrael', zustand: 'mechussar' }, 'nashim', 'mechussar'],
  ['Frau', { herkunft: 'jisrael', frau: true }, 'nashim', 'frau'],
  ['Frau mit Korban', { herkunft: 'jisrael', frau: true, anlass: 'korban' }, 'kohanim', 'kein-kohen'],
  ['Jisrael', { herkunft: 'jisrael' }, 'jisrael', 'jisrael'],
  ['Jisrael mit Korban', { herkunft: 'jisrael', anlass: 'korban' }, 'kohanim', 'kein-kohen'],
  ['Levi beim Dienst', { herkunft: 'levi', anlass: 'dienst' }, 'kohanim', 'kein-kohen'],
  ['Kohen mit Makel', { ...KOHEN, makel: true }, 'kohanim', 'makel'],
  ['Kohen, ungewaschen', { herkunft: 'kohen', anlass: 'dienst' }, 'ulam-altar', 'ungewaschen'],
  ['Kohen ohne Dienst', { herkunft: 'kohen', geheiligt: true }, 'ulam-altar', 'ohne-dienst'],
  ['Kohen beim Dienst', KOHEN, 'heichal', 'kodaschim'],
  ['Kohen Gadol am Werktag', { ...KOHEN, herkunft: 'kohen-gadol' }, 'heichal', 'kodaschim'],
  ['Kohen an Jom Kippur', { ...KOHEN, jomKippur: true }, 'heichal', 'kodaschim'],
  ['Kohen Gadol an Jom Kippur', { ...KOHEN, herkunft: 'kohen-gadol', jomKippur: true }, 'kodaschim', null],
]) {
  STUFEN.forEach((s, i) => {
    const r = haelt(mensch, s.id);
    pruefe(`${wer} · ${s.name}`, i <= rang(bis) ? !r : r?.id === regel, r?.id ?? 'frei');
  });
}
pruefe('südliche Hälfte des Beit HaMoked zählt wie der Hof', zugangsstufe(35, -10) === 'jisrael');
pruefe('hinter dem Soreg beginnt der Chel', zugangsstufe(350, 67.5) === 'chel' && zugangsstufe(354, 67.5) === 'berg');
pruefe('nördliche Hälfte nicht', zugangsstufe(35, -20) === 'chel');

// ---------- Texte ----------
for (const [id, l] of Object.entries(LINKS))
  for (const s of [l.antwort, l.wunsch]) pruefe(`Satz ${id}: Quelle`, !quellenFehler(s.quelle) && /[א-ת]/.test(s.he));
pruefe('Frage: Quelle', !quellenFehler(SAETZE.frage.quelle));
pruefe('das Blatt nennt den Weg', blatt.id === 'pilgerweg');

// ---------- Der Weg ----------
function gang(person, startwert = 1, tore = 'offen') {
  const { figuren, regel, befehle, gelaende } = erzeugePilger({ person });
  const kern = erzeugeKern({
    gelaende: gelaende(G),
    wege: { weg: W.weg, ausweichen },
    tore,
    startwert,
    figuren,
    regeln: [regel],
    befehle,
  });
  const g = {
    kern,
    alle: [],
    verboten: [],
    tu: (was) => kern.befehl({ art: 'pilger', wer: ICH, was }),
    schritt() {
      const e = kern.schritt();
      g.alle.push(...e);
      const f = kern.zustand.figuren[ICH],
        r = haelt(PERSONEN.find((p) => p.id === person).mensch, zugangsstufe(f.x, f.y));
      if (r) g.verboten.push([f.x, f.y, r.id]);
      return e;
    },
    get lage() {
      return lageDesPilgers(kern.zustand);
    },
    get ich() {
      return kern.zustand.figuren[ICH];
    },
  };
  return g;
}
const HAENGT = new Set(['haengt', 'keinWeg', 'abgelehnt']);
/** Drückt immer nur den einen Knopf. zuFuss = nichts abkürzen; die Tekia kommt 20 s, nachdem er im Hof steht. */
function knopfspieler(g, zuFuss, sekunden = 1500) {
  const lagen = new Set();
  let steht = 0;
  for (let i = 0; i < sekunden / SCHRITT; i++) {
    const { lage, knopf } = g.lage;
    lagen.add(lage);
    if (lage === 'gesang' && ++steht === 400) g.tu('tekia');
    if (i % 7 === 0 && knopf && !(zuFuss && knopf === 'voraus')) g.tu(knopf);
    for (const e of g.schritt()) if (HAENGT.has(e.art) && e.wer === ICH) (g.haenger ??= []).push(e);
    if (g.lage.lage === 'ende') return { lagen, zeit: i * SCHRITT };
  }
  return { lagen, zeit: Infinity };
}
const ERWARTET = {
  jisrael: ['gesang', 'tekia', 'niederwerfen', 'gebeugt', 'rueckwaerts'],
  jisraelitin: ['gesang', 'tekia', 'niederwerfen', 'gebeugt'],
  mechussar: ['gesang', 'tekia', 'niederwerfen', 'gebeugt'],
  'tewul-jom': ['chel', 'beten'],
  met: ['dank'],
  fremder: ['beten'],
  trauer: ['gefragt', 'redet', 'beten'],
  krank: ['gefragt', 'redet', 'beten'],
  verlust: ['gefragt', 'redet', 'beten'],
  bann: ['gefragt', 'redet', 'beten'],
};
for (const p of PERSONEN) {
  for (const s of stationenFuer(p.id)) {
    const [x, y] = s.ort;
    pruefe(`${p.id}/${s.id}: dort kann man stehen`, !G.stoesst(x, y, G.boden(x, y)), s.ort);
    pruefe(`${p.id}/${s.id}: dort darf er stehen`, !haelt(p.mensch, zugangsstufe(x, y)), zugangsstufe(x, y));
  }
  for (const zuFuss of [false, true]) {
    const g = gang(p.id),
      { lagen, zeit } = knopfspieler(g, zuFuss),
      wie = `${p.id}${zuFuss ? ' zu Fuß' : ''}`;
    pruefe(`${wie}: kommt ans Ende`, zeit < Infinity, [g.lage, g.ich.x, g.ich.y]);
    pruefe(`${wie}: hängt nirgends`, !g.haenger, g.haenger ?? '');
    pruefe(`${wie}: nie auf einer verbotenen Stufe`, !g.verboten.length, g.verboten[0] ?? '');
    pruefe(`${wie}: alle Lagen`, ERWARTET[p.id].every((l) => lagen.has(l)), [...lagen]); // prettier-ignore
    pruefe(`${wie}: nicht angehalten`, !g.alle.some((e) => e.art === 'angehalten'));
    if (!zuFuss) pruefe(`${wie}: abgekürzt unter fünf Minuten`, zeit < 300, zeit);
    const saetze = g.alle.filter((e) => e.art === 'sagt').map((e) => e.satz);
    pruefe(`${wie}: Gespräch`, saetze.join() === (p.links ? 'frage,antwort,wunsch' : ''), saetze);
  }
}
// Rechts herum oder links herum: Wo kommt er zuerst vorbei?
for (const [person, seite] of [
  ['jisrael', 'ost'],
  ['trauer', 'west'],
]) {
  // prettier-ignore
  const g = gang(person);
  let zuerst = null;
  g.kern.laufe(0);
  for (let i = 0; i < 700 / SCHRITT && !zuerst; i++) {
    if (i % 7 === 0 && g.lage.knopf && g.lage.knopf !== 'voraus') g.tu(g.lage.knopf);
    g.schritt();
    if (g.ich.x > 330) zuerst = 'ost';
    if (g.ich.x < -30) zuerst = 'west';
  }
  pruefe(`${person} geht ${seite === 'ost' ? 'rechts' : 'links'} herum`, zuerst === seite, zuerst ?? '');
}
{
  // Mit Stab und Schuhen
  const g = gang('jisrael');
  g.kern.befehl({ wer: ICH, art: 'geheZu', ziel: [190, 340] });
  for (let i = 0; i < 200; i++) g.schritt();
  pruefe('mit Stab kommt er nicht durch das Tor', g.ich.y >= 385.9, g.ich.y);
  pruefe('und erfährt es', g.alle.some((e) => e.art === 'angehalten' && e.regel === 'stab') && g.lage.lage === 'halt');
  pruefe('der Knopf hilft', g.lage.knopf === 'ablegen');
  pruefe('und danach geht es weiter', knopfspieler(g, false).zeit < Infinity);
}
{
  // Wer ohne Grund links herum geht, wird gefragt und kehrt um.
  const g = gang('jisrael');
  for (let i = 0; i < 400 && g.lage.lage !== 'gehen'; i++) {
    if (i % 7 === 0 && g.lage.knopf) g.tu(g.lage.knopf);
    g.schritt();
  }
  g.kern.befehl({ wer: ICH, art: 'geheZu', ziel: [40, 340] });
  for (let i = 0; i < 1600 && g.lage.lage !== 'verirrt'; i++) g.schritt();
  pruefe('links herum ohne Grund: Er wird gefragt', g.lage.lage === 'verirrt' && g.lage.knopf === 'umkehren', g.lage);
  g.tu('umkehren');
  for (let i = 0; i < 1500; i++) g.schritt();
  pruefe('und kehrt um', g.ich.x > 220, g.ich.x);
  pruefe('und kommt ans Ende', knopfspieler(g, false).zeit < Infinity, g.lage);
}
// Jeder versucht, geradewegs überallhin zu kommen: Er endet an seiner Grenze und erfährt die richtige Regel.
const GRENZE = { jisrael: 'jisrael', jisraelitin: 'frau', mechussar: 'mechussar', 'tewul-jom': 'tewul-jom', met: 'met', fremder: 'nichtjude' }; // prettier-ignore
for (const [person, regel] of Object.entries(GRENZE)) {
  const g = gang(person);
  for (let i = 0; i < 400 && g.lage.lage !== 'gehen'; i++) {
    if (i % 7 === 0 && g.lage.knopf) g.tu(g.lage.knopf);
    g.schritt();
  }
  g.tu('voraus');
  g.schritt();
  for (const ziel of [
    [150, 55],
    [131, 67.5],
    [35, -10],
    [176, 20],
  ]) {
    // prettier-ignore
    g.kern.befehl({ wer: ICH, art: 'geheZu', ziel, tempo: 5.8 });
    for (let i = 0; i < 2600; i++) if (g.schritt().some((e) => e.art === 'angehalten')) break;
    for (let i = 0; i < 30; i++) g.schritt();
  }
  // Mit der Taste gegen die Grenze drücken
  for (let i = 0; i < 300; i++) {
    g.kern.befehl({ wer: ICH, art: 'gehe', vx: -5.8, vy: 0.3 * (i % 5), d: -1.5 });
    g.schritt();
  }
  const regeln = new Set(g.alle.filter((e) => e.art === 'angehalten').map((e) => e.regel));
  pruefe(`${person}: an der Grenze angehalten`, regeln.size === 1 && regeln.has(regel), [...regeln]);
  pruefe(`${person}: nie darüber hinaus`, !g.verboten.length, g.verboten[0] ?? '');
  pruefe(`${person}: die Regel hat einen Text`, !!regelZu(regel)?.grund);
}
{
  // Falsche Knöpfe zur falschen Zeit ändern nichts.
  const g = gang('jisrael');
  for (const was of ['abwischen', 'dank', 'niederwerfen', 'voraus', 'antworten', 'hinausgehen', 'fliegen']) g.tu(was);
  const e = g.schritt().filter((x) => x.art === 'abgelehnt');
  pruefe('Unpassendes wird abgelehnt', e.length === 7, e);
  // Gleiche Befehle, gleicher Verlauf; auch nach Speichern und Laden
  const [a, b] = [gang('trauer', 7), gang('trauer', 7)];
  let gleich = true;
  for (let i = 0; i < 5000; i++) {
    if (i % 7 === 0 && a.lage.knopf) (a.tu(a.lage.knopf), b.tu(b.lage.knopf));
    a.schritt();
    b.schritt();
    if (i === 1500) b.kern.lade(JSON.parse(JSON.stringify(b.kern.zustand)));
    if (i % 50 === 0) gleich &&= pruefsumme(a.kern.zustand) === pruefsumme(b.kern.zustand);
  }
  pruefe('wiederholbar', gleich);
}
console.log(fehler ? `${fehler} von ${zahl} Prüfungen fehlgeschlagen` : `Pilgerweg in Ordnung: ${zahl} Prüfungen`);
process.exit(fehler ? 1 : 0);
