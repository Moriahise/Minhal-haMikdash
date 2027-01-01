// Ansicht »Betrachten«: Das 3D-Bild füllt den Schirm, darüber eine schmale Leiste, alles andere klappt auf.
// Die klassische Seite bleibt im Dokument und wird nur ausgeblendet. start() baut die eigenen Teile auf, stopp() räumt
// sie vollständig weg; danach steht die klassische Seite da wie vorher.
import './betrachten.css';
import { country } from '../../data/orte.js';
import { mikdash } from '../../mikdash/ansicht.js';
import { ECHTZEIT, hh, sim } from '../../simulation/engine.js';
import { laeuft, mitlaufend } from '../../simulation/zeit.js';
import { H, W, view } from '../../ui/karte.js';
import { MUSIK } from '../../ui/musik.js';
import { roomView, selectedFixture } from '../../ui/raumpanel.js';
import { ablaufmenue, schritt } from '../themen/ablauf.js';
import { folgeThema, hatAblauf, zurueck as geheZurueck, zurueckname } from '../themen/themen.js';
import { schliesseTafel } from '../verwaltung/tafel.js';
import { dienstmenue, tag } from './dienst.js';
import { neu, schreibe, setze, zeichen } from './hilfen.js';
import { baueKarte } from './karte.js';
import { ansichtmenue, hauptmenue, musikmenue } from './mehr.js';
import { kartenmenue, ortmenue } from './ort.js';
import { dienstname, folgeDienst, folgeFahrt, gezeigt, loeseFahrt, ortsname, passung, setzeFolge } from './szene.js';
import { sekunden, stufe, tageFliegen, zeitmenue } from './zeit.js';

const TAKT = 250; // ms; geschrieben wird nur, was sich geändert hat
let heimat = null; // wo die Meldungen auf der klassischen Seite stehen
const AN = 'bt-an'; // Klasse an <html>, an der alle Regeln hängen, die das Bestehende betreffen
const HOCHKANT = matchMedia('(max-width: 700px) and (orientation: portrait)'),
  QUER = matchMedia('(max-height: 500px) and (orientation: landscape)');
const KNAPP = matchMedia('(orientation: landscape) and (max-width: 860px)'); // kein Platz für den Namen des Schritts
const GROB = matchMedia('(pointer: coarse)');

let teile = null; // alles, was start() angelegt hat
/**
 * Was eine Ansicht von »Betrachten« unterscheidet:
 * { id, name, hinweis: { speicher, maus, finger }, ortsmenue?, ortsname?, anleitung?, beginne?(el), takt?(), ende?() }
 */
let eigen = null;

function knopf(klasse, name, ...inhalt) {
  const k = neu('button', `ob-knopf ${klasse}`, ...inhalt);
  if (name) k.setAttribute('aria-label', name);
  return k;
}
/** Die Leiste mit Ansicht, Ort, Dienst, Zeit, Musik und »Mehr«; auch für »Erleben« im dritten Tempel (../erleben3) */
export function baueLeiste(name, zurueckGehen) {
  const siegel = neu('span', 'bt-siegel', 'מ'),
    ansicht = knopf('ob-pfeil', '', name),
    ort = knopf('ob-pfeil bt-ort', '', neu('span', 'bt-wort')),
    dienst = knopf('ob-pfeil bt-dienst', '', neu('span', 'bt-wort')),
    zeit = knopf('ob-pfeil bt-zeit', 'Zeit'),
    musik = knopf('bt-musik', 'Musik', zeichen('note')),
    mehr = knopf('bt-mehr', 'Mehr', zeichen('menue')),
    zurueck = knopf('bt-zurueck', '', zeichen('zurueck'), neu('span'));
  siegel.setAttribute('aria-hidden', 'true');
  siegel.lang = 'he';
  zeit.append(zeichen('pause'), neu('span', 'bt-uhr', neu('b'), neu('span', 'bt-sekunden')), neu('span', 'bt-stufe'));
  zurueck.onclick = zurueckGehen;
  const oben = neu('div', 'bt-leiste'),
    unten = neu('div', 'bt-fuss ob-fussleiste'),
    links = neu('div', 'bt-links'),
    rechts = neu('div', 'bt-rechts');
  oben.setAttribute('role', 'toolbar');
  oben.setAttribute('aria-label', 'Bedienung');
  unten.setAttribute('role', 'toolbar');
  unten.setAttribute('aria-label', 'Ort, Dienst, Zeit, Musik');
  oben.append(links, rechts);
  /** PC und Querformat: alles oben. Telefon hochkant: das Häufige unten beim Daumen. */
  function ordne() {
    const schmal = HOCHKANT.matches,
      fokus = document.activeElement;
    links.replaceChildren(siegel, ansicht, ...(schmal ? [] : [ort, dienst]), zurueck);
    rechts.replaceChildren(...(schmal ? [mehr] : [zeit, musik, mehr]));
    unten.replaceChildren(...(schmal ? [ort, dienst, zeit, musik] : []));
    unten.hidden = !schmal;
    if (fokus !== document.activeElement && fokus?.isConnected) fokus.focus({ preventScroll: true });
  }
  ordne();
  return { oben, unten, ansicht, ort, dienst, zeit, musik, mehr, zurueck, ordne };
}

/** Einmal beim ersten Besuch; verschwindet mit dem ersten Griff ins Bild. */
export function baueHinweis(eltern, hinweis) {
  try {
    if (localStorage.getItem(hinweis.speicher)) return null;
  } catch {
    return null; // Ohne Speicher käme der Hinweis bei jedem Öffnen wieder.
  }
  const { speicher, maus, finger } = hinweis,
    h = neu('button', 'bt-hinweis', GROB.matches ? finger : maus),
    // Nur das Bild selbst zählt, bei »Erleben« die Grifffläche darüber; Tasten überall außer in Bedienelementen.
    griff = (e) => {
      const auf = (wo) => e.target.closest?.(wo);
      if (e.type === 'keydown' ? !auf('.bt, .bt-fuss, .ob-menue, .messen, dialog') : auf('#world, .er-griff')) weg();
    };
  const weg = () => {
    h.remove();
    abmelden();
    try {
      localStorage.setItem(speicher, 'gesehen');
    } catch {
      // Speicher voll oder gesperrt: Der Hinweis kommt höchstens noch einmal.
    }
  };
  const ARTEN = ['pointerdown', 'wheel', 'keydown'],
    abmelden = () => ARTEN.forEach((art) => removeEventListener(art, griff, true));
  h.title = 'Ausblenden';
  h.onclick = weg;
  for (const art of ARTEN) addEventListener(art, griff, { capture: true, passive: true });
  eltern.append(h);
  return () => {
    h.remove();
    abmelden();
  };
}

/** Der Kompass sitzt klein in einer freien Ecke: am Telefon unter ☰, sonst rechts unten. */
function stelleKompass() {
  const { el } = teile,
    s = getComputedStyle(el),
    [oben, rechts, unten] = ['Top', 'Right', 'Bottom'].map((r) => parseFloat(s[`padding${r}`]) || 0),
    halb = 30;
  view.kompass =
    HOCHKANT.matches || (QUER.matches && el.classList.contains('er-rolle')) // dort steht die Aufgabe
      ? { rechts: rechts + halb, oben: oben + 44 + 10 + halb, mass: 0.62 }
      : { rechts: rechts + halb, oben: H - unten - halb, mass: 0.62 };
}

/** Der zweite Knopf gehört zum Thema: Dienst des Tages, Schritte eines Ablaufs oder die Landkarte. */
const ZWEITES = { dienst: dienstmenue, ablauf: ablaufmenue, land: kartenmenue };
function stelleZweites() {
  const art = hatAblauf() ? 'ablauf' : country.scope === 'land' && !roomView ? 'land' : 'dienst';
  if (art === teile.zweites) return;
  teile.zweites = art;
  teile.menues[2].entferne();
  teile.menues[2] = ZWEITES[art](teile.leiste.dienst);
}
const hierZuFuss = () => !roomView && country.scope === 'mikdash';
let ort = '';
function zeige() {
  if (!teile || document.hidden) return;
  const { leiste: l, menues, karte } = teile;
  folgeThema();
  folgeDienst();
  folgeFahrt();
  stelleZweites();
  eigen.takt?.();
  const o = (hierZuFuss() && eigen.ortsname?.()) || ortsname(),
    ablauf = hatAblauf(),
    land = !roomView && country.scope === 'land',
    s2 = ablauf && schritt(),
    d =
      ablauf && KNAPP.matches
        ? `${s2.nr}/${s2.von}`
        : ablauf
          ? `${s2.nr}/${s2.von} · ${s2.name}`
          : land
            ? country.city
              ? 'Stadt'
              : 'Karte'
            : dienstname(gezeigt()),
    art = ablauf ? 'Ablauf' : land ? d : 'Dienst',
    uhr = tageFliegen() ? tag(sim.iso) : hh(sim.h),
    an = laeuft(),
    name = an ? stufe()?.name : 'Angehalten';
  schreibe(l.ort.firstChild, HOCHKANT.matches ? 'Ort' : o);
  schreibe(l.dienst.firstChild, HOCHKANT.matches ? (ablauf ? `${s2.nr} von ${s2.von}` : art) : d);
  setze(l.ort, 'aria-label', `Ort: ${o}`);
  setze(l.dienst, 'aria-label', art === d ? d : `${art}: ${d}`);
  setze(l.ort, 'title', o);
  setze(l.dienst, 'title', d);
  const [, u, s] = l.zeit.children;
  schreibe(u.firstChild, uhr);
  schreibe(u.lastChild, sim.speed === ECHTZEIT ? sekunden() : '');
  schreibe(s, name ?? '');
  setze(l.zeit, 'aria-label', `Zeit: ${uhr}, ${name}${mitlaufend() ? ', läuft mit Jerusalem mit' : ''}`);
  setze(l.zeit, 'data-steht', an ? null : '');
  const spielt = MUSIK.an && !MUSIK.ton.paused;
  setze(l.musik, 'data-spielt', spielt ? '' : null);
  setze(l.musik, 'aria-label', `Musik: ${spielt ? 'läuft' : MUSIK.an ? 'an' : 'aus'}`);
  const nach = zurueckname();
  l.zurueck.hidden = !nach;
  schreibe(l.zurueck.lastChild, nach);
  setze(l.zurueck, 'aria-label', nach === 'Zurück' ? nach : `Zurück zu: ${nach}`);
  const neuerOrt = `${mikdash.ort ?? ''}|${roomView ?? ''}|${selectedFixture ?? ''}`;
  if (neuerOrt !== ort) {
    ort = neuerOrt;
    if (mikdash.ort || selectedFixture != null) karte.oeffne();
  }
  for (const m of menues) if (m.offen) m.aktualisiere();
}

/** Rollstände der klassischen Seite: Sie gehen verloren, solange ihre Teile ausgeblendet sind. */
const rollstaende = () =>
  [document.scrollingElement, ...document.body.querySelectorAll('*')]
    .filter((e) => e.scrollTop || e.scrollLeft)
    .map((e) => [e, e.scrollTop, e.scrollLeft]);

function start(ansicht) {
  if (teile) return;
  eigen = ansicht;
  const wurzel = document.documentElement,
    schirm = document.querySelector('meta[name="viewport"]'),
    vorher = {
      rollen: rollstaende(),
      schirm: schirm?.content,
      view: { ...view },
    };
  wurzel.classList.add(AN);
  // Meldungen gehören vor alle Tafeln; im Bild lägen sie dahinter.
  const meldung = document.getElementById('toast');
  heimat = [meldung.parentNode, meldung.nextSibling];
  document.body.append(meldung);
  if (schirm) schirm.content = `${vorher.schirm}, viewport-fit=cover`; // bis unter Kerbe und Wischbalken
  const el = neu('div', 'bt'),
    leiste = baueLeiste(eigen.name, () => (geheZurueck(), zeige()));
  el.append(leiste.oben);
  // Vorn, damit Tab hier beginnt. Die Fußleiste steht für sich, denn sie bleibt über einem offenen Menü sichtbar.
  document.body.prepend(el, leiste.unten);
  const musik = musikmenue(leiste.musik),
    menues = [
      ansichtmenue(leiste.ansicht),
      (eigen.ortsmenue ?? ortmenue)(leiste.ort),
      dienstmenue(leiste.dienst), // wechselt mit dem Thema, siehe stelleZweites()
      zeitmenue(leiste.zeit),
      musik.menue,
      hauptmenue(leiste.mehr, eigen.anleitung),
    ];
  teile = { zweites: 'dienst', el, leiste, menues, musik, vorher, wurzel, schirm };
  teile.karte = baueKarte(el, eigen.karteZu?.());
  teile.hinweis = baueHinweis(el, eigen.hinweis);
  view.randtexte = false;
  eigen.beginne?.(el);
  // Die Messseite fährt überall dieselbe Strecke.
  if (!new URLSearchParams(location.search).has('messen')) view.passung = passung;

  // Drehen des Geräts, Tastatur, ein- und ausfahrende Adresszeile: Die Zeichenfläche folgt ihrer wirklichen Größe.
  const flaeche = document.querySelector('.mapwrap');
  teile.passe = () => {
    const r = flaeche.getBoundingClientRect();
    if (Math.abs(r.width - W) > 0.5 || Math.abs(r.height - H) > 0.5) window.dispatchEvent(new Event('resize'));
    stelleKompass();
  };
  teile.ordne = () => {
    leiste.ordne();
    zeige();
    teile.passe();
  };
  teile.waechter = new ResizeObserver(teile.passe);
  teile.rolle = new MutationObserver(stelleKompass); // eine Rolle belegt am Telefon die Ecke des Kompasses
  teile.rolle.observe(el, { attributeFilter: ['class'] });
  teile.passe();
  teile.waechter.observe(flaeche);
  HOCHKANT.addEventListener('change', teile.ordne);
  ort = `${mikdash.ort ?? ''}|${roomView ?? ''}|${selectedFixture ?? ''}`;
  zeige();
  teile.uhr = setInterval(zeige, TAKT);
}

function stopp() {
  if (!teile) return;
  const { el, leiste, menues, musik, karte, hinweis, waechter, rolle, ordne, uhr, vorher, wurzel, schirm } = teile;
  teile = null;
  clearInterval(uhr);
  waechter?.disconnect();
  rolle?.disconnect();
  HOCHKANT.removeEventListener('change', ordne);
  setzeFolge(false);
  loeseFahrt();
  eigen.ende?.();
  schliesseTafel({ fokus: false });
  musik.hole();
  for (const m of menues) m.entferne();
  karte?.entferne();
  hinweis?.();
  el.remove();
  leiste.unten.remove();
  wurzel.classList.remove(AN);
  heimat[0].insertBefore(document.getElementById('toast'), heimat[1]);
  if (!wurzel.classList.length) wurzel.removeAttribute('class');
  if (schirm) schirm.content = vorher.schirm;
  for (const k of ['randtexte', 'kompass', 'passung']) view[k] = vorher.view[k];
  window.dispatchEvent(new Event('resize'));
  for (const [e, oben, links] of vorher.rollen) {
    e.scrollTop = oben;
    e.scrollLeft = links;
  }
}

/** Eine Ansicht mit dieser Leiste, diesen Menüs und dieser Karte; Unterschiede siehe `eigen`. */
export const erzeugeAnsicht = (ansicht) => ({
  id: ansicht.id,
  name: ansicht.name,
  start: () => start(ansicht),
  stopp,
});
export const betrachten = erzeugeAnsicht({
  id: 'betrachten',
  name: 'Betrachten',
  hinweis: {
    speicher: 'minhal_3d_hinweis',
    maus: 'Ziehen dreht · Mausrad zoomt',
    finger: 'Ziehen dreht · zwei Finger zoomen',
  },
});
