// Wer wohin darf: die Zugangsregeln zu den Stufen der Heiligkeit (Kelim 1:6–9; Rambam, Beit HaBechira 7:13–23; Biat
// HaMikdasch 2–3). kedusha.js sagt, auf welcher Stufe ein Ort liegt; hier steht, wen sie zurückhält und warum.
// Reine Rechnung. Jede Rolle bringt mitZugang() und zugangsregel() in den Kern; freies Gehen als Lernender bleibt ohne Regel.
import { imMoked, rang, stufe } from '../mikdash/kedusha.js';

/**
 * @typedef {object} Mensch  Wer jemand ist und warum er kommt
 * @property {'jisrael'|'levi'|'kohen'|'kohen-gadol'|'nichtjude'} herkunft
 * @property {boolean} [frau]
 * @property {'mezora'|'saw'|'met'|'tewul-jom'|'mechussar'} [zustand] ohne Angabe rein; saw steht für Saw, Sawa, Nidda und
 *           Wöchnerin, met für »durch einen Toten unrein«, mechussar für »ihm fehlt noch das Sühnopfer«
 * @property {'korban'|'dienst'} [anlass] korban: er stützt die Hände auf, schlachtet, schwingt oder erlangt Sühne;
 *           dienst: ein Kohen oder Levi bei seiner Arbeit
 * @property {boolean} [makel] mit einem Makel oder mit wildem Haar
 * @property {boolean} [geheiligt] Hände und Füße aus dem Kijor geheiligt
 * @property {boolean} [getaucht] false: Er kommt zum Dienst und ist heute noch nicht untergetaucht
 * @property {boolean} [jomKippur] zur Stunde des Dienstes an Jom Kippur
 */

const kohen = (m) => m.herkunft === 'kohen' || m.herkunft === 'kohen-gadol';

/**
 * ab = von dieser Stufe an nach innen; gilt(mensch) = trifft ihn die Regel; grund = Satz für die Tafel; dann = was ihm
 * offensteht oder ihm hilft. Die erste zutreffende Regel hält ihn auf.
 */
export const REGELN = [
  {
    id: 'mezora',
    ab: 'mauerstadt',
    gilt: (m) => m.zustand === 'mezora',
    grund: 'Wer Zaraat hat, wohnt außerhalb der ummauerten Städte.',
    dann: 'Ist er geheilt, reinigt ihn der Kohen, und am achten Tag steht er im Schaar Nikanor.',
    quelle: 'Kelim 1:7; Negaim 14:7–8; Rambam, Biat HaMikdasch 3:2',
  },
  {
    id: 'saw',
    ab: 'berg',
    gilt: (m) => m.zustand === 'saw',
    grund: 'Sawim, Sawot, Niddot und Wöchnerinnen treten nicht auf den Tempelberg.',
    dann: 'Ist die Zeit um, taucht man unter; dann steht der Weg Stufe für Stufe wieder offen.',
    quelle: 'Kelim 1:8; Rambam, Biat HaMikdasch 3:3',
  },
  {
    id: 'nichtjude',
    ab: 'chel',
    gilt: (m) => m.herkunft === 'nichtjude',
    grund: 'Bis hierher kommen Besucher aus den Völkern; im Chel stehen sie nicht mehr.',
    dann: 'Sie beten hier zum Haus hin, und ihre Ola nimmt man an und bringt sie dar.',
    quelle: 'Kelim 1:8; I Melachim 8:41–43; Schekalim 1:5; Rambam, Maasse HaKorbanot 3:2',
  },
  {
    id: 'met',
    ab: 'chel',
    gilt: (m) => m.zustand === 'met',
    grund: 'Wer durch einen Toten unrein ist, darf auf den Berg, aber nicht in den Chel.',
    dann: 'Am dritten und siebten Tag wird er mit der Asche der roten Kuh besprengt, taucht unter und ist am Abend rein.',
    quelle: 'Kelim 1:8; Bamidbar 19:19; Rambam, Beit HaBechira 7:15–16',
  },
  {
    id: 'tewul-jom',
    ab: 'nashim',
    gilt: (m) => m.zustand === 'tewul-jom',
    grund: 'Er ist untergetaucht, aber die Sonne ist noch nicht untergegangen: In die Ezrat Naschim tritt er nicht.',
    dann: 'Heute Abend ist er rein. Dieses Verbot ist von den Weisen; weiter innen gilt es von der Tora.',
    quelle: 'Kelim 1:8; Wajikra 22:7; Rambam, Beit HaBechira 7:17',
  },
  {
    id: 'mechussar',
    ab: 'jisrael',
    gilt: (m) => m.zustand === 'mechussar',
    grund: 'Ihm fehlt noch das Sühnopfer: Er steht im Tor und geht nicht in den Hof.',
    dann: 'Bringt der Kohen heute sein Korban dar, ist er ganz rein und darf hinein.',
    quelle: 'Kelim 1:8; Keritot 2:1; Rambam, Biat HaMikdasch 3:7; Rambam, Mechussrei Kappara 1:1',
  },
  {
    id: 'ungetaucht',
    ab: 'jisrael',
    gilt: (m) => m.getaucht === false,
    grund: 'Zum Dienst geht niemand in den Hof, auch wer rein ist, ehe er untergetaucht ist.',
    dann: 'Das Tauchbad liegt unter dem Beit HaMoked; der Abstieg ist in der nordwestlichen Kammer.',
    quelle: 'Joma 3:3; Tamid 1:1–2; Rambam, Biat HaMikdasch 5:4',
  },
  {
    id: 'frau',
    ab: 'jisrael',
    gilt: (m) => m.frau && m.anlass !== 'korban',
    grund: 'In den Hof kommt eine Frau, wenn sie ihr Korban bringt.',
    dann: 'Vom offenen Schaar Nikanor aus sieht sie den Altar und hört die Levi’im.',
    quelle: 'Tosefta Arachin 2:1; Sota 1:5',
  },
  {
    id: 'jisrael',
    ab: 'kohanim',
    gilt: (m) => !kohen(m) && !m.anlass,
    grund: 'Hier beginnt der Hof der Kohanim. Ein Jisrael tritt nur ein, wenn es sein Korban verlangt.',
    dann: 'Nämlich zum Aufstützen der Hände, zum Schlachten, zum Schwingen und zur Sühne.',
    quelle: 'Kelim 1:8; Rambam, Beit HaBechira 7:19',
  },
  {
    id: 'kein-kohen',
    ab: 'ulam-altar',
    gilt: (m) => !kohen(m),
    grund: 'Zwischen Ulam und Altar und im Haus dienen nur Kohanim.',
    dann: 'Ist im Haus etwas auszubessern, gehen Kohanim hinein; nur wenn keine da sind, Levi’im, zuletzt Jisrael.',
    quelle: 'Bamidbar 18:7; Rambam, Beit HaBechira 7:23',
  },
  {
    id: 'makel',
    ab: 'ulam-altar',
    gilt: (m) => m.makel,
    grund: 'Mit einem Makel oder mit wildem Haar tritt man nicht zwischen Ulam und Altar.',
    dann: 'Kohanim mit einem Makel lesen in der Holzkammer das Holz für den Altar aus.',
    quelle: 'Kelim 1:9; Middot 2:5; Rambam, Beit HaBechira 7:20',
  },
  {
    id: 'ungewaschen',
    ab: 'heichal',
    gilt: (m) => !m.geheiligt,
    grund: 'In den Heichal geht nur, wer Hände und Füße geheiligt hat.',
    dann: 'Der Kijor steht zwischen Ulam und Altar, ein wenig nach Süden.',
    quelle: 'Kelim 1:9; Middot 3:6; Rambam, Beit HaBechira 7:21',
  },
  {
    id: 'ohne-dienst',
    ab: 'heichal',
    gilt: (m) => m.anlass !== 'dienst',
    grund: 'Auch ein Kohen betritt den Heichal nur zum Dienst oder um sich niederzuwerfen.',
    dann: 'Wer dort nichts zu tun hat, bleibt draußen.',
    quelle: 'Rambam, Biat HaMikdasch 2:1–4; Wajikra 16:2',
  },
  {
    id: 'kodaschim',
    ab: 'kodaschim',
    gilt: (m) => !(m.herkunft === 'kohen-gadol' && m.jomKippur),
    grund: 'Ins Kodesch HaKodaschim geht nur der Kohen Gadol, an Jom Kippur, zur Stunde des Dienstes.',
    dann: 'Im Modell bleibt es verschlossen.',
    quelle: 'Kelim 1:9; Rambam, Beit HaBechira 7:22',
  },
];
const REGEL = new Map(REGELN.map((r) => [r.id, r]));
export const regelZu = (id) => REGEL.get(id) ?? null;

/** Die Regel, die diesen Menschen von dieser Stufe fernhält, oder null, wenn er dort stehen darf */
export function haelt(mensch, id) {
  const r = rang(id);
  return REGELN.find((x) => rang(x.ab) <= r && x.gilt(mensch)) ?? null;
}
/** Innerste Stufe, die ihm offensteht (Kennung aus STUFEN), oder null, wenn er nicht einmal in die Stadt darf */
export function bisWohin(mensch, stufen) {
  return stufen.findLast((s) => !haelt(mensch, s.id))?.id ?? null;
}
const SOREG = { x0: -16, x1: 352, y0: -40, y1: 165 }; // wie in gelaende.js
/**
 * Stufe eines Ortes für den Zugang. Zwei Orte zählen anders als in der Ortstabelle: Die südliche Hälfte des Beit HaMoked
 * ist heilig wie der Hof (Middot 1:6), und innerhalb des Soreg beginnt der Chel (»לפנים ממנו החיל«, Middot 2:3), auch dort,
 * wo das Modell zwischen Gitter und Chel noch etwas Platz lässt.
 */
export function zugangsstufe(x, y, kammern) {
  if (imMoked(x, y) === 'heilig') return 'jisrael';
  const s = stufe(x, y, kammern);
  return s === 'berg' && x > SOREG.x0 && x < SOREG.x1 && y > SOREG.y0 && y < SOREG.y1 ? 'chel' : s;
}

/**
 * Gelände, in dem die Stufen der Heiligkeit für bestimmte Figuren so fest sind wie Mauern: Wer nicht weiter darf, gleitet
 * an der Grenze entlang. Kern und Bild rechnen damit gleich.
 * @param menschen { [Kennung der Figur]: Mensch }
 * @param kammern nach welcher Meinung die Kammern der Asara liegen
 * @param stufeBei (x, y, kammern) => Stufe der Heiligkeit; ohne Angabe die des Zweiten Tempels
 */
export function mitZugang(gelaende, menschen, kammern = 'mischna', stufeBei = zugangsstufe) {
  const zu = (id, x, y) => haelt(menschen[id], stufeBei(x, y, kammern));
  return {
    ...gelaende,
    bewege(p, dx, dy, o) {
      const n = gelaende.bewege(p, dx, dy, o);
      // Wer schon jenseits steht, etwa weil er dorthin versetzt wurde, kommt frei wieder heraus.
      if (!p.id || !Object.hasOwn(menschen, p.id) || !zu(p.id, n.x, n.y) || zu(p.id, p.x, p.y)) return n;
      const an = { art: 'grenze', was: 'Grenze', regel: zu(p.id, n.x, n.y).id };
      for (const [x, y] of dx * dx > dy * dy
        ? [
            [dx, 0],
            [0, dy],
          ]
        : [
            [0, dy],
            [dx, 0],
          ]) {
        // prettier-ignore
        const e = gelaende.bewege(p, x, y, o);
        if ((x || y) && !zu(p.id, e.x, e.y)) return { ...e, an };
      }
      return { x: p.x, y: p.y, z: p.z, an };
    },
  };
}
const FUEHLT = 0.7; // Ellen: so nah an der Grenze gilt man als angehalten
/**
 * Regel für den Kern, zusammen mit mitZugang(): Wer auf eine verbotene Stufe zugeht, wird angehalten; ein Weg, den er sich
 * gesucht hat, endet dort. Gemeldet wird »angehalten« { regel }, solange er es weiter versucht, höchstens alle 4 Sekunden.
 */
export function zugangsregel(menschen, kammern = 'mischna', stufeBei = zugangsstufe) {
  return (k) => {
    const z = k.zustand,
      merk = (z.zugang ??= {});
    for (const id of Object.keys(menschen).sort()) {
      const f = z.figuren[id],
        a = f?.auftrag;
      if (!a) continue;
      const m = (merk[id] ??= { regel: null, gemeldet: -1e6 }),
        [vx, vy] = a.art === 'gehe' ? [a.vx, a.vy] : a.weg?.length ? [a.weg[0][0] - f.x, a.weg[0][1] - f.y] : [0, 0],
        l = Math.sqrt(vx * vx + vy * vy);
      if (l < 0.1 || haelt(menschen[id], stufeBei(f.x, f.y, kammern))) continue;
      // Auf einem gesuchten Weg zählt nur, was vor dem nächsten Wegpunkt liegt: An der Grenze entlang darf man gehen.
      const vor = a.art === 'gehe' ? FUEHLT : Math.min(FUEHLT, l),
        r = haelt(menschen[id], stufeBei(f.x + (vx / l) * vor, f.y + (vy / l) * vor, kammern));
      if (!r) continue;
      if (a.art !== 'gehe') k.jetzt({ art: 'halt', wer: id });
      if (z.nr - m.gemeldet < 80) continue;
      m.gemeldet = z.nr;
      m.regel = r.id;
      k.melde('angehalten', id, { regel: r.id });
    }
  };
}
