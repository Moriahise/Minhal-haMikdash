// Ein Weg zu Fuß zu einem angetippten Ziel: zuerst geradeaus, sonst um die Mauern herum (A* auf einem Netz von einer Elle oder
// etwas mehr). Reine Rechnung; was frei ist, sagt frei(x, y, vonX, vonY) wie in hebe.js und jecheskel.js.
const { hypot, max, abs, ceil, round } = Math;

/** Geht man von a nach b geradeaus? */
export function gerade(frei, a, b, schritt = 0.5) {
  const weit = hypot(b[0] - a[0], b[1] - a[1]),
    n = ceil(weit / schritt);
  let [x, y] = a;
  for (let i = 1; i <= n; i++) {
    const [u, v] = [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n];
    if (!frei(u, v, x, y)) return false;
    [x, y] = [u, v];
  }
  return true;
}
const UM = [-1, 0, 1].flatMap((i) => [-1, 0, 1].map((j) => [i, j])).filter(([i, j]) => i || j);

/**
 * @returns [[x, y], …] ohne den Anfang; führt kein Weg ganz hin, endet er so nah wie möglich. null = kein Schritt näher
 */
export function findeWeg(frei, von, nach, { hoechstens = 60000 } = {}) {
  if (gerade(frei, von, nach)) return [nach];
  const weit = hypot(nach[0] - von[0], nach[1] - von[1]),
    netz = weit < 220 ? 1 : weit / 220,
    ort = (i, j) => [von[0] + i * netz, von[1] + j * netz],
    ziel = [round((nach[0] - von[0]) / netz), round((nach[1] - von[1]) / netz)],
    rest = (i, j) => {
      const [a, b] = [abs(i - ziel[0]), abs(j - ziel[1])];
      return max(a, b) + 0.414 * Math.min(a, b);
    },
    schluessel = (i, j) => (i + 5000) * 10001 + j + 5000,
    knoten = new Map(),
    haufen = []; // kleinster Wert zuoberst
  const lege = (k) => {
      let n = haufen.push(k) - 1;
      while (n && haufen[(n - 1) >> 1].f > k.f) ((haufen[n] = haufen[(n - 1) >> 1]), (n = (n - 1) >> 1));
      haufen[n] = k;
    },
    nimm = () => {
      const oben = haufen[0],
        k = haufen.pop();
      if (!haufen.length) return oben;
      let n = 0;
      for (;;) {
        let c = 2 * n + 1;
        if (c >= haufen.length) break;
        if (c + 1 < haufen.length && haufen[c + 1].f < haufen[c].f) c++;
        if (haufen[c].f >= k.f) break;
        haufen[n] = haufen[c];
        n = c;
      }
      haufen[n] = k;
      return oben;
    };
  const anfang = { i: 0, j: 0, g: 0, f: rest(0, 0), vor: null };
  knoten.set(schluessel(0, 0), anfang);
  lege(anfang);
  let bester = anfang;
  for (let zahl = 0; haufen.length && zahl < hoechstens; zahl++) {
    const k = nimm();
    if (k.zu) continue;
    k.zu = true;
    if (rest(k.i, k.j) < rest(bester.i, bester.j)) bester = k;
    if (k.i === ziel[0] && k.j === ziel[1]) break;
    const [x, y] = ort(k.i, k.j);
    for (const [di, dj] of UM) {
      const [i, j] = [k.i + di, k.j + dj],
        s = schluessel(i, j),
        alt = knoten.get(s),
        g = k.g + (di && dj ? 1.414 : 1);
      if (alt && (alt.zu || alt.g <= g)) continue;
      const p = ort(i, j);
      if (netz > 1.3 ? !gerade(frei, [x, y], p, 1) : !frei(...p, x, y)) continue;
      const neu = { i, j, g, f: g + rest(i, j), vor: k };
      knoten.set(s, neu);
      lege(neu);
    }
  }
  if (bester === anfang) return null;
  const roh = [];
  for (let k = bester; k.vor; k = k.vor) roh.unshift(ort(k.i, k.j));
  if (gerade(frei, roh.at(-1), nach)) roh.push(nach);
  // Glätten: so weit geradeaus, wie es geht
  const aus = [];
  let a = von,
    i = 0;
  while (i < roh.length) {
    let n = i,
      sprung = 1;
    while (n + sprung < roh.length && gerade(frei, a, roh[n + sprung])) ((n += sprung), (sprung *= 2));
    while (sprung > 1) {
      sprung >>= 1;
      if (n + sprung < roh.length && gerade(frei, a, roh[n + sprung])) n += sprung;
    }
    a = roh[n];
    aus.push(a);
    i = n + 1;
  }
  return aus;
}
