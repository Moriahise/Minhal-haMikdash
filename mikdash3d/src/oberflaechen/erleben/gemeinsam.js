// Die gemeinsame Nachtwache auf dem Bildschirm: der Aufgabenkasten wie auf der Wache allein, dazu wer da ist, die Einladung,
// feste Sätze und die Namen über den Köpfen. Was geschieht, entscheidet der Raum (netz/raum.js); den Stand hält netz/spiegel.js.
import { NAMEN_QUELLE } from '../../daten/wachnamen.js';
import { AUFSEHER, POSTEN, WORTE, postenVon, satz } from '../../kern/rollen/wachraum.js';
import { ICH } from '../../netz/spiegel.js';
import { H, W } from '../../ui/karte.js';
import { toast } from '../../simulation/engine.js';
import { neu, schreibe, setze } from '../betrachten/hilfen.js';
import { erzeugeAufgabe } from './aufgabe.js';
import { TEXTE } from './folgen.js';
import { KNOEPFE, LAGEN, LEISE } from './wache.js';

const AUFSCHRIFT = { ...KNOEPFE, aufwachen: 'Wach werden' };
/** Was hier anders ist als auf der Wache allein */
const EIGEN = {
  wacht: () => ({
    text: 'Du stehst auf deiner Wache. Der Isch Har HaBajit macht die Runde, bei jedem kommt er vorbei. Setzen darfst du dich, schlafen nicht.',
    quelle: 'Middot 1:1–2; Tamid 27a',
  }),
  schlaeft: ({ levi, knopf }) =>
    levi
      ? knopf
        ? { text: 'Du bist eingeschlafen. Noch ist er nicht da.', quelle: 'Middot 1:2; das Auffahren ist eine Annahme' }
        : TEXTE.eingenickt
      : LAGEN.schlaeft({ levi }),
  geweckt: (o) =>
    o.w.sanft
      ? o.levi
        ? {
            text: 'Du wirst geweckt. Deine Wache geht weiter.',
            quelle: 'Middot 1:2; Mitspieler strafen einander nicht',
          }
        : { text: 'Du weckst ihn, und er wacht weiter. Mitspieler strafen einander nicht.', quelle: 'Middot 1:2' }
      : LAGEN.geweckt(o),
  begleitet: () => ({
    text: 'Du leistest ihm Gesellschaft, wie es vom Wächter am Parbar überliefert ist. Eine eigene Wache wählst du im Menü »Ort«.',
    quelle: 'Tamid 27a; an anderen Posten eine Annahme',
  }),
  'sitzt-dabei': () => ({ text: 'Du sitzt bei ihm und leistest ihm Gesellschaft.', quelle: 'Tamid 27a' }),
};
/** Von m aus gesehen, damit man weiß, wohin man sich drehen muss; ist er weit weg, der Name seines Postens */
export function wo(m, f, l) {
  const [dx, dy] = [f.x - m.x, f.y - m.y];
  if (Math.hypot(dx, dy) > 20) return postenVon(l.figur) < 0 ? '' : `: ${POSTEN[postenVon(l.figur)].name}`;
  const vor = dx * Math.sin(m.d) + dy * Math.cos(m.d),
    rechts = dy * Math.sin(m.d) - dx * Math.cos(m.d);
  if (Math.abs(vor) > Math.abs(rechts)) return vor > 0 ? ', vor dir' : ', hinter dir';
  return rechts > 0 ? ', rechts von dir' : ', links von dir';
}
export const PLATZNAME = {
  waechter: 'Auf Wache stehen',
  aufseher: 'Isch Har HaBajit',
  begleiter: 'Gesellschaft leisten',
};

const EINLADUNG = {
  text: 'Du bist zur gemeinsamen Nachtwache eingeladen. Du bekommst den Namen eines Torhüters; deinen eigenen fragt niemand, und gespeichert wird nichts von dir.',
  quelle: `Namen: ${NAMEN_QUELLE} · Mehr: ☰, Datenschutz`,
  aufschrift: 'Mitwachen',
  zweiteAufschrift: 'Erst umsehen',
};
/**
 * Wer eine Einladung öffnet, sieht zuerst, worum es geht; verbunden wird erst, wenn man mitwachen will. Ebenso, wenn der Raum
 * nicht zu erreichen ist oder schließt: Dann steht hier, warum, und ein Knopf versucht es noch einmal. Ohne ja() steht nur
 * da, was gerade geschieht, und man kann es abbrechen.
 */
export function erzeugeEinladung({ eltern, ja, nein, was = EINLADUNG }) {
  const aufgabe = erzeugeAufgabe({ eltern, tue: (was) => (was === 'ja' ? ja() : nein()) });
  const zeige = () =>
    aufgabe.zeige({
      lage: 'einladung',
      ...was,
      knopf: ja ? 'ja' : null,
      zweiter: 'nein',
      zweiterLeise: true,
    });
  zeige();
  return { zeige, ereignis() {}, entferne: aufgabe.entferne };
}

/**
 * @param o.spiegel aus netz/spiegel.js
 * @param o.gang () => aus gehen.js
 * @param o.ruhe Name des Tages, an dem keine Fackel getragen wird, sonst null
 * @param o.ladeEin () => void: teilt den Link
 */
export function erzeugeGemeinsam({ eltern, spiegel, gang, ruhe, ladeEin }) {
  const wer = neu('span', 'er-raum-wer'),
    sagen = neu('button', 'er-raum-knopf', 'Sagen'),
    ein = neu('button', 'er-raum-knopf', 'Einladen'),
    kopf = neu('div', 'er-raum', wer, sagen, ein),
    worte = neu('div', 'er-worte'),
    schilder = neu('div', 'er-namen');
  const aufgabe = erzeugeAufgabe({ eltern, tue, kopf }),
    { schleier } = aufgabe,
    tafeln = new Map(); // Figur → { e, name, wort, bis }
  let wie = null, // { text, quelle, bis }: so endete der Besuch bei mir
    spruch = null, // { satz, wer, bis }
    unterbrochen = false,
    stockt = false,
    schlief = false,
    geschlagen = false, // hat ihn der Isch Har HaBajit des Programms geweckt?
    alle = '';
  schilder.setAttribute('aria-hidden', 'true');
  worte.hidden = true;
  worte.id = 'er-worte';
  sagen.setAttribute('aria-controls', worte.id);
  sagen.setAttribute('aria-expanded', 'false');
  for (const [id, w] of Object.entries(WORTE)) {
    const he = neu('span', 'er-he', w.he),
      b = neu('button', 'er-wort', he, neu('span', '', w.de));
    he.lang = 'he';
    he.dir = 'rtl';
    b.dataset.satz = id;
    b.onclick = () => {
      spiegel.sage(id);
      klappe(false);
    };
    worte.append(b);
  }
  const klappe = (auf) => {
    worte.hidden = !auf;
    setze(sagen, 'aria-expanded', auf);
    zeige();
  };
  sagen.onclick = () => klappe(worte.hidden);
  ein.onclick = ladeEin;
  kopf.after(worte);
  eltern.prepend(schilder);

  function tue(was) {
    if (was === 'zurueck') {
      const p = POSTEN[postenVon(spiegel.will.ich)];
      gang().geheZu([p.x, p.y]);
    } else gang().wache(was);
    zeige();
  }
  // ---------- Wer dazukommt ----------
  const bekannt = new Set(spiegel.leute.map((l) => l.name)); // Namen bleiben, auch wenn jemand den Platz wechselt
  function begruesse() {
    const f = gang().zustand.figuren,
      m = f[ICH];
    for (const l of spiegel.leute) {
      if (bekannt.has(l.name) || !f[l.id]) continue; // erst wenn er wirklich dasteht
      bekannt.add(l.name);
      if (!l.ich) toast(`${l.name} ist da${wo(m, f[l.id], l)}.`);
    }
  }
  const heisst = (id) => spiegel.leute.find((l) => l.id === id)?.name;
  const werSpricht = (id, s) =>
    s === 'frage' ? 'Die anderen Wächter fragen:'
    : s === 'auskunft' ? 'Und man sagt:'
    : id === ICH ? 'Du sagst:'
    : `${heisst(id) ?? 'Der Wächter'} sagt:`; // prettier-ignore

  function zeige() {
    const w = spiegel.wache;
    if (!w || !gang()) return;
    const levi = spiegel.will.ich !== AUFSEHER,
      l = spiegel.lage,
      zeit = performance.now(),
      leute = spiegel.leute,
      ich = leute.find((e) => e.ich),
      text = `${ich?.name ?? ''} · ${
        stockt ? 'das Netz stockt'
        : leute.length === 1 ? 'du bist allein'
        : `${leute.length} sind da`
      }`; // prettier-ignore
    schreibe(wer, text);
    const liste = leute.map((e) => (e.ich ? `${e.name} (du)` : e.name)).join(', ');
    if (liste !== alle) setze(wer, 'title', (alle = liste));
    const schlaeft = l.lage === 'schlaeft' && levi;
    if (schlaeft !== schlief) schleier.stelle((schlief = schlaeft) ? 0.93 : 0, schlaeft ? 2.2 : 0.7);
    if (unterbrochen)
      return aufgabe.zeige({
        lage: 'unterbrochen',
        text: 'Die Verbindung ist unterbrochen. Dein Platz bleibt zwei Minuten frei, wir versuchen es weiter.',
        quelle: 'Solange wacht das Programm für dich.',
        knopf: null,
      });
    const o = { ...l, w, levi, ruhe, gang: 0, name: POSTEN[w.naechster].name },
      ruhig = /^(wacht|sitzt|muede|pendelt|andere)$/.test(l.lage),
      t = wie && zeit < wie.bis && ruhig ? wie : (EIGEN[l.lage] ?? LAGEN[l.lage])(o),
      s = spruch && zeit < spruch.bis ? satz(spruch.satz) : null,
      k = l.knopf ?? (t.knopf in AUFSCHRIFT ? t.knopf : null);
    aufgabe.zeige({
      lage: l.lage,
      text: s ? werSpricht(spruch.wer, spruch.satz) : t.text,
      he: s ? s.he : t.he,
      de: s?.de,
      quelle: s ? (s.quelle ?? '') : t.quelle,
      frist: l.frist,
      knopf: k,
      aufschrift: k && (t.knopf && !(t.knopf in AUFSCHRIFT) ? t.knopf : AUFSCHRIFT[k]),
      leise: LEISE.has(k),
    });
  }

  // ---------- Namen über den Köpfen ----------
  const FERN = 34; // Ellen; weiter weg stehen keine Namen
  let sichtbar = []; // Figuren, deren Namen gerade gezeigt werden dürfen
  /** Viermal je Sekunde: wer nah ist und nicht hinter einer Mauer steht */
  function suche() {
    const f = gang().zustand.figuren,
      m = f[ICH],
      g = gang().kern.gelaende;
    sichtbar = spiegel.leute
      .filter((l) => !l.ich && f[l.id])
      .map((l) => ({ ...l, weit: Math.hypot(f[l.id].x - m.x, f[l.id].y - m.y) }))
      .filter((l) => l.weit < FERN)
      .sort((a, b) => a.weit - b.weit)
      .slice(0, 12)
      .filter(({ id, weit }) => {
        const { x, y, z } = f[id];
        for (let s = 1; s < weit - 1; s++) {
          const u = s / weit;
          if (g.stoesst(m.x + (x - m.x) * u, m.y + (y - m.y) * u, m.z + (z - m.z) * u + 3, { r: 0.05, h: 0.1 })) return false; // prettier-ignore
        }
        return true;
      });
    for (const [id, t] of tafeln)
      if (!sichtbar.some((l) => l.id === id)) {
        t.e.remove();
        tafeln.delete(id);
      }
    for (const l of sichtbar) {
      if (!tafeln.has(l.id)) {
        const name = neu('b'),
          wort = neu('span'),
          e = neu('div', 'er-namensschild', wort, name);
        schilder.append(e);
        tafeln.set(l.id, { e, name, wort, bis: 0 });
      }
      const t = tafeln.get(l.id);
      schreibe(t.name, l.name);
      t.wort.hidden = performance.now() > t.bis;
    }
  }
  /** In jedem Bild: das Schild bleibt über dem Kopf */
  function bild({ auge, d, neige, weite }) {
    const [sd, cd, sn, cn] = [Math.sin(d), Math.cos(d), Math.sin(neige), Math.cos(neige)],
      a = Math.tan(weite / 2),
      f = gang()?.zustand.figuren;
    for (const [id, t] of tafeln) {
      const p = f?.[id];
      if (!p) continue;
      const dx = p.x - auge[0],
        dh = p.z + (p.tut && !/gruessen|stab/.test(p.tut.was) ? 2.9 : 4.15) - auge[1],
        dy = p.y - auge[2],
        vor = dx * sd + dy * cd,
        tief = vor * cn + dh * sn;
      t.e.hidden = tief < 0.8;
      if (t.e.hidden) continue;
      const x = ((1 + (dy * sd - dx * cd) / (tief * a * (W / H))) / 2) * W,
        y = ((1 - (dh * cn - vor * sn) / (tief * a)) / 2) * H;
      t.e.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
    }
  }

  return {
    ereignis(e) {
      const { figuren } = gang().zustand,
        zeit = performance.now();
      if (e.art === 'sagt') {
        const nah = !e.wer || e.wer === ICH || (figuren[e.wer] && Math.hypot(figuren[e.wer].x - figuren[ICH].x, figuren[e.wer].y - figuren[ICH].y) < FERN); // prettier-ignore
        const dauer = e.satz in WORTE || e.satz === 'gruss' ? 3400 : 5200;
        // Frage und Antwort hört nur, wer in der Nähe der Wache ist, um die es geht.
        const p = POSTEN[spiegel.wache.naechster];
        if (!e.wer && Math.hypot(p.x - figuren[ICH].x, p.y - figuren[ICH].y) > 60) return;
        if (nah) spruch = { satz: e.satz, wer: e.wer, bis: zeit + dauer };
        const t = tafeln.get(e.wer);
        if (t) {
          schreibe(t.wort, satz(e.satz)?.he ?? '');
          t.wort.hidden = false;
          t.bis = zeit + dauer;
        }
      } else if (e.art === 'vorbei' && e.wer === ICH) {
        gang().gewand(false);
        const text = e.wie === 'gegruesst' ? null : e.wie === 'geweckt' && !geschlagen ? null : LAGEN['geht-weiter'](e);
        wie = text && { ...text, bis: zeit + 7000 };
        geschlagen = false;
      } else if (e.art === 'geweckt' && e.wer === ICH) {
        geschlagen = !e.sanft;
        if (geschlagen && !ruhe) gang().gewand(true);
      } else if (e.art === 'kommt' && e.wer === ICH) gang().blicke(figuren.f1);
      else if (e.art === 'vor-dir' && e.wer === ICH) gang().blicke(figuren[AUFSEHER]);
      else if (e.art === 'erkannt' && spiegel.will.ich === AUFSEHER) gang().blicke(figuren[e.wer]);
      else return;
      zeige();
    },
    zeige() {
      zeige();
      if (gang()) (begruesse(), suche());
    },
    bild,
    stand(s) {
      unterbrochen = s === 'unterbrochen';
      stockt = s === 'stockt';
      zeige();
    },
    entferne() {
      schilder.remove();
      aufgabe.entferne();
    },
  };
}
