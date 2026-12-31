// Oberfläche »Künftiges Jerusalem«: Stadt und Land nach Jecheskel 47–48, gebaut nach der Blaupause, mit Strom ohne
// Erdöl. Eine eigene Welt; das Mikdash der Zeit des Zweiten Tempels ruht so lange. Die Szene wird erst hier nachgeladen.
import '../menue.css';
import './kuenftig.css';
import { erzeugeMenue } from '../menue.js';
import { liste, wechsle } from '../rahmen.js';
import { zerlege } from '../erklaerung.js';
import { BLAUPAUSE, BLICKE, FUSS, MAUER, STUFE, VORGABEN } from '../../kuenftig/karten.js';
import { blickImOrt, punkteAusPlan } from '../../kuenftig/ortkarten.js';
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
const zahl = (n, k = 0) => n.toLocaleString('de-DE', { maximumFractionDigits: k, minimumFractionDigits: k });
function quellen(angabe) {
  const p = el('span', 'kj-quelle');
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
  for (const [stufe, text, quelle] of punkte) {
    const li = el('li');
    li.append(Object.assign(el('span', 'kj-stufe', STUFE[stufe])), el('span', 'kj-satz', text));
    li.firstChild.dataset.stufe = stufe;
    if (quelle) li.append(quellen(quelle));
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
    mehr = knopf('ob-pfeil', 'Mehr');
  ort.append(ortname);
  leiste.append(ansicht, ort, mehr);
  const karte = el('section', 'kj-karte'),
    kopf = el('button', 'kj-kopf'),
    titel = el('span', 'kj-titel'),
    he = el('span', 'kj-he'),
    inhalt = el('div', 'kj-inhalt');
  kopf.type = 'button';
  he.lang = 'he';
  he.dir = 'rtl';
  karte.setAttribute('aria-live', 'polite');
  kopf.append(titel, he);
  karte.append(kopf, inhalt);
  const gang = el('div', 'kj-gang');
  gang.hidden = true;
  const warten = el('p', 'kj-warten', 'Die Stadt wird gebaut …');
  wurzel.append(flaeche, leiste, gang, karte, warten);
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
    szene = erzeugeSzene(flaeche, { klein, ruhig: matchMedia('(prefers-reduced-motion: reduce)').matches });
  warten.remove();

  const wahl = { schabbat: false, nacht: false, mauer: true, grenzen: 'raschi', staedte: true, blick: 'stadt', ...gemerkt() }; // prettier-ignore
  const merke = () => {
    try {
      localStorage.setItem(SPEICHER, JSON.stringify(wahl));
    } catch {
      // ohne Speicher gilt die Wahl nur jetzt
    }
  };
  let offen = !klein;
  const blick = () => BLICKE.find((b) => b.id === wahl.blick) ?? BLICKE[0];
  function schreibe() {
    const b = blick(),
      fuss = szene.stand.zuFuss;
    titel.textContent = fuss
      ? szene.stand.dort
        ? 'Zu Fuß: ' + (b.zuFuss ?? b.name)
        : 'Zu Fuß durch die Stadt'
      : b.name;
    he.textContent = fuss ? '' : b.he;
    inhalt.replaceChildren(
      punktliste(
        fuss && !szene.stand.dort
          ? FUSS.punkte
          : [
              ...b.punkte,
              ...(b.stadt && szene.ort ? punkteAusPlan(szene.ort) : []),
              ...(b.zusatz?.[wahl.grenzen] ?? []),
              ...(b.id === 'tor' ? MAUER : []),
            ],
      ),
    );
    inhalt.hidden = !offen;
    kopf.setAttribute('aria-expanded', offen);
    kopf.classList.toggle('kj-zu', !offen);
    ortname.textContent = fuss ? 'Zu Fuß' : b.name;
    flaeche.setAttribute('aria-label', `${titel.textContent}. ${b.unterzeile}`);
    gang.hidden = !fuss;
    // Die Bildmitte liegt neben dem Textfeld, nicht dahinter. Zu Fuß bleibt sie in der Mitte.
    const { width: kb, height: kh } = karte.getBoundingClientRect(),
      schmal = kb > innerWidth * 0.6;
    szene.ruecke(
      fuss ? { links: 0, unten: 0 } : schmal ? { links: 0, unten: kh } : { links: offen ? kb : 0, unten: 0 },
    );
  }
  kopf.onclick = () => {
    offen = !offen;
    schreibe();
  };
  /** Die Stadt der Blaupause zu diesem Blick holen; null, wenn inzwischen etwas anderes gewählt wurde oder es nicht ging */
  let auftrag = 0;
  async function hole(b) {
    const nr = ++auftrag;
    warten.textContent = b.name + ' wird geladen …';
    warten.classList.remove('kj-fehler');
    wurzel.append(warten);
    try {
      // Ein Bild abwarten, damit der Hinweis zu sehen ist, bevor gebaut wird
      await new Promise((r) => setTimeout(r, 60));
      const o = await szene.lade(b.stadt);
      if (weg || nr !== auftrag) return null;
      warten.remove();
      return o;
    } catch (e) {
      if (weg || nr !== auftrag) return null;
      console.error('Stadt der Blaupause', b.stadt, e);
      warten.textContent = b.name + ' ließ sich nicht laden. Bitte die Verbindung prüfen und noch einmal wählen.';
      warten.classList.add('kj-fehler');
      setTimeout(() => nr === auftrag && warten.remove(), 7000);
      return null;
    }
  }
  async function geh(id, sofort) {
    const b = BLICKE.find((q) => q.id === id) ?? BLICKE[0];
    if (b.stadt) {
      const stadt = await hole(b);
      if (!stadt) return;
      wahl.blick = b.id;
      szene.zeige(blickImOrt(stadt, b.ort), sofort);
      merke();
      schreibe();
      return;
    }
    auftrag++;
    warten.remove();
    wahl.blick = b.id;
    let o = (wahl.grenzen === 'mass' && b.weit) || b.ort;
    if (!o) {
      const [x, y] = kinderplatz();
      o = { x, y, h: 0, d: 150, az: 0.7, el: 0.42 };
    }
    szene.zeige(o, sofort);
    merke();
    schreibe();
  }
  /** dort: beim gewählten Ort; sonst auf dem Gehweg der Torstraße, nördlich vom Platz in der Mitte der Stadt */
  function zuFuss(dort) {
    const b = blick(),
      von = dort === true && b.fuss;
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
    szene.schalte(neu);
    if (neu.grenzen) geh('land');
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
    const a = el('a', '', 'Zur Blaupause mit ihren sechzehn Städten');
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
      ['Zu Fuß', '»Gehen« gedrückt halten oder Taste W; Umsehen durch Ziehen'],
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
        ...(blick().fuss ? [{ text: 'Hier zu Fuß weiter', unterzeile: blick().zuFuss ?? blick().name, gruppe: '', aktiv: szene.stand.zuFuss && szene.stand.dort, wahl: () => zuFuss(true) }] : []), // prettier-ignore
        { text: 'Zu Fuß durch die Stadt', unterzeile: 'Vom Platz in der Mitte aus', gruppe: '', aktiv: szene.stand.zuFuss && !szene.stand.dort, wahl: () => zuFuss(false) }, // prettier-ignore
        ...BLICKE.map((b) => ({
          text: b.name,
          unterzeile: b.unterzeile,
          gruppe: b.gruppe,
          aktiv: !szene.stand.zuFuss && wahl.blick === b.id,
          wahl: () => geh(b.id),
        })),
      ],
    }),
    erzeugeMenue({
      knopf: mehr,
      titel: 'Mehr',
      inhalt: () => [
        umschalter('Schabbat', wahl.schabbat, { schabbat: !wahl.schabbat }, 'Aller Verkehr ruht', 'Zeit'),
        umschalter('Nacht', wahl.nacht, { nacht: !wahl.nacht }, 'Fenster und Lampen leuchten', 'Zeit'),
        umschalter(
          'Mit Mauer',
          wahl.mauer,
          { mauer: !wahl.mauer },
          'Jeschajahu 60:18 · ohne: Secharja 2:8',
          'Meinungen',
        ),
        umschalter('Karte: Grenzen wie in der Tora', wahl.grenzen === 'raschi', { grenzen: 'raschi' }, 'Raschi 47:18', 'Meinungen'), // prettier-ignore
        umschalter('Karte: volles Maß, 75 Mil', wahl.grenzen === 'mass', { grenzen: 'mass' }, 'Sifrei; Malbim', 'Meinungen'), // prettier-ignore
        umschalter('Karte: Städte der Blaupause', wahl.staedte, { staedte: !wahl.staedte }, '', 'Meinungen'),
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
  let abstand = 0;
  flaeche.onpointerdown = (e) => {
    flaeche.setPointerCapture(e.pointerId);
    finger.set(e.pointerId, [e.clientX, e.clientY]);
    abstand = 0;
  };
  flaeche.onpointermove = (e) => {
    const alt = finger.get(e.pointerId);
    if (!alt) return;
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
  const lauf = () =>
    szene.geh(
      (haelt.has('vor') ? 1 : 0) - (haelt.has('rueck') ? 1 : 0),
      (haelt.has('rechts') ? 1 : 0) - (haelt.has('links') ? 1 : 0),
    );
  for (const [art, zeichen, name] of [
    ['links', '‹', 'Nach links gehen'],
    ['vor', 'Gehen', 'Vorwärts gehen, gedrückt halten'],
    ['rechts', '›', 'Nach rechts gehen'],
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
    gang.append(b);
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
    if (szene.stand.zuFuss && TASTEN[k]) {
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

  szene.schalte({ schabbat: wahl.schabbat, nacht: wahl.nacht, mauer: wahl.mauer, grenzen: wahl.grenzen, staedte: wahl.staedte }); // prettier-ignore
  const gewuenscht = new URLSearchParams(location.search).get('ort');
  const start = BLICKE.find((b) => b.id === (gewuenscht || wahl.blick));
  if (gewuenscht === 'fuss') zuFuss(false);
  else {
    // Bis eine Stadt der Blaupause geladen ist, steht schon Jerusalem da; dort bleibt man auch, wenn das Laden misslingt.
    if (start?.stadt) await geh('stadt', true);
    await geh(start?.id ?? 'stadt', true);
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
