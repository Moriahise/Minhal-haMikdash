// Der Fahrplan des Pilgers zum Abhaken: Unten steht der Punkt, an dem man ist; ein Häkchen führt von selbst zum nächsten.
// Oben im Kasten öffnet die Zeile »Fahrplan« die ganze Liste: ankreuzen, zu einem Punkt gehen, vergleichen. Was die Punkte
// sagen: daten/fahrplan.js; wohin sie führen: kern/rollen/fahrplan.js; was man sieht: mikdash/opfergang.js.
import { MERKMALE, OPFER, OPFERART, TIERNAME, phasenFuer } from '../../daten/fahrplan.js';
import { MERKMALE_REGEL, REGEL, REGELOPFER, dienstart } from '../../daten/fahrplan-regel.js';
import { regeltage, ruesttag, tagChagiga14, werktagDanach } from '../../simulation/regeltage.js';
import { ICH, istFern } from '../../kern/rollen/fahrplan.js';
import { regelZu } from '../../kern/zugang.js';
import { addDays, tagesplan } from '../../simulation/kalender.js';
import { schedule, sunlight } from '../../simulation/tagesablauf.js';
import { neu, schreibe, setze, zeichen } from '../betrachten/hilfen.js';
import { erzeugeAufgabe } from './aufgabe.js';

// ---- Speichern ----

const SPEICHER = 'minhal_3d_fahrplan';
/** Der gemerkte Stand: { opfer, art, frau, nr, getan: [Kennungen], selbst, tag (nur bei den Opfern der Pilger) } oder null */
export function gemerkt() {
  try {
    const w = JSON.parse(localStorage.getItem(SPEICHER)),
      o = OPFERART.get(w?.opfer);
    if (!o || !Array.isArray(w.getan)) return null;
    return { ...w, art: o.tiere.includes(w.art) ? w.art : o.tiere[0], nr: Number.isInteger(w.nr) ? w.nr : 0 };
  } catch {
    return null;
  }
}
function merke(w) {
  try {
    localStorage.setItem(SPEICHER, JSON.stringify(w));
  } catch {
    // ohne Speicher gilt es nur für diese Sitzung
  }
}

// ---- Der Tag des Opfers ----

const BESONDERS = /pesach|sukkot|yk|rh|shavuot|atzeret|av9|9av/;
const gewoehnlich = (iso) => {
  const { fest } = tagesplan(iso);
  return !fest.shabbat && !fest.yomTov;
};
/**
 * Der Tag, an dem dieses Opfer dargebracht wird, frühestens iso. Ein gewöhnliches Opfer verdrängt den Schabbat nicht (Temura
 * 2:1); auch der Tag davor und die zwei danach sind gewöhnlich, weil man da untertaucht, isst und heimgeht. Pessach: der 14. Nissan.
 * Die Opfer der Pilger: der erste Tag des Festes, an dem es noch geht.
 */
export function opfertag(iso, opfer) {
  if (opfer === 'chagiga14') return tagChagiga14(iso);
  if (REGEL.has(opfer)) {
    const { tage } = regeltage(iso);
    return (tage.find((t) => !t.zu && t.iso >= iso) ?? tage.findLast((t) => !t.zu)).iso;
  }
  for (let i = 0; i < 1200; i++) {
    const tag = addDays(iso, i),
      code = tagesplan(tag).fest.code;
    if (
      opfer === 'pessach'
        ? code.includes('erevpesach') && gewoehnlich(tag)
        : !BESONDERS.test(String(code)) && [-1, 0, 1, 2].every((n) => gewoehnlich(addDays(tag, n)))
    )
      // prettier-ignore
      return tag;
  }
  return iso;
}
const SEK = 1 / 3600;
/** Wann ein Punkt spielt: { iso, von, bis } in Stunden. So lange die Uhr dazwischen steht, wird sie nicht gestellt. */
export function punktzeit(p, tag, opfer) {
  const { rise, set } = sunlight(tag),
    liste = schedule(tagesplan(tag)),
    um = (muster) => liste.find((e) => muster.test(e.title))?.h,
    am = (versatz, von, bis) => ({ iso: addDays(tag, versatz), von, bis });
  const jachid = um(/^Korbanot Yachid/) ?? 9.4,
    amRegel = REGEL.has(opfer),
    vortag = amRegel ? ruesttag(tag) : -1,
    tage = dienstart(opfer) === 'schelamim' ? 2 : 1, // Schelamim: verbrannt am dritten Tag
    spaet = amRegel ? werktagDanach(tag, tage) : tage;
  const g = [1, 2, 3].map((n) => um(new RegExp(`Korban Pesach · Gruppe ${n}`)) ?? 15.5 + n * 0.33);
  switch (p.zeit) {
    case 'daemmerung':
      return am(vortag, set + 0.2, set + 0.7);
    case 'nachmittag':
      return am(0, set - 2.6, set - 0.5);
    case 'abend':
      return am(0, set + 0.55, set + 2);
    case 'nacht':
      return am(0, set + 2.1, 23.6);
    case 'morgen':
      return opfer === 'pessach' ? am(0, rise + 2, rise + 3.4) : am(spaet, rise + 0.6, rise + 3);
    case 'uebermorgen':
      return am(2, rise + 0.6, rise + 3);
    case 'p-frueh':
      return am(0, (um(/^Tamid · Nachmittag/) ?? 14.2) + 30 * SEK, g[0] - 200 * SEK);
    case 'p-einlass':
      return am(0, g[0] + 2 * SEK, g[0] + 200 * SEK);
    case 'p-dienst':
      return am(0, g[0] + 250 * SEK, g[0] + 1290 * SEK);
    case 'p-zweite':
      return am(0, g[1] - 205 * SEK, g[1] + 60 * SEK);
    case 'p-dritte':
      return am(0, g[2] - 205 * SEK, g[2] + 60 * SEK);
    case 'p-spuelen':
      return am(0, 2 * g[2] - g[1] + 60 * SEK, set - 0.6);
  }
  if (amRegel && p.phase === 'vorbereitung' && !p.zeit) return am(vortag, 14, 17);
  if (p.phase === 'p-vorbereitung' || ['anlass', 'art', 'm-art', 'k-paar', 'tahara'].includes(p.id))
    return am(-1, 14, 17);
  if (p.phase === 'vorbereitung') return am(0, Math.max(rise + 1.6, jachid - 0.8), jachid - 0.1);
  // Nach dem Tamid des Nachmittags kommt nichts mehr dazu (Rambam, Temidin 1:3); am 14. Nissan ist es früher.
  return am(0, jachid + 0.1, Math.min(15.2, (um(/^Tamid · Nachmittag/) ?? 15.4) - 0.2));
}

// ---- Dauer der Szenen in Sekunden ----

const dauer = (id, { opfer: name }) => {
  const opfer = dienstart(name);
  const ganz = opfer === 'ola';
  return (
    {
      aufstuetzen: 7,
      techef: 5,
      schechita: 13,
      kabala: 8,
      holacha: opfer === 'chatat' ? 24 : opfer === 'ola' || opfer === 'ascham' ? 11 : 21,
      zerika: opfer === 'chatat' ? 34 : 20,
      hafschat: 11,
      nituach: 8,
      rechiza: 10,
      tenufa: 17,
      melicha: 7,
      holaa: ganz ? 28 : 15,
      haktara: ganz ? 23 : 7,
      solet: 6,
      schemen: 6,
      'mincha-haktara': 19,
      nisuch: 8,
      hischtachawaja: 9,
      'r-tisch': 13,
      'm-mass': 9,
      'm-belila': 8,
      'm-lischa': 9,
      'm-afija': 12,
      'm-petita': 10,
      'm-jezika': 7,
      'm-matan-lewona': 5,
      'm-hagascha': 12,
      'm-kemiza': 10,
      'm-kli': 9,
      'm-haktara': 22,
      'k-schofar': 5,
      'k-petachja': 5,
      'k-uebergabe': 5,
      'k-chatat': 9,
      'k-hasaa': 6,
      'k-mizui': 8,
      'k-sowew': 10,
      'k-ola': 9,
      'k-dam': 7,
      'k-rosch': 8,
      'k-mura': 7,
      'k-schissua': 9,
      'p-schechita': 14,
      'p-kabala': 8,
      'p-schefichat': 7,
      'p-hafschat': 10,
      'p-spuelen': 17,
    }[id] ?? 0
  );
};
/** Wie lange ein Punkt steht, wenn es von selbst weitergeht */
const lesezeit = (p) => 4 + (p.text.length + (p.he2?.length ?? 0) * 0.7) * 0.06;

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
    const [arten, merkmale] = REGEL.has(wahl.opfer) ? [REGELOPFER, MERKMALE_REGEL] : [OPFER, MERKMALE];
    const tafel = neu('table', ''),
      zeile = (art, erste, zellen) => {
        const tr = neu('tr', '', neu('th', '', erste), ...zellen.map((c, i) => neu(art, arten[i].id === wahl.opfer ? 'er-fp-dieses' : '', c))); // prettier-ignore
        return tr;
      };
    tafel.append(
      neu(
        'thead',
        '',
        zeile(
          'th',
          '',
          arten.map((o) => o.name),
        ),
      ),
      neu('tbody', '', ...merkmale.map((m, i) => zeile('td', m, arten.map((o) => o.tabelle[i]))), zeile('td', 'Quelle', arten.map((o) => o.quelle))), // prettier-ignore
    );
    const vergleich = neu('details', '', neu('summary', '', 'Die Opfer im Vergleich'), neu('div', 'er-fp-tafel', tafel)); // prettier-ignore
    const leeren = neu('button', 'er-fp-leeren', 'Alle Häkchen löschen');
    leeren.onclick = () => {
      punkte.forEach((p, n) => z().getan[p.id] && gang.fahrplan('haken', n));
    };
    inhalt.append(
      vergleich,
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
