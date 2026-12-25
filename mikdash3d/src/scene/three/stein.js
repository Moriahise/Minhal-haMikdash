// Stein und Metall aus der Nähe: Lagen, die sich nicht wiederholen, Korn, Flecken und einzeln getriebene Goldplatten.
// Alles entsteht aus den vorhandenen Texturen und einer kleinen Kornkarte (werkzeuge/korn.py).
import * as THREE from 'three';

/** 1: alles; 0: ohne Korn und Flecken, für schwache Geräte */
export const fein = { value: 1 };

// Was eine Klasse davon bekommt.
//   lagen    so viele Steinlagen hat eine Kachel der Textur; jede Lage der Mauer nimmt eine beliebige davon und beginnt
//            woanders. takt: nur jede so vielte Lage ist gleicher Art (Farbwechsel des Marmors, Sukka 51b).
//   kante    so weit weichen Fugen und Kanten von der Geraden ab, in Teilen der Kachel
//   korn     Kacheln der Kornkarte je Kachel der Textur; tiefe: Neigung, ton: Helligkeit
//   fleck    Stärke der großen Unterschiede, glanz: wie sehr die Glätte schwankt
//   zweit    mischt dieselbe Textur gedreht darüber, damit Adern sich nicht wiederholen
//   platten  getriebene Platten je Kachel, jede ein wenig anders geneigt
export const STEIN = {
  quader: { lagen: 8, kante: 0.007, korn: 13, tiefe: 0.9, ton: 0.3, fleck: 0.3, glanz: 0.12 },
  pflaster: { lagen: 5, kante: 0.007, korn: 14, tiefe: 0.55, ton: 0.24, fleck: 0.3, glanz: 0.5 },
  marmorlagen: { lagen: 8, takt: 4, kante: 0.003, korn: 11, tiefe: 0.1, ton: 0.06, fleck: 0.14, glanz: 0.35 },
  marmor: { zweit: true, korn: 5, tiefe: 0.08, ton: 0.06, fleck: 0.16, glanz: 0.4 },
  kalkweiss: { korn: 3, tiefe: 0.35, ton: 0.12, fleck: 0.16, glanz: 0.1 },
  gold: { platten: 4, korn: 4, tiefe: 0.05, ton: 0.05, fleck: 0.12, glanz: 0.45 },
  bronze: { platten: 4, korn: 4, tiefe: 0.08, ton: 0.1, fleck: 0.25, glanz: 0.5 },
  silber: { platten: 4, korn: 4, tiefe: 0.05, ton: 0.05, fleck: 0.12, glanz: 0.4 },
};
const z = (v) => v.toFixed(3);
const stueck = (name, ...tausch) =>
  tausch.reduce((s, [alt, neu]) => {
    if (!s.includes(alt)) throw Error(`stein.js: »${alt}« fehlt in ${name}`);
    return s.replace(alt, neu);
  }, THREE.ShaderChunk[name]);

/** @param korn liefert die Kornkarte */
export function mitStein(m, name, korn) {
  const o = STEIN[name];
  if (!o) return m;
  const uv = m.map ? 'vMapUv' : 'vNormalMapUv';
  m.onBeforeCompile = (s) => {
    s.uniforms.uKorn = { value: korn() };
    s.uniforms.uFein = fein;
    let f = s.fragmentShader;
    f = f.replace(
      '#include <common>',
      `#include <common>
      uniform sampler2D uKorn;uniform float uFein;
      float wuerfel(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      // Zwischen zwei Lagen springt der Ort in der Textur. Nur dort muss die Grafikkarte die Feinheit gesagt bekommen;
      // überall sonst liest sie wie gewohnt.
      float sStufe=0.;bool sNaht=false;
      vec4 lies(sampler2D t,vec2 p){vec4 c=texture2D(t,p);if(sNaht)c=textureLod(t,p,sStufe);return c;}`,
    );
    const lage = o.lagen
      ? `float hoehe=sUv.y*${z(o.lagen)},lage=floor(hoehe);sNaht=abs(fract(hoehe+.5)-.5)<fwidth(hoehe)*1.5;
         float andere=floor(wuerfel(vec2(lage,7.))*${z(o.lagen / (o.takt || 1))})*${z(o.takt || 1)};
         sUv=vec2(sUv.x+wuerfel(vec2(lage,3.)),sUv.y+andere/${z(o.lagen)});`
      : '';
    f = f.replace(
      '#include <map_fragment>',
      `vec2 sUv=${uv};vec2 sDx=dFdx(sUv),sDy=dFdy(sUv);sStufe=.25*log2(dot(sDx,sDx)*dot(sDy,sDy)+1e-24)+10.; // Karten mit 1024 Bildpunkten
      vec3 kKorn=vec3(.5),kFleck=vec3(.5);
      if(uFein>.5){
        kKorn=texture2D(uKorn,sUv*${z(o.korn)}).xyz;
        vec2 g=mat2(.8,.6,-.6,.8)*sUv;
        kFleck.x=texture2D(uKorn,g*.31).z;kFleck.y=texture2D(uKorn,g.yx*.083+.37).z;
      }
      ${o.kante ? `if(uFein>.5)sUv+=(textureLod(uKorn,sUv*2.3,3.).z-.5)*vec2(1.,-.8)*${o.kante.toFixed(4)};` : ''}
      float kGross=(kFleck.x-.5)*.55+(kFleck.y-.5);
      ${lage}
      ${
        m.map
          ? stueck('map_fragment', [
              'texture2D( map, vMapUv )',
              o.zweit
                ? 'texture2D(map,sUv);if(uFein>.5)sampledDiffuseColor=mix(sampledDiffuseColor,texture2D(map,mat2(.6,.8,-.8,.6)*sUv*.77+.43),smoothstep(.42,.58,kFleck.y))'
                : 'lies(map,sUv)',
            ])
          : ''
      }
      diffuseColor.rgb*=max(vec3(.2),1.+(kKorn.z-.5)*${z(o.ton * 2)}+kGross*${z(o.fleck * 2)}*vec3(.92,1.,1.14));`,
    );
    f = f.replace(
      '#include <roughnessmap_fragment>',
      stueck('roughnessmap_fragment', ['texture2D( roughnessMap, vRoughnessMapUv )', 'lies(roughnessMap,sUv)']) +
        `\nroughnessFactor=clamp(roughnessFactor*(1.+kGross*${z(o.glanz * 2)}),.05,1.);`,
    );
    const neigung = o.platten
      ? `vec2 platte=floor(sUv*${z(o.platten)});mapN.xy+=(vec2(wuerfel(platte),wuerfel(platte+19.))-.5)*.11;`
      : '';
    f = f.replace(
      '#include <normal_fragment_maps>',
      stueck(
        'normal_fragment_maps',
        ['vec3 mapN = texture2D( normalMap, vNormalMapUv )', 'vec3 mapN = lies(normalMap,sUv)'],
        ['mapN.xy *= normalScale;', `mapN.xy *= normalScale;mapN.xy+=(kKorn.xy-.5)*${z(o.tiefe * 2)};${neigung}`],
      ),
    );
    f = f.replace(
      '#include <aomap_fragment>',
      stueck('aomap_fragment', ['texture2D( aoMap, vAoMapUv ).r', 'texelRoughness.r']), // dieselbe Karte, schon gelesen
    );
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => 'stein|' + name;
  return m;
}
