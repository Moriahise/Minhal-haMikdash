// Ein Morgen als Kohen zum Mitspielen: sagt in einem Satz, was gerade geschieht, nennt die Quelle und bietet an, was zu
// tun ist. Was wann geschieht und wen das Los trifft, entscheidet der Kern (kern/rollen/kohen.js); hier stehen nur Worte,
// Bedienung und was man selbst vor Augen hat.
import asche from '../../dienste/terumat-hadeschen.js';
import blatt, { DIENSTE, LOSE, SAETZE } from '../../dienste/vier-lose.js';
import { ICH, MEMUNE, ZWEITER, fingerreihe, lageDesKohen } from '../../kern/rollen/kohen.js';
import { regelZu } from '../../kern/zugang.js';
import { ALTAR } from '../../mikdash/masse.js';
import { LEUCHT } from '../../mikdash/stoffe.js';
import { H, W } from '../../ui/karte.js';
import { erzeugeAufgabe } from './aufgabe.js';

const a = (id) => asche.ablauf.find((s) => s.id === id),
  b = (id) => blatt.ablauf.find((s) => s.id === id);
const KNOEPFE = {
  aufstehen: 'Aufstehen',
  tauchen: 'Untertauchen',
  oeffnen: 'Ihm öffnen',
  ost: 'Nach Osten',
  west: 'Nach Westen',
  friede: '»Schalom, hakol schalom«',
  achtzig: 'Achtzig',
  hundert: 'Hundert',
  eins: 'Einen Finger',
  zwei: 'Zwei Finger',
  neu: 'Ich bin neu',
  alt: 'Schon getan',
  gewand: 'Das Dienstgewand anlegen',
  tauschen: 'Mit ihm zum Altar',
  warten: 'Mit den Brüdern warten',
  folgen: 'Weitergehen',
  voraus: 'Bis kurz davor springen',
  greifen: 'Die Schaufel nehmen',
  'noch-einmal': 'Noch einmal',
  rad: 'Den Kijor heraufziehen',
  heiligen: 'Hände und Füße heiligen',
  'schaufel-nehmen': 'Die Schaufel nehmen',
  raeumen: 'Die Kohlen beiseiteräumen',
  'asche-heben': 'Von der Asche heben',
  ablegen: 'Die Asche ablegen',
  'schaufel-zurueck': 'Die Schaufel zurücklegen',
  los2: 'Zum zweiten Los',
  los3: 'Zum dritten Los',
  los4: 'Zum vierten Los',
  beenden: 'Beenden',
};
/** Leise Knöpfe: Man darf, muss aber nicht. */
const LEISE = new Set(['voraus', 'beenden', 'greifen']);
/** Bei diesen wird das Bild kurz dunkel, weil Zeit vergeht oder man anderswo steht. */
const DUNKEL = new Set(['tauchen', 'oeffnen', 'gewand', 'tauschen', 'voraus', 'neu', 'alt', 'noch-einmal', 'los2', 'los3', 'los4']); // prettier-ignore

/** Wohin es gerade geht: Station → Text und Quelle */
const WEGE = {
  tewila: () => ({
    text: 'Geh zum Tauchbad unter dem Beit HaMoked. Die Lichter brennen auf beiden Seiten des Gangs.',
    he: 'הַנֵּרוֹת דּוֹלְקִים מִכָּאן וּמִכָּאן',
    quelle: 'Tamid 1:1',
  }),
  pruefen: ({ gruppe, fackeln }) => ({
    text: `Deine Gruppe geht durch die Hallen ${gruppe === 'west' ? 'nach Westen herum' : 'nach Osten'} und sieht nach, ob alles an seinem Platz ist.${fackeln ? '' : ' Heute ohne Fackel: Es brennen Lampen vom Vorabend.'}`,
    he: a(gruppe === 'west' ? 'westwaerts' : 'ostwaerts').he,
    quelle: fackeln ? 'Tamid 1:3; Rambam, Beit HaBechira 8:11' : 'Rambam, Beit HaBechira 8:11–12',
  }),
  gasit: () => ({
    text: 'Alle gehen in die Lischkat HaGasit. Dort wird gelost.',
    quelle: 'Joma 25a; Rambam, Temidin 6:1',
  }),
  kijor: () => ({
    text: 'Geh zum Kijor, allein und ohne Lampe. Es leuchtet nur das Feuer auf dem Altar.',
    he: a('allein-gehen').he,
    quelle: 'Tamid 1:4',
  }),
  schaufel: () => ({
    text: 'Die silberne Schaufel liegt im Winkel zwischen Rampe und Altar, im Westen.',
    quelle: a('schaufel-nehmen').quelle,
  }),
  oben: () => ({
    text: 'Geh die Rampe hinauf, auf ihrer rechten Seite.',
    he: a('hinaufsteigen').he,
    quelle: 'Tamid 1:4; Sewachim 6:3',
  }),
  fuss: () => ({
    text: 'Geh mit der Asche hinab, auf der linken Seite, und wende dich unten nach Norden.',
    he: a('hinabsteigen').he,
    quelle: 'Tamid 1:4; Sewachim 6:3',
  }),
  ost: () => ({
    text: 'Geh auf die Ostseite der Rampe, ungefähr zehn Ellen weit.',
    quelle: a('ablegen').quelle,
  }),
  zurueck: () => ({
    text: 'Bring die Schaufel zurück an ihren Platz. Deine Brüder waschen sich schon am Kijor.',
    he: a('herbeilaufen').he,
    quelle: 'Tamid 2:1',
  }),
  laufen: () => ({
    text: 'Er ist unten! Lauf mit deinen Brüdern zum Kijor.',
    he: a('herbeilaufen').he,
    quelle: 'Tamid 2:1',
  }),
};
/** Schritte am Kijor und am Altar: vorher (vor-…) und während man sie tut */
const TATEN = {
  rad: ['Der Kijor steht über Nacht im Wasser. Zieh ihn mit dem Rad des Ben Katin herauf.', 'Das Holz knarrt. Deine Brüder hören es in der Gasit: »Es ist so weit!«'],
  heiligen: ['Jetzt heiligst du Hände und Füße.', 'Rechte Hand auf dem rechten Fuß, linke Hand auf dem linken Fuß: So heiligst du sie.'],
  'schaufel-nehmen': ['Nimm die silberne Schaufel.', 'Du nimmst die silberne Schaufel.'],
  raeumen: ['Du stehst oben auf dem Altar. Räume die Kohlen nach beiden Seiten.', 'Du räumst die Kohlen hierhin und dorthin.'],
  'asche-heben': ['Hebe von den verbrannten Kohlen in der Mitte.', 'Du füllst die Schaufel mit dem, was innen ganz verbrannt ist.'],
  ablegen: ['Schütte die Kohlen auf den Boden, drei Handbreiten von der Rampe entfernt.', 'Du häufst sie auf den Boden, dort, wo auch die Asche des goldenen Altars hinkommt.'],
  'schaufel-zurueck': ['Leg die Schaufel zurück.', 'Du legst sie an ihren Platz.'],
}; // prettier-ignore

/** Wie das Zählen ausging, zum Nachrechnen */
function rechnung(w) {
  const alle = fingerreihe(w).length,
    runde = Math.ceil(w.zahl / alle),
    rest = ((w.zahl - 1) % alle) + 1;
  return `${w.ring.length} Kohanim, ${alle} Finger, vereinbart war ${w.zahl}: Das ist der ${rest}. Finger der ${runde}. Runde.`;
}

/** Lage → was dort steht; o = { station, w, ich, jomKippur, fackeln, wege } */
export const LAGEN = {
  liegt: () => ({
    text: 'Du liegst auf dem Boden im Beit HaMoked, in deinem eigenen Gewand. Die heiligen Kleider liegen gefaltet unter deinem Kopf.',
    he: 'לֹא הָיוּ יְשֵׁנִים בְּבִגְדֵי קֹדֶשׁ',
    quelle: 'Tamid 1:1',
  }),
  steht: () => ({
    text: 'Wer die Asche heben will, steht früh auf und taucht unter, ehe der Memune kommt.',
    he: 'מִי שֶׁהוּא רוֹצֶה לִתְרֹם אֶת הַמִּזְבֵּחַ, מַשְׁכִּים וְטוֹבֵל',
    quelle: 'Tamid 1:2',
  }),
  gehen: (o) => (o.wege?.[o.station] ?? WEGE[o.station])(o),
  tewila: () => ({
    text: 'Hier geht es hinab zum Tauchbad. Niemand betritt den Hof zum Dienst, ehe er untergetaucht ist, auch wer rein ist.',
    he: 'אֵין אָדָם נִכְנָס לָעֲזָרָה לַעֲבוֹדָה, אֲפִלּוּ טָהוֹר, עַד שֶׁיִּטְבֹּל',
    quelle: 'Joma 3:3; Tamid 1:1',
  }),
  wartet: () => ({
    text: 'Du bist untergetaucht, hast dich am Feuer gewärmt und die Priesterkleider angezogen. Jetzt wartest du auf den Memune.',
    quelle: 'Tamid 1:1–2; Rambam, Temidin 4:1',
  }),
  klopft: () => ({ text: 'Es klopft! Der Memune steht vor der Tür.', he: a('anklopfen').he, quelle: 'Tamid 1:2' }),
  ruf: () => ({ text: 'Der Memune ist da.', he: a('oeffnen').he, quelle: 'Tamid 1:2' }),
  schluessel: ({ w }) =>
    w.gruppe
      ? {
          text: 'Er hebt die Marmorplatte und nimmt den Schlüssel. Gleich öffnet er das Pförtchen zum Hof.',
          he: a('schluessel-nehmen').he,
          quelle: a('schluessel-nehmen').quelle,
        }
      : {
          text: 'Ihr teilt euch in zwei Gruppen und prüft den Hof. Mit welcher gehst du?',
          he: a('eintreten').he,
          quelle: 'Tamid 1:3',
        },
  pruefen: () => ({
    text: 'Hier werden die Chawitin bereitet. Die anderen kommen gleich.',
    quelle: 'Tamid 1:3; Middot 1:4',
  }),
  friede: () => ({
    text: 'Beide Gruppen sind da. Alles ist an seinem Platz.',
    he: a('friede').he,
    quelle: 'Tamid 1:3',
  }),
  gegruesst: () => ({
    text: 'Alle sagen:',
    he: 'שָׁלוֹם, הַכֹּל שָׁלוֹם',
    de: 'Friede, alles in Frieden!',
    quelle: 'Tamid 1:3',
  }),
  gasit: () => ({ text: 'Tritt in den Kreis.', quelle: 'Joma 25a' }),
  aufruf: ({ w }) =>
    w.los === 3
      ? {
          text: 'Nur wer noch nie Ketoret dargebracht hat, lost mit, denn es macht reich. Und du?',
          he: SAETZE.neue.he,
          de: SAETZE.neue.de,
          quelle: 'Joma 2:4; 26a',
        }
      : {
          text: `${LOSE[w.los - 1].name}: ${LOSE[w.los - 1].dienst}.${w.los === 4 ? ' Nach Rabbi Elieser ben Jaakow trägt sie, wer sie schon auf die Rampe brachte.' : ''}`,
          he: LOSE[w.los - 1].he,
          quelle: `${LOSE[w.los - 1].quelle}${w.los === 4 ? '; Tamid 5:2; Joma 26a' : ''}`,
        },
  kreis: () => ({
    text: 'Alle stellen sich im Kreis auf, bekleidet mit den Priesterkleidern.',
    he: a('kreis').he,
    quelle: a('kreis').quelle,
  }),
  mizneffet: () => ({
    text: 'Der Memune hebt einem von euch die Kopfbedeckung ab und setzt sie ihm wieder auf. Bei ihm beginnt das Zählen.',
    he: a('anfang-bestimmen').he,
    quelle: a('anfang-bestimmen').quelle,
  }),
  zahl: () => ({
    text: 'Auf welche Zahl einigt ihr euch? Noch weiß niemand, wie viele Finger ausgestreckt werden.',
    he: 'וּמַסְכִּימִין עַל מִנְיָן',
    quelle: a('zahl-vereinbaren').quelle,
  }),
  finger: () => ({
    text: 'Einen Finger oder zwei, aber nicht den Daumen: Mit ihm könnte man unbemerkt schieben.',
    he: SAETZE.finger.he,
    de: SAETZE.finger.de,
    quelle: 'Joma 2:1; 23a',
  }),
  zusehen: () => ({ text: 'Du stehst daneben und siehst zu.', quelle: 'Joma 2:4' }),
  zeigen: () => ({
    text: 'Alle strecken ihre Finger zugleich aus.',
    he: a('finger-strecken').he,
    quelle: a('finger-strecken').quelle,
  }),
  zaehlen: ({ w }) => ({
    text: `Er zählt die Finger, nicht die Menschen: ${w.gezaehlt} von ${w.zahl}.`,
    quelle: 'Joma 22b; Rambam, Temidin 4:3–4',
    aufschrift: 'Zum Ende springen',
  }),
  gewonnen: ({ w, ich }) => {
    if (w.los === 1)
      return {
        text: `${rechnung(w)} Er gehört dir! Du hebst die Asche.`,
        he: 'זָכָה מִי שֶׁזָּכָה',
        quelle: 'Tamid 1:2; Joma 2:2',
      };
    if (w.los === 2)
      return {
        text: `${rechnung(w)} ${ich ? 'Er gehört dir!' : `Er gehört einem anderen; du stehst ${w.dienst === 1 ? 'direkt nach' : `${w.dienst} Plätze nach`} ihm.`} Dein Dienst: ${DIENSTE[w.dienst].name}.`,
        he: DIENSTE[w.dienst].he,
        quelle: 'Joma 2:3; 25b; Rambam, Temidin 4:6',
      };
    return w.los === 3
      ? {
          text: `${rechnung(w)} Er gehört dir! Du bringst heute das Ketoret dar, ein einziges Mal im Leben.`,
          he: 'מֵעוֹלָם לֹא שָׁנָה אָדָם בָּהּ',
          quelle: 'Joma 26a; Rambam, Temidin 4:7',
        }
      : {
          text: `${rechnung(w)} Er gehört dir! Du trägst die Glieder von der Rampe auf den Altar.`,
          quelle: 'Joma 2:4; Rambam, Temidin 4:8',
        };
  },
  verloren: ({ w }) => {
    if (w.los === 1)
      return {
        text: `${rechnung(w)} Er gehört einem deiner Brüder. Bleibst du bei den anderen, oder gehst du mit seinen Augen weiter?`,
        quelle: 'Tamid 1:2; 1:4',
      };
    if (w.los === 2)
      return {
        text: `${rechnung(w)} Dreizehn haben einen Dienst; dich hat es heute nicht getroffen.`,
        quelle: 'Joma 2:3; Rambam, Temidin 4:6',
      };
    if (w.los === 3)
      return {
        text: w.neu
          ? `${rechnung(w)} Er gehört einem anderen. Du bleibst neu und darfst wieder losen.`
          : 'Einer der Neuen bringt heute zum ersten Mal Ketoret dar.',
        quelle: 'Joma 2:4; 26a',
      };
    return {
      text: `${rechnung(w)} Er gehört einem anderen. Wer heute keinen Dienst hat, gibt die Priesterkleider den Aufsehern zurück.`,
      he: 'מְסָרוּם לַחַזָּנִים',
      quelle: 'Tamid 5:3',
    };
  },
  gewarnt: () => ({
    text: 'Du trägst jetzt die Kleider zum Heben der Asche. Alle warnen dich:',
    he: a('warnen').sagt.he,
    de: a('warnen').sagt.de,
    quelle: a('warnen').quelle,
  }),
  warten: () => ({
    text: 'Niemand geht mit ihm. Ihr seht ihn nicht und hört ihn nicht, bis das Rad des Ben Katin knarrt.',
    he: a('rad-hoeren').he,
    quelle: 'Tamid 1:4',
    aufschrift: 'Bis man das Rad hört',
  }),
  gehoert: () => ({
    text: 'Das Rad am Kijor! Alle sagen:',
    he: a('rad-hoeren').sagt.he,
    de: a('rad-hoeren').sagt.de,
    quelle: 'Tamid 1:4',
    aufschrift: 'Bis er herabkommt',
  }),
  oben: () => ({
    text: 'Er hebt die Asche. Sobald er wieder unten steht, lauft ihr los.',
    quelle: 'Tamid 1:4; 2:1',
    aufschrift: 'Bis er herabkommt',
  }),
  greifen: () => ({
    text: 'Da liegt die Schaufel. Aber du hast Hände und Füße noch nicht geheiligt.',
    he: a('warnen').sagt.he,
    quelle: 'Tamid 1:4',
  }),
  folge: () => ({
    text: `${asche.folgen.ungeheiligt.geschieht} Im Spiel fängst du noch einmal an.`,
    he: 'וְרָחֲצוּ יְדֵיהֶם וְרַגְלֵיהֶם וְלֹא יָמֻתוּ',
    quelle: asche.folgen.ungeheiligt.quelle,
  }),
  halt: ({ w }) => {
    const { grund, dann, quelle } = regelZu(w.halt.regel);
    return { text: `${grund} ${dann ?? ''}`.trim(), quelle };
  },
  fuss: () => ({
    text: 'Du stehst wieder unten. Deine Brüder haben dich gesehen und laufen herbei!',
    he: a('herbeilaufen').he,
    quelle: 'Tamid 2:1',
  }),
  eilen: () => ({
    text: 'Heilige eilig Hände und Füße. Dann nehmt ihr Schaufeln und Haken und steigt auf den Altar.',
    he: a('herbeilaufen').he,
    quelle: 'Tamid 2:1',
  }),
  fertig: ({ w, jomKippur }) => ({
    text: `${
      w.gang?.wer === ICH
        ? 'Die Asche liegt neben der Rampe. Wer das erste Los gewinnt, ordnet danach auch das Holz auf dem Altar.'
        : 'Deine Hände und Füße sind geheiligt. Oben auf dem Altar wird jetzt die Asche gehäuft und das Holz geordnet.'
    }${jomKippur ? ' Allen weiteren Dienst tut heute der Kohen Gadol allein.' : ''}`,
    quelle: `${w.gang?.wer === ICH ? 'Joma 22a; Rambam, Temidin 4:5' : 'Tamid 2:1–3'}${jomKippur ? '; Rambam, Awodat Jom HaKippurim 1:2' : ''}`,
    knopf: jomKippur ? 'beenden' : 'los2',
    ...(!jomKippur && { zweiter: 'beenden' }),
  }),
};
for (const [was, [vorher, dabei]] of Object.entries(TATEN)) {
  const { he, quelle } = a(was);
  LAGEN[`vor-${was}`] = () => ({ text: vorher, he, quelle });
  LAGEN[was] = ({ station }) =>
    station === 'laufen'
      ? { ...LAGEN.eilen(), text: 'Ihr wascht euch, so schnell ihr könnt.' }
      : { text: dabei, he, quelle };
}

/** Das silberne Blatt der Schaufel mit seinem Rand: hinten links und rechts, vorn links und rechts */
function schale(netz, [l, r, L, R], silber = '#c3c9d2') {
  const hoch = ([x, h, y], um) => [x, h + um, y];
  netz.quad(l, r, R, L, silber, [0, 1, 0]);
  netz.quad(l, L, hoch(L, 0.06), hoch(l, 0.07), silber);
  netz.quad(r, R, hoch(R, 0.06), hoch(r, 0.07), silber);
  netz.quad(l, r, hoch(r, 0.07), hoch(l, 0.07), silber);
}
/**
 * Was man vor Augen hat: die Fackeln in der Gasit, die Kohlen neben der Rampe und die Schaufel in der eigenen Hand
 * @returns wo die Hände den Stiel fassen: [links, rechts], oder nichts
 */
export function zeichneAsche(
  netz,
  z,
  kammern,
  { auge, d, neige, weite, bild = [W, H] },
  { haus = ZWEITER, boden = ALTAR.z } = {},
) {
  const w = z.kohen;
  if (!w) return;
  if (w.abgestellt)
    for (const [i, [x, y]] of haus.raum(kammern).fackeln.entries()) {
      netz.cylinder(x, y, boden, 0.42, 0.14, '#6d4a2c', 9, 0.3); // Fuß
      netz.cylinder(x, y, boden, 0.07, 3.3, '#7a5636', 6, 0.1);
      netz.fuege('flammen', { id: 9200 + i, x, y, z: boden + 3.3, breite: 0.6, hoehe: 1.1, licht: 0.9 });
    }
  if (w.haufen) {
    const [x, y] = haus.haufen;
    netz.ellipsoid(x, y, boden, 0.55, 0.55, 0.3, '#6e655c', 9, 5);
    netz.ellipsoid(x + 0.1, y - 0.06, boden + 0.16, 0.24, 0.22, 0.14, '#b4501f', 7, 4);
  }
  if (haus.schaufel && w.los === 1 && !Object.values(z.figuren).some((f) => f.prop === 'machta')) {
    // Sie liegt am Boden, der Stiel zu dem hin, der sie nimmt
    const [x, y, r] = haus.schaufel,
      q = (v, q, h) => [x + Math.sin(r) * v - Math.cos(r) * q, boden + h, y + Math.cos(r) * v + Math.sin(r) * q];
    netz.beam(q(-0.75, 0, 0.1), q(0.45, 0, 0.1), 0.045, '#c3c9d2', 8);
    schale(netz, [q(0.42, -0.28, 0.06), q(0.42, 0.28, 0.06), q(1.1, -0.34, 0.05), q(1.1, 0.34, 0.05)]);
  }
  if (z.figuren[ICH].prop !== 'machta') return;
  const [s, c] = [Math.sin(d), Math.cos(d)],
    hochkant = bild[0] < bild[1],
    // Rechts vorn, wo der Aufgabenkasten sie nicht verdeckt
    seite = Math.min(1.35, 1.5 * Math.tan(weite / 2) * (bild[0] / bild[1])),
    unten = hochkant ? 0.36 : 0.85,
    tief = Math.min(0, neige) * 0.5,
    // Das Blatt steigt nach vorn etwas an, damit man die Kohlen darauf sieht.
    // v = nach vorn, r = nach rechts, h = unter dem Auge
    p = (v, r, h) => [auge[0] + s * v - c * (seite + r), auge[1] - unten - h + tief, auge[2] + c * v + s * (seite + r)],
    silber = '#c3c9d2';
  netz.beam(p(0.7, 0.18, 0.3), p(1.92, 0, 0), 0.045, silber, 8);
  schale(netz, [p(1.9, -0.28, 0), p(1.9, 0.28, 0), p(2.6, -0.34, -0.06), p(2.6, 0.34, -0.06)]);
  const griff = [p(1.32, 0.09, 0.16), p(0.8, 0.165, 0.28)];
  if (!w.glut) return griff;
  for (const [v, q, g, farbe, stoff] of [
    [2.14, 0, 0.19, '#6e655c'],
    [2.34, -0.15, 0.15, '#7d746a'],
    [2.32, 0.14, 0.15, '#5d554d'],
    [2.24, 0.08, 0.13, '#c45a22', LEUCHT],
    [2.1, -0.14, 0.11, '#a8431a', LEUCHT],
  ]) {
    const [x, h, y] = p(v, q, -0.1);
    netz.ellipsoid(x, y, h, g, g, g * 0.75, farbe, 8, 5, stoff);
  }
  return griff;
}

/**
 * @param o.gang aus gehen.js, mit den Regeln des Kohen im Kern
 * @param o.uhr (wozu) => void: stellt die Zeit; 'asche' oder die Nummer des Loses
 * @param o.beende () => void
 * @param o.haus Plätze des Hauses (kern/rollen/kohen.js, ZWEITER); o.texte = { lagen, wege }: was dort anders heißt
 */
export function erzeugeKohenspiel({ eltern, gang, kammern, jomKippur, fackeln, uhr, beende, haus = ZWEITER, texte }) {
  const aufgabe = erzeugeAufgabe({ eltern, tue }),
    lagen = { ...LAGEN, ...texte?.lagen },
    [mx, my] = haus.raum(kammern).mitte,
    mitte = { x: mx, y: my };
  let spruch = null; // { satz, bis }

  function tue(was) {
    if (was === 'beenden') return beende();
    const zaehlt = gang.zustand.kohen?.phase === 'zaehlen',
      los = () => {
        if (was === 'gewand' || was === 'tauschen' || was === 'warten') uhr('asche');
        else if (/^los\d$/.test(was)) uhr(+was[3]);
        gang.kohen(was);
        if (was === 'tauschen') gang.blicke(mitte); // stand er gleich daneben, bliebe der Blick sonst an der alten Stelle
        zeige();
      };
    if (!DUNKEL.has(was) || zaehlt) return los();
    aufgabe.blende(los, was === 'tauchen' || was === 'gewand' ? 0.9 : 0.4);
  }
  function zeige() {
    const z = gang.zustand,
      w = z.kohen;
    if (!w) return;
    const l = lageDesKohen(z, haus),
      ich = w.gewinner === ICH,
      t = lagen[l.lage]({ ...l, w, ich, jomKippur, fackeln, wege: texte?.wege }),
      satz = spruch && performance.now() < spruch.bis ? SAETZE[spruch.satz] : null,
      knopf = l.knopf ?? t.knopf ?? null,
      zweiter = l.zweiter ?? t.zweiter ?? (/^los/.test(knopf) ? 'beenden' : null);
    aufgabe.zeige({
      ...t,
      ...(satz && !l.zweiter && { text: 'Der Memune ruft:', ...satz }),
      lage: l.lage,
      frist: l.frist,
      knopf,
      aufschrift: t.aufschrift ?? KNOEPFE[knopf],
      leise: LEISE.has(knopf),
      zweiter,
      zweiteAufschrift: KNOEPFE[zweiter],
      zweiterLeise: LEISE.has(zweiter),
    });
  }
  return {
    ereignis(e) {
      const f = gang.zustand.figuren;
      if (e.art === 'sagt') {
        spruch = { satz: e.satz, bis: performance.now() + (e.satz === 'finger' ? 0 : 5000) };
        gang.blicke(f[MEMUNE]);
      } else if (e.art === 'da' && e.wer === ICH) gang.blicke(e.d);
      else if (e.art === 'gewonnen') gang.blicke(e.wer === ICH ? mitte : f[e.wer]);
      else if (e.art === 'unten' && e.wer !== ICH) gang.blicke(f[e.wer]);
      else if (e.art === 'beginnt' && e.wer === MEMUNE) gang.blicke(f[MEMUNE]);
      else if (e.art === 'beginnt' && e.wer === ICH && e.was === 'finger') gang.blicke(mitte);
      else if (!['getan', 'folge', 'fertig-los', 'angehalten'].includes(e.art)) return;
      zeige();
    },
    zeige,
    entferne: aufgabe.entferne,
  };
}
