// Erklärung zum Bild: sagt immer das, was der Betrachter gerade sieht, kurz für die Karte und ausführlich für »Mehr«.
// Vorrang: Raum innen > Schritt eines Themas > Dienst am gezeigten Ort > Ort.
// Texte und Quellen kommen aus den Daten des Bestands; src/daten/stellen.js ergänzt nur genaue Stellen und Fehlendes.
// Alles wird über textContent gesetzt, nie als HTML.
import './erklaerung.css';
import { BLATTNAME, blaetterZumDienst, seitenZumDienst } from '../daten/ausarbeitungen.js';
import { ZEITEN, ZUM_DIENSTBLATT, ZUM_THEMA, bildzeit, geltung, ladeGeltung, wahl } from '../daten/geltung.js';
import { zerlege } from '../daten/quellenangabe.js';
import { STELLEN } from '../daten/stellen.js';
import { BIK_SPECIES, BIK_STAGES, LAND_REGIONS, LAND_SITE_BY_ID, bikkurimEligibility, country } from '../data/orte.js';
import { PARA_STAGES } from '../data/para.js';
import { ROOM_BY_ID } from '../data/raeume.js';
import { RITUAL_SCOPES, ritual, ritualPhase, ritualStepData } from '../data/riten.js';
import { mikdash } from '../mikdash/ansicht.js';
import { kammerBei, kammerliste } from '../mikdash/kammern.js';
import { imMoked, stufe } from '../mikdash/kedusha.js';
import { geraetVor } from '../mikdash/geraete.js';
import { BLICKE, ORT, ORTE } from '../mikdash/orte.js';
import { bikPhase } from '../scene/bikkurim3d.js';
import { GEO_BY_ID } from '../scene/gelaende.js';
import { LANDSCAPE_PRESETS, landscape } from '../scene/landschaft.js';
import { ANSICHT } from '../scene/mesh3d.js';
import { activeIndex, events, plan } from '../simulation/engine.js';
import { roomView, selectedFixture } from '../ui/raumpanel.js';
import { erzeugeZeitwahl, zeichneZeit } from './geltungstafel.js';
import { erzeugeMenue, schliesseAlle } from './menue.js';

export { zerlege };

const ANNAHME = 'Annahme';
const KEINE_STELLE = /Modellergänzung|schematisch|Orientierungsort|gestalterisch/i;

/**
 * Quellen zu einem Eintrag. Genaue Stellen aus stellen.js ersetzen pauschale Angaben; genaue Angaben bleiben.
 * nurErsatz: Der Eintrag gehört zum größeren Ganzen (Raum einer Einrichtung), nur pauschale Angaben werden ersetzt.
 */
function quellen(angabe, eintrag, nurErsatz) {
  const alt = zerlege(angabe).filter((q) => !KEINE_STELLE.test(q.text)),
    neu = (eintrag?.stellen || []).map(([text, vermerk]) => ({ ...zerlege(text)[0], vermerk }));
  const ersatz = nurErsatz ? neu.filter((n) => alt.some((a) => a.pauschal && a.buch === n.buch)) : neu;
  const bleibt = alt.filter((a) =>
    a.pauschal
      ? !(nurErsatz ? ersatz.some((n) => n.buch === a.buch) : neu.length)
      : !ersatz.some((n) => n.adresse === a.adresse),
  );
  // Beruht der Text auf einem Fundbericht (nur fremde Seiten genannt), steht dieser vor der ergänzten Stelle.
  const bericht = bleibt.some((q) => q.adresse) && !bleibt.some((q) => q.buch) && !alt.some((q) => q.buch);
  return bericht ? [...bleibt, ...ersatz] : [...ersatz, ...bleibt];
}
/** »Middot 2:3; 3:7«: höchstens zwei Stellen für die Karte */
function quelleKurz(liste) {
  if (!liste.length) return ANNAHME;
  const [a, b] = liste,
    // »Israel Antiquities Authority · Jerusalem, Lower Aqueduct (2014)«: die Stelle genügt, der Titel steht in »Mehr«
    eins = a.text.length > 38 ? a.text.split(' · ')[0] : a.text;
  if (!b) return eins;
  const beide =
    a.buch && a.buch === b.buch && a.name === b.name && b.stelle ? `${a.text}; ${b.stelle}` : `${a.text}; ${b.text}`;
  return beide.length <= 38 ? beide : eins;
}

// ---------- Texte ----------
const IST_ANNAHME =
  /schematisch|modell|illustrativ|symbol|entwurf|gestalterisch|ergänzung|annahme|angenommen|vereinfacht|ungefähr|nicht (?:belegt|überliefert|archäologisch)|verdichtet|lernansicht|keine festgelegte|rekonstruiert/i;
/** Teilt in Sätze; »15. Adar«, »z. B.« und »ca.« trennen nicht */
export function saetze(text) {
  const erg = [];
  let rest = '';
  for (const s of String(text || '')
    .replace(/\s+/g, ' ')
    .trim()
    .match(/[^.!?]*(?:[.!?]+[»«“”"’)]*(?=\s|$)|[.!?]+|$)/g) || []) {
    rest += s;
    if (!/[.!?][»«“”"’)]*$/.test(rest) || /(?:^|\s|\()(?:\d{1,3}|[a-zA-ZÄÖÜ]|ca|bzw|usw|vgl|Nr|Ps)\.$/.test(rest))
      continue;
    erg.push(rest.trim());
    rest = '';
  }
  if (rest.trim()) erg.push(rest.trim());
  // Ein Punkt mitten im Wort (2.5) hat nicht getrennt; ein klein beginnender Rest gehört zum Satz davor.
  return erg.reduce((a, s) => {
    if (a.length && /^[a-zäöü]/.test(s)) a[a.length - 1] += ' ' + s;
    else a.push(s);
    return a;
  }, []);
}
/**
 * Trennt Sachliches von Sätzen über das Modell. Beginnt ein Satz mit »Sie« oder »Dort«, gehört er zu seinem Vorgänger;
 * sonst stünde er ohne Bezug da.
 */
function teile(text) {
  const sachlich = [],
    modell = [];
  let zuletzt = sachlich;
  for (const s of saetze(text)) {
    const haengtAn = /^(?:Er|Sie|Es|Ihre?|Seine?|Dies\w*|Dort|Dabei|Dafür|Deren|Dessen)\b/.test(s);
    zuletzt = IST_ANNAHME.test(s) || (haengtAn && zuletzt === modell) ? modell : sachlich;
    zuletzt.push(s);
  }
  return { sachlich, modell };
}
/** So viel passt in zwei Zeilen der Karte (390 px breit, 14 px Schrift) */
const LAENGE = 90;
const geschlossen = (s) =>
  [
    ['»', '«'],
    ['„', '“'],
    ['(', ')'],
  ].every(([auf, zu]) => s.split(auf).length <= s.split(zu).length);
/** Kürzt am Satzende; ist schon der erste Satz zu lang, an einer Satzpause, sonst zwischen zwei Wörtern. */
export function kuerze(text, laenge = LAENGE) {
  const { sachlich, modell } = teile(text),
    [erster, ...weitere] = sachlich.length ? sachlich : modell;
  if (!erster) return '';
  if (erster.length <= laenge) {
    let erg = erster;
    for (const s of weitere) {
      if (erg.length + s.length + 1 > laenge) break;
      erg += ' ' + s;
    }
    return erg;
  }
  const s = erster.slice(0, laenge - 1);
  let ende = 0;
  for (const m of s.matchAll(/[,;:] | [–·] /g))
    if (m.index > laenge * 0.45 && geschlossen(s.slice(0, m.index))) ende = m.index;
  ende ||= s.lastIndexOf(' ');
  return s.slice(0, ende > 0 ? ende : s.length).replace(/[\s,;:–·(»„]+$/, '') + '\u00a0…'; // nie allein in einer Zeile
}

// ---------- Was ist im Bild? ----------
// Dienste liegen an Stellen (event.site): Lage in Ellen [Ost, Süd] und Orte, an denen man den Dienst selbst sieht
const STAETTEN = {
  altar: [149, 74, 'altar', 'kewesch', 'ringe'],
  heichal: [66, 67, 'heichal', 'tor', 'menora', 'schulchan', 'ketoret', 'parochet'],
  inner: [50, 67, 'heichal', 'parochet'],
  levi: [174, 67, 'duchan'],
  water: [121, 104, 'kijor'],
  gazit: [168, 145, 'gasit'],
  moked: [35, -13, 'moked'],
  animals: [35, -13, 'moked'],
  women: [262, 67, 'nashim', 'stufen'],
  wood: [307, 20, 'ezim'],
  stock: [122, 139],
  roofbath: [156, -9, 'parwa'],
  watch: [122, -6, 'nizoz', 'moked'],
};
// Was ein fester Blick zeigt; sonst gilt der Ort, der dem Mittelpunkt des Bildes am nächsten liegt
const BLICKORT = {
  heichal: 'heichal',
  altar: 'altar',
  innen: 'heichal',
  duchan: 'duchan',
  nashim: 'nashim',
  tore: 'chulda',
};
const GESPIEGELT = new Set(['gazit', 'roofbath', 'gasit', 'parwa']); // Kammern nach Rambam auf der anderen Seite
const suedlich = (id, y) => (GESPIEGELT.has(id) && mikdash.kammern === 'rambam' ? 135 - y : y);

/** Bildmitte der Mikdasch-Ansicht; während eines Fluges schon die des Ziels, damit nichts dazwischen aufblitzt */
function bildmitte() {
  const f = mikdash.flug?.nach,
    [x, , y] = f ? f.ziel : mikdash.camera.target;
  return { x, y, weit: f ? f.abstand : mikdash.camera.distance };
}
// Ganz und halb nah blickt man weit über die Mitte hinaus; dicht davor sieht man nur die Umgebung.
const imBild = (m, x, y, anteil = m.weit > 200 ? 0.6 : 0.4) =>
  Math.hypot(x - m.x, y - m.y) < Math.max(18, m.weit * anteil);
let gewaehlt = null; // zuletzt gewählter Ort und wohin das Bild dabei zeigte

/** Der angetippte Ort gilt, bis man das Bild von ihm wegbewegt. */
function gewaehlterOrt(m) {
  if (gewaehlt?.id !== mikdash.ort) gewaehlt = { id: mikdash.ort, x: m.x, y: m.y };
  const o = ORT.get(mikdash.ort);
  if (!o) return null;
  // Eine Lehrtafel führt die Kamera um den ganzen Altar: Sie gilt, solange man in seiner Nähe bleibt.
  if (o.lehre && Math.hypot(149 - m.x, 76 - m.y) < 45) return o;
  if (mikdash.gang || imBild(m, o.pos[0], suedlich(o.id, o.pos[1]), 0.35)) return o;
  return Math.hypot(gewaehlt.x - m.x, gewaehlt.y - m.y) < Math.max(12, m.weit * 0.3) ? o : null;
}
// Zu Fuß: In welchem Hof steht man, und was sieht man von dort? Mauern trennen, deshalb zählt nur der eigene Hof.
const hofBei = (x, y) => (y < 0 || y > 135 || x < 0 || x > 332 ? 'berg' : x < 187 ? 'asara' : 'nashim');
const HOF = {
  ...{ nikanor: ['asara', 'nashim'], heichal: ['asara'], moked: ['asara', 'berg'], nizoz: ['asara', 'berg'] },
  ...{ parwa: ['asara'], gasit: ['asara'], avtinas: ['asara'], stufen: ['nashim'] },
};
/** Flächen haben keinen Punkt, auf den man schaut: Sie gelten, wo man in ihnen steht, wenn nichts Näheres vor einem ist. */
const FLAECHEN = {
  jisrael: ({ x, y }) => stufe(x, y) === 'jisrael' && 28,
  nashim: ({ x, y }) => stufe(x, y) === 'nashim' && 28,
  soreg: ({ x, y }) => hofBei(x, y) === 'berg' && 45,
  siegel: ({ x, y }) => Math.hypot(376.5 - x, 115 - y) < 16 && 10,
  stoa: ({ x, y }) => y < 392 && Math.min(x + 100, 400 - x, y + 115, 385 - y) < 32 && 20,
};
function ortVorAugen({ auge: [x, , y], d }) {
  // draußen im Süden: auf der Treppe und der oberen Straße das Tor, weiter unten der Teich
  if (y > 392 && x > 30 && x < 250) return ORT.get(y < 1080 ? 'chulda' : 'schiloach');
  const hier = hofBei(x, y);
  const geraet = geraetVor([x, y], d);
  if (geraet) return geraet;
  let bester = null,
    wert = Infinity;
  for (const o of ORTE) {
    if (o.lehre) continue; // steht nur im Menü
    const oy = suedlich(o.id, o.pos[1]),
      weit = Math.hypot(o.pos[0] - x, oy - y);
    let w = Infinity;
    if (FLAECHEN[o.id]) w = FLAECHEN[o.id]({ x, y }) || Infinity;
    else if ((HOF[o.id] ?? [hofBei(o.pos[0], oy)]).includes(hier)) {
      const vorn = ((o.pos[0] - x) * Math.sin(d) + (oy - y) * Math.cos(d)) / (weit || 1);
      if (weit < 5) w = weit;
      else if (vorn > 0.5) w = weit * (1 + 2.5 * (1 - vorn));
    }
    if (w < wert) [bester, wert] = [o, w];
  }
  return bester ?? ORT.get('altar'); // Asara, Blick auf eine leere Mauer
}
/** Zu Fuß in einer Kammer oder im Beit HaMoked: Wände trennen, also gilt der Raum, in dem man steht. */
let kammern = null;
function raumUmMich() {
  const ich = mikdash.camera.ich;
  if (!ich || mikdash.flug) return null;
  const [x, , y] = ich.auge,
    lage = mikdash.kammern;
  if (kammern?.lage !== lage) kammern = { lage, liste: kammerliste(lage) };
  return kammerBei(kammern.liste, x, y) ?? (imMoked(x, y) ? ORT.get('moked') : null);
}
// Dienste, die man in einer Kammer selbst sieht; was in anderen geschieht, bleibt hinter der Wand
const DIENST_IN = { gazit: /^gasit/, moked: /^moked/, animals: /^moked/, wood: /^ezim/ };
function ortImBild(m) {
  if (mikdash.camera.ich) return ortVorAugen(mikdash.camera.ich);
  const b = BLICKE.find((v) => v.id === mikdash.blick);
  if (b && BLICKORT[b.id] && Math.hypot(b.ziel[0] - m.x, b.ziel[2] - m.y) < 3) return ORT.get(BLICKORT[b.id]);
  let naechster = null,
    kuerzest = Infinity;
  for (const o of ORTE) {
    if (o.lehre) continue;
    const d = Math.hypot(o.pos[0] - m.x, suedlich(o.id, o.pos[1]) - m.y);
    if (d < kuerzest) [naechster, kuerzest] = [o, d];
  }
  return naechster;
}

/** Eintrag mit dem längsten passenden Titelanfang */
function nachTitel(tafel, titel) {
  const glatt = (s) => s.replace(/[’‘`]/g, "'"),
    t = glatt(titel);
  let erg;
  for (const k of Object.keys(tafel)) if (t.startsWith(glatt(k)) && k.length > (erg?.length ?? 0)) erg = k;
  return erg && tafel[erg];
}

// Alle folgenden Funktionen liefern { art, titel, he?, text, quellen, meinung, annahme, dach?, … }
function zuDienst(e) {
  const eintrag = nachTitel(STELLEN.dienst, e.title),
    eigen = e.desc && e.desc !== e.title && !e.title.startsWith(e.desc),
    liste = quellen(e.source, eintrag);
  if (/^(?:Musaf|Ha'ala'at)/.test(e.title))
    for (const p of plan.items)
      if (/^Musaf/.test(p.titel) && p.mekor) for (const q of zerlege(p.mekor)) liste.push({ ...q, vermerk: p.titel });
  if (/Shir shel Yom/.test(e.title + e.desc) && plan.shir)
    liste.push({ ...zerlege(`Tehillim ${plan.shir.psalm}`)[0], vermerk: 'der Psalm dieses Tages' });
  return {
    art: 'dienst',
    dach: 'Dienst im Mikdasch',
    titel: titelOhneQuelle(e.title),
    text: eintrag?.text || (eigen ? e.desc : ''),
    // Bei eigenem Text bleibt die Beschreibung des Bestands als Stichwortzeile sichtbar
    stichwort: eintrag?.text && eigen ? e.desc : '',
    quellen: liste,
    meinung: eintrag?.meinung,
    dienst: e.title,
    annahme: [...(eintrag?.annahme || []), 'Die Uhrzeit ist modelliert; die Quellen nennen vor allem die Reihenfolge.'],
  };
}
/** »Nacht: Wachbleiben, … (Yoma 1:6–7)«: die Quelle steht schon in der Quellenzeile */
const titelOhneQuelle = (t) => t.replace(/\s*\((?:[A-Z]\w+ )\d[\d:–, ab]*\)$/, '');
const VORFUEHRUNG =
  'Eine Vorführung zum Lernen, zu jeder Uhrzeit und im Tageslicht; in Wirklichkeit geschieht dieser Dienst nur am Tag (Megilla 2:5).';
const KANAL =
  'Verlauf und Tiefe des Kanals und die Stelle, an der er durch die Mauer tritt, sind angenommen; ebenso, dass ihn die Rinne am Kijor speist.';
function zuOrt(o) {
  const eintrag = STELLEN.ort[o.id];
  return {
    art: 'ort',
    dach: o.geraet ? 'Gerät im Mikdasch' : o.id === 'amma' ? 'Blick unter den Boden' : o.lehre ? 'Vorführung am Misbeach' : 'Ort im Mikdasch', // prettier-ignore
    titel: o.name,
    he: o.he,
    text: o.text,
    quellen: quellen(o.quelle, eintrag),
    meinung: [...(eintrag?.meinung || []), ...meinungen(ORT_MEINUNG[o.id])],
    annahme: o.id === 'amma' ? [KANAL] : o.lehre ? [VORFUEHRUNG] : (o.annahme ?? eintrag?.annahme),
  };
}
/** Kammer aus der Liste des Rundgangs; wo man nicht hineinkommt, steht der Grund dabei */
const zuKammer = (k) => ({
  art: 'ort',
  dach: k.gruppe,
  titel: k.name,
  he: k.he,
  text: k.grund ? `${k.text} ${k.grund}` : k.text,
  quellen: quellen(k.stelle),
  meinung: k.gruppe === KAMMERN ? meinungen(KAMMERN) : [],
});
function zuRaum(r, einrichtung) {
  const eintrag = STELLEN.raum[r.id],
    f = r.fixtures[einrichtung];
  const raum = {
    art: 'raum',
    dach: r.group,
    titel: r.name,
    he: r.he,
    text: r.desc,
    quellen: quellen(r.source, eintrag),
    meinung: [...(eintrag?.meinung || []), ...meinungen(RAUM_MEINUNG[r.id])],
    annahme: eintrag?.annahme,
  };
  if (!f) return raum;
  return {
    art: 'raum',
    dach: r.name,
    titel: f.title,
    text: f.desc || r.desc,
    quellen: quellen(f.source || r.source, eintrag, true),
    zusatz: [['Der Raum', raum]],
  };
}
const THEMEN = {
  bikkurim: 'Bikkurim',
  moon: 'Neumond · Heiligung des Monats',
  tithes: 'Teruma & Zehnte',
  animals: 'Viehzehnt',
  firstborn: 'Erstgeburt der Tiere',
  donkey: 'Erstgeburt des Esels',
  pidyon: 'Pidjon HaBen',
  refuge: 'Zufluchtsstadt',
  eglah: 'Egla Arufa',
  para: 'Para Aduma',
};
function zuSchritt(schritt, dach) {
  const eintrag = nachTitel(STELLEN.thema, schritt[0]),
    liste = quellen(schritt[2], eintrag);
  // Weist die Angabe auf keine eindeutige Stelle, gilt der Verweis des Bestands (Para Aduma)
  if (/^https:/.test(schritt[3] || '') && !liste.some((q) => q.adresse))
    liste.push({ text: new URL(schritt[3]).hostname.replace(/^www\./, ''), adresse: schritt[3] });
  return {
    art: 'thema',
    dach,
    titel: schritt[0],
    text: schritt[1],
    quellen: liste,
    meinung: eintrag?.meinung,
    annahme: eintrag?.annahme,
  };
}
function zuThema(s) {
  if (s === 'bikkurim') {
    const p = bikPhase(),
      art = BIK_SPECIES[country.bik.species],
      e = bikkurimEligibility(),
      erg = zuSchritt(BIK_STAGES[p.stage], `Bikkurim · Schritt ${p.stage + 1} von ${BIK_STAGES.length}`);
    erg.fakten = [`${art.name}: ${art.mark}`, `${e.text}. ${e.reason}`];
    return erg;
  }
  const name =
      s === 'tithes' && ritual.tithes.kind === 'animals'
        ? 'animals'
        : s === 'firstborn' && ritual.firstborn.kind === 'donkey'
          ? 'donkey'
          : s,
    anzahl = s === 'para' ? PARA_STAGES.length : 10,
    erg = zuSchritt(ritualStepData(), `${THEMEN[name]} · Schritt ${ritualPhase().stage + 1} von ${anzahl}`);
  // Voraussetzungen des Lehrfalls stehen im Bestand unter der Szene
  erg.annahme = [...(erg.annahme || []), ...saetze(document.getElementById('ritualnote')?.textContent)];
  return erg;
}
const teileName = (name) => {
  const [de, he] = name.split(/\s+·\s+(?=[\u0590-\u05ff])/);
  return { titel: de, he };
};
function zuLand() {
  const gewaehlteStadt = LAND_SITE_BY_ID.get(country.city) || LAND_SITE_BY_ID.get(country.focusPlace),
    c = gewaehlteStadt;
  const gelaende = 'Die Beschreibung des Geländes ist Landeskunde; die Stelle belegt den Namen in der Schrift.',
    lage = 'Lage, Farben und Umrisse sind ungefähr.';
  if (c) {
    const eintrag = STELLEN.stadt[c.id],
      stand = c.refuge ? 'Zufluchtsstadt' : c.priest ? 'Stadt der Kohanim' : 'Stadt der Levi’im',
      umland = country.city && document.getElementById('citybiome')?.textContent;
    return {
      art: 'land',
      dach: 'Eretz Jisrael',
      ...teileName(c.name),
      ...(c.he && { he: c.he }),
      text: eintrag?.text || (c.tribe === 'Orientierungsort' ? '' : `${stand} in ${c.tribe}. `) + c.note,
      fakten: [
        c.priest || !c.family || c.tribe === 'Orientierungsort' ? '' : `Familie der Levi’im: ${c.family}`,
        umland && `Umland: ${umland}`,
      ],
      quellen: quellen(c.source, eintrag),
      annahme: [eintrag?.text && c.note, `${c.location}.`],
    };
  }
  const f = String(country.focusPlace || ''),
    geo = f.startsWith('geo:') && GEO_BY_ID.get(f.slice(4)),
    region = !geo && LAND_REGIONS.find((r) => r[0] === f.replace(/^region:/, ''));
  if (geo || region) {
    const eintrag = STELLEN.land[geo ? f : region[0]],
      text = eintrag?.text || (geo || GEO_BY_ID.get(eintrag?.geo))?.note || '';
    return {
      art: 'land',
      dach: 'Landschaft in Eretz Jisrael',
      ...teileName(geo ? geo.name : region[1]),
      text,
      quellen: quellen('', eintrag),
      annahme: eintrag?.stellen
        ? [gelaende, lage]
        : ['Beschreibung aus der Landeskunde, ohne Stelle in der Schrift.', lage],
    };
  }
  const eintrag = STELLEN.land.uebersicht;
  return {
    art: 'land',
    dach: 'Eretz Jisrael',
    titel: 'Städte der Levi’im',
    he: 'ערי הלוים',
    text: eintrag.text,
    quellen: quellen('', eintrag),
    annahme: eintrag.annahme,
  };
}
function zuJerusalem(e) {
  if (landscape.mode === 'temple') return zuDienst(e);
  const eintrag = STELLEN.landschaft[landscape.mode] || {},
    titel = LANDSCAPE_PRESETS[landscape.mode].title.replace(/\.$/, '');
  if (eintrag.schritt)
    return zuSchritt(
      PARA_STAGES.find((s) => s[0].startsWith(eintrag.schritt)),
      THEMEN.para,
    );
  const r = ROOM_BY_ID.get(eintrag.raum);
  if (r) return { ...zuRaum(r), art: 'landschaft', dach: 'Jeruschalajim', titel };
  return {
    art: 'landschaft',
    dach: 'Jeruschalajim',
    titel,
    text: eintrag.text || LANDSCAPE_PRESETS[landscape.mode].caption,
    quellen: quellen('', eintrag),
    annahme: eintrag.annahme,
  };
}
/** Dienst, zu dem die Kamera gerade hingefahren ist: Dann erklärt die Karte ihn, nicht den Ort in der Bildmitte. */
export const begleitung = { dienst: null };
function zuMikdasch(e) {
  const m = bildmitte(),
    wahl = gewaehlterOrt(m),
    [sx, sy, ...orte] = STAETTEN[e.site] || [],
    dienstSichtbar = begleitung.dienst === e || (sx !== undefined && imBild(m, sx, suedlich(e.site, sy)));
  if (wahl) {
    // Am gewählten Ort geschieht gerade der Dienst: Dienst vor Ort. Sonst gilt die Wahl.
    if (orte.includes(wahl.id)) return { ...zuDienst(e), zusatz: [['Der Ort', zuOrt(wahl)]] };
    return { ...zuOrt(wahl), ...(dienstSichtbar && { zusatz: [['Hier geschieht gerade', zuDienst(e)]] }) };
  }
  const raum = raumUmMich();
  if (raum && begleitung.dienst !== e) {
    const hier = raum.fl ? zuKammer(raum) : zuOrt(raum);
    return DIENST_IN[e.site]?.test(raum.id) ? { ...zuDienst(e), zusatz: [['Der Ort', hier]] } : hier;
  }
  const o = ortImBild(m);
  if (dienstSichtbar) return { ...zuDienst(e), ...(m.weit < 200 && o && { zusatz: [['Der Ort', zuOrt(o)]] }) };
  return zuOrt(o);
}
function gezeigt() {
  const s = country.scope,
    r = roomView && ROOM_BY_ID.get(roomView);
  if (r) {
    const erg = zuRaum(r, selectedFixture),
      e = events[activeIndex()];
    if (e?.site === r.id) erg.zusatz = [['Hier geschieht gerade', zuDienst(e)], ...(erg.zusatz || [])];
    return erg;
  }
  if (s === 'bikkurim' || RITUAL_SCOPES.includes(s)) return zuThema(s);
  if (s === 'land') return zuLand();
  const e = (s === 'mikdash' && events[mikdash.dienst ?? mikdash.szene]) || events[activeIndex()];
  return s === 'mikdash' ? zuMikdasch(e) : zuJerusalem(e);
}

// ---------- Meinungen aus dem Quellendialog des Modells ----------
const KAMMERN = 'Kammern der Asara',
  TORE = 'Tore der Asara',
  ULAM = 'Stufen des Ulam';
const ORT_MEINUNG = { gasit: KAMMERN, parwa: KAMMERN, menora: 'Menora', ringe: 'Ringe', ulam: ULAM, nikanor: TORE };
const RAUM_MEINUNG = {
  ...{ gazit: KAMMERN, gola: KAMMERN, azaraWood: KAMMERN, salt: KAMMERN, parvah: KAMMERN, washing: KAMMERN },
  ...{ heichal: 'Menora', slaughter: 'Ringe', ulam: ULAM, nicanor: TORE },
};
function meinungen(name) {
  if (!name || !ANSICHT.mikdash?.quellen) return [];
  // Das eigene HTML des Bestands; gelesen wird nur der Text, eingefügt wird nichts
  const dialog = new DOMParser().parseFromString(ANSICHT.mikdash.quellen(), 'text/html');
  return [...dialog.querySelectorAll('li > b')]
    .filter((b) => b.textContent.startsWith(name))
    .map((b) => b.parentElement.textContent.trim());
}

// ---------- Schnittstelle ----------
/** { titel, text, quelle } zu dem, was gerade im Bild ist; text höchstens zwei Zeilen der Karte */
export function kurz() {
  const g = gezeigt();
  return { titel: g.titel, text: kuerze(g.text), quelle: quelleKurz(g.quellen) };
}

// ---------- Damals · Heute · Künftig ----------
/** Kennung des Geltungsblatts zum Bild: im Mikdasch das des gezeigten Dienstes, sonst das des Themas */
function blattZumBild() {
  const dienst = country.scope === 'mikdash' && gezeigt().dienst,
    zumDienst = dienst ? blaetterZumDienst(dienst, plan).map((id) => ZUM_DIENSTBLATT[id]) : [];
  return zumDienst.find(Boolean) ?? ZUM_THEMA[country.scope];
}
/** Die Zeit, die gerade gilt: die gewählte oder die des Bildes */
const zeitJetzt = () => wahl.zeit ?? bildzeit(country.scope);
/** Was die Karte zeigt: zur Zeit des Bildes das Bild, sonst den Satz aus dem Geltungsblatt */
function auskunft() {
  const zeit = zeitJetzt(),
    imBild = bildzeit(country.scope),
    b = zeit !== imBild && geltung(blattZumBild());
  if (!b) return kurz();
  const z = b[zeit];
  return {
    titel: b.name,
    text: z.kurz,
    quelle: `${zerlege(z.punkte.find((p) => p.quelle).quelle)[0].text} · Bild: ${ZEITEN[imBild].toLowerCase()}`,
  };
}
/** Stellt die Zeit; die Blätter kommen beim ersten Mal nach. Ohne Verbindung bleibt es, wie es war: false */
async function waehleZeit(zeit) {
  try {
    const imBild = zeit === bildzeit(country.scope);
    if (!imBild) await ladeGeltung();
    wahl.zeit = imBild ? null : zeit;
    if (hoerer.size) pruefe();
    return true;
  } catch {
    return false;
  }
}

const neu = (tag, klasse, text) => {
  const n = document.createElement(tag);
  if (klasse) n.className = klasse;
  if (text !== undefined) n.textContent = text;
  return n;
};
function hebraeisch(text) {
  const n = neu('span', 'ob-erklaerung-he', text);
  n.lang = 'he';
  n.dir = 'rtl';
  return n;
}
/** Hebräische Stellen im Fließtext bekommen Sprache und Richtung, sonst springen Satzzeichen */
function absatz(text, klasse) {
  const p = neu('p', klasse);
  for (const teil of text.split(/([\u0590-\u05ff][\u0590-\u05ff\s]*[\u0590-\u05ff])/)) {
    if (/^[\u0590-\u05ff]/.test(teil)) p.append(hebraeisch(teil));
    else if (teil) p.append(teil);
  }
  return p;
}
function abschnitt(titel, liste, klasse) {
  const s = neu('section', `ob-erklaerung-teil ${klasse || ''}`.trim()),
    ul = neu('ul');
  for (const t of liste) {
    const li = neu('li');
    li.append(...absatz(t).childNodes);
    ul.append(li);
  }
  s.append(neu('h4', '', titel), ul);
  return s;
}
function quellenliste(liste) {
  const s = neu('section', 'ob-erklaerung-teil ob-erklaerung-quellen');
  s.append(neu('h4', '', 'Quellen'));
  const gesehen = new Set(),
    ul = neu('ul');
  for (const q of liste) {
    const k = q.adresse || q.text;
    if (gesehen.has(k)) continue;
    gesehen.add(k);
    const li = neu('li');
    if (q.adresse) {
      const a = neu('a', '', q.text);
      a.href = q.adresse;
      a.target = '_blank';
      a.rel = 'noopener';
      li.append(a);
    } else li.append(neu('b', '', q.text));
    if (q.vermerk) li.append(neu('span', 'ob-erklaerung-vermerk', q.vermerk));
    ul.append(li);
  }
  if (ul.childElementCount) s.append(ul);
  else s.append(neu('p', 'ob-erklaerung-keine', 'Keine Quelle gefunden: Annahme des Modells.'));
  return s;
}
/** Zu diesem Dienst: das Dienstblatt und die ausgearbeiteten Seiten der Sammlungen */
function weiterlesen(titel) {
  const blaetter = blaetterZumDienst(titel, plan),
    seiten = seitenZumDienst(titel, plan),
    erg = [];
  for (const id of blaetter) {
    const k = neu('button', 'ob-knopf ob-erklaerung-dialog', `Dienstblatt: ${BLATTNAME[id]}`);
    k.type = 'button';
    k.onclick = () => {
      schliesseAlle();
      document.dispatchEvent(new CustomEvent('dienstblatt', { detail: id }));
    };
    erg.push(k);
  }
  if (seiten.length) {
    const s = neu('section', 'ob-erklaerung-teil ob-erklaerung-quellen ob-erklaerung-seiten'),
      ul = neu('ul');
    for (const q of seiten) {
      const li = neu('li'),
        a = neu('a', '', q.titel);
      a.href = q.adresse;
      a.target = '_blank';
      a.rel = 'noopener';
      li.append(a, neu('span', 'ob-erklaerung-vermerk', q.sammlung));
      ul.append(li);
    }
    s.append(neu('h4', '', 'Ausgearbeitet in den Sammlungen'), ul);
    erg.unshift(s);
  }
  return erg;
}
/** Text, Meinungen und Annahmen eines Gegenstands; Sätze über das Modell stehen bei den Annahmen */
function gliedere(g) {
  const { sachlich, modell } = teile(g.text);
  return {
    text: (sachlich.length ? sachlich : modell).join(' '),
    annahme: [...new Set([...(sachlich.length ? modell : []), ...(g.annahme || [])])].filter(Boolean),
    meinung: (g.meinung || []).filter(Boolean),
  };
}
// Ausführliche Quellendialoge des Bestands: [Knopf im Dokument, Beschriftung]
function dialogknopf(g) {
  if (g.art === 'raum' || g.art === 'landschaft') return ['landscapesources', 'Quellen zu Stadt und Landschaft'];
  if (g.art === 'thema') return country.scope === 'bikkurim' ? null : ['expansionsources', 'Alle Quellen zum Thema'];
  if (g.art === 'land') return ['countrysources', 'Alle Quellen zur Landkarte'];
  return null;
}
/**
 * Freier Inhalt für erzeugeMenue: oben die Wahl der Zeit. Darunter steht zur Zeit des Bildes das Bild ausführlich und was dann
 * gilt, sonst die gewählte Zeit aus dem Geltungsblatt.
 */
export function mehr(el) {
  const zeitwahl = erzeugeZeitwahl(async (zeit) => {
      if (await waehleZeit(zeit)) return zeichne();
      feld.append(neu('p', 'ob-erklaerung-leise', 'Das Geltungsblatt lässt sich gerade nicht laden.'));
    }),
    feld = neu('div', 'ob-erklaerung-huelle');
  const zeichne = () => {
    const b = geltung(blattZumBild()),
      zeit = zeitJetzt();
    zeitwahl.zeige(zeit);
    if (zeit === bildzeit(country.scope) || !b) {
      feld.replaceChildren(zumBild());
      if (b) {
        const teil = neu('section', 'ob-erklaerung-teil ob-erklaerung-geltung');
        teil.append(neu('h4', '', `${ZEITEN[zeit]}: ${b.name}`), ...zeichneZeit(b, zeit));
        feld.firstChild.append(teil);
      }
    } else {
      const blatt = neu('article', 'ob-erklaerung ob-erklaerung-geltung'),
        titel = neu('h3', '', b.name);
      titel.append(' ', hebraeisch(b.he));
      blatt.append(titel, ...zeichneZeit(b, zeit), absatz(b.bild, 'ob-erklaerung-leise'));
      feld.replaceChildren(blatt);
    }
    feld.closest('.ob-menue-inhalt')?.scrollTo(0, 0);
  };
  zeichne();
  if (!geltung(blattZumBild()))
    ladeGeltung().then(
      () => el.contains(feld) && zeichne(),
      () => {},
    );
  for (const n of [...el.children]) if (n.matches('.ob-erklaerung-huelle, .ge-wahl')) n.remove();
  el.append(zeitwahl.el, feld);
}
/** Ausführlicher Text zum Bild mit Quellen, Meinungen und Annahmen */
function zumBild() {
  const g = gezeigt(),
    { text, annahme, meinung } = gliedere(g),
    blatt = neu('article', 'ob-erklaerung'),
    kopf = neu('div', 'ob-erklaerung-kopf'),
    titel = neu('h3', '', g.titel);
  if (g.he) titel.append(' ', hebraeisch(g.he));
  if (g.dach) kopf.append(neu('div', 'ob-erklaerung-dach', g.dach));
  kopf.append(titel);
  if (g.art === 'dienst') {
    const tag = ['hebdate', 'fest'].map((id) => document.getElementById(id)?.textContent.trim()).filter(Boolean);
    if (tag.length) kopf.append(neu('div', 'ob-erklaerung-tag', tag.join(' · ')));
  }
  blatt.append(kopf);
  if (text) blatt.append(absatz(text, 'ob-erklaerung-text'));
  if (g.stichwort) blatt.append(absatz(g.stichwort, 'ob-erklaerung-leise'));
  const fakten = (g.fakten || []).filter(Boolean);
  if (fakten.length) blatt.append(abschnitt('Im Einzelnen', fakten));
  const liste = [...g.quellen];
  for (const [ueberschrift, z] of g.zusatz || []) {
    const t = gliedere(z),
      s = neu('section', 'ob-erklaerung-teil ob-erklaerung-zusatz');
    s.append(neu('h4', '', ueberschrift), neu('b', '', z.titel));
    if (t.text) s.append(absatz(t.text));
    blatt.append(s);
    liste.push(...z.quellen);
    annahme.push(...t.annahme.filter((a) => !annahme.includes(a)));
    meinung.push(...t.meinung.filter((a) => !meinung.includes(a)));
  }
  blatt.append(quellenliste(liste));
  if (meinung.length) blatt.append(abschnitt('Unterschiedliche Meinungen', meinung));
  if (annahme.length) blatt.append(abschnitt('Annahmen im Modell', annahme, 'ob-erklaerung-annahmen'));
  // auch wenn die Karte den Ort zeigt und der Dienst darunter steht
  const titelDesDienstes = g.dienst ?? (g.zusatz || []).map(([, z]) => z.dienst).find(Boolean);
  if (titelDesDienstes) blatt.append(...weiterlesen(titelDesDienstes));
  const d = dialogknopf(g),
    alt = d && document.getElementById(d[0]);
  if (alt) {
    const knopf = neu('button', 'ob-knopf ob-erklaerung-dialog', d[1]);
    knopf.type = 'button';
    knopf.onclick = () => {
      schliesseAlle();
      alt.click();
    };
    blatt.append(knopf);
  }
  return blatt;
}

const TAKT = 250;
const hoerer = new Set();
let uhr = 0,
  stand = '';
const merkmal = (k) => [k.titel, k.text, k.quelle, zeitJetzt()].join('\n');
function pruefe() {
  const k = auskunft(),
    m = merkmal(k);
  if (m === stand) return;
  stand = m;
  for (const h of [...hoerer]) {
    try {
      h(k);
    } catch (e) {
      console.error('Erklärung: Empfänger meldet einen Fehler:', e);
    }
  }
}
/**
 * Meldet jede Änderung dessen, was die Karte zeigt; liefert eine Funktion zum Abmelden.
 * Der Bestand meldet Wechsel nicht. Darum schaut ein gemeinsamer Takt nach, solange jemand zuhört.
 */
export function wechsel(rueckruf) {
  const h = (k) => rueckruf(k);
  if (!hoerer.size) {
    stand = merkmal(auskunft());
    uhr = setInterval(pruefe, TAKT);
  }
  hoerer.add(h);
  return () => {
    hoerer.delete(h);
    if (hoerer.size) return;
    clearInterval(uhr);
    uhr = 0;
  };
}

/** Fertige Karte (Titel, zwei Zeilen, Quelle, Wahl der Zeit, »Mehr«); der Aufrufer hängt el ein und setzt sie. */
export function erzeugeKarte() {
  const el = neu('aside', 'ob-karte'),
    titel = neu('div', 'ob-karte-titel'),
    text = neu('p', 'ob-karte-text'),
    fuss = neu('div', 'ob-karte-fuss'),
    quelle = neu('div', 'ob-karte-quelle'),
    knopf = neu('button', 'ob-karte-mehr', 'Mehr'),
    zeitwahl = erzeugeZeitwahl(async (zeit) => {
      if (await waehleZeit(zeit)) zeige(auskunft());
      else quelle.textContent = 'Lässt sich gerade nicht laden.';
    });
  el.setAttribute('aria-label', 'Erklärung zum Bild');
  knopf.type = 'button';
  fuss.append(zeitwahl.el, knopf);
  el.append(titel, text, quelle, fuss);
  const zeige = (k) => {
    titel.textContent = k.titel;
    text.textContent = k.text;
    quelle.textContent = k.quelle;
    quelle.classList.toggle('ist-annahme', k.quelle === ANNAHME);
    zeitwahl.zeige(zeitJetzt());
  };
  zeige(auskunft());
  const ab = wechsel(zeige),
    menue = erzeugeMenue({ knopf, titel: 'Erklärung', inhalt: mehr });
  return {
    el,
    /** Etwas im Bild wurde angetippt: Die Antwort gehört zum Bild, also zu seiner Zeit. */
    zumBild() {
      wahl.zeit = null;
      zeige(kurz());
    },
    entferne() {
      ab();
      menue.entferne?.();
      el.remove();
    },
  };
}
