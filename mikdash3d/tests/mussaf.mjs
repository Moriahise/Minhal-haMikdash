// Prüft den Mussaf an Schabbat, Rosch Chodesch und Pessach und das Lamm des Omer ohne Bild: Stimmen die Tiere mit Bamidbar 28 überein, halten Blut, Glieder,
// Fettteile, Mehl, Lewona und Wein ihre Reihenfolge ein, bringen acht ein Lamm, elf einen Widder, vierundzwanzig einen Stier,
// und liegen die Glieder da, wo sie liegen sollen? Dazu die Verweise auf die Dienstblätter und die ausgearbeiteten Seiten.
// Start: npm run test:mussaf   (NETZ=1 ruft auch die Seiten auf)
import { readFileSync, readdirSync } from 'node:fs';
import { BLATTNAME, blaetterZumDienst, seitenZumBlatt, seitenZumDienst } from '../src/daten/ausarbeitungen.js';
import { ALTAR } from '../src/mikdash/masse.js';
import {
  KOHANIM,
  LAST,
  mussafWein,
  mussafplan,
  nesachimZahl,
  omerlamm,
  rampenplatz,
  randplatz,
} from '../src/mikdash/mussaf.js';
import { addDays, mussafVon, tagesplan } from '../src/simulation/kalender.js';
import '../src/simulation/tagesablauf.js'; // legt die Einstellungen an

let gut = 0;
const maengel = [];
const pruefe = (ok, was) => (ok ? gut++ : maengel.push(was));
const gleich = (a, b, was) => pruefe(JSON.stringify(a) === JSON.stringify(b), `${was}: ${JSON.stringify(a)}`);
const steigt = (l, was) => pruefe(l.every((z, i) => Number.isFinite(z) && (!i || z >= l[i - 1])), `${was}: ${l.map((z) => z?.toFixed(1))}`); // prettier-ignore
const ordne = (o) => ['par', 'ayil', 'keves', 'seir'].map((k) => o?.[k] ?? 0);

// ---------- Die Tiere: drei Jahre, jeder Tag (Bamidbar 28:9–24) ----------
const zahl = { schabbat: 0, rosch: 0, beide: 0, pessach: 0, sieben: new Set() };
for (let i = 0; i < 1096; i++) {
  const iso = addDays('2026-01-01', i),
    plan = tagesplan(iso),
    code = plan.fest.code,
    teile = mussafVon(plan),
    pessach = code.includes('pesach'), // die sieben Tage, 15. bis 21. Nissan
    nur = pessach || code.every((c) => c === 'shabbat' || c === 'rc'),
    da = (teile ?? []).map((t) => t.was);
  if (!nur) continue;
  if (pessach) zahl.sieben.add(plan.heb.day);
  const soll = [code.includes('shabbat') && 'schabbat', code.includes('rc') && 'rosch', pessach && 'pessach'].filter(
    Boolean,
  );
  gleich(da, soll, `${iso}: Mussaf, Schabbat vor dem Fest (Sewachim 10:1)`);
  for (const { was, tiere } of teile ?? []) {
    zahl[was]++;
    gleich(ordne(tiere), was === 'schabbat' ? [0, 0, 2, 0] : [2, 1, 7, 1], `${iso}: Tiere ${was}`);
  }
  if (da.length === 2 && !pessach) zahl.beide++;
  gleich(blaetterZumDienst('Musafim', plan), soll.map((w) => ({ schabbat: 'mussaf-schabbat', rosch: 'mussaf-rosch-chodesch', pessach: 'mussaf-pessach' })[w]), `${iso}: Dienstblätter`); // prettier-ignore
}
pruefe(zahl.schabbat > 80 && zahl.rosch > 25 && zahl.beide > 2, `zu wenige Tage geprüft: ${JSON.stringify(zahl)}`);
gleich([zahl.pessach, [...zahl.sieben].sort().join()], [21, '15,16,17,18,19,20,21'], 'sieben Tage Pessach in drei Jahren (Bamidbar 28:24)'); // prettier-ignore

// ---------- Wie viele Kohanim (Joma 2:5–7; Rambam, Maasse HaKorbanot 6:10–19) ----------
for (const [tier, n] of Object.entries(KOHANIM)) gleich(LAST[tier].length + 2 * nesachimZahl([tier]), n, `Kohanim für ${tier}`); // prettier-ignore
gleich(2 * KOHANIM.par + KOHANIM.ayil + 7 * KOHANIM.keves, 115, 'alle Olot von Rosch Chodesch');

// ---------- Der Ablauf ----------
const SCHABBAT = { was: 'schabbat', tiere: { keves: 2 } },
  ROSCH = { was: 'rosch', tiere: { par: 2, ayil: 1, keves: 7, seir: 1 } },
  PESSACH = { ...ROSCH, was: 'pessach' },
  R = ALTAR.rampe;
for (const [stufe, D] of [
  ['Ruhig', 252],
  ['Echtzeit', 2520],
])
  // prettier-ignore
  for (const [tag, teile] of Object.entries({ Schabbat: [SCHABBAT], 'Rosch Chodesch': [ROSCH], beide: [SCHABBAT, ROSCH], Pessach: [PESSACH], 'Schabbat an Pessach': [SCHABBAT, PESSACH] })) {
    const wo = `${tag}, ${stufe}`,
      schalen = teile[0] === SCHABBAT ? 1e5 + 9000 : null,
      P = mussafplan({ a: 1e5, D }, teile, schalen),
      wein = mussafWein(P, P.lied + 30);
    const { schabbat: s, rosch, pessach } = P,
      r = rosch ?? pessach;
    if (s) {
      for (const [k, p] of [s.erst, s.zweit].entries())
        steigt([s.da[k], p.zeit.nordost, p.zeit.suedwest, p.zeit.rest, s.offen, s.bis], `${wo}: Lamm ${k + 1}, Blut vor dem Enthäuten`); // prettier-ignore
      pruefe(s.erst.zeit.rest < s.da[1], `${wo}: erst das Blut des ersten Lamms, dann das zweite`);
      gleich([s.sieben.length, s.werfer.length], [7, 14], `${wo}: Träger und Werfer`);
      s.sieben.forEach((p, i) => {
        for (const k of [0, 1]) steigt([s.bis, p.zeit['nimmt' + k], p.zeit['legt' + k], s.werfer[k * 7 + i].zeit.nimmt, s.werfer[k * 7 + i].zeit.wirft], `${wo}: Teil ${i} von Lamm ${k + 1}`); // prettier-ignore
      });
      // Untere Hälfte der Rampe, im Osten (Rambam, Temidin 6:3)
      for (const w of s.sieben) {
        const stand = w.linie.filter(([x, y]) => x > R.x0 && x < R.x1 && y > ALTAR.y1 && y < R.y1);
        pruefe(stand.length && stand.every(([x, y]) => x > (R.x0 + R.x1) / 2 && y > (ALTAR.y1 + R.y1) / 2), `${wo}: Glieder nicht auf der unteren Hälfte im Osten`); // prettier-ignore
      }
      pruefe(wein[0].zeit.giesst > schalen, `${wo}: der Wein vor der Lewona (Rambam, Temidin 6:11)`);
    }
    if (r) {
      const bock = r.liste[0],
        olot = r.liste.slice(1);
      gleich(r.liste.map((t) => t.tier), ['seir', 'par', 'par', 'ayil', ...Array(7).fill('keves')], `${wo}: Reihe der Tiere`); // prettier-ignore
      if (s) pruefe(r.a >= s.frei, `${wo}: Rosch Chodesch vor dem Ende des Schabbat`);
      steigt(['suedost', 'nordost', 'nordwest', 'suedwest'].map((h) => bock.blut.zeit[h]), `${wo}: vier Hörner (Sewachim 5:3)`); // prettier-ignore
      steigt([bock.blut.zeit.suedwest, ...olot.map((t) => t.blut.zeit.nordost)], `${wo}: das Blut der Chatat zuerst (Sewachim 10:2)`); // prettier-ignore
      for (const t of olot) steigt([t.da, t.blut.zeit.nordost, t.blut.zeit.suedwest, t.offen, t.bis], `${wo}: ${t.tier}, Blut vor dem Enthäuten`); // prettier-ignore
      pruefe(olot.every((t) => t.haken === null || t.klein), `${wo}: ein Stier hängt (Maasse HaKorbanot 6:5)`);
      gleich([r.traeger.length, r.mehl.length, wein.length - (s ? 2 : 0)], [85, 15, 15], `${wo}: Glieder, Mehl, Wein`);
      const legt = r.traeger.map((p) => p.zeit.legt),
        feuer = r.wirft.map((z) => z.wirft);
      pruefe(Math.max(...legt) < Math.min(...feuer), `${wo}: ins Feuer, ehe alles oben liegt`);
      steigt([Math.max(...feuer), r.emurim[0].zeit.wirft, ...r.mehl.map((p) => p.zeit.wirft), wein[0].zeit.giesst], `${wo}: Glieder, Fettteile, Mehl, Wein`); // prettier-ignore
      // An Pessach auf der unteren Hälfte der Rampe, im Osten, wie bei jedem Mussaf außer Rosch Chodesch (Temidin 6:3)
      if (pessach)
        for (let i = 0; i < 85; i++) {
          const [x, y] = rampenplatz(i, 85).liegt;
          pruefe(x > (R.x0 + R.x1) / 2 && x < R.x1 && y > (ALTAR.y1 + R.y1) / 2 && y < R.y1, `${wo}: Glied ${i} nicht auf der unteren Hälfte im Osten`); // prettier-ignore
          pruefe(r.traeger.some((w) => w.linie.some(([a, b]) => Math.hypot(a - x, b - y) < 1.4)), `${wo}: Glied ${i}, kein Träger kommt hin`); // prettier-ignore
        }
      // Zwischen Horn und Horn, wo die Kohanim gehen: auf der oberen Fläche, nicht auf der Rampe und nicht im Feuer
      for (let i = 0; i < 85; i++) {
        const { liegt, steht } = randplatz(i, 85);
        for (const [x, y] of [liegt, steht]) pruefe(x > ALTAR.x0 + 1.7 && x < ALTAR.x1 - 1.7 && y > ALTAR.y0 + 1.7 && y < ALTAR.y1 - 1.7, `Rand ${i}: nicht oben auf dem Altar`); // prettier-ignore
        pruefe(Math.hypot(steht[0] - 155, steht[1] - 75) > 6, `Rand ${i}: steht im Feuer`);
      }
    }
    steigt([P.lied, ...wein.map((p) => p.zeit.giesst)], `${wo}: Wein nach allem anderen`);
  }

// ---------- Das Lamm des Omer: zwei Zehntel Mehl, doch nur ein Viertel Hin Wein (Wajikra 23:12–13; Menachot 9:4) ----------
{
  const P = omerlamm(1e5),
    [lamm] = P.fest.liste;
  gleich(P.fest.liste.map((t) => t.tier), ['keves'], 'Omer: ein Lamm'); // prettier-ignore
  steigt([lamm.da, lamm.blut.zeit.nordost, lamm.blut.zeit.suedwest, lamm.offen, lamm.bis], 'Lamm des Omer, Blut vor dem Enthäuten'); // prettier-ignore
  steigt([Math.max(...P.fest.wirft.map((z) => z.wirft)), ...P.fest.mehl.map((p) => p.zeit.wirft)], 'Lamm des Omer, Glieder vor dem Mehl'); // prettier-ignore
}

// ---------- Verweise ----------
const blaetter = readdirSync(new URL('../src/dienste/', import.meta.url)),
  zuordnung = JSON.parse(readFileSync(new URL('../unterlagen/Festopfer_HTML_Zuordnungen_2026-12-27.json', import.meta.url), 'utf8')), // prettier-ignore
  bekannt = new Set(zuordnung.assignments.map((a) => decodeURI(a.url)));
for (const id of Object.keys(BLATTNAME)) {
  pruefe(blaetter.includes(`${id}.js`), `${id}: kein Dienstblatt`);
  const seiten = seitenZumBlatt(id);
  pruefe(seiten.length >= 3, `${id}: nur ${seiten.length} Seiten`);
  for (const s of seiten) {
    pruefe(bekannt.has(decodeURI(s.adresse)), `${id}: »${s.titel}« steht nicht in der Zuordnung`);
    if (!process.env.NETZ) continue;
    const a = await fetch(s.adresse);
    pruefe(a.ok, `${id}: »${s.titel}« antwortet mit ${a.status}`);
  }
}
const tag = (iso) => tagesplan(iso);
pruefe(seitenZumDienst('Musafim', tag('2026-06-13')).length === 6 && !seitenZumDienst('Musafim', tag('2026-06-10')).length, 'Seiten zum Mussaf am Schabbat, keine am Werktag'); // prettier-ignore
pruefe(seitenZumDienst('Lechem HaPanim · Wechsel', tag('2026-06-13')).length === 3, 'Seiten zum Lechem HaPanim');
{
  const l = seitenZumDienst('Musafim', tag('2026-04-18')).map((s) => s.adresse);
  pruefe(
    l.length === 9 && new Set(l).size === l.length,
    `Schabbat und Rosch Chodesch: ${l.length} Seiten, jede einmal`,
  );
}

if (maengel.length) {
  console.log(`Mussaf: ${maengel.length} Mängel`);
  for (const m of [...new Set(maengel)].slice(0, 40)) console.log('  ', m);
  process.exit(1);
}
console.log(`Mussaf in Ordnung: ${gut} Prüfungen, ${zahl.schabbat} Schabbatot, ${zahl.rosch}-mal Rosch Chodesch, ${zahl.beide}-mal beides`); // prettier-ignore
