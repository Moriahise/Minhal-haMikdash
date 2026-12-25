// PBR-Materialien. Die Farbe der Bauteile kommt aus dem Modell (Vertexfarben),
// die Texturen liefern Struktur, Fugen und Glanz. Fehlt eine Texturdatei,
// bleibt das Material mit seinen Grundwerten benutzbar.
import * as THREE from 'three';
import { mitLichtraum } from './lichtraum.js';
import { mitStein } from './stein.js';

/** Materialnummern im Mesh3D-Format. 0–6 stammen aus Version 13.1. */
export const MAT = {
  GLATT: 0,
  QUADER: 1,
  PFLASTER: 2,
  WASSER: 3,
  LEUCHT: 4,
  GOLD: 5,
  GELAENDE: 6,
  MARMOR: 7,
  MARMORLAGEN: 8,
  HOLZ: 9,
  STOFF: 10,
  BRONZE: 11,
  SILBER: 12,
  KALKWEISS: 13,
  FELS: 14,
  LAUB: 15,
};
// kachel: Kantenlänge einer Texturkachel in Welteinheiten bei Einheit 1
export const KLASSEN = [
  { name: 'glatt', kachel: 4, rauheit: 0.82 },
  { name: 'quader', textur: 'quader', kachel: 10, rauheit: 1, relief: 0.9 },
  { name: 'pflaster', textur: 'pflaster', kachel: 10, rauheit: 1, relief: 0.6 },
  { name: 'wasser', kachel: 9, rauheit: 0.07 },
  { name: 'leucht', kachel: 1, rauheit: 1 },
  {
    name: 'gold',
    textur: 'gold',
    kachel: 5,
    rauheit: 1.05,
    metall: 1,
    relief: 0.3,
  },
  { name: 'gelaende', textur: 'boden', kachel: 15, rauheit: 1, relief: 0.8 },
  { name: 'marmor', textur: 'marmor', kachel: 8, rauheit: 0.6, relief: 0.3 },
  {
    name: 'marmorlagen',
    textur: 'marmorlagen',
    kachel: 8,
    rauheit: 1,
    relief: 0.8,
  },
  { name: 'holz', textur: 'holz', kachel: 3, rauheit: 1, relief: 0.8 },
  { name: 'stoff', textur: 'stoff', kachel: 2.5, rauheit: 1, relief: 0.5 },
  {
    name: 'bronze',
    textur: 'gold',
    kachel: 4,
    rauheit: 1.6,
    metall: 1,
    relief: 0.7,
  },
  {
    name: 'silber',
    textur: 'gold',
    kachel: 4,
    rauheit: 1.3,
    metall: 1,
    relief: 0.35,
  },
  { name: 'kalkweiss', textur: 'fels', kachel: 7, rauheit: 0.95, relief: 0.2, nurRelief: true },
  { name: 'fels', textur: 'fels', kachel: 22, rauheit: 1, relief: 1 },
  { name: 'laub', kachel: 3, rauheit: 0.9 },
];

export const uhr = { value: 0 };
const lader = new THREE.TextureLoader();
const pfad = (n) => `${import.meta.env.BASE_URL}textures/${n}.webp`;
const offen = [];
/** Wartet, bis alle angeforderten Texturen geladen (oder als fehlend erkannt) sind. */
export const geladen = () => Promise.all(offen);
export function textur(name, srgb, aniso = 8) {
  let fertig;
  offen.push(new Promise((r) => (fertig = r)));
  const t = lader.load(
    pfad(name),
    () => {
      t.dispose(); // Größe ändert sich gegenüber dem Platzhalter
      t.needsUpdate = true;
      fertig();
    },
    undefined,
    () => {
      console.info('Textur fehlt, Grundfarbe bleibt:', name);
      fertig();
    },
  );
  // Bis zum Laden (und bei fehlender Datei) ein neutraler Bildpunkt
  const c = document.createElement('canvas');
  c.width = c.height = 1;
  const x = c.getContext('2d');
  x.fillStyle = name.endsWith('_normal')
    ? '#8080ff'
    : name.endsWith('_rau')
      ? '#ffd000'
      : name.startsWith('laub')
        ? '#7c8a68'
        : '#cccccc';
  x.fillRect(0, 0, 1, 1);
  t.image = c;
  t.needsUpdate = true;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = aniso;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const satz = new Map();
function texturen(name) {
  if (!satz.has(name))
    satz.set(name, {
      map: textur(name + '_farbe', true),
      normalMap: textur(name + '_normal'),
      rau: textur(name + '_rau'),
    });
  return satz.get(name);
}
let kornkarte;
export function material(nr) {
  const k = KLASSEN[nr] || KLASSEN[0];
  if (k.material) return k.material;
  if (nr === MAT.LEUCHT)
    return (k.material = new THREE.MeshBasicMaterial({
      vertexColors: true,
      name: k.name,
    }));
  const m = new THREE.MeshStandardMaterial({
    name: k.name,
    vertexColors: true,
    roughness: k.rauheit,
    metalness: k.metall || 0,
    side: THREE.DoubleSide,
    shadowSide: THREE.DoubleSide,
  });
  if (k.textur) {
    const t = texturen(k.textur);
    if (!k.nurRelief) m.map = t.map;
    // Farbkarten sind auf den Mittelwert 0,8 (sRGB) normiert; Ausgleich, damit die Modellfarbe erhalten bleibt.
    if (!k.nurRelief) m.color.setScalar(1.62);
    if (k.metall) m.envMapIntensity = 1.7;
    m.normalMap = t.normalMap;
    m.normalScale.setScalar(k.relief);
    m.roughnessMap = t.rau;
    m.aoMap = t.rau;
    m.aoMapIntensity = 0.7;
    mitStein(m, k.name, () => (kornkarte ||= textur('korn')));
  }
  if (nr === MAT.WASSER) {
    const n = textur('wasser_normal');
    m.onBeforeCompile = (s) => {
      s.uniforms.uWasser = { value: n };
      s.uniforms.uUhr = uhr;
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec2 uv0;varying vec2 vW;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=uv0;');
      s.fragmentShader = s.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\nuniform sampler2D uWasser;uniform float uUhr;varying vec2 vW;',
        )
        .replace(
          '#include <normal_fragment_maps>',
          `vec3 w1=texture2D(uWasser,vW+vec2(uUhr*.021,uUhr*.013)).xyz*2.-1.,w2=texture2D(uWasser,vW*1.7-vec2(uUhr*.016,-uUhr*.019)).xyz*2.-1.;
           vec2 w=(w1.xy+w2.xy)*.10;normal=normalize(normal+(viewMatrix*vec4(w.x,0.,w.y,0.)).xyz);`,
        )
        .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=vec3(.30,.55,.60);');
    };
  }
  return (k.material = mitLichtraum(m));
}

/** Farbe → Materialklasse für Flächen, die Version 13.1 nur über die Farbe unterschied. */
export function klasseAusFarbe(r, g, b) {
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b),
    d = max - min,
    s = max ? d / max : 0;
  if (d < 0.02) return MAT.GLATT;
  let h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h *= 60;
  if (h < 0) h += 360;
  if (h > 62 && h < 170 && s > 0.1 && max < 0.72) return MAT.LAUB;
  if (h > 18 && h < 46 && s > 0.3 && max > 0.3 && max < 0.74) return MAT.HOLZ;
  return MAT.GLATT;
}
