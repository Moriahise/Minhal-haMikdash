// Ansicht »Erleben«: zu Fuß durch das Mikdasch, aus Augenhöhe. Leiste, Menüs und Karte kommen von »Betrachten«; eigen
// sind das Gehen (gehen.js), das Ortsmenü und die Tafel, die beim Betreten einer Stufe der Heiligkeit erscheint.
import './erleben.css';
import { country } from '../../data/orte.js';
import { mikdash, waehleBlick, zeigeMikdashOrt } from '../../mikdash/ansicht.js';
import { kammerBei, kammerliste } from '../../mikdash/kammern.js';
import { ALTAR } from '../../mikdash/masse.js';
import { STUFEN, imMoked, stufe } from '../../mikdash/kedusha.js';
import { verneige } from '../../mikdash/szene.js';
import { WACHT, tekiaZeit } from '../../mikdash/tageslauf.js';
import { torstand } from '../../mikdash/torzeiten.js';
import { LOSE } from '../../dienste/vier-lose.js';
import { erzeugeKohen } from '../../kern/rollen/kohen.js';
import { PERSON, PERSONEN, erzeugePilger } from '../../kern/rollen/pilger.js';
import { erzeugeFahrplan } from '../../kern/rollen/fahrplan.js';
import { ICH, erzeugeTamid, kennung, koerper } from '../../kern/rollen/tamid.js';
import { standVon } from '../../mikdash/begleiten.js';
import { POSTEN, erzeugeWache } from '../../kern/rollen/wache.js';
import { OPFER, OPFERART } from '../../daten/fahrplan.js';
import { REGEL, REGELOPFER } from '../../daten/fahrplan-regel.js';
import { REGALIM, regeltage, tagChagiga14 } from '../../simulation/regeltage.js';
import { MIKWE, MIKWEN, SONST } from '../../daten/mikwen.js';
import { DIENST, GANZE_TAGE, MITDIENEN, kapitelAm, naechsterTag } from '../../daten/mitdienen.js';
import { AUFSEHER, GESELL, PARBAR, TRAEGER, postenVon, waechterId } from '../../kern/rollen/wachraum.js';
import { codeAusAdresse, einladung, serveradresse } from '../../netz/adresse.js';
import { erzeugeLeitung } from '../../netz/leitung.js';
import { neuerCode } from '../../netz/protokoll.js';
import { erzeugeSpiegel } from '../../netz/spiegel.js';
import { blaetterEintrag } from '../dienstblaetter.js';
import { erzeugeMikwe } from '../../kern/rollen/mikwen.js';
import { EIGEN } from '../../mikdash/mikwen.js';
import { erzeugeOpfergang } from '../../mikdash/opfergang.js';
import {
  ECHTZEIT,
  NACH_UHR,
  elapsed,
  events,
  modal,
  plan,
  refresh,
  save,
  setDay,
  sim,
  toast,
} from '../../simulation/engine.js';
import { addDays, tagesplan } from '../../simulation/kalender.js';
import { sunlight } from '../../simulation/tagesablauf.js';
import { erzeugeTon } from '../../ton/index.js';
import { klangraum } from '../../ton/raum.js';
import { view } from '../../ui/karte.js';
import { daempfe } from '../../ui/musik.js';
import { roomView } from '../../ui/raumpanel.js';
import { begleitung } from '../erklaerung.js';
import { erzeugeAnsicht } from '../betrachten/index.js';
import { neu, schreibe, seitenmenue, unterseite } from '../betrachten/hilfen.js';
import { nurAmEnde } from '../betrachten/dienstblicke.js';
import { dienstname, gezeigt, inDenMikdash, setzeBegleiter, setzeFolge, stelleUhr } from '../betrachten/szene.js';
import { wechsle } from '../rahmen.js';
import { erzeugeFahrplanspiel, gemerkt, opfertag, punktzeit } from './fahrplan.js';
import { erzeugeGang } from './gehen.js';
import { PLATZNAME, empfang, erzeugeEinladung, erzeugeGemeinsam, tut } from './gemeinsam.js';
import { erzeugeKohenspiel, zeichneAsche } from './kohen.js';
import { erzeugeMikwenbild, erzeugeMikwenspiel } from './mikwen.js';
import { ORTE_ZU_FUSS } from './orte.js';
import { erzeugePilgerspiel, zeichneAbgelegtes } from './pilger.js';
import { erzeugeTamidspiel, gemerkterDienst } from './tamid.js';
import { erzeugeTorklang } from './torklang.js';
import { erzeugeWachspiel } from './wache.js';
import { plaetze } from './zuschauer.js';

const WIPPEN = 'minhal_3d_wippen';
const GERAEUSCHE = 'minhal_3d_geraeusche';
const RUHIG = matchMedia('(prefers-reduced-motion: reduce)');
const GROB = matchMedia('(pointer: coarse)');
const STUFE = new Map(STUFEN.map((s) => [s.id, s]));
STUFE.set('moked-profan', {
  name: 'Beit HaMoked',
  he: 'בֵּית הַמּוֹקֵד',
  regel: 'Nördlich der Mosaiksteine ist der Raum profan: Hier schlafen die Ältesten des Beit Aw auf den Steinstufen.',
  stelle: 'Middot 1:6–8; Tamid 1:1',
});
STUFE.set('moked-heilig', {
  name: 'Beit HaMoked · im Heiligen',
  he: 'בֵּית הַמּוֹקֵד',
  regel:
    'Mosaiksteine trennen Heiliges und Profanes (nach Bartenura: Balkenköpfe). Südlich davon gilt die Heiligkeit der Asara.',
  stelle: 'Middot 1:6',
});
for (const s of SONST) STUFE.set(s.id, s);
const RANG_HOF = new Set(['jisrael', 'kohanim', 'ulam-altar']);
let liste = null;
/** Alle Kammern der Mischna in der gewählten Lage (Middot 5:3–4 oder Rambam 5:17) */
function kammern() {
  if (liste?.lage !== mikdash.kammern) liste = Object.assign(kammerliste(mikdash.kammern), { lage: mikdash.kammern });
  return liste;
}
const heilig = (x, y) => stufe(x, y, mikdash.kammern);
/** Kammer oder Stufe der Heiligkeit; im Beit HaMoked genauer, weil die Grenze durch den Raum läuft */
const wo = (x, y) => kammerBei(kammern(), x, y)?.id ?? (imMoked(x, y) ? `moked-${imMoked(x, y)}` : heilig(x, y));
/** Name, Text und Quelle für die Tafel; wo man nicht hineinkommt, steht der Grund dabei. */
function eintrag(id) {
  const k = kammern().find((e) => e.id === id);
  return k ? { ...k, regel: k.grund ? `${k.text} ${k.grund}` : k.text } : STUFE.get(id);
}

let gang = null,
  spiel = null, // läuft gerade eine Rolle: { rolle, posten, tafel }; rolle = 'levi' | 'isch' | 'gemeinsam' | 'einladung' | 'pilger' | 'kohen' | 'fahrplan' | 'tamid' | 'mikwe', posten = Nummer, Person, Los, Opfer oder Ort
  ton = null,
  torklang = null,
  huelle = null,
  letzte = null, // Stufe, auf der man zuletzt stand
  zuletzt = null, // wo man die Ansicht verlassen hat
  zuschauer = null, // sieht man einem Dienst zu: { e, liste, nr, ort }; ort = wo man dafür hingestellt wurde
  gefragt = null, // wo man stand, als man ein Ortsschild antippte
  uhr = 0;

const wippt = () => {
  try {
    const g = localStorage.getItem(WIPPEN);
    return g ? g === 'an' : !RUHIG.matches;
  } catch {
    return !RUHIG.matches;
  }
};
function setzeWippen(an) {
  gang.wippen = an;
  try {
    localStorage.setItem(WIPPEN, an ? 'an' : 'aus');
  } catch {
    // ohne Speicher gilt es nur für diese Sitzung
  }
}

// ---- Geräusche ----

const hoert = () => {
  try {
    return localStorage.getItem(GERAEUSCHE) !== 'aus';
  } catch {
    return true;
  }
};
function setzeGeraeusche(an) {
  ton.starte(); // ein Tippen im Menü genügt dem Browser als Erlaubnis
  ton.an(an);
  try {
    localStorage.setItem(GERAEUSCHE, an ? 'an' : 'aus');
  } catch {
    // ohne Speicher gilt es nur für diese Sitzung
  }
}

// ---- Rollen: die Nachtwache mitspielen ----

/** An diesen Tagen wird keine Fackel getragen (Dienstblatt, Gerät »Fackeln«). */
const ohneFeuer = () => (plan.fest.shabbat ? 'Schabbat' : plan.fest.code.includes('yk') ? 'Jom Kippur' : null);
/** Die Nacht nach Mitternacht, damit der Tag derselbe bleibt: 0 = eine halbe Stunde danach, 1 = Morgengrauen */
function stelleNacht(anteil) {
  const morgen = sunlight(sim.iso).rise - 1.2; // Amud HaSchachar
  stelleUhr(Math.round((0.5 + (morgen - 0.5) * anteil) * 60));
  sim.speed = ECHTZEIT;
  sim.running = true;
  refresh(true);
  save();
}
/** Hinter dem Wächter und seitlich, wo es frei ist; vor ihm stünde die Lampe im Weg der Runde. */
function lampenplatz({ x: px, y: py, d }) {
  const g = gang.kern.gelaende,
    boden = g.boden(px, py);
  for (const hinten of [2.4, 1.6, 0.8, 0])
    for (const seite of [2.8, -2.8, 3.6, -3.6]) {
      const x = px - Math.sin(d) * hinten + Math.cos(d) * seite,
        y = py - Math.cos(d) * hinten - Math.sin(d) * seite,
        z = g.boden(x, y);
      if (Math.abs(z - boden) < 0.6 && !g.stoesst(x, y, z, { r: 0.4 })) return { x, y, z };
    }
}
/** Am Schabbat brennen Lichter, die seit dem Vorabend stehen: ein Leuchter neben jeder Wache */
function zeichneLichter(netz) {
  for (const [i, p] of POSTEN.entries()) {
    const l = lampenplatz(p);
    if (!l) continue;
    const { x, y, z } = l;
    netz.cylinder(x, y, z, 0.09, 2.7, '#6d4a2c', 6, 0.12);
    netz.cylinder(x, y, z, 0.34, 0.12, '#6d4a2c', 8, 0.2); // Fuß
    netz.cylinder(x, y, z + 2.7, 0.14, 0.2, '#a5673f', 8, 0.34); // Öllampe aus Ton
    netz.fuege('flammen', { id: 9100 + i, x, y, z: z + 2.84, breite: 0.4, hoehe: 0.65, licht: 0.8 });
  }
}
function beginneRolle(rolle, posten) {
  setzeFolge(false); // auf der Wache bleibt man
  inDenMikdash();
  spiel?.tafel.entferne();
  WACHT.kohen = 0;
  const ruhe = ohneFeuer(),
    regeln = erzeugeWache({ rolle, posten, fackeln: !ruhe });
  stelleNacht(0);
  mikdash.tore = torstand(sim.iso, sim.h); // das Bild folgt mit dem nächsten Takt
  WACHT.spiel = view.ohneSchilder = true; // Schilder stünden vor den Gesichtern
  spiel = { rolle, posten, tafel: null };
  richteGang(null, {
    ...regeln,
    startwert: (Date.now() / 1000) | 0,
    zeichne: ruhe ? zeichneLichter : null,
  });
  spiel.tafel = erzeugeWachspiel({
    eltern: huelle.eltern,
    gang,
    rolle,
    ruhe,
    uhr: stelleNacht,
    beende: () => beendeRolle(),
  });
}
// ---- Die Nachtwache zu mehreren: Nur hier gibt es eine Verbindung, und nur solange man im Raum ist ----

const RAUM = 'minhal_3d_raum'; // nur für dieses Fenster: damit man nach dem Neuladen wieder an seinem Platz steht
let raum = null; // { code, leitung, spiegel, kammern }
function merkeRaum(wert) {
  try {
    if (wert) sessionStorage.setItem(RAUM, JSON.stringify(wert));
    else sessionStorage.removeItem(RAUM);
  } catch {
    // ohne Speicher bekommt man nach dem Neuladen einen neuen Platz
  }
}
function gemerkterRaum(code) {
  try {
    const r = JSON.parse(sessionStorage.getItem(RAUM));
    return r?.code === code ? r.schluessel : null;
  } catch {
    return null;
  }
}
/** Die Einladung in der Adresszeile: Wer neu lädt oder sie abschreibt, kommt wieder hierher. */
function schreibeAdresse(code) {
  const u = new URL(location.href);
  if (code) u.searchParams.set('ansicht', 'erleben');
  u.hash = code ? `raum=${code}` : '';
  try {
    history.replaceState(history.state, '', u.href.replace(/#$/, ''));
  } catch {
    // Adresse nicht änderbar: Der Link steht trotzdem im Menü
  }
}
/** Im Raum gilt eine Uhr für alle. */
function stelleRaumzeit() {
  const { iso } = raum.spiegel.will,
    h = raum.spiegel.uhr;
  if (sim.iso !== iso) setDay(iso, h);
  stelleStunde(h);
}
function betrete(code, platz = 'waechter', posten = null) {
  beendeRolle();
  verlasse();
  const adresse = serveradresse();
  if (!adresse) return toast('Die gemeinsame Nachtwache ist noch nicht eingerichtet. Allein kannst du schon wachen.');
  const spiegel = erzeugeSpiegel({ sende: (b) => leitung.sende(b) });
  const leitung = erzeugeLeitung({
    adresse,
    code,
    eintritt() {
      // Hat der Server neu begonnen, kennt er mich nicht mehr: Dann möchte ich dorthin, wo ich zuletzt war.
      const ich = spiegel.will && spiegel.leute.find((l) => l.ich),
        nr = !ich ? null : ich.platz === 'fackel' ? TRAEGER.indexOf(ich.figur) : postenVon(ich.figur);
      return [spiegel.will?.schluessel ?? gemerkterRaum(code), ich?.platz ?? platz, ich ? (nr < 0 ? null : nr) : posten]; // prettier-ignore
    },
    nimm(b) {
      if (b[0] === 'nein') return toast(b[1]);
      const vorher = spiegel.will?.schluessel;
      spiegel.nimm(b);
      if (b[0] !== 'will') return;
      richteRaum();
      if (vorher && vorher !== spiegel.will.schluessel)
        toast(`Der Raum hat neu begonnen. Du heißt jetzt ${spiegel.leute.find((l) => l.ich)?.name}.`);
    },
    stand(s, satz, warum) {
      if (raum?.leitung !== leitung) return;
      if (s !== 'aus') return spiel?.rolle === 'gemeinsam' && spiel.tafel.stand(s);
      beendeRolle();
      verlasse();
      if (satz) zeigeGrund({ code, satz, warum, platz, schluessel: spiegel.will?.schluessel });
    },
  });
  raum = { code, leitung, spiegel, kammern: null };
  const tafel = erzeugeEinladung({
    eltern: huelle.eltern,
    was: { text: 'Verbinde mit dem Raum …', quelle: null, zweiteAufschrift: 'Abbrechen' },
    nein: () => (beendeRolle(), schreibeAdresse(null)),
  });
  const { entferne } = tafel;
  // Wer inzwischen etwas anderes beginnt, will nicht mehr hinein.
  tafel.entferne = () => (entferne(), !raum?.spiegel.will && verlasse());
  spiel = { rolle: 'einladung', posten: null, tafel };
}
/** Der Raum hat geantwortet: beim ersten Mal wird alles aufgebaut, danach nur der Platz gewechselt */
function richteRaum() {
  const { spiegel, code } = raum,
    { schluessel, iso, tore } = spiegel.will;
  merkeRaum({ code, schluessel });
  if (spiel?.rolle === 'gemeinsam') return spiel.tafel.zeige();
  beendeRolle(); // der Kasten »Verbinde …«
  setzeFolge(false);
  inDenMikdash();
  WACHT.kohen = 0;
  raum.kammern = mikdash.kammern; // alle gehen durch dasselbe Haus
  mikdash.kammern = 'mischna';
  stelleRaumzeit();
  const ruhe = ohneFeuer();
  mikdash.tore = tore;
  WACHT.spiel = view.ohneSchilder = true;
  schreibeAdresse(code);
  const tafel = erzeugeGemeinsam({
    eltern: huelle.eltern,
    spiegel,
    gang: () => (spiel?.rolle === 'gemeinsam' ? gang : null),
    ruhe,
    ladeEin,
  });
  // Wer eine andere Rolle beginnt oder die Ansicht wechselt, verlässt damit den Raum.
  const { entferne } = tafel;
  tafel.entferne = () => (entferne(), verlasse());
  spiel = { rolle: 'gemeinsam', posten: null, tafel, iso };
  richteGang(null, {
    kern: spiegel.kern,
    figuren: [], // die eigene setzt der Spiegel ein
    zeichne(netz, auge) {
      if (ohneFeuer()) zeichneLichter(netz);
      tafel.bild(auge);
    },
  });
  const [, , d] = gang.ort;
  gang.richte(d);
  tafel.zeige();
  toast(empfang(spiegel.leute, gang.zustand.figuren));
}
/** Trennt die Verbindung; der Platz wird sofort frei. */
function verlasse() {
  if (!raum) return;
  const { leitung, kammern } = raum;
  raum = null;
  leitung.ende();
  if (kammern) mikdash.kammern = kammern;
  merkeRaum(null);
  schreibeAdresse(null);
}
async function ladeEin() {
  const url = einladung(raum.code),
    angaben = { title: 'Gemeinsame Nachtwache', text: 'Wache mit mir im Beit HaMikdasch:', url };
  if (GROB.matches && navigator.share)
    try {
      return await navigator.share(angaben);
    } catch (e) {
      if (e.name === 'AbortError') return;
    }
  try {
    await navigator.clipboard.writeText(url);
    toast('Der Link ist kopiert. Wer ihn öffnet, kommt in diesen Raum.');
  } catch {
    modal('Einladung', `<p>Diesen Link weitergeben:</p><p><a href="${url}">${url}</a></p>`);
  }
}
/** Der Raum ist nicht zu erreichen oder hat geschlossen: warum, und was man tun kann */
function zeigeGrund({ code, satz, warum, platz, schluessel }) {
  const neu = warum === 4000;
  schreibeAdresse(code);
  const tafel = erzeugeEinladung({
    eltern: huelle.eltern,
    was: {
      text: satz,
      quelle: null,
      aufschrift: neu ? 'Neu laden' : { 4004: 'Hier weiterwachen', 4008: 'Weiterwachen' }[warum] || 'Erneut versuchen',
      zweiteAufschrift: 'Schließen',
    },
    ja() {
      if (schluessel) merkeRaum({ code, schluessel }); // derselbe Mensch, derselbe Platz, wenn der Raum ihn noch kennt
      if (neu) location.reload();
      else betrete(code, platz);
    },
    nein: () => (schreibeAdresse(null), beendeRolle()),
  });
  spiel = { rolle: 'einladung', posten: null, tafel };
}
function zeigeEinladung() {
  const code = codeAusAdresse();
  if (!code || !gang || raum?.code === code) return;
  if (!serveradresse())
    return toast('Die gemeinsame Nachtwache ist noch nicht eingerichtet. Allein kannst du schon wachen.');
  if (gemerkterRaum(code)) return betrete(code);
  beendeRolle();
  const tafel = erzeugeEinladung({
    eltern: huelle.eltern,
    ja: () => betrete(code),
    nein: () => (schreibeAdresse(null), beendeRolle()),
  });
  spiel = { rolle: 'einladung', posten: null, tafel };
}
/** @param wahl (platz, posten) => void · leute wer da ist · jetzt der eigene Eintrag daraus */
const plaetzemenue = (wahl, leute = [], jetzt = null) => {
  const am = (figur) => leute.find((l) => l.figur === figur),
    traeger = TRAEGER.map(am).filter(Boolean),
    parbar = waechterId(PARBAR);
  // Wer den Platz schon hat; ist es jemand anderes, ist er nicht zu wählen.
  const hat = { waechter: am(parbar), begleiter: am(GESELL), aufseher: am(AUFSEHER) };
  return Object.entries(PLATZNAME).map(([platz, text]) => {
    const aktiv = platz === 'waechter' ? jetzt?.figur === parbar : jetzt?.platz === platz,
      da = aktiv ? null : platz === 'fackel' ? traeger.length > 1 && traeger[0] : hat[platz];
    return {
      text,
      unterzeile: da
        ? platz === 'fackel'
          ? `das tun schon ${traeger.map((l) => l.name).join(' und ')}`
          : `das tut schon ${da.name}`
        : {
            waechter: 'draußen im Westen; nur hier wacht man nicht allein',
            begleiter: 'beim Wächter sitzen (Tamid 27a)',
            aufseher: 'du machst die Runde von Wache zu Wache',
            fackel: 'zu zweit vor dem Isch Har HaBajit (Middot 1:2)',
          }[platz],
      gruppe: jetzt ? 'Platz wechseln' : 'Einen Raum eröffnen',
      aktiv,
      gesperrt: !!da,
      wahl: () => aktiv || wahl(platz, platz === 'waechter' ? PARBAR : null),
    };
  });
};
function raummenue(gehe) {
  if (spiel?.rolle !== 'gemeinsam')
    return [
      ...plaetzemenue((platz, posten) => betrete(neuerCode(), platz, posten)),
      {
        text: 'Wie geht das?',
        gruppe: 'Gut zu wissen',
        handlung: true,
        wahl: () =>
          modal(
            'Gemeinsame Nachtwache',
            '<p>Du eröffnest einen Raum und gibst den Link weiter. Wer ihn öffnet, ist in derselben Nacht. Ohne Link findet niemand den Raum.</p><p>Es gibt nur die Plätze, die überliefert sind. <b>Zu zweit</b> seid ihr am Parbar: Einer wacht, der andere sitzt zur Gesellschaft bei ihm (Tamid 27a). <b>Zu dritt</b> könnt ihr auch die Runde gehen: der Isch Har HaBajit und zwei, die mit Fackeln vorangehen (Middot 1:2; dass es zwei waren, ist Annahme). <b>Alle anderen</b> wachen jeder allein auf einem der übrigen zwanzig Posten (Middot 1:1; Rosch zu Tamid 27a), und die Runde kommt bei jedem vorbei. Mehr als 25 haben in einem Raum keinen Platz.</p><p>Jeder bekommt den Namen eines Torhüters (I Chronik 9:17; 26:1–11). Es gibt kein Konto, nur feste Sätze zum Sagen, und gespeichert wird nichts von dir (☰, Datenschutz). Geht der Letzte, ist der Raum fort; tut eine halbe Stunde niemand etwas, schließt er.</p><p>Reißt das Netz ab, bleibt dein Platz zwei Minuten frei, und du kommst von selbst zurück. Der Server ist kostenlos und hat am Tag nur begrenzt Zeit.</p><p>Alle anderen Rollen laufen wie immer nur in deinem Browser.</p>',
          ),
      },
    ];
  const { leute, will } = raum.spiegel,
    ich = leute.find((l) => l.ich);
  return [
    { text: 'Einladen', unterzeile: 'den Link zu diesem Raum weitergeben', gruppe: 'Dieser Raum', handlung: true, wahl: ladeEin }, // prettier-ignore
    ...plaetzemenue((platz, posten) => raum?.spiegel.wechsle(platz, posten), leute, ich),
    { ...unterseite('Bestimmter Posten', '', gehe, 'raumposten', 'Platz wechseln'), unterzeile: 'an einem der 21 Posten wachen, allein' }, // prettier-ignore
    ...leute.map((l) => ({
      text: l.ich ? `${l.name} (du)` : l.name,
      unterzeile: tut(l),
      gruppe: `Wer da ist (${leute.length})`,
      nurText: true, // Niemand verlässt seinen Posten, um einen anderen zu besuchen.
      wahl() {},
      aktiv: l.figur === will.ich,
    })),
  ];
}
const raumposten = () =>
  GRUPPEN.flatMap(([gruppe, muster]) =>
    POSTEN.flatMap((p, i) => {
      if (!muster.test(p.id)) return [];
      const da = raum?.spiegel.leute.find((l) => l.figur === waechterId(i));
      return [{ text: p.name, unterzeile: da && !da.ich ? `hier wacht ${da.name}` : i === PARBAR ? 'der Parbar, nach Raschi zu Sewachim 55b' : null, gruppe, gesperrt: !!da && !da.ich, aktiv: !!da?.ich, wahl: () => da || raum?.spiegel.wechsle('waechter', i) }]; // prettier-ignore
    }),
  );

// ---- Rolle: der Weg des Pilgers ----

const istJomKippur = () => plan.fest.code.includes('yk');
const zeitDesGesangs = () => tekiaZeit(sim.iso) ?? 9;
function stelleStunde(h) {
  stelleUhr(Math.round(h * 60));
  sim.h = h; // der Regler kennt nur ganze Minuten
  sim.speed = ECHTZEIT;
  sim.running = true;
  refresh(true);
  save();
}
function beginnePilger(person) {
  setzeFolge(false);
  inDenMikdash();
  spiel?.tafel.entferne();
  WACHT.spiel = false;
  WACHT.kohen = 0;
  // Zwölf Minuten vor der Tekia: So lange dauert der Weg ungefähr, und die Tore stehen offen.
  stelleStunde(zeitDesGesangs() - 0.2);
  mikdash.tore = torstand(sim.iso, sim.h);
  view.ohneSchilder = true;
  spiel = { rolle: 'pilger', posten: person, tafel: null, blaest: false };
  let g = null;
  richteGang(null, {
    ...erzeugePilger({ person, kammern: mikdash.kammern }),
    zeichne: (netz) => g && zeichneAbgelegtes(netz, g.zustand),
  });
  g = gang;
  spiel.tafel = erzeugePilgerspiel({
    eltern: huelle.eltern,
    gang,
    person,
    jomKippur: istJomKippur(),
    zumGesang: () => stelleStunde(zeitDesGesangs() - 25 / 3600),
    beende: () => beendeRolle(),
  });
}
const personen = () =>
  PERSONEN.map((p) => ({
    text: p.name,
    unterzeile: p.zusatz,
    gruppe: p.links ? 'Geht links herum' : 'Geht rechts herum',
    aktiv: spiel?.rolle === 'pilger' && spiel.posten === p.id,
    wahl: () => beginnePilger(p.id),
  }));

// ---- Rolle: ein Morgen als Kohen ----

/** Wann die Tagesordnung etwas ansetzt; ohne Treffer null (an Jom Kippur gibt es nur das erste Los) */
const zeitVon = (muster) => events.find((e) => muster.test(e.title))?.h ?? null;
const ZEIT_DES_LOSES = [null, /Payis 1/, /Payis 2/, /Payis 3/, /Payis 3/];
function stelleKohenzeit(wozu) {
  const h = zeitVon(wozu === 'asche' ? /Terumat HaDeshen$/ : ZEIT_DES_LOSES[wozu]) + (wozu === 4 ? 0.05 : 0);
  if (typeof wozu === 'number') WACHT.kohen = wozu;
  stelleStunde(h);
  spiel.h = sim.h;
}
function beginneKohen(los) {
  setzeFolge(false);
  inDenMikdash();
  spiel?.tafel.entferne();
  WACHT.spiel = false;
  view.ohneSchilder = true;
  spiel = { rolle: 'kohen', posten: los, tafel: null, h: 0, iso: sim.iso };
  stelleKohenzeit(los);
  mikdash.tore = torstand(sim.iso, sim.h);
  const art = { los, kammern: mikdash.kammern, fackeln: !ohneFeuer(), jomKippur: istJomKippur() };
  let g = null;
  richteGang(null, {
    ...erzeugeKohen(art),
    startwert: (Date.now() / 1000) | 0,
    zeichne(netz, auge) {
      if (g) zeichneAsche(netz, g.zustand, art.kammern, auge);
      if (ohneFeuer()) zeichneLichter(netz);
    },
  });
  g = gang;
  spiel.tafel = erzeugeKohenspiel({
    eltern: huelle.eltern,
    gang,
    ...art,
    uhr: stelleKohenzeit,
    beende: () => beendeRolle(),
  });
}
const lose = () =>
  LOSE.map((l, i) => {
    const zu = zeitVon(ZEIT_DES_LOSES[i + 1]) === null;
    return {
      text: l.name,
      unterzeile: zu ? 'heute dient der Kohen Gadol allein' : l.dienst,
      gruppe: i ? 'In der Lischkat HaGasit' : 'Ab dem Beit HaMoked',
      gesperrt: zu,
      aktiv: spiel?.rolle === 'kohen' && WACHT.kohen === i + 1,
      wahl: () => beginneKohen(i + 1),
    };
  });

// ---- Rolle: einen Dienst mittun, Schritt für Schritt (Tamid, Sänger, Torhüter, Segen, Kohen auf Wache) ----

function beginneDienst(id, { nr = 0, ab = null, getan = [], selbst = false } = {}) {
  setzeFolge(false);
  inDenMikdash();
  spiel?.tafel.entferne();
  WACHT.spiel = false;
  WACHT.kohen = 0;
  view.ohneSchilder = true;
  const { iso } = sim,
    dienst = DIENST.get(id),
    lage = mikdash.kammern,
    schritte = dienst.schritteAm(iso),
    // Nicht jeden Tag gibt es dieselben Schritte: Ein Kapitel beginnt bei seiner Kennung.
    erster = ab ? Math.max(0, schritte.findIndex((s) => kennung(s) === ab)) : nr, // prettier-ignore
    kern = erzeugeTamid({
      dienste: events,
      standVon: (wer, t) => standVon(wer, iso, t, lage),
      schritte,
      nr: erster,
      getan,
      melde: (art, was) => tafel.ereignis({ art, wer: ICH, ...was }),
    });
  const tafel = erzeugeTamidspiel({
    eltern: huelle.eltern,
    dienst,
    kern,
    gang: () => gang,
    ton,
    selbst,
    jetzt: () => elapsed,
    stelle(t) {
      stelleStunde(t / 3600);
      mikdash.tore = torstand(sim.iso, sim.h);
    },
    beende: () => beendeRolle(),
  });
  spiel = { rolle: 'tamid', posten: id, tafel };
  tafel.beginne(kern.z.nr);
  const p = standVon(tafel.schritt.wer, iso, sim.h * 3600 + 0.01, lage);
  richteGang(null, {
    ...koerper([p.x, p.y, 0, p.d], dienst.herkunft),
    vor: tafel.vor,
    folgt: tafel.folgt,
    los: tafel.los,
    zeichne: tafel.zeichne,
  });
  tafel.zeige();
}
/** Weitermachen, wo man war, oder von vorn */
function wahlDienst(id) {
  const dienst = DIENST.get(id),
    zu = dienst.gesperrt(sim.iso);
  if (zu) {
    const tag = naechsterTag(dienst, sim.iso);
    return [
      { text: 'Heute nicht', unterzeile: zu, gesperrt: true },
      ...(tag
        ? [
            {
              text: 'Zum nächsten Tag mit diesem Dienst',
              unterzeile: new Date(`${tag}T12:00:00Z`).toLocaleDateString('de', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                timeZone: 'UTC',
              }),
              handlung: true,
              wahl: () => (setDay(tag, sim.h), beginneDienst(id, gemerkterDienst(dienst) ?? {})),
            },
          ]
        : []),
    ];
  }
  const w = gemerkterDienst(dienst),
    schritte = dienst.schritteAm(sim.iso);
  return [
    ...(w && (w.nr > 0 || w.getan.length)
      ? [{ text: 'Weitermachen', unterzeile: `${w.getan.length} Schritte getan`, handlung: true, wahl: () => beginneDienst(id, w) }] // prettier-ignore
      : []),
    { text: 'Von vorn beginnen', unterzeile: dienst.beginn, handlung: true, wahl: () => beginneDienst(id, { selbst: w?.selbst }) }, // prettier-ignore
    ...kapitelAm(dienst, sim.iso)
      .filter((k) => schritte.some((s) => s.kapitel === k.nr))
      .map((k) => ({
        text: k.name,
        unterzeile: dienst.stelle(k),
        gruppe: 'Bei einem Kapitel beginnen',
        handlung: true,
        wahl: () => beginneDienst(id, { ...(w ?? {}), ab: kennung(schritte.find((s) => s.kapitel === k.nr)) }),
      })),
  ];
}

// ---- Rolle: mit einem Opfer, nach dem Fahrplan ----

let bringt = null; // 'mann' | 'frau', bis man das Opfer wählt
const alsFrau = () => (bringt ? bringt === 'frau' : !!gemerkt()?.frau);
function beginneFahrplan(wahl) {
  setzeFolge(false);
  inDenMikdash();
  spiel?.tafel.entferne();
  WACHT.spiel = false;
  WACHT.kohen = 0;
  WACHT.opfert = view.ohneSchilder = true;
  const { opfer, art, frau = false, getan = [], nr = 0, selbst = false } = wahl,
    tag = wahl.tag ?? opfertag(sim.iso, opfer),
    regeln = erzeugeFahrplan({ opfer, art, frau, getan, nr, kammern: mikdash.kammern }),
    male = erzeugeOpfergang();
  spiel = { rolle: 'fahrplan', posten: opfer, tafel: null, h: 0, iso: tag };
  /** Stellt die Uhr auf die Stunde des Punktes, wenn sie nicht schon stimmt; frage = nur sagen, ob das nötig ist */
  const uhr = (p, frage = false) => {
    const { iso, von, bis } = punktzeit(p, tag, opfer);
    if (sim.iso === iso && sim.h >= von && sim.h <= bis) return false;
    if (frage) return true;
    if (sim.iso !== iso) setDay(iso, von);
    stelleStunde(von);
    [spiel.iso, spiel.h] = [sim.iso, sim.h];
    mikdash.tore = torstand(sim.iso, sim.h);
    return true;
  };
  const erster = regeln.punkte[nr]?.gilt ? nr : regeln.punkte.findIndex((p) => p.gilt);
  uhr(regeln.punkte[erster]);
  // Auch wenn die Uhr schon stimmte, etwa am Vortag beim Wechsel der Art: Sonst gälte sie im nächsten Bild als verstellt.
  [spiel.iso, spiel.h] = [sim.iso, sim.h];
  let g = null;
  richteGang(null, {
    ...regeln,
    zeichne(netz, auge) {
      if (!g?.zustand.fahrplan) return;
      const { rise, set } = sunlight(sim.iso);
      male(netz, {
        zustand: g.zustand,
        punkte: regeln.punkte,
        s: spiel?.tafel?.sekunden() ?? -1,
        zeit: elapsed,
        kamera: auge,
        boden: g.kern.gelaende.boden,
        nacht: sim.h < rise - 0.2 || sim.h > set + 0.1,
        mazza: plan.fest.code.includes('pesach'),
        // Am Rüsttag steht sie schon
        sukka: [plan, tagesplan(addDays(sim.iso, 1))].some((t) => t.fest.code.includes('sukkot')),
      });
    },
  });
  g = gang;
  gang.kern.schritt(); // damit der Stand schon beim ersten Bild da ist
  const p = regeln.plaetze(erster)[0][1];
  gang.richte(p[2], p[3]);
  spiel.uhr = uhr;
  spiel.tafel = erzeugeFahrplanspiel({
    eltern: huelle.eltern,
    gang,
    regeln,
    wahl: { opfer, art, frau, selbst, ...(REGEL.has(opfer) && { tag }) },
    uhr,
    jetzt: () => elapsed,
    anderesTier: (neues, stand) => beginneFahrplan({ opfer, art: neues, frau, tag, ...stand }),
    beende: () => beendeRolle(),
  });
  spiel.tafel.zeige();
  return tag;
}
const weitermachen = (passt) => {
  const w = gemerkt();
  return w && passt(w.opfer) && (w.nr > 0 || w.getan.length)
    ? [
        {
          text: 'Weitermachen',
          unterzeile: `${OPFERART.get(w.opfer).name}, ${w.getan.length} Punkte abgehakt`,
          gruppe: 'Dein Fahrplan',
          handlung: true,
          wahl: () => beginneFahrplan(w),
        },
      ]
    : [];
};
const werBringt = () =>
  [
    ['mann', 'Ein Mann'],
    ['frau', 'Eine Frau'],
  ].map(([id, text]) => ({
    text,
    unterzeile: id === 'frau' ? 'ohne Semicha; die Tenufa macht der Kohen' : null,
    gruppe: 'Wer bringt es?',
    aktiv: (id === 'frau') === alsFrau(),
    bleibtOffen: true,
    wahl: () => (bringt = id),
  }));
const alsDatum = (iso, wie = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('de', { ...wie, timeZone: 'UTC' });
function bringeDar(opfer, tag) {
  const o = OPFERART.get(opfer);
  tag = beginneFahrplan({ opfer, art: o.tiere[0], frau: alsFrau(), selbst: gemerkt()?.selbst, tag });
  bringt = null;
  toast(`Dein Tag im Mikdasch: ${alsDatum(tag)}.`);
}
/** Die Opfer der Pilger: erst das Fest und der Tag, dann das Opfer. Schabbat ist gesperrt, mit dem Grund. */
let festwahl = {}; // { regel, tag }, sonst das nächste Fest und sein erster offener Tag
const festtag = () => {
  const { regel, tage } = regeltage(sim.iso, festwahl.regel),
    offen = tage.filter((t) => !t.zu);
  return { regel, tage, gewaehlt: offen.find((t) => t.iso === festwahl.tag) ?? offen.find((t) => t.iso >= sim.iso) ?? offen.at(-1) }; // prettier-ignore
};
const tagesname = (t) => `${t.datum}, ${wochentag(t.iso)}`,
  wochentag = (iso) => alsDatum(iso, { weekday: 'long' }).replace('Samstag', 'Schabbat'),
  tageswort = (t) =>
    t.zu ??
    (t.tag === 1
      ? 'der erste Tag, wie es am besten ist'
      : t.tag === 8
        ? 'Schemini Azeret: der letzte Tag zum Nachholen'
        : 'nachholen');
function wahlRegeltag(gehe) {
  const { regel, tage, gewaehlt } = festtag();
  return tage.map((t) => ({
    text: tagesname(t),
    unterzeile: tageswort(t),
    gruppe: null,
    gesperrt: !!t.zu,
    aktiv: t === gewaehlt,
    bleibtOffen: true,
    wahl: () => {
      festwahl = { regel, tag: t.iso };
      gehe('regel');
    },
  }));
}
function wahlRegel(gehe) {
  const { regel, gewaehlt } = festtag(),
    kurz = { weekday: 'long', day: 'numeric', month: 'long' };
  return [
    ...weitermachen((o) => REGEL.has(o)),
    ...REGALIM.map((r) => ({
      text: r.name,
      unterzeile: `ab ${alsDatum(regeltage(sim.iso, r.id).erster, { day: 'numeric', month: 'long', year: 'numeric' })}`,
      gruppe: 'Zu welchem Fest?',
      aktiv: r.id === regel,
      bleibtOffen: true,
      wahl: () => (festwahl = { regel: r.id }),
    })),
    { ...unterseite(tagesname(gewaehlt), '', gehe, 'regeltag', 'An welchem Tag?'), unterzeile: tageswort(gewaehlt) },
    ...werBringt(),
    ...REGELOPFER.map((o) => {
      const vierzehn = o.id === 'chagiga14',
        zu = alsFrau() && o.nurMann;
      return {
        text: `${o.name} · ${o.deutsch}`,
        unterzeile: zu || (vierzehn ? `${o.kurz}; ${alsDatum(tagChagiga14(sim.iso), kurz)}` : o.kurz),
        gruppe: 'Welches Opfer?',
        gesperrt: !!zu,
        handlung: true,
        wahl: () => bringeDar(o.id, vierzehn ? undefined : gewaehlt.iso),
      };
    }),
    blaetterEintrag('Vorher nachlesen'),
  ];
}
function wahlFahrplan(gehe) {
  return [
    ...weitermachen(() => true),
    {
      ...unterseite('Opfer der Pilger', '', gehe, 'regel', 'An den Wallfahrtsfesten'),
      unterzeile: 'Re’ija, Chagiga und Freude an Pessach, Schawuot und Sukkot; mit Nachholen',
    },
    ...werBringt(),
    ...OPFER.map((o) => ({
      text: `${o.name} · ${o.deutsch}`,
      unterzeile: o.kurz,
      gruppe: 'Welches Opfer?',
      handlung: true,
      wahl: () => bringeDar(o.id),
    })),
    blaetterEintrag('Vorher nachlesen'),
  ];
}

// ---- Zu Besuch bei einer Mikwe ----

let vorherZeit = null; // { iso, h, speed, running, ort }: So stand die Uhr vor dem ersten Besuch, und dort ging man umher
/** Wo man danach wieder steht; die eigenen Orte gibt es nur in der Rolle. */
const NACH_DER_MIKWE = { moked: 'moked-steine', parwa: 'madichin' };
function naechstesJomKippur() {
  for (let i = 0; i < 400; i++) {
    const tag = addDays(sim.iso, i);
    if (tagesplan(tag).fest.code.includes('yk')) return tag;
  }
  return sim.iso;
}
/** Jede hat ihre Stunde: Jom Kippur bei den Tewilot, die Nacht unter dem Beit HaMoked, sonst heller Tag */
function stelleMikwenzeit(zeit) {
  const { iso, h } = vorherZeit;
  if (sim.iso !== iso && !/^jk/.test(zeit)) setDay(iso, h);
  if (/^jk/.test(zeit)) {
    const tag = plan.fest.code.includes('yk') ? sim.iso : naechstesJomKippur();
    if (sim.iso !== tag) setDay(tag, 6);
    // Die Uhr bleibt stehen, solange das Tuch hängt: Er kann nicht zugleich hier und beim Dienst sein.
    stelleStunde(zeitVon(zeit === 'jk1' ? /^Tevila 1/ : /^Tevila 4/) + 34 / 3600);
    sim.running = false;
    return refresh(true);
  }
  const { rise, set } = sunlight(sim.iso);
  if (zeit === 'nacht') stelleStunde(rise - 2.5);
  else stelleStunde(h > rise + 1 && h < set - 1.5 ? h : 9.5);
}
function beginneMikwe(id) {
  setzeFolge(false);
  inDenMikdash();
  loeseZuschauer();
  const vorherRolle = spiel?.rolle;
  spiel?.tafel.entferne();
  WACHT.spiel = WACHT.opfert = false;
  WACHT.kohen = 0;
  WACHT.mikwe = view.ohneSchilder = true;
  // Wer eben aus einer anderen Rolle kommt oder auf der Treppe stand, kehrt nicht dorthin zurück.
  const frei = !vorherRolle && !NACH[wo(...gang.ort)] && gang.ort[1] < 400;
  vorherZeit ??= { iso: sim.iso, h: sim.h, speed: sim.speed, running: sim.running, ort: frei ? gang.ort : null };
  stelleMikwenzeit(MIKWE.get(id).zeit);
  mikdash.tore = torstand(sim.iso, sim.h);
  const lage = mikdash.kammern,
    regeln = erzeugeMikwe({ id, kammern: lage }),
    male = erzeugeMikwenbild(id, lage);
  spiel = { rolle: 'mikwe', posten: id, tafel: null, lage, iso: sim.iso, h: sim.h };
  let g = null;
  richteGang(null, { ...regeln, zeichne: (netz) => male(netz, g?.zustand.mikwe?.szene, elapsed) });
  g = gang;
  gang.kern.schritt(); // damit der Stand schon beim ersten Bild da ist
  const p = regeln.plaetze(0);
  gang.richte(p[2], p[3]);
  spiel.tafel = erzeugeMikwenspiel({
    eltern: huelle.eltern,
    gang,
    id,
    ton,
    naechste: () => beginneMikwe(MIKWEN[(MIKWEN.findIndex((m) => m.id === id) + 1) % MIKWEN.length].id),
    beende: () => beendeRolle(),
  });
  spiel.tafel.zeige();
}
const mikwenmenue = () => [
  ...MIKWEN.map((m) => ({
    text: m.name,
    unterzeile: m.wer,
    gruppe: 'Hingehen',
    aktiv: spiel?.rolle === 'mikwe' && spiel.posten === m.id,
    handlung: true,
    wahl: () => beginneMikwe(m.id),
  })),
  ...SONST.map((s) => ({
    text: s.name,
    unterzeile: s.stelle,
    gruppe: 'Was sonst im Mikdasch untertaucht',
    handlung: true,
    wahl: () => zeigeStufe(s.id),
  })),
];

/** Nach einem Besuch bei den Mikwen geht die Uhr wieder wie vorher */
function stelleUhrZurueck() {
  if (!vorherZeit) return;
  const { iso, h, speed, running } = vorherZeit;
  if (sim.iso !== iso) setDay(iso, h);
  Object.assign(sim, { h, speed, running });
  refresh(true);
  save();
  mikdash.tore = torstand(sim.iso, sim.h);
}
/** Zurück zum freien Gehen, dort, wo man steht */
function beendeRolle() {
  if (!spiel) return;
  const imHof = spiel.rolle === 'fahrplan' && gang.ort[1] > 400; // den Hof in Jerusalem gibt es nur auf dem Fahrplan
  const mikwe = spiel.rolle === 'mikwe' && spiel.posten;
  spiel.tafel.entferne();
  spiel = null;
  WACHT.spiel = WACHT.opfert = WACHT.mikwe = view.ohneSchilder = false;
  WACHT.kohen = 0;
  const dort = vorherZeit?.ort;
  if (mikwe) stelleUhrZurueck();
  vorherZeit = null;
  richteGang(
    EIGEN.includes(mikwe)
      ? offenerPlatz(dort ?? kammern().find((k) => k.id === NACH_DER_MIKWE[mikwe])?.ort ?? ORTE_ZU_FUSS[0].ort)
      : imHof
        ? ORTE_ZU_FUSS[0].ort
        : gang.ort,
  );
}
const HERKUNFT = { kohen: 'Kohanim', levi: 'Levi’im', jisrael: 'Jisrael' };
const rollenname = () =>
  spiel &&
  (spiel.rolle === 'pilger'
    ? `Pilger · ${PERSON.get(spiel.posten).name}`
    : spiel.rolle === 'fahrplan'
      ? `Fahrplan · ${OPFERART.get(spiel.posten).name}`
      : spiel.rolle === 'kohen'
        ? `Kohen · ${LOSE[WACHT.kohen - 1].name}`
        : spiel.rolle === 'tamid'
          ? `${DIENST.get(spiel.posten).ganzerTag ? 'Tag · ' : ''}${DIENST.get(spiel.posten).name}`
          : spiel.rolle === 'mikwe'
            ? `Mikwe · ${MIKWE.get(spiel.posten).name}`
            : spiel.rolle === 'levi'
              ? `Levi · ${POSTEN[spiel.posten].name}`
              : spiel.rolle === 'gemeinsam'
                ? `Gemeinsam · ${raumplatz()}`
                : spiel.rolle === 'einladung'
                  ? 'Gemeinsame Nachtwache'
                  : 'Isch Har HaBajit · Runde');
const PLATZKURZ = { begleiter: 'Am Parbar', aufseher: PLATZNAME.aufseher, fackel: 'Auf der Runde' };
function raumplatz() {
  const ich = raum?.spiegel.leute.find((l) => l.ich);
  return !ich ? 'Nachtwache' : ich.platz !== 'waechter' ? PLATZKURZ[ich.platz] : postenVon(ich.figur) === PARBAR ? 'Am Parbar' : POSTEN[postenVon(ich.figur)].name; // prettier-ignore
}
const GRUPPEN = [
  ['Tore des Tempelbergs', /^(chulda|schuschan|tadi|kiponos)/],
  ['Ecken des Tempelbergs', /^berg-/],
  ['Tore der Asara', /^(tor-|nikanor)/],
  ['Ecken der Asara', /^asara-/],
  ['Kammern und hinter dem Haus', /^(kammer-|hinter-)/],
];
const wachtposten = () =>
  GRUPPEN.flatMap(([gruppe, muster]) =>
    POSTEN.flatMap((p, i) =>
      muster.test(p.id)
        ? [
            {
              text: p.name,
              gruppe,
              aktiv: spiel?.rolle === 'levi' && spiel.posten === i,
              wahl: () => beginneRolle('levi', i),
            },
          ]
        : [],
    ),
  );

/** Nachts ist der Heichal geschlossen; wer dorthin will, steht vor dem Ulam. */
const offenerPlatz = (ort) =>
  mikdash.tore !== 'offen' && heilig(ort[0], ort[1]) === 'heichal'
    ? ORTE_ZU_FUSS.find((o) => o.id === 'ulam').ort
    : ort;
/** Welcher Platz gerade gilt. Im Zeitraffer wechselt er nicht, sonst ginge es im Sekundentakt hin und her. */
const platzNr = (liste, e) =>
  sim.speed < NACH_UHR
    ? nurAmEnde(e)
      ? liste.length - 1
      : 0
    : Math.max(
        0,
        liste.findLastIndex((p) => p.ab <= (sim.h - e.h) * 3600 + 0.5),
      );
function stelleZuschauer() {
  gang.stelle(offenerPlatz(zuschauer.liste[zuschauer.nr].platz));
  zuschauer.ort = gang.ort;
  letzte = wo(...gang.ort); // keine Tafel über dem, was man gerade sehen will
  huelle.tafel.classList.remove('er-da');
}
function loeseZuschauer() {
  zuschauer = begleitung.dienst = null;
}
/** Stellt einen sofort dorthin, wo ein Dienst zu sehen ist, mit dem Blick auf die Handelnden. */
function geheZumDienst(e = gezeigt() ?? events[0]) {
  if (!gang) return;
  beendeRolle();
  mikdash.tore = torstand(sim.iso, sim.h); // sonst gälte noch das Tor von vor dem Sprung
  const liste = plaetze(e);
  zuschauer = { e, liste, nr: platzNr(liste, e), ort: null };
  begleitung.dienst = e; // Die Karte erklärt den Dienst, nicht den nächsten Ort.
  stelleZuschauer();
}
/** Zieht der Dienst weiter, geht man mit, solange man nicht selbst losgegangen ist. */
function folgeAlsZuschauer() {
  if (!zuschauer) return;
  const [x, y] = gang.ort;
  if (spiel || gezeigt() !== zuschauer.e || Math.hypot(x - zuschauer.ort[0], y - zuschauer.ort[1]) > 1.5)
    return loeseZuschauer();
  const nr = platzNr(zuschauer.liste, zuschauer.e);
  if (nr <= zuschauer.nr) return;
  zuschauer.nr = nr;
  // Kurz abblenden: Ein harter Sprung sähe aus wie ein Fehler.
  const { blende } = huelle,
    wer = zuschauer;
  blende.classList.add('er-zu');
  setTimeout(() => {
    if (gang && zuschauer === wer) stelleZuschauer();
    blende.classList.remove('er-zu');
  }, 260);
}
/** Jede Kammer der Mischna: Man geht hinein, oder es steht da, warum nicht. */
const kammermenue = () =>
  [...kammern()]
    .sort((a, b) => !!a.grund - !!b.grund)
    .map((k) => {
      const zu = k.ort && offenerPlatz(k.ort) !== k.ort;
      return {
        text: k.name,
        unterzeile: k.grund ?? (zu ? 'nachts geschlossen' : k.stelle),
        gruppe: k.gruppe,
        gesperrt: zu,
        handlung: true,
        wahl: () => {
          if (k.mikwe) return beginneMikwe(k.mikwe);
          if (!k.ort) return zeigeStufe(k.id);
          beendeRolle();
          gang?.stelle(k.ort);
        },
      };
    });
const ortsmenue = (knopf) =>
  seitenmenue({
    knopf,
    klasse: 'bt-ortsfeld',
    seiten: {
      haupt: {
        titel: () => rollenname() || 'Zu Fuß',
        inhalt: (gehe) => [
          ...(spiel
            ? [
                {
                  text:
                    {
                      pilger: 'Weg beenden',
                      kohen: 'Dienst beenden',
                      tamid: 'Dienst beenden',
                      fahrplan: 'Fahrplan beenden',
                      mikwe: 'Mikwe verlassen',
                      gemeinsam: 'Raum verlassen',
                      einladung: 'Schließen',
                    }[spiel.rolle] ?? 'Wache beenden',
                  unterzeile: /fahrplan|tamid/.test(spiel.rolle) ? 'deine Häkchen bleiben' : 'frei umhergehen',
                  gruppe: 'Rolle',
                  handlung: true,
                  wahl: beendeRolle,
                },
              ]
            : []),
          {
            ...unterseite('Mit einem Opfer', '', gehe, 'fahrplan', 'Rolle'),
            unterzeile: 'dein Fahrplan zum Abhaken, vom Entschluss bis zur Heimkehr',
          },
          {
            ...unterseite('Ein ganzer Tag', '', gehe, 'tage', 'Rolle'),
            unterzeile: 'als Kohen, Sänger, Torhüter oder Jisrael im Maamad, von früh bis in die Nacht',
          },
          {
            ...unterseite('Pilger', '', gehe, 'personen', 'Rolle'),
            unterzeile: 'durch das Tor bis vor den Altar, je nachdem, wer du bist',
          },
          {
            ...unterseite('Kohen · Tamid am Morgen', '', gehe, 'tamid', 'Rolle'),
            unterzeile: 'der ganze Dienst Schritt für Schritt, mit eigener Hand, bis zum Ketoret und zum Lied',
          },
          ...['ketoret-morgen', 'tamid-nachmittag', 'ketoret-nachmittag', 'altardienst', 'ketoret-herstellen'].map(
            (id) => {
              const d = DIENST.get(id);
              return { ...unterseite(d.name, '', gehe, id, 'Rolle'), unterzeile: d.gesperrt(sim.iso) ?? d.zusatz };
            },
          ),
          {
            ...unterseite('Schabbat, Rosch Chodesch und Feste', '', gehe, 'festtage', 'Rolle'),
            unterzeile: 'Schabbat und Rosch Chodesch, Pessach, Omer, Schawuot, Bikkurim und Sukkot',
          },
          {
            ...unterseite('Sänger, Trompeten, Torhüter, Segen, Wache', '', gehe, 'dienste', 'Rolle'),
            unterzeile: 'fünf weitere Dienste der Levi’im und Kohanim, Schritt für Schritt',
          },
          {
            ...unterseite('Kohen', '', gehe, 'lose', 'Rolle'),
            unterzeile: 'untertauchen, losen und die Asche heben',
          },
          {
            ...unterseite('Levi auf Wache', '', gehe, 'posten', 'Rolle'),
            unterzeile: 'eine Nacht an einem der 21 Posten',
          },
          {
            text: 'Isch Har HaBajit',
            unterzeile: 'mit Fackeln von Wache zu Wache',
            gruppe: 'Rolle',
            aktiv: spiel?.rolle === 'isch',
            wahl: () => beginneRolle('isch', 0),
          },
          ...(serveradresse()
            ? [
                {
                  ...unterseite('Gemeinsame Nachtwache', '', gehe, 'raum', 'Rolle'),
                  unterzeile: raum
                    ? 'einladen, Platz wechseln, wer da ist'
                    : 'mit anderen in derselben Nacht, über einen Link',
                },
              ]
            : []),
          {
            text: 'Zum Dienst',
            unterzeile: dienstname(gezeigt()),
            gruppe: 'Jetzt',
            handlung: true,
            wahl: () => geheZumDienst(),
          },
          {
            ...unterseite('Kammern', '', gehe, 'kammern', 'Jetzt'),
            unterzeile: 'hineingehen, oder warum es nicht geht',
          },
          {
            ...unterseite('Mikwen', '', gehe, 'mikwen', 'Jetzt'),
            unterzeile: 'alle sechs, vom Dach der Parwa bis zum Ölberg',
          },
          ...ORTE_ZU_FUSS.map((o) => ({
            text: o.name,
            unterzeile: offenerPlatz(o.ort) === o.ort ? o.zusatz : 'nachts geschlossen',
            gesperrt: offenerPlatz(o.ort) !== o.ort,
            gruppe: o.gruppe,
            handlung: true,
            wahl: () => (beendeRolle(), gang?.stelle(o.ort)),
          })),
          {
            text: 'Kopf wippt beim Gehen',
            gruppe: 'Einstellung',
            aktiv: gang?.wippen,
            bleibtOffen: true,
            wahl: () => setzeWippen(!gang.wippen),
          },
          {
            text: 'Geräusche',
            unterzeile: 'Schritte, Fackeln, Feuer, Tore, Nacht',
            gruppe: 'Einstellung',
            aktiv: hoert(),
            bleibtOffen: true,
            wahl: () => setzeGeraeusche(!hoert()),
          },
          { text: 'Von außen betrachten', gruppe: 'Einstellung', handlung: true, wahl: () => wechsle('betrachten') },
        ],
      },
      fahrplan: { titel: () => 'Mit einem Opfer', inhalt: wahlFahrplan },
      regel: { titel: () => 'Opfer der Pilger', zurueck: 'fahrplan', inhalt: wahlRegel },
      regeltag: { titel: () => 'An welchem Tag?', zurueck: 'regel', inhalt: wahlRegeltag },
      personen: { titel: () => 'Als wer kommst du?', inhalt: personen },
      lose: { titel: () => 'Welches Los?', inhalt: lose },
      festtage: {
        titel: () => 'Schabbat, Rosch Chodesch und Feste',
        inhalt: (gehe) =>
          MITDIENEN.filter((d) => d.festtag).map((d) => ({
            ...unterseite(d.name, '', gehe, d.id, d.festtag),
            unterzeile: d.gesperrt(sim.iso) ? `heute nicht; ${d.zusatz}` : d.zusatz,
          })),
      },
      tage: {
        titel: () => 'Wessen Tag?',
        inhalt: (gehe) =>
          GANZE_TAGE.map((d) => ({
            ...unterseite(d.name, '', gehe, d.id, HERKUNFT[d.herkunft]),
            unterzeile: d.gesperrt(sim.iso) ? `heute nicht; ${d.zusatz}` : d.zusatz,
          })),
      },
      dienste: {
        titel: () => 'Welcher Dienst?',
        inhalt: (gehe) =>
          MITDIENEN.filter((d) => !d.vorn && !d.festtag).map((d) => ({
            ...unterseite(d.name, '', gehe, d.id, d.herkunft === 'levi' ? 'Levi’im' : 'Kohanim'),
            unterzeile: d.gesperrt(sim.iso) ?? d.zusatz,
          })),
      },
      ...Object.fromEntries(
        [...GANZE_TAGE, ...MITDIENEN].map((d) => [
          d.id,
          {
            titel: () => d.titel,
            zurueck: d.ganzerTag ? 'tage' : d.vorn ? 'haupt' : d.festtag ? 'festtage' : 'dienste',
            inhalt: () => wahlDienst(d.id),
          },
        ]),
      ),
      posten: { titel: () => 'Wo hältst du Wache?', inhalt: wachtposten },
      raum: { titel: () => 'Gemeinsame Nachtwache', inhalt: raummenue },
      raumposten: { titel: () => 'Wo willst du wachen?', zurueck: 'raum', inhalt: raumposten },
      kammern: { titel: () => 'Kammern', inhalt: kammermenue },
      mikwen: { titel: () => 'Mikwen', inhalt: mikwenmenue },
    },
  });

/** Beim Übertreten einer Grenze: Name der Stufe, wer sie nicht überschreitet, Quelle */
function zeigeStufe(id) {
  const s = eintrag(id);
  if (!s || !huelle) return;
  schreibe(huelle.name, s.name);
  schreibe(huelle.he, s.he);
  schreibe(huelle.regel, s.regel);
  schreibe(huelle.quelle, s.stelle);
  huelle.tafel.classList.add('er-da');
  clearTimeout(uhr);
  uhr = setTimeout(() => huelle?.tafel.classList.remove('er-da'), Math.max(7000, s.regel.length * 45));
}

function beginne(eltern) {
  inDenMikdash();
  const griff = neu('div', 'er-griff'),
    feld = neu('div', 'er-daumen', neu('i')),
    [name, he, regel, quelle] = ['b', 'span', 'span', 'small'].map((art, i) =>
      neu(art, ['er-name', 'er-he', 'er-regel', 'er-quelle'][i]),
    ),
    tafel = neu('div', 'er-tafel', name, he, regel, quelle),
    blende = neu('div', 'er-blende');
  he.lang = 'he';
  he.dir = 'rtl';
  tafel.setAttribute('role', 'status');
  griff.setAttribute('aria-hidden', 'true');
  blende.setAttribute('aria-hidden', 'true');
  document.body.prepend(griff, blende);
  eltern.append(feld, tafel);
  huelle = { eltern, griff, feld, tafel, blende, name, he, regel, quelle };
  ton = erzeugeTon({ an: hoert(), musik: daempfe });
  // Jedes Tippen genügt dem Browser als Erlaubnis, auch auf einen Knopf der Rolle: Wer nur mitdient und nie selbst geht, hört
  // sonst nichts.
  ton.starte();
  for (const e of TIPPEN) document.addEventListener(e, weckeTon, true);
  torklang = erzeugeTorklang({
    ton,
    ruf: () =>
      toast('Kriat HaGever: Nach Raw ruft jetzt ein Mensch zum Dienst, nach Rabbi Schila kräht der Hahn (Joma 20b).'),
  });
  ton.quelle('altar', { art: 'feuer', x: (ALTAR.x0 + ALTAR.x1) / 2, y: (ALTAR.y0 + ALTAR.y1) / 2, z: ALTAR.z + 10 });
  richteGang(offenerPlatz(zuletzt ?? ORTE_ZU_FUSS[0].ort));
  setzeBegleiter(geheZumDienst);
  window.addEventListener('hashchange', zeigeEinladung);
  zeigeEinladung();
}
const TIPPEN = ['pointerup', 'click', 'keydown'],
  weckeTon = () => {
    if (ton && ton.stand.zustand !== 'running') ton.starte();
  };
/** Baut die eigene Figur neu auf: frei an einem Ort oder mit den Regeln einer Rolle */
function richteGang(start, regeln = null) {
  const { griff, feld } = huelle;
  gang?.ende();
  gang = erzeugeGang(griff, {
    start,
    spiel: regeln,
    ton,
    torklang,
    ereignis: (e) => {
      if (e.art === 'tore' && /zu|feier/.test(e.stand) && !spiel && !zuschauer && RANG_HOF.has(heilig(...gang.ort)))
        toast('Die Tore der Asara sind jetzt geschlossen (Middot 1:9). Unter »Ort« kommst du überallhin.');
      spiel?.tafel?.ereignis(e);
    },
    versperrt() {
      if (!spiel && /zu|feier/.test(mikdash.tore))
        toast('Nachts sind die Tore geschlossen (Middot 1:9). Unter »Ort« kommst du trotzdem weiter.');
    },
    wippen: wippt(),
    hinaus: () => toast('Das Tor des Heichal wird geschlossen. Du stehst jetzt im Ulam.'),
    schild(ort) {
      zeigeMikdashOrt(ort);
      gefragt = gang.ort;
    },
    daumen(stand) {
      feld.classList.toggle('er-an', !!stand);
      feld.style.left = stand ? `${stand.x}px` : '';
      feld.style.top = stand ? `${stand.y}px` : '';
      feld.firstChild.style.transform = stand ? `translate(${stand.dx}px, ${stand.dy}px)` : '';
    },
  });
  letzte = null;
}
/** Wie es an den eigenen Orten der Mikwen klingt */
const RAUMKLANG = { parwa: 'asara', majim: 'moked', moked: 'moked', oelberg: 'berg', stadt: 'nashim' };
/** Zwei Treppen führen dorthin, wo es zu Fuß nur als Rolle weitergeht. */
const NACH = { 'mesiba-bad': 'moked', 'mesiba-parwa': 'parwa' };
function steige(id) {
  const { blende } = huelle;
  gang.los();
  blende.classList.add('er-zu');
  setTimeout(() => {
    if (gang && !spiel) beginneMikwe(id);
    blende.classList.remove('er-zu');
  }, 260);
}
/** Viermal je Sekunde, zusammen mit der Leiste */
function takt() {
  if (!gang) return;
  // Raum von innen oder ein anderes Thema: Dort gilt die gewöhnliche Kamera.
  const hier = !roomView && country.scope === 'mikdash';
  huelle.griff.hidden = huelle.feld.hidden = huelle.tafel.hidden = !hier;
  if (!hier) {
    if (spiel) beendeRolle();
    return gang.los();
  }
  if (spiel?.rolle === 'gemeinsam') {
    raum.spiegel.schaue(gang.ort[2]);
    // Die Nacht ist für alle dieselbe; allein stellt sie niemand.
    const verstellt = sim.iso !== raum.spiegel.will.iso || Math.abs(sim.h - raum.spiegel.uhr) > 0.05;
    if (verstellt || Math.abs(sim.h - raum.spiegel.uhr) > 0.003 || !sim.running) {
      if (verstellt && raum.spiegel.will.iso === spiel.iso) toast('In der gemeinsamen Nacht gilt eine Uhr für alle.');
      spiel.iso = raum.spiegel.will.iso;
      stelleRaumzeit();
    }
    spiel.tafel.zeige();
  } else if (spiel?.rolle === 'einladung') spiel.tafel.zeige();
  else if (spiel?.rolle === 'pilger') {
    // Nach jedem Abschnitt des Gesangs wirft sich das Volk nieder; das Bild weiß, wann.
    const blaest = verneige() > 0;
    if (blaest && !spiel.blaest) gang.pilger('tekia');
    spiel.blaest = blaest;
    if (/zu|feier/.test(torstand(sim.iso, sim.h))) {
      beendeRolle();
      toast('Es ist Nacht, die Tore sind geschlossen: Der Pilgerweg ist zu Ende.');
    } else spiel.tafel.zeige();
  } else if (spiel?.rolle === 'kohen') {
    // Wer selbst an der Uhr stellt, beendet damit den Dienst.
    if (spiel.iso !== sim.iso || Math.abs(sim.h - spiel.h) > 0.4) {
      beendeRolle();
      toast('Du hast die Zeit verstellt: Dein Dienst als Kohen ist zu Ende.');
    } else {
      spiel.h = sim.h;
      spiel.tafel.zeige();
    }
  } else if (spiel?.rolle === 'tamid') {
    if (spiel.tafel.verstellt) {
      beendeRolle();
      toast('Du hast die Zeit verstellt: Dein Dienst ruht. Unter »Ort« machst du dort weiter, wo du warst.');
    } else spiel.tafel.zeige();
  } else if (spiel?.rolle === 'fahrplan') {
    // Wer selbst an der Uhr stellt, verlässt den Fahrplan; die Häkchen bleiben.
    if (spiel.iso !== sim.iso || Math.abs(sim.h - spiel.h) > 0.4) {
      beendeRolle();
      toast('Du hast die Zeit verstellt: Der Fahrplan ruht. Unter »Ort« machst du dort weiter, wo du warst.');
    } else {
      spiel.h = sim.h;
      if (gang.zustand.fahrplan?.phase === 'da') spiel.uhr(spiel.tafel.punkt); // bleibt in der Stunde des Punktes
      spiel.tafel.zeige();
    }
  } else if (spiel?.rolle === 'mikwe') {
    // Wer selbst an der Uhr stellt oder die Kammern umlegt, geht wieder frei umher; die neue Zeit bleibt.
    if (spiel.iso !== sim.iso || Math.abs(sim.h - spiel.h) > 0.4 || spiel.lage !== mikdash.kammern) {
      vorherZeit = null;
      beendeRolle();
      toast('Du hast die Zeit oder die Kammern verstellt: Dein Besuch bei der Mikwe ist zu Ende.');
    } else {
      spiel.h = sim.h;
      spiel.tafel.zeige();
    }
  } else if (spiel) {
    // Wer die Uhr auf den Tag stellt, beendet damit die Wache.
    const h = sim.h;
    if (h > sunlight(sim.iso).rise && h < sunlight(sim.iso).set) {
      beendeRolle();
      toast('Es ist Tag: Die Nachtwache ist zu Ende.');
    } else spiel.tafel.zeige();
  }
  folgeAlsZuschauer();
  const [x, y] = gang.ort,
    // Die eigenen Orte liegen über oder unter dem, was die Karte dort kennt.
    fern = spiel?.rolle === 'mikwe' && EIGEN.includes(spiel.posten) && spiel.posten,
    s = fern ? letzte : wo(x, y),
    { rise, set } = sunlight(sim.iso);
  ton.umgebung({
    nacht: sim.h < rise - 0.4 || sim.h > set + 0.3 ? 1 : 0,
    raum: fern ? RAUMKLANG[fern] : klangraum(x, y),
  });
  // Wer weitergeht, liest wieder, wo er ist.
  if (gefragt && Math.hypot(x - gefragt[0], y - gefragt[1]) > 8) {
    gefragt = null;
    zeigeMikdashOrt(null);
  }
  if (s !== letzte) {
    letzte = s;
    if (!spiel && !zuschauer && NACH[s]) return steige(NACH[s]);
    // Dort sagt der Kasten, wo man ist.
    if (spiel?.rolle !== 'mikwe' && !DIENST.get(spiel?.posten)?.ohneTafel) zeigeStufe(s);
  }
}
function ende() {
  clearTimeout(uhr);
  window.removeEventListener('hashchange', zeigeEinladung);
  verlasse();
  setzeBegleiter(null);
  loeseZuschauer();
  spiel?.tafel.entferne();
  WACHT.spiel = WACHT.opfert = WACHT.mikwe = view.ohneSchilder = false;
  WACHT.kohen = 0;
  const imBad = spiel?.rolle === 'mikwe' && EIGEN.includes(spiel.posten),
    dort = vorherZeit?.ort;
  if (spiel?.rolle === 'mikwe') stelleUhrZurueck();
  vorherZeit = null;
  zuletzt = imBad ? (dort ?? null) : gang.ort[1] > 400 ? null : gang.ort;
  gang.ende();
  torklang.ende();
  for (const e of TIPPEN) document.removeEventListener(e, weckeTon, true);
  ton.ende();
  huelle.griff.remove();
  huelle.blende.remove();
  gang = huelle = spiel = ton = torklang = null;
  mikdash.blick = '';
  if (roomView || country.scope !== 'mikdash') waehleBlick('asara', true);
}

function anleitung() {
  const zeilen = GROB.matches
    ? [
        ['Gehen', 'Daumen links unten auflegen und in die Richtung ziehen. Am oberen Rand geht es zügig.'],
        ['Umsehen', 'Rechts über das Bild streichen.'],
        ['Hingehen', 'Eine Stelle am Boden antippen: Der Weg wird von selbst gesucht.'],
      ]
    : [
        ['Gehen', 'W A S D oder Pfeil auf und ab; mit Umschalt zügig.'],
        ['Umsehen', 'Mit der Maus ziehen, oder Q und E, oder Pfeil links und rechts.'],
        ['Hingehen', 'Eine Stelle am Boden anklicken: Der Weg wird von selbst gesucht.'],
      ];
  zeilen.push(
    [
      'Nachtwache',
      'Unter »Ort« wählst du eine Rolle: Levi auf Wache oder Isch Har HaBajit. Unten steht immer, was gerade zu tun ist; ein Knopf genügt.',
    ],
    [
      'Mit einem Opfer',
      'Unter »Ort« wählst du dein Opfer und bekommst einen Fahrplan zum Abhaken. Jedes Häkchen führt dich von selbst zum nächsten Punkt; tippst du auf die Zeile mit dem Zähler, siehst du die ganze Liste.',
    ],
    [
      'Pilger',
      'Unter »Ort« wählst du, als wer du kommst. Davon hängt ab, wie herum du gehst und wie weit du hineindarfst (Middot 2:2; Kelim 1:8).',
    ],
    [
      'Kohen',
      'Unter »Ort« wählst du eines der vier Lose. Beim ersten beginnst du nachts im Beit HaMoked, tauchst unter und prüfst mit den anderen den Hof. Wen das Los trifft, der hebt die Asche (Joma 2; Tamid 1).',
    ],
    [
      'Tamid am Morgen',
      'Unter »Ort« dienst du als Kohen einen ganzen Morgen mit (Mischna Tamid 2–7). Du gehst von selbst mit; kommt es auf dich an, wartet die Uhr, bis du handelst. Solange sie wartet, darfst du umhergehen. Ebenso dienst du als Sänger, als Torhüter, beim Segen der Kohanim und als Kohen auf Wache.',
    ],
    [
      'Ein ganzer Tag',
      'Unter »Ort« lebst du einen Tag lang mit: als Kohen, als Sänger, als Torhüter oder als Jisrael aus dem Maamad. Was stundenlang dauert, vergeht im Dunkeln. An Schabbat, Rosch Chodesch und den Festen sieht der Tag anders aus.',
    ],
    [
      'Mikwen',
      'Unter »Ort« besuchst du die sechs Tauchbäder: über dem Wassertor, auf dem Dach der Parwa, unter dem Beit HaMoked, bei den Mezoraim, auf dem Ölberg und in der Stadt. Das Untertauchen bleibt verhüllt.',
    ],
    ['Ort', 'Stellt dich an ein Tor, in einen Hof oder zu dem Dienst, der gerade geschieht.'],
    [
      'Tore',
      'Abends schließt man die Tore der Asara (Middot 1:9), mit dem ersten Licht gehen sie auf und vor dem Tamid das große Tor des Heichal (Tamid 3:7). Nachts führt nur das Pförtchen vom Beit HaMoked in die Asara. Die Uhrzeit stellst du unter »Zeit«.',
    ],
    [
      'Wer hier stehen darf',
      'Du gehst als Lernender durch ein Modell. An jeder Grenze steht, wen sie zurückhält (Kelim 1:8–9). Das Kodesch HaKodaschim bleibt verschlossen.',
    ],
  );
  modal(
    'Zu Fuß durch das Mikdasch',
    `<ol>${zeilen.map(([k, t]) => `<li><b>${k}:</b> ${t}</li>`).join('')}</ol>
    <p>Man betritt den Tempelberg nicht mit Stab, Schuhen, Geldgürtel oder Staub an den Füßen und nimmt ihn nicht als Abkürzung (Berachot 9:5). Wer eintritt, geht rechts herum und links hinaus; wen etwas getroffen hat, der geht links herum, damit man ihn anspricht und tröstet (Middot 2:2).</p>`,
  );
}

export const erleben = erzeugeAnsicht({
  id: 'erleben',
  name: 'Erleben',
  ortsmenue,
  karteZu: () => GROB.matches, // der Daumen braucht den Platz
  anleitung,
  hinweis: {
    speicher: 'minhal_3d_hinweis_gehen',
    maus: 'W A S D gehen · Ziehen schaut',
    finger: 'Links gehen · rechts umsehen',
  },
  ortsname: () => rollenname() || (gang && letzte ? eintrag(letzte).name : 'Ort'),
  beginne,
  takt,
  ende,
});
