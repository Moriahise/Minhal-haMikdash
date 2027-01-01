// Der Saal der Synagoge: Maße, Plätze, Wege und der Gang der Tora-Lesung. Reine Rechnung ohne Seite, geprüft in Node.
// Größe und Einrichtung nach dem Projekt Azara (moriahise.github.io/azara): 22 × 28 Meter, 71 Plätze, Bima in der Mitte, Aron
// mit Parochet. Genau so groß steht die Synagoge außen schon in jedem Viertel (plan.js, SYNAGOGE).
// Blatt des Saals in Ellen: Nullpunkt ist die Mitte der Bima, y = −28 die Wand mit dem Aron, x = rechts davon.
import { ELLE, HAUS } from './masse.js';
import { AM_BERG, nachWelt } from './jecheskel.js';
import { FELD, SYNAGOGE, VIERTEL, ausViertel, bauart } from './plan.js';
import { STAEDTE, karte } from './land.js';

const { PI, abs, atan2, cos, hypot, max, min, round, sin } = Math;
const weich = (u) => ((u = max(0, min(1, u))), u * u * (3 - 2 * u));

export const SAAL = {
  x: SYNAGOGE.b / 2 - 2, // innen bis zur Wand
  y: SYNAGOGE.t / 2 - 2,
  wand: 2,
  decke: SYNAGOGE.h - 9,
  laterne: { x: 14.5, y: 21.5, h: SYNAGOGE.h - 0.6 },
  tor: { halb: 3.2, h: 11 },
};
/** Empore an drei Seiten; die Treppe liegt hinter der Ostwand des Saals, neben dem Gang zum Tor */
export const EMPORE = { h: 13, x: 15.5, y: 22.5, vorn: -20 };
export const TREPPE = { x0: 17.4, x1: 21, y0: 4.5, y1: 24, loch: 13.5 };
export const SAEULEN = [-1, 1].flatMap((s) => [...[-18, -6, 6, 18].map((y) => [s * EMPORE.x, y]), [s * 5.5, EMPORE.y]]);
/** Zwölf Fenster (Orach Chajim 90:4): fünf an jeder Seite, zwei hinten. u = längs der Wand */
export const FENSTER = [
  ...[-1, 1].flatMap((s) => [-22, -11, 0, 11, 22].map((u) => ({ wand: s < 0 ? 'west' : 'ost', u, h0: s > 0 && !u ? 24 : 14.5, h1: 32 }))), // prettier-ignore
  ...[-11, 11].map((u) => ({ wand: 'sued', u, h0: 14.5, h1: 32 })),
].map((f) => ({ ...f, halb: 2.2 }));
export const BIMA = { l: 9.6, t: 9.4, h: 1.1, pult: { y: -1.3, h: 3.3 }, stufen: { halb: 1.7, y: 6.5 } };
export const ARON = {
  stufen: [[6.2, -21.8], [5.7, -22.4], [5.2, -23]], // prettier-ignore
  h: 1.2,
  halb: 4.1, // Öffnung
  hoch: 10.2,
  vorhang: -27.5,
};
/** 71 Sitze wie in Azara. Die Reihen an der Bima und der Gang zum Seitentor bleiben frei. */
export const SITZE = [];
for (let i = 0; i < 10; i++)
  for (const s of [-1, 1])
    for (let k = 0; k < 4; k++) {
      const y = -14.4 + 3.6 * i;
      if (abs(y) < 4 && !k) continue;
      if (i === 4 && s > 0) continue;
      SITZE.push({ x: s * (6.2 + 2.4 * k), y });
    }
/** Dein fester Platz: am Mittelgang, rechts */
export const PLATZ = SITZE.findIndex((p) => p.x === 6.2 && p.y > 14 && p.y < 15);
/** Die Ältesten sitzen vor dem Aron und blicken zum Volk (Rambam Tefilla 11:4) */
export const AELTESTE = [-1, 1].flatMap((s) => [8, 10, 12, 14].map((x) => ({ x: s * x, y: -22.6 })));

// ---------- Stehen und Gehen ----------
/** Höhe des Bodens; auf der Empore und der Treppe steht man nur an festen Halten */
export function stand(x, y) {
  if (abs(x) < BIMA.l / 2 && abs(y) < BIMA.t / 2) return BIMA.h;
  if (abs(x) < BIMA.stufen.halb && y > 0 && y < BIMA.stufen.y) return y < 5.3 ? 0.75 : 0.4;
  for (let i = 2; i >= 0; i--) if (abs(x) < ARON.stufen[i][0] && y < ARON.stufen[i][1]) return 0.4 * (i + 1);
  return 0;
}
/** Darf man von (vx, vy) nach (x, y)? */
export function frei(x, y, vx = x, vy = y) {
  const r = 0.5;
  if (abs(x) > SAAL.x - r || abs(y) > SAAL.y - r) return false;
  const kasten = (x0, x1, y0, y1) => x > x0 - r && x < x1 + r && y > y0 - r && y < y1 + r;
  for (const s of SITZE) if (kasten(s.x - 0.95, s.x + 0.95, s.y - 0.85, s.y + 1)) return false;
  for (const s of SAEULEN) if (hypot(x - s[0], y - s[1]) < 0.85 + r) return false;
  if (kasten(6.7, 15.3, -23.6, -21.6) || kasten(-15.3, -6.7, -23.6, -21.6)) return false; // Bänke der Ältesten
  if (kasten(TREPPE.x0, TREPPE.x1, TREPPE.y0, TREPPE.y1)) return false;
  if (kasten(TISCH.x - 2.4, TISCH.x + 2.4, TISCH.y - 2.6, TISCH.y + 2.6)) return false;
  if (kasten(-SAAL.x, -6, 26.6, 28) || kasten(6, 15, 26.6, 28)) return false; // Bücher
  if (kasten(-2, 2, BIMA.pult.y - 1, BIMA.pult.y + 0.6)) return false;
  if (y < ARON.vorhang + 1.4) return false;
  // Auf die Bima kommt man nur über ihre Stufen
  const oben = (a, b) => abs(a) < BIMA.l / 2 + r && abs(b) < BIMA.t / 2 + r,
    amAufgang = (a, b) => abs(a) < BIMA.stufen.halb && b > 2.5;
  return oben(x, y) === oben(vx, vy) || (amAufgang(x, y) && amAufgang(vx, vy));
}
/** Der Tisch zum Lernen, hinten links unter der Empore */
export const TISCH = { x: -18.2, y: 22.4, l: 2.4, t: 5.4, h: 1.6 };

// Wegpunkte im Saal und wie sie zusammenhängen; h = Höhe, wenn sie nicht am Boden liegen
const PUNKTE = {
  ost: [18.4, 0],
  rechts: [6.1, 0],
  rn: [6, -5.6],
  rs: [6, 5.6],
  rn2: [3.8, -5.6],
  rs2: [3.8, 5.6],
  nord: [0, -7],
  sued: [0, 8],
  aron: [0.9, -19.4],
  lade: [0.5, -24.4],
  auf: [0, 5.9],
  bima: [0.3, 2.7],
  gang: [3.6, 14.4],
  platz: [6.2, 14.3, -1.1], // man sitzt
  quer: [0, 21],
  hinten: [0, 25.4],
  ecke: [-13.6, 21],
  fuss: [19.2, 3.4],
  kopf: [19.2, 24.2, EMPORE.h],
  galerie: [17.6, 26, EMPORE.h],
  oben: [0.8, 26, EMPORE.h],
  empore: [0.8, 23.7, EMPORE.h],
};
const KANTEN =
  'ost-rechts rechts-rn rechts-rs rn-rn2 rn2-nord rs-rs2 rs2-sued nord-aron aron-lade sued-auf auf-bima sued-gang gang-platz gang-quer sued-quer quer-hinten quer-ecke ost-fuss fuss-kopf kopf-galerie galerie-oben oben-empore' // prettier-ignore
    .split(' ')
    .map((k) => k.split('-'));
const punkt = (k) => ((p) => [p[0], p[1], p[2] ?? stand(p[0], p[1])])(PUNKTE[k]);
/** Kürzester Weg als Punkte [x, y, h]; von und nach sind Namen aus PUNKTE */
export function weg(von, nach) {
  const best = { [von]: [0, [von]] },
    offen = [von];
  while (offen.length) {
    const k = offen.sort((a, b) => best[b][0] - best[a][0]).pop();
    if (k === nach) break;
    for (const e of KANTEN) {
      if (!e.includes(k)) continue;
      const n = e[0] === k ? e[1] : e[0],
        d = best[k][0] + hypot(...[0, 1, 2].map((i) => punkt(k)[i] - punkt(n)[i]));
      if (!best[n] || d < best[n][0]) ((best[n] = [d, [...best[k][1], n]]), offen.push(n));
    }
  }
  return best[nach][1].map(punkt);
}
/**
 * Von dort, wo man gerade steht, zu einem Punkt: erst zum nächsten Wegpunkt in gerader, freier Linie. null = kein Weg, man
 * steht dann gleich dort. fest = Höhe, wenn man sitzt oder oben steht.
 */
export function route(x, y, fest, nach) {
  const hier = fest ?? stand(x, y),
    offen = ([a, b]) => {
      const n = Math.ceil(hypot(a - x, b - y) / 0.4);
      for (let i = 1, p = [x, y]; i <= n; i++) {
        const q = [x + ((a - x) * i) / n, y + ((b - y) * i) / n];
        if (!frei(...q, ...p)) return false;
        p = q;
      }
      return true;
    };
  const nahe = Object.keys(PUNKTE)
    .map((k) => [hypot(...punkt(k).map((c, i) => c - [x, y, hier][i])), k])
    .filter(([d, k]) => d < 0.4 || (fest == null && !PUNKTE[k][2] && offen(PUNKTE[k])))
    .sort((a, b) => a[0] - b[0]);
  return nahe.length ? weg(nahe[0][1], nach) : null;
}
export const ort = punkt;
/** Ein Stück des Weges: u von 0 bis 1 → [x, y, h, Richtung] */
function auf(punkte, u) {
  const l = punkte.slice(1).map((p, i) => hypot(p[0] - punkte[i][0], p[1] - punkte[i][1])),
    lang = l.reduce((a, b) => a + b, 0);
  let s = max(0, min(1, u)) * lang,
    i = 0;
  while (i < l.length - 1 && s > l[i]) s -= l[i++];
  const [a, b] = [punkte[i], punkte[i + 1]],
    k = l[i] ? s / l[i] : 1,
    [x, y] = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  return [x, y, stand(x, y), atan2(b[1] - a[1], b[0] - a[0])];
}

// ---------- Wo die Synagoge steht ----------
/** Der heutige Ort des Berges, wie in ort.js */
const BERG = karte([35.2354, 31.778]);
const SEITEN = ['Norden', 'Nordosten', 'Osten', 'Südosten', 'Süden', 'Südwesten', 'Westen', 'Nordwesten'];
/** Die Synagoge in Jerusalem, in die man hineingeht: im Viertel der Mitte, am nächsten zum Platz mit dem Rosengarten */
export const IN_JERUSALEM = (() => {
  const v = VIERTEL.find((q) => !q.x && !q.y);
  return bauart(v.art)
    .synagogen.map(([a, b]) => ausViertel(v, a, b))
    .sort((p, q) => p[1] - q[1])[0];
})();
/** von = 'jerusalem', 'azara' (am Berg des Hauses) oder der Name einer Stadt der Blaupause → wohin der Aron zeigt und wo das Tor ist */
export function lageVon(von) {
  if (von === 'azara') {
    const [x, y] = nachWelt(AM_BERG.x, AM_BERG.y);
    return { von, name: 'Azara', tor: 'gegenueber', w: -PI / 2, km: (hypot(HAUS.x - x, HAUS.y - y) * ELLE) / 1000, seite: 'Westen', zum: 'zum Haus' }; // prettier-ignore
  }
  const s = STAEDTE.find((q) => q.id === von);
  if (!s) {
    const [x, y] = IN_JERUSALEM;
    return { von: 'jerusalem', name: 'Jerusalem', tor: 'seite', w: 0, km: (hypot(HAUS.x - x, HAUS.y - y) * ELLE) / 1000, seite: 'Norden', zum: 'zum Haus' }; // prettier-ignore
  }
  const [dx, dy] = [BERG[0] - s.x, BERG[1] - s.y], // Kilometer nach Osten und nach Süden
    w = atan2(dx, -dy);
  return { von, name: s.name.replace(/ \(.*/, ''), tor: 'gegenueber', w, km: hypot(dx, dy), seite: SEITEN[(round((w * 4) / PI) + 8) % 8], zum: 'nach Jerusalem' }; // prettier-ignore
}

// ---------- Die Lesung ----------
/**
 * Gezeigt wird immer derselbe Abschnitt: Schemot 25:2–40, das Heiligtum und seine Geräte. Der erste Vers steht nicht auf dem
 * Bild, weil er den Namen enthält. Einteilung eigene Annahme, jeder Aufruf mindestens drei Verse (Megilla 4:4).
 */
export const ABSCHNITTE = {
  schabbat: [
    [2, 9, '»Sie sollen mir ein Heiligtum machen, dass ich in ihrer Mitte wohne.«'],
    [10, 16, 'Die Lade: Holz, innen und außen mit Gold überzogen.'],
    [17, 22, 'Die Deckplatte mit den zwei Cheruwim.'],
    [23, 27, 'Der Tisch mit Leiste, Rahmen und Ringen.'],
    [28, 30, '»Auf den Tisch leg das Brot des Angesichts, immer vor mir.«'],
    [31, 36, 'Die Menora, aus einem Stück Gold getrieben.'],
    [37, 40, '»Sieh und mach sie nach ihrem Bild, das dir auf dem Berg gezeigt wird.«'],
  ],
  werktag: [
    [2, 5, 'Die Gabe: Gold, Silber und Kupfer, Wolle, Leinen und Holz.'],
    [6, 9, '»Sie sollen mir ein Heiligtum machen, dass ich in ihrer Mitte wohne.«'],
    [10, 16, 'Die Lade: Holz, innen und außen mit Gold überzogen.'],
  ],
};
const WER = ['ein Kohen', 'ein Levi', 'ein Jisrael'],
  WIEVIELTER = ['ersten', 'zweiten', 'dritten', 'vierten', 'fünften', 'sechsten', 'siebten'];
/** Sekunden: Vorhang, Zeigen der Schrift, Weg zur Bima, Lesen */
export const DAUER = { vorhang: 2.2, zeigen: 9, kommen: 4.5, lesen: 9, tuch: 3 };
/** Die Plätze derer, die aufgerufen werden */
const GERUFEN = [[2.4 + 6.2, 7.2], [-8.6, 7.2], [6.2, 10.8], [-6.2, 10.8], [8.6, 14.4], [-8.6, 14.4], [-6.2, 18]].map(([x, y]) => SITZE.findIndex((p) => hypot(p.x - x, p.y - y) < 0.1)); // prettier-ignore

/**
 * Der Gang der Lesung. Man ist der Diener der Synagoge, »Chasan HaKnesset« (Sota 7:7): Er nimmt die Rolle und bringt sie zurück.
 * stufe: zu → offen → arm → liegt → gezeigt → liest ⇄ gelesen → gerollt → zurueck → drin → zu
 */
export function erzeugeLesung({ ruhig = false, schabbat = false } = {}) {
  const L = {
    stufe: 'zu',
    ruf: 0,
    seit: 0, // Sekunden seit dem letzten Schritt
    vorhang: 0, // 1 = offen
    stehen: 0, // 1 = alle stehen
    tuch: 99,
    fertig: false,
    schabbat,
    get teile() {
      return ABSCHNITTE[L.schabbat ? 'schabbat' : 'werktag'];
    },
    /** So weit ist der laufende Abschnitt gelesen: 0 bis 1 */
    get gelesen() {
      return L.stufe === 'liest' ? max(0, min(1, (L.seit - DAUER.kommen) / DAUER.lesen)) : +(L.stufe === 'gelesen');
    },
    get teil() {
      return L.ruf ? L.teile[L.ruf - 1] : null;
    },
    /** Die Rolle ist gerade im Arm */
    get imArm() {
      return L.stufe === 'arm' || L.stufe === 'gerollt' || L.stufe === 'zurueck';
    },
    neu(schabbat = L.schabbat) {
      Object.assign(L, { stufe: 'zu', ruf: 0, seit: 99, tuch: 99, fertig: false, schabbat });
      if (ruhig) L.eile();
    },
    /** Was man hier tun kann: [[Handlung, Aufschrift]]; halt = 'aron' oder 'bima' */
    knoepfe(halt) {
      const s = L.stufe;
      if (halt === 'aron') {
        if (s === 'zu') return [['oeffne', L.fertig ? 'Noch einmal öffnen' : 'Die Parochet öffnen']];
        if (s === 'offen') return [['nimm', 'Die Rolle herausnehmen']];
        if (s === 'arm') return [['zurBima', 'Zur Bima tragen']];
        if (s === 'zurueck') return [['stelle', 'Die Rolle einstellen']];
        if (s === 'drin') return [['schliesse', 'Die Parochet schließen']];
      }
      if (halt === 'bima') {
        if (s === 'arm') return [['trage', 'Auf das Pult legen']];
        if (s === 'liegt') return [['zeige', 'Die Schrift zeigen']];
        if (s === 'gezeigt' || (s === 'gelesen' && L.ruf < L.teile.length)) return [['rufe', `Den ${WIEVIELTER[L.ruf]} aufrufen`], ...(s === 'gelesen' ? [['tuch', 'Das Tuch schwenken']] : [])]; // prettier-ignore
        if (s === 'gelesen') return [['rolle', 'Die Rolle schließen'], ['tuch', 'Das Tuch schwenken']]; // prettier-ignore
        if (s === 'gerollt') return [['bringe', 'Zurück zum Aron tragen']];
      }
      return [];
    },
    /** An welchem Halt es weitergeht */
    get ort() {
      return ['liegt', 'gezeigt', 'liest', 'gelesen', 'gerollt'].includes(L.stufe) ? 'bima' : 'aron';
    },
    tu(was) {
      const nach = { oeffne: 'offen', nimm: 'arm', trage: 'liegt', zeige: 'gezeigt', rufe: 'liest', rolle: 'gerollt', bringe: 'zurueck', stelle: 'drin', schliesse: 'zu' }; // prettier-ignore
      if (was === 'tuch') L.tuch = 0;
      else {
        if (was === 'rufe') L.ruf++;
        if (was === 'schliesse') L.fertig = true;
        if (was === 'oeffne') ((L.ruf = 0), (L.fertig = false));
        Object.assign(L, { stufe: nach[was], seit: 0 });
      }
      if (ruhig) L.eile();
    },
    /** Uhr weiterstellen; true, wenn von selbst etwas Neues begann */
    geh(dt) {
      L.seit += dt;
      L.tuch += dt;
      const auf = ['offen', 'arm', 'zurueck', 'drin'].includes(L.stufe) || (L.stufe === 'liegt' && L.seit < 4) ? 1 : 0,
        // Man steht, solange die Rolle getragen und gezeigt wird; zur Lesung darf man sitzen (Orach Chajim 146:4)
        steht = L.stufe !== 'zu' && !['liest', 'gelesen'].includes(L.stufe) && !(L.stufe === 'gezeigt' && L.seit > DAUER.zeigen); // prettier-ignore
      L.vorhang += max(-dt / DAUER.vorhang, min(dt / DAUER.vorhang, auf - L.vorhang));
      L.stehen += max(-dt / 1.2, min(dt / 1.2, +steht - L.stehen));
      if (L.stufe === 'liest' && L.seit >= DAUER.kommen + DAUER.lesen) {
        Object.assign(L, { stufe: 'gelesen', seit: 0 });
        return true;
      }
      return false;
    },
    /** Ohne Bewegung: alles sofort am Ziel */
    eile() {
      L.geh(40);
    },
    /** Was gerade geschieht, mit Quelle */
    get satz() {
      const wer = WER[min(2, L.ruf - 1)],
        t = L.teil;
      return {
        zu: L.fertig ? 'Die Rolle ist an ihrem Ort. Erst jetzt geht die Gemeinde (Orach Chajim 149:1)' : '',
        offen: 'Vor der Tora stehen alle auf (Kidduschin 33b)',
        arm: 'Man trägt die Rolle auf der rechten Seite (Orach Chajim 134:2)',
        liegt: 'Die Rolle liegt auf der Bima. Links der Vorleser; du stehst daneben, damit er nicht allein steht (Soferim 14:14)', // prettier-ignore
        gezeigt: 'Nach rechts, nach links, nach vorn und nach hinten: Alle sehen die Schrift (Soferim 14:14)',
        liest: t && `${L.ruf} von ${L.teile.length}, ${wer}: Schemot 25:${t[0]}–${t[1]}. ${t[2]}`,
        gelesen: t && `${L.ruf} von ${L.teile.length} gelesen: ${t[2]}`,
        gerollt: 'Wer die Rolle schließt, dem rechnet man an, was alle Leser zusammen bekommen (Megilla 32a)',
        zurueck: 'Die Edlen Jerusalems gingen der Rolle nach, um sie zu ehren (Soferim 14:14)',
        drin: 'Die Rolle steht wieder im Aron',
      }[L.stufe];
    },
  };
  L.neu(schabbat);
  return L;
}

// ---------- Die Gemeinde ----------
const zufall = (n) => ((n = sin(n * 127.1 + 11.7) * 43758.5453), n - Math.floor(n));
/** Auf der Empore: Plätze hinter dem Gitter */
const OBEN = [
  ...[-12, -9, -6, -3, 4.5, 7.5, 10.5].map((x) => ({ x, y: 24, w: -PI / 2 })),
  ...[-13, -8, -3, 2, 8, 13].map((y) => ({ x: -17, y, w: 0 })),
  ...[-13, -8, -3, 2, 8].map((y) => ({ x: 17, y, w: PI })),
];
/** Alle im Saal: [{ x, y, h, w, farbe, auf, geht, oben }]; auf: 0 = sitzt, 1 = steht. nacht: nur, wer noch lernt */
export function leute(L, t, nacht = false) {
  const aus = [],
    sitz = weich(L.stehen),
    dazu = (x, y, h, w, farbe, geht = false, auf = sitz, oben = false) => aus.push({ x, y, h, w, farbe, auf, geht, oben }); // prettier-ignore
  for (const [i, s] of [-1, 1].entries()) dazu(TISCH.x + s * 1.75, TISCH.y + s * 0.9, 0, s < 0 ? 0 : PI, zufall(i + 7), false, nacht ? 0 : sitz); // prettier-ignore
  if (nacht) {
    SITZE.forEach((p, i) => i !== PLATZ && zufall(i + 3) > 0.8 && dazu(p.x, p.y, 0, -PI / 2 + sin(t * 0.9 + i * 1.7) * 0.05, zufall(i + 40), false, 0)); // prettier-ignore
    return aus;
  }
  const aktiv = L.stufe === 'liest' || L.stufe === 'gelesen' ? GERUFEN[L.ruf - 1] : -1,
    vorher = L.stufe === 'liest' && L.ruf > 1 ? GERUFEN[L.ruf - 2] : -1;
  SITZE.forEach((p, i) => {
    if (i === PLATZ || (!L.schabbat && zufall(i) > 0.62 && !GERUFEN.includes(i))) return;
    const farbe = zufall(i + 40),
      platz = [p.x, p.y, 0];
    if (i === aktiv || i === vorher) {
      // Aus der Reihe in den Mittelgang und über die Stufen neben das Pult; zurück denselben Weg
      const hin = [platz, [p.x, p.y - 1.5, 0], [Math.sign(p.x) * 3.4, p.y - 1.5, 0], [0.4, 8, 0], [0.6, 5.9, 0], [1.3, 4.4, 0], [2.8, 2.6, 0], [2.75, -0.8, 0]], // prettier-ignore
        u = L.stufe === 'gelesen' ? 1 : L.seit / DAUER.kommen;
      const [x, y, h, w] = auf(i === aktiv ? hin : hin.reverse(), weich(u)),
        da = i === aktiv && u >= 1;
      if (i === aktiv || u < 1) return dazu(x, y, h, da ? -PI / 2 - 0.5 : w, farbe, !da, 1);
    }
    const nick = sin(t * 0.9 + i * 1.7) * 0.05;
    dazu(p.x, p.y, 0, -PI / 2 + nick, farbe);
  });
  AELTESTE.forEach((p, i) => dazu(p.x, p.y, 0, PI / 2 + sin(t * 0.7 + i) * 0.06, 0.05 + 0.1 * (i % 2)));
  OBEN.forEach((p, i) => (L.schabbat || i % 2) && dazu(p.x, p.y, EMPORE.h, p.w, zufall(i + 90), false, sitz, true));
  // Der Vorleser: bei der Lesung auf der Bima, sonst in der ersten Reihe der Ältesten
  if (L.ort === 'bima') dazu(-2.75, -0.8, BIMA.h, -PI / 2 + 0.45 + sin(t * 1.3) * 0.03, 0.9, false, 1);
  return aus;
}
/** Wie die Rolle auf der Bima steht: gehoben (0 bis 1) und wohin die Schrift blickt (Drehung um die Hochachse) */
export function gezeigt(L) {
  if (L.stufe !== 'gezeigt' || L.seit >= DAUER.zeigen) return { hoch: 0, dreh: 0 };
  const u = L.seit / DAUER.zeigen,
    hoch = weich(u / 0.14) * (1 - weich((u - 0.88) / 0.12)),
    // erst nach rechts, dann nach links, nach vorn und zuletzt nach hinten
    ziele = [0, -PI / 2, PI / 2, PI, 0],
    k = max(0, min(3.999, ((u - 0.1) / 0.8) * 4)),
    i = Math.floor(k);
  return { hoch, dreh: ziele[i] + (ziele[i + 1] - ziele[i]) * weich((k - i) * 1.6) };
}
/** Himmelsrichtung im Blatt des Saals, aus der die Sonne kommt: Vormittag, Südosten */
export const sonneIm = (w) => {
  const a = PI - 0.86 - w; // 0 = Norden des Blattes
  return [sin(a) * 1985, 2200, -cos(a) * 1985];
};
