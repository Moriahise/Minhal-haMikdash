// Einen Dienst mittun (daten/mitdienen.js), etwa das Tamid am Morgen: Man steht am Platz des Kohen, der den Schritt an diesem Tag tut, und geht mit ihm. Kommt
// es auf ihn an, bleibt die Uhr stehen, bis man selbst handelt; dann läuft alles in wirklicher Zeit weiter. Zwischen den
// Schritten vergeht die Zeit im Dunkeln. Die Zeile oben öffnet die Liste aller Schritte.
// Was die Schritte sagen: daten/; wann es weitergeht: kern/rollen/tamid.js; was die Hände tun: mikdash/haende.js.
import { AUGE } from '../../mikdash/szene.js';
import { zeichneHaende } from '../../mikdash/haende.js';
import { merkeKlang } from './torklang.js';
import { ECHTZEIT, sim } from '../../simulation/engine.js';
import { neu, schreibe, setze, zeichen } from '../betrachten/hilfen.js';
import { erzeugeAufgabe } from './aufgabe.js';
import { kennung } from '../../kern/rollen/tamid.js';
import { kapitelAm, schlussAm } from '../../daten/mitdienen.js';

/** Der gemerkte Stand: { nr, getan: [Kennungen], selbst } oder null */
export function gemerkterDienst({ speicher }) {
  try {
    const w = JSON.parse(localStorage.getItem(speicher));
    return Array.isArray(w?.getan) && Number.isInteger(w.nr) ? w : null;
  } catch {
    return null;
  }
}
function merke(speicher, w) {
  try {
    localStorage.setItem(speicher, JSON.stringify(w));
  } catch {
    // ohne Speicher gilt es nur für diese Sitzung
  }
}
/** Zeit zum Lesen, wenn es von selbst weitergeht */
const lesezeit = (s) => 3 + (s.text.length + s.spruch.length * 0.5 + (s.de?.length ?? 0)) * 0.06;
const KAPITELBLENDE = 1.6; // Sekunden, bis es zwischen zwei Kapiteln eines ganzen Tages dunkel ist
const VERSTELLT = 20; // Sekunden: Weicht die Uhr so weit ab, hat jemand sie gestellt.
const mitQuelle = (s) => (s.annahme ? `${s.quelle} · Annahme: ${s.annahme}` : s.quelle);

/**
 * @param o.dienst Eintrag aus daten/mitdienen.js
 * @param o.kern Ergebnis von erzeugeTamid(); seine Meldungen gehen an ereignis()
 * @param o.gang () => Gang aus gehen.js
 * @param o.stelle (Sekunde des Tages) => void: stellt die Uhr und die Tore
 * @param o.ton Geräusche; o.selbst handelt von selbst weiter
 * @param o.jetzt () => Sekunden der Darstellung
 */
export function erzeugeTamidspiel({ eltern, dienst, kern, gang, stelle, ton, selbst = false, jetzt, beende }) {
  const { schritte, z } = kern,
    KAPITEL = kapitelAm(dienst, sim.iso),
    SCHLUSS = schlussAm(dienst, sim.iso);
  const titel = neu('b', 'er-fp-titel'),
    zaehler = neu('span', 'er-fp-zahl'),
    kopf = neu('button', 'er-fp-kopf', titel, zaehler),
    balken = neu('i', 'er-fp-balken');
  kopf.append(balken);
  kopf.setAttribute('aria-haspopup', 'dialog');
  kopf.onclick = () => oeffne();
  const aufgabe = erzeugeAufgabe({ eltern, tue, kopf });
  let uhr = 0, // Sekunde des Tages, auf der die Uhr zuletzt stand
    wirklich = Date.now(),
    letzter = null, // wo der Dienende zuletzt zu sehen war
    ab = jetzt(), // seit wann die Phase gilt
    dunkel = false,
    hebt = 0, // auf dem Handy: so viel tiefer geht der Blick, damit das Ziel über dem Kasten steht
    nahe = 0, // wie weit man an das herangetreten ist, was man tut
    verstellt = false,
    mitLaut = true; // das Geräusch des Schritts steht noch aus

  const iso = sim.iso,
    s = () => schritte[z.nr];
  const speichere = () => merke(dienst.speicher, { nr: z.nr, getan: Object.keys(z.getan), selbst });

  /** Zu einem Schritt, ohne Übergang */
  function beginne(n) {
    uhr = kern.betrete(n);
    Object.assign(AUGE, { id: s().wer, stand: null, steht: false, versatz: 0 });
    letzter = null;
    mitLaut = true;
    if (s().klang) ton?.halteBereit(s().klang);
    nahe = 0;
    stelle(uhr);
    [uhr, wirklich] = [sim.h * 3600, Date.now()];
    ab = jetzt();
    speichere();
  }
  function ereignis({ art }) {
    ab = jetzt();
    if (art === 'tut') mitLaut = true;
    if (art === 'getan') speichere();
    if (art === 'sprung') {
      dunkel = true;
      // An einem ganzen Tag liegen zwischen zwei Kapiteln oft Stunden: Im Dunkeln steht, wohin und in welche Stunde es geht.
      const neues = dienst.ganzerTag && schritte[z.ziel].kapitel !== s().kapitel;
      if (neues) uebergang(z.ziel);
      aufgabe.blende(
        () => {
          dunkel = false;
          beginne(z.ziel);
          zeige();
        },
        neues ? KAPITELBLENDE : 0.5,
      );
    }
  }
  /** Name und Stunde des nächsten Kapitels über dem dunklen Bild */
  function uebergang(n) {
    const k = KAPITEL.find((q) => q.nr === schritte[n].kapitel),
      he = neu('span', 'er-kapitel-he', k.he);
    he.lang = 'he';
    he.dir = 'rtl';
    const el = neu('div', 'er-kapitel', he, neu('b', '', k.name), neu('span', '', `${stunde(n)} Uhr`));
    el.setAttribute('role', 'status');
    el.style.setProperty('--dauer', `${KAPITELBLENDE * 2.4}s`);
    eltern.append(el);
    setTimeout(() => el.remove(), KAPITELBLENDE * 2400);
  }
  /** Uhrzeit eines Schritts, »5:04« */
  function stunde(n) {
    const t = Math.max(0, kern.zeit(n).halt);
    return `${Math.floor(t / 3600)}:${String(Math.floor(t / 60) % 60).padStart(2, '0')}`;
  }
  function tue(was) {
    if (was === 'beenden') return beende();
    if (was === 'liste') return oeffne();
    const antwort = /^antwort-([01])$/.exec(was);
    if (was === 'zurueck')
      return aufgabe.blende(() => {
        kern.tue('zurueck');
        zeige();
      }, 0.3);
    if (antwort) kern.tue('tat', Number(antwort[1]), uhr);
    else kern.tue(was, undefined, uhr);
    zeige();
  }

  // ---- Die Liste ----

  const liste = neu('dialog', 'er-fp'),
    reihen = [];
  function baueListe() {
    const zu = neu('button', 'er-fp-zu', zeichen('kreuz')),
      he = neu('span', 'er-fp-he', dienst.he);
    zu.setAttribute('aria-label', 'Liste schließen');
    zu.onclick = () => liste.close();
    he.lang = 'he';
    he.dir = 'rtl';
    const vonSelbst = neu('input');
    vonSelbst.type = 'checkbox';
    vonSelbst.checked = selbst;
    vonSelbst.onchange = () => {
      selbst = vonSelbst.checked;
      ab = jetzt();
      speichere();
    };
    const inhalt = neu('div', 'er-fp-inhalt');
    inhalt.append(
      neu('p', 'er-fp-hinweis', dienst.hinweis), // prettier-ignore
      neu('label', 'er-fp-selbst', vonSelbst, neu('span', '', 'Von selbst handeln und weitergehen; nur an Fragen wartet es auf dich')), // prettier-ignore
    );
    for (const k of KAPITEL) {
      if (!schritte.some((q) => q.kapitel === k.nr)) continue; // heute ohne Schritt
      const h = neu('h3', '', `${dienst.id === 'tamid' ? 'Kapitel ' : ''}${k.nr} · ${k.name}`, ' '),
        hh = neu('span', 'er-fp-he', k.he),
        ol = neu('ol', '');
      hh.lang = 'he';
      hh.dir = 'rtl';
      h.append(hh);
      if (dienst.ganzerTag) {
        const n = schritte.findIndex((q, i) => q.kapitel === k.nr && kern.gibt(i));
        if (n >= 0) h.append(neu('span', 'er-fp-uhr', `${stunde(n)} Uhr`));
      }
      schritte.forEach((q, n) => {
        if (q.kapitel !== k.nr) return;
        const haken = neu('input'),
          hin = neu('button', 'er-fp-hin', neu('span', 'er-fp-nr', String(q.nr)), neu('span', 'er-fp-name', q.titel)),
          li = neu('li', '', haken, hin);
        haken.type = 'checkbox';
        haken.setAttribute('aria-label', `${q.titel} getan`);
        haken.onchange = () => {
          kern.tue('haken', n);
          speichere();
          zeige();
        };
        hin.onclick = () => {
          liste.close();
          kern.tue('zu', n, uhr);
          zeige();
        };
        ol.append(li);
        reihen[n] = { li, haken };
      });
      inhalt.append(h, ol);
    }
    const leeren = neu('button', 'er-fp-leeren', 'Alle Häkchen löschen');
    leeren.onclick = () => {
      schritte.forEach((q, n) => z.getan[kennung(q)] && kern.tue('haken', n));
      speichere();
      zeige();
    };
    inhalt.append(
      neu('p', 'er-fp-hinweis', dienst.grenzen), // prettier-ignore
      leeren,
    );
    liste.append(neu('header', '', neu('h2', '', dienst.titel), he, zu), inhalt);
    liste.setAttribute('aria-label', `Schritte: ${dienst.titel}`);
    liste.addEventListener('click', (e) => e.target === liste && liste.close());
    eltern.append(liste);
  }
  function malListe() {
    reihen.forEach(({ li, haken }, n) => {
      const an = !!z.getan[kennung(schritte[n])],
        hier = n === z.nr && z.phase !== 'ende';
      if (haken.checked !== an) haken.checked = an;
      li.classList.toggle('er-fp-hier', hier);
      setze(li, 'aria-current', hier ? 'step' : null);
    });
  }
  function oeffne() {
    malListe();
    liste.showModal();
    reihen[z.nr].li.scrollIntoView({ block: 'center' });
  }
  baueListe();
  eltern.classList.add('er-hand');

  // ---- Der Kasten ----

  function zeige() {
    const q = s(),
      getan = schritte.filter((p) => z.getan[kennung(p)]).length,
      frage = q.frage;
    schreibe(titel, z.phase === 'ende' ? dienst.schluss : q.titel);
    schreibe(zaehler, `${getan} von ${schritte.length}`);
    balken.style.transform = `scaleX(${(getan / schritte.length).toFixed(3)})`;
    setze(kopf, 'aria-label', `Liste öffnen. ${q.titel}, ${getan} von ${schritte.length} getan`);
    if (liste.open) malListe();
    const kasten = { lage: z.phase, he: '', de: '', quelle: mitQuelle(q), knopf: null };
    if (z.phase === 'ende')
      Object.assign(kasten, { text: SCHLUSS.text, he: SCHLUSS.he, de: SCHLUSS.de, quelle: SCHLUSS.quelle, knopf: 'beenden', aufschrift: 'Dienst beenden', zweiter: 'liste', zweiteAufschrift: 'Liste ansehen', zweiterLeise: true }); // prettier-ignore
    else if (z.phase === 'kommt' || (z.phase === 'wartet' && !frage))
      Object.assign(kasten, { text: q.text, he: q.spruch, de: q.de, knopf: z.phase === 'wartet' ? 'tat' : null, aufschrift: q.tat }); // prettier-ignore
    else if (z.phase === 'wartet') {
      if (z.falsch) Object.assign(kasten, { lage: 'falsch', text: frage.falsch, quelle: frage.quelle, knopf: 'nochmal', aufschrift: 'Noch einmal' }); // prettier-ignore
      else Object.assign(kasten, { lage: 'frage', text: `${q.text} ${frage.text}`, knopf: 'antwort-0', aufschrift: frage.wahl[0], zweiter: 'antwort-1', zweiteAufschrift: frage.wahl[1] }); // prettier-ignore
    } else
      Object.assign(kasten, { lage: z.phase === 'sprung' ? 'danach' : z.phase, text: q.dabei, he: frage || q.de ? q.spruch : '', de: q.de, quelle: mitQuelle(q), knopf: 'weiter', aufschrift: 'Weiter', leise: true }); // prettier-ignore
    // Die Frage verrät sich nicht schon auf dem Weg.
    if (z.phase === 'kommt' && frage) kasten.he = '';
    if (z.phase === 'wartet' && z.frei)
      Object.assign(kasten, { lage: 'frei', text: 'Alle warten auf dich. Sieh dich um, solange du willst.', he: '', de: '', quelle: '', knopf: 'zurueck', aufschrift: 'An deinen Platz', zweiter: null }); // prettier-ignore
    const wartet = selbst && z.phase === 'wartet' && !frage && !z.frei,
      seit = jetzt() - ab;
    if (wartet) kasten.frist = Math.max(0, 1 - seit / lesezeit(q));
    aufgabe.zeige(kasten);
    if (wartet && !liste.open && !dunkel && seit > lesezeit(q)) tue('tat');
  }

  return {
    ereignis,
    beginne,
    zeige,
    z,
    get schritt() {
      return s();
    },
    /** Vor jedem Bild: Die Uhr folgt dem Schritt. Gibt es ein Fenster oder war die Seite verdeckt, vergeht keine Zeit. */
    vor() {
      const pause = (Date.now() - wirklich) / 1000;
      wirklich = Date.now();
      if (verstellt || (verstellt = sim.iso !== iso)) return;
      const steht = z.phase === 'wartet';
      let t = sim.h * 3600;
      if (Math.abs(t - uhr - (sim.running ? pause * (ECHTZEIT / sim.speed) : 0)) > VERSTELLT)
        return void (verstellt = true);
      if (sim.speed !== ECHTZEIT) sim.speed = ECHTZEIT;
      if (pause > 1.5 || dunkel || liste.open) t = uhr;
      t = z.phase === 'sprung' ? uhr : kern.takt(t);
      if (steht) AUGE.versatz += Math.min(pause, 0.25);
      AUGE.steht = z.phase === 'wartet' || z.phase === 'sprung';
      sim.h = t / 3600;
      uhr = t;
    },
    /** Hat jemand an der Uhr gestellt? */
    get verstellt() {
      return verstellt;
    },
    /** Für gehen.js: an wessen Platz man gerade steht */
    folgt() {
      const p = AUGE.stand;
      if (p && Math.abs(p.t - uhr) < 3) letzter = p;
      if (!letzter || (z.frei && z.phase === 'wartet')) return null;
      const q = s(),
        tut = z.phase === 'tut' || z.phase === 'danach',
        dort = tut || z.phase === 'wartet' || kern.zeit(z.nr).halt - uhr < 2.2,
        steht = z.phase === 'wartet' || z.phase === 'sprung';
      // Manches geschieht nur eine Armlänge weit: Dort tritt man selbst näher heran als der Dienende im Tagesablauf.
      let [x, y] = [letzter.x, letzter.y];
      const eng = eltern.clientWidth < 900 || eltern.clientHeight < 501;
      hebt += ((eng && dort && !letzter.geht ? 0.24 : 0) - hebt) * 0.06;
      const soll = (q.nah || q.platz) && !letzter.geht && z.phase !== 'kommt' ? 1 : 0;
      nahe += (soll - nahe) * 0.06;
      if (q.nah && nahe > 0.001) {
        const weit = Math.hypot(q.schau[0] - x, q.schau[1] - y),
          k = (nahe * Math.max(0, weit - q.nah)) / weit;
        [x, y] = [x + (q.schau[0] - x) * k, y + (q.schau[1] - y) * k];
      }
      if (q.platz) [x, y] = [x + (q.platz[0] - x) * nahe, y + (q.platz[1] - y) * nahe];
      return {
        x,
        y,
        z: letzter.z,
        d: letzter.d,
        prop: letzter.prop,
        geht: letzter.geht && !steht,
        ruht: z.phase === 'wartet',
        handelt: `${z.nr} ${z.phase}`,
        haltung:
          tut && !letzter.geht
            ? ({ kijor: 'waschen', teni: 'buecken', 'wasser-schoepfen': 'schoepfen' }[q.id] ?? letzter.s.clip)
            : null,
        // »dann«: Mitten in der Handlung wendet man sich, etwa zum Feuer, und sieht dem Wurf nach.
        schau: tut && q.dann && uhr - z.ab > q.dann.ab ? q.dann.schau : dort && z.phase !== 'danach' ? (q.blick ?? q.schau) : null, // prettier-ignore
        blickt: q.blickt && tut, // auch im Gehen
        neige: dort && z.phase !== 'danach' ? q.neige : undefined,
        hebt,
      };
    },
    /** Darf man von hier losgehen? Vom Dach und vom Marmortisch nicht. */
    los(p) {
      const g = gang()?.kern.gelaende;
      if (!g || dunkel || Math.abs(g.boden(p.x, p.y) - p.z) > 0.7) return false;
      return kern.tue('los');
    },
    zeichne(netz, kamera) {
      if (!letzter || !kamera || z.frei || z.phase === 'ende') return;
      const tut = z.phase === 'tut' || z.phase === 'danach',
        seit = tut ? uhr - z.ab : -1;
      if (tut && mitLaut && s().klang && seit > (s().klangNach ?? 0)) {
        mitLaut = false;
        const [x, h, y] = kamera.auge;
        merkeKlang(s().klang);
        ton?.einmal(s().klang, { x: x + Math.sin(kamera.d) * 2, y: y + Math.cos(kamera.d) * 2, z: h });
      }
      zeichneHaende(netz, { kamera: { ...kamera, neige: kamera.neige + hebt }, schritt: s(), stand: AUGE.steht ? { ...letzter, geht: false } : letzter, tut, s: seit, zeit: jetzt() }); // prettier-ignore
    },
    entferne() {
      Object.assign(AUGE, { id: null, stand: null, steht: false, versatz: 0 });
      if (liste.open) liste.close();
      liste.remove();
      eltern.classList.remove('er-hand');
      aufgabe.entferne();
    },
  };
}
