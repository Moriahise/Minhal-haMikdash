// Künftiges Jerusalem und das Land: Maße nach Jecheskel 45 und 48, Bauregeln, Verkehr, Energie (Node) und die Ansicht
// (Browser). Aufruf: npm run dev (Port 5199) in einem Fenster, dann: npm run test:kuenftig. NUR=rechnen lässt den Browser weg,
// NUR=staedte prüft im Browser nur die Städte und die Karte des Landes, NUR=karte nur die Karte, NUR=strom nur den Strom,
// NUR=reise nur Bahn, Bus, Wagen, Rad und Wege, NUR=bahn nur die Bahn zwischen den Hauptstädten, NUR=stadt nur Jerusalem und die Hebe.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import * as M from '../src/kuenftig/masse.js';
import * as P from '../src/kuenftig/plan.js';
import * as V from '../src/kuenftig/verkehr.js';
import * as H from '../src/kuenftig/hebe.js';
import { BERG, SCHILOACH, STRASSE } from '../src/mikdash/masse.js';
import * as L from '../src/kuenftig/land.js';
import { BLICKE, FUSS, MAUER, STUFE, VORGABEN } from '../src/kuenftig/karten.js';
import * as F from '../src/kuenftig/fluss.js';
import * as BAHN from '../src/kuenftig/bahn.js';
import * as WEG from '../src/kuenftig/hebewege.js';
import * as ORT from '../src/kuenftig/ort.js';
import { blickImOrt, punkteAusPlan } from '../src/kuenftig/ortkarten.js';
import { zerlege } from '../src/daten/quellenangabe.js';

const fehler = [];
const pruefe = (ok, text) => (ok ? console.log('ok   ', text) : (fehler.push(text), console.log('FEHLT', text)));
const { abs, max, min, hypot } = Math;

// ---------- Maße ----------
pruefe((4 * M.STADT) / M.RUTE === 18000, 'Umfang der Stadt 18.000 Ruten (48:35)');
pruefe(M.STADT / 2000 === 13.5, 'je Seite 13½ Mil (Malbim 48:30)');
pruefe(
  M.STADT + 2 * M.MIGRASCH === M.TIEFE.stadt && M.STADT + 2 * M.MIGRASCH + 2 * M.BROTLAND === M.STREIFEN,
  'Stadt, freier Raum und Brotland füllen ihren Streifen: 5.000 × 25.000 (48:15–18)',
);
pruefe(M.TIEFE.kohanim + M.TIEFE.leviim + M.TIEFE.stadt === M.STREIFEN, 'die Hebe ist ein Quadrat von 25.000 (48:20)');
pruefe(
  M.HAUS.x === 0 && M.HAUS.y === M.NORDRAND.kohanim + M.TIEFE.kohanim / 2 && M.NORDRAND.kohanim < M.NORDRAND.leviim && M.NORDRAND.leviim < M.NORDRAND.stadt, // prettier-ignore
  'von Norden Kohanim, Leviim, Stadt; das Heiligtum in der Mitte der Kohanim (48:10)',
);
const TORFOLGE = { nord: 'Reuven Jehuda Levi', ost: 'Josef Binjamin Dan', sued: 'Schimon Jissachar Sevulun', west: 'Gad Ascher Naftali' }; // prettier-ignore
for (const [seite, namen] of Object.entries(TORFOLGE))
  pruefe(
    M.TORE.filter((t) => t.seite === seite).map((t) => t.name).join(' ') === namen, // prettier-ignore
    `drei Tore, Seite ${seite}: ${namen} (48:31–34)`,
  );

// ---------- Viertel ----------
for (const art of ['', 'y', 'xy']) {
  const p = P.bauart(art),
    n = `Viertel »${art || 'ohne Torstraße'}«: `,
    e = p.haeuser.map(P.ecken),
    weit = p.haeuser.map((h) => hypot(h.l, h.t) / 2);
  let eng = 0;
  for (let i = 0; i < e.length; i++)
    for (let j = i + 1; j < e.length; j++) {
      const [a, b] = [p.haeuser[i], p.haeuser[j]];
      if (hypot(a.x - b.x, a.y - b.y) < weit[i] + weit[j] && P.schneidet(a, b)) eng++;
    }
  const { b: sb, t: st } = P.SYNAGOGE,
    platz = Math.max(sb, st); // in gedrehten Vierteln steht sie quer zum Plan
  for (const [x, y] of p.synagogen)
    eng += p.haeuser.filter((h) => P.schneidet(h, { x, y, l: platz, t: platz, w: 0 })).length;
  pruefe(eng === 0, n + `${p.haeuser.length} Häuser, keines steht im anderen`);
  pruefe(
    e.flat().every(([x, y]) => max(abs(x), abs(y)) < P.FELD / 2),
    n + 'kein Haus ragt hinaus',
  );
  const frei = (achse) => (art.includes(achse) ? P.STRASSE.tor : P.STRASSE.achse) / 2;
  pruefe(e.flat().every(([x, y]) => abs(x) > frei('y') - 0.01 && abs(y) > frei('x') - 0.01), n + 'die Achsen bleiben frei'); // prettier-ignore
  pruefe(
    p.haeuser.every((h) => h.h < P.SYNAGOGE.h),
    n + 'die Synagoge ist höher als alle Häuser (Rambam Tefilla 11:2)',
  );
  pruefe(!p.bloecke.some((b) => /park|gruen|garten/.test(b.zone)), n + 'keine Gärten (Bawa Kamma 82b)');
}
pruefe(min(...Object.values(P.STRASSE)) >= P.OEFFENTLICH, 'jede Straße hat mindestens 16 Ellen (Bawa Batra 6:7)');

// ---------- Hebe: Berg, Übergang, Wasser ----------
const { MAUER: BM, UEBERGANG: U, STAETTE: ST, ORTE, HAUPTWEG: W } = H,
  halb = M.HEILIG / 2;
pruefe(BM.dick === M.RUTE && BM.hoch === M.RUTE, 'die Mauer des Berges: eine Rute dick, eine Rute hoch (40:5)');
pruefe(H.FREI === 50, 'fünfzig Ellen frei um die Mauer (45:2)');
pruefe(
  ['sued sued', 'ost', 'west', 'nord'].every((q) => H.BERGTORE.filter((t) => t.seite === q.split(' ')[0]).length === q.split(' ').length), // prettier-ignore
  'fünf Tore: zwei im Süden, je eines im Osten, Westen und Norden (Middot 1:3)',
);
const reihen = H.bogenreihen(),
  mitten = reihen.unten.map((q) => (q.x0 + q.x1) / 2);
pruefe(
  reihen.oben.every((q) => mitten.some((m) => abs(m - q.x0) < 1e-6) && mitten.some((m) => abs(m - q.x1) < 1e-6)),
  `${reihen.oben.length} obere Bögen: Unter jedem Pfeiler liegt eine Öffnung (Para 3:6)`,
);
let boeden = 0;
for (let x = U.x0; x < U.x1; x += 5) if (H.boden(x, U.y) > H.deck(x) + 1e-6) boeden++;
pruefe(!boeden, 'der Übergang liegt nirgends unter dem Boden');
for (const seite of [1, -1]) {
  let [auf, trocken, alt] = [0, 0, Infinity];
  for (let q = 0; q < H.STROMLAENGE; q += 25) {
    const h = H.stromhoehe(q, seite),
      [x, y] = H.strommitte(q, seite);
    if (h > alt + 1e-9) auf++;
    if (q > 20 && H.boden(x, y) >= h) trocken++;
    alt = h;
  }
  pruefe(!auf && !trocken, `der Strom nach ${seite > 0 ? 'Osten' : 'Westen'} fließt nur bergab und überall über dem Boden (${auf}, ${trocken})`); // prettier-ignore
}

// ---------- Hebe: Leviim und Kohanim ----------
const levi = ORTE.filter((o) => o.stamm === 'levi'),
  kohen = ORTE.filter((o) => o.stamm === 'kohen'),
  weit = P.FELD / 2 + H.UMLAND.migrasch + H.UMLAND.felder,
  innerhalb = (l, r, streifen) => {
    const [n, t] = [M.NORDRAND[streifen], M.TIEFE[streifen]];
    return l.every((o) => abs(o.x) + r <= M.STREIFEN / 2 && o.y - r >= n && o.y + r <= n + t);
  };
pruefe(levi.length === 20 && innerhalb(levi, weit, 'leviim'), 'zwanzig Städte der Leviim samt Feldern in ihrem Streifen (Malbim 45:5)'); // prettier-ignore
pruefe(H.HALLEN.length === 20 && innerhalb(H.HALLEN, H.HALLE.l / 2, 'leviim'), 'zwanzig Hallen am Rand zu den Kohanim (45:5)'); // prettier-ignore
pruefe(kohen.length === 24 && innerhalb(kohen, P.FELD / 2, 'kohanim'), '24 Orte der Kohanim in ihrem Streifen (45:4)'); // prettier-ignore
pruefe(H.UMLAND.migrasch === 1000 && H.UMLAND.felder === 2000, 'tausend Ellen frei, zweitausend Felder (Rambam Schmita 13:2)'); // prettier-ignore
const rings = (o, d) => H.umland(o.x + P.FELD / 2 + d, o.y);
pruefe(
  levi.every((o) => rings(o, 500) === 'migrasch' && rings(o, 1500) === 'feld'),
  'erst freier Raum, dann Felder',
);
pruefe(
  kohen.every((o) => !rings(o, 100) && !rings(o, 1500)),
  'bei den Kohanim keine Felder (Malbim 45:4)',
);
pruefe(
  P.bauart('levi').bloecke.some((q) => q.zone === 'park'),
  'Parks nur draußen: In Jerusalem sind Gärten verboten',
);
pruefe(
  ORTE.every((o) => [-1, 0, 1].every((a) => [-1, 0, 1].every((c) => abs(H.boden(o.x + a * 1490, o.y + c * 1490) - o.h) < 0.5))), // prettier-ignore
  'alle 44 Orte stehen auf ebenem Grund',
);
let nass = 0;
for (const o of [...ORTE, ...H.HALLEN]) {
  const r = o.stamm === 'levi' ? weit : o.stamm ? P.FELD / 2 : H.HALLE.l / 2;
  if (abs(o.x) - r < W.breit / 2 && o.y > W.y1) nass++; // auf dem Hauptweg
  for (let q = 0; q < H.STROMLAENGE; q += 200) {
    const [x, y] = H.strommitte(q, Math.sign(o.x));
    if (abs(x - o.x) < r + 100 && abs(y - o.y) < r + H.strombreite(q, Math.sign(o.x))) nass++;
  }
}
pruefe(!nass, 'kein Ort liegt im Strom oder auf dem Weg zum Haus');

// ---------- Hebe: zu Fuß ----------
const gehe = (x0, y0, x1, y1) => {
  const n = Math.ceil(hypot(x1 - x0, y1 - y0) / 0.25);
  let [x, y] = [x0, y0];
  for (let i = 1; i <= n; i++) {
    const [a, c] = [x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n];
    if (!H.frei(a, c, x, y)) return `bei ${Math.round(x)}, ${Math.round(y)}`;
    [x, y] = [a, c];
  }
  return 'an';
};
const WG = H.VERSATZ.weg;
for (const [text, ist, soll] of [
  ['vom Haus durch das Osttor über den Übergang zur Stätte', gehe(M.HAUS.x + 900, U.y, ST.x0 + 60, U.y), /^an$/],
  ['vom Schiloach die Stufen hinauf durch das Chulda-Tor', gehe(WG.x + 190, WG.y + STRASSE.y1 - 1, WG.x + 190, WG.y + BERG.y1 - 60), /^an$/], // prettier-ignore
  ['die Mauer hält auf', gehe(M.HAUS.x + 700, M.HAUS.y + halb - 40, M.HAUS.x + 700, M.HAUS.y + halb + 40), /^bei/],
  ['die Brüstung hält auf', gehe(U.x0 + 600, U.y, U.x0 + 600, U.y + 40), /^bei/],
  ['in die Tiefe des Teichs geht niemand', gehe(WG.x + 130, WG.y + SCHILOACH.y0 - 8, WG.x + 130, WG.y + (SCHILOACH.y0 + SCHILOACH.y1) / 2), /^bei/], // prettier-ignore
])
  pruefe(soll.test(ist), `zu Fuß: ${text} (${ist})`);
for (const q of BLICKE.filter((k) => k.fuss && !k.stadt && !k.muendung)) {
  const { x, y, w } = q.fuss,
    a = [x + 3 * Math.sin(w), y - 3 * Math.cos(w)];
  pruefe(H.frei(x, y) && gehe(x, y, ...a) === 'an', `»${q.name}«: Der Platz zum Losgehen ist frei`);
}
// Der Kohen steht im Osten und blickt über die niedrige Mauer hinweg auf den Eingang des Heichal (Middot 2:4)
const auge = [ST.x0 + 128, ST.h + 3.7],
  ulam = [H.VERSATZ.haus.x + 100, H.VERSATZ.haus.h + 55],
  ueberMauer = auge[1] + ((ulam[1] - auge[1]) * (M.HAUS.x + halb + 6 - auge[0])) / (ulam[0] - auge[0]);
pruefe(ueberMauer > H.VERSATZ.haus.h + BM.hoch, 'der Blick vom Ölberg geht über die Mauer des Berges');
let [zug, daneben] = [0, 0];
for (let t = 0; t < 900; t += 7) {
  const z = H.kuhzug(t);
  for (const q of [z.kuh, ...z.leute]) {
    zug++;
    if (!H.frei(q.x, q.y) || abs(H.stand(q.x, q.y) - q.h) > 0.6) daneben++;
  }
  for (const q of H.pilger(t)) if (abs(H.stand(q.x, q.y) - q.h) > 1.2) daneben++;
}
pruefe(zug > 1000 && !daneben, `der Zug mit der Kuh und die Pilger gehen auf dem Boden (${daneben} daneben)`);

// ---------- Der Strom zu Fuß (47:3–12) ----------
{
  const ost = (s) => H.strommitte(s, 1),
    tief = (s) => H.stromtiefe(...ost(s)),
    // Von Ufer zu Ufer durch das Wasser, genau quer
    hinueber = (s, von = 1) => {
      const [x, y] = ost(s),
        r = von * (H.strombreite(s, 1) + 6);
      return gehe(x, y + r, x, y - r);
    };
  pruefe([1000, 2000, 3000].map((s) => F.reicht(tief(s))).join() === '1,2,3', 'tausend Ellen: Knöchel, zweitausend: Knie, dreitausend: Hüften (47:3–4)'); // prettier-ignore
  pruefe([1000, 2000, 3000].every((s) => hinueber(s) === 'an' && hinueber(s, -1) === 'an'), 'dreimal geht man hindurch, von beiden Ufern'); // prettier-ignore
  pruefe([4000, 4600].every((s) => hinueber(s) !== 'an' && hinueber(s, -1) !== 'an'), 'nach viertausend Ellen kommt niemand hinüber (47:5)'); // prettier-ignore
  let [flacher, zuTief, schmaler, ueber] = [0, 0, 0, 0];
  for (let s = 20; s < H.STROMWEG; s += 10) {
    if (tief(s + 10) < tief(s) - 0.02) flacher++;
    if (H.strombreite(s + 10, 1) < H.strombreite(s, 1)) schmaler++;
    for (let a = -1; a <= 1; a += 0.1) {
      const p = [ost(s)[0], ost(s)[1] + a * H.strombreite(s, 1)];
      if (H.frei(...p) && H.stromtiefe(...p) >= F.HUEFTE && abs(p[1] - H.ACHSE) > 40) zuTief++;
    }
    for (const seite of [-1, 1]) {
      const p = H.amStrom(s, 8, seite);
      if (H.stromtiefe(...p) > 0 || !H.frei(...p)) ueber++;
    }
  }
  pruefe(!flacher && !schmaler, 'der Strom wird auf dem ganzen Weg tiefer und breiter');
  pruefe(!zuTief, 'tiefer als bis zu den Hüften geht man nirgends hinein (Joma 77b)');
  pruefe(!ueber, 'an beiden Ufern kann man die ganze Strecke trocken gehen (Raschi 47:4)');
  const seiten = [-1, 1].map((q) => H.UFERBAEUME.filter((b) => (b.y - ost(b.s)[1]) * q > 0).length),
    nass = H.UFERBAEUME.filter(
      (b) => H.stromtiefe(b.x, b.y) > 0 || abs(b.y - ost(b.s)[1]) < H.strombreite(b.s, 1) + 15,
    );
  pruefe(min(...seiten) > 500 && !nass.length, `sehr viele Bäume hüben und drüben: ${seiten} (47:7)`);
  pruefe(
    H.UFERBAEUME.every((b) => [4, 5, 6, 7].includes(b.art)),
    'jeder Baum trägt essbare Frucht (47:12)',
  );
  const halte = BLICKE.filter((q) => q.halt !== undefined);
  pruefe(halte.length === 10 && halte.every((q) => q.wege.every(([, id]) => BLICKE.some((b) => b.id === id))), 'zehn Halte, jeder Knopf führt an einen Ort'); // prettier-ignore
  pruefe(
    halte.slice(0, 5).every((q) => q.kahl) && halte[5].wuchs,
    'die Bäume stehen erst auf dem Rückweg da (Raschi 47:7)',
  );

  // Die Mündung am Salzmeer
  const W = F.erzeugeMuendung(await ORT.entpacke(readFileSync(new URL('../../blaupause/data/land/muendung.hoehe', import.meta.url)))); // prettier-ignore
  let [auf, trocken] = [0, 0];
  for (let s = 0; s < W.muendung; s += 20) {
    if (W.spiegel(s + 20) > W.spiegel(s) + 1e-9) auf++;
    if (s > 40 && W.wasserBei(...W.lauf.ort(s)) < 0.5 && !W.INSELN.some((i) => hypot(i.x - W.lauf.ort(s)[0], i.y - W.lauf.ort(s)[1]) < i.l)) trocken++; // prettier-ignore
  }
  pruefe(!auf && !trocken && W.spiegel(W.muendung) < 1.5, `an der Mündung: bergab bis ins Meer (${auf}, ${trocken})`);
  const amWasser = (f) => W.wasserBei(f.x, f.y) < 0.5 && W.wasserBei(f.x + 20 * Math.cos(f.w), f.y + 20 * Math.sin(f.w)) > 0.8; // prettier-ignore
  pruefe(
    W.FISCHER.length >= 14 && W.FISCHER.every(amWasser),
    'die Fischer stehen am Ufer, höchstens bis zu den Knöcheln im Wasser, und werfen ins Wasser (47:10)',
  );
  pruefe(
    W.NETZE.every((n) => W.wasserBei(n.x, n.y) <= 0),
    'die Netze trocknen auf dem Trockenen',
  );
  pruefe(W.BOOTE.every((b) => [0, 1, 2, 3, 4, 5].every((k) => { const [x, y] = [b.x + 60 * Math.cos(k), b.y + 60 * Math.sin(k)], [s, d] = W.naechst(x, y); return W.boden(x, y) < -1 && (s >= W.muendung || d > W.breite(s)); })), 'Boote fahren nur auf dem Meer, nicht auf dem Strom (Joma 77b)'); // prettier-ignore
  pruefe(W.LACHEN.every((l) => { const [s, d] = W.naechst(l.x, l.y); return d > W.breite(s) + 300 && W.wasserBei(l.x, l.y) > 0.2 && l.h > 1; }), 'die Lachen für das Salz liegen getrennt vom Strom und vom Meer (47:11)'); // prettier-ignore
  const wohin = W.baeume.filter((b) => W.wasserBei(b.x, b.y) > 0).length,
    je = [-1, 1].map((q) => W.baeume.filter((b) => { const [x, y, w] = W.lauf.ort(W.naechst(b.x, b.y)[0]); return (-(b.x - x) * Math.sin(w) + (b.y - y) * Math.cos(w)) * q > 0; }).length); // prettier-ignore
  pruefe(!wohin && min(...je) > 300, `auch hier Bäume auf beiden Seiten: ${je}`);
  for (const q of BLICKE.filter((b) => b.muendung)) {
    const { x, y, w } = q.fuss(W).fuss,
      a = [x + 3 * Math.sin(w), y - 3 * Math.cos(w)];
    pruefe(W.frei(x, y) && W.frei(...a, x, y) && W.wasserBei(x, y) <= 0 && !W.baeume.some((b) => hypot(b.x - x, b.y - y) < 9), `»${q.name}«: Der Platz zum Losgehen ist frei`); // prettier-ignore
  }
  const da = W.leute(40, false),
    ruhe = W.leute(40, true);
  pruefe(
    da.length > 40 && da.every((m) => W.wasserBei(m.x, m.y) < F.HUEFTE),
    `${da.length} Leute, niemand im tiefen Wasser`,
  );
  pruefe(
    ruhe.length < da.length && ruhe.every((m) => m.geht),
    'am Schabbat stehen dort weder Fischer noch Salzsammler',
  );
}

// ---------- Verkehr ----------
pruefe(Object.keys(V.FAHRZEUG).join() === 'bahn,bus,wagen,liefer,rad', 'Bahn, Bus, Wagen, Lieferwagen, Rad');
let [stoss, gezaehlt, abseits] = [0, 0, 0];
for (const [x, y] of [
  [0, 0],
  [1500, 1500],
  [0, 1500],
  [9000, 0],
])
  // prettier-ignore
  for (let t = 0; t < 200; t += 0.5) {
    const f = V.fahrende(t, x, y, 260).map((q) => ({ ...q, l: V.FAHRZEUG[q.art].l, t: V.FAHRZEUG[q.art].b }));
    gezaehlt += f.length;
    abseits += f.filter((q) => P.imHaus(q.x, q.y, 1)).length;
    for (let i = 0; i < f.length; i++)
      for (let j = i + 1; j < f.length; j++)
        if (hypot(f[i].x - f[j].x, f[i].y - f[j].y) < 80 && P.schneidet(f[i], f[j])) stoss++;
  }
pruefe(gezaehlt > 1000 && !stoss && !abseits, `${gezaehlt} Fahrten an vier Kreuzungen, kein Zusammenstoß, keine durch ein Haus`); // prettier-ignore

// ---------- Energie: dieselben Werte wie in der Blaupause ----------
const lies = (p) => readFileSync(new URL('../../' + p, import.meta.url), 'utf8'),
  regeln = lies('staedtebau/config.py'),
  blatt = lies('blaupause/blaupause.js'),
  wert = (text, name) => +text.match(new RegExp(`"?${name}"?: ([\\d.]+)`))[1],
  R = P.RICHTWERTE;
for (const [ich, quelle, name] of [
  ['strom', regeln, 'strom_kwh_je_ew_jahr'],
  ['ertrag', regeln, 'pv_kwh_je_kwp'],
  ['dachJeKwp', regeln, 'pv_m2_je_kwp'],
  ['dachNutzbar', regeln, 'dach_nutzbar'],
  ['haushalt', regeln, 'haushalt_personen'],
  ['wohnung', regeln, 'bgf_je_we_m2'],
  ['verkehr', blatt, 'verkehr_kwh_je_ew_jahr'],
  ['feldJeMwp', blatt, 'feld_ha_je_mwp'],
  ['speicher', blatt, 'speicher_stunden'],
])
  pruefe(R[ich] === wert(quelle, name), `Richtwert ${name} = ${R[ich]} wie in der Blaupause`);
const b = P.bilanz();
pruefe(abs(b.dachstrom + b.rest - b.bedarf) < 1e-9 && b.rest > 0, 'Dächer und Sonnenfelder decken den ganzen Bedarf');

// ---------- Land ----------
/** Abstand eines Punktes von einer Strecke */
const abstand = ([x, y], [ax, ay], [bx, by]) => {
  const l = (bx - ax) ** 2 + (by - ay) ** 2 || 1,
    k = max(0, min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / l));
  return hypot(x - ax - k * (bx - ax), y - ay - k * (by - ay));
};
const FOLGE = 'Dan Ascher Naftali Menasche Efrajim Reuven Jehuda Hebe Binjamin Schimon Jissachar Sevulun Gad';
for (const art of ['raschi', 'mass']) {
  const a = L.anteile(art);
  pruefe(a.map((q) => (q.hebe ? 'Hebe' : q.name)).join(' ') === FOLGE, `Karte »${art}«: dreizehn Streifen (48:1–28)`);
  pruefe(a.every((q, i) => !i || abs(q.y0 - a[i - 1].y1) < 1e-6), `Karte »${art}«: ohne Lücke von Norden nach Süden`); // prettier-ignore
  const breit = (l) => l.map((q) => q.y1 - q.y0),
    gleich = (l) => max(...l) - min(...l) < 1e-6;
  pruefe(gleich(breit(a.slice(0, 7))) && gleich(breit(a.slice(8))), `Karte »${art}«: gleiche Anteile (47:14)`);
  if (art === 'mass') pruefe(a.filter((q) => !q.hebe).every((q) => abs(q.y1 - q.y0 - 72) < 1e-6), '75 Mil = 72 km je Streifen'); // prettier-ignore
}
pruefe(L.STAEDTE.length === 25, 'fünfundzwanzig Städte der Blaupause');
const uebersicht = JSON.parse(lies('blaupause/data/welt.json')).uebersicht;
pruefe(
  L.STAEDTE.every((s) => uebersicht[s.id] && hypot(...L.karte(uebersicht[s.id].lonlat).map((q, i) => q - [s.x, s.y][i])) < 0.1), // prettier-ignore
  'sie stehen, wo die Blaupause sie plant',
);

// Relief: Höhen aus Copernicus, dazu die Hauptstädte der zwölf Anteile
const relief = await L.entpackeLand(readFileSync(new URL('../../blaupause/data/land/land.hoehe', import.meta.url)));
for (const [name, lon, lat, von, bis] of [
  ['Chermon', 35.857, 33.416, 2400, 2830],
  ['Jerusalem', 35.2354, 31.778, 680, 820],
  ['Kinneret', 35.59, 32.8, -220, -200],
  ['Salzmeer', 35.5, 31.5, -440, -420],
  ['großes Meer', 34, 32, -1, 1],
]) {
  const h = relief.hoehe(...L.karte([lon, lat]));
  pruefe(h >= von && h <= bis, `Relief: ${name} auf ${Math.round(h)} m`);
}
const plaene = lies('staedtebau/config.py');
for (const a of L.anteile('raschi').filter((q) => !q.hebe)) {
  const s = L.STAEDTE.find((q) => q.id === L.HAUPTSTADT[a.name]),
    b = BLICKE.find((q) => q.stamm === a.name);
  pruefe(
    s && L.anteilBei('raschi', s.x, s.y)?.name === a.name && plaene.includes(`"${a.name}": "${s.id}"`),
    `Hauptstadt von ${a.name}: ${s?.name}, im eigenen Streifen`,
  );
  pruefe(b?.wege[0][1] === s.id && BLICKE.some((q) => q.id === s.id), `Anteil ${a.name}: der Weg zur Hauptstadt`);
}
pruefe(
  Object.entries({ west: [L.KUESTE, 3], ost: [L.JAM_HAMELACH, 3] }).every(([k, [ufer, nah]]) => {
    const p = relief.strom[k];
    return hypot(...p[0]) < 1 && ufer.some((q, i) => i && abstand(p.at(-1), ufer[i - 1], q) < nah);
  }),
  'der Strom läuft vom Haus zu beiden Meeren (Secharja 14:8)',
);

// ---------- Städte der Blaupause ----------
const STADTBLICKE = BLICKE.filter((b) => b.stadt);
pruefe(
  L.STAEDTE.every((s) => STADTBLICKE.some((b) => b.stadt === s.id)),
  'jede Stadt lässt sich besuchen',
);
const roh = (id, art) => readFileSync(new URL(`../../blaupause/data/staedte/${id}.${art}`, import.meta.url));
for (const { id, name } of L.STAEDTE) {
  const plan = JSON.parse(roh(id, 'json')),
    ort = ORT.erzeugeOrt(plan, await ORT.entpacke(roh(id, 'hoehe'))),
    n = name + ': ',
    { bauten } = ort;
  // Häuser, die einander durchdringen; so kurz, dass man es sieht, wird dabei keines
  const r = bauten.map((h) => hypot(h.l, h.t) / 2);
  let paare = 0;
  bauten.forEach((h, i) => {
    for (let j = i + 1; j < bauten.length; j++)
      if (hypot(h.x - bauten[j].x, h.y - bauten[j].y) < r[i] + r[j] && P.schneidet(h, bauten[j])) paare++;
  });
  pruefe(bauten.length >= plan.gebaeude.length - 2 && !paare && min(...bauten.map((h) => h.l)) > 10, `${n}${bauten.length} Häuser, keines steht im anderen`); // prettier-ignore
  let wagen = 0,
    leute = 0,
    schlecht = 0;
  for (const t of [40, 400, 1234]) {
    const f = ORT.fahrende(ort, t, 0, 0, 1e5),
      m = ORT.menschen(ort, t, 0, 0, 1e5, false);
    wagen += f.length;
    leute += m.length;
    schlecht += f.filter((q) => ort.hausBei(q.x, q.y, 0)).length + m.filter((q) => ort.hausBei(q.x, q.y, 0)).length;
  }
  pruefe(
    wagen > 100 && leute > 100 && !schlecht,
    `${n}niemand fährt oder geht durch ein Haus (${wagen}, ${leute}, ${schlecht})`,
  );
  for (const b of STADTBLICKE.filter((q) => q.stadt === id)) {
    const a = b.fuss.a < 2 ? b.fuss.a * ort.platz : b.fuss.a,
      { fuss } = blickImOrt(ort, { ...b.fuss, a }, true);
    pruefe(
      !ort.hausBei(fuss.x, fuss.y, 1) && ort.frei(fuss.x, fuss.y, fuss.x, fuss.y),
      `${b.name}: zu Fuß beginnt im Freien`,
    );
  }
  pruefe(
    punkteAusPlan(ort).length === 3 && plan.kennzahlen.synagogen_plan >= plan.kennzahlen.synagogen_bedarf,
    n + 'genug Synagogen',
  );
  if (id === 'massada') {
    const { r: ringe, stufe, krone } = ORT.HUEGEL;
    pruefe(max(...bauten.map((h) => h.h)) < ort.h0 + ringe.length * stufe + krone.h, 'kein Haus überragt die Synagoge (Orach Chajim 150:2)'); // prettier-ignore
  }
  if (id === 'jericho') {
    pruefe(max(...plan.gebaeude.map((g) => g[5])) <= 3, 'niedrige Häuser wie auf dem Bild');
    pruefe(abs(plan.sonder.find((s) => s.typ === 'garten').a / 0.48 - 500) < 1, 'der Garten misst 500 Ellen (Sifrei Bamidbar 81)'); // prettier-ignore
  }
}

// ---------- Bahn zwischen den Hauptstädten (8.5 c) ----------
{
  const B = BAHN.erzeugeBahn(await BAHN.entpackeBahn(readFileSync(new URL('../../blaupause/data/land/bahn.hoehe', import.meta.url))), () => 0), // prettier-ignore
    staedte = B.halte.filter((h) => h.art === 'stadt'),
    felder = B.halte.filter((h) => h.art === 'feld'),
    stamm = (l) => new Set(l.map((h) => h.stamm).filter(Boolean)).size;
  pruefe(staedte.length === 13 && stamm(staedte) === 12 && felder.length === 12 && stamm(felder) === 12, 'die Bahn hält in zwölf Hauptstädten und Jerusalem, dazu auf einem Feld in jedem Anteil'); // prettier-ignore
  let [steil, eng, imLand] = [0, Infinity, 0];
  const S = 100 / 0.48;
  for (let s = S; s < B.LAENGE - S; s += S) {
    const [a, o, c] = [B.ort(s - S), B.ort(s), B.ort(s + S)],
      flaeche = abs((o.x - a.x) * (c.y - a.y) - (o.y - a.y) * (c.x - a.x));
    steil = max(steil, abs(c.h - a.h) / (2 * S));
    if (flaeche > 1) eng = min(eng, (S * S * 2 * S * 0.48) / (2 * flaeche));
    // Land der Kohanim und Leviim: von ihrem Nordrand bis zum Streifen der Stadt
    const y = o.y + M.HAUS.y;
    if (abs(o.x) < M.STREIFEN / 2 && y > M.NORDRAND.kohanim && y < M.NORDRAND.stadt) imLand++;
  }
  pruefe(steil < 0.036 && eng > 250, `flach und mit weiten Bögen: höchstens ${(steil * 100).toFixed(1)} %, engster Bogen ${Math.round(eng)} m`); // prettier-ignore
  pruefe(!imLand, `die Bahn fährt um das Land der Kohanim und Leviim herum (48:14) (${imLand})`);
  const zug = { s: staedte[0].s, v: 0 };
  let zeit = 0;
  while (!B.fahre(zug, staedte[1].s, 0.5) && zeit < 4000) zeit += 0.5;
  pruefe(zug.s === staedte[1].s && abs(zeit - B.dauer(staedte[0].s, staedte[1].s)) < 60, `der Zug hält genau am nächsten Bahnhof (${Math.round(zeit / 60)} Minuten)`); // prettier-ignore
  const { ecke, ...K } = BAHN.HOF.korn;
  pruefe(60 * ecke.a * ecke.b >= (K.a1 - K.a0) * (K.b1 - K.b0), 'die Ecke ist mehr als der sechzigste Teil des Feldes (Pea 1:2)'); // prettier-ignore
  for (const { stamm: s } of felder) {
    const hof = BAHN.erzeugeHof(B, s),
      n = hof.tiere.length,
      gezaehlt = hof.herde(0, n * BAHN.ZAEHLT + 5),
      ruhe = hof.leute(0, { schabbat: true }).length;
    if (gezaehlt.filter((q) => q.rot).length !== Math.floor(n / 10) || ruhe >= hof.leute(0).length || (hof.flur.herde === 'schaf') !== hof.tiere.some((q) => q.ziege)) pruefe(false, `Feld in ${s}: jedes zehnte Tier rot, am Schabbat ruht die Arbeit`); // prettier-ignore
  }
  pruefe(true, 'jedes zehnte Tier trägt den roten Strich (Bechorot 9:7), am Schabbat ruht die Arbeit');
  pruefe(B.sonne.length > 100 && B.sonne.filter((q) => [0, 1, 4].includes(B.klasse(q.x, q.y))).length < B.sonne.length * 0.05, `${B.sonne.length} Sonnenfelder auf kargem Land und Weide, nicht auf Äckern`); // prettier-ignore
}

// ---------- Reisen in der Hebe (8.5 d) ----------
{
  const { ZIELE, MITTEL, plane } = WEG,
    ort = (id) => ZIELE.find((z) => z.id === id),
    halbberg = 1500,
    aufDemBerg = (x, y) => max(abs(x - M.HAUS.x), abs(y - M.HAUS.y)) < halbberg - 20;
  pruefe(Object.keys(MITTEL).join() === 'fuss,rad,auto,taxi,shuttle,bus,bahn', 'sieben Arten zu reisen');
  pruefe(ZIELE.every((z) => H.frei(z.fuss[0], z.fuss[1]) && H.stromtiefe(z.fuss[0], z.fuss[1]) <= 0), 'jedes Ziel ist ein freier, trockener Platz'); // prettier-ignore
  // Jedes Ziel von der Mitte der Stadt, vom Schiloach und vom Strand aus, mit jedem Mittel
  const geplant = [];
  const fehlt = [];
  for (const von of ['mitte', 'schiloach', 'mittelmeer'])
    for (const mittel in MITTEL)
      for (const z of ZIELE) {
        if (z.id === von) continue;
        const e = plane(ort(von).fuss, z.fuss, mittel);
        if (e) geplant.push([von, mittel, z, e]);
        // Vom Schiloach und auf den Berg geht man zu Fuß, die Bahn hat eigene Bahnhöfe: Nur dort darf ein Mittel fehlen
        else if (
          mittel === 'fuss' ||
          (von === 'mitte' && !(mittel === 'bahn' && ['residenz', 'regierung'].includes(z.id)))
        )
          fehlt.push([von, mittel, z.id].join(' '));
      }
  pruefe(!fehlt.length, `${geplant.length} Reisen: Zu Fuß kommt man von überall überallhin, aus der Stadt mit jedem Mittel ${fehlt}`); // prettier-ignore
  const gangbar = (bahn, von, bis) => {
    for (let s = von, v = bahn.ort(von); s < bis; s += 0.5) {
      const o = bahn.ort(min(bis, s + 0.5));
      if (!H.frei(o.x, o.y, v.x, v.y)) return false;
      v = o;
    }
    return true;
  };
  let [krumm, luecke, berg, versperrt, neben, steil, wasser] = [0, 0, [], [], [], [0, ''], 0];
  for (const [von, mittel, z, etappen] of geplant) {
    let ende = ort(von).fuss;
    for (const e of etappen) {
      const { bahn } = e,
        name = `${von}→${z.id} ${mittel}/${e.mittel}`,
        [a, b] = [bahn.ort(0), bahn.ort(bahn.l)];
      if (hypot(a.x - ende[0], a.y - ende[1]) > 5) luecke++;
      ende = [b.x, b.y];
      let v = a;
      const schritt = e.mittel === 'fuss' ? 7 : 40;
      for (let s = schritt; s < bahn.l; s += schritt) {
        const o = bahn.ort(s);
        if (![o.x, o.y, o.w, bahn.tempo(s)].every(Number.isFinite)) krumm++;
        if (e.mittel !== 'fuss' && aufDemBerg(o.x, o.y)) berg.push(name);
        if (H.stromtiefe(o.x, o.y) > 0.6 && H.stand(o.x, o.y) < H.boden(o.x, o.y) + 0.5) wasser++;
        // Ein großer Schritt schneidet Ecken ab; was dabei anstößt, wird in kleinen Schritten nachgegangen
        if (!H.frei(o.x, o.y, v.x, v.y) && !gangbar(bahn, s - schritt, s))
          versperrt.push(name + ' ' + [o.x, o.y].map(Math.round));
        // Beim Abbiegen darf ein Bus bis drei Ellen über den Rand der Fahrbahn schwenken
        if (['auto', 'taxi', 'shuttle', 'bus'].includes(e.mittel) && !WEG.aufStrasse(o.x, o.y, -3)) neben.push(name + ' ' + [o.x, o.y].map(Math.round)); // prettier-ignore
        const k = abs(H.stand(o.x, o.y) - H.stand(v.x, v.y)) / hypot(o.x - v.x, o.y - v.y);
        if (['auto', 'taxi', 'shuttle', 'bus'].includes(e.mittel) && k > steil[0]) steil = [k, name];
        v = o;
      }
    }
    if (hypot(ende[0] - z.fuss[0], ende[1] - z.fuss[1]) > 5) luecke++;
  }
  pruefe(!krumm && !luecke, `jede Reise ist lückenlos und kommt am Ziel an (${krumm}, ${luecke})`);
  pruefe(!berg.length, `auf den Berg des Hauses fährt nichts (Rambam Beit HaBechira 7:2) ${berg.slice(0, 3)}`);
  pruefe(!versperrt.length, `unterwegs steht nichts im Weg (${versperrt.length}) ${versperrt.slice(0, 3)}`);
  pruefe(!neben.length && !wasser, `Wagen bleiben auf der Straße, niemand fährt durch den Strom (${neben.length}, ${wasser}) ${neben.slice(0, 3)}`); // prettier-ignore
  // Die Bergstraße hat in der Mitte höchstens zwölf von hundert; auf der Innenspur einer Kehre ist der Weg kürzer
  pruefe(steil[0] < 0.14, `keine Reise führt Wagen zu steil hinauf: ${(steil[0] * 100).toFixed(1)} % ${steil[1]}`);
  // Nicht nur die Reisen: jede Straße des Netzes, auf ganzer Länge
  const GRENZE = (k) => ({ tor: 0.02, ring: 0.02, gasse: 0.08, haupt: 0.08, neben: 0.08, land: k.w >= 26 ? 0.08 : 0.1 })[k.art]; // prettier-ignore
  const zuSteil = [];
  let gemessen = 0;
  for (const k of WEG.wegenetz().kanten) {
    const grenze = GRENZE(k);
    if (!grenze) continue;
    for (let i = 1; i < k.p.length; i++) {
      const [a, b] = [k.p[i - 1], k.p[i]],
        l = hypot(b[0] - a[0], b[1] - a[1]),
        n = Math.ceil(l / 40),
        h = Array.from({ length: n + 1 }, (_, j) => H.stand(a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n)); // prettier-ignore
      gemessen += l;
      // Über kurze Knicke der Linie fährt niemand; gemessen wird ab zehn Ellen
      if (l > 10) for (let j = 1; j <= n; j++) if (abs(h[j] - h[j - 1]) * n / l > grenze + 0.006) zuSteil.push(`${k.art} ${a.map(Math.round)} ${((abs(h[j] - h[j - 1]) * n * 100) / l).toFixed(0)} %`); // prettier-ignore
    }
  }
  pruefe(gemessen > 1e6 && !zuSteil.length, `alle Straßen: höchstens 8 %, schmale Landstraßen 10 % (${Math.round(gemessen * 0.00048)} km, ${zuSteil.length}) ${zuSteil.slice(0, 3)}`); // prettier-ignore
  const { strassen, alle: daemme } = H.hangbau(),
    hoch = max(...strassen.flatMap((S) => S.p.map((c, i) => S.H[i] - H.landboden(...c)))),
    absatz = max(...strassen.flatMap((S) => [0, S.p.length - 1].map((i) => abs(S.H[i] - H.landboden(...S.p[i])))));
  pruefe(strassen.length > 20 && hoch < 34 && absatz < 0.5, `die Straßen am Hang liegen auf Dämmen bis ${(hoch * 0.48).toFixed(0)} m und schließen ohne Absatz an`); // prettier-ignore
  pruefe(daemme.filter((S) => S.art === 'stufen').every((S) => S.p.every((c, i) => S.H[i] >= H.landboden(...c) - 0.01)), 'geradeaus führen Stufen für alle, die zu Fuß gehen'); // prettier-ignore
  // Kein Abkürzen über den Berg: Wer von Osten nach Westen will, geht außen herum
  const [ost, west] = [WEG.amUferweg(3000, 1, 1), WEG.amUferweg(3000, 1, -1)],
    quer = plane(ost, west, 'fuss');
  let drauf = 0;
  for (const { bahn } of quer)
    for (let s = 0; s < bahn.l; s += 20) if (aufDemBerg(bahn.ort(s).x, bahn.ort(s).y)) drauf++;
  pruefe(!drauf, 'der Berg des Hauses ist keine Abkürzung (Berachot 9:5)');
  pruefe(!WEG.fahrbar(M.HAUS.x + 1000, M.HAUS.y + 1000, M.HAUS.x + 1000, M.HAUS.y + 1001, 'rad'), 'auch wer selbst fährt, kommt nicht hinauf'); // prettier-ignore
  // Der Strom hat auf beiden Seiten Uferwege, nach Osten und nach Westen
  let ufer = 0;
  for (const lauf of [-1, 1])
    for (const seite of [-1, 1])
      for (let s = 100, v = WEG.amUferweg(90, seite, lauf); s < WEG.UFERENDE[lauf]; s += 10) {
        const o = WEG.amUferweg(s, seite, lauf);
        if (H.stromtiefe(...o) > 0 || !H.frei(...o, ...v)) ufer++;
        v = o;
      }
  pruefe(!ufer, `an beiden Armen des Stroms geht man die ganze Strecke trocken, bis ans Mittelmeer (Secharja 14:8) (${ufer})`); // prettier-ignore
  for (const w of WEG.WANDERUNGEN)
    for (const mittel of w.mittel) {
      const punkte = w.punkte ?? w.ueber.map((id) => ort(id).fuss),
        e = WEG.planeWeg(punkte, mittel);
      let zu = 0;
      if (e) for (let s = 0; s < e[0].bahn.l; s += 40) if (!gangbar(e[0].bahn, s, min(e[0].bahn.l, s + 40))) zu++;
      pruefe(e && !zu, `${mittel === 'rad' ? 'Radtour' : 'Wanderung'} »${w.name}«: ${e && Math.round(WEG.kilometer(e[0].bahn.l))} km, frei (${zu})`); // prettier-ignore
    }
  const busse = plane(ort('mitte').fuss, ort('schiloach').fuss, 'bus').find((e) => e.mittel === 'bus'),
    zuege = plane(ort('mitte').fuss, ort('schiloach').fuss, 'bahn').find((e) => e.mittel === 'bahn');
  pruefe(busse.halte.length > 2 && zuege.halte.length > 2, `Bus und Bahn halten unterwegs: ${zuege.halte.map((h) => h.name).join(', ')}`); // prettier-ignore
  // Schabbat: die ganze Stadt zählt wie vier Ellen, von ihrem Rand zweitausend Ellen (Rambam Schabbat 27:1–2)
  const stadt = WEG.schabbatort([43, -330]);
  pruefe(WEG.SCHABBATWEG === 2000 && ZIELE.filter((z) => WEG.ausserhalb(stadt, ...z.fuss) <= 2000).every((z) => z.gruppe === 'Jerusalem'), 'am Schabbat endet der Weg zweitausend Ellen vor der Stadt'); // prettier-ignore
  const ids = BLICKE.flatMap((b) => (b.wege ?? []).map(([, id]) => id)).filter((id) => id.startsWith('reise:'));
  pruefe(ids.length > 8 && ids.every((id) => ort(id.split(':')[1]) && MITTEL[id.split(':')[2]]), `${ids.length} Knöpfe in den Karten führen auf eine Reise`); // prettier-ignore
}

// ---------- Texte ----------
const punkte = [...punkteAusPlan({ bauten: [], plan: { kennzahlen: { einwohner: 1 } } }), ...BLICKE.flatMap((q) => [...q.punkte, ...Object.values(q.zusatz ?? {}).flat()]), ...FUSS.punkte, ...MAUER]; // prettier-ignore
pruefe(
  punkte.every(([s]) => STUFE[s]),
  'jeder Satz hat eine Stufe',
);
pruefe(punkte.every(([s, , q]) => q || s === 'vorgabe' || s === 'annahme'), 'was die Quellen sagen, nennt die Stelle'); // prettier-ignore
const ohne = [...punkte.filter((q) => !q[3]).map((q) => q[2]), ...VORGABEN.map((v) => v.quelle)].filter(Boolean).flatMap(zerlege).filter((z) => !z.adresse); // prettier-ignore
pruefe(
  punkte.every(([s, , , netz]) => (s === 'karte' ? /^https:\/\//.test(netz) : !netz || s === 'weise')),
  'Landeskunde nennt ihre Seite im Netz',
);
pruefe(!ohne.length, 'jede Stelle ist verlinkt ' + ohne.map((z) => z.text).join());
pruefe(VORGABEN.map((v) => v.id).join() === 'energie,antrieb,bauweise,land', 'vier Bauregeln');

// ---------- Ansicht ----------
if (process.env.NUR !== 'rechnen') {
  const require = createRequire(import.meta.url);
  let pw;
  try {
    pw = require('playwright');
  } catch {
    pw = require(path.join(process.env.NODE_PATH || '/opt/node22/lib/node_modules', 'playwright'));
  }
  const URL_NEU = process.env.URL_NEU || 'http://127.0.0.1:5199/',
    browser = await pw.chromium.launch();
  const seite = async (n, width, height, orte) => {
    const p = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
    p.setDefaultTimeout(60000);
    p.on('pageerror', (e) => pruefe(false, n + e.message));
    p.on('console', (m) => m.type() === 'error' && /shader|webgl|three/i.test(m.text()) && pruefe(false, n + m.text()));
    await p.goto(URL_NEU + '?ansicht=kuenftig&ort=' + orte[0]);
    await p.waitForSelector('.kj[data-fertig]');
    const probe = (t) => p.evaluate(async (z) => (await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene.probe(z), t); // prettier-ignore
    const menue = async (knopf, text) => {
      await p.click(`.kj-leiste button:nth-child(${knopf})`);
      // Zuerst der Eintrag, der genau so heißt: »En Gedi« steht auch in anderen Zeilen. Sonst der erste, in dem der Text vorkommt
      const alle = p.locator('.ob-menue:not([hidden]) button:not(.ob-menue-griff)'),
        genau = alle.filter({ has: p.locator('.ob-eintrag-text').getByText(text, { exact: true }) });
      await alle.first().waitFor();
      // Der Klick zurück ins Mikdash baut die ganze Szene; ohne Grafikkarte dauert das. Gewartet wird danach auf das Ergebnis.
      await ((await genau.count()) ? genau : alle.filter({ hasText: text })).first().click({ noWaitAfter: true, timeout: 120000 }); // prettier-ignore
    };
    const passt = () =>
      p.evaluate(() =>
        [...document.querySelectorAll('.kj-karte, .kj-leiste button, .kj-gang:not([hidden]) button')].every((e) => {
          const r = e.getBoundingClientRect();
          return r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5;
        }),
      );
    for (const id of orte) {
      const o = BLICKE.find((q) => q.id === id);
      if (id !== orte[0]) await menue(2, o.name);
      await p.waitForFunction((t) => document.querySelector('.kj-titel').textContent === t, o.name);
      const r = await probe(40);
      pruefe((await p.textContent('.kj-titel')) === o.name && r.dreiecke > 1000 && (await passt()), `${n}${o.name}: ${r.dreiecke} Dreiecke`); // prettier-ignore
    }
    return { p, probe, menue, passt };
  };
  /** Die Karte des Landes mit Finger oder Maus: Anteil antippen, Stadt antippen, zurück */
  const karte = async (n, optionen) => {
    const p = await browser.newPage({ ...optionen, reducedMotion: 'reduce' }),
      finger = !!optionen.hasTouch;
    p.setDefaultTimeout(60000);
    p.on('pageerror', (e) => pruefe(false, n + e.message));
    await p.goto(URL_NEU + '?ansicht=kuenftig&ort=land');
    await p.waitForSelector('.kj[data-fertig]');
    const titel = (t) => p.waitForFunction((q) => document.querySelector('.kj-titel').textContent === q, t),
      // Eine freie Stelle des Bildes suchen, unter der das Gewünschte liegt
      stelle = (soll) =>
        p.evaluate(async (q) => {
          const { szene } = (await import('/src/oberflaechen/kuenftig/index.js')).kuenftig;
          szene.probe();
          for (let y = 70; y < innerHeight; y += 4)
            for (let x = 4; x < innerWidth; x += 4) {
              if (document.elementFromPoint(x, y)?.className !== 'kj-bild') continue;
              const t = szene.treffer(x, y, 20);
              if (t && Object.keys(q).every((k) => t[k] === q[k])) return [x, y];
            }
          return null;
        }, soll),
      tippe = async (soll) => {
        const o = await stelle(soll);
        pruefe(o, `${n}${Object.values(soll)} ist auf der Karte zu treffen`);
        if (o) await (finger ? p.touchscreen.tap(...o) : p.mouse.click(...o));
      },
      knopf = (text) => p.locator('.kj-weiter button', { hasText: text }).click();
    await tippe({ stamm: 'Naftali' });
    await titel('Anteil Naftali');
    await tippe({ stadt: 'chazor' });
    await titel('Chazor');
    pruefe(true, n + 'ein Tipp auf die Stadt führt hinein');
    await knopf('Anteil Efrajim');
    await titel('Anteil Efrajim');
    await knopf('Zur Hauptstadt');
    await titel('Chazor');
    await knopf('Karte des Landes');
    await titel('Karte des Landes');
    pruefe(true, n + 'und wieder zurück auf die Karte');
    await p.close();
  };
  /** Der Strom mit Knöpfen und eigenen Schritten; auf dem Telefon mit dem Finger. Hier mit Bewegung, damit man die Meile geht */
  const strom = async (n, optionen, unten) => {
    const p = await browser.newPage(optionen),
      finger = !!optionen.hasTouch,
      tippe = (l) => (finger ? l.tap() : l.click()),
      knopf = (text) => tippe(p.locator('.kj-weiter button', { hasText: text })),
      titel = (t) => p.waitForFunction((q) => document.querySelector('.kj-titel').textContent.startsWith(q), t),
      ist = () => p.evaluate(async () => { const { geher, stand } = (await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene; return { ...geher, ...stand }; }), // prettier-ignore
      // Mitten in den Strom stellen und selbst weitergehen
      stelle = (s, a) => p.evaluate(async ([q, b]) => { const Q = await import('/src/kuenftig/hebe.js'), { geher } = (await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene, [x, y] = Q.amStrom(q, b, -1); Object.assign(geher, { x, y, w: Math.PI }); }, [s, a]), // prettier-ignore
      meldung = (t) => p.waitForFunction((q) => { const e = document.querySelector('.kj-pegel'); return !e.hidden && e.textContent.includes(q); }, t); // prettier-ignore
    p.setDefaultTimeout(90000);
    p.on('pageerror', (e) => pruefe(false, n + e.message));
    p.on('console', (m) => m.type() === 'error' && /shader|webgl|three/i.test(m.text()) && pruefe(false, n + m.text()));
    if (!unten) {
      await p.goto(URL_NEU + '?ansicht=kuenftig&ort=strom');
      await p.waitForSelector('.kj[data-fertig]');
      await knopf('Zu Fuß nach Osten');
      await titel('Der Strom beginnt');
      pruefe((await ist()).zuFuss, n + 'am Anfang des Stroms steht man gleich zu Fuß');
      await knopf('Tausend Ellen messen');
      await titel('Tausend Ellen');
      await meldung('Ellen von der Mauer');
      await p.waitForFunction(async () => { const Q = await import('/src/kuenftig/hebe.js'), { geher } = (await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene; return Math.abs(geher.x - Q.amStrom(1000, 0)[0]) < 1; }); // prettier-ignore
      pruefe(true, n + 'die tausend Ellen geht man am Ufer entlang bis zum nächsten Halt');
      await stelle(1000, 2);
      const los = await p.locator('.kj-gang button', { hasText: 'Gehen' }).boundingBox();
      await p.mouse.move(los.x + los.width / 2, los.y + los.height / 2);
      await p.mouse.down();
      await meldung('Knöcheln');
      await p.mouse.up();
      pruefe(true, n + 'ein paar Schritte hinein: Das Wasser reicht bis zu den Knöcheln');
      await stelle(4000, 1);
      await p.mouse.down();
      await meldung('Weiter geht es nicht');
      await p.mouse.up();
      const { x, y } = await ist();
      pruefe(H.stromtiefe(x, y) < F.HUEFTE, n + 'bei viertausend Ellen hält das Wasser auf');
    } else {
      await p.goto(URL_NEU + '?ansicht=kuenftig&ort=strom-schwimmen');
      await p.waitForSelector('.kj[data-fertig]');
      await knopf('Weiter');
      await titel('Zurück am Ufer');
      pruefe(true, n + 'zurück am Ufer: die Bäume');
      await knopf('Weiter');
      await titel('Hinab in die Arawa');
      pruefe((await ist()).welt === 'land', n + 'die Karte zeigt den Weg hinab');
      for (const [text, name] of [
        ['An der Mündung', 'Der Strom kommt ins Meer'],
        ['Zu den Fischern', 'Fischer und Netze'],
        ['Salzlachen', 'Lachen für das Salz'],
      ]) {
        // prettier-ignore
        await knopf(text);
        await titel(name);
        const s = await ist();
        pruefe(s.welt === 'ort' && s.zuFuss, `${n}${name}: zu Fuß dort`);
      }
      await knopf('Zurück');
      await titel('Fischer und Netze');
      await knopf('En Gedi');
      await titel('En Gedi: am Ufer');
      pruefe(true, n + 'und weiter ans Ufer von En Gedi');
    }
    await p.close();
  };
  const offen = async (n, optionen, ort) => {
    const p = await browser.newPage(optionen),
      finger = !!optionen.hasTouch,
      tippe = (l) => (finger ? l.tap() : l.click());
    p.setDefaultTimeout(90000);
    p.on('pageerror', (e) => pruefe(false, n + e.message));
    p.on('console', (m) => m.type() === 'error' && /shader|webgl|three/i.test(m.text()) && pruefe(false, n + m.text()));
    await p.goto(URL_NEU + '?ansicht=kuenftig&ort=' + ort);
    await p.waitForSelector('.kj[data-fertig]');
    const feld = p.locator('.ob-menue:not([hidden])');
    return {
      p,
      tippe,
      feld,
      knopf: (text) => tippe(p.locator('.kj-weiter button', { hasText: text }).first()),
      titel: (t) => p.waitForFunction((q) => document.querySelector('.kj-titel').textContent.startsWith(q), t),
      meldung: (t) => p.waitForFunction((q) => { const e = document.querySelector('.kj-pegel'); return !e.hidden && e.textContent.includes(q); }, t), // prettier-ignore
      /** Im Menü »Reise« ein Mittel und dann ein Ziel wählen */
      reise: async (mittel, ziel) => {
        if (!(await feld.locator('.kj-mittel').count()))
          await tippe(p.locator('.kj-leiste button', { hasText: /^Reise$/ }));
        await tippe(feld.locator('.kj-mittel button', { hasText: mittel }));
        if (ziel) await tippe(feld.locator('button', { hasText: ziel }).first());
      },
      ist: () => p.evaluate(async () => { const { geher, stand, reise } = (await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene; return { ...geher, ...stand, reise: reise.laeuft && reise.lage() }; }), // prettier-ignore
    };
  };
  /** Fahren, gehen und selbst lenken in der Hebe: auf dem PC mit Bahn und Bus, auf dem Telefon mit Rad, Schabbat und Strand */
  const reisen = async (n, optionen, unten) => {
    const { p, tippe, feld, knopf, titel, meldung, reise, ist } = await offen(
      n,
      optionen,
      unten ? 'fuss' : 'west-quelle',
    );
    if (unten) {
      await reise('Bahn', 'Schiloach');
      await titel('Zur Bahn: Schiloach');
      await p.waitForFunction(() => document.querySelector('.kj-titel').textContent.startsWith('Bahn: Schiloach'));
      const a = await ist();
      await meldung('km/h');
      await p.waitForFunction(async (y) => (await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene.reise.lage().rest < y - 0.05, a.reise.rest); // prettier-ignore
      pruefe((await ist()).reise.mittel === 'bahn', n + 'zu Fuß zum Bahnsteig, dann fährt die Bahn los');
      await knopf('Von außen ansehen');
      await p.locator('.kj-weiter button', { hasText: 'Wieder einsteigen' }).waitFor();
      pruefe((await ist()).reise.aussen, n + 'von außen sieht man den eigenen Zug');
      await knopf('Gleich dort sein');
      await meldung('Angekommen');
      const s = await ist();
      pruefe(!s.reise && s.zuFuss && s.dort, n + 'angekommen am Schiloach, zu Fuß');
      await knopf('Zu Fuß hinauf zum Haus');
      await meldung('zu Fuß');
      await p.waitForFunction(async (y) => (await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene.geher.y < y - 40, s.y); // prettier-ignore
      await knopf('Gleich dort sein');
      await meldung('Angekommen');
      const oben = await ist();
      pruefe(hypot(oben.x - M.HAUS.x, oben.y - M.HAUS.y) < 1500, n + 'vom Schiloach zu Fuß hinauf vor das Haus');
      await reise('Autobus', 'Mitte der Stadt');
      await titel('Zum Autobus');
      await knopf('Hier stehen bleiben');
      pruefe(!(await ist()).reise, n + 'unterwegs kann man stehen bleiben');
    } else {
      await titel('Der Strom nach Westen');
      const vier = await p.locator('.kj-leiste button').evaluateAll((l) => l.every((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.height >= 44; })); // prettier-ignore
      pruefe(vier && (await p.locator('.kj-leiste button').count()) === 4, n + 'vier Knöpfe passen nebeneinander');
      await reise('Fahrrad', 'Strand am Mittelmeer');
      await meldung('km/h');
      pruefe((await ist()).reise.mittel === 'rad', n + 'mit dem Rad am Strom nach Westen');
      await knopf('Gleich dort sein');
      await titel('Am Mittelmeer');
      const s = await ist();
      pruefe(s.x < -121000 && H.stromtiefe(s.x, s.y) === 0, n + 'am Strand des Mittelmeers, trocken');
      await reise('Fahrrad', 'Frei losfahren');
      await titel('Fahrrad: Du lenkst');
      const a = await ist(),
        los = await p.locator('.kj-gang button', { hasText: 'Fahren' }).boundingBox();
      await p.mouse.move(los.x + los.width / 2, los.y + los.height / 2);
      await p.mouse.down();
      await p.waitForFunction(async ([x, y]) => { const { geher: g } = (await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene; return Math.hypot(g.x - x, g.y - y) > 20; }, [a.x, a.y]); // prettier-ignore
      await p.mouse.up();
      pruefe(true, n + 'selbst lenken, mit dem Finger auf »Fahren«');
      await knopf('Aussteigen');
      await tippe(p.locator('.kj-leiste button', { hasText: /^Mehr$/ }));
      await tippe(feld.locator('button', { hasText: 'Schabbat' }).first());
      await p.keyboard.press('Escape');
      await tippe(p.locator('.kj-leiste button', { hasText: /^Reise$/ }));
      const zu = await feld.locator('.kj-mittel button').evaluateAll((l) => l.filter((e) => e.disabled).length);
      pruefe(zu === 6, n + 'am Schabbat ruhen alle Fahrzeuge, nur zu Fuß geht es weiter');
    }
    await p.close();
  };
  /** Die Bahn zwischen den Hauptstädten: einsteigen, fahren, auf dem Feld aussteigen, ernten und zählen */
  const landbahn = async (n, optionen, feldhalt) => {
    const { p, knopf, titel, meldung } = await offen(n, optionen, 'bahn'),
      lage = () => p.evaluate(async () => { const { bahn } = (await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene, { modus, halt, ziel, v, ernte, gezaehlt, tiere } = bahn.lage(); return { modus, halt: halt?.id, ziel: ziel?.id, v, ernte, gezaehlt, tiere }; }), // prettier-ignore
      vor = (s) =>
        p.evaluate(async (t) => (await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene.bahn.vor(t), s);
    await titel('Mit der Bahn');
    const start = await lage();
    await knopf('Nach ');
    await meldung('km/h');
    const unterwegs = await lage();
    pruefe(unterwegs.ziel && unterwegs.ziel !== start.halt, n + 'der Zug fährt zur nächsten Hauptstadt');
    await knopf('Von außen ansehen');
    pruefe((await lage()).modus === 'aussen', n + 'der Zug von außen');
    if (feldhalt) {
      // Von Jerusalem aus liegt erst hinter dem nächsten Bahnhof ein Feld an der Strecke
      const feld = () => p.evaluate(async () => !!(await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene.bahn.feldVoraus()); // prettier-ignore
      for (let i = 0; i < 3 && !(await feld()); i++) {
        await vor(1e5);
        await p.locator('.kj-weiter button', { hasText: 'Aussteigen:' }).waitFor();
        await knopf('Nach ');
      }
      await knopf('Auf dem Feld in');
      await vor(1e5);
      await knopf('Aussteigen aufs Feld');
      await titel('Feld');
      await knopf('Feld ernten');
      await vor(200);
      pruefe((await lage()).ernte === 1, n + 'das Feld ist geerntet, die Ecke bleibt stehen');
      await knopf('Herde zählen');
      await vor(120);
      const z = await lage();
      pruefe(z.gezaehlt === z.tiere && z.tiere > 20, `${n}${z.gezaehlt} Tiere gezählt`);
    } else {
      await vor(1e5);
      const da = await lage();
      pruefe(da.halt === unterwegs.ziel && !da.v, n + 'er hält am Bahnhof ' + da.halt);
    }
    await p.close();
  };
  const PC = { viewport: { width: 1280, height: 800 } },
    TELEFON = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
  const teile = [
    async () => {
      const n = 'Städte im Land: ',
        { p, probe, menue, passt } = await seite(n, 960, 600, ['jericho', 'massada']);
      const titel = (t) => p.waitForFunction((q) => document.querySelector('.kj-titel').textContent === q, t);
      const r = await probe(40);
      pruefe(r.ort === 'massada' && r.fahrzeuge > 50 && r.menschen > 50 && r.dreiecke < 2.4e6, `${n}Massada: ${r.fahrzeuge} Wagen, ${r.menschen} Menschen`); // prettier-ignore
      await menue(2, 'Hier zu Fuß weiter');
      await titel('Zu Fuß: Massada');
      const wo = () => p.evaluate(async () => (({ x, y }) => [x, y])((await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene.geher)); // prettier-ignore
      const start = await wo();
      await p.keyboard.down('w');
      await p.waitForFunction(async ([x, y]) => { const g = (await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene.geher; return Math.hypot(g.x - x, g.y - y) > 2; }, start); // prettier-ignore
      await p.keyboard.up('w');
      pruefe(await passt(), n + 'zu Fuß die Treppe hinauf');
      await menue(4, 'Schabbat');
      await p.keyboard.press('Escape');
      const ruhe = await probe(40);
      pruefe(ruhe.fahrzeuge === 0 && ruhe.menschen > 50, n + 'am Schabbat fährt nichts');
      // Ohne Verbindung bleibt man, wo man ist, und es steht da, warum
      await p.route('**/blaupause/data/staedte/tekoa.*', (q) => q.abort());
      await menue(2, 'Tekoa');
      // Der Hinweis verschwindet nach sieben Sekunden, darum gleich lesen und erst dann das Bild prüfen
      const hinweis = await (
        await p.waitForFunction(() => document.querySelector('.kj-fehler')?.textContent)
      ).jsonValue();
      pruefe((await probe(40)).ort === 'massada' && /ließ sich nicht laden/.test(hinweis), n + 'misslingt das Laden, steht es da'); // prettier-ignore
      await p.unroute('**/blaupause/data/staedte/tekoa.*');
      await menue(2, 'Tekoa');
      await titel('Tekoa');
      pruefe((await probe(40)).ort === 'tekoa', n + 'danach geht es weiter');
      // Zwei Städte schnell hintereinander, die erste kommt später an: Es gilt die zweite
      await p.route('**/blaupause/data/staedte/gat.*', (q) => setTimeout(() => q.continue(), 9000));
      const spaet = p.waitForResponse('**/blaupause/data/staedte/gat.json', { timeout: 60000 });
      await menue(2, 'Gat');
      await menue(2, 'En Gedi');
      await titel('En Gedi');
      await spaet;
      await p.waitForTimeout(1500);
      pruefe((await probe(40)).ort === 'engedi' && (await p.textContent('.kj-titel')) === 'En Gedi', n + 'die zuletzt gewählte Stadt gilt'); // prettier-ignore
      await menue(2, 'Torstraße');
      await titel('Torstraße');
      pruefe((await probe(40)).dreiecke > 1000, n + 'und zurück nach Jerusalem');
      await p.close();
    },
    async () => {
      const n = '1280 × 800: ',
        { p, probe, menue, passt } = await seite(n, 1280, 800, ['strasse', 'land']);
      await menue(2, 'Torstraße');
      const werktag = await probe(40);
      pruefe(werktag.fahrzeuge > 20 && werktag.menschen > 10, `${n}am Werktag fahren ${werktag.fahrzeuge}, zu Fuß ${werktag.menschen}`); // prettier-ignore
      await menue(4, 'Schabbat');
      await p.keyboard.press('Escape');
      const ruhe = await probe(40);
      pruefe(ruhe.fahrzeuge === 0 && ruhe.menschen > 10, `${n}am Schabbat fährt nichts, zu Fuß ${ruhe.menschen}`);
      await menue(4, 'Unsere Bauregeln');
      pruefe((await p.locator('.kj-regel').count()) === 4, n + 'Bauregeln zum Nachlesen');
      await p.click('.kj-blatt button');
      await menue(2, 'Zu Fuß durch die Stadt');
      const gang = await p.evaluate(async () => {
        const { imHaus } = await import('/src/kuenftig/plan.js'),
          { geher } = (await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene;
        return [geher.x, geher.y, imHaus(geher.x, geher.y)];
      });
      pruefe(!gang[2] && (await passt()), n + 'zu Fuß beginnt auf freiem Platz');
      await p.keyboard.down('w');
      await p.waitForFunction(async (y) => Math.abs((await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene.geher.y - y) > 2, gang[1]); // prettier-ignore
      await p.keyboard.up('w');
      pruefe(true, n + 'Gehen mit der Taste W');
      await menue(2, 'Übergang der roten Kuh');
      pruefe((await probe(40)).menschen === 0, n + 'am Schabbat steht der Übergang leer');
      await menue(4, 'Schabbat');
      await p.keyboard.press('Escape');
      // Die Hebe: jeder neue Ort öffnet sich, unterwegs sind Pilger, Bahn und der Zug mit der Kuh
      for (const [ort, soll] of Object.entries({ schiloach: 30, uebergang: 3, oelberg: 10, levi: 0 })) {
        const { name, fuss } = BLICKE.find((q) => q.id === ort);
        await menue(2, name);
        const z = await probe(40);
        pruefe(z.menschen >= soll && z.dreiecke > 1e5 && z.dreiecke < 2.4e6, `${n}${name}: ${z.menschen} Menschen, ${Math.round(z.dreiecke / 1000)} Tsd. Dreiecke`); // prettier-ignore
        await menue(2, 'Hier zu Fuß weiter');
        const g = await p.evaluate(async () => (({ x, y }) => [x, y])((await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene.geher)); // prettier-ignore
        const da = (await p.textContent('.kj-titel')) === 'Zu Fuß: ' + name;
        pruefe(hypot(g[0] - fuss.x, g[1] - fuss.y) < 1 && da && (await passt()), `${n}${name}: zu Fuß dort`);
      }
      // Middot 2:4 am fertigen Bau: Vom Holzstoß aus geht der Blick über Mauer und Höfe in den Eingang
      const sicht = await p.evaluate(async () => {
        const [B, Q] = await Promise.all([import('/src/kuenftig/bauten.js'), import('/src/kuenftig/hebe.js')]),
          V = Q.VERSATZ.haus,
          [ax, ah, ay] = [Q.STAETTE.x0 + 128, Q.STAETTE.h + 3.7, Q.ACHSE],
          frei = (h1) => {
            const [bx, bh] = [V.x + 100, V.h + h1];
            for (const k of ['haus', 'bergmauer']) {
              const p = B[k]().attributes.position.array;
              for (let i = 0; i < p.length; i += 9) {
                // Schnitt der Sehlinie (in der Ebene y = ay) mit jedem Dreieck
                const s = [];
                for (let j = 0; j < 3; j++) {
                  const [a, b] = [i + j * 3, i + ((j + 1) % 3) * 3],
                    [u, v] = [p[a + 2] - ay, p[b + 2] - ay];
                  if (u < 0 !== v < 0) s.push([0, 1].map((q) => p[a + q] + ((p[b + q] - p[a + q]) * u) / (u - v)));
                }
                if (s.length < 2) continue;
                const f = ([x, h]) => h - (ah + ((bh - ah) * (x - ax)) / (bx - ax)),
                  [c, d] = s.map(f);
                if (c < 0 === d < 0) continue;
                const x = s[0][0] + ((s[1][0] - s[0][0]) * c) / (c - d);
                if (x > bx && x < ax) return false;
              }
            }
            return true;
          };
        return [20, 50, 55, 60].map(frei);
      });
      pruefe(!sicht[0] && sicht.slice(1).every(Boolean), n + 'vom Ölberg sieht man den Eingang des Heichal, über die niedrige Mauer hinweg'); // prettier-ignore
      const uhr = () => p.evaluate(async () => (await import('/src/simulation/engine.js')).elapsed);
      const vorher = await uhr();
      await p.waitForTimeout(600);
      const steht = await uhr();
      await p.evaluate(async () => (await import('/src/oberflaechen/rahmen.js')).wechsle('klassisch'));
      pruefe(vorher === steht, n + 'das Mikdash ruht so lange');
      await p.waitForTimeout(600);
      pruefe((await uhr()) > steht, n + 'und läuft danach weiter');
      pruefe((await p.locator('.kj').count()) === 0 && (await p.isVisible('.layout')), n + 'zurück ohne Rückstände');
      await p.close();
    },
    async () => {
      const { p, menue } = await seite('390 × 844: ', 390, 844, ['stadt', 'platz']);
      const auf = () => p.getAttribute('.kj-kopf', 'aria-expanded');
      pruefe((await auf()) === 'false', '390 × 844: das Textfeld ist zuerst klein');
      await p.click('.kj-kopf');
      pruefe((await auf()) === 'true' && (await p.locator('.kj-punkte li').count()) > 1, '390 × 844: es klappt auf');
      await menue(1, 'Betrachten');
      await p.waitForSelector('.bt-ort', { timeout: 120000 });
      pruefe((await p.locator('.kj').count()) === 0, '390 × 844: zurück zu »Betrachten«');
      await p.close();
    },
  ];
  // Ohne Grafikkarte rechnet der Prozessor jedes Bild. Die Städte kommen darum nach den beiden Teilen zu Jerusalem an die
  // Reihe; zu dritt dauerte allein das Öffnen auf GitHub schon einmal länger als eine Minute.
  const [staedte, ...jerusalem] = teile;
  // NUR=stadt, staedte, karte, strom, reise oder bahn: nur dieser Teil; mehrere mit Komma
  const TEILE = ['stadt', 'staedte', 'karte', 'strom', 'reise', 'bahn'],
    nur = process.env.NUR ? process.env.NUR.split(',') : TEILE,
    fremd = nur.filter((n) => !TEILE.includes(n));
  if (fremd.length) throw new Error(`NUR=${fremd}: diesen Teil gibt es nicht (rechnen, ${TEILE.join(', ')})`);
  if (nur.includes('stadt')) await Promise.all(jerusalem.map((teil) => teil()));
  if (nur.includes('staedte')) await staedte();
  if (nur.includes('staedte') || nur.includes('karte')) await Promise.all([karte('Karte PC: ', PC), karte('Karte Telefon: ', TELEFON)]); // prettier-ignore
  if (nur.includes('strom')) await Promise.all([strom('Strom Telefon: ', TELEFON, false), strom('Strom PC: ', PC, true)]); // prettier-ignore
  if (nur.includes('reise')) await Promise.all([reisen('Reise PC: ', PC, true), reisen('Reise Telefon: ', TELEFON, false)]); // prettier-ignore
  if (nur.includes('bahn')) await Promise.all([landbahn('Bahn PC: ', PC, true), landbahn('Bahn Telefon: ', TELEFON, false)]); // prettier-ignore
  await browser.close();
}
console.log(fehler.length ? `\n${fehler.length} Fehler` : '\nAlles in Ordnung');
process.exit(fehler.length ? 1 : 0);
