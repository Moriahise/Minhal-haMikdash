// Aufklappmenü für alle Oberflächen: am PC unter (oder über) dem Knopf, auf dem Telefon als Blatt von unten.
//
//   const m = erzeugeMenue({ knopf, titel, inhalt });
//   m.oeffne(); m.schliesse(); m.aktualisiere(); m.offen; m.entferne();   schliesseAlle();
//
// titel   Überschrift; Text oder () => Text, wenn sie sich ändern kann.
// inhalt  () => Eintrag[]  Auswahlliste. Wird beim Öffnen und bei jedem aktualisiere() gerufen.
//         (el) => void     freier Inhalt. Wird bei jedem Öffnen gerufen und füllt el neu; was er nicht wieder einhängt,
//                          räumt das Menü danach weg. aktualisiere() rührt ihn nicht an.
//         (el) => () => …  freier Inhalt, der stehen bleibt: Der Aufbau läuft nur einmal, die zurückgegebene Funktion bei
//                          jedem weiteren Öffnen und bei jedem aktualisiere().
//         Bestehende Teile der Seite (mit id) dürfen in el verschoben werden; sie bleiben auch bei geschlossenem Menü im
//         Dokument. Vor entferne() muss die Oberfläche sie zurückholen.
// Eintrag { text, zusatz?, unterzeile?, aktiv?, gruppe?, bleibtOffen?, gesperrt?, nurText?, handlung?, wahl() }
//         aktiv: true/false macht den Eintrag zur Auswahl (mit bleibtOffen: zum Schalter), ohne aktiv ist er ein Befehl.
//         gruppe: Bei jedem Wechsel beginnt ein neuer Abschnitt mit Strich; der Name steht als Überschrift darüber, ''
//         trennt ohne Überschrift. handlung: true schreibt den Eintrag golden (»Zum nächsten Dienst«).
//
// Knöpfe der Klasse .ob-knopf und alle Menüknöpfe wirken auch bei offenem Menü mit dem ersten Tippen; jedes andere
// Tippen daneben schließt nur. Eine Leiste .ob-fussleiste am unteren Rand bleibt über dem Blatt sichtbar.
import './menue.css';

const BLATT = matchMedia('(max-width: 700px), (orientation: landscape) and (max-height: 500px)');
const RUHIG = matchMedia('(prefers-reduced-motion: reduce)');
const ABSTAND = 10; // zwischen Knopf und Feld
const HOECHSTENS = 640; // Höhe des Feldes am PC
const LEER = 'Nichts vorhanden';

const alle = new Set();
let offenes = null;
let zaehler = 0;

export function schliesseAlle() {
  offenes?.schliesse();
}

export function erzeugeMenue({ knopf, titel = '', inhalt }) {
  const kennung = `ob-menue-${++zaehler}`;
  const ebene = neu('div', 'ob-menue');
  const feld = neu('div', 'ob-menue-feld');
  const griff = neu('button', 'ob-menue-griff');
  const kopf = neu('div', 'ob-menue-titel');
  const rolle = neu('div', 'ob-menue-inhalt');
  const eintraege = new WeakMap(); // Schaltfläche → Eintrag, wie er zuletzt gemeldet wurde
  let knoten = []; // Schaltflächen in der Reihenfolge der Liste
  let frei = null; // freier Inhalt? steht nach dem ersten Aufruf fest
  let nachfuehren = null; // vom freien Inhalt zurückgegebene Funktion
  let offen = false;
  let entfernt = false;
  let lauf = null; // laufende Bewegung
  let suche = '';
  let suchzeit = 0;

  ebene.hidden = ebene.inert = true;
  feld.id = kennung;
  feld.tabIndex = -1;
  kopf.id = `${kennung}-titel`;
  griff.type = 'button';
  griff.tabIndex = -1;
  griff.setAttribute('aria-label', 'Menü schließen');
  feld.append(griff, kopf, rolle);
  ebene.append(feld);
  document.body.append(ebene);
  knopf.setAttribute('aria-expanded', 'false');
  knopf.setAttribute('aria-controls', kennung);
  setzeArt(inhalt.length > 0);

  // ---- Inhalt ----

  function setzeArt(istFrei) {
    frei = istFrei;
    knopf.setAttribute('aria-haspopup', istFrei ? 'dialog' : 'menu');
    // Die Rolle sitzt bei der Liste innen, damit Griff und Überschrift nicht als Menüeinträge zählen.
    setze(feld, 'role', istFrei ? 'dialog' : null);
    setze(rolle, 'role', istFrei ? null : 'menu');
    ebene.classList.toggle('ob-frei', istFrei);
  }

  function fuelle() {
    schreibeTitel();
    if (nachfuehren) return nachfuehren();
    const marke = document.createComment('');
    if (frei) rolle.append(marke);
    const ergebnis = inhalt(rolle);
    if (Array.isArray(ergebnis)) {
      marke.remove();
      if (frei) setzeArt(false);
      return schreibeListe(ergebnis);
    }
    if (!frei) setzeArt(true);
    if (typeof ergebnis === 'function') nachfuehren = ergebnis;
    // Neues steht hinter der Marke; nur dann ist das davor vom letzten Öffnen übrig.
    if (marke.nextSibling) while (marke.previousSibling) marke.previousSibling.remove();
    marke.remove();
  }

  function schreibeTitel() {
    const text = String((typeof titel === 'function' ? titel() : titel) ?? '');
    schreibe(kopf, text);
    const name = text || knopf.getAttribute('aria-label') || knopf.textContent.trim();
    setze(feld, 'aria-label', frei ? name : null);
    setze(rolle, 'aria-label', frei ? null : name);
  }

  // Gleicht die Liste ab, statt sie neu zu bauen: Fokus, Rollstand und ein gerade gedrückter Eintrag bleiben erhalten.
  function schreibeListe(liste) {
    const vorher = knoten;
    const fokus = vorher.indexOf(document.activeElement);
    const uebrig = new Map(vorher.map((k) => [k.dataset.schluessel, k]));
    const gezaehlt = new Map();
    const schluessel = liste.map(({ text, gruppe }) => {
      const s = `${gruppe ?? ''}\n${text}`;
      gezaehlt.set(s, (gezaehlt.get(s) ?? 0) + 1);
      return `${s}\n${gezaehlt.get(s)}`;
    });
    knoten = schluessel.map((s) => {
      const k = uebrig.get(s);
      uebrig.delete(s);
      return k;
    });
    // Nur umbenannt (»Anhalten« → »Weiter«): dieselbe Stelle, derselbe Knoten.
    const freie = new Set(uebrig.values());
    knoten = knoten.map((k, i) => {
      if (k) return k;
      if (!freie.delete(vorher[i])) return neuerEintrag();
      return vorher[i];
    });
    const umbau = knoten.length !== vorher.length || knoten.some((k, i) => k !== vorher[i]);
    const anker = umbau && offen ? merkeAnker() : null;

    const abschnitte = [];
    liste.forEach((e, i) => {
      const k = knoten[i];
      eintraege.set(k, e);
      setze(k, 'data-schluessel', schluessel[i]);
      schreibeEintrag(k, e);
      const gruppe = e.gruppe ?? null;
      if (!abschnitte.length || abschnitte.at(-1).gruppe !== gruppe) abschnitte.push({ gruppe, kinder: [] });
      abschnitte.at(-1).kinder.push(k);
    });
    const alteAbschnitte = [...rolle.children].filter((a) => a.matches('.ob-menue-abschnitt'));
    const teile = abschnitte.map(({ gruppe, kinder }) => {
      const name = gruppe || '';
      const stelle = alteAbschnitte.findIndex((a) => a.firstChild.textContent === name);
      const a = stelle < 0 ? neuerAbschnitt() : alteAbschnitte.splice(stelle, 1)[0];
      schreibe(a.firstChild, name);
      setze(a, 'role', name ? 'group' : 'presentation');
      setze(a, 'aria-label', name || null);
      return [a, [a.firstChild, ...kinder]];
    });
    // Erst die Abschnitte, dann ihr Inhalt; alte Abschnitte fallen zuletzt weg, denn aus ihnen ziehen Einträge noch um.
    for (const [a, kinder] of teile) {
      if (!a.isConnected) rolle.append(a);
      ordne(a, kinder);
    }
    const leer = teile.length ? [] : [rolle.querySelector('.ob-menue-leer') ?? neu('div', 'ob-menue-leer', LEER)];
    ordne(rolle, [...teile.map(([a]) => a), ...leer]);
    if (anker) rolle.scrollTop += anker.knoten.offsetTop - anker.oben;
    if (fokus >= 0 && !knoten.includes(document.activeElement)) {
      // Der Eintrag selbst ist weg oder umgezogen: dorthin, sonst auf den Nachbarn.
      const ziel = knoten.includes(vorher[fokus]) ? vorher[fokus] : knoten[Math.min(fokus, knoten.length - 1)];
      (ziel ?? feld).focus({ preventScroll: true });
    }
    zeigeMehr();
  }

  function merkeAnker() {
    const k = knoten.find((n) => n.isConnected && n.offsetTop + n.offsetHeight > rolle.scrollTop);
    return k && rolle.scrollTop > 0 ? { knoten: k, oben: k.offsetTop } : null;
  }

  function zeigeMehr() {
    if (ebene.hidden) return;
    const rest = rolle.scrollHeight - rolle.clientHeight - rolle.scrollTop;
    rolle.classList.toggle('ob-mehr-oben', rolle.scrollTop > 2);
    rolle.classList.toggle('ob-mehr-unten', rest > 2);
  }

  // ---- Lage ----

  function lege() {
    const blatt = BLATT.matches;
    const stand = rolle.scrollTop;
    ebene.classList.toggle('ob-blatt', blatt);
    feld.removeAttribute('style');
    if (blatt) {
      const fuss = Math.max(0, ...[...document.querySelectorAll('.ob-fussleiste')].map(verdeckt));
      if (fuss) feld.style.setProperty('--ob-fuss', `${fuss}px`);
    } else {
      const k = knopf.getBoundingClientRect();
      const rand = getComputedStyle(ebene); // Innenabstand = sicherer Rand des Geräts
      const [oben, rechts, unten, links] = ['Top', 'Right', 'Bottom', 'Left'].map((s) =>
        parseFloat(rand[`padding${s}`]),
      );
      const { clientWidth: breit, clientHeight: hoch } = ebene;
      const { offsetWidth: b, offsetHeight: h } = feld;
      const platzUnten = hoch - unten - k.bottom - ABSTAND;
      const platzOben = k.top - oben - ABSTAND;
      const hinauf = Math.min(h, HOECHSTENS) > platzUnten && platzOben > platzUnten;
      const s = feld.style;
      s.minWidth = `${b}px`; // schmaler werdende Texte lassen das Feld nicht zucken
      s.maxHeight = `${Math.min(HOECHSTENS, hinauf ? platzOben : platzUnten)}px`;
      if (hinauf) s.bottom = `${hoch - k.top + ABSTAND}px`;
      else s.top = `${k.bottom + ABSTAND}px`;
      if (k.left + b <= breit - rechts) s.left = `${Math.max(links, k.left)}px`;
      else s.right = `${Math.min(breit - links - b, Math.max(rechts, breit - k.right))}px`;
      ebene.classList.toggle('ob-hinauf', hinauf);
    }
    rolle.scrollTop = stand;
    zeigeMehr();
  }

  function bewege(von, nach, dauer, danach) {
    lauf?.cancel();
    lauf = null;
    if (RUHIG.matches || !dauer) return danach?.();
    const l = feld.animate([von, nach], { duration: dauer, easing: 'cubic-bezier(.2,.8,.25,1)', fill: 'both' });
    lauf = l;
    l.onfinish = () => {
      if (lauf !== l) return;
      danach?.();
      l.cancel();
      lauf = null;
    };
  }

  const verschoben = (y, sichtbar = 1) => ({ transform: `translateY(${y})`, opacity: sichtbar });

  // ---- Öffnen und Schließen ----

  function oeffne(wohin = 'aktiv') {
    if (offen || entfernt) return;
    const wechsel = !!offenes;
    offenes?.schliesse({ fokus: false, sofort: true });
    offen = true;
    offenes = m;
    suche = '';
    ebene.hidden = false;
    ebene.inert = false;
    rolle.scrollTop = 0;
    knopf.setAttribute('aria-expanded', 'true');
    try {
      fuelle();
    } catch (fehler) {
      schliesse({ sofort: true });
      throw fehler;
    }
    lege();
    // Die getroffene Wahl, nicht ein eingeschalteter Schalter: Dorthin rollt die Liste beim Öffnen.
    const aktiv = knoten.find((k) => eintraege.get(k)?.aktiv && !eintraege.get(k).bleibtOffen);
    if (!frei && aktiv) rolle.scrollTop = aktiv.offsetTop - (rolle.clientHeight - aktiv.offsetHeight) / 2;
    zeigeMehr();
    const ziel = frei ? feld : wohin === 'letzter' ? knoten.at(-1) : (aktiv ?? knoten[0] ?? feld);
    ziel.focus({ preventScroll: wohin !== 'letzter' });
    if (BLATT.matches)
      bewege(wechsel ? verschoben('20px', 0.6) : verschoben('100%'), verschoben('0'), wechsel ? 160 : 260);
    else bewege(verschoben(ebene.classList.contains('ob-hinauf') ? '6px' : '-6px', 0), verschoben('0'), 130);
  }

  function schliesse({ fokus = true, sofort = false } = {}) {
    if (!offen) return;
    offen = false;
    if (offenes === m) offenes = null;
    knopf.setAttribute('aria-expanded', 'false');
    const f = document.activeElement;
    if (fokus && (!f || f === document.body || feld.contains(f))) knopf.focus({ preventScroll: true });
    ebene.inert = true; // während der Bewegung nicht mehr bedienbar
    const ende = () => {
      ebene.hidden = true;
      feld.style.transform = '';
    };
    const jetzt = getComputedStyle(feld).transform; // halb heruntergezogen oder noch im Aufgehen
    if (BLATT.matches) bewege({ transform: jetzt }, { transform: 'translateY(100%)' }, sofort ? 0 : 200, ende);
    else bewege(verschoben('0'), verschoben('0', 0), sofort ? 0 : 90, ende);
  }

  function waehle(k) {
    const e = eintraege.get(k);
    if (!e || e.gesperrt || e.nurText) return;
    if (!e.bleibtOffen) schliesse(); // zuerst, damit wahl() selbst ein Menü öffnen oder den Fokus setzen kann
    e.wahl?.();
    if (e.bleibtOffen) m.aktualisiere();
  }

  // ---- Bedienung ----

  function knopfKlick() {
    if (offen) schliesse();
    else oeffne();
  }

  function knopfTaste(e) {
    if ((e.key !== 'ArrowDown' && e.key !== 'ArrowUp') || e.altKey || e.ctrlKey || e.metaKey) return;
    halte(e);
    oeffne(e.key === 'ArrowUp' ? 'letzter' : 'aktiv');
  }

  function taste(e) {
    e.stopPropagation(); // Tasten im Menü steuern nicht zugleich die 3D-Fläche
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    if (e.key === 'Tab') return tab(e);
    if (frei) return;
    const i = knoten.indexOf(document.activeElement);
    const n = knoten.length;
    let ziel;
    if (e.key === 'ArrowDown') ziel = knoten[(i + 1) % n];
    else if (e.key === 'ArrowUp') ziel = knoten[i < 0 ? n - 1 : (i + n - 1) % n];
    else if (e.key === 'Home') ziel = knoten[0];
    else if (e.key === 'End') ziel = knoten.at(-1);
    else if (e.key.length === 1 && (e.key !== ' ' || (suche && e.timeStamp - suchzeit < 700))) ziel = finde(e, i);
    else return; // Enter und Leertaste löst die Schaltfläche selbst aus
    e.preventDefault();
    ziel?.focus();
  }

  // Anfangsbuchstaben springen zum Eintrag; derselbe Buchstabe mehrmals geht die Treffer durch.
  function finde(e, i) {
    const z = e.key.toLocaleLowerCase('de');
    suche = e.timeStamp - suchzeit < 700 && suche !== z ? suche + z : z;
    suchzeit = e.timeStamp;
    const ab = suche.length > 1 ? i : i + 1;
    return [...knoten.slice(Math.max(0, ab)), ...knoten.slice(0, Math.max(0, ab))].find((k) =>
      k.firstChild.textContent.toLocaleLowerCase('de').startsWith(suche),
    );
  }

  // Das Feld steht am Ende des Dokuments. Wer es mit Tab verlässt, soll beim Knopf weitergehen, nicht dort.
  function tab(e) {
    if (frei) {
      const ziele = [...rolle.querySelectorAll(FOKUSSIERBAR)].filter(
        (z) => z.tabIndex >= 0 && z.getClientRects().length,
      );
      const f = document.activeElement;
      const drin = e.shiftKey ? f !== feld && f !== ziele[0] : ziele.length > 0 && f !== ziele.at(-1);
      if (drin) return;
    }
    if (e.shiftKey) e.preventDefault(); // zurück heißt hier: auf den Knopf
    schliesse();
  }

  // ---- Wischen: nach unten ziehen schließt das Blatt, sonst rollt die Liste ----

  const zug = { an: false, x: 0, y: 0, letztes: 0, weg: 0, zeit: 0, tempo: 0, art: '' };

  function zugBeginn(e) {
    zug.an = e.touches.length === 1 && !e.target.closest('input, select, textarea');
    if (!zug.an) return zugEnde();
    const { clientX, clientY } = e.touches[0];
    Object.assign(zug, { x: clientX, y: clientY, letztes: clientY, weg: 0, zeit: e.timeStamp, tempo: 0, art: '' });
  }

  function zugWeiter(e) {
    if (!zug.an) return;
    const { clientX, clientY } = e.touches[0];
    const dy = clientY - zug.y;
    if (!zug.art) {
      if (Math.hypot(clientX - zug.x, dy) < 6) return;
      if (Math.abs(clientX - zug.x) > Math.abs(dy)) zug.art = 'quer';
      else if (rollbar(e.target, -dy)) zug.art = 'rollt';
      else zug.art = dy > 0 && BLATT.matches ? 'zieht' : 'fest';
      if (zug.art === 'zieht') {
        lauf?.cancel();
        lauf = null;
      }
    }
    if (zug.art === 'rollt' || !e.cancelable) return;
    e.preventDefault(); // sonst rollt die Seite dahinter
    if (zug.art !== 'zieht') return;
    const dauer = e.timeStamp - zug.zeit;
    if (dauer > 0) zug.tempo = 0.6 * ((clientY - zug.letztes) / dauer) + 0.4 * zug.tempo;
    zug.letztes = clientY;
    zug.zeit = e.timeStamp;
    zug.weg = Math.max(0, dy);
    feld.style.transform = `translateY(${zug.weg}px)`;
  }

  function zugEnde(e) {
    if (zug.art !== 'zieht') return;
    zug.art = '';
    const ruht = !e || e.timeStamp - zug.zeit > 120; // Finger blieb vor dem Loslassen stehen
    const weit = zug.weg > feld.offsetHeight * 0.35;
    const flott = !ruht && zug.tempo > 0.45 && zug.weg > 20;
    if (offen && e?.type === 'touchend' && (weit || flott)) return schliesse();
    const y = feld.style.transform;
    feld.style.transform = '';
    if (offen) bewege({ transform: y }, { transform: 'translateY(0)' }, 180);
  }

  const rad = (e) => {
    if (!e.ctrlKey && !rollbar(e.target, e.deltaY)) e.preventDefault();
    e.stopPropagation();
  };

  function rollbar(von, dy) {
    for (let el = von; el && el !== ebene; el = el.parentElement) {
      if (el.scrollHeight <= el.clientHeight + 1 || !/auto|scroll/.test(getComputedStyle(el).overflowY)) continue;
      if (dy < 0 ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight - 1) return true;
    }
    return false;
  }

  knopf.addEventListener('click', knopfKlick);
  knopf.addEventListener('keydown', knopfTaste);
  griff.addEventListener('click', () => schliesse());
  rolle.addEventListener('scroll', zeigeMehr, { passive: true });
  rolle.addEventListener('click', (e) => {
    const k = !frei && e.target.closest('.ob-eintrag');
    if (k) waehle(k);
  });
  feld.addEventListener('keydown', taste);
  feld.addEventListener('wheel', rad, { passive: false });
  feld.addEventListener('touchstart', zugBeginn, { passive: true });
  feld.addEventListener('touchmove', zugWeiter, { passive: false });
  feld.addEventListener('touchend', zugEnde);
  feld.addEventListener('touchcancel', zugEnde);

  const m = {
    oeffne: () => oeffne(),
    schliesse,
    aktualisiere() {
      if (!offen) return;
      if (frei) {
        schreibeTitel();
        nachfuehren?.();
        zeigeMehr();
      } else fuelle();
    },
    get offen() {
      return offen;
    },
    entferne() {
      if (entfernt) return;
      schliesse({ sofort: true });
      entfernt = true;
      lauf?.cancel();
      alle.delete(m);
      knopf.removeEventListener('click', knopfKlick);
      knopf.removeEventListener('keydown', knopfTaste);
      for (const a of ['aria-expanded', 'aria-controls', 'aria-haspopup']) knopf.removeAttribute(a);
      ebene.remove();
    },
  };
  Object.defineProperty(m, 'teile', { value: { knopf, feld, lege } }); // nur für dieses Modul
  alle.add(m);
  return m;
}

const FOKUSSIERBAR =
  'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea, [tabindex]';

function neu(art, klasse, text = '') {
  const el = document.createElement(art);
  el.className = klasse;
  el.textContent = text;
  return el;
}

function neuerAbschnitt() {
  const a = neu('div', 'ob-menue-abschnitt');
  const name = neu('div', 'ob-menue-gruppe');
  name.setAttribute('aria-hidden', 'true'); // steht als Name am Abschnitt
  a.append(name);
  return a;
}

function neuerEintrag() {
  const k = neu('button', 'ob-eintrag');
  k.type = 'button';
  k.tabIndex = -1;
  k.append(neu('span', 'ob-eintrag-text'), neu('span', 'ob-eintrag-zusatz'), neu('span', 'ob-eintrag-unterzeile'));
  return k;
}

function schreibeEintrag(k, { text, zusatz, unterzeile, aktiv, bleibtOffen, gesperrt, nurText, handlung }) {
  [text, zusatz, unterzeile].forEach((t, i) => schreibe(k.children[i], String(t ?? '')));
  const waehlbar = aktiv !== undefined && aktiv !== null;
  setze(k, 'role', !waehlbar ? 'menuitem' : bleibtOffen ? 'menuitemcheckbox' : 'menuitemradio');
  setze(k, 'aria-checked', waehlbar ? String(!!aktiv) : null);
  setze(k, 'aria-disabled', gesperrt || nurText ? 'true' : null);
  k.classList.toggle('ob-nurtext', !!nurText); // steht nur da, zum Lesen
  k.classList.toggle('ob-handlung', !!handlung);
}

function schreibe(el, text) {
  if (el.textContent !== text) el.textContent = text;
}

function setze(el, name, wert) {
  if (el.getAttribute(name) === wert) return;
  if (wert === null) el.removeAttribute(name);
  else el.setAttribute(name, wert);
}

// Bringt die Kinder in die gewünschte Folge und fasst nur an, was falsch steht (Umhängen kostet den Fokus).
function ordne(eltern, kinder) {
  const bleibt = new Set(kinder);
  for (const k of [...eltern.children]) if (!bleibt.has(k)) k.remove();
  let stelle = eltern.firstChild;
  for (const k of kinder) {
    if (k === stelle) stelle = stelle.nextSibling;
    else eltern.insertBefore(k, stelle);
  }
}

function halte(e) {
  e.preventDefault();
  e.stopPropagation();
}

// Wie viel vom unteren Bildrand die Fußleiste einnimmt.
function verdeckt(leiste) {
  const r = leiste.getBoundingClientRect();
  return r.height && r.bottom >= innerHeight - 2 ? Math.max(0, innerHeight - r.top) : 0;
}

// ---- Tippen daneben ----
// Kein Schirm über der Seite: Er läge auch über der Leiste, und ein zweiter Menüknopf bräuchte zwei Tipper. Stattdessen
// wird die ganze Geste abgefangen, bevor sie die 3D-Fläche erreicht – auch das Ziehen und der Klick am Ende.
const gefangen = new Set(); // Zeiger, deren Geste das Menü geschlossen hat
let klickFangen = false;
let gefangenUm = -1e9;
let durchgelassen = false; // Druck auf einen anderen Knopf bei offenem Menü

const istMenueknopf = (ziel) => [...alle].some((m) => m.teile.knopf.contains(ziel));
const abseits = (ziel) => !!offenes && !offenes.teile.feld.contains(ziel) && !istMenueknopf(ziel);

function druck(e) {
  klickFangen = false;
  durchgelassen = false;
  if (gefangen.has(e.pointerId)) gefangen.delete(e.pointerId);
  if (!gefangen.size) {
    if (!abseits(e.target)) return;
    if (e.target.closest?.('.ob-knopf')) {
      durchgelassen = true;
      return;
    }
  }
  gefangen.add(e.pointerId);
  halte(e);
  offenes?.schliesse();
}

function geste(e) {
  if (!gefangen.has(e.pointerId)) return;
  halte(e);
  if (e.type === 'pointermove') return;
  gefangen.delete(e.pointerId);
  klickFangen = e.type === 'pointerup';
  gefangenUm = e.timeStamp;
}

function nachklang(e) {
  // Maus- und Berührungsereignisse zur gefangenen Geste
  if (gefangen.size || (klickFangen && e.timeStamp - gefangenUm < 700)) e.stopPropagation();
}

function klick(e) {
  if (!e.isTrusted) return;
  if (klickFangen) {
    klickFangen = false;
    if (e.timeStamp - gefangenUm < 700) return halte(e);
  }
  // detail 0: Tastatur oder Vorlesehilfe hat etwas außerhalb gezielt ausgelöst
  if ((durchgelassen || e.detail === 0) && abseits(e.target)) offenes.schliesse({ fokus: false });
  durchgelassen = false;
}

addEventListener('pointerdown', druck, true);
for (const art of ['pointermove', 'pointerup', 'pointercancel']) addEventListener(art, geste, true);
for (const art of ['mousedown', 'mouseup', 'touchstart', 'touchmove', 'touchend'])
  addEventListener(art, nachklang, { capture: true, passive: true });
addEventListener('click', klick, true);
addEventListener(
  'dblclick',
  (e) => {
    if (e.timeStamp - gefangenUm < 700) halte(e);
  },
  true,
);
addEventListener(
  'keydown',
  (e) => {
    if (e.key !== 'Escape' || !offenes || e.isComposing) return;
    halte(e);
    offenes.schliesse();
  },
  true,
);

const nachlegen = () => offenes?.teile.lege();
addEventListener('resize', nachlegen);
BLATT.addEventListener('change', nachlegen);
addEventListener(
  'scroll',
  (e) => {
    if (offenes && !BLATT.matches && e.target.contains?.(offenes.teile.knopf)) nachlegen();
  },
  { capture: true, passive: true },
);
addEventListener('oberflaeche', schliesseAlle); // Wechsel der Ansicht, siehe rahmen.js
