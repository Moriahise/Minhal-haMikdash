// Jom Kippur in wirklicher Zeit (Joma 1–7; Rambam, Awodat Jom HaKippurim 1–4). Den Dienst dieses Tages tut der Kohen Gadol
// selbst: Er schächtet, empfängt, sprengt und räuchert bei jedem der fünfzehn Tiere.
//
// Belegt:
// - Fünfzehn Tiere: die beiden Lämmer des Tamid, Stier, Widder, sieben Lämmer und ein Bock des Mussaf, sein eigener Stier und
//   sein Widder und der Bock für den Ewigen; dazu als sechzehntes der Bock, der fortgeschickt wird (Rambam 1:1).
// - Reihenfolge (4:1–2): Tamid, Ketoret, Lampen, Glieder, Chawitin, Wein; der Stier und die sieben Lämmer des Mussaf; weiße
//   Gewänder: der Dienst des Tages; die Lesung; goldene: der Bock des Mussaf, sein Widder, der des Volkes, die Fettteile, das
//   Tamid des Nachmittags; weiße: Kaf und Pfanne; goldene: Ketoret und Lampen.
// - Er schächtet das meiste, ein anderer vollendet; er empfängt das Blut und sprengt es (Joma 3:4).
// - Am Feuer reicht man ihm die Glieder, und er wirft sie hinein; zum Wein schwenkt der Segan das Tuch (Tamid 7:3).
// - Sein Stier steht mit dem Kopf nach Süden, er im Osten, mit dem Gesicht nach Westen (Joma 3:8). Die Böcke stehen vor dem Los mit dem
//   Gesicht nach Westen, einer zu seiner Rechten, einer zu seiner Linken; rechts der Segan, links das Haupt des Beit Aw (4:1; Rambam 3:2–3).
// - Einer rührt das Blut auf dem vierten Absatz vor dem Heichal (Joma 4:3). Beim Ketoret im Innersten verlässt das Volk nur
//   den Heichal, nicht den Platz zwischen Ulam und Altar (44a; Rambam 4:2).
// - Er geht heute in der Mitte der Rampe hinauf und hinab, und auf dem Altar brennt eine Maaracha mehr (Joma 4:5–6; Rambam 2:5).
// - Er nimmt die Fettteile von Stier und Bock heraus in ein Gefäß; ihr Fleisch, ineinander geflochten, tragen andere hinaus und verbrennen es
//   im Beit HaDeschen, während er liest (Joma 6:7; 7:2; Rambam 3:7–8).
// ANNAHME: Ringe, Haken, Wege, Abstände und Tempo; dass andere enthäuten, zerlegen und die Glieder bis zu ihm tragen; dass das Tier
// seines Stiers am Nordwesten des Altars steht, wo der Boden vor den Stufen eben ist; ein Krug Wein je Tier; der Weg der Träger.
// Hinter der Parochet wird nichts gezeigt.
import { WEINORT, amRing, blickZu } from './blutdienst.js';
import { weinguss } from './blutlehre.js';
import { ALTAR, HOEHE } from './masse.js';
import {
  INNENHORN,
  STAENDER,
  altarflaeche,
  innenhornspur,
  parochetflug,
  parochetspur,
  restImWesten,
  vorInnenhorn,
  zeichneStaender,
} from './innenblut.js';
import { GUSS, amRingLiegend, behalte, blutgang } from './ringdienst.js';
import { hoernergang, hornboden } from './jachid.js';
import { AUF_DER_RAMPE, REICHT, festplan, zeigeFest } from './mussaf.js';
import { BODEN, zeichneTuch } from './mikwen.js';
import { WACHT } from './wacht.js';
import { TEMPO, hoehe, planen, stelle } from './handlung.js';
import {
  GERAETE,
  HEIM,
  HERUM,
  HINAB,
  KAMMER,
  KORBANTOR,
  M,
  MAJIM,
  MOKED,
  NORD,
  OST,
  SCHUSCHAN,
  SUED,
  T,
  VOR_GERAETE,
  VOR_KAMMER,
  VOR_MOKED,
  WEST,
  floor,
  m,
  male,
  max,
  min,
  reihe,
  verneige,
  zeige,
  zeigeTier,
} from './szene.js';

/** Nummern: 3900 der Kohen Gadol, 3901–3984 die um ihn; die drei Gruppen der Tiere; 13900 die Träger zum Beit HaDeschen */
export const GADOL = 3900,
  GRUPPEN = { morgen: 14000, mussaf: 15000, danach: 16000, abend: 17000 },
  HINAUS = 13900;
const BRUECKE = [131.6, M],
  VOR_ULAM = [111, M],
  AN_STAENDER = STAENDER.map(([x, y]) => [x + 1.35, y]),
  VOR_PAROCHET = [51.6, M],
  WESTEN = [ALTAR.x0 - 2.6, 78], // vor dem westlichen Jesod
  BLUT = ['misrak', 'blut'],
  PAROCHET = [51.4, 75.6], // Die äußere Parochet ist von Süden her offen (Joma 5:1); dahinter bleibt alles verhüllt.
  HAUS = [84, M],
  ZUM_HAUS = [BRUECKE, VOR_ULAM, HAUS],
  AUS_HAUS = [HAUS, VOR_ULAM, BRUECKE],
  HINEIN = [[80.6, 70.8], [60, 71], PAROCHET], // prettier-ignore
  HERAUS = [[60, 71], [80.6, 70.8]], // prettier-ignore
  ZEHNT = [55, 67.5],
  // Die Mitte der Rampe
  MITTE = [[131.6, 98], [133, 123], [149, 125], [149, 92]], // prettier-ignore
  MITTE_AB = MITTE.toReversed(),
  AM_FEUER = [151.6, 75],
  ABSATZ = [122, 80], // der vierte Absatz vor dem Heichal, südlich der Mitte
  RUEHRER = [120.4, 80.6],
  STIERRING = [134.2, 57.4], // hier liegt kein Ring; die Plätze um das Tier sind dieselben
  BOCKRING = [160.5, 43.5],
  LOS = [160.6, 48.5], // zwischen den beiden Böcken
  BOCK_H = [161.6, 45.9],
  BOCK_A = [161.6, 51.1],
  VIERTE = [137.4, 70.6], // die Maaracha, die an diesem Tag dazukommt
  UM_DEN_STIER = [[129.4, 62], [129.4, 48]]; // prettier-ignore

/** Welches Tier an welchem Ring und Haken, in der Reihenfolge des Dienstes */
const TIERE = {
  morgen: [{ ring: [137.5, 37.5], haken: 0 }],
  mussaf: [
    { ring: [137.5, 43.5], haken: null },
    ...[0, 1, 2, 3, 0, 1, 2].map((r, i) => ({ ring: [142.1 + r * 4.6, 37.5], haken: i })),
  ],
  danach: [
    { ring: [146.7, 37.5], haken: 7, hoerner: true },
    { ring: [151.3, 37.5], haken: 6 },
    { ring: [142.1, 37.5], haken: 5 },
  ],
  abend: [{ ring: [160.5, 37.5], haken: 2 }],
};
/** Fällt der Tag auf Schabbat, kommen die zwei Lämmer des Schabbat zuerst, und auch sie bringt nur er (Rambam 1:2; Sewachim 10:1). */
const SCHABBAT = [
  { ring: [160.5, 37.5], haken: 7 },
  { ring: [155.9, 37.5], haken: 6 },
];
export const tiereAm = (schabbat) => (schabbat ? { ...TIERE, mussaf: [...SCHABBAT, ...TIERE.mussaf] } : TIERE);
const HAKEN = (i) => ({ x: 130.5 + i * 5.2 + 1.3, y: 10, z: HOEHE.kohanim + 3.7, tisch: [129 + i * 5.2, 23] });

/** Er schächtet, nimmt das Becken und empfängt; k unterscheidet die Tiere. Danach steht er mit dem vollen Becken da. */
function schaechtet(k, ring, weg) {
  const { schochet, empfaengt, hals } = amRing(ring),
    [rx] = ring;
  return [
    { w: [...weg, [rx + 2.1, hals[1] + 1.9], schochet.slice(0, 2)], v: 3, prop: 'messer' },
    { h: 1.5, min: 0.3, d: WEST },
    { h: 3.4, min: 3.4, d: WEST, clip: 'Slaughter', einmal: 3.4, n: 'da' + k },
    { w: [[rx + 0.6, hals[1] + 1.9], [rx - 1.3, hals[1] + 1.8], empfaengt.slice(0, 2)], v: 2.6, prop: 'misrak' }, // prettier-ignore
    { h: 3, min: 3, d: OST, clip: 'Receive' },
    { h: 4, min: 4, d: OST, clip: 'Receive', prop: BLUT },
    { h: 1.2, min: 0.2, d: OST },
  ];
}
const NAMEN = new Set(['traegt', 'nordost', 'suedwest', 'rest', 'suedost', 'nordwest']);
/** Ein Tier, dessen Blut an den äußeren Altar kommt: schächten, empfangen, sprengen oder streichen, den Rest gießen */
function amAltar(k, { ring, hoerner }) {
  return [
    ...schaechtet(k, ring, [[131.2, 94], [131.2, 58], [ring[0] + 2.3, 48]]), // prettier-ignore
    ...blutgang(...ring, 0, 0, hoerner ? hoernergang() : null)
      .slice(5)
      .map((s) => (NAMEN.has(s.n) ? { ...s, n: s.n + k } : s)),
  ];
}
const zeiten = (Z, k) => Object.fromEntries([...NAMEN].filter((n) => Z[n + k] !== undefined).map((n) => [n, Z[n + k]]));

/**
 * Der ganze Tag. A = Beginn der vierzehn Dienste (kippurtag.js) mit der Nacht als erstem; knapp = in der Stufe Ruhig, dort sind die
 * Pausen kurz. Jeder Abschnitt beginnt zu seiner Zeit, spätestens aber, wenn der vorige fertig ist.
 */
export function kippurplan(A, mischna, knapp = false, schabbat = false) {
  return behalte(['kippur', A.join(), mischna, knapp, schabbat].join(), () => {
    const TIERE = tiereAm(schabbat),
      teile = [],
      Z = {},
      eng = knapp ? 0 : 1;
    let t = A[0],
      ort = GERAETE,
      prop,
      d;
    /** Der nächste Abschnitt; was er in der Hand hat und wohin er schaut, bleibt vom vorigen. */
    const tu = (...schritte) => {
      const s = schritte.flat().map((s) => (!knapp ? s : s.h ? { ...s, h: s.min ?? s.h * 0.35 } : s.w ? { ...s, v: (s.v ?? TEMPO) * 1.25 } : s)); // prettier-ignore
      if (!('prop' in s[0])) s[0] = { ...s[0], prop };
      if (!s[0].w && s[0].d === undefined) s[0].d = d;
      const p = planen(ort, s, t);
      teile.push(p);
      Object.assign(Z, p.zeit);
      t = p.ende;
      ort = p.linie.at(-1);
      for (const x of s) {
        if ('prop' in x) prop = x.prop;
        if (x.d !== undefined) d = x.d;
      }
      return p;
    };
    const bis = (zeit, blick) => zeit > t && tu({ b: zeit, d: blick ?? d });
    const dienst = (i) => {
      bis(A[i]);
      Z['dienst' + i] = t;
    };
    const parwa = mischna ? [[169.8, 6], [168.4, -10.6]] : [[169.8, 129], [168.4, 145.6]], // prettier-ignore
      vomParwa = mischna ? [[128, 6.4], [126.4, 16], [126.4, 27.6], [130.8, 31]] : [[133, 124], [131.6, 112]], // prettier-ignore
      zumParwa = [...[...vomParwa].reverse(), parwa[0]];
    // In der Lischkat HaMadichin, vor der Mesiba auf das Dach der Parwa (Middot 5:3); dort zwei Kidduschin aus dem goldenen Krug
    const bad = (n) =>
      tu(
        { w: parwa, v: 3, prop: undefined },
        { h: 50, min: 26, fern: true, n: 'bad' + n },
        { h: 0.1, fern: true, n: 'an' + n },
        { w: [parwa[0]], v: 2.4 },
      );
    const bekennt = (n) =>
      tu({ h: 5, min: 2, d: WEST }, { h: 45, min: 34, d: WEST, clip: 'Work', n }, { h: 2, min: 1, d: WEST });
    const drinnen = (n) => [
      { w: HINEIN, v: 1.8 },
      { h: 45, min: 20, fern: true, n },
    ];
    // Vom Süden her in den Norden; solange sein Stier da ist, geht er über die untersten Stufen um ihn herum.
    /** Alle Tiere einer Gruppe, dann das Feuer: Er steigt hinauf, und man reicht ihm Glieder, Fettteile, Mehl und Chawitin. */
    const gruppen = {};
    const blut = (name) => TIERE[name].forEach((g, i) => tu(amAltar(name + i, g)));
    const feuer = (name, tiere, mehr) => {
      tu({ w: [...MITTE, [151.4, 84], AM_FEUER], v: 2.6, prop: undefined }, { h: 0.1, d: OST });
      const P = festplan(
        TIERE[name].length && Z['da' + name + 0] - 62,
        tiere,
        eng,
        AUF_DER_RAMPE,
        GRUPPEN[name],
        false,
        {
          tiere: TIERE[name].map(({ ring, haken }, i) => ({
            da: Z['da' + name + i],
            ring,
            haken: haken === null ? null : HAKEN(haken),
            zeit: zeiten(Z, name + i),
          })),
          oben: t + 1,
          ...mehr,
        },
      );
      gruppen[name] = P;
      bis(P.fluss[0].t - 0.4, OST);
      tu({ h: P.frei - t, min: P.frei - t, d: OST, n: 'wirft_' + name });
    };
    /** Der Wein in die Ecke im Südwesten, ein Krug je Tier; der erste zum Zeichen des Segan */
    const krug = [];
    const wein = (name, zahl) => {
      tu({ w: [[150.6, 84], [147, 89.4], [142.4, 89.6], [139, 89], WEINORT.stand], v: 2.8 }); // prettier-ignore
      const dw = blickZu(WEINORT.stand, WEINORT);
      tu({ h: 4, min: 2, d: OST });
      Z['lied_' + name] = t + 1;
      for (let i = 0; i < zahl; i++) {
        krug.push({ t: t + 0.8, name, i });
        tu(
          { h: 1, min: 1, d: OST, clip: 'Work' },
          { h: 6, min: 5, d: dw, ...GUSS, prop: 'wein', n: 'wein_' + name + i },
          { h: 0.8, min: 0.8, d: dw, prop: undefined },
        );
      }
    };
    // Er nimmt den Weg in der Mitte der Rampe hinab.
    const hinab = (...weiter) => tu({ w: [[139, 89], [142.4, 89.6], ...MITTE_AB.slice(0, 3), ...weiter], v: 2.8 }); // prettier-ignore
    /** Kohlen vom Altar holen; wo = von welcher Maaracha; danach steht er mit der Pfanne unten */
    const kohlen = (n, wo) =>
      tu(
        { w: [...MITTE, ...wo], prop: 'machta', v: 2.8 },
        { h: 10, min: 5, d: WEST, clip: 'Stoke', n },
        { w: [...wo.slice(0, -1).reverse(), ...MITTE_AB, [131.6, M + 6]], v: 2.6 },
      );
    const ZWEITE = [[148.2, 88], [145, 87]]; // prettier-ignore
    /** Ketoret auf dem goldenen Altar und die Lampen */
    const imHeichal = (k) =>
      tu(
        { w: [...ZUM_HAUS, [81.4, 67.3]], prop: ['machta', 'kaf'], v: 2.8 },
        { h: 3, min: 2, d: WEST, clip: 'Work', prop: 'kaf' },
        { h: 30, min: 8, d: WEST, clip: 'Work', n: 'ketoret' + k, prop: undefined },
        { h: 5, min: 3, d: WEST, clip: 'Prostrate' },
        { w: [[80, 74.6]], v: 2 },
        { h: 20, min: 7, d: WEST - 0.4, clip: 'Work', n: 'lampen' + k },
        { w: AUS_HAUS, v: 2.8 },
      );

    // 0 · Nacht: Er lernt mit den Ältesten und steht auf dem Pflaster (Joma 1:6–7)
    Z.dienst0 = t;
    tu({ w: [VOR_GERAETE, [112, 122]] }, { h: 0.1, d: OST });
    // 1 · erste Tewila über dem Wassertor (Joma 3:3; 19a), goldene Gewänder; das Tamid (3:4–5; Rambam 4:1)
    dienst(1);
    tu(
      { w: [[122, 131], MAJIM], v: 3, prop: undefined },
      { h: 50, min: 26, fern: true, n: 'bad1' },
      { h: 0.1, fern: true, n: 'an1' },
      { w: [[122, 130], [131.6, 118], [131.4, 96]], v: 3 }, // prettier-ignore
    );
    blut('morgen');
    kohlen('kohlen1', ZWEITE);
    imHeichal(1);
    feuer('morgen', { keves: 1 }, { zuletzt: [{ prop: 'chawitin' }] });
    wein('morgen', 1);
    hinab([131.6, 98]);
    // 2 · Stier und sieben Lämmer des Mussaf
    dienst(2);
    blut('mussaf');
    feuer('mussaf', { ...(schabbat && { schabbat: 2 }), par: 1, keves: 7 });
    wein('mussaf', TIERE.mussaf.length);
    hinab(...(mischna ? [[131.6, 56.4], ...zumParwa] : [parwa[0]]));
    // 3 · zweite Tewila, weiße Gewänder; erstes Bekenntnis über dem Stier (Joma 3:6–8)
    dienst(3);
    bad(2);
    const beimStier = [STIERRING[0] + 1.1, STIERRING[1] + 0.3];
    tu({ w: [...vomParwa, ...(mischna ? [[136.6, 46]] : [[131.6, 62], [129.4, 60], [129.4, 49], [136.6, 48]]), [136.4, 55], beimStier], v: 2.8 }); // prettier-ignore
    bekennt('widui1');
    // 4 · Los über die zwei Böcke im Osten, nördlich des Altars (3:9; 4:1–2)
    dienst(4);
    tu(
      { w: [[137, 53], [152, 56.6], [158.4, 53.6], [159.4, 48.5], LOS], v: 2.6 }, // prettier-ignore
      { h: 6, min: 3, d: WEST },
      { h: 5, min: 4, d: WEST, clip: 'Work', n: 'goral' },
      { h: 6, min: 4, d: WEST, clip: 'Wave', n: 'hebt' }, // »Mein Herr Kohen Gadol, hebe deine Rechte!«
      { w: [[160.4, 49.4]], v: 1.4 },
      { h: 8, min: 5, d: 0.5, clip: 'Work', n: 'zunge' },
      { w: [[160.4, 47.6]], v: 1.4 },
      { h: 6, min: 3, d: Math.PI - 0.5, clip: 'Work', n: 'halsband' },
      { w: [LOS], v: 1.6 },
    );
    // 5 · zweites Bekenntnis über dem Stier, Schechita, Empfang (4:2–3)
    dienst(5);
    tu({ w: [[159.2, 49], [152, 56.6], [137, 53], [136.4, 55], beimStier], v: 2.6 }); // prettier-ignore
    bekennt('widui2');
    tu(schaechtet('stier', STIERRING, []));
    tu(
      { w: [[131.4, 60.4], [131, 66], ABSATZ], v: 2.6 }, // prettier-ignore
      { h: 3, min: 2, d: WEST, clip: 'Work', prop: undefined, n: 'ruehrer' },
    );
    // 6 · Kohlen vom Altar, zwei Hände voll Ketoret, das Innerste, ein kurzes Gebet (4:3–5:1)
    dienst(6);
    kohlen('kohlen', [[148.2, 88], [144.6, 83.4], [142.4, 78], [142, 72]]); // prettier-ignore
    tu(
      { w: [ABSATZ], v: 2.6 },
      { h: 3, min: 2, d: WEST, clip: 'Work', prop: undefined, n: 'stelltAb' },
      { h: 8, min: 5, d: WEST, clip: 'Work', n: 'handvoll' },
      { w: [VOR_ULAM, HAUS], prop: ['machta', 'kaf'], v: 2.4 },
      drinnen('innen1'),
      { w: HERAUS, v: 1.8, prop: undefined },
      { h: 9, min: 6, d: WEST, clip: 'Pray', n: 'gebet' },
      { w: [HAUS, VOR_ULAM, ABSATZ], v: 2.8 },
    );
    // 7 · Blut des Stiers, einmal nach oben und siebenmal nach unten (5:3)
    dienst(7);
    tu(
      { h: 3, min: 2, d: WEST, clip: 'Work', n: 'nimmt' },
      { w: [VOR_ULAM, HAUS], prop: BLUT, v: 2.6 },
      drinnen('innen2'),
      { w: [AN_STAENDER[0]], v: 1.8 },
      { h: 3, min: 2, d: WEST, clip: 'Work', prop: undefined, n: 'staender1' },
      { w: [[80.6, 70.8], ...AUS_HAUS, ...UM_DEN_STIER], v: 2.8 },
    );
    // 8 · der Bock für den Ewigen (5:4)
    dienst(8);
    tu(schaechtet('bock', BOCKRING, [[152, 50.4]])); // prettier-ignore
    tu(
      { w: [[152, 50.4], ...UM_DEN_STIER.toReversed(), ...ZUM_HAUS], v: 2.8 },
      drinnen('innen3'),
      { w: [AN_STAENDER[1]], v: 1.8 },
      { h: 3, min: 2, d: WEST, clip: 'Work', prop: undefined, n: 'staender2' },
    );
    // 9 · gegen die Parochet von außen, dem Aron gegenüber: vom Blut des Stiers, dann vom Blut des Bocks (5:4)
    dienst(9);
    tu(
      { w: [ZEHNT, AN_STAENDER[0]], v: 1.8 },
      { h: 2, d: WEST, clip: 'Work', n: 'hebt1' },
      { w: [VOR_PAROCHET], v: 1.4, prop: 'misrak_links' },
      { h: 21, min: 14, d: WEST, clip: 'Sprengen', einmal: 2.4, mal: 8, n: 'parochet1' },
      { w: [AN_STAENDER[0]], v: 1.4 },
      { h: 2, d: WEST, clip: 'Work', prop: undefined, n: 'stellt1' },
      { w: [ZEHNT, AN_STAENDER[1]], v: 1.8 },
      { h: 2, d: WEST, clip: 'Work', n: 'hebt2' },
      { w: [VOR_PAROCHET], v: 1.4, prop: 'misrak_links' },
      { h: 21, min: 14, d: WEST, clip: 'Sprengen', einmal: 2.4, mal: 8, n: 'parochet2' },
      // Er gießt das Blut des Stiers in das des Bocks und das volle Gefäß zurück in das leere (5:4).
      { w: [AN_STAENDER[0]], v: 1.4 },
      { h: 8, min: 5, d: WEST, clip: 'Work', prop: undefined, n: 'mischt' },
      // Der goldene Altar: Nordost, Nordwest, Südwest, Südost (5:5), dann siebenmal auf ihn selbst (5:6)
      { w: [[55, 70.4], [74, 71], [80.6, 70.8], [80.6, 66], vorInnenhorn(0)], v: 2, prop: 'misrak_links' }, // prettier-ignore
      [0, 1, 2, 3].flatMap((i) => {
        const p = vorInnenhorn(i);
        return [
          ...(i ? [{ w: [p], v: 1.4 }] : []),
          { h: 6, min: 4.5, d: Math.atan2(INNENHORN.x - p[0], INNENHORN.y - p[1]), clip: 'HornInnen', einmal: 5, n: 'horn' + (i + 1) }, // prettier-ignore
        ];
      }),
      { h: 4, min: 3, d: WEST - 0.8, clip: 'Work', n: 'raeumt' }, // Kohlen und Asche zur Seite, bis das Gold frei liegt
      { h: 18, min: 12, d: WEST - 0.8, clip: 'Sprengen', einmal: 2.4, mal: 7, n: 'tahara' },
      { w: [[80.6, 70.8], ...AUS_HAUS, [131.4, 73], WESTEN], v: 2.6, prop: BLUT },
      { h: 6, min: 5, d: OST, clip: 'Pour', einmal: 5, prop: 'misrak', n: 'restinnen' }, // der Rest an den westlichen Jesod (5:6)
      { h: 1, d: OST, prop: undefined },
    );
    // 10 · Bekenntnis über dem Bock, der fortgeschickt wird (6:2)
    dienst(10);
    tu({ w: [...UM_DEN_STIER, [152, 55.6], [159.2, 54.6], [BOCK_A[0] + 1.2, 53]], v: 2.8 }); // prettier-ignore
    bekennt('widui3');
    tu({ h: 4, min: 3, d: WEST, n: 'uebergibt' }, { h: 8, min: 4, d: OST });
    // danach die Fettteile seines Stiers und des Bocks in ein Gefäß (6:7)
    const ziegen = amRing(BOCKRING);
    tu(
      { w: [[165, 50], [BOCKRING[0] + 2.4, 45.6], ziegen.schochet.slice(0, 2)], v: 2.6 }, // prettier-ignore
      { h: 16, min: 9, d: WEST, clip: 'Work', n: 'reisstBock' },
      { w: [[163, 46], [152, 55], [137, 53], [136.4, 55], beimStier], v: 2.8 }, // prettier-ignore
      { h: 24, min: 12, d: WEST, clip: 'Work', n: 'reisstStier' },
      { w: [[136.4, 55], [152, 56.4], [168.4, 58], [169.2, 66]], v: 2.6 }, // prettier-ignore
      { h: 0.5, d: OST },
    );
    // 11 · Lesung in der Esrat Naschim (7:1), sobald der Bock die Wüste erreicht hat (6:8)
    dienst(11);
    // »Man sagte ihm: Der Bock hat die Wüste erreicht« (6:8); bis dahin sind es drei Mil. Eher beginnt er nicht zu lesen (Rambam 3:8).
    const lang = knapp ? 80 : 1500,
      erreicht = A[10] > A[9] ? Z.uebergibt + 0.87 * (knapp ? 360 : 3600) : -Infinity;
    tu(
      { w: [[169.4, 71], [189, M], [206, M], [226, M]], v: 2.8 }, // prettier-ignore
      { b: erreicht, d: WEST },
      { h: 14, min: 12, d: WEST, n: 'rolle' },
      { h: lang, min: lang, d: OST, prop: 'rolle', n: 'liest' },
      { h: lang * 0.35, min: lang * 0.35, d: OST, clip: 'Pray', prop: 'rolle', n: 'segnet' },
      { h: 3, min: 2, d: OST, prop: undefined, n: 'gelesen' },
      { w: [[206, M], [189, M], [179, M], [169.4, 64], ...(mischna ? [[169.8, 31], [170, 12]] : []), parwa[0]], v: 2.9 }, // prettier-ignore
    );
    // 12 · dritte Tewila, golden: der Bock des Mussaf, sein Widder und der des Volkes, die Fettteile, das Tamid (7:3; Rambam 4:2)
    dienst(12);
    bad(3);
    tu({ w: [...vomParwa, [131.6, 56]], v: 2.8 });
    blut('danach');
    feuer('danach', { seir: 1, ayil: 2 }, { dazu: [{ prop: 'basach' }, { prop: 'basach' }] });
    wein('danach', 2);
    hinab([131.6, 98]);
    blut('abend');
    feuer('abend', { keves: 1 }, { zuletzt: [{ prop: 'chawitin' }] });
    wein('abend', 1);
    hinab(...(mischna ? [[131.6, 56.4], ...zumParwa] : [parwa[0]]));
    // 13 · vierte Tewila, weiß: Kaf und Pfanne heraus (7:4)
    dienst(13);
    bad(4);
    tu(
      { w: [...vomParwa, ...(mischna ? [[131.6, 56.8]] : []), ...ZUM_HAUS], v: 2.8 },
      drinnen('innen4'),
      { w: [...HERAUS, ...AUS_HAUS], prop: ['machta', 'kaf'], v: 2.4 },
      { w: [[131.6, 104], [133, 118], [137.4, 116.6]], v: 2.6 }, // prettier-ignore
      { h: 3, min: 2, d: NORD, clip: 'Work', prop: undefined, n: 'abgelegt' },
      { w: [[133, 121], [131.6, 112], ...(mischna ? [[131.6, 56.8], ...zumParwa] : [[133, 124], parwa[0]])], v: 2.8 }, // prettier-ignore
    );
    // 14 · fünfte Tewila, golden: Ketoret des Nachmittags und die Lampen (7:4)
    dienst(14);
    bad(5);
    tu({ w: [...vomParwa, ...(mischna ? [[131.6, 56.8]] : []), [131.6, 97]], v: 2.8 }); // prettier-ignore
    kohlen('kohlen2', ZWEITE);
    imHeichal(2);
    tu(
      { w: [[131.6, 104], [118, 127], VOR_GERAETE, GERAETE], v: 2.6 },
      // eigene Kleider; »und man begleitet ihn bis zu seinem Haus« (7:4)
      { h: 25, min: 15, fern: true, n: 'eigene' },
      { w: [VOR_GERAETE, [124, 128.5], [160, 128.5], [169.2, 124], [169.2, 72], [184, M], [206, M], [329, M], [366, M], [366, 340], ...HERUM.slice(5)], v: 2.6, n: 'heim' }, // prettier-ignore
    );
    Z.ende = t;
    return { teile, Z, A, gruppen, krug, mischna };
  });
}

/** Tuch aus Byssus zwischen ihm und dem Volk (Joma 3:4, 3:6): zwei Kohanim ziehen es zu und wieder auf. */
function byssus(ort, kammern, ab, bis) {
  if (!WACHT.mikwe) zeichneTuch(m, ort, kammern, min(1, (T - ab) / 4, (bis - T) / 4));
}
/** Alles, was vom Blut im Haus zu sehen ist; bis = so lange bleibt es */
function innen(P, bis) {
  const { Z, teile } = P;
  if (T < Z.nimmt || T > bis) return;
  const [auf1, auf2] = [Z.staender1 + 1.4, Z.staender2 + 1.4],
    voll = [(T > auf1 && T < Z.hebt1 + 1) || (T > Z.stellt1 + 1 && T < Z.mischt + 5), T > auf2 && T < Z.hebt2 + 1];
  for (const i of [0, 1]) zeichneStaender(m, i, voll[i]);
  const gang = teile.find((p) => p.zeit.tahara);
  /** Wie viele Bewegungen des Schritts n schon ihr Ziel erreicht haben, und wie weit die laufende ist */
  const zaehle = (n, mal) => {
    const s = gang.teile.find((g) => g.s.n === n),
      u = ((T - s.t0) / s.dauer) * mal,
      k = floor(u);
    return u < 0
      ? [0, 0]
      : [min(mal, k + (u - k > 0.72 ? 1 : 0)), k < mal ? (u - k - 0.58) / 0.14 : 0, min(mal - 1, k)];
  };
  for (const [n, seite] of [
    ['parochet1', 1],
    ['parochet2', -1],
  ]) {
    const [zahl, u, k] = zaehle(n, 8);
    parochetspur(m, seite, zahl, (T - Z[n] - 60) / 200);
    parochetflug(m, [VOR_PAROCHET[0] - 1.1, VOR_PAROCHET[1] - 0.2, HOEHE.heichal + 2.7], seite, k, u);
  }
  for (const i of [0, 1, 2, 3]) innenhornspur(m, i, (T - Z['horn' + (i + 1)] - 2.4) / 1.3);
  altarflaeche(m, (T - Z.raeumt - 0.5) / 2, zaehle('tahara', 7)[0]);
  if (T > Z.restinnen) restImWesten(m, WESTEN, T - Z.restinnen);
}
/** Die Maaracha, die heute dazukommt (Joma 4:6) */
function vierteMaaracha() {
  const top = ALTAR.z + ALTAR.maaracha,
    [x, y] = VIERTE;
  for (let k = 0; k < 4; k++)
    for (let i = 0; i < 4; i++) {
      const s = 0.3 + i * 0.8,
        z = top + 0.25 + k * 0.42;
      m.beam(k % 2 ? [x, z, y + s] : [x + s, z, y], k % 2 ? [x + 3, z, y + s] : [x + s, z, y + 3], 0.2, '#6b4a30', 6);
    }
  m.fuege('flammen', { x: x + 1.5, y: y + 1.5, z: top + 1.6, breite: 2.4, hoehe: 2.6, licht: 0 });
}
/** Die Kalpi aus Holz, gerade so weit, dass beide Hände hineingehen (Joma 39a; Rambam 3:1), auf einem niedrigen Fuß */
function kalpi() {
  const [x, y, z] = [158.3, 48.1, HOEHE.kohanim];
  m.box(x + 0.15, y + 0.15, z, 0.5, 0.6, 1.25, '#6b4a30', 5);
  m.box(x, y, z + 1.25, 0.8, 0.9, 0.6, '#8a6038', 5);
  m.box(x + 0.12, y + 0.12, z + 1.85, 0.56, 0.66, 0.01, '#2b1c12', 0);
}
/** Sein Stier und der Bock für den Ewigen: stehen, liegen, zerlegt, geflochten hinausgetragen */
function verbrannte(P) {
  const { Z } = P,
    halten = (id, ring, da, bis, ab, weg) =>
      [0, 1].forEach((i) => {
        const [x, y, blick] = amRing(ring).haelt[i * 2];
        zeige(id + i, ab + i * 1.6, bis + 60, MOKED, [
          { w: [...weg.map(([a, b]) => [a - 1.4 + i * 2.8, b - 1]), [ring[0] - 3 + i * 2, ring[1] - 5]], v: 2.35 },
          { b: da - 6, d: SUED },
          { w: [[x, y]], v: 1.8 },
          { b: da + 14, d: blick, clip: 'Hold' },
          { w: [[ring[0] - 3 + i * 2, ring[1] - 5], [126.4, 27.6], [126.4, 16], ...HEIMNORD] },
        ]); // prettier-ignore
      });
  for (const [art, id, ring, ab, da, bis, gross, helfer, weg] of [
    ['cattle', 924, STIERRING, Z.widui1 - 80, Z.dastier, Z.reisstStier + 12, 1.35, 3924, [...ZUG_N, [126.6, 27.6], [131, 34], [132.6, 46]]], // prettier-ignore
    ['goat', 936, BOCKRING, Z.goral - 110, Z.dabock, Z.reisstBock + 8, 1.05, 3936, [...ZUG_N, [126.5, 27.6], [166, 27.6], [167.4, 40]]], // prettier-ignore
  ]) {
    const steht = art === 'goat' ? BOCK_H : [ring[0] - 0.4, ring[1] - 1.4],
      { lamm } = amRing(ring);
    const tier = zeigeTier(art, id, ab, da - 5, MOKED, [
      { w: [...weg, steht], v: 2.3 },
      { b: art === 'goat' ? Z.zunge + 4 : da - 7, d: art === 'goat' ? WEST : SUED },
      ...(art === 'goat' ? [{ w: [[163.4, 44], [ring[0] + 0.3, ring[1] - 1.7]], v: 1.4 }, { b: da - 7, d: SUED }] : []), // prettier-ignore
      { w: [[ring[0], lamm.y]], v: 0.9 },
      { b: da - 5, d: SUED },
    ]);
    // »Und dem, der geschlachtet wird, wo man ihn schlachtet«: am Hals, damit man sie nicht verwechselt (Joma 41b)
    if (art === 'goat' && T > Z.halsband + 3) roteWolle(tier, [[0.7, 1.37, 0.26, 0.06]]);
    amRingLiegend(art, id, ring, da, bis, gross);
    halten(helfer, ring, da, da + 16, ab - 1.6, weg);
    // Einer vollendet die Schechita (Joma 3:4).
    const { schochet } = amRing(ring);
    zeige(helfer + 2, da - 60, da + 60, KAMMER, [
      { w: [VOR_KAMMER, [169, 124], [169, 54], [ring[0] + 6, ring[1] - 5], [ring[0] + 3, ring[1] - 1]] },
      { b: da + 3.6, d: WEST, prop: 'messer' },
      { w: [schochet.slice(0, 2)], v: 2 },
      { h: 3, min: 3, d: WEST, clip: 'Slaughter', einmal: 3, ab: 2 },
      { w: [[ring[0] + 3, ring[1] - 1], [ring[0] + 6, ring[1] - 5], [169, 54], [169, 124], VOR_KAMMER, KAMMER] },
    ]);
  }
  // Einer hält das Gefäß für die Fettteile (Joma 6:7).
  zeige(HINAUS + 9, Z.reisstBock - 60, Infinity, KAMMER, [
    { w: [VOR_KAMMER, [169, 124], [169, 50], [160.2, 46.3]], prop: 'gefaess' },
    { b: Z.reisstBock + 16 * 0.6, d: OST },
    { w: [[152, 55], [138.6, 54], [136.2, 56.3]] }, // prettier-ignore
    { b: Z.reisstStier + 12, d: WEST, n: 'beimStier' },
    { w: [[152, 56.4], [168.4, 58], [169, 124], VOR_KAMMER, KAMMER], prop: 'basach' }, // prettier-ignore
  ]);
  // »Er flicht sie ineinander«: je zwei tragen an einer Stange, vier Paare für den Stier, eines für den Bock.
  const paare = [
    ...[0, 1, 2, 3].map((k) => [STIERRING, Z.reisstStier + 13 + k * 9, '#7a4a2c']),
    [BOCKRING, Z.reisstBock + 10, '#5a4636'],
  ];
  paare.forEach(([ring, ab, haut], k) => {
    const vorn = [ring[0] - 3, ring[1] - 2.8],
      weg = [
        [131, 40],
        [126.4, 27.6],
        [118, 8],
        [80, 6],
        KORBANTOR,
        [80, -14],
        [80, -37.5],
        [343, -37.5],
        [343, M - 2],
        [366, M - 2],
        SCHUSCHAN,
      ], // Der Soreg hat nur im Osten ein Tor.
      p = [0, 1].map((i) =>
        stelle(
          planen(
            [80, -4],
            [
              {
                w: [
                  [80, 7],
                  [118, 8],
                  [126.4, 16],
                  [128.4, 28],
                  [133.8, 40],
                  [vorn[0] + i * 2.4, vorn[1] - 2 + i],
                ],
              },
              { b: ab + i * 0.01, d: SUED },
              { h: 3, min: 3, d: SUED, clip: 'Work' },
              { w: [[vorn[0] + i * 2.4, vorn[1] - 2 + i]], v: 2 },
              { h: 0.5 + (1 - i) * 1.4, min: 0.5 + (1 - i) * 1.4, d: NORD, clip: 'CarryIdle' },
              { w: weg, v: 2.4, gang: 'Carry', n: 'traegt' },
            ],
            ab - 44, // ein Paar nach dem anderen
          ),
          T,
        ),
      );
    p.forEach((q, i) => male(HINAUS + 10 + k * 2 + i, q));
    if (!p[0] || !p[1] || T < ab + 3 || Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) > 7) return;
    const [a, b] = p.map((q) => [q.x, hoehe(q.x, q.y) + 3.15, q.y]);
    m.beam(a, b, 0.07, '#8a6a44', 6);
    for (const u of [0.3, 0.5, 0.7])
      m.ellipsoid(a[0] + (b[0] - a[0]) * u, a[2] + (b[2] - a[2]) * u, a[1] + (b[1] - a[1]) * u - 0.55, 0.3, 0.3, 0.5, u === 0.5 ? '#a4574b' : haut, 8, 5); // prettier-ignore
  });
}
const ZUG_N = [VOR_MOKED, [57, 8], [112, 8], [126.5, 16]], // prettier-ignore
  HEIMNORD = [[112, 7], [57, 7], VOR_MOKED, MOKED]; // prettier-ignore

/** Zu welchen Weingüssen man singt, für tageslauf.js: { singen, krug } */
export const kippurlieder = ({ Z }) => ['morgen', 'mussaf', 'abend'].map((n) => Z['lied_' + n]);

export function jomKippur(P, nacht) {
  const { Z, teile, gruppen, krug, mischna } = P;
  if (T < P.A[0] - 60) return;
  const teil = teile.find((p) => T >= p.ab && T < p.ende),
    p = teil && stelle(teil, T),
    weiss = (T > Z.an2 && T < Z.an3) || (T > Z.an4 && T < Z.an5),
    eigen = T < Z.an1 || T > Z.eigene;
  if (p && !p.geht && p.s.n?.startsWith('widui')) {
    // Dreimal nennt er den Namen; die im Hof Stehenden werfen sich nieder (Joma 6:2; bei allen drei Bekenntnissen, 66a)
    const u = (p.vor / p.dauer) * 3,
      k = u - floor(u);
    if (k > 0.35) verneige(max(0.001, (k - 0.35) / 0.65));
  } else if (T > Z.hebt + 2.5 && T < Z.hebt + 12) verneige((T - Z.hebt - 2.5) / 9.5); // zum zehnten Mal beim Los (Joma 39b)
  if (p) {
    const { n } = p.s,
      strom = n?.startsWith('wirft_') && gruppen[n.slice(6)].fluss,
      jetzt = strom && strom.findLast((g) => T >= g.t);
    let q = p;
    if (strom) {
      const u = jetzt ? (T - jetzt.t) / REICHT.takt : 2;
      q = { ...p, prop: u < 0.4 ? jetzt.prop : undefined, vor: min(u, 0.999), dauer: 1, s: u < 1 ? { d: OST, clip: 'Throw', einmal: 2.6 } : { d: OST } }; // prettier-ignore
    }
    male(GADOL, q, eigen ? { role: 'scholar' } : { role: 'gadol', weiss, ...(T > Z.traegtdanach0 && T < Z.restdanach0 ? { boden: hornboden(p) } : {}) }); // prettier-ignore
    if (n?.startsWith('wein_')) {
      const u = p.vor / p.dauer;
      if (u > 0.36 && u < 0.78) weinguss(m);
    }
  }
  vierteMaaracha();
  for (const g of Object.values(gruppen)) zeigeFest(g);
  // Einer nach dem anderen reicht ihm den Wein.
  krug.forEach(({ t, name, i }, k) =>
    zeige(3890 + (k % 10), t - 46, t + 50, KAMMER, [
      { w: [VOR_KAMMER, [133, 121], [138.2 + (i % 2), 116.6]] }, // prettier-ignore
      { h: 3, min: 1, d: NORD, clip: 'Work' },
      { w: [[138.7, 118], [143.4, 125], [143, 96], [142.4, 89.4]], prop: 'wein' }, // prettier-ignore
      { b: t - 2, d: WEST },
      { w: [[137.2, 89]] },
      { b: t, d: WEST },
      { h: 0.8, min: 0.8, d: WEST, prop: undefined, n: 'reicht_' + name },
      { w: [[141.6, 90.6], ...HINAB, ...HEIM] },
    ]),
  );

  // Nacht · die Ältesten im Halbkreis, einer mit der Rolle
  reihe(7, (i) => {
    const w0 = -1.6 + (i / 6) * 3.2,
      ort = [112 + Math.cos(w0) * 4.6, 122 + Math.sin(w0) * 4.6];
    zeige(
      3901 + i,
      Z.dienst0 + 2 + i,
      Infinity,
      GERAETE,
      [
        { w: [VOR_GERAETE, [107, 126.6], ort] },
        { b: Z.dienst1 - 8 + i, d: Math.atan2(112 - ort[0], 122 - ort[1]), prop: i % 4 === 1 ? 'rolle' : undefined },
        { w: [[107, 127], VOR_GERAETE, GERAETE] },
      ],
      { role: i % 2 ? 'scholar' : 'priest' },
    );
  });
  // Die fünf Tewilot: das Tuch; auf dem Dach der Parwa halten es zwei, einer von ihnen hat den goldenen Krug (Joma 4:5)
  const kammern = mischna ? 'mischna' : 'rambam';
  byssus('majim', kammern, Z.bad1 - 1, Z.an1 - 1);
  for (const k of [2, 3, 4, 5]) {
    byssus('parwa', kammern, Z['bad' + k], Z['an' + k]);
    if (WACHT.mikwe) continue;
    for (const [i, x, t] of [
      [0, 149.3, 15],
      [1, 163.2, 9],
    ]) {
      const y = (v) => (mischna ? -v : 135 + v);
      zeige(
        3910 + i,
        Z['bad' + k] - 25,
        Z['an' + k] + 25,
        [x, y(t)],
        [
          { w: [[x, y(6.2)]], v: 1.6 },
          { b: Z['an' + k] + 1, d: i ? WEST : OST },
          { w: [[x, y(t)]], v: 1.6 },
        ],
        { boden: BODEN.parwa },
      );
    }
  }
  for (const k of ['ketoret1', 'ketoret2'])
    if (T > Z[k] && T < Z[k] + 60)
      m.fuege('rauch', { x: 78, y: M, z: 23.9, breite: 3, hoehe: 30 * min(1, (T - Z[k]) / 6) });

  innen(P, Z.dienst13);
  verbrannte(P);
  bockFuerDieWueste(Z);
  // Los · rechts von ihm, im Norden, der Segan, links das Haupt des Beit Aw; vor ihm die Kalpi, sie ist aus Holz (3:9; Rambam 3:1–3)
  for (const i of [0, 1])
    zeige(3950 + i, Z.goral - 60 + i, Z.widui2 + 60, KAMMER, [
      { w: [VOR_KAMMER, [169.2, 124], [169.2, i ? 56 : 41.6], [160.6, i ? 54.4 : 42.6]], prop: i ? undefined : 'gefaess' }, // prettier-ignore
      { h: 2, d: WEST, clip: i ? undefined : 'Work', prop: undefined },
      { b: Z.hebt - 0.6, d: WEST, n: 'steht' },
      { h: 2.6, min: 2.6, d: WEST, clip: i ? undefined : 'Wave', n: 'ruft' },
      { b: Z.zunge + 12, d: WEST },
      { w: [[169.2, i ? 56 : 41.6], [169.2, 124], VOR_KAMMER, KAMMER] },
    ]);
  if (T > Z.goral - 14 && T < Z.zunge + 14) kalpi();
  // Der das Blut rührt, damit es nicht gerinnt (4:3)
  zeige(3952, Z.ruehrer - 50, Z.nimmt + 60, GERAETE, [
    { w: [VOR_GERAETE, [131.2, 122], [131.2, 100], RUEHRER] },
    { b: Z.ruehrer + 1.4, d: OST, n: 'nimmtBlut' },
    { b: Z.nimmt + 1.5, d: OST, clip: 'Work', prop: 'misrak', n: 'ruehrt' },
    { h: 3, d: OST, prop: undefined, n: 'gibtBlut' },
    { w: [[131.2, 100], [131.2, 122], VOR_GERAETE, GERAETE] },
  ]);
  // Man bringt ihm Kaf und Gefäß mit dem feinsten Ketoret (5:1).
  zeige(3953, Z.stelltAb - 50, Z.handvoll + 60, GERAETE, [
    { w: [VOR_GERAETE, [131.2, 122], [131.2, 100], [124.4, 82.6]], prop: 'kaf' },
    { b: Z.handvoll + 5, d: -2.4, n: 'haelt' },
    { h: 1, d: -2.4, prop: undefined, n: 'gibt' },
    { w: [[131.2, 100], [131.2, 122], VOR_GERAETE, GERAETE] },
  ]);
  lesung(Z);
  // Geleit nach Hause
  reihe(6, (i) =>
    zeige(
      3958 + i,
      Z.heim + 8 + i * 0.9,
      Infinity,
      KAMMER,
      [
        {
          w: [
            VOR_KAMMER,
            [160, 127 + (i % 2)],
            [170.4 - (i % 2), 124],
            [170.4 - (i % 2), 72],
            [184, M],
            [206, M],
            [329, M],
            [366, M],
            [366, 340],
            ...HERUM.slice(5),
          ].map(([x, y], k) => (k > 4 && k < 9 ? [x, y + (i % 3) - 1] : [x, y])),
          v: 2.75,
        },
      ],
      { role: i % 2 ? 'scholar' : 'priest' },
    ),
  );
  // Die Kohanim im Osten des Hofs, den ganzen Dienst über; sie werfen sich beim Namen nieder
  const nieder = verneige();
  reihe(20, (i) => {
    const platz = [171.8 + (i % 2) * 1.3, 74 + floor(i / 2) * 4.7],
      hin = [VOR_KAMMER, [168.6, 125], [168.6, platz[1]], platz];
    zeige(3964 + i, Z.dienst1 + 40 + i * 0.8, Infinity, KAMMER, [
      { w: hin },
      {
        b: nacht - 18 + i * 0.4,
        d: WEST,
        ...(nieder ? { clip: 'Prostrate', phase: nieder } : (T + i * 13) % 97 < 40 ? { clip: 'Pray' } : {}),
      },
      { w: [...hin.slice(0, -1).reverse(), KAMMER] },
    ]);
  });
}
/** Rote Wolle an einem stehenden Bock: Flocken [vor der Mitte des Tiers, Höhe, Radius, halbe Dicke] */
const roteWolle = (tier, flocken) => {
  if (tier)
    for (const [vor, hoch, r, dick] of flocken)
      m.ellipsoid(tier.x + Math.sin(tier.d) * vor, tier.y + Math.cos(tier.d) * vor, hoehe(tier.x, tier.y) + hoch, r, r, dick, '#c0262b', 8, 5); // prettier-ignore
};
/** Der Bock, der fortgeschickt wird, mit der roten Wolle; der Beauftragte führt ihn, Angesehene begleiten ihn (4:2; 6:3–4). */
function bockFuerDieWueste(Z) {
  const fort = Z.uebergibt + 3,
    hinaus = [[167.6, 56], [169.2, 63], [180, M - 1], [189, M - 1], [206, M - 1], [329, M - 1], [366, M - 1], SCHUSCHAN], // prettier-ignore
    tier = zeigeTier('goat', 940, Z.goral - 106, Infinity, MOKED, [
      { w: [...ZUG_N, [126.5, 27.6], [166, 27.6], [167.4, 40]].map(([x, y]) => [x + 1.4, y + 1]).concat([[166, 51], BOCK_A]), v: 2.3 }, // prettier-ignore
      { b: Z.zunge + 7, d: WEST },
      { w: [[160.6, 52.6], [162.6, 52.4]], v: 1.2 }, // prettier-ignore
      { b: fort, d: OST }, // dem Weg zugewandt, den er gehen wird
      { w: hinaus, v: 2.4 },
    ]);
  // Eine Zunge aus roter Wolle, zwei Selaim schwer, zwischen den Hörnern gebunden (4:2; Rambam 3:4)
  if (T > Z.zunge + 3)
    roteWolle(tier, [
      [0.96, 1.86, 0.09, 0.06],
      [1.08, 1.74, 0.05, 0.1],
    ]);
  zeige(3941, Z.widui3 - 50, Infinity, KAMMER, [
    { w: [VOR_KAMMER, [169.2, 124], [169.2, 60], [165.2, 54.4]] },
    { b: fort - 3, d: WEST - 0.5, n: 'wartet' },
    { b: fort + 1, d: WEST - 0.5, n: 'uebernimmt' },
    { w: hinaus.map(([x, y]) => [x, y - 2]), v: 2.4, n: 'fuehrt' },
  ]);
  reihe(4, (i) =>
    zeige(
      3942 + i,
      fort + 4 + i * 1.3,
      Infinity,
      [184, 91.5],
      [{ w: [[180.2, 91.5], [180.2, M + 1.5], ...hinaus.slice(3).map(([x, y]) => [x, y + 1 + (i % 2) * 1.6])], v: 2.7 }], // prettier-ignore
      { role: 'visitor', frau: false },
    ),
  );
}
/** Die Rolle geht vom Chasan zum Haupt der Versammlung, zum Segan, zu ihm (7:1). */
function lesung(Z) {
  reihe(3, (i) => {
    const hat = T > Z.rolle + i * 3 && T < Z.rolle + (i + 1) * 3,
      ort = [231 - i * 1.7, M - 4.6 + i * 1.5];
    zeige(
      3954 + i,
      Z.rolle - 55 + i,
      Infinity,
      [184, 91.5],
      [
        { w: [[180.2, 91.5], [180.2, M + 2], [189, M + 2], [214, M + 2], [231, M - 6], ort] }, // prettier-ignore
        { b: Z.rolle + i * 3 + 1, d: WEST + 0.5, prop: i ? undefined : 'rolle' },
        { b: Z.rolle + i * 3 + 1.1, d: WEST + 0.5, n: 'reicht' },
        { b: Z.liest, d: WEST + 0.5, prop: hat || (i === 0 && T < Z.rolle + 3) ? 'rolle' : undefined, clip: hat ? 'Work' : undefined }, // prettier-ignore
        { b: Z.gelesen, d: -2.4, prop: undefined },
        { w: [[231, M - 6], [214, M + 2], [189, M + 2], [180.2, M + 2], [180.2, 91.5], [184, 91.5]] }, // prettier-ignore
      ],
      { role: i === 2 ? 'priest' : 'scholar' },
    );
  });
}
