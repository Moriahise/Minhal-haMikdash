// Der Weg des Pilgers im Rechenkern (Dienstblatt: src/dienste/pilgerweg.js; Berachot 9:5; Middot 2:2–3; Tamid 7:3).
// Man wählt, wer man ist. Davon hängt ab, wie herum man geht und wie weit man hineinkommt (zugang.js). Der Weg besteht aus
// Stationen; zu jeder geht man selbst oder lässt sich führen, und dort ist genau eine Sache zu tun.
// Reine Rechnung. Alles, was sich die Rolle merkt, steht in k.zustand.pilger. Ereignisse:
//   station { id } (macht sich dorthin auf) · da { id, d } · getan { was } · sagt { satz: 'frage' | 'antwort' | 'wunsch' }
//   · gefragt · angehalten { regel } · voraus { id } · ende
import { LINKS } from '../../dienste/pilgerweg.js';
import { ORTE } from '../../dienste/schema.js';
import { GEHEN, SCHRITT } from '../kern.js';
import { mitZugang, zugangsregel } from '../zugang.js';

export const ICH = 'ich';
const NORD = Math.PI,
  WEST = -Math.PI / 2,
  OST = Math.PI / 2;

/**
 * Als wer man kommt. mensch = für die Zugangsregeln; links = Grund, links herum zu gehen (Schlüssel aus LINKS);
 * bis = Station, bis zu der er hineingeht.
 */
export const PERSONEN = [
  { id: 'jisrael', name: 'Jisrael', zusatz: 'bis in den Hof Jisraels', mensch: { herkunft: 'jisrael' }, bis: 'hof' },
  {
    id: 'jisraelitin',
    name: 'Jisraelitin',
    zusatz: 'bis vor Schaar Nikanor',
    mensch: { herkunft: 'jisrael', frau: true },
    bis: 'nikanor',
  },
  {
    id: 'mechussar',
    name: 'Das Sühnopfer fehlt noch',
    zusatz: 'steht im Tor Nikanor',
    mensch: { herkunft: 'jisrael', zustand: 'mechussar' },
    bis: 'nikanor',
  },
  {
    id: 'tewul-jom',
    name: 'Heute untergetaucht (Tewul Jom)',
    zusatz: 'bis in den Chel',
    mensch: { herkunft: 'jisrael', zustand: 'tewul-jom' },
    bis: 'chel',
  },
  {
    id: 'met',
    name: 'Unrein durch einen Toten',
    zusatz: 'auf den Berg, nicht in den Chel',
    mensch: { herkunft: 'jisrael', zustand: 'met' },
    bis: 'soreg',
  },
  {
    id: 'fremder',
    name: 'Besucher aus den Völkern',
    zusatz: 'betet vor dem Soreg',
    mensch: { herkunft: 'nichtjude' },
    bis: 'soreg',
  },
  {
    id: 'trauer',
    name: 'Trauernder',
    zusatz: 'wird gefragt und getröstet',
    mensch: { herkunft: 'jisrael' },
    links: 'trauer',
    bis: 'nashim',
  },
  {
    id: 'krank',
    name: 'Ein Kranker zu Hause',
    zusatz: 'man wünscht ihm Erbarmen',
    mensch: { herkunft: 'jisrael' },
    links: 'krank',
    bis: 'nashim',
  },
  {
    id: 'verlust',
    name: 'Etwas verloren',
    zusatz: 'man wünscht den ehrlichen Finder',
    mensch: { herkunft: 'jisrael' },
    links: 'verlust',
    bis: 'nashim',
  },
  {
    id: 'bann',
    name: 'Im Bann (Menudde)',
    zusatz: 'man wünscht ihm die Rückkehr',
    mensch: { herkunft: 'jisrael' },
    links: 'bann',
    bis: 'nashim',
  },
];
export const PERSON = new Map(PERSONEN.map((p) => [p.id, p]));

const M_OST = ORTE['soreg-ost'].y;
const platz = (id, d) => [ORTE[id].x, ORTE[id].y, d];
/**
 * Stationen: ort = [x, y, Blick]; ueber = Punkte auf dem Weg dorthin, damit man rechts herum oder links herum geht;
 * tut = was dort zu tun ist (Schlüssel aus TATEN); durchgang = nur ein Punkt, an dem man vorbeikommt.
 */
const HINEIN_O = [
    [188.4, 362],
    [196, 344],
    [366, 330],
    [366, 150],
  ],
  WESTEN = [
    [-62, 340],
    [-62, -78],
    [150, -78],
    [366, -78],
  ];
/** Die Stationen einer Person, der Reihe nach */
export function stationenFuer(person) {
  const p = PERSON.get(person),
    links = !!p.links;
  const tor = links ? 'chulda-west' : 'chulda-ost',
    aus = links ? 'chulda-ost' : 'chulda-west';
  const liste = [
    { id: 'tor', ort: platz(tor + '-aussen', NORD), tut: 'ablegen' },
    links
      ? { id: 'begegnung', ort: platz('halle-sued', WEST), ueber: [[108.4, 362], [100, 346]], tut: 'antworten' } // prettier-ignore
      : null,
    {
      id: 'soreg',
      ort: platz('soreg-ost', WEST),
      ueber: links ? WESTEN : HINEIN_O,
      tut: p.id === 'fremder' ? 'beten' : 'dank',
    },
  ];
  const tiefe = ['soreg', 'chel', 'nashim', 'nikanor', 'hof'].indexOf(p.bis);
  if (tiefe === 1) liste.push({ id: 'chel', ort: platz('chel-ost', WEST), tut: 'beten' });
  if (tiefe === 2) liste.push({ id: 'nashim', ort: platz('nashim', WEST), tut: 'beten' });
  if (tiefe === 3) liste.push({ id: 'nikanor', ort: platz('nikanor-stufen', WEST), tut: 'tekia' });
  if (tiefe === 4)
    liste.push(
      { id: 'hof', ort: platz('jisrael-mitte', WEST), tut: 'tekia' },
      { id: 'rueckwaerts', ort: platz('nikanor-stufen', WEST), blick: WEST, tut: null },
    );
  liste.push({
    id: 'ausgang',
    ort: platz(aus + '-aussen', 0),
    // Der Kreis schließt sich: wer rechts herum ging, geht im Norden und Westen weiter; wer links herum kam, im Osten.
    ueber: links ? [[366, M_OST], [366, 330], [196, 344], [188.4, 362]] : [[366, M_OST], [366, -78], [-62, -78], [-62, 340], [104, 344], [108.4, 362]], // prettier-ignore
    tut: 'ende',
  });
  return liste.filter(Boolean);
}

/** Dauer der Handlungen in Sekunden (Dienstblatt, dauerAnnahme) und die Bewegung dazu */
const TATEN = {
  ablegen: { dauer: 4, clip: 'Work' },
  abwischen: { dauer: 3, clip: 'Work' },
  dank: { dauer: 7, clip: 'Prostrate' },
  niederwerfen: { dauer: 7, clip: 'Prostrate' },
  beten: { dauer: 8, clip: 'Pray' },
};
const DA = 2.6, // so nah gilt eine Station als erreicht
  VORAUS = 26, // so weit vor der Station setzt einen »Vorausgehen« ab
  WEIT = 60, // ab hier lohnt es sich
  FALSCH = { x: 150, y: 170 }, // südlich der Höfe und westlich davon: Wer hier geht, geht links herum
  TOR_INNEN = 386, // bis hierher kommt man mit Stab und Schuhen
  TEKIA = 11, // Sekunden, in denen sich das Volk niederwirft
  GEDULD = 45, // nach so vielen Sekunden kann man auch ohne Tekia gehen
  REDET = 3.4;
const rund = (v) => Math.round(v * 4096) / 4096;
const weit = (a, [x, y]) => Math.sqrt((a.x - x) * (a.x - x) + (a.y - y) * (a.y - y));

/**
 * @param o.person Kennung aus PERSONEN
 * @param o.kammern nach welcher Meinung die Kammern der Asara liegen
 * @returns für erzeugeKern(); gelaende(g) = dasselbe Gelände mit den Grenzen, die für diese Person gelten
 */
export function erzeugePilger({ person = 'jisrael', kammern = 'mischna' } = {}) {
  const p = PERSON.get(person),
    links = p.links ? LINKS[p.links] : null,
    stationen = stationenFuer(person),
    [x0, y0, d0] = stationen[0].ort,
    menschen = { [ICH]: p.mensch },
    grenze = zugangsregel(menschen, kammern);
  const waechter = (id, ort, dx, dy, d) => ({
    id,
    rolle: 'leviguard',
    x: ORTE[ort].x + dx,
    y: ORTE[ort].y + dy,
    d,
  });
  const figuren = [
    { id: ICH, art: 'spieler', steuert: 'spieler', rolle: 'visitor', frau: !!p.mensch.frau, x: x0, y: y0, d: d0 },
    waechter('t1', links ? 'chulda-west' : 'chulda-ost', 3.6, -1, 0),
    waechter('t2', 'soreg-ost', -5, -9, OST),
    waechter('t3', 'nikanor-stufen', -2, -12, OST),
    // Zwei, die rechts herum gehen und schon fast herum sind; sie fragen, wer ihnen links herum entgegenkommt.
    { id: 'b1', rolle: 'visitor', x: 18, y: 338, d: OST },
    { id: 'b2', rolle: 'visitor', frau: false, x: 15.6, y: 341, d: OST },
  ];
  const merke = (k, werte) => Object.assign(k.zustand.pilger, werte);
  const seit = (k) => (k.zustand.nr - k.zustand.pilger.ab) * SCHRITT;
  const phase = (k, was) => merke(k, { phase: was, ab: k.zustand.nr });
  const schaut = (k, f, zu) => k.jetzt({ art: 'schau', wer: f.id, d: Math.atan2(zu.x - f.x, zu.y - f.y) });
  const sagt = (k, wer, satz) => k.melde('sagt', wer, { satz });

  function lege(z) {
    z.pilger = {
      person,
      nr: 0, // Station, zu der man geht oder an der man steht
      phase: 'da', // da · geht · tut · gefragt · redet · ende
      ab: z.nr,
      folgt: false, // geht von selbst
      ueber: [],
      abgelegt: false, // Stab, Schuhe, Geldgürtel
      sauber: false, // Staub von den Füßen
      halt: null, // { regel, bis }: warum man gerade nicht weiterkommt
      tekia: -1e6, // wann zuletzt geblasen wurde
      gebeugt: 0, // so oft hat man sich beim Gesang niedergeworfen
      irre: 0, // so oft ging man links herum, ohne Grund
      getan: [],
    };
  }
  /** Macht sich zur nächsten Station auf */
  function weiter(k) {
    const z = k.zustand.pilger;
    z.nr++;
    const s = stationen[z.nr];
    z.ueber = (s.ueber ?? []).map((q) => [...q]);
    z.folgt = false;
    phase(k, 'geht');
    k.melde('station', ICH, { id: s.id });
  }
  /** Wer selbst geht, muss die Punkte nicht treffen: Einer gilt als erledigt, sobald man nah genug oder schon weiter ist. */
  function streiche(f, z, ziel) {
    const l = [...z.ueber, ziel];
    for (let i = l.length - 1; i > 0; i--) if (weit(f, l[i]) < 30) return void (z.ueber = z.ueber.slice(i));
    if (z.ueber.length && weit(f, z.ueber[0]) < 4) z.ueber = z.ueber.slice(1);
  }
  function fuehre(k, f, z, s) {
    if (f.auftrag?.art === 'gehe') return void (z.folgt = false); // wer selbst geht, führt wieder selbst
    if (f.auftrag || f.tut) return;
    const ziel = z.ueber[0] ?? s.ort;
    k.jetzt({
      art: 'geheZu',
      wer: ICH,
      ziel: ziel.slice(0, 2),
      tempo: s.blick === undefined ? GEHEN : 1.5,
      d: s.blick,
    });
  }

  function regel(k) {
    const zustand = k.zustand;
    if (!zustand.pilger) lege(zustand);
    const z = zustand.pilger,
      f = zustand.figuren[ICH];
    // Mit Stab und Schuhen kommt niemand durch das Tor.
    if (!(z.abgelegt && z.sauber) && f.y < TOR_INNEN) {
      f.y = TOR_INNEN;
      f.vx = f.vy = 0;
      if (!z.halt) k.melde('angehalten', ICH, { regel: 'stab' });
      z.halt = { regel: 'stab', bis: zustand.nr + 120 };
    }
    grenze(k);
    const m = zustand.zugang[ICH];
    if (m?.gemeldet === zustand.nr) {
      // Welche Stufe ihn aufhält, weiß die Zugangsregel; hier wird nur gemerkt, dass es gerade so ist.
      z.halt = { regel: m.regel, bis: zustand.nr + 180 };
      z.folgt = false;
    }
    if (z.halt && zustand.nr > z.halt.bis) z.halt = null;
    if (z.halt) wendeZu(k, f);
    begegne(k, f, z);
    const s = stationen[z.nr]; // erst jetzt: Nach der Begegnung gilt schon die nächste
    if (z.phase === 'geht') {
      const ziel = s.ort;
      streiche(f, z, ziel);
      // Bei der Begegnung wartet niemand am Ort: Die beiden kommen einem entgegen.
      if (!z.ueber.length && weit(f, ziel) < DA && s.id !== 'begegnung') {
        phase(k, 'da');
        k.melde('da', ICH, { id: s.id, d: ziel[2] });
        z.folgt = false;
        if (f.auftrag) k.jetzt({ art: 'halt', wer: ICH });
        k.jetzt({ art: 'schau', wer: ICH, d: ziel[2] });
        if (!s.tut) return weiter(k);
        if (s.tut === 'ende') {
          phase(k, 'ende');
          k.melde('ende', ICH);
        }
      } else if (z.folgt) fuehre(k, f, z, s);
    }
    if (z.phase === 'tut' && !f.tut) {
      const was = z.tat;
      delete z.tat;
      k.melde('getan', ICH, { was });
      z.getan.push(was);
      if (was === 'ablegen') {
        z.abgelegt = true;
        z.schwelle = f.z; // auf dieser Höhe liegen die Sachen
        return phase(k, 'da');
      }
      if (was === 'abwischen') z.sauber = true;
      if (was === 'niederwerfen') {
        z.gebeugt++;
        z.tekia = -1e6; // für diese Tekia ist es getan
        return phase(k, 'da');
      }
      weiter(k);
    }
  }
  /** Der nächste Torhüter wendet sich zu, wenn er einen anhält. */
  function wendeZu(k, f) {
    for (const id of ['t1', 't2', 't3']) {
      const t = k.zustand.figuren[id];
      if (t && weit(f, [t.x, t.y]) < 26) schaut(k, t, f);
    }
  }
  /** Die beiden Entgegenkommenden: fragen, hören, wünschen Trost, gehen weiter */
  function begegne(k, f, z) {
    const b = [k.zustand.figuren.b1, k.zustand.figuren.b2];
    if (!b[0]) return;
    const falsch = f.y > FALSCH.y && f.x < FALSCH.x && f.y < 372,
      gefragt = z.getan.includes('antworten');
    if (z.phase === 'gefragt' || z.phase === 'redet') {
      for (const g of b) schaut(k, g, f);
      if (z.phase === 'redet' && seit(k) > REDET && !z.gewuenscht) {
        z.gewuenscht = true;
        k.jetzt({ art: 'tue', wer: 'b1', was: 'gruessen', dauer: 2.8, clip: 'Greet' });
        sagt(k, 'b1', 'wunsch');
      } else if (z.phase === 'redet' && seit(k) > REDET + 6) {
        delete z.gewuenscht;
        z.getan.push('antworten');
        k.melde('getan', ICH, { was: 'antworten' });
        weiter(k);
      }
      return;
    }
    // Wer rechts herum geht und schon am Soreg war, begegnet ihnen nicht mehr.
    if (!links && z.nr > 1) {
      if (weit(f, [b[0].x, b[0].y]) > 60) for (const g of b) k.jetzt({ art: 'fort', wer: g.id });
      return;
    }
    if (z.phase !== 'geht' || gefragt || !falsch) return;
    // Sie kommen ihm entgegen.
    const nah = weit(f, [b[0].x, b[0].y]);
    if (nah < 6) {
      for (const g of [...b, f]) if (g.auftrag) k.jetzt({ art: 'halt', wer: g.id });
      phase(k, 'gefragt');
      z.folgt = false;
      if (!links) z.irre++;
      k.melde('gefragt', 'b1');
      sagt(k, 'b1', 'frage');
    } else if (nah < 90)
      b.forEach((g, i) => {
        if (!g.auftrag || k.zustand.nr % 30 === 0)
          k.jetzt({ art: 'geheZu', wer: g.id, ziel: [f.x - 3.6, f.y + (i ? 2.2 : 0)], tempo: GEHEN });
      });
  }

  function tue(k, was) {
    k.jetzt({ art: 'tue', wer: ICH, was, dauer: TATEN[was].dauer, clip: TATEN[was].clip });
    k.zustand.pilger.tat = was;
    phase(k, 'tut');
  }
  const befehle = {
    pilger(f, { was }, k) {
      const z = k.zustand.pilger;
      if (!f || f.id !== ICH || !z) return 'Kein Pilger';
      const s = stationen[z.nr];
      switch (was) {
        case 'ablegen':
        case 'abwischen':
          if (z.phase !== 'da' || s.id !== 'tor') return 'Hier nicht';
          if (was === 'ablegen' ? z.abgelegt : !z.abgelegt || z.sauber) return 'Schon geschehen';
          z.halt = null;
          return void tue(k, was);
        case 'dank':
        case 'beten':
          if (z.phase !== 'da' || s.tut !== was) return 'Hier nicht';
          return void tue(k, was);
        case 'niederwerfen': // beim Gesang, solange die Tekia nachklingt
          if (z.phase !== 'da' || s.tut !== 'tekia' || !klingt(k.zustand)) return 'Es wird gerade nicht geblasen';
          return void tue(k, was);
        case 'tekia': // Das Bild meldet, dass das Volk sich niederwirft.
          if (!klingt(k.zustand)) z.tekia = k.zustand.nr;
          return;
        case 'hinausgehen':
          if (z.phase !== 'da' || s.tut !== 'tekia') return 'Hier nicht';
          weiter(k);
          z.folgt = true;
          return;
        case 'folgen': // sich führen lassen
          if (z.phase !== 'geht') return 'Hier ist noch etwas zu tun';
          z.halt = null;
          z.folgt = true;
          return;
        case 'voraus': {
          // Der Weg vergeht: kurz vor der Station, bei den Begegnenden vor ihnen
          if (z.phase !== 'geht' || (s.id === 'begegnung' && weit(f, s.ort) < WEIT)) return 'Es ist nicht mehr weit';
          const ziel = [...z.ueber, s.ort].slice(-2),
            von = z.ueber.length ? ziel[0] : [f.x, f.y],
            l = weit({ x: von[0], y: von[1] }, s.ort),
            u = Math.max(0, 1 - VORAUS / l),
            [x, y] = k.gelaende.frei?.(von[0] + (s.ort[0] - von[0]) * u, von[1] + (s.ort[1] - von[1]) * u) ?? von;
          Object.assign(f, { x: rund(x), y: rund(y), z: rund(k.gelaende.boden(x, y)), vx: 0, vy: 0, auftrag: null });
          f.d = rund(Math.atan2(s.ort[0] - x, s.ort[1] - y));
          z.ueber = [];
          z.folgt = true;
          k.melde('voraus', ICH, { id: s.id });
          return;
        }
        case 'antworten':
          if (z.phase !== 'gefragt' || !links) return 'Niemand fragt';
          sagt(k, ICH, 'antwort');
          phase(k, 'redet');
          return;
        case 'umkehren':
          if (z.phase !== 'gefragt' || links) return 'Niemand fragt';
          phase(k, 'geht');
          z.ueber = stationen[z.nr].ueber.slice(1).map((q) => [...q]);
          z.folgt = true;
          // Die beiden gehen ihres Weges.
          for (const id of ['b1', 'b2']) k.jetzt({ art: 'fort', wer: id });
          return;
        default:
          return 'Unbekannt';
      }
    },
  };
  return { figuren, regel, befehle, gelaende: (g) => mitZugang(g, menschen, kammern) };
}
const klingt = (z) => (z.nr - z.pilger.tekia) * SCHRITT < TEKIA;

/**
 * Was der Pilger gerade tun kann: die Lage in einem Wort und der eine Knopf dazu.
 * @returns {{lage: string, knopf: string|null, station: string, nah: number, frist: number|null}} knopf = Wort für den
 *   Befehl »pilger«; frist = Anteil der Zeit, die zum Niederwerfen bleibt
 */
export function lageDesPilgers(z) {
  const w = z.pilger,
    f = z.figuren[ICH];
  if (!w) return { lage: 'tor', knopf: null, station: 'tor', nah: 0, frist: null };
  const s = stationenFuer(w.person)[w.nr],
    nah = weit(f, w.ueber[0] ?? s.ort) + (w.ueber.length ? weit({ x: s.ort[0], y: s.ort[1] }, w.ueber.at(-1)) : 0),
    ist = (lage, knopf = null, frist = null) => ({ lage, knopf, station: s.id, nah, frist });
  if (w.phase === 'ende') return ist('ende');
  if (w.phase === 'gefragt') return ist(PERSON.get(w.person).links ? 'gefragt' : 'verirrt', PERSON.get(w.person).links ? 'antworten' : 'umkehren'); // prettier-ignore
  if (w.phase === 'redet') return ist('redet');
  if (w.phase === 'tut') return ist(w.tat);
  if (s.id === 'tor') {
    const knopf = w.abgelegt ? 'abwischen' : 'ablegen';
    return ist(w.halt ? 'halt' : w.abgelegt ? 'staub' : 'tor', knopf);
  }
  if (w.halt) return ist('halt', w.phase === 'geht' ? 'folgen' : null);
  if (w.phase === 'geht') {
    if (w.folgt && s.id === 'rueckwaerts') return ist('rueckwaerts');
    return ist('gehen', !w.folgt ? 'folgen' : nah > WEIT ? 'voraus' : null);
  }
  if (s.tut !== 'tekia') return ist(s.id, s.tut);
  if (klingt(z)) return ist('tekia', 'niederwerfen', 1 - ((z.nr - w.tekia) * SCHRITT) / TEKIA);
  // Wer nicht warten will, geht; angeboten wird es erst nach einer Weile.
  const lange = (z.nr - w.ab) * SCHRITT > GEDULD;
  return ist(w.gebeugt ? 'gebeugt' : 'gesang', w.gebeugt || lange ? 'hinausgehen' : null);
}
