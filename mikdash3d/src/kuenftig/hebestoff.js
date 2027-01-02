// Nur Licht und Oberflächen. Das vorhandene 500-Ellen-Raster bleibt die einzige
// Maßzeichnung. Kalksteinfarben, Plattenverband und Steinbänder sind Modellannahmen.
import * as THREE from 'three';
import { HAUS, HEILIG } from './masse.js';
import { GIPFEL } from './hebe.js';
import { SAAL, BIMA } from './saal.js';

// Gleichmäßige Kanten auch bei schräger Sicht. Die Fugen verschwinden, sobald
// mehrere Platten auf einen Bildpunkt fallen. Größere Felder bleiben lesbar.
const platz = `
float streifen(float abstand, float halb, float pixel) {
  return 1.-smoothstep(halb-pixel,halb+pixel,abstand);
}
float steinton(vec2 feld) {
  vec3 p=fract(feld.xyx*vec3(.1031,.1030,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z)-.5;
}
vec3 bergplatten(vec2 p, vec2 dx, vec2 dy, out vec2 relief) {
  float pixel=max(.001,max(length(dx),length(dy)));
  float nah=1.-smoothstep(.18,1.35,pixel);
  vec2 q=p/vec2(4.,2.5);
  q.x+=.5*mod(floor(q.y),2.);
  vec2 rand=abs(fract(q+.5)-.5)*vec2(4.,2.5);
  float fuge=streifen(min(rand.x,rand.y),.021,pixel*.64);
  vec2 uv=p/vec2(20.,12.5);
  vec2 du=dx/vec2(20.,12.5), dv=dy/vec2(20.,12.5);
  // Ein Stein je Feld. Die Binnenstruktur kommt aus Marmor und feinem Kalkkorn.
  vec3 ader=textureGrad(marmor,uv,du,dv).rgb-.8;
  vec3 k=textureGrad(korn,p*.64,dx*.64,dy*.64).rgb-.5;
  float wolken=textureGrad(korn,p/83.,dx/83.,dy/83.).b-.5;
  float gross=textureGrad(korn,p/710.,dx/710.,dy/710.).b-.5;
  // Hellere und dunklere Lose, dazwischen ein schmaler Streifen aus warmem Stein.
  vec2 feld=p/100.;
  vec2 randfeld=abs(fract(feld+.5)-.5)*100.;
  float d=min(randfeld.x,randfeld.y);
  float mittel=1.-smoothstep(9.,36.,pixel);
  // Fassung der bestehenden Messlinien. Die kleineren Felder bleiben dezent.
  vec2 raster=abs(fract(p/500.+.5)-.5)*500.;
  float mass=min(raster.x,raster.y);
  float haupt=streifen(mass,5.4,pixel*.65);
  float band=haupt+.30*streifen(d,2.4,pixel*.6)*(1.-haupt)*mittel;
  band+=.54*streifen(abs(mass-8.),.65,pixel*.6)*(1.-smoothstep(1.,6.,pixel));
  float saum=streifen(abs(d-3.1),.18,pixel*.6)*(1.-smoothstep(.5,3.,pixel));
  float ton=steinton(floor(feld))*.142*mittel + gross*.33+wolken*.24;
  ton+=nah*(.16*steinton(floor(q))+.17*k.b-.39*fuge);
  vec3 basis=mix(vec3(.632,.576,.478),vec3(.359,.273,.168),band);
  relief=nah*(k.rg*.32+.31*vec2(sign(fract(q+.5)-.5))*(1.-smoothstep(vec2(.01),vec2(.068),rand)));
  return basis*(1.+ton+ader*1.35+.19*saum);
}`;

/** Veredelt ausschließlich die Hochfläche innerhalb der Bergmauer, nach dem Gelände-Shader. */
export function bergplatz(m, bezug) {
  const alt = m.onBeforeCompile;
  m.customProgramCacheKey = () => 'hebe-platz-2';
  m.onBeforeRender = bezug.material.onBeforeRender;
  m.onBeforeCompile = (p) => {
    alt.call(m, p);
    const { marmor, korn } = bezug.karten;
    Object.assign(p.uniforms, { marmor, korn });
    p.vertexShader = p.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vPlatz;').replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      vPlatz=position.xz-vec2(${HAUS.x.toFixed(1)},${HAUS.y.toFixed(1)});`,
    );
    p.fragmentShader = p.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
       varying vec2 vPlatz;
       uniform sampler2D marmor,korn;
       ${platz}`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
       vec2 px=dFdx(vPlatz),py=dFdy(vPlatz);
       if(max(abs(vPlatz.x),abs(vPlatz.y))<=${(HEILIG / 2).toFixed(1)}){
         vec2 gefaelle;
         diffuseColor.rgb=bergplatten(vPlatz,px,py,gefaelle);
         normal=normalize(normal+mat3(viewMatrix)*vec3(gefaelle.x,0.,gefaelle.y));
       }`,
      );
  };
}

// Zuordnung aus den Grundfarben der bestehenden Bauteile. Keine neuen Netze.
// pro Fläche konstante Werte, auch an Kanten nebeneinander liegender Materialien
const palette = {
  berg: { metall: ['#e0b04a'], holz: ['#8d5a34', '#a9754a', '#8b5c38'], glatt: ['#5aa7c4'] },
  halle: { holz: ['#7a5230'], glas: ['#3f5e78', '#22364f'], marmor: ['#f6eed9'], glatt: ['#b9583a'] },
  gut: {
    holz: ['#765039'],
    metall: ['#9f5a32', '#bec7c4', '#283e42'],
    glas: ['#41606a', '#293f5a'],
    glatt: ['#53a6a4', '#b78e61', '#688256', '#d6ae61', '#423528', '#702e3b', '#543456'],
  },
  weg: {
    stein: ['#cbb994', '#c9bb98', '#e4d6b2', '#ddcfac', '#f3e8cd', '#c8b68e', '#bfae86'],
    metall: ['#77736a'],
    glas: ['#22364f'],
  },
  werk: { metall: ['#c9a24a', '#c79a3f', '#cfd3d6'] },
  rahmen: { metall: ['#c79a3f'] },
};
const standard = {
  berg: 'stein',
  halle: 'stein',
  gut: 'stein',
  weg: 'kies',
  werk: 'holz',
  rahmen: 'holz',
  wand: 'stein',
  saal: 'saal',
  saeule: 'marmor',
  beschlag: 'metall',
  samt: 'stoff',
  gewand: 'stoff',
  teich: 'stein',
};
const nummer = { glatt: 0, stein: 1, holz: 2, metall: 3, glas: 4, marmor: 5, kies: 6, saal: 7, stoff: 8 };
function zuordnung(art) {
  if (art === 'teich') return 'vStoff=fuge>.5?1.:0.;'; // lässt das Wasser im Schiloach frei
  let code = 'vStoff=' + nummer[standard[art]] + '.;';
  for (const [name, toene] of Object.entries(palette[art] ?? {})) {
    const passt = toene.map(
      (hex) =>
        'distance(color,vec3(' +
        new THREE.Color(hex)
          .toArray()
          .map((x) => x.toFixed(6))
          .join(',') +
        '))<.00002',
    );
    code += '\nif(' + passt.join('||') + ') vStoff=' + nummer[name] + '.;';
  }
  return code;
}

const schicht = (art) => `
  vec3 richtung=abs(vRichtung);
  bool oben=richtung.y>.68;
  vec2 p=oben?vBau.xz:vec2(richtung.x>richtung.z?vBau.z:vBau.x,vBau.y);
  vec2 dx=dFdx(p),dy=dFdy(p);
  float pixel=max(length(dx),length(dy));
  float nah=1.-smoothstep(.1,1.8,pixel);
  vec3 fein=texture2D(korn,p*.74).rgb-.5;
  float fleck=texture2D(korn,mat2(.8,.6,-.6,.8)*p*.035).b-.5;
  vec2 profil=vec2(0.);
  float glanz=.014,haerte=16.;
  vec3 c=diffuseColor.rgb;
  if(vStoff==1.){
    vec2 mass=oben?vec2(13.,10.):vec2(13.6,12.);
    vec2 uv=p/mass;
    if(!oben)uv.x+=fract(floor(uv.y*8.)*.381966);
    vec3 stein=oben?textureGrad(platten,uv,dx/mass,dy/mass).rgb:textureGrad(quader,uv,dx/mass,dy/mass).rgb;
    vec2 n=oben?textureGrad(plattenN,uv,dx/mass,dy/mass).rg:textureGrad(quaderN,uv,dx/mass,dy/mass).rg;
    profil=((n-.5)*(oben?.92:1.28)+fein.rg*.36)*nah;
    c*=(oben?vec3(.82,.86,.92):vec3(.93,.95,1.));
    c*=clamp(1.+(stein-.8)*mix(1.46,2.56,nah)+fleck*.32+fein.b*.17,vec3(.4),vec3(1.36));
    ${['halle', 'wand', 'gut'].includes(art) ? 'if(!oben)c*=.74+.26*smoothstep(-.1,3.8,vBau.y);' : ''}
    glanz=oben?.042:.013;
  }else if(vStoff==2.){
    // Geringe Abweichungen zwischen Brettern, längs verlaufende Fasern.
    vec2 f=oben?p.yx:p;
    float ast=texture2D(korn,f*.19).b-.5;
    f.x+=.043*ast;
    vec3 holzton=texture2D(holz,f/vec2(1.75,4.6)).rgb-.8;
    float naht=abs(fract(f.x/.83+.5)-.5);
    float brett=fract(floor(f.x/.83)*.618);
    c*=vec3(1.10,.94,.84)*clamp(1.+holzton*3.1+fleck*.43+nah*(.18*(brett-.5)-.21*(1.-smoothstep(.0,.026+pixel*.27,naht))),vec3(.34),vec3(1.8));
    profil=fein.rg*.17*nah; glanz=.063; haerte=33.;
  }else if(vStoff==3.){
    float schliff=texture2D(gold,p*.45).r-.8;
    c*=.84+2.1*schliff+.29*fleck;
    profil=fein.rg*.08*nah; glanz=.62; haerte=clamp(48.+120.*schliff,24.,80.);
  }else if(vStoff==4.){
    c=mix(c,vec3(.24,.36,.46),.32*smoothstep(1.,25.,vBau.y));
    glanz=.23;haerte=58.;
  }else if(vStoff==5. || vStoff==7.){
    vec3 ader=texture2D(marmor,p*.134).rgb-.8;
    c*=1.+ader*2.35+fein.b*.1+fleck*.22;
    profil=fein.rg*.14*nah; glanz=.052;haerte=35.;
    if(vStoff==7.){
      // Ruhigere Schatten an den vorhandenen Saalwänden und am Fuß der Bima.
      vec2 rand=raum.xy-abs(p);
      vec2 sockel=max(abs(p)-raum.zw,vec2(0.));
      float abstand=min(min(rand.x,rand.y),length(sockel));
      c*=.58+.42*smoothstep(0.,2.4,abstand);
      c*=vec3(.91,.935,.97);
    }
  }else if(vStoff==6.){
    c*=.94+.5*fleck+.34*fein.b;
    profil=fein.rg*.35*nah;
  }else if(vStoff==8.){
    c*=.92+(texture2D(leinen,p*.72).rgb-.8)*1.58;
    glanz=.004;
  }
  ${
    art === 'gewand'
      ? `
    // Falten und Saum bleiben am Körper, auch wenn eine Figur geht.
    float saum=1.-smoothstep(.006,.026,abs(vBau.y-.155));
    float falte=cos(37.*p.x+sin(2.5*vBau.y)*.45);
    c*=1.+nah*(.07*falte-.17*saum+.19*fein.b);
  `
      : ''
  }
  diffuseColor.rgb=c;
`;

export function hebestoff(bezug, art, optionen = {}) {
  const lokal = !['berg', 'teich', 'weg'].includes(art);
  const m = new THREE.MeshPhongMaterial({ vertexColors: !['wand', 'saal'].includes(art), ...optionen });
  const { quader, quaderN, platten, plattenN, marmor, holz, gold, leinen, korn } = bezug.karten;
  const bilder = { quader, quaderN, platten, plattenN, marmor, holz, gold, leinen, korn };
  m.customProgramCacheKey = () => 'hebe-' + art;
  m.onBeforeRender = bezug.material.onBeforeRender;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, bilder);
    s.uniforms.raum = { value: new THREE.Vector4(SAAL.x, SAAL.y, BIMA.l / 2, BIMA.t / 2) };
    s.uniforms.basis = { value: lokal ? new THREE.Vector3() : new THREE.Vector3(HAUS.x, GIPFEL, HAUS.y) };
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
       uniform vec3 basis;
       varying vec3 vBau,vRichtung;
       flat out float vStoff;
       ${art === 'teich' ? 'attribute float fuge;' : ''}`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
       vBau=position-basis;
       vRichtung=normal;
       #ifdef USE_INSTANCING
          ${art === 'gewand' ? '' : 'vBau.xz+=mod(instanceMatrix[3].xz,37.)*.57;'}
       #endif
       ${zuordnung(art)}`,
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
       varying vec3 vBau,vRichtung;
       flat in float vStoff;
       uniform vec4 raum;
       uniform sampler2D ${Object.keys(bilder).join(',')};`,
      )
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + schicht(art))
      .replace(
        '#include <normal_fragment_maps>',
        `
        vec3 u=oben||richtung.x<=richtung.z?vec3(1,0,0):vec3(0,0,1);
        vec3 v=oben?vec3(0,0,1):vec3(0,1,0);
        normal=normalize(normal+mat3(viewMatrix)*(u*profil.x+v*profil.y));`,
      )
      .replace(
        '#include <lights_phong_fragment>',
        `#include <lights_phong_fragment>
        material.specularColor=glanz*(vStoff==3.?mix(c,vec3(1.),.29):vec3(1.));
        material.specularShininess=haerte;`,
      )
      .replace(
        '#include <opaque_fragment>',
        `
        if(vStoff==3.||vStoff==4.){
          vec3 r=transformDirectionByInverseViewMatrix(reflect(-normalize(vViewPosition),normal),viewMatrix);
          float seide=smoothstep(-.46,.06,r.y)*(1.-smoothstep(.04,.58,r.y));
          outgoingLight+=reflectedLight.indirectDiffuse*(.20+1.35*seide);
        }
        #include <opaque_fragment>`,
      );
  };
  return m;
}
