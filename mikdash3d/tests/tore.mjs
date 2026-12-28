// Prüft, wann die Tore offen stehen (src/mikdash/tore.js, torzeiten.js), wer dann noch wohin kommt, und welche man hört.
// Aufruf: node tests/tore.mjs (ohne Browser). Dass die Dienste nie durch ein geschlossenes Tor gehen, prüft ablauf.mjs.
import { erzeugeGelaende } from '../src/kern/gelaende.js';
import { erzeugeWege } from '../src/kern/wege.js';
import { bewegteTore } from '../src/mikdash/torwechsel.js';
import { PFORTE, TORSTAND, istOffen } from '../src/mikdash/tore.js';
import { hahnenruf, torstand, torzeiten } from '../src/mikdash/torzeiten.js';
import { addDays, festInfo } from '../src/simulation/kalender.js';
import { sunlight } from '../src/simulation/tagesablauf.js';

let n = 0,
  fehler = 0;
function pruefe(name, ok, zusatz = '') {
  n++;
  if (!ok) fehler++;
  console.log(`${ok ? 'ok   ' : 'FEHLT'} ${name}${ok || zusatz === '' ? '' : ' → ' + JSON.stringify(zusatz)}`);
}
const gelaende = Object.fromEntries(
  Object.entries(TORSTAND).map(([k, torOffen]) => [k, erzeugeGelaende({ torOffen })]),
);

// ---------- Zeiten über vierzehn Monate ----------
const schlecht = { folge: [], wechsel: [], hahn: [], nacht: [], morgen: [] };
for (let i = 0, d = '2025-12-01'; i < 420; i++, d = addDays(d, 1)) {
  const t = torzeiten(d),
    { rise, set } = sunlight(d),
    code = festInfo(d).code;
  if (!(t.hof < t.haus && t.haus < t.hausZu && t.hausZu < t.hofZu && t.hofZu < 24)) schlecht.folge.push(d);
  const folge = [];
  for (let h = 0; h < 24; h += 1 / 60) if (torstand(d, h) !== folge.at(-1)) folge.push(torstand(d, h));
  // Am 14. Nissan schließen sich die Tore hinter jeder der drei Gruppen, am 14. Ijar hinter der einen (Pessachim 5:5)
  const gruppen = code.includes('erevpesach') ? 3 : code.includes('pesachsheni') ? 1 : 0,
    soll = [t.vorher, 'hof', 'offen', ...Array(gruppen).fill(['pessach', 'offen']).flat(), 'hof', t.nachher];
  if (folge.join() !== soll.join()) schlecht.wechsel.push([d, folge]);
  // An den Wallfahrtsfesten und am Jom Kippur ist die Asara vor dem Hahnenruf voll (Joma 1:8), sonst öffnet man später.
  const frueh = code.some((c) => /^(pesach|shavuot|sukkot|sa|yk)$/.test(c));
  if (t.hof < hahnenruf(d) !== frueh) schlecht.hahn.push(d);
  if (torstand(d, 0) !== torzeiten(addDays(d, -1)).nachher) schlecht.nacht.push(d);
  if (!(t.haus < rise + 0.4 || code.includes('yk')) || t.hausZu < set) schlecht.morgen.push(d);
}
pruefe('jeden Tag: Höfe, Haus, Haus zu, Höfe zu', !schlecht.folge.length, schlecht.folge.slice(0, 4));
pruefe(
  'jeden Tag fünf Zustände in dieser Folge, an Pessach dazu die Gruppen',
  !schlecht.wechsel.length,
  schlecht.wechsel.slice(0, 4),
);
pruefe('vor dem Hahnenruf offen genau an Regalim und Jom Kippur', !schlecht.hahn.length, schlecht.hahn.slice(0, 4));
pruefe('über Mitternacht ändert sich nichts', !schlecht.nacht.length, schlecht.nacht.slice(0, 4));
pruefe('das Haus: vor dem Tamid auf, nach Sonnenuntergang zu', !schlecht.morgen.length, schlecht.morgen.slice(0, 4));
pruefe('Nacht der Simchat Beit HaSchoewa', torstand('2026-09-27', 23) === 'feier', torstand('2026-09-27', 23));

// ---------- Wer wohin kommt ----------
const ASARA = [170, 100],
  NASCHIM = [260, 67.5],
  MOKED = [35, -9],
  BERG = [300, 300],
  weg = (stand, a, b) => erzeugeWege(gelaende[stand]).weg(a, b) !== null;
pruefe('am Tag: von der Ezrat Naschim in die Asara', weg('offen', NASCHIM, ASARA));
pruefe('nachts nicht', !weg('zu', NASCHIM, ASARA));
pruefe('nachts auch nicht vom Berg', !weg('zu', BERG, ASARA));
pruefe('nachts in den Hof der Frauen (Annahme: Osttor offen)', weg('zu', BERG, NASCHIM));
pruefe('nachts vom Beit HaMoked durch das Pförtchen (Middot 1:7)', weg('zu', MOKED, ASARA));
pruefe('in der Festnacht durch das obere Tor', weg('feier', NASCHIM, ASARA));
{
  const G = gelaende.zu,
    durch = (x) => {
      let p = { x, y: 2, z: G.boden(x, 2) };
      for (let i = 0; i < 60; i++) p = G.bewege(p, 0, -0.14);
      return p.y < -5;
    };
  pruefe('durch die Öffnung des Pförtchens kommt man', durch((PFORTE.x0 + PFORTE.x1) / 2));
  pruefe('durch die geschlossenen Flügel daneben nicht', ![30.6, 36.5, 39].some(durch));
}
for (const [stand, G] of Object.entries(gelaende))
  pruefe(
    `Zustand »${stand}«: Gelände und Tabelle nennen dieselben Tore`,
    G.tore.every((t) => t.offen === istOffen(TORSTAND[stand], t.id, t.id !== 'tadi')),
    G.tore.map((t) => [t.id, t.offen]),
  );

// ---------- Was man hört ----------
const ids = (von, nach, ort) =>
  bewegteTore(gelaende.offen.tore, von, nach, ort).map((t) => t.id + (t.auf ? ' auf' : ' zu'));
pruefe(
  'morgens das große Tor des Heichal',
  ids('hof', 'offen', NASCHIM).join() === 'heichal auf',
  ids('hof', 'offen', NASCHIM),
);
pruefe('abends das nächste zuerst', ids('hof', 'zu', [225, 67.5])[0] === 'nikanor zu', ids('hof', 'zu', [225, 67.5]));
pruefe('höchstens drei zugleich', ids('hof', 'zu', ASARA).length === 3);
pruefe('das ungenutzte Tadi hört man nie', !ids('zu', 'hof', [150, -110]).some((t) => /tadi/.test(t)));

console.log(`Tore: ${n} Prüfungen, ${fehler} Fehler`);
process.exit(fehler ? 1 : 0);
