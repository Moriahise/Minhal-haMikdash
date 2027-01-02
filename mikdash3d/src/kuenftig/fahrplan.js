// Der Fahrplan mit dem eigenen Opfer im künftigen Haus: dieselben Punkte wie im Zweiten Tempel (daten/fahrplan.js), dieselben Szenen
// (mikdash/opfergang.js); hier steht, wohin sie nach Jecheskel rücken, was dort anders heißt und was man selbst tut. Reine Rechnung.
//
// Wer durch das Nordtor kommt, geht durch das Südtor hinaus und umgekehrt (46:9): tor = 'nord' | 'sued' ist das Tor, durch das man kommt.
// Jede Station liegt auf dem Blatt des Hauses (jecheskel.js). d = Verschiebung von den Maßen der Mischna dorthin, wie in opfer.js;
// dazu = was nur hier dabei ist, in den Maßen des Blattes: zeige(B, t), oder szene = ein Name aus fahrplanszenen.js.
import { OPFERART, TIERNAME, dienstart, fahrplanFuer, phasenFuer } from '../daten/fahrplan.js';
import { platzFuer, plaetzeFuer, zu } from '../kern/rollen/fahrplan.js';
import { HOF, imHof } from '../kern/unterkunft.js';
import { HOEHE } from '../mikdash/masse.js';
import { dauer, opfertag, punktzeit } from '../simulation/fahrplanzeit.js';
import { tagesplan } from '../simulation/kalender.js';
import { schedule } from '../simulation/tagesablauf.js';
import { AUGE, TIEF, hoeheBei } from './dienst.js';
import { ORTE, SZENEN, abgelegt, grundBei } from './eigen.js';
import { GIPFEL } from './hebe.js';
import { HOCH, nachHaus } from './jecheskel.js';
import { platzVon } from './mikwen.js';

const { PI, abs, atan2, hypot, max, min } = Math,
  { innen: hi, aussen: ha, ulam: hu } = HOCH,
  WEST = -PI / 2,
  NORD = PI,
  SUED = 0;

// ---------- Die Kennung ----------
/** fahrplan_<Opfer>_<Art>_<m|f>_<n|s>: So kennt die Szene (opferbau.js) genau diesen Fahrplan */
export const planname = ({ opfer, art, frau, tor }) => `fahrplan_${opfer}_${art}_${frau ? 'f' : 'm'}_${tor === 'nord' ? 'n' : 's'}`; // prettier-ignore
export const istPlan = (id) => id.startsWith('fahrplan_');
function wahlAus(id) {
  const [, opfer, art, wer, tor] = id.split('_');
  return { opfer, art, frau: wer === 'f', tor: tor === 'n' ? 'nord' : 'sued' };
}

// ---------- Warum hier ----------
// prettier-ignore
const HIER = {
  hof: ['annahme', 'Ein Hof in der Stadt, wo du dich vorbereitest und abends isst. In Jerusalem isst man Kodaschim Kalim und bleibt über Nacht. Essen kann man sie auch gleich im äußeren Hof.', 'Sewachim 5:6–8; Devarim 16:7; Radak zu Jecheskel 46:24'],
  tisch: ['vers', '»Zwei Tische … um darauf das Ganzopfer, das Sündopfer und das Schuldopfer zu schächten.« Geschächtet wird im Norden, am Nordtor.', 'Jecheskel 40:39'],
  ueberall: ['haus2', 'Kodaschim Kalim schlachtet man überall im Hof, hier südöstlich des Altars.', 'Sewachim 5:6–8'],
  altar: ['vers', '»Das sind die Maße des Altars.« Die vier Ecken liegen hier wie dort: zweiunddreißig Ellen im Geviert.', 'Jecheskel 43:13–16; Middot 3:1'],
  haken: ['vers', '»Und die Haken, eine Handbreit, ringsum im Haus bereitet; und auf die Tische das Fleisch des Opfers.«', 'Jecheskel 40:43'],
  rampe: ['vers', 'Auf den Altar führt auch hier ein Aufgang. »Und die Kohanim sollen Salz darauf werfen und sie als Ola darbringen.«', 'Jecheskel 43:17, 24'],
  jisrael: ['weise', 'Israel steht im Osten des inneren Hofes auf seinem Platz, siebzehn Ellen tief.', 'Zurat Beit HaMikdasch 26'],
  dienst: ['vers', '»Die Kohanim … sie treten vor Mich, um Mir Fett und Blut darzubringen.«', 'Jecheskel 44:15'],
  heilig: ['vers', 'Jecheskel nennt eigene Kammern, in denen die Kohanim das Hochheilige essen und niederlegen, auch Mincha, Chatat und Ascham.', 'Jecheskel 42:13'],
  kueche: ['vers', '»Dies ist das Haus der Köche, wo die Diener des Hauses das Opfer des Volkes kochen.«', 'Jecheskel 46:24'],
  siegel: ['annahme', 'Wo die Vorsteher sitzen, sagt keine Quelle. Hier ist es im äußeren Hof.', 'Schekalim 5:3–4'],
  kaesten: ['annahme', 'Dreizehn Kästen und den Platz Petachjas nennt Jecheskel nicht. Hier stehen sie im äußeren Hof.', 'Schekalim 5:1; 6:5'],
  bad: ['annahme', 'Ein Bad nennt Jecheskel nicht. Hier liegt es im nordwestlichen Eckhof.', 'Jecheskel 46:22'],
  acht: ['vers', '»Und acht Stufen hat sein Aufgang.« So steigt man vom äußeren Hof zu jedem inneren Tor.', 'Jecheskel 40:31, 34, 37'],
  zellen: ['vers', '»Ämter an den Toren des Hauses«: An den Toren wachen Leviim. Auf jeder Seite liegen drei Zellen.', 'Jecheskel 44:11; 40:10'],
  mauer: ['vers', 'Um den Berg läuft eine Mauer, »um zwischen dem Heiligen und dem Profanen zu trennen«.', 'Jecheskel 42:20'],
  pflaster: ['vers', '»Und er brachte mich in den äußeren Hof, und siehe, Kammern und ein Pflaster ringsum im Hof.«', 'Jecheskel 40:17'],
  gegenueber: ['vers', '»Wer durch das Nordtor hereinkommt, um sich niederzuwerfen, geht durch das Südtor hinaus, und wer durch das Südtor hereinkommt, geht durch das Nordtor hinaus.«', 'Jecheskel 46:9'],
  brote: ['annahme', 'Jecheskel beschreibt den Ulam und den Tisch im Haus; vom Herausheben erzählt die Gemara aus dem Zweiten Tempel.', 'Chagiga 26b; Jecheskel 41:22'],
};

// ---------- Die Stationen ----------
/** Der Hof um den Altar, der Platz im Norden am Nordtor und der für das Pessach daneben */
const ALTARHOF = [-149, -76.5, hi - HOEHE.kohanim],
  NORDEN = [-141, -78, hi - HOEHE.kohanim],
  PESSACH = [-144, -71.5, hi - HOEHE.kohanim],
  HAKENORT = [-153.8, -41.7, hi - HOEHE.kohanim],
  JISRAEL = [-139.5, -76.5, hi - HOEHE.jisrael];
const { PLATZ, CHULDA, TADI } = ORTE,
  HOFORT = [PLATZ[0] - (HOF.x0 + HOF.x1) / 2, PLATZ[1] - (HOF.y0 + HOF.y1) / 2, grundBei(...PLATZ) + 0.2 - HOF.z];
const WEITHIN = [290, 67]; // so weit weg vom Altar rechnet opfergang.js, wenn man auf dem Berg oder im äußeren Hof ist

/** Blick von (x, y) auf einen Punkt des Blattes */
const schau = (x, y, [zx, zy, zh], h) => [atan2(zx - x, y - zy), max(-TIEF, min(0.6, atan2(zh - h - AUGE, hypot(zx - x, zy - y))))]; // prettier-ignore
/** Eine Station, deren Platz auf dem Blatt steht; d = null: weit weg vom Altar */
function station([x, y], ziel, { d = null, h = grundBei(x, y), hier, weit, dazu = null } = {}) {
  const fern = !d;
  d ??= [x - WEITHIN[0], y - WEITHIN[1], h - HOEHE.nashim];
  const [w, neigung] = schau(x, y, ziel, h);
  return { ort: { d, weit: weit ?? 40, fern, hier }, plaetze: [[0, [x, y, h], w, neigung]], dazu };
}
const CHATATWEG = [
  [0, zu(174, 92, 169.2, 66, -0.1)],
  [9, zu(174.5, 92, 163, 122, -0.08)],
  [20, zu(170, 128, 154, 112, 0.02)],
];
/** Eine Station, die genau dort liegt, wo sie im Zweiten Tempel ist, nur verschoben */
function verschoben(d, plaetze, { hier, weit = 11, fern = false, mehr = {} } = {}) {
  return {
    ort: { d, weit, fern, hier, ...mehr },
    plaetze: plaetze.map(([ab, [x, y, blick, neige = 0]]) => {
      const [a, b] = [x + d[0], y + d[1]];
      return [ab, [a, b, fern ? HOF.z + d[2] : hoeheBei(a, b)], PI - blick, neige];
    }),
    dazu: null,
  };
}
const volk = (B, liste, mehr) =>
  liste.forEach(([x, y, dreh], i) => B.steh(5200 + i, x, y, { modell: i % 4 === 2 ? 'pilgerin' : 'pilger', dreh, ...mehr })); // prettier-ignore

/**
 * Wo ein Punkt spielt: { ort: { d, weit, fern, hier }, plaetze: [[ab Sekunde, [x, y, Höhe], w, Neigung], …], dazu }
 * @param s 1, wer von Süden kommt, −1 von Norden
 */
function stationFuer(p, { opfer, art, s }) {
  const ost = platzFuer(opfer)[1] > 100,
    am = opfer === 'pessach' ? PESSACH : ost ? ALTARHOF : NORDEN,
    alt = () => plaetzeFuer(p.ort, { opfer, art }),
    hinein = s > 0 ? NORD : SUED, // wohin man beim Kommen geht
    TIER = { hier: ost ? HIER.ueberall : HIER.tisch, weit: 14 };
  switch (p.ort) {
    case 'lehrer':
    case 'mikwe':
    case 'gehege':
    case 'vorrat':
    case 'feuer':
    case 'mahl':
    case 'lager':
    case 'hoftor':
      if (p.id === 'zubereiten') {
        const { schau: z, steht, zeige } = SZENEN.kochen;
        return station(steht, z, { h: grundBei(...steht) + 1, hier: HIER.kueche, dazu: { zeige } });
      }
      // Das Zelt ist nach Norden offen: von dort sieht man das Lager
      return verschoben(HOFORT, p.id === 'lina' ? [[0, [177.9, 454.6, 0.02, -0.34]]] : alt(), { hier: HIER.hof, weit: Infinity, fern: true }); // prettier-ignore
    case 'tor': {
      const [x, y] = s > 0 ? CHULDA : TADI,
        an = [x, y + s * 14],
        liegt = y + s * 8.2;
      return station(an, [x + 0.2, liegt, grundBei(x, liegt) + 0.6], {
        hier: HIER.mauer,
        dazu: {
          boden: s > 0 ? 0 : 0.4, // im Norden liegt der Weg höher als das Gelände
          zeige(B, t) {
            abgelegt(B, x + 0.3, liegt, t < 1 ? 0 : t < 3 ? 1 : t < 5 ? 2 : 3, t < 1 ? [x + 0.8, liegt + s * 1.6] : null); // prettier-ignore
            B.steh(5001, x - 3.6, y + s * 3, { dreh: s > 0 ? SUED : NORD });
          },
        },
      });
    }
    case 'r-rechts':
      return bergweg(s, hinein);
    case 'aussen': {
      if (!mitSiegel(opfer)) return bergweg(s, hinein);
      // Der Tisch steht von beiden Seiten gleich: Man sieht nach Norden, Jochanan links, Achija rechts
      const um = [0, s > 0 ? 0 : -258, 0],
        { steht, schau: z, zeige } = SZENEN.siegel;
      return station([steht[0], steht[1] + um[1]], [z[0], z[1] + um[1], z[2]], { hier: HIER.siegel, dazu: { um, zeige } }); // prettier-ignore
    }
    case 'soreg':
      return station([2.6, s * 188], [0, s * 160, 13], {
        hier: HIER.gegenueber,
        dazu: { zeige: (B) => volk(B, [[-4, s * 183, hinein], [6.4, s * 190, hinein], [-6.5, s * 193, hinein]]) }, // prettier-ignore
      });
    case 'chel':
      return station([1.4, s * 170.4], [0, s * 140, 9], {
        hier: HIER.zellen,
        dazu: {
          zeige(B) {
            B.steh(5001, -3.8, s * 165, { dreh: PI / 2 });
            B.steh(5002, 4, s * 159.5, { dreh: WEST });
            if (p.id === 'r-chawerim') volk(B, [[-1.4, s * 164, hinein + 2.6], [0.6, s * 163, hinein + 3.4]]); // prettier-ignore
          },
        },
      });
    case 'nashim':
      return station([2, s * 139], [0, s * 95, 19], {
        hier: HIER.pflaster,
        dazu: { zeige: (B) => volk(B, [[-5, s * 128, hinein], [7, s * 126, hinein], [-9, s * 124, hinein], [11, s * 131, hinein]], { clip: 'Pray' }) }, // prettier-ignore
      });
    case 'tevila': {
      // Oben auf den Stufen, das Wasser vor sich
      const { x, y, fest, w, neigung } = platzVon('mezoraim', 'becken'),
        [a, b] = nachHaus(x, y),
        h = fest - GIPFEL;
      return { ...station([a, b], [a - 5, b, h], { h, hier: HIER.bad, dazu: { um: [0, 0, ha], szene: 'eckbad' } }), plaetze: [[0, [a, b, h], w, neigung]] }; // prettier-ignore
    }
    case 'stufen':
      return station([1.6, s * 92], [0, s * 64, 14], { hier: HIER.acht });
    case 'nikanor': {
      if (opfer !== 'pessach') return station([1.2, s * 74], [6, s * 34, 11], { hier: s > 0 ? HIER.acht : HIER.tisch });
      // Man ist gegenüber hinausgegangen (Jecheskel 46:9): erst der Auszug durch das innere Tor …
      if (p.id === 'p-auszug')
        return station([1.6, -s * 56], [0, -s * 100, 6], {
          hier: HIER.gegenueber,
          dazu: { zeige: (B) => volk(B, [[-2.2, 64], [2.6, 69], [-0.6, 75], [2.2, 82], [-2.6, 86]].map(([x, y]) => [x, -s * y, hinein])) }, // prettier-ignore
        });
      // … und von dort sieht man die nächste Gruppe kommen. Vor dem Tor warten die Gruppen (Pessachim 5:5)
      const q = p.id === 'p-gruppen' ? s : -s;
      return station([2.4, q * 95], [0, q * 70, 13], {
        hier: q === s ? HIER.acht : HIER.gegenueber,
        dazu: { zeige: (B) => volk(B, [[-5, 89], [-2.4, 88], [6.6, 89], [8.4, 92], [-7.4, 93], [-9, 89], [10.6, 88]].map(([x, y]) => [x, q * y, q > 0 ? NORD : SUED])) }, // prettier-ignore
      });
    }
    case 'hinaus':
      return station([-1.6, -s * 52], [1, 0, 14], { hier: HIER.gegenueber });
    case 'ausgang':
      return station([1.6, -s * 158], [0, -s * 190, 2], {
        hier: HIER.gegenueber,
        dazu: {
          zeige(B) {
            volk(B, [[-3, -s * 167, hinein], [3, -s * 172, hinein], [-1.4, -s * 181, hinein]]); // prettier-ignore
            B.steh(5001, 4, -s * 165, { dreh: WEST });
          },
        },
      });
    case 'schofarot':
    case 'petachja': {
      // Opfergang-gaben.js legt das Geld in den dritten Kasten; die Kästen selbst stehen hier im äußeren Hof
      const d = [-241.6, s * 124 - 47, ha - HOEHE.nashim];
      return { ...verschoben(d, alt(), { hier: HIER.kaesten, weit: 30 }), dazu: { um: d, szene: 'schofarot' } };
    }
    case 'schau-ring':
    case 'am-ring':
    case 'am-tier':
    case 'schau-schechita':
      return verschoben(am, alt(), TIER);
    case 'schau-fleisch':
      if (art === 'cattle') return verschoben(am, alt(), TIER);
      return station([9.2, -21.4], [2.6, -18.6, hi + 2], { d: HAKENORT, hier: HIER.haken, weit: 14 });
    case 'schau-haken':
      return art === 'cattle' ? verschoben(am, alt(), TIER) : verschoben(HAKENORT, alt(), { hier: HIER.haken, weit: 14 }); // prettier-ignore
    case 'schau-holacha':
      // Beim Chatat geht der Kohen die Ostseite entlang und die Rampe hinauf: erst kommt er entgegen, dann sieht man ihm nach
      return verschoben(ALTARHOF, opfer === 'chatat' ? CHATATWEG : alt(), { hier: ['ola', 'schelamim', 'toda'].includes(dienstart(opfer)) ? HIER.dienst : HIER.heilig }); // prettier-ignore
    case 'schau-zerika': {
      const v = verschoben(ALTARHOF, alt(), { hier: HIER.dienst });
      // Im Nordosten steht man weiter draußen: Wo man im Zweiten Tempel stand, sind hier die Tische und Haken
      if (opfer !== 'chatat') v.plaetze[0] = platzAuf([21.6, -24.5], [16.4, -15.4, hi + 3.4], 0);
      return v;
    }
    case 'r-tisch':
      return station([-18, -22], [-48, 0, hu + 3], { d: ALTARHOF, hier: HIER.brote, weit: 11, dazu: { szene: 'tisch' } }); // prettier-ignore
    case 'p-duchan':
      return station([38, 1.5], [32, -14, hi + 5], { d: ALTARHOF, hier: HIER.jisrael, weit: 3 });
    case 'p-hof':
      return { ...verschoben(ALTARHOF, alt(), { hier: HIER.tisch, weit: 16, mehr: { ueberall: true } }), dazu: p.id === 'p-spuelen' ? { szene: 'spuelen' } : null }; // prettier-ignore
    case 'p-reihen':
    case 'p-jesod':
      return verschoben(ALTARHOF, alt(), { hier: HIER.tisch, weit: 16, mehr: { ueberall: true } });
    case 'jisrael':
    case 'pruefer':
    case 'm-tisch':
    case 'm-ofen': {
      const v = verschoben(JISRAEL, alt(), { hier: HIER.jisrael });
      if (p.tat === 'niederwerfen')
        v.dazu = {
          zeige(B, t) {
            const u = t > 0.6 && t < 8;
            volk(B, [[37, -9.4, WEST], [36.4, -3, WEST], [38, 1.6, WEST], [44.6, -11, WEST], [45, -1.4, WEST]], { clip: u ? 'Prostrate' : 'Pray', stand: u ? (t - 0.6) / 7.4 : null }); // prettier-ignore
          },
        };
      return v;
    }
    case 'uebergabe':
      return verschoben(ALTARHOF, alt(), { hier: ['ola', 'schelamim', 'toda'].includes(dienstart(opfer)) ? HIER.dienst : HIER.heilig }); // prettier-ignore
    case 'schau-rampe':
    case 'rampenfuss':
      return verschoben(ALTARHOF, alt(), { hier: HIER.rampe });
    default:
      return verschoben(ALTARHOF, alt(), { hier: HIER.altar });
  }
}
function platzAuf([x, y], ziel, ab) {
  const h = hoeheBei(x, y);
  return [ab, [x, y, h], ...schau(x, y, ziel, h)];
}
/** Über den Berg auf das Haus zu */
function bergweg(s, hinein) {
  return station([26, s * 262], [0, s * 150, 34], {
    hier: HIER.mauer,
    dazu: { zeige: (B) => volk(B, [[21, 250], [19, 247], [30, 244], [13, 255], [33, 251], [24, 238]].map(([x, y]) => [x, s * y, hinein])) }, // prettier-ignore
  });
}
/** Am Fest hat man alles schon, und Chatat und Ascham haben keine Begleitopfer */
const mitSiegel = (opfer) => ['ola', 'schelamim', 'toda'].includes(opfer);

// ---------- Was hier anders heißt ----------
const NAME = { nord: ['Nordtor', 'צָפוֹן'], sued: ['Südtor', 'נֶגֶב'] };
const TATEN = {
  berg: ['Alles ablegen', 7],
  'p-kommen': ['Alles ablegen', 7],
  tahara: ['Untertauchen', 2],
  'p-tahara': ['Untertauchen', 2],
  tevila: ['Untertauchen', 2],
  hekdesch: ['Das Tier weihen', 4],
  aufstuetzen: ['Mit ganzer Kraft aufstützen'],
  widui: ['Widui sprechen', 6],
  schewach: ['Worte des Lobes sprechen', 6],
  beracha: ['Den Segen sprechen', 5],
  tenufa: ['Mit dem Kohen schwingen'],
  hischtachawaja: ['Dich niederwerfen'],
  achila: ['Den Segen sprechen und essen', 6],
  'p-essen': ['Den Segen sprechen und essen', 6],
  'm-mass': ['Messen'],
  'm-belila': ['Mischen'],
  'm-lischa': ['Kneten'],
  'm-afija': ['Backen'],
  'm-petita': ['In Stücke brechen'],
  'm-jezika': ['Öl darübergießen'],
  'm-matan-lewona': ['Den Weihrauch darauflegen'],
  'm-hawaa': ['Dem Kohen geben', 5],
  'k-schofar': ['Das Geld einlegen'],
  'k-petachja': ['Die Tauben nehmen'],
  'k-uebergabe': ['Dem Kohen geben'],
};
const DUNKEL = new Set(['tahara', 'p-tahara', 'tevila']);
/** Was an diesem Punkt statt des Textes im Zweiten Tempel gilt */
// prettier-ignore
function anders(p, { opfer, frau, tor }) {
  const [hier, he] = NAME[tor],
    [drueben, heDrueben] = NAME[tor === 'nord' ? 'sued' : 'nord'],
    rein = 'Wer heute erst untergetaucht ist, wartet draußen auf den Abend.';
  switch (p.id) {
    case 'berg':
    case 'p-kommen':
      return {
        text: 'Leg Stab, Schuhe und Geldgürtel ab und wisch dir den Staub von den Füßen. So tritt man ein.',
        quelle: p.id === 'berg' ? p.quelle : 'Schemot 12:6; Berachot 9:5',
        ...(tor === 'nord' && { annahme: 'Du kommst durch das Tor Tadi. Im Zweiten Tempel benutzte man es nicht (Middot 1:3); hier geht hindurch, wer von Norden kommt.' }),
      };
    case 'aussen':
      if (mitSiegel(opfer)) return { titel: 'Mehl, Öl und Wein', text: p.text.replace(/^Geh rechts herum\. Bei Jochanan/, 'Beim Vorsteher der Siegel').replace('Bei Achija', 'Beim Vorsteher der Gussopfer') + ' Im Zweiten Tempel waren es Jochanan und Achija.', quelle: 'Schekalim 5:1, 3–4; Rambam, Klei HaMikdasch 7:9–12', annahme: null };
      if (p.ort === 'r-rechts') return { titel: 'Über den Berg', text: p.text.replace(/^Geh rechts herum, mit allen anderen\./, 'Du gehst mit allen anderen auf das Haus zu.'), quelle: 'Tehillim 122:1; Bikkurim 3:2' };
      return { titel: 'Über den Berg', text: 'Du gehst auf das Haus zu. Über den Berg nimmt man keine Abkürzung; man kommt um des Hauses willen.', quelle: 'Berachot 9:5', annahme: null };
    case 'soreg':
      return {
        titel: `Vor das äußere ${hier}`, he: `דֶּרֶךְ שַׁעַר ${he}`,
        text: `Sieben Stufen führen hinauf. Wer durch einen Toten unrein ist, und wer nicht zu Jisrael gehört, bleibt davor. Nachher gehst du durch das ${drueben} hinaus.`,
        quelle: 'Jecheskel 40:22, 26; 46:9; Kelim 1:8', annahme: 'Einen Soreg nennt Jecheskel nicht; dass die Grenze hier am Tor liegt, ist Annahme.',
      };
    case 'chel':
      return { titel: 'Durch das Tor', he: 'וְתָאֵי הַשַּׁעַר', text: 'Links und rechts liegen je drei Zellen. Leviim stehen hier auf Wache und lassen dich ein.', quelle: 'Jecheskel 40:10; 44:11', annahme: null };
    case 'nashim':
      return { titel: 'Im äußeren Hof', he: 'הֶחָצֵר הַחִיצוֹנָה', text: `Dreißig Kammern stehen ringsum auf dem Pflaster. ${rein}`, quelle: 'Jecheskel 40:17; Kelim 1:8', annahme: 'Dass für den äußeren Hof gilt, was die Mischna von der Ezrat Naschim sagt, ist Annahme.' };
    case 'tevila':
      return { annahme: 'Jecheskel nennt kein Bad. Hier liegt es im nordwestlichen Eckhof, seine Form ist Annahme.' };
    case 'stufen':
      return { titel: 'Acht Stufen hinaufsteigen', he: 'וּמַעֲלוֹת שְׁמוֹנֶה מַעֲלָו', text: 'Zum äußeren Tor waren es sieben, zum inneren sind es acht.', quelle: 'Jecheskel 40:22, 31, 37' };
    case 'nikanor':
      return {
        titel: `Im inneren ${hier}`, he: `שַׁעַר הֶחָצֵר הַפְּנִימִי ${tor === 'nord' ? 'הַצָּפוֹן' : 'הַדָּרוֹם'}`,
        ...(opfer === 'ken' ? {} : {
          text: `${tor === 'nord' ? 'In seiner Halle stehen die Tische, auf denen man Ola, Chatat und Ascham schlachtet.' : 'Das innere Osttor bleibt an Werktagen zu. Das Volk geht durch Norden und Süden.'} Von hier an bist du ernst und still.`,
          quelle: `${tor === 'nord' ? 'Jecheskel 40:39' : 'Jecheskel 46:1, 9'}; Berachot 9:5`,
        }),
      };
    case 'jisrael':
      return { titel: 'Am Platz Jisraels', ...(!frau && { text: 'Siebzehn Ellen tief, im Osten des inneren Hofs. Hier steht man; niemand sitzt.', quelle: 'Zurat Beit HaMikdasch 26; Rambam, Beit HaBechira 7:6' }) };
    case 'kohanim':
      return { titel: 'Zum Hof der Kohanim' };
    case 'schlachtort':
      return { annahme: 'Welcher Platz es ist, ist Annahme.' };
    case 'hafschat':
      return { text: p.text.replace('an die eisernen Haken an den Zwergsäulen', 'an die Haken'), quelle: `Jecheskel 40:43; ${p.quelle}` };
    case 'rechiza':
      return { text: p.text.replace('den Marmortischen zwischen den Säulen', 'den Tischen') };
    case 'asara-verlassen':
      return { titel: 'Den inneren Hof verlassen', text: `Geh langsam rückwärts hinaus, hier durch das innere ${drueben}. Man kehrt dem Heichal nicht den Rücken.`, quelle: 'Jecheskel 46:9; Joma 53a; Rambam, Beit HaBechira 7:4' };
    case 'berg-verlassen':
      return {
        titel: `Durch das ${drueben} hinaus`, he: `יֵצֵא דֶּרֶךְ שַׁעַר ${heDrueben}`,
        text: `»Er kehre nicht durch das Tor zurück, durch das er gekommen ist, sondern gehe gegenüber hinaus.« Du kamst durch das ${hier}.`,
        quelle: 'Jecheskel 46:9', annahme: 'Der Vers spricht von den Festen (Metzudat David); dass du dich auch sonst daran hältst, ist Annahme.',
      };
    case 'zubereiten':
      return { titel: 'Im Haus der Köche', he: 'בֵּית הַמְבַשְּׁלִים', text: 'In den Ecken des äußeren Hofes kochen die Diener des Hauses das Opfer des Volkes. Du hilfst mit. Auch in der Stadt darf man es zubereiten.', quelle: 'Jecheskel 46:21–24; Sewachim 5:6–7' };
    case 'm-mass':
      return { annahme: 'Der Tisch und der Ofen stehen hier am Platz Jisraels; überliefert ist nur, dass es in der Asara geschieht.' };
    case 'k-petachja':
      return { text: 'Ein Vorsteher ist über die Tauben gesetzt; von ihm bekommst du dein Paar. Im Zweiten Tempel war es Petachja, das ist Mordechai, der siebzig Sprachen verstand.', annahme: 'Wo man sie bekam, sagen die Quellen nicht; der Platz im äußeren Hof ist Annahme.' };
    case 'p-haengen':
      return { text: p.text.replace('An eiserne Haken in Wänden und Säulen.', 'An die Haken.') };
    case 'p-auszug':
      return { text: `Du gehst mit deinem Pessach durch das innere ${drueben} hinaus; die zweite Gruppe kommt herein.`, quelle: 'Pessachim 5:7; Jecheskel 46:9', annahme: 'Der Vers spricht von den Festen; dass man auch am 14. Nissan gegenüber hinausgeht, ist Annahme.' };
    case 'p-zweite':
      return { text: 'Wie die erste, so die zweite. Am Schabbat wartete im Zweiten Tempel die erste mit ihrem Fleisch auf dem Tempelberg, die zweite im Chel, bis es Nacht war.' };
    default:
      return {};
  }
}

// ---------- Die Reihenfolge ----------
/** Der Tisch mit den Siegeln steht hier erst im äußeren Hof, und gekocht wird vor dem Hinausgehen (46:24) */
function reihe(punkte, opfer) {
  const aus = punkte.map((p, punkt) => ({ ...p, punkt })),
    hinter = (id, nach) => {
      const [p] = aus.splice(aus.findIndex((q) => q.id === id), 1); // prettier-ignore
      aus.splice(aus.findIndex((q) => q.id === nach) + 1, 0, p);
    };
  if (mitSiegel(opfer)) hinter('aussen', 'nashim');
  const z = aus.find((p) => p.id === 'zubereiten');
  if (z?.gilt) {
    hinter('zubereiten', 'asara-verlassen');
    aus.find((p) => p.id === 'berg-verlassen').zeit ??= 'nachmittag';
  }
  return aus;
}

// ---------- Der Dienst ----------
/** Der Fahrplan als Dienst, wie ihn opferdienst() (opfer.js) gibt; tag = der Tag des Opfers */
export function plandienst(id, tag = null) {
  const wahl = wahlAus(id),
    { opfer, art } = wahl,
    O = OPFERART.get(opfer),
    iso = tag ?? opfertag('2026-09-20', opfer),
    punkte = fahrplanFuer(wahl),
    alle = reihe(punkte, opfer).map((p) => (p.gilt ? { ...p, ...anders(p, wahl) } : p)),
    gelten = alle.filter((p) => p.gilt),
    s = wahl.tor === 'nord' ? -1 : 1,
    phasen = phasenFuer(opfer),
    listen = new Map();
  /** Wie viele Punkte man in dieser Stunde des Tages schon hinter sich hat */
  const zeiten = gelten.map((p) => punktzeit(p, iso, opfer)),
    seit = (nr) => zeiten.slice(0, nr).filter((z) => z.iso === zeiten[nr].iso && z.von === zeiten[nr].von).length;
  const schritte = gelten.map((p, nr) => {
    const { ort, plaetze, dazu } = stationFuer(p, { opfer, art, s }),
      [tat, lang] = wahl.frau && p.id === 'tenufa' ? [] : (TATEN[p.id] ?? []),
      wann = zeiten[nr],
      halt = max(wann.von * 3600, min(wann.von * 3600 + 15 * seit(nr), wann.bis * 3600 - 60)),
      dauert = lang ?? (p.id === 'zubereiten' ? 8 : p.id === 'aussen' && mitSiegel(opfer) ? 6 : dauer(p.id, wahl)),
      [, steht, w, neigung] = plaetze[0];
    return {
      nr,
      id: p.id,
      plan: true,
      punkt: p.punkt,
      ort,
      plaetze,
      dazu,
      wann,
      zeit: { halt, ende: halt + dauert },
      platz: [steht[0] - ort.d[0], steht[1] - ort.d[1], steht[2] - ort.d[2]],
      steht,
      w,
      neigung,
      dauer: dauert,
      hof: imHof(steht[1] - ort.d[1]) && ort.fern,
      neigt: p.tat === 'niederwerfen',
      // Im inneren Hof sieht man auch, was die anderen dort tun
      mitTag: abs(steht[0]) < 50 && abs(steht[1]) < 53,
      get liste() {
        return listen.get(wann.iso) ?? listen.set(wann.iso, schedule(tagesplan(wann.iso))).get(wann.iso);
      },
      roh: {
        id: p.id,
        titel: p.titel,
        he: p.he,
        spruch: p.he2 ?? null,
        text: p.text,
        quelle: p.quelle,
        annahme: p.annahme ?? null,
        kapitel: phasen.findIndex((q) => q.id === p.phase) + 1,
        tat: p.id === 'zubereiten' ? 'Umrühren helfen' : p.id === 'aussen' && mitSiegel(opfer) ? 'Das Siegel bezahlen' : tat, // prettier-ignore
        geste: p.id === 'zubereiten' ? SZENEN.kochen.geste : null,
        schau: p.id === 'zubereiten' ? SZENEN.kochen.schau.map((v, i) => v - ort.d[i]) : null,
        dunkel: DUNKEL.has(p.id),
        waehlt: (p.waehlt || /^(p-)?tier$/.test(p.id)) && O.tiere.length > 1,
      },
    };
  });
  return {
    id,
    iso,
    plan: wahl,
    punkte,
    /** Alle Punkte in der Folge dieses Hauses, auch die entfallenen mit ihrem Grund */
    alle: alle.map((p) => ({ id: p.id, titel: p.titel, gilt: p.gilt, grund: p.grund, kapitel: phasen.findIndex((q) => q.id === p.phase) + 1 })), // prettier-ignore
    dienst: {
      name: `Fahrplan · ${O.name}`,
      titel: `Fahrplan · ${O.name}`,
      he: O.he,
      hinweis: `${O.deutsch}, ${TIERNAME[art]}. Du kommst durch das ${NAME[wahl.tor][0]}. Kreuz an, was getan ist; der Name eines Punktes führt dich hin.`, // prettier-ignore
      KAPITEL: phasen.map((p, i) => ({ nr: i + 1, name: p.name, he: p.he })),
      SCHLUSS: {
        text: `Alles ist getan, vom Entschluss bis zur Heimkehr. ${O.name} ist dargebracht.`,
        quelle: O.quelle,
      },
      schritte: schritte.map((q) => q.roh),
    },
    liste: null,
    schritte,
    stunde: () => null,
    gibt: () => true,
    /** Steht die Gruppe im Hof, sind seine Tore zu (Pessachim 5:5) */
    toreZu(nr) {
      const n = (k) => schritte.findIndex((q) => q.id === k);
      return opfer === 'pessach' && nr >= n('p-tore-zu') && nr < n('p-tore-auf');
    },
  };
}
/** An welchem seiner Plätze man s Sekunden nach dem Beginn steht */
export const platzBei = (schritt, s) =>
  max(
    0,
    schritt.plaetze.findLastIndex(([ab]) => ab <= max(0, s)),
  );
