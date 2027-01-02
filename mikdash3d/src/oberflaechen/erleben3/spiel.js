// Eine Rolle im dritten Tempel: Schritt für Schritt mit eigener Hand, im selben Kasten und mit derselben Liste zum Abhaken wie im
// Zweiten Tempel (../erleben/tamid.js). Was geschieht, zeichnet die Szene des künftigen Hauses; die Karten lädt dienste.js.
import { neu, schreibe, setze, zeichen } from '../betrachten/hilfen.js';
import { erzeugeAufgabe } from '../erleben/aufgabe.js';
import { vergleichstafel } from '../erleben/fahrplanmenue.js';
import { STUFE } from '../../kuenftig/karten.js';
import { welt, zug } from '../../kuenftig/rutekarten.js';
import { zerlege } from '../erklaerung.js';

export function gemerkt(speicher) {
  try {
    const w = JSON.parse(localStorage.getItem(speicher));
    return Array.isArray(w?.getan) && Number.isInteger(w.nr) ? w : null;
  } catch {
    return null;
  }
}
const lesezeit = (text) => 3 + (text?.length ?? 0) * 0.055;
const KAPITELBLENDE = 1.6,
  TEWILA = 1.4; // so lange bleibt es beim Untertauchen dunkel: Man hört nur das Wasser
const uhrzeit = (t) => `${Math.floor(t / 3600)}:${String(Math.floor(t / 60) % 60).padStart(2, '0')}`;

/**
 * @param o.dienst Eintrag aus dienste.js; o.folge = { kapitel, schritte, schluss } für diesen Tag
 * @param o.stelle (Sekunde des Tages | null, abends) => void: stellt Uhr und Licht
 * @param o.klinge (karte) => void: was bei der Handlung zu hören ist
 * @param o.ort (hier) => void: zeigt, warum der Schritt an diesem Ort geschieht
 * @param o.beende () => void
 * @param o.plan nur beim Fahrplan mit dem eigenen Opfer: { wahl, alle: auch die Punkte, die entfallen, anderesTier(stand), naechstesTier }.
 *   Dort hakt man selbst ab: Was andere tun, beginnt, sobald man da ist; »Erledigt, weiter« führt zum nächsten offenen Punkt.
 */
export function erzeugeSpiel({
  eltern,
  szene,
  dienst,
  folge,
  ab = 0,
  getan = [],
  selbst = false,
  ruhig,
  stelle,
  klinge,
  ort,
  beende,
  plan = null,
}) {
  const { schritte, kapitel, schluss } = folge,
    fertig = new Set(getan),
    kennung = (n) => (plan ? schritte[n].karte.schritt : `${n}/${schritte[n].karte.id}`);
  let nr = -1,
    frei = false, // man hat sich von seinem Platz entfernt
    gefragt = false, // die Frage dieses Schritts ist beantwortet
    falsch = false,
    gemessen = 0,
    gehandelt = false,
    ende = false,
    dunkel = false,
    laedt = false,
    fehler = false,
    seit = 0, // wann die Phase begann
    phase = '',
    weg = false;

  const titel = neu('b', 'er-fp-titel'),
    zaehler = neu('span', 'er-fp-zahl'),
    balken = neu('i', 'er-fp-balken'),
    kopf = neu('button', 'er-fp-kopf', titel, zaehler, balken);
  kopf.setAttribute('aria-haspopup', 'dialog');
  kopf.onclick = () => oeffne();
  const aufgabe = erzeugeAufgabe({ eltern, tue, kopf });
  eltern.classList.add('er-hand');

  const k = () => schritte[nr]?.karte,
    D = () => szene.dienst?.dienst,
    rute = () => !!k()?.schau;
  function welche() {
    if (ende) return 'ende';
    if (laedt) return 'laedt';
    if (frei) return 'frei';
    if (szene.rute().geht) return 'kommt';
    if (rute()) return gemessen < k().masse.length ? 'da' : 'getan';
    return D()?.z.phase ?? 'da';
  }
  const speichere = () => {
    try {
      localStorage.setItem(
        dienst.speicher,
        JSON.stringify({ ...plan?.wahl, nr: Math.max(0, nr), getan: [...fertig], selbst }),
      );
    } catch {
      // ohne Speicher gilt es nur für diese Sitzung
    }
  };

  /** Zum Schritt n, ohne Übergang; geht = vom letzten Schritt aus hingehen */
  async function beginne(n, geht = false) {
    const alt = nr >= 0 ? k() : null;
    nr = n;
    const b = k();
    [frei, falsch, gemessen, gehandelt, ende, fehler, phase] = [false, false, 0, false, false, false, ''];
    gefragt = !b.frage;
    if (!b.schau) {
      const { art } = b.dienst;
      if (szene.dienst?.art !== (art ?? 'tamid')) {
        laedt = true;
        zeige();
        try {
          await szene.ladeDienst(art ?? 'tamid');
        } catch (e) {
          console.error('Dienst laden', e);
          fehler = true;
        }
        laedt = false;
        if (weg || nr !== n) return;
        if (fehler) return zeige();
      }
      if (plan) szene.dienst.blende = (tu) => aufgabe.blende(tu, 0.3);
      stelle(schritte[n].stunde, !!b.abend, b.zeit);
      const { fuss, zug: pfad, nr: m } = b.dienst;
      szene.dienst.dienst.betrete(m);
      if (!geht || !szene.gleite(fuss, pfad)) szene.zeige({ fuss, dienst: true }, true);
    } else {
      stelle(null, false);
      const punkte = geht && alt?.schau && zug(alt, b);
      if (!punkte || !szene.gleite(b.schau, punkte)) szene.zeige({ fuss: b.schau }, true);
    }
    const hier = plan ? (b.hier !== alt?.hier && b.hier) : b.punkte.find((p) => ['vers', 'annahme', 'weise', 'haus2'].includes(p[0]) && /Jecheskel|Zurat|Annahme/.test(p[2] ?? '')); // prettier-ignore
    if (hier) ort(hier);
    seit = performance.now();
    speichere();
    zeige();
  }
  /** Beim Fahrplan der nächste offene Punkt, zuletzt auch einer, den man ausgelassen hat */
  const offen = (ab) => schritte.findIndex((_, n) => n >= ab && !fertig.has(kennung(n)) && n !== nr),
    naechster = () => {
      if (!plan) return nr + 1 < schritte.length ? nr + 1 : null;
      const n = offen(nr + 1);
      return n >= 0 ? n : offen(0) >= 0 ? offen(0) : null;
    };
  /** Weiter: nebenan geht man zu Fuß, sonst vergeht die Zeit im Dunkeln */
  function weiter(n = naechster()) {
    if (dunkel || laedt) return;
    if (n == null) {
      if (k().weiterheisst) hake();
      ende = true;
      return zeige();
    }
    const a = k(),
      b = schritte[n].karte,
      dran = n === nr + 1 && !!a.weiterheisst;
    if (dran) {
      // In den Mikwen ist das Weitergehen selbst die Handlung: das Tuch zuziehen, sich abwenden
      hake();
      klinge(a);
      if (a.dunkel) {
        dunkel = true;
        return aufgabe.blende(() => {
          dunkel = false;
          beginne(n);
        }, TEWILA);
      }
    }
    const nebenan =
      n === nr + 1 &&
      !frei &&
      !ruhig &&
      (b.schau
        ? !!a.schau
        : !a.schau && a.dienst.art === b.dienst.art && b.dienst.nr === a.dienst.nr + 1 && !b.dienst.sprung);
    if (nebenan) return void beginne(n, true);
    const neues = (dienst.ganzerTag || dienst.rundgang || plan) && schritte[n].kapitel !== schritte[nr].kapitel;
    if (neues) uebergang(n);
    dunkel = true;
    aufgabe.blende(
      () => {
        dunkel = false;
        beginne(n);
      },
      neues && !ruhig ? KAPITELBLENDE : 0.45,
    );
  }
  function uebergang(n) {
    const t = kapitel.find((q) => q.nr === schritte[n].kapitel);
    if (!t) return;
    const he = neu('span', 'er-kapitel-he', t.he ?? '');
    he.lang = 'he';
    he.dir = 'rtl';
    const el = neu('div', 'er-kapitel', he, neu('b', '', t.name), ...(schritte[n].stunde == null ? [] : [neu('span', '', `${uhrzeit(schritte[n].stunde)} Uhr`)])); // prettier-ignore
    el.setAttribute('role', 'status');
    el.style.setProperty('--dauer', `${KAPITELBLENDE * 2.4}s`);
    eltern.append(el);
    setTimeout(() => el.remove(), KAPITELBLENDE * 2400);
  }

  function tue(was) {
    if (was === 'beenden') return beende();
    if (was === 'liste') return oeffne();
    if (was === 'nochmal') falsch = false;
    else if (was === 'laden') return void beginne(nr);
    else if (was === 'vonvorn') return weiter(0);
    else if (was === 'weiter') return weiter();
    else if (was === 'erledigt') {
      hake();
      return weiter();
    } else if (was === 'voraus') szene.zeige({ fuss: k().dienst.fuss, dienst: true }, true);
    else if (was === 'zeigen') {
      szene.dienst.dienst.betrete(k().dienst.nr);
      szene.zeige({ fuss: k().dienst.fuss, dienst: true }, true);
      handle();
    } else if (was === 'tier') return plan.anderesTier({ bei: kennung(nr), getan: [...fertig], selbst });
    else if (was === 'zurueck') return aufgabe.blende(() => zurueckAnDenPlatz(), 0.3);
    else if (/^antwort-/.test(was)) {
      if (Number(was.slice(8)) === k().frage.richtig) {
        gefragt = true;
        handle();
      } else falsch = true;
    } else if (was === 'tat') handle();
    zeige();
  }
  function zurueckAnDenPlatz() {
    frei = false;
    const b = k();
    szene.zeige(b.schau ? { fuss: b.schau } : { fuss: b.dienst.fuss, dienst: true }, true);
    zeige();
  }
  function handle() {
    const b = k();
    seit = performance.now();
    if (b.dunkel && plan && !dunkel) {
      // Untertauchen: Es ist dunkel, man hört nur das Wasser
      dunkel = true;
      klinge(b);
      return aufgabe.blende(() => {
        dunkel = false;
        szene.dienst.tu();
        szene.regt();
        zeige();
      }, TEWILA);
    }
    if (b.schau) {
      const m = b.masse[gemessen++];
      if (szene.rute().geht) szene.zeige({ fuss: b.schau }, true);
      szene.messe(welt(m.von), welt(m.bis), m.text);
      if (gemessen >= b.masse.length) hake();
      return;
    }
    if (szene.rute().geht) szene.zeige({ fuss: b.dienst.fuss, dienst: true }, true);
    szene.dienst.tu();
    gehandelt = true;
    szene.regt();
    klinge(b);
  }
  function hake() {
    fertig.add(kennung(nr));
    speichere();
  }

  // ---- Die Liste ----
  const liste = neu('dialog', 'er-fp'),
    reihen = [],
    hierzu = neu('div', 'e3-hierzu');
  function baueListe() {
    const zu = neu('button', 'er-fp-zu', zeichen('kreuz')),
      he = neu('span', 'er-fp-he', dienst.he ?? ''),
      vonSelbst = neu('input'),
      inhalt = neu('div', 'er-fp-inhalt');
    zu.setAttribute('aria-label', 'Liste schließen');
    zu.onclick = () => liste.close();
    he.lang = 'he';
    he.dir = 'rtl';
    Object.assign(vonSelbst, { type: 'checkbox', checked: selbst });
    vonSelbst.onchange = () => {
      selbst = vonSelbst.checked;
      seit = performance.now();
      speichere();
    };
    inhalt.append(
      neu('p', 'er-fp-hinweis', dienst.hinweis ?? ''),
      neu('label', 'er-fp-selbst', vonSelbst, neu('span', '', plan ? 'Von selbst abhaken und weitergehen' : 'Von selbst handeln und weitergehen; nur an Fragen wartet es auf dich')), // prettier-ignore
      hierzu,
    );
    let ol = null,
      letztes = null,
      i = 0;
    const zeilen = plan ? plan.alle.map((p) => ({ ...p, n: p.gilt ? i++ : null })) : schritte.map((s, n) => ({ kapitel: s.kapitel, titel: s.karte.name, stunde: s.stunde, gilt: true, n })); // prettier-ignore
    zeilen.forEach((z, zeile) => {
      const { n } = z;
      if (z.kapitel !== letztes) {
        letztes = z.kapitel;
        const t = kapitel.find((q) => q.nr === z.kapitel);
        ol = neu('ol', '');
        if (t) {
          const h = neu('h3', '', t.name, ' '),
            hh = neu('span', 'er-fp-he', t.he ?? '');
          hh.lang = 'he';
          hh.dir = 'rtl';
          h.append(hh);
          if (z.stunde != null) h.append(neu('span', 'er-fp-uhr', `${uhrzeit(z.stunde)} Uhr`));
          inhalt.append(h);
        }
        inhalt.append(ol);
      }
      const haken = neu('input'),
        nummer = neu('span', 'er-fp-nr', String(zeile + 1)),
        name = neu('span', 'er-fp-name', z.titel);
      haken.type = 'checkbox';
      haken.setAttribute('aria-label', `${z.titel} getan`);
      if (!z.gilt) {
        haken.disabled = true;
        return ol.append(neu('li', 'er-fp-entfaellt', haken, neu('span', 'er-fp-hin', nummer, name, neu('small', '', `Entfällt: ${z.grund}`)))); // prettier-ignore
      }
      const hin = neu('button', 'er-fp-hin', nummer, name),
        li = neu('li', '', haken, hin);
      haken.onchange = () => {
        if (!fertig.delete(kennung(n))) fertig.add(kennung(n));
        speichere();
        zeige();
      };
      hin.onclick = () => {
        liste.close();
        weiter(n);
      };
      ol.append(li);
      reihen[n] = { li, haken };
    });
    const leeren = neu('button', 'er-fp-leeren', 'Alle Häkchen löschen');
    leeren.onclick = () => {
      fertig.clear();
      speichere();
      zeige();
    };
    inhalt.append(...(plan ? [vergleichstafel(plan.wahl.opfer)] : []), neu('p', 'er-fp-hinweis', dienst.grenzen ?? ''), leeren); // prettier-ignore
    liste.append(neu('header', '', neu('h2', '', dienst.titel ?? dienst.name), he, zu), inhalt);
    liste.setAttribute('aria-label', `Schritte: ${dienst.titel ?? dienst.name}`);
    liste.addEventListener('click', (e) => e.target === liste && liste.close());
    eltern.append(liste);
  }
  /** Quellen und Annahmen zum jetzigen Schritt, oben in der Liste */
  function malHierzu() {
    const ul = neu('ul', 'e3-punkte');
    for (const [art, text, quelle, netz] of k().punkte) {
      if (!text) continue;
      const li = neu('li', '', neu('b', '', STUFE[art]), ' ', neu('span', '', text));
      li.firstChild.dataset.stufe = art;
      if (quelle) {
        const q = neu('small', 'er-quelle');
        (netz ? [{ text: quelle, adresse: netz }] : zerlege(quelle)).forEach(({ text: t, adresse }, i) => {
          if (i) q.append(' · ');
          if (!adresse) return q.append(t);
          q.append(Object.assign(neu('a', '', t), { href: adresse, target: '_blank', rel: 'noopener' }));
        });
        li.append(q);
      }
      ul.append(li);
    }
    hierzu.replaceChildren(neu('h3', '', `Zu diesem Schritt: ${k().name}`), ul);
  }
  function malListe() {
    reihen.forEach(({ li, haken }, n) => {
      haken.checked = fertig.has(kennung(n));
      li.classList.toggle('er-fp-hier', n === nr && !ende);
      setze(li, 'aria-current', n === nr && !ende ? 'step' : null);
    });
  }
  function oeffne() {
    malHierzu();
    malListe();
    liste.showModal();
    liste.querySelector('.er-fp-inhalt').scrollTop = 0;
  }
  baueListe();

  // ---- Der Kasten ----
  function zeige() {
    if (weg || nr < 0) return;
    const b = k(),
      jetzt = welche(),
      getanZahl = schritte.filter((_, n) => fertig.has(kennung(n))).length;
    if (jetzt !== phase) {
      // Ohne Bewegung (prefers-reduced-motion) ist es getan, ehe man es geschehen sieht
      if (jetzt === 'getan' && gehandelt && !plan) hake();
      phase = jetzt;
      seit = performance.now();
    }
    // Was andere tun, beginnt, sobald man an seinem Platz ist
    if (plan && jetzt === 'da' && !b.tat && !dunkel) {
      handle();
      return zeige();
    }
    schreibe(titel, ende ? (dienst.titel ?? dienst.name) : b.name);
    schreibe(zaehler, `${getanZahl} von ${schritte.length}`);
    balken.style.transform = `scaleX(${(getanZahl / schritte.length).toFixed(3)})`;
    setze(kopf, 'aria-label', `Liste öffnen. ${b.name}, ${getanZahl} von ${schritte.length} getan`);
    if (liste.open) malListe();
    const quelle = b.quelle ?? b.punkte.find((p) => p[2])?.[2] ?? '',
      mitAnnahme = b.annahme ? `${quelle} · Annahme: ${b.annahme}` : quelle,
      spruch = b.spruch ?? b.he ?? '',
      o = { lage: jetzt, text: b.tipp ?? '', he: '', de: '', quelle: mitAnnahme, knopf: null };
    if (jetzt === 'ende')
      Object.assign(o, { text: schluss?.text ?? 'Der Dienst ist vollendet.', he: schluss?.he ?? '', de: schluss?.de ?? '', quelle: schluss?.quelle ?? '', knopf: 'beenden', aufschrift: 'Dienst beenden', zweiter: 'vonvorn', zweiteAufschrift: 'Von vorn', zweiterLeise: true }, plan && { aufschrift: 'Fahrplan beenden', zweiter: 'liste', zweiteAufschrift: 'Liste ansehen' }); // prettier-ignore
    else if (fehler)
      Object.assign(o, { lage: 'fehler', text: 'Dieser Schritt ließ sich nicht laden. Bitte die Verbindung prüfen.', quelle: '', knopf: 'laden', aufschrift: 'Noch einmal laden' }); // prettier-ignore
    else if (jetzt === 'laedt')
      Object.assign(o, { text: 'Einen Augenblick, die Menschen kommen an ihren Platz …', quelle: '' }); // prettier-ignore
    else if (jetzt === 'frei')
      Object.assign(o, { text: 'Alle warten auf dich. Sieh dich um, solange du willst.', quelle: '', knopf: 'zurueck', aufschrift: 'Zurück an deinen Platz' }); // prettier-ignore
    else if (jetzt === 'kommt')
      Object.assign(o, { he: b.frage ? '' : spruch }, plan && { knopf: 'voraus', aufschrift: 'Gleich dort sein', leise: true }); // prettier-ignore
    else if (plan) Object.assign(o, planlage(b, jetzt));
    else if (jetzt === 'da') {
      if (falsch) Object.assign(o, { lage: 'falsch', text: b.frage.falsch, quelle: b.frage.quelle, knopf: 'nochmal', aufschrift: 'Noch einmal' }); // prettier-ignore
      else if (!gefragt)
        Object.assign(o, { lage: 'frage', text: `${b.tipp ?? ''} ${b.frage.text}`, knopf: 'antwort-0', aufschrift: b.frage.wahl[0], zweiter: 'antwort-1', zweiteAufschrift: b.frage.wahl[1] }); // prettier-ignore
      else Object.assign(o, { he: spruch, de: b.de, knopf: 'tat', aufschrift: b.schau ? (gemessen ? 'Weiter messen' : 'Messen') : b.tat }); // prettier-ignore
      if (b.schau && gemessen) schreibeMass(o, b);
    } else {
      // Handlung und danach
      const text = jetzt === 'tut' ? (b.dabei ?? b.tipp) : (naechster() == null && b.schluss) || b.dabei || b.tipp;
      Object.assign(o, { lage: jetzt === 'tut' ? 'tut' : 'danach', text, he: b.frage || b.de || !b.dabei ? spruch : '', de: b.de, knopf: jetzt === 'tut' ? null : 'weiter', aufschrift: naechster() == null ? 'Abschließen' : 'Weiter', leise: !!b.tat }); // prettier-ignore
      if (b.weiterheisst) Object.assign(o, { aufschrift: b.weiterheisst, he: spruch, de: b.de }, b.beenden && { zweiter: 'beenden', zweiteAufschrift: 'Beenden', zweiterLeise: true }); // prettier-ignore
      if (b.schau && gemessen) schreibeMass(o, b);
    }
    // Von selbst: nach der Zeit zum Lesen; nach einer Handlung geht es auch sonst weiter, wie im Zweiten Tempel
    if (plan && jetzt === 'getan') return zeigePlan(o, b);
    const handelt = selbst && jetzt === 'da' && gefragt && !falsch,
      geht = jetzt === 'getan' && (selbst || (b.tat && !b.schau && !ruhig)),
      dauer = lesezeit(o.text) * (selbst || handelt ? 1 : 1.5),
      vergangen = (performance.now() - seit) / 1000,
      wartet = (handelt || geht) && !liste.open && !dunkel && !document.hidden && !document.querySelector('.ob-menue:not([hidden])'); // prettier-ignore
    if (handelt || geht) {
      if (!wartet) seit = performance.now();
      else o.frist = Math.max(0, 1 - vergangen / dauer);
    }
    aufgabe.zeige(o);
    if (wartet && vergangen > dauer) tue(handelt ? 'tat' : 'weiter');
  }
  /** Ein Punkt des Fahrplans: die eigene Handlung, sonst »Erledigt, weiter«; dazu ein anderes Tier oder die Szene noch einmal */
  function planlage(b, jetzt) {
    if (jetzt === 'da') return { lage: 'da', he: b.spruch ?? '', knopf: 'tat', aufschrift: b.tat };
    const zweiter = b.waehlt ? 'tier' : jetzt === 'getan' && b.dauer > 2 && !ruhig ? 'zeigen' : null;
    return { lage: jetzt === 'tut' ? 'tut' : 'danach', he: b.spruch ?? '', knopf: 'erledigt', aufschrift: 'Erledigt, weiter', leise: jetzt === 'tut', zweiter, zweiteAufschrift: zweiter === 'tier' ? `Lieber ${plan.naechstesTier}` : 'Noch einmal zeigen', zweiterLeise: true }; // prettier-ignore
  }
  /** Von selbst: nach der Zeit zum Lesen abhaken und weiter */
  function zeigePlan(o, b) {
    const dauer = Math.max(lesezeit(o.text) - b.dauer, 1.5),
      vergangen = (performance.now() - seit) / 1000,
      wartet = selbst && !liste.open && !dunkel && !document.hidden && !document.querySelector('.ob-menue:not([hidden])'); // prettier-ignore
    if (selbst && !wartet) seit = performance.now();
    if (wartet) o.frist = Math.max(0, 1 - vergangen / dauer);
    aufgabe.zeige(o);
    if (wartet && vergangen > dauer) tue('erledigt');
  }
  function schreibeMass(o, b) {
    const m = b.masse[gemessen - 1];
    Object.assign(o, { text: m.text[0].toUpperCase() + m.text.slice(1) + '.', quelle: m.quelle, he: '', de: '' });
  }

  return {
    dienst,
    start: () => beginne(Math.max(0, Math.min(schritte.length - 1, ab))),
    zeige,
    get nr() {
      return nr;
    },
    get phase() {
      return welche();
    },
    get schritt() {
      return schritte[nr];
    },
    /** Darf man von hier losgehen? Nicht mitten in einer Handlung und nicht vom Altar oder einer Leiter aus. */
    los() {
      if (frei || ende) return true;
      if (dunkel || laedt || !['da', 'getan', plan && 'tut'].includes(welche()) || !szene.los()) return false;
      frei = true;
      zeige();
      return true;
    },
    entferne() {
      weg = true;
      if (liste.open) liste.close();
      liste.remove();
      eltern.classList.remove('er-hand');
      aufgabe.entferne();
    },
  };
}
