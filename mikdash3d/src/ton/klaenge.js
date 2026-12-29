// Berechnet jedes Geräusch als Folge von Abtastwerten: keine Dateien, keine fremden Rechte, auch in Node prüfbar.
// Jede Folge beginnt und endet bei null und hat keinen Gleichanteil; Schleifen schließen nahtlos an sich selbst an.

/** Wiederholbare Zufallszahlen 0 … 1, damit Prüfungen immer dasselbe hören */
export function zufallsfolge(saat) {
  let s = saat >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const zwischen = (zufall, a, b) => a + (b - a) * zufall();

/** Filter zweiter Ordnung nach Bristow-Johnson, an Ort und Stelle; art: 'tief' | 'hoch' | 'band' */
export function filtere(d, rate, art, f, q = 0.707) {
  const w = (2 * Math.PI * Math.min(f, rate * 0.45)) / rate,
    c = Math.cos(w),
    a = Math.sin(w) / (2 * q),
    // Zähler je Art: Tief- und Hochpass sind symmetrisch, der Bandpass hat in der Mitte null.
    n = 1 + a,
    b0 = (art === 'tief' ? (1 - c) / 2 : art === 'hoch' ? (1 + c) / 2 : a) / n,
    b1 = (art === 'tief' ? 1 - c : art === 'hoch' ? -1 - c : 0) / n,
    b2 = art === 'band' ? -b0 : b0,
    a1 = (2 * c) / n,
    a2 = (a - 1) / n;
  let x1 = 0,
    x2 = 0,
    y1 = 0,
    y2 = 0;
  for (let i = 0; i < d.length; i++) {
    const x = d[i],
      y = b0 * x + b1 * x1 + b2 * x2 + a1 * y1 + a2 * y2;
    x2 = x1;
    x1 = x;
    y2 = y1;
    y1 = y;
    d[i] = y;
  }
  return d;
}
const leer = (rate, dauer) => new Float32Array(Math.round(rate * dauer));
function weiss(n, zufall) {
  const d = new Float32Array(n);
  for (let i = 0; i < n; i++) d[i] = zufall() * 2 - 1;
  return d;
}
/** Rauschen, dessen Kraft mit 1/f abnimmt (Näherung nach Kellet) */
function rosa(n, zufall) {
  const d = new Float32Array(n);
  let [a, b, c] = [0, 0, 0];
  for (let i = 0; i < n; i++) {
    const w = zufall() * 2 - 1;
    a = 0.99765 * a + w * 0.099046;
    b = 0.963 * b + w * 0.2965164;
    c = 0.57 * c + w * 1.0526913;
    d[i] = (a + b + c + w * 0.1848) * 0.2;
  }
  return d;
}
/** Langsam wandernder Zufallswert um 0, etwa −1 … 1, mit je Sekunde rund f Wendungen */
function wandern(n, rate, f, zufall) {
  const d = new Float32Array(n),
    schritt = rate / f;
  let [von, bis] = [0, zufall() * 2 - 1];
  for (let i = 0, k = 0; i < n; i++, k++) {
    if (k >= schritt) [k, von, bis] = [0, bis, zufall() * 2 - 1];
    d[i] = von + (bis - von) * (0.5 - 0.5 * Math.cos((Math.PI * k) / schritt));
  }
  return d;
}
/** Abklingender Ton ab Zeit t; fall: die Tonhöhe sinkt beim Anschlag um diesen Anteil */
function toene(d, rate, t, f, abkling, staerke, fall = 0) {
  let phase = 0;
  const ab = Math.round(t * rate),
    ende = Math.min(d.length, ab + Math.round(abkling * 8 * rate));
  for (let i = ab; i < ende; i++) {
    const s = (i - ab) / rate;
    phase += (2 * Math.PI * f * (1 + fall * Math.exp(-s / 0.012))) / rate;
    d[i] += Math.sin(phase) * staerke * Math.exp(-s / abkling) * Math.min(1, s / 0.002);
  }
}
/** Gefilterter Rauschstoß ab Zeit t; an: Anstieg in Sekunden */
function stoss(d, rate, t, { von, bis, an, abkling, staerke }, zufall) {
  const ab = Math.round(t * rate),
    n = Math.min(d.length - ab, Math.round((an + abkling * 8) * rate));
  if (n < 2) return;
  const r = weiss(n, zufall);
  filtere(filtere(r, rate, 'hoch', von), rate, 'tief', bis);
  filtere(r, rate, 'tief', bis);
  for (let i = 0; i < n; i++) {
    const s = i / rate;
    d[ab + i] += r[i] * staerke * (s < an ? 0.5 - 0.5 * Math.cos((Math.PI * s) / an) : Math.exp(-(s - an) / abkling));
  }
}
/** Bringt die Spitze auf den gewünschten Wert, nimmt den Gleichanteil weg und lässt Anfang und Ende bei null. */
function fertig(d, rate, spitze, { an = 0.001, aus = 0.03 } = {}) {
  filtere(d, rate, 'hoch', 28);
  const n = d.length,
    huelle = (i) =>
      Math.sin((Math.PI / 2) * Math.min(1, i / (an * rate))) *
      Math.sin((Math.PI / 2) * Math.min(1, (n - 1 - i) / (aus * rate)));
  let [summe, gewicht, hoch] = [0, 0, 0];
  for (let i = 0; i < n; i++) {
    d[i] *= huelle(i);
    summe += d[i];
    gewicht += huelle(i);
  }
  for (let i = 0; i < n; i++) hoch = Math.max(hoch, Math.abs((d[i] -= (summe / gewicht) * huelle(i))));
  for (let i = 0; i < n; i++) d[i] *= spitze / hoch;
  return d;
}
function aufRms(d, rms) {
  const mittel = d.reduce((a, b) => a + b, 0) / d.length,
    ist = Math.sqrt(d.reduce((a, b) => a + (b - mittel) ** 2, 0) / d.length);
  for (let i = 0; i < d.length; i++) d[i] = ((d[i] - mittel) * rms) / ist;
  return d;
}
/** Blendet den Überhang in den Anfang, damit die Schleife ohne Naht läuft, und bringt sie auf den gewünschten RMS. */
function schleife(d, n, rms) {
  const ueber = d.length - n,
    s = d.slice(0, n);
  for (let i = 0; i < ueber; i++) {
    const u = (Math.PI / 2) * (i / ueber);
    s[i] = d[i] * Math.sin(u) + d[n + i] * Math.cos(u);
  }
  return aufRms(s, rms);
}

/**
 * Wie der Boden den bloßen Fuß erwidert: Stein trocken, Marmor glatt und eine Spur heller, Erde weich und körnig.
 * hoch: Grenze der Höhen beim Aufsetzen in Hz; dumpf: das Gewicht; streifen: die Haut auf dem Boden
 */
export const GRUND = {
  stein: { hoch: 520, dumpf: 1, streifen: 0.24 },
  marmor: { hoch: 640, dumpf: 0.85, streifen: 0.19 },
  erde: { hoch: 380, dumpf: 1.1, streifen: 0.2 },
};
/**
 * Schritt eines bloßen Fußes. Das weiche Fleisch der Sohle gibt nach: Der Fuß setzt ohne Anschlag auf, das Gewicht rollt in
 * einem Zug von der Ferse auf den Ballen, dann löst sich die Haut mit leisem Streifen. Darum gibt es hier weder einen Ton
 * noch zwei getrennte Schläge; beides klingt sofort nach Absatz und Schuh. eile: 0 = gehen, 1 = laufen
 */
export function schritt(rate, zufall, { grund = 'stein', eile = 0 } = {}) {
  const g = GRUND[grund] ?? GRUND.stein,
    d = leer(rate, 0.34),
    w = (a, b) => zwischen(zufall, a, b),
    rasch = 1 - 0.25 * eile;
  // Das Gewicht: tief und rund. Die Sohle: ein mattes Tapsen. Das Abrollen schließt an, ehe das Aufsetzen verklungen ist.
  stoss(d, rate, 0, { von: 45, bis: 150, an: w(0.02, 0.026) * rasch, abkling: w(0.026, 0.034), staerke: 2.6 * g.dumpf }, zufall); // prettier-ignore
  stoss(d, rate, 0.004, { von: 130, bis: g.hoch * w(0.88, 1.12), an: w(0.017, 0.023) * rasch, abkling: w(0.02, 0.028), staerke: 1 + 0.3 * eile }, zufall); // prettier-ignore
  stoss(d, rate, 0.022 * rasch, { von: 120, bis: g.hoch * w(0.7, 0.9), an: 0.035 * rasch, abkling: w(0.03, 0.04), staerke: w(0.5, 0.7) }, zufall); // prettier-ignore
  // Die Haut streift und löst sich.
  stoss(d, rate, 0.05 * rasch, { von: 500, bis: 1500, an: 0.05 * rasch, abkling: w(0.028, 0.042), staerke: g.streifen * w(0.7, 1.2) }, zufall); // prettier-ignore
  return fertig(d, rate, 1, { an: 0.004, aus: 0.05 });
}
/** Stab auf Stein: ein einziger dumpfer Stoß; das Holz klingt kurz nach (Biegeschwingungen, nicht harmonisch) */
export function stab(rate, zufall) {
  const d = leer(rate, 0.7),
    w = (f) => f * zwischen(zufall, 0.97, 1.03);
  toene(d, rate, 0.001, w(72), 0.045, 0.5, 0.6);
  for (const [f, abkling, staerke] of [
    [148, 0.06, 0.5],
    [352, 0.042, 0.52],
    [668, 0.026, 0.28],
    [1085, 0.014, 0.07],
  ])
    toene(d, rate, 0.001, w(f), abkling, staerke);
  stoss(d, rate, 0, { von: 120, bis: 1300, an: 0.0025, abkling: 0.009, staerke: 1.1 }, zufall);
  return fertig(d, rate, 1, { aus: 0.1 });
}
/** Jemand steigt ins Wasser, taucht unter und kommt wieder herauf; danach laufen Tropfen ab. */
export function wasser(rate, zufall) {
  const d = leer(rate, 4.6),
    w = (a, b) => zwischen(zufall, a, b),
    schwall = (ab, an, abkling, staerke, bis) => {
      stoss(d, rate, ab, { von: 180, bis, an, abkling, staerke }, zufall);
      // Luftblasen klingen als kurze Töne, die kleinen höher als die großen.
      for (let i = 0; i < 16; i++) {
        const f = w(260, 1150);
        toene(
          d,
          rate,
          ab + an + w(0, abkling * 2.6),
          f,
          9 / f + 0.006,
          (staerke * w(0.12, 0.34) * 420) / (f + 200),
          -0.35,
        );
      }
    };
  for (let i = 0; i < 3; i++) schwall(0.05 + i * 0.42, 0.06, 0.09, 0.32, 1500); // Stufe um Stufe hinab
  schwall(1.45, 0.1, 0.26, 1, 1900);
  schwall(2.5, 0.14, 0.3, 0.8, 2600);
  for (let t = 3; t < 4.3; t += w(0.07, 0.2)) {
    const f = w(700, 1700);
    toene(d, rate, t, f, 0.022, 0.16 * w(0.4, 1), -0.3);
  }
  return fertig(d, rate, 1, { an: 0.01, aus: 0.3 });
}
/** Ein Leinentuch wird an der Stange zugezogen. */
export function tuch(rate, zufall) {
  const d = leer(rate, 1.9);
  for (let t = 0.04; t < 1.5; t += zwischen(zufall, 0.09, 0.15))
    stoss(d, rate, t, { von: 900, bis: 5200, an: 0.04, abkling: 0.05, staerke: zwischen(zufall, 0.4, 1) }, zufall);
  return fertig(d, rate, 1, { an: 0.02, aus: 0.25 });
}
/**
 * Das Rad des Ben Katin am Kijor: »Sie hörten den Klang des Holzes« (Tamid 1:4). Ein hölzernes Rad dreht sich langsam unter
 * Last; der Zapfen knarrt, und bei jedem Zahn schlägt Holz auf Holz.
 */
export function rad(rate, zufall) {
  const dauer = 5.2,
    d = leer(rate, dauer),
    w = (a, b) => zwischen(zufall, a, b),
    zapfen = leer(rate, dauer);
  for (let t = 0.05; t < dauer - 0.7;) {
    const u = t / (dauer - 0.7);
    zapfen[Math.round(t * rate)] += Math.sin(Math.PI * Math.min(1, u * 1.05)) ** 0.5 * w(0.4, 1);
    t += w(0.7, 1.35) / (30 + 16 * Math.sin(2 * Math.PI * u * 3.2));
  }
  for (const [f, q, staerke] of [
    [205, 8, 2.2],
    [430, 11, 1.7],
    [790, 13, 0.7],
  ]) {
    const teil = filtere(zapfen.slice(), rate, 'band', f * w(0.96, 1.04), q);
    for (let i = 0; i < d.length; i++) d[i] += teil[i] * staerke;
  }
  const laut = d.reduce((m, x) => Math.max(m, Math.abs(x)), 0);
  for (let i = 0; i < d.length; i++) d[i] *= 0.4 / laut;
  for (let t = 0.3; t < dauer - 0.8; t += w(0.46, 0.56)) {
    toene(d, rate, t, w(170, 190), 0.035, 0.34, 0.5);
    toene(d, rate, t, w(405, 440), 0.02, 0.2, 0.3);
    stoss(d, rate, t, { von: 200, bis: 1500, an: 0.002, abkling: 0.008, staerke: 0.35 }, zufall);
  }
  return fertig(d, rate, 1, { aus: 0.4 });
}
/** Ein großes Tor schließt: Die Angel ächzt, dann schlagen die Flügel kurz nacheinander an; Holz tief, Beschläge leise. */
export const TOR_SCHLAG = 1.75; // Sekunden vom Anfang bis zum Anschlag
export const tor = (rate, zufall) => torklang(rate, zufall, { schlag: TOR_SCHLAG, dauer: 4.6 });
/**
 * Ein großes Tor öffnet sich: Der Riegel wird zurückgezogen, die Angel ächzt länger, dann liegen die Flügel weich an der
 * Laibung an. »Von Jericho hörte man den Klang des großen Tores, wenn es sich öffnete« (Tamid 3:8).
 */
export const TOR_FREI = 0.75; // Sekunden, bis der Riegel zurück ist und die Flügel sich rühren
export const torauf = (rate, zufall) =>
  torklang(rate, zufall, { ab: TOR_FREI, schlag: 3.6, dauer: 6, anschlag: 0.38, riegel: true });
function torklang(rate, zufall, { ab = 0, schlag, dauer, anschlag = 1, riegel = false }) {
  const d = leer(rate, dauer),
    w = (a, b) => zwischen(zufall, a, b);
  // Angel: Der Zapfen haftet und rutscht in unregelmäßiger Folge; das Holz des Flügels gibt den Klang.
  const angel = leer(rate, dauer);
  for (let t = ab + 0.05; t < schlag - 0.12;) {
    const u = (t - ab) / (schlag - ab);
    angel[Math.round(t * rate)] += Math.sin(Math.PI * Math.min(1, u * 1.08)) ** 0.8 * w(0.5, 1);
    t += w(0.75, 1.3) / (24 + 30 * Math.sin(Math.PI * u) + 6 * Math.sin(17 * u));
  }
  const aechzen = leer(rate, dauer);
  for (const [f, q, staerke] of [
    [118, 7, 2.6],
    [236, 9, 1.7],
    [405, 11, 0.8],
    [730, 13, 0.25],
  ]) {
    const teil = filtere(angel.slice(), rate, 'band', f * w(0.96, 1.04), q);
    for (let i = 0; i < d.length; i++) aechzen[i] += teil[i] * staerke;
  }
  const laut = aechzen.reduce((a, x) => Math.max(a, Math.abs(x)), 0);
  for (let i = 0; i < d.length; i++) d[i] += (aechzen[i] / laut) * 0.42;
  // Schleifen des Flügels
  stoss(d, rate, ab + 0.1, { von: 90, bis: 420, an: 1.3, abkling: 0.12, staerke: 0.25 }, zufall);
  if (riegel) {
    // Der Balken gleitet durch die Krampen und schlägt am Ende an.
    stoss(d, rate, 0.04, { von: 180, bis: 1400, an: 0.34, abkling: 0.06, staerke: 0.3 }, zufall);
    for (const [f, abkling, s] of [
      [168, 0.07, 0.4],
      [297, 0.05, 0.3],
      [905, 0.2, 0.03],
    ])
      toene(d, rate, 0.46, f * w(0.98, 1.02), abkling, s);
    stoss(d, rate, 0.46, { von: 120, bis: 1500, an: 0.003, abkling: 0.02, staerke: 0.7 }, zufall);
  }
  for (const [t, staerke] of [
    [schlag, anschlag],
    [schlag + w(0.1, 0.13), anschlag * 0.42],
  ]) {
    toene(d, rate, t, 47, 0.24, 0.52 * staerke, 0.5);
    for (const [f, abkling, s] of [
      [82, 0.19, 0.6],
      [131, 0.13, 0.42],
      [214, 0.09, 0.42],
      [347, 0.06, 0.3],
      // Bronze der Beschläge und Riegel
      [523, 0.42, 0.028],
      [811, 0.34, 0.02],
      [1287, 0.22, 0.012],
      [2090, 0.12, 0.006],
    ])
      toene(d, rate, t, f * w(0.98, 1.02), abkling, s * staerke);
    stoss(d, rate, t, { von: 60, bis: 900, an: 0.004, abkling: 0.035, staerke: 1.3 * staerke }, zufall);
  }
  return fertig(d, rate, 1, { an: 0.05, aus: 0.4 });
}
/**
 * Hahnenschrei aus der Ferne: vier Silben, die letzte lang und fallend, am Ende rau. Für die Zeit »קריאת הגבר«
 * (Tamid 1:2). Nach Raw ruft ein Mensch, nach Rabbi Schila der Hahn (Joma 20b); die Ansicht nennt beides.
 */
export function hahn(rate, zufall) {
  const d = leer(rate, 2.5),
    hoch = zwischen(zufall, 0.95, 1.05);
  // [Beginn, Dauer, Tonhöhe am Anfang, in der Mitte, am Ende, Stärke]
  for (const [ab, dauer, f0, f1, f2, staerke] of [
    [0.02, 0.17, 430, 590, 560, 0.5],
    [0.24, 0.15, 560, 700, 640, 0.6],
    [0.43, 0.26, 640, 860, 780, 0.8],
    [0.74, 1.5, 760, 900, 520, 1],
  ]) {
    const n = Math.round(dauer * rate),
      zittern = wandern(n, rate, 28, zufall),
      rau = wandern(n, rate, 95, zufall);
    let phase = 0;
    for (let i = 0, p = Math.round(ab * rate); i < n; i++, p++) {
      const u = i / n,
        // schnell hinauf, lange halten, dann fallen
        f =
          hoch *
          (u < 0.3 ? f0 + (f1 - f0) * Math.sin((Math.PI / 2) * (u / 0.3)) : f1 + (f2 - f1) * ((u - 0.3) / 0.7) ** 2),
        ende = dauer > 1 ? Math.max(0, (u - 0.55) / 0.45) : 0;
      phase += (2 * Math.PI * f * (1 + 0.012 * zittern[i])) / rate;
      let y = 0;
      for (let k = 1; k <= 7 && k * f < rate * 0.45; k++) {
        const h = k * f;
        // Kehle und offener Schnabel: ein breiter Hügel um 1700 Hz
        y += Math.sin(k * phase + k * k) * (0.25 + 1 / (1 + ((h - 1700) / 800) ** 2)) * k ** -0.7;
      }
      const huelle =
        Math.min(1, u * dauer * 30) ** 1.5 *
        Math.min(1, (1 - u) * (dauer > 1 ? 1.7 : 3)) *
        (0.8 + 0.2 * Math.sin(Math.PI * u));
      d[p] += y * staerke * huelle * (1 - (0.12 + ende * 0.5) * (0.5 + 0.5 * rau[i]));
    }
    stoss(d, rate, ab, { von: 900, bis: 3200, an: 0.02, abkling: dauer / 4, staerke: 0.25 * staerke }, zufall);
  }
  filtere(d, rate, 'tief', 2600);
  return fertig(d, rate, 1, { an: 0.01, aus: 0.1 });
}
/** Eine Grille: einige Rufe zu je drei oder vier kurzen Pulsen, dann wieder Stille */
export function grille(rate, zufall) {
  const rufe = 3 + Math.floor(zufall() * 4),
    abstand = zwischen(zufall, 0.42, 0.6),
    f = zwischen(zufall, 4100, 4700),
    d = leer(rate, rufe * abstand + 0.1);
  for (let r = 0; r < rufe; r++) {
    const pulse = 3 + (zufall() > 0.6 ? 1 : 0),
      staerke = (0.55 + 0.45 * Math.sin((Math.PI * (r + 0.7)) / rufe)) * zwischen(zufall, 0.85, 1);
    for (let k = 0; k < pulse; k++) {
      const ab = Math.round((r * abstand + 0.01 + k * 0.036 + zufall() * 0.002) * rate),
        n = Math.round(0.021 * rate);
      for (let i = 0; i < n; i++) {
        const u = i / n;
        d[ab + i] +=
          Math.sin((2 * Math.PI * f * (1 - 0.025 * u) * i) / rate) *
          Math.sin(Math.PI * u) ** 1.5 *
          staerke *
          (0.7 + 0.15 * k);
      }
    }
  }
  return fertig(d, rate, 1);
}

/** Knistern: zufällig verteilte kleine Entladungen, viele leise und wenige laute, oft mehrere dicht hintereinander */
function knistere(d, rate, { jeSekunde, von, bis, staerke }, zufall) {
  const dauer = d.length / rate;
  for (let t = 0; t < dauer;) {
    t += -Math.log(1 - zufall()) / jeSekunde;
    const schar = zufall() < 0.22 ? 2 + Math.floor(zufall() * 5) : 1;
    for (let k = 0, s = t; k < schar; k++, s += zwischen(zufall, 0.006, 0.05)) {
      const kraft = Math.min(4, 0.35 * (1 - zufall()) ** -0.7),
        f = zwischen(zufall, von, bis) / (1 + 0.25 * kraft);
      if (s > dauer - 0.05) continue;
      const knack = leer(rate, 0.05),
        ab = Math.round(s * rate);
      stoss(
        knack,
        rate,
        0,
        { von: f * 0.6, bis: f * 1.5, an: 0.0006, abkling: 0.0012 + 0.0016 * kraft, staerke: 1 },
        zufall,
      );
      const hoch = knack.reduce((a, x) => Math.max(a, Math.abs(x)), 1e-9);
      for (let i = 0; i < knack.length; i++) d[ab + i] += (knack[i] / hoch) * staerke * kraft;
    }
  }
}
function flamme(rate, zufall, { dauer, tief, hauch, flackern, tiefe, knistern, rms }) {
  const ueber = 0.7,
    n = Math.round(dauer * rate),
    m = n + Math.round(ueber * rate),
    unten = filtere(rosa(m, zufall), rate, 'tief', tief, 0.8),
    oben = filtere(rosa(m, zufall), rate, 'band', hauch, 0.5),
    schnell = wandern(m, rate, flackern, zufall),
    langsam = wandern(m, rate, 0.8, zufall),
    d = new Float32Array(m);
  for (let i = 0; i < m; i++) {
    const h = Math.max(0.1, 1 + tiefe * schnell[i] + 0.3 * langsam[i]);
    d[i] = unten[i] * h * h + oben[i] * 0.42 * h;
  }
  filtere(d, rate, 'hoch', 45);
  aufRms(d, 1); // Die Knister zählen in Vielfachen des Brausens.
  knistere(d, rate, knistern, zufall);
  return schleife(d, n, rms);
}
/** Fackel: flatternde kleine Flamme, dazu Harz und Fasern, die knistern (Schleife) */
export const fackel = (rate, zufall) =>
  flamme(rate, zufall, {
    dauer: 9.3,
    tief: 420,
    hauch: 1100,
    flackern: 13,
    tiefe: 0.55,
    knistern: { jeSekunde: 3.2, von: 1500, bis: 5200, staerke: 2.4 },
    rms: 0.1,
  });
/** Großes offenes Feuer: tiefes, ruhiges Brausen, Knacken der Scheite (Schleife) */
export const feuer = (rate, zufall) =>
  flamme(rate, zufall, {
    dauer: 11.9,
    tief: 230,
    hauch: 650,
    flackern: 6,
    tiefe: 0.35,
    knistern: { jeSekunde: 4.5, von: 700, bis: 3200, staerke: 1.7 },
    rms: 0.1,
  });
/** Nachtluft: weicher Wind, der sehr langsam an- und abschwillt (Schleife) */
export function wind(rate, zufall) {
  const n = Math.round(15.1 * rate),
    m = n + Math.round(1.5 * rate),
    a = filtere(rosa(m, zufall), rate, 'tief', 260),
    b = filtere(rosa(m, zufall), rate, 'band', 520, 1.1),
    boe = wandern(m, rate, 0.45, zufall),
    hell = wandern(m, rate, 0.7, zufall),
    d = new Float32Array(m);
  for (let i = 0; i < m; i++) d[i] = a[i] * (1 + 0.5 * boe[i]) + b[i] * 0.5 * (1 + 0.8 * hell[i]);
  filtere(d, rate, 'hoch', 60);
  return schleife(d, n, 0.1);
}

/**
 * Die Magrefa fällt auf den Marmor (Tamid 5:6): »Niemand hört in Jerusalem den anderen vom Klang der Magrefa.« Ein Blatt aus
 * Bronze schlägt auf, springt nach und klingt lange; seine Teiltöne liegen nicht im Verhältnis ganzer Zahlen.
 */
export function magrefa(rate, zufall) {
  const d = leer(rate, 3.6);
  for (const [t, kraft] of [
    [0.004, 1],
    [0.31, 0.55],
    [0.5, 0.34],
    [0.61, 0.2],
    [0.68, 0.11],
  ]) {
    [
      [212, 0.5, 0.95],
      [587, 0.62, 0.8],
      [941, 0.5, 0.62],
      [1489, 0.42, 0.44],
      [2230, 0.3, 0.27],
      [3170, 0.2, 0.16],
    ].forEach(([f, staerke, klingt]) => {
      const g = f * zwischen(zufall, 0.996, 1.004);
      toene(d, rate, t, g, klingt * 0.42, staerke * kraft);
      toene(d, rate, t, g * 1.006, klingt * 0.42, staerke * kraft * 0.6); // Schwebung des Blechs
    });
    stoss(d, rate, t, { von: 300, bis: 5200, an: 0.001, abkling: 0.018, staerke: 2.2 * kraft }, zufall);
  }
  return fertig(d, rate, 1, { an: 0.001, aus: 0.5 });
}
/** Zwei Trompeten nach einem Plan [[ab, Dauer, Stärke], …] in d */
const zweiTrompeten = (d, rate, zufall, plan) =>
  [
    [1, 0],
    [1.0045, 0.022],
  ].forEach(([stimme, spaet]) => {
    for (const [ab, dauer, staerke] of plan) {
      const n = Math.round(dauer * rate),
        lebt = wandern(n, rate, 7, zufall);
      let phase = zufall() * 6;
      for (let i = 0, p = Math.round((ab + spaet) * rate); i < n && p < d.length; i++, p++) {
        const s = i / rate,
          rest = dauer - s,
          // Der Ton springt von etwas tiefer an und wird mit der Kraft heller.
          f = 392 * stimme * (1 - 0.05 * Math.exp(-s / 0.022)) * (1 + 0.0025 * lebt[i]),
          h =
            Math.min(1, s / 0.035) *
            Math.min(1, rest / 0.05) *
            (dauer > 1 ? 0.82 + 0.18 * Math.sin((Math.PI * s) / dauer) : 1);
        phase += (2 * Math.PI * f) / rate;
        let y = 0;
        for (let k = 1; k <= 9 && k * f < rate * 0.45; k++)
          y += Math.sin(k * phase) * k ** (-0.55 - 0.9 * (1 - h)) * (k > 5 ? 0.55 : 1);
        d[p] += y * h * staerke;
      }
      stoss(d, rate, ab + spaet, { von: 700, bis: 3600, an: 0.006, abkling: 0.02, staerke: 0.5 }, zufall);
    }
  });
/**
 * Zwei silberne Trompeten: ein gerades Rohr ohne Grifflöcher, also Naturtöne auf einer Höhe. folge: 't' = Tekia, ein langer
 * Ton; 'r' = Terua, gebrochene kurze Töne. Zwei Bläser sind nie ganz gleich. ANNAHME: Tonhöhe und Klangfarbe.
 */
function trompeten(rate, zufall, folge) {
  const toenePlan = [];
  let t = 0.03;
  for (const was of folge) {
    if (was === 't') {
      toenePlan.push([t, 1.55, 1]);
      t += 1.75;
    } else
      for (let i = 0; i < 9; i++) {
        toenePlan.push([t, 0.13, 0.9]);
        t += i === 8 ? 0.38 : 0.175;
      }
  }
  const d = leer(rate, t + 0.1);
  zweiTrompeten(d, rate, zufall, toenePlan);
  filtere(d, rate, 'tief', 3600);
  return fertig(d, rate, 1, { an: 0.004, aus: 0.08 });
}
/** Tekia, Terua, Tekia (Tamid 7:3; Bamidbar 10:10) */
export const tekiot = (rate, zufall) => trompeten(rate, zufall, 'trt');
/** Eine Tekia beim Abschnitt des Liedes (Tamid 7:3) */
export const tekia = (rate, zufall) => trompeten(rate, zufall, 't');
/**
 * Rosch HaSchana: Tekia, Terua, Tekia. »Das Schofar lang, die Trompeten kurz« (Rosch HaSchana 3:3): Sie beginnen zugleich, und
 * wenn die Trompeten schweigen, steht der Ton des Schofars noch. ANNAHME: Tonhöhe, Klangfarbe und Dauer.
 */
export function schofar(rate, zufall) {
  const lang = [
      [0.03, 2.9],
      [5.35, 3.2],
    ],
    kurz = Array.from({ length: 9 }, (_, i) => [3.2 + i * 0.2, 0.15]),
    d = leer(rate, 8.75);
  zweiTrompeten(d, rate, zufall, [
    ...lang.map(([ab]) => [ab, 1.3, 0.4]),
    ...kurz.slice(0, 5).map(([ab]) => [ab, 0.11, 0.36]),
  ]);
  // Das Horn: rauer als Metall, der Ton springt unten an und rutscht hinauf; am Ende einer Tekia hebt er sich noch einmal.
  for (const [ab, dauer] of [...lang, ...kurz]) {
    const n = Math.round(dauer * rate),
      lebt = wandern(n, rate, 11, zufall),
      rauh = wandern(n, rate, 60, zufall),
      an = dauer > 1 ? 0.09 : 0.02;
    let phase = zufall() * 6;
    for (let i = 0, p = Math.round(ab * rate); i < n && p < d.length; i++, p++) {
      const s = i / rate,
        rest = dauer - s,
        f = 311 * (1 - (dauer > 1 ? 0.2 : 0.1) * Math.exp(-s / an)) * (1 + 0.007 * lebt[i]) * (dauer > 1 ? 1 + 0.05 * Math.exp(-rest / 0.12) : 1), // prettier-ignore
        h = Math.min(1, s / an) * Math.min(1, rest / 0.04) * (0.9 + 0.1 * rauh[i]);
      phase += (2 * Math.PI * f) / rate;
      let y = 0;
      for (let k = 1; k <= 12 && k * f < rate * 0.45; k++)
        y += Math.sin(k * phase + 0.7 * k) * k ** -0.75 * (k % 2 ? 1 : 0.72) * (k > 7 ? 0.5 : 1);
      d[p] += y * h;
    }
    stoss(d, rate, ab, { von: 350, bis: 2400, an: 0.01, abkling: 0.05, staerke: 0.6 }, zufall);
  }
  filtere(d, rate, 'tief', 3200);
  return fertig(d, rate, 1, { an: 0.004, aus: 0.08 });
}
