// Die Szene »Künftiges Jerusalem«: die ganze Hebe in wahrer Größe (Stadt, Städte der Leviim und Kohanim, Berg des Hauses,
// Schiloach, Übergang für die rote Kuh), dazu die Karte des Landes. Eigene Zeichenfläche; das Mikdash ruht so lange.
// Gerechnet wird in plan.js, hebe.js, verkehr.js und land.js, die Formen der Hebe stehen in bauten.js.
// Achsen: x = Osten, y = Süden, h = Höhe; für three.js wird daraus (x, h, y).
import * as THREE from 'three';
import { Form, farbe, schild, wandstoff } from './formen.js';
import { BLOCK, DACH, HOFTON, PV, hauston, viertelNah } from './haeuser.js';
import { HALB, HAUS, HEILIG, MIGRASCH, NORDRAND, STREIFEN, TIEFE, TORACHSEN, TORE } from './masse.js';
import { FELD, STRASSE, SYNAGOGE, ausViertel, bauart } from './plan.js';
import { FAHRZEUG, fahrende, menschen } from './verkehr.js';
import * as HEBE from './hebe.js';
import * as BAU from './bauten.js';
import * as HAUSBAU from './hausbau.js';
import { ALLE_HAEHNE, SUEDHAEHNE, baueKijor } from './kijor.js';
import * as HAUSMASSE from './jecheskel.js';
import * as WEGE from './hebewege.js';
import { erzeugeReise, AUGE } from './reise.js';
import { LANDREISE } from './landwege.js';
import { baueLand, ladeLand } from './landbild.js';
import * as ORT from './ort.js';
import { baueOrt, ladeOrt } from './ortwelt.js';
import { baueBahn, ladeBahn } from './bahnbau.js';
import { baueMann } from './mannbau.js';
import { baueSaal, lageVon } from './saalbau.js';
import { HUEFTE, reicht, wassertiefe } from './fluss.js';
import {
  baueMuendung,
  bettform,
  belebe,
  ladeMuendung,
  meerform,
  schilf,
  schilforte,
  kuestenform,
  uferkorn,
  wasserform,
  wasserstoff,
  wurfnetze,
} from './flussbau.js';
import { imSchiloach } from '../mikdash/schiloach.js';
import { GEHEN, LAUFEN } from '../kern/kern.js';

const { sin, cos, min, max, abs, PI, hypot, floor } = Math,
  { boden, weich, ALLE, ORTE } = HEBE;
const WANDHOCH = 60, // höher tippt man über Mauern hinweg
  FERN = 600000,
  NAH = 2300, // so weit um den Blickpunkt stehen die Viertel mit allen Einzelheiten
  RAND = HALB + MIGRASCH,
  BAUMNAH = 1300; // näher stehen statt der einfachen Bäume genaue
const hash = (a, b) => {
  const s = sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return s - floor(s);
};

// Vom Fernblick bis zu den einzelnen Pflanzen gilt dieselbe Flurkarte.
// RGB enthält den Grundton, A die Nutzung. Die Grenzen folgen dem vorhandenen Siedlungsplan.
function flurkarte(stoff, merke, lade) {
  const W = 480,
    H = 300,
    feld = HEBE.SCHLAG,
    daten = new Uint8Array(W * H * 4),
    toene = [
      '#ffffff',
      '#d2aa57',
      '#c5b268',
      '#967c49',
      '#9b895d',
      '#9e9257',
      '#ae8754',
      '#b78e53',
      '#85845b',
      '#beaa88',
      '#cab085',
      '#c3b997',
      '#528998',
      '#dccb9c',
    ].map(farbe);
  // Regionale Farbübergänge zwischen hellen Kalkböden und Terra rossa im Bergland.
  const rot = farbe('#985837'),
    kalk = farbe('#cbb28e');
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      const k = 4 * (i + W * j),
        x = (i + 0.5) * feld - 135000,
        y = (j + 0.5) * feld - 135000,
        a = HEBE.nutzung(x, y);
      const v = 0.85 + hash(i, j) * 0.24,
        berg = weich((HEBE.seehoehe(x, y) - 330) / 410),
        anteil = a >= 3 && a <= 8 ? 0.38 : 0;
      for (let c = 0; c < 3; c++) {
        const erde = kalk[c] + (rot[c] - kalk[c]) * berg;
        daten[k + c] = min(255, Math.round(255 * (toene[a][c] * (1 - anteil) + erde * anteil) * v));
      }
      daten[k + 3] = a;
    }
  const karte = merke(new THREE.DataTexture(daten, W, H));
  karte.needsUpdate = true;
  const humus = lade('boden_farbe'),
    fels = lade('fels_farbe');
  stoff.onBeforeCompile = (p) => {
    Object.assign(p.uniforms, { flur: { value: karte }, kalk: { value: fels }, krume: { value: humus } });
    p.vertexShader = p.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vLand;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLand=position;');
    p.fragmentShader = p.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
     uniform sampler2D flur, kalk, krume;
     varying vec3 vLand;`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
    {
     // Hier liegt das Band des Stroms
     float strom=abs(vLand.x)-${HEILIG / 2}., osten=step(0.,vLand.x);
     if(strom>${BAND0}. && strom<mix(${HEBE.LAUFLAENGE[-1]}.,${HEBE.LAUFLAENGE[1]}.,osten)){
       float w=smoothstep(0.,30000.,strom), b=min(300.,24.+strom*.046);
       if(osten>.5)b=mix(1.5+strom*.03,min(420.,24.+strom*.046),smoothstep(5400.,12000.,strom));
       if(abs(vLand.z-(${(HAUS.y + 250).toFixed(1)})-2600.*sin(strom/21000.)*w)<b+76.)discard;
     }
     vec2 q=vLand.xz, uv=(q+135000.)/vec2(240000.,150000.);
     vec4 flaeche=texture2D(flur,uv);
     float art=floor(flaeche.a*255.+.5);
     if(art>.5 && all(greaterThan(uv,vec2(0.))) && all(lessThan(uv,vec2(1.)))){
     float d=distance(vLand,cameraPosition);
     float grob=texture2D(krume,q*.00039).r;
     float b=texture2D(krume,q*.017).r;
     float erde=texture2D(krume,q*.25).r;
     // Ferne Parzellen folgen den Hanglinien. Schutzflächen bleiben unverändert.
     float fern=smoothstep(1050.,3400.,d);
     vec2 versatz=sin(q.yx*.0021+q*.00048)*.35+sin(q*.0041)*.12;
     vec4 stueck=texture2D(flur,uv+fern*versatz/vec2(480.,300.));
     if(art<7.5 && stueck.a*255.>.5 && stueck.a*255.<7.5){
        flaeche=stueck;
        art=floor(flaeche.a*255.+.5);
     }
       vec3 c=flaeche.rgb;
       if(art>7.5 && art<10.5){
        vec2 rand=vec2(grob-.47,texture2D(krume,q*.00029+.17).r-.47);
        vec4 nachbar=texture2D(flur,uv+rand*vec2(.007,.011));
        if(nachbar.a*255.>7.5 && nachbar.a*255.<10.5)c=mix(c,nachbar.rgb,.83);
       }
       float nah=1.-smoothstep(70.,640.,d);
       float zeile=abs(fract(q.x/8.)-.5)*2.;
       float k=1.-smoothstep(650.,2400.,d);
       if(art<2.5){
        c*=.93+.11*sin(q.x*.74)*k+.09*sin(q.x*4.)*nah;
        c=mix(c,vec3(.29,.176,.076),.64*nah);
       }else if(art<3.5){
        c=mix(c,vec3(.119,.19,.037),mix(.55,smoothstep(.35,.65,zeile),k)*(.98-.55*nah));
       }else if(art<7.5){
        vec2 st=(fract(q/22.)-.5);
        float a=1.-smoothstep(.14,.41,length(st));
        c=mix(c,vec3(.077,.125,.043),mix(.41,a,k*(1.-nah)));
       }else if(art<10.5){
        vec3 fels=texture2D(kalk,q*.09).rgb;
        float schicht=sin(.61*vLand.y+12.*b+grob*4.);
        c*=mix(1.,.51+.7*fels.r+.085*schicht,k);
        c=mix(c,vec3(.102,.132,.049),smoothstep(.52,.96,grob)*(art<8.5?.96:.31));
       }
       c=mix(c,mix(c,vec3(.195,.146,.069),.19),fern);
       diffuseColor.rgb=c*(.48+1.08*grob)*(.55+.87*b)*(.51+1.04*erde);
       if(art>11.5 && art<12.5)diffuseColor.rgb=vec3(.036,.16,.235)*(.76+.41*grob);
     }
    }`,
      );
  };
  return (x, y) => {
    const i = floor((x + 135000) / feld),
      j = floor((y + 135000) / feld);
    return i >= 0 && i < W && j >= 0 && j < H ? daten[(j * W + i) * 4 + 3] : 0;
  };
}

// Krone, Frucht und Stamm bleiben eine Art, auch wenn ihre Detailstufe wechselt.
function pflanzform(art, stufe) {
  const f = new Form(),
    blatt = new Form(),
    nah = stufe === 2,
    fern = stufe === 0,
    stamm = farbe('#79563c'),
    borke = farbe('#63513e'),
    hell = farbe('#958065'),
    korn = farbe('#dfb460'),
    rebe = farbe('#4f3049'),
    gruen = farbe(
      ['', '', '', '#638243', '#83905b', '#60773d', '#56783e', '#59703b', '#5b7046', '#918068', '#a9955f'][art],
    ),
    weiss = [1, 1, 1],
    w = (i) => hash(i + art, 12),
    pole = (a, b, r, s, t, n = 5) => f.walze(a, b, r, s, t, n, false);
  const krone = (x, y, z, r, i) => {
    const a = i * 2.399,
      dx = cos(a) * r,
      dy = sin(a) * r,
      dz = r * (w(i + 3) - 0.45);
    const p = (u, v) => [x + dx * u - dy * v * 0.33, y + dy * u + dx * v * 0.33, z + dz * u + v * r * 0.91];
    const n = [cos(a) * 0.5, 0.87, sin(a) * 0.5];
    blatt.viereck(
      p(-1, -1),
      p(1, -1),
      p(1, 1),
      p(-1, 1),
      weiss.map(() => 0.8 + 0.43 * w(i + 1)),
      [0, 0, 1, 1],
      [n, n, n, n],
    );
  };
  if (art <= 2) {
    // Kleine Büschel mit überhängenden Ähren
    for (let i = 0; i < (nah ? 20 : 7); i++) {
      const x = w(i) * 1.5 - 0.75,
        y = w(i + 40) * 1.5 - 0.75,
        h = (art === 1 ? 2.15 : 1.75) * (0.7 + 0.4 * w(i + 68)),
        s = sin(i * 4);
      const e = [x + s * 0.21, y, h];
      f.viereck([x - 0.04, y, -0.15], [x + 0.04, y, -0.15], [e[0] + 0.022, y, h], [e[0] - 0.022, y, h], korn);
      f.viereck(
        [x, y, 0.6],
        [x + 0.07, y, 0.68],
        [x + s * 0.36, y + 0.14, h * 0.78],
        [x + s * 0.5, y + 0.21, h * 0.8],
        farbe('#b6a14a'),
      );
      pole(e, [x + s * 0.36, y + 0.06, h + 0.28], 0.059, 0.024, korn, 3);
    }
  } else if (art === 3) {
    pole([0, 0, -0.8], [0, 0, 3.8], 0.15, 0.095, hell);
    for (const z of [1.65, 3.3]) pole([0, -3, z], [0, 3, z], 0.04, 0.04, borke, 3);
    for (let i = 0; i < (nah ? 18 : 6); i++) krone(0.5 * sin(i), w(i) * 5.6 - 2.8, 2.1 + w(i + 3) * 1.3, 1.3, i);
    if (nah)
      for (let j = 0; j < 5; j++)
        for (let i = 0; i < 6; i++)
          f.kugel(
            [0.63 * (j % 2 ? 1 : -1) + 0.14 * cos(4 * i), j - 2 + 0.12 * sin(4 * i), 2 - i * 0.095],
            0.14,
            rebe,
            4,
          );
  } else if (art === 7) {
    if (fern) pole([0, 0, -1], [0, 0, 21], 0.72, 0.59, stamm, 4);
    else {
      pole([0, 0, -1], [0.55, 0.1, 10], 0.73, 0.54, stamm, 7);
      pole([0.55, 0.1, 10], [0, 0, 21], 0.54, 0.65, stamm, 7);
    }
    if (nah)
      for (let i = 0; i < 36; i++) {
        const z = i * 0.55,
          x = 0.55 * (1 - abs(z / 10 - 1));
        pole([x, 0, z], [x, 0, z + 0.31], 0.68, 0.56, hell, 8);
      }
    for (let i = 0; i < (fern ? 9 : 19); i++) {
      const a = 2.4 * i,
        s = sin(a),
        c = cos(a),
        neig = (i % 5) * 0.24;
      const p = (r, q = 0, v = 0) => [c * r - s * q, s * r + c * q, 21 + (neig + 0.35) * r - 0.122 * r * r - v];
      if (fern) {
        f.viereck(p(0), p(4, -1), p(7), p(4, 1), gruen);
        continue;
      }
      for (let j = 0; j < 5; j++) {
        const l = 7 / 5,
          z = j * l;
        for (const seite of [-1, 1]) {
          const e = [p(z), p(z + l), p(z + l, seite * (j === 4 ? 0.04 : 0.7), 0.33), p(z, seite * 0.72, 0.33)];
          f.viereck(...e, i % 2 ? gruen : farbe('#728947'));
          if (nah)
            for (let k = 0; k < 4; k++) {
              const u = z + (l * k) / 4;
              f.dreieck(p(u), p(u + 0.21), p(u + 0.85, seite * (1.3 - u * 0.08), 0.7), gruen, [0, 1, 0]);
            }
        }
      }
    }
    if (nah)
      for (let i = 0; i < 7; i++)
        for (let j = 0; j < 4; j++)
          f.kugel([1.13 * sin(i), 1.13 * cos(i), 20 - j * 0.42], 0.55 - j * 0.05, farbe('#bf7528'), 5);
  } else if (art === 9 || art === 10) {
    for (let i = 0; i < (fern ? 1 : 4); i++) {
      const a = i * 2.4,
        l = art === 9 ? 5.3 : 1.65;
      const x = cos(a) * l * 0.32,
        y = sin(a) * l * 0.3;
      if (art === 10) krone(x, y, 0.4, 1.3, i);
      else
        f.walze(
          [x, y, -1.6],
          [x + 0.4, y, l * (0.12 + 0.19 * w(i))],
          l * 0.64,
          l * (0.17 + 0.28 * w(i)),
          i % 2 ? hell : farbe('#b39f81'),
          fern ? 4 : 7,
        );
    }
  } else {
    const olive = art === 4 || art === 8,
      h = olive ? 6.6 : art === 6 ? 5.1 : 7.3;
    pole([0, 0, -1.2], [0.44, -0.22, h * 0.37], olive ? 0.78 : 0.44, olive ? 0.54 : 0.27, borke, nah ? 9 : 5);
    if (fern) {
      for (let i = 0; i < 4; i++) krone(0, 0, h, 5.4, i);
    } else {
      for (let i = 0; i < (nah ? 8 : 5); i++) {
        const a = i * 2.4,
          r = 2.6 + w(i) * 1.4,
          x = r * cos(a),
          y = r * sin(a),
          z = h * (0.74 + 0.42 * w(i + 7));
        const p = [0.44, -0.22, h * 0.33],
          q = [x * 0.58, y * 0.53, h * 0.53],
          e = [x, y, z];
        pole(p, q, 0.32, 0.24, stamm);
        pole(q, e, 0.23, 0.086, borke);
        for (let j = 0; j < (nah ? 8 : 3); j++)
          krone(x + sin(j) * 1.1, y + cos(j) * 1.2, z + sin(j * 3), 2.6 + w(i + j) * 0.9, 8 * i + j);
        if (nah) {
          pole(q, [x * 1.41, y * 1.4, z - 0.63], 0.12, 0.05, stamm);
          if (art === 5 || art === 6)
            for (let j = 0; j < 6; j++) {
              const pt = [x * 1.32 + sin(j), y * 1.29 + cos(j), z - 0.4 - w(i + j) * 1.6],
                r = art === 6 ? 0.18 : 0.105;
              f.kugel(pt, r, farbe(art === 6 ? '#ad351c' : '#653553'), 6);
              if (art === 6) pole([pt[0], pt[1], pt[2] - 0.16], [pt[0], pt[1], pt[2] - 0.24], 0.035, 0.069, korn);
            }
        }
      }
      for (let i = 0; i < (nah ? 15 : 4); i++) krone(1.1 * cos(i), 1.4 * sin(i), h + 1.5, 3.25, i + 62);
    }
  }
  return [f.fertig(), ...(blatt.p.length ? [blatt.fertig()] : [])];
}

// ---------- Boden ----------
/** Senkrechte auf dem Boden, für weiche Schatten */
function neigung(x, y, d, b = boden) {
  const v = new THREE.Vector3(b(x - d, y) - b(x + d, y), 2 * d, b(x, y - d) - b(x, y + d));
  return v.normalize().toArray();
}
function landschaft() {
  const f = new Form(),
    { X, Y, FEIN } = HEBE,
    S = STREIFEN / 2,
    H = HEILIG / 2,
    // prettier-ignore
    T = Object.fromEntries(Object.entries({ kohanim: '#c9bf8d', leviim: '#a9b77c', migrasch: '#93b36a', stadt: '#b6aa93', aussen: '#b3ab82', nassi: '#bba982', haus: '#e6dcc0' }).map(([k, v]) => [k, farbe(v)])),
    FELDER = ['#b9b45c', '#8fa752', '#d2bd68', '#7f9a4a', '#a7b465', '#c3a85a'].map(farbe);
  const ton = (x, y, i, j) => {
    if (max(abs(x), abs(y)) < HALB) return T.stadt;
    if (max(abs(x), abs(y)) < RAND) return T.migrasch;
    const innen = abs(x) < S;
    if (y < NORDRAND.kohanim || y > RAND) return T.aussen;
    if (!innen) return T.nassi;
    if (y > NORDRAND.stadt) return FELDER[floor(hash(i, j) * FELDER.length)];
    if (max(abs(x - HAUS.x), abs(y - HAUS.y)) < H) return T.haus;
    const um = HEBE.umland(x, y);
    if (um) return um === 'feld' ? FELDER[floor(hash(i, j) * FELDER.length)] : T[um];
    return y < NORDRAND.leviim ? T.kohanim : T.leviim;
  };
  for (let i = 0; i < X.length - 1; i++)
    for (let j = 0; j < Y.length - 1; j++) {
      const [x0, x1, y0, y1] = [X[i], X[i + 1], Y[j], Y[j + 1]];
      if (x0 >= FEIN.x0 && x1 <= FEIN.x1 && y0 >= FEIN.y0 && y1 <= FEIN.y1) continue;
      const t = ton((x0 + x1) / 2, (y0 + y1) / 2, i, j),
        k = 0.95 + hash(floor(x0 / 1500) + 9, floor(y0 / 1500)) * 0.1,
        p = (x, y) => [x, y, HEBE.landboden(x, y)],
        am = max(abs((x0 + x1) / 2 - HAUS.x), abs((y0 + y1) / 2 - HAUS.y)) < 19000, // hier ist es nicht eben
        n = (am || max(abs(x0),abs(y0))>RAND) && [[x0, y1], [x1, y1], [x1, y0], [x0, y0]].map(([x, y]) => neigung(x, y, 150, HEBE.landboden)); // prettier-ignore
      f.viereck(p(x0, y1), p(x1, y1), p(x1, y0), p(x0, y0), t.map((v) => v * k), undefined, n || undefined); // prettier-ignore
    }
  gipfel(f, H);
  return f.fertig();
}
const BERGTON = ['#b3b67c', '#c6bb8b', '#b5a27a', '#e6dcc0'].map(farbe);
function bergton(x, y, steil) {
  const [gras, trocken, fels, hof] = BERGTON,
    k = 1 + sin(x * 0.004) * cos(y * 0.005) * 0.05,
    u = weich(steil * 5),
    g = max(abs(x - HAUS.x), abs(y - HAUS.y)) < HEILIG / 2 ? hof : gras.map((v, q) => v + (trocken[q] - v) * (0.5 + 0.5 * sin(x * 0.0031 + y * 0.0023))); // prettier-ignore
  return g.map((v, q) => (v + (fels[q] - v) * u) * k);
}
/**
 * Der Strom liegt auf beiden Seiten in einem eigenen Band aus Stücken: aus der Höhe grob, um den Betrachter fein. Im groben
 * Boden ist dafür ein Streifen ausgespart (siehe flurkarte).
 */
const BAND0 = 8,
  BANDSTUECK = 5200;
const strommasse = (seite) => ({
  lauf: (s) => [...HEBE.strommitte(s, seite), 0],
  breite: (s) => HEBE.strombreite(s, seite),
  tiefe: wassertiefe,
  spiegel: (s) => HEBE.stromhoehe(s, seite),
  boden,
});
function bandstellen(seite, i, grob) {
  const [a, b] = [i ? i * BANDSTUECK : BAND0, min(HEBE.LAUFLAENGE[seite], (i + 1) * BANDSTUECK)],
    aus = [];
  for (let s = a; s < b - 1; s += grob ? (s < 13000 ? 130 : 650) : s < 500 ? 8 : s < 5200 ? 26 : 52) aus.push(s);
  return [...aus, b];
}
/** Ton des Landes am Strom, wie im groben Boden daneben */
const strand = (x) => weich((-116500 - x) / 3000);
const uferton = (() => {
  const [kohen, nassi, aussen] = ['#c9bf8d', '#bba982', '#f0e6cb'].map(farbe);
  return (x, y) => {
    const { FEIN } = HEBE;
    if (x > FEIN.x0 && x < FEIN.x1) return bergton(x, y, 1 - neigung(x, y, 12)[1]);
    const hier = abs(x) < STREIFEN / 2 ? kohen : nassi,
      k = strand(x);
    return k ? hier.map((v, i) => v + (aussen[i] - v) * k) : hier;
  };
})();
/** Der Berg mit Tal, Ölberg und Schlucht: engmaschig und mit weichen Schatten; die Hochfläche selbst ist eben. */
function gipfel(f, H) {
  const { FEIN } = HEBE,
    M = 40,
    A = H - 20, // innerhalb der Mauer genügen wenige große Flächen
    reihe = (a, b, fest) => {
      const s = new Set(fest);
      for (let v = a; v < b; v += M) s.add(v);
      s.add(b);
      return [...s].sort((p, q) => p - q).filter((v, i, l) => !i || v - l[i - 1] > 0.5);
    },
    X = reihe(FEIN.x0, FEIN.x1, [HAUS.x - A, HAUS.x + A, HAUS.x - 80, HAUS.x + 75, HAUS.x + 26, HAUS.x + 54]),
    Y = reihe(FEIN.y0, FEIN.y1, [HAUS.y - A, HAUS.y + A, HAUS.y + HEILIG / 2 + 56]),
    [, trocken, , hof] = BERGTON,
    h = X.map((x) => Y.map((y) => boden(x, y))),
    n = X.map((x, i) =>
      Y.map((y, j) => {
        const [a, b] = [max(0, i - 1), min(X.length - 1, i + 1)],
          [c, d] = [max(0, j - 1), min(Y.length - 1, j + 1)],
          v = new THREE.Vector3(-(h[b][j] - h[a][j]) / (X[b] - X[a]), 1, -(h[i][d] - h[i][c]) / (Y[d] - Y[c]));
        return v.normalize().toArray();
      }),
    ),
    teich = HEBE.VERSATZ.weg;
  for (let i = 0; i < X.length - 1; i++)
    for (let j = 0; j < Y.length - 1; j++) {
      const [x, y] = [(X[i] + X[i + 1]) / 2, (Y[j] + Y[j + 1]) / 2];
      if (max(abs(x - HAUS.x), abs(y - HAUS.y)) < A) continue;
      if (imSchiloach(X[i] + 1 - teich.x, Y[j] + 1 - teich.y) && imSchiloach(X[i + 1] - 1 - teich.x, Y[j + 1] - 1 - teich.y)) continue; // prettier-ignore
      const k = 0.94 + hash(i, j * 3) * 0.1,
        t = bergton(x, y, 1 - n[i][j][1]).map((v) => v * k),
        p = (a, b) => [X[a], Y[b], h[a][b]];
      f.viereck(p(i, j + 1), p(i + 1, j + 1), p(i + 1, j), p(i, j), t, undefined, [n[i][j + 1], n[i + 1][j + 1], n[i + 1][j], n[i][j]]); // prettier-ignore
    }
  // Die Hochfläche knickt genau dort, wo auch der Boden knickt, auf dem man geht (jecheskel.js)
  const K = [-A, ...HAUSMASSE.KNICKE.map(([u]) => u), A];
  for (let i = 0; i < K.length - 1; i++) {
    const [a, b] = [HAUS.x + K[i], HAUS.x + K[i + 1]],
      p = (x, y) => [x, y, boden(x, y)];
    f.viereck(p(a, HAUS.y + A), p(b, HAUS.y + A), p(b, HAUS.y - A), p(a, HAUS.y - A), hof);
  }
  // Ein Saum nach unten verdeckt die Naht zum groben Gelände
  const saum = (a, b, u) => {
    const [p, q] = [[...a, boden(...a)], [...b, boden(...b)]]; // prettier-ignore
    f.viereck([...a, p[2] - 90], [...b, q[2] - 90], q, p, trocken, undefined, [u, u, u, u]);
    f.viereck([...b, q[2] - 90], [...a, p[2] - 90], p, q, trocken, undefined, [u, u, u, u]);
  };
  for (let i = 0; i < X.length - 1; i++) for (const y of [FEIN.y0, FEIN.y1]) saum([X[i], y], [X[i + 1], y], [0, 1, 0]);
  for (let j = 0; j < Y.length - 1; j++) for (const x of [FEIN.x0, FEIN.x1]) saum([x, Y[j]], [x, Y[j + 1]], [0, 1, 0]);
}
/** Der Strom aus dem Haus: nach Osten (Jecheskel 47), die Hälfte nach Westen (Secharja 14:8). Verlauf ist Annahme. */
function strom() {
  const [wasser, baeume, oelbaeume] = [new Form(), [], []],
    t = farbe('#4f9ec4'),
    // Vom Haus bis zur Mauer nur ein schmaler Lauf, »wie aus dem Mund eines Kruges« (47:2; Joma 77b)
    q = (x0, x1, y0, y1, h) => wasser.viereck([x0, y1, h], [x1, y1, h], [x1, y0, h], [x0, y0, h], t);
  // Unter der Schwelle hervor, südlich am Altar vorbei, unter den Mauern hindurch und an der rechten Seite des Osttors hinaus
  // (47:1–2); dort über den Hof des Berges hinab zu seiner Mauer
  const { HOCH, HOF, ORT } = HAUSMASSE,
    rinne = (x0, x1, y0, y1, h) => q(ORT.x + x0, ORT.x + x1, ORT.y + y0, ORT.y + y1, HEBE.GIPFEL + h + 0.12),
    aussen = HOF.aussenAussen + 18,
    sued = HAUS.y + 250 - ORT.y,
    fall = HAUSMASSE.KNICKE.map(([u]) => u + HAUS.x - ORT.x).filter((x) => x > aussen + 3);
  rinne(-33.9, -33, 16, 48.2, HOCH.innen);
  rinne(-33.9, HOF.innen, 47.4, 48.2, HOCH.innen);
  rinne(HOF.innenAussen, HOF.aussen, 47.2, 48.4, HOCH.aussen);
  rinne(HOF.aussenAussen, aussen + 3, 46.8, 48.6, -2.5);
  rinne(aussen, aussen + 3, 46.8, sued + 1.5, -2.5);
  {
    const ecken = [aussen, ...fall, HAUS.x + HEILIG / 2 + 1 - ORT.x];
    for (let i = 0; i < ecken.length - 1; i++) {
      const [a, b] = [ecken[i], ecken[i + 1]].map((x) => [x + ORT.x, HEBE.GIPFEL + HAUSMASSE.grund(x + ORT.x - HAUS.x) + 0.3]); // prettier-ignore
      wasser.viereck([a[0], HAUS.y + 251.5, a[1]], [b[0], HAUS.y + 251.5, b[1]], [b[0], HAUS.y + 248.5, b[1]], [a[0], HAUS.y + 248.5, a[1]], t); // prettier-ignore
    }
  }
  for (const seite of [1, -1]) {
    // »am Ufer sehr viele Bäume, hüben und drüben« (47:7)
    for (let i = 1; i < 88; i++)
      for (let k = 0; k < 22; k++) {
        const a = (i + hash(i, k * seite)) * 1300;
        if ((seite > 0 && a < 5300) || a > HEBE.LAUFLAENGE[seite] - 5000) continue; // dort stehen einzelne Fruchtbäume
        const [x, y] = HEBE.strommitte(a, seite),
          ab = (k % 2 ? 1 : -1) * (HEBE.strombreite(a, seite) + 40 + hash(k, i) * 420);
        if (HEBE.BRUECKEN.some((b) => abs(b.x - x) < 60) || (a < 1900 && abs(y + ab - HEBE.ACHSE) < 160)) continue; // Brücken, Übergang und Stätte bleiben frei
        baeume.push([x, y + ab, 30 + hash(i, k + 3) * 34]);
      }
  }
  // Ölbäume auf dem Ölberg und an den Hängen; frei bleiben Übergang, Stätte, Teich und Wege
  for (let i = 0; i < 1500; i++) {
    const x = HAUS.x + 1700 + hash(i, 5) * 3200,
      y = HAUS.y - 2100 + hash(i, 6) * 4200,
      s = x - HAUS.x - HEILIG / 2;
    if (abs(y - HEBE.ACHSE) < 150 || abs(y - HEBE.strommitte(s, 1)[1]) < HEBE.strombreite(s, 1) + 150) continue;
    if (i % 5 && x < HAUS.x + 2350) continue;
    oelbaeume.push([x, y, 13 + hash(i, 7) * 10]);
  }
  for (let i = 0; i < 420; i++) {
    const seite = i % 2 ? 1 : -1,
      x = HAUS.x + seite * (190 + hash(i, 8) * 1500),
      y = HAUS.y + 1660 + hash(i, 9) * 1600;
    oelbaeume.push([x, y, 13 + hash(i, 3) * 10]);
  }
  return { wasser: wasser.fertig(), baeume, oelbaeume };
}

// ---------- Mauer und Tore ----------
const TORHOCH = 86,
  MAUERHOCH = 44;
function mauer() {
  const f = new Form(),
    [t, d, r, z] = ['#dcc79a', '#c9b385', '#a8483a', '#f0e2bf'].map(farbe),
    legen = (seite, u0, u1, tief, h0, h1, ton, dach) => {
      const m = (u0 + u1) / 2,
        fest = HALB + 8;
      const [x, y] = { nord: [m, -fest], sued: [m, fest], ost: [fest, m], west: [-fest, m] }[seite],
        quer = seite === 'ost' || seite === 'west';
      f.quader({ x, y, l: quer ? tief : u1 - u0, t: quer ? u1 - u0 : tief }, h0, h1, ton, { dach });
    };
  for (const seite of ['nord', 'ost', 'sued', 'west']) {
    let u = -HALB - 16;
    for (const a of [...TORACHSEN, null]) {
      const ende = a === null ? HALB + 16 : a - 86;
      legen(seite, u, ende, 16, 0, MAUERHOCH, t, d);
      for (let k = u + 420; k < ende - 200; k += 500) legen(seite, k, k + 40, 34, 0, MAUERHOCH + 12, t, d);
      if (a === null) break;
      // Zwei Türme, dazwischen das Tor: Pfosten und Sturz aus rotem Stein (»Steine von Ekdach«, Jeschajahu 54:12)
      for (const s of [-1, 1]) legen(seite, a + s * 70 - 18, a + s * 70 + 18, 60, 0, TORHOCH + 10, z, d);
      for (const s of [-1, 1]) legen(seite, a + s * 51 - 2.5, a + s * 51 + 2.5, 40, 0, TORHOCH - 26, r, r);
      legen(seite, a - 52, a + 52, 40, TORHOCH - 26, TORHOCH - 16, r, r);
      legen(seite, a - 52, a + 52, 34, TORHOCH - 16, TORHOCH, z, d);
      u = a + 86;
    }
  }
  return f.fertig();
}
// ---------- Viertel ----------
/** Von fern: jeder Block, jedes Haus als Kasten, das Dach mit seinem dunklen Streifen für den Strom der Sonne */
function viertelFern(plan) {
  const f = new Form();
  for (const b of plan.bloecke) f.flaeche(b.p, 0.6, BLOCK[b.zone] ?? HOFTON);
  plan.haeuser.forEach((h, i) => {
    const t = hauston(h, i),
      [c, s] = [cos(h.w), sin(h.w)],
      p = (a, b) => [h.x + a * c - b * s, h.y + a * s + b * c, h.h];
    f.quader(h, 0, h.h, t, { dach: null });
    // Drei Streifen nebeneinander statt übereinander, damit von oben nichts flimmert
    for (const [u, v, ton] of [
      [-0.5, -0.3, DACH],
      [-0.3, 0.3, PV],
      [0.3, 0.5, DACH],
    ])
      f.viereck(p(-h.l / 2, v * h.t), p(h.l / 2, v * h.t), p(h.l / 2, u * h.t), p(-h.l / 2, u * h.t), ton);
  });
  return f.fertig();
}
/** Aus großer Höhe sieht man nur noch Dächer. */
function viertelWeit(plan) {
  const f = new Form();
  for (const b of plan.bloecke) f.flaeche(b.p, 0.6, BLOCK[b.zone] ?? HOFTON);
  plan.haeuser.forEach((h) => {
    const [c, s] = [cos(h.w), sin(h.w)],
      p = (a, b) => [h.x + a * h.l * c - b * h.t * s, h.y + a * h.l * s + b * h.t * c, h.h];
    f.viereck(
      p(-0.5, 0.5),
      p(0.5, 0.5),
      p(0.5, -0.5),
      p(-0.5, -0.5),
      DACH.map((v, i) => (v + PV[i]) / 2),
    );
  });
  return f.fertig();
}
/** Synagoge: das höchste Haus, Türen im Osten, der Schrein nach Norden zum Heiligtum (Rambam, Tefilla 11:2) */
/** tor = 'seite': an der Längsseite wie in Jerusalem; 'ende': dem Aron gegenüber */
function synagoge(tor = 'seite') {
  const f = new Form(),
    { b, t, h } = SYNAGOGE,
    [st, gl, tu, di] = ['#f7eed8', '#3f5e78', '#7a5230', '#e3d3ab'].map(farbe);
  f.quader({ x: 0, y: 0, l: b, t }, 0, h - 9, st, { dach: di });
  f.quader({ x: 0, y: 0, l: b - 14, t: t - 14 }, h - 9, h, st, { dach: di });
  f.quader({ x: 0, y: 0, l: b - 4, t: t - 4 }, h - 9, h - 6.5, st, { dach: di });
  f.quader({ x: 0, y: -t / 2 - 1.5, l: 14, t: 5 }, 0, h - 12, di);
  for (const s of [-1, 1])
    for (let i = -2; i <= 2; i++) {
      f.quader({ x: (s * b) / 2, y: i * 11, l: 0.8, t: 4.4 }, s > 0 && i === 0 ? 24 : 14, h - 14, gl);
      f.quader({ x: s * (b / 2 - 7), y: i * 9, l: 0.8, t: 3 }, h - 6, h - 1.6, gl);
    }
  // u = aus der Wand hinaus, q = längs der Wand
  const k = (tor === 'ende' ? t : b) / 2,
    vor = (u, lu, lq) => (tor === 'ende' ? { x: 0, y: k + u, l: lq, t: lu } : { x: k + u, y: 0, l: lu, t: lq });
  f.quader(vor(0.4, 1.6, 11), 0, 19, di);
  f.quader(vor(1, 0.9, 8), 0, 17, tu);
  for (let i = 0; i < 3; i++) f.quader(vor(5 - i * 1.6, 7 - i, 18), 0, 0.5 + i * 0.5, di);
  return f.fertig();
}
/** Alles auf Plätzen und Straßen eines Viertels: Bänke, Brunnen, Lampen, Ladesäulen, Spuren der Fahrbahnen */
function ausstattung(plan, mitte) {
  const [f, lampen] = [new Form(), []],
    // prettier-ignore
    [bank, wasser, stein, gleis, rad, mast, saeule, beet, rose, blatt, gehweg] = ['#a78a5c', '#69b7d6', '#d6c59d', '#8b8778', '#b78f6b', '#5d5a50', '#3c7a63', '#8a7350', '#c8354e', '#4f7f3f', '#ddcfac'].map(farbe),
    E = FELD / 2;
  const strasse = (quer, a, von, bis, breit, tor) => {
    const q = (u, v, l, b, h0, h1, t) =>
      f.quader(quer ? { x: u, y: a + v, l, t: b } : { x: a + v, y: u, l: b, t: l }, h0, h1, t);
    const [m, l] = [(von + bis) / 2, bis - von];
    if (tor) {
      for (const s of [-1, 1]) {
        q(m, s * 5 - 1.5, l, 0.35, 0, 0.12, gleis);
        q(m, s * 5 + 1.5, l, 0.35, 0, 0.12, gleis);
        q(m, s * 34, l, 6, 0, 0.1, rad);
        q(m, s * (STRASSE.tor / 2 - 5), l, 10, 0, 0.3, gehweg);
      }
      for (let u = von + 30; u < bis; u += 90)
        for (const s of [-1, 1]) {
          const [x, y] = quer ? [u, a + s * 29.5] : [a + s * 29.5, u];
          f.walze([x, y, 0], [x, y, 13], 0.35, 0.22, mast, 6);
          lampen.push([x, y, 13.4]);
        }
    }
    if (breit)
      for (let u = von + 60; u < bis; u += 120) {
        const [x, y] = quer ? [u, a + breit / 2 - 1] : [a + breit / 2 - 1, u];
        f.walze([x, y, 0], [x, y, 10], 0.3, 0.2, mast, 6);
        lampen.push([x, y, 10.3]);
      }
  };
  for (const [achse, quer] of [
    ['x', true],
    ['y', false],
  ]) {
    const tor = plan.tor.includes(achse);
    strasse(quer, 0, -E, E, tor ? 0 : STRASSE.achse, tor);
  }
  // Der Platz in der Mitte: Bänke im Halbrund und Brunnen
  for (let i = 0; i < 32; i++) {
    const w = ((i + 0.5) / 32) * 2 * PI;
    if (min(abs(cos(w)), abs(sin(w))) * 168 < 60) continue;
    f.quader({ x: 168 * cos(w), y: 168 * sin(w), l: 9, t: 2, w: w + PI / 2 }, 0, 1.1, bank);
    f.walze([184 * cos(w), 184 * sin(w), 0], [184 * cos(w), 184 * sin(w), 12], 0.3, 0.2, mast, 6);
    lampen.push([184 * cos(w), 184 * sin(w), 12.4]);
  }
  for (let i = 0; i < 4; i++) {
    const w = PI / 4 + (i * PI) / 2,
      [x, y] = [105 * cos(w), 105 * sin(w)];
    if (mitte) {
      // Der einzige Garten der Stadt: der Rosengarten »aus den Tagen der ersten Propheten« (Bawa Kamma 82b). Lage Annahme.
      for (let a = -2; a <= 2; a++)
        for (let b = -2; b <= 2; b++) {
          f.quader({ x: x + a * 11, y: y + b * 11, l: 8, t: 8 }, 0, 0.8, beet);
          for (let k = 0; k < 9; k++) {
            const [u, v] = [x + a * 11 + ((k % 3) - 1) * 2.4, y + b * 11 + (floor(k / 3) - 1) * 2.4];
            f.kugel([u, v, 1.7], 1, blatt, 4);
            f.kugel([u + 0.3, v, 2.7], 0.45, rose, 4);
          }
        }
    } else {
      f.walze([x, y, 0], [x, y, 1.4], 14, 14, stein, 20, false);
      f.walze([x, y, 0], [x, y, 1], 13, 13, wasser, 20);
      f.walze([x, y, 0], [x, y, 5], 1.6, 1, stein, 10);
      f.walze([x, y, 5], [x, y, 5.6], 4, 4.4, stein, 14);
    }
  }
  for (const b of plan.bloecke) {
    if (b.zone !== 'platz') continue;
    const m = b.p.reduce((q, p) => [q[0] + p[0] / b.p.length, q[1] + p[1] / b.p.length], [0, 0]);
    for (let i = 0; i < 12; i++) {
      const w = (i / 12) * 2 * PI;
      f.quader({ x: m[0] + 54 * cos(w), y: m[1] + 54 * sin(w), l: 9, t: 2, w: w + PI / 2 }, 0.4, 1.5, bank);
    }
    f.walze([...m, 0], [...m, 1.8], 3, 3, stein, 12);
    f.walze([...m, 0], [...m, 1.5], 2.6, 2.6, wasser, 12);
  }
  // Ladesäulen am Rand des Viertels, wo die Wagen halten
  for (let u = -E + 120; u < E - 60; u += 60)
    if (abs(u) > 90) {
      f.quader({ x: u, y: E - 20.5, l: 0.9, t: 0.9 }, 0, 3, saeule);
      f.quader({ x: E - 20.5, y: u, l: 0.9, t: 0.9 }, 0, 3, saeule);
    }
  const licht = new Form(),
    gelb = [1, 1, 1];
  for (const [x, y, h] of lampen) licht.kugel([x, y, h], 0.65, gelb, 6);
  return [f.fertig(), licht.fertig()];
}

// ---------- Fahrzeuge und Menschen ----------
function fahrzeugform(art) {
  const f = new Form(),
    { l, b, h } = FAHRZEUG[art],
    // prettier-ignore
    [weiss, glas, gold, blau, gruen, dunkel, haut, tuch] = ['#f4f2ea', '#27394a', '#c9a24a', '#2f6fa8', '#3c8c6a', '#2b2b2b', '#c99a74', '#3d4f7a'].map(farbe),
    kiste = (x, y, l, t, h0, h1, c, d) => f.quader({ x, y, l, t }, h0, h1, c, { dach: d ?? c }),
    rad = (x, y, r, dick = 0.5) => f.walze([x, y - dick, r], [x, y + dick, r], r, r, dunkel, 10);
  if (art === 'bahn')
    for (const m of [-1, 0, 1]) {
      const x = m * 25.2;
      kiste(x, 0, 24, b, 0.9, 3, weiss);
      kiste(x, 0, 24, b, 3, 6, glas);
      kiste(x, 0, 24, b, 6, h, weiss, PV);
      kiste(x, 0, 24.1, b + 0.06, 1.9, 2.3, gold);
      kiste(x, 0, 18, b - 1, 0.2, 0.9, dunkel);
    }
  else if (art === 'bus') {
    kiste(0, 0, l, b, 0.9, 2.8, blau);
    kiste(0, 0, l, b, 2.8, 5.4, glas);
    kiste(0, 0, l, b, 5.4, h, weiss, PV);
    for (const x of [-8, 8]) for (const y of [-2.3, 2.3]) rad(x, y, 1.05);
  } else if (art === 'wagen') {
    kiste(0, 0, l, b, 0.7, 2, weiss);
    kiste(-0.4, 0, 5.4, b - 0.5, 2, h - 0.15, glas);
    kiste(-0.4, 0, 5, b - 0.7, h - 0.15, h, weiss, PV);
    for (const x of [-2.7, 2.7]) for (const y of [-1.6, 1.6]) rad(x, y, 0.72, 0.35);
  } else if (art === 'liefer') {
    kiste(-1.4, 0, 8.6, b, 0.9, h, gruen, PV);
    kiste(4.4, 0, 3, b - 0.2, 0.9, 2.4, weiss);
    kiste(4.1, 0, 2.2, b - 0.4, 2.4, 4.2, glas);
    for (const x of [-3.6, 3.8]) for (const y of [-1.8, 1.8]) rad(x, y, 0.85, 0.4);
  } else {
    for (const x of [-1.15, 1.15]) f.walze([x, -0.06, 0.72], [x, 0.06, 0.72], 0.72, 0.72, dunkel, 12);
    kiste(0, 0, 1.7, 0.16, 0.95, 1.2, gruen);
    kiste(0.95, 0, 0.14, 1, 1.9, 2.02, dunkel);
    f.walze([-0.35, 0, 1.5], [0.05, 0, 2.75], 0.42, 0.34, tuch, 8);
    f.walze([0, 0.3, 2.5], [0.9, 0.36, 2.05], 0.11, 0.09, tuch, 5);
    f.walze([0, -0.3, 2.5], [0.9, -0.36, 2.05], 0.11, 0.09, tuch, 5);
    for (const s of [-1, 1]) f.walze([-0.3, s * 0.22, 1.6], [0.15, s * 0.24, 0.5], 0.2, 0.13, tuch, 6);
    f.kugel([0.08, 0, 3.15], 0.34, haut, 8);
    f.kugel([0.03, 0, 3.27], 0.35, weiss, 8);
  }
  return f.fertig();
}
function menschform() {
  const [kleid, kopf] = [new Form(), new Form()],
    [w, haut, tuch] = [[1, 1, 1], farbe('#c99a74'), farbe('#f2ecdc')];
  kleid.walze([0, 0, 0.05], [0, 0, 1.7], 0.62, 0.46, w, 9);
  kleid.walze([0, 0, 1.7], [0, 0, 2.75], 0.47, 0.5, w, 9);
  kleid.walze([0, 0, 2.75], [0, 0, 2.95], 0.5, 0.18, w, 9);
  for (const s of [-1, 1]) kleid.walze([0, s * 0.52, 2.75], [0.12, s * 0.66, 1.5], 0.17, 0.13, w, 6);
  kopf.kugel([0.03, 0, 3.2], 0.33, haut, 8);
  kopf.kugel([-0.04, 0, 3.3], 0.33, tuch, 8);
  return [kleid.fertig(), kopf.fertig()];
}
const KLEIDER = ['#e9e2cf', '#8b6f4e', '#3f5a7d', '#f3efe4', '#6d7f5b', '#a4563f', '#cbb58a', '#54627a', '#d8d2c4'].map((c) => new THREE.Color(c)); // prettier-ignore

// ---------- Karte des Landes ----------
// ---------- Die Szene ----------
export function erzeugeSzene(canvas, { klein = false, ruhig = false } = {}) {
  const maler = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' });
  maler.shadowMap.enabled = true;
  maler.shadowMap.type = THREE.PCFShadowMap;
  maler.shadowMap.autoUpdate = false;
  maler.toneMapping = THREE.ACESFilmicToneMapping;
  const kamera = new THREE.PerspectiveCamera(50, 1, 1, FERN),
    stadt = new THREE.Scene(),
    land = new THREE.Scene(),
    ortwelt = new THREE.Scene(), // eine Stadt der Blaupause; Himmel, Sonne und Leute ziehen mit um
    wegwerfen = [];
  const merke = (x) => (wegwerfen.push(x), x),
    stoff = (o) => merke(new THREE.MeshLambertMaterial({ vertexColors: true, ...o }));

  // Himmel, Sonne
  const himmelform = merke(new THREE.SphereGeometry(1, 24, 16)),
    himmelfarben = new THREE.Float32BufferAttribute(new Float32Array(himmelform.attributes.position.count * 3), 3);
  himmelform.setAttribute('color', himmelfarben);
  const himmel = new THREE.Mesh(himmelform, merke(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false }))); // prettier-ignore
  himmel.frustumCulled = false;
  himmel.renderOrder = -10;
  const sonne = new THREE.DirectionalLight('#fff1d6', 2.6),
    umlicht = new THREE.HemisphereLight('#cfe2f5', '#b59f74', 1.5);
  sonne.castShadow = true;
  sonne.shadow.mapSize.set(klein ? 1024 : 2048, klein ? 1024 : 2048);
  sonne.shadow.bias = -0.0006;
  sonne.shadow.normalBias = 0.6;
  stadt.add(himmel, sonne, sonne.target, umlicht);
  stadt.fog = ortwelt.fog = new THREE.Fog('#d9e4ea', 20000, 190000);

  // Boden, Strom, Mauer, Berg
  const glatt = stoff({ polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 4 }),
    grundnetz = new THREE.Mesh(merke(landschaft()), glatt);
  function ladeTextur(name, blatt = false) {
    const t = merke(
      new THREE.TextureLoader().load('./textures/' + name + '.webp', () => {
        offen = lichtneu = true;
      }),
    );
    if (blatt) t.colorSpace = THREE.SRGBColorSpace;
    else t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = blatt && !klein ? 4 : 1;
    return t;
  }
  const ernte = flurkarte(glatt, merke, ladeTextur);
  grundnetz.receiveShadow = true;
  stadt.add(grundnetz);
  const wasser = strom();
  stadt.add(new THREE.Mesh(merke(wasser.wasser), stoff({ side: THREE.DoubleSide })));
  const baumform = new Form();
  baumform.walze([0, 0, 0], [0, 0, 0.4], 0.06, 0.05, farbe('#6d5136'), 5);
  baumform.kugel([0, 0, 0.72], 0.32, farbe('#5f8d46'), 7);
  baumform.kugel([0.16, 0.1, 0.52], 0.24, farbe('#54803e'), 6);
  // Ölbäume: gedrungen, mehrteilig, silbrig grün
  const oelform = new Form();
  oelform.walze([0, 0, 0], [0.05, 0, 0.42], 0.09, 0.06, farbe('#7a6a52'), 6);
  for (const [x, y, h, g, t] of [[0, 0, 0.72, 0.3, '#8a9a68'], [0.24, 0.1, 0.6, 0.24, '#7c8d5c'], [-0.2, 0.2, 0.62, 0.23, '#82935f'], [-0.08, -0.24, 0.6, 0.25, '#76875a']]) oelform.kugel([x, y, h], g, farbe(t), 8); // prettier-ignore
  const M = new THREE.Matrix4(),
    pflanze = (form, orte) => {
      const st = stoff();
      // Diese einfachen Kugelbäume sind nur für die Ferne; um den Betrachter stehen genaue (zeigeFelder)
      st.onBeforeCompile = (p) => {
        p.vertexShader = p.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          if (distance((modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz, cameraPosition) < ${BAUMNAH}.0) transformed *= 0.0;`,
        );
      };
      const n = new THREE.InstancedMesh(merke(form.fertig()), st, orte.length);
      orte.forEach(([x, y, g], i) => n.setMatrixAt(i, M.makeRotationY(i * 2.4).scale(P0.set(g, g, g)).setPosition(x, boden(x, y) - 0.5, y))); // prettier-ignore
      n.computeBoundingSphere();
      n.castShadow = true;
      stadt.add(n);
      return n;
    },
    P0 = new THREE.Vector3(),
    oelbaeume = pflanze(oelform, wasser.oelbaeume);
  pflanze(baumform, wasser.baeume);
  // Der Strom nach Osten, an dem man zu Fuß entlanggeht: Bett, Wasser und beidseits Bäume (47:3–7)
  const wellen = ladeTextur('wasser_normal'),
    flussnass = merke(wasserstoff(wellen)),
    seenass = merke(wasserstoff(wellen, { lauf: 0.15, seicht: '#7fbfb6', tief: '#1b6384' })), // das Salzmeer vor den Städten
    ufergrund = stoff();
  ufergrund.onBeforeCompile = uferkorn(ladeTextur('boden_farbe'));
  {
    // Öffnung in der Stützmauer, aus der es hervorkommt
    const f = new Form(),
      [x, y] = [HAUS.x + HEILIG / 2 + HEBE.MAUER.dick, HEBE.strommitte(0, 1)[1]],
      h = HEBE.stromhoehe(6, 1),
      [stein, dunkel] = ['#e8d9b4', '#2b2a24'].map(farbe);
    f.quader({ x: x + 1.2, y, l: 1.4, t: 3.6 }, h - 1.5, h + 2.6, dunkel);
    for (const s of [-1, 1]) f.quader({ x: x + 1.4, y: y + s * 2.4, l: 2.8, t: 1.2 }, h - 1.5, h + 2.6, stein);
    f.quader({ x: x + 1.4, y, l: 2.8, t: 6 }, h + 2.6, h + 3.8, stein);
    stadt.add(new THREE.Mesh(merke(f.fertig()), stoff()));
  }
  const rohrstoff = stoff({ side: THREE.DoubleSide }),
    pfadstoff = stoff({ polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    bandteil = (seite, i, grob) => {
      const M0 = { ...strommasse(seite), stellen: bandstellen(seite, i, grob) },
        g = new THREE.Group(),
        bett = new THREE.Mesh(merke(bettform({ ...M0, ton: uferton, grob, strand })), ufergrund),
        flaeche = new THREE.Mesh(merke(wasserform({ ...M0, unten: -Infinity, ...(seite < 0 && { bis: HEBE.WESTMUENDUNG + 900, saum: 700 }) })), flussnass); // prettier-ignore
      bett.receiveShadow = true;
      flaeche.renderOrder = 2;
      g.add(bett, flaeche);
      if (!grob) {
        const rohr = schilforte({ von: max(90, i * BANDSTUECK), bis: min(HEBE.LAUFLAENGE[seite] - 1900, (i + 1) * BANDSTUECK), schritt: 7 + 5 * !!i, ...M0 }); // prettier-ignore
        if (rohr.length) g.add(schilf(rohr, rohrstoff, merke));
        // Auf beiden Ufern ein Weg
        const [a, b] = [max(46, i * BANDSTUECK), min(WEGE.UFERENDE[seite], (i + 1) * BANDSTUECK)],
          p = (q) => Array.from({ length: Math.ceil((b - a) / 40) + 1 }, (_, k) => WEGE.amUferweg(min(b, a + k * 40), q, seite)); // prettier-ignore
        if (b > a) g.add(new THREE.Mesh(merke(BAU.pfadform([-1, 1].map((q) => ({ w: 7, p: p(q) })))), pfadstoff));
      }
      stadt.add(g);
      return g;
    },
    bandteile = [1, -1].flatMap((seite) =>
      Array.from({ length: Math.ceil(HEBE.LAUFLAENGE[seite] / BANDSTUECK) }, (_, i) => ({
        seite,
        i,
        x: seite * (HEILIG / 2 + (i + 0.5) * BANDSTUECK),
        grob: bandteil(seite, i, true),
        fein: null,
      })),
    );
  /** Um den Betrachter das feine Band; je Bild entsteht höchstens ein neues Stück */
  function zeigeStrom(x, y, hoch) {
    let neu = false;
    for (const q of bandteile) {
      const nah = hoch < 3600 && hypot(max(0, abs(x - q.x) - BANDSTUECK / 2), y - HEBE.strommitte(abs(q.x), q.seite)[1]) < 3600; // prettier-ignore
      if (nah && !q.fein && !neu) {
        q.fein = bandteil(q.seite, q.i, false);
        neu = offen = lichtneu = true;
      }
      if (q.fein) q.fein.visible = nah;
      q.grob.visible = !(nah && q.fein);
    }
  }
  // Das Mittelmeer
  const meernass = merke(wasserstoff(wellen, { lauf: 0.12, seicht: '#8fd0c4', tief: '#1a5f86' })),
    meer = new THREE.Mesh(merke(kuestenform({ x0: -140400, x1: -106200, y0: -144000, y1: -84000, schritt: 300, h: HEBE.MEER, boden, R: 600000 })), meernass); // prettier-ignore
  meer.renderOrder = 1;
  stadt.add(meer);
  const uferfern = pflanze(
    baumform,
    HEBE.UFERBAEUME.map((q) => [q.x, q.y, 17 * q.g]),
  ); // aus der Höhe
  let wuchs = 1; // 0 … 1: »Als ich zurückkam, siehe, am Ufer des Stroms sehr viele Bäume« (47:7)

  // Die Hebe: Berg mit Mauer, Haus, Schiloach, Übergang und Stätte; Straßen, Hallen, Felder
  const hausstein = stoff(),
    netz = (form, st = hausstein, { schatten = true } = {}) => {
      const n = new THREE.Mesh(merke(form), st);
      n.castShadow = schatten;
      n.receiveShadow = true;
      stadt.add(n);
      return n;
    };
  netz(BAU.bergfeld(), stoff(), { schatten: false });
  const strassennetz = BAU.strassen();
  netz(strassennetz, stoff(), { schatten: false });
  // Bleibt die Fahrbahn unter einem Pixel, zeichnet eine dünne Linie ihren tatsächlichen Verlauf nach.
  const wegeFern = new THREE.LineSegments(
    merke(
      new THREE.BufferGeometry().setAttribute(
        'position',
        new THREE.Float32BufferAttribute(strassennetz.userData.mitten, 3),
      ),
    ),
    merke(new THREE.LineBasicMaterial({ color: '#664e36', transparent: true, opacity: 0.6, depthWrite: false })),
  );
  stadt.add(wegeFern);
  netz(BAU.bruecken(), stoff());
  netz(BAU.pfadform(WEGE.PFADE.filter((q) => q.w && !q.id.startsWith('ufer1') && !q.id.startsWith('ufer-1'))), pfadstoff, { schatten: false }); // prettier-ignore
  const hausfern = netz(HAUSBAU.fern());
  const gemauert = (g) => g.setAttribute('fuge', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(1), 1)); // prettier-ignore
  // Haus und Höfe nach Jecheskel 40–43, in der gewählten Lesart und mit den Toren, die heute offen stehen
  let hoefe = null;
  function zeigeHoefe() {
    const art = HAUSMASSE.welcheLesart(),
      neu = [art, stand.offen, HAUSMASSE.torVonHand(), ...HAUSMASSE.TORE.map((t) => +HAUSMASSE.torZu(t.id))].join(); // prettier-ignore
    if (hoefe?.stand === neu) return;
    const { stein, glatt } = HAUSBAU.haus(art, { offen: stand.offen }),
      formen = [gemauert(stein), glatt];
    // Beim Umbau behalten beide Netze ihren Platz und bekommen nur eine neue Form
    hoefe?.netze.forEach((n, i) => (n.geometry.dispose(), (n.geometry = merke(formen[i]))));
    hoefe = { stand: neu, netze: hoefe?.netze ?? formen.map((f) => netz(f)) };
    lichtneu = true;
  }
  const kijorort = HAUSMASSE.nachWelt(...HAUSMASSE.KIJOR),
    kijor = baueKijor([kijorort[0], HEBE.stand(...kijorort), kijorort[1]]);
  stadt.add(kijor.gruppe);
  wegwerfen.push({ dispose: () => kijor.entferne() });
  /** Am Kijor fließt Wasser; wer sich eben heiligt, bekommt es aus den beiden südlichen Hähnen über Hände und Füße */
  function giesse(x, y) {
    const nah = hypot(x - kijorort[0], y - kijorort[1]) < 160;
    kijor.gruppe.visible = nah;
    if (!nah) return;
    const d = dienst?.an ? dienst.dienst : null,
      waescht = d?.schritt?.id === 'kijor' && d.z.phase === 'tut',
      ausser = d?.trocken ? ALLE_HAEHNE : waescht ? SUEDHAEHNE : [];
    kijor.zeige(ruhig ? 40 : zeit, stand.zuFuss && hypot(geher.x - kijorort[0], geher.y - kijorort[1]) < 7, ausser); // prettier-ignore
  }
  let gross = null; // was nur aus der Nähe gebraucht wird, entsteht beim ersten Mal
  function zeigeBerg(x, y) {
    const nah = hypot(x - HAUS.x, y - HAUS.y) < 15000;
    if (nah) zeigeHoefe();
    if (hoefe) for (const n of hoefe.netze) n.visible = nah;
    if (nah && !gross) gross = [BAU.schiloach(), gemauert(BAU.bergmauer()), gemauert(BAU.uebergang()), BAU.staette()].map((f) => netz(f)); // prettier-ignore
    if (gross) for (const g of gross) g.visible = nah;
    oelbaeume.visible = nah;
    hausfern.visible = !nah || !gross;
  }
  const vielfach = (form, orte, st = stoff()) => {
    const n = new THREE.InstancedMesh(merke(form), st, orte.length);
    orte.forEach(({ x, y }, i) => n.setMatrixAt(i, M.makeTranslation(x, boden(x, y), y)));
    n.castShadow = n.receiveShadow = true;
    n.computeBoundingSphere();
    stadt.add(n);
    return n;
  };
  vielfach(BAU.halle(), HEBE.HALLEN);
  // Gleiche Nutzungsdaten in Draufsicht und Nahansicht. Pflanzen nur im Umkreis des Betrachters.
  const bestand = new Map(),
    landplaetze = HEBE.STANDORTE;
  const blattstoff = new Map();
  function laub(art) {
    const name = art === 4 || art === 8 ? 'laub_olive' : 'laub_rund';
    if (!blattstoff.has(name)) {
      const m = stoff({ side: THREE.DoubleSide, alphaTest: 0.32, map: ladeTextur(name, true) });
      blattstoff.set(name, m);
    }
    return blattstoff.get(name);
  }
  const pflanzformen = new Map();
  const formVon = (art, stufe) => {
    const k = art * 3 + stufe;
    if (!pflanzformen.has(k)) pflanzformen.set(k, pflanzform(art, stufe).map(merke));
    return pflanzformen.get(k);
  };
  const holz = stoff({ side: THREE.DoubleSide });
  // Mauerverband, Travertin, Glas und Schattenfugen im lokalen Maßstab der Höfe.
  const hofstoff = stoff({ side: THREE.DoubleSide }),
    steinbild = ladeTextur('quader_farbe');
  hofstoff.onBeforeCompile = (p) => {
    p.uniforms.steinbild = { value: steinbild };
    p.vertexShader = p.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vBau, vRichtung;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvBau=position;vRichtung=normal;');
    p.fragmentShader = p.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vBau, vRichtung;uniform sampler2D steinbild;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
    {
     bool oben=abs(vRichtung.y)>.75;
     vec2 uv=oben?vBau.xz:vec2(abs(vRichtung.x)>.7?vBau.z:vBau.x,vBau.y);
     vec3 c=diffuseColor.rgb;
     vec3 fleck=texture2D(steinbild,uv/11.).rgb;
     if(c.r>c.g && c.g>c.b && c.g>.13){
       vec2 q=uv/(oben?vec2(2.4,1.8):vec2(3.2,1.28));
       q.x+=mod(floor(q.y),2.)*.5;
       vec2 w=fwidth(q)+.014;
       vec2 stein=smoothstep(.5-w,.5+vec2(.01),abs(fract(q)-.5));
       float k=1.-smoothstep(.2,.82,max(w.x,w.y));
       c*=mix(vec3(1.),.61+.84*fleck,.76)*(1.-.33*max(stein.x,stein.y)*k);
     }else if(c.b>c.r && c.r<.15){
       float licht=clamp(vBau.y*.039,.0,1.);
       c=mix(c,vec3(.37,.54,.67),.39*licht)*(.78+.36*fleck.r);
     }
     if(!oben)c*=.70+.30*smoothstep(.05,3.,vBau.y);
     diffuseColor.rgb=c;
    }`,
      );
  };
  const modelle = new Map();
  const gueter = landplaetze.map(([art, [x, y]]) => {
    const vorlage = modelle.get(art);
    const mesh = vorlage ? vorlage.clone() : netz(BAU.landgut(art), hofstoff);
    if (vorlage) stadt.add(mesh);
    else modelle.set(art, mesh);
    mesh.position.set(x, boden(x, y), y);
    return mesh;
  });
  let letzteFlur = '';
  function zeigeFelder(x, y, h) {
    const hoch = h > 2250,
      schritt = h > 360 ? 110 : 32;
    const A = Math.round(x / schritt) * schritt,
      B = Math.round(y / schritt) * schritt;
    uferfern.visible = hoch && wuchs === 1;
    const schluessel = h > 14000 ? 'fern' : wuchs + '|' + A + '|' + B + '|' + (h > 360) + '|' + (h > 580) + '|' + hoch;
    if (letzteFlur === schluessel) return;
    letzteFlur = schluessel;
    lichtneu = true;
    for (const g of gueter) g.visible = h <= 14000 && hypot(g.position.x - A, g.position.z - B) < 19000;
    for (const s of bestand.values()) for (const m of s) m.visible = false;
    if (hoch || max(abs(A), abs(B)) < RAND - 2000) return;
    const gruppen = new Map(),
      nah = klein ? 64 : 99,
      mittel = klein ? 172 : 245;
    const pflanze = (art, u, v, g, i, zwingen = false) => {
      const r = hypot(u - A, v - B);
      if (!zwingen) {
        if (HEBE.amWeg(u, v, art <= 3 ? 2 : 7) || HEBE.imOmerfeld(u, v)) return;
        if (
          landplaetze.some(
            ([id, [p, q]]) =>
              abs(u - p) < (id === 'regierung' ? 122 : art === 8 ? 62 : 87) &&
              abs(v - q) < (id === 'regierung' ? 106 : 77),
          )
        )
          return;
        if (art === 8 && abs(u) < 750 && abs(v - HAUS.y) < 5000) return;
      }
      const stufe = r < nah && h < 360 ? 2 : r < mittel && h < 580 ? 1 : 0;
      const key = art * 3 + stufe;
      if (!gruppen.has(key)) gruppen.set(key, []);
      gruppen.get(key).push([u, v, g, i]);
    };
    // Vorplätze mit freien Sicht- und Eingangslinien
    for (const [id, [a, b]] of landplaetze) {
      if (hypot(a - A, b - B) > 1800) continue;
      if (id === 'hain') {
        for (let s of [-1, 1])
          for (let i = 0; i < 23; i++) {
            const u = s * (13 + 74 * hash(i, s)),
              v = hash(s, i) * 150 - 75;
            pflanze(i % 4 ? 8 : 9, a + u, b + v, 0.7 + 0.81 * hash(i + 1, s), i, true);
          }
      } else if (id === 'regierung') {
        for (let s of [-1, 1]) for (let i = 0; i < 7; i++) pflanze(4, a + s * 121, b + 21 * i - 68, 1.35, i * 5, true);
        for (let s of [-1, 1]) for (let i = 0; i < 4; i++) pflanze(4, a + s * 51, b + 15 * i + 21, 1, i * 3, true);
      } else if (id === 'residenz') {
        for (let s of [-1, 1])
          for (let i = 0; i < 9; i++) pflanze(i % 2 ? 6 : 5, a + s * 79, b + 16 * i - 64, 1, i, true);
        for (let s of [-1, 1]) for (let i = 0; i < 5; i++) pflanze(4, a + s * 14, b + 15 * i + 54, 1.1, i, true);
        pflanze(4, a - 17, b - 4, 1.35, 12, true);
      } else if (id !== 'hain') {
        for (let s of [-1, 1])
          for (let i = 0; i < 7; i++)
            pflanze(id === 'dattelhain' ? 7 : i % 2 ? 6 : 4, a + s * 71, b + 17 * i - 54, 1, i, true);
      }
    }
    if (wuchs && hypot(A - HAUS.x - 3000, B - HAUS.y) < 9000)
      for (const q of HEBE.UFERBAEUME) pflanze(q.art, q.x, q.y, q.g * wuchs, q.dreh, true);
    const lang = abs(A) - HEILIG / 2,
      lauf = A > 0 ? 1 : -1;
    if (lang > -BAUMNAH && abs(B - HEBE.strommitte(max(0, lang), lauf)[1]) < BAUMNAH + 500)
      for (let i = max(0, floor((lang - BAUMNAH) / HEBE.UFERSTUECK)); i <= (lang + BAUMNAH) / HEBE.UFERSTUECK; i++)
        for (const q of HEBE.uferstueck(lauf, i))
          if (hypot(q.x - A, q.y - B) < BAUMNAH) pflanze(q.art, q.x, q.y, q.g, q.dreh, true);
    if (hypot(A - HAUS.x, B - HAUS.y) < 7000)
      for (const [u, v, g] of wasser.oelbaeume)
        if (hypot(u - A, v - B) < BAUMNAH) pflanze(4, u, v, g / 13, g * 7, true);
    const aussen = klein ? 680 : 1030;
    for (let i = floor((A - aussen) / 22); i <= (A + aussen) / 22; i++)
      for (let j = floor((B - aussen) / 22); j <= (B + aussen) / 22; j++) {
        const u = (i + 0.5) * 22,
          v = (j + 0.5) * 22,
          d = hypot(u - A, v - B),
          art = ernte(u, v);
        if (d > aussen || art < 4 || art > 10 || (art === 7 && d > aussen * 0.73)) continue;
        const z = hash(i, j),
          wild = art >= 8;
        if (wild && z < (art === 8 ? 0.57 : 0.84)) continue;
        const dx = (hash(j, i) - 0.5) * (wild ? 21 : 2),
          dy = (hash(i, j + 5) - 0.5) * (wild ? 21 : 2);
        if (ernte(u + dx, v + dy) !== art) continue;
        pflanze(art, u + dx, v + dy, 0.8 + 0.45 * hash(i + 1, j + 1), z * 31);
      }
    if (h < 580) {
      for (let i = floor((A - 260) / 8); i < (A + 260) / 8; i++)
        for (let j = floor((B - 260) / 6); j < (B + 260) / 6; j++) {
          if (ernte(i * 8, j * 6) === 3) pflanze(3, i * 8, j * 6, 0.99, 0);
        }
      // Ähren entlang der beiden Feldränder an der Kornmühle
      for (const [art, [kx, ky]] of landplaetze)
        if (art === 'kornmuehle' && h < 200 && hypot(x - kx, y - ky) < 250)
          for (const s of [-1, 1])
            for (let i = 0; i < 6; i++)
              for (let j = -38; j <= 38; j++) {
                const u = kx + s * (89 + 1.6 * i),
                  v = ky + 1.6 * j;
                if (hypot(u - x, v - y) > 34) pflanze(s < 0 ? 1 : 2, u, v, 0.88 + 0.2 * hash(i, j), hash(j, i));
              }
      if (h < 160)
        for (let i = floor(A / 1.6) - 32; i <= floor(A / 1.6) + 32; i++)
          for (let j = floor(B / 1.6) - 32; j <= floor(B / 1.6) + 32; j++) {
            const u = i * 1.6,
              v = j * 1.6,
              a = ernte(u, v);
            if ((a === 1 || a === 2) && hypot(u - x, v - y) < (klein ? 18 : 32))
              pflanze(a, u, v, 0.84 + 0.22 * hash(i, j), hash(j, i));
          }
    }
    for (const [k, liste] of gruppen) {
      const art = floor(k / 3),
        stufe = k % 3;
      let netze = bestand.get(k);
      if (!netze || netze[0].instanceMatrix.count < liste.length) {
        const formen = formVon(art, stufe);
        if (netze)
          for (const m of netze) {
            m.removeFromParent();
            m.dispose();
          }
        netze = formen.map((g, i) => {
          const m = new THREE.InstancedMesh(g, i ? laub(art) : holz, Math.max(32, Math.ceil(liste.length * 1.4)));
          m.castShadow = stufe > 0;
          m.receiveShadow = true;
          m.frustumCulled = false;
          stadt.add(m);
          return m;
        });
        bestand.set(k, netze);
      }
      const c = new THREE.Color();
      liste.forEach(([u, v, g, i], j) => {
        M.makeRotationY(i * 2.4)
          .scale(P0.set(art === 3 ? 1 : g, g, art === 3 ? 1 : g))
          .setPosition(u, boden(u, v), v);
        for (const m of netze) {
          m.setMatrixAt(j, M);
          m.setColorAt(j, c.setScalar(0.81 + 0.33 * hash(i, i + 1)));
        }
      });
      for (const m of netze) {
        m.visible = true;
        m.count = liste.length;
        m.instanceMatrix.needsUpdate = true;
        m.instanceColor.needsUpdate = true;
      }
    }
  }
  const mauernetz = new THREE.Mesh(merke(mauer()), stoff());
  mauernetz.castShadow = mauernetz.receiveShadow = true;
  stadt.add(mauernetz);
  const torwege = new Form();
  for (const t of TORE) {
    const quer = t.seite === 'ost' || t.seite === 'west',
      s = t.seite === 'nord' || t.seite === 'west' ? -1 : 1,
      m = s * (HALB + 1500);
    if (quer) {
      // Vom Tor auf die Böschung: das gleiche Höhenraster wie der Boden.
      const reihe = HEBE.X.filter((x) => x * s >= HALB && x * s <= HALB + 3000);
      const p = (x, z) => [x, t.y + (z * STRASSE.tor) / 2, boden(x, t.y) + 0.3];
      for (let j = 1; j < reihe.length; j++) {
        const a = reihe[j - 1],
          b = reihe[j];
        torwege.viereck(p(a, 1), p(b, 1), p(b, -1), p(a, -1), farbe('#cbb994'));
      }
      continue;
    }
    torwege.quader( { x: t.x, y: m, l: STRASSE.tor, t: 3000 }, 0, 0.3, farbe('#cbb994')); // prettier-ignore
  }
  stadt.add(new THREE.Mesh(merke(torwege.fertig()), stoff()));

  // Viertel: von fern alle auf einmal, von nah nur wenige und dafür genau
  const steinfern = stoff(),
    fern = {},
    bauteile = {},
    wandbild = wandstoff('wand'),
    erdbild = wandstoff('erd');
  [wandbild, erdbild].forEach((b) => (merke(b.bild), merke(b.licht)));
  const wandstoffe = [wandbild, erdbild].map((b) => stoff({ map: b.bild, emissiveMap: b.licht, emissive: '#ffffff', emissiveIntensity: 0 })), // prettier-ignore
    // Für die Terrassen und das Halbrund von beiden Seiten zu sehen
    waende = [...wandstoffe, ...[wandbild, erdbild].map((b) => stoff({ map: b.bild, emissiveMap: b.licht, emissive: '#ffffff', emissiveIntensity: 0, side: THREE.DoubleSide }))], // prettier-ignore
    bodenstoff = stoff({ polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }),
    obenstoff = stoff(),
    lampenstoff = merke(new THREE.MeshBasicMaterial({ color: '#fff3d0', toneMapped: false }));
  const lage = (v) => new THREE.Matrix4().makeRotationY((-v.dreh * PI) / 2).setPosition(v.x, v.h, v.y);
  const plaetze = [],
    sicht = new THREE.Frustum(),
    kasten = new THREE.Box3();
  for (const art of ['', 'y', 'xy', 'levi']) {
    const v = ALLE.filter((q) => q.art === art),
      netze = [viertelFern, viertelWeit].map((form) => new THREE.InstancedMesh(merke(form(bauart(art))), steinfern, v.length)); // prettier-ignore
    for (const q of v) plaetze[q.i] = { v: q, art, lage: lage(q) };
    for (const n of netze) n.frustumCulled = false;
    fern[art] = netze;
    stadt.add(...netze);
  }
  // Nur Viertel, die im Bild liegen und nicht schon genau dastehen, werden von fern gezeichnet.
  function zeigeFerne() {
    sicht.setFromProjectionMatrix(M.multiplyMatrices(kamera.projectionMatrix, kamera.matrixWorldInverse));
    const n = { '': 0, y: 0, xy: 0, levi: 0 },
      weit = kamera.position.y > 30000 ? 1 : 0;
    for (const { v, art, lage: l } of plaetze) {
      kasten.min.set(v.x - FELD / 2, v.h, v.y - FELD / 2);
      kasten.max.set(v.x + FELD / 2, v.h + 70, v.y + FELD / 2);
      if (!nahe.has(v.i) && sicht.intersectsBox(kasten)) fern[art][weit].setMatrixAt(n[art]++, l);
    }
    for (const art in fern) {
      fern[art][weit].count = n[art];
      fern[art][weit].instanceMatrix.needsUpdate = true;
      fern[art][1 - weit].count = 0;
    }
    syn.visible = !weit;
  }
  const syn = new THREE.InstancedMesh(merke(synagoge()), stoff(), 4 * ALLE.length);
  ALLE.flatMap((v) => bauart(v.art).synagogen.map(([a, b]) => [...ausViertel(v, a, b), v.h])).forEach(([x, y, h], i) =>
    syn.setMatrixAt(i, M.makeTranslation(x, h + 0.4, y)),
  );
  syn.castShadow = syn.receiveShadow = true;
  syn.frustumCulled = false;
  stadt.add(syn);
  {
    // Die Synagoge am Berg: der Aron im Westen, das Tor im Osten
    const s = new THREE.Mesh(merke(synagoge('ende')), stoff()),
      [x, y] = HAUSMASSE.nachWelt(HAUSMASSE.AM_BERG.x, HAUSMASSE.AM_BERG.y);
    s.position.set(x, HEBE.stand(x, y), y);
    s.rotation.y = PI / 2;
    s.castShadow = s.receiveShadow = true;
    stadt.add(s);
  }
  const nahe = new Map(); // Viertel → Gruppe
  function teile(v) {
    const mitte = v.x === 0 && v.y === 0,
      k = v.art + (mitte ? 'm' : '');
    if (!bauteile[k]) {
      const plan = bauart(v.art);
      bauteile[v.art + '-'] ??= viertelNah(plan).map(merke);
      bauteile[k] = [...bauteile[v.art + '-'], ...ausstattung(plan, mitte).map(merke)];
      if (v.art === 'levi') bauteile[k].push(merke(BAU.parkgruen(plan)));
    }
    return bauteile[k];
  }
  // Pflaster: Fugen nach dem Ort im Gelände, nur aus der Nähe zu sehen
  for (const s of [glatt, bodenstoff, obenstoff]) {
    const grundierung = s.onBeforeCompile;
    if (s === glatt) s.customProgramCacheKey = () => 'flur-und-pflaster';
    s.onBeforeCompile = (p) => {
      grundierung.call(s, p);
      p.vertexShader = p.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vOrt; varying float vObenauf;')
        .replace('#include <fog_vertex>', '#include <fog_vertex>\nvec4 ortW = modelMatrix * vec4(transformed, 1.0); vOrt = ortW.xyz; vObenauf = step(0.99, normal.y) * step(-5.0, transformed.y) * step(transformed.y, 0.5);'); // prettier-ignore
      p.fragmentShader = p.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vOrt; varying float vObenauf;')
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          {
            float weg = 1.0 - smoothstep(60.0, 420.0, distance(cameraPosition, vOrt));
            vec2 q = vOrt.xz / vec2(3.0, 2.0);
            q.x += 0.5 * mod(floor(q.y), 2.0);
            vec2 f = abs(fract(q) - 0.5), b = fwidth(q) + 0.03;
            float fuge = max(smoothstep(0.5 - b.x, 0.5, f.x), smoothstep(0.5 - b.y, 0.5, f.y));
            float korn = fract(sin(dot(floor(q), vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
            float stadtboden = ${s === glatt ? `step(max(abs(vOrt.x), abs(vOrt.z)), ${HALB}.0)` : '1.0'};
            diffuseColor.rgb *= 1.0 + weg * step(0.99, vObenauf) * stadtboden * (korn * 0.09 - fuge * 0.13);
          }`,
        );
    };
  }
  // Quader am Haus, am Schiloach und am Übergang: Lagen von zwei Ellen, versetzte Fugen
  hausstein.onBeforeCompile = (p) => {
    p.vertexShader = p.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float fuge; varying vec3 vOrt, vSeite; varying float vFuge;') // prettier-ignore
      .replace('#include <fog_vertex>', '#include <fog_vertex>\nvOrt = (modelMatrix * vec4(transformed, 1.0)).xyz; vSeite = normal; vFuge = fuge;'); // prettier-ignore
    p.fragmentShader = p.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vOrt, vSeite; varying float vFuge;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        if (vFuge > 0.5) {
          vec3 s = abs(vSeite);
          float weg = 1.0 - smoothstep(120.0, 900.0, distance(cameraPosition, vOrt));
          vec2 q = s.y > 0.7 ? vOrt.xz / vec2(4.0, 3.0) : vec2(s.x > s.z ? vOrt.z : vOrt.x, vOrt.y) / vec2(4.6, 2.0);
          q.x += 0.5 * mod(floor(q.y), 2.0);
          vec2 f = abs(fract(q) - 0.5), b = fwidth(q) + 0.02;
          float fuge = max(smoothstep(0.5 - b.x, 0.5, f.x), smoothstep(0.5 - b.y, 0.5, f.y));
          float korn = fract(sin(dot(floor(q), vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
          diffuseColor.rgb *= 1.0 + weg * (korn * 0.1 - fuge * 0.16);
        }`,
      );
  };
  const nahstoffe = [bodenstoff, ...wandstoffe, obenstoff, obenstoff, lampenstoff, steinfern];
  function zeigeNahe(x, y, weit) {
    let neu = false;
    const soll = new Set();
    if (weit)
      for (const v of ALLE)
        if (hypot(max(0, abs(v.x - x) - FELD / 2), max(0, abs(v.y - y) - FELD / 2)) < weit) soll.add(v.i);
    for (const [i, g] of nahe)
      if (!soll.has(i)) {
        stadt.remove(g);
        nahe.delete(i);
        neu = true;
      }
    let frisch = 0;
    for (const i of soll) {
      if (nahe.has(i) || frisch > 1) continue; // je Bild höchstens zwei neue, damit nichts stockt
      frisch++;
      const p = plaetze[i],
        g = new THREE.Group();
      teile(p.v).forEach((form, k) => {
        const n = new THREE.Mesh(form, nahstoffe[k]);
        n.castShadow = k > 0 && k !== 5;
        n.receiveShadow = k !== 5;
        g.add(n);
      });
      lage(p.v).decompose(g.position, g.quaternion, g.scale);
      stadt.add(g);
      nahe.set(i, g);
      neu = true;
    }
    return neu;
  }

  // Wer unterwegs ist
  const VIELE = 700,
    figuren = (form, n, o) => {
      const m = new THREE.InstancedMesh(merke(form), stoff(o), n);
      m.count = 0;
      m.frustumCulled = false;
      stadt.add(m);
      return m;
    },
    wagen = Object.fromEntries(Object.keys(FAHRZEUG).map((a) => [a, figuren(fahrzeugform(a), 160)])),
    [kleid, kopf] = menschform().map((f) => figuren(f, VIELE)),
    kuh = netz(BAU.kuhform(), stoff());
  kuh.frustumCulled = false;
  const Q = new THREE.Quaternion(),
    OBEN = new THREE.Vector3(0, 1, 0),
    QUER = new THREE.Vector3(0, 0, 1),
    Q2 = new THREE.Quaternion(),
    [P, G] = [new THREE.Vector3(), new THREE.Vector3()];
  /** steil = wie weit die Nase nach oben zeigt */
  const setze = (netz, i, x, y, h, w, g = 1, steil = 0) => {
    Q.setFromAxisAngle(OBEN, -w);
    if (steil) Q.multiply(Q2.setFromAxisAngle(QUER, steil));
    netz.setMatrixAt(i, M.compose(P.set(x, h, y), Q, G.set(g, g, g)));
  };
  // Die Stadt der Blaupause, die gerade steht; grund = Boden der Welt, in der man ist
  let hier = null,
    maserung = null, // Holz im Saal der Synagoge
    grund = boden;
  const unterwegs = [...Object.values(wagen), kleid, kopf, himmel, sonne, sonne.target, umlicht];
  let dienst = null; // wobei man eben mittut: das Tamid (dienstbau.js) oder das Backen (brotebau.js)
  const dienste = {};
  let tagbild = null, // der Dienst des Tages, der von selbst läuft (tagbau.js)
    tagladung = null;
  /** Man ist beim Haus, und niemand spielt eine Rolle: Dann läuft der Tag von selbst */
  // Nachts stehen Wachen bis an den Rand des Berges
  const tagLaeuft = () => !!tagbild && stand.tag && !dienst?.an && hypot(kamera.position.x - HAUS.x, kamera.position.z - HAUS.y) < (stand.nacht ? 2600 : 1400); // prettier-ignore
  /** Oben auf der Galerie des äußeren Hofs, vor den dreißig Kammern: ein eigener Boden über dem Hof (40:17–18 nach Raschi) */
  const GALERIERAUM = {
    id: 'galerie',
    stand: () => HEBE.GIPFEL + HAUSMASSE.OBEN,
    frei: (x, y) => HAUSMASSE.obenFrei(...HAUSMASSE.nachHaus(x, y)),
  };
  let oben = false;
  /** Worauf man geht: die Stadt des Landes, der eigene Raum einer Mikwe (mikwen.js), die Galerie oder die Hebe */
  const umher = () => (stand.welt === 'ort' ? hier.ort : (dienst?.an && dienst.raum) || (oben ? GALERIERAUM : HEBE));
  function zieheUm(welt) {
    if (welt === 'land') return;
    (welt === 'ort' ? ortwelt : stadt).add(...unterwegs);
    grund = welt === 'ort' ? hier.ort.boden : boden;
    reise = (welt === 'ort' && hier.reise) || hebereise;
  }
  const sonnenseite = new THREE.Vector3();
  /** Die Mündung des Stroms ist keine Stadt: Dort sind nur die Leute am Wasser */
  const hierSind = () => stand.welt === 'ort' && !!hier.ort.leute;
  let gezaehlt = { fahrzeuge: 0, menschen: 0 };
  function bevoelkere(t, x, y, belebt) {
    const zahl = Object.fromEntries(Object.keys(wagen).map((a) => [a, 0]));
    if (belebt && !stand.schabbat)
      for (const f of hierSind()
        ? (hier.ort.fahrende?.(t, x, y, 1500) ?? [])
        : stand.welt === 'ort'
          ? ORT.fahrende(hier.ort, t, x, y, 1700)
          : max(abs(x), abs(y)) < HALB + 2000
            ? fahrende(t, x, y, 1500)
            : HEBE.wegfahrt(t, x, y, 1500))
        // prettier-ignore
        if (zahl[f.art] < 160 && reise.platz(f.x, f.y, f.art)) setze(wagen[f.art], zahl[f.art]++, f.x, f.y, f.h ?? 0.1, f.w, 1, f.steil);
    for (const a in wagen) {
      wagen[a].count = zahl[a];
      wagen[a].instanceMatrix.needsUpdate = true;
    }
    let n = 0;
    const steht = (m, h) => {
      if (n >= VIELE || hypot(m.x - x, m.y - y) > 700) return;
      // Wer mittut, hat seine Leute aus dem Dienst um sich; das Volk lässt ihm Platz
      if (dienst?.an && hypot(m.x - geher.x, m.y - geher.y) < 9) return;
      const g = m.art === 'kind' ? 0.62 : 1,
        hoch = h + (m.art === 'alt' ? -1.3 : m.geht ? abs(sin(t * 5 + m.farbe * 9)) * 0.08 : 0);
      setze(kleid, n, m.x, m.y, hoch, m.w, g);
      setze(kopf, n, m.x, m.y, hoch, m.w, g);
      kleid.setColorAt(n, stand.schabbat && m.farbe < 0.6 ? KLEIDER[3] : KLEIDER[floor(m.farbe * KLEIDER.length)]);
      n++;
    };
    kuh.visible = false;
    if (belebt && stand.welt === 'ort')
      for (const m of hierSind() ? hier.ort.leute(t, stand.schabbat, x, y) : ORT.menschen(hier.ort, t, x, y, 690, stand.schabbat)) steht(m, m.h); // prettier-ignore
    else if (belebt) {
      for (const i of nahe.keys()) {
        const v = ALLE[i];
        for (const m of menschen(v, bauart(v.art), ausViertel, t, stand.schabbat)) steht(m, v.h + 0.4);
      }
      // In der Nachtwache ist der Berg leer bis auf die Wachen
      if (hypot(x - HAUS.x, y - HAUS.y) < 5000 && !(dienst?.an && dienst.allein) && !(tagbild?.an && stand.nacht)) {
        // Vor dem inneren Osttor steht schon das Volk des laufenden Dienstes
        for (const m of [...HEBE.hofleute(t), ...HEBE.pilger(t)]) {
          const [a, b] = tagbild?.an ? HAUSMASSE.nachHaus(m.x, m.y) : [0, 0];
          // und in den Zellen der äußeren Tore stehen seine Wächter (hofvolk.js)
          if (!(a > 50 && a < 156 && abs(b) < 54) && !(m.wacht && tagbild?.an)) steht(m, m.h);
        }
        // Am Schabbat verbrennt man keine rote Kuh: Dann steht der Übergang leer.
        if (!stand.schabbat) {
          const z = HEBE.kuhzug(t);
          for (const m of z.leute) steht(m, m.h);
          kuh.visible = true;
          kuh.position.set(z.kuh.x, z.kuh.h + abs(sin(t * 3)) * 0.05, z.kuh.y);
        }
      }
    }
    kleid.count = kopf.count = n;
    kleid.instanceMatrix.needsUpdate = kopf.instanceMatrix.needsUpdate = true;
    if (kleid.instanceColor) kleid.instanceColor.needsUpdate = true;
    gezaehlt = { fahrzeuge: Object.values(zahl).reduce((a, b) => a + b, 0), menschen: n };
  }

  // Schilder in der Stadt
  const schilder = new THREE.Group();
  for (const t of TORE) {
    const s = schild([t.he, 'Tor ' + t.name], { gross: 0.036 });
    s.position.set(t.x, 130, t.y);
    s.userData = { tor: true };
    schilder.add(s);
  }
  for (const [zeilen, x, y, h] of [
    [['הַר הַבַּיִת', 'Berg des Hauses'], HAUS.x, HAUS.y, boden(HAUS.x, HAUS.y) + 400],
    [['כֹּהֲנִים', 'Anteil der Kohanim'], -48000, HAUS.y, 300],
    [['לְוִיִּם', 'Anteil der Leviim'], -48000, NORDRAND.leviim + TIEFE.leviim / 2, 300],
    [['לֶחֶם לְעֹבְדֵי הָעִיר', 'Brot für die Stadt'], 45000, 0, 300],
    [['לֶחֶם לְעֹבְדֵי הָעִיר', 'Brot für die Stadt'], -45000, 0, 300],
    [['נָשִׂיא', 'Anteil des Fürsten'], 110000, -52000, 300],
    [['נָשִׂיא', 'Anteil des Fürsten'], -110000, -52000, 300],
  ]) {
    const s = schild(zeilen, { gross: 0.036 });
    s.position.set(x, max(h, boden(x, y) + h), y);
    s.userData = { weit: true };
    schilder.add(s);
  }
  for (const [zeilen, x, y, h, bis] of [
    [['הַשִּׁלֹחַ', 'Schiloach'], HAUS.x - 15, HEBE.VERSATZ.weg.y + 1760, 60, 6000],
    [['כִּפִּין עַל גַּבֵּי כִּפִּין', 'Übergang der roten Kuh'], HAUS.x + 2150, HEBE.ACHSE, 260, 6000],
    [['הַר הַמִּשְׁחָה', 'Ölberg'], HAUS.x + 3300, HEBE.ACHSE - 500, 120, 9000],
    ...[
      [['מִזְבֵּחַ', 'Altar'], 0, 0, 34],
      [['הַהֵיכָל', 'Heichal'], -58, 0, 128],
      [['לִשְׁכוֹת הַקֹּדֶשׁ', 'Heilige Kammern'], -100, -82, 52],
      [['לִשְׁכוֹת הַקֹּדֶשׁ', 'Heilige Kammern'], -100, 82, 52],
      [['בֵּית הַמְבַשְּׁלִים', 'Küche des Volkes'], 136, -141, 26],
      [['בֵּית הַכְּנֶסֶת', 'Synagoge am Berg'], HAUSMASSE.AM_BERG.x, HAUSMASSE.AM_BERG.y, 62],
      [['שַׁעַר הַקָּדִים', 'Osttor des Hofes'], 166, 0, 78],
      [['שַׁעַר הַצָּפוֹן', 'Nordtor'], 0, -166, 78],
      [['שַׁעַר הַדָּרוֹם', 'Südtor'], 0, 166, 78],
    ].map(([zeilen, a, b, h]) => [zeilen, ...HAUSMASSE.nachWelt(a, b), h, 900]),
    [['שַׁעַר הַמִּזְרָח', 'Osttor · Schuschan'], HAUS.x + HEILIG / 2, HEBE.ACHSE, 60, 2600],
    [['שַׁעֲרֵי חֻלְדָּה', 'Chulda-Tore'], HAUS.x, HAUS.y + HEILIG / 2, 60, 2600],
    [['לִשְׁכוֹת הַלְוִיִּם', 'Hallen der Torwächter'], 0, HEBE.HALLEN[0].y, 90, 9000],
    ...Object.entries(HEBE.LANDORTE).map(([k, [x, y]]) => [
      [
        {
          regierung: 'Regierungssitz',
          residenz: 'Residenz',
          kornmuehle: 'Kornmühle',
          kelter: 'Kelter',
          oelmuehle: 'Ölmühle',
          dattelhain: 'Dattelhain',
          hain: 'Hain der Kohanim',
        }[k],
      ],
      x,
      y,
      155,
      24000,
    ]),
    ...ORTE.map((o, i) => [
      o.stamm === 'levi' ? ['עִיר הַלְוִיִּם', `Stadt der Leviim ${i + 1}`] : ['בָּתֵּי הַכֹּהֲנִים', `Ort der Kohanim ${i - 19}`], // prettier-ignore
      o.x,
      o.y,
      260,
      26000,
    ]),
  ]) {
    const s = schild(zeilen, { gross: 0.03 });
    s.position.set(x, boden(x, y) + h, y);
    s.userData = { bis };
    schilder.add(s);
  }
  // Namen der Räume, nur über dem aufgeschnittenen Haus
  for (const [zeilen, a, b] of [
    [['אוּלָם', 'Ulam'], -60, 0],
    [['הֵיכָל', 'Heichal'], -90, 0],
    [['קֹדֶשׁ הַקֳּדָשִׁים', 'verhüllt, geschlossen'], -117.5, 0],
    [['צְלָעוֹת', 'Zellen'], -107, 18],
    [['מְסִבָּה', 'Wendeltreppe'], -71.6, -27.5],
  ]) {
    const s = schild(zeilen, { gross: 0.03 }),
      [x, y] = HAUSMASSE.nachWelt(a, b);
    s.position.set(x, HEBE.GIPFEL + HAUSMASSE.HOCH.ulam + 5, y);
    s.userData = { raum: true };
    schilder.add(s);
  }
  stadt.add(schilder);

  // Karte des Landes: erst, wenn man sie aufschlägt
  let karte = null;
  land.background = new THREE.Color('#6f9fb5');
  const landsonne = new THREE.DirectionalLight('#fff2dc', 2.2);
  landsonne.position.set(-300, 500, 200);
  land.add(landsonne, new THREE.HemisphereLight('#ffffff', '#b8a98a', 1.7));

  // ---------- Zustand ----------
  const stand = {
    welt: 'stadt', // 'stadt' (Jerusalem mit der Hebe), 'land' (Karte) oder 'ort' (Stadt der Blaupause)
    stamm: null, // auf der Karte hervorgehoben
    grenzorte: false,
    schabbat: false,
    nacht: false,
    mauer: true,
    weite: 1, // zu Fuß: so viel weiter öffnet sich der Blick als gewöhnlich
    lesart: 'raschi',
    grenzen: 'raschi',
    staedte: true,
    offen: false, // das Haus aufgeschnitten
    zuFuss: false,
  };
  const blick = { x: 0, y: 0, h: 0, d: 30000, az: 0.35, el: 0.75 }, // Blickpunkt, Abstand, Richtung (0 = nach Norden)
    geher = { x: 0, y: 260, w: 0, neigung: 0.02, vor: 0, seit: 0 };
  let [offen, laeuft, flug, lichtneu, alt, zeit, schatten] = [true, true, null, true, 0, 0, [1e9, 0, 0]];
  const hebereise = erzeugeReise({ gruppe: stadt, stoff, merke, radform: fahrzeugform('rad'), geher, blick });
  /** Die Reise der Welt, in der man ist: in der Hebe oder auf den Straßen des Landes */
  let reise = hebereise;
  let [waechst, schrittzeit, wanderung, amWasser] = [true, 0, null, '0'];
  let [breite, hoehe] = [1, 1],
    gezeigt = null, // die Stadt, die zuletzt im Bild war
    ladung = 0;
  let lupe = 1; // zu Fuß: wie nah man heranholt, was man sieht (1 = bloßes Auge)
  const rand = { links: 0, unten: 0 }; // so viel deckt das Textfeld zu; die Bildmitte rückt daneben

  // Auf den Bildern des Auftraggebers steht die Sonne tief: in Massada über dem Salzmeer im Osten, bei Jericho im Westen
  const TIEF = { terrassen: [2500, 1250, -700], palmen: [-2300, 1250, 1300] };
  const tief = () => stand.welt === 'ort' && !stand.nacht && TIEF[hier.ort.art],
    imSaal = () => stand.welt === 'ort' && hier.ort.art === 'saal';
  // Was durch Tor und Fenster hereinfällt und von den Wänden zurückkommt; draußen aus
  const widerschein = new THREE.DirectionalLight('#ffe6bd', 0);
  stadt.add(widerschein, widerschein.target);
  let [helligkeit, auge] = [0.95, 0]; // auge: 1 = ans Dämmerlicht im Haus gewöhnt
  /** Unter Dach gewöhnt sich das Auge an weniger Licht */
  function gewoehne() {
    const drin = stand.welt === 'stadt' && stand.zuFuss && (dienst?.an && dienst.raum) ? dienst.raum.dach : stand.welt === 'stadt' && stand.zuFuss && HAUSMASSE.unterDach(...HAUSMASSE.nachHaus(geher.x, geher.y), (geher.fest ?? umher().stand(geher.x, geher.y)) - HEBE.GIPFEL), // prettier-ignore
      neu = ruhig || !gang ? +drin : auge + (drin - auge) * min(1, schrittzeit * 3);
    if (abs(neu - auge) > 0.01) offen = true;
    auge = neu;
    maler.toneMappingExposure = helligkeit * (1 + auge * 0.6);
    widerschein.intensity = auge * (stand.nacht ? 0.5 : 1.3);
    widerschein.position.copy(kamera.position).add({ x: 300, y: 140, z: 170 });
    widerschein.target.position.copy(kamera.position);
  }
  function tageslicht() {
    const n = stand.nacht,
      warm = tief(),
      f = (a) => new THREE.Color(a),
      [oben, unten] = n ? [f('#0b1430'), f('#2c3a5c')] : warm ? [f('#6d93bd'), f('#f3dcbb')] : [f('#5f97cf'), f('#dbe8ee')], // prettier-ignore
      pos = himmelform.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const c = unten.clone().lerp(oben, weich(pos.getY(i) * 1.6));
      himmelfarben.setXYZ(i, c.r, c.g, c.b);
    }
    himmelfarben.needsUpdate = true;
    stadt.fog.color.copy(unten).convertLinearToSRGB().convertSRGBToLinear();
    sonne.color.set(n ? '#9fb4e0' : warm ? '#ffcf94' : '#fff1d6');
    sonne.intensity = n ? 0.35 : warm ? 3.3 : 2.7;
    umlicht.intensity = n ? 0.45 : warm ? 1.2 : 1.45;
    umlicht.color.set(n ? '#7f97cf' : '#cfe2f5');
    umlicht.groundColor.set(n ? '#3a3a46' : '#b59f74');
    for (const w of waende) w.emissiveIntensity = n ? 0.85 : warm ? 0.22 : 0;
    lampenstoff.color.set(n ? '#ffd890' : '#f4efdf');
    helligkeit = n ? 1.05 : 0.95;
    if (imSaal()) {
      // Im Saal kommt das Licht durch die Fenster, von den Wänden zurück und von den Leuchtern
      sonne.intensity = n ? 0.2 : 3.5;
      umlicht.intensity = n ? 0.32 : 0.95;
      umlicht.color.set(n ? '#8f9cc4' : '#e9eef2');
      umlicht.groundColor.set(n ? '#54452f' : '#d9c296');
      helligkeit = n ? 1.1 : 1.06;
    }
    sonne.shadow.normalBias = imSaal() ? 0.07 : 0.6;
    lichtneu = true;
  }
  /** Bildwinkel in Grad; hochkant braucht es mehr Höhe, damit die Breite nicht zum Schlüsselloch wird */
  const oeffnung = () => (breite < hoehe ? 62 : 50) * (stand.zuFuss ? lupe * stand.weite : 1);
  function stelleKamera() {
    kamera.fov = oeffnung();
    if (stand.zuFuss) {
      const { x, y, w, neigung } = geher;
      kamera.position.set(x, (geher.sitz?.h ?? (geher.fest ?? umher().stand(x, y) + (umher() !== HEBE ? 0 : max(abs(x), abs(y)) < HALB ? 0.4 : 0.2)) + AUGE) + wippe(), y); // prettier-ignore
      kamera.up.set(0, 1, 0);
      kamera.lookAt(x + sin(w) * cos(neigung), kamera.position.y + sin(neigung), y - cos(w) * cos(neigung));
      if (mann.gruppe.visible) mann.wende(kamera.position);
      kamera.near = dienst?.an ? 0.2 : 0.4; // die eigenen Hände sind nah
    } else {
      const { x, y, h, d, az, el } = blick;
      kamera.position.set(x - sin(az) * cos(el) * d, h + sin(el) * d, y + cos(az) * cos(el) * d);
      const g = stand.welt === 'land' ? karte.h(kamera.position.x, kamera.position.z) + 2 : grund(kamera.position.x, kamera.position.z) + 6; // prettier-ignore
      if (kamera.position.y < g) kamera.position.y = g;
      kamera.lookAt(x, h, y);
      const hoch = kamera.position.y - grund(kamera.position.x, kamera.position.z);
      kamera.near = stand.welt === 'land' ? max(1, d / 50) : hoch > 130 ? max(1, min(d * 0.2, (hoch - 105) * 0.6)) : 1;
    }
    if (rand.links || rand.unten) kamera.setViewOffset(breite, hoehe, -rand.links / 2, rand.unten / 2, breite, hoehe);
    else kamera.clearViewOffset();
    kamera.far = stand.welt === 'land' ? 6000 : FERN;
    kamera.updateProjectionMatrix();
    kamera.updateMatrixWorld();
    const dunst = stand.zuFuss ? 0 : max(0, kamera.position.y - grund(blick.x, blick.y));
    // Um eine Stadt im Land reicht das Gelände zwanzig Kilometer weit; dahinter verdeckt Dunst das Ende
    [stadt.fog.near, stadt.fog.far] = stand.welt === 'ort' && hier.steuer ? [klein ? 9000 : 15000, klein ? 62000 : 82000] : stand.welt === 'ort' ? [9000 + dunst, 40000] : [20000 + dunst * 1.6, 190000 + dunst * 4]; // prettier-ignore
    himmel.position.copy(kamera.position);
    himmel.scale.setScalar(FERN * 0.9);
  }
  /**
   * Wie im Zweiten Tempel: Der Kopf wippt beim Gehen, und Schritte klingen; die Oberfläche schaltet beides ein. Die Wege sind hier
   * weiter, darum kommt man schneller voran als ein Mensch. Füße und Kopf behalten trotzdem den Takt von dort: Sonst klänge es nach
   * hastigem Trampeln.
   */
  let rueckt = null; // wohin die Bildmitte gerade rückt
  const tritt = { weg: 0, seit: 0, schwung: 0, x: 0, y: 0 };
  const wippe = () => (stand.wippen ? sin(tritt.weg * 2.3) * 0.055 * tritt.schwung : 0);
  function trete(dt) {
    const d = hypot(geher.x - tritt.x, geher.y - tritt.y),
      geht = d > 0.001 && d < 12; // weiter: Man wurde hingestellt
    [tritt.x, tritt.y] = [geher.x, geher.y];
    tritt.schwung += ((geht ? 1 : 0) - tritt.schwung) * min(1, dt * 6);
    if (tritt.schwung > 0.02) offen = true;
    else tritt.schwung = 0;
    if (!geht || !dt) return;
    const laeuft = geher.fest == null && (geher.eile ?? 1) > 1.2, // Umschalt, Rand des Daumenfelds oder »Zügig gehen«
      v = laeuft ? LAUFEN : min(d / dt, GEHEN),
      mass = laeuft ? 2.1 : 1.45;
    tritt.weg += v * dt;
    tritt.seit += v * dt;
    if (tritt.seit < mass) return;
    tritt.seit %= mass;
    aussen.schritt?.(v);
  }
  /** Wohin die Aufmerksamkeit geht: Mitte der genauen Viertel, der Schatten und der Leute */
  function mitte() {
    if (stand.zuFuss) return [geher.x, geher.y, 0];
    return [blick.x, blick.y, kamera.position.y - grund(blick.x, blick.y)];
  }
  function schattenwurf(x, y, hoch) {
    const saal = imSaal();
    if (saal) [x, y] = [0, 0];
    const weit = saal ? hier.ort.weit : stand.zuFuss ? 260 : min(1800, max(200, blick.d * 0.75));
    sonne.castShadow = hoch < 2600;
    // Fliegt die Landschaft vorüber, bleiben die Schatten zurück
    if (((stand.welt === 'ort' && hier.eilt) || reise.eile > 260) && schatten[2]) return;
    if (!lichtneu && hypot(x - schatten[0], y - schatten[1]) < weit * 0.2 && abs(weit / schatten[2] - 1) < 0.25) return;
    schatten = [x, y, weit];
    lichtneu = false;
    // Vormittag: Die Sonne steht im Südosten.
    const h = grund(x, y),
      [sx, sh, sy] = saal ? hier.ort.sonne : tief() || [1500, 2200, 1300];
    sonne.position.set(x + sx, h + sh, y + sy);
    sonne.target.position.set(x, h, y);
    const k = sonne.shadow.camera;
    [k.left, k.right, k.bottom, k.top, k.near, k.far] = [-weit, weit, -weit, weit, 200, 6000];
    k.updateProjectionMatrix();
    maler.shadowMap.needsUpdate = true;
  }
  function gehe(dt) {
    const g = geher,
      schritte = Math.ceil((g.eile ?? 1) / 4);
    if (g.fest != null) return;
    if (g.vor || g.seit) pfad = null;
    else return pfad && folgePfad(dt);
    for (let i = 0; i < schritte; i++) schritt(((g.eile ?? 1) * 7 * dt) / schritte);
  }
  /** Dem Weg zu einem angetippten Ziel nach; man schaut dorthin, wohin man geht, bis man sich selbst umsieht */
  let pfad = null;
  function folgePfad(dt) {
    const g = geher;
    let v = (g.eile ?? 1) * 7 * dt;
    while (pfad.length && v > 0) {
      const [x, y] = pfad[0],
        [dx, dy] = [x - g.x, y - g.y],
        l = hypot(dx, dy);
      if (l > 0.3 && !(zeit - (g.umgesehen ?? -9) < 1.2)) {
        g.w = gedreht(g.w, Math.atan2(dx, -dy), min(1, dt * 3.5));
        g.neigung += (-0.03 - g.neigung) * min(1, dt * 1.5);
      }
      const k = min(1, v / (l || 1));
      if (!imTechum(g.x + dx * k, g.y + dy * k)) return void (pfad = null);
      g.x += dx * k;
      g.y += dy * k;
      v -= l;
      if (k === 1) pfad.shift();
    }
    offen = true;
    if (pfad.length) return;
    pfad = null;
    aussen.amZiel?.();
  }
  function schritt(v) {
    const g = geher,
      [dx, dy] = [(sin(g.w) * g.vor + cos(g.w) * g.seit) * v, (-cos(g.w) * g.vor + sin(g.w) * g.seit) * v],
      frei = (x, y) => umher().frei(x, y, g.x, g.y) && imTechum(x, y);
    // An der Wand entlang statt hindurch
    if (frei(g.x + dx, g.y + dy)) ((g.x += dx), (g.y += dy));
    else if (frei(g.x + dx, g.y)) g.x += dx;
    else if (frei(g.x, g.y + dy)) g.y += dy;
    // Weiter hinein geht es nicht: Das Wasser stünde über den Hüften
    const voraus = [g.x + dx * 3, g.y + dy * 3],
      tief =
        stand.welt === 'ort' ? hier.ort.wasserBei?.(...voraus) : stand.welt === 'stadt' && HEBE.stromtiefe(...voraus);
    if (tief >= HUEFTE) gehemmt = zeit + 2.5;
    offen = true;
  }
  /** Am Schabbat geht man 2.000 Ellen über den Ort hinaus, nicht weiter (Rambam Schabbat 27:1–2) */
  let ruheort = null;
  function imTechum(x, y) {
    const imLand = stand.welt === 'ort' && hier.steuer;
    if (!stand.schabbat || !(stand.welt === 'stadt' || imLand)) return true;
    // Im Land rechnet man von dem Platz aus, an dem man ist, und zählt vom Haus aus, denn der Nullpunkt wandert mit
    const [p, q] = [[x, y], [geher.x, geher.y]].map((v) => (imLand ? hier.steuer.vomHaus(...v) : v)); // prettier-ignore
    ruheort ??= imLand ? { x0: q[0], x1: q[0], y0: q[1], y1: q[1] } : WEGE.schabbatort(q);
    const weit = WEGE.ausserhalb(ruheort, ...p);
    if (weit <= WEGE.SCHABBATWEG || weit < WEGE.ausserhalb(ruheort, ...q)) return true;
    grenze = zeit + 2.5;
    return false;
  }
  /** Tausend Ellen am Ufer entlang: der Weg vom letzten Halt zum nächsten, dabei zählt die Meile mit */
  function wandere(dt) {
    const w = wanderung;
    w.t = min(1, w.t + dt / w.dauer);
    const k = weich(w.t),
      s = w.s0 + (w.s1 - w.s0) * k,
      [x, y] = HEBE.amStrom(s, 9),
      ein = weich(w.t * 9), // vom Platz ans Ufer
      aus = weich((w.t - 0.92) / 0.08), // und am Ende zum Halt
      m = (a, b, u) => a + (b - a) * u;
    geher.x = m(m(w.von.x, x, ein), w.nach.x, aus);
    geher.y = m(m(w.von.y, y, ein), w.nach.y, aus);
    const richtung = w.s1 > w.s0 ? PI / 2 : -PI / 2,
      dreh = (a, b, u) => a + (((((b - a + PI) % (2 * PI)) + 2 * PI) % (2 * PI)) - PI) * u;
    geher.w = dreh(dreh(w.von.w, richtung, ein), w.nach.w, aus);
    geher.neigung = m(m(w.von.neigung, -0.04, ein), w.nach.neigung ?? 0.02, aus);
    offen = true;
    if (w.t === 1) wanderung = null;
  }
  const gedreht = (a, b, u) => a + (((((b - a + PI) % (2 * PI)) + 2 * PI) % (2 * PI)) - PI) * u;
  /** Der Messrute nach: auf einem Zug von Punkten [x, y, h] durch die Türen und über die Treppen */
  let [gang, drehung] = [null, null];
  function gleite(dt) {
    const g = gang;
    g.t = min(1, g.t + dt / g.dauer);
    const s = weich(g.t) * g.lang,
      ort = (s) => {
        let i = 1;
        while (i < g.zug.length - 1 && g.bis[i] < s) i++;
        const [a, b] = [g.zug[i - 1], g.zug[i]],
          k = min(1, max(0, (s - g.bis[i - 1]) / (g.bis[i] - g.bis[i - 1] || 1)));
        return [0, 1, 2].map((j) => a[j] + (b[j] - a[j]) * k);
      },
      [x, y, h] = ort(s),
      [u, v] = ort(min(g.lang, s + 2.5));
    Object.assign(geher, { x, y, fest: h });
    // Man sieht, wohin man geht, und wendet sich am Ende dem Halt zu
    const voraus = hypot(u - x, v - y) > 0.3 ? Math.atan2(u - x, y - v) : geher.w,
      aus = weich((g.t - 0.82) / 0.18);
    geher.w = gedreht(gedreht(geher.w, voraus, min(1, dt * 5)), g.nach.w, aus);
    geher.neigung += ((g.nach.neigung ?? 0) * aus - geher.neigung) * (aus ? max(aus, min(1, dt * 5)) : min(1, dt * 5));
    offen = true;
    if (g.t === 1) {
      Object.assign(geher, { w: g.nach.w, neigung: g.nach.neigung ?? 0 });
      gang = null;
      aussen.amHalt?.();
    }
  }
  /** Der Mann mit der Messrute geht voraus: ein Schatten an jedem Halt im Haus */
  const mann = baueMann();
  stadt.add(mann.gruppe);
  /** Die Messschnur: gespannte Schnüre mit ihrer Zahl */
  const schnuere = new THREE.Group();
  stadt.add(schnuere);
  const schnurstoff = merke(new THREE.MeshBasicMaterial({ color: '#c2261c', fog: false })),
    schnurform = merke(new THREE.CylinderGeometry(1, 1, 1, 6));
  function spanne([x0, y0, h0], [x1, y1, h1], text) {
    const a = new THREE.Vector3(x0, h0, y0),
      b = new THREE.Vector3(x1, h1, y1),
      lang = a.distanceTo(b),
      richtung = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()),
      dick = min(0.045, 0.014 + lang * 0.0015),
      gruppe = new THREE.Group(),
      teil = (r, l, ort) => {
        const m = new THREE.Mesh(schnurform, schnurstoff);
        m.scale.set(r, l, r);
        m.quaternion.copy(richtung);
        m.position.copy(ort);
        gruppe.add(m);
        return m;
      },
      schnur = teil(dick, lang, a);
    // An beiden Enden ein kleiner Anschlag
    for (const p of [a, b]) teil(dick * 4, dick * 1.5, p);
    const s = schild([text], { gross: 0.045, ton: '#ffe9c9' });
    s.position.copy(a).lerp(b, 0.5);
    s.position.y += 0.12;
    gruppe.add(s);
    gruppe.userData = { schnur, a, b, lang, schild: s, t: 0 };
    schnuere.add(gruppe);
    ziehe(gruppe, ruhig ? 1 : 0);
  }
  function ziehe(g, t) {
    const { schnur, a, b, lang, schild: s } = g.userData,
      k = weich(t);
    g.userData.t = t;
    schnur.scale.y = max(0.001, lang * k);
    schnur.position.copy(a).lerp(b, k / 2);
    s.visible = t > 0.6;
    offen = true;
  }
  function rolleEin() {
    for (const g of [...schnuere.children]) {
      const { material } = g.userData.schild;
      (material.map.dispose(), material.dispose(), schnuere.remove(g));
    }
  }
  /** Was an einem festen Platz geschieht: hingehen, sich wenden, die Schnur spannen */
  function amPlatz(dt) {
    if (gang) return gleite(dt);
    if (drehung) {
      const d = drehung;
      d.t = min(1, d.t + dt / 0.8);
      const k = weich(d.t);
      geher.w = gedreht(d.a.w, d.b.w, k);
      geher.neigung = d.a.neigung + (d.b.neigung - d.a.neigung) * k;
      offen = true;
      if (d.t === 1) drehung = null;
    }
    for (const g of schnuere.children) if (g.userData.t < 1) ziehe(g, min(1, g.userData.t + dt / 1.1));
  }
  /** Sagt der Oberfläche, wie weit einem das Wasser reicht und wie viele Ellen gemessen sind; nur, wenn sich etwas ändert */
  let gehemmt = 0,
    grenze = 0;
  function melde() {
    const { x, y } = geher,
      amLauf = stand.welt === 'stadt' && abs(x - HAUS.x) > HEILIG / 2,
      tief = stand.welt === 'ort' ? (hier.ort.wasserBei?.(x, y) ?? 0) : amLauf ? HEBE.stromtiefe(x, y) : 0,
      ellen = amLauf && wanderung ? Math.round((abs(x - HAUS.x) - HEILIG / 2) / 10) * 10 : null,
      m = { reicht: reicht(tief), ellen, misst: !!wanderung, halt: gehemmt > zeit, techum: grenze > zeit },
      k = JSON.stringify(m);
    if (k === amWasser) return;
    amWasser = k;
    aussen.wasser?.(m);
  }
  const aussen = {}; // was die Oberfläche hören will: wasser(m)
  function bild(ms) {
    if (!laeuft) return;
    requestAnimationFrame(bild);
    const takt = (ms - alt) / 1000,
      dt = min(0.1, takt);
    if (ms - alt < 30) return; // höchstens rund 30 Bilder je Sekunde: genug, und das Gerät bleibt kühl
    alt = ms;
    if (flug) {
      // Auf langsamen Geräten weniger Bilder, aber kein längerer Flug
      flug.t = min(1, flug.t + min(0.5, takt) / flug.dauer);
      const k = weich(flug.t);
      for (const s of ['x', 'y', 'h', 'az', 'el']) blick[s] = flug.a[s] + (flug.b[s] - flug.a[s]) * k;
      blick.d = Math.exp(Math.log(flug.a.d) + (Math.log(flug.b.d) - Math.log(flug.a.d)) * k);
      if (flug.t === 1) flug = null;
      offen = true;
    }
    const zug = stand.welt === 'ort' && hier.steuer;
    if (zug) {
      if (hier.fahre(min(0.25, takt), geher, blick, stand.zuFuss, stand.schabbat)) aussen.angehalten?.();
      if (hier.eilt) offen = true;
      aussen.fahrt?.(zug.lage());
    }
    if (reise.laeuft) {
      const fertig = reise.fahre(min(0.25, takt));
      offen = true;
      aussen.reise?.(reise.lage());
      if (fertig) aussen.angekommen?.();
    } else if (stand.zuFuss) {
      if (geher.fest != null) amPlatz(min(0.25, takt));
      else if (wanderung) wandere(min(0.5, takt));
      else if (!zug || ['feld', 'weg'].includes(zug.lage().modus)) gehe(dt);
      trete(min(0.25, takt));
      if (rueckt) {
        const k = 1 - Math.exp(-5 * min(0.25, takt));
        for (const s of ['links', 'unten']) rand[s] += (rueckt[s] - rand[s]) * k;
        if (abs(rand.links - rueckt.links) + abs(rand.unten - rueckt.unten) < 1) rueckt = null;
        offen = true;
      }
      if (dienst?.an) {
        if (!gang && dienst.dienst.geh(min(0.25, takt))) aussen.dienst?.();
        dienst.folge?.(geher, gang);
        if (!ruhig || dienst.nachgeladen?.()) offen = true;
      }
      melde();
    }
    const [mx, my, hoch] = mitte(),
      belebt = stand.welt !== 'land' && hoch < 1700 && !document.hidden;
    // An einem Halt im Haus steht alles still: Gezeichnet wird nur, wenn sich der Blick ändert. Das schont das Gerät.
    if (!offen && (!belebt || (stand.zuFuss && geher.fest != null && !imSaal()))) return;
    zeit += dt;
    schrittzeit = min(0.5, takt);
    offen = false;
    male(mx, my, hoch, belebt);
  }
  function male(mx, my, hoch, belebt) {
    stelleKamera();
    gewoehne();
    if (stand.welt === 'land') {
      land.fog.near = blick.d + 260;
      land.fog.far = blick.d + 950;
      karte.ordne(kamera, breite, hoehe, blick.d);
      maler.render(land, kamera);
      return;
    }
    if (stand.welt === 'ort') {
      belebe(seenass, ruhig ? 40 : zeit, wetter());
      if (hier.bewege?.(ruhig ? 40 : zeit, mx, my, wetter())) lichtneu = true;
      schattenwurf(mx, my, hoch);
      bevoelkere(ruhig ? 40 : zeit, mx, my, belebt);
      hier.beschilder(kamera.position, stand.zuFuss);
      maler.render(ortwelt, kamera);
      return;
    }
    if (zeigeNahe(mx, my, hoch < 4200 ? (klein ? 700 : min(NAH, 900 + hoch)) : 0)) {
      lichtneu = true;
      offen = true;
    }
    zeigeFerne();
    zeigeBerg(kamera.position.x, kamera.position.z);
    giesse(kamera.position.x, kamera.position.z);
    if (waechst && wuchs < 1) {
      // Auf langsamen Geräten in größeren Schritten; ohne Bewegung sofort
      wuchs = ruhig ? 1 : min(1, wuchs + max(0.04, schrittzeit / 4));
      offen = lichtneu = true;
    }
    zeigeFelder(mx, my, hoch);
    zeigeStrom(mx, my, hoch);
    belebe(flussnass, ruhig ? 40 : zeit, wetter());
    belebe(meernass, ruhig ? 40 : zeit, wetter());
    wegeFern.visible = hoch > 3400;
    wegeFern.material.opacity = min(0.63, max(0, (hoch - 3400) / 13000));
    schattenwurf(mx, my, hoch);
    bevoelkere(ruhig ? 40 : zeit, mx, my, belebt);
    mauernetz.visible = stand.mauer;
    for (const s of schilder.children) {
      const fern = kamera.position.distanceTo(s.position);
      const { tor, bis, raum } = s.userData;
      s.visible = raum ? stand.offen && !stand.zuFuss && fern < 700 : geher.fest != null && stand.zuFuss ? false : stand.offen && fern < 700 ? false : bis ? fern < (stand.zuFuss ? min(bis, 2600) : bis) && fern > bis * 0.04 : tor ? hoch < 60000 && fern < (stand.zuFuss ? 2500 : 90000) : hoch > 25000; // prettier-ignore
    }
    if (dienst?.an) {
      const g = gang && { s: weich(gang.t) * gang.lang, lang: gang.lang };
      dienst.zeichne({ zeit: ruhig ? 40 : zeit, geher, gang: g, kamera, hoehe, nacht: stand.nacht });
    }
    if (tagbild) {
      tagbild.an = tagLaeuft();
      const tag = tagbild.an && aussen.tag?.();
      if (tag) tagbild.zeichne({ zeit: ruhig ? 40 : zeit, tag, kamera, hoehe, nacht: stand.nacht });
    }
    maler.render(stadt, kamera);
  }
  /** Was das Wasser vom Himmel wissen muss */
  const himmelton = new THREE.Color();
  function wetter() {
    himmelton.set(stand.nacht ? '#26365c' : '#9cc3dc');
    sonnenseite.copy(sonne.position).sub(sonne.target.position).normalize();
    return { schabbat: stand.schabbat, nacht: stand.nacht, zuFuss: stand.zuFuss, himmel: himmelton, licht: stand.nacht ? 0.34 : 1, sonne: sonnenseite }; // prettier-ignore
  }
  function miss() {
    [breite, hoehe] = [canvas.clientWidth || 1, canvas.clientHeight || 1];
    maler.setPixelRatio(min(klein ? 1.5 : 2, devicePixelRatio || 1));
    maler.setSize(breite, hoehe, false);
    kamera.aspect = breite / hoehe;
    kamera.fov = oeffnung();
    offen = true;
  }
  tageslicht();
  miss();
  requestAnimationFrame(bild);

  const begrenze = () => {
    const weit = stand.welt === 'ort' && hier.steuer ? 40000 : { land: 420, ort: 9000, stadt: 160000 }[stand.welt];
    blick.x = max(-weit, min(weit, blick.x));
    blick.y = max(-weit * 1.25, min(weit, blick.y));
    blick.el = max(0.04, min(1.55, blick.el));
    blick.d = stand.welt === 'land' ? max(30, min(1400, blick.d)) : max(40, min(stand.welt === 'ort' ? 12000 : 330000, blick.d)); // prettier-ignore
  };
  return {
    stand,
    blick,
    geher,
    miss,
    aussen,
    /**
     * Zu Fuß am Strom vom jetzigen Platz zu einem Halt: { x, y, w } bei s Ellen. Wer nicht am Strom steht oder keine
     * Bewegung wünscht, ist sofort dort.
     */
    wandere(nach, s0, s1) {
      if (ruhig || !stand.zuFuss || stand.welt !== 'stadt') return false;
      Object.assign(geher, { vor: 0, seit: 0 });
      wanderung = { von: { ...geher }, nach, s0, s1, t: 0, dauer: 2 + abs(s1 - s0) / 170 };
      return true;
    },
    /** Von einem festen Platz zum nächsten, zug = Punkte [x, y, h] dazwischen. Ohne Bewegung ist man sofort dort. */
    gleite(nach, zug) {
      if (ruhig || !stand.zuFuss || geher.fest == null) return false;
      rolleEin();
      mann.stelle(nach.mann);
      drehung = null;
      const Z = [[geher.x, geher.y, geher.fest], ...zug, [nach.x, nach.y, nach.fest]],
        bis = [0];
      for (let i = 1; i < Z.length; i++) bis.push(bis[i - 1] + hypot(...[0, 1, 2].map((j) => Z[i][j] - Z[i - 1][j])));
      const lang = bis.at(-1);
      gang = { zug: Z, bis, lang, nach, t: 0, dauer: 1 + min(15, lang / 8) };
      return true;
    },
    /** Spannt die Schnur von a nach b und wendet sich ihr zu; einrollen: messe() */
    messe(a, b, text) {
      if (!a) return rolleEin();
      spanne(a, b, text);
      const m = [0, 1, 2].map((j) => (a[j] + b[j]) / 2),
        weit = hypot(m[0] - geher.x, m[1] - geher.y),
        ziel = { w: Math.atan2(m[0] - geher.x, geher.y - m[1]), neigung: Math.atan2(m[2] - geher.fest - AUGE, weit) };
      if (ruhig) Object.assign(geher, ziel);
      else drehung = { a: { w: geher.w, neigung: geher.neigung }, b: ziel, t: 0 };
      offen = true;
    },
    /** Für die Prüfung: gespannte Schnüre und ob man noch unterwegs ist */
    rute: () => ({
      mann: mann.gruppe.visible,
      schnuere: schnuere.children.map((g) => g.userData.lang),
      geht: !!gang,
      h: geher.fest,
    }),
    /** Zu Fuß: Wo trifft der Blick durch den Punkt (px, py) des Bildes den Boden? Vor einer Wand gilt deren Fuß. */
    boden(px, py) {
      if (!stand.zuFuss || stand.welt === 'land') return null;
      stelleKamera();
      const { x, y, z } = kamera.position,
        v = new THREE.Vector3((px / breite) * 2 - 1, 1 - (py / hoehe) * 2, 0.5)
          .unproject(kamera)
          .sub(kamera.position)
          .normalize(),
        W = umher();
      let [a, b] = [x, z];
      for (let s = 1; s < 1600; s *= s < 40 ? 1 + 0.4 / s : 1.012) {
        const [u, h, w] = [x + v.x * s, y + v.y * s, z + v.z * s],
          grund = W.stand(u, w);
        if (h <= grund) return [u, w];
        if (!W.frei(u, w) && h < grund + WANDHOCH) return h < grund + 7 ? [a, b] : null;
        [a, b] = [u, w];
      }
      return null;
    },
    /** Auf einem Weg [[x, y], …] hingehen; ohne Bewegung ist man gleich dort. null hält an. */
    gehNach(punkte) {
      pfad = null;
      if (!punkte?.length || !stand.zuFuss || geher.fest != null) return;
      Object.assign(geher, { vor: 0, seit: 0, umgesehen: -9 });
      wanderung = null;
      pfad = [...punkte];
      if (ruhig) folgePfad(1e6);
      offen = true;
    },
    get geht() {
      return !!pfad;
    },
    /** Zu Fuß: Öffnung des Blicks gegenüber dem bloßen Auge; kleiner als 1 holt heran */
    get lupe() {
      return lupe;
    },
    /** Wo ein Punkt des Bodens im Bild liegt, in Bildpunkten, oder null */
    bildpunkt(x, y) {
      const v = new THREE.Vector3(x, umher().stand(x, y), y).project(kamera);
      return v.z < 1 && abs(v.x) < 1.1 && abs(v.y) < 1.1 ? [((v.x + 1) / 2) * breite, ((1 - v.y) / 2) * hoehe] : null;
    },
    /** Kommt man von (vx, vy) nach (x, y)? */
    frei: (x, y, vx, vy) => umher().frei(x, y, vx, vy),
    /** Ist man oben auf der Galerie? */
    get oben() {
      return oben;
    },
    /** Die Treppe zur Galerie, an deren Fuß oder Kopf man steht, oder null; mit tu = true steigt man */
    treppe(tu = false) {
      if (!stand.zuFuss || stand.welt !== 'stadt' || geher.fest != null || (dienst?.an && dienst.raum)) return null;
      const t = HAUSMASSE.treppeBei(...HAUSMASSE.nachHaus(geher.x, geher.y), oben);
      if (!t || !tu) return t;
      const [x, y] = HAUSMASSE.nachWelt(...t.platz),
        [a, b] = HAUSMASSE.nachWelt(...t.schau);
      pfad = drehung = null;
      oben = t.hinauf;
      Object.assign(geher, { x, y, w: Math.atan2(a - x, y - b), neigung: 0, vor: 0, seit: 0 });
      return t;
    },
    /** Von einem festen Platz losgehen, wenn man dort auf dem Boden steht */
    los() {
      // Wer auf der Galerie etwas getan hat, geht dort oben weiter
      if (stand.zuFuss && geher.fest != null && !(dienst?.an && dienst.raum) && stand.welt === 'stadt') {
        const auf = geher.fest - HEBE.GIPFEL - HAUSMASSE.OBEN;
        oben = abs(auf) < 0.8 && HAUSMASSE.obenFrei(...HAUSMASSE.nachHaus(geher.x, geher.y));
      }
      const h = umher().stand(geher.x, geher.y);
      if (!stand.zuFuss || gang || (geher.fest != null && abs(h - geher.fest) > 0.8)) return false;
      geher.fest = drehung = null;
      return true;
    },
    /** Neu zeichnen, auch wenn sonst alles still steht */
    regt() {
      offen = true;
    },
    /** Der Saal der Synagoge, wenn er gebaut ist, siehe saalbau.js */
    get saal() {
      return hier?.lesung ? hier : null;
    },
    /** Wobei man mittut, laden; dann steht es unter »dienst« bereit: tamid, brote, kern (kernbau.js) oder »opfer-<Dienst>« */
    async ladeDienst(art = 'tamid') {
      const fach = art.startsWith('opfer-') ? 'opfer' : art;
      if (!dienste[fach]) {
        const baue = await {
            tamid: async () => (await import('./dienstbau.js')).baueDienst,
            brote: async () => (await import('./brotebau.js')).baueBrote,
            mikwen: async () => (await import('./mikwenbau.js')).baueMikwen,
            opfer: async () => (await import('./opferbau.js')).baueOpfer,
            kern: async () => (await import('./kernbau.js')).baueKern,
          }[fach](),
          [x, y] = HAUSMASSE.nachWelt(0, 0),
          neu = await baue({ maler, welt: stadt, ursprung: [x, HEBE.GIPFEL, y], ruhig }, art);
        if (!laeuft || dienste[fach]) neu.entferne();
        else (dienste[fach] = neu).an = false;
      }
      if (dienst && dienst !== dienste[fach]) dienst.an = false;
      dienst = dienste[fach];
      dienst?.waehle?.(art);
      return dienst;
    },
    get dienst() {
      return dienst;
    },
    /** Den Dienst des Tages dazuholen, der von selbst läuft; was ist, sagt aussen.tag() → { iso, h, speed, liste, ruhe } */
    ladeTag() {
      stand.tag = true;
      offen = true;
      return (tagladung ??= (async () => {
        const { baueTag } = await import('./tagbau.js'),
          [x, y] = HAUSMASSE.nachWelt(0, 0),
          neu = await baueTag({ maler, welt: stadt, ursprung: [x, HEBE.GIPFEL, y], ruhig });
        if (!laeuft) return neu.entferne();
        tagbild = neu;
        offen = true;
        return neu;
      })());
    },
    get tagbild() {
      return tagbild;
    },
    /** Unterwegs in der Hebe oder im Land, siehe reise.js */
    get reise() {
      return reise;
    },
    /** Losfahren: etappen aus hebewege.js, oder mit { mittel } selbst lenken ab { x, y, w } */
    fahreLos(etappen, wie) {
      this.zeige({ welt: stand.welt, fuss: { x: geher.x, y: geher.y }, reise: true }, true);
      if (Array.isArray(etappen)) reise.beginne(etappen, wie);
      else reise.lenke(etappen.mittel, wie);
      aussen.reise?.(reise.lage());
    },
    /** Das eigene Gefährt von außen (true) oder von innen */
    schau(von) {
      const o = { welt: stand.welt, x: geher.x, y: geher.y };
      if (von) this.zeige({ ...o, d: 60, az: 0, el: 0.3, reise: true }, true);
      else this.zeige({ welt: stand.welt, fuss: { x: o.x, y: o.y }, reise: true }, true);
      reise.schau(von);
      offen = true;
    },
    /** Schritt ohne Uhr, für ruhige Ansicht und Prüfung: fährt sekunden weiter; true = angekommen */
    ruecke1(sekunden) {
      if (!reise.laeuft && stand.zuFuss)
        for (let s = 0; s < sekunden; s += 0.1) {
          if (dienst?.an && !gang && dienst.dienst.geh(0.1)) aussen.dienst?.();
          if (geher.fest != null) amPlatz(0.1);
          else (gehe(0.1), umher().stand(geher.x, geher.y));
          if (stand.welt === 'ort' && hier.lesung?.geh(0.1)) aussen.lesung?.();
        }
      for (let s = 0; s < sekunden && reise.laeuft; s += 0.25) if (reise.fahre(0.25)) return true;
      return !reise.laeuft;
    },
    /** Bäume am Oberlauf: 0 = noch keine; 'waechst' = sie wachsen jetzt heran; 1 = sie stehen */
    baeume(art) {
      if (art === 'waechst') [wuchs, waechst] = [0, true];
      else [wuchs, waechst] = [art, !!art];
      lichtneu = offen = true;
    },
    /** Schalter umlegen: { schabbat, nacht, mauer, lesart, grenzen, staedte } */
    schalte(neu) {
      Object.assign(stand, neu);
      if ('schabbat' in neu) ruheort = null;
      if ('mauer' in neu) HEBE.setzeMauer(neu.mauer);
      if (neu.lesart) HAUSMASSE.setzeLesart(neu.lesart);
      if ('schabbat' in neu) HAUSMASSE.setzeSchabbat(neu.schabbat);
      // Das innere Osttor öffnet sich am Schabbat und am Neumond (46:1)
      if ('osttor' in neu) HAUSMASSE.setzeSchabbat(neu.osttor);
      if ('nacht' in neu) tageslicht();
      karte?.schalte(stand);
      lichtneu = offen = true;
    },
    ruecke(neu) {
      Object.assign(rand, neu);
      rueckt = null;
      offen = true;
    },
    /** Dasselbe allmählich: Der Kasten einer Rolle wächst und schrumpft mit seinem Text, das Bild soll dabei nicht springen */
    rueckeSanft(links, unten) {
      if (ruhig) return this.ruecke({ links, unten });
      if (abs(rand.links - links) + abs(rand.unten - unten) > 1) rueckt = { links, unten };
    },
    /** Holt und baut eine Stadt der Blaupause; danach kann zeige({ welt: 'ort', … }) sie zeigen */
    async lade(id) {
      const nr = ++ladung;
      if (hier?.ort.id === id) return hier.ort;
      const saal = id.startsWith('saal:') && lageVon(id.slice(5)),
        ort = saal ? null : await (id === 'muendung' ? ladeMuendung() : id === 'bahn' ? ladeBahn() : ladeOrt(id));
      // Wer inzwischen eine andere Stadt gewählt hat, bekommt nur diese
      if (!laeuft || nr !== ladung || hier?.ort.id === id) return hier?.ort.id === id ? hier.ort : ort;
      if (stand.welt === 'ort') {
        // erst wieder nach Hause, dann abreißen
        stand.welt = 'stadt';
        zieheUm('stadt');
      }
      hier?.entferne();
      if (saal) {
        hier = baueSaal(saal, { stoff: (o) => new THREE.MeshLambertMaterial({ vertexColors: true, ...o }), waende, holztextur: (maserung ??= ladeTextur('holz_farbe')), kamera, geher, klein, ruhig }); // prettier-ignore
        hier.neues = () => aussen.lesung?.();
        ortwelt.add(hier.gruppe);
        return hier.ort;
      }
      const pflanzen = (art, stufe) => formVon(art, stufe).map((g, i) => [g, i ? laub(art) : holz]);
      if (id === 'bahn') {
        hier = baueBahn(ort, { stoff, krume: ladeTextur('boden_farbe'), pflanzen, klein, ruhig });
        const { wege } = hier.steuer,
          weg = [];
        hier.reise = erzeugeReise({ gruppe: hier.gruppe, stoff, merke: (g) => (weg.push(g), g), radform: fahrzeugform('rad'), geher, blick, umwelt: { ...LANDREISE, belag: wege.stand, fahrbar: wege.fahrbar, ursprung: hier.basis } }); // prettier-ignore
        const { entferne } = hier;
        hier.entferne = () => (weg.forEach((g) => g.dispose()), entferne());
      }
      else hier = id === 'muendung' ? baueMuendung(ort, { stoff, wellen, krume: ladeTextur('boden_farbe'), klein, pflanzen }) : baueOrt(ort, { stoff, waende, lampen: lampenstoff, klein, meer: { stoff: seenass, form: meerform } }); // prettier-ignore
      if (ort.fischer?.length) {
        const weg = [],
          netze = wurfnetze(ort.fischer, () => ort.pegel, (g) => (weg.push(g), g)); // prettier-ignore
        hier.gruppe.add(netze.gruppe);
        hier.bewege = (t, x, y, { schabbat }) => void netze.bewege(t, schabbat);
        const { entferne } = hier;
        hier.entferne = () => (weg.forEach((g) => g.dispose()), entferne());
      }
      ortwelt.add(hier.gruppe);
      return hier.ort;
    },
    /** Holt und baut das Relief des Landes; danach kann zeige({ welt: 'land', … }) es zeigen */
    async ladeLand() {
      const daten = await ladeLand();
      if (karte || !laeuft) return;
      karte = baueLand(daten, { klein });
      land.background = karte.himmel;
      land.fog = new THREE.Fog(land.background, 900, 1600);
      land.add(karte.gruppe);
      karte.schalte(stand);
      // Die Strecke der Bahn kommt nach; ohne sie bleibt die Karte brauchbar
      ladeBahn()
        .then((b) => laeuft && (karte.bahn(b), (offen = true)))
        .catch((e) => console.warn('Bahn auf der Karte', e));
    },
    /** Auf der Karte: Was liegt unter diesem Punkt? Siehe landbild.js */
    treffer(px, py, weit) {
      if (stand.welt !== 'land' || !karte) return null;
      stelleKamera();
      return karte.treffer(px, py, kamera, breite, hoehe, blick.d, weit);
    },
    /** Ein Bild des Beit Din Gadol: Nummer in der Reihe unter dem Finger, oder null */
    bildnis(px, py, weit) {
      if (stand.welt !== 'ort' || !hier?.rat) return null;
      stelleKamera();
      kamera.updateMatrixWorld();
      return hier.rat.bei((px / breite) * 2 - 1, 1 - (py / hoehe) * 2, (weit * 2) / breite, (weit * 2) / hoehe);
    },
    /** An seinem Platz bleiben und sich einem Punkt [x, y, h] zuwenden */
    wendeZu({ w, neigung }) {
      if (ruhig) Object.assign(geher, { w, neigung });
      else drehung = { a: { w: geher.w, neigung: geher.neigung }, b: { w, neigung }, t: 0 };
      offen = true;
    },
    /** Fertig, wenn der Flug zu Ende ist oder ein anderer begonnen hat */
    async angekommen() {
      const f = flug;
      while (f && flug === f && laeuft) await new Promise((w) => setTimeout(w, 40));
      return !f || (f.t === 1 && !flug);
    },
    /** Zu einem Blick: { welt, x, y, h, d, az, el } oder { welt, fuss: { x, y, w } }; a und b statt x und y: an der Hauptachse */
    zeige(b, sofort = ruhig) {
      const welt = b.welt ?? 'stadt';
      wanderung = ruheort = gang = drehung = geher.fest = pfad = null;
      if (!b.reise) lupe = 1;
      rolleEin();
      mann.stelle(b.fuss?.mann);
      if (dienst) dienst.an = !!b.dienst;
      oben = !!b.fuss?.oben;
      if (!b.reise) (hebereise.ende(), reise.ende());
      if (b.fuss) Object.assign(geher, { vor: 0, seit: 0, neigung: 0.04 }, b.fuss);
      const weiter = welt === stand.welt && !stand.zuFuss && !b.fuss && gezeigt === (welt === 'ort' ? hier : null);
      zieheUm(welt);
      gezeigt = welt === 'ort' ? hier : null;
      const ziel = b.fuss ? null : { ...b, h: (b.h ?? 0) + (welt === 'land' ? karte.h(b.x, b.y) : grund(b.x, b.y)) }; // h = über dem Boden
      Object.assign(stand, { welt, zuFuss: !!b.fuss });
      if (welt !== 'land') tageslicht();
      flug = null;
      if (ziel) {
        // Hochkant ist das Bild schmal: weiter zurück, damit das Ganze hineinpasst
        if (breite < hoehe) ziel.d *= welt === 'land' ? 1.15 : ziel.d > 10000 ? 1.75 : 1;
        if (weiter && !sofort) {
          const a = { ...blick };
          a.az = ziel.az + (((a.az - ziel.az + PI) % (2 * PI)) + 2 * PI) % (2 * PI) - PI; // prettier-ignore
          flug = { a, b: ziel, t: 0, dauer: 2.2 };
        } else Object.assign(blick, ziel);
      }
      lichtneu = offen = true;
    },
    drehe(dx, dy) {
      if (stand.zuFuss) {
        drehung = null;
        geher.w -= dx * 0.004 * min(1, lupe);
        geher.neigung = max(-1.32, min(1.1, geher.neigung + dy * 0.004 * min(1, lupe)));
        geher.umgesehen = zeit;
      } else {
        blick.az += dx * 0.005;
        blick.el += dy * 0.004;
      }
      flug = null;
      begrenze();
      offen = true;
    },
    schiebe(dx, dy) {
      if (stand.zuFuss) return;
      const k = (blick.d * 1.1) / hoehe,
        [c, s] = [cos(blick.az), sin(blick.az)],
        tief = dy / max(0.35, sin(blick.el));
      // Der Boden folgt dem Finger.
      const unten = (x, y) => (stand.welt === 'land' ? karte.h(x, y) : grund(x, y));
      blick.h -= unten(blick.x, blick.y);
      blick.x += (-dx * c + tief * s) * k;
      blick.y += (-dx * s - tief * c) * k;
      blick.h += unten(blick.x, blick.y);
      flug = null;
      begrenze();
      offen = true;
    },
    naeher(f) {
      if (stand.zuFuss) {
        lupe = max(0.35, min(1.3, lupe * f));
        offen = true;
        return;
      }
      blick.d *= f;
      flug = null;
      begrenze();
      offen = true;
    },
    geh(vor, seit = 0) {
      if (geher.fest != null) return;
      if ((vor || seit) && wanderung) wanderung = null; // wer selbst geht, bleibt, wo er ist
      Object.assign(geher, { vor, seit });
      offen = true;
    },
    /** Was von Haus und Höfen gerade steht, für die Prüfung */
    hoefe: () => ({ netze: hoefe?.netze.length, ecken: hoefe?.netze.reduce((s, n) => s + n.geometry.attributes.position.count, 0) }), // prettier-ignore
    /** Für die Prüfung: ein Bild jetzt und was darin ist */
    probe(t) {
      if (t !== undefined) zeit = t;
      if (stand.welt === 'ort') (hier.fahre?.(0, geher, blick, stand.zuFuss, stand.schabbat), hier.fertig?.());
      for (let i = 0; i < 12; i++) {
        offen = false;
        const [x, y, h] = (stelleKamera(), mitte());
        male(x, y, h, stand.welt !== 'land' && h < 1700);
        if (!offen) break;
      }
      return { ...gezaehlt, dreiecke: maler.info.render.triangles, aufrufe: maler.info.render.calls, nahe: nahe.size, ort: stand.welt === 'ort' ? hier.ort.id : null, baeume: hier?.baeume ?? 0 }; // prettier-ignore
    },
    /** Führt den Zug, solange die Welt der Bahn steht; siehe bahnbau.js */
    /** Straßen und Wege des Landes, auch bevor man dort ist */
    wege: () => ladeBahn().then((b) => b.wege),
    get bahn() {
      return hier?.steuer;
    },
    /** Die Stadt der Blaupause, die gerade steht */
    get ort() {
      return hier?.ort;
    },
    entferne() {
      laeuft = false;
      rolleEin();
      mann.entferne();
      hier?.entferne();
      for (const d of Object.values(dienste)) d.entferne();
      tagbild?.entferne();
      for (const gruppe of bestand.values()) for (const m of gruppe) m.dispose();
      for (const w of wegwerfen) w.dispose();
      karte?.entferne();
      for (const s of schilder.children) (s.material.map.dispose(), s.material.dispose());
      maler.dispose();
      maler.forceContextLoss();
    },
  };
}
