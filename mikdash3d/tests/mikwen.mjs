// Prüft die sechs Mikwen ohne Bild: Sind alle Schritte belegt, stimmen Lage und Maße mit Mischna und Talmud, ist jeder
// Platz frei und erreichbar, geht niemand ins Wasser, bleibt das Untertauchen verhüllt, und trägt das Spiel durch?
// Was hier verlangt wird, steht selbst da und kommt nicht aus mikdash/mikwen.js.
// Start: node tests/mikwen.mjs
import { MIKWE, MIKWEN, SONST } from '../src/daten/mikwen.js';
import { nenntGottesnamen, quellenFehler } from '../src/dienste/schema.js';
import { erzeugeGelaende } from '../src/kern/gelaende.js';
import { erzeugeKern } from '../src/kern/kern.js';
import { gelaendeDerMikwe, wegeInDerMikwe } from '../src/kern/mikwen.js';
import { erzeugeMikwe } from '../src/kern/rollen/mikwen.js';
import { erzeugeWege } from '../src/kern/wege.js';
import { BODEN, SPIEGEL, flaeche, plaetzeDerMikwe } from '../src/mikdash/mikwen.js';
import { MIKWENORTE } from '../src/mikdash/orte.js';
import { kammerliste } from '../src/mikdash/kammern.js';

let gut = 0;
const maengel = [];
const pruefe = (ok, was) => (ok ? gut++ : maengel.push(was));

// ---------- Inhalt ----------
pruefe(MIKWEN.map((m) => m.id).join() === 'majim,parwa,moked,mezoraim,oelberg,stadt', 'die sechs Orte');
pruefe(MIKWENORTE.length === MIKWEN.length && MIKWEN.every((m) => MIKWENORTE.some((o) => o.id === `mikwe-${m.id}`)), 'jede hat ihre Karte unter »Betrachten«'); // prettier-ignore
for (const o of [...MIKWENORTE, ...SONST]) {
  pruefe(!quellenFehler(o.quelle ?? o.stelle), `${o.id}: ${quellenFehler(o.quelle ?? o.stelle)}`);
  pruefe(/[א-ת]/.test(o.he) && !nenntGottesnamen(o.text ?? o.regel, true), `${o.id}: Text`);
}
for (const m of MIKWEN) {
  pruefe(new Set(m.schritte.map((s) => s.id)).size === m.schritte.length, `${m.id}: Kennungen doppelt`);
  for (const [i, s] of m.schritte.entries()) {
    const wo = `${m.id}/${s.id}`;
    pruefe(!quellenFehler(s.quelle), `${wo}: ${quellenFehler(s.quelle)}`);
    pruefe(s.text.length > 20 && s.text.length < 260, `${wo}: ${s.text.length} Zeichen`);
    pruefe(!!s.he === !!s.de && (!s.he || /[א-ת]/.test(s.he)), `${wo}: Spruch nur in einer Sprache`);
    pruefe(![s.text, s.he, s.de].some((t) => t && nenntGottesnamen(t, true)), `${wo}: Gottesname`);
    pruefe(!!s.knopf === i < m.schritte.length - 1, `${wo}: Knopf`);
    pruefe(!s.knopf || s.knopf.length < 40, `${wo}: Knopf zu lang`);
  }
  const t = m.schritte.filter((s) => s.id === 'tewila');
  pruefe(t.length === 1 && t[0].dunkel && t[0].klang === 'wasser', `${m.id}: Das Untertauchen bleibt verhüllt`);
}

// ---------- Lage und Maße ----------
pruefe(
  SPIEGEL === 16 + 20 + 3,
  'Über dem Wassertor: Tor 20 Ellen, Wasser drei Ellen, zusammen 23 über der Asara (Joma 31a)',
);
{
  const [x0, x1, y0] = flaeche('majim');
  pruefe(x0 < 122 && x1 > 122 && y0 === 135, 'majim: auf der Mauer über dem Wassertor (Raschi zu Joma 31a)');
  const x = kammerliste('mischna').find((k) => k.id === 'parwa').fl[0],
    p = plaetzeDerMikwe('parwa').becken;
  pruefe(p[0] > x[0] && p[0] < x[1] && BODEN.parwa === 32, 'parwa: auf dem Dach der Lischkat HaParwa (Middot 5:3)');
  pruefe(BODEN.moked < 0, 'moked: unter dem Mikdasch (Tamid 1:1; Rambam, Beit HaBechira 5:11)');
  pruefe(flaeche('oelberg')[0] > 400, 'oelberg: im Osten, außerhalb des Tempelbergs (Para 3:6)');
}
{
  // Vom Ölberg blickt man über die Ostmauer auf den Eingang des Heichal (Middot 2:4), und nichts steht dazwischen.
  const G = erzeugeGelaende(),
    [x, y] = plaetzeDerMikwe('oelberg').blick,
    z = BODEN.oelberg + 3.25,
    ziel = [97, 67.5, 26]; // im Eingang, der von 22 bis 42 reicht
  let an = null;
  for (let u = 0; u < 1 && !an; u += 0.0004) {
    const p = [x + (ziel[0] - x) * u, y + (ziel[1] - y) * u, z + (ziel[2] - z) * u];
    if (p[0] < 399) an = G.stoesst(...p, { r: 0.05, h: 0.1 });
  }
  pruefe(!an, `Blick vom Ölberg zum Heichal: ${an?.was} steht im Weg`);
}

// ---------- Gelände ----------
const haupt = { mischna: erzeugeGelaende(), rambam: erzeugeGelaende({ kammern: 'rambam' }) };
for (const lage of ['mischna', 'rambam'])
  for (const m of MIKWEN) {
    const eigen = m.id !== 'mezoraim',
      g = eigen ? gelaendeDerMikwe(m.id, lage) : haupt[lage],
      w = eigen ? wegeInDerMikwe(m.id, lage) : erzeugeWege(g),
      P = plaetzeDerMikwe(m.id, lage);
    for (const [name, [x, y]] of Object.entries(P)) {
      const an = g.stoesst(x, y, g.boden(x, y));
      pruefe(!an, `${lage}, ${m.id}/${name}: steht in »${an?.was}«`);
      const ende = w.weg(P.an, [x, y])?.at(-1);
      pruefe(ende && Math.hypot(ende[0] - x, ende[1] - y) < 0.3, `${lage}, ${m.id}/${name}: kein Weg`);
    }
    for (const s of m.schritte) pruefe(P[s.ort], `${m.id}/${s.id}: Platz »${s.ort}« fehlt`);
    if (!eigen) continue;
    // Wer kreuz und quer läuft, bleibt auf der Fläche und fällt nirgends hinunter oder ins Wasser.
    const [x0, x1, y0, y1] = flaeche(m.id, lage),
      erlaubt = new Set();
    let p = { x: P.an[0], y: P.an[1] },
      saat = 7,
      raus = 0;
    const zufall = () => (saat = (saat * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 6000; i++) {
      const r = zufall() * 2 * Math.PI,
        l = zufall() * 5;
      p = g.bewege(p, Math.cos(r) * l, Math.sin(r) * l);
      if (p.x < x0 || p.x > x1 || p.y < y0 || p.y > y1) raus++;
      erlaubt.add(Math.round((g.boden(p.x, p.y) - BODEN[m.id]) * 10) / 10);
    }
    pruefe(!raus, `${lage}, ${m.id}: ${raus}-mal von der Fläche geraten`);
    const [tief, hoch] = [Math.min(...erlaubt), Math.max(...erlaubt)];
    pruefe(tief >= (m.id === 'stadt' ? -5 : 0) && hoch <= (m.id === 'moked' ? 4 : 2), `${lage}, ${m.id}: Boden ${tief} bis ${hoch}`); // prettier-ignore
  }

// ---------- Das Spiel ----------
const kernFuer = (id, kammern) => {
  const m = erzeugeMikwe({ id, kammern }),
    G = haupt[kammern],
    W = id === 'mezoraim' ? erzeugeWege(G) : null;
  return erzeugeKern({
    gelaende: () => m.gelaende(G),
    wege: () => m.wege(W),
    tore: 'offen',
    figuren: m.figuren,
    regeln: [m.regel],
    befehle: m.befehle,
  });
};
function spiele(id, kammern, { speichern = false } = {}) {
  let k = kernFuer(id, kammern);
  const { schritte } = MIKWE.get(id),
    lauf = [],
    da = () => k.zustand.mikwe?.phase === 'da';
  for (const [nr, s] of schritte.entries()) {
    let i = 0;
    while ((!da() || k.zustand.mikwe.nr !== nr) && i++ < 20 * 60) k.schritt();
    const { ich, gadol, priester } = k.zustand.figuren,
      [x, y] = plaetzeDerMikwe(id, kammern)[s.ort];
    pruefe(i < 20 * 60 && Math.hypot(ich.x - x, ich.y - y) < 1.2, `${kammern}, ${id}/${s.id}: kommt nicht an`);
    if (s.dunkel) pruefe(!gadol && !priester, `${id}/${s.id}: beim Untertauchen ist jemand zu sehen`);
    lauf.push([nr, i, ich.x, ich.y, ich.z, !!gadol?.aussehen.weiss, k.zustand.mikwe.szene]);
    if (speichern && nr === 2) {
      const stand = JSON.parse(JSON.stringify(k.zustand));
      k = kernFuer(id, kammern);
      k.lade(stand);
    }
    k.befehl({ art: 'mikwe', wer: 'ich', was: 'weiter', wert: !!s.dunkel });
    k.schritt();
  }
  pruefe(k.zustand.mikwe.phase === 'ende', `${id}: endet nicht`);
  return JSON.stringify(lauf);
}
for (const m of MIKWEN)
  for (const lage of ['mischna', 'rambam']) {
    const eins = spiele(m.id, lage);
    pruefe(eins === spiele(m.id, lage, { speichern: true }), `${lage}, ${m.id}: nach dem Laden anders`);
    if (m.id === 'parwa' || m.id === 'majim') {
      const s = JSON.parse(eins).map((l) => l[6]),
        t = m.schritte.findIndex((x) => x.dunkel);
      pruefe(s[t].tuch, `${m.id}: Beim Untertauchen hängt das Leinentuch (Joma 3:4; 3:6)`);
      pruefe(
        s.at(-1).gadol[1] === (m.id === 'parwa'),
        `${m.id}: danach ${m.id === 'parwa' ? 'weiße' : 'goldene'} Gewänder`,
      );
    }
  }
{
  // Wer selbst losgeht, wird nicht gezogen; »weitergehen« und »gleich dort« helfen.
  const k = kernFuer('stadt', 'mischna'),
    z = () => k.zustand.mikwe,
    sag = (was) => k.befehl({ art: 'mikwe', wer: 'ich', was });
  k.laufe(1);
  sag('weiter');
  k.laufe(0.5);
  k.befehl({ wer: 'ich', art: 'gehe', vx: -2, vy: 0 });
  k.laufe(1);
  k.befehl({ wer: 'ich', art: 'halt' });
  k.laufe(3);
  pruefe(z().phase === 'geht' && !z().folgt, 'Selbst gehen hält die Führung an');
  sag('folgen');
  k.laufe(12);
  pruefe(z().phase === 'da' && z().nr === 1, '»Weitergehen« führt zum Platz');
  sag('weiter');
  k.schritt();
  sag('voraus');
  k.schritt();
  pruefe(z().phase === 'da' && z().nr === 2, '»Gleich dort sein« setzt an den Platz');
}
for (const f of maengel) console.log('FEHLT', f);
console.log(`Mikwen: ${gut + maengel.length} Prüfungen, ${maengel.length} Fehler`);
process.exit(maengel.length ? 1 : 0);
