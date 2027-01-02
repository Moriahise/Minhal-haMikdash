// Oberfläche »Künftiges Jerusalem«: Stadt und Land nach Jecheskel 47–48, gebaut nach der Blaupause, mit Strom ohne
// Erdöl. Eine eigene Welt; das Mikdash der Zeit des Zweiten Tempels ruht so lange. Die Szene wird erst hier nachgeladen.
import '../menue.css';
import './kuenftig.css';
import { erzeugeMenue } from '../menue.js';
import { liste, wechsle } from '../rahmen.js';
import { zerlege } from '../erklaerung.js';
import { dienstVon, kennung } from '../../kuenftig/opferliste.js';
import { BLAUPAUSE, BLICKE, FUSS, MAUER, STUFE, VORGABEN } from '../../kuenftig/karten.js';
import { blickImOrt, punkteAusPlan } from '../../kuenftig/ortkarten.js';
import { STAEDTE, STAMM_VON } from '../../kuenftig/land.js';
import { HEBEBLICK, naheBei } from '../../kuenftig/landkarten.js';
import { MITTEL, SCHABBATWEG, WANDERUNGEN, ZIELE, ausserhalb, plane, planeWeg, schabbatort } from '../../kuenftig/hebewege.js'; // prettier-ignore
import { MITTELKARTE } from '../../kuenftig/reisekarten.js';
import { LANDKARTE } from '../../kuenftig/landwegkarten.js';
import { erzeugeAzara } from './azara.js';
import { erzeugeLandreise } from './landreise.js';
import { reisemenue, strecke, wegpunkte } from './reisemenue.js';
import { fruchtknopf } from '../../kuenftig/bahnkarten.js';
import { welt, zug } from '../../kuenftig/rutekarten.js';
import { ort as saalort, route } from '../../kuenftig/saal.js';
import { nachWelt } from '../../kuenftig/jecheskel.js';
import { GIPFEL } from '../../kuenftig/hebe.js';
import { erzeugeTon } from '../../ton/index.js';
import { HALT, REICHT } from '../../kuenftig/stromkarten.js';
import { FELD, VIERTEL, ausViertel, bauart, bilanz, RICHTWERTE } from '../../kuenftig/plan.js';

const el = (art, klasse, text) => {
  const e = document.createElement(art);
  if (klasse) e.className = klasse;
  if (text != null) e.textContent = text;
  return e;
};
const knopf = (klasse, text, beschriftung) => {
  const b = el('button', 'ob-knopf ' + klasse, text);
  b.type = 'button';
  if (beschriftung) b.setAttribute('aria-label', beschriftung);
  return b;
};
/** Fahrt in Echtzeit oder gerafft */
const RAFFUNG = [1, 10, 40];
const zahl = (n, k = 0) => n.toLocaleString('de-DE', { maximumFractionDigits: k, minimumFractionDigits: k });
function quellen(angabe, netz) {
  const p = el('span', 'kj-quelle');
  if (netz) {
    const a = el('a', '', angabe);
    Object.assign(a, { href: netz, target: '_blank', rel: 'noopener' });
    p.append(a);
    return p;
  }
  zerlege(angabe).forEach(({ text, adresse }, i) => {
    if (i) p.append(' · ');
    if (!adresse) return p.append(text);
    const a = el('a', '', text);
    Object.assign(a, { href: adresse, target: '_blank', rel: 'noopener' });
    p.append(a);
  });
  return p;
}
function punktliste(punkte) {
  const ul = el('ul', 'kj-punkte');
  for (const [stufe, text, quelle, netz] of punkte) {
    const li = el('li');
    li.append(Object.assign(el('span', 'kj-stufe', STUFE[stufe])), el('span', 'kj-satz', text));
    li.firstChild.dataset.stufe = stufe;
    if (quelle) li.append(quellen(quelle, netz));
    ul.append(li);
  }
  return ul;
}
/** Der offene Platz im Viertel südöstlich der Mitte, in Stadtkoordinaten */
function kinderplatz() {
  const v = VIERTEL.find((q) => q.x === FELD && q.y === FELD),
    b = bauart(v.art).bloecke.find((k) => k.zone === 'platz'),
    m = b.p.reduce((s, p) => [s[0] + p[0] / b.p.length, s[1] + p[1] / b.p.length], [0, 0]);
  return ausViertel(v, ...m);
}
const SPEICHER = 'minhal_3d_kuenftig';
const gemerkt = () => {
  try {
    return JSON.parse(localStorage.getItem(SPEICHER)) || {};
  } catch {
    return {};
  }
};

let haus = null;
async function baue() {
  const wurzel = el('main', 'kj'),
    flaeche = el('canvas', 'kj-bild');
  flaeche.setAttribute('role', 'img');
  flaeche.tabIndex = 0;
  const leiste = el('div', 'kj-leiste'),
    ansicht = knopf('ob-pfeil', 'Ansicht'),
    ort = knopf('ob-pfeil kj-ort', ''),
    ortname = el('span', '', 'Ort'),
    reiseknopf = knopf('ob-pfeil', 'Reise'),
    mehr = knopf('ob-pfeil', 'Mehr');
  ort.append(ortname);
  leiste.append(ansicht, ort, reiseknopf, mehr);
  const karte = el('section', 'kj-karte'),
    kopf = el('button', 'kj-kopf'),
    titel = el('span', 'kj-titel'),
    he = el('span', 'kj-he'),
    weiter = el('div', 'kj-weiter'), // auch bei zugeklapptem Text zu sehen
    inhalt = el('div', 'kj-inhalt');
  kopf.type = 'button';
  he.lang = 'he';
  he.dir = 'rtl';
  karte.setAttribute('aria-live', 'polite');
  kopf.append(titel, he);
  karte.append(kopf, weiter, inhalt);
  const gang = el('div', 'kj-gang');
  gang.hidden = true;
  const warten = el('p', 'kj-warten', 'Die Stadt wird gebaut …'),
    pegel = el('p', 'kj-pegel'); // zu Fuß am Strom: wie weit das Wasser reicht
  pegel.hidden = true;
  pegel.setAttribute('role', 'status');
  wurzel.append(flaeche, leiste, gang, karte, pegel, warten);
  document.body.append(wurzel);

  let weg = false;
  const bau = {
    entferne() {
      weg = true;
      wurzel.remove();
    },
  };
  haus = bau;
  const { erzeugeSzene } = await import('../../kuenftig/szene.js');
  await document.fonts?.ready;
  if (weg) return;
  const klein = matchMedia('(max-width: 700px), (max-height: 500px)').matches,
    ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches,
    szene = erzeugeSzene(flaeche, { klein, ruhig });
  warten.remove();

  const wahl = { schabbat: false, nacht: false, mauer: true, lesart: 'raschi', grenzen: 'raschi', staedte: true, blick: 'stadt', raffung: 10, mittel: 'bahn', saal: 'jerusalem', ton: true, ...gemerkt() }; // prettier-ignore
  const merke = () => {
    try {
      localStorage.setItem(SPEICHER, JSON.stringify(wahl));
    } catch {
      // ohne Speicher gilt die Wahl nur jetzt
    }
  };
  let offen = !klein;
  const blick = () => BLICKE.find((b) => b.id === wahl.blick) ?? BLICKE[0],
    azara = erzeugeAzara({ el, szene, neu: () => schreibe() });
  /** Ansichten, bei denen man gleich selbst dort steht */
  const amPlatz = (b) => b.gehen || b.bahn || b.weg || b.schau || b.saal || b.dienst;
  function schreibe() {
    const b = blick(),
      fuss = szene.stand.zuFuss;
    stelleGang();
    if (szene.reise.laeuft) return schreibeReise();
    titel.textContent =
      b.weg && landreise.da()
        ? landreise.titel()
        : fuss && !(amPlatz(b) && szene.stand.dort)
          ? szene.stand.dort
            ? 'Zu Fuß: ' + (b.zuFuss ?? b.name)
            : 'Zu Fuß durch die Stadt'
          : b.id === 'saal-tor' && szene.saal
            ? `${b.name} · ${szene.saal.ort.lage.name}`
            : b.name;
    // Am Strom gehören Text und Knöpfe auch zu Fuß dazu: Man geht von Halt zu Halt
    const halt = amPlatz(b) && fuss && szene.stand.dort;
    he.textContent = fuss && !halt ? '' : b.he;
    weiter.replaceChildren(...(fuss && !szene.stand.dort ? [] : wege(b)));
    if (!b.dienst) ton?.quelle('altar', null);
    if ((!fuss && !b.bahn) || (b.schau && !gemessen) || (b.dienst && !gesagt) || (b.saal && szene.stand.welt !== 'ort'))
      pegel.hidden = true;
    pegel.setAttribute('aria-live', b.bahn || b.weg ? 'off' : 'polite');
    inhalt.replaceChildren(
      punktliste(
        fuss && !szene.stand.dort
          ? FUSS.punkte
          : [
              ...b.punkte,
              ...(b.nur && szene.saal ? b.nur(szene.saal.ort.lage) : []),
              ...(b.stadt && szene.ort ? punkteAusPlan(szene.ort) : []),
              ...(b.zusatz?.[wahl.grenzen] ?? []),
              ...(b.lesarten?.[wahl.lesart] ?? []),
              ...(b.id === 'tor' ? MAUER : []),
            ],
      ),
    );
    inhalt.hidden = !offen;
    kopf.setAttribute('aria-expanded', offen);
    kopf.classList.toggle('kj-zu', !offen);
    ortname.textContent = halt ? (b.kurz ?? b.name) : fuss ? 'Zu Fuß' : b.name;
    flaeche.setAttribute('aria-label', `${titel.textContent}. ${b.unterzeile}`);
    rahme(fuss, halt);
  }
  /** Die Bildmitte liegt neben dem Textfeld, nicht dahinter. Zu Fuß bleibt sie in der Mitte. */
  function rahme(fuss, halt) {
    const { width: kb, height: kh } = karte.getBoundingClientRect(),
      schmal = kb > innerWidth * 0.6;
    szene.ruecke(
      fuss
        ? { links: 0, unten: halt && schmal ? kh * 0.7 : 0 }
        : schmal
          ? { links: 0, unten: kh }
          : { links: offen ? kb : 0, unten: 0 },
    );
  }
  /** Knöpfe, die von hier weiterführen */
  function wege(b) {
    const reihe = el('div', 'kj-wege'),
      dazu = (text, tu) => {
        const k = knopf('', text);
        k.onclick = tu;
        reihe.append(k);
      };
    if (b.bahn) unterwegs(b, dazu);
    if (b.schau) messrute(b, dazu);
    const mehr = b.nurIn ? azara.tafel(b, dazu) : [];
    if (b.saal) imDienst(b, dazu);
    if (b.dienst) mittun(b, dazu);
    if (b.weg) {
      landreise.knoepfe(dazu);
      dazu('Weiterreisen', () => reiseknopf.click());
    }
    for (const [text, id] of b.wege ?? [])
      // Am Schabbat ruhen die Wagen
      if (!wahl.schabbat || !id.startsWith('reise:') || id.endsWith(':fuss')) dazu(text, () => reise(id));
    if (b.stadt) dazu('In die Hauptsynagoge', () => geh('saal-tor@' + b.stadt));
    if (b.stadt && STAMM_VON[b.stadt]) dazu('Zum Bahnhof', () => geh('bahn@' + b.stadt));
    if (b.stadt && (STAMM_VON[b.stadt] || b.stadt === 'jericho')) dazu('Zur Straße vor dem Tor', () => geh('strassen@tor-' + b.stadt)); // prettier-ignore
    if (b.stadt && STAMM_VON[b.stadt]) dazu('Anteil ' + STAMM_VON[b.stadt], () => geh('stamm-' + STAMM_VON[b.stadt].toLowerCase())); // prettier-ignore
    if (b.stadt || b.stamm || b.grenzorte || b.feld) dazu('Zur Karte des Landes', () => geh('land'));
    const tipp = b.saal ? saaltipp(b) : b.dienst ? diensttipp(b) : b.tipp;
    return [...(tipp ? [el('p', 'kj-tipp', tipp)] : []), ...mehr, ...(reihe.childElementCount ? [reihe] : [])];
  }
  kopf.onclick = () => {
    if (szene.reise.laeuft) reiseoffen = !reiseoffen;
    else offen = !offen;
    schreibe();
  };
  /** Die Stadt der Blaupause zu diesem Blick holen; null, wenn inzwischen etwas anderes gewählt wurde oder es nicht ging */
  let auftrag = 0,
    gemessen = 0; // so viele Schnüre sind an diesem Halt gespannt
  async function hole(b, laden = () => szene.lade(b.stadt)) {
    const nr = ++auftrag;
    warten.textContent = b.name + ' wird geladen …';
    warten.classList.remove('kj-fehler');
    wurzel.append(warten);
    try {
      // Ein Bild abwarten, damit der Hinweis zu sehen ist, bevor gebaut wird
      await new Promise((r) => setTimeout(r, 60));
      const o = (await laden()) ?? true;
      if (weg || nr !== auftrag) return null;
      warten.remove();
      return o;
    } catch (e) {
      if (weg || nr !== auftrag) return null;
      console.error('Laden', b.id, e);
      warten.textContent = b.name + ' ließ sich nicht laden. Bitte die Verbindung prüfen und noch einmal wählen.';
      warten.classList.add('kj-fehler');
      setTimeout(() => nr === auftrag && warten.remove(), 7000);
      return null;
    }
  }
  /** Bei Raschi stehen die Kammern oben auf einer Galerie, bei Malbim unten: Mit der Lesart wechseln die Karten, die dort hinführen */
  const jeLesart = new Map([
    ['vorhof', null],
    ['tamid', null],
  ]);
  async function kartenNeu() {
    const { opferkarten } = await import('../../kuenftig/opferkarten.js');
    for (const [dienst, nach] of jeLesart) {
      if (!nach || nach === wahl.lesart) continue;
      jeLesart.set(dienst, wahl.lesart);
      const meine = (q) => dienstVon(q.id) === dienst,
        dort = meine(blick()) && wahl.blick,
        ab = BLICKE.findIndex(meine);
      BLICKE.splice(ab, BLICKE.filter(meine).length, ...opferkarten(dienst));
      if (dort) await geh(BLICKE.some((q) => q.id === dort) ? dort : kennung(dienst), true);
    }
  }
  /** Die Karten eines Opfers kommen erst, wenn man hingeht; dann stehen sie statt der einen im Menü bei den Blicken */
  async function holeKarten(id) {
    const dienst = dienstVon(id),
      platz = BLICKE.findIndex((q) => q.laden && q.id === kennung(dienst ?? ''));
    if (!dienst || platz < 0) return true;
    return !!(await hole(BLICKE[platz], async () => {
      const { opferkarten } = await import('../../kuenftig/opferkarten.js'),
        jetzt = BLICKE.findIndex((q) => q.laden && q.id === kennung(dienst));
      if (jetzt >= 0) BLICKE.splice(jetzt, 1, ...opferkarten(dienst));
      if (jeLesart.has(dienst)) jeLesart.set(dienst, wahl.lesart);
    }));
  }
  async function geh(wohin, sofort) {
    if (!wohin.startsWith('saal-')) azara.weg();
    if (wohin.startsWith('opfer-') && !(await holeKarten(wohin))) return;
    const [id, von] = wohin.split('@'), // »bahn@chazor«: am Bahnhof von Chazor
      b = BLICKE.find((q) => q.id === id) ?? BLICKE[0],
      nacht = wahl.nacht || !!b.abend;
    // Was am Abend geschieht, sieht man am Abend
    if (szene.stand.nacht !== nacht) szene.schalte({ nacht });
    if (b.bahn) return amZug(b, von);
    if (b.weg) return amWeg(b, von);
    if (b.gehen) return amStrom(b, sofort);
    if (b.schau) return imHaus(b, sofort);
    if (b.saal) return imSaal(b, von, sofort);
    if (b.dienst) return amAltar(b, sofort);
    szene.baeume(1);
    if (b.stadt) {
      const stadt = await hole(b);
      if (!stadt) return;
      wahl.blick = b.id;
      szene.zeige(blickImOrt(stadt, b.ort), sofort);
      merke();
      schreibe();
      return;
    }
    if (typeof b.ort === 'function' && !(await hole(b, () => szene.ladeLand()))) return;
    auftrag++;
    warten.remove();
    wahl.blick = b.id;
    if (b.raschi && wahl.grenzen !== 'raschi') szene.schalte({ grenzen: (wahl.grenzen = 'raschi') });
    szene.schalte({ stamm: b.stamm ?? null, grenzorte: !!b.grenzorte, offen: !!b.offen });
    let o = typeof b.ort === 'function' ? b.ort(wahl.grenzen) : b.ort;
    if (!o) {
      const [x, y] = kinderplatz();
      o = { x, y, h: 0, d: 150, az: 0.7, el: 0.42 };
    }
    szene.zeige(o, sofort);
    merke();
    schreibe();
  }
  /** Halt am Strom: gleich zu Fuß. Vom letzten Halt geht es am Ufer entlang, »er maß tausend Ellen« (47:3) */
  async function amStrom(b, sofort) {
    const vorher = szene.stand.zuFuss && szene.stand.dort ? blick() : null;
    let o;
    if (b.muendung) {
      const W = await hole(b, () => szene.lade('muendung'));
      if (!W) return;
      o = b.fuss(W);
    } else {
      auftrag++;
      warten.remove();
      o = { fuss: b.fuss };
    }
    wahl.blick = b.id;
    // »Als ich zurückkam«: Erst dort stehen die Bäume; auf dem Hinweg sieht man die leeren Ufer
    if (b.wuchs && vorher?.kahl) szene.baeume('waechst');
    else szene.baeume(b.kahl ? 0 : 1);
    if (sofort || !b.s || !vorher?.s || !szene.wandere(b.fuss, vorher.s, b.s)) szene.zeige(o, true);
    szene.stand.dort = true;
    merke();
    schreibe();
    flaeche.focus({ preventScroll: true });
  }
  /** Mit der Messrute durch das Haus: zum Nachbarhalt geht man den Weg, sonst steht man gleich dort */
  function imHaus(b, sofort) {
    const vorher = szene.stand.zuFuss && szene.stand.dort ? blick() : null,
      punkte = !sofort && vorher?.schau && zug(vorher, b);
    auftrag++;
    warten.remove();
    wahl.blick = b.id;
    gemessen = 0;
    szene.baeume(1);
    szene.schalte({ offen: false });
    if (!punkte || !szene.gleite(b.schau, punkte)) szene.zeige({ fuss: b.schau }, true);
    szene.stand.dort = true;
    merke();
    schreibe();
    flaeche.focus({ preventScroll: true });
  }
  /** Knöpfe an einem Halt im Haus */
  function messrute(b, dazu) {
    if (gemessen < b.masse.length)
      dazu(gemessen ? 'Weiter messen' : 'Messen', () => {
        const m = b.masse[gemessen++];
        if (szene.rute().geht) szene.zeige({ fuss: b.schau }, true); // wer noch unterwegs ist, steht gleich da
        szene.stand.dort = true;
        szene.messe(welt(m.von), welt(m.bis), m.text);
        pegel.textContent = `${m.text[0].toUpperCase()}${m.text.slice(1)} (${m.quelle.split(';')[0]})`;
        pegel.dataset.stufe = 'mass';
        schreibe();
        pegel.hidden = false;
      });
    else if (b.masse.length)
      dazu('Schnur einrollen', () => {
        gemessen = 0;
        szene.messe();
        schreibe();
      });
    if (b.weiter) dazu('Weiter: ' + b.weiter.name, () => geh(b.weiter.id));
    if (b.zurueck) dazu('Zurück', () => geh(b.zurueck.id));
    dazu('Hinaus in den Hof', () => geh('innenhof'));
  }
  // ---------- Dienst im Haus ----------
  let gesagt = '', // steht oben im Bild
    gefragt = false, // die Frage dieses Schritts ist beantwortet
    ton = null,
    klang = 0;
  /** Zu einem Schritt des Tamid: zum nächsten geht man den Weg, sonst steht man gleich dort */
  async function amAltar(b, sofort) {
    const art = b.dienst.art ?? 'tamid',
      vorher = szene.stand.zuFuss && szene.stand.dort && szene.dienst?.an && szene.dienst.art === art ? blick() : null;
    if (szene.dienst?.art !== art && !(await hole(b, () => szene.ladeDienst(art)))) return;
    clearTimeout(klang);
    const { nr, fuss, zug: weg } = b.dienst,
      geht = !sofort && !b.dienst.sprung && vorher?.dienst?.nr === nr - 1;
    // Wer noch unterwegs ist und schon weiterwill, beginnt am Ende dieses Weges
    if (geht && szene.rute().geht) szene.zeige({ fuss: vorher.dienst.fuss, dienst: true }, true);
    wahl.blick = b.id;
    [gesagt, gefragt, gemessen] = ['', !b.frage, 0];
    szene.baeume(1);
    szene.schalte({ offen: false });
    szene.dienst.dienst.betrete(nr);
    if (!geht || !szene.gleite(fuss, weg)) szene.zeige({ fuss, dienst: true }, true);
    szene.stand.dort = true;
    merke();
    schreibe();
    flaeche.focus({ preventScroll: true });
  }
  szene.aussen.dienst = () => blick().dienst && schreibe();
  function sageDienst(text) {
    gesagt = text;
    pegel.textContent = text;
    pegel.dataset.stufe = 'mass';
    schreibe();
    pegel.hidden = !text;
  }
  const diensttipp = (b) => {
    const phase = szene.dienst?.dienst.z.phase;
    if (phase === 'getan' && b.schluss) return b.schluss;
    if (phase !== 'da') return b.tat ? null : b.tipp;
    const t = gefragt ? b.tipp : b.frage.text;
    return wahl.nacht && !b.dienst.art && b.dienst.nr > 2
      ? t + ' (Der Dienst gehört zum Tag: Die Nacht stellst du unter »Mehr« aus.)'
      : t;
  };
  /** Ton zu einer Handlung; erst ein Tippen darf ihn einschalten */
  function toene(b) {
    if (!wahl.ton) return;
    ton ??= erzeugeTon();
    ton.starte();
    const g = szene.geher,
      wo = ([x, y, h]) => (([a, c]) => ({ x: a, y: c, z: GIPFEL + h }))(nachWelt(x, y));
    ton.hoerer(g.x, g.y, (g.fest ?? 0) + 3.5, Math.PI - g.w);
    ton.quelle('altar', { art: 'feuer', ...wo(b.dienst.feuer ?? [7, -2, 17]) });
    if (!b.klang) return;
    const [name, nach, ort] = b.klang;
    ton.halteBereit(name);
    // Beim ersten Mal wird der Klang noch gerechnet, während die Handlung schon läuft: Dann kommt er, sobald er da ist
    const ende = performance.now() + nach * 1000 + 8000,
      spiele = () => {
        if (ton.liegtBereit(name) || performance.now() > ende) ton.einmal(name, wo(ort));
        else klang = setTimeout(spiele, 150);
      };
    klang = setTimeout(spiele, nach * 1000);
  }
  /** Knöpfe im Dienst: erst die Frage, dann die Handlung, dann der Weg weiter */
  function mittun(b, dazu) {
    const D = szene.dienst;
    if (!D?.an) return;
    const { phase } = D.dienst.z;
    if (phase === 'da' && !gefragt)
      b.frage.wahl.forEach((text, i) =>
        dazu(text, () => {
          gefragt = true;
          sageDienst(i === b.frage.richtig ? 'Richtig. (' + b.frage.quelle + ')' : b.frage.falsch);
        }),
      );
    else if (phase === 'da')
      dazu(b.tat, () => {
        if (szene.rute().geht) szene.zeige({ fuss: b.dienst.fuss, dienst: true }, true);
        szene.stand.dort = true;
        D.tu();
        szene.regt();
        toene(b);
        sageDienst(b.dabei ?? '');
      });
    if (b.weiter && phase !== 'tut') dazu('Weiter: ' + b.weiter.name, () => geh(b.weiter.id));
    if (b.vonvorn && phase === 'getan') dazu('Von vorn', () => geh(b.vonvorn));
    if (b.zurueck && phase !== 'tut') dazu('Zurück', () => geh(b.zurueck.id));
    dazu(b.hinaus[0], () => geh(b.hinaus[1]));
  }
  // ---------- In der Synagoge ----------
  const drinnen = () => !!blick().saal && !!szene.saal && szene.stand.welt === 'ort';
  let danach = null; // was am Ziel des Weges geschieht
  /** Zu einem Halt im Saal; von = Ort der Synagoge. Wer schon darin ist, geht den Weg */
  async function imSaal(b, von = wahl.saal, sofort, dann) {
    von = b.nurIn ?? von;
    const drin = szene.saal?.ort.lage.von === von && szene.stand.welt === 'ort';
    danach = null;
    if (!(await hole(b, () => szene.lade('saal:' + von)))) return;
    const { lage } = szene.saal.ort,
      s = b.saal(lage),
      vorher = drin && szene.stand.zuFuss && !sofort;
    wahl.blick = b.id;
    wahl.saal = von;
    azara.weg(b);
    gleiteZu(s, vorher, () => {
      szene.stand.dort = true;
      dann?.();
      melde();
      schreibe();
    });
    szene.stand.dort = true;
    merke();
    melde();
    schreibe();
    flaeche.focus({ preventScroll: true });
  }
  /** s = { punkt, w, neigung, fest }; zuFuss: den Weg gehen, sonst steht man gleich dort */
  function gleiteZu(s, zuFuss, dann) {
    const g = szene.geher,
      [x, y, h] = saalort(s.punkt),
      { stand } = szene.saal.ort,
      unten = g.fest == null || Math.abs(g.fest - stand(g.x, g.y)) < 0.2,
      punkte = zuFuss && route(g.x, g.y, unten ? null : g.fest, s.punkt),
      ende = () => {
        danach = null;
        if (!s.fest) g.fest = null; // ab hier geht man frei
        dann();
      };
    if (punkte && punkte.length) {
      g.fest ??= stand(g.x, g.y);
      if (szene.gleite({ x, y, fest: h, w: s.w, neigung: s.neigung }, punkte.slice(0, -1))) return (danach = ende);
    }
    szene.zeige({ welt: 'ort', fuss: { x, y, w: s.w, neigung: s.neigung, ...(s.fest ? { fest: h } : {}) } }, true);
    ende();
  }
  szene.aussen.amHalt = () => danach?.();
  /** Was im Saal gerade geschieht, steht oben im Bild */
  function melde() {
    const text = szene.saal?.lesung.satz ?? '';
    pegel.textContent = text;
    pegel.hidden = !text;
    pegel.dataset.stufe = 'mass';
  }
  szene.aussen.lesung = () => {
    if (!drinnen()) return;
    melde();
    schreibe();
  };
  const saaltipp = (b) => {
    const L = szene.saal?.lesung;
    if (!L) return b.tipp;
    if (L.stufe !== 'zu' && b.id !== 'saal-' + L.ort) return `Die Lesung wartet ${L.ort === 'bima' ? 'auf der Bima' : 'vor dem Aron'}.`; // prettier-ignore
    if (L.stufe !== 'zu' || !['saal-aron', 'saal-bima'].includes(b.id)) return b.tipp;
    if (wahl.nacht) return 'Die Lesung zeigen wir am Morgen. Stell unter »Mehr« die Nacht aus.';
    if (b.id === 'saal-bima') return 'Zuerst holst du die Rolle aus dem Aron.';
    return wahl.schabbat ? 'Es ist Schabbat: Sieben werden aufgerufen.' : 'Es ist Montag oder Donnerstag: Drei werden aufgerufen. Am Schabbat sind es sieben, umstellen kannst du unter »Mehr«.'; // prettier-ignore
  };
  /** Knöpfe im Saal: der nächste Handgriff, dann die Wege */
  function imDienst(b, dazu) {
    const S = szene.saal;
    if (!S) return;
    const L = S.lesung,
      halt = b.id.slice(5),
      tu = (was) => {
        L.tu(was);
        szene.regt();
        melde();
        schreibe();
      },
      // Zum Herausnehmen und Einstellen tritt man an den Aron heran
      herantreten = (was) => gleiteZu({ punkt: 'lade', w: 0, neigung: 0.02 }, true, () => tu(was)),
      zurueck = (was) => gleiteZu({ ...b.saal(S.ort.lage) }, true, () => tu(was));
    if (!(wahl.nacht && L.stufe === 'zu'))
      for (const [was, text] of L.knoepfe(halt))
        dazu(text, () => {
          if (danach) return; // noch unterwegs
          if (was === 'zurBima') return imSaal(blickVon('saal-bima'), wahl.saal, false, () => tu('trage'));
          if (was === 'bringe') {
            tu(was);
            return imSaal(blickVon('saal-aron'), wahl.saal);
          }
          if (was === 'nimm' || was === 'stelle') return herantreten(was);
          if (was === 'schliesse' || was === 'oeffne') return zurueck(was);
          tu(was);
        });
    if (L.stufe !== 'zu' && halt !== L.ort)
      dazu(L.ort === 'bima' ? 'Zur Bima' : 'Zum Aron', () => geh('saal-' + L.ort));
    if (L.stufe === 'zu' && halt === 'bima') dazu('Zum Aron', () => geh('saal-aron'));
    // Mit der Rolle im Arm führt nur ein Weg weiter
    if (b.weiter && (L.stufe === 'zu' || halt !== 'aron')) dazu('Weiter: ' + b.weiter.name, () => geh(b.weiter.id));
    if (b.zurueck && (L.stufe === 'zu' || halt !== L.ort)) dazu('Zurück', () => geh(b.zurueck.id));
    const amBerg = wahl.saal === 'azara';
    if (b.id === 'saal-rat') dazu('Ein Tag als Schüler im Gericht', () => geh('opfer-gericht'));
    if (amBerg && b.amBerg) dazu('Weiter: ' + b.amBerg.name, () => geh(b.amBerg.id));
    dazu('Hinaus', () => (amBerg || wahl.saal === 'jerusalem' ? geh(amBerg ? 'azara' : 'synagoge', true).then(() => zuFuss(true)) : geh(stadtblick(wahl.saal)))); // prettier-ignore
  }
  const blickVon = (id) => BLICKE.find((q) => q.id === id),
    stadtblick = (stadt) => BLICKE.find((q) => q.stadt === stadt).id;
  /** In den Zug oder an einen Halt auf dem Feld */
  async function amZug(b, von) {
    if (!(await hole(b, () => szene.lade('bahn')))) return;
    szene.baeume(1);
    wahl.blick = b.id;
    szene.bahn.raffe(wahl.raffung);
    szene.zeige(b.feld ? szene.bahn.steigAus(b.id) : szene.bahn.steigEin(von ?? szene.bahn.lage().halt?.id), true);
    szene.stand.dort = true;
    merke();
    schreibe();
    flaeche.focus({ preventScroll: true });
  }
  /** Auf die Straßen und Wege des Landes */
  async function amWeg(b, von) {
    if (!(await landreise.hin(b, von))) return;
    merke();
    schreibe();
    flaeche.focus({ preventScroll: true });
  }
  /** Knöpfe im Zug und auf dem Feld, je nachdem, was gerade möglich ist */
  function unterwegs(b, dazu) {
    const z = szene.bahn;
    if (!z) return;
    const L = z.lage(),
      zeige = (o) => {
        if (!o) return;
        szene.zeige(o, true);
        szene.stand.dort = true;
        schreibe();
      };
    if (L.modus === 'feld') {
      if (!b.feld) return;
      if (!wahl.schabbat) {
        if (!L.ernte && !L.erntet)
          dazu('Feld ernten', () => (zeige(z.steigAus(b.id, 'korn')), z.ernte(), ruhig && z.vor(60)));
        dazu('Herde zählen', () => (zeige(z.steigAus(b.id, 'zaehlen')), z.zaehle(), ruhig && z.vor(60)));
      }
      dazu('Zum Kornfeld', () => zeige(z.steigAus(b.id, 'korn')));
      dazu(fruchtknopf(b.feld), () => zeige(z.steigAus(b.id, 'frucht')));
      dazu('Zur Herde', () => zeige(z.steigAus(b.id, 'herde')));
      dazu('In den Zug', () => geh('bahn@' + b.id));
      return;
    }
    if (!L.ziel) {
      if (!wahl.schabbat)
        for (const [r, h] of [
          [1, L.vor],
          [-1, L.zurueck],
        ].sort((p) => (p[0] === L.richtung ? -1 : 1)))
          // prettier-ignore
          if (h) dazu('Nach ' + h.name, () => (z.los(r), ruhig && z.vor(1e5), schreibe()));
      if (L.halt?.art === 'feld') dazu('Aussteigen aufs Feld', () => geh(L.halt.id));
      else if (L.halt) {
        dazu('Aussteigen: ' + L.halt.name, () => geh(L.halt.id));
        dazu('Zur Straße', () => geh('strassen@' + L.halt.id));
      }
    } else {
      const f = z.feldVoraus();
      if (f) dazu('Auf dem Feld in ' + f.stamm + ' halten', () => (z.los(L.richtung, f.id), schreibe()));
      dazu(wahl.raffung === 1 ? 'Tempo: Echtzeit' : `Tempo: ${wahl.raffung}-fach`, () => {
        wahl.raffung = RAFFUNG[(RAFFUNG.indexOf(wahl.raffung) + 1) % RAFFUNG.length];
        z.raffe(wahl.raffung);
        merke();
        schreibe();
      });
    }
    dazu(L.modus === 'aussen' ? 'In den Wagen' : 'Von außen ansehen', () => zeige(z.aussen(L.modus !== 'aussen')));
  }
  let fahrtstand = '',
    amTechum = false; // im Land an der Grenze des Schabbatwegs
  szene.aussen.fahrt = (L) => {
    const b = blick();
    if (L.modus === 'weg') {
      if (szene.reise.laeuft || !b.weg) return;
      const text = landreise.bild();
      if (meldung || amTechum) return;
      if (pegel.textContent !== text) pegel.textContent = text;
      pegel.hidden = !text;
      pegel.dataset.stufe = 'mass';
      return;
    }
    if (!b.bahn) return;
    const f = L.ziel && szene.bahn.feldVoraus(),
      stand = [L.modus, L.halt?.id, L.ziel?.id, f?.id, L.erntet, L.ernte === 1, wahl.schabbat].join();
    let text;
    if (L.modus === 'feld') {
      text = wahl.schabbat
        ? 'Schabbat: Die Arbeit ruht, auch die der Tiere (Dewarim 5:14)'
        : L.gezaehlt != null
          ? L.gezaehlt === L.tiere
            ? `${L.tiere} Tiere gezählt. Jedes zehnte trägt den roten Strich.`
            : L.gezaehlt % 10 === 0 && L.gezaehlt
              ? `${L.gezaehlt}: »Dies ist der Zehnte.«`
              : `Gezählt: ${L.gezaehlt}`
          : L.erntet
            ? `Geerntet: ${zahl(L.ernte * 100)} %`
            : L.ernte
              ? 'Die Ecke bleibt stehen, für den Armen und den Fremden'
              : '';
    } else if (L.ziel)
      text = `Nach ${L.ziel.name}: ${zahl(L.rest, L.rest < 10 ? 1 : 0)} km · ${zahl(L.v)} km/h · ${zahl(L.hoehe)} m${L.bau === 2 ? ' · Tunnel' : ''}${wahl.raffung > 1 ? ` · gezeigt ${wahl.raffung}-mal so schnell` : ''}`;
    else if (wahl.schabbat) text = 'Schabbat: Der Zug steht';
    else
      text = L.halt
        ? L.halt.art === 'feld'
          ? 'Halt auf dem Feld in ' + L.halt.stamm
          : `${L.halt.name}${L.halt.stamm ? ', Hauptstadt von ' + L.halt.stamm : ''}`
        : '';
    if (pegel.textContent !== text) pegel.textContent = text;
    pegel.hidden = !text;
    pegel.dataset.stufe = L.modus === 'feld' ? 'mass' : 'fahrt';
    if (stand !== fahrtstand) {
      fahrtstand = stand;
      schreibe();
    }
  };
  szene.aussen.wasser = ({ reicht, ellen, misst, halt, techum }) => {
    const b = blick();
    if (drinnen()) return;
    amTechum = !!techum;
    if (((b.bahn || (b.weg && !techum)) && szene.stand.welt === 'ort') || meldung) return;
    if (szene.geher.fest != null) return;
    const text = techum
      ? 'Schabbat: Weiter als 2.000 Ellen über den Ort hinaus geht man nicht (Rambam Schabbat 27:1–2)'
      : halt
        ? HALT
        : misst
          ? `Ufer entlang: ${zahl(ellen)} Ellen von der Mauer`
          : REICHT[reicht];
    pegel.textContent = text;
    pegel.hidden = !text || !szene.stand.zuFuss || (misst && !b.gehen);
    pegel.dataset.stufe = halt || techum ? 'halt' : misst ? 'mass' : reicht;
  };
  /** Von der Karte in eine Stadt: erst hinfliegen, dann die Stadt selbst */
  async function reise(id) {
    if (id.startsWith('reise:')) return starte(...id.split(':').slice(1));
    if (id.startsWith('ansicht:')) return wechsle(id.slice(8));
    const s = STAEDTE.find((q) => q.id === id);
    if (szene.stand.welt === 'land' && s) {
      // Die Daten kommen schon unterwegs
      for (const art of ['json', 'hoehe']) fetch(new URL(`../blaupause/data/staedte/${id}.${art}`, document.baseURI)).catch(() => {}); // prettier-ignore
      szene.zeige(naheBei(s.x, s.y, 42));
      if (!(await szene.angekommen())) return;
    }
    if (!weg) await geh(id);
  }
  // ---------- Unterwegs in Jerusalem und der Hebe ----------
  let reiseoffen = false, // unterwegs ist der Text zuerst zugeklappt: Die Aussicht geht vor
    ziel = null, // wohin die Reise geht: { fuss, blick }
    meldung = null; // was nach der Ankunft kurz dasteht
  const MITTE = { x: 43, y: -330, w: -0.25 };
  /** Von wo es losgeht: wo man steht, sonst beim gewählten Ort, sonst mitten in der Stadt */
  function wo() {
    const s = szene.stand,
      b = blick(),
      hier = s.welt === 'stadt' && s.zuFuss,
      f = hier ? szene.geher : b.fuss && !b.stadt && !b.bahn && typeof b.fuss === 'object' ? b.fuss : MITTE,
      nah = ZIELE.map((z) => [Math.hypot(z.fuss[0] - f.x, z.fuss[1] - f.y), z.name]).sort((p, q) => p[0] - q[0])[0];
    return { p: [f.x, f.y], f, name: nah[0] < 420 ? nah[1] : 'hier' };
  }
  function stelleHin(f, dort = false) {
    szene.baeume(1);
    szene.zeige({ fuss: { x: f.x, y: f.y, w: f.w ?? 0 } }, true);
    szene.stand.dort = dort;
  }
  const landreise = erzeugeLandreise({ szene, wahl, blick, geh, hole, aufbruch, sage, schreibe, strecke });
  function aufbruch(etappen, wie, wohin) {
    if (!etappen) return sage('Dorthin geht es so nicht. Bitte ein anderes Mittel wählen.');
    auftrag++;
    warten.remove();
    ziel = wohin;
    meldung = null;
    szene.fahreLos(etappen, wie);
    schreibe();
    flaeche.focus({ preventScroll: true });
    // Wer keine Bewegung wünscht, ist gleich dort
    if (ruhig && !szene.reise.frei) (szene.reise.vor(), angekommen());
  }
  function starte(id, mittel) {
    const z = ZIELE.find((q) => q.id === id),
      { p, f } = wo();
    if (wahl.schabbat && mittel !== 'fuss') return sage('Am Schabbat ruhen alle Wagen (Dewarim 5:14)');
    if (wahl.schabbat && ausserhalb(schabbatort(p), ...z.fuss) > SCHABBATWEG) return sage('Am Schabbat ist das zu weit: höchstens 2.000 Ellen über den Ort hinaus (Rambam Schabbat 27:1–2)'); // prettier-ignore
    if (!(szene.stand.welt === 'stadt' && szene.stand.zuFuss)) stelleHin(f);
    aufbruch(plane(p, z.fuss, mittel), { name: z.name }, { fuss: z.fuss, blick: z.blick, name: z.name });
  }
  function wandern(id, mittel) {
    const t = WANDERUNGEN.find((q) => q.id === id),
      punkte = wegpunkte(t),
      z = t.ueber && ZIELE.find((q) => q.id === t.ueber.at(-1)),
      etappen = planeWeg(punkte, mittel);
    if (etappen) stelleHin(etappen[0].bahn.ort(0));
    aufbruch(etappen, { name: t.name }, { fuss: z?.fuss, w: t.ende, blick: z?.blick, name: t.name });
  }
  /** Selbst gehen oder lenken */
  function frei(mittel) {
    const { p, f } = wo();
    if (mittel === 'fuss') {
      stelleHin(f);
      schreibe();
      return flaeche.focus({ preventScroll: true });
    }
    // Auf die nächste Fahrbahn
    const weg = plane(p, [p[0] + 1, p[1] + 1500], mittel) ?? plane(p, [p[0] + 1, p[1] - 1500], mittel) ?? plane(p, ZIELE[5].fuss, mittel), // prettier-ignore
      E = weg?.find((q) => q.mittel === mittel);
    if (!E) return sage('Von hier führt keine Straße weg.');
    if (szene.stand.welt !== 'stadt') stelleHin(f);
    aufbruch({ mittel }, E.bahn.ort(0), null);
  }
  /** Zum nächsten Bahnhof; an einem Platz ohne Bahnhof zuerst fragen, wo der nächste ist */
  async function zumZug() {
    const N = await szene.wege(),
      { p } = landreise.wo(N),
      s = N.staedte
        .filter((q) => q.id !== 'jericho')
        .reduce((a, q) => (Math.hypot(q.x - p[0], q.y - p[1]) < Math.hypot(a.x - p[0], a.y - p[1]) ? q : a));
    return geh('bahn@' + s.id);
  }
  let sagezeit = 0;
  function sage(text) {
    meldung = text;
    pegel.textContent = text;
    pegel.hidden = false;
    pegel.dataset.stufe = 'mass';
    clearTimeout(sagezeit);
    sagezeit = setTimeout(() => {
      if (meldung !== text) return;
      meldung = null;
      if (pegel.textContent === text) pegel.hidden = true;
    }, 6500);
  }
  function angekommen(selbst) {
    const o = szene.reise.ende(),
      z = ziel;
    ziel = null;
    if (!o) return;
    if (z?.land || z?.lenkt) {
      landreise.angekommen(o, selbst ? null : z);
      merke();
      schreibe();
      if (!selbst) sage('Angekommen: ' + z.name);
      return;
    }
    const hin = !selbst && z?.fuss;
    if (hin && z.blick) wahl.blick = z.blick;
    stelleHin(
      hin ? { x: hin[0], y: hin[1], w: hin[2] } : { ...o, w: selbst ? o.w : (z?.w ?? o.w) },
      !!(hin && z.blick),
    );
    merke();
    schreibe();
    if (!selbst && z) sage('Angekommen: ' + z.name);
  }
  szene.aussen.angekommen = () => angekommen(szene.reise.lage()?.raus);
  /** Tausenderfach gerafft wäre zu viel: jedes Mittel hat seine Stufen */
  const tempo = (L) => {
    const r = L.frei ? [1, 3] : szene.reise.raffungen(L.mittel);
    return r[(r.indexOf(L.raff) + 1) % r.length];
  };
  function schreibeReise() {
    const L = szene.reise.lage(),
      m = MITTEL[L.mittel],
      k = (szene.stand.welt === 'ort' ? LANDKARTE : MITTELKARTE)[L.mittel],
      reihe = el('div', 'kj-wege'),
      dazu = (text, tu) => {
        const t = knopf('', text);
        t.onclick = tu;
        reihe.append(t);
      };
    titel.textContent = L.frei ? `${m.name}: Du lenkst` : `${L.dann && L.mittel === 'fuss' ? ZUM[L.dann] : m.name}: ${L.name}`; // prettier-ignore
    he.textContent = k.he;
    dazu(L.mittel === 'fuss' ? 'Hier stehen bleiben' : L.raus ? 'Hält am nächsten Halt' : 'Aussteigen', () => {
      if (szene.reise.raus()) angekommen(true);
      else schreibe();
    });
    dazu(L.raff === 1 ? 'Tempo: Echtzeit' : `Tempo: ${L.raff}-fach`, () => (szene.reise.raffe(tempo(L)), schreibe()));
    if (L.mittel !== 'fuss') dazu(L.aussen ? 'Wieder einsteigen' : 'Von außen ansehen', () => (szene.schau(!L.aussen), schreibe())); // prettier-ignore
    if (!L.frei) dazu('Gleich dort sein', () => (szene.reise.vor(), angekommen()));
    weiter.replaceChildren(reihe);
    inhalt.replaceChildren(punktliste(k.punkte));
    inhalt.hidden = !reiseoffen;
    kopf.setAttribute('aria-expanded', reiseoffen);
    kopf.classList.toggle('kj-zu', !reiseoffen);
    ortname.textContent = m.name;
    pegel.setAttribute('aria-live', 'off');
    flaeche.setAttribute('aria-label', titel.textContent);
    rahme(!L.aussen, true);
  }
  let reisestand = '';
  const ZUM = { bahn: 'Zur Bahn', bus: 'Zum Autobus', taxi: 'Zum Taxi', shuttle: 'Zum Shuttle', auto: 'Zum Auto', rad: 'Zum Fahrrad' }, // prettier-ignore
    MIT = { bahn: 'mit der Bahn', bus: 'mit dem Autobus', taxi: 'im Taxi', shuttle: 'im Shuttle', auto: 'im Auto', rad: 'mit dem Rad' }; // prettier-ignore
  szene.aussen.reise = (L) => {
    const km = strecke(L.rest),
      schnell = L.raff > 1 ? ` · gezeigt ${L.raff}-mal so schnell` : '',
      text = L.frei
        ? L.gehemmt
          ? 'Hier geht es nicht weiter'
          : `${zahl(L.kmh)} km/h${schnell}`
        : L.halt
          ? `Halt: ${L.halt}`
          : L.mittel === 'fuss'
            ? L.dann
              ? `Noch ${strecke(L.restHier)} zu Fuß, dann ${strecke(L.rest - L.restHier)} ${MIT[L.dann]}${schnell}`
              : `Noch ${km} zu Fuß${schnell}`
            : `Noch ${km} · ${zahl(L.kmh)} km/h${L.naechster ? ' · nächster Halt: ' + L.naechster : ''}${schnell}`;
    if (pegel.textContent !== text) pegel.textContent = text;
    pegel.hidden = false;
    pegel.dataset.stufe = L.gehemmt ? 'halt' : 'fahrt';
    const s = [L.mittel, L.raff, L.aussen, L.raus, L.name].join();
    if (s !== reisestand) {
      reisestand = s;
      schreibe();
    }
  };
  /** Auf der Karte angetippt */
  function tippe(x, y, weit) {
    const t = szene.treffer(x, y, weit);
    if (!t) return;
    if (t.eng) szene.zeige(naheBei(...t.eng, 165));
    else if (t.stadt) reise(t.stadt);
    else if (t.stamm) geh('stamm-' + t.stamm.toLowerCase());
    else if (t.grenze) szene.zeige(naheBei(t.x, t.y, 110));
    else if (t.ort === 'hebe') szene.zeige(HEBEBLICK);
    else geh(t.ort);
  }
  /** dort: beim gewählten Ort; sonst auf dem Gehweg der Torstraße, nördlich vom Platz in der Mitte der Stadt */
  function zuFuss(dort) {
    const b = blick(),
      von = dort === true && b.fuss;
    if (b.bahn && dort === true) return amZug(b);
    if (von && b.gehen) return amStrom(b, true);
    if (b.weg && dort === true) return amWeg(b);
    szene.baeume(1);
    if (von && b.stadt) {
      const o = szene.ort;
      szene.zeige(blickImOrt(o, { ...von, a: von.a < 2 ? von.a * o.platz : von.a }, true));
    } else szene.zeige({ fuss: von || { x: 43, y: -330, w: -0.25 } });
    szene.stand.dort = !!von;
    schreibe();
    flaeche.focus();
  }
  function schalte(neu) {
    Object.assign(wahl, neu);
    if (neu.schabbat && szene.reise.laeuft) angekommen(true);
    szene.schalte(neu);
    if (neu.schabbat && blick().bahn) {
      const o = szene.bahn?.ruhe();
      if (o) szene.zeige(o, true);
      szene.stand.dort = true;
    }
    if (drinnen() && ('schabbat' in neu || neu.nacht)) {
      // Ein anderer Tag, eine andere Lesung
      szene.saal.lesung.neu(wahl.schabbat);
      melde();
    }
    if ('ton' in neu) ton?.an(neu.ton);
    if (neu.lesart) kartenNeu();
    if (neu.grenzen) geh(blick().stamm ? wahl.blick : 'land');
    merke();
    schreibe();
  }

  // ---------- Menüs ----------
  const umschalter = (text, an, neu, unterzeile, gruppe) => ({
    text,
    unterzeile,
    gruppe,
    aktiv: an,
    bleibtOffen: true,
    wahl: () => schalte(neu),
  });
  const vorgaben = (e) => {
    for (const v of VORGABEN) {
      const s = el('section', 'kj-regel');
      s.append(el('h3', '', v.name), el('p', '', v.text), el('p', 'kj-grund', v.grund), quellen(v.quelle));
      e.append(s);
    }
    const a = el('a', '', 'Zur Blaupause mit ihren Städten');
    Object.assign(a, { href: BLAUPAUSE, target: '_blank', rel: 'noopener' });
    e.append(
      el('p', 'kj-grund', 'Die Quellen schreiben keine Technik vor. Diese Regeln sind für das Modell festgelegt.'),
      a,
    );
  };
  const energie = (e) => {
    const b = bilanz(),
      tafel = el('dl', 'kj-zahlen');
    for (const [name, wert] of [
      ['Menschen, für die Platz ist', 'rund ' + zahl(b.einwohner / 1e6, 1) + ' Millionen'],
      ['Bedarf im Jahr samt Verkehr', zahl(b.bedarf, 1) + ' TWh'],
      ['Von den eigenen Dächern', `${zahl(b.dachstrom, 1)} TWh (${zahl(b.anteil * 100)} %)`],
      ['Von Sonnenfeldern im Land', `${zahl(b.rest, 1)} TWh auf rund ${zahl(b.feldKm2)} km²`],
      ['Speicher für eine Nacht', 'rund ' + zahl(b.speicherGwh) + ' GWh'],
      ['Aus Erdöl, Gas und Kohle', '0'],
    ])
      tafel.append(el('dt', '', name), el('dd', '', wert));
    e.append(
      el('p', '', 'Die Dächer allein reichen nicht. Der Rest kommt von Sonnenfeldern, die weder im freien Raum noch auf dem Brotland liegen.'), // prettier-ignore
      tafel,
      el('p', 'kj-grund', `Überschlag mit den Richtwerten der Blaupause: ${zahl(RICHTWERTE.strom)} kWh je Mensch und Jahr, dazu ${zahl(RICHTWERTE.verkehr)} kWh für den Verkehr. Alle Werte sind Annahmen.`), // prettier-ignore
    );
  };
  const bedienung = (e) => {
    const tafel = el('dl', 'kj-zahlen kj-griffe');
    for (const [was, wie] of [
      ['Drehen und neigen', 'Ziehen mit einem Finger oder der Maus'],
      ['Verschieben', 'Zwei Finger, oder rechte Maustaste'],
      ['Näher und weiter', 'Zwei Finger auseinander, Mausrad, Pfeil auf und ab'],
      ['Karte des Landes', 'Stadt antippen: hinreisen; Fläche antippen: Anteil des Stammes'],
      ['Zu Fuß', '»Gehen« gedrückt halten oder Taste W; Umsehen durch Ziehen; »1×« macht schneller'],
      ['Reisen', 'Oben auf »Reise«: Bahn, Bus, Shuttle, Taxi, Auto, Fahrrad oder zu Fuß'],
      ['Im ganzen Land', 'Unter »Reise« auf »Ganzes Land«: Straßen, Bahn und Wanderwege zwischen den Städten'],
      ['Selbst fahren', '»Fahren« halten, mit ‹ und › lenken; Tasten W, A, S, D'],
    ])
      tafel.append(el('dt', '', was), el('dd', '', wie));
    e.append(tafel);
  };
  const menues = [
    erzeugeMenue({
      knopf: ansicht,
      titel: 'Ansicht',
      inhalt: () => liste().map(({ id, name }) => ({ text: name, aktiv: id === 'kuenftig', wahl: () => wechsle(id) })),
    }),
    erzeugeMenue({
      knopf: ort,
      titel: 'Wohin?',
      inhalt: () => [
        ...(blick().fuss && !blick().gehen && !blick().weg && !blick().saal && !blick().dienst ? [{ text: 'Hier zu Fuß weiter', unterzeile: blick().zuFuss ?? blick().name, gruppe: '', aktiv: szene.stand.zuFuss && szene.stand.dort, wahl: () => zuFuss(true) }] : []), // prettier-ignore
        { text: 'Zu Fuß durch die Stadt', unterzeile: 'Vom Platz in der Mitte aus', gruppe: '', aktiv: szene.stand.zuFuss && !szene.stand.dort, wahl: () => zuFuss(false) }, // prettier-ignore
        ...BLICKE.filter((b) => !b.dienst || b.kapitel).map((b) => ({
          text: b.kapitel?.[0] ?? b.name,
          unterzeile: b.kapitel?.[1] ?? b.unterzeile,
          gruppe: b.gruppe,
          aktiv: wahl.blick === b.id && (!szene.stand.zuFuss || (!!amPlatz(b) && !!szene.stand.dort)),
          wahl: () => geh(b.id),
        })),
      ],
    }),
    erzeugeMenue({
      knopf: reiseknopf,
      titel: 'Reise',
      inhalt: reisemenue({
        wo,
        wahl,
        zu: () => menues[2].schliesse(),
        tu: { ziel: starte, frei, wandern, land: zumZug },
        weite: {
          start: () => (szene.stand.welt === 'stadt' ? 'hebe' : 'land'),
          wege: () => szene.wege(),
          wo: landreise.wo,
          ziel: landreise.starte,
          frei: landreise.frei,
        },
      }),
    }),
    erzeugeMenue({
      knopf: mehr,
      titel: 'Mehr',
      inhalt: () => [
        umschalter('Schabbat', wahl.schabbat, { schabbat: !wahl.schabbat }, 'Aller Verkehr ruht', 'Zeit'),
        umschalter('Nacht', wahl.nacht, { nacht: !wahl.nacht }, 'Fenster und Lampen leuchten', 'Zeit'),
        umschalter('Ton im Dienst', wahl.ton, { ton: !wahl.ton }, 'Feuer und Trompeten beim Tamid', 'Zeit'),
        umschalter(
          'Mit Mauer',
          wahl.mauer,
          { mauer: !wahl.mauer },
          'Jeschajahu 60:18 · ohne: Secharja 2:8',
          'Meinungen',
        ),
        umschalter('Höfe nach Raschi', wahl.lesart === 'raschi', { lesart: 'raschi' }, 'Tore 50 hoch, Kammern auf der Galerie', 'Meinungen'), // prettier-ignore
        umschalter('Höfe nach Malbim', wahl.lesart === 'malbim', { lesart: 'malbim' }, 'Säulenreihe im Osten, das Osttor bleibt zu', 'Meinungen'), // prettier-ignore
        umschalter('Karte: Grenzen wie in der Tora', wahl.grenzen === 'raschi', { grenzen: 'raschi' }, 'Raschi 47:18', 'Meinungen'), // prettier-ignore
        umschalter('Karte: volles Maß, 75 Mil', wahl.grenzen === 'mass', { grenzen: 'mass' }, 'Sifrei; Malbim', 'Meinungen'), // prettier-ignore
        umschalter('Karte: Städte zeigen', wahl.staedte, { staedte: !wahl.staedte }, '', 'Meinungen'),
        { text: 'Unsere Bauregeln', unterzeile: 'Energie, Verkehr, Bauweise, Land', gruppe: 'Nachlesen', wahl: () => blatt('Unsere Bauregeln', vorgaben) }, // prettier-ignore
        { text: 'Strom für die Stadt', unterzeile: 'Überschlag in Zahlen', gruppe: 'Nachlesen', wahl: () => blatt('Strom für die Stadt', energie) }, // prettier-ignore
        { text: 'Bedienung', unterzeile: 'Drehen, schieben, gehen', gruppe: 'Nachlesen', wahl: () => blatt('Bedienung', bedienung) }, // prettier-ignore
      ],
    }),
  ];
  function blatt(name, fuelle) {
    const d = el('dialog', 'kj-blatt'),
      zu = knopf('', 'Schließen');
    d.append(el('h2', '', name));
    fuelle(d);
    d.append(zu);
    zu.onclick = () => d.close();
    d.onclose = () => d.remove();
    d.onclick = (e) => e.target === d && d.close();
    wurzel.append(d);
    d.showModal();
  }

  // ---------- Bedienung ----------
  const finger = new Map();
  let abstand = 0,
    druck = null; // ein Finger, der sich kaum bewegt, tippt an
  flaeche.onpointerdown = (e) => {
    flaeche.setPointerCapture(e.pointerId);
    finger.set(e.pointerId, [e.clientX, e.clientY]);
    druck = finger.size === 1 && !e.button ? { x: e.clientX, y: e.clientY, zeit: e.timeStamp } : null;
    abstand = 0;
  };
  flaeche.onpointermove = (e) => {
    const alt = finger.get(e.pointerId);
    if (!alt) {
      if (e.pointerType === 'mouse' && szene.stand.welt === 'land') flaeche.style.cursor = szene.treffer(e.clientX, e.clientY, 16) ? 'pointer' : ''; // prettier-ignore
      return;
    }
    if (druck) {
      // Erst wenn klar ist, dass gezogen wird, bewegt sich das Bild
      if (Math.hypot(e.clientX - druck.x, e.clientY - druck.y) < 8) return;
      druck = null;
    }
    const [dx, dy] = [e.clientX - alt[0], e.clientY - alt[1]];
    finger.set(e.pointerId, [e.clientX, e.clientY]);
    if (finger.size === 1) {
      if (e.buttons & 2 || e.shiftKey) szene.schiebe(dx, dy);
      else szene.drehe(dx, dy);
      return;
    }
    const [a, b] = [...finger.values()],
      l = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (abstand && l) szene.naeher(abstand / l);
    abstand = l;
    szene.schiebe(dx / 2, dy / 2);
  };
  flaeche.onpointerup = flaeche.onpointercancel = (e) => {
    finger.delete(e.pointerId);
    abstand = 0;
    if (druck && e.type === 'pointerup' && e.timeStamp - druck.zeit < 600 && szene.stand.welt === 'land') tippe(e.clientX, e.clientY, e.pointerType === 'mouse' ? 16 : 20); // prettier-ignore
    if (druck && e.type === 'pointerup' && e.timeStamp - druck.zeit < 600 && blick().id === 'saal-rat' && drinnen()) {
      const i = szene.bildnis(e.clientX, e.clientY, 24);
      if (i != null) azara.waehle(i);
    }
    druck = null;
  };
  flaeche.oncontextmenu = (e) => e.preventDefault();
  flaeche.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      szene.naeher(Math.exp(Math.max(-0.5, Math.min(0.5, e.deltaY * 0.0012))));
    },
    { passive: false },
  );
  // Gehen: gedrückt halten, sehen, wohin man will
  const haelt = new Set();
  const lauf = () => {
    if (szene.reise.laeuft && !szene.reise.frei) {
      // Wer selbst losgeht, ist von der Führung frei; im Fahrzeug bleibt man sitzen
      if (!haelt.size || szene.reise.lage().mittel !== 'fuss') return;
      angekommen(true);
    }
    szene.geh(
      (haelt.has('vor') ? 1 : 0) - (haelt.has('rueck') ? 1 : 0),
      (haelt.has('rechts') ? 1 : 0) - (haelt.has('links') ? 1 : 0),
    );
  };
  const gangknopf = {};
  for (const [art, zeichen, name] of [
    ['links', '‹', 'Nach links gehen'],
    ['vor', 'Gehen', 'Vorwärts gehen, gedrückt halten'],
    ['rechts', '›', 'Nach rechts gehen'],
    ['rueck', 'Zurück', 'Rückwärts fahren, gedrückt halten'],
  ]) {
    const b = knopf('', zeichen, name);
    b.onpointerdown = (e) => {
      b.setPointerCapture(e.pointerId);
      haelt.add(art);
      lauf();
    };
    b.onpointerup = b.onpointercancel = () => {
      haelt.delete(art);
      lauf();
    };
    b.oncontextmenu = (e) => e.preventDefault();
    gangknopf[art] = b;
    gang.append(b);
  }
  // Wer weit gehen will, geht schneller
  const eile = knopf('kj-eile', '1×', 'Gehtempo');
  eile.onclick = () => {
    const g = szene.geher;
    g.eile = { 1: 4, 4: 15 }[g.eile ?? 1] ?? 1;
    stelleGang();
  };
  gang.append(eile);
  /** »Gehen« wird am Steuer zu »Fahren«; wer gefahren wird, braucht keine Knöpfe */
  function stelleGang() {
    const L = szene.reise.lage(),
      lenkt = !!L?.frei;
    gang.hidden = !(lenkt || (szene.stand.zuFuss && szene.geher.fest == null && (!L || L.mittel === 'fuss')));
    gangknopf.vor.textContent = lenkt ? 'Fahren' : 'Gehen';
    gangknopf.vor.setAttribute('aria-label', (lenkt ? 'Vorwärts fahren' : 'Vorwärts gehen') + ', gedrückt halten');
    for (const [k, s] of [['links', 'links'], ['rechts', 'rechts']]) gangknopf[k].setAttribute('aria-label', `Nach ${s} ${lenkt ? 'lenken' : 'gehen'}`); // prettier-ignore
    gangknopf.rueck.hidden = !lenkt;
    eile.hidden = !!L;
    const n = szene.geher.eile ?? 1;
    eile.textContent = n + '×';
    eile.setAttribute('aria-label', `Gehtempo: ${n === 1 ? 'normal' : n + '-mal so schnell'}`);
  }
  const TASTEN = { w: 'vor', s: 'rueck', a: 'links', d: 'rechts', arrowup: 'vor', arrowdown: 'rueck' };
  const taste = (e) => {
    if (e.target.closest?.('.ob-menue, dialog') || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase(),
      runter = e.type === 'keydown';
    if (k === 'arrowleft' || k === 'arrowright') {
      if (runter) szene.drehe(k === 'arrowleft' ? 14 : -14, 0);
      return;
    }
    if ((szene.stand.zuFuss || szene.reise.frei) && TASTEN[k]) {
      haelt[runter ? 'add' : 'delete'](TASTEN[k]);
      lauf();
    } else if (runter && (k === 'arrowup' || k === '+')) szene.naeher(0.88);
    else if (runter && (k === 'arrowdown' || k === '-')) szene.naeher(1.14);
  };
  const los = () => {
    haelt.clear();
    lauf();
  };
  const miss = () => {
    szene.miss();
    schreibe();
  };
  addEventListener('keydown', taste);
  addEventListener('keyup', taste);
  addEventListener('blur', los);
  addEventListener('resize', miss);

  szene.schalte({ schabbat: wahl.schabbat, nacht: wahl.nacht, mauer: wahl.mauer, lesart: wahl.lesart, grenzen: wahl.grenzen, staedte: wahl.staedte }); // prettier-ignore
  const gewuenscht = new URLSearchParams(location.search).get('ort');
  const erster = (gewuenscht || wahl.blick).split('@')[0],
    opfer = dienstVon(erster);
  if (opfer) await holeKarten(erster);
  const start = BLICKE.find((b) => b.id === erster) ?? (opfer && BLICKE.find((b) => b.id === kennung(opfer)));
  if (gewuenscht?.startsWith('saal-') && !gewuenscht.includes('@')) wahl.saal = 'jerusalem';
  if (gewuenscht === 'fuss') zuFuss(false);
  else {
    // Bis eine Stadt der Blaupause geladen ist, steht schon Jerusalem da; dort bleibt man auch, wenn das Laden misslingt.
    if (start?.stadt || start?.bahn || start?.weg || start?.saal || start?.dienst) await geh('stadt', true);
    await geh(start ? (opfer ? start.id : gewuenscht || start.id) : 'stadt', true);
    if (weg) return;
  }
  bau.szene = szene;
  wurzel.dataset.fertig = '1';
  bau.entferne = () => {
    removeEventListener('keydown', taste);
    removeEventListener('keyup', taste);
    removeEventListener('blur', los);
    removeEventListener('resize', miss);
    for (const m of menues) m.entferne();
    clearTimeout(klang);
    ton?.ende();
    azara.weg();
    szene.entferne();
    wurzel.remove();
  };
}

export const kuenftig = {
  id: 'kuenftig',
  name: 'Künftiges Jerusalem',
  start() {
    if (!haus) return baue();
  },
  stopp() {
    haus?.entferne();
    haus = null;
  },
  /** Für die Prüfung */
  get szene() {
    return haus?.szene;
  },
};
