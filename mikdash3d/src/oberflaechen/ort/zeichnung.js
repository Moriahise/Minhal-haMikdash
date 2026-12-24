// Zeichnet den Grundriss um den Punkt. Einheit: Ellen, Norden oben. Der Punkt bleibt immer in der Bildmitte.
import { ALTAR, ASARA, BERG, HEICHAL, NASHIM } from '../../mikdash/masse.js';
import { PUNKT } from '../../mikdash/kedusha.js';
import { KREISE } from '../../daten/ort-der-welt.js';

const ELLE = 0.48; // Meter; nur für Stadt, Land und Erde (Annahme, siehe QUELLEN.md)
const JERUSALEM = [31.778, 35.2354];
const GOLD = '226,191,124';

// Umriss des Landes als Skizze: Küste, Norden, Jordangraben, Süden (Breite, Länge)
const LAND = [
  [33.28, 35.2],
  [33.08, 35.1],
  [32.93, 35.07],
  [32.82, 34.96],
  [32.5, 34.89],
  [32.08, 34.77],
  [31.67, 34.55],
  [31.32, 34.22],
  [31.0, 34.05],
  [30.62, 34.35],
  [30.1, 34.62],
  [29.55, 34.95],
  [30.1, 35.13],
  [30.7, 35.28],
  [31.1, 35.42],
  [31.5, 35.5],
  [31.78, 35.55],
  [32.2, 35.56],
  [32.65, 35.58],
  [32.9, 35.63],
  [33.25, 35.64],
  [33.4, 35.5],
].map(([la, lo]) => [
  ((lo - JERUSALEM[1]) * 111320 * Math.cos((31.8 * Math.PI) / 180)) / ELLE,
  (-(la - JERUSALEM[0]) * 110900) / ELLE,
]);
// Stadtmauer: bloß angedeuteter Verlauf um den Tempelberg (Annahme)
const MAUER = [
  [420, -420],
  [200, -900],
  [-500, -1050],
  [-1150, -760],
  [-1500, -150],
  [-1420, 620],
  [-900, 1250],
  [-250, 1750],
  [260, 1700],
  [430, 1050],
  [480, 420],
];

/** Bildmitte und Pixel je Elle beim gleitenden Stand */
function lage({ w, h, oben, unten, links = 0 }, stand) {
  const i = Math.min(KREISE.length - 2, Math.floor(stand)),
    t = stand - i,
    weite = Math.exp(Math.log(KREISE[i].weite) * (1 - t) + Math.log(KREISE[i + 1].weite) * t);
  const frei = Math.min(w - links, h - oben - unten);
  return { x: links + (w - links) / 2, y: oben + (h - oben - unten) / 2, s: frei / 2 / weite, halb: frei / 2, weite };
}
export function ellenAn(masse, stand, px, py) {
  const l = lage(masse, stand);
  return [PUNKT.x + (px - l.x) / l.s, PUNKT.y + (py - l.y) / l.s];
}
/** 0 … 1: blendet ein, wenn das Maß (Pixel) groß genug ist, und wieder aus, wenn es das Bild sprengt */
const blende = (px, ab, voll, zu = Infinity, weg = Infinity) =>
  px < ab || px > weg ? 0 : px < voll ? (px - ab) / (voll - ab) : px > zu ? 1 - (px - zu) / (weg - zu) : 1;

export function zeichne(ctx, masse, stand, ms, gewaehlt) {
  const { w, h, dpr } = masse,
    l = lage(masse, stand),
    X = (x) => l.x + (x - PUNKT.x) * l.s,
    Y = (y) => l.y + (y - PUNKT.y) * l.s;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const g = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, Math.max(w, h) * 0.75);
  g.addColorStop(0, '#1d3a33');
  g.addColorStop(0.45, '#122822');
  g.addColorStop(1, '#0a1613');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  const flaeche = (id, teile, farbe, breite = 1) => {
    ctx.beginPath();
    for (const [x0, x1, y0, y1] of teile) ctx.rect(X(x0), Y(y0), (x1 - x0) * l.s, (y1 - y0) * l.s);
    ctx.fillStyle = id && id === gewaehlt ? '#f0cf8f' : farbe;
    ctx.fill();
    ctx.strokeStyle = `rgba(${GOLD},.55)`;
    ctx.lineWidth = breite;
    ctx.stroke();
  };
  const vieleck = (punkte, fuellung, linie, breite) => {
    ctx.beginPath();
    punkte.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](l.x + x * l.s, l.y + y * l.s));
    ctx.closePath();
    ctx.lineJoin = 'round';
    ctx.fillStyle = fuellung;
    ctx.fill();
    ctx.strokeStyle = linie;
    ctx.lineWidth = breite;
    ctx.stroke();
  };
  const schilder = [];
  const schild = (text, x, y, sicht, gross = false) => sicht > 0.05 && schilder.push([text, x, y, sicht, gross]);

  // Welt: Kugel, vom Punkt aus gesehen; die Kreise sind gleiche Entfernungen von Jerusalem.
  const erde = (6371000 / ELLE) * l.s,
    a = blende(erde, l.halb * 0.1, l.halb * 0.3, l.halb * 20, l.halb * 60);
  if (a) {
    ctx.globalAlpha = a;
    const k = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, erde);
    k.addColorStop(0, '#5c8f86');
    k.addColorStop(0.7, '#24574f');
    k.addColorStop(1, '#12302b');
    ctx.fillStyle = k;
    ctx.beginPath();
    ctx.arc(l.x, l.y, erde, 0, 7);
    ctx.fill();
    ctx.strokeStyle = `rgba(${GOLD},.28)`;
    ctx.lineWidth = 1;
    for (let grad = 10; grad <= 90; grad += 10) {
      ctx.beginPath();
      ctx.arc(l.x, l.y, erde * Math.sin((grad * Math.PI) / 180), 0, 7);
      ctx.stroke();
    }
  }
  const land = 330000 * l.s;
  ctx.globalAlpha = blende(land, 6, 30, l.halb * 30, l.halb * 90);
  if (ctx.globalAlpha) vieleck(LAND, '#8f9a63', `rgba(${GOLD},.9)`, 1.5);
  const stadt = 1500 * l.s;
  ctx.globalAlpha = blende(stadt, 6, 60, l.halb * 14, l.halb * 30);
  if (ctx.globalAlpha) {
    vieleck(MAUER, '#a7946a', '#eadbb4', 3);
    schild('Jerusalem', l.x - 700 * l.s, l.y + 700 * l.s, blende(stadt, 120, 200, l.halb * 3, l.halb * 5));
  }
  ctx.globalAlpha = 1;

  // Beit HaMikdasch, von außen nach innen heller
  const berg = 500 * l.s;
  if (berg > 5) {
    const zeig = blende(berg, 230, 330);
    flaeche('berg', [[BERG.x0, BERG.x1, BERG.y0, BERG.y1]], '#6f6a55', 2);
    if (berg > 24) {
      flaeche('chel', [[-10, NASHIM.x1 + 10, -10, ASARA.y1 + 10]], '#81795d');
      flaeche('nashim', [[NASHIM.x0, NASHIM.x1, NASHIM.y0, NASHIM.y1]], '#867b5b');
      flaeche('kohanim', [[ASARA.x0, ASARA.x1, ASARA.y0, ASARA.y1]], '#a8956a');
      flaeche('jisrael', [[ASARA.x1 - 11, ASARA.x1, ASARA.y0, ASARA.y1]], '#99895f');
      flaeche('ulam-altar', [[HEICHAL.ulamwand[1], ALTAR.x0, ...HEICHAL.vorn]], '#b8a470');
      flaeche('', [[ALTAR.x0, ALTAR.x1, ALTAR.y0, ALTAR.y1], [ALTAR.rampe.x0, ALTAR.rampe.x1, ALTAR.y1, ALTAR.rampe.y1]], '#e9e2cf'); // prettier-ignore
      flaeche('heichal', [[HEICHAL.x0, HEICHAL.ulam[0], ...HEICHAL.hinten], [HEICHAL.ulam[0], HEICHAL.ulamwand[1], ...HEICHAL.vorn]], '#c2aa74'); // prettier-ignore
      flaeche('heichal', [[HEICHAL.kodesch[0], HEICHAL.torwand[1], ...HEICHAL.innen], [HEICHAL.torwand[0], HEICHAL.torwand[1], ...HEICHAL.innen]], '#d8c088'); // prettier-ignore
      flaeche('kodaschim', [[...HEICHAL.kodaschim, ...HEICHAL.innen]], '#e6d3a0', 2);
      // Paroches: der Vorhang bleibt geschlossen
      ctx.fillStyle = '#4a4f9b';
      ctx.fillRect(X(HEICHAL.traksin[0]), Y(HEICHAL.innen[0]), Math.max(1.5, l.s), 20 * l.s);
    }
    const innen = blende(berg, l.halb * 3, l.halb * 5);
    schild('Tempelberg', X(180), Y(290), zeig * (1 - innen), true);
    schild('Ezrat Naschim', X(259.5), Y(67.5), blende(135 * l.s, 78, 100) * (1 - innen));
    schild('Altar', X(149), Y(76.5), blende(32 * l.s, 38, 52));
    schild('Heichal', X(75), Y(100), blende(100 * l.s, 60, 80));
    schild('Vorhang', X(48.5), Y(55), blende(20 * l.s, 60, 100, l.halb * 1.3, l.halb * 1.8));
  }

  // Was außerhalb des Kreises liegt, tritt ins Dunkel zurück; zum Punkt hin wird es hell.
  const rand = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, Math.max(l.halb * 1.7, Math.max(w, h) * 0.6));
  rand.addColorStop(0, 'rgba(8,20,17,0)');
  rand.addColorStop(0.22, 'rgba(8,20,17,.16)');
  rand.addColorStop(0.58, 'rgba(8,20,17,.5)');
  rand.addColorStop(1, 'rgba(8,20,17,.93)');
  ctx.fillStyle = rand;
  ctx.fillRect(0, 0, w, h);

  // Vom Punkt gehen Kreise aus: erst Licht, dann der ruhende Kreis um den jetzigen Bereich.
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 3 && ms; i++) {
    const t = (ms / 5200 + i / 3) % 1;
    ctx.strokeStyle = `rgba(255,236,190,${0.5 * (1 - t) ** 1.5})`;
    ctx.beginPath();
    ctx.arc(l.x, l.y, 8 + t * l.halb * 1.1, 0, 7);
    ctx.stroke();
  }
  ctx.strokeStyle = `rgba(${GOLD},.75)`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(l.x, l.y, l.halb * 0.97, 0, 7);
  ctx.stroke();

  // Der Stein: maßstäblich drei Finger hoch und deshalb im Grundriss nur ein kleines Oval (Größe: Annahme)
  const stein = 1.3 * l.s;
  if (stein > 3) {
    ctx.beginPath();
    ctx.ellipse(l.x, l.y, stein, stein * 0.82, 0.3, 0, 7);
    ctx.fillStyle = '#b9a983';
    ctx.fill();
    ctx.strokeStyle = '#7d7053';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  const r = 26 + (ms ? 4 * Math.sin(ms / 900) : 0),
    licht = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, r);
  licht.addColorStop(0, 'rgba(255,250,232,1)');
  licht.addColorStop(0.16, 'rgba(255,240,200,.9)');
  licht.addColorStop(1, 'rgba(255,225,160,0)');
  ctx.fillStyle = licht;
  ctx.beginPath();
  ctx.arc(l.x, l.y, r, 0, 7);
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const [text, x, y, sicht, gross] of schilder) {
    ctx.globalAlpha = sicht;
    ctx.font = `600 ${gross ? 15 : 13}px Inter, "Segoe UI", system-ui, sans-serif`;
    const b = ctx.measureText(text).width + 14;
    ctx.fillStyle = '#10231fd9';
    ctx.beginPath();
    ctx.roundRect(x - b / 2, y - 12, b, 24, 7);
    ctx.fill();
    ctx.fillStyle = '#f4efe2';
    ctx.fillText(text, x, y + 0.5);
  }
  ctx.globalAlpha = 1;
}
