// Prüft die Wegsuche (src/kern/wege.js): Jeder Weg wird mit bewege() abgelaufen. Dazu das Ausweichen voreinander.
// Aufruf: node tests/wege.mjs (ohne Browser)
import { erzeugeGelaende } from '../src/kern/gelaende.js';
import { ausweichen, baueWege, erzeugeWege } from '../src/kern/wege.js';
import * as K from '../src/mikdash/masse.js';
import { ORTE } from '../src/mikdash/orte.js';
import * as Z from '../src/mikdash/szene.js';

let fehler = 0,
  n = 0;
function pruefe(name, ok, zusatz = '') {
  n++;
  if (!ok) fehler++;
  if (!ok || process.env.AUSFUEHRLICH) console.log(ok ? 'ok    ' : 'FALSCH', name, zusatz);
}
const laenge = (w) => w.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - w[i][0], p[1] - w[i][1]), 0);
const kurz = (w) => JSON.stringify(w?.map((p) => p.map((v) => +v.toFixed(2))));
const nah = (p, [x, y], e = 0.05) => Math.hypot(p.x - x, p.y - y) < e;

/** Läuft einen Weg mit bewege() ab, Punkt für Punkt geradeaus. Hängt jemand, ist das der Fehler. */
function laufe(G, w, schritt = 0.14) {
  let p = { x: w[0][0], y: w[0][1], z: G.boden(...w[0]) },
    gegangen = 0,
    seitlich = 0; // größte Abweichung von der Linie
  for (let i = 1; i < w.length; i++) {
    const [zx, zy] = w[i],
      [ax, ay] = w[i - 1],
      l0 = Math.hypot(zx - ax, zy - ay) || 1;
    for (let k = 0; ; k++) {
      const dx = zx - p.x,
        dy = zy - p.y,
        l = Math.hypot(dx, dy);
      if (l < 0.02) break;
      const f = Math.min(1, schritt / l),
        q = G.bewege(p, dx * f, dy * f);
      if (G.stoesst(q.x, q.y, q.z)) return { gut: false, wo: q, grund: 'steckt' };
      if (Math.hypot(q.x - p.x, q.y - p.y) < 1e-4 || k > 1e5)
        return { gut: false, wo: q, grund: 'hängt an ' + q.an?.was };
      gegangen += Math.hypot(q.x - p.x, q.y - p.y);
      seitlich = Math.max(seitlich, Math.abs((q.x - ax) * (zy - ay) - (q.y - ay) * (zx - ax)) / l0);
      p = q;
    }
  }
  return { gut: nah(p, w.at(-1)) && seitlich < 0.1, wo: p, gegangen, seitlich, grund: 'seitlich ' + seitlich };
}
function zufall(s) {
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let q = Math.imul(s ^ (s >>> 15), 1 | s);
    q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q;
    return ((q ^ (q >>> 14)) >>> 0) / 4294967296;
  };
}

// Die Rechner von GitHub schwanken bis ums Doppelte; dort gilt die doppelte Zeit
const MAL = process.env.CI ? 2 : 1;
const G = erzeugeGelaende(),
  bauzeit = [];
let W;
for (let i = 0; i < 5; i++) {
  const t = performance.now();
  W = erzeugeWege(G);
  bauzeit.push(performance.now() - t);
}
const mittel = (a) => [...a].sort((p, q) => p - q)[a.length >> 1];
pruefe(`Aufbau unter ${300 * MAL} ms`, mittel(bauzeit) < 300 * MAL, bauzeit);
console.log(`Aufbau: ${bauzeit.map((v) => v.toFixed(0)).join(', ')} ms`);

const zeiten = [];
/** Weg suchen, stoppen und in mehreren Schrittweiten ablaufen */
function gehe(name, a, b, { G: g = G, W: w = W, schritte = [0.03, 0.14, 0.29] } = {}) {
  let t = performance.now();
  const weg = w.weg(a, b);
  zeiten.push([performance.now() - t, name]);
  pruefe(name + ': es gibt einen Weg', weg);
  pruefe(name + ': erreichbar sagt dasselbe', w.erreichbar(a, b) === !!weg);
  if (!weg) return null;
  for (const s of schritte) {
    const r = laufe(g, weg, s);
    pruefe(`${name}, Schritt ${s}`, r.gut, `${r.grund} ${JSON.stringify(r.wo)} ${kurz(weg)}`);
  }
  return weg;
}

// ---------- Vom Chulda-Tor zu allen Orten ----------
const RAMBAM = erzeugeGelaende({ kammern: 'rambam' }),
  WR = erzeugeWege(RAMBAM);
for (const [lage, g, w] of [
  ['mischna', G, W],
  ['rambam', RAMBAM, WR],
])
  for (const { id, name, pos } of ORTE) {
    // im Tal und hoch auf der Mauer: Dorthin führt noch kein Weg
    if (['omerfeld', 'tekiahaus'].includes(id)) continue;
    let ziel = pos.slice(0, 2);
    if (lage === 'rambam' && id === 'gasit') ziel = [168, -10]; // wie die Schilder in bau.js
    if (lage === 'rambam' && id === 'parwa') ziel = [156, 144];
    const hin = gehe(`Chulda → ${name} (${lage})`, Z.CHULDA_O, ziel, { G: g, W: w });
    if (hin) pruefe(`${name}: Ende am Ort`, Math.hypot(hin.at(-1)[0] - ziel[0], hin.at(-1)[1] - ziel[1]) < 3.5);
  }
gehe('auf den Sowew, rings um den Altar', Z.CHULDA_O, [149, 61.5]);
// Die Straße hinab zum Schiloach und zurück, um das Becken herum, quer über die Treppe
gehe('vom Schiloach in den Hof', K.SCHOEPFORT, [122, 120]);
gehe('vom Schiloach auf die andere Seite', K.SCHOEPFORT, [172, 1782]);
gehe('vom Berg auf die Südwestseite des Teichs', [190, 380], [55, 1760]);
gehe('quer über die Treppe', [165, 420], [215, 420]);
gehe('von der Treppe auf die Straße', [165, 420], [190, 900]);
gehe('vom westlichen Chulda-Tor auf die Straße', [110, 392], [190, 1000]);
// Das Kodesch HaKodaschim bleibt verschlossen.
for (const ziel of [[38, 67.5], [30, 60], [45, 75]]) pruefe('kein Weg ins Kodesch HaKodaschim', W.weg(Z.CHULDA_O, ziel) === null && !W.erreichbar([60, 67.5], ziel)); // prettier-ignore

// ---------- Zwischen allen Zugängen ----------
const ZUGANG = Object.entries({
  KAMMER: Z.KAMMER,
  GERAETE: Z.GERAETE,
  MOKED: Z.MOKED,
  KORBANTOR: Z.KORBANTOR,
  NIZOZ: Z.NIZOZ,
  MAJIM: Z.MAJIM,
  CHULDA_O: Z.CHULDA_O,
  CHULDA_W: Z.CHULDA_W,
  KIPONOS: Z.KIPONOS,
  SCHUSCHAN: Z.SCHUSCHAN,
});
for (const [a, p] of ZUGANG)
  for (const [b, q] of ZUGANG) {
    if (a === b) continue;
    const hin = gehe(`${a} → ${b}`, p, q, { schritte: [0.14] });
    if (hin && a < b) {
      const her = W.weg(q, p);
      pruefe(`${a} ↔ ${b}: hin und zurück gleich weit`, Math.abs(laenge(hin) - laenge(her)) < 0.04 * laenge(hin) + 1, `${laenge(hin)} ${laenge(her)}`); // prettier-ignore
    }
  }
// Bewährte Wege aus szene.js sind mit bewege() begehbar oder die Suche findet einen ebenso guten.
for (const [name, weg] of Object.entries({ INS_HAUS: Z.INS_HAUS, INS_OSTTOR: Z.INS_OSTTOR, HERUM: Z.HERUM })) {
  const w = gehe(name, weg[0], weg.at(-1));
  pruefe(`${name}: nicht länger als der von Hand gelegte`, laenge(w) <= laenge(weg) * 1.03 + 1, `${laenge(w)} statt ${laenge(weg)}`); // prettier-ignore
}

// ---------- Abstand von Mauern ----------
{
  // Entlang einer langen Mauer, die Platz genug lässt: außer an den Enden zwei Ellen Abstand
  for (const [name, a, b] of [
    ['Südmauer der Asara', [72, 134.3], [116, 134.3]],
    ['Ostmauer des Bergs', [399.3, 90], [399.3, 380]],
    ['außen an der Ezrat Naschim', [200, 140.7], [326, 140.7]],
  ]) {
    const w = gehe(name, a, b);
    let eng = 0,
      alle = 0;
    for (let i = 1; i < w.length; i++) {
      const l = Math.hypot(w[i][0] - w[i - 1][0], w[i][1] - w[i - 1][1]);
      for (let s = 0; s < l; s += 0.5) {
        const x = w[i - 1][0] + ((w[i][0] - w[i - 1][0]) * s) / l,
          y = w[i - 1][1] + ((w[i][1] - w[i - 1][1]) * s) / l;
        alle++;
        if (G.platz(x, y, G.boden(x, y)) < 1.2) eng++;
      }
    }
    pruefe(`${name}: der Weg hält Abstand`, eng / alle < 0.3, `${eng} von ${alle} Stellen eng, ${kurz(w)}`);
  }
  // Durch ein Tor geht es in der Mitte, nicht am Pfosten entlang.
  const w = gehe('durch das Wassertor', [122, 120], [122, 152]);
  pruefe('Wassertor geradeaus', w?.length === 2);
}

// ---------- Beliebige Orte ----------
// Wohin man mit bewege() gelangt, dorthin muss auch ein Weg führen – auch in enge Winkel.
{
  const w = zufall(11);
  let anzahl = 0,
    ohne = 0,
    haengt = 0;
  const wo = [];
  for (const start of [
    [190, 380],
    [260, 67.5],
    [160, 45],
    [70, 67.5],
    [100, 67.5],
    [210, 20],
    [300, 115],
    [150, 112],
    [-60, 0],
    [150, 88],
    [122, 15],
    [205, 122],
  ]) {
    // prettier-ignore
    let p = { x: start[0], y: start[1], z: 0 },
      richtung = 0,
      vorher = start;
    for (let i = 0; i < 80; i++) {
      for (let k = 0; k < 60; k++) {
        if (w() < 0.08) richtung = w() * 2 * Math.PI;
        p = G.bewege(p, Math.cos(richtung) * 0.29, Math.sin(richtung) * 0.29);
      }
      const ziel = [p.x, p.y],
        ab = i % 2 ? vorher : start,
        t = performance.now(),
        weg = W.weg(ab, ziel);
      zeiten.push([performance.now() - t, `${ab} → ${ziel}`]);
      vorher = ziel;
      anzahl++;
      if (!weg) {
        ohne++;
        wo.push(ziel);
      } else if (!laufe(G, weg, [0.05, 0.14, 0.29][i % 3]).gut) {
        haengt++;
        wo.push(kurz(weg));
      }
    }
  }
  pruefe(`${anzahl} erlaufene Orte haben einen Weg`, !ohne && !haengt, `${ohne} ohne, ${haengt} hängen: ${JSON.stringify(wo.slice(0, 5))}`); // prettier-ignore
}

// ---------- Geschlossene Tore ----------
{
  const zu = erzeugeGelaende({ torOffen: false }),
    w = erzeugeWege(zu);
  pruefe('Asara geschlossen', !w.weg(Z.CHULDA_O, [180, 30]) && !w.erreichbar(Z.CHULDA_O, [180, 30]));
  pruefe('Chulda-Tor geschlossen', !w.weg(Z.CHULDA_O, [190, 370]));
  gehe('im geschlossenen Hof', [180, 30], [20, 120], { G: zu, W: w });
  gehe('auf dem geschlossenen Berg', [-60, -60], [370, 300], { G: zu, W: w });
  const nacht = erzeugeGelaende({ torOffen: { heichal: false } }),
    v = erzeugeWege(nacht);
  gehe('nachts bis in den Ulam', Z.CHULDA_O, [100, 67.5], { G: nacht, W: v });
  pruefe('nachts nicht in den Heichal', v.weg(Z.CHULDA_O, [60, 67.5]) === null);
}

// ---------- Gleiches und Geschwindigkeit ----------
{
  const a = kurz(W.weg(Z.CHULDA_W, [60, 67.5]));
  W.weg([10, 10], [300, 300]);
  pruefe('gleiche Frage, gleiche Antwort', a === kurz(W.weg(Z.CHULDA_W, [60, 67.5])));
  pruefe('neues Netz, gleiche Antwort', a === kurz(erzeugeWege(erzeugeGelaende()).weg(Z.CHULDA_W, [60, 67.5])));
  let schritte = 0,
    langer = 0,
    fertig;
  for (const bau = baueWege(erzeugeGelaende()); !fertig; schritte++) {
    const t = performance.now();
    fertig = bau.next().value;
    langer = Math.max(langer, performance.now() - t);
  }
  pruefe('in Häppchen gebaut, gleiche Antwort', schritte > 400 && a === kurz(fertig.weg(Z.CHULDA_W, [60, 67.5])));
  console.log(`Netz in ${schritte} Schritten, der längste ${langer.toFixed(1)} ms`);
  // die längsten Wege, je neunmal; der beste Wert zählt, weil auf demselben Rechner andere mitrechnen
  const lang = [];
  for (const [p, q] of [
    [Z.CHULDA_O, [150, -113]],
    [Z.CHULDA_O, [60, 67.5]],
    [Z.KIPONOS, [60, 67.5]],
    [
      [-90, -100],
      [390, 370],
    ],
    [
      [-90, 370],
      [390, -100],
    ],
  ]) {
    // prettier-ignore
    const t = [];
    for (let i = 0; i < 9; i++) {
      const s = performance.now();
      W.weg(p, q);
      t.push(performance.now() - s);
    }
    lang.push(Math.min(...t));
  }
  pruefe(`Suche über den ganzen Berg unter ${5 * MAL} ms`, Math.max(...lang) < 5 * MAL, lang);
  const t = zeiten.map((z) => z[0]);
  console.log(`Suche: ${t.length} Wege, Mitte ${mittel(t).toFixed(2)} ms; die weitesten ${lang.map((v) => v.toFixed(1)).join(', ')} ms`); // prettier-ignore
}

// ---------- Ausweichen ----------
/** Zwei Reihen gehen durch ein Tor aufeinander zu. Liefert, wie nah sie einander kommen und wie ruhig sie gehen. */
function gegenverkehr(g, reihen, sekunden) {
  const DT = 1 / 20;
  const figuren = reihen.flatMap(({ von, nach, zahl, tempo = 2.8 }, r) => {
    const l = Math.hypot(nach[0] - von[0], nach[1] - von[1]),
      ux = (nach[0] - von[0]) / l,
      uy = (nach[1] - von[1]) / l;
    return Array.from({ length: zahl }, (_, i) => ({
      r,
      x: von[0] - ux * i * 3,
      y: von[1] - uy * i * 3,
      z: 0,
      ux,
      uy,
      tempo,
      vx: 0,
      vy: 0,
      ziel: nach,
      wechsel: 0,
      quer: 0,
      zuletzt: 0,
      fertig: false,
    }));
  });
  let naechster = Infinity,
    links = 0,
    rechts = 0;
  for (let t = 0; t < sekunden / DT; t++) {
    const neu = figuren.map((f) => {
      const dx = f.ziel[0] - f.x,
        dy = f.ziel[1] - f.y,
        l = Math.hypot(dx, dy);
      if (l < 1.5 || f.fertig) return null;
      const wunsch = { x: f.x, y: f.y, vx: (dx / l) * f.tempo, vy: (dy / l) * f.tempo };
      return ausweichen(wunsch, figuren.filter((o) => o !== f && !o.fertig)); // prettier-ignore
    });
    figuren.forEach((f, i) => {
      if (!neu[i]) {
        f.fertig = true;
        return;
      }
      if (Math.hypot(neu[i].vx, neu[i].vy) > f.tempo + 1e-9) links = NaN; // niemand wird schneller
      f.vx = neu[i].vx;
      f.vy = neu[i].vy;
      const p = g.bewege(f, f.vx * DT, f.vy * DT);
      Object.assign(f, { x: p.x, y: p.y, z: p.z });
      // Zittern: seitliche Richtung wechselt spürbar
      const quer = f.vx * -f.uy + f.vy * f.ux;
      if (Math.abs(quer) > 0.3) {
        if (f.zuletzt && Math.sign(quer) !== f.zuletzt) f.wechsel++;
        f.zuletzt = Math.sign(quer);
      }
    });
    for (let i = 0; i < figuren.length; i++)
      for (let k = i + 1; k < figuren.length; k++) {
        const [a, b] = [figuren[i], figuren[k]];
        if (a.fertig || b.fertig) continue;
        naechster = Math.min(naechster, Math.hypot(a.x - b.x, a.y - b.y));
        if (a.r === b.r) continue;
        // im Augenblick der Begegnung: Ist der andere links von mir, gehe ich rechts vorbei.
        const vor = (b.x - a.x) * a.ux + (b.y - a.y) * a.uy;
        if (Math.abs(vor) < 0.15 && Math.hypot(a.x - b.x, a.y - b.y) < 6)
          (b.x - a.x) * -a.uy + (b.y - a.y) * a.ux < 0 ? rechts++ : links++;
      }
  }
  return { naechster, links, rechts, wechsel: Math.max(...figuren.map((f) => f.wechsel)), da: figuren.every((f) => f.fertig) }; // prettier-ignore
}
{
  const melde = (r) => JSON.stringify(r);
  for (const [name, a, b] of [
    ['Tor des Korban', [80, 10], [80, -30]],
    ['Chulda-Tor', [188, 345], [188, 391.5]],
  ]) {
    const r = gegenverkehr(G, [{ von: a, nach: b, zahl: 7 }, { von: name === 'Chulda-Tor' ? b : [80, -18], nach: a, zahl: name === 'Chulda-Tor' ? 1 : 7 }], 60); // prettier-ignore
    pruefe(`${name}: alle kommen durch`, r.da, melde(r));
    pruefe(`${name}: keiner berührt einen anderen`, r.naechster > 1.1, melde(r));
    pruefe(`${name}: rechts vorbei`, r.rechts > 0 && r.links === 0, melde(r));
    pruefe(`${name}: ohne Zittern`, r.wechsel <= 4, melde(r));
  }
  let r = gegenverkehr(G, [{ von: [260, 60], nach: [300, 60], zahl: 1 }, { von: [300, 60], nach: [260, 60], zahl: 1 }], 30); // prettier-ignore
  pruefe('zwei im offenen Hof', r.da && r.naechster > 1.2 && r.links === 0 && r.wechsel <= 1, melde(r));
  r = gegenverkehr(G, [{ von: [260, 60], nach: [310, 60], zahl: 1, tempo: 3.5 }, { von: [266, 60], nach: [310, 63], zahl: 1, tempo: 1.5 }], 60); // prettier-ignore
  pruefe('der Schnellere überholt', r.da && r.naechster > 1.1, melde(r));
  const steht = { x: 5, y: 0.1, vx: 0, vy: 0 };
  const eins = ausweichen({ x: 0, y: 0, vx: 2.8, vy: 0 }, [steht]);
  pruefe('um einen Stehenden rechts herum', eins.vy > 0 && Math.hypot(eins.vx, eins.vy) <= 2.8 + 1e-9, melde(eins));
  pruefe('ein Stehender bleibt stehen', melde(ausweichen(steht, [{ x: 4, y: 0, vx: 2, vy: 0 }])) === '{"vx":0,"vy":0}');
  pruefe('niemand in der Nähe: unverändert', melde(ausweichen({ x: 0, y: 0, vx: 2, vy: 1 }, [{ x: 30, y: 9, vx: 0, vy: 0 }])) === '{"vx":2,"vy":1}'); // prettier-ignore
}

console.log(`Wege: ${n} Prüfungen, ${fehler} Fehler`);
process.exit(fehler ? 1 : 0);
