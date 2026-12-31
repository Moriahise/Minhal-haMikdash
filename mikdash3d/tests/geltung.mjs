// Prüft die Geltungsblätter (src/geltung/): Jedes Thema und jedes Dienstblatt hat eines, jedes nennt Damals, Heute und
// Künftig mit Quellen und beim Heute den Tag; ein Blatt, dem davon etwas fehlt, wird abgelehnt. Ohne Browser.
// Aufruf: node tests/geltung.mjs
import { readdirSync, readFileSync } from 'node:fs';
import { BLATTNAMEN, ZEITEN, ZUM_DIENSTBLATT, ZUM_THEMA, bildzeit } from '../src/daten/geltung.js';
import { zerlege } from '../src/daten/quellenangabe.js';
import { GELTUNG } from '../src/geltung/alle.js';
import { KURZ, pruefeGeltung } from '../src/geltung/schema.js';

let n = 0,
  fehler = 0;
const pruefe = (ok, text, dazu = '') => {
  n++;
  if (ok) return;
  fehler++;
  console.log('FALSCH', text, dazu);
};
const gleich = (text, ist, soll) =>
  pruefe(JSON.stringify(ist) === JSON.stringify(soll), text, JSON.stringify({ ist, soll }));
const namen = (ordner, ohne) =>
  readdirSync(new URL(ordner, import.meta.url)).map((f) => f.replace('.js', '')).filter((f) => !ohne.includes(f)).sort(); // prettier-ignore

// ---------- Die echten Blätter ----------
for (const b of GELTUNG) {
  for (const m of pruefeGeltung(b)) pruefe(false, `${b.id} ${m.wo}:`, m.fehler);
  pruefe(BLATTNAMEN[b.id] === b.name, `${b.id}: Name in daten/geltung.js`, BLATTNAMEN[b.id]);
}
const kennungen = GELTUNG.map((b) => b.id);
gleich('Reihenfolge und Kennungen wie in daten/geltung.js', kennungen, Object.keys(BLATTNAMEN));
gleich('jede Datei steht in alle.js und heißt wie ihr Blatt', namen('../src/geltung/', ['schema', 'alle']), [...kennungen].sort()); // prettier-ignore

// ---------- Kein Thema und kein Dienst ohne Blatt ----------
const themen = [
  ...readFileSync(new URL('../src/oberflaechen/themen/themen.js', import.meta.url), 'utf8').matchAll(
    /^ {2}\['([a-z]+)', '/gm,
  ),
].map((m) => m[1]);
pruefe(themen.length >= 11, 'Themenliste gelesen', themen);
gleich('jedes Thema hat ein Geltungsblatt', Object.keys(ZUM_THEMA).sort(), [...themen].sort());
gleich('jedes Dienstblatt hat ein Geltungsblatt', Object.keys(ZUM_DIENSTBLATT).sort(), namen('../src/dienste/', ['schema'])); // prettier-ignore
for (const [von, id] of [...Object.entries(ZUM_THEMA), ...Object.entries(ZUM_DIENSTBLATT)])
  pruefe(kennungen.includes(id), `${von}: das Geltungsblatt »${id}« gibt es nicht`);
for (const [thema, id] of Object.entries(ZUM_THEMA)) {
  const kuenftig = /künftige, die zehnte/.test(GELTUNG.find((b) => b.id === id).bild);
  gleich(`${thema}: Zeit des Bildes`, bildzeit(thema), kuenftig ? 'kuenftig' : 'damals');
}

// ---------- Die neuen Bücher führen zur richtigen Stelle ----------
for (const [angabe, ziel] of [
  ['Schulchan Aruch, Orach Chajim 94:1', 'Shulchan_Arukh,_Orach_Chayim.94.1'],
  ['Schulchan Aruch, Jore Dea 331:19', "Shulchan_Arukh,_Yoreh_De'ah.331.19"],
  ['Mischna Berura 561:5', 'Mishnah_Berurah.561.5'],
  ['Sefer HaChinuch 410', 'Sefer_HaChinukh.410'],
  ['Raawad zu Rambam, Beit HaBechira 6:14', 'Hasagot_HaRaavad_on_Mishneh_Torah,_The_Chosen_Temple.6.14'],
  ['Bawa Batra 122a', 'Bava_Batra.122a'],
  ['Edujot 8:6', 'Mishnah_Eduyot.8.6'],
  ['Terumot 4:3', 'Mishnah_Terumot.4.3'],
  ['Rambam, Terumot 1:5', 'Mishneh_Torah,_Heave_Offerings.1.5'],
  ['Wajikra Rabba 9:7', 'Vayikra_Rabbah.9.7'],
  ['Maleachi 3:4', 'Malachi.3.4'],
]) {
  const q = zerlege(angabe);
  gleich(`${angabe}`, q.map((x) => decodeURIComponent(x.adresse ?? '').split('.org/')[1]), [ziel]); // prettier-ignore
}

// ---------- Kaputte Blätter ----------
const gutes = GELTUNG.find((b) => b.heute.praxis && b.kuenftig.punkte.some((p) => p.meinungen));
pruefe(gutes, 'ein Blatt mit Praxis und Meinungen für die Proben');
const NAME = String.fromCharCode(0x5d9, 0x5d4, 0x5d5, 0x5d4);
for (const [was, kaputt, wo] of [
  ...Object.keys(ZEITEN).map((z) => [`ohne »${z}«`, (b) => delete b[z], z]),
  ['ohne Punkte', (b) => (b.kuenftig.punkte = []), 'kuenftig.punkte'],
  ['ohne Kurzfassung', (b) => delete b.damals.kurz, 'damals.kurz'],
  ['Kurzfassung zu lang', (b) => (b.damals.kurz = 'x'.repeat(KURZ + 1)), 'damals.kurz'],
  ['unbekannte Lage', (b) => (b.heute.lage = 'vielleicht'), 'heute.lage'],
  ['ohne Quelle', (b) => delete b.damals.punkte[0].quelle, 'damals.punkte[0]'],
  ['unlesbare Quelle', (b) => (b.damals.punkte[0].quelle = 'irgendwo'), 'damals.punkte[0].quelle'],
  ['nur ein Buch genannt', (b) => (b.damals.punkte[0].quelle = 'Joma'), 'damals.punkte[0].quelle'],
  ['Heute ohne Tag', (b) => delete b.heute.stand, 'heute.stand'],
  ['Tag, den es nicht gibt', (b) => (b.heute.stand = '2026-02-30'), 'heute.stand'],
  ['Handhabung ohne Seite', (b) => delete b.heute.praxis[0].seite, 'heute.praxis[0].seite'],
  ['Handhabung ohne sichere Adresse', (b) => (b.heute.praxis[0].adresse = 'http://a.b/'), 'heute.praxis[0].adresse'],
  ['Meldung nach dem Nachsehen', (b) => (b.heute.praxis[0].vom = '2099-01-01'), 'heute.praxis[0].vom'],
  ['nur eine Meinung', (b) => (b.kuenftig.punkte.find((p) => p.meinungen).meinungen.length = 1), 'meinungen'],
  ['Meinung ohne Quelle', (b) => delete b.kuenftig.punkte.find((p) => p.meinungen).meinungen[0].quelle, 'quelle'],
  ['Meinung hervorgehoben', (b) => (b.kuenftig.punkte.find((p) => p.meinungen).meinungen[0].gezeigt = true), 'gezeigt'],
  ['Feld verschrieben', (b) => (b.kuenftig.punkt = []), 'kuenftig.punkt'],
  ['Gottesname ausgeschrieben', (b) => (b.damals.punkte[0].text += ` ${NAME}`), 'blatt'],
]) {
  const b = structuredClone(gutes);
  kaputt(b);
  const m = pruefeGeltung(b);
  pruefe(m.some((x) => x.wo.endsWith(wo)), `abgelehnt: ${was}`, JSON.stringify(m)); // prettier-ignore
}

// Was älter als ein Jahr ist, gehört noch einmal nachgesehen; das hält nichts auf.
const alt = GELTUNG.filter((b) => Date.now() - new Date(b.heute.stand) > 366 * 864e5).map((b) => b.id);
if (alt.length) console.log(`Hinweis: »Heute« zuletzt vor über einem Jahr nachgesehen: ${alt.join(', ')}`);
console.log(`Geltung: ${GELTUNG.length} Blätter, ${n} geprüft, ${fehler} Fehler`);
process.exit(fehler ? 1 : 0);
