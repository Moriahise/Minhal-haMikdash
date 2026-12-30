// Ein gemeinsamer Raum auf dem Bildschirm: der Aufgabenkasten wie in den Rollen für einen allein, dazu wer da ist, die
// Einladung, feste Sätze und die Namen über den Köpfen. Was darin steht, liefert die Art des Raums: raumart-wache.js oder
// raumart-moked.js. Was geschieht, entscheidet der Raum (netz/raum.js); den Stand hält netz/spiegel.js.
import { WORTE, satz as wort } from '../../kern/rollen/wachraum.js';
import { ICH } from '../../netz/spiegel.js';
import { H, W } from '../../ui/karte.js';
import { toast } from '../../simulation/engine.js';
import { neu, schreibe, setze } from '../betrachten/hilfen.js';
import { erzeugeAufgabe } from './aufgabe.js';

/** Von m aus gesehen, damit man weiß, wohin man sich drehen muss; ist er weit weg, was er tut */
function wo(m, f, tut) {
  const [dx, dy] = [f.x - m.x, f.y - m.y];
  if (Math.hypot(dx, dy) > 20) return ` und ${tut}`;
  const vor = dx * Math.sin(m.d) + dy * Math.cos(m.d),
    rechts = dy * Math.sin(m.d) - dx * Math.cos(m.d);
  if (Math.abs(vor) > Math.abs(rechts)) return vor > 0 ? ', vor dir' : ', hinter dir';
  return rechts > 0 ? ', rechts von dir' : ', links von dir';
}
/** In Ellen */
export const abstand = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/**
 * Wer eine Einladung öffnet, sieht zuerst, worum es geht; verbunden wird erst, wenn man mitwachen will. Ebenso, wenn der Raum
 * nicht zu erreichen ist oder schließt: Dann steht hier, warum, und ein Knopf versucht es noch einmal. Ohne ja() steht nur
 * da, was gerade geschieht, und man kann es abbrechen.
 */
export function erzeugeEinladung({ eltern, ja, nein, was }) {
  const aufgabe = erzeugeAufgabe({ eltern, tue: (was) => (was === 'ja' ? ja() : nein()) });
  const zeige = () =>
    aufgabe.zeige({
      lage: 'einladung',
      zweiteAufschrift: 'Erst umsehen',
      ...was,
      knopf: ja ? 'ja' : null,
      zweiter: 'nein',
      zweiterLeise: true,
    });
  zeige();
  return { zeige, ereignis() {}, entferne: aufgabe.entferne };
}

/**
 * @param o.art NACHTWACHE oder MOKEDNACHT; art.spiele({ spiegel, gang, ruhe, heisst }) liefert für den Kasten:
 *   inhalt(lage)  Angaben für aufgabe.zeige() · tue(kommando) · dunkel(lage)  wie dunkel das Bild ist, oder false
 *   spricht(wer, satz)  »Du sagst:« · satz(kennung)  eigene Sätze · ereignis(e, figuren)  true, wenn es ihn anging
 *   hoert(e, ich), stumm(e)  ob ein Satz bis hierher zu hören ist, und ob er nicht in den Kasten gehört
 * @param o.spiegel aus netz/spiegel.js
 * @param o.gang () => aus gehen.js
 * @param o.ruhe () => Name des Tages, an dem keine Fackel getragen wird, sonst null
 * @param o.ladeEin () => void: teilt den Link
 */
export function erzeugeGemeinsam({ art, eltern, spiegel, gang, ruhe, ladeEin }) {
  const wer = neu('span', 'er-raum-wer'),
    sagen = neu('button', 'er-raum-knopf', 'Sagen'),
    ein = neu('button', 'er-raum-knopf', 'Einladen'),
    kopf = neu('div', 'er-raum', wer, sagen, ein),
    worte = neu('div', 'er-worte'),
    schilder = neu('div', 'er-namen');
  const aufgabe = erzeugeAufgabe({ eltern, tue, kopf }),
    { schleier } = aufgabe,
    tafeln = new Map(); // Figur → { e, name, wort, bis }
  const heisst = (id) => spiegel.leute.find((l) => l.id === id)?.name,
    spiel = art.spiele({ spiegel, gang, ruhe, heisst }),
    satz = (s) => spiel.satz?.(s) ?? wort(s);
  let spruch = null, // { satz, wer, bis }
    unterbrochen = false,
    stockt = false,
    dunkel = false,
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
    spiel.tue(was);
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
      if (!l.ich) toast(`${l.name} ist da${wo(m, f[l.id], art.tut(l))}.`);
    }
  }
  function zeige() {
    const w = spiegel.wache;
    if (!w || !gang()) return;
    const l = spiegel.lage,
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
    const soll = spiel.dunkel(l);
    if (soll !== dunkel) schleier.stelle((dunkel = soll) || 0, soll ? (soll > 0.95 ? 0.9 : 2.2) : 0.7);
    if (unterbrochen)
      return aufgabe.zeige({
        lage: 'unterbrochen',
        text: 'Die Verbindung ist unterbrochen. Dein Platz bleibt zwei Minuten frei, wir versuchen es weiter.',
        quelle: art.solange,
        knopf: null,
      });
    const t = spiel.inhalt(l),
      s = spruch && zeit < spruch.bis ? satz(spruch.satz) : null;
    aufgabe.zeige({
      ...t,
      lage: l.lage,
      ...(s && { text: spiel.spricht(spruch.wer, spruch.satz), he: s.he, de: s.de, quelle: s.quelle ?? '' }),
      frist: l.frist,
    });
  }

  // ---------- Namen über den Köpfen ----------
  const FERN = 34, // Ellen; weiter weg stehen keine Namen
    hoch = { sitzen: 2.9, hinsetzen: 2.9, aufstehen: 2.9, schlafen: 2.9, liegen: 1.9 }; // so hoch reicht der Kopf
  let sichtbar = []; // Figuren, deren Namen gerade gezeigt werden dürfen
  /** Viermal je Sekunde: wer nah ist und nicht hinter einer Mauer steht */
  function suche() {
    const f = gang().zustand.figuren,
      m = f[ICH],
      g = gang().kern.gelaende;
    sichtbar = spiegel.leute
      .filter((l) => !l.ich && f[l.id] && !f[l.id].verborgen)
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
        dh = p.z + (hoch[p.tut?.was] ?? 4.15) - auge[1],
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
        const ich = figuren[ICH];
        if (spiel.hoert && !spiel.hoert(e, ich)) return;
        const nah = !e.wer || e.wer === ICH || (figuren[e.wer] && abstand(figuren[e.wer], ich) < FERN),
          bis = zeit + (e.satz in WORTE || e.satz === 'gruss' ? 3400 : 5200);
        if (nah && !spiel.stumm?.(e)) spruch = { satz: e.satz, wer: e.wer, bis };
        if (nah) spiel.ereignis(e, figuren);
        const t = tafeln.get(e.wer);
        if (t) {
          schreibe(t.wort, satz(e.satz)?.he ?? '');
          t.wort.hidden = false;
          t.bis = bis;
        }
      } else if (!spiel.ereignis(e, figuren)) return;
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
