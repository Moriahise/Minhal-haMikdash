// Prüft alle Dienstblätter in src/dienste/ und druckt sie lesbar aus: Ablauf, Quellen, Annahmen.
// Aufruf: node werkzeuge/dienstpruefung.mjs            alle Blätter
//         node werkzeuge/dienstpruefung.mjs --kurz     nur eine Zeile je Blatt und die Fehler
//         node werkzeuge/dienstpruefung.mjs <Ordner>   Blätter an einem anderen Ort
// Endet mit Fehler, sobald ein Blatt abgelehnt wird.
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { zerlege } from '../src/daten/quellenangabe.js';
import { nenntGottesnamen, ORTE, pruefeBlatt, TAGE, ZEITEN } from '../src/dienste/schema.js';

const KEIN_BLATT = new Set(['schema.js']);
const liste = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]);

/** Liest und prüft alle Blätter eines Ordners: [{ datei, blatt, maengel }] */
export async function pruefeOrdner(ordner) {
  const erg = [];
  for (const datei of readdirSync(ordner).sort()) {
    if (!datei.endsWith('.js') || KEIN_BLATT.has(datei)) continue;
    const pfad = path.join(ordner, datei),
      text = readFileSync(pfad, 'utf8'),
      maengel = [];
    let blatt = null;
    if (/^\s*import\b|\bimport\s*\(|\brequire\s*\(/m.test(text))
      maengel.push({ wo: datei, fehler: 'ein Blatt ist reine Daten und führt nichts ein (import)' });
    else
      try {
        blatt = (await import(pathToFileURL(pfad).href)).default;
        maengel.push(...pruefeBlatt(blatt));
        if (blatt?.id !== datei.slice(0, -3))
          maengel.push({ wo: 'id', fehler: `»${blatt?.id}« muss wie die Datei heißen: ${datei.slice(0, -3)}` });
      } catch (f) {
        maengel.push({ wo: datei, fehler: `lässt sich nicht lesen: ${f.message}` });
      }
    // Auch in Anmerkungen der Datei steht der Name nicht
    if (nenntGottesnamen(text) && !maengel.some((m) => /Gottesname/.test(m.fehler)))
      maengel.push({ wo: datei, fehler: 'der Gottesname steht ausgeschrieben in einer Anmerkung' });
    erg.push({ datei, blatt, maengel });
  }
  return erg;
}

/** Alle Belege eines Blatts mit ihrem Weg: { quellen: [[wo, Stelle]], annahmen: [[wo, Text]] } */
export function belege(blatt) {
  const quellen = [],
    annahmen = [];
  (function gehe(x, wo) {
    if (!x || typeof x !== 'object') return;
    if (typeof x.quelle === 'string') for (const q of zerlege(x.quelle)) quellen.push([wo, q.text]);
    if (typeof x.annahme === 'string') annahmen.push([wo, x.annahme]);
    for (const [k, v] of Object.entries(x)) {
      const n = Array.isArray(x) && typeof v?.id === 'string' ? v.id : k;
      gehe(v, wo ? `${wo}.${n}` : n);
    }
  })(blatt, '');
  if (blatt.dauerAnnahme) annahmen.push(['alle Dauern', blatt.dauerAnnahme]);
  return { quellen, annahmen };
}

function umbruch(text, einzug, breite = 116) {
  const zeilen = [''];
  for (const w of String(text).split(/\s+/))
    if (zeilen.at(-1).length + w.length + 1 > breite - einzug.length) zeilen.push(w);
    else zeilen[zeilen.length - 1] += (zeilen.at(-1) ? ' ' : '') + w;
  return zeilen.map((z) => einzug + z).join('\n');
}
const zeitName = (um) => (typeof um === 'number' ? `${um}. Tagesstunde` : ZEITEN[um].name);
const sekunden = (d) => (d === undefined ? '' : ` (${d.sekunden ?? d} s)`);

function drucke(b) {
  const { quellen, annahmen } = belege(b),
    name = (r) => b.rollen[r].name,
    nr = new Map(b.ablauf.map((s, i) => [s.id, i + 1])),
    nenne = (ids) =>
      liste(ids)
        .map((id) => (nr.has(id) ? `Schritt ${nr.get(id)}` : (b.ereignisse?.[id]?.text ?? id)))
        .join(' und '),
    fall = (w) => (w === 'sonst' ? 'sonst' : `wenn ${nr.has(w) ? nenne(w) : (TAGE[w] ?? ZEITEN[w]?.name ?? nenne(w))}`),
    zu = (z) => (z === 'ende' ? 'Ende' : nenne(z));
  console.log(`\n${b.name} · ${b.he}\n${umbruch(b.kurz, '  ')}\n\n  Beginn`);
  for (const x of b.beginn)
    console.log(umbruch(`${x.an ? TAGE[x.an] + ': ' : ''}${zeitName(x.um)}${x.text ? ', ' + x.text : ''}`, '    '));
  console.log('\n  Rollen');
  for (const r of Object.values(b.rollen))
    console.log(
      `    ${r.anzahl.zahl ?? r.anzahl} × ${r.name} · ${r.he}${r.gewaehlt ? ` – einer von ihnen, bestimmt durch ${nenne(r.gewaehlt.durch)}` : ''}`,
    );
  console.log('\n  Ablauf');
  b.ablauf.forEach((s, i) => {
    const wann = [
      s.nach && `nach ${nenne(s.nach)}`,
      s.mit && `zugleich mit ${nenne(s.mit)}`,
      s.um !== undefined && `ab ${zeitName(s.um)}`,
    ].filter(Boolean);
    const wo = s.ort
      ? ORTE[s.ort].name
      : s.reihum
        ? `beim Nächsten: ${name(s.reihum)}`
        : s.bei
          ? `bei: ${name(s.bei)}`
          : 'am Posten';
    console.log(
      `    ${String(i + 1).padStart(2)}  ${liste(s.wer).map(name).join(' + ')} – ${wo}${wann.length ? ` – ${wann.join(', ')}` : ''}`,
    );
    console.log(umbruch(s.tut + sekunden(s.dauer), '          '));
    if (s.sagt) console.log(umbruch(`»${s.sagt.de}« ${s.sagt.he}`, '          '));
    if (s.sonst)
      console.log(
        umbruch(
          `${s.braucht ? `braucht ${nenne(s.braucht)}` : ''}${s.frist ? ` binnen${sekunden(s.frist)}` : ''}; sonst: ${b.folgen[s.sonst].name}`.trim(),
          '          ',
        ),
      );
    if (Array.isArray(s.weiter)) for (const f of s.weiter) console.log(`          ${fall(f.wenn)} → ${zu(f.zu)}`);
    else if (s.weiter) console.log(`          weiter mit ${zu(s.weiter)}`);
    console.log(umbruch(`[${s.quelle || 'Annahme'}]`, '          '));
  });
  if (b.folgen) console.log('\n  Folgen');
  for (const f of Object.values(b.folgen || {}))
    console.log(
      umbruch(
        `${f.name} (${f.art === 'text' ? 'nur Text' : f.art}): ${f.geschieht} [${f.quelle || 'Annahme'}]`,
        '    ',
      ),
      ...liste(f.sagt).map((r) => `\n${umbruch(`${name(r.wer)}: »${r.de}« ${r.he}`, '      ')}`),
    );
  const streit = [];
  (function gehe(x) {
    if (!x || typeof x !== 'object') return;
    if (Array.isArray(x.meinungen)) streit.push(x.meinungen);
    Object.values(x).forEach(gehe);
  })(b);
  if (streit.length) console.log('\n  Meinungen (* = gezeigt)');
  for (const m of streit)
    for (const x of m) console.log(umbruch(`${x.gezeigt ? '*' : '–'} ${x.wer}: ${x.sagt} [${x.quelle}]`, '    '));
  console.log('\n  Annahmen');
  for (const [wo, t] of annahmen) console.log(umbruch(`${wo}: ${t}`, '    '));
  console.log(`\n  Stellen: ${[...new Set(quellen.map((q) => q[1]))].length} verschiedene`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const kurz = process.argv.includes('--kurz'),
    ordner =
      process.argv.slice(2).find((a) => !a.startsWith('--')) ||
      fileURLToPath(new URL('../src/dienste/', import.meta.url));
  const alle = await pruefeOrdner(path.resolve(ordner));
  if (!kurz) for (const { blatt, maengel } of alle) if (!maengel.length) drucke(blatt);
  console.log('');
  for (const { datei, blatt, maengel } of alle)
    if (maengel.length) {
      console.log(`ABGELEHNT  ${datei}: ${maengel.length} Fehler`);
      for (const m of maengel) console.log(umbruch(`${m.wo}: ${m.fehler}`, '    '));
    } else {
      const { quellen, annahmen } = belege(blatt);
      console.log(
        `ok  ${datei}: ${blatt.ablauf.length} Schritte, ${Object.keys(blatt.rollen).length} Rollen, ${quellen.length} Quellenangaben, ${annahmen.length} Annahmen`,
      );
    }
  if (!alle.length) console.log('Keine Dienstblätter gefunden.');
  process.exit(!alle.length || alle.some((a) => a.maengel.length) ? 1 : 0);
}
