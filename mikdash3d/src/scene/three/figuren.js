// Figuren aus GLB-Dateien: Jede Rolle wird einmal geladen, ihre Bewegungen werden in eine
// Knochentextur gerechnet und beliebig oft als Instanz gezeichnet (eigene Phase, Farbe, Größe).
// Fehlt eine Datei, zeichnet human3() wie in 13.1 die schematische Figur.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { textur, uhr } from './materialien.js';
import { mitLichtraum } from './lichtraum.js';

/** Hier werden Modelle ausgetauscht. hoehe: Körpergröße im Modellmaß von 13.1 (3,1 je Größe 1). */
export const MODEL_CONFIG = {
  kohen: { datei: 'kohen.glb', hoehe: 3.1 },
  kohen_gadol: { datei: 'kohen_gadol.glb', hoehe: 3.15 },
  kohen_gadol_weiss: { datei: 'kohen_gadol_weiss.glb', hoehe: 3.15 },
  levi: { datei: 'levi.glb', hoehe: 3.1 },
  pilger: { datei: 'pilger.glb', hoehe: 3.1 },
  pilgerin: { datei: 'pilgerin.glb', hoehe: 2.95 },
  arbeiter: { datei: 'arbeiter.glb', hoehe: 3.1 },
  gelehrter: { datei: 'gelehrter.glb', hoehe: 3.1 },
  schaf: { datei: 'schaf.glb', hoehe: 1.75 },
  ziege: { datei: 'ziege.glb', hoehe: 2 },
  rind: { datei: 'rind.glb', hoehe: 2.9 },
  rind_bikkurim: { datei: 'rind_bikkurim.glb', hoehe: 2.9 }, // vergoldete Hörner, Olivenkranz (Bikkurim 3:3)
  para: { datei: 'para.glb', hoehe: 2.9 }, // vollständig rot, auch Hörner und Hufe (vgl. Para 2:2)
  esel: { datei: 'esel.glb', hoehe: 2.75 },
};
/** Wer an jedem Tag im Bild ist, kommt zuerst; die anderen folgen, sobald diese stehen. */
const ZUERST = ['kohen', 'levi', 'pilger', 'pilgerin', 'schaf'];
/** Ersatznamen, damit auch Fremdmodelle (z. B. Mixamo) ohne Umbenennen laufen. */
const CLIP_ERSATZ = {
  Idle: ['idle', 'stand', 'breathing'],
  Walk: ['walk', 'walking'],
  Carry: ['carry', 'carrying', 'Walk'],
  CarryIdle: ['Carry', 'Idle'],
  CarryShoulder: ['Carry', 'Walk'],
  PlayInstrument: ['play', 'playing', 'guitar', 'Idle'],
  Graze: ['graze', 'eat', 'Idle'],
  // Nachtwache: nur kohen.glb und levi.glb haben diese Bewegungen
  Doze: ['Idle'],
  Sleep: ['Sit'],
  SitDown: ['Sit'],
  StandUp: ['Idle'],
  Greet: ['Idle'],
  TorchWalk: ['Carry'],
  TorchIdle: ['CarryIdle'],
  StaffWalk: ['Walk'],
  StaffIdle: ['Idle'],
  StaffTap: ['Idle'],
};
/** Zu jedem Gang das Stehen und umgekehrt */
const STEHT = {
    Walk: 'Idle',
    Carry: 'CarryIdle',
    CarryShoulder: 'CarryIdle',
    TorchWalk: 'TorchIdle',
    StaffWalk: 'StaffIdle',
  },
  GEHT = { Idle: 'Walk', CarryIdle: 'Carry', TorchIdle: 'TorchWalk', StaffIdle: 'StaffWalk' };
const WEICH = 0.35; // Sekunden der Überblendung, wenn die Figur nichts anderes sagt
const BILDER = 20; // Zwischenbilder je Sekunde

const KOPF = `
uniform highp sampler2D uKnochen;uniform int uBreite;uniform float uUhrF;
attribute vec4 aClip;attribute vec3 aPhase;
mat4 knochen(int bild,float nr){int i=(bild*uBreite)+int(nr+.5)*3;ivec2 g=textureSize(uKnochen,0);
 vec4 a=texelFetch(uKnochen,ivec2(i%g.x,i/g.x),0),b=texelFetch(uKnochen,ivec2((i+1)%g.x,(i+1)/g.x),0),c=texelFetch(uKnochen,ivec2((i+2)%g.x,(i+2)/g.x),0);
 return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}
mat4 haltung(int bild){return knochen(bild,skinIndex.x)*skinWeight.x+knochen(bild,skinIndex.y)*skinWeight.y+knochen(bild,skinIndex.z)*skinWeight.z+knochen(bild,skinIndex.w)*skinWeight.w;}
#ifdef MIT_AUGEN
attribute vec4 aLid;
#define ORT mix(position,aLid.xyz,aLid.w*aClip.w)
#else
#define ORT position
#endif
mat4 bewegung(){float f=fract(aPhase.x+uUhrF*aClip.z)*(aClip.y-1.);int b=int(floor(f));float t=fract(f);mat4 m=haltung(int(aClip.x)+b)*(1.-t)+haltung(int(aClip.x)+min(b+1,int(aClip.y)-1))*t;
 if(aPhase.z>0.){int c=int(floor(aPhase.y));t=fract(aPhase.y);m=m*(1.-aPhase.z)+(haltung(c)*(1.-t)+haltung(c+1)*t)*aPhase.z;}
 return m;}`;
function belebe(material, tex, breite) {
  const eintrag = (s) => {
    s.uniforms.uKnochen = { value: tex };
    s.uniforms.uBreite = { value: breite };
    s.uniforms.uUhrF = uhr;
    s.vertexShader = s.vertexShader.replace(
      '#include <common>',
      '#include <common>\nattribute vec4 skinIndex;attribute vec4 skinWeight;' + KOPF,
    );
    if (
      s.vertexShader.includes('#include <beginnormal_vertex>') &&
      s.vertexShader.includes('#include <defaultnormal_vertex>')
    )
      s.vertexShader = s.vertexShader
        .replace('#include <beginnormal_vertex>', 'mat4 lebend=bewegung();vec3 objectNormal=mat3(lebend)*normal;')
        .replace('#include <begin_vertex>', 'vec3 transformed=(lebend*vec4(ORT,1.)).xyz;');
    else
      s.vertexShader = s.vertexShader.replace(
        '#include <begin_vertex>',
        'vec3 transformed=(bewegung()*vec4(ORT,1.)).xyz;',
      );
  };
  material.onBeforeCompile = eintrag;
  material.customProgramCacheKey = () => 'figur' + material.type + (material.defines?.MIT_AUGEN ? 'a' : '');
  return material;
}

/** Wie weit die Augen bei einer Bewegung geschlossen sind, 0 … 1 */
const LID = { Sleep: 1, Doze: 0.8 };
/** Lidschlag: alle paar Sekunden für einen Augenblick, bei jedem zu anderer Zeit */
const blinzelt = (nr, zeit) => {
  const takt = 3.4 + ((nr * 0.618) % 1) * 2.6,
    t = (zeit + nr * 1.7) % takt;
  return t < 0.18 ? Math.sin((Math.PI * t) / 0.18) : 0;
};
/** Wo die Haut in Augenhöhe liegt: Abstand von der Mitte des Gesichts → nach vorn; an den Modellen gemessen, in Metern */
const GESICHT = [
  [0.018, 0.1038],
  [0.022, 0.0984],
  [0.0275, 0.092],
  [0.033, 0.0908],
  [0.038, 0.09],
];
function hautBei(x) {
  const k = Math.max(
      1,
      GESICHT.findIndex(([w]) => w >= x),
    ),
    [a, za] = GESICHT[k - 1],
    [b, zb] = GESICHT[k];
  return za + ((zb - za) * (x - a)) / (b - a);
}
/**
 * Die Modelle haben keine Lider. Schließen sich die Augen, sinkt deshalb der Augapfel hinter die Haut, und die Iris wird
 * zum Strich der Wimpern. Hier steht zu jeder Ecke beider Augen, wohin sie dann rückt; w = 1 bei den Augen, sonst 0.
 * Maße der Augen wie in werkzeuge/figuren.mjs, in Metern; einheit und null führen auf das verdichtete Netz.
 */
function lider(netz) {
  const g = netz.geometry,
    n = g.attributes.position.count,
    lid = new Float32Array(n * 4),
    p = new THREE.Vector3(),
    q = new THREE.Vector3();
  let zahl = 0;
  // Das Netz steht in Ruhe: Der Kopf ist gegen das Modell nur verschoben und gestreckt.
  const paare = [];
  for (let i = 0; i < n; i++) {
    netz.getVertexPosition(i, p);
    const x = Math.abs(p.x);
    if (x < 0.013 || x > 0.043 || Math.abs(p.y - 1.638) > 0.0095 || p.z < 0.07) continue;
    q.fromBufferAttribute(g.attributes.position, i);
    paare.push([i, p.clone(), q.clone()]);
  }
  if (paare.length < 40) return null;
  const spanne = (k, w) => Math.max(...paare.map((a) => a[k][w])) - Math.min(...paare.map((a) => a[k][w])),
    streck = spanne(2, 'x') / spanne(1, 'x'),
    [, m0, e0] = paare[0];
  for (const [i, m] of paare) {
    const s = Math.sign(m.x),
      iris =
        Math.abs(Math.hypot((m.x - s * 0.0275) / 0.0058, (m.y - 1.6385) / 0.0064, (m.z - 0.0935) / 0.0045) - 1) < 0.12,
      // Strich der Wimpern: breiter als die Iris, flach, außen leicht gehoben, dicht auf der Haut
      quer = Math.min(0.038, Math.max(0.018, 0.028 + (Math.abs(m.x) - 0.0275) * 2)),
      ziel = iris
        ? [s * quer, 1.634 + (m.y - 1.6385) * 0.14 + 0.0016 * ((quer - 0.028) / 0.01) ** 2, hautBei(quer) + 0.0012]
        : [m.x, m.y, m.z - 0.022];
    lid.set([...['x', 'y', 'z'].map((w, k) => e0[w] + (ziel[k] - m0[w]) * streck), 1], i * 4);
    zahl++;
  }
  return zahl && lid;
}

/**
 * Fassung für Figuren von wenigen Pixeln: Ecken einer Rasterzelle fallen zusammen, entartete Dreiecke
 * entfallen. Nur die Indexliste ist neu, alle Eckdaten werden mit der mittleren Fassung geteilt.
 */
function vergroebert(g, zelle) {
  const p = g.attributes.position,
    alt = g.index,
    zellen = new Map(),
    neu = [],
    schon = new Set(),
    vertreter = new Uint32Array(p.count);
  for (let i = 0; i < p.count; i++) {
    const k = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => Math.round(v / zelle)).join();
    if (!zellen.has(k)) zellen.set(k, i);
    vertreter[i] = zellen.get(k);
  }
  for (let i = 0; i < alt.count; i += 3) {
    const [a, b, c] = [0, 1, 2].map((j) => vertreter[alt.getX(i + j)]);
    if (a === b || b === c || a === c) continue;
    const k = [a, b, c].sort((x, y) => x - y).join();
    if (schon.has(k)) continue;
    schon.add(k);
    neu.push(a, b, c);
  }
  const fertig = new THREE.BufferGeometry();
  Object.assign(fertig.attributes, g.attributes);
  fertig.setIndex(neu);
  return fertig;
}

class Modell {
  constructor(name, gltf, gruppe) {
    this.name = name;
    this.gruppe = gruppe;
    const szene = gltf.scene,
      netze = [];
    szene.updateMatrixWorld(true);
    szene.traverse((n) => n.isMesh && netze.push(n));
    // Alle Knochen aller Netze in eine gemeinsame Liste
    const paare = [];
    for (const n of netze) {
      n.basis = paare.length;
      if (n.isSkinnedMesh) n.skeleton.bones.forEach((b, i) => paare.push({ b, inv: n.skeleton.boneInverses[i], n }));
      else paare.push({ b: n, inv: null, n });
    }
    // Netze mit demselben Skelett teilen sich die Einträge
    const gesehen = new Map(),
      kurz = [];
    for (const n of netze) {
      const s = n.isSkinnedMesh
        ? n.skeleton.bones[0].uuid +
          [n.bindMatrix, ...n.skeleton.boneInverses].map((x) => x.elements.map((v) => v.toFixed(5)).join()).join('|')
        : n.uuid;
      if (!gesehen.has(s)) {
        gesehen.set(s, kurz.length);
        kurz.push(...paare.slice(n.basis, n.basis + (n.isSkinnedMesh ? n.skeleton.bones.length : 1)));
      }
      n.basis = gesehen.get(s);
    }
    this.breite = kurz.length * 3;
    const mixer = new THREE.AnimationMixer(szene),
      daten = [],
      M = new THREE.Matrix4();
    this.clips = {};
    let bilder = 0;
    const bild = () => {
      szene.updateMatrixWorld(true);
      for (const { b, inv, n } of kurz) {
        if (inv) M.multiplyMatrices(b.matrixWorld, inv).multiply(n.bindMatrix);
        else M.copy(b.matrixWorld);
        const e = M.elements;
        daten.push(e[0], e[4], e[8], e[12], e[1], e[5], e[9], e[13], e[2], e[6], e[10], e[14]);
      }
      bilder++;
    };
    // Höhe und Fußpunkt aus der Ruhehaltung ohne Gegenstände bestimmen
    const box = new THREE.Box3();
    for (const n of netze) if (!n.name.startsWith('prop_')) box.expandByObject(n, true);
    this.masstab = MODEL_CONFIG[name].hoehe / Math.max(1e-6, box.max.y - box.min.y);
    this.fuss = box.min.y;
    // Vor den Bewegungen: Danach steht der Kopf nicht mehr in Ruhe.
    const augen = MODEL_CONFIG[name].hoehe > 2.94 && netze.find((n) => n.name === 'fest' && n.isSkinnedMesh);
    this.lider = augen ? lider(augen) : null;
    for (const clip of gltf.animations) {
      const n = Math.max(2, Math.round(clip.duration * Math.min(BILDER, 120 / clip.duration)) + 1),
        a = mixer.clipAction(clip);
      this.clips[clip.name] = {
        start: bilder,
        anzahl: n,
        dauer: clip.duration,
      };
      a.play();
      for (let i = 0; i < n; i++) {
        mixer.setTime(Math.min(clip.duration * 0.99999, (i / (n - 1)) * clip.duration));
        bild();
      }
      a.stop();
    }
    if (!gltf.animations.length) {
      this.clips.Idle = { start: 0, anzahl: 2, dauer: 1 };
      bild();
      bild();
    }
    // Verdichtete Netze rechnen in eigenen Einheiten; die Knochenmatrizen führen sie auf Meter zurück
    this.einheit = Math.hypot(daten[0], daten[4], daten[8]) || 1;
    const texel = daten.length / 4,
      w = Math.min(2048, Math.ceil(texel / this.breite) * this.breite),
      h = Math.ceil(texel / w),
      f = new Float32Array(w * h * 4);
    f.set(daten);
    this.tex = new THREE.DataTexture(f, w, h, THREE.RGBAFormat, THREE.FloatType);
    this.tex.needsUpdate = true;
    this.hatFern = netze.some((n) => /_LOD1$/.test(n.name));
    this.teile = netze.map((n) => this.teil(n));
    if (this.hatFern)
      for (const t of this.teile.filter((t) => t.stufe === 1)) {
        const g = vergroebert(t.g, MODEL_CONFIG[name].hoehe / this.masstab / this.einheit / 20);
        if (g.index.count) this.teile.push({ ...t, g, stufe: 2 });
      }
  }
  teil(n) {
    const quelle = n.geometry,
      g = new THREE.BufferGeometry();
    for (const k of ['position', 'normal', 'uv', 'color'])
      if (quelle.attributes[k]) g.setAttribute(k, quelle.attributes[k]);
    if (!g.attributes.normal) {
      quelle.computeVertexNormals();
      g.setAttribute('normal', quelle.attributes.normal);
    }
    g.setIndex(quelle.index);
    const p = g.attributes.position.count,
      si = new Float32Array(p * 4),
      sw = new Float32Array(p * 4);
    for (let i = 0; i < p; i++)
      for (let k = 0; k < 4; k++) {
        si[i * 4 + k] = n.basis + (n.isSkinnedMesh ? quelle.attributes.skinIndex.getComponent(i, k) : 0);
        sw[i * 4 + k] = n.isSkinnedMesh ? quelle.attributes.skinWeight.getComponent(i, k) : k ? 0 : 1;
      }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    const fern = n.name.endsWith('_LOD1'),
      name = n.name.replace(/_LOD1$/, ''),
      m = n.material.clone(),
      stoff = n.material.name;
    if (['gewand', 'mantel', 'fest'].includes(name) && g.attributes.uv && !fern) {
      m.normalMap = textur('stoff_normal');
      m.normalScale.setScalar(0.35);
    }
    const lid = !fern && name === 'fest' ? this.lider : null;
    if (lid) {
      g.setAttribute('aLid', new THREE.BufferAttribute(lid, 4));
      m.defines = { ...m.defines, MIT_AUGEN: 1 };
    }
    mitLichtraum(belebe(m, this.tex, this.breite));
    return {
      augen: !!lid,
      g,
      m,
      stufe: fern ? 1 : 0, // 0 nah, 1 mittel, 2 fern
      name,
      prop: name.startsWith('prop_') ? name.slice(5).split('__')[0] : null,
      ton: { gewand: 'gewand', mantel: 'mantel', haut: 'haut', haar: 'haar' }[stoff] || null,
      mesh: null,
      platz: 0,
    };
  }
  clip(name) {
    if (this.clips[name]) return this.clips[name];
    for (const e of CLIP_ERSATZ[name] || []) {
      const t = Object.keys(this.clips).find((k) => k === e || k.toLowerCase().includes(e.toLowerCase()));
      if (t) return (this.clips[name] = this.clips[t]);
    }
    return (this.clips[name] = this.clips.Idle || Object.values(this.clips)[0]);
  }
  mesh(t, n) {
    if (t.platz >= n) return t.mesh;
    if (t.mesh) {
      this.gruppe.remove(t.mesh);
      t.mesh.dispose();
      t.eigen.dispose();
    }
    t.platz = Math.ceil(n * 1.4) + 4;
    // Instanzattribute je Netz: gemeinsame Ecken, eigene Instanzdaten.
    // aClip: erstes Bild, Bilderzahl, Umläufe je Sekunde; aPhase: Phase, Bild der vorigen Bewegung, deren Anteil
    const g = (t.eigen = new THREE.BufferGeometry());
    g.index = t.g.index;
    Object.assign(g.attributes, t.g.attributes);
    g.setAttribute(
      'aClip',
      new THREE.InstancedBufferAttribute(new Float32Array(t.platz * 4), 4).setUsage(THREE.DynamicDrawUsage),
    );
    g.setAttribute(
      'aPhase',
      new THREE.InstancedBufferAttribute(new Float32Array(t.platz * 3), 3).setUsage(THREE.DynamicDrawUsage),
    );
    t.mesh = new THREE.InstancedMesh(g, t.m, t.platz);
    t.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    if (t.ton) t.mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(t.platz * 3).fill(1), 3);
    t.mesh.frustumCulled = false;
    t.mesh.receiveShadow = true;
    // Schatten wirft nur die leichte Fassung: Ihre Instanzen sind so geordnet, dass vorn die im Bild
    // gezeichneten stehen und dahinter jene, die nur einen Schatten werfen.
    t.mesh.castShadow = t.stufe > 0 || !this.hatFern;
    t.mesh.onBeforeShadow = () => (t.mesh.count = t.schatten);
    t.mesh.onAfterShadow = () => (t.mesh.count = t.bild);
    t.mesh.customDepthMaterial = belebe(new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }), this.tex, this.breite);
    this.gruppe.add(t.mesh);
    return t.mesh;
  }
  zeichne(liste) {
    for (const t of this.teile) {
      const hat = (a) => !t.prop || a.geraet.includes(t.prop),
        l = liste.filter((a) => a.imBild && (!this.hatFern || a.stufe === t.stufe) && hat(a));
      t.bild = l.length;
      if (t.stufe || !this.hatFern)
        for (const a of liste) {
          const passt = !this.hatFern || Math.max(1, a.stufe) === t.stufe,
            schonDrin = a.imBild && (!this.hatFern || a.stufe === t.stufe);
          if (a.wirft && passt && !schonDrin && hat(a)) l.push(a);
        }
      t.schatten = l.length;
      if (!l.length) {
        if (t.mesh) t.mesh.visible = false;
        continue;
      }
      const m = this.mesh(t, l.length),
        c = m.geometry.attributes.aClip,
        p = m.geometry.attributes.aPhase;
      m.visible = true;
      m.count = t.bild;
      l.forEach((a, i) => {
        m.setMatrixAt(i, a.matrix);
        const k = this.clip(a.clip),
          lid = t.augen ? Math.max(a.lid, blinzelt(Math.abs(a.id) || 0, uhr.value)) : 0;
        if (a.lauf) {
          c.setXYZW(i, k.start, k.anzahl, 0, lid);
          p.setXYZ(i, a.lauf.phase, a.lauf.bild, a.lauf.anteil);
        } else {
          c.setXYZW(i, k.start, k.anzahl, a.takt / k.dauer, lid);
          p.setXYZ(i, a.phase, 0, 0);
        }
        if (t.ton) m.setColorAt(i, a.farben[t.ton]);
      });
      c.needsUpdate = p.needsUpdate = m.instanceMatrix.needsUpdate = true;
      if (t.ton) m.instanceColor.needsUpdate = true;
    }
  }
}

const HAUT = ['#d8ac84', '#c5926a', '#e2bb96', '#cda07a', '#b98660'].map((c) => new THREE.Color(c)),
  HAAR = ['#3b2a1f', '#5a4030', '#2a211c', '#76604c', '#b9b1a6', '#4a3527', '#8d8378'].map((c) => new THREE.Color(c)),
  WEISS = new THREE.Color('#ffffff'),
  MANTEL = ['#ffffff', '#f2e6d2', '#e9dcc4', '#d9cbb4', '#efe4e0', '#dfe0d2'].map((c) => new THREE.Color(c)),
  KLEID = [
    '#cdb79a',
    '#b9a07c',
    '#d8ccb2',
    '#a98d70',
    '#c6b8a4',
    '#93a0a0',
    '#b08a78',
    '#a8a582',
    '#8f9cb0',
    '#c9a9a0',
  ].map((c) => new THREE.Color(c));

export class Figuren {
  constructor(gruppe) {
    this.gruppe = gruppe;
    this.modelle = {};
    this.spuren = new Map();
    this.farbcache = new Map();
  }
  async lade() {
    const lader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),
      namen = Object.keys(MODEL_CONFIG);
    await this.ladeGruppe(lader, ZUERST);
    await this.ladeGruppe(
      lader,
      namen.filter((n) => !ZUERST.includes(n)),
    );
  }
  async ladeGruppe(lader, namen) {
    await Promise.all(
      namen.map(async (name) => {
        const k = MODEL_CONFIG[name];
        try {
          this.modelle[name] = new Modell(
            name,
            await lader.loadAsync(`${import.meta.env.BASE_URL}models/${k.datei}`),
            this.gruppe,
          );
        } catch (e) {
          console.info('Modell nicht geladen, schematische Figur bleibt aktiv:', k.datei, e.message);
        }
      }),
    );
  }
  farbe(hex) {
    if (!this.farbcache.has(hex)) this.farbcache.set(hex, new THREE.Color(hex));
    return this.farbcache.get(hex);
  }
  /** Blickrichtung und Gangtempo aus der Ortsveränderung derselben Figur ableiten. */
  spur(a, zeit) {
    const k = a.schluessel,
      s = this.spuren.get(k);
    if (!s) {
      const n = {
        x: a.x,
        y: a.y,
        zeit,
        dreh: a.dreh ?? 0,
        tempo: 0,
        gesehen: zeit,
      };
      this.spuren.set(k, n);
      return n;
    }
    s.gesehen = zeit;
    const dt = zeit - s.zeit;
    if (dt < 0.04 && dt >= 0) return s;
    const dx = a.x - s.x,
      dy = a.y - s.y,
      weg = Math.hypot(dx, dy);
    if (weg > 7 * a.k || dt > 1.5 || dt < 0) s.tempo = 0;
    else {
      const v = weg / dt;
      s.tempo += (v - s.tempo) * Math.min(1, dt * 6);
      if (weg > 0.004 * a.k && v > 0.12 * a.k) {
        const ziel = Math.atan2(dx, dy),
          d = ((ziel - s.dreh + Math.PI * 3) % (2 * Math.PI)) - Math.PI;
        s.dreh += d * Math.min(1, dt * 7);
      } else if (a.dreh !== undefined && s.tempo < 0.1) {
        const d = ((a.dreh - s.dreh + Math.PI * 3) % (2 * Math.PI)) - Math.PI;
        s.dreh += d * Math.min(1, dt * 4);
      }
    }
    s.x = a.x;
    s.y = a.y;
    s.zeit = zeit;
    return s;
  }
  /**
   * Weiche Wechsel und einmalige Bewegungen. Gilt für Figuren mit einem dieser Felder und danach für sie weiter:
   *   seit   Sekunden seit Beginn der Bewegung (bei jedem Bild neu): Sie läuft einmal ab und bleibt am Ende stehen.
   *   weich  Sekunden der Überblendung aus der vorigen Bewegung (sonst WEICH; 0 = harter Wechsel).
   * Solche Figuren führen ihre Phase selbst; eine Schleife beginnt nach dem Wechsel vorn, ein Gang behält den Schritt.
   * Liefert Phase, Bild der vorigen Bewegung in der Haltungstextur und deren Anteil.
   */
  ablauf(a, sp, m, zeit) {
    const k = m.clip(a.clip),
      einmal = a.seit !== undefined,
      rate = einmal ? 1 / k.dauer : a.takt / k.dauer,
      bruch = (x) => x - Math.floor(x),
      anteil = (b) => {
        const u = b.alt ? Math.min(1, (zeit - b.ab) / b.dauer) : 1;
        return 1 - u * u * (3 - 2 * u);
      },
      weiter = (b, dt) => (b.phase = b.einmal ? Math.min(1, b.phase + dt * b.rate) : bruch(b.phase + dt * b.rate));
    let v = sp.ablauf;
    if (!v && sp.clip !== undefined) {
      const kv = m.clip(sp.clip),
        r = sp.takt / kv.dauer;
      v = { clip: sp.clip, k: kv, rate: r, phase: bruch(sp.phase + uhr.value * r), zeit };
    }
    if (v && (zeit < v.zeit || zeit - v.zeit > 1)) v = null; // lange nicht gezeichnet
    const dt = v ? zeit - v.zeit : 0;
    if (v) {
      weiter(v, dt);
      if (v.alt) weiter(v.alt, dt);
      v.zeit = zeit;
    }
    let b = v;
    if (!v || v.clip !== a.clip || !!v.einmal !== einmal || (einmal && a.seit < v.seit - 0.2)) {
      const dauer = v ? (a.weich ?? WEICH) : 0,
        schritt = v && STEHT[v.clip] && STEHT[a.clip];
      b = { clip: a.clip, k, einmal, zeit, phase: !v ? bruch(a.phase + uhr.value * rate) : schritt ? v.phase : 0 };
      // Wechselt sie mitten in einer Überblendung, zählt die Bewegung, die gerade überwiegt.
      if (dauer > 0) {
        const mitten = v.alt && anteil(v) > 0.5;
        b.alt = mitten ? v.alt : { ...v, alt: null };
        b.ab = mitten ? v.ab : zeit;
        b.dauer = mitten ? v.dauer : dauer;
      }
      sp.ablauf = b;
    }
    b.rate = rate;
    if (einmal) {
      b.seit = a.seit;
      b.phase = Math.max(0, Math.min(1, a.seit * rate));
    }
    const rest = anteil(b),
      stelle = (x) => Math.min(x, 0.99999);
    if (!rest) b.alt = null;
    return {
      phase: stelle(b.phase),
      bild: b.alt ? b.alt.k.start + stelle(b.alt.phase) * (b.alt.k.anzahl - 1) : 0,
      anteil: rest,
    };
  }
  /** @param blick {sichtbar(x,y,z,r), groesse(x,y,z,h), wirft(x,z)} – siehe Blick in blick.js; ab: Bildhöhe der leichten Fassung */
  setze(liste, zeit, blick, ab = 50) {
    const nach = {},
      M = THREE.Matrix4,
      p = new THREE.Vector3(),
      q = new THREE.Quaternion(),
      e = new THREE.Euler(0, 0, 0, 'YXZ'),
      s = new THREE.Vector3(),
      zahl = new Map();
    for (const a of liste) {
      const m = this.modelle[a.modell];
      if (!m) continue;
      const basis = `${a.modell}|${a.id}`,
        n = (zahl.get(basis) || 0) + 1;
      zahl.set(basis, n);
      a.schluessel = basis + '|' + n;
      const sp = this.spur(a, zeit),
        k = m.masstab * a.k * (a.gleich ? 1 : 0.95 + ((a.id * 37) % 11) / 100),
        einmal = a.seit !== undefined;
      let clip = a.clip;
      // Wer sich bewegt, geht; wer stehen bleibt, steht – unabhängig vom Rohzustand der Szene.
      if (!einmal && STEHT[clip] && sp.tempo < 0.12 * a.k) clip = STEHT[clip];
      if (!einmal && GEHT[clip] && sp.tempo > 0.35 * a.k) clip = GEHT[clip];
      e.set(a.neige || 0, sp.dreh, a.roll || 0);
      s.setScalar(k);
      p.set(a.x, a.z - m.fuss * k, a.y);
      a.matrix = new M().compose(p, q.setFromEuler(e), s);
      a.wirklich = clip;
      a.dreht = sp.dreh;
      a.mass = k / m.masstab;
      const laeuft = !!STEHT[clip];
      // Schrittfrequenz folgt dem Weg, bleibt aber im menschlichen Rahmen
      const takt = a.takt ?? (laeuft ? Math.max(0.75, Math.min(1.7, 0.62 + sp.tempo / (6 * a.k))) : 1);
      a.gerundet = Math.round(takt * 5) / 5;
      const hoehe = 3.1 * a.k;
      a.imBild = blick.sichtbar(a.x, a.z + hoehe * 0.5, a.y, hoehe * 1.1);
      const px = blick.groesse(a.x, a.z + hoehe * 0.5, a.y, hoehe);
      a.stufe = px >= ab ? 0 : px >= ab * 0.36 ? 1 : 2;
      a.wirft = blick.wirft(a.x, a.y);
      a.farben = a.farben || this.farben(a);
      (nach[a.modell] ||= []).push(
        Object.assign(a, {
          clip,
          takt: a.gerundet,
          phase: a.phase ?? (a.id * 0.618) % 1,
          geraet: a.props,
        }),
      );
      // In einer Hand liegt die Fackel anders als zwischen beiden.
      if ((clip === 'TorchWalk' || clip === 'TorchIdle') && m.teile.some((t) => t.prop === 'fackelhand'))
        a.geraet = a.props.map((g) => (g === 'fackel' ? 'fackelhand' : g));
      a.lauf = einmal || a.weich !== undefined || sp.ablauf ? this.ablauf(a, sp, m, zeit) : null;
      // Die Lider folgen der Bewegung, beim Einschlafen langsam.
      sp.lid ??= LID[clip] ?? 0;
      sp.lid += ((LID[clip] ?? 0) - sp.lid) * Math.min(1, Math.max(0, zeit - (sp.lidzeit ?? zeit)) * 2.5);
      sp.lidzeit = zeit;
      a.lid = sp.lid;
      sp.clip = clip;
      sp.takt = a.takt;
      sp.phase = a.phase;
    }
    for (const [name, m] of Object.entries(this.modelle))
      if (nach[name] || m.aktiv) {
        m.zeichne(nach[name] || []);
        m.aktiv = !!nach[name];
      }
    if (this.spuren.size > 3000) for (const [k, s2] of this.spuren) if (zeit - s2.gesehen > 5) this.spuren.delete(k);
  }
  farben(a) {
    const i = Math.abs(Math.round(a.id)) || 0;
    return {
      gewand: a.gewand
        ? this.farbe(a.gewand)
        : a.modell === 'kohen' || a.modell === 'levi'
          ? WEISS
          : KLEID[(i * 7) % KLEID.length],
      mantel: MANTEL[(i * 5) % MANTEL.length],
      haut: HAUT[(i * 3) % HAUT.length],
      haar: HAAR[(i * 11) % HAAR.length],
    };
  }
}
