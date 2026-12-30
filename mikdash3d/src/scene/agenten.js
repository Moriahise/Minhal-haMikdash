// Übersetzt die Rollen und Zustände der Simulation in Figurenaufträge für die GLB-Darstellung.
import { DREI } from './mesh3d.js';

const MODELL = {
  priest: 'kohen',
  priestguard: 'kohen',
  gadol: 'kohen_gadol',
  gadolweiss: 'kohen_gadol_weiss',
  levi: 'levi',
  singer: 'levi',
  musician: 'levi',
  leviguard: 'levi',
  worker: 'arbeiter',
  guard: 'arbeiter',
  judge: 'gelehrter',
  scholar: 'gelehrter',
  scribe: 'gelehrter',
  visitor: 'pilger',
};
const INSTRUMENT = {
  kinor: ['PlayInstrument', 'kinor'],
  lyre: ['PlayInstrument', 'kinor'],
  nevel: ['PlayInstrument', 'nevel'],
  harp: ['PlayInstrument', 'nevel'],
  chalil: ['PlayFlute', 'chalil'],
  flute: ['PlayFlute', 'chalil'],
  tziltzal: ['PlayCymbals', 'zelazal'],
  zelazal: ['PlayCymbals', 'zelazal'],
  cymbal: ['PlayCymbals', 'zelazal'],
  cymbals: ['PlayCymbals', 'zelazal'],
  trumpet: ['Trumpet', 'chazozra'],
  chatzotzrot: ['Trumpet', 'chazozra'],
  chazozra: ['Trumpet', 'chazozra'],
};
const TRAGEN = {
  basket: 'korb',
  scroll: 'rolle',
  pan: 'machta',
  lantern: 'fackel',
};
/** Ist für diese Rolle ein GLB-Modell geladen? Sonst wird es geholt, und solange steht die schematische Figur da. */
function modellBereit(name) {
  const f = DREI.renderer?.figuren;
  if (!f || f.modelle[name]) return !!f;
  f.hole(name);
  return false;
}
/** @returns true, wenn die Figur als GLB gezeichnet wird */
function figur3(m, a, x, y, z, state, size, seated) {
  let modell = MODELL[a.role] || 'pilger';
  // Pilgerfamilien: Ein Teil der Besucher sind Frauen. Tragende und handelnde Rollen bleiben unverändert.
  if (
    a.role === 'visitor' &&
    a.frau !== false &&
    (a.frau || (!state?.working && !state?.carry && a.id % 5 === 2 && a.id < 1000))
  )
    modell = 'pilgerin';
  if (a.weiss) modell = 'kohen_gadol_weiss';
  if (!modellBereit(modell)) return false;
  let clip = seated ? 'Sit' : 'Idle',
    dreh = a.dreh;
  const props = [];
  if (a.instrument && INSTRUMENT[a.instrument] && !state?.moving) {
    const [c, p] = INSTRUMENT[a.instrument];
    clip = c;
    props.push(p);
    if (dreh === undefined) dreh = -Math.PI / 2; // Duchan: Blick nach Westen zum Altar
  } else if (a.clip) clip = a.clip;
  else if (!seated) {
    const traegt = state?.carry && TRAGEN[state.step?.prop];
    if (traegt) {
      props.push(traegt);
      clip = state.moving ? 'Carry' : 'CarryIdle';
    } else if (state ? state.moving : true) clip = 'Walk';
    else if (a.role === 'singer') {
      clip = state.working ? 'Sing' : 'Idle';
      if (dreh === undefined) dreh = -Math.PI / 2;
    } else if (state.working) clip = 'Work';
  }
  if (a.prop) props.push(...[].concat(a.prop));
  // Sandalen nur außerhalb: Kohanim dienen barfuß, und auf dem Tempelberg trägt niemand Schuhe (Berachot 9:5).
  if (!a.barfuss && !['kohen', 'kohen_gadol', 'kohen_gadol_weiss', 'levi'].includes(modell)) props.push('sandalen');
  m.fuege('agenten', {
    modell,
    id: a.id,
    x,
    y,
    z,
    k: size,
    clip,
    dreh,
    props,
    gewand: a.gewand,
    takt: a.takt,
    phase: a.phase,
    neige: a.neige,
    jung: a.jung,
  });
  return true;
}
/** Ein Instrument neben einer Figur wird ihr in die Hand gegeben. */
function spieler3(m, art, x, y) {
  const a = m.agenten?.at(-1),
    i = INSTRUMENT[art];
  if (!a || !i || Math.hypot(a.x - x, a.y - y) > 2 * a.k) return false;
  a.clip = i[0];
  a.modell = 'levi';
  a.props = [i[1]];
  a.dreh ??= -Math.PI / 2;
  return true;
}
/** Tier als GLB; dreh 0 = Blick nach Süden, π/2 = nach Osten (Grundrichtung in 13.1). */
function tier3(
  m,
  modell,
  x,
  y,
  z,
  k,
  { dreh = Math.PI / 2, gewand = '#ffffff', clip = 'Walk', liegt = false, id = 0, roll, neige } = {},
) {
  if (!modellBereit(modell)) return false;
  m.fuege('agenten', {
    modell,
    id: 9000 + id,
    x,
    y,
    z: z + (liegt ? 0.35 * k : 0),
    k,
    clip: liegt ? 'Idle' : clip,
    takt: liegt ? 0 : undefined,
    dreh,
    roll: roll ?? (liegt ? Math.PI / 2 : 0),
    ...(neige && { neige }),
    props: [],
    gewand,
    gleich: true,
  });
  return true;
}
/** Goldene oder weiße Gewänder: letzter Kleiderwechsel im Ablauf bis zum aktuellen Dienst. */
function gewandJomKippur(liste, ev) {
  let weiss = false;
  for (const e of liste) {
    if (/Bigdei Lavan/.test(e.desc)) weiss = true;
    if (/Bigdei Zahav/.test(e.desc)) weiss = false;
    if (e === ev) break;
  }
  return weiss;
}
export { gewandJomKippur, figur3, spieler3, tier3, modellBereit, INSTRUMENT };
