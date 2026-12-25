// Spielt zu jeder gezeigten Handlung das passende Lied aus den Sammlungen.
// Geladen wird erst nach dem Einschalten und immer nur das Lied, das gerade läuft.
import { DOMAIN, LIEDER, SAMMLUNGEN } from '../data/lieder.js';
import { ANSICHTEN, RAEUME, liederZumDienst } from '../data/musik.js';
import { STELLEN } from '../data/stellen.js';
import { country } from '../data/orte.js';
import { ROOM_BY_ID } from '../data/raeume.js';
import { ritual } from '../data/riten.js';
import { mikdash } from '../mikdash/ansicht.js';
import { activeIndex, events, plan, sim } from '../simulation/engine.js';
import { $ } from '../simulation/tagesablauf.js';
import { roomView } from './raumpanel.js';
import { TAKT } from './musiktakt.js';

const SPEICHER = 'minhal_3d_musik',
  MINDESTENS = 25, // Sekunden, bevor ein von selbst wechselnder Dienst das Lied ablöst
  ton = new Audio();
ton.preload = 'none';

/** Was wird gerade gezeigt? {schluessel, bewusst, titel, lieder, nah}; bewusst ändert sich nur durch eine Auswahl von Hand. */
export function lage() {
  const s = country.scope,
    raum = roomView && ROOM_BY_ID.get(roomView),
    imMikdash = s === 'mikdash' && !raum,
    ev = (imMikdash && events[mikdash.szene]) || events[activeIndex()],
    bewusst = `${s}|${roomView || ''}|${imMikdash ? (mikdash.dienst ?? '') : ''}|${s === 'tithes' ? ritual.tithes.kind : ''}|${sim.running ? '' : ev.title}`;
  if (raum && ev.site !== raum.id && RAEUME[raum.id])
    return { schluessel: 'raum|' + raum.id, bewusst, titel: raum.name, lieder: RAEUME[raum.id], nah: true };
  const a = !raum && ANSICHTEN[s === 'tithes' && ritual.tithes.kind === 'animals' ? 'tiere' : s];
  if (a) return { schluessel: 'ansicht|' + a.titel, bewusst, titel: a.titel, lieder: a.lieder, nah: !!a.nah };
  return {
    schluessel: 'dienst|' + ev.title + '|' + plan.fest.code.join(),
    bewusst,
    titel: ev.title,
    lieder: liederZumDienst(ev.title, plan),
    nah: true,
  };
}
/** Lied oder Ausschnitt: Katalogeintrag, Sammlung, Beginn und Ende in Sekunden, Versangabe */
export function lied(id) {
  const [nr, von = 0, bis = Infinity, vers = ''] = STELLEN[id] || [id];
  return { l: LIEDER[nr], sammlung: SAMMLUNGEN[nr[0]], von, bis, vers };
}
export const adresse = (id, feld = 3) => {
  const { l, sammlung } = lied(id);
  return DOMAIN + sammlung[0] + '/' + (l[feld] ? encodeURIComponent(l[feld]) : '');
};

let wahl = { an: false, laut: 60, art: 'dienst' };
try {
  wahl = { ...wahl, ...JSON.parse(localStorage.getItem(SPEICHER)) };
} catch {
  // Speicher gesperrt oder unlesbar: Grundeinstellung
}
const merke = () => {
  try {
    localStorage.setItem(SPEICHER, JSON.stringify(wahl));
  } catch {
    // ohne Speicher gilt die Wahl nur für diese Sitzung
  }
};
/** Laufender Zustand; für Prüfungen lesbar */
export const MUSIK = { an: false, id: null, lage: null, durch: null, fertig: false, aus: null, fehler: 0, ton, wahl };
let blende = 0,
  daempfung = 1, // 0 … 1, solange anderes zu hören ist
  leiser = false, // das Lied wird gerade ausgeblendet
  jetzt = null; // Lied oder Ausschnitt, der gerade läuft
const pegel = () => (wahl.laut / 100) * daempfung;
const zuEnde = () => MUSIK.fertig || ton.ended;

function lautstaerke(ziel, dauer, dann) {
  clearInterval(blende);
  const von = ton.volume,
    start = performance.now();
  blende = setInterval(() => {
    const u = Math.min(1, (performance.now() - start) / dauer);
    ton.volume = von + (ziel - von) * u;
    if (u < 1) return;
    clearInterval(blende);
    dann?.();
  }, 40);
}
/**
 * Musik leiser, solange Geräusche zu hören sind (faktor 0 … 1; 1 = wieder wie eingestellt). Der Regler des Benutzers
 * bleibt, wie er ist. Auf dem iPhone lässt sich volume nicht ändern; dort geschieht einfach nichts.
 */
export function daempfe(faktor) {
  daempfung = Math.max(0, Math.min(1, faktor));
  // Ein Ausblenden läuft zu Ende: Das nächste Lied beginnt dann mit der neuen Lautstärke.
  if (!ton.paused && !leiser) lautstaerke(pegel(), 600);
}
function beschrifte(hinweis) {
  const { l, sammlung, vers } = MUSIK.id ? lied(MUSIK.id) : {};
  $('musikan').textContent = MUSIK.an ? 'Ⅱ Musik aus' : '♫ Musik an';
  $('musikan').setAttribute('aria-pressed', MUSIK.an);
  $('musikweiter').disabled = !MUSIK.an;
  $('musiklauf').hidden = $('musikseite').hidden = !l;
  if (l) {
    $('musiktitel').textContent = l[0];
    $('musikhe').textContent = l[1];
    $('musikbezug').textContent =
      `${MUSIK.lage.nah ? 'Zu' : 'Thematisch zu'}: ${MUSIK.lage.titel}${vers && ` · ${vers}`} · Sammlung ${sammlung[1]}`;
    $('musikseite').href = adresse(MUSIK.id, 4);
  }
  if (hinweis) $('musikbezug').textContent = hinweis;
}
function spiele(id, sofort) {
  const los = () => {
    clearInterval(blende);
    MUSIK.id = id;
    MUSIK.fertig = false;
    MUSIK.aus = null;
    jetzt = lied(id);
    // »#t=« lässt den Browser gleich ab dieser Stelle laden, nicht das ganze Lied
    ton.src = adresse(id) + (jetzt.von ? '#t=' + jetzt.von : '');
    leiser = false;
    ton.volume = sofort ? pegel() : 0;
    beschrifte();
    ton
      .play()
      .then(() => {
        MUSIK.fehler = 0;
        if (!sofort) lautstaerke(pegel(), 900);
        if (navigator.mediaSession && window.MediaMetadata)
          navigator.mediaSession.metadata = new MediaMetadata({
            title: jetzt.l[0],
            artist: jetzt.l[1],
            album: jetzt.sammlung[1],
          });
      })
      .catch((e) => {
        // AbortError: Inzwischen läuft schon das nächste Lied. NotAllowedError: Der Browser verlangt einen Klick.
        if (e.name === 'NotAllowedError') schalte(false, 'Bitte einmal auf „Musik an“ drücken.');
      });
  };
  if (!sofort && !ton.paused) {
    leiser = true;
    lautstaerke(0, 700, los);
  } else los();
}
/** Nächstes Lied derselben Handlung; am Ende der Reihe von vorn. */
function weiter() {
  const l = MUSIK.lage.lieder;
  if (l.length) spiele(l[(l.indexOf(MUSIK.id) + 1) % l.length], true);
}
function folge(erzwungen) {
  if (!MUSIK.an) return;
  const neu = lage(),
    alt = MUSIK.lage;
  if (!erzwungen && alt && neu.schluessel === alt.schluessel) return void (alt.bewusst = neu.bewusst);
  const vonHand = erzwungen || !alt || neu.bewusst !== alt.bewusst,
    laeuft = MUSIK.id && !zuEnde() && !ton.error;
  if (!vonHand && laeuft) {
    // Sonst erst nach dem Ende des Lieds – außer dieser Dienst hatte sein Lied schon ganz.
    if (wahl.art !== 'dienst' && MUSIK.durch !== alt.schluessel) return;
    if (wahl.art === 'dienst' && ton.currentTime - jetzt.von < (sim.speed <= 10 && sim.running ? 60 : MINDESTENS))
      return;
  }
  if (neu.schluessel !== alt?.schluessel) MUSIK.durch = null;
  MUSIK.lage = neu;
  if (neu.lieder.includes(MUSIK.id) && laeuft) beschrifte();
  else if (neu.lieder.length) spiele(neu.lieder[0], !laeuft);
}
function schalte(an, hinweis) {
  MUSIK.an = wahl.an = an;
  if (!hinweis) merke();
  if (an) {
    MUSIK.lage = null;
    MUSIK.fehler = 0;
    folge(true);
  } else {
    clearInterval(blende);
    ton.pause();
    beschrifte(hinweis);
  }
}
function geendet() {
  if (!MUSIK.an || MUSIK.fertig) return;
  MUSIK.fertig = true;
  ton.pause();
  const alt = MUSIK.lage.schluessel;
  MUSIK.durch = alt;
  // Die angehaltene Uhr läuft jetzt weiter; kommt dabei der nächste Dienst, übernimmt folge(). Sonst nächstes Lied.
  setTimeout(
    () => {
      if (!MUSIK.an || !MUSIK.fertig || MUSIK.lage.schluessel !== alt) return;
      if (lage().schluessel === alt) weiter();
      else folge(true);
    },
    wahl.art === 'lied' ? 1500 : 0,
  );
}
ton.addEventListener('ended', geendet);
ton.addEventListener('error', () => {
  if (!MUSIK.an || !ton.getAttribute('src')) return;
  // Einzelne Datei fehlt: weiter zum nächsten Lied. Fehlen mehrere, ist wohl das Internet weg.
  if (++MUSIK.fehler < Math.min(3, MUSIK.lage.lieder.length)) setTimeout(weiter, 400);
  else beschrifte('Lied nicht erreichbar. Besteht eine Internetverbindung?');
});
ton.addEventListener('timeupdate', () => {
  if (!jetzt || !ton.duration) return;
  const ende = Math.min(jetzt.bis, ton.duration);
  $('musiklauf').value = Math.max(0, (ton.currentTime - jetzt.von) / (ende - jetzt.von));
  if (ton.currentTime >= jetzt.bis) geendet();
  else if (ton.currentTime > jetzt.bis - 0.9 && MUSIK.aus !== MUSIK.id) {
    MUSIK.aus = MUSIK.id;
    leiser = true;
    lautstaerke(0, 800);
  }
});

TAKT.wartet = () =>
  MUSIK.an && wahl.art === 'lied' && MUSIK.durch !== MUSIK.lage?.schluessel && !ton.paused && !zuEnde() && !ton.error;

$('musiklaut').value = wahl.laut;
$('musikart').value = wahl.art;
$('musikan').onclick = () => schalte(!MUSIK.an);
$('musikweiter').onclick = weiter;
$('musiklaut').oninput = (e) => {
  wahl.laut = Number(e.target.value);
  clearInterval(blende);
  ton.volume = pegel();
  merke();
};
$('musikart').onchange = (e) => {
  wahl.art = e.target.value;
  merke();
};
if (navigator.mediaSession) {
  navigator.mediaSession.setActionHandler('nexttrack', () => MUSIK.an && weiter());
  navigator.mediaSession.setActionHandler('pause', () => schalte(false));
  navigator.mediaSession.setActionHandler('play', () => schalte(true));
}
// War die Musik beim letzten Besuch an, beginnt sie mit der ersten Berührung der Seite: Vorher erlaubt der Browser keinen Ton.
if (wahl.an) {
  beschrifte('Musik beginnt mit dem ersten Klick auf die Seite.');
  const start = (e) => {
    for (const art of ['click', 'keydown']) window.removeEventListener(art, start, true);
    if (!e.target.closest?.('#musikan')) schalte(true);
  };
  for (const art of ['click', 'keydown']) window.addEventListener(art, start, true);
}
setInterval(() => folge(), 400);
