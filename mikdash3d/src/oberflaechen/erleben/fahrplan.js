// Der Fahrplan des Pilgers zum Abhaken: Unten steht der Punkt, an dem man ist; ein Häkchen führt von selbst zum nächsten.
// Oben im Kasten öffnet die Zeile »Fahrplan« die ganze Liste: ankreuzen, zu einem Punkt gehen, vergleichen. Was die Punkte
// sagen: daten/fahrplan.js; wohin sie führen: kern/rollen/fahrplan.js; was man sieht: mikdash/opfergang.js.
import { OPFERART, TIERNAME, phasenFuer } from '../../daten/fahrplan.js';
import { ICH, istFern } from '../../kern/rollen/fahrplan.js';
import { regelZu } from '../../kern/zugang.js';
import { dauer, lesezeit } from '../../simulation/fahrplanzeit.js';
import { neu, schreibe, setze, zeichen } from '../betrachten/hilfen.js';
import { erzeugeAufgabe } from './aufgabe.js';
import { vergleichstafel } from './fahrplanmenue.js';

// ---- Speichern ----

const SPEICHER = 'minhal_3d_fahrplan';
function merke(w) {
  try {
    localStorage.setItem(SPEICHER, JSON.stringify(w));
  } catch {
    // ohne Speicher gilt es nur für diese Sitzung
  }
}

const KNOEPFE = {
  erledigt: 'Erledigt, weiter',
  folgen: 'Weitergehen',
  voraus: 'Gleich dort sein',
  nochmal: 'Noch einmal zeigen',
  beenden: 'Fahrplan beenden',
  liste: 'Liste ansehen',
};

/**
 * @param o.gang aus gehen.js mit den Regeln des Fahrplans im Kern
 * @param o.regeln Ergebnis von erzeugeFahrplan()
 * @param o.wahl { opfer, art, frau, selbst, tag: nur bei den Opfern der Pilger }
 * @param o.zeit (stand) => boolean: Zeit eines Punktes; ohne stand nur fragen, ob die Uhr gestellt werden muss
 * @param o.anderesTier (art, stand) => void: beginnt mit einem anderen Tier am selben Punkt
 * @param o.jetzt () => Sekunden der Darstellung
 */
export function erzeugeFahrplanspiel({ eltern, gang, regeln, wahl, uhr, anderesTier, beende, jetzt }) {
  const { punkte, plaetze } = regeln,
    gelten = punkte.filter((p) => p.gilt),
    opfer = OPFERART.get(wahl.opfer);
  const titel = neu('b', 'er-fp-titel'),
    zaehler = neu('span', 'er-fp-zahl'),
    kopf = neu('button', 'er-fp-kopf', titel, zaehler),
    balken = neu('i', 'er-fp-balken');
  kopf.append(balken);
  kopf.setAttribute('aria-haspopup', 'dialog');
  kopf.onclick = () => oeffne();
  const aufgabe = erzeugeAufgabe({ eltern, tue, kopf });
  let ab = jetzt(), // wann man ankam
    sprung = 0, // läuft gerade eine Uhr für den Sprung zu einem fernen Punkt
    zuBlenden = false,
    gehtWeiter = false, // das Häkchen von selbst ist gesetzt, der Kern hat es noch nicht verarbeitet
    selbst = !!wahl.selbst;

  const z = () => gang.zustand.fahrplan;
  const sekunden = () => (z()?.phase === 'da' ? jetzt() - ab : -1);
  const speichere = () => {
    const f = z();
    merke({ opfer: wahl.opfer, art: wahl.art, frau: wahl.frau, tag: wahl.tag, nr: f?.nr ?? 0, getan: Object.keys(f?.getan ?? {}), selbst }); // prettier-ignore
  };

  function tue(was) {
    if (was === 'beenden') return beende();
    if (was === 'liste') return oeffne();
    if (was === 'tier') {
      const nr = opfer.tiere.indexOf(wahl.art);
      return anderesTier(opfer.tiere[(nr + 1) % opfer.tiere.length], { nr: z().nr, getan: Object.keys(z().getan), selbst }); // prettier-ignore
    }
    if (was === 'voraus') return springe();
    gang.fahrplan(was);
    zeige();
  }
  /** Dunkel, die Uhr stellen und, wenn es weit ist, kurz vor die Station */
  function springe() {
    clearTimeout(sprung);
    sprung = 0;
    if (zuBlenden) return;
    zuBlenden = true;
    aufgabe.blende(() => {
      zuBlenden = false;
      uhr(punkte[z().nr]);
      gang.fahrplan('voraus');
    });
  }
  /** Der neue Punkt: Ist er weit weg oder zu einer anderen Stunde, vergeht der Weg im Dunkeln. */
  function machAuf() {
    clearTimeout(sprung);
    const p = punkte[z().nr],
      fern = istFern(gang.zustand, punkte);
    if (!fern && !uhr(p, true)) return;
    sprung = setTimeout(
      () => {
        sprung = 0;
        if (z().phase !== 'geht') return uhr(p, true) && aufgabe.blende(() => uhr(p));
        if (fern && z().folgt) return springe();
        aufgabe.blende(() => uhr(p));
      },
      fern ? 1300 : 60,
    );
  }

  // ---- Die Liste ----

  const liste = neu('dialog', 'er-fp'),
    reihen = [],
    gewaehlt = new Map(); // eben angetippte Häkchen und bis wann sie gelten, ohne dass der Kern sie bestätigt hat
  function baueListe() {
    const zu = neu('button', 'er-fp-zu', zeichen('kreuz'));
    zu.setAttribute('aria-label', 'Liste schließen');
    zu.onclick = () => liste.close();
    const ueberschrift = neu('h2', '', `Fahrplan · ${opfer.name}`),
      he = neu('span', 'er-fp-he', opfer.he);
    he.lang = 'he';
    he.dir = 'rtl';
    const vonSelbst = neu('input');
    vonSelbst.type = 'checkbox';
    vonSelbst.checked = selbst;
    vonSelbst.onchange = () => {
      selbst = vonSelbst.checked;
      speichere();
    };
    const inhalt = neu('div', 'er-fp-inhalt');
    inhalt.append(
      neu('p', 'er-fp-hinweis', `${opfer.deutsch}, ${TIERNAME[wahl.art]}. Kreuz an, was getan ist; der Name eines Punktes führt dich hin.`), // prettier-ignore
      neu('label', 'er-fp-selbst', vonSelbst, neu('span', '', 'Von selbst abhaken und weitergehen')),
    );
    for (const ph of phasenFuer(wahl.opfer)) {
      const h = neu('h3', '', ph.name, ' ');
      const hh = neu('span', 'er-fp-he', ph.he);
      hh.lang = 'he';
      hh.dir = 'rtl';
      h.append(hh);
      const ol = neu('ol', '');
      punkte.forEach((p, n) => {
        if (p.phase !== ph.id) return;
        const li = neu('li', p.gilt ? '' : 'er-fp-entfaellt'),
          haken = neu('input');
        haken.type = 'checkbox';
        haken.disabled = !p.gilt;
        haken.setAttribute('aria-label', `${p.titel} erledigt`);
        haken.onchange = () => {
          // Der Kern nimmt es erst im nächsten Schritt an: So lange bleibt stehen, was angetippt wurde
          gewaehlt.set(haken, performance.now() + 1500);
          gang.fahrplan('haken', n);
        };
        const nummer = neu('span', 'er-fp-nr', String(p.nr));
        const text = neu('span', 'er-fp-name', p.titel);
        if (p.gilt) {
          const hin = neu('button', 'er-fp-hin', nummer, text);
          hin.onclick = () => {
            liste.close();
            gang.fahrplan('zu', n);
          };
          li.append(haken, hin);
        } else li.append(haken, neu('span', 'er-fp-hin', nummer, text, neu('small', '', `Entfällt: ${p.grund}`)));
        ol.append(li);
        reihen[n] = { li, haken };
      });
      inhalt.append(h, ol);
    }
    const leeren = neu('button', 'er-fp-leeren', 'Alle Häkchen löschen');
    leeren.onclick = () => {
      punkte.forEach((p, n) => z().getan[p.id] && gang.fahrplan('haken', n));
    };
    inhalt.append(
      vergleichstafel(wahl.opfer),
      neu('p', 'er-fp-hinweis', 'Zwei Festlegungen zur Reihenfolge: Man taucht unter, bevor man den Hof betritt (Joma 3:3), und verbrennt das Übrige erst nach der Nacht in Jerusalem (Wajikra 7:17). Zum Lernen gedacht; über die Ausführung entscheiden die Lehrer der Halacha.'), // prettier-ignore
      leeren,
    );
    liste.append(neu('header', '', ueberschrift, he, zu), inhalt);
    liste.setAttribute('aria-label', `Fahrplan ${opfer.name}`);
    liste.addEventListener('click', (e) => e.target === liste && liste.close());
    eltern.append(liste);
  }
  function malListe() {
    const f = z();
    reihen.forEach(({ li, haken }, n) => {
      const an = !!f.getan[punkte[n].id];
      if (haken.checked === an) gewaehlt.delete(haken);
      else if (!(gewaehlt.get(haken) > performance.now())) haken.checked = an;
      const hier = n === f.nr && f.phase !== 'ende';
      li.classList.toggle('er-fp-hier', hier);
      setze(li, 'aria-current', hier ? 'step' : null);
    });
  }
  function oeffne() {
    malListe();
    liste.showModal();
    reihen[z().nr]?.li.scrollIntoView({ block: 'center' });
  }
  baueListe();

  // ---- Der Kasten ----

  function zeige() {
    const f = z();
    if (!f) return;
    const p = punkte[f.nr],
      s = sekunden(),
      getan = gelten.filter((q) => f.getan[q.id]).length;
    schreibe(titel, f.phase === 'ende' ? 'Fahrplan erfüllt' : p.titel);
    schreibe(zaehler, `${getan} von ${gelten.length}`);
    balken.style.transform = `scaleX(${(getan / gelten.length).toFixed(3)})`;
    setze(kopf, 'aria-label', `Fahrplan öffnen. ${p.titel}, ${getan} von ${gelten.length} erledigt`);
    if (liste.open) malListe();
    if (f.phase === 'ende')
      return aufgabe.zeige({
        lage: 'ende',
        text: `Alles ist getan, vom Entschluss bis zur Heimkehr. ${opfer.name} ist dargebracht.`,
        quelle: opfer.quelle,
        knopf: 'beenden',
        aufschrift: KNOEPFE.beenden,
        zweiter: 'liste',
        zweiteAufschrift: KNOEPFE.liste,
        zweiterLeise: true,
      });
    if (f.phase === 'geht') {
      const r = f.halt && regelZu(f.halt.regel);
      return aufgabe.zeige({
        lage: r ? 'halt' : 'geht',
        text: r ? `${r.grund} ${r.dann}` : 'Unterwegs zum nächsten Punkt.',
        he: r ? '' : p.he,
        quelle: r ? r.quelle : p.quelle,
        knopf: f.folgt ? 'voraus' : 'folgen',
        aufschrift: KNOEPFE[f.folgt ? 'voraus' : 'folgen'],
        leise: f.folgt,
        zweiter: f.folgt ? null : 'voraus',
        zweiteAufschrift: KNOEPFE.voraus,
        zweiterLeise: true,
      });
    }
    // Der nächste Platz desselben Punktes, etwa von der einen Ecke zur anderen
    const naechster = plaetze(f.nr)[f.platz + 1];
    if (naechster && s > naechster[0] - 0.4 && !zuBlenden) {
      zuBlenden = true;
      aufgabe.blende(() => {
        zuBlenden = false;
        if (z().phase === 'da') gang.fahrplan('platz', f.platz + 1);
      }, 0.3);
    }
    const lang = dauer(p.id, wahl),
      waehlt = (p.waehlt || /^(p-)?tier$/.test(p.id)) && opfer.tiere.length > 1,
      folgend = opfer.tiere[(opfer.tiere.indexOf(wahl.art) + 1) % opfer.tiere.length];
    aufgabe.zeige({
      lage: 'da',
      text: p.text,
      he: p.he2 ?? '',
      quelle: p.annahme ? `${p.quelle} · Annahme: ${p.annahme}` : p.quelle,
      knopf: 'erledigt',
      aufschrift: KNOEPFE.erledigt,
      leise: lang > s,
      zweiter: waehlt ? 'tier' : lang && s > lang ? 'nochmal' : null,
      zweiteAufschrift: waehlt ? `Lieber ${TIERNAME[folgend]}` : KNOEPFE.nochmal,
      zweiterLeise: true,
      frist: selbst ? Math.max(0, 1 - s / Math.max(lang + 1.5, lesezeit(p))) : null,
    });
    if (selbst && !gehtWeiter && !liste.open && !zuBlenden && s > Math.max(lang + 1.5, lesezeit(p))) {
      gehtWeiter = true;
      gang.fahrplan('erledigt');
    }
  }

  speichere();
  return {
    ereignis(e) {
      if (e.wer !== ICH) return;
      if (e.art === 'da') {
        ab = jetzt();
        gehtWeiter = false;
        gang.blicke(e.d, e.neige);
      } else if (e.art === 'platz') gang.richte(e.d, e.neige);
      else if (e.art === 'punkt') machAuf();
      if (['da', 'punkt', 'haken', 'ende'].includes(e.art)) speichere();
      zeige();
    },
    zeige,
    sekunden,
    get punkt() {
      return punkte[z()?.nr ?? 0];
    },
    entferne() {
      clearTimeout(sprung);
      if (liste.open) liste.close();
      liste.remove();
      aufgabe.entferne();
    },
  };
}
