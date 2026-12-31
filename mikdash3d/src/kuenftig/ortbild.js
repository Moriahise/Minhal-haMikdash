// Malt den Boden einer Stadt der Blaupause: Gelände, Straßen, Wege, Höfe, Parks, Wadis. Ein Bild liegt genau auf dem
// Gelände, darum gibt es an keinem Hang schwebende Straßen. Maße in Ellen, x = Osten, y = Süden.
import { KANAL, abschnitte, zufall } from './ort.js';

const { min, max, PI, hypot, floor, sin } = Math;
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
const mische = (a, b, u) => a.map((v, i) => v + (b[i] - v) * max(0, min(1, u)));
// Trocken bis feucht: Grundton, zweiter Ton, Fels, Büsche
const LAND = [
  [0, '#cdb48a', '#d8c39c', '#b08d64', '#9a8f5c'],
  [200, '#cfb98b', '#c4b383', '#b69a70', '#8f9358'],
  [420, '#c0b680', '#adad72', '#b3a27c', '#76874e'],
  [700, '#a3aa6b', '#8d9d5c', '#a89f7d', '#5f7a45'],
].map(([r, ...t]) => [r, ...t.map(hex)]);
/** Ton des Geländes an einer Stelle, sRGB 0 … 255 */
export function landton(ort, x, y, steil) {
  const regen = ort.plan.regen_mm,
    k = LAND.findIndex((l, i) => i === LAND.length - 1 || (i && regen <= l[0])),
    [a, b] = [LAND[k - 1], LAND[k]],
    u = (regen - a[0]) / (b[0] - a[0]),
    [t1, t2, fels] = [1, 2, 3].map((i) => mische(a[i], b[i], u)),
    w = 0.5 + 0.5 * sin(x * 0.0021 + 1.3 * sin(y * 0.0017)) * sin(y * 0.0026 + 0.7);
  return mische(mische(t1, t2, w), fels, (steil - 0.12) * 2.6);
}
const rgb = (t, a = 1) => `rgba(${t.map(floor).join()},${a})`;
/** Neigung des Bodens als Verhältnis Höhe zu Weg */
export const steilheit = (ort, x, y, d = 40) =>
  hypot(ort.boden(x + d, y) - ort.boden(x - d, y), ort.boden(x, y + d) - ort.boden(x, y - d)) / (2 * d);

const ZONENTON = { misch: '#e0d1ac', wohnen_hoch: '#d3c59c', wohnen_mittel: '#cfc398', wohnen_niedrig: '#c9c090', gewerbe: '#c6bba0', gemeinbedarf: '#e2d3ad', park: '#93ad63', gruen: '#a9ae74', wald: '#87975a' }; // prettier-ignore

/** @param flaeche { x0, y0, weite } Ausschnitt; px = Bildpunkte je Seite */
export function malePlan(ort, { x0, y0, weite }, px, genau) {
  const c = Object.assign(document.createElement('canvas'), { width: px, height: px }),
    g = c.getContext('2d'),
    k = px / weite,
    N = 240;
  // Grundton klein malen und weich vergrößern
  const klein = Object.assign(document.createElement('canvas'), { width: N, height: N }),
    kg = klein.getContext('2d'),
    bild = kg.createImageData(N, N);
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const [x, y] = [x0 + ((i + 0.5) * weite) / N, y0 + ((j + 0.5) * weite) / N],
        t = landton(ort, x, y, steilheit(ort, x, y));
      bild.data.set([...t, 255], 4 * (j * N + i));
    }
  kg.putImageData(bild, 0, 0);
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';
  g.drawImage(klein, 0, 0, px, px);
  g.setTransform(k, 0, 0, k, -x0 * k, -y0 * k);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const weg = (p, zu) => {
      g.beginPath();
      p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      if (zu) g.closePath();
    },
    linie = (p, breit, ton, { zu, strich, stumpf } = {}) => {
      weg(p, zu);
      g.setLineDash(strich ?? []);
      g.lineCap = stumpf || strich ? 'butt' : 'round';
      g.lineWidth = breit;
      g.strokeStyle = ton;
      g.stroke();
      g.setLineDash([]);
    },
    fuelle = (p, ton) => {
      weg(p, true);
      g.fillStyle = ton;
      g.fill();
    },
    sichtbar = (x, y, r) => x > x0 - r && x < x0 + weite + r && y > y0 - r && y < y0 + weite + r;
  // Büsche und Steine
  const busch = LAND[ort.plan.regen_mm > 420 ? 3 : ort.plan.regen_mm > 200 ? 2 : 1][4],
    dicht = min(1, 0.25 + ort.plan.regen_mm / 500);
  for (let i = 0; i < 9000 * dicht; i++) {
    const [x, y] = [x0 + zufall(i) * weite, y0 + zufall(i + 0.37) * weite];
    g.fillStyle = zufall(i + 0.7) < 0.7 ? rgb(busch, 0.5) : 'rgba(110,88,60,.28)';
    g.beginPath();
    g.arc(x, y, (1.5 + zufall(i + 0.9) * 4) * (genau ? 1 : 1.6), 0, 2 * PI);
    g.fill();
  }
  for (const w of ort.wadis) {
    const b = min(70, 16 + w.einzug * 5);
    linie(w.p, b * 2.1, rgb(busch, 0.22));
    linie(w.p, b * 1.15, 'rgba(226,212,182,.75)');
    linie(w.p, b * 0.5, 'rgba(196,178,146,.8)');
  }
  for (const d of ort.denkmale) {
    g.beginPath();
    g.arc(d.x, d.y, d.r, 0, 2 * PI);
    g.setLineDash([14, 12]);
    g.lineWidth = 3;
    g.strokeStyle = 'rgba(120,70,40,.55)';
    g.stroke();
    g.setLineDash([]);
  }
  const ASPHALT = '#8f8a80',
    HELL = '#f1e9d2',
    GEHWEG = '#dccfab';
  if (ort.zufahrt) {
    linie(ort.zufahrt.p, ort.zufahrt.breit + 10, 'rgba(222,208,172,.9)');
    linie(ort.zufahrt.p, ort.zufahrt.breit - 7, ASPHALT);
    linie(ort.zufahrt.p, 0.7, HELL, { strich: [10, 12] });
    const [x, y] = ort.zufahrt.p[0];
    g.beginPath();
    g.arc(x, y, 24, 0, 2 * PI);
    g.fillStyle = ASPHALT;
    g.fill();
  }
  const garten = ort.sonder.find((s) => s.typ === 'garten');
  if (garten && sichtbar(garten.x, garten.y, 400)) {
    const a = 250; // Ellen von der Mitte bis zum Rand: 500 im Geviert
    g.fillStyle = '#a89a62';
    g.fillRect(garten.x - a, garten.y - a, 2 * a, 2 * a);
    for (let i = 0; i < 20; i++) {
      g.fillStyle = i % 2 ? '#93a35c' : '#b3a468';
      g.fillRect(garten.x - a + i * 25, garten.y - a, 12.5, 2 * a);
    }
    g.fillStyle = '#d9caa2';
    g.fillRect(garten.x - 7, garten.y - a, 14, 2 * a);
    g.fillRect(garten.x - a, garten.y - 7, 2 * a, 14);
  }
  // Die Stadt: Pflaster, darauf die Höfe, Parks und Hänge
  const aussen = ort.ringe.at(-1).p;
  fuelle(aussen, GEHWEG);
  for (const b of ort.bloecke) {
    if (b.zone === 'bestand' || b.zone === 'archaeologie') {
      const [x, y] = b.p[0];
      fuelle(b.p, rgb(landton(ort, x, y, 0.08)));
      if (b.zone === 'archaeologie') linie(b.p, 2, 'rgba(120,70,40,.6)', { zu: true, strich: [10, 8] });
      continue;
    }
    fuelle(b.p, ZONENTON[b.zone] ?? '#cfc398');
    linie(b.p, 1.1, 'rgba(120,104,72,.5)', { zu: true });
  }
  if (genau)
    ort.bloecke.forEach((b, i) => {
      if (!/park|gruen|wald|wohnen/.test(b.zone)) return;
      const kasten = b.p.reduce(([a, c, d, e], [x, y]) => [min(a, x), max(c, x), min(d, y), max(e, y)], [1e9, -1e9, 1e9, -1e9]), // prettier-ignore
        viel = /wohnen/.test(b.zone) ? 60 : 260;
      g.save();
      weg(b.p, true);
      g.clip();
      for (let n = 0; n < viel; n++) {
        const z = (q) => zufall(i * 97 + n * 3.1 + q);
        g.fillStyle = z(1) < 0.6 ? 'rgba(96,122,66,.22)' : 'rgba(200,190,130,.25)';
        g.beginPath();
        g.ellipse(kasten[0] + z(2) * (kasten[1] - kasten[0]), kasten[2] + z(3) * (kasten[3] - kasten[2]), 2 + z(4) * 7, 2 + z(5) * 5, z(6) * 3, 0, 2 * PI); // prettier-ignore
        g.fill();
      }
      g.restore();
    });
  // Straßen: der breite Ring mit Bus, die ruhigen Wohnringe, dann Achsen und Treppenwege
  ort.ringe.forEach((r, i) => {
    if (!i) return;
    const gross = r.art === 'hauptring';
    linie(r.p, gross ? 25 : 15.6, '#b9ad90', { zu: true });
    linie(r.p, gross ? 23.6 : 14.4, gross ? ASPHALT : '#a59d8d', { zu: true });
    linie(r.p, 0.6, HELL, { zu: true, strich: gross ? [7, 9] : [3, 14] });
    if (gross)
      for (const s of [-1, 1]) {
        const p = r.p.map(([x, y]) => [x * (1 + (s * 10.2) / hypot(x, y)), y * (1 + (s * 10.2) / hypot(x, y))]);
        linie(p, 0.45, 'rgba(241,233,210,.8)', { zu: true });
      }
  });
  for (const s of ort.radiale) {
    if (s.art === 'radial') {
      linie(s.p, s.breit * 0.72, '#e2d6b4', { stumpf: true });
      if (genau) linie(s.p, s.breit * 0.72, 'rgba(120,100,66,.35)', { strich: [0.7, 2.6] }); // Stufen
      continue;
    }
    for (const [a, b] of abschnitte(ort, s)) {
      const p = [];
      for (let d = a; d < b; d += 10) p.push(s.ort(d).slice(0, 2));
      p.push(s.ort(b).slice(0, 2));
      linie(p, s.breit, '#e6dbbb', { stumpf: true });
      linie(p, s.breit * 0.3, '#efe6cb', { stumpf: true });
      if (genau) linie(p, s.breit, 'rgba(150,126,84,.3)', { strich: [0.6, 11.4] });
    }
    // Überweg auf jeder Straße, die gequert wird
    const teile = abschnitte(ort, s);
    for (let i = 0; i < teile.length - 1; i++) {
      const [a, b] = [teile[i][1] + 2.5, teile[i + 1][0] - 2.5];
      if (b - a > 45) continue;
      const [x, y, w] = s.ort((a + b) / 2);
      g.save();
      g.translate(x, y);
      g.rotate(w);
      g.fillStyle = 'rgba(243,236,216,.85)';
      const h = min(s.breit / 2, 9);
      for (let q = -h; q < h; q += 3) g.fillRect(-(b - a) / 2, q, b - a, 1.5);
      g.restore();
    }
  }
  // Mitte: heller Platz mit Ringen im Pflaster
  const kern = ort.ringe[0].p;
  fuelle(kern, '#e4d8b6');
  for (let r = 24; r < ort.platz * 2.2; r += 24) {
    g.beginPath();
    g.arc(0, 0, r, 0, 2 * PI);
    g.lineWidth = r % 48 ? 0.8 : 2.2;
    g.strokeStyle = 'rgba(166,138,88,.45)';
    g.stroke();
  }
  for (const p of ort.gaerten) {
    fuelle(p, '#96ad66');
    linie(p, 2.4, '#efe4c4', { zu: true });
    linie(p, 0.8, 'rgba(120,104,72,.5)', { zu: true });
  }
  if (ort.rondell) {
    const { x, y, r } = ort.rondell,
      kreis = (q, ton) => {
        g.beginPath();
        g.arc(x, y, q, 0, 2 * PI);
        g.fillStyle = ton;
        g.fill();
      };
    kreis(r + 27, '#b9ad90');
    kreis(r + 25.6, ASPHALT);
    kreis(r + 1.4, '#c9bd9c');
    kreis(r, '#e8ddbd');
    kreis(r - 6, '#93ad63');
    kreis(34, '#e8ddbd');
  }
  if (ort.kanal) {
    // Beete am Wasser, dann das Wasser selbst als Öffnung: darunter liegt das Becken
    const { a0, a1, decken } = ort.kanal,
      feld = (a, b, q0, q1) => [ort.aus(a, q0), ort.aus(b, q0), ort.aus(b, q1), ort.aus(a, q1)],
      grenzen = [a0, ...decken.flatMap((d) => [d.a - d.halb, d.a + d.halb]), a1];
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < grenzen.length; i += 2) fuelle(feld(grenzen[i], grenzen[i + 1], -KANAL.halb - 0.6, KANAL.halb + 0.6), '#000'); // prettier-ignore
    const { teich } = KANAL;
    fuelle(feld(teich.a0 - 0.6, teich.a1 + 0.6, -teich.halb - 0.6, teich.halb + 0.6), '#000');
    g.globalCompositeOperation = 'source-over';
  }
  return c;
}
