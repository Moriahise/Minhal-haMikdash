// Das Wasser am Kijor: zwölf Hähne (Joma 3:10), ringsum eine Rinne und ein Ablauf zum Altar hin, wie im Zweiten Tempel
// (mikdash/geraete.js). Steht jemand davor, laufen alle Hähne, sonst drei. Hähne und Rinne sind Annahme: Jecheskel nennt den
// Kijor nicht. Alles in Ellen auf dem Blatt des Hauses, um KIJOR als Mitte.
import * as THREE from 'three';
import { ALTAR, KIJOR } from './jecheskel.js';

const { PI, sin, cos, floor, hypot, sqrt } = Math;
const HAHN = { innen: 1.5, aussen: 2, hoch: 2.3, unten: 2.16 },
  RINNE = [1.95, 2.85],
  STELLUNGEN = 4; // so viele Bilder hat ein Strahl, neunmal je Sekunde eines
/** Richtung des Hahns i, von Süden aus gezählt: [nach Osten, nach Süden] */
const richtung = (i) => [sin(((i + 0.5) * PI) / 6), cos(((i + 0.5) * PI) / 6)];
/** Diese beiden gießen dem, der sich heiligt, über Hände und Füße (dienstbau.js) */
export const SUEDHAEHNE = [0, 11];
export const ALLE_HAEHNE = Array.from({ length: 12 }, (_, i) => i);

/** Ein Strahl vom Hahn in die Rinne, entlang +x; art verschiebt ihn ein wenig */
function strahl(art) {
  const n = 9,
    seiten = 6,
    orte = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n,
      w = 0.014 * sin(i * 2.1 + art * 1.7);
    orte.push([HAHN.aussen + 0.32 * sqrt(u) + w, (HAHN.unten - 0.04) * (1 - u * u) + 0.07, 0.014 * cos(i * 1.7 + art * 2.3), 0.07 * (1 - 0.4 * u) * (1 + 0.25 * sin(i * 2.6 - art * 1.57))]); // prettier-ignore
  }
  const ecken = [],
    index = [];
  orte.forEach(([x, h, z, r], i) => {
    for (let k = 0; k < seiten; k++)
      ecken.push(x + cos((k / seiten) * 2 * PI) * r, h, z + sin((k / seiten) * 2 * PI) * r);
    if (!i) return;
    for (let k = 0; k < seiten; k++) {
      const [a, b] = [(i - 1) * seiten + k, (i - 1) * seiten + ((k + 1) % seiten)];
      index.push(a, a + seiten, b, b, a + seiten, b + seiten);
    }
  });
  // Wo er auftrifft, spritzt es
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05 + art * 0.6,
      r = 0.08 + 0.06 * ((i + art) % 3),
      [x, z, s, b] = [HAHN.aussen + 0.32 + cos(a) * r, sin(a) * r, 0.05, ecken.length / 3];
    ecken.push(x - s, 0.07, z, x, 0.07, z - s, x + s, 0.07, z, x, 0.07, z + s, x, 0.1 + 0.05 * ((i + art) % 2), z);
    index.push(b, b + 1, b + 4, b + 1, b + 2, b + 4, b + 2, b + 3, b + 4, b + 3, b, b + 4);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(ecken, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

/**
 * @param ort [x, Höhe des Hofes, y] der Landschaft
 * @returns { gruppe, zeige(zeit, steht, ausser), laeuft(), entferne() }
 */
export function baueKijor(ort) {
  const gruppe = new THREE.Group(),
    weg = [],
    merke = (x) => (weg.push(x), x),
    bronze = merke(new THREE.MeshLambertMaterial({ color: '#b98a4a' })),
    stein = merke(new THREE.MeshLambertMaterial({ color: '#d9d0ba', side: THREE.DoubleSide })),
    wasser = merke(new THREE.MeshPhongMaterial({ color: '#a9d3dc', emissive: '#3f6570', shininess: 120, specular: '#ffffff', transparent: true, opacity: 0.86, side: THREE.DoubleSide })), // prettier-ignore
    lache = merke(
      new THREE.MeshPhongMaterial({ color: '#7fa9b2', emissive: '#27424a', shininess: 140, specular: '#ffffff' }),
    ),
    fuege = (form, stoff) => {
      const m = new THREE.Mesh(merke(form), stoff);
      m.receiveShadow = true;
      gruppe.add(m);
      return m;
    },
    flach = (m, h) => (m.rotateX(-PI / 2), (m.position.y = h), m);
  gruppe.position.set(...ort);
  flach(fuege(new THREE.RingGeometry(RINNE[0] - 0.18, RINNE[1] + 0.2, 48), stein), 0.03);
  flach(fuege(new THREE.RingGeometry(...RINNE, 48), lache), 0.045);
  flach(fuege(new THREE.CircleGeometry(1.75, 32), lache), 3.61);
  // Der Ablauf endet am Jesod; von dort geht es mit dem übrigen Blut in den Kanal (Middot 3:2)
  const lang = -ALTAR.halb - KIJOR[0] - RINNE[1];
  flach(fuege(new THREE.PlaneGeometry(lang, 0.7), stein), 0.028).position.x = RINNE[1] + lang / 2;
  flach(fuege(new THREE.PlaneGeometry(lang + 0.2, 0.34), lache), 0.04).position.x = RINNE[1] + lang / 2 - 0.1;
  const rohr = new THREE.CylinderGeometry(0.07, 0.07, hypot(HAHN.aussen - HAHN.innen, HAHN.hoch - HAHN.unten), 8),
    haehne = new THREE.InstancedMesh(merke(rohr), bronze, 12),
    lage = new THREE.Object3D(),
    strahlen = Array.from({ length: STELLUNGEN }, (_, art) => {
      const m = new THREE.InstancedMesh(merke(strahl(art)), wasser, 12);
      m.frustumCulled = false;
      m.count = 0;
      gruppe.add(m);
      return m;
    }),
    hoch = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < 12; i++) {
    const [a, b] = richtung(i),
      r = (HAHN.innen + HAHN.aussen) / 2;
    lage.position.set(a * r, (HAHN.hoch + HAHN.unten) / 2, b * r);
    lage.quaternion.setFromUnitVectors(hoch, new THREE.Vector3(a * (HAHN.aussen - HAHN.innen), HAHN.unten - HAHN.hoch, b * (HAHN.aussen - HAHN.innen)).normalize()); // prettier-ignore
    lage.updateMatrix();
    haehne.setMatrixAt(i, lage.matrix);
  }
  gruppe.add(haehne);
  let laeuft = 0;
  return {
    gruppe,
    laeuft: () => laeuft,
    /** @param steht ob jemand vor dem Kijor steht; ausser = Nummern der Hähne, die eben jemandem über die Hände laufen */
    zeige(zeit, steht, ausser = []) {
      const art = floor(zeit * 9);
      for (const m of strahlen) m.count = 0;
      laeuft = 0;
      lage.scale.setScalar(1);
      lage.position.set(0, 0, 0);
      for (let i = 0; i < 12; i++) {
        if ((!steht && i % 4 !== 1) || ausser.includes(i)) continue;
        const [a, b] = richtung(i),
          m = strahlen[(art + i) % STELLUNGEN];
        lage.quaternion.setFromAxisAngle(hoch, Math.atan2(-b, a));
        lage.updateMatrix();
        m.setMatrixAt(m.count++, lage.matrix);
        m.instanceMatrix.needsUpdate = true;
        laeuft++;
      }
    },
    entferne() {
      for (const x of weg) x.dispose();
      for (const m of [haehne, ...strahlen]) m.dispose();
    },
  };
}
