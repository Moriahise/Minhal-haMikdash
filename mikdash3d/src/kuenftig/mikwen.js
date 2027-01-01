// Die Mikwen im künftigen Haus: wo sie liegen, wo man steht und wie man dort geht. Reine Rechnung, in Ellen auf dem Blatt des Hauses
// (jecheskel.js). Die Räume selbst sind die des Zweiten Tempels (mikdash/mikwen.js), an einen Platz in diesem Haus gerückt; die Worte
// stehen in mikwenkarten.js, gezeichnet wird in mikwenbau.js.
//
// Jecheskel nennt keine Mikwe. Belegt ist nur, was Mischna und Talmud vom Zweiten Tempel sagen; jeder Platz hier ist darum ANNAHME:
//   majim      »im Profanen, über dem Wassertor« (Joma 19a; 31a): auf der Mauer neben dem inneren Südtor, außerhalb des inneren Hofes.
//              Das Wasser steht 23 Ellen über dem Hof, wie Abaje rechnet; die Tore selbst sind nach Raschi 50 hoch (40:15).
//   parwa      »im Heiligen« (Joma 3:3): auf dem Dach der heiligen Kammern im Norden, wo die Kohanim die Gewänder wechseln (42:13–14)
//   moked      unter dem äußeren Hof im Norden (Tamid 1:1; Middot 1:9)
//   mezoraim   im nordwestlichen Eckhof: Die vier Kammern in den Ecken sind nicht überdacht, »und so werden sie auch künftig sein«
//              (Middot 2:5 mit Jecheskel 46:21–22)
//   oelberg    an der Stätte der Para Aduma am Ende des Übergangs (Para 3:6–7); sie steht schon, siehe hebe.js
//   stadt      am Stufenweg, oberhalb des Schiloach
import { MIKWEN } from '../daten/mikwen.js';
import { gelaendeDerMikwe, wegeInDerMikwe } from '../kern/mikwen.js';
import { gelaendeAus, sammler } from '../kern/gelaende.js';
import { bank, becken, gewand, plaetzeDerMikwe, rand } from '../mikdash/mikwen.js';
import { tuchstange } from '../mikdash/kammern.js';
import { HOEHE } from '../mikdash/masse.js';
import { F, MARMOR, STOFF } from '../mikdash/stoffe.js';
import { GIPFEL, STAETTE, VERSATZ, frei as freiDraussen, stand } from './hebe.js';
import { HOCH, KAMMERHOCH, nachHaus, nachWelt } from './jecheskel.js';
import { findeWeg } from './weg.js';

const { PI, atan2, abs, hypot, ceil } = Math,
  WEST = -PI / 2,
  NORD = PI;

// ---------- Die Plätze ----------
/** Der Teich und der Stufenweg liegen im Maß des Zweiten Tempels; VERSATZ rückt sie an ihren Platz */
const [WX, WY] = nachHaus(VERSATZ.weg.x, VERSATZ.weg.y),
  STUFENHANG = 1560; // so weit südlich, kurz vor dem Teich
/**
 * d = was zu den Zahlen des Raums dazukommt [Osten, Süden, Höhe]; dreht = eine Viertelwende: Was im Raum nach Süden schaut, schaut
 * hier nach Osten. dach: Der Raum ist geschlossen. karte = sein Platz auf dem Blatt des Hauses
 */
export const LAGEN = {
  // Die Öffnung mit dem Leinentuch schaut nach Norden in den Hof; der Raum steht auf den Zellen neben dem Tor
  majim: { d: [-97, -83.5, HOCH.innen - HOEHE.kohanim], dach: true },
  // Nordostecke des Daches: Von hier sieht man über die Mauer auf den Altar
  parwa: { dreht: true, d: [-50, 90, HOCH.aussen + KAMMERHOCH[2] + 0.06 - HOEHE.kohanim - 16] },
  moked: { d: [0, -100, -24], dach: true },
  mezoraim: { d: [0, 0, HOCH.aussen] },
  oelberg: null,
  stadt: { d: [WX + 16, WY + STUFENHANG - 440, 0] },
};
LAGEN.stadt.d[2] = stand(VERSATZ.weg.x + 140, VERSATZ.weg.y + STUFENHANG) - GIPFEL + 7.4 + 8.5; // Die Treppe hinab liegt ganz in der Terrasse
/** Vom Maß des Raums auf das Blatt des Hauses und zurück */
export function hinaus(id, x, y, h = 0) {
  const L = LAGEN[id];
  if (!L) return [x, y, h];
  const [a, b] = L.dreht ? [y, -x] : [x, y];
  return [a + L.d[0], b + L.d[1], h + L.d[2]];
}
export function hinein(id, x, y) {
  const L = LAGEN[id];
  if (!L) return [x, y];
  const [a, b] = [x - L.d[0], y - L.d[1]];
  return L.dreht ? [-b, a] : [a, b];
}

// ---------- Die Kammer im Eckhof ----------
/** Das Becken im nordwestlichen Eckhof: von Osten hinauf und innen hinab, das Wasser drei Ellen tief */
export const ECKBAD = { x0: -154, x1: -144, y0: -146, y1: -138, rand: 3.4, wasser: 3.1 };
export function eckbad(b) {
  const { x0, x1, y0, y1, rand: r, wasser } = ECKBAD;
  becken(b, [x0, x1, y0, y1], { rand: r, wasser, grund: 0.1, unten: 0, ab: 'o', tritt: 0.9 });
  b.kasten(x0 - 0.6, y0 - 0.6, 0, x1 - x0 + 0.7, y1 - y0 + 1.2, r - 0.05, null, 0, 'Tauchbad');
  b.kasten(x1 + 0.6, y0 + 1, 0, 1.6, y1 - y0 - 2, 3, F.marmor, MARMOR, 'Stufen zum Becken', { steig: true });
  b.platte(x1, x1 + 2.2, y0 + 1, y1 - 1, 3);
  b.treppe('Stufen zum Becken', x1 + 2.2, x1 + 6.2, y0 + 1, y1 - 1, 0, 2.5, 'w', 5);
  tuchstange(b, -133.4, -132.2, 0, 4.4, false, 4);
  bank(b, -142, -130.6, 0, 6, 1.4, 'Steinbank');
  for (const [i, f] of ['#e9e0cd', '#d8ccb2', '#f2ede1'].entries()) b.kasten(-141.6 + i * 1.7, -130.4, 0.93, 1.3, 0.9, 0.4, f, STOFF); // prettier-ignore
}
const ECKHOF = [-161, -121, -152.6, -126];
let eckland = null;
function eckgelaende() {
  if (eckland) return eckland;
  const s = sammler(),
    b = s.helfer();
  eckbad(b);
  rand(b, ECKHOF, 0);
  return (eckland = gelaendeAus(s, () => 0));
}

// ---------- Gehen ----------
const raeume = {};
/** Der Boden eines Ortes wie in hebe.js: stand und frei in Ellen der Welt; null, wo der gewöhnliche Boden gilt */
export function raumVon(id) {
  if (!LAGEN[id]) return null;
  if (raeume[id]) return raeume[id];
  const g = id === 'mezoraim' ? eckgelaende() : gelaendeDerMikwe(id),
    innen = (x, y) => hinein(id, ...nachHaus(x, y)),
    hoch = (a, b) => GIPFEL + LAGEN[id].d[2] + g.boden(a, b);
  return (raeume[id] = {
    id,
    dach: !!LAGEN[id].dach,
    stand: (x, y) => hoch(...innen(x, y)),
    frei(x, y, vx, vy) {
      const [a, b] = innen(x, y);
      if (vx === undefined) {
        const [p, q] = g.frei(a, b);
        return hypot(p - a, q - b) < 0.05;
      }
      const [c, d] = innen(vx, vy),
        n = g.bewege({ x: c, y: d }, a - c, b - d);
      return hypot(n.x - a, n.y - b) < 0.05;
    },
  });
}

// ---------- Wo man steht ----------
const zu = (x, y, zx, zy, neige = 0) => [x, y, atan2(zx - x, zy - y), neige];
const S = (x, y) => nachHaus(STAETTE.x0 + x, STAETTE.y0 + y),
  ORT = (x, y, ...r) => [...S(x, y), ...r],
  NACH = (x, y, zx, zy, neige) => zu(...S(x, y), ...S(zx, zy), neige);
const EIGENE = {
  // Zum Schluss steht der Mezora im inneren Osttor, nicht mehr im Eckhof: [x, y, Blick, Neigung, draußen]
  mezoraim: {
    an: zu(-127.4, -134, -149, -142, -0.06),
    becken: [-142.6, -142, WEST, -0.5],
    tuch: zu(-131.2, -135.8, -131.2, -132, -0.12),
    nikanor: [63, 0, WEST, 0.05, 'draussen'],
  },
  oelberg: {
    an: ORT(14, 96, WEST, -0.05),
    blick: ORT(6, 78, WEST, -0.02),
    stoss: NACH(84, 84, 104, 96, 0.02),
    kohen: NACH(20, 48, 23.4, 45.6, -0.04),
    haus: NACH(13, 44, 11.4, 34, -0.04),
    priester: ORT(23.4, 45.6, WEST + 0.4),
    priesterBad: NACH(10.8, 36, 13, 44),
    zaken1: ORT(17, 52, 0.9),
    zaken2: ORT(28, 54, NORD),
    zaken3: ORT(13, 66, WEST),
  },
};
const plaetze = {};
/** Plätze eines Ortes im Maß seines Raums: [x, y, Blick, Neigung]; Blick: 0 = Süden, π/2 = Osten */
export const plaetzeVon = (id) => (plaetze[id] ??= EIGENE[id] ?? plaetzeDerMikwe(id));
/** Ein Platz in der Welt: { x, y, fest, w, neigung } wie in szene.js */
export function platzVon(id, name) {
  const [a, b, d, neige = 0, draussen] = plaetzeVon(id)[name],
    raum = draussen ? null : raumVon(id),
    [x, y] = draussen ? [a, b] : hinaus(id, a, b),
    [p, q] = nachWelt(x, y);
  return { x: p, y: q, fest: raum ? raum.stand(p, q) : stand(p, q), w: PI - d - (LAGEN[id]?.dreht ? PI / 2 : 0), neigung: neige }; // prettier-ignore
}
/** Der Weg von einem Platz zum nächsten: [[x, y, h], …], mit den Stufen dazwischen; null = kein Weg */
export function wegZwischen(id, von, nach) {
  const [a, b] = [plaetzeVon(id)[von], plaetzeVon(id)[nach]].map((p) => p.slice(0, 2)),
    raum = raumVon(id);
  let punkte;
  if (raum && id !== 'mezoraim')
    punkte = wegeInDerMikwe(id)
      .weg(a, b)
      ?.map(([x, y]) => nachWelt(...hinaus(id, x, y)));
  else {
    const welt = [a, b].map(([x, y]) => nachWelt(...hinaus(id, x, y))),
      frei = raum ? raum.frei : freiDraussen;
    const w = findeWeg(frei, ...welt);
    punkte = w && [welt[0], ...w];
  }
  if (!punkte) return null;
  const boden = raum ? raum.stand : stand,
    aus = [];
  for (let i = 1; i < punkte.length; i++) {
    const [[x0, y0], [x1, y1]] = [punkte[i - 1], punkte[i]],
      n = ceil(hypot(x1 - x0, y1 - y0) / 0.6);
    for (let k = i > 1 ? 0 : 1; k < n; k++) {
      const [x, y] = [x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n],
        h = boden(x, y),
        [u, v] = aus;
      // Auf ebenem Boden genügen Anfang und Ende
      if (v && abs(u[2] - h) + abs(v[2] - h) < 0.01 && k) aus[0] = [x, y, h];
      else aus.unshift([x, y, h]);
    }
  }
  const [x, y] = punkte.at(-1);
  aus.unshift([x, y, boden(x, y)]);
  return aus.reverse();
}

// ---------- Die Folge der Schritte ----------
/** Alle Schritte aller sechs Orte hintereinander; szene = was bis dahin zu sehen ist: Tuch, Gewänder, der Kohen Gadol */
export const SCHRITTE = MIKWEN.flatMap((m, k) =>
  m.schritte.map((s, n) => ({
    ...s,
    id: `${m.id}/${s.id}`,
    mikwe: m.id,
    kapitel: k + 1,
    nr: n,
    letzter: n === m.schritte.length - 1,
    dauer: 0,
    bild: Object.assign({ tuch: false, gewand: null }, ...m.schritte.slice(0, n + 1).map((q) => q.szene ?? {})),
  })),
);
/** Wer sonst noch da ist und stehen bleibt: [Platz, Modell] */
export const DABEI = {
  parwa: [['eins', 'kohen'], ['zwei', 'kohen']], // prettier-ignore
  majim: [['eins', 'kohen'], ['zwei', 'kohen']], // prettier-ignore
  oelberg: [['zaken1', 'gelehrter'], ['zaken2', 'gelehrter'], ['zaken3', 'gelehrter']], // prettier-ignore
  stadt: [['eins', 'pilger'], ['zwei', 'pilgerin']], // prettier-ignore
};
