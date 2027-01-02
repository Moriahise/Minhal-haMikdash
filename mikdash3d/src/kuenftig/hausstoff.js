// Nur für die beiden bestehenden Netze des dritten Hauses. Oberflächen sind eine
// gestalterische Annahme. Der Bau, die Schnittkanten und der Grundriss bleiben wie geliefert.
import * as THREE from 'three';
import * as F from './hausfarben.js';
import { ALTAR, HOCH, INNEN, ORT } from './jecheskel.js';
import { GIPFEL } from './hebe.js';

const [GLATT, QUADER, PLATTE, MARMOR, HOLZ, METALL, STOFF, DUNKEL, KALK, HOLZ_QUER] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
// Form schreibt die Farbe je Fläche, auch bei den vergoldeten Teilen im Steinnetz.
// Die Schlüssel stammen direkt aus der Palette. Unbekannte Farben bleiben unverändert.
const farben = new Map();
for (const [art, liste] of [
  [QUADER, [F.MAUERTON, F.HELL, F.STEIN]],
  [PLATTE, [F.PLATTEN, F.INNEN, F.DACH]],
  [MARMOR, [F.SIMS]],
  [HOLZ, [F.ZEDER]],
  [METALL, [F.BRONZE, F.GOLD, F.TUERGOLD, F.WANDGOLD, F.HELLGOLD, F.TIEFGOLD, F.GERAET, F.SILBER]],
  [STOFF, [F.LEINEN, F.VORHANG]],
  [DUNKEL, [F.SCHATTEN]],
])
  for (const ton of liste) farben.set(new THREE.Color(...ton).getHex(), art);

// Umgebungsverdeckung auf den Hofplatten. Senkrechte Flächen am Boden hinterlassen
// einen weichen Abdruck. Er folgt auch bei einem Wechsel der Lesart den echten Wänden.
const N = 512,
  breite = 384,
  pixel = N / breite;
function abdruck(bild, x0, x1, z0, z1) {
  const u = (x) => x * pixel + N / 2 - 0.5;
  const [a, b, c, d] = [x0, x1, z0, z1].map(u);
  const r = 5 * pixel;
  for (let j = Math.max(0, Math.floor(c - r)); j <= Math.min(N - 1, d + r); j++) {
    const y = Math.max(0, c - j, j - d);
    for (let i = Math.max(0, Math.floor(a - r)); i <= Math.min(N - 1, b + r); i++) {
      const x = Math.max(0, a - i, i - b);
      const f = Math.max(0, 1 - Math.sqrt(x * x + y * y) / r);
      const k = j * N + i;
      bild[k] = Math.max(bild[k], Math.round(255 * f * f * f));
    }
  }
}

/** Ergänzt nur Texturdaten an den vorhandenen Dreiecken, ohne sie umzusortieren. */
function belege(g, bild) {
  const { position: p, normal: n, color: c } = g.attributes;
  const typ = new Uint8Array(p.count),
    rand = new Uint8Array(p.count * 2);
  const farbe = new THREE.Color();
  for (let i = 0; i < p.count; i += 3) {
    const ton = farbe.fromBufferAttribute(c, i).getHex();
    let art = farben.get(ton) ?? GLATT;
    if (art === QUADER || art === MARMOR || art === DUNKEL || art === HOLZ) {
      const x = p.getX(i) - ORT.x,
        z = p.getZ(i) - ORT.y,
        h = p.getY(i) - GIPFEL;
      const x1 = p.getX(i + 1) - ORT.x,
        x2 = p.getX(i + 2) - ORT.x,
        z1 = p.getZ(i + 1) - ORT.y,
        z2 = p.getZ(i + 2) - ORT.y,
        h1 = p.getY(i + 1) - GIPFEL,
        h2 = p.getY(i + 2) - GIPFEL;
      const a = Math.min(x, x1, x2),
        b = Math.max(x, x1, x2),
        d = Math.min(z, z1, z2),
        e = Math.max(z, z1, z2),
        unten = Math.min(h, h1, h2),
        oben = Math.max(h, h1, h2);
      const waagrecht = Math.abs(n.getY(i)) > 0.7;
      if (art === QUADER || art === MARMOR) {
        const r = ALTAR.halb;
        if (
          unten >= HOCH.innen &&
          oben <= HOCH.innen + ALTAR.hoerner &&
          a >= -r &&
          b <= r &&
          d >= -r &&
          (e <= r || (a >= -ALTAR.rampe.halb && b <= ALTAR.rampe.halb && e <= ALTAR.rampe.y1))
        )
          art = KALK;
        else if (art === QUADER && !waagrecht && a !== b && d !== e)
          art = MARMOR; // runde Schäfte
        else if (art === QUADER && waagrecht) art = PLATTE;
        if (
          bild &&
          !waagrecht &&
          oben - unten > 0.3 &&
          ((unten <= HOCH.innen && oben > HOCH.innen) || (unten <= HOCH.aussen && oben > HOCH.aussen))
        ) {
          abdruck(bild, a, b, d, e);
        }
      } else if (!waagrecht) {
        // Lokale Kanten der Fenster und Faserrichtung der langen Zedernbalken.
        const quer = b - a > e - d;
        for (let j = i; j < i + 3; j++) {
          rand[j * 2] = (quer ? p.getX(j) - ORT.x > a : p.getZ(j) - ORT.y > d) ? 255 : 0;
          rand[j * 2 + 1] = p.getY(j) - GIPFEL > unten ? 255 : 0;
        }
        if (art === HOLZ && Math.max(b - a, e - d) > oben - unten) art = HOLZ_QUER;
      }
    }
    typ.fill(art, i, i + 3);
  }
  g.setAttribute('werkstoff', new THREE.BufferAttribute(typ, 1));
  g.setAttribute('fenster', new THREE.BufferAttribute(rand, 2, true));
}

// Die Texturen sind auf einen mittleren Grauwert von 0,8 abgestimmt. Alle Koordinaten
// bleiben lokal in Ellen, auch bei Weltkoordinaten jenseits 100 000.
const kopf = `
varying vec3 vLokal, vAchse;
varying vec2 vRand;
`;
const oberflaeche = `
  vec3 achse = abs(vAchse);
  bool oben = achse.y > .7;
  vec2 uv = oben ? vLokal.xz : vec2(achse.x > achse.z ? vLokal.z : vLokal.x, vLokal.y);
  vec2 dx = dFdx(uv), dy = dFdy(uv);
  float nah = 1.0 - smoothstep(.16, 1.7, max(length(dx),length(dy)));
  vec2 relief = vec2(0.);
  vec3 glanz = vec3(.0);
  float poliert = 14.;
  float metall = 0.;
  float art = vArt;
  vec3 grundton = diffuseColor.rgb;
  // Weicher Übergang von der Täfelung zum Boden des Heichal.
  float wandabstand = min(vLokal.x-saal.x,min(saal.y-vLokal.x,saal.z-abs(vLokal.z)));
  float ueberBoden = vLokal.y-saal.w;
  if (art != ${GLATT}.0) {
    vec3 fein = texture2D(korn,uv*.72).rgb - .5;
    float wolke = texture2D(korn,mat2(.8,.6,-.6,.8)*uv*.026).b-.5;
    if (art == ${QUADER}.0 || art == ${PLATTE}.0) {
      bool wand = art == ${QUADER}.0;
      vec2 mass = wand ? vec2(16.,16.) : vec2(13.,10.);
      vec2 q = uv/mass;
      // Eine andere Verschiebung je Steinlage. Gradienten vor dem Sprung auswerten.
      if(wand) q.x += fract(floor(q.y*8.)*.381966);
      vec3 bild = wand ? textureGrad(quader,q,dx/mass,dy/mass).rgb : textureGrad(platten,q,dx/mass,dy/mass).rgb;
      vec2 profil = wand ? textureGrad(quaderN,q,dx/mass,dy/mass).rg : textureGrad(plattenN,q,dx/mass,dy/mass).rg;
      relief = ((profil-.5)*(wand?1.25:1.05)+fein.rg*.44)*nah;
      grundton *= (wand ? vec3(.90,.935,1.02) : vec3(.74,.80,.88)) *
        clamp(1.+(bild-.8)*mix(1.3,2.4,nah) + wolke*.33 + fein.b*.19,vec3(.38),vec3(1.34));
      glanz=vec3(wand?.012:.036);
      if(!wand && (abs(vLokal.y-hof.x)<.12 || abs(vLokal.y-hof.y)<.12))
        grundton *= 1.-.52*texture2D(kontakt,vLokal.xz/${breite}.+.5).r;
      if(!wand && abs(ueberBoden)<.08 && wandabstand>=0.) {
        grundton *= .56+.44*smoothstep(0.,2.2,wandabstand);
        grundton *= vec3(1.11,1.04,.94);
      }
      if(wand) {
        float fuss = vLokal.y - mix(hof.x,hof.y,smoothstep(hof.x,hof.y+.8,vLokal.y));
        grundton *= .81+.19*smoothstep(0.,3.8,max(0.,fuss));
      }
    } else if(art == ${MARMOR}.0 || art == ${KALK}.0) {
      vec3 ader = texture2D(marmor,uv*.112).rgb-.8;
      bool kalk = art == ${KALK}.0;
      grundton *= 1.+ader*(kalk?.42:2.05)+fein.b*.17+wolke*.14;
      relief = fein.rg*(kalk?.5:.12)*nah;
      glanz = vec3(kalk?.006:.065);
      poliert = 34.;
    } else if(art == ${HOLZ}.0 || art == ${HOLZ_QUER}.0) {
      vec2 fasern = art == ${HOLZ_QUER}.0 ? uv.yx : uv;
      vec3 maserung = texture2D(holz,fasern/vec2(2.7,6.)).rgb;
      float pixel=max(length(dx),length(dy));
      float brett=fasern.x/.96;
      float stoss=1.-smoothstep(.0,.018+pixel*.6,abs(fract(brett+.5)-.5));
      float nuancierung=.16*(fract(floor(brett)*.618)-.5)-.24*stoss;
      grundton *= vec3(1.06,.92,.79)*clamp(vec3(1.)+(maserung-.8)*3.2+wolke*.48+
        nuancierung*(1.-smoothstep(.05,.46,pixel)),vec3(.32),vec3(1.65));
      float kante = min(vRand.x,1.-vRand.x);
      if(!oben) grundton *= .73+.27*smoothstep(0.,.045,kante);
      glanz = vec3(.045,.032,.018);
      relief = fein.rg*.2*nah;
    } else if(art == ${METALL}.0) {
      float schlag = texture2D(gold,uv*.29).r-.8;
      grundton *= .84+schlag*1.9+wolke*.32;
      if(wandabstand>=-.1 && ueberBoden>=0.) grundton *= .68+.32*smoothstep(0.,2.5,ueberBoden);

      glanz = mix(grundton,vec3(1.),.24)*.67;
      poliert = clamp(51.+schlag*170.,22.,88.);
      relief = fein.rg*.09*nah;
      metall = 1.;
    } else if(art == ${DUNKEL}.0) {
      float seite = min(vRand.x,1.-vRand.x);
      float licht = smoothstep(0.,.16,seite)*smoothstep(0.,.19,1.-vRand.y);
      grundton *= mix(vec3(.29,.33,.41),vec3(.98,1.21,1.48),licht*(1.15-.72*vRand.y));
    } else if(art == ${STOFF}.0) {
      grundton *= .96+(texture2D(leinen,uv*.5).rgb-.8)*1.5;
    }
  }
  diffuseColor.rgb = grundton;
`;

export function hausstoff(ladeTextur, steinbild, merke, klein) {
  const material = merke(new THREE.MeshPhongMaterial({ vertexColors: true }));
  const bild = new Uint8Array(N * N);
  const kontakt = merke(new THREE.DataTexture(bild, N, N, THREE.RedFormat));
  kontakt.magFilter = kontakt.minFilter = THREE.LinearFilter;
  // Getrennte Platzhalter: Die GPU darf eine 1×1-Textur später nicht mit 1024×1024 überschreiben.
  const neutral = (grau) => {
    const t = merke(new THREE.DataTexture(new Uint8Array([grau, grau, grau, 255]), 1, 1));
    t.needsUpdate = true;
    return t;
  };
  const weiss = neutral(204),
    eben = neutral(128);
  const karten = { quader: { value: weiss }, kontakt: { value: kontakt } };
  const ausstehend = new Map([['quader', steinbild]]);
  for (const [name, datei] of Object.entries({
    quaderN: 'quader_normal',
    platten: 'pflaster_farbe',
    plattenN: 'pflaster_normal',
    marmor: 'marmor_farbe',
    holz: 'holz_farbe',
    gold: 'gold_farbe',
    leinen: 'stoff_farbe',
    korn: 'korn',
  })) {
    const t = ladeTextur(datei);
    t.anisotropy = klein ? 1 : 2;
    karten[name] = { value: datei.endsWith('_normal') || name === 'korn' ? eben : weiss };
    ausstehend.set(name, t);
  }
  material.onBeforeRender = () => {
    if (!ausstehend.size) return;
    for (const [name, t] of ausstehend) {
      if (!t.image?.width) continue;
      // Auf kleinen Geräten den Grafikspeicher schonen, die gemeinsam genutzte Quaderkarte bleibt unangetastet.
      if (klein && t !== steinbild && t.image.width > 512) {
        const c = document.createElement('canvas');
        c.width = c.height = 512;
        const ctx = c.getContext('2d');
        if (ctx) {
          ctx.drawImage(t.image, 0, 0, 512, 512);
          t.image = c;
        }
      }
      karten[name].value = t;
      ausstehend.delete(name);
    }
  };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, karten);
    shader.uniforms.mitteHaus = { value: new THREE.Vector3(ORT.x, GIPFEL, ORT.y) };
    shader.uniforms.hof = { value: new THREE.Vector2(HOCH.aussen, HOCH.innen) };
    const { x0, x1, halb } = INNEN.heichal;
    shader.uniforms.saal = { value: new THREE.Vector4(x0, x1, halb, HOCH.ulam) };
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
       ${kopf}
       uniform vec3 mitteHaus;
       flat out float vArt;
       attribute float werkstoff;
       attribute vec2 fenster;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
       vLokal = position-mitteHaus; vAchse=normal; vArt=werkstoff; vRand=fenster;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
       ${kopf}
       flat in float vArt;
       uniform vec2 hof;
       uniform vec4 saal;
       uniform sampler2D ${Object.keys(karten).join(',')};`,
      )
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + oberflaeche)
      .replace(
        '#include <normal_fragment_maps>',
        `
        vec3 u = oben || achse.x <= achse.z ? vec3(1,0,0) : vec3(0,0,1);
        vec3 v = oben ? vec3(0,0,1) : vec3(0,1,0);
        normal=normalize(normal+mat3(viewMatrix)*(u*relief.x+v*relief.y));`,
      )
      .replace(
        '#include <lights_phong_fragment>',
        `#include <lights_phong_fragment>
        material.specularColor=glanz;
        material.specularShininess=poliert;`,
      )
      .replace(
        '#include <opaque_fragment>',
        `
        // Weicher Widerschein am Metall, mit dem Tageslicht der Szene gedimmt.
        if(metall>.5) {
          vec3 r = transformDirectionByInverseViewMatrix(reflect(-normalize(vViewPosition),normal),viewMatrix);
          float schimmer = smoothstep(-.35,.04,r.y)*(1.-smoothstep(.05,.65,r.y));
          float seite = .5+.5*sin(6.*r.x+3.*r.z);
          outgoingLight += reflectedLight.indirectDiffuse*(.14+schimmer*(1.02+1.55*seite));
        }
        #include <opaque_fragment>`,
      );
  };
  return {
    material,
    karten,
    beziehe(stein, glatt) {
      bild.fill(0);
      belege(stein, bild);
      belege(glatt);
      kontakt.needsUpdate = true;
      return [stein, glatt];
    },
  };
}
