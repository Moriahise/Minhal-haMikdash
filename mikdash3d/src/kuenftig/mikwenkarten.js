// Der Rundgang durch die Mikwen im künftigen Haus: ein Schritt je Karte, für »Erleben« (oberflaechen/erleben3). Die Texte sind die des
// Zweiten Tempels (daten/mikwen.js); hier steht, was an diesen Orten anders heißt, und was daran Annahme ist. Plätze: mikwen.js.
import { MIKWE } from '../daten/mikwen.js';
import { MIKWENNAMEN } from './mikwennamen.js';
import { nachHaus } from './jecheskel.js';
import { GIPFEL } from './hebe.js';
import { SCHRITTE, platzVon, wegZwischen } from './mikwen.js';

const KEINE = 'Jecheskel nennt keine Mikwe';
/** Die Annahme jedes Ortes; punkte kommen beim ersten Schritt dazu */
const ORTE = {
  majim: {
    annahme: `der Platz neben dem inneren Südtor. ${KEINE}; im Zweiten Tempel lag diese über dem Wassertor im Süden`,
  },
  parwa: {
    annahme: `der Platz. ${KEINE}; im Zweiten Tempel lag dieses Bad auf dem Dach der Parwa`,
    punkte: [
      ['vers', '»Dort legen sie ihre Kleider ab, in denen sie gedient haben, denn sie sind heilig, und ziehen andere Kleider an.«', 'Jecheskel 42:14'], // prettier-ignore
    ],
  },
  moked: {
    annahme: `dass es Beit HaMoked und Gang auch künftig gibt, und ihr Platz im Norden. ${KEINE}`,
  },
  mezoraim: {
    annahme: 'dass der Mezora auch künftig in der nordwestlichen Ecke untertaucht, und wie das Becken gebaut ist',
    punkte: [
      ['haus2', 'Vier Kammern waren in den vier Ecken, nicht überdacht, »und so werden sie auch künftig sein«.', 'Middot 2:5'], // prettier-ignore
      ['vers', 'In jeder Ecke des äußeren Hofes ist ein Hof, vierzig lang und dreißig breit.', 'Jecheskel 46:21–22'],
    ],
  },
  oelberg: { annahme: 'wie groß die Stätte ist und wo auf ihr Bad und Holzstoß stehen' },
  stadt: {
    annahme: `die Lage. ${KEINE}; hier steht sie am Weg vom Schiloach zum Haus hinauf`,
    punkte: [
      [
        'vers',
        'Wer am Fest heraufzieht, geht durch das eine Tor hinein und durch das gegenüber hinaus.',
        'Jecheskel 46:9',
      ],
    ],
  },
};
// prettier-ignore
const ANDERS = {
  'majim/aufgang': { text: 'Du stehst auf der Mauer neben dem inneren Südtor. Hier taucht der Kohen Gadol an Jom Kippur das erste Mal unter, als einziges Mal im Profanen.' },
  'majim/wasser': {
    text: 'Das Wasser steht 23 Ellen über dem inneren Hof. So rechnet Abaje für das Wassertor: zwanzig Ellen das Tor, drei das Wasser. Eine Mikwe fasst mindestens vierzig Sea; dafür gilt dieses Maß:',
    annahme: 'dass die Höhe auch hier gilt; nach Raschi sind die künftigen Tore fünfzig Ellen hoch',
  },
  'majim/tuch': { text: 'Unten liegt der innere Hof, dort steht das Volk. Zieh das Leinentuch zu, bevor er kommt.' },
  'parwa/dach': {
    text: 'Du stehst auf dem Dach der heiligen Kammern im Norden. Unten wechseln die Kohanim ihre Gewänder. Fünfmal taucht der Kohen Gadol an Jom Kippur unter, viermal davon hier, im Heiligen.',
    quelle: 'Joma 3:3; Jecheskel 42:13–14',
  },
  'parwa/tuch': { text: 'Unter dir liegt der innere Hof, dort steht das Volk. Zieh das Tuch zu.' },
  'moked/gang': { text: 'Wer nachts unrein wurde, verlässt das Beit HaMoked durch diesen Gang. Er führt tief unter den Höfen hindurch; was unterirdisch liegt, ist nicht geheiligt.' },
  'mezoraim/kammer': { text: 'Im nordwestlichen Eckhof des äußeren Hofes. Am siebten Tag hast du dich geschoren, die Kleider gewaschen und bist untergetaucht. Heute ist der achte Tag, und du tauchst noch einmal.' },
  'mezoraim/tewila': { text: 'Von Osten führen Stufen hinauf und innen ins Wasser hinab. Rabbi Jehuda ist anderer Ansicht: Heute brauche der Mezora keine Tewila mehr.' },
  'mezoraim/trocknen': { knopf: 'Zum inneren Osttor' },
  'mezoraim/nikanor': {
    text: 'Du stehst im inneren Osttor. Weiter darfst du noch nicht. Du streckst Kopf, Hand und Fuß hinein, und der Kohen gibt vom Blut des Ascham und vom Öl auf Ohr, Daumen und Zehe.',
    annahme: 'dass es hier das innere Osttor ist. An den Werktagen ist es geschlossen (Jecheskel 46:1); wie es dann geschieht, ist nicht überliefert',
  },
  'oelberg/berg': { text: 'Die Ältesten sind zu Fuß vorausgegangen. Die Para und alle, die sie begleiten, kommen über den Übergang nach, der Bogen über Bogen vom Berg des Hauses herüberführt.' },
  'oelberg/blick': {
    text: 'Von hier blickt der Kohen beim Sprengen zum Eingang des Heichal hinüber. Im Zweiten Tempel war darum die Ostmauer niedriger als die anderen.',
    annahme: 'dass man auch künftig bis zum Eingang sieht',
  },
  'stadt/hof': { text: 'Eine Mikwe am Stufenweg, oberhalb des Schiloach. Wer zum Fest kommt, reinigt sich vorher.' },
  'stadt/haus': { text: 'Trockne dich ab, wärme dich und zieh dich an. Bis die Sterne erscheinen, bist du Tewul Jom und darfst noch nicht in den Hof des Hauses; danach bist du rein.' },
};
const satz = (t) => t && t[0].toUpperCase() + t.slice(1).replace(/\.?$/, '.');

const karten = SCHRITTE.map((s, i) => {
  const m = MIKWE.get(s.mikwe),
    o = ORTE[s.mikwe],
    a = ANDERS[s.id] ?? {},
    erster = !s.nr,
    quelle = a.quelle ?? s.quelle,
    annahme = a.annahme ?? (erster ? o.annahme : s.annahme),
    vorher = SCHRITTE[i - 1],
    draussen = s.ort === 'nikanor',
    folgt = MIKWENNAMEN[s.kapitel];
  let fuss = null,
    zug; // prettier-ignore
  const wo = () => (fuss ??= platzVon(s.mikwe, s.ort));
  return {
    id: s.id,
    schritt: s.id,
    kapitel: s.kapitel,
    name: MIKWENNAMEN[s.kapitel - 1].name,
    he: s.he ?? (erster ? m.he : ''),
    tipp: erster ? `${m.du}. ${a.text ?? s.text}` : (a.text ?? s.text),
    spruch: s.he ?? '',
    de: s.de,
    quelle,
    annahme,
    punkte: [
      ['haus2', s.de ? `»${s.de}«` : (a.text ?? s.text), quelle],
      ...(erster ? (o.punkte ?? []) : []),
      ...(annahme ? [['annahme', satz(annahme)]] : []),
    ],
    weiterheisst: s.letzter ? (folgt ? `Weiter: ${folgt.name}` : 'Abschließen') : (a.knopf ?? s.knopf),
    beenden: s.letzter,
    dunkel: !!s.dunkel,
    zeit: m.zeit,
    get klang() {
      if (!s.klang) return null;
      const { x, y, fest } = wo();
      return [s.klang, s.dunkel ? 0.7 : 0, [...nachHaus(x, y), fest - GIPFEL + 2]];
    },
    get dienst() {
      if (zug === undefined) zug = erster || draussen || vorher?.dunkel ? null : wegZwischen(s.mikwe, vorher.ort, s.ort); // prettier-ignore
      return { art: 'mikwen', nr: i, fuss: wo(), zug: zug ?? [], sprung: !zug };
    },
  };
});
export const MIKWENBLICKE = karten;
