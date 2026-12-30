// Wer in den Kammern ist, wenn man zu Fuß in ihre Nähe kommt: Schlafende im Beit HaMoked, der Sanhedrin in der Gasit,
// Arbeitende in den übrigen Kammern. Von außen sieht man in die Räume nicht hinein; dort wird nichts davon gezeichnet.
// Wer wo sitzt, liegt oder arbeitet und zu welcher Stunde, ist Annahme; die Quellen stehen bei jeder Gruppe.
import { GASIT, SITZE, imNorden } from './kammern.js';
import { ASARA, HOEHE, MOKED, NASHIM } from './masse.js';

const M = ASARA.mitte,
  Z = HOEHE.kohanim,
  { PI, abs, cos, sin, atan2, hypot } = Math,
  OST = PI / 2,
  WEST = -PI / 2,
  NORD = PI,
  SUED = 0,
  NAH = 46; // Ellen: So weit entfernt beginnt man, jemanden zu sehen
const WOLLE = ['#8f7d63', '#6f7d86', '#a08a6a', '#7a6a5a', '#93815f', '#5f6c74'];

/** Schlafplätze [x, y, Höhe über dem Boden, Richtung zum Kopf]; die Feuerstelle liegt in der Mitte, die Tür im Norden */
const AELTESTE = [
    [26.1, -24.35, 1, OST],
    [29.9, -23.05, 0.5, WEST],
    [43.9, -24.35, 1, WEST],
    [40.1, -23.05, 0.5, OST],
  ],
  JUNGE = [
    [42.4, -18.9, 0, WEST],
    [40.9, -17.2, 0, WEST],
    [38.2, -15.8, 0, OST],
    [28.1, -19.4, 0, OST],
    [33.4, -15.8, 0, WEST],
  ];

/** Sein Gewand auf der Marmorplatte, unter der die Schlüssel hängen (Middot 1:9) */
function gewandAufDerTafel(m) {
  const [x, y] = MOKED.tafel;
  m.box(x - 0.62, y - 0.62, Z + 0.05, 1.24, 1.24, 0.1, '#6f7d86', 10);
}
function legeHin(m, id, [a, b, hub, kopf], nr, alt, zeit) {
  // Er liegt auf der Seite: nicht auf dem Rücken und nicht auf dem Gesicht (Berachot 13b; Nidda 14a).
  m.fuege('agenten', {
    modell: alt ? 'gelehrter' : 'pilger',
    id,
    x: a,
    y: b,
    z: Z + hub + 0.5,
    k: 1,
    clip: 'Idle',
    dreh: sin(kopf) > 0 ? NORD : SUED,
    props: [],
    roll: PI / 2,
    schlaeft: true,
    takt: 0,
    phase: 0,
    gleich: true,
  });
  m.haenge(bettzeug(m, id, [a, b, hub, kopf], nr, alt, sin((zeit / 5 + nr * 0.37) * 2 * PI)));
}
/**
 * Ein Lager der gemeinsamen Nacht (oberflaechen/erleben/raumart-moked.js)
 * @param o.bett { x, y, hub, kopf } aus kern/rollen/mokedraum.js; da = es liegt jemand darin; selbst = man selbst, von dem man
 *   nur Matte und Kleider sieht
 */
export function lieger(m, { nr, bett: { x, y, hub, kopf }, alt, platte, da, selbst, zeit }) {
  const bett = [x, y, hub, kopf > 0 ? OST : WEST];
  if (platte && da) gewandAufDerTafel(m);
  if (da && !selbst) return legeHin(m, 7600 + nr, bett, nr, alt, zeit);
  if (!alt && !platte) matte(m, bett, nr);
  if (da) kleider(m, bett, alt);
}

/**
 * @param m Netz der bewegten Schicht   @param ort [x, y] des Gehenden
 * @param o { zeit, h, kammern, morgen, abend, nacht, ruhetag, issru, jk, erev }: Stunden aus der Tagesordnung
 */
export function kammerleben(m, [x, y], o) {
  const { zeit, h, kammern = 'mischna' } = o,
    nah = (a, b) => hypot(x - a, y - b) < NAH,
    figur = (modell, id, a, b, z, dreh, clip = 'Idle', mehr = {}) =>
      m.fuege('agenten', { modell, id, x: a, y: b, z, k: 1, clip, dreh, props: [], ...mehr });
  const hoch = h > o.morgen && h < o.abend, // vom Tamid des Morgens bis zum Tamid des Nachmittags
    werktag = !o.ruhetag;

  // ---- Beit HaMoked ----
  if (nah(35, -16) && !o.leer && (o.wach || h < o.auf || h > o.nacht)) schlafende();
  if (nah(48, -10) && o.erev && h > o.morgen && h < o.abend) {
    // Haus Garmu; gebacken wird am Vorabend des Schabbat (Menachot 11:2; 11:9)
    figur('arbeiter', 7701, 48.2, -11.4, Z, NORD, 'Work', { barfuss: true });
    figur('arbeiter', 7702, 47, -7.4, Z, OST + 0.3, 'Work', { barfuss: true });
  }

  /** »Die Ältesten des Beit Aw schlafen dort, und die Schlüssel der Asara sind in ihrer Hand« (Middot 1:8) */
  function schlafende() {
    AELTESTE.forEach((p, i) => liegt(7600 + i, p, i, true));
    if (o.wach) return; // Die Jungen sind schon aufgestanden (Tamid 1:2)
    // »und die jungen Kohanim, jeder sein Bettzeug auf der Erde«
    JUNGE.forEach((p, i) => liegt(7610 + i, p, i + 2, false));
    // »Er legte sein Gewand auf die Tafel und schlief darauf« (Middot 1:9)
    const [tx, ty] = MOKED.tafel;
    gewandAufDerTafel(m);
    liegt(7620, [tx - 1.6, ty, 0.08, OST], 1, false);
  }
  function liegt(id, bett, nr, alt) {
    legeHin(m, id, bett, nr, alt, zeit);
  }

  // ---- Kammern der Asara ----
  const lage = (id) => {
    const n = imNorden(id, kammern);
    return {
      y: (t) => (n ? -t : ASARA.y1 + t),
      /** Blick in Richtung (dx, dt); t nach außen */
      d: (dx, dt) => atan2(dx, n ? -dt : dt),
    };
  };
  const vorn = [150, imNorden('gola', kammern) ? -9 : 144],
    hinten = [150, imNorden('gola', kammern) ? 144 : -9];
  if (nah(...vorn) || nah(168, vorn[1])) {
    const g = lage('gasit');
    if (hoch && werktag) sanhedrin(g);
    // »Vom Brunnen der Gola und vom großen Brunnen füllt man mit dem Rad am Schabbat« (Eruwin 10:14)
    if (hoch) figur('kohen', 7705, 147.3, g.y(8), Z, g.d(0.6, 1), 'Work');
    // Sieben Tage vor Jom Kippur wohnt der Kohen Gadol in der Kammer der Parhedrin, und Älteste lesen mit ihm (Joma 1:1–3).
    if (o.absonderung) {
      figur('kohen_gadol_weiss', 7706, 142.7, g.y(9.4), Z, g.d(0.2, -1));
      figur('gelehrter', 7707, 139.4, g.y(9.6), Z, g.d(1, 0), 'Idle', { props: ['rolle'] });
      figur('gelehrter', 7708, 138.7, g.y(11.6), Z, g.d(1, -0.4), 'Idle');
    }
  }
  if ((nah(...hinten) || nah(172, hinten[1])) && hoch) {
    const s = lage('melach');
    if (werktag) {
      figur('kohen', 7710, 144.4, s.y(5), Z, s.d(1, 0), 'Work');
      figur('kohen', 7711, 159.2, s.y(8.6), Z, s.d(1, 0), 'Work');
    }
    figur('kohen', 7712, 172.7, s.y(8.6), Z, s.d(1, 0), 'Work');
    figur('kohen', 7713, 176.4, s.y(10), Z, s.d(-1, 0), 'Work');
  }
  if (nah(100, 143) && hoch) figur('kohen', 7714, 103.4, ASARA.y1 + 9, Z, WEST, 'Idle');

  // Pinchas kleidet die Kohanim ein; die Osei Chawitin backen morgens früh (Tamid 1:3; Menachot 4:5)
  const zj = HOEHE.jisrael;
  if (nah(184, M - 24) && h > o.auf && h < o.abend + 2) figur('kohen', 7720, 185, M - 21.6, zj, NORD - 0.9, 'Work');
  if (nah(184, M + 24) && h > o.auf && h < o.morgen + 1.5) {
    figur('kohen', 7721, 184.4, M + 20.4, zj, OST, 'Work');
    figur('kohen', 7722, 184.4, M + 26, zj, OST, 'Work');
  }

  // ---- Ezrat Naschim ----
  const zn = HOEHE.nashim;
  if (!hoch || !werktag) return;
  if (nah(302, 31)) {
    // Kohanim mit einem Makel prüfen das Holz (Middot 2:5); sie dienen nicht und tragen keine Dienstgewänder.
    figur('arbeiter', 7730, 300.6, 27.6, zn, SUED, 'Work', { barfuss: true });
    figur('arbeiter', 7731, 303, 31.6, zn, SUED, 'Work', { barfuss: true });
  }
  if (nah(305, 122)) {
    figur('pilger', 7732, 298, 118.6, zn, SUED, 'Work', { barfuss: true });
    figur('pilger', 7733, 290.7, 112.4, zn, OST, 'Sit', { barfuss: true });
    figur('arbeiter', 7734, 303.4, 127.6, zn, SUED, 'Work', { barfuss: true });
  }
  if (nah(217, 114)) figur('levi', 7735, 217, 112.6, zn, SUED, 'Work');
  if (nah(NASHIM.x0 + 12, 30)) figur('pilger', 7736, 193.6, 33, zn, OST, 'Sit', { barfuss: true });

  /**
   * »Der Sanhedrin war wie eine halbe runde Tenne, damit sie einander sehen« (Sanhedrin 4:3). Einundsiebzig sind es; nie
   * sitzen weniger als dreiundzwanzig (Sanhedrin 37a; Rambam, Sanhedrin 3:2). Gezeigt sind sechsunddreißig.
   */
  function sanhedrin(g) {
    const [cx, ct] = GASIT.rund;
    let id = 7640;
    SITZE.zahl.forEach((n, k) => {
      for (let i = 0; i < n; i++) {
        if (k === 2 ? i % 3 !== 1 : k > 2) continue;
        const w = PI / 2 + ((i + 0.5) / n) * PI,
          r = SITZE.innen + k * SITZE.tief + 0.42;
        figur(
          'gelehrter',
          id++,
          cx + cos(w) * r,
          g.y(ct + sin(w) * r),
          Z + k * SITZE.stufe,
          g.d(-cos(w), -sin(w)),
          'Sit',
        );
      }
    });
    // »Zwei Schreiber der Richter stehen vor ihnen«; vor ihnen sitzen Schüler in drei Reihen (Sanhedrin 4:3–4)
    for (const t of [ct - 2.9, ct + 2.9])
      figur('gelehrter', id++, cx + 2.2, g.y(t), Z, g.d(-1, 0), 'Work', { props: [] });
    figur('gelehrter', id++, cx + 1, g.y(ct), Z, g.d(-1, 0), 'Idle');
  }
}

const lager = new Map();
/**
 * Decke, Matte und Gewänder eines Schlafenden als fertige Ecken. Gebaut wird einmal, ein- und ausgeatmet; danach rücken
 * nur noch die Ecken dazwischen, die der Atem (−1 … 1) bewegt.
 */
function bettzeug(m, id, ort, nr, alt, atem) {
  let l = lager.get(id);
  if (!l) {
    const [aus, ein] = [-1, 1].map((w) => {
      const n = new m.constructor();
      bette(n, ort, nr, alt, w);
      return Float32Array.from(n.data);
    });
    l = { aus, ein, ecken: aus.slice(), wo: [] };
    aus.forEach((v, i) => v !== ein[i] && l.wo.push(i));
    lager.set(id, l);
  }
  const u = (atem + 1) / 2;
  for (const i of l.wo) l.ecken[i] = l.aus[i] + (l.ein[i] - l.aus[i]) * u;
  return l.ecken;
}
function bette(m, [a, b, hub, kopf], nr, alt, atem) {
  const z = Z + hub,
    s = sin(kopf); // Kopf nach Osten (+1) oder Westen (−1)
  if (!alt && hub < 0.05) matte(m, [a, b, hub, kopf], nr);
  decke(m, a, b, z, s, nr, alt, atem * 0.025);
  kleider(m, [a, b, hub, kopf], alt);
}
function matte(m, [a, b, hub, kopf], nr) {
  const s = sin(kopf);
  m.box(Math.min(a - 0.3 * s, a + 3.9 * s), b - 0.62, Z + hub, 4.2, 1.24, 0.14, ['#b9a47e', '#a99572', '#c4b08a'][nr % 3], 10); // prettier-ignore
}
function kleider(m, [a, b, hub, kopf], alt) {
  const z = Z + hub,
    s = sin(kopf);
  // »Sie ziehen die heiligen Gewänder aus, falten sie und legen sie unter ihre Köpfe« (Tamid 1:1), nach der Gemara
  // (Joma 69a; Bartenura) neben den Kopf: Im Gürtel ist Wolle mit Leinen.
  const [gx, gy] = alt ? [a + 3.15 * s, b + 0.42 * s] : [a + 4.15 * s, b],
    [w, d] = alt ? [0.62, 0.44] : [0.7, 0.8];
  for (let i = 0; i < 3; i++)
    m.box(gx - w / 2, gy - d / 2 + i * 0.03, z + i * 0.13, w, d, 0.12, i % 2 ? '#efeadc' : '#faf8f1', 10);
  m.box(gx - w / 2 - 0.01, gy - 0.1, z + 0.39, w + 0.02, 0.2, 0.03, '#7c2a5e', 10);
}
/** Decke von den Füßen bis über die Schulter; sie hebt und senkt sich mit dem Atem. Auf den Stufen (alt) ist sie schmal. */
function decke(m, a, b, z, s, nr, alt, atem) {
  const farbe = WOLLE[nr % WOLLE.length],
    laengs = [-0.4, -0.3, 0, 0.5, 1, 1.45, 1.85, 2.15, 2.36, 2.48],
    hoch = [0.02, 0.62, 0.88, 0.96, 1.16, 1.36 + atem, 1.36 + atem * 1.6, 1.26 + atem, 1.12, 0.94],
    breit = [0.8, 0.95, 1, 0.98, 0.98, 0.96, 0.92, 0.84, 0.66, 0.42],
    n = 16,
    punkt = (i, j) => {
      const w = (j / n) * PI,
        c = cos(w),
        falte = 1 + 0.03 * sin(j * 1.9 + i * 1.7 + nr);
      // Er blickt nach −s (Süden +): Dort liegen die Arme und Füße, dort ist die Decke weiter.
      const weite = (c > 0 ? 0.58 : alt ? 0.7 : 0.9) * breit[i] * falte;
      return [a + laengs[i] * s, z + sin(w) ** 0.5 * hoch[i] * falte, b + Math.sign(c) * abs(c) ** 0.7 * s * weite];
    };
  for (let i = 0; i + 1 < laengs.length; i++)
    for (let j = 0; j < n; j++) {
      const w = ((j + 0.5) / n) * PI,
        zu = i === 0 ? -1 : i > laengs.length - 4 ? 0.8 : 0;
      m.quad(punkt(i, j), punkt(i + 1, j), punkt(i + 1, j + 1), punkt(i, j + 1), farbe, 10, [
        zu * s,
        sin(w),
        cos(w) * s,
      ]);
    }
}
