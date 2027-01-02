// Die Nachtwache, die Runde des Isch Har HaBajit und der Morgen des Kohen mit den Losen im dritten Tempel. Regeln, Worte und
// Knöpfe sind die des Zweiten Tempels (../erleben/wache.js, kohen.js); Plätze und Wege folgen Jecheskel (kuenftig/wachorte.js).
// Hier steht, was in diesem Haus anders heißt, was Annahme ist und was man hört.
import { erzeugeKohen } from '../../kern/rollen/kohen.js';
import { erzeugeWache, lageDerWache } from '../../kern/rollen/wache.js';
import { vorEnde } from '../../kern/rollen/zug.js';
import { HOCH } from '../../kuenftig/jecheskel.js';
import { ANNAHMEN, KAMMERDINGE, KOHENHAUS, LAMPEN, POSTEN, WACHHAUS, kohengelaende, levigelaende } from '../../kuenftig/wachorte.js'; // prettier-ignore
import { lampenplatz } from '../../scene/nachtdinge.js';
import { LAGEN, erzeugeKohenspiel, zeichneAsche } from '../erleben/kohen.js';
import { erzeugeWachspiel } from '../erleben/wache.js';

const ICH = 'ich';
export const ROLLEN = {
  levi: { id: 'nachtwache', name: 'Levi auf Nachtwache' },
  isch: { id: 'nachtrunde', name: 'Isch Har HaBajit' },
  kohen: { id: 'lose', name: 'Kohen · Lose am Morgen' },
};

// ---------- Was hier anders heißt ----------
const RUNDE = ['annahme', 'Jecheskel stellt die Leviim als Wächter an die Tore des Hauses. Zahl der Wachen und Runde sind die der Mischna; wo der Prophet keinen Ort nennt, ist er gewählt.', 'Jecheskel 44:11; Middot 1:1–2'], // prettier-ignore
  KOHENORT = {
    beginn: ['annahme', 'Jecheskel zeigt die heiligen Kammern der Kohanim im Norden. Dass sie hier schlafen wie einst im Beit HaMoked und dass darunter ein Tauchbad liegt, ist angenommen.', 'Jecheskel 46:19; Middot 1:6–9'], // prettier-ignore
    pruefen: ['annahme', 'Im Zweiten Tempel trafen sich die Gruppen bei der Kammer der Chawitin am Schaar Nikanor. Hier ist es die Innenseite des inneren Osttors.', 'Tamid 1:3; Middot 1:4'], // prettier-ignore
    gasit: ['annahme', 'Eine Quaderhalle beschreibt Jecheskel nicht. Gelost wird hier im Süden des inneren Hofes.', 'Joma 25a; Middot 5:4'], // prettier-ignore
  };
const text = (lage, was) => (o) => ({ ...LAGEN[lage](o), ...was(o) });
const KOHENTEXTE = {
  lagen: {
    liegt: text('liegt', () => ({
      text: 'Du liegst auf dem Boden der Kammer der Kohanim, in deinem eigenen Gewand. Die heiligen Kleider liegen gefaltet unter deinem Kopf.',
    })),
    schluessel: text('schluessel', ({ w }) =>
      w.gruppe
        ? { text: 'Er hebt die Marmorplatte und nimmt den Schlüssel. Gleich öffnet er die Tür zum inneren Hof.' }
        : {},
    ),
    pruefen: () => ({
      text: 'Am inneren Osttor trefft ihr euch. Die anderen kommen gleich.',
      quelle: 'Tamid 1:3',
    }),
    rad: text('rad', () => ({ text: 'Das Holz knarrt. Deine Brüder hören es: »Es ist so weit!«' })),
    halt: (o) =>
      o.w.halt.regel === 'ungetaucht'
        ? {
            text: 'Zum Dienst geht niemand in den Hof, auch wer rein ist, ehe er untergetaucht ist. Das Tauchbad liegt unter dieser Kammer.',
            quelle: 'Joma 3:3; Tamid 1:1–2',
          }
        : LAGEN.halt(o),
  },
  wege: {
    tewila: () => ({
      text: 'Geh zum Abgang in der Ecke der Kammer. Unten liegt das Tauchbad, und die Lichter brennen auf beiden Seiten.',
      he: 'הַנֵּרוֹת דּוֹלְקִים מִכָּאן וּמִכָּאן',
      quelle: 'Tamid 1:1',
    }),
    pruefen: ({ gruppe, fackeln }) => ({
      text: `Deine Gruppe geht ${gruppe === 'west' ? 'zwischen Ulam und Altar nach Süden herum' : 'im Norden des Hofes nach Osten'} und sieht nach, ob alles an seinem Platz ist.${fackeln ? '' : ' Heute ohne Fackel: Es brennen Lampen vom Vorabend.'}`,
      quelle: fackeln ? 'Tamid 1:3; Rambam, Beit HaBechira 8:11' : 'Rambam, Beit HaBechira 8:11–12',
    }),
    gasit: () => ({
      text: 'Alle gehen in den Süden des inneren Hofes. Dort wird gelost.',
      quelle: 'Joma 25a; Rambam, Temidin 6:1',
    }),
  },
};

const VOR_IHM = new Set(['vor-ihm', 'gruesst', 'still', 'schlaeft', 'geweckt']),
  punkt = ([x, y]) => ({ x, y }),
  HINAB = {
    schaufel: () => [punkt(KOHENHAUS.schaufel), -0.8],
    ost: ({ d }) => [d, -0.35],
    zurueck: ({ d }) => [d, -0.5],
  },
  DANACH = { tauchen: [punkt(KAMMERDINGE.becken), -0.45], ablegen: [punkt(KOHENHAUS.haufen), -0.6] };

/**
 * @param o.rolle 'levi' | 'isch' | 'kohen'; nr = Posten (levi) oder Los (kohen)
 * @param o.ruhe Name des Tages, an dem niemand eine Fackel trägt, sonst null
 * @param o.uhr (wozu) => void: Anteil der Nacht (Wache), 'asche' oder die Nummer des Loses (Kohen)
 * @param o.ort ([Art, Satz, Stelle]) => void: zeigt, was hier angenommen ist
 * @param o.klang (name, [x, y, h]) => void; o.quelle (id, was) => void: dauernder Klang auf dem Blatt des Hauses
 * @param o.versperrt () => void: Zum angetippten Punkt führt kein Weg
 */
export async function erzeugeKernspiel({
  eltern,
  szene,
  rolle,
  nr = 0,
  ruhe,
  jomKippur,
  uhr,
  ort,
  klang,
  quelle,
  versperrt,
  beende,
}) {
  // prettier-ignore
  const bau = await szene.ladeDienst('kern'),
    kohen = rolle === 'kohen',
    fackeln = !ruhe,
    gelaende = kohen ? kohengelaende() : levigelaende(),
    boden = (x, y) => gelaende.gelaende.boden(x, y),
    uhren = new Set(),
    laeufer = new Map();
  let spiel = null,
    weg = false;

  const regeln = kohen
    ? erzeugeKohen({ los: nr, fackeln, jomKippur, haus: KOHENHAUS })
    : erzeugeWache({ rolle, posten: nr, fackeln, haus: WACHHAUS });
  const lampen = () => {
    if (!ruhe) return [];
    if (kohen) return LAMPEN.map(([x, y]) => [x, y, boden(x, y)]);
    return POSTEN.flatMap((p, i) => {
      const h = boden(p.x, p.y),
        frei = (x, y) => (gelaende.frei(x, y) && Math.abs(boden(x, y) - h) < 0.6 ? boden(x, y) : null),
        vorher = POSTEN[(i + POSTEN.length - 1) % POSTEN.length],
        gast = vorEnde(gelaende.wege.weg([vorher.x, vorher.y], [p.x, p.y]), 5),
        l = lampenplatz(p, frei, [gast.x, gast.y]);
      return l ? [[l.x, l.y, l.z]] : [];
    });
  };
  const fuss = () =>
    bau.beginne({
      regeln,
      gelaende,
      eigen: kohen,
      kammer: kohen,
      startwert: (Date.now() / 1000) | 0,
      lampen: lampen(),
      // Erst vor dem Schlachten am Morgen gehen die Tore auf (Tamid 3:7); das dritte Los ist danach
      zu: (z) => (z?.kohen?.los ?? 1) < 3,
      zeichne: kohen ? (netz, blick) => zeichneAsche(netz, bau.zustand, null, blick, { haus: KOHENHAUS, boden: HOCH.innen }) : null, // prettier-ignore
    });

  // ---------- Was man hört ----------
  const spaeter = (tu, ms) => {
    const u = setTimeout(() => (uhren.delete(u), weg || tu()), ms);
    uhren.add(u);
  };
  const bei = (f) => [f.x, f.y, f.z];
  function toene(e) {
    const f = bau.zustand.figuren[e.wer];
    if (e.art === 'klang') klang(e.klang, [e.x, e.y, e.z]);
    else if (e.art === 'beginnt' && e.was === 'stab') spaeter(() => klang('stab', bei(f)), 550);
    else if (e.art === 'beginnt' && e.was === 'heiligen') klang('wasser', bei(f));
  }
  /** Schritte der anderen, je Ellen Weg einer; ihre Fackeln knistern */
  let gehoert = 0;
  function begleite() {
    const jetzt = performance.now(),
      dt = Math.min(0.5, (jetzt - gehoert) / 1000);
    gehoert = jetzt;
    const ich = bau.zustand.figuren[ICH];
    for (const [id, f] of Object.entries(bau.zustand.figuren)) {
      const nah = Math.hypot(f.x - ich.x, f.y - ich.y) < 90;
      if (!nah) {
        if (laeufer.has(id)) (quelle(id, null), laeufer.delete(id));
        continue;
      }
      quelle(id, [f.prop].flat().includes('fackel') ? { art: 'fackel', ort: [f.x, f.y, f.z + 3] } : null);
      const v = id === ICH ? 0 : Math.hypot(f.vx, f.vy),
        mass = v > 4 ? 2.1 : 1.45,
        bisher = (laeufer.get(id) ?? 0) + v * dt;
      laeufer.set(id, bisher % mass);
      if (v > 0.4 && bisher >= mass) klang('schritt', bei(f), v);
    }
  }

  /** Der Isch Har HaBajit sieht den Wächter an, vor dem er steht, auch wenn der am Boden schläft */
  let sah = '';
  function sieh() {
    const { lage } = lageDerWache(bau.zustand, WACHHAUS),
      v = bau.zustand.figuren[`w${bau.zustand.wache.naechster}`];
    if (lage === sah) return;
    sah = lage;
    if (v && VOR_IHM.has(lage)) bau.blicke(v);
  }

  const gang = {
    get zustand() {
      return bau.zustand;
    },
    wache: bau.wache,
    kohen(was) {
      if (was === 'tauchen') klang('wasser', bei(bau.zustand.figuren[ICH]));
      bau.kohen(was);
    },
    geheZu: bau.geheZu,
    blicke: bau.blicke,
    gewand: bau.gewand,
  };
  const beginn = fuss();
  return {
    dienst: ROLLEN[rolle],
    rolle,
    nr,
    phase: 'laeuft',
    start() {
      const gemeinsam = { eltern, gang, uhr, beende };
      spiel = kohen
        ? erzeugeKohenspiel({ ...gemeinsam, kammern: null, jomKippur, fackeln, haus: KOHENHAUS, texte: KOHENTEXTE })
        : erzeugeWachspiel({ ...gemeinsam, rolle, ruhe, haus: WACHHAUS });
      bau.hoert = (e) => {
        if (weg) return;
        toene(e);
        if (e.art === 'keinWeg' && e.wer === ICH) versperrt();
        if (e.art === 'da' && e.wer === ICH && KOHENORT[e.id]) ort(KOHENORT[e.id]);
        spiel.ereignis(e);
        // Was vor einem am Boden liegt, soll man auch sehen
        if (e.art === 'da' && e.wer === ICH && e.id in HINAB) bau.blicke(...HINAB[e.id](e));
        if (e.art === 'getan' && e.wer === ICH && e.was in DANACH) bau.blicke(...DANACH[e.was]);
      };
      szene.zeige({ fuss: beginn, dienst: true }, true);
      uhr(kohen ? nr : 0);
      ort(kohen ? (nr === 1 ? KOHENORT.beginn : KOHENORT.gasit) : rolle === 'isch' ? RUNDE : ANNAHMEN[POSTEN[nr].gruppe]); // prettier-ignore
      spiel.zeige();
    },
    zeige() {
      if (weg || !spiel) return;
      begleite();
      if (rolle === 'isch') sieh();
      spiel.zeige();
    },
    /** Von hier führt der Kern: Tippen, Daumen und Tasten gehen an ihn */
    fuehrung: { geheZu: bau.geheZu, steuere: bau.steuere },
    los: () => false,
    entferne() {
      weg = true;
      for (const u of uhren) clearTimeout(u);
      for (const id of laeufer.keys()) quelle(id, null);
      bau.hoert = null;
      spiel?.entferne();
    },
  };
}
