// Prüft das Tamid am Morgen zum Mitspielen ohne Bild: Sind alle Schritte belegt, findet jeder an jedem Tag seinen Kohen am
// rechten Ort, stehen sie in der Reihenfolge der Mischna, und trägt das Spiel von vorn bis hinten durch?
// Start: node tests/tamid.mjs   (NUR=2026-06-10 prüft nur diesen Tag)
import { KAPITEL, SCHRITTE, schritteFuer } from '../src/daten/tamid.js';
import { nenntGottesnamen, quellenFehler } from '../src/dienste/schema.js';
import { erzeugeTamid } from '../src/kern/rollen/tamid.js';
import { standVon } from '../src/mikdash/begleiten.js';
import { addDays, tagesplan } from '../src/simulation/kalender.js';
import { schedule } from '../src/simulation/tagesablauf.js';

let gut = 0;
const maengel = [];
const pruefe = (ok, was) => (ok ? gut++ : maengel.push(was));

// ---------- Inhalt ----------
pruefe(SCHRITTE.length === 40, `40 Schritte, nicht ${SCHRITTE.length}`);
pruefe(new Set(SCHRITTE.map((s) => s.id)).size === SCHRITTE.length, 'Kennungen doppelt');
pruefe(
  SCHRITTE.every((s, i) => !i || s.kapitel >= SCHRITTE[i - 1].kapitel),
  'Kapitel nicht der Reihe nach',
);
pruefe(
  KAPITEL.every((k) => SCHRITTE.some((s) => s.kapitel === (k.nr ?? k[0]))),
  'Kapitel ohne Schritt',
);
for (const schabbat of [false, true])
  for (const s of schritteFuer({ schabbat })) {
    const texte = [s.text, s.dabei, s.de, s.annahme, s.frage?.text, s.frage?.falsch, ...(s.frage?.wahl ?? [])];
    for (const k of ['titel', 'he', 'als', 'text', 'dabei']) pruefe(s[k], `${s.id}: »${k}« fehlt`);
    for (const q of [s.quelle, s.frage?.quelle]) if (q) pruefe(!quellenFehler(q), `${s.id}: ${quellenFehler(q)}`);
    pruefe(s.quelle, `${s.id}: ohne Quelle`);
    pruefe(![...texte, s.spruch, s.he].some((t) => t && nenntGottesnamen(t, true)), `${s.id}: Gottesname`);
    for (const t of texte) if (t) pruefe(t.length < 230, `${s.id}: ${t.length} Zeichen sind zu lang`);
    pruefe(s.frage ? s.frage.wahl.length === 2 && s.frage.wahl[s.frage.richtig] && s.frage.falsch : s.tat, `${s.id}: weder Knopf noch Frage`); // prettier-ignore
  }

// ---------- Jeder Tag ----------
const TAGE = process.env.NUR
  ? process.env.NUR.split(',')
  : [
      ...[
        '2026-06-10',
        '2026-06-13',
        '2026-04-02',
        '2026-05-22',
        '2026-10-03',
        '2026-12-08',
        '2026-09-12',
        '2027-04-22',
      ],
      // dazu querbeet durch zwei Jahre, an jedem Wochentag
      ...Array.from({ length: 36 }, (_, i) => addDays('2026-01-01', i * 20)),
    ];
const spielFuer = (iso, o = {}) => {
  const plan = tagesplan(iso);
  return erzeugeTamid({ dienste: schedule(plan), standVon: (wer, t) => standVon(wer, iso, t), schabbat: plan.fest.shabbat, ...o }); // prettier-ignore
};
/** Wo es geschieht: [von x, bis x, von y, bis y] (Middot; Tamid) */
const ORT = {
  schechita: [120, 165, 20, 60], // nördlich des Altars
  nordost: [160, 172, 50, 64],
  suedwest: [126, 136, 88, 100],
  rampe: [134, 150, 100, 126],
  glut: [72, 90, 57, 78],
  ketoret: [72, 90, 57, 78],
  'fuenf-lampen': [74, 82, 70, 78],
  segen: [90, 122, 40, 95],
  wein: [130, 142, 84, 94],
};
for (const iso of TAGE) {
  const r = spielFuer(iso),
    kippur = tagesplan(iso).fest.code === 'yom_kippur' || /kippur/i.test(JSON.stringify(tagesplan(iso).fest));
  if (kippur) continue; // Diesen Tag tut der Kohen Gadol; die Rolle ist gesperrt.
  let vor = 0;
  r.schritte.forEach((s, n) => {
    const z = r.zeit(n);
    pruefe(z, `${iso} ${s.id}: kein Kohen gefunden`);
    if (!z) return;
    const p = standVon(s.wer, iso, z.halt + 0.05),
      o = ORT[s.id];
    pruefe(p, `${iso} ${s.id}: niemand steht da`);
    if (!p) return;
    pruefe(z.start > vor, `${iso} ${s.id}: vor dem Schritt davor`);
    vor = z.start;
    pruefe(!s.bei.clip || p.s.clip === s.bei.clip, `${iso} ${s.id}: ${p.s.clip} statt ${s.bei.clip}`);
    if (o) pruefe(p.x >= o[0] && p.x <= o[1] && p.y >= o[2] && p.y <= o[3], `${iso} ${s.id}: steht bei ${p.x.toFixed(1)}, ${p.y.toFixed(1)}`); // prettier-ignore
    // Womit die Hände zu tun haben, liegt nahe.
    if (s.schau && !['barkai', 'feuer'].includes(s.id)) {
      const weit = Math.hypot(s.schau[0] - (s.platz?.[0] ?? p.x), s.schau[1] - (s.platz?.[1] ?? p.y));
      pruefe(weit < 9, `${iso} ${s.id}: ${weit.toFixed(1)} Ellen entfernt`);
    }
  });
}

// ---------- Von vorn bis hinten ----------
{
  const iso = '2026-06-10',
    gemeldet = [],
    r = spielFuer(iso, { melde: (art, { nr }) => gemeldet.push(`${art} ${nr}`) });
  let t = r.betrete(0),
    schritte = 0,
    fragen = 0,
    ohneDunkel = 0;
  const { z } = r;
  while (z.phase !== 'ende' && schritte++ < 200000) {
    const soll = r.takt(t);
    if (z.phase === 'wartet') {
      const s = r.schritte[z.nr],
        halt = r.zeit(z.nr).halt;
      if (soll !== halt || r.takt(halt + 0.3) !== halt) pruefe(false, `${s.id}: die Uhr wartet nicht`);
      t = halt;
      if (s.frage) {
        fragen++;
        pruefe(!r.tue('tat', undefined, t), `${s.id}: geht ohne Antwort weiter`);
        r.tue('tat', 1 - s.frage.richtig, t);
        pruefe(z.falsch && z.phase === 'wartet', `${s.id}: falsche Antwort nicht erkannt`);
        r.tue('nochmal');
      }
      if (z.nr === 3) {
        pruefe(r.tue('los') && z.frei && r.takt(t) === t, 'weggehen, während die Uhr wartet');
        pruefe(r.tue('zurueck') && !z.frei, 'und zurück');
      }
      pruefe(r.tue('tat', s.frage?.richtig, t) && z.phase === 'tut', `${s.id}: der Knopf tut nichts`);
    } else if (z.phase === 'sprung') t = r.betrete(z.ziel);
    else {
      const nr = z.nr;
      t = soll + 0.1;
      r.takt(t);
      if (z.nr !== nr && z.phase === 'kommt') ohneDunkel++;
    }
  }
  pruefe(z.phase === 'ende' && Object.keys(z.getan).length === 40, `Ende: ${z.phase}, ${Object.keys(z.getan).length} getan`); // prettier-ignore
  pruefe(gemeldet.filter((g) => g.startsWith('getan')).length === 40, 'jeder Schritt einmal gemeldet');
  pruefe(fragen >= 5, `${fragen} Fragen`);
  pruefe(ohneDunkel >= 3, `nur ${ohneDunkel} Schritte gehen ohne Dunkel weiter`);
}
{
  // Mitten hinein, überspringen, Haken setzen, und der fehlende Schritt kommt zuletzt.
  const r = spielFuer('2026-06-10', { getan: SCHRITTE.filter((s) => !['los', 'wein'].includes(s.id)).map((s) => s.id), nr: 38 }); // prettier-ignore
  const wein = r.schritte.findIndex((s) => s.id === 'wein'),
    los = r.schritte.findIndex((s) => s.id === 'los');
  pruefe(r.z.nr === wein, 'beginnt dort, wo man war');
  r.betrete(wein);
  r.takt(r.zeit(wein).halt);
  r.tue('tat', undefined, r.zeit(wein).halt);
  r.tue('weiter', undefined, r.zeit(wein).halt + 1);
  pruefe(r.z.phase === 'sprung' && r.z.ziel === los, 'danach kommt, was noch fehlt');
  pruefe(r.tue('zu', 3) && r.z.ziel === 3 && !r.tue('zu', 99), 'zu einem Schritt springen');
  pruefe(r.tue('haken', 0) && !r.z.getan.kijor && r.tue('haken', 0) && r.z.getan.kijor, 'Haken weg und wieder da');
}

if (maengel.length) {
  console.log(`Tamid: ${maengel.length} Mängel`);
  for (const m of maengel.slice(0, 40)) console.log('  ' + m);
  process.exit(1);
}
console.log(`Tamid: alles in Ordnung (${gut} Prüfungen, ${TAGE.length} Tage)`);
