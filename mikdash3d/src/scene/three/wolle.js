// Wolle und Haar als Oberfläche (Normalenkarte), beim Laden gerechnet statt geladen. Kachelt in beide Richtungen.
import * as THREE from 'three';
const zufall = (x, y, k) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
const N = 256;
/** Aus einer Höhe h(x, y) in Bildpunkten wird die Karte der Neigungen. */
function karte(hoehe, steil) {
  const h = new Float32Array(N * N),
    d = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) h[y * N + x] = hoehe(x / N, y / N);
  const an = (x, y) => h[((y + N) % N) * N + ((x + N) % N)];
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const a = (an(x - 1, y) - an(x + 1, y)) * steil,
        b = (an(x, y - 1) - an(x, y + 1)) * steil,
        l = Math.hypot(a, b, 1);
      d.set([(a / l) * 127 + 128, (b / l) * 127 + 128, (1 / l) * 127 + 128, 255], (y * N + x) * 4);
    }
  const t = new THREE.DataTexture(d, N, N);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}
const fertig = {};
/** Runde Löckchen, dicht an dicht, jede mit einem Wirbel */
export const wolle = () =>
  (fertig.wolle ||= karte((x, y) => {
    const Z = 9;
    let nah = 9,
      wer = [0, 0, 0];
    const gx = Math.floor(x * Z),
      gy = Math.floor(y * Z);
    for (let j = -1; j < 2; j++)
      for (let i = -1; i < 2; i++) {
        const cx = (gx + i + Z) % Z,
          cy = (gy + j + Z) % Z,
          dx = gx + i + 0.15 + 0.7 * zufall(cx, cy, 1) - x * Z,
          dy = gy + j + 0.15 + 0.7 * zufall(cx, cy, 2) - y * Z,
          r = Math.hypot(dx, dy);
        if (r < nah) ((nah = r), (wer = [dx, dy, zufall(cx, cy, 3)]));
      }
    const dreh = Math.atan2(wer[1], wer[0]) * (wer[2] > 0.5 ? 1 : -1);
    return Math.sqrt(Math.max(0, 1 - nah * nah)) + 0.05 * Math.sin(dreh * 2 + nah * 14 + wer[2] * 6);
  }, 5));
/** Kurzes anliegendes Haar: feine Striche längs (v) */
export const haarkleid = () =>
  (fertig.haar ||= karte((x, y) => {
    const s = (X, Y, k) => {
      const a = Math.floor(X * x),
        fy = y * Y + zufall(a, 0, k) * Y,
        b = Math.floor(fy);
      return zufall(a, b % Y, k + 1) * Math.sin(Math.PI * (fy - b)) * Math.sin(Math.PI * (X * x - a));
    };
    return s(64, 6, 1) + 0.7 * s(96, 9, 5);
  }, 1.6));
