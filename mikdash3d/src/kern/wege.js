// Wege für Figuren auf dem Gelände (gelaende.js), dazu das Ausweichen voreinander. Reine Rechnung ohne Seite und Grafik.
//
// Über den Berg liegt ein Netz von Wegpunkten, einer je zwei Ellen im Quadrat: dort, wo in seinem Feld am meisten Platz
// ist. Verbunden sind Nachbarn, zwischen denen man gerade gehen kann. Gesucht wird mit A*; Entfernungen zu wenigen festen
// Marken, einmal beim Aufbau berechnet, halten die Suche kurz. Danach wird geglättet. Wer wo stehen darf, steht hier nicht.
import { BERG, SCHILOACH, STRASSE } from '../mikdash/masse.js';
import { MENSCH } from './gelaende.js';

const FELD = 2, // Ellen
  X0 = BERG.x0 - 7,
  Y0 = BERG.y0 - 7,
  NX = Math.ceil((BERG.x1 + 7 - X0) / FELD),
  NY = Math.ceil((BERG.y1 + 9 - Y0) / FELD),
  N = NX * NY,
  LUFT = MENSCH.r + 0.05, // damit zwischen zwei geprüften Stellen niemand anstößt
  WEIT = 2, // ab diesem Abstand stört eine Mauer nicht mehr
  SCHEU = 0.8, // so viel länger gilt ein Weg dicht an der Mauer
  TASTEN = 0.25, // Abstand der geprüften Stellen
  MARKEN = 7,
  INSEL = 20, // so wenige Wegpunkte in einem engen Winkel zählen nur, wenn sonst keiner zu erreichen ist
  EILE = 1.05, // unter gleich guten Wegen geradewegs zum Ziel; kostet höchstens fünf Hundertstel an Länge
  SCHWELLE = [190, 392], // oberste Stufe vor dem östlichen Chulda-Tor
  NAH = 3.5; // so weit darf ein Ziel in einem Hindernis stecken (Kammertür, Gerät), damit der Platz davor gilt
// Nachbarn, je zwei gegenüberliegende hintereinander
const RICHTUNG = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [1, 1],
  [-1, -1],
  [-1, 1],
  [1, -1],
];

/** Das Netz in einem Zug */
export function erzeugeWege(G) {
  const bau = baueWege(G);
  for (;;) {
    const { done, value } = bau.next();
    if (done) return value;
  }
}
/** Das Netz in vielen kleinen Schritten, damit dabei kein Bild stockt; der letzte liefert die fertigen Wege. */
export function* baueWege(G) {
  const px = new Float32Array(N), // Wegpunkt des Feldes
    py = new Float32Array(N),
    pz = new Float32Array(N),
    enge = new Float32Array(N), // Gewicht: 1 im Freien, mehr an Mauern; 0 = kein Wegpunkt
    offen = new Uint8Array(N), // im ganzen Feld ist Platz und der Boden eben
    kanten = new Uint8Array(N), // Bit i: der Weg in RICHTUNG[i] ist frei
    teil = new Int32Array(N).fill(-1); // zusammenhängende Gebiete
  const feld = (x, y) => {
    const i = Math.floor((x - X0) / FELD),
      j = Math.floor((y - Y0) / FELD);
    return i < 0 || j < 0 || i >= NX || j >= NY ? -1 : j * NX + i;
  };

  const gewicht = (d) => 1 + (SCHEU * Math.max(0, WEIT - d)) / (WEIT - MENSCH.r);

  // ---------- Aufbau ----------
  // Zeilen als eigene Funktionen: In einem Generator selbst rechnet der Browser langsamer.
  const setzePunkte = (j) => {
    for (let i = 0; i < NX; i++) {
      const k = j * NX + i,
        x = X0 + (i + 0.5) * FELD,
        y = Y0 + (j + 0.5) * FELD,
        z = G.boden(x, y);
      let d = G.platz(x, y, z, 2.1); // halbe Diagonale des Feldes und der Halbmesser
      if (d < -1.5) continue; // Feld liegt ganz in einer Mauer
      if (d === 2.1) {
        offen[k] = 1;
        for (const s of [-1, 1]) for (const t of [-1, 1]) if (Math.abs(G.boden(x + s, y + t) - z) > 0.3) offen[k] = 0;
      }
      let bx = x,
        by = y;
      if (d < WEIT)
        for (const s of [0, -0.7, 0.7])
          for (const t of [0, -0.7, 0.7]) {
            const e = s || t ? G.platz(x + s, y + t, G.boden(x + s, y + t), 2.1) : d;
            if (e > d + 0.01) {
              d = e;
              bx = x + s;
              by = y + t;
            }
          }
      if (d < LUFT) continue;
      px[k] = bx;
      py[k] = by;
      pz[k] = G.boden(bx, by);
      enge[k] = gewicht(d);
    }
  };

  /** Höhe des Absatzes zwischen zwei nahen Stellen, auf ein Tausendstel eingegrenzt (auf der Rampe steigt der Rand mit) */
  function kante(ax, ay, bx, by) {
    let a = G.boden(ax, ay),
      b = G.boden(bx, by);
    for (let i = 0; i < 9; i++) {
      const mx = (ax + bx) / 2,
        my = (ay + by) / 2,
        m = G.boden(mx, my);
      if (Math.abs(m - a) < Math.abs(m - b)) [ax, ay, a] = [mx, my, m];
      else [bx, by, b] = [mx, my, m];
    }
    return Math.abs(a - b);
  }
  /**
   * Geht man von a nach b gerade? Liefert die Länge, an engen Stellen schwerer gewogen, oder Infinity.
   * Durch offene Felder geht es in einem Zug, sonst wird alle Viertelelle getastet und jede Elle der Platz gemessen.
   * Wird es teurer als hoechstens, ist die Antwort ebenfalls Infinity.
   */
  function linie(ax, ay, bx, by, r = LUFT, hoechstens = 1e9) {
    const lang = Math.sqrt((bx - ax) * (bx - ax) + (by - ay) * (by - ay));
    if (lang < 1e-9) return 0;
    const ux = (bx - ax) / lang,
      uy = (by - ay) / lang;
    let s = 0,
      x = ax,
      y = ay,
      z = G.boden(ax, ay),
      k = feld(x, y),
      kosten = 0,
      w = 1, // Gewicht der letzten Stelle
      nr = 0;
    while (s < lang) {
      let schritt = TASTEN;
      if (k >= 0 && offen[k]) {
        const i = k % NX,
          j = (k - i) / NX,
          tx = ux > 0 ? (X0 + (i + 1) * FELD - x) / ux : ux < 0 ? (X0 + i * FELD - x) / ux : Infinity,
          ty = uy > 0 ? (Y0 + (j + 1) * FELD - y) / uy : uy < 0 ? (Y0 + j * FELD - y) / uy : Infinity,
          rand = Math.max(0, Math.min(tx, ty));
        // Liegt dahinter ein Feld auf anderer Höhe, wird kurz vor dem Rand noch einmal gemessen: Dort kann eine Kante sein.
        const v = feld(x + ux * (rand + 1e-4), y + uy * (rand + 1e-4)),
          eben = v >= 0 && offen[v] && Math.abs(pz[v] - pz[k]) < 0.4;
        schritt = eben || rand < 0.002 ? rand + 1e-4 : rand - 0.001;
        if (eben && s + schritt < lang) {
          kosten += schritt;
          if (kosten > hoechstens) return Infinity;
          s += schritt;
          x = ax + ux * s;
          y = ay + uy * s;
          k = v;
          z = NaN;
          continue;
        }
        if (z !== z) z = G.boden(x, y);
      }
      const s1 = Math.min(lang, s + schritt),
        vorX = x,
        vorY = y;
      kosten += (s1 - s) * w;
      if (kosten > hoechstens) return Infinity;
      s = s1;
      x = s === lang ? bx : ax + ux * s;
      y = s === lang ? by : ay + uy * s;
      k = feld(x, y);
      const zn = G.boden(x, y);
      if (Math.abs(zn - z) > 0.55 && kante(vorX, vorY, x, y) > MENSCH.stufe + 1e-6) return Infinity;
      z = zn;
      if (k >= 0 && offen[k]) w = 1;
      else {
        const messen = nr++ % 4 === 0,
          d = G.platz(x, y, z, messen ? WEIT : r);
        if (d < r - 1e-5) return Infinity;
        if (messen) w = gewicht(d);
      }
    }
    return kosten;
  }

  const verbinde = (j) => {
    for (let i = 0; i < NX; i++) {
      const k = j * NX + i;
      if (!enge[k]) continue;
      for (let a = 0; a < 8; a += 2) {
        const u = i + RICHTUNG[a][0],
          v = j + RICHTUNG[a][1];
        if (u < 0 || u >= NX || v >= NY) continue;
        const l = v * NX + u;
        if (!enge[l]) continue;
        if ((offen[k] && offen[l] && Math.abs(pz[k] - pz[l]) < 0.4) || linie(px[k], py[k], px[l], py[l]) < Infinity) {
          kanten[k] |= 1 << a;
          kanten[l] |= 2 << a;
        }
      }
    }
  };
  for (const zeile of [setzePunkte, verbinde])
    for (let j = 0; j < NY; j++) {
      yield;
      zeile(j);
    }
  const NEBEN = RICHTUNG.map(([u, v]) => v * NX + u);
  const laenge = (k, l) => {
    const dx = px[k] - px[l],
      dy = py[k] - py[l];
    return (Math.sqrt(dx * dx + dy * dy) * (enge[k] + enge[l])) / 2;
  };
  // zusammenhängende Gebiete, das größte trägt die Marken
  const stapel = new Int32Array(N),
    umfang = []; // Wegpunkte je Gebiet
  let gross = -1,
    groesse = 0;
  for (let k = 0, nr = 0; k < N; k++) {
    if (!enge[k] || teil[k] >= 0) continue;
    let ende = 1;
    stapel[0] = k;
    teil[k] = nr;
    for (let i = 0; i < ende; i++)
      for (let a = 0; a < 8; a++) {
        const l = stapel[i] + NEBEN[a];
        if (kanten[stapel[i]] & (1 << a) && teil[l] < 0) {
          teil[l] = nr;
          stapel[ende++] = l;
        }
      }
    umfang[nr] = ende;
    if (ende > groesse) {
      groesse = ende;
      gross = k;
    }
    nr++;
  }

  // ---------- Suche ----------
  // Halde mit Platznummern; stand unterscheidet die Suchen, damit nichts gelöscht werden muss
  const halde = new Int32Array(N),
    stelle = new Int32Array(N),
    wert = new Float64Array(N),
    weit = new Float64Array(N),
    rest = new Float64Array(N), // geschätzter Rest bis zum Ziel
    her = new Int32Array(N),
    stand = new Uint32Array(N);
  let voll = 0,
    lauf = 0;
  function hinauf(i) {
    const k = halde[i],
      w = wert[k];
    while (i > 0) {
      const e = (i - 1) >> 1;
      if (wert[halde[e]] <= w) break;
      halde[i] = halde[e];
      stelle[halde[i]] = i;
      i = e;
    }
    halde[i] = k;
    stelle[k] = i;
  }
  function kleinster() {
    const erster = halde[0],
      k = halde[--voll],
      w = wert[k];
    stelle[erster] = -1;
    if (!voll) return erster;
    let i = 0;
    for (;;) {
      let c = 2 * i + 1;
      if (c >= voll) break;
      if (c + 1 < voll && wert[halde[c + 1]] < wert[halde[c]]) c++;
      if (wert[halde[c]] >= w) break;
      halde[i] = halde[c];
      stelle[halde[i]] = i;
      i = c;
    }
    halde[i] = k;
    stelle[k] = i;
    return erster;
  }
  const marken = new Float32Array(N * MARKEN).fill(NaN), // Entfernung jedes Wegpunkts zu jeder Marke
    vomZiel = new Float64Array(MARKEN);
  /** Untere Schranke für den Weg von k nach ziel */
  function schranke(k, ziel) {
    const dx = px[k] - px[ziel],
      dy = py[k] - py[ziel];
    let h = Math.sqrt(dx * dx + dy * dy);
    for (let i = 0, m = k * MARKEN; i < MARKEN; i++) {
      const d = Math.abs(marken[m + i] - vomZiel[i]); // NaN abseits des großen Gebiets
      if (d > h) h = d;
    }
    return h;
  }
  /** Kürzester Weg von start nach ziel in weit/her; ohne Ziel von start zu allen. */
  function suche(start, ziel) {
    lauf++;
    voll = 1;
    if (ziel >= 0) for (let i = 0; i < MARKEN; i++) vomZiel[i] = marken[ziel * MARKEN + i];
    halde[0] = start;
    stelle[start] = 0;
    stand[start] = lauf;
    weit[start] = 0;
    her[start] = -1;
    wert[start] = 0;
    let letzter = start;
    while (voll) {
      const k = kleinster();
      letzter = k;
      if (k === ziel) break;
      for (let a = 0; a < 8; a++) {
        if (!(kanten[k] & (1 << a))) continue;
        const l = k + NEBEN[a],
          neu = stand[l] !== lauf;
        if (!neu && stelle[l] < 0) continue; // erledigt
        const d = weit[k] + laenge(k, l);
        if (neu) rest[l] = ziel < 0 ? 0 : EILE * schranke(l, ziel);
        else if (d >= weit[l]) continue;
        weit[l] = d;
        her[l] = k;
        wert[l] = d + rest[l];
        if (neu) {
          stand[l] = lauf;
          stelle[l] = voll;
          halde[voll++] = l;
        }
        hinauf(stelle[l]);
      }
    }
    return letzter;
  }
  yield;
  if (gross >= 0) {
    // Marken an den Enden des Gebiets: jede möglichst weit von den früheren
    let von = suche(gross, -1);
    const naechste = new Float64Array(N).fill(Infinity);
    for (let i = 0; i < MARKEN; i++) {
      yield;
      suche(von, -1);
      let fern = 0;
      for (let k = 0; k < N; k++) {
        if (stand[k] !== lauf) continue;
        marken[k * MARKEN + i] = weit[k];
        naechste[k] = Math.min(naechste[k], weit[k]);
        if (naechste[k] > fern) {
          fern = naechste[k];
          von = k;
        }
      }
    }
  }

  /** Verbindet einen Ort mit dem Netz: { k: Wegpunkt, weg: Zwischenpunkte } oder null. */
  function anschluss(x, y) {
    let best = null,
      laengster = Infinity;
    const pruefe = (x, y, ring, inseln = false) => {
      const i = Math.floor((x - X0) / FELD),
        j = Math.floor((y - Y0) / FELD);
      for (let v = Math.max(0, j - ring); v <= Math.min(NY - 1, j + ring); v++)
        for (let u = Math.max(0, i - ring); u <= Math.min(NX - 1, i + ring); u++) {
          const k = v * NX + u;
          if (!enge[k] || (umfang[teil[k]] < INSEL && !inseln)) continue;
          if (Math.hypot(px[k] - x, py[k] - y) >= laengster) continue;
          const d = linie(x, y, px[k], py[k], MENSCH.r);
          if (d < laengster) {
            laengster = d;
            best = k;
          }
        }
      return best !== null;
    };
    if (pruefe(x, y, 1) || pruefe(x, y, 2)) return { k: best, weg: [] };
    // Enger Winkel: in kleinen Schritten ringsum tasten, bis ein Wegpunkt zu sehen ist
    const S = 0.2, // schmaler als der Umgang auf dem Sowew, der nur eine Viertelelle Spiel lässt
      von = new Map([[0, null]]),
      reihe = [[0, 0]],
      nr = (a, b) => a * 1000 + b;
    for (let i = 0; i < reihe.length && i < 6000; i++) {
      const [a, b] = reihe[i],
        x1 = x + a * S,
        y1 = y + b * S;
      if (i && pruefe(x1, y1, 1)) {
        const weg = [];
        for (let k = nr(a, b), o = reihe[i]; o; o = von.get(k), k = o && nr(...o))
          weg.push([x + o[0] * S, y + o[1] * S]);
        return { k: best, weg: weg.reverse().slice(1) };
      }
      for (const [u, v] of RICHTUNG) {
        const c = a + u,
          d = b + v;
        if (von.has(nr(c, d))) continue;
        if (linie(x1, y1, x + c * S, y + d * S, MENSCH.r) === Infinity) continue;
        von.set(nr(c, d), [a, b]);
        reihe.push([c, d]);
      }
    }
    return pruefe(x, y, 2, true) ? { k: best, weg: [] } : null;
  }
  /** Der Ort selbst oder, wenn er knapp in einem Hindernis liegt, der freie Platz davor; sonst null. */
  function platzBei([x, y]) {
    if (!G.stoesst(x, y, G.boden(x, y))) return [x, y];
    const p = G.frei(x, y);
    return Math.hypot(p[0] - x, p[1] - y) <= NAH ? p : null;
  }

  /** Zieht den Weg stramm: Zwischenpunkte fallen weg, wo man gerade gehen kann, ohne dadurch enger zu gehen. */
  function glaette(punkte) {
    const n = punkte.length - 1;
    if (n < 2) return punkte;
    const gerade = (i, j, h) => linie(...punkte[i], ...punkte[j], i === 0 || j === n ? MENSCH.r : LUFT, h), // Enden dürfen an der Mauer liegen
      bis = [0];
    for (let i = 0; i < n; i++) bis.push(bis[i] + Math.min(gerade(i, i + 1), 1e6));
    const gut = (i, j) => gerade(i, j, (bis[j] - bis[i]) * 1.01 + 0.01) < Infinity,
      aus = [punkte[0]];
    for (let i = 0; i < n;) {
      let j = i + 1,
        sprung = 1;
      while (j < n && gut(i, Math.min(n, j + sprung))) {
        j = Math.min(n, j + sprung);
        sprung *= 2;
      }
      for (; sprung >= 1; sprung = Math.floor(sprung / 2)) if (j + sprung <= n && gut(i, j + sprung)) j += sprung;
      aus.push(punkte[j]);
      i = j;
    }
    return aus;
  }
  const strecke = (w) => {
    let l = 0;
    for (let i = 1; i < w.length; i++) l += Math.hypot(w[i][0] - w[i - 1][0], w[i][1] - w[i - 1][1]);
    return l;
  };
  /** Teilt lange Strecken, damit das Glätten auch zwischen den Ecken ansetzen kann. */
  function teile(punkte) {
    const aus = [punkte[0]];
    for (let i = 1; i < punkte.length; i++) {
      const [ax, ay] = punkte[i - 1],
        [bx, by] = punkte[i],
        n = Math.max(1, Math.min(8, Math.floor(Math.hypot(bx - ax, by - ay) / 6)));
      for (let k = 1; k < n; k++) aus.push([ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n]);
      aus.push(punkte[i]);
    }
    return aus;
  }

  /**
   * Draußen vor dem Chulda-Tor liegt kein Netz: Dort geht man die Treppe und die Straße hinab bis zum Teich, geradeaus oder
   * um eine Ecke des Beckens. Liefert die Punkte von p bis zur obersten Stufe vor dem Tor; hinab = über den Fuß der Treppe.
   */
  function herauf(p, hinab = false) {
    const Q = SCHILOACH,
      ecken = [[Q.x1 + 8, Q.y0 - 8], [Q.x1 + 8, Q.y1 + 8], [Q.x0 - 8, Q.y1 + 8], [Q.x0 - 8, Q.y0 - 8]], // prettier-ignore
      fuss = [190, STRASSE.y1 + 4],
      frei = (a, b) => linie(...a, ...b, MENSCH.r) < Infinity;
    const oben = [190, STRASSE.y0 + 4];
    if (!hinab && frei(p, SCHWELLE)) return [p, SCHWELLE];
    if (p[1] < STRASSE.y1 && frei(p, oben)) return [p, oben, SCHWELLE];
    let best = frei(p, fuss) ? [p] : null,
      kurz = best ? Math.hypot(p[0] - fuss[0], p[1] - fuss[1]) : Infinity;
    if (!best)
      for (let i = 0; i < 4; i++) {
        if (!frei(p, ecken[i])) continue;
        for (const s of [1, -1]) {
          const w = [p];
          let j = i;
          for (; ; j = (j + s + 4) % 4) {
            w.push(ecken[j]);
            if (frei(ecken[j], fuss) || w.length > 5) break;
          }
          const l = strecke([...w, fuss]);
          if (w.length < 6 && l < kurz) [best, kurz] = [w, l];
        }
      }
    return best && [...best, fuss, oben, SCHWELLE];
  }
  const draussen = ([, y]) => y > SCHWELLE[1] + 1;
  /**
   * Weg von a nach b als Punkte [x, y], begehbar mit bewege; null, wenn es keinen gibt. Liegt ein Ende knapp in einem
   * Hindernis (Kammertür, Gerät), beginnt oder endet der Weg davor.
   */
  function weg(a, b) {
    if (!draussen(a) && !draussen(b)) return wegOben(a, b);
    const [p, q] = [platzBei(a), platzBei(b)];
    if (!p || !q) return null;
    if (draussen(a) && draussen(b)) {
      if (linie(...p, ...q, MENSCH.r) < Infinity) return [p, q];
      const [u, v] = [herauf(p, true), herauf(q, true)];
      if (!u || !v) return null;
      // bis zur ersten Ecke, die beide Wege gemeinsam haben
      const gleich = (e, g) => e[0] === g[0] && e[1] === g[1],
        k = u.findIndex((e) => v.some((g) => gleich(e, g))),
        l = v.findIndex((g) => gleich(u[k], g));
      return glaette([...u.slice(0, k + 1), ...v.slice(0, l).reverse()]);
    }
    const hinauf = draussen(a),
      aussen = herauf(hinauf ? p : q),
      innen = aussen && wegOben(SCHWELLE, hinauf ? q : p);
    if (!innen) return null;
    const w = [...aussen, ...innen.slice(1)];
    return hinauf ? w : w.reverse();
  }
  function wegOben(a, b) {
    const p = platzBei(a),
      q = p && platzBei(b);
    if (!q) return null;
    const lang = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (lang < 1e-6) return [p];
    const gerade = linie(...p, ...q, MENSCH.r);
    if (gerade < Infinity && (lang < 4 || gerade <= lang * 1.1)) return [p, q];
    const s = anschluss(...p),
      t = s && anschluss(...q);
    if (!t || teil[s.k] !== teil[t.k]) return null;
    suche(s.k, t.k);
    const mitte = [];
    for (let k = t.k, nach = -1; k >= 0; nach = k, k = her[k])
      // im Freien genügen die Ecken
      if (!offen[k] || nach < 0 || nach - k !== k - her[k]) mitte.push([px[k], py[k]]);
    mitte.reverse();
    let punkte = glaette([p, ...s.weg, ...mitte, ...t.weg.reverse(), q]);
    // danach vom Ende her und, wenn es sich lohnt, wieder vom Anfang, jeweils auch zwischen den Ecken
    let alt = strecke(punkte),
      rueckwaerts = false;
    for (let i = 0; i < 4 && punkte.length > 2; i++) {
      punkte = glaette(teile(punkte).reverse());
      rueckwaerts = !rueckwaerts;
      const neu = strecke(punkte);
      if (neu > alt * 0.99) break;
      alt = neu;
    }
    if (rueckwaerts) punkte.reverse();
    return punkte;
  }
  function erreichbar(a, b) {
    if (draussen(a) || draussen(b)) return !!weg(a, b);
    const p = platzBei(a),
      q = p && platzBei(b);
    if (!q) return false;
    if (linie(...p, ...q, MENSCH.r) < Infinity) return true;
    const s = anschluss(...p),
      t = s && anschluss(...q);
    return !!t && teil[s.k] === teil[t.k];
  }
  return { weg, erreichbar, ausweichen };
}

// ---------- Ausweichen ----------
const ARMLAENGE = 1.4; // Ellen; näher kommt man einander im Gehen nicht
const VORAUS = 3, // Sekunden, die jemand vorausschaut
  RAUM = 0.5, // Ellen, die zwischen zweien frei bleiben sollen
  KRAFT = 0.9; // größte seitliche Geschwindigkeit, bezogen auf die eigene
/**
 * Kleine seitliche Korrektur der Geschwindigkeit, damit niemand in einen anderen läuft: rechts vorbei wie beim Eintritt
 * in den Berg (Middot 2:2); links nur, wenn der andere schon deutlich rechts ist. Beide kommen dabei zum selben Schluss.
 * Reine Funktion der Eingabe. Ein Stehender bleibt stehen; niemand wird schneller.
 * @param figur { x, y, vx, vy, r? } mit der gewünschten Geschwindigkeit in Ellen je Sekunde
 * @param nachbarn dasselbe, ohne die Figur selbst; Entfernte zählen nicht
 * @returns { vx, vy }
 */
export function ausweichen({ x, y, vx, vy, r = MENSCH.r }, nachbarn) {
  const v = Math.sqrt(vx * vx + vy * vy);
  if (v < 1e-6) return { vx: 0, vy: 0 };
  const ux = vx / v,
    uy = vy / v,
    rx = -uy, // rechte Hand: wer nach Osten geht, hat Süden rechts
    ry = ux;
  let seite = 0, // −1 … 1, positiv = nach rechts
    bremse = 0,
    quer = 0, // fort von allen, die näher als eine Armlänge sind: zur Seite viel, zurück nur etwas, sonst stehen sie fest
    zurueck = 0;
  for (const n of nachbarn) {
    const dx = n.x - x,
      dy = n.y - y,
      vor = dx * ux + dy * uy,
      weit = Math.sqrt(dx * dx + dy * dy);
    if (weit > 1e-3 && weit < ARMLAENGE) {
      const kraft = (ARMLAENGE - weit) / weit;
      zurueck -= vor * kraft * 1.6;
      quer -= (dx * rx + dy * ry) * kraft * 4;
    }
    if (vor <= 0) continue; // wer hinten ist, muss selbst achtgeben
    const wx = vx - (n.vx || 0),
      wy = vy - (n.vy || 0),
      w2 = wx * wx + wy * wy,
      platz = r + (n.r ?? MENSCH.r),
      t = w2 > 1e-9 ? Math.max(0, Math.min(VORAUS, (dx * wx + dy * wy) / w2)) : 0; // Zeitpunkt der größten Nähe
    const cx = dx - wx * t,
      cy = dy - wy * t,
      nah = Math.sqrt(cx * cx + cy * cy),
      eng = 1 - (nah - platz) / RAUM; // ≥ 1: sie stießen aneinander, ≤ 0: genug Platz
    if (eng <= 0) continue;
    const lage = cx * rx + cy * ry, // wie weit rechts der andere beim Vorbeigehen wäre
      dringend = Math.min(1, eng) * (1 - (0.75 * t) / VORAUS);
    seite += lage > platz * 0.5 ? -dringend : dringend;
    // Steht einer knapp voraus oder geht er langsamer in dieselbe Richtung, wird der Schritt kürzer.
    const abstand = weit - platz;
    if (abstand < RAUM && vor > 0.5 * (abstand + platz)) bremse = Math.max(bremse, 1 - Math.max(0, abstand) / RAUM);
  }
  if (!seite && !bremse && !quer && !zurueck) return { vx, vy };
  seite = Math.max(-KRAFT, Math.min(KRAFT, seite));
  const l = Math.sqrt(1 - seite * seite) * (1 - 0.7 * bremse) + zurueck,
    q = seite + quer,
    k = v / Math.max(1, Math.sqrt(l * l + q * q)); // nie schneller als gewünscht
  return { vx: k * (ux * l + rx * q), vy: k * (uy * l + ry * q) };
}
