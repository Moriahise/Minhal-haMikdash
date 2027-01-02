// Ansicht »Erleben« im dritten Tempel: zu Fuß durch das Haus nach Jecheskel, mit derselben Leiste, denselben Menüs und Griffen
// wie »Erleben« im Zweiten (../erleben). Uhr, Kalender und Dienste des Tages sind dieselben; Haus, Plätze und Karten kommen aus
// ../../kuenftig. Die Szene wird erst hier nachgeladen.
import '../menue.css';
import '../betrachten/betrachten.css';
import '../erleben/erleben.css';
import './erleben3.css';
import { ECHTZEIT, NACH_UHR, activeIndex, events, hh, modal, plan, refresh, save, setDay, sim, toast } from '../../simulation/engine.js'; // prettier-ignore
import { sunlight } from '../../simulation/tagesablauf.js';
import { jetztInJerusalem, laeuft, mitlaufend, naechsterDienst } from '../../simulation/zeit.js';
import { SONST } from '../../daten/mikwen.js';
import { GANZE_TAGE, MITDIENEN, kapitelAm } from '../../daten/mitdienen.js';
import { OPFERART, TIERNAME } from '../../daten/fahrplan.js';
import { REGEL } from '../../daten/fahrplan-regel.js';
import { opfertag } from '../../simulation/fahrplanzeit.js';
import { addDays, tagesplan } from '../../simulation/kalender.js';
import { MIKWENNAMEN } from '../../kuenftig/mikwennamen.js';
import { BLICKE } from '../../kuenftig/karten.js';
import { GIPFEL } from '../../kuenftig/hebe.js';
import { HAUS, HEILIG } from '../../kuenftig/masse.js';
import { OBEN, inKammer, nachHaus, nachWelt, setzeLernend } from '../../kuenftig/jecheskel.js';
import { RUTEBLICKE } from '../../kuenftig/rutekarten.js';
import { erzeugeTon } from '../../ton/index.js';
import { MUSIK, daempfe } from '../../ui/musik.js';
import { blaetterEintrag } from '../dienstblaetter.js';
import { zerlege } from '../erklaerung.js';
import { baueHinweis, baueLeiste } from '../betrachten/index.js';
import { datenschutz } from '../betrachten/datenschutz.js';
import { dienstmenue, tag } from '../betrachten/dienst.js';
import { neu, schalter, schreibe, seitenmenue, setze, unterseite, zeichen } from '../betrachten/hilfen.js';
import { ansichtmenue, musikmenue } from '../betrachten/mehr.js';
import { dienstname, stelleUhr } from '../betrachten/szene.js';
import { sekunden, stufe, tageFliegen, zeitmenue } from '../betrachten/zeit.js';
import { STUFE as GEWISS } from '../../kuenftig/karten.js';
import { wechsle } from '../rahmen.js';
import { schliesseTafel } from '../verwaltung/tafel.js';
import { ALLE, ladeFahrplan, ladeSchritte, naechster, rolleZu } from './dienste.js';
import { erzeugeBegleiter } from './begleiter.js';
import { erzeugeGehen } from './gehen.js';
import { KAMMERLISTE, ORTE, bezirk, stufe as heilig } from './orte.js';
import { erzeugeSpiel, gemerkt } from './spiel.js';
import { GRUPPEN, POSTEN } from '../../kuenftig/wachorte.js';
import { LOSE } from '../../dienste/vier-lose.js';
import { erzeugeFahrplanmenue } from '../erleben/fahrplanmenue.js';
import { woIsch } from '../../kuenftig/tagwache.js';

const TAKT = 250;
const WIPPEN = 'minhal_3d_wippen',
  GERAEUSCHE = 'minhal_3d_geraeusche',
  KARTE = 'minhal_3d_drittes_karte',
  PLATZ = 'minhal_3d_drittes_platz',
  PAUSEN = 'minhal_3d_drittes_pausen';
const RUHIG = matchMedia('(prefers-reduced-motion: reduce)'),
  GROB = matchMedia('(pointer: coarse)'),
  HOCHKANT = matchMedia('(max-width: 700px) and (orientation: portrait)'),
  KLEIN = matchMedia('(max-width: 700px), (max-height: 500px)');
const lies = (k) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  merke = (k, wert) => {
    try {
      localStorage.setItem(k, wert);
    } catch {
      // ohne Speicher gilt es nur für diese Sitzung
    }
  };

let T = null, // alles, was start() angelegt hat
  szene = null,
  spiel = null, // die laufende Rolle, siehe spiel.js
  ton = null,
  gang = null,
  auftrag = 0,
  begleiter = null, // »Dienst folgen«: Der Tag läuft, und man steht, wo gedient wird (begleiter.js)
  danachFolgen = false, // man ging aus »Dienst folgen« in eine Rolle und kommt danach dorthin zurück
  folgen = false, // nach dem Ende einer Rolle beginnt von selbst der nächste Dienst des Tages
  rolleUhr = null, // { iso, h }: so stand die Uhr der Rolle zuletzt
  abends = null, // in einer Rolle: Abend oder Tag, wie es zum Schritt gehört; sonst null
  letzte = '', // Bezirk, in dem man zuletzt stand
  klang = 0,
  tafelUhr = 0;

const wippt = () => (lies(WIPPEN) ? lies(WIPPEN) === 'an' : !RUHIG.matches),
  hoert = () => lies(GERAEUSCHE) !== 'aus';

// ---------- Zeit und Licht ----------
function stelleStunde(h) {
  stelleUhr(Math.round(h * 60));
  sim.h = Math.min(h, 23.999); // der Regler kennt nur ganze Minuten
  sim.speed = ECHTZEIT;
  sim.running = true;
  refresh(true);
  save();
  if (spiel) rolleUhr = { iso: sim.iso, h: sim.h };
}
/** Uhr und Licht zu einem Schritt: t = Sekunde des Tages; ohne sie nur, wenn es zur falschen Tageszeit wäre */
function stelleSchritt(t, abend, zeit) {
  if (zeit?.iso) {
    // Ein Punkt des Fahrplans: an seinem Tag irgendwann zwischen von und bis
    abends = null;
    if (sim.iso !== zeit.iso) setDay(zeit.iso, zeit.von);
    stelleStunde(sim.h >= zeit.von && sim.h <= zeit.bis ? sim.h : zeit.von);
    return lichte();
  }
  if (zeit) return stelleMikwenzeit(zeit);
  const { rise, set } = sunlight(sim.iso),
    dunkel = sim.h < rise - 0.3 || sim.h > set + 0.2;
  // Nennt der Tageslauf die Stunde, gilt ihr Licht: Vor Tagesanbruch ist es dunkel
  abends = t == null ? abend : null;
  if (t != null) stelleStunde(t / 3600);
  else if (abend !== dunkel)
    stelleStunde(abend ? Math.min(23.5, set + 1.5) : Math.max(rise + 1, Math.min(set - 1, 10)));
  lichte();
}
let vorherZeit = null; // { iso, h, speed, running }: So stand die Uhr vor dem Rundgang durch die Mikwen
/** Jede Mikwe hat ihre Stunde, wie im Zweiten Tempel: Jom Kippur bei den Tewilot, die Nacht unter dem Nordtor, sonst heller Tag */
function stelleMikwenzeit(zeit) {
  vorherZeit ??= { iso: sim.iso, h: sim.h, speed: sim.speed, running: sim.running, zeit: null };
  if (vorherZeit.zeit === zeit) return;
  vorherZeit.zeit = zeit;
  abends = null;
  const { iso, h } = vorherZeit;
  if (/^jk/.test(zeit)) {
    let tag = sim.iso;
    for (let i = 0; i < 400 && !tagesplan(tag).fest.code.includes('yk'); i++) tag = addDays(sim.iso, i);
    if (sim.iso !== tag) setDay(tag, 6);
    const e = events.find((q) => (zeit === 'jk1' ? /^Tevila 1/ : /^Tevila 4/).test(q.title));
    stelleStunde((e?.h ?? 6) + 34 / 3600);
    sim.running = false; // Die Uhr steht, solange das Tuch hängt
    refresh(true);
  } else {
    if (sim.iso !== iso) setDay(iso, h);
    const { rise, set } = sunlight(sim.iso);
    stelleStunde(zeit === 'nacht' ? rise - 2.5 : h > rise + 1 && h < set - 1.5 ? h : 9.5);
  }
  lichte();
}
function stelleUhrZurueck() {
  if (!vorherZeit) return;
  const { iso, h, speed, running } = vorherZeit;
  vorherZeit = null;
  if (sim.iso !== iso) setDay(iso, h);
  Object.assign(sim, { h, speed, running });
  refresh(true);
  save();
}
let licht = '';
function lichte() {
  const { rise, set } = sunlight(sim.iso),
    nacht = abends ?? (sim.h < rise - 0.3 || sim.h > set + 0.2),
    schabbat = plan.fest.code.includes('shabbat'),
    osttor = schabbat || plan.fest.code.includes('rc'),
    k = `${nacht}|${schabbat}|${osttor}`;
  if (k === licht) return;
  licht = k;
  szene.schalte({ nacht, schabbat, osttor });
  ton?.umgebung({ nacht: nacht ? 1 : 0 });
}

// ---------- Umhergehen ----------
function stelle(ort) {
  auftrag++;
  beendeRolle();
  szene.zeige({ fuss: { ...ort } }, true);
  letzte = '';
}
function setzeBlende(tu) {
  const { blende } = T;
  blende.classList.add('er-zu');
  setTimeout(() => {
    if (T) tu();
    blende.classList.remove('er-zu');
  }, 260);
}
/** Beim Übertreten einer Grenze: Name, was dort gilt, Stelle */
function zeigeStufe(s) {
  const { tafel } = T;
  schreibe(T.name, s.name);
  schreibe(T.he, s.he ?? '');
  schreibe(T.regel, s.regel);
  schreibe(T.quelle, s.stelle);
  tafel.classList.add('er-da');
  clearTimeout(tafelUhr);
  tafelUhr = setTimeout(() => tafel.classList.remove('er-da'), Math.max(7000, s.regel.length * 45));
}
function zeigeZiel([x, y]) {
  const p = szene.bildpunkt(x, y);
  if (!p || RUHIG.matches) return;
  const z = neu('i', 'e3-ziel');
  Object.assign(z.style, { left: `${p[0]}px`, top: `${p[1]}px` });
  z.onanimationend = () => z.remove();
  document.body.append(z);
}

// ---------- Ton ----------
/** Jeder Hof klingt wie der entsprechende im Zweiten Tempel (ton/raum.js) */
const RAUMKLANG = {
  heichal: 'heichal',
  'ulam-altar': 'asara',
  innenhof: 'asara',
  kueche: 'nashim',
  aussenhof: 'nashim',
  galerie: 'nashim',
  hofkammer: 'nashim',
};
const TIPPEN = ['pointerup', 'click', 'keydown'],
  weckeTon = () => {
    if (ton && ton.stand.zustand !== 'running') ton.starte();
  };
const klangort = ([x, y, h]) => (([a, c]) => ({ x: a, y: c, z: GIPFEL + h }))(nachWelt(x, y));
const ohr = () => {
  const g = szene.geher;
  return [g.x, g.y, (g.fest ?? GIPFEL) + 3.5, Math.PI - g.w];
};
function klinge(b) {
  clearTimeout(klang);
  if (!hoert() || !b.klang) return;
  const [name, nach, wo] = b.klang;
  ton.starte();
  ton.halteBereit(name);
  // Beim ersten Mal wird der Klang noch gerechnet, während die Handlung schon läuft: Dann kommt er, sobald er da ist
  const ende = performance.now() + nach * 1000 + 8000,
    spiele = () => {
      if (!ton) return;
      if (ton.liegtBereit(name) || performance.now() > ende) ton.einmal(name, klangort(wo));
      else klang = setTimeout(spiele, 150);
    };
  klang = setTimeout(spiele, nach * 1000);
}

// ---------- Rollen ----------
/** ab = Nummer des Schritts oder (schritte) => Nummer */
async function beginneRolle(
  id,
  { nr = 0, ab = null, getan = [], selbst = false, dienst = ALLE.get(id), lade = () => ladeSchritte(id, sim.iso) } = {},
) {
  // prettier-ignore
  const meine = ++auftrag;
  beendeRolle();
  // Schon beim Laden geht die Uhr im gewöhnlichen Gang: Im Zeitraffer wäre es sonst ein anderer Tag, bis man steht
  if (sim.speed < NACH_UHR) sim.speed = ECHTZEIT;
  T.warten.textContent = `${dienst.name} wird vorbereitet …`;
  T.warten.hidden = false;
  let folge;
  try {
    folge = await lade();
  } catch (e) {
    console.error('Rolle laden', id, e);
    if (T && meine === auftrag) {
      T.warten.hidden = true;
      toast(`${dienst.name} ließ sich nicht laden. Bitte die Verbindung prüfen.`);
    }
    return;
  }
  if (!T || meine !== auftrag) return;
  T.warten.hidden = true;
  rolleUhr = { iso: sim.iso, h: sim.h };
  spiel = erzeugeSpiel({
    eltern: T.el,
    szene,
    dienst,
    folge,
    ab: ab ? Math.max(0, ab(folge.schritte)) : nr,
    getan,
    selbst,
    ruhig: RUHIG.matches,
    stelle: stelleSchritt,
    klinge,
    ort: zeigeOrtsgrund,
    beende: () => schliesseRolle(),
    plan: folge.plan,
  });
  szene.stand.weite = folge.plan ? 1.16 : 1; // Die Plätze des Fahrplans sind für den Blickwinkel des Zweiten Tempels gewählt
  T.tafel.classList.remove('er-da');
  await spiel.start();
  zeige();
}
/**
 * Der Fahrplan mit dem eigenen Opfer: wahl = { opfer, art, frau, tor, selbst, tag, getan, nr }; bei = Kennung des Punktes, an dem es
 * weitergeht, wenn man das Tier gewechselt hat. Gibt den Tag des Opfers zurück.
 */
function beginneFahrplan(wahl) {
  const { opfer, art, frau = false, tor = 'nord', getan = [], nr = 0, bei = null, selbst = false } = wahl,
    O = OPFERART.get(opfer),
    tag = wahl.tag ?? opfertag(sim.iso, opfer),
    fest = { opfer, art, frau, tor },
    neues = O.tiere[(O.tiere.indexOf(art) + 1) % O.tiere.length];
  folgen = false;
  beginneRolle('fahrplan', {
    nr,
    ab: bei && ((s) => s.findIndex((q) => q.karte.schritt === bei)),
    getan,
    selbst,
    dienst: { id: 'fahrplan', name: `Fahrplan · ${O.name}`, titel: `Fahrplan · ${O.name}`, he: O.he, speicher: FAHRPLAN, hinweis: fahrplanhinweis(fest), grenzen: 'Zwei Festlegungen zur Reihenfolge: Man taucht unter, bevor man den Hof betritt (Joma 3:3), und verbrennt das Übrige erst nach der Nacht in Jerusalem (Wajikra 7:17). Zum Lernen gedacht; über die Ausführung entscheiden die Lehrer der Halacha.' }, // prettier-ignore
    lade: async () => {
      const folge = await ladeFahrplan(fest, tag);
      return {
        ...folge,
        plan: {
          wahl: { ...fest, ...(REGEL.has(opfer) && { tag }) },
          alle: folge.alle,
          naechstesTier: TIERNAME[neues],
          anderesTier: (stand) => beginneFahrplan({ ...fest, art: neues, tag, ...stand }),
        },
      };
    },
  });
  return tag;
}
const FAHRPLAN = 'minhal_3d_drittes_fahrplan',
  fahrplanhinweis = ({ opfer, art, tor }) => `${OPFERART.get(opfer).deutsch}, ${TIERNAME[art]}. Du kommst durch das ${tor === 'nord' ? 'Nordtor und gehst durch das Südtor' : 'Südtor und gehst durch das Nordtor'} hinaus (Jecheskel 46:9). Kreuz an, was getan ist; der Name eines Punktes führt dich hin.`; // prettier-ignore
/** Die Seiten »Mit einem Opfer«: dieselben wie im Zweiten Tempel, dazu von welcher Seite man kommt */
const opfermenue = erzeugeFahrplanmenue({
  speicher: FAHRPLAN,
  beginne: beginneFahrplan,
  tore: [
    ['nord', 'Von Norden', 'durch das Nordtor herein, durch das Südtor hinaus (Jecheskel 46:9)'],
    ['sued', 'Von Süden', 'durch das Südtor herein, durch das Nordtor hinaus'],
  ],
  dazu: (gehe) => [
    {
      ...unterseite(ALLE.get('pilger').name, '', gehe, 'pilger', 'Kurz und zum Zusehen'),
      unterzeile: ALLE.get('pilger').zusatz,
    },
  ],
});

// ---------- Rollen, die der Rechenkern führt: Nachtwache, Runde mit Fackeln, Lose ----------
/** An diesen Tagen wird keine Fackel getragen (Dienstblatt Nachtwache, Gerät »Fackeln«) */
const ohneFeuer = () => (plan.fest.shabbat ? 'Schabbat' : plan.fest.code.includes('yk') ? 'Jom Kippur' : null);
/** Die Nacht nach Mitternacht, damit der Tag derselbe bleibt: 0 = eine halbe Stunde danach, 1 = Morgengrauen */
const stelleNacht = (anteil) => {
  const morgen = sunlight(sim.iso).rise - 1.2; // Amud HaSchachar
  stelleStunde(0.5 + (morgen - 0.5) * anteil);
  lichte();
};
/** Wann die Tagesordnung etwas ansetzt; ohne Treffer null (an Jom Kippur gibt es nur das erste Los) */
const zeitVon = (muster) => events.find((e) => muster.test(e.title))?.h ?? null;
const ZEIT_DES_LOSES = [null, /Payis 1/, /Payis 2/, /Payis 3/, /Payis 3/];
const stelleKohenzeit = (wozu) => {
  stelleStunde(zeitVon(wozu === 'asche' ? /Terumat HaDeshen$/ : ZEIT_DES_LOSES[wozu]) + (wozu === 4 ? 0.05 : 0));
  lichte();
};
/** rolle = 'levi' (nr = Posten), 'isch' oder 'kohen' (nr = Los) */
async function beginneKern(rolle, nr = 0) {
  const meine = ++auftrag;
  folgen = false;
  beendeRolle();
  if (sim.speed < NACH_UHR) sim.speed = ECHTZEIT;
  T.warten.textContent = `${rolle === 'kohen' ? 'Der Morgen' : 'Die Nacht'} wird vorbereitet …`;
  T.warten.hidden = false;
  let neues;
  try {
    const { erzeugeKernspiel } = await import('./kernspiel.js');
    neues = await erzeugeKernspiel({
      eltern: T.el,
      szene,
      rolle,
      nr,
      ruhe: ohneFeuer(),
      jomKippur: plan.fest.code.includes('yk'),
      uhr: rolle === 'kohen' ? stelleKohenzeit : stelleNacht,
      ort: zeigeOrtsgrund,
      klang: (name, wo, tempo) => hoert() && ton?.einmal(name, { ...klangort(wo), ...(tempo && { tempo }) }),
      quelle: (id, was) => ton?.quelle(`kern-${id}`, was && { art: was.art, ...klangort(was.ort) }),
      versperrt: keinWeg,
      beende: () => schliesseRolle(),
    });
  } catch (e) {
    console.error('Rolle laden', rolle, e);
    if (T && meine === auftrag) {
      T.warten.hidden = true;
      toast('Diese Rolle ließ sich nicht laden. Bitte die Verbindung prüfen.');
    }
    return;
  }
  if (!T || meine !== auftrag) return;
  T.warten.hidden = true;
  for (const k of ['stab', 'wasser', ...(rolle === 'kohen' ? ['rad'] : [])]) ton.halteBereit(k);
  spiel = neues;
  rolleUhr = { iso: sim.iso, h: sim.h };
  szene.stand.weite = 1.16; // derselbe Blickwinkel wie im Zweiten Tempel
  T.tafel.classList.remove('er-da');
  spiel.start();
  zeige();
}
const keinWeg = () => toast('Dorthin führt von hier kein Weg. Unter »Ort« kommst du überallhin.');
const postenmenue = () =>
  GRUPPEN.flatMap(([gruppe, name]) =>
    POSTEN.flatMap((p, i) =>
      p.gruppe !== gruppe
        ? []
        : [
            {
              text: p.name,
              unterzeile: p.quelle,
              gruppe: name,
              aktiv: spiel?.rolle === 'levi' && spiel.nr === i,
              handlung: true,
              wahl: () => beginneKern('levi', i),
            },
          ],
    ),
  );
const losmenue = () =>
  LOSE.map((l, i) => {
    const zu = zeitVon(ZEIT_DES_LOSES[i + 1]) === null;
    return {
      text: l.name,
      unterzeile: zu ? 'heute dient der Kohen Gadol allein' : l.dienst,
      gruppe: i ? 'Gleich zum Los im inneren Hof' : 'Von der Nacht an: Tauchbad, Rundgang mit Fackeln, Los',
      gesperrt: zu,
      handlung: true,
      wahl: () => beginneKern('kohen', i + 1),
    };
  });

/** Warum der Schritt hier geschieht: dieselbe Tafel wie beim Übertreten einer Grenze */
function zeigeOrtsgrund([art, text, stelle]) {
  if (!spiel) return;
  zeigeStufe({ name: GEWISS[art] ?? 'Ort', he: '', regel: text, stelle: stelle ?? '' });
}
/** Wer aus »Dienst folgen« in eine Rolle ging, folgt nach ihrem Ende weiter */
function schliesseRolle() {
  const weiter = danachFolgen;
  beendeRolle();
  if (weiter) beginneFolgen();
}
function beendeRolle() {
  beendeFolgen();
  danachFolgen = false;
  if (!spiel) return;
  clearTimeout(klang);
  const alt = spiel;
  spiel = rolleUhr = abends = null;
  alt.entferne();
  szene.stand.weite = 1;
  T.tafel.classList.remove('er-da');
  stelleUhrZurueck();
  // Dort weitergehen, wo man steht; vom Altar, einer Leiter oder aus einer Mikwe beginnt man wieder im Hof
  const eigen = szene.dienst?.an && szene.dienst.raum;
  if (szene.stand.zuFuss && (eigen || !szene.los()))
    szene.zeige({ fuss: { ...ORTE.find((o) => o.id === 'jisrael').ort } }, true);
  if (szene.dienst) szene.dienst.an = false;
  szene.messe();
  letzte = bezirk(szene.geher.x, szene.geher.y);
  lichte();
}
const datum = (iso) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('de', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }); // prettier-ignore
/** Weitermachen, wo man war, von vorn oder bei einem Kapitel; wie im Zweiten Tempel */
function wahlDienst(id) {
  const dienst = ALLE.get(id),
    zu = dienst.gesperrt(sim.iso),
    w = gemerkt(dienst.speicher);
  if (zu) {
    const morgen = naechster(dienst, sim.iso);
    return [
      { text: 'Heute nicht', unterzeile: zu, gesperrt: true },
      ...(morgen
        ? [
            {
              text: 'Zum nächsten Tag mit diesem Dienst',
              unterzeile: datum(morgen),
              handlung: true,
              wahl: () => (beendeRolle(), setDay(morgen, sim.h), beginneRolle(id, w ?? {})),
            },
          ]
        : []),
    ];
  }
  const schritte = dienst.eigenes ? null : dienst.schritteAm(sim.iso),
    kapitel = (dienst.eigenes ? dienst.KAPITEL : kapitelAm(dienst, sim.iso)).filter((k) => !schritte || schritte.some((s) => s.kapitel === k.nr)); // prettier-ignore
  return [
    ...(w && (w.nr > 0 || w.getan.length)
      ? [{ text: 'Weitermachen', unterzeile: `${w.getan.length} Schritte getan`, handlung: true, wahl: () => beginneRolle(id, w) }] // prettier-ignore
      : []),
    { text: 'Von vorn beginnen', unterzeile: dienst.beginn, handlung: true, wahl: () => beginneRolle(id, { selbst: w?.selbst }) }, // prettier-ignore
    ...(kapitel.length > 1 ? kapitel : []).map((k) => ({
      text: k.name,
      unterzeile: dienst.eigenes ? null : dienst.stelle?.(k),
      gruppe: 'Bei einem Kapitel beginnen',
      handlung: true,
      wahl: () => beginneRolle(id, { ...(w ?? {}), ab: (s) => s.findIndex((q) => q.kapitel === k.nr) }),
    })),
  ];
}

// ---------- Der Tag, der von selbst läuft ----------
const pausenweg = () => lies(PAUSEN) !== 'nein';
function beendeFolgen() {
  begleiter?.entferne();
  begleiter = null;
}
/** jetzt: Die Uhr geht auf die Stunde in Jerusalem und läuft mit ihr mit; i = Dienst der Tagesliste */
function beginneFolgen({ jetzt = false, i = null } = {}) {
  auftrag++;
  folgen = false;
  beendeRolle();
  if (jetzt) jetztInJerusalem();
  else if (i != null) stelleStunde(events[i].h);
  if (sim.speed < NACH_UHR) sim.speed = ECHTZEIT;
  if (!sim.running) sim.running = true;
  refresh(true);
  save();
  T.warten.hidden = true;
  T.tafel.classList.remove('er-da');
  begleiter = erzeugeBegleiter({
    eltern: T.el,
    szene,
    ruhig: RUHIG.matches,
    woIsch: () => woIsch(sim.iso, sim.h * 3600),
    springe(n) {
      if (events[n]) stelleStunde(events[n].h);
      else {
        // Nach der Nacht beginnt der nächste Tag dort, wo die Ersten zum Los aufstehen
        setDay(addDays(sim.iso, 1), 0);
        stelleStunde((events[1] ?? events[0]).h);
      }
      lichte();
      begleiter?.zeige();
    },
    vor: (sek) => (stelleStunde(Math.min(23.999, sim.h + sek / 3600)), lichte()),
    ruhe: () => !!ohneFeuer(),
    rolle: (e) => (losVon(e) ? 'Lose' : (ALLE.get(rolleZu(e, sim.iso))?.name ?? null)),
    mittun: (n) => (zeigeDienst(n), (danachFolgen = true)),
    ueberspringt: pausenweg,
    beende: () => (beendeFolgen(), zeige()),
  });
  lichte();
  zeige();
}
/** Trompeten, Magrefa und Schofar des laufenden Tages, jeder Ruf einmal und von dort, wo geblasen wird */
const erklungen = new Set();
let klangtag = '';
function hoereTag() {
  const bild = szene.tagbild;
  if (!bild?.an || spiel || !hoert() || !sim.running || sim.speed < NACH_UHR) return;
  if (klangtag !== sim.iso) (erklungen.clear(), (klangtag = sim.iso));
  for (const k of bild.klaenge()) {
    ton.halteBereit(k.art);
    if (k.x == null) continue;
    const id = `${k.art} ${Math.round(k.beginn)}`;
    // Gleich nach einem Sprung der Uhr ist der Klang noch nicht gerechnet: Dann kommt er einen Atemzug später
    if (!(k.seit >= 0 && k.seit < 5) || erklungen.has(id) || !ton.liegtBereit(k.art)) continue;
    erklungen.add(id);
    ton.einmal(k.art, { ...klangort([k.x, k.y, k.h]), ...(k.laut && { laut: k.laut }) });
  }
}

// ---------- Der Tag ----------
const laufend = () => events[activeIndex()];
/** Wird in diesem Dienst gelost? Dann lost man mit; nur »Dienst für Dienst« zeigt weiter den Dienst am Altar */
const losVon = (e) => +(/Payis ([123])/.exec(e.title)?.[1] ?? 0);
/** Ein Dienst aus der Tagesliste: Die Uhr springt hin, und man steht dort, wo er geschieht */
function zeigeDienst(i, selbst = false) {
  const e = events[i];
  if (!e) return;
  beendeRolle();
  if (!selbst && losVon(e)) return void beginneKern('kohen', losVon(e));
  const id = rolleZu(e, sim.iso);
  stelleStunde(e.h);
  if (id) return void beginneRolle(id, { selbst, ab: id === 'tamid' ? (s) => s.findLastIndex((q) => q.stunde != null && q.stunde <= e.h * 3600 + 1) : null }); // prettier-ignore
  beginneFolgen({ i });
}
function zeigeTag(iso, name) {
  beendeRolle();
  setDay(iso, sunlight(iso).rise + 0.4);
  if (sim.speed < NACH_UHR) sim.speed = ECHTZEIT;
  refresh(true);
  save();
  lichte();
  toast(name);
}
/** Dienst für Dienst: der nächste auf der Liste, für den es eine Rolle gibt und der nicht eben dran war */
function naechsterVonSelbst() {
  const war = spiel?.dienst.id,
    ab = activeIndex();
  const i = events.findIndex((e, n) => n > ab && ![null, war].includes(rolleZu(e, sim.iso)));
  if (i >= 0) return zeigeDienst(i, true);
  folgen = false;
  beendeRolle();
  toast('Das war der letzte Dienst dieses Tages.');
}
const DIENSTE = {
  laufend,
  zeige: zeigeDienst,
  tag: zeigeTag,
  heute: () => (beendeRolle(), jetztInJerusalem(), lichte()),
  unterzeile: (e) => {
    const id = rolleZu(e, sim.iso);
    if (losVon(e)) return 'mittun: Kohen · Lose am Morgen';
    return id ? `mittun: ${ALLE.get(id).name}` : 'zusehen';
  },
  dazu: () => [
    {
      text: 'Schechita und Blutdienst',
      unterzeile: 'von Anfang an, zu jeder Uhrzeit',
      gruppe: null,
      handlung: true,
      gesperrt: !!ALLE.get('tamid').gesperrt(sim.iso),
      wahl: () => beginneRolle('tamid', { ab: (s) => s.findIndex((q) => q.karte.schritt === 'schechita') }),
    },
  ],
  vonSelbst: () => [
    {
      text: 'Jetzt in Jerusalem',
      unterzeile: 'Was zu dieser Stunde im Tempel wäre, im Gang der wirklichen Uhr',
      gruppe: 'Von selbst',
      aktiv: !!begleiter && mitlaufend(),
      wahl: () => beginneFolgen({ jetzt: true }),
    },
    {
      text: 'Dienst folgen',
      unterzeile: 'Der ganze Tag läuft, und du stehst immer dort, wo gedient wird',
      gruppe: 'Von selbst',
      aktiv: !!begleiter,
      bleibtOffen: true,
      wahl: () => (begleiter ? (beendeFolgen(), zeige()) : beginneFolgen()),
    },
    {
      text: 'Pausen überspringen',
      unterzeile: 'Ist ein Dienst getan, beginnt gleich der nächste; nicht bei »Jetzt in Jerusalem«',
      gruppe: 'Von selbst',
      aktiv: pausenweg(),
      bleibtOffen: true,
      wahl: () => merke(PAUSEN, pausenweg() ? 'nein' : 'ja'),
    },
    {
      text: 'Dienst für Dienst mittun',
      unterzeile: 'Rolle um Rolle; nur an Fragen wartet der Tag auf dich',
      gruppe: 'Von selbst',
      aktiv: folgen,
      bleibtOffen: true,
      wahl: () => {
        folgen = !folgen;
        if (!folgen) return;
        const i = activeIndex();
        if (rolleZu(events[i], sim.iso)) zeigeDienst(i, true);
        else naechsterVonSelbst();
      },
    },
  ],
};

// ---------- Mikwen ----------
const mikwenmenue = () => {
  const w = gemerkt(ALLE.get('mikwen').speicher),
    hier = spiel?.dienst.id === 'mikwen' ? spiel.schritt?.kapitel : null;
  return [
    ...(w && !hier && (w.nr > 0 || w.getan.length)
      ? [{ text: 'Weitermachen', unterzeile: `${w.getan.length} Schritte getan`, handlung: true, wahl: () => beginneRolle('mikwen', w) }] // prettier-ignore
      : []),
    ...MIKWENNAMEN.map((m) => ({
      text: m.name,
      unterzeile: m.wer,
      gruppe: 'Hingehen',
      aktiv: hier === m.nr,
      handlung: true,
      wahl: () => beginneRolle('mikwen', { ...(w ?? {}), ab: (s) => s.findIndex((q) => q.kapitel === m.nr) }),
    })),
    ...SONST.map((s) => ({
      text: s.name,
      unterzeile: s.stelle,
      gruppe: 'Was sonst im Mikdasch untertaucht',
      handlung: true,
      wahl: () => zeigeStufe({ ...s, regel: s.regel.replace(', den das Modell zeigt,', '') }),
    })),
  ];
};

// ---------- Ort ----------
const messe = (halt) => beginneRolle('messrute', { ab: () => RUTEBLICKE.findIndex((b) => b.id === halt) });
const kammermenue = () =>
  KAMMERLISTE.map((k) => ({
    text: k.name,
    unterzeile: k.grund ?? k.stelle,
    gruppe: k.gruppe,
    gesperrt: !!k.grund,
    handlung: true,
    wahl: () => (k.halt ? messe(k.halt) : stelle(k.platz)),
  }));
/** Was weiter weg liegt, zeigt »Künftiges Jerusalem« mit Straßen, Bahn und Karte */
function hinueber(blick) {
  let wahl = {};
  try {
    wahl = JSON.parse(lies('minhal_3d_kuenftig')) ?? {};
  } catch {
    // war nichts gemerkt
  }
  merke('minhal_3d_kuenftig', JSON.stringify({ ...wahl, blick }));
  wechsle('kuenftig');
}
const UMGEBUNG = ['schiloach', 'strom-quelle', 'kohanim', 'levi'].map((id) => BLICKE.find((b) => b.id === id)),
  DRUEBEN = ['saal-rat', 'stadt', 'land'].map((id) => BLICKE.find((b) => b.id === id)).filter(Boolean);
const HERKUNFT = { kohen: 'Kohanim', levi: 'Levi’im', jisrael: 'Jisrael' };
const zusatz = (d) => (d.gesperrt(sim.iso) ? `heute nicht; ${d.zusatz}` : d.zusatz);
const vorn = ['ketoret-morgen', 'tamid-nachmittag', 'ketoret-nachmittag', 'altardienst', 'ketoret-herstellen'],
  FESTTAGE = MITDIENEN.filter((d) => d.festtag && ALLE.has(d.id)),
  WEITERE = MITDIENEN.filter((d) => !d.vorn && !d.festtag && ALLE.has(d.id) && !ALLE.get(d.id).eigenes);
const VORHOEFE = ['vorhof', 'hofkueche', 'torwache-aussen'];
const ortsmenue = (knopf) => {
  const rolle = (gehe, id, text = ALLE.get(id).name, unterzeile = zusatz(ALLE.get(id))) => ({
    ...unterseite(text, '', gehe, id, 'Rolle'),
    unterzeile,
  });
  return seitenmenue({
    knopf,
    klasse: 'bt-ortsfeld',
    seiten: {
      haupt: {
        titel: () => (spiel ? spiel.dienst.name : 'Zu Fuß im dritten Tempel'),
        inhalt: (gehe) => [
          ...(spiel
            ? [{ text: 'Dienst beenden', unterzeile: 'deine Häkchen bleiben', gruppe: 'Rolle', handlung: true, wahl: () => ((folgen = false), schliesseRolle()) }] // prettier-ignore
            : []),
          {
            ...unterseite('Pilger · Mit einem Opfer', '', gehe, 'fahrplan', 'Rolle'),
            unterzeile: 'du bringst dein eigenes: Fahrplan zum Abhaken, von der Vorbereitung bis zur Heimkehr',
          },
          {
            ...unterseite('Ein ganzer Tag', '', gehe, 'tage', 'Rolle'),
            unterzeile: 'als Kohen, Sänger, Torhüter oder Jisrael im Maamad, von früh bis in die Nacht',
          },
          rolle(gehe, 'tamid', 'Kohen · Tamid am Morgen', 'der ganze Dienst Schritt für Schritt, mit eigener Hand, bis zum Ketoret und zum Lied'), // prettier-ignore
          {
            ...unterseite('Kohen · Die Lose am Morgen', '', gehe, 'lose', 'Rolle'),
            unterzeile: 'untertauchen, mit Fackeln den Hof prüfen, mit den Fingern losen, die Asche heben',
          },
          ...vorn.map((id) => rolle(gehe, id)),
          rolle(gehe, 'brote'),
          {
            ...unterseite('Schabbat, Rosch Chodesch und Feste', '', gehe, 'festtage', 'Rolle'),
            unterzeile: 'Schabbat und Rosch Chodesch, Pessach, Omer, Schawuot, Bikkurim, Rosch HaSchana, Jom Kippur und Sukkot', // prettier-ignore
          },
          {
            ...unterseite('Sänger, Trompeten, Segen', '', gehe, 'dienste', 'Rolle'),
            unterzeile: 'weitere Dienste der Levi’im und Kohanim',
          },
          {
            ...unterseite('Wachen und Tore', '', gehe, 'wachen', 'Rolle'),
            unterzeile: 'eine Nacht an einem der 21 Posten, die Runde mit Fackeln, Kohen auf Wache, Torhüter',
          },
          {
            ...unterseite('Der äußere Hof', '', gehe, 'vorhoefe', 'Rolle'),
            unterzeile: 'als Pilger hindurch und hinauf zu den Kammern, in der Küche kochen, am Tor wachen',
          },
          rolle(gehe, 'gericht'),
          {
            text: 'Dienst folgen',
            unterzeile: 'der Tag läuft von selbst, und du siehst jeden Dienst von nahem',
            gruppe: 'Jetzt',
            aktiv: !!begleiter,
            handlung: true,
            wahl: () => (begleiter ? (beendeFolgen(), zeige()) : beginneFolgen()),
          },
          {
            text: 'Zum Dienst',
            unterzeile: dienstname(laufend()),
            gruppe: 'Jetzt',
            handlung: true,
            wahl: () => zeigeDienst(activeIndex()),
          },
          {
            ...unterseite('Rundgang mit der Messrute', '', gehe, 'messrute', 'Jetzt'),
            unterzeile: ALLE.get('messrute').zusatz,
          },
          {
            ...unterseite('Mikwen', '', gehe, 'mikwen', 'Jetzt'),
            unterzeile: 'Rundgang zu allen sechs: Kohen Gadol, Kohanim, Mezora, Ölberg, Pilger',
          },
          {
            ...unterseite('Kammern', '', gehe, 'kammern', 'Jetzt'),
            unterzeile: 'hineingehen, oder warum es nicht geht',
          },
          ...ORTE.map((o) => ({
            text: o.name,
            unterzeile: o.zusatz,
            gruppe: o.gruppe,
            handlung: true,
            wahl: () => stelle(o.ort),
          })),
          ...UMGEBUNG.map((b) => ({
            text: b.name,
            gruppe: 'Ringsum',
            handlung: true,
            wahl: () => {
              const { x, y, w } = b.fuss ?? b.ort.fuss;
              stelle({ x, y, w });
            },
          })),
          ...DRUEBEN.map((b) => ({
            text: b.name,
            unterzeile: 'in »Künftiges Jerusalem«',
            gruppe: 'Ringsum',
            wahl: () => hinueber(b.id),
          })),
          {
            text: 'Zügig gehen',
            unterzeile: 'dreifaches Tempo für weite Wege',
            gruppe: 'Einstellung',
            aktiv: gang?.rasch > 1,
            bleibtOffen: true,
            wahl: () => (gang.rasch = gang.rasch > 1 ? 1 : 3),
          },
          {
            text: 'Kopf wippt beim Gehen',
            gruppe: 'Einstellung',
            aktiv: wippt(),
            bleibtOffen: true,
            wahl: () => {
              const an = !wippt();
              merke(WIPPEN, an ? 'an' : 'aus');
              szene.stand.wippen = an;
            },
          },
          {
            text: 'Geräusche',
            unterzeile: 'Schritte, Altarfeuer, Trompeten, Nacht',
            gruppe: 'Einstellung',
            aktiv: hoert(),
            bleibtOffen: true,
            wahl: () => {
              const an = !hoert();
              merke(GERAEUSCHE, an ? 'an' : 'aus');
              ton.starte();
              ton.an(an);
            },
          },
          { text: 'Von außen betrachten', gruppe: 'Einstellung', handlung: true, wahl: () => hinueber('aussenhof') },
        ],
      },
      tage: {
        titel: () => 'Wessen Tag?',
        inhalt: (gehe) =>
          GANZE_TAGE.map((d) => ({ ...unterseite(d.name, '', gehe, d.id, HERKUNFT[d.herkunft]), unterzeile: zusatz(d) })), // prettier-ignore
      },
      festtage: {
        titel: () => 'Schabbat, Rosch Chodesch und Feste',
        inhalt: (gehe) => FESTTAGE.map((d) => ({ ...unterseite(d.name, '', gehe, d.id, d.festtag), unterzeile: zusatz(d) })), // prettier-ignore
      },
      dienste: {
        titel: () => 'Welcher Dienst?',
        inhalt: (gehe) => WEITERE.map((d) => ({ ...unterseite(d.name, '', gehe, d.id, HERKUNFT[d.herkunft]), unterzeile: zusatz(d) })), // prettier-ignore
      },
      wachen: {
        titel: () => 'Wer hält Wache?',
        inhalt: (gehe) => [
          {
            ...unterseite('Levi auf Nachtwache', '', gehe, 'posten', 'In der Nacht'),
            unterzeile: 'sitzen, stehen, auf und ab gehen, grüßen, nicht einschlafen: du suchst dir den Posten aus',
          },
          {
            text: 'Isch Har HaBajit',
            unterzeile: 'mit Fackeln von Wache zu Wache; wer schläft, wird geweckt',
            gruppe: 'In der Nacht',
            handlung: true,
            wahl: () => beginneKern('isch'),
          },
          ...['levi-wache', 'kohenwache', 'torhueter', 'torwache-aussen'].map((id) => ({ ...unterseite(ALLE.get(id).name, '', gehe, id, 'Schritt für Schritt'), unterzeile: zusatz(ALLE.get(id)) })), // prettier-ignore
        ],
      },
      vorhoefe: {
        titel: () => 'Was tust du im äußeren Hof?',
        inhalt: (gehe) => VORHOEFE.map((id) => ({ ...unterseite(ALLE.get(id).name, '', gehe, id, 'Schritt für Schritt'), unterzeile: zusatz(ALLE.get(id)) })), // prettier-ignore
      },
      posten: { titel: () => 'An welchem Posten?', zurueck: 'wachen', inhalt: postenmenue },
      lose: { titel: () => 'Die Lose am Morgen', inhalt: losmenue },
      ...Object.fromEntries(
        [...ALLE.values()].map((d) => [
          d.id,
          {
            titel: () => d.titel ?? d.name,
            zurueck: d.id === 'pilger' ? 'fahrplan' : VORHOEFE.includes(d.id) ? 'vorhoefe' : d.ganzerTag ? 'tage' : /wache|torhueter/.test(d.id) ? 'wachen' : d.eigenes || d.vorn ? 'haupt' : d.festtag ? 'festtage' : 'dienste', // prettier-ignore
            inhalt: () => wahlDienst(d.id),
          },
        ]),
      ),
      ...opfermenue.seiten,
      mikwen: { titel: () => 'Mikwen', inhalt: mikwenmenue },
      kammern: { titel: () => 'Kammern', inhalt: kammermenue },
    },
  });
};

// ---------- Mehr ----------
function anleitung() {
  const zeilen = GROB.matches
    ? [
        ['Gehen', 'Daumen links unten auflegen und in die Richtung ziehen. Am oberen Rand geht es zügig.'],
        ['Umsehen', 'Rechts über das Bild streichen.'],
        ['Hingehen', 'Eine Stelle am Boden antippen: Der Weg wird von selbst gesucht.'],
        ['Näher heran', 'Mit zwei Fingern auseinanderziehen. Ein Tippen auf die Zahl unter dem Kompass stellt zurück.'],
      ]
    : [
        ['Gehen', 'W A S D oder Pfeil auf und ab; mit Umschalt zügig.'],
        ['Umsehen', 'Mit der Maus ziehen, oder Q und E, oder Pfeil links und rechts.'],
        ['Hingehen', 'Eine Stelle am Boden anklicken: Der Weg wird von selbst gesucht.'],
        ['Näher heran', 'Mausrad, oder + und −.'],
      ];
  zeilen.push(
    ['Rollen', 'Unter »Ort« wählst du, wer du bist. Unten steht immer, was gerade zu tun ist; ein Knopf genügt. Kommt es auf dich an, warten alle, und du darfst dich umsehen.'], // prettier-ignore
    ['Liste', 'Ein Tippen auf die Zeile mit dem Zähler zeigt alle Schritte zum Abhaken, die Quellen zum jetzigen Schritt und »Von selbst«.'], // prettier-ignore
    ['Einklappen', 'Der Winkel oben rechts am Kasten klappt den Text ein. Dann siehst du mehr vom Haus.'],
    ['Dienst', 'Der Tag läuft von selbst nach der Uhr. »Dienst folgen« stellt dich immer dorthin, wo gedient wird; »Jetzt in Jerusalem« zeigt die wirkliche Stunde. Ein Dienst aus der Tagesliste stellt Uhr und dich dorthin.'], // prettier-ignore
    ['Wer hier stehen darf', 'Du gehst als Lernender durch ein Modell. An jeder Grenze steht, was dort gilt (Jecheskel 42–46; Kelim 1:8–9). Das Kodesch HaKodaschim bleibt verschlossen, das äußere Osttor auch (Jecheskel 44:2).'], // prettier-ignore
  );
  modal(
    'Zu Fuß durch den dritten Tempel',
    `<ol>${zeilen.map(([k, t]) => `<li><b>${k}:</b> ${t}</li>`).join('')}</ol>
    <p>Maße und Plätze folgen Jecheskel 40–48 mit Raschi, Radak und Malbim. Wo der Prophet schweigt, steht beim Schritt »Annahme«. Die Dienste folgen Mischna, Talmud und Rambam wie im Zweiten Tempel. Ob und wie manches im künftigen Haus anders sein wird, lehrt erst, wer dann dort lehrt.</p>`, // prettier-ignore
  );
}
const mehrmenue = (knopf) =>
  seitenmenue({
    knopf,
    klasse: 'bt-mehrfeld',
    seiten: {
      haupt: {
        titel: () => 'Mehr',
        inhalt: () => [
          ...(document.fullscreenEnabled ? [schalter('Vollbild', document.fullscreenElement, 'full')] : []),
          { text: 'Stadt, Land und Reisen', unterzeile: 'Künftiges Jerusalem', gruppe: '', wahl: () => wechsle('kuenftig') }, // prettier-ignore
          { text: 'Erleben im Zweiten Tempel', gruppe: '', wahl: () => wechsle('erleben') },
          blaetterEintrag('Quellen'),
          { text: 'Anleitung', gruppe: 'Hilfe', wahl: anleitung },
          { text: 'Datenschutz', gruppe: 'Hilfe', wahl: datenschutz },
        ],
      },
    },
  });

// ---------- Karte unten links ----------
function baueKarte(eltern) {
  const name = neu('div', 'ob-karte-titel'),
    he = neu('span', 'er-he'),
    wort = neu('span', ''),
    text = neu('p', 'ob-karte-text'),
    quelle = neu('p', 'ob-karte-quelle er-quelle'),
    klappe = neu('button', 'bt-klappe', zeichen('zu')),
    jetzt = neu('button', 'e3-mehr', 'Dienst folgen'),
    karte = neu('section', 'ob-karte', name, text, quelle, jetzt),
    el = neu('div', 'bt-karte ob-farben e3-karte', karte, klappe);
  name.append(wort, ' ', he);
  he.lang = 'he';
  he.dir = 'rtl';
  karte.setAttribute('aria-label', 'Wo du bist');
  jetzt.onclick = () => beginneFolgen();
  eltern.append(el);
  let zu = (lies(KARTE) ?? (GROB.matches ? 'zu' : 'offen')) === 'zu';
  const male = () => {
    el.classList.toggle('bt-zu', zu);
    setze(klappe, 'aria-expanded', !zu);
    setze(klappe, 'aria-label', zu ? 'Erklärung aufklappen' : 'Erklärung zuklappen');
    eltern.style.setProperty('--bt-karte', `${el.offsetHeight}px`);
  };
  klappe.onclick = () => {
    zu = !zu;
    merke(KARTE, zu ? 'zu' : 'offen');
    male();
  };
  male();
  return (s) => {
    if (wort.textContent !== s.name) {
      schreibe(wort, s.name);
      schreibe(he, s.he);
      schreibe(text, s.regel);
      quelle.replaceChildren(
        ...zerlege(s.stelle).flatMap(({ text: t, adresse }, i) => [
          ...(i ? [' · '] : []),
          adresse ? Object.assign(neu('a', '', t), { href: adresse, target: '_blank', rel: 'noopener' }) : t,
        ]),
      );
    }
    if (!spiel && !begleiter) eltern.style.setProperty('--bt-karte', `${el.offsetHeight}px`);
  };
}

// ---------- Leiste ----------
function zeige() {
  if (!T || !szene || document.hidden) return;
  const { leiste: l, menues } = T,
    g = szene.geher;
  lichte();
  if (spiel) {
    // Wer selbst an der Uhr stellt, beendet damit den Dienst; die Häkchen bleiben
    if (rolleUhr && (rolleUhr.iso !== sim.iso || Math.abs(sim.h - rolleUhr.h) > 0.4)) {
      vorherZeit = null; // die gewählte Zeit gilt
      beendeRolle();
      toast('Du hast die Zeit verstellt: Dein Dienst ruht. Unter »Ort« machst du dort weiter, wo du warst.');
    } else {
      if (rolleUhr) rolleUhr.h = sim.h;
      spiel.zeige();
    }
  }
  if (folgen && spiel?.phase === 'ende') {
    T.endeSeit ??= performance.now();
    if (performance.now() - T.endeSeit > 7000) ((T.endeSeit = null), naechsterVonSelbst());
  } else T.endeSeit = null;
  const wo = szene.oben ? (inKammer(...nachHaus(g.x, g.y), OBEN) ? 'hofkammer' : 'galerie') : bezirk(g.x, g.y),
    s = heilig(wo);
  if (wo !== letzte) {
    letzte = wo;
    ton.umgebung({ raum: RAUMKLANG[wo] ?? 'berg' });
    if (!spiel && !begleiter) zeigeStufe(s);
  }
  const t = !spiel && !begleiter && szene.treppe();
  T.treppe.hidden = !t;
  if (t) schreibe(T.treppe, t.hinauf ? 'Die Treppe hinauf' : 'Die Treppe hinab');
  begleiter?.zeige();
  hoereTag();
  T.karte(s);
  rahme();
  ton.hoerer(...ohr());
  const nah = Math.hypot(g.x - HAUS.x, g.y - HAUS.y) < HEILIG;
  ton.quelle('altar', nah ? { art: 'feuer', ...klangort([7, -2, 17]) } : null);

  const o = spiel ? spiel.dienst.name : begleiter ? 'Dienst folgen' : s.name,
    d = dienstname(laufend()),
    uhr = tageFliegen() ? tag(sim.iso) : hh(sim.h),
    an = laeuft(),
    name = an ? stufe()?.name : 'Angehalten';
  schreibe(l.ort.firstChild, HOCHKANT.matches ? 'Ort' : o);
  schreibe(l.dienst.firstChild, HOCHKANT.matches ? 'Dienst' : d);
  setze(l.ort, 'aria-label', `Ort: ${o}`);
  setze(l.dienst, 'aria-label', `Dienst: ${d}`);
  setze(l.ort, 'title', o);
  setze(l.dienst, 'title', d);
  const [, u, st] = l.zeit.children;
  schreibe(u.firstChild, uhr);
  schreibe(u.lastChild, sim.speed === ECHTZEIT ? sekunden() : '');
  schreibe(st, name ?? '');
  setze(l.zeit, 'aria-label', `Zeit: ${uhr}, ${name}${mitlaufend() ? ', läuft mit Jerusalem mit' : ''}`);
  setze(l.zeit, 'data-steht', an ? null : '');
  const spielt = MUSIK.an && !MUSIK.ton.paused;
  setze(l.musik, 'data-spielt', spielt ? '' : null);
  setze(l.musik, 'aria-label', `Musik: ${spielt ? 'läuft' : MUSIK.an ? 'an' : 'aus'}`);
  T.nadel.style.transform = `rotate(${(-g.w * 180) / Math.PI}deg)`;
  const nah2 = szene.lupe;
  T.lupe.hidden = Math.abs(nah2 - 1) < 0.02;
  schreibe(T.lupe, `${(1 / nah2).toLocaleString('de', { maximumFractionDigits: 1 })}×`);
  for (const m of menues) if (m.offen) m.aktualisiere();
}

/** Was geschieht, steht in der Mitte des freien Bildes: am Telefon über dem Kasten, im Querformat neben ihm */
function rahme() {
  const kasten = (spiel || begleiter) && T.el.querySelector('.er-aufgabe'),
    r = kasten?.getBoundingClientRect(),
    [b, h] = [innerWidth, innerHeight];
  if (!r || !KLEIN.matches) szene.rueckeSanft(0, 0);
  else if (r.width > b * 0.6) szene.rueckeSanft(0, Math.max(0, h - r.top - 60));
  else szene.rueckeSanft(r.left + r.width / 2 < b / 2 ? r.right : r.left - b, 0);
}
async function start() {
  const wurzel = document.documentElement,
    schirm = document.querySelector('meta[name="viewport"]'),
    meldung = document.getElementById('toast');
  wurzel.classList.add('bt-an');
  const heimat = [meldung.parentNode, meldung.nextSibling],
    vorherSchirm = schirm?.content;
  document.body.append(meldung);
  if (schirm) schirm.content = `${vorherSchirm}, viewport-fit=cover`;

  const flaeche = neu('canvas', 'e3-bild'),
    griff = neu('div', 'er-griff'),
    blende = neu('div', 'er-blende'),
    warten = neu('p', 'e3-warten', 'Das Haus wird gebaut …'),
    el = neu('div', 'bt'),
    leiste = baueLeiste('Dritter Tempel', () => {}),
    feld = neu('div', 'er-daumen', neu('i')),
    [name, he, regel, quelle] = ['b', 'span', 'span', 'small'].map((art, i) =>
      neu(art, ['er-name', 'er-he', 'er-regel', 'er-quelle'][i]),
    ),
    tafel = neu('div', 'er-tafel', name, he, regel, quelle),
    nadel = neu('i', '', 'N'),
    kompass = neu('div', 'e3-kompass', nadel),
    lupe = neu('button', 'e3-lupe'),
    treppe = neu('button', 'e3-treppe'),
    rechts = neu('div', 'e3-rechts', kompass, lupe);
  flaeche.setAttribute('role', 'img');
  flaeche.setAttribute('aria-label', 'Der dritte Tempel nach Jecheskel, aus Augenhöhe');
  for (const e of [griff, blende, kompass]) e.setAttribute('aria-hidden', 'true');
  he.lang = 'he';
  he.dir = 'rtl';
  tafel.setAttribute('role', 'status');
  warten.setAttribute('role', 'status');
  lupe.hidden = true;
  setze(lupe, 'aria-label', 'Vergrößerung zurückstellen');
  leiste.zurueck.hidden = true;
  treppe.type = 'button';
  treppe.hidden = true;
  el.append(leiste.oben, feld, tafel, rechts, treppe);
  document.body.prepend(el, leiste.unten, flaeche, griff, blende, warten);
  const musik = musikmenue(leiste.musik),
    menues = [
      ansichtmenue(leiste.ansicht),
      ortsmenue(leiste.ort),
      dienstmenue(leiste.dienst, DIENSTE),
      zeitmenue(leiste.zeit, {
        naechster: () => (beendeRolle(), naechsterDienst(), zeigeDienst(activeIndex())),
        jetzt: () => (beendeRolle(), jetztInJerusalem(), lichte()),
      }),
      musik.menue,
      mehrmenue(leiste.mehr),
    ],
    hier = (T = { el, leiste, menues, musik, feld, tafel, name, he, regel, quelle, blende, griff, flaeche, warten, nadel, lupe, treppe, wurzel, schirm, vorherSchirm, heimat }); // prettier-ignore
  T.karte = baueKarte(el);
  const { erzeugeSzene } = await import('../../kuenftig/szene.js');
  await document.fonts?.ready;
  if (T !== hier) return; // inzwischen wurde gewechselt
  warten.hidden = true;
  setzeLernend(true);
  szene = erzeugeSzene(flaeche, { klein: KLEIN.matches, ruhig: RUHIG.matches });
  szene.schalte({ lesart: 'raschi' }); // »Künftiges Jerusalem« kann die Höfe nach Malbim hinterlassen haben
  szene.stand.wippen = wippt();
  licht = letzte = '';
  ton = erzeugeTon({ an: hoert(), musik: daempfe });
  ton.starte();
  for (const e of TIPPEN) document.addEventListener(e, weckeTon, true);
  szene.aussen.schritt = (tempo) => {
    const [x, y, z] = ohr();
    ton?.einmal('schritt', { x, y, z: z - 3.5, tempo, laut: 0.6 });
  };
  szene.aussen.tag = () => (
    begleiter?.bild(),
    { iso: sim.iso, h: sim.h, speed: sim.speed, liste: events, plan, ruhe: !!ohneFeuer() }
  );
  szene.ladeTag().catch((e) => console.error('Tagesdienst laden', e));
  szene.aussen.dienst = () => spiel?.zeige();
  szene.aussen.amHalt = () => spiel?.zeige();
  let platz = null;
  try {
    platz = JSON.parse(sessionStorage.getItem(PLATZ));
  } catch {
    // dann am gewöhnlichen Anfang
  }
  szene.zeige({ fuss: platz ?? { ...ORTE.find((o) => o.id === 'aussen-ost').ort } }, true);
  treppe.onclick = () => {
    treppe.hidden = true;
    setzeBlende(() => (szene.treppe(true), zeige()));
  };
  lupe.onclick = () => (szene.naeher(1 / szene.lupe), zeige());
  gang = erzeugeGehen(griff, {
    szene,
    darf() {
      begleiter?.geht();
      if (spiel && !spiel.los()) return false;
      return szene.geher.fest == null;
    },
    ruehrt: () => ton.starte(),
    fuehrt: () => spiel?.fuehrung ?? null,
    versperrt: keinWeg,
    zeigt: zeigeZiel,
    daumen(stand) {
      feld.classList.toggle('er-an', !!stand);
      feld.style.left = stand ? `${stand.x}px` : '';
      feld.style.top = stand ? `${stand.y}px` : '';
      feld.firstChild.style.transform = stand ? `translate(${stand.dx}px, ${stand.dy}px)` : '';
    },
  });
  T.hinweis = baueHinweis(el, {
    speicher: 'minhal_3d_hinweis_drittes',
    maus: 'Auf den Boden klicken oder W A S D · Mausrad holt heran',
    finger: 'Antippen geht hin · zwei Finger holen heran',
  });
  T.passe = () => szene.miss();
  T.ordne = () => (leiste.ordne(), (leiste.zurueck.hidden = true), zeige());
  T.waechter = new ResizeObserver(T.passe);
  T.waechter.observe(flaeche);
  HOCHKANT.addEventListener('change', T.ordne);
  zeige();
  T.uhr = setInterval(zeige, TAKT);
  // Für Prüfungen
  T.probe = {
    szene,
    gang,
    rolle: () => spiel,
    begleiter: () => begleiter,
    beginneFolgen,
    beginneRolle,
    beginneFahrplan,
    beginneKern,
  };
  flaeche.probe = T.probe;
}

function stopp() {
  if (!T) return;
  auftrag++;
  clearTimeout(klang);
  clearTimeout(tafelUhr);
  const alt = T;
  if (szene) {
    beendeRolle();
    erklungen.clear();
    const { x, y, w } = szene.geher,
      oben = szene.oben;
    try {
      sessionStorage.setItem(PLATZ, JSON.stringify({ x, y, w, oben }));
    } catch {
      // dann beginnt man wieder vor dem Osttor
    }
  }
  T = null;
  folgen = false;
  clearInterval(alt.uhr);
  alt.waechter?.disconnect();
  if (alt.ordne) HOCHKANT.removeEventListener('change', alt.ordne);
  for (const e of TIPPEN) document.removeEventListener(e, weckeTon, true);
  gang?.ende();
  ton?.ende();
  szene?.entferne();
  setzeLernend(false);
  gang = ton = szene = null;
  schliesseTafel({ fokus: false });
  alt.musik.hole();
  for (const m of alt.menues) m.entferne();
  alt.hinweis?.();
  for (const e of [alt.el, alt.leiste.unten, alt.flaeche, alt.griff, alt.blende, alt.warten]) e.remove();
  for (const z of document.querySelectorAll('.e3-ziel')) z.remove();
  alt.wurzel.classList.remove('bt-an');
  if (!alt.wurzel.classList.length) alt.wurzel.removeAttribute('class');
  alt.heimat[0].insertBefore(document.getElementById('toast'), alt.heimat[1]);
  if (alt.schirm) alt.schirm.content = alt.vorherSchirm;
  window.dispatchEvent(new Event('resize'));
}

export const erlebenDritter = { id: 'kuenftig-erleben', name: 'Erleben im dritten Tempel', start, stopp };
