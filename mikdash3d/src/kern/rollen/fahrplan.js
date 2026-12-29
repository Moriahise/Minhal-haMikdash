// Der Fahrplan des Pilgers im Rechenkern: Punkt für Punkt zu seiner Station. Ist ein Punkt abgehakt, geht es von selbst zum
// nächsten, der für dieses Opfer gilt. Was die Punkte sagen, steht in daten/fahrplan.js; gezeichnet wird in
// mikdash/opfergang.js.
// Reine Rechnung. Alles, was sich die Rolle merkt, steht in k.zustand.fahrplan. Ereignisse:
//   punkt { nr } (macht sich dorthin auf) · da { nr, d, neige } · platz { d, neige } · haken { nr, an } · voraus { nr } · angehalten { regel }
//   · ende
import { fahrplanFuer } from '../../daten/fahrplan.js';
import { dienstart } from '../../daten/fahrplan-regel.js';
import { GEHEN } from '../kern.js';
import { HOFORTE, imHof, mitHof, wegeMitHof } from '../unterkunft.js';
import { mitZugang, zugangsregel } from '../zugang.js';

export const ICH = 'ich';
const NORD = Math.PI,
  WEST = -Math.PI / 2;
const zu = (x, y, zx, zy, neige = 0) => [x, y, Math.atan2(zx - x, zy - y), neige];

/** Wo das Tier steht und geschlachtet wird: Kodschei Kodaschim am Ring im Norden, die anderen überall (Sewachim 5) */
export const RING = [160.5, 43.5],
  OSTPLATZ = [163.5, 103.5],
  PESSACHPLATZ = [163.6, 36];
export const platzFuer = (opfer) =>
  opfer === 'pessach' ? PESSACHPLATZ : ['schelamim', 'toda'].includes(dienstart(opfer)) ? OSTPLATZ : RING;

/** Feste Stationen: [x, y, Blick, Neigung]; mehrere Plätze eines Punkts als { ab: Sekunden, ort } */
const FEST = {
  ...HOFORTE,
  tor: [190, 391.6, NORD],
  aussen: zu(375.2, 121.6, 374.6, 113, -0.44),
  soreg: [359, 67.5, WEST],
  chel: [334, 73, WEST],
  nashim: [262, 67.5, WEST],
  tevila: zu(217.4, 26, 209, 14.6, -0.42),
  stufen: [222, 67.5, WEST, 0.1],
  nikanor: [198.6, 67.5, WEST, 0.04],
  jisrael: [181.5, 70.5, WEST],
  pruefer: zu(182.4, 58.4, 179, 54.2, -0.12),
  hinaus: [197, 72.5, WEST],
  ausgang: [110, 391.6, 0],
  tenufa: [173.4, 72, WEST, -0.66],
  uebergabe: zu(173, 97, 166.4, 97, -0.3),
  'schau-rampe': zu(150.6, 128, 152.4, 84, 0.04),
  rampenfuss: zu(150.6, 127, 143.6, 118.4, -0.36),
  'schau-tisch': zu(134.6, 116.4, 131.4, 113.6, -0.42),
  'schau-wein': zu(138.7, 116.4, 134.6, 90, 0.16),
  schofarot: zu(211.6, 47, 211.4, 41.6, -0.2),
  petachja: zu(213.8, 48.8, 216, 43, -0.22),
  'm-tisch': zu(182.35, 106.6, 184, 106.6, -0.8),
  'm-ofen': zu(182, 107.6, 184, 109.7, -0.62),
  'schau-suedwest': zu(137.4, 98.8, 131.7, 94, -0.3),
  'schau-suedost': zu(169.6, 97, 164.2, 88.4, 0.42),
  'p-hof': zu(177, 58, 150, 48, 0.02),
  'p-reihen': zu(163.4, 40.5, 150, 42, -0.06),
  'p-duchan': zu(181, 86, 174, 66, 0.04),
  // Der Pilger am Fest: der Weg rechts herum, und nördlich des Altars, wo man den goldenen Tisch sieht
  'r-rechts': zu(372, 176, 361, 90, 0.05),
  'r-tisch': zu(134.6, 55.5, 116, 67.5, 0.1),
  'p-jesod': zu(164.6, 50.5, 159.4, 59.6, -0.12),
};
/** Stationen, die vom Platz des Tiers oder von seiner Größe abhängen */
const AM_TIER = {
  'schau-ring': (x, y) => [[0, zu(x + 6.4, y - 3.2, x, y, -0.16)]],
  'am-ring': (x, y) => [[0, zu(x + 3.4, y + 0.6, x - 1, y, -0.3)]],
  // Der Kopf des Tiers liegt eine Armlänge vor dem, der aufstützt.
  'am-tier': (x, y, art) => [[0, [x + 0.35, y + 0.95, -1.97, art === 'cattle' ? -0.62 : -0.86]]],
  'schau-schechita': (x, y) => [[0, zu(x - 0.4, y + 5.4, x - 0.4, y, -0.46)]],
};
const NORDOST = zu(159, 45, 165.5, 59.5),
  SUEDWEST = zu(138.4, 106.4, 132.4, 93.6, -0.1);
/** Beim Chatat von Horn zu Horn (Sewachim 5:3); zwischen Ulam und Altar tritt ein Jisrael nicht. */
const HOERNER = [
  [0, zu(172, 106, 164.5, 91.5, 0.2)],
  [7, zu(172, 48, 164.5, 61.5, 0.2)],
  [14, zu(140, 43, 133.8, 61.5, 0.2)],
  [21, zu(137.6, 111, 133.8, 91.5, 0.24)],
  [28, SUEDWEST],
];
const HAKENSICHT = zu(155.2, 18.2, 157.8, 10.4, -0.12),
  FLEISCHTISCH = zu(157.8, 29, 156.4, 23.4, -0.42);

/** Plätze eines Punktes: [[Sekunden nach der Ankunft, [x, y, Blick, Neigung]], …] */
export function plaetzeFuer(ort, { opfer, art }) {
  const p = platzFuer(opfer);
  if (AM_TIER[ort]) return AM_TIER[ort](...p, art);
  if (ort === 'schau-fleisch') return art === 'cattle' ? AM_TIER['schau-ring'](...p) : [[0, FLEISCHTISCH]];
  if (ort === 'schau-haken') return art === 'cattle' ? AM_TIER['schau-ring'](...p) : [[0, HAKENSICHT]];
  if (ort === 'schau-asche') return [[0, FEST['schau-suedost']], [5.4, zu(164.6, 117, 161, 121.2, -0.4)]]; // prettier-ignore
  if (ort === 'schau-holacha')
    return [[0, opfer === 'chatat' ? zu(174, 92, 160, 112, 0.02) : zu(172.4, 74, 167.4, 60)]];
  if (ort === 'schau-zerika') return opfer === 'chatat' ? HOERNER : [[0, NORDOST], [7, SUEDWEST]]; // prettier-ignore
  return [[0, FEST[ort]]];
}
/** Alle Stationen (für die Prüfung) */
export const STATIONEN = new Set([...Object.keys(FEST), ...Object.keys(AM_TIER), 'schau-haken', 'schau-fleisch', 'schau-asche', 'schau-holacha', 'schau-zerika']); // prettier-ignore

const DA = 1.1, // so nah gilt eine Station als erreicht, wenn man selbst geht oder nicht weiterkommt
  GENAU = 0.2, // und so nah, wenn der Weg dorthin führt
  FERN = 45, // ab hier vergeht der Weg im Dunkeln
  ANKUNFT = 78, // beim Hineingehen erst ab hier: Die Tore und Höfe soll man selbst durchschreiten
  VORAUS = 13; // so weit vor der Station setzt »Voraus« einen ab
const rund = (v) => Math.round(v * 4096) / 4096;
const weit = (a, [x, y]) => Math.sqrt((a.x - x) * (a.x - x) + (a.y - y) * (a.y - y));

/**
 * @param o.opfer Kennung aus OPFER; o.art 'sheep' | 'goat' | 'cattle', bei Mincha und Tauben deren Art; o.frau; o.kammern
 * @param o.getan Kennungen schon abgehakter Punkte; o.nr Punkt, bei dem man beginnt (ab 0)
 */
export function erzeugeFahrplan({ opfer, art, frau = false, kammern = 'mischna', getan = [], nr = 0 }) {
  const punkte = fahrplanFuer({ opfer, art, frau }),
    tevila = opfer === 'pessach' ? -1 : punkte.findIndex((p) => p.id === 'tevila'),
    // Wer sein Korban bringt, darf bis in den Hof der Kohanim (Kelim 1:8), getaucht seit der Tevila (Joma 3:3).
    menschen = { [ICH]: { herkunft: 'jisrael', frau, anlass: 'korban' } },
    grenze = zugangsregel(menschen, kammern);
  const plaetze = (n) => plaetzeFuer(punkte[n].ort, { opfer, art });
  let anfang = Math.min(punkte.length - 1, Math.max(0, nr));
  if (!punkte[anfang].gilt) anfang = Math.max(0, punkte.findIndex((p) => p.gilt)); // prettier-ignore
  const [x0, y0, d0] = plaetze(anfang)[0][1];

  function lege(z) {
    z.fahrplan = {
      opfer,
      art,
      frau,
      nr: anfang,
      phase: 'da', // da · geht · ende
      ab: z.nr,
      platz: 0, // an welchem der Plätze des Punktes man steht
      abseits: false, // steht nach einem Sprung dort, von wo kein erlaubter Weg weiterführt
      folgt: true, // geht von selbst
      halt: null,
      getan: Object.fromEntries(getan.map((id) => [id, true])),
    };
  }
  const fertig = (z, n) => !punkte[n].gilt || z.getan[punkte[n].id];
  /** Der nächste offene Punkt; sind danach alle erledigt, der erste, der noch fehlt */
  function naechster(z) {
    for (let n = z.nr + 1; n < punkte.length; n++) if (!fertig(z, n)) return n;
    return punkte.findIndex((_, n) => !fertig(z, n));
  }
  function kommtAn(k, f, z) {
    const [, , d, neige = 0] = plaetze(z.nr)[0][1];
    Object.assign(z, { phase: 'da', ab: k.zustand.nr, platz: 0, abseits: false, folgt: true, halt: null });
    if (f.auftrag) k.jetzt({ art: 'halt', wer: ICH });
    k.jetzt({ art: 'schau', wer: ICH, d });
    k.melde('da', ICH, { nr: z.nr, d, neige });
    if (punkte[z.nr].tat === 'niederwerfen')
      k.jetzt({ art: 'tue', wer: ICH, was: 'niederwerfen', dauer: 8, clip: 'Prostrate' });
  }
  function machAuf(k, n) {
    const z = k.zustand.fahrplan,
      f = k.zustand.figuren[ICH];
    if (f.tut) k.jetzt({ art: 'lass', wer: ICH });
    if (f.auftrag) k.jetzt({ art: 'halt', wer: ICH });
    Object.assign(z, { nr: n, phase: 'geht', ab: k.zustand.nr, folgt: true, halt: null, unterwegs: false });
    k.melde('punkt', ICH, { nr: n });
  }

  function regel(k) {
    const zustand = k.zustand;
    if (!zustand.fahrplan) lege(zustand);
    const z = zustand.fahrplan,
      f = zustand.figuren[ICH];
    if (!f) return;
    // Vor der Tevila hält ihn das Tor Nikanor auf; wer einen späteren Punkt wählt, hat sie hinter sich.
    if (tevila >= 0) menschen[ICH].getaucht = z.nr > tevila || !!z.getan.tevila;
    grenze(k);
    if (zustand.zugang?.[ICH]?.gemeldet === zustand.nr)
      z.halt = { regel: zustand.zugang[ICH].regel, bis: zustand.nr + 160 };
    if (z.halt && zustand.nr > z.halt.bis) z.halt = null;
    if (z.phase !== 'geht') return;
    const [zx, zy] = plaetze(z.nr)[0][1];
    const l = weit(f, [zx, zy]);
    if (l < GENAU || (l < DA && (f.auftrag ? f.auftrag.art === 'gehe' : z.unterwegs))) return kommtAn(k, f, z);
    if (f.auftrag?.art === 'gehe') return void (z.folgt = false); // wer selbst geht, führt wieder selbst
    if (!z.folgt || f.auftrag || f.tut || istFern(zustand, punkte)) return;
    k.jetzt({
      art: 'geheZu',
      wer: ICH,
      ziel: [zx, zy],
      tempo: punkte[z.nr].ort === 'hinaus' ? 1.6 : GEHEN,
      d: punkte[z.nr].ort === 'hinaus' ? WEST : undefined,
    });
    z.unterwegs = !!f.auftrag;
    if (!f.auftrag) z.folgt = false; // kein Weg dorthin: Es hilft der Sprung
  }
  const setze = (k, f, [x, y, d]) => {
    [x, y] = k.gelaende.frei?.(x, y) ?? [x, y];
    Object.assign(f, { x: rund(x), y: rund(y), z: rund(k.gelaende.boden(x, y)), d: rund(d), vx: 0, vy: 0, auftrag: null }); // prettier-ignore
  };

  const befehle = {
    fahrplan(f, { was, wert }, k) {
      const z = k.zustand.fahrplan;
      if (!f || f.id !== ICH || !z) return 'Kein Fahrplan';
      const hakeAb = (n, an) => {
        if (an) z.getan[punkte[n].id] = true;
        else delete z.getan[punkte[n].id];
        k.melde('haken', ICH, { nr: n, an });
      };
      switch (was) {
        case 'erledigt': {
          // Abhaken, und weiter zum nächsten
          if (z.phase === 'ende') return 'Es ist alles getan';
          hakeAb(z.nr, true);
          const n = naechster(z);
          if (n >= 0) return void machAuf(k, n);
          Object.assign(z, { phase: 'ende', ab: k.zustand.nr });
          k.melde('ende', ICH);
          return;
        }
        case 'haken': // nur ankreuzen oder den Haken wegnehmen, ohne weiterzugehen
          if (!punkte[wert]?.gilt) return 'Dieser Punkt entfällt';
          return void hakeAb(wert, !z.getan[punkte[wert].id]);
        case 'zu': // zu einem bestimmten Punkt
          if (!punkte[wert]?.gilt) return 'Dieser Punkt entfällt';
          return void machAuf(k, wert);
        case 'folgen':
          if (z.phase !== 'geht') return 'Du bist schon da';
          z.halt = null;
          z.folgt = true;
          return;
        case 'voraus': {
          // Der Weg vergeht: Man steht ein Stück vor der Station und geht den Rest.
          if (z.phase !== 'geht') return 'Du bist schon da';
          const ort = plaetze(z.nr)[0][1],
            weg = !imHof(f.y) && !imHof(ort[1]) && k.wege?.weg([f.x, f.y], ort.slice(0, 2));
          let [x, y] = ort,
            rest = VORAUS;
          for (let i = (weg?.length ?? 0) - 1; i > 0 && rest > 0; i--) {
            const [a, b] = [weg[i], weg[i - 1]],
              l = Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2),
              u = Math.min(1, rest / (l || 1));
            [x, y] = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
            rest -= l;
          }
          const da = Math.abs(x - ort[0]) + Math.abs(y - ort[1]) < 0.01;
          setze(k, f, [x, y, da ? ort[2] : Math.atan2(ort[0] - x, ort[1] - y)]);
          Object.assign(z, { folgt: true, halt: null, abseits: false });
          k.melde('voraus', ICH, { nr: z.nr });
          if (da) kommtAn(k, f, z);
          return;
        }
        case 'platz': // Das Bild ist dunkel: an den nächsten Platz desselben Punktes
          if (z.phase !== 'da' || !plaetze(z.nr)[wert]) return 'Hier gibt es keinen solchen Platz';
          Object.assign(z, { platz: wert, abseits: wert > 0 });
          setze(k, f, plaetze(z.nr)[wert][1]);
          k.melde('platz', ICH, { d: plaetze(z.nr)[wert][1][2], neige: plaetze(z.nr)[wert][1][3] ?? 0 });
          return;
        case 'nochmal':
          if (z.phase !== 'da') return 'Du bist noch nicht da';
          if (z.platz || weit(f, plaetze(z.nr)[0][1]) > DA) setze(k, f, plaetze(z.nr)[0][1]);
          return void kommtAn(k, f, z);
        default:
          return 'Unbekannt';
      }
    },
  };
  return {
    punkte,
    plaetze,
    figuren: [{ id: ICH, art: 'spieler', steuert: 'spieler', rolle: 'visitor', frau, x: x0, y: y0, d: d0 }],
    regel,
    befehle,
    gelaende: (g) => mitHof(mitZugang(g, menschen, kammern)),
    wege: wegeMitHof,
  };
}

/** Ist die Station so weit weg, dass man den Weg überspringt? */
export function istFern(zustand, punkte) {
  const z = zustand.fahrplan,
    f = zustand.figuren[ICH],
    ort = plaetzeFuer(punkte[z.nr].ort, z)[0][1];
  return (
    z.abseits || imHof(f.y) !== imHof(ort[1]) || weit(f, ort) > (punkte[z.nr].phase === 'ankunft' ? ANKUNFT : FERN)
  );
}
