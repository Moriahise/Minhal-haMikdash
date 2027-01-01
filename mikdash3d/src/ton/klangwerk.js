// Verbindet die berechneten Klänge in einem Web-Audio-Kontext: Stimmen, Hall und Nachtluft. Läuft genauso in einem
// OfflineAudioContext; so kann die Prüfung jedes Geräusch messen.
//
// Weg jeder Stimme: Puffer → Höhenfilter → Lautstärke → links/rechts → Summe, und vom Höhenfilter ein Anteil → Hall.
// Richtung und Entfernung rechnet raum.js; das ist auf dem Telefon viel billiger als ein PannerNode je Quelle und
// verschiebt nichts ganz auf ein Ohr.
import { GEHEN, LAUFEN } from '../kern/kern.js';
import { SCHALL, abnahme, grenzfrequenz, ortung, RAEUME } from './raum.js';
import { rechne as sofort } from './rechner.js';

export const DAUERND = 10, // Fackeln und Feuer zugleich hörbar
  EINMALIG = 5; // Schritte, Stoß, Tor … zugleich, dazu eines, das gerade verdrängt wird; zusammen höchstens 16
const SEITE = 0.75, // auch das abgewandte Ohr hört noch etwas
  RATE = 24000, // für lange Klänge: 12 kHz genügen, halber Speicher
  GROB = new Set([
    'fackel',
    'feuer',
    'wind',
    'tor',
    'torauf',
    'rad',
    'wasser',
    'hahn',
    'magrefa',
    'tekia',
    'tekiot',
    'schofar',
  ]),
  FASSUNGEN = 7; // verschiedene Schritte je Untergrund und Gangart

/** pegel: Spitze (Einmalgeräusche) oder RMS × 10 (Schleifen) in der Entfernung »nah«; hall: Anteil im Raum */
const ARTEN = {
  fackel: { pegel: 0.16, nah: 3, reich: 75, hall: 0.35 },
  feuer: { pegel: 0.42, nah: 9, reich: 280, hall: 0.4 },
  schritt: { pegel: 0.13, nah: 3.5, reich: 55, hall: 0.11 }, // bloße Füße: leise, und kaum Nachhall
  stab: { pegel: 0.42, nah: 4, reich: 170, hall: 0.6 },
  wasser: { pegel: 0.34, nah: 5, reich: 90, hall: 0.6 },
  tuch: { pegel: 0.16, nah: 4, reich: 60, hall: 0.3 },
  rad: { pegel: 0.42, nah: 6, reich: 320, hall: 0.55 },
  tor: { pegel: 0.6, nah: 12, reich: 600, hall: 0.6 },
  torauf: { pegel: 0.5, nah: 12, reich: 600, hall: 0.6 },
  hahn: { pegel: 0.2, nah: 60, reich: 1500, hall: 0.9 },
  magrefa: { pegel: 0.75, nah: 14, reich: 900, hall: 0.8 },
  tekia: { pegel: 0.5, nah: 12, reich: 900, hall: 0.7 },
  tekiot: { pegel: 0.5, nah: 12, reich: 900, hall: 0.7 },
  schofar: { pegel: 0.6, nah: 12, reich: 1000, hall: 0.7 },
  grille: { pegel: 0.012, nah: 60, reich: 400, hall: 0.3 },
};
const DAUER = new Set(['fackel', 'feuer']);
const WIND = 0.028, // RMS × 10 in tiefer Nacht unter freiem Himmel
  // wie viel davon in den Raum dringt
  LUFT = { berg: 1, nashim: 0.9, asara: 0.85, halle: 0.65, ulam: 0.4, moked: 0.12, heichal: 0.1 };

/** Gerade bis 0,7, darüber weich begrenzt: Auch viele Geräusche zugleich übersteuern nicht. */
const KENNLINIE = Float32Array.from({ length: 4097 }, (_, i) => {
  const x = (i / 2048 - 1) * 2,
    a = Math.abs(x);
  return a < 0.7 ? x : Math.sign(x) * (0.7 + 0.28 * Math.tanh((a - 0.7) / 0.28));
});

/**
 * @param ctx AudioContext oder OfflineAudioContext
 * @param o.zufall Zufallszahlen 0 … 1
 * @param o.rechne (auftrag, fertig) => void: berechnet einen Klang, siehe rechner.js
 * takt() etwa zwölfmal je Sekunde aufrufen: Er wählt die nächsten Quellen aus und führt Richtung und Entfernung nach.
 */
export function erzeugeKlangwerk(
  ctx,
  { zufall = Math.random, rechne = (auftrag, fertig) => fertig(sofort(auftrag)) } = {},
) {
  let knoten = 0;
  const neu = (k) => (knoten++, k),
    weg = (...l) => {
      for (const k of l) {
        k.disconnect();
        knoten--;
      }
    };
  const pegel = (wert) => {
    const g = neu(ctx.createGain());
    g.gain.value = wert;
    return g;
  };
  /** Weich nachführen; tut nichts, wenn sich nichts geändert hat */
  const ziele = new WeakMap();
  function fuehre(param, wert, traege) {
    const alt = ziele.get(param);
    if (alt !== undefined && Math.abs(alt - wert) <= 0.005 * Math.abs(alt)) return;
    ziele.set(param, wert);
    param.setTargetAtTime(wert, ctx.currentTime, traege);
  }
  const setze = (param, wert) => {
    ziele.set(param, wert);
    param.value = wert;
  };

  const summe = pegel(0),
    decke = neu(ctx.createWaveShaper()),
    hallweg = pegel(1);
  decke.curve = KENNLINIE;
  summe.connect(decke).connect(ctx.destination);
  hallweg.channelCount = 1;
  hallweg.channelCountMode = 'explicit';

  // ---- Klänge: einmal bestellt, dann aus dem Vorrat; bis sie berechnet sind, gibt puffer() null ----

  const vorrat = new Map(); // Name → AudioBuffer oder null, solange gerechnet wird
  function puffer(name, art, wie) {
    if (!vorrat.has(name)) {
      const rate = GROB.has(art) ? RATE : ctx.sampleRate;
      vorrat.set(name, null);
      rechne({ art, rate, wie, saat: Math.floor(zufall() * 2 ** 32) }, (kanaele) => {
        const b = ctx.createBuffer(kanaele.length, kanaele[0].length, rate);
        kanaele.forEach((d, i) => b.getChannelData(i).set(d));
        vorrat.set(name, b);
      });
    }
    return vorrat.get(name);
  }
  let letzte = 0;
  function schrittpuffer(grund = 'stein', tempo = GEHEN) {
    const eile = tempo > (GEHEN + LAUFEN) / 2 ? 1 : 0,
      alle = Array.from({ length: FASSUNGEN }, (_, i) =>
        puffer(`schritt ${grund} ${eile} ${i}`, 'schritt', { grund, eile }),
      );
    // Nie zweimal nacheinander derselbe Schritt
    letzte = (letzte + 1 + Math.floor(zufall() * (FASSUNGEN - 1))) % FASSUNGEN;
    return alle[letzte] ?? alle.find(Boolean) ?? null;
  }
  /** Was plötzlich gebraucht wird, liegt vorher bereit. */
  function bereite() {
    schrittpuffer();
    for (const art of ['stab', 'rad', 'tor', 'torauf', 'grille', 'hahn']) puffer(art, art);
  }

  // ---- Hall: ein Faltungsknoten; nur beim Wechsel des Ortes laufen kurz zwei ----

  let raum = 'berg';
  const hallen = new Map(); // Raum → { ein, faltung, bis }
  function stelleHall() {
    const t = ctx.currentTime,
      antwort = puffer('hall ' + raum, 'hall', raum);
    if (!antwort) return; // bis dahin gilt der alte Hall
    if (!hallen.has(raum)) {
      const ein = pegel(0),
        faltung = neu(ctx.createConvolver());
      faltung.normalize = false;
      faltung.buffer = antwort;
      hallweg.connect(ein).connect(faltung).connect(summe);
      hallen.set(raum, { ein, faltung, bis: Infinity });
    }
    for (const [name, h] of hallen) {
      fuehre(h.ein.gain, name === raum ? 1 : 0, 0.12);
      if (name === raum) h.bis = Infinity;
      else if (h.bis === Infinity) h.bis = t + RAEUME[name].dauer + 1.2;
      else if (t > h.bis) {
        hallweg.disconnect(h.ein);
        weg(h.ein, h.faltung);
        hallen.delete(name);
      }
    }
  }

  // ---- Stimmen ----

  const ohr = { x: 0, y: 0, z: 0, d: 0 },
    stimmen = new Set();
  const lage = (s) => {
    const a = ARTEN[s.art],
      { weit, seite, hinten } = ortung(ohr, s.ort),
      ab = abnahme(weit, a.nah, a.reich);
    return {
      weit,
      laut: a.pegel * s.laut * ab,
      // Der Nachhall füllt den Raum und nimmt mit der Entfernung langsamer ab als der gerade Schall.
      hall: a.pegel * s.laut * a.hall * Math.sqrt(ab),
      seite: seite * SEITE,
      hoehen: grenzfrequenz(weit, hinten),
    };
  };
  function beginne(art, ort, laut, buffer, { schnell = 1, dauernd = false } = {}) {
    const s = { art, ort, laut, dauernd, aus: false },
      l = lage(s),
      ab = ctx.currentTime;
    s.puffer = neu(ctx.createBufferSource());
    s.filter = neu(ctx.createBiquadFilter());
    s.pegel = pegel(0);
    s.hall = pegel(0);
    s.seite = ctx.createStereoPanner ? neu(ctx.createStereoPanner()) : null;
    s.puffer.buffer = buffer;
    s.puffer.playbackRate.value = schnell;
    s.filter.type = 'lowpass';
    s.filter.Q.value = 0;
    setze(s.filter.frequency, l.hoehen);
    s.puffer.connect(s.filter).connect(s.pegel);
    s.filter.connect(s.hall).connect(hallweg);
    if (s.seite) {
      setze(s.seite.pan, l.seite);
      s.pegel.connect(s.seite).connect(summe);
    } else s.pegel.connect(summe);
    s.puffer.onended = () => {
      weg(...[s.puffer, s.filter, s.pegel, s.hall, s.seite].filter(Boolean));
      stimmen.delete(s);
    };
    if (dauernd) {
      s.puffer.loop = true;
      fuehre(s.pegel.gain, l.laut, 0.25);
      fuehre(s.hall.gain, l.hall, 0.25);
      s.puffer.start(ab, zufall() * buffer.duration);
    } else {
      setze(s.pegel.gain, l.laut);
      setze(s.hall.gain, l.hall);
      s.puffer.start(ab + l.weit / SCHALL); // der Schall braucht seine Zeit
    }
    stimmen.add(s);
    return s;
  }
  function beende(s, traege = 0.08) {
    if (s.aus) return;
    s.aus = true;
    fuehre(s.pegel.gain, 0, traege);
    fuehre(s.hall.gain, 0, traege);
    s.puffer.stop(ctx.currentTime + traege * 9);
  }
  const zahl = (dauernd) => [...stimmen].filter((s) => s.dauernd === dauernd).length;

  /** Alle gemeldeten Fackeln und Feuer; hörbar sind davon nur die, die am stärksten ankommen. */
  const quellen = new Map(); // id → { art, ort, laut, stimme }
  function waehle() {
    const reihe = [];
    for (const q of quellen.values()) {
      // Was schon klingt, wird bevorzugt, sonst wechselten zwei gleich weite Fackeln ständig.
      q.wert = lage(q).laut * (q.stimme ? 1.3 : 1);
      if (q.wert > 2e-4) reihe.push(q);
    }
    reihe.sort((a, b) => b.wert - a.wert);
    const darf = new Set(reihe.slice(0, DAUERND));
    for (const q of quellen.values())
      if (q.stimme && !darf.has(q)) {
        beende(q.stimme);
        q.stimme = null;
      }
    let frei = DAUERND - zahl(true);
    for (const q of darf)
      if (!q.stimme && puffer(q.art, q.art) && frei-- > 0) {
        const schnell = 0.94 + 0.12 * zufall();
        q.stimme = beginne(q.art, q.ort, q.laut, puffer(q.art, q.art), { dauernd: true, schnell });
      }
  }

  // ---- Nachtluft ----

  let nacht = 0,
    luft = null, // { puffer: [], seiten: [], pegel }
    boe = 0,
    zirpt = 0; // wann die nächste Grille ruft
  function stelleLuft() {
    const t = ctx.currentTime,
      soll = WIND * nacht * LUFT[raum];
    const b = soll ? puffer('wind', 'wind') : null;
    if (b && !luft) {
      const g = pegel(0);
      luft = { pegel: g, teile: [g], quellen: [] };
      g.connect(summe);
      // Zweimal dieselbe Schleife an verschiedenen Stellen: Der Wind kommt von keiner bestimmten Seite.
      for (const seite of [-0.7, 0.7]) {
        const p = neu(ctx.createBufferSource());
        p.buffer = b;
        p.loop = true;
        p.playbackRate.value = 0.96 + 0.08 * zufall();
        if (ctx.createStereoPanner) {
          const s = neu(ctx.createStereoPanner());
          s.pan.value = seite;
          p.connect(s).connect(g);
          luft.teile.push(s);
        } else p.connect(g);
        p.start(t, zufall() * b.duration);
        luft.quellen.push(p);
      }
    }
    if (luft && !luft.aus) {
      boe = Math.max(-0.6, Math.min(0.6, boe * 0.995 + (zufall() - 0.5) * 0.06));
      fuehre(luft.pegel.gain, soll * (1 + boe), soll ? 0.8 : 0.3);
      if (!soll) {
        const alt = luft;
        alt.aus = true;
        for (const p of alt.quellen) p.stop(t + 3);
        alt.quellen[0].onended = () => {
          weg(...alt.teile, ...alt.quellen);
          if (luft === alt) luft = null;
        };
      }
    }
    if (nacht < 0.5 || LUFT[raum] < 0.2) zirpt = 0;
    else if (!zirpt) zirpt = t + 3 + 9 * zufall();
    else if (t > zirpt) {
      zirpt = t + 9 + 26 * zufall();
      const w = 2 * Math.PI * zufall(),
        weit = 60 + 90 * zufall(),
        ort = { x: ohr.x + weit * Math.sin(w), y: ohr.y + weit * Math.cos(w), z: ohr.z };
      spiele('grille', { ...ort, laut: nacht * LUFT[raum] });
      vorrat.delete('grille'); // die nächste ruft anders
      puffer('grille', 'grille');
    }
  }

  function spiele(art, { x, y, z = ohr.z, laut = 1, grund, tempo }) {
    if (!ARTEN[art] || DAUER.has(art) || !(laut > 0)) return false;
    const probe = lage({ art, ort: { x, y, z }, laut }).laut;
    if (probe < 2e-4) return false; // zu weit weg
    const geht = art === 'schritt',
      klang = geht ? schrittpuffer(grund, tempo) : puffer(art, art);
    if (!klang || zahl(false) > EINMALIG) return false;
    if (zahl(false) === EINMALIG) {
      // Voll: Das leiseste weicht, wenn das neue lauter ist.
      const leise = [...stimmen].filter((s) => !s.dauernd && !s.aus).sort((p, q) => lage(p).laut - lage(q).laut)[0];
      if (!leise || lage(leise).laut >= probe) return false;
      beende(leise, 0.006);
    }
    // Jeder Schritt fällt etwas anders aus; wer schneller geht, tritt fester auf.
    if (geht) laut *= (0.78 + 0.44 * zufall()) * Math.max(0.35, Math.min(1.9, 0.4 + (0.6 * (tempo ?? GEHEN)) / GEHEN));
    beginne(art, { x, y, z }, laut, klang, { schnell: geht ? 0.93 + 0.14 * zufall() : 1 });
    return true;
  }

  bereite();
  return {
    hoerer(x, y, z, d) {
      Object.assign(ohr, { x, y, z, d });
    },
    quelle(id, was) {
      const alt = quellen.get(id);
      if (!DAUER.has(was?.art) || (alt && alt.art !== was.art)) {
        if (alt?.stimme) beende(alt.stimme, 0.15);
        quellen.delete(id);
        if (!DAUER.has(was?.art)) return;
      }
      const { art, x, y, z = 0, laut = 1 } = was,
        q = quellen.get(id) ?? { art, stimme: null };
      q.ort = { x, y, z };
      q.laut = laut;
      if (q.stimme) Object.assign(q.stimme, { ort: q.ort, laut });
      quellen.set(id, q);
    },
    einmal: spiele,
    /** Seltene Klänge rechnen, ehe man sie braucht */
    halteBereit(art) {
      if (ARTEN[art] && !DAUER.has(art)) puffer(art, art);
    },
    /** Ist er gerechnet? */
    liegtBereit: (art) => !!vorrat.get(art),
    umgebung({ nacht: n = nacht, raum: r = raum } = {}) {
      nacht = Math.max(0, Math.min(1, n));
      if (RAEUME[r]) raum = r;
    },
    takt() {
      stelleHall();
      waehle();
      stelleLuft();
      for (const s of stimmen) {
        if (s.aus) continue;
        const l = lage(s),
          traege = s.dauernd && ctx.currentTime - (s.ab ??= ctx.currentTime) < 0.8 ? 0.25 : 0.05;
        fuehre(s.pegel.gain, l.laut, traege);
        fuehre(s.hall.gain, l.hall, traege);
        // In kleinen Stufen statt gleitend: Ein gleitendes Filter rechnet der Browser für jeden Abtastwert neu aus.
        if (Math.abs(l.hoehen / ziele.get(s.filter.frequency) - 1) > 0.05) setze(s.filter.frequency, l.hoehen);
        if (s.seite) fuehre(s.seite.pan, l.seite, 0.05);
      }
    },
    /** Gesamtlautstärke; traege = Zeitkonstante des Übergangs in Sekunden */
    pegel(wert, traege = 0.05) {
      fuehre(summe.gain, wert * 0.5, traege); // × 0,5: Die Kennlinie umfasst −2 … 2.
    },
    get stand() {
      return { knoten, dauernd: zahl(true), einmalig: zahl(false), quellen: quellen.size };
    },
  };
}
