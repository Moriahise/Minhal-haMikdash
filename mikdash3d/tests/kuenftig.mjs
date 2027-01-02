// Künftiges Jerusalem und das Land: Maße nach Jecheskel 45 und 48, Bauregeln, Verkehr, Energie (Node) und die Ansicht
// (Browser). Aufruf: npm run dev (Port 5199) in einem Fenster, dann: npm run test:kuenftig. NUR=rechnen lässt den Browser weg,
// NUR=staedte prüft im Browser nur die Städte und die Karte des Landes, NUR=karte nur die Karte, NUR=strom nur den Strom,
// NUR=reise nur Bahn, Bus, Wagen, Rad und Wege, NUR=bahn nur die Bahn zwischen den Hauptstädten, NUR=wege nur Straßen und Pfade
// im ganzen Land, NUR=stadt nur Jerusalem und die Hebe, NUR=rute nur den Rundgang mit der Messrute durch das Haus,
// NUR=saal nur die Synagoge von innen, NUR=dienst nur das Tamid, NUR=brote nur das Backen im künftigen Haus,
// NUR=opfer die Opfer und Feste (opfer-pc, opfer-gang, opfer-1 bis opfer-10).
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
import { RUTEBLICKE, welt as ruteWelt, zug as ruteZug } from '../src/kuenftig/rutekarten.js';
import * as F from '../src/kuenftig/fluss.js';
import * as BAHN from '../src/kuenftig/bahn.js';
import * as WEG from '../src/kuenftig/hebewege.js';
import * as LANDWEGE from '../src/kuenftig/landwege.js';
import * as WEGKARTEN from '../src/kuenftig/landwegkarten.js';
import * as BAHNFORM from '../src/kuenftig/bahnform.js';
import * as ORT from '../src/kuenftig/ort.js';
import { blickImOrt, punkteAusPlan } from '../src/kuenftig/ortkarten.js';
import { zerlege } from '../src/daten/quellenangabe.js';
import * as J from '../src/kuenftig/jecheskel.js';
import * as HB from '../src/kuenftig/hausbau.js';
import * as S from '../src/kuenftig/saal.js';
import * as D from '../src/kuenftig/dienst.js';
import * as BROT from '../src/kuenftig/brote.js';
import { BROTBLICKE } from '../src/kuenftig/brotekarten.js';
import { DIENSTBLICKE } from '../src/kuenftig/dienstkarten.js';
import * as OPF from '../src/kuenftig/opfer.js';
import * as GER from '../src/kuenftig/gericht.js';
import { opferkarten } from '../src/kuenftig/opferkarten.js';
import { OPFER, OPFERBLICKE, dienstVon } from '../src/kuenftig/opferliste.js';
import { amRing, liegend as liegtDa } from '../src/mikdash/blutdienst.js';
import { SAALBLICKE } from '../src/kuenftig/saalkarten.js';
import { ABSCHNITTE as WOCHEN, GESANG, wochenabschnitt } from '../src/kuenftig/aufnahmen.js';
import * as RAT from '../src/kuenftig/rat.js';
import { ABSATZ, TERUMA } from '../src/kuenftig/teruma.js';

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
// ---------- Haus und Höfe nach Jecheskel 40–43 ----------
/** Wo eine Strecke die Dreiecke trifft: Anteile 0–1, der Reihe nach */
function getroffen(dreiecke, [ax, ay, ah], [bx, by, bh]) {
  const d = [bx - ax, bh - ah, by - ay],
    o = [ax, ah, ay],
    kreuz = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]],
    mal = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2],
    treffer = [];
  for (const p of dreiecke) {
    const e1 = [p[3] - p[0], p[4] - p[1], p[5] - p[2]],
      e2 = [p[6] - p[0], p[7] - p[1], p[8] - p[2]],
      h = kreuz(d, e2),
      k = mal(e1, h);
    if (abs(k) < 1e-9) continue;
    const s = [o[0] - p[0], o[1] - p[1], o[2] - p[2]],
      u = mal(s, h) / k;
    if (u < -1e-6 || u > 1 + 1e-6) continue;
    const q = kreuz(s, e1),
      v = mal(d, q) / k,
      t = mal(e2, q) / k;
    if (v > -1e-6 && u + v < 1 + 1e-6 && t > 1e-4 && t < 1 - 1e-4) treffer.push(t);
  }
  return treffer.sort((a, b) => a - b);
}
{
  const gleich = (ist, soll, text) => pruefe(ist === soll, `${text} (${ist})`);
  gleich(J.summe(J.KETTE_HOF), 317 + 12, 'Hof von Osten nach Westen: innen 317 und zwei Mauern (Zurat 1)');
  gleich(J.summe(J.KETTE_QUER), 312, 'Hof von Norden nach Süden: innen 312');
  gleich(J.summe(J.KETTE_KAMMERN), 312, 'auch durch die Kammern gemessen sind es 312');
  gleich(J.summe(J.KETTE_HAUS), 100, 'das Haus misst hundert Ellen (41:13)');
  gleich(2 * J.summe(J.KETTE_TOR), 91, 'ein Tor mit seinen Zellen misst 91 (Zurat 21)');
  gleich(J.HOF.aussen - J.HOF.west, 317, 'so steht es auch auf dem Blatt');
  for (const art of ['raschi', 'malbim']) gleich(J.dreissig(art).length, 30, 'dreißig Kammern (40:17)');
  gleich(
    J.felder('malbim')[1].s1 - J.felder('malbim')[1].s0,
    34,
    'nach Malbim ist das Pflaster neben jedem Tor 34 lang (40:18)',
  );
  gleich(J.SECHZIG.length, 120, 'sechzig Säulen zu jeder Seite des Osttors, nach Malbim (40:14)');
  // Das Innere
  const { ulam: V, heichal: E, kodesch: K, kodeschtor: KT, tor: HT, tisch: TI } = J.INNEN,
    masse = (r) => [r.x1 - r.x0, 2 * r.halb].join(' mal ');
  gleich(masse(V), '11 mal 20', 'der Ulam: elf tief, zwanzig lang (40:49)');
  gleich(masse(E), '40 mal 20', 'der Heichal (41:2)');
  gleich(masse(K), '20 mal 20', 'der Kodesch HaKodaschim (41:4)');
  gleich([V.x0 - E.x1, E.x0 - K.x1, K.x0 - J.BAU.leib.x0].join(), '6,2,6', 'dazwischen die Wände: sechs, zwei, sechs (41:1, 3, 5)'); // prettier-ignore
  gleich([2 * HT.halb, 2 * KT.halb, KT.hoch].join(), '10,7,6', 'die Türen: zehn breit; sieben breit und sechs hoch (41:2–3)'); // prettier-ignore
  gleich([TI.hoch, TI.lang].join(), '3,2', 'der Tisch: drei hoch, zwei lang (41:22)');
  gleich(
    [0, 1, 2].reduce((s, i) => s + J.zellenIm(i).length, 0),
    33,
    'dreiunddreißig Zellen (41:6)',
  );
  gleich([0, 1, 2].map((i) => { const z = J.zellenIm(i); return [z[0].y1 - z[0].y0, z.at(-1).x1 - z.at(-1).x0].join('/'); }).join(' '), '4/4 5/5 6/6', 'die Zellen werden nach oben breiter: vier, fünf, sechs (41:5, 7)'); // prettier-ignore
  gleich(J.FREI.x1 - J.FREI.x0, 5, 'der freie Platz ist fünf Ellen breit (41:11)');
  gleich(J.DURCHLASS.x1 - J.DURCHLASS.x0, 1, 'der schmale Weg misst eine Elle (42:4)');
  gleich([J.NISCHE.s1 - J.NISCHE.s0, J.NISCHE.tief].join(), '25,5', 'die Nischen: fünfundzwanzig lang, fünf tief (40:30)'); // prettier-ignore
  gleich(J.STEINTISCHE.length, 4, 'vier Tische aus behauenem Stein (40:42)');
  pruefe(RUTEBLICKE.every((b, i) => !i || (ruteZug(RUTEBLICKE[i - 1], b) && ruteZug(b, RUTEBLICKE[i - 1]))) && !ruteZug(RUTEBLICKE[0], RUTEBLICKE[2]), 'von Halt zu Halt führt ein Weg, hin und zurück'); // prettier-ignore
  gleich(J.TISCHE.length, 8, 'acht Tische am Nordtor (40:41)');
  gleich(J.ALTAR.hoerner, 10, 'der Altar ist mit den Hörnern zehn hoch (43:13–15)');
  gleich(J.STUFEN.innen * 0.5, J.HOCH.innen - J.HOCH.aussen, 'acht Stufen führen genau auf den inneren Hof');
  const frei = [J.ORT.y + J.HOF.aussenAussen, J.ORT.x + J.HOF.aussenAussen, J.ORT.y - J.HOF.aussenAussen, J.ORT.x + J.HOF.westAussen],
    [sued, ost, nord, west] = [M.HAUS.y + halb - frei[0], M.HAUS.x + halb - frei[1], frei[2] - M.HAUS.y + halb, frei[3] - M.HAUS.x + halb]; // prettier-ignore
  pruefe(sued > ost && ost > nord && nord > west, `am meisten Platz im Süden, dann Osten, Norden, Westen (Middot 2:1): ${[sued, ost, nord, west].join(', ')}`); // prettier-ignore

  const weg = (...p) =>
      p.slice(1).reduce((s, q, i) => (s === 'an' ? gehe(...J.nachWelt(...p[i]), ...J.nachWelt(...q)) : s), 'an'),
    quer = (t, ...q) => q.map(([s, v]) => J.aufBlatt(t, s, v));
  for (const art of ['raschi', 'malbim'])
    for (const schabbat of [false, true]) {
      J.setzeLesart(art);
      J.setzeSchabbat(schabbat);
      const n = `${J.LESARTEN[art].name}${schabbat ? ' am Schabbat' : ''}: `;
      for (const t of J.TORE) {
        const r = weg(
            ...quer(t, [0, 42], [0, t.id === 'innen-sued' ? -2 : -9]),
            ...(t.hof === 'aussen' ? quer(t, [0, -20]) : []),
          ),
          zu = t.id === 'aussen-ost' || (art === 'malbim' && t.id === 'innen-ost' && !schabbat);
        pruefe(zu ? /^bei/.test(r) : r === 'an', `${n}${t.id} ist ${zu ? 'verschlossen' : 'offen'} (${r})`);
        for (const v of [-1, 1])
          pruefe(weg(...quer(t, [0, 9], [v * 37.5, 9])) === 'an', `${n}${t.id}: von Zelle zu Zelle (40:13)`);
      }
      const fest = [-1.1, 0, 1.1].map((q) => weg(...Array.from({ length: Math.ceil(J.FESTLANG / 2) }, (_, i) => J.aufFestweg(i * 2, q)))); // prettier-ignore
      pruefe(
        fest.every((r) => r === 'an'),
        `${n}vom Nordtor zum Südtor durch den äußeren Hof (46:9): ${fest.join(' ')}`,
      );
      pruefe(
        weg([0, 116], [0, 48], [36.5, 48], [36.5, 2], [41.5, 2]) === 'an',
        n + 'bis zum Platz Israels vor dem Altar',
      );
      pruefe(/^bei/.test(weg([0, -36], [-40, -36])), n + 'zwischen Ulam und Altar geht niemand (Kelim 1:9)');
      pruefe(/^bei/.test(weg([30, 0], [0, 0])), n + 'auf den Altar steigt niemand');
      for (const e of J.ECKHOEFE) {
        const x = e.tuer < 0 ? e.x0 : e.x1,
          y = (e.y0 + e.y1) / 2;
        pruefe(weg([x + e.tuer * 6, y], [x - e.tuer * 10, y]) === 'an', n + 'in den Küchenhof führt eine Tür (46:22)');
      }
      for (const m of [0, 50, 200].flatMap((t) => H.hofleute(t)))
        if (!H.frei(m.x, m.y)) pruefe(false, `${n}jemand steht in der Wand: ${J.nachHaus(m.x, m.y).map(Math.round)}`);

      if (schabbat) continue; // dieselben Bauten
      // Der gebaute Boden liegt überall dort, wo man geht
      const { stein, glatt } = HB.haus(art),
        dreiecke = [stein, glatt].flatMap((g) => {
          const p = g.attributes.position.array;
          return Array.from({ length: p.length / 9 }, (_, i) => p.subarray(i * 9, i * 9 + 9));
        });
      for (const g of [stein, glatt]) pruefe(g.attributes.position.array.every(Number.isFinite) && g.attributes.normal.array.every(Number.isFinite), n + 'die Form ist heil'); // prettier-ignore
      // Mit der Messrute: überall Boden unter den Füßen, keine Wand im Weg, jede Schnur so lang wie ihre Zahl und zu sehen
      {
        const ZAHL = { anderthalb: 1.5, eine: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, zehn: 10, elf: 11, vierzehn: 14, zwanzig: 20, vierzig: 40 }, // prettier-ignore
          fehlt = [];
        for (const [i, b] of RUTEBLICKE.entries()) {
          const s = b.steht.slice(0, 3),
            hoch = ([x, y, h], d) => ruteWelt([x, y, h + d]),
            unten = getroffen(dreiecke, hoch(s, 2), hoch(s, -3))[0];
          if (unten === undefined || abs(2 - 5 * unten) > 0.15) fehlt.push(b.id + ': kein Boden');
          const kette = i ? [RUTEBLICKE[i - 1].steht.slice(0, 3), ...b.hin, s] : [s];
          for (let k = 1; k < kette.length; k++)
            for (const d of [1.2, 3.5])
              if (getroffen(dreiecke, hoch(kette[k - 1], d), hoch(kette[k], d)).length) fehlt.push(`${b.id}: Wand nach ${kette[k - 1].map(Math.round)}`); // prettier-ignore
          // Der Mann mit der Messrute steht auf dem Boden, und keine Wand verdeckt ihn
          if (b.mann) {
            const g = b.mann.slice(0, 3),
              boden = getroffen(dreiecke, hoch(g, 2), hoch(g, -3))[0];
            if (boden === undefined || abs(2 - 5 * boden) > 0.4)
              fehlt.push(
                `${b.id}: Der Mann schwebt (${boden === undefined ? 'kein Boden' : (2 - 5 * boden).toFixed(2)})`,
              );
            if (getroffen(dreiecke, hoch(s, 3.5), hoch(g, 2)).length) fehlt.push(b.id + ': Der Mann ist verdeckt');
          } else if (b.id !== 'rute-wand') fehlt.push(b.id + ': ohne Mann');
          for (const m of b.masse) {
            const wort = m.text.split(': ').at(-1).split(' ')[0];
            if (!(abs(hypot(...m.von.map((v, j) => m.bis[j] - v)) - ZAHL[wort]) < 1e-9))
              fehlt.push(`${b.id}: ${m.text}`);
            if (getroffen(dreiecke, hoch(s, 3.5), ruteWelt(m.von.map((v, j) => (v + m.bis[j]) / 2))).length) fehlt.push(`${b.id}: ${m.text} ist verdeckt`); // prettier-ignore
          }
        }
        // Das Tamid: überall Boden unter den Füßen und keine Wand im Weg; wer gießt, beugt sich über den Rand (Tamid 7:3)
        {
          const hoch = ([x, y, h], d) => ruteWelt([x, y, h + d]),
            boden = (o) => 2 - 5 * getroffen(dreiecke, hoch(o, 2), hoch(o, -3))[0],
            schlecht = [],
            ring = { ...amRing([137.5, 37.5]), liegend: liegtDa };
          for (const s of D.SCHRITTE) {
            const zug = D.wegZu(s.nr);
            if (!(abs(boden(s.steht)) < 0.15) && s.id !== 'wein')
              schlecht.push(`${s.id}: Boden ${boden(s.steht).toFixed(2)}`);
            for (let k = 1; k < zug.length; k++)
              for (const d of [1.2, 3.5])
                if (getroffen(dreiecke, hoch(zug[k - 1], d), hoch(zug[k], d)).length) schlecht.push(`${s.id}: Wand nach ${zug[k - 1].map(Math.round)}`); // prettier-ignore
            // Auch die anderen stehen auf dem Boden, und niemand in einem anderen
            for (const zeit of [-1, 0.5, s.dauer - 0.5]) {
              const d = D.erzeugeDienst();
              d.betrete(s.nr);
              if (zeit >= 0 && s.dauer) Object.assign(d.z, { phase: 'tut', s: zeit });
              const leute = D.besetzung(d, { ich: [...s.steht.slice(0, 2), s.w], ring }).filter(
                (a) => a.modell !== 'schaf',
              );
              for (const [i, a] of leute.entries()) {
                if (!(abs(boden([a.x, a.y, a.z])) < 0.2))
                  schlecht.push(`${s.id}: ${a.id} steht ${boden([a.x, a.y, a.z]).toFixed(2)}`);
                if (new Set(leute.map((b) => b.id)).size !== leute.length) schlecht.push(s.id + ': Kennung doppelt');
                const eng = [...leute.slice(i + 1), { x: s.steht[0], y: s.steht[1], id: 'ich' }].find((b) => hypot(a.x - b.x, a.y - b.y) < 0.75); // prettier-ignore
                if (eng) schlecht.push(`${s.id}: ${a.id} steht in ${eng.id}`);
              }
            }
          }
          pruefe(!schlecht.length, `${n}das Tamid in ${D.SCHRITTE.length} Schritten: Böden, Wege und Plätze sind frei ${[...new Set(schlecht)].slice(0, 8).join(' | ')}`); // prettier-ignore
        }
        // Das Backen: Boden unter den Füßen und unter dem Tisch, niemand in Wand, Tisch, Ofen oder Herd
        {
          const hoch = ([x, y, h], d) => ruteWelt([x, y, h + d]),
            boden = (o) => 2 - 5 * getroffen(dreiecke, hoch(o, 2), hoch(o, -3))[0],
            schlecht = [],
            { TISCH: T, OFEN: O, HERD: E } = BROT;
          for (const [ort, { mitte, ofen }] of Object.entries(BROT.BACKPLATZ)) {
            const da = (x, y) => [mitte[0] + x, mitte[1] + y, mitte[2]],
              stehen = [...BROT.SCHRITTE.filter((s) => s.ort === ort).map((s) => [s.steht[0] - mitte[0], s.steht[1] - mitte[1], s.id]), ...BROT.LEUTE[ort].map(([modell, x, y], i) => [x, y, modell + i])]; // prettier-ignore
            for (const [x, y, wer] of [
              ...stehen,
              [-T.lang, 0, 'Tisch'],
              [T.lang, 0, 'Tisch'],
              [O.x + ofen, 0, 'Ofen'],
              [E.x - 0.9, 0, 'Herd'],
            ]) {
              // prettier-ignore
              if (!(abs(boden(da(x, y))) < 0.15)) schlecht.push(`${ort} ${wer}: Boden ${boden(da(x, y)).toFixed(2)}`);
              for (const d of [1.2, 3.5])
                if (getroffen(dreiecke, hoch(da(0, 1.85), d), hoch(da(x, y), d)).length) schlecht.push(`${ort} ${wer}: Wand`); // prettier-ignore
            }
            for (const [x, y, wer] of stehen)
              if ((abs(x) < T.lang + 0.3 && abs(y) < T.tief + 0.3) || hypot(x - O.x, y) < ofen + 0.3 || (abs(x - E.x) < 1.2 && abs(y) < 1.2)) schlecht.push(`${ort}: ${wer} steht in einem Gerät`); // prettier-ignore
          }
          pruefe(!schlecht.length, `${n}das Backen in ${BROT.SCHRITTE.length} Schritten: Boden und Plätze sind frei ${[...new Set(schlecht)].slice(0, 8).join(' | ')}`); // prettier-ignore
        }
        // Aufgeschnitten sieht man in den Heichal bis auf den Boden, über dem Kodesch HaKodaschim liegt ein Tuch
        const auf = [HB.haus(art, { offen: true })].flatMap(({ stein: s, glatt: g }) => [s, g]).flatMap((g) => { const p = g.attributes.position.array; return Array.from({ length: p.length / 9 }, (_, i) => p.subarray(i * 9, i * 9 + 9)); }), // prettier-ignore
          tief = (x, y) => 100 - 100 * getroffen(auf, ruteWelt([x, y, J.HOCH.ulam + 100]), ruteWelt([x, y, J.HOCH.ulam]))[0]; // prettier-ignore
        pruefe(!(tief(-85, 3) > 0.1) && [-133, -124, -115].every((x) => [-9, 1, 9].every((y) => tief(x, y) > 4)), n + 'das aufgeschnittene Haus zeigt den Heichal, nicht den Kodesch HaKodaschim'); // prettier-ignore
        pruefe(!fehlt.length, `${n}mit der Messrute durch ${RUTEBLICKE.length} Halte: Boden, Türen und Maße stimmen ${fehlt.slice(0, 4).join(' | ')}`); // prettier-ignore
      }
      const liegend = dreiecke.filter((p) => abs(p[1] - p[4]) < 0.01 && abs(p[1] - p[7]) < 0.01),
        boden = (x, y, h) => {
          let b = -Infinity;
          for (const p of liegend) {
            if (p[1] > h + 2.5 || p[1] < b) continue;
            const [a, c, d] = [[0, 3], [3, 6], [6, 0]].map(([i, k]) => (p[k] - p[i]) * (y - p[i + 2]) - (p[k + 2] - p[i + 2]) * (x - p[i])); // prettier-ignore
            if ((a >= 0 && c >= 0 && d >= 0) || (a <= 0 && c <= 0 && d <= 0)) b = p[1];
          }
          return b;
        };
      let [stellen, falsch] = [0, []];
      for (let x = -160; x < 185; x += 4.7)
        for (let y = -178; y < 180; y += 4.9) {
          if (J.versperrt(x, y) || J.bodenhoehe(x, y) === null) continue;
          const [a, b] = J.nachWelt(x, y),
            h = H.stand(a, b);
          stellen++;
          if (abs(boden(a, b, h) - h) > 0.15) falsch.push([x, y, h - H.GIPFEL, boden(a, b, h) - H.GIPFEL].map((v) => v.toFixed(1)).join(' ')); // prettier-ignore
        }
      pruefe(
        stellen > 1500 && !falsch.length,
        `${n}der Boden ist da, wo man geht (${stellen} Stellen; ${falsch.slice(0, 3).join(' | ')})`,
      );

      // Der Kohen steht im Osten und blickt über die niedrige Mauer hinweg zum Eingang (Middot 2:4)
      const ay = ST.h + 3.7,
        ax = ST.x0 + 128,
        ebene = J.ORT.y + 0.4,
        [zielx] = J.nachWelt(-50, 0),
        sieht = (h1) =>
          ay + ((H.GIPFEL + h1 - ay) * (M.HAUS.x + halb + 6 - ax)) / (zielx - ax) > H.GIPFEL + 16.5 && // über dem Osttor des Berges
          !dreiecke.some((p) => {
            const s = [];
            for (let j = 0; j < 3; j++) {
              const [a, b] = [j * 3, ((j + 1) % 3) * 3],
                [u, v] = [p[a + 2] - ebene, p[b + 2] - ebene];
              if (u < 0 !== v < 0) s.push([0, 1].map((q) => p[a + q] + ((p[b + q] - p[a + q]) * u) / (u - v)));
            }
            if (s.length < 2) return false;
            const f = ([x, h]) => h - (ay + ((H.GIPFEL + h1 - ay) * (x - ax)) / (zielx - ax)),
              [c, d] = s.map(f);
            if (c < 0 === d < 0) return false;
            const x = s[0][0] + ((s[1][0] - s[0][0]) * c) / (c - d);
            return x > zielx + 0.6 && x < ax;
          });
      const blick = [20, 30, 40, 50].map(sieht);
      pruefe(
        blick[2] && blick[3] && (art !== 'raschi' || blick[1]),
        `${n}vom Ölberg sieht man den Eingang des Ulam (${blick})`,
      );
    }
  J.setzeLesart('raschi');
  J.setzeSchabbat(false);
}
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

// ---------- Straßen und Wanderwege im ganzen Land (8.5 e) ----------
{
  const lies = (n) => readFileSync(new URL('../../blaupause/data/land/' + n, import.meta.url)),
    daten = await LANDWEGE.entpackeWege(lies('wege.hoehe')),
    hoehe = (await L.entpackeLand(lies('land.hoehe'))).hoehe,
    B = BAHN.erzeugeBahn(await BAHN.entpackeBahn(lies('bahn.hoehe')), hoehe, daten.platten),
    N = LANDWEGE.erzeugeWege(daten, B),
    { strasse, pfad } = Object.groupBy(N.linien, (L) => L.art),
    km = (l) => l.reduce((a, L) => a + L.LAENGE, 0) / BAHN.KM,
    steilste = (l) => max(...l.map((L) => L.steilste));
  pruefe(km(strasse) > 600 && steilste(strasse) < 0.083, `${Math.round(km(strasse))} km Straßen, höchstens ${(steilste(strasse) * 100).toFixed(1)} % steil`); // prettier-ignore
  pruefe(N.pfade.length === 11 && steilste(pfad) < 0.4, `${N.pfade.length} Wanderwege, ${Math.round(km(pfad))} km, höchstens ${Math.round(steilste(pfad) * 100)} %`); // prettier-ignore
  pruefe(LANDWEGE.MASS.strasse.halb === 16 && LANDWEGE.MASS.strasse.wagen === 8, 'Straßen sind 32 Ellen breit, davon 16 für die Wagen (Bawa Batra 6:7; 100b)'); // prettier-ignore
  // Alle Linien enden auf der Höhe ihres Platzes und liegen nie auf den Gleisen
  let [absatz, gleis, imLand] = [0, [], 0];
  for (const L of strasse) {
    for (const [id, s] of [[L.von, 0], [L.nach, L.LAENGE]]) absatz = max(absatz, abs(N.knoten.get(id).h - L.ort(s).h)); // prettier-ignore
    for (let s = 0; s < L.LAENGE; s += 25) {
      const o = L.ort(s),
        q = B.naechst(o.x, o.y),
        y = o.y + M.HAUS.y;
      if (
        q &&
        q.s > 1 &&
        q.s < B.LAENGE - 1 &&
        abs(q.b) < 30 &&
        !B.bauart(q.s) &&
        !(L.bauart(s) && abs(o.h - B.ort(q.s).h) > 15)
      )
        gleis.push(`${L.id} ${Math.round(s)}`);
      if (abs(o.x) < M.STREIFEN / 2 && y > M.NORDRAND.kohanim && y < M.NORDRAND.stadt) imLand++;
    }
  }
  pruefe(absatz < 0.2, `die Straßen treffen ihre Plätze ohne Absatz (${absatz.toFixed(2)} Ellen)`);
  pruefe(!gleis.length, `über die Bahn führen nur Brücken ${gleis.slice(0, 4)}`);
  pruefe(!imLand, `auch die Straßen führen um das Land der Kohanim und Leviim herum (48:14) (${imLand})`);
  // Von jeder Stadt zu jedem Ziel, mit jedem Mittel; stichprobenweise ganz abgefahren
  const fehlt = [],
    sprung = [];
  for (const mittel in LANDWEGE.LANDMITTEL) {
    for (const s of N.staedte) {
      const weit = N.weiten([s.tor.x, s.tor.y], mittel);
      for (const id of [...N.ziele.map((z) => z.knoten), ...N.pfade.map((p) => p.nach)])
        if (id !== s.tor.id && !weit(id)) fehlt.push([s.id, mittel, id].join(' '));
    }
    for (const [von, nach] of [
      ['tor-stadt', 'ziel-arbel'],
      ['ziel-machtesch', 'tor-jericho'],
      ['meer', 'tor-lewo_chamat'],
    ]) {
      const k = N.knoten.get(von),
        etappen = N.plane([k.x, k.y], nach, mittel);
      let v = null;
      for (const { bahn } of etappen ?? [])
        for (let s = 0; s < bahn.l; s += 5) {
          const o = bahn.ort(s),
            l = v ? hypot(o.x - v.x, o.y - v.y) : 0;
          // Beim Umsteigen geht man ein paar Schritte über den Platz
          if (v && (l > (s ? 9 : 45) || abs(o.h - v.h) > (s ? 2.2 : 5)))
            sprung.push(`${mittel} ${von} ${nach} ${Math.round(s)}`);
          v = o;
        }
      const z = N.knoten.get(nach);
      if (!v || hypot(v.x - z.x, v.y - z.y) > 24) sprung.push(`${mittel} ${von} kommt nicht an: ${nach}`);
    }
  }
  pruefe(!fehlt.length, `alle Städte, Orte und Gipfel mit jedem Mittel erreichbar ${fehlt.slice(0, 3)}`);
  pruefe(!sprung.length, `die Reisen sind lückenlos ${sprung.slice(0, 3)}`);
  const bus = N.plane([N.knoten.get('tor-stadt').x, N.knoten.get('tor-stadt').y], 'tor-chazor', 'bus')[0].halte.map((h) => h.name); // prettier-ignore
  pruefe(['Schilo', 'Jisreel', 'Am See Kinneret'].every((n) => bus.includes(n)), `der Bus hält unterwegs: ${bus.join(', ')}`); // prettier-ignore
  // Wegweiser (Makkot 10b): an jedem Platz mit mehreren Wegen in jede Richtung einer
  const ohne = N.kliste.filter((k) => k.r > 20 && N.wegweiser(k).length < k.linien.length).map((k) => k.id);
  pruefe(!ohne.length, `an jeder Wegscheide zeigt ein Schild in jede Richtung (Makkot 10b) ${ohne}`);
  const karten = WEGKARTEN.WEGBLICKE.filter((b) => b.knoten);
  pruefe(karten.length === 19 && karten.every((b) => N.knoten.has(b.knoten) && b.punkte.length), 'zu jedem Ort und jedem Ende eines Pfades gibt es einen Text'); // prettier-ignore
  // Gehen: jeder Platz ist frei, im See und in der Stadt geht es nicht weiter
  const zu = N.kliste.filter((k) => !k.id.startsWith('x')).filter((k) => { const o = N.platz(k.id); N.setze(null); N.stand(o.x, o.y); return !N.frei(o.x + 1, o.y, o.x, o.y); }); // prettier-ignore
  pruefe(!zu.length, `auf jedem Platz kann man stehen und gehen ${zu.map((k) => k.id)}`);
  const s = N.staedte[1];
  pruefe(!N.frei(s.x, s.y, s.x + 1, s.y), 'in die Stadt führt das Tor, nicht der Weg durch die Häuser');
  const k = N.knoten.get('jisreel');
  pruefe(N.fahrende(0, k.x, k.y, 4000).length > 3 && N.wandernde(0, k.x, k.y, 2500).length > 3, 'auf den Straßen sind Wagen, Räder und Fußgänger unterwegs'); // prettier-ignore
  // Der Boden ist überall geschlossen: Wo die grobe Kachel wegbleibt, liegt ein Dreieck des genauen Bodens
  const LANG = 10 * B.S,
    stuecke = [B, ...N.linien].flatMap((L) => {
      const n = max(1, Math.round(L.LAENGE / LANG));
      return Array.from({ length: n }, (_, i) => ({ L, a: (i * L.LAENGE) / n, b: ((i + 1) * L.LAENGE) / n, ...L.ort(((i + 0.5) * L.LAENGE) / n) })); // prettier-ignore
    });
  let [punkte, loecher] = [0, []];
  const bruecke = (von, nach) => { const L = N.linien.find((l) => [l.von, l.nach].join() === [von, nach].join()); return L.ort(L.stuecke.find((q) => q.art === 1).s0); }; // prettier-ignore
  for (const [name, o] of [
    ['Jisreel', N.knoten.get('jisreel')],
    ['Ende der Bahn', bruecke('kadesch', 'ziel-kadesch')],
    ['Abstieg nach Jericho', bruecke('x12', 'jericho')],
    ['Kinneret', N.knoten.get('kinneret')],
  ]) {
    // prettier-ignore
    const d = [],
      dazu = (g, [ox, oy]) => {
        const { array: p } = g.attributes.position,
          ix = g.index.array;
        for (let i = 0; i < ix.length; i += 3) {
          const q = [0, 1, 2].flatMap((j) => [p[3 * ix[i + j]] + ox - o.x, p[3 * ix[i + j] + 2] + oy - o.y]);
          if (min(q[0], q[2], q[4]) < 1000 && max(q[0], q[2], q[4]) > -1000 && min(q[1], q[3], q[5]) < 1000 && max(q[1], q[3], q[5]) > -1000) d.push(q); // prettier-ignore
        }
      };
    for (const q of stuecke) if (hypot(q.x - o.x, q.y - o.y) < 3600) { const a = BAHNFORM.abschnitt(B, N, q.L, q.a, q.b, true); dazu(a.boden, a.ort); } // prettier-ignore
    for (const q of N.kliste) if (hypot(q.x - o.x, q.y - o.y) < 2400) { const a = BAHNFORM.platzform(B, N, q, true); if (a.boden) dazu(a.boden, a.ort); } // prettier-ignore
    for (let i = 0; i < 400; i++) {
      const [x, y] = [((i * 0.618034) % 1) * 1990 - 995, ((i * 0.754878) % 1) * 1990 - 995];
      if (!N.genau(o.x + x, o.y + y)) continue;
      punkte++;
      const drin = d.some(([a, b, c, e, f, g]) => {
        const [u, v, w] = [(c - a) * (y - b) - (e - b) * (x - a), (f - c) * (y - e) - (g - e) * (x - c), (a - f) * (y - g) - (b - g) * (x - f)]; // prettier-ignore
        return (u >= -0.01 && v >= -0.01 && w >= -0.01) || (u <= 0.01 && v <= 0.01 && w <= 0.01);
      });
      if (!drin) loecher.push(`${name} ${Math.round(x)},${Math.round(y)}`);
    }
  }
  pruefe(punkte > 600 && !loecher.length, `der Boden an Straßen, Pfaden und Plätzen hat keine Löcher (${punkte} Punkte) ${loecher.slice(0, 4)}`); // prettier-ignore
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

// ---------- Die Synagoge von innen ----------
{
  const { SITZE, AELTESTE, SAAL } = S,
    orte = ['jerusalem', ...L.STAEDTE.map((s) => s.id)].map(S.lageVon);
  pruefe(SAAL.x * 2 + 4 === P.SYNAGOGE.b && SAAL.y * 2 + 4 === P.SYNAGOGE.t && SAAL.laterne.h < P.SYNAGOGE.h, 'Synagoge: innen nicht größer als außen'); // prettier-ignore
  const beide = [...SITZE, ...AELTESTE],
    eng = beide.filter((a, i) => beide.some((b, j) => j > i && abs(a.x - b.x) < 1.9 && abs(a.y - b.y) < 1.9));
  pruefe(SITZE.length === 71 && !eng.length && beide.every((p) => abs(p.x) < SAAL.x - 1 && abs(p.y) < SAAL.y - 1), '71 Sitze wie in Alexandria (Sukka 51b), keiner im anderen'); // prettier-ignore
  pruefe(hypot(S.BIMA.pult.y, 0) < 2 && SITZE.some((p) => p.y < -5) && SITZE.some((p) => p.y > 5), 'die Bima steht in der Mitte (Rambam Tefilla 11:3)'); // prettier-ignore
  pruefe(S.FENSTER.length === 12, 'zwölf Fenster (Orach Chajim 90:4)');
  const L0 = S.erzeugeLesung(),
    da = S.leute(L0, 0);
  pruefe(da.filter((p) => p.y < -20 && !p.oben).every((p) => abs(p.w - Math.PI / 2) < 0.1) && da.filter((p) => !p.oben && p.y > -16 && p.x > -16).every((p) => abs(p.w + Math.PI / 2) < 0.1), 'die Ältesten blicken zum Volk, das Volk zum Aron (Rambam Tefilla 11:4)'); // prettier-ignore
  // Wege: Jeder Halt ist von jedem aus zu erreichen, ohne durch Stühle, Säulen oder Geländer zu gehen
  const fehlt = [];
  for (const lage of [orte[0], orte[1]])
    for (const a of SAALBLICKE)
      for (const b of SAALBLICKE) {
        const [von, nach] = [a, b].map((q) => q.saal(lage).punkt);
        if (von === nach) continue;
        const [x, y, h] = S.ort(von),
          fest = a.fest ? h : null,
          weg = S.route(x, y, fest, nach);
        if (!weg) {
          fehlt.push(`${von} → ${nach}`);
          continue;
        }
        for (let i = 1; i < weg.length; i++) {
          const [p, q] = [weg[i - 1], weg[i]],
            n = Math.ceil(hypot(q[0] - p[0], q[1] - p[1]) / 0.3);
          // Oben, auf der Treppe und beim Hinsetzen gilt der Boden des Saals nicht
          if (abs(p[2] - S.stand(p[0], p[1])) > 0.2 || abs(q[2] - S.stand(q[0], q[1])) > 0.2) continue;
          for (let k = 1, v = p; k <= n; k++) {
            const u = [0, 1].map((j) => p[j] + ((q[j] - p[j]) * k) / n);
            if (!S.frei(...u, ...v)) fehlt.push(`${von} → ${nach} bei ${u.map((c) => c.toFixed(1))}`);
            v = u;
          }
        }
      }
  pruefe(!fehlt.length, `von jedem Halt im Saal zu jedem anderen ${[...new Set(fehlt)].slice(0, 4).join(' | ')}`);
  pruefe(SITZE.every((p) => !S.frei(p.x, p.y) && S.frei(p.x, p.y - 1.5)), 'vor jedem Sitz kann man stehen, durch keinen hindurch'); // prettier-ignore
  // Aron und Tor
  pruefe(orte[0].tor === 'seite' && orte.slice(1).every((o) => o.tor === 'gegenueber'), 'Tor: in Jerusalem im Osten (Rambam Tefilla 11:2), sonst dem Aron gegenüber (Orach Chajim 150:5)'); // prettier-ignore
  const seite = (id) => S.lageVon(id).seite;
  pruefe(seite('beerscheba') === 'Nordosten' && seite('chazor') === 'Süden' && /osten/i.test(seite('gat')) && /westen/i.test(seite('jericho')), 'der Aron zeigt nach Jerusalem: aus Be’er Schewa nach Nordosten, aus Chazor nach Süden'); // prettier-ignore
  pruefe(orte.every((o) => { const [x, , y] = S.sonneIm(o.w); return abs(Math.atan2(x, -y) + o.w - (Math.PI - 0.86)) % (2 * Math.PI) < 0.01 || abs(abs(Math.atan2(x, -y) + o.w - (Math.PI - 0.86)) - 2 * Math.PI) < 0.01; }), 'die Sonne steht für alle im Südosten, wie der Saal auch gedreht ist'); // prettier-ignore
  // Die Synagoge am Berg: außerhalb der Höfe, frei begehbar ringsum, der Aron zum Haus
  {
    const { x, y } = J.AM_BERG,
      berg = S.lageVon('azara'),
      an = (a, b) => H.frei(...J.nachWelt(x + a, y + b));
    pruefe(y + P.SYNAGOGE.b / 2 < -J.HOF.aussenAussen && berg.seite === 'Westen' && berg.tor === 'gegenueber', 'Synagoge am Berg: vor den Höfen, der Aron im Westen, das Tor im Osten'); // prettier-ignore
    pruefe(!an(0, 0) && !an(0, 20) && !an(28, 0) && [[36, 0], [-36, 0], [0, 28], [0, -28]].every(([a, b]) => an(a, b)), 'man geht um sie herum, nicht durch die Wand'); // prettier-ignore
  }
  // Die 71 Bilder: höher als ein Mensch, keines verdeckt ein anderes, der Aw Beit Din rechts vom Nasi
  {
    const { NAMEN, REIHE, TAFELN, KANTE, ERSTER } = RAT,
      wer = (i) => NAMEN[REIHE[i]][1],
      eng = TAFELN.filter((a, i) => TAFELN.some((b, j) => j > i && hypot(a.x - b.x, a.y - b.y) < KANTE));
    pruefe(NAMEN.length === 71 && new Set(REIHE).size === 71 && TAFELN.length === 71 && !eng.length, 'einundsiebzig Bilder (Rambam Sanhedrin 1:3), jedes an seinem Platz'); // prettier-ignore
    pruefe(
      TAFELN.every((q) => q.h - KANTE / 2 > 5),
      'höher als ein Mensch (Mischna Berura 90:71)',
    );
    // Der Nasi blickt zum Aron; seine rechte Hand ist auf der Seite, auf der x wächst
    pruefe(wer(ERSTER) === 'Nasi' && wer(ERSTER + 1) === 'Aw Beit Din' && TAFELN[ERSTER].w === Math.PI && abs(TAFELN[ERSTER].x) < KANTE && TAFELN[ERSTER + 1].x > TAFELN[ERSTER].x, 'der Nasi in der Mitte, rechts von ihm der Aw Beit Din'); // prettier-ignore
  }
  // Der Abschnitt der Woche im Land Israel, auch an den Rändern der Jahre
  for (const [tag, soll] of [
    ['2027-01-01', 'Schemot'],
    ['2026-03-14', 'Wajakhel + Pekudei'],
    ['2026-09-05', 'Nizawim + Wajelech'],
    ['2027-04-10', 'Tasria'],
    ['2027-10-25', 'Bereschit'],
    ['2028-05-20', 'Behar + Bechukotai'],
    ['2029-07-14', 'Matot + Masei'],
    ['2029-09-15', 'Wajelech'],
    ['2035-07-28', 'Matot'],
  ]) {
    const [j, m, t] = tag.split('-').map(Number),
      ist = wochenabschnitt(new Date(j, m - 1, t)).map((i) => WOCHEN[i].name).join(' + '); // prettier-ignore
    pruefe(ist === soll, `Wochenabschnitt ${tag}: ${ist}`);
  }
  pruefe(WOCHEN.length === 53 && [...WOCHEN.map((a) => a.ganz), ...WOCHEN.map((a) => a.kurz).filter(Boolean), ...GESANG.map((g) => g.url)].every((u) => /^https:\/\/(www\.pizmonim\.org\/MP3|moriahise\.github\.io\/azara\/parashat)\/[^ ]+\.mp3$/.test(u)), 'die Aufnahmen kommen von dort, wo sie veröffentlicht sind'); // prettier-ignore
  // Die Lesung
  pruefe(TERUMA.length === 39 && TERUMA.every((v) => /^[א-ת ]+$/.test(v)) && !TERUMA.join(' ').split(' ').some((w) => /^ו?[בלמכ]?(י.?ה.?ו.?ה|אלהים|אלהי|אלהיך|שדי|אדני|צבאות)$/.test(w)), 'Schemot 25:2–40 ohne den Namen'); // prettier-ignore
  pruefe(Object.keys(ABSATZ).join() === '9,22,30', 'Absätze nach 25:9, 25:22 und 25:30');
  for (const [tag, zahl, verse] of [
    ['schabbat', 7, 21],
    ['werktag', 3, 10],
  ]) {
    const T = S.ABSCHNITTE[tag];
    pruefe(T.length === zahl && T.every(([a, b], i) => b - a >= 2 && a === (i ? T[i - 1][1] + 1 : 2)) && T.at(-1)[1] - 1 >= verse, `Lesung am ${tag}: ${zahl} Aufrufe, je mindestens drei Verse, zusammen mindestens ${verse} (Megilla 4:1–4; 21b; 23a)`); // prettier-ignore
    const L1 = S.erzeugeLesung({ schabbat: tag === 'schabbat' }),
      saetze = [],
      gerufen = [];
    let schritte = 0;
    while (!L1.fertig && schritte++ < 40) {
      const k = L1.knoepfe(L1.ort);
      if (!k.length) break;
      L1.tu(k[0][0] === 'zurBima' ? 'trage' : k[0][0]);
      if (L1.stufe === 'liest') gerufen.push(L1.satz);
      for (let s = 0; s < 200; s++) {
        L1.geh(0.1);
        const P1 = S.leute(L1, s / 10);
        if (P1.some((p) => !Number.isFinite(p.x + p.y + p.h + p.w))) saetze.push('NaN');
        // Auf der Bima steht nie einer allein: der Vorleser, der Aufgerufene und du (Orach Chajim 141:4)
        if (L1.stufe === 'gelesen' && P1.filter((p) => abs(p.x) < 4 && abs(p.y) < 4).length !== 2) saetze.push(L1.ruf);
      }
    }
    pruefe(L1.fertig && gerufen.length === zahl && /ein Kohen/.test(gerufen[0]) && /ein Levi/.test(gerufen[1]) && gerufen.slice(2).every((t) => /ein Jisrael/.test(t)), `${tag}: erst ein Kohen, dann ein Levi, dann Jisrael (Gittin 5:8)`); // prettier-ignore
    pruefe(!saetze.length, `${tag}: alle kommen an und gehen zurück ${saetze.slice(0, 3)}`);
  }
}

// ---------- Texte ----------
const punkte = [...punkteAusPlan({ bauten: [], plan: { kennzahlen: { einwohner: 1 } } }), ...BLICKE.flatMap((q) => [...q.punkte, ...(q.nur ? ['jerusalem', 'engedi'].flatMap((o) => q.nur(S.lageVon(o))) : []), ...Object.values(q.zusatz ?? {}).flat()]), ...FUSS.punkte, ...MAUER]; // prettier-ignore
pruefe(
  punkte.every(([s]) => STUFE[s]),
  'jeder Satz hat eine Stufe',
);
pruefe(punkte.every(([s, , q]) => q || s === 'vorgabe' || s === 'annahme'), 'was die Quellen sagen, nennt die Stelle'); // prettier-ignore
const ohne = [...punkte.filter((q) => !q[3]).map((q) => q[2]), ...VORGABEN.map((v) => v.quelle)].filter(Boolean).flatMap(zerlege).filter((z) => !z.adresse); // prettier-ignore
pruefe(
  punkte.every(([s, , , netz]) =>
    s === 'karte'
      ? /^https:\/\//.test(netz)
      : !netz || s === 'weise' || /^https:\/\/moriahise\.github\.io\/azara\/$/.test(netz),
  ),
  'Landeskunde nennt ihre Seite im Netz',
);
{
  // Die Folge des Dienstes nach Rambam, Temidin 6:1–5, mit Abba Schaul bei den zwei Lampen (Joma 33a)
  const folge = D.SCHRITTE.map((s) => s.id).join(' '),
    d = D.erzeugeDienst();
  pruefe(folge === 'kleider kijor holz traenken platz teni fuenf-lampen halten schechita kabala nordost suedwest rest zwei-lampen hafschata nituach abspuelen rampe kohlen umfuellen glut ketoret verneigen segen feuer wein lied', 'das Tamid geht in der Folge der Mischna'); // prettier-ignore
  pruefe(DIENSTBLICKE.every((b) => b.name && b.he && b.punkte.length && (!b.tat || b.dabei) && (b.tat || b.id === 'tamid-platz') && (!b.frage || b.frage.wahl.length === 2)), 'jeder Schritt hat Namen, Handlung und Quelle'); // prettier-ignore
  const an = (id, phase, s) => (d.betrete(D.nummer(id)), phase && Object.assign(d.z, { phase, s }), D.lampen(d).length);
  pruefe([an('kijor'), an('halten'), an('zwei-lampen', 'tut', 2), an('rampe')].join() === '2,7,6,7', 'zwei Lampen brennen von der Nacht, dann sieben; beim Richten ist eine aus'); // prettier-ignore
  d.betrete(D.nummer('nordost'));
  pruefe(!d.geh(9) && d.z.phase === 'da', 'es geschieht nichts, bevor man es tut');
  d.tu();
  pruefe(!d.geh(1) && d.geh(4) && d.z.phase === 'getan' && d.seit('suedwest') === -1 && d.seit('kabala') === 1000, 'eine Handlung hat Anfang und Ende'); // prettier-ignore
  pruefe(D.LEVIIM.filter((l) => l[2] === 'kinnor').length === 9 && D.LEVIIM.filter((l) => l[2] === 'nevel').length === 2 && D.LEVIIM.length === 12, 'zwölf Leviim, neun Kinnorot, zwei Newalim (Arachin 2:3–6)'); // prettier-ignore
}
{
  // Wo geknetet und gebacken wird: Dankopfer und Nasir draußen (Rambam, Maasse HaKorbanot 9:24), Mincha und Chawitin ganz drinnen,
  // Lechem HaPanim und die zwei Brote draußen geknetet, drinnen gebacken (Menachot 11:1–2)
  const wo = (name) => [...new Set(BROT.folge(name).map((s) => s.ort))].join('>');
  pruefe(BROT.FOLGEN.map(wo).join() === 'volk,volk,kohanim,kohanim,volk>kohanim,volk>kohanim', 'jedes Brot wird an seinem Ort geknetet und gebacken'); // prettier-ignore
  pruefe(BROT.folge('toda').map((s) => s.id).join(' ') === 'mehl sauerteig chametz challot rekikin rewucha ofen kruste braten bestreichen auslegen teruma', 'die vier Arten des Dankopfers in ihrer Folge'); // prettier-ignore
  const vier = ['chametz', 'challot', 'rekikin', 'rewucha'].map((id) => BROT.SCHRITTE[BROT.nummer(id)].n);
  pruefe(vier.join() === '10,10,10,10' && BROT.SCHRITTE[BROT.nummer('teruma')].n === 4 && BROT.SCHRITTE[BROT.nummer('zwoelf')].n === 12, 'zehn Brote von jeder Art, vier für die Kohanim; zwölf Chawitin'); // prettier-ignore
  pruefe(BROTBLICKE.every((b, i) => b.name && b.he && b.punkte.length && b.tat && b.dabei && b.hinaus.length === 2 && BLICKE.some((c) => c.id === b.hinaus[1]) && (!b.frage || b.frage.wahl.length === 2) && (b.weiter ? b.weiter.id === BROTBLICKE[i + 1].id : i === BROTBLICKE.length - 1)), 'jeder Schritt des Backens hat Namen, Handlung, Quelle und Ausgang'); // prettier-ignore
}
{
  // Alle Opfer und Feste aus dem Zweiten Tempel: Jeder Schritt steht auf seinem Boden, nichts ist im Weg, und was man tut, liegt so
  // weit vor einem wie dort
  const falsch = { boden: [], frei: [], karte: [], weg: [], stelle: [] },
    alle = OPFER.map(({ id }) => ({ id, D: OPF.opferdienst(id), karten: opferkarten(id) })),
    kennungen = alle.flatMap((a) => a.karten.map((k) => k.id)),
    gibtEs = new Set([...kennungen, ...BLICKE.map((b) => b.id)]);
  for (const { id, D: dienst, karten } of alle)
    for (const [i, s] of dienst.schritte.entries()) {
      const n = id + '/' + s.id,
        [x, y, h] = s.steht,
        k = karten[i],
        grund = J.versperrt(x, y, 0.2);
      if (!dienst.gibt(s.nr)) falsch.karte.push(n + ' an diesem Tag nicht');
      if (s.ort.fern) {
        // Schiloach und der Weg hinauf liegen außerhalb der Höfe; dort gilt das Gelände der Hebe
        const [a, b] = J.nachWelt(x, y),
          erde = H.stand(a, b) + (s.eigen ? (s.roh.boden ?? 0) + (s.roh.hoch ?? 0) : 0); // oben auf der Galerie
        if (abs(erde - (H.GIPFEL + h)) > 3) falsch.boden.push(`${n} ${h.toFixed(1)}/${(erde - H.GIPFEL).toFixed(1)}`);
      } else {
        // Auf dem Altar und seiner Rampe und auf der Leiter am Leuchter gilt die Höhe aus dem Tageslauf
        const boden = OPF.bodenFuer(x, y),
          darauf = abs(boden - h);
        if (
          darauf > 0.35 &&
          !(grund === 'altar' && h > boden) &&
          !/^(leuchter-(schale|licht)|lampen-abend|tekia|marmortisch)$/.test(s.id)
        )
          falsch.boden.push(`${n} ${h.toFixed(1)}/${boden}`);
        if (grund && !['dienst', 'altar', 'duchan'].includes(grund)) falsch.frei.push(`${n} ${grund}`);
      }
      const schau = s.roh.schau;
      if (schau && !s.ort.zug) {
        const [a, b] = OPF.rueck(s.ort, ...schau),
          dort = hypot(schau[0] - s.platz[0], schau[1] - s.platz[1]);
        if (dort < 9 && abs(hypot(a - x, b - y) - dort) > 0.2) falsch.stelle.push(n);
      }
      if (!k.name || !k.he || !k.tipp || !k.tat || !k.dabei || k.punkte.length < 2 || (k.frage && !(k.frage.wahl.length === 2 && k.frage.falsch && k.frage.quelle))) falsch.karte.push(n); // prettier-ignore
      if (!k.punkte.every(([stufe, text, quelle]) => STUFE[stufe] && text && (quelle || stufe === 'annahme') && (!quelle || zerlege(quelle).every((z) => z.adresse)))) falsch.karte.push(n + ' Quelle'); // prettier-ignore
      // Der Ring in der Steinplatte über den Schlüsseln (Middot 1:9) ist kein Ring am Schlachtplatz
      if (
        /Zwergsäule|Esrat Naschim|Nikanor|Wassertor|\bRing\b/.test(
          [k.tipp, k.dabei, k.schluss].join().replace(s.id === 'schluessel' ? 'Ring' : '', ''),
        )
      )
        falsch.karte.push(n + ' alter Ort');
      if (
        [k.weiter?.id, k.zurueck?.id, k.vonvorn, k.hinaus[1]].some((z) => z && !gibtEs.has(z)) ||
        dienstVon(k.id) !== id
      )
        falsch.weg.push(k.id);
    }
  // Die Töne kommen aus der Nähe und gehören zu einem Schritt
  const laute = alle.flatMap(({ D: dienst, karten }) => karten.flatMap((k, i) => (k.klang ? [[k.klang, dienst.schritte[i].steht]] : []))); // prettier-ignore
  pruefe(laute.length === 15 && laute.every(([[name, nach, ort], steht]) => ['tekiot', 'schofar', 'magrefa'].includes(name) && nach < 4 && hypot(...ort.map((v, i) => v - steht[i])) < 60), `${laute.length} Handlungen klingen: Trompeten, Schofar, Magrefa`); // prettier-ignore
  const n = kennungen.length;
  pruefe(alle.length === 38 && n > 310 && new Set(kennungen).size === n && OPFERBLICKE.every((b) => BLICKE.includes(b) && kennungen.includes(b.id)), `${alle.length} Dienste mit ${n} Schritten, jeder mit eigener Adresse`); // prettier-ignore
  for (const [art, text] of Object.entries({
    boden: 'jeder steht auf seinem Boden',
    frei: 'nichts steht im Weg',
    stelle: 'was man tut, liegt so nah wie im Zweiten Tempel',
    karte: 'jeder Schritt hat Satz, Handlung, Quelle und Ort',
    weg: 'Weiter, Zurück und Hinaus führen an einen Ort',
  }))
    // prettier-ignore
    pruefe(!falsch[art].length, `Opfer und Feste: ${text} ${falsch[art].slice(0, 6).join(' | ')}`);
}
{
  // Die Gerichte: drei, dreiundzwanzig, einundsiebzig (Sanhedrin 1:1, 1:6), im Halbkreis, »damit sie einander sehen« (4:3)
  const winkel = (d) => Math.atan2(Math.sin(d), Math.cos(d)),
    alle = (m) => m.zahl.flatMap((n, k) => Array.from({ length: n }, (_, i) => GER.platz(m, k, i, n)));
  const [klein, gross] = [GER.DREIUNDZWANZIG, GER.EINUNDSIEBZIG].map(alle);
  pruefe(klein.length === 23 && gross.length === 71, 'dreiundzwanzig Plätze im Tor, einundsiebzig auf dem Berg');
  pruefe([...klein, ...gross].every(([x, y, d]) => abs(winkel(Math.atan2(-x, -y) - d)) < 1e-9), 'jeder Richter sieht zur Mitte'); // prettier-ignore
  const abstand = (l) => Math.min(...l.slice(1).map((p, i) => (p[3] === l[i][3] ? hypot(p[0] - l[i][0], p[1] - l[i][1]) : 9))); // prettier-ignore
  pruefe(abstand(klein) > 1.25 && abstand(gross) > 1.25, 'und jeder hat Platz');
  // Rechts vom Nasi sitzt der Aw Beit Din (Rambam, Sanhedrin 1:3): Der nächste Platz in der Reihe liegt zu seiner Rechten
  const [nasi, aw] = [gross[9], gross[10]];
  pruefe((aw[0] - nasi[0]) * -Math.cos(nasi[2]) + (aw[1] - nasi[1]) * Math.sin(nasi[2]) > 1, 'rechts vom Nasi ist der Platz des Aw Beit Din'); // prettier-ignore
  // Überall ebener, freier Boden, wo jemand sitzt, steht oder geht
  const enge = [];
  for (const [name, [mx, my]] of Object.entries(GER.SITZE)) {
    const plaetze = name === 'berg' ? gross : name === 'ort' || name === 'tenne' ? [[-3, -3], [3, -3], [6.2, 5.4], [-13, 7], [-18, 12]] : [...klein, [19, 13.2], [-17, 11.6], [17, 11.6], [14, 19]], // prettier-ignore
      mitte = H.stand(...J.nachWelt(mx, my));
    for (const [x, y] of plaetze) {
      if (name === 'tenne' && x < -9) continue;
      const w = J.nachWelt(mx + x, my + y);
      if (!H.frei(...w) || abs(H.stand(...w) - mitte) > 0.3) enge.push(`${name} ${x.toFixed(1)}|${y.toFixed(1)}`);
    }
  }
  pruefe(!enge.length, `die Gerichte sitzen auf ebenem, freiem Boden ${enge.slice(0, 5)}`);
  const ids = GER.GERICHT.map((s) => s.id).join(' ');
  pruefe(ids === 'drei ausgleich zeugen urteil reihen sieben fuersprache abstimmung frage bergtor hoftor grosse antwort', 'die Frage geht vom Tor der Stadt zum Berg, zum Hof und zu den Einundsiebzig (Sanhedrin 11:2)'); // prettier-ignore
  // Von den Richtern sprechen in der Abstimmung alle, jeder einmal, der Größte zuletzt (Sanhedrin 4:2)
  const auf = [];
  const stimmen = GER.GERICHT.find((s) => s.id === 'abstimmung');
  for (let t = 0.05; t < 11; t += 0.1) {
    const m = { box() {}, quad() {} };
    stimmen.zeige({ m, grund: () => 0, steh: (id, x, y, o) => id >= 5400 && id < 5423 && o.clip === 'Idle' && auf.at(-1) !== id - 5400 && auf.push(id - 5400) }, t); // prettier-ignore
  }
  pruefe(auf.length === 23 && new Set(auf).size === 23 && auf[0] === 0 && auf.at(-1) === 11, 'alle dreiundzwanzig stimmen ab, vom Rand zur Mitte'); // prettier-ignore
}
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
  /** Warten, bis eine Abfrage mit import() zutrifft. Playwrights waitForFunction wartet auf das Versprechen nicht und gälte sofort. */
  const warte = async (p, fn, arg, ms = 90000) => {
    for (const ende = Date.now() + ms; !(await p.evaluate(fn, arg)); await p.waitForTimeout(120))
      if (Date.now() > ende) throw new Error('vergeblich gewartet: ' + fn);
  };
  // Ohne Grafikkarte kommt ein Bild je Sekunde, und jedes Bild rückt nur eine Zehntelsekunde weiter. Darum sieht die Prüfung
  // zu, bis die Bewegung im Bild begonnen hat, und spult den Rest vor: So hängt sie nicht am Tempo des Rechners.
  const spule = (p, fn) => warte(p, async (q) => { const { kuenftig } = await import('/src/oberflaechen/kuenftig/index.js'); for (let i = 0; i < 8; i++) { if ((0, eval)(q)(kuenftig.szene)) return true; kuenftig.szene.ruecke1(0.5); } return false; }, String(fn)); // prettier-ignore
  const gegangen = async (p) => {
    const ort = () => p.evaluate(async () => { const { geher: g, rute } = (await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene; return [g.x, g.y, rute().geht]; }), // prettier-ignore
      a = await ort();
    await warte(p, async ([x, y, geht]) => { const { geher: g, rute } = (await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene; return !geht || !rute().geht || Math.hypot(g.x - x, g.y - y) > 0.01; }, a); // prettier-ignore
    await spule(p, (z) => !z.rute().geht);
  };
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
  /** Das Tamid am Morgen: auf dem Telefon alle Schritte hintereinander, auf dem PC Gehen, Frage, Bewegung und Blut */
  const dienst = async (n, optionen, pc) => {
    const p = await browser.newPage(optionen),
      knopf = (text, genau) => { const l = p.locator('.kj-weiter button', { hasText: genau ? new RegExp(`^${text}$`) : text }).first(); return pc ? l.evaluate((b) => b.click()) : l.tap(); }, // prettier-ignore
      titel = (t) => p.waitForFunction((q) => document.querySelector('.kj-titel').textContent === q, t),
      ist = (malen) => p.evaluate(async (m) => { const z = (await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene; if (m) z.probe(); const t = document.querySelector('.kj-pegel'); return { ...z.geher, ...z.stand, ...z.rute(), ...z.dienst?.dienst.z, an: !!z.dienst?.an, leute: m ? z.dienst.gezaehlt().figuren : 0, pegel: t.hidden ? '' : t.textContent }; }, !!malen), // prettier-ignore
      passt = () => p.evaluate(() => [...document.querySelectorAll('.kj-karte, .kj-leiste button')].every((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5; })), // prettier-ignore
      B = (id) => DIENSTBLICKE.find((b) => b.id === 'tamid-' + id),
      dort = (b, z) => { const f = b.dienst.fuss; return hypot(z.x - f.x, z.y - f.y) < 0.01 && abs(z.fest - f.fest) < 0.01; }; // prettier-ignore
    p.setDefaultTimeout(90000);
    p.on('pageerror', (e) => pruefe(false, n + e.message));
    p.on('console', (m) => m.type() === 'error' && /shader|webgl|three/i.test(m.text()) && pruefe(false, n + m.text()));
    await p.goto(URL_NEU + '?ansicht=kuenftig&ort=' + (pc ? 'tamid-kabala' : 'innenhof'));
    await p.waitForSelector('.kj[data-fertig]');
    if (pc) {
      const da = await ist(true);
      pruefe(da.an && da.zuFuss && dort(B('kabala'), da) && da.phase === 'da' && da.leute > 20, `${n}der Link führt an den Platz, ${da.leute} sind dabei`); // prettier-ignore
      await knopf(B('kabala').tat, true);
      pruefe((await ist()).phase === 'tut', n + 'das Blut wird empfangen');
      await spule(p, (z) => z.dienst.dienst.z.phase === 'getan');
      await knopf('Weiter: ');
      await titel(B('nordost').name);
      pruefe((await ist()).geht, n + 'mit dem Blut geht man zur Ecke');
      await gegangen(p);
      pruefe(dort(B('nordost'), await ist()), n + 'und steht vor der Nordostecke');
      const f = B('nordost').frage;
      if (f) {
        await knopf(f.wahl[1 - f.richtig]);
        pruefe((await ist()).pegel === f.falsch, n + 'eine falsche Antwort wird erklärt');
      }
      await knopf(B('nordost').tat, true);
      await spule(p, (z) => z.dienst.dienst.z.phase === 'getan');
      // Wer unterwegs schon handelt, ist gleich dort
      await knopf('Weiter: ');
      await titel(B('suedwest').name);
      await knopf(B('suedwest').tat, true);
      const eilig = await ist();
      pruefe(
        !eilig.geht && dort(B('suedwest'), eilig) && eilig.phase === 'tut',
        n + 'wer unterwegs handelt, ist gleich dort',
      );
      await p.goto(URL_NEU + '?ansicht=kuenftig&ort=tamid-lied');
      await p.waitForSelector('.kj[data-fertig]');
      await knopf(B('lied').tat, true);
      await spule(p, (z) => z.dienst.dienst.z.phase === 'getan');
      pruefe((await ist(true)).leute > 35, n + 'zum Lied sind Leviim und Israel da');
      await knopf('Hinaus in den Hof');
      await titel('Innerer Hof und Altar');
      pruefe(!(await ist()).an, n + 'draußen ruht der Dienst');
    } else {
      await knopf('Tamid am Morgen mittun');
      for (const b of DIENSTBLICKE) {
        await titel(b.name);
        if (b.frage) await knopf(b.frage.wahl[b.frage.richtig]);
        if (b.tat) await knopf(b.tat, true);
        const malen = b.dienst.nr % 9 === 8,
          z = await ist(malen);
        pruefe(dort(b, z) && z.phase === 'getan' && (!malen || z.leute > 20) && (await passt()), n + b.name);
        if (b.weiter) await knopf('Weiter: ');
      }
      await knopf('Zurück', true);
      await titel(B('wein').name);
      pruefe(dort(B('wein'), await ist()), n + 'und auch zurück');
    }
    await p.close();
  };
  /** Das Backen: auf dem Telefon alle Schritte von der Küche aus, mit Wechsel zum Tamid; auf dem PC Ofen, Sprung und Ende */
  const brote = async (n, optionen, pc) => {
    const p = await browser.newPage(optionen),
      knopf = (text, genau) => { const l = p.locator('.kj-weiter button', { hasText: genau ? new RegExp(`^${text}$`) : text }).first(); return pc ? l.evaluate((b) => b.click()) : l.tap(); }, // prettier-ignore
      titel = (t) => p.waitForFunction((q) => document.querySelector('.kj-titel').textContent === q, t),
      ist = (malen) => p.evaluate(async (m) => { const z = (await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene; if (m) z.probe(); return { ...z.geher, ...z.stand, ...z.rute(), ...z.dienst?.dienst.z, an: !!z.dienst?.an, art: z.dienst?.art, leute: m ? z.dienst.gezaehlt().figuren : 0 }; }, !!malen), // prettier-ignore
      passt = () => p.evaluate(() => [...document.querySelectorAll('.kj-karte, .kj-leiste button')].every((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5; })), // prettier-ignore
      B = (id) => BROTBLICKE.find((b) => b.id === 'brot-' + id),
      dort = (b, z) => z.art === 'brote' && z.an && hypot(z.x - b.dienst.fuss.x, z.y - b.dienst.fuss.y) < 0.01 && abs(z.fest - b.dienst.fuss.fest) < 0.01; // prettier-ignore
    p.setDefaultTimeout(90000);
    p.on('pageerror', (e) => pruefe(false, n + e.message));
    p.on('console', (m) => m.type() === 'error' && /shader|webgl|three/i.test(m.text()) && pruefe(false, n + m.text()));
    await p.goto(URL_NEU + '?ansicht=kuenftig&ort=' + (pc ? 'brot-ofen' : 'kueche'));
    await p.waitForSelector('.kj[data-fertig]');
    if (pc) {
      const da = await ist(true);
      pruefe(dort(B('ofen'), da) && da.zuFuss && da.phase === 'da' && da.leute === BROT.LEUTE.volk.length, n + 'der Link führt an den Ofen'); // prettier-ignore
      await knopf(B('ofen').tat, true);
      pruefe((await ist()).phase === 'tut', n + 'die Brote kommen in den Ofen');
      await spule(p, (z) => z.dienst.dienst.z.phase === 'getan');
      await p.goto(URL_NEU + '?ansicht=kuenftig&ort=brot-zwei-hoerner');
      await p.waitForSelector('.kj[data-fertig]');
      await knopf('Weiter: ');
      await titel(B('zwei-ofen').name);
      const drin = await ist(true);
      pruefe(!drin.geht && dort(B('zwei-ofen'), drin) && drin.leute === BROT.LEUTE.kohanim.length, n + 'vom Kneten draußen zum Ofen drinnen springt das Bild'); // prettier-ignore
      await knopf('Hinaus ');
      await titel(BLICKE.find((b) => b.id === B('zwei-ofen').hinaus[1]).name);
      pruefe(!(await ist()).an, n + 'draußen ruht das Backen');
    } else {
      await knopf('Das Brot des Dankopfers backen');
      for (const b of BROTBLICKE) {
        await titel(b.name);
        if (b.frage) await knopf(b.frage.wahl[b.frage.richtig]);
        await knopf(b.tat, true);
        const malen = b.dienst.nr % 10 === 8,
          z = await ist(malen);
        pruefe(dort(b, z) && z.phase === 'getan' && (!malen || z.leute > 2) && (await passt()), n + b.name);
        if (b.weiter) await knopf('Weiter: ');
      }
      await knopf('Von vorn', true);
      await titel(B('zwei-teig').name);
      pruefe(dort(B('zwei-teig'), await ist()), n + 'und noch einmal von vorn');
      await knopf('Hinaus ');
    }
    await p.close();
  };
  /** Opfer und Feste: auf dem Telefon jeder Dienst vom Menü bis zum Schluss, auf dem PC ein Dienst mit Bewegung */
  const opfer = async (n, optionen, dienste, pc) => {
    const p = await browser.newPage(optionen),
      knopf = (text, genau) => { const l = p.locator('.kj-weiter button', genau ? { has: p.getByText(text, { exact: true }) } : { hasText: text }).first(); return pc ? l.evaluate((b) => b.click()) : l.tap(); }, // prettier-ignore
      titel = (t) => p.waitForFunction((q) => document.querySelector('.kj-titel').textContent === q, t),
      ist = (malen) => p.evaluate(async (m) => { const z = (await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene; if (m) z.probe(); const t = document.querySelector('.kj-pegel'); return { ...z.geher, ...z.stand, ...z.rute(), ...z.dienst?.dienst.z, an: !!z.dienst?.an, art: z.dienst?.art, leute: m ? z.dienst.gezaehlt().figuren : 0, pegel: t.hidden ? '' : t.textContent }; }, !!malen), // prettier-ignore
      passt = () => p.evaluate(() => [...document.querySelectorAll('.kj-karte, .kj-weiter button')].every((e) => { const r = e.getBoundingClientRect(); return e.scrollWidth <= e.clientWidth + 1 && r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5; })), // prettier-ignore
      dort = (k, z) => { const f = k.dienst.fuss; return z.an && z.art === k.dienst.art && hypot(z.x - f.x, z.y - f.y) < 0.01 && abs(z.fest - f.fest) < 0.01; }; // prettier-ignore
    p.setDefaultTimeout(90000);
    p.on('pageerror', (e) => pruefe(false, n + e.message));
    p.on('console', (m) => m.type() === 'error' && /shader|webgl|three/i.test(m.text()) && pruefe(false, n + m.text()));
    if (pc === 'opfer-pc') {
      // Auf Geräten mit reduzierter Bewegung wird nur auf Anlass gezeichnet: Kommt eine Figur erst nach dem ersten Bild an,
      // muss sie trotzdem erscheinen, und jeder steht gleich richtig
      const q = await browser.newPage({ ...TELEFON, reducedMotion: 'reduce' });
      q.on('pageerror', (e) => pruefe(false, n + e.message));
      let her;
      const spaeter = new Promise((r) => (her = r));
      await q.route(/gelehrter\.glb/, async (r) => (await spaeter, r.continue()));
      await q.goto(URL_NEU + '?ansicht=kuenftig&ort=opfer-gericht');
      await q.waitForSelector('.kj[data-fertig]');
      const offen = () => q.evaluate(async () => (await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene.dienst.nachgeladen()); // prettier-ignore
      await warte(q, async () => !(await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene.dienst.nachgeladen()); // prettier-ignore
      const bilder = () => q.evaluate(async () => (await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene.dienst.gezeigt()); // prettier-ignore
      const vorher = await bilder();
      her();
      await warte(q, async (v) => (await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene.dienst.gezeigt() > v, vorher); // prettier-ignore
      pruefe(!(await offen()), n + 'kommt eine Figur später an, erscheint sie auch ohne Bewegung');
      await q.close();
      const K = opferkarten('altardienst'),
        k = (id) => K.find((q) => q.id === 'opfer-altardienst-' + id),
        [a, b] = [k('kabala'), k('kabala').weiter];
      await p.goto(URL_NEU + '?ansicht=kuenftig&ort=' + a.id);
      await p.waitForSelector('.kj[data-fertig]');
      const da = await ist(true);
      pruefe(
        dort(a, da) && da.phase === 'da' && da.leute > 3,
        `${n}der Link führt an den Schritt, ${da.leute} sind dabei`,
      );
      if (a.frage) {
        await knopf(a.frage.wahl[1 - a.frage.richtig]);
        pruefe((await ist()).pegel === a.frage.falsch, n + 'eine falsche Antwort wird erklärt');
      }
      await knopf(a.tat, true);
      pruefe((await ist()).phase === 'tut', n + 'die Handlung beginnt');
      await spule(p, (z) => z.dienst.dienst.z.phase === 'getan');
      await knopf('Weiter: ');
      await titel(b.name);
      await gegangen(p);
      const gut = await ist();
      pruefe(dort(K.find((q) => q.id === b.id), gut) && gut.phase === 'da', n + 'der nächste Schritt wartet, bis man ihn tut'); // prettier-ignore
    } else if (pc) {
      // Wer mitgeht, geht den Weg in diesem Haus: vom Nordtor mit dem Lamm zu den Ringen
      await p.goto(URL_NEU + '?ansicht=kuenftig&ort=opfer-tamid-nachmittag');
      await p.waitForSelector('.kj[data-fertig]');
      const vorn = await ist();
      await knopf(opferkarten('tamid-nachmittag')[0].tat, true);
      await spule(p, (z) => z.dienst.dienst.z.phase === 'getan');
      const innen = await ist();
      pruefe(hypot(innen.x - vorn.x, innen.y - vorn.y) > 15, n + 'mit dem Lamm geht man durch das Nordtor hinein');
      await knopf('Hinaus ');
      await titel('Innerer Hof und Altar');
      pruefe(!(await ist()).an, n + 'draußen ruht der Dienst');
    } else
      for (const [i, id] of dienste.entries()) {
        const K = opferkarten(id);
        if (!i) {
          // Der erste kommt aus dem Menü, die anderen aus einem Link
          await p.goto(URL_NEU + '?ansicht=kuenftig&ort=innenhof');
          await p.waitForSelector('.kj[data-fertig]');
          await p.tap('.kj-leiste button:nth-child(2)');
          const zeile = p.locator('.ob-menue:not([hidden]) button').filter({ has: p.locator('.ob-eintrag-text').getByText(OPFER.find((o) => o.id === id).name, { exact: true }) }); // prettier-ignore
          await zeile.first().tap();
        } else {
          await p.goto(URL_NEU + '?ansicht=kuenftig&ort=' + K[0].id);
          await p.waitForSelector('.kj[data-fertig]');
        }
        let gut = 0;
        for (const [nr, k] of K.entries()) {
          await titel(k.name);
          if (k.frage) await knopf(k.frage.wahl[k.frage.richtig]);
          if (k.tat) await knopf(k.tat, true);
          const malen = nr === K.length >> 1,
            z = await ist(malen);
          if (
            (dort(k, z) || k.dienst.art !== z.art || hypot(z.x - k.dienst.fuss.x, z.y - k.dienst.fuss.y) < 60) &&
            z.phase === 'getan' &&
            (!malen || z.leute) &&
            (await passt())
          )
            gut++; // prettier-ignore
          else pruefe(false, `${n}${id}: ${k.name} ${JSON.stringify(z)}`);
          if (nr < K.length - 1) await knopf('Weiter: ');
        }
        await knopf('Von vorn', true);
        await titel(K[0].name);
        pruefe(gut === K.length && dort(K[0], await ist()), `${n}${id}: ${gut} Schritte und wieder von vorn`);
      }
    await p.close();
  };
  /** Mit der Messrute durch das Haus: auf dem Telefon alle Halte, auf dem PC der Weg mit Bewegung und das aufgeschnittene Haus */
  const rute = async (n, optionen, pc) => {
    const p = await browser.newPage(optionen),
      tippe = (l) => (optionen.hasTouch ? l.tap() : l.click()),
      knopf = (text) => tippe(p.locator('.kj-weiter button', { hasText: text }).first()),
      titel = (t) => p.waitForFunction((q) => document.querySelector('.kj-titel').textContent === q, t),
      // malen = erst ein Bild rechnen; ohne Grafikkarte dauert das, darum nur, wo das Gebaute zählt
      ist = (malen) => p.evaluate(async (m) => { const z = (await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene, dreiecke = m ? z.probe().dreiecke : 0; return { ...z.geher, ...z.stand, ...z.rute(), ...z.hoefe(), dreiecke, gang: !document.querySelector('.kj-gang').hidden, pegel: document.querySelector('.kj-pegel').hidden ? '' : document.querySelector('.kj-pegel').textContent }; }, !!malen), // prettier-ignore
      angekommen = () => gegangen(p),
      passt = () => p.evaluate(() => [...document.querySelectorAll('.kj-karte, .kj-leiste button')].every((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5; })), // prettier-ignore
      dort = (b, z) => hypot(z.x - b.schau.x, z.y - b.schau.y) < 0.01 && abs(z.fest - b.schau.fest) < 0.01;
    p.setDefaultTimeout(90000);
    p.on('pageerror', (e) => pruefe(false, n + e.message));
    p.on('console', (m) => m.type() === 'error' && /shader|webgl|three/i.test(m.text()) && pruefe(false, n + m.text()));
    await p.goto(URL_NEU + '?ansicht=kuenftig&ort=haus');
    await p.waitForSelector('.kj[data-fertig]');
    const zu = (await ist(true)).ecken,
      B = (id) => RUTEBLICKE.find((b) => b.id === 'rute-' + id);
    if (pc) {
      await knopf('Das Haus aufgeschnitten');
      await titel('Das Haus aufgeschnitten');
      const auf = await ist(true);
      pruefe(auf.offen && auf.ecken !== zu, n + 'das Haus lässt sich aufschneiden');
      await knopf('Mit der Messrute ins Haus');
      await titel(B('tische').name);
      const da = await ist(true);
      pruefe(!da.offen && da.ecken === zu && da.zuFuss && !da.gang && dort(B('tische'), da), n + 'der Rundgang beginnt am Nordtor, das Haus ist wieder ganz'); // prettier-ignore
      await p.keyboard.down('w');
      await p.waitForTimeout(700);
      await p.keyboard.up('w');
      pruefe(dort(B('tische'), await ist()), n + 'man bleibt an seinem Platz');
      await p.keyboard.press('ArrowRight');
      pruefe(abs((await ist()).w - da.w) > 0.01, n + 'und kann sich umsehen');
      await knopf('Messen');
      const mass = await ist();
      pruefe(abs(mass.schnuere[0] - 1.5) < 1e-6 && /anderthalb Ellen \(Jecheskel 40:42\)/.test(mass.pegel), `${n}die Schnur liegt an: ${mass.pegel}`); // prettier-ignore
      await knopf('Weiter: Vor dem Ulam');
      await titel(B('ulam').name);
      const los = await ist();
      pruefe(los.geht && !los.schnuere.length && !los.pegel, n + 'die Schnur ist eingerollt, man geht los');
      await angekommen();
      pruefe(dort(B('ulam'), await ist()), n + 'und steht am Ende vor dem Ulam');
      // Wer es eilig hat, tippt unterwegs schon weiter
      await knopf('Weiter: Das Tor');
      await knopf('Messen');
      const eilig = await ist();
      pruefe(!eilig.geht && dort(B('tuer'), eilig) && abs(eilig.schnuere[0] - 20) < 1e-6, n + 'wer unterwegs misst, ist gleich dort'); // prettier-ignore
      await p.goto(URL_NEU + '?ansicht=kuenftig&ort=rute-zelle');
      await p.waitForSelector('.kj[data-fertig]');
      await knopf('Weiter: Oberste Zelle');
      await angekommen();
      pruefe(dort(B('treppe'), await ist()), n + 'die Wendeltreppe führt zehn Ellen hinauf ins dritte Geschoss');
      await knopf('Hinaus in den Hof');
      await titel('Innerer Hof und Altar');
      pruefe(!(await ist()).zuFuss, n + 'von jedem Halt kommt man hinaus in den Hof');
    } else {
      await knopf('Mit der Messrute ins Haus');
      for (const b of RUTEBLICKE) {
        await titel(b.name);
        for (const [i] of b.masse.entries()) await knopf(i ? 'Weiter messen' : 'Messen');
        const malen = b.nr % 4 === 3,
          z = await ist(malen);
        pruefe(dort(b, z) && z.schnuere.length === b.masse.length && (!malen || z.dreiecke > 5000) && (await passt()), `${n}${b.name}: ${b.masse.length} Maße`); // prettier-ignore
        if (b.weiter) await knopf('Weiter: ');
      }
      await knopf('Zurück');
      await titel(B('kammer').name);
      pruefe(dort(B('kammer'), await ist()), n + 'und auch zurück');
    }
    await p.close();
  };
  /** Die Synagoge von innen: auf dem Telefon alle Halte und beide Lesungen, auf dem PC mit Bewegung von der Straße hinein */
  const saal = async (n, optionen, pc) => {
    const p = await browser.newPage(optionen),
      tippe = (l) => (optionen.hasTouch ? l.tap() : l.click()),
      knopf = (text) => tippe(p.locator('.kj-weiter button', { hasText: text }).first()),
      titel = (t) => p.waitForFunction((q) => document.querySelector('.kj-titel').textContent.startsWith(q), t),
      ist = (malen) => p.evaluate(async (m) => { const z = (await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene, dreiecke = m ? z.probe().dreiecke : 0, L = z.saal?.lesung; return { ...z.geher, ...z.stand, ...z.rute(), dreiecke, stufe: L?.stufe, ruf: L?.ruf, leute: z.saal?.gezaehlt(), gang: !document.querySelector('.kj-gang').hidden, pegel: document.querySelector('.kj-pegel').hidden ? '' : document.querySelector('.kj-pegel').textContent }; }, !!malen), // prettier-ignore
      steht = () => gegangen(p),
      sagt = (muster) => spule(p, `() => ${muster}.test(document.querySelector('.kj-pegel').textContent)`),
      passt = () => p.evaluate(() => [...document.querySelectorAll('.kj-karte, .kj-leiste button, .kj-pegel:not([hidden])')].every((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5; })), // prettier-ignore
      bei = (z, punkt) => hypot(z.x - S.ort(punkt)[0], z.y - S.ort(punkt)[1]) < 0.01;
    p.setDefaultTimeout(90000);
    p.on('pageerror', (e) => pruefe(false, n + e.message));
    p.on('console', (m) => m.type() === 'error' && /shader|webgl|three/i.test(m.text()) && pruefe(false, n + m.text()));
    if (pc) {
      await p.goto(URL_NEU + '?ansicht=kuenftig&ort=synagoge');
      await p.waitForSelector('.kj[data-fertig]');
      await knopf('Hinein in die Synagoge');
      await titel('Am Tor der Synagoge · Jerusalem');
      const tor = await ist(true);
      pruefe(tor.welt === 'ort' && bei(tor, 'ost') && tor.gang && tor.leute > 60 && tor.dreiecke > 50000, `${n}hinein durch das Tor im Osten, ${tor.leute} Menschen`); // prettier-ignore
      await knopf('Weiter: Der Saal');
      await titel('Der Saal'); // Die Karte wechselt, wenn der Weg beginnt
      pruefe((await ist()).geht, n + 'zum nächsten Halt geht man den Weg');
      await steht();
      const mitte = await ist();
      pruefe(bei(mitte, 'quer') && mitte.fest == null && mitte.gang, n + 'am Ziel kann man frei weitergehen');
      await p.locator('.kj-bild').focus();
      await p.keyboard.down('w');
      await p.waitForTimeout(900);
      await p.keyboard.up('w');
      const vor = await ist();
      pruefe(vor.y < mitte.y - 0.3, n + 'mit eigenen Schritten');
      await knopf('Weiter: Dein Platz');
      await steht();
      const sitzt = await ist();
      pruefe(bei(sitzt, 'platz') && sitzt.h < -1 && !sitzt.gang, n + 'am festen Platz sitzt man');
      await knopf('Weiter: Vor dem Aron');
      await steht();
      await knopf('Die Parochet öffnen');
      await knopf('Die Rolle herausnehmen');
      await sagt(/rechten Seite/);
      pruefe((await ist()).stufe === 'arm', n + 'man tritt heran und nimmt die Rolle in den Arm');
      await knopf('Zur Bima tragen');
      await sagt(/liegt auf der Bima/);
      const liegt = await ist(true);
      pruefe(bei(liegt, 'bima') && liegt.stufe === 'liegt', n + 'und trägt sie zur Bima');
      await knopf('Die Schrift zeigen');
      await knopf('Den ersten aufrufen');
      await sagt(/^1 von 3, ein Kohen/);
      await sagt(/^1 von 3 gelesen/);
      pruefe(true, n + 'der Kohen kommt und liest');
      await knopf('Hinaus');
      await titel('Zu Fuß: Vor der Synagoge');
      const aus = await ist(true);
      pruefe(aus.welt === 'stadt' && aus.zuFuss && !aus.pegel, n + 'hinaus auf die Straße in Jerusalem');
    } else {
      await p.goto(URL_NEU + '?ansicht=kuenftig&ort=saal-tor@engedi');
      await p.waitForSelector('.kj[data-fertig]');
      await titel('Am Tor der Synagoge · En Gedi');
      for (const [i, b] of SAALBLICKE.filter((q) => !q.nurIn).entries()) {
        await titel(b.name);
        const z = await ist(i % 3 === 0);
        pruefe(
          bei(z, b.saal(S.lageVon('engedi')).punkt) && (await passt()) && (i % 3 || z.dreiecke > 50000),
          `${n}${b.name}`,
        );
        if (b.weiter) await knopf('Weiter: ');
      }
      // Die ganze Lesung, erst am Werktag, dann am Schabbat
      const lies = async (zahl) => {
        await tippe(p.locator('.kj-leiste .kj-ort'));
        await tippe(p.locator('.ob-menue button:visible', { hasText: 'Vor dem Aron' }).first());
        await titel('Vor dem Aron');
        for (const t of ['Die Parochet öffnen', 'Die Rolle herausnehmen', 'Zur Bima tragen', 'Die Schrift zeigen']) await knopf(t); // prettier-ignore
        for (let i = 0; i < zahl; i++) {
          await p.waitForFunction((k) => [...document.querySelectorAll('.kj-weiter button')].some((b) => /aufrufen/.test(b.textContent)) && !document.querySelector('.kj-pegel').textContent.startsWith(k), `${i + 1} von`); // prettier-ignore
          await knopf('aufrufen');
        }
        await p.waitForFunction(
          (k) => document.querySelector('.kj-pegel').textContent.startsWith(k),
          `${zahl} von ${zahl} gelesen`,
        );
        if (zahl === 7) await knopf('Das Tuch schwenken');
        for (const t of ['Die Rolle schließen', 'Zurück zum Aron tragen', 'Die Rolle einstellen', 'Die Parochet schließen']) await knopf(t); // prettier-ignore
        const z = await ist();
        return /an ihrem Ort/.test(z.pegel) && z.stufe === 'zu';
      };
      pruefe(await lies(3), n + 'die Lesung am Werktag, vom Aron zum Aron');
      await tippe(p.locator('.kj-leiste button', { hasText: 'Mehr' }));
      await tippe(p.locator('.ob-menue button:visible', { hasText: 'Schabbat' }).first());
      await p.keyboard.press('Escape');
      pruefe(await lies(7), n + 'am Schabbat mit sieben Aufrufen');
      await knopf('Hinaus');
      await titel('En Gedi');
      pruefe((await ist()).welt === 'ort', n + 'hinaus nach En Gedi');
      await knopf('In die Hauptsynagoge');
      await titel('Am Tor der Synagoge · En Gedi');
      pruefe(true, n + 'und aus der Stadt wieder hinein');
    }
    await p.close();
  };
  /** Die Synagoge am Berg: die 71 Bilder und die Aufnahmen. Der Ton kommt hier aus einer kleinen Datei, nicht von draußen */
  const azara = async (n, optionen) => {
    const p = await browser.newPage(optionen),
      tippe = (l) => (optionen.hasTouch ? l.tap() : l.click()),
      knopf = (text) => tippe(p.locator('.kj-weiter button', { hasText: text }).first()),
      titel = (t) => p.waitForFunction((q) => document.querySelector('.kj-titel').textContent.startsWith(q), t),
      name = () => p.locator('.kj-bildnis strong').textContent(),
      sagt = (muster) => p.waitForFunction((q) => new RegExp(q).test(document.querySelector('.kj-hoeren')?.textContent), muster), // prettier-ignore
      geholt = [];
    p.setDefaultTimeout(60000);
    p.on('pageerror', (e) => pruefe(false, n + e.message));
    p.on('console', (m) => m.type() === 'error' && /shader|webgl|three/i.test(m.text()) && pruefe(false, n + m.text()));
    // Zwei Minuten Stille als WAV, damit die Aufnahme auch auf einem langsamen Rechner nicht schon zu Ende ist
    const stille = Buffer.alloc(44 + 960000, 128);
    (stille.write('RIFF', 0), stille.writeUInt32LE(960036, 4), stille.write('WAVEfmt ', 8));
    [[16, 16, 4], [20, 1, 2], [22, 1, 2], [24, 8000, 4], [28, 8000, 4], [32, 1, 2], [34, 8, 2], [40, 960000, 4]].forEach(([o, v, b]) => stille.writeUIntLE(v, o, b)); // prettier-ignore
    stille.write('data', 36);
    await p.route(/\.mp3$/, (r) => {
      geholt.push(r.request().url());
      return /pizmonim/.test(r.request().url()) ? r.abort() : r.fulfill({ contentType: 'audio/wav', body: stille });
    });
    await p.goto(URL_NEU + '?ansicht=kuenftig&ort=azara');
    await p.waitForSelector('.kj[data-fertig]');
    await knopf('Das erste Beit Din Gadol');
    await titel('Das erste Beit Din Gadol');
    await knopf('Die Bilder ansehen');
    const nasi = await name();
    await knopf('Nächstes Bild');
    const aw = await name();
    pruefe(nasi === 'Ovadia Abergel' && aw === 'Yosef Somekh', `${n}zuerst der Nasi, dann der Aw Beit Din`);
    // Ein Bild antippen: das übernächste in der Reihe, dort, wo es gemalt ist
    const i = RAT.ERSTER + 3,
      wo = await p.evaluate(async (k) => {
        const z = (await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene;
        z.probe();
        for (let y = 60; y < innerHeight - 20; y += 6)
          for (let x = 20; x < innerWidth - 10; x += 6)
            if (document.elementFromPoint(x, y)?.classList.contains('kj-bild') && z.bildnis(x, y, 5) === k) return [x, y]; // prettier-ignore
        return null;
      }, i);
    if (wo) await (optionen.hasTouch ? p.touchscreen.tap(...wo) : p.mouse.click(...wo));
    pruefe(wo && (await name()) === RAT.NAMEN[RAT.REIHE[i]][0], n + 'ein Bild antippen zeigt Gesicht und Namen');
    await knopf('Weiter: Hören');
    await titel('Die Lesung hören');
    pruefe(!geholt.length, n + 'kein Ton, bevor man ihn wählt');
    await p.locator('.kj-wahl').selectOption({ label: 'Noach' });
    await knopf('Noach: kurz');
    await sagt('Noach · \\d:\\d\\d\\. Quelle: Projekt Azara');
    await knopf('Anhalten');
    await sagt('angehalten');
    await knopf('Weiter hören');
    await sagt('\\d:\\d\\d');
    await knopf('Noach: ganz');
    await sagt('Abe Zami · Die Aufnahme ist gerade nicht erreichbar');
    pruefe(geholt.length >= 2, n + 'hören, anhalten, weiterhören; fällt eine Quelle aus, steht es da');
    await knopf('Hawdala');
    await sagt('Hawdala · \\d');
    await knopf('Hinaus');
    await titel('Zu Fuß: Die Synagoge am Berg');
    pruefe((await p.locator('.kj-hoeren').count()) === 0, n + 'draußen vor dem Tor ist der Ton aus');
    await knopf('Das erste Beit Din Gadol');
    await titel('Das erste Beit Din Gadol');
    await knopf('Ein Tag als Schüler im Gericht');
    await titel('Drei Richter im Ort');
    pruefe(await p.evaluate(async () => (await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene.dienst?.an), n + 'von den Bildern geht es in das Gericht'); // prettier-ignore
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
      await warte(p, async () => { const Q = await import('/src/kuenftig/hebe.js'), { geher } = (await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene; return Math.abs(geher.x - Q.amStrom(1000, 0)[0]) < 1; }); // prettier-ignore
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
    // Eine Meldung steht nur wenige Sekunden da. Auf einem langsamen Rechner ist sie fort, ehe man nachsieht: also mitschreiben
    await p.evaluate(() => {
      const e = document.querySelector('.kj-pegel');
      window.gesagt = [];
      new MutationObserver(() => !e.hidden && window.gesagt.push(e.textContent)).observe(e, { attributes: true, childList: true, characterData: true, subtree: true }); // prettier-ignore
    });
    const feld = p.locator('.ob-menue:not([hidden])');
    return {
      p,
      tippe,
      feld,
      knopf: async (text) => {
        const l = p.locator('.kj-weiter button', { hasText: text }).first();
        await l.waitFor();
        await p.evaluate(() => (window.gesagt.length = 0)); // ab hier zählt, was danach gesagt wird
        await tippe(l);
      },
      titel: (t) => p.waitForFunction((q) => document.querySelector('.kj-titel').textContent.startsWith(q), t),
      meldung: (t) =>
        p.waitForFunction((q) => {
          const e = document.querySelector('.kj-pegel'),
            i = window.gesagt.findIndex((text) => text.includes(q));
          if (i >= 0) window.gesagt.splice(0, i + 1);
          return i >= 0 || (!e.hidden && e.textContent.includes(q));
        }, t),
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
      await warte(p, async (y) => (await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene.reise.lage().rest < y - 0.05, a.reise.rest); // prettier-ignore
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
      await warte(p, async (y) => (await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene.geher.y < y - 40, s.y); // prettier-ignore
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
      await warte(p, async ([x, y]) => { const { geher: g } = (await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene; return Math.hypot(g.x - x, g.y - y) > 20; }, [a.x, a.y]); // prettier-ignore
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
  /** Straßen und Pfade im ganzen Land: auf dem PC Bus und Auto, auf dem Telefon wandern, Schabbat und die Karte */
  const landwege = async (n, optionen, pc) => {
    const { p, tippe, feld, knopf, titel, meldung, reise, ist } = await offen(n, optionen, pc ? 'fuss' : 'ort-tawor'),
      probe = () =>
        p.evaluate(async () => (await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene.probe(40));
    if (pc) {
      await tippe(p.locator('.kj-leiste button', { hasText: /^Reise$/ }));
      await tippe(feld.locator('.kj-gebiet button', { hasText: 'Ganzes Land' }));
      await feld.locator('.kj-mittel').waitFor(); // die Wege werden erst jetzt geladen
      await reise('Autobus', 'Jisreel');
      await titel('Autobus: Jisreel');
      await meldung('nächster Halt: Baal-Hazor');
      await knopf('Von außen ansehen');
      await p.locator('.kj-weiter button', { hasText: 'Wieder einsteigen' }).waitFor();
      const r = await probe();
      pruefe(r.ort === 'bahn' && (await ist()).reise.aussen && r.dreiecke < 1.2e6, `${n}der Autobus von außen (${Math.round(r.dreiecke / 1000)} Tsd. Dreiecke)`); // prettier-ignore
      await knopf('Gleich dort sein');
      await titel('Vor dem Tor von Jisreel');
      const s = await ist();
      pruefe(!s.reise && s.zuFuss && s.dort, n + 'angekommen vor dem Stadttor, zu Fuß');
      await reise(/^Auto$/, 'Selbst am Steuer');
      await titel('Auto: Du lenkst');
      await p.keyboard.down('w');
      await meldung('km/h');
      await warte(p, async () => (await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene.reise.lage()?.kmh > 20); // prettier-ignore
      await p.keyboard.up('w');
      await knopf('Aussteigen');
      await titel('Vor dem Tor von Jisreel');
      await knopf('Zu Fuß zum Bahnhof');
      await knopf('Gleich dort sein');
      await titel('Am Bahnhof von Jisreel');
      await knopf('Zum Zug');
      await titel('Mit der Bahn');
      await knopf('Zur Straße');
      await titel('Am Bahnhof von Jisreel');
      pruefe(!(await ist()).reise, n + 'selbst gelenkt, zum Bahnhof gegangen, in den Zug und wieder zur Straße');
    } else {
      await titel('Am Fuß des Tawor');
      const unten = await p.evaluate(async () => (await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene.bahn.wege.knoten.get('tawor').h); // prettier-ignore
      await knopf('Auf den Berg Tawor');
      await titel('Zu Fuß: Auf den Berg Tawor');
      await meldung('zu Fuß');
      const auge = await p.evaluate(async () => { const { bahn, geher } = (await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene; return geher.sitz.h - bahn.wege.boden(...bahn.vomHaus(geher.x, geher.y)); }); // prettier-ignore
      pruefe(auge > 3 && auge < 4.2, `${n}beim Wandern sieht man aus Augenhöhe (${auge.toFixed(1)} Ellen)`);
      await knopf('Gleich dort sein');
      await titel('Oben auf dem Tawor');
      const hoehe = await p.evaluate(async () => { const { bahn, geher } = (await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene; return bahn.wege.boden(...bahn.vomHaus(geher.x, geher.y)); }); // prettier-ignore
      pruefe(
        (hoehe - unten) * 0.48 > 150,
        `${n}auf den Tawor gewandert, ${Math.round((hoehe - unten) * 0.48)} m hinauf`,
      );
      // Zu Fuß querfeldein, am Schabbat nur 2.000 Ellen weit und ohne Wagen
      await tippe(p.locator('.kj-leiste button', { hasText: /^Mehr$/ }));
      await tippe(feld.locator('button', { hasText: 'Schabbat' }));
      await p.keyboard.press('Escape');
      const weg = await p.evaluate(async () => {
        const z = (await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene,
          a = z.bahn.vomHaus(z.geher.x, z.geher.y);
        z.geher.eile = 15;
        z.geh(1, 0);
        z.ruecke1(200);
        z.geh(0, 0);
        const b = z.bahn.vomHaus(z.geher.x, z.geher.y);
        return Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      });
      const r = await probe();
      pruefe(weg > 1900 && weg <= 2001 && !r.fahrzeuge, `${n}am Schabbat höchstens 2.000 Ellen weit (${Math.round(weg)}), kein Wagen`); // prettier-ignore
      await tippe(p.locator('.kj-leiste button', { hasText: /^Reise$/ }));
      pruefe(
        await feld.locator('.kj-mittel button', { hasText: 'Autobus' }).isDisabled(),
        n + 'am Schabbat ruht der Bus',
      );
      await p.keyboard.press('Escape');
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
      await warte(p, async ([x, y]) => { const g = (await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene.geher; return Math.hypot(g.x - x, g.y - y) > 2; }, start); // prettier-ignore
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
      await warte(p, async (y) => Math.abs((await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene.geher.y - y) > 2, gang[1]); // prettier-ignore
      await p.keyboard.up('w');
      pruefe(true, n + 'Gehen mit der Taste W');
      await menue(2, 'Übergang der roten Kuh');
      pruefe((await probe(40)).menschen === 0, n + 'am Schabbat steht der Übergang leer');
      await menue(4, 'Schabbat');
      await p.keyboard.press('Escape');
      // Die Hebe: jeder neue Ort öffnet sich, unterwegs sind Pilger, Bahn und der Zug mit der Kuh
      for (const [ort, soll] of Object.entries({
        schiloach: 30,
        uebergang: 3,
        oelberg: 10,
        levi: 0,
        hoftor: 10,

        innenhof: 10,
      })) {
        const { name, fuss } = BLICKE.find((q) => q.id === ort);
        await menue(2, name);
        const z = await probe(40);
        pruefe(z.menschen >= soll && z.dreiecke > 1e5 && z.dreiecke < 2.4e6, `${n}${name}: ${z.menschen} Menschen, ${Math.round(z.dreiecke / 1000)} Tsd. Dreiecke`); // prettier-ignore
        await menue(2, 'Hier zu Fuß weiter');
        const g = await p.evaluate(async () => (({ x, y }) => [x, y])((await import('/src/oberflaechen/kuenftig/index.js')).kuenftig.szene.geher)); // prettier-ignore
        const da = (await p.textContent('.kj-titel')) === 'Zu Fuß: ' + name;
        pruefe(hypot(g[0] - fuss.x, g[1] - fuss.y) < 1 && da && (await passt()), `${n}${name}: zu Fuß dort`);
      }
      // Zwei Lesarten derselben Höfe: Der Schalter baut um, und der Text folgt
      {
        const schalter = async (text) => {
            await menue(4, text);
            await p.keyboard.press('Escape'); // die Schalter lassen das Menü offen
          },
          hof = () =>
            p.evaluate(async () => {
              const [Q, { kuenftig }] = await Promise.all([import('/src/kuenftig/jecheskel.js'), import('/src/oberflaechen/kuenftig/index.js')]); // prettier-ignore
              return { art: Q.welcheLesart(), zu: Q.TORE.filter((t) => Q.torZu(t.id)).map((t) => t.id).join(), ...kuenftig.szene.hoefe() }; // prettier-ignore
            });
        await menue(2, 'Die Tore der Höfe');
        await probe(40);
        const eins = await hof();
        pruefe(eins.art === 'raschi' && eins.zu === 'aussen-ost' && /fünfzig Ellen hoch/.test(await p.textContent('.kj-karte')), n + 'zuerst stehen die Höfe nach Raschi, nur das äußere Osttor ist zu (44:2)'); // prettier-ignore
        await schalter('Höfe nach Malbim');
        await probe(40);
        const zwei = await hof();
        pruefe(zwei.art === 'malbim' && zwei.zu === 'aussen-ost,innen-ost' && zwei.ecken !== eins.ecken && /sechzig Säulen/.test(await p.textContent('.kj-karte')), `${n}nach Malbim sind die Osttore zu (${zwei.zu})`); // prettier-ignore
        await schalter('Schabbat');
        await probe(40);
        pruefe((await hof()).zu === 'aussen-ost', n + 'am Schabbat öffnet sich das innere Osttor (46:1)');
        await schalter('Schabbat');
        await schalter('Höfe nach Raschi');
        await probe(40);
        const drei = await hof();
        pruefe(drei.zu === 'aussen-ost' && drei.ecken === eins.ecken && drei.netze === 2, n + 'und zurück, ohne dass etwas doppelt steht'); // prettier-ignore
      }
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
      await p.waitForSelector('.bt-ort', { timeout: 300000 });
      pruefe((await p.locator('.kj').count()) === 0, '390 × 844: zurück zu »Betrachten«');
      await p.close();
    },
  ];
  // Ohne Grafikkarte rechnet der Prozessor jedes Bild. Die Städte kommen darum nach den beiden Teilen zu Jerusalem an die
  // Reihe; zu dritt dauerte allein das Öffnen auf GitHub schon einmal länger als eine Minute.
  const [staedte, ...jerusalem] = teile;
  // NUR=stadt, rute, saal, azara, dienst, brote, staedte, karte, strom, reise oder bahn: nur dieser Teil; mehrere mit Komma
  const TEILE = [
      'stadt',
      'rute',
      'saal',
      'azara',
      'dienst',
      'brote',
      'opfer',
      'staedte',
      'karte',
      'strom',
      'reise',
      'bahn',
      'wege',
    ],
    OPFERTEILE = ['opfer-pc', 'opfer-gang', ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => 'opfer-' + i)],
    nur = process.env.NUR ? process.env.NUR.split(',') : TEILE,
    fremd = nur.filter(
      (n) => ![...TEILE, 'dienst-telefon', 'dienst-pc', 'brote-telefon', 'brote-pc', ...OPFERTEILE].includes(n),
    );
  if (fremd.length) throw new Error(`NUR=${fremd}: diesen Teil gibt es nicht (rechnen, ${TEILE.join(', ')})`);
  if (nur.includes('stadt')) await Promise.all(jerusalem.map((teil) => teil()));
  if (nur.includes('rute')) await Promise.all([rute('Messrute PC: ', { ...PC, reducedMotion: 'no-preference' }, true), rute('Messrute Telefon: ', { ...TELEFON, reducedMotion: 'reduce' }, false)]); // prettier-ignore
  if (nur.includes('saal')) await Promise.all([saal('Synagoge PC: ', { ...PC, reducedMotion: 'no-preference' }, true), saal('Synagoge Telefon: ', { ...TELEFON, reducedMotion: 'reduce' }, false)]); // prettier-ignore
  if (nur.includes('azara')) await Promise.all([azara('Azara PC: ', { ...PC, reducedMotion: 'no-preference' }), azara('Azara Telefon: ', { ...TELEFON, reducedMotion: 'reduce' })]); // prettier-ignore
  // Zwei Teile, wählbar mit NUR=dienst-telefon und NUR=dienst-pc: Auf dem PC bewegt sich das Bild ohne Pause, das nähme
  // ohne Grafikkarte dem Telefon die Zeit
  if (nur.includes('dienst') || nur.includes('dienst-telefon')) await dienst('Tamid Telefon: ', { ...TELEFON, reducedMotion: 'reduce' }, false); // prettier-ignore
  if (nur.includes('dienst') || nur.includes('dienst-pc')) await dienst('Tamid PC: ', { ...PC, viewport: { width: 640, height: 420 }, reducedMotion: 'no-preference' }, true); // prettier-ignore
  if (nur.includes('brote') || nur.includes('brote-telefon')) await brote('Brote Telefon: ', { ...TELEFON, reducedMotion: 'reduce' }, false); // prettier-ignore
  if (nur.includes('brote') || nur.includes('brote-pc')) await brote('Brote PC: ', { ...PC, viewport: { width: 640, height: 420 }, reducedMotion: 'no-preference' }, true); // prettier-ignore
  for (const teil of OPFERTEILE.filter((n) => nur.includes('opfer') || nur.includes(n))) {
    const i = +teil.slice(6);
    if (i) await opfer(`Opfer Telefon ${i}: `, { ...TELEFON, reducedMotion: 'reduce' }, OPFER.map((o) => o.id).filter((_, k) => k % 10 === i - 1)); // prettier-ignore
    else await opfer('Opfer PC: ', { ...PC, viewport: { width: 640, height: 420 }, reducedMotion: 'no-preference' }, null, teil); // prettier-ignore
  }
  if (nur.includes('staedte')) await staedte();
  if (nur.includes('staedte') || nur.includes('karte')) await Promise.all([karte('Karte PC: ', PC), karte('Karte Telefon: ', TELEFON)]); // prettier-ignore
  if (nur.includes('strom')) await Promise.all([strom('Strom Telefon: ', TELEFON, false), strom('Strom PC: ', PC, true)]); // prettier-ignore
  if (nur.includes('reise')) await Promise.all([reisen('Reise PC: ', PC, true), reisen('Reise Telefon: ', TELEFON, false)]); // prettier-ignore
  if (nur.includes('bahn')) await Promise.all([landbahn('Bahn PC: ', PC, true), landbahn('Bahn Telefon: ', TELEFON, false)]); // prettier-ignore
  if (nur.includes('wege')) await Promise.all([landwege('Landwege PC: ', PC, true), landwege('Landwege Telefon: ', TELEFON, false)]); // prettier-ignore
  await browser.close();
}
console.log(fehler.length ? `\n${fehler.length} Fehler` : '\nAlles in Ordnung');
process.exit(fehler.length ? 1 : 0);
