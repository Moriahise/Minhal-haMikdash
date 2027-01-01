// Die 71 Bilder an der Brüstung der Empore (rat.js): ein Netz für alle Bilder, eines für die Rahmen, und der Rahmen um das gewählte.
import * as THREE from 'three';
import { Form } from './formen.js';
import { KANTE, REIHE, SPALTEN, TAFELN, ZEILEN, ausschnitt } from './rat.js';

const { cos, sin } = Math,
  GOLD = new THREE.Color('#c79a3f').toArray(),
  DUNKEL = new THREE.Color('#3a2a1c').toArray();

export function baueRat({ gruppe, merke, netz, stoff, kamera }) {
  const p = [],
    n = [],
    uv = [],
    rahmen = new Form(),
    k = KANTE / 2;
  TAFELN.forEach((t, i) => {
    const [u, v] = ausschnitt(REIHE[i]),
      [vx, vz] = [sin(t.w), cos(t.w)], // nach vorn
      [rx, rz] = [vz, -vx], // nach rechts, vom Betrachter aus
      ecke = (a, b) => [t.x + rx * a * k + vx * 0.07, t.h + b * k, t.y + rz * a * k + vz * 0.07];
    for (const [a, b] of [
      [-1, 1],
      [-1, -1],
      [1, 1],
      [1, 1],
      [-1, -1],
      [1, -1],
    ]) {
      // prettier-ignore
      p.push(...ecke(a, b));
      n.push(vx, 0, vz);
      // Ein halber Bildpunkt Rand, damit das Nachbarbild nicht hereinscheint
      uv.push(u + ((a + 1) / 2 * 0.986 + 0.007) / SPALTEN, 1 - v - ((1 - b) / 2 * 0.986 + 0.007) / ZEILEN); // prettier-ignore
    }
    const quer = Math.abs(vx) > 0.5;
    for (const [rand, tief, ton] of [[0.16, 0.03, DUNKEL], [0.1, 0.06, GOLD]]) rahmen.quader({ x: t.x + vx * (tief - 0.04), y: t.y + vz * (tief - 0.04), l: quer ? 0.08 : KANTE + rand, t: quer ? KANTE + rand : 0.08 }, t.h - k - rand / 2, t.h + k + rand / 2, ton); // prettier-ignore
  });
  const form = new THREE.BufferGeometry();
  for (const [name, werte, je] of [['position', p, 3], ['normal', n, 3], ['uv', uv, 2]]) form.setAttribute(name, new THREE.Float32BufferAttribute(werte, je)); // prettier-ignore
  const bild = merke(new THREE.TextureLoader().load(`${import.meta.env.BASE_URL}bilder/beit-din.webp`));
  bild.colorSpace = THREE.SRGBColorSpace;
  bild.anisotropy = 4;
  netz(rahmen.fertig(), merke(stoff()), { wirft: false });
  netz(form, merke(new THREE.MeshLambertMaterial({ map: bild, emissive: '#ffffff', emissiveMap: bild, emissiveIntensity: 0.25 })), { wirft: false }); // prettier-ignore
  // Ein heller Rand um das Bild, von dem die Karte gerade spricht
  const rand = new THREE.Shape(),
    loch = new THREE.Path();
  for (const [f, g] of [[rand, k + 0.16], [loch, k + 0.02]]) (f.moveTo(-g, -g), f.lineTo(g, -g), f.lineTo(g, g), f.lineTo(-g, g), f.closePath()); // prettier-ignore
  rand.holes.push(loch);
  const wahl = new THREE.Mesh(merke(new THREE.ShapeGeometry(rand)), merke(new THREE.MeshBasicMaterial({ color: '#ffe49a', toneMapped: false }))); // prettier-ignore
  wahl.visible = false;
  gruppe.add(wahl);
  const punkt = new THREE.Vector3();
  return {
    /** Platz in der Reihe hervorheben; null = keinen */
    waehle(i) {
      wahl.visible = i != null;
      if (i == null) return;
      const t = TAFELN[i];
      wahl.position.set(t.x + sin(t.w) * 0.1, t.h, t.y + cos(t.w) * 0.1);
      wahl.rotation.y = t.w;
    },
    /** Welches Bild an einer Stelle der Ansicht liegt; x, y von −1 bis 1, weit = Umkreis in denselben Einheiten */
    bei(x, y, weitX, weitY) {
      let best = null,
        nah = 1;
      TAFELN.forEach((t, i) => {
        punkt.set(t.x, t.h, t.y).project(kamera);
        if (punkt.z > 1) return;
        const d = Math.hypot((punkt.x - x) / weitX, (punkt.y - y) / weitY);
        if (d < nah) [best, nah] = [i, d];
      });
      return best;
    },
  };
}
