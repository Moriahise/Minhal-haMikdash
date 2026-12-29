// Prüft Jom Kippur ohne Bild (mikdash/kippur.js, simulation/kippurtag.js): Tut der Kohen Gadol alles, was Mischna Joma und Rambam, Awodat Jom
// HaKippurim 1–4 nennen, in dieser Reihenfolge, und reicht der Tag dafür, im frühen wie im späten Herbst und in beiden Stufen?
// Start: npm run test:kippur
import { schedule } from '../src/simulation/tagesablauf.js'; // legt auch die Einstellungen an
import { addDays, tagesplan } from '../src/simulation/kalender.js';
import { standVon } from '../src/mikdash/begleiten.js';
import { GADOL, kippurlieder, kippurplan, tiereAm } from '../src/mikdash/kippur.js';
import { ALTAR } from '../src/mikdash/masse.js';

let gut = 0;
const maengel = [];
const pruefe = (ok, was) => (ok ? gut++ : maengel.push(was));

const TAGE = [];
for (let i = 0, iso = '2024-01-01'; i < 3650; i++, iso = addDays(iso, 1))
  if (tagesplan(iso).fest.code.includes('yk')) TAGE.push(iso);
pruefe(TAGE.length === 10, `${TAGE.length} Tage in zehn Jahren`);
pruefe(
  TAGE.some((d) => tagesplan(d).fest.shabbat),
  'kein Jom Kippur am Schabbat dabei',
);

/** Die Reihenfolge des Rambam (4:1–2), jeder Eintrag eine benannte Stelle im Plan */
const FOLGE = [
  ...['bad1', 'an1', 'damorgen0', 'nordostmorgen0', 'suedwestmorgen0', 'ketoret1', 'lampen1', 'wirft_morgen', 'wein_morgen0'],
  ...['damussaf0', 'wirft_mussaf', 'wein_mussaf0'],
  // weiß: erstes Bekenntnis, Lose, zweites Bekenntnis, der Stier, das Ketoret im Innersten
  ...['bad2', 'an2', 'widui1', 'goral', 'hebt', 'zunge', 'widui2', 'dastier', 'ruehrer', 'handvoll', 'innen1', 'gebet'],
  // Blut des Stiers, der Bock, die Parochet zweimal, gemischt, die vier Ecken, siebenmal obenauf, der Rest im Westen (Joma 5:3–6)
  ...['nimmt', 'innen2', 'dabock', 'innen3', 'parochet1', 'parochet2', 'mischt', 'horn1', 'horn2', 'horn3', 'horn4', 'tahara', 'restinnen'],
  ...['widui3', 'uebergibt', 'reisstBock', 'reisstStier', 'rolle', 'liest', 'segnet', 'gelesen'],
  // golden: der Bock des Mussaf vor den Widdern, Fettteile, das Tamid des Nachmittags
  ...['bad3', 'an3', 'dadanach0', 'dadanach1', 'dadanach2', 'wirft_danach', 'daabend0', 'wirft_abend', 'wein_abend0'],
  ...['bad4', 'an4', 'innen4', 'abgelegt', 'bad5', 'an5', 'ketoret2', 'lampen2', 'eigene', 'heim'],
]; // prettier-ignore

for (const iso of TAGE) {
  const { shabbat } = tagesplan(iso).fest,
    liste = schedule(tagesplan(iso)),
    gadol = liste.filter((e) => e.type === 'gadol'),
    nacht = liste.find((e) => /Tore & Nacht/.test(e.title)).h;
  pruefe(gadol.length === 15, `${iso}: ${gadol.length} Dienste`);
  pruefe(
    gadol.every((e, i) => !i || e.h > gadol[i - 1].h),
    `${iso}: Reihenfolge in der Tagesliste`,
  );
  for (const f of [3600, 360])
    for (const mischna of [true, false]) {
      const wo = `${iso} ${f} ${mischna ? 'Mischna' : 'Rambam'}`,
        A = gadol.map((e) => e.h * f),
        P = kippurplan(A, mischna, f < 1200, shabbat),
        { Z } = P;
      const fehlt = FOLGE.filter((n) => !Number.isFinite(Z[n]));
      pruefe(!fehlt.length, `${wo}: fehlt ${fehlt}`);
      const falsch = FOLGE.filter((n, i) => i && Z[n] < Z[FOLGE[i - 1]]);
      pruefe(!falsch.length, `${wo}: zu früh ${falsch}`);
      // Fünfzehn Tiere schächtet er selbst (Rambam 1:1–2), am Schabbat dazu die zwei Lämmer
      const schaechtet = Object.keys(Z).filter((k) => /^da(morgen|mussaf|danach|abend|stier|bock)/.test(k));
      pruefe(schaechtet.length === (shabbat ? 17 : 15), `${wo}: ${schaechtet.length} Tiere`);
      pruefe(P.krug.length === (shabbat ? 14 : 12), `${wo}: ${P.krug.length} Krüge Wein`);
      // Was man ihm am Feuer reicht: sechs Teile je Lamm, sieben je Widder, achtzehn je Stier (Joma 2:5–7), dazu Mehl, Fettteile, Chawitin
      const am = Object.fromEntries(Object.entries(P.gruppen).map(([k, g]) => [k, g.fluss.filter((x) => /^glied|basach/.test(x.prop)).length])); // prettier-ignore
      pruefe(am.morgen >= 6 && am.abend >= 6 && am.mussaf > 50, `${wo}: Glieder ${JSON.stringify(am)}`);
      for (const [n, g] of Object.entries(P.gruppen)) {
        pruefe(g.fluss.every((x, i) => !i || x.t > g.fluss[i - 1].t), `${wo} ${n}: zwei reichen zugleich`); // prettier-ignore
        pruefe(g.fluss[0].t >= Z['wirft_' + n] - 1 && g.fluss.at(-1).t < Z['wein_' + n + 0], `${wo} ${n}: er steht noch nicht am Feuer`); // prettier-ignore
      }
      // Er liest erst, wenn der Bock die Wüste erreicht hat: drei Mil, mehr als fünfzig Minuten (Joma 6:8).
      pruefe((Z.liest - Z.uebergibt) / f > 0.85, `${wo}: liest ${(((Z.liest - Z.uebergibt) / f) * 60).toFixed(0)} min nach dem Aufbruch`); // prettier-ignore
      // Das Tamid des Nachmittags frühestens sechseinhalb Tagesstunden nach Sonnenaufgang (Pessachim 5:1), alles vor der Nacht
      pruefe(Z.daabend0 / f > 12.4, `${wo}: Tamid des Nachmittags um ${(Z.daabend0 / f).toFixed(2)}`);
      pruefe(Z.lampen2 / f < nacht && Z.heim / f < nacht + 0.05, `${wo}: fertig um ${(Z.heim / f).toFixed(2)}, Nacht ${nacht.toFixed(2)}`); // prettier-ignore
      // Jeder Dienst beginnt zu seiner Zeit, in der Stufe Ruhig höchstens etwas später.
      A.forEach((a, i) => pruefe(Z['dienst' + i] - a < (f > 1200 ? 30 : shabbat ? 240 : 60), `${wo}: Dienst ${i} ${(Z['dienst' + i] - a).toFixed(0)} s zu spät`)); // prettier-ignore
      pruefe(kippurlieder(P).every(Number.isFinite), `${wo}: Lieder`);
      // Die Wege hängen zusammen: Kein Abschnitt beginnt woanders, als der vorige endet.
      const sprung = P.teile.findIndex((p, i) => i && Math.hypot(p.linie[0][0] - P.teile[i - 1].linie.at(-1)[0], p.linie[0][1] - P.teile[i - 1].linie.at(-1)[1]) > 0.01); // prettier-ignore
      pruefe(sprung < 0, `${wo}: Sprung vor Abschnitt ${sprung}`);
    }
}
// Im Allerheiligsten sieht man ihn nie; beim Los steht er zwischen den Böcken nördlich des Altars, bei seinem Stier westlich davon (Joma 3:8–9).
{
  const iso = '2026-09-21',
    { Z } = kippurplan(schedule(tagesplan(iso)).filter((e) => e.type === 'gadol').map((e) => e.h * 3600), true), // prettier-ignore
    wo = (t) => standVon(GADOL, iso, t);
  for (const k of [1, 2, 3, 4]) {
    const p = wo(Z['innen' + k] + 20);
    pruefe(!p || p.verborgen || p.x > 49, `im Innersten sichtbar: ${k}`);
  }
  const los = wo(Z.goral + 1),
    stier = wo(Z.widui1 + 5);
  pruefe(los && los.y < ALTAR.y0 && los.x > 150, `Los bei ${los?.x} ${los?.y}`);
  pruefe(stier && stier.x > 131 && stier.x < 140 && Math.abs(stier.d + Math.PI / 2) < 0.01, `Bekenntnis bei ${stier?.x} ${stier?.y}, Blick ${stier?.d}`); // prettier-ignore
}
pruefe(tiereAm(true).mussaf.length === 10, 'Schabbat: zwei Lämmer mehr (Bamidbar 28:9)');

for (const m of maengel.slice(0, 40)) console.log('MANGEL', m);
console.log(`Jom Kippur: ${TAGE.length} Tage, ${gut} Prüfungen gut, ${maengel.length} Mängel`);
process.exit(maengel.length ? 1 : 0);
