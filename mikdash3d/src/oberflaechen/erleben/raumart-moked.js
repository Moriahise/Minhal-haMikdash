// Die Nacht im Beit HaMoked als gemeinsamer Raum: Sätze, Plätze, Menü und was man dort liegen sieht. Die Hülle dazu ist
// gemeinsam.js, die Regeln stehen in kern/rollen/mokedraum.js, das Dienstblatt in dienste/nacht-im-beit-hamoked.js.
import { NAMEN_QUELLE } from '../../daten/kohanimnamen.js';
import asche from '../../dienste/terumat-hadeschen.js';
import { SAETZE } from '../../dienste/vier-lose.js';
import { fingerreihe, beiWem } from '../../kern/rollen/kohen.js';
import {
  AELTESTE,
  BETTEN,
  JUNGE,
  MEMUNE,
  MITTE,
  PHASEN_DRAUSSEN,
  PLATTE,
  bereich,
  mitGrenzen,
} from '../../kern/rollen/mokedraum.js';
import { lieger } from '../../mikdash/kammerleben.js';
import { ICH } from '../../netz/spiegel.js';
import { SPIEGELART } from '../../netz/spiegelarten.js';

const a = (id) => asche.ablauf.find((s) => s.id === id),
  aus = (id, text) => ({ text, he: a(id).he, quelle: a(id).quelle });

/** Was hier gesprochen wird; die Worte der Mitspieler stehen in WORTE (wachraum.js). */
const GESAGT = {
  ...SAETZE,
  friede: { he: 'שָׁלוֹם, הַכֹּל שָׁלוֹם', de: 'Friede, alles in Frieden!', quelle: 'Tamid 1:3' },
  warnen: { ...a('warnen').sagt, quelle: 'Tamid 1:4' },
};
const KNOEPFE = {
  annehmen: 'Die Wache übernehmen',
  abloesen: 'Den Wächter ablösen',
  wechseln: 'Den Nächsten wecken',
  zurueck: 'Zurück zur Wache',
  aufstehen: 'Aufstehen',
  tauchen: 'Untertauchen',
  hinlegen: 'Sich hinlegen',
  feuer: 'Ans Feuer setzen',
  riegel: 'Von innen schließen',
  oeffnen: 'Ihm öffnen',
  folgen: 'Mitgehen',
  achtzig: 'Achtzig',
  hundert: 'Hundert',
  eins: 'Einen Finger',
  zwei: 'Zwei Finger',
  ost: 'Nach Osten',
  west: 'Nach Westen',
};
/** Leise Knöpfe: Man darf, muss aber nicht. */
const LEISE = new Set(['aufstehen', 'feuer', 'hinlegen', 'abloesen', 'wechseln']);

/** Wie das Zählen ausging, zum Nachrechnen */
function rechnung(w) {
  const alle = fingerreihe(w).length;
  return `${w.ring.length} ${w.ring.length === 1 ? 'Kohen' : 'Kohanim'}, ${alle} Finger, vereinbart war ${w.zahl}: Das ist der ${((w.zahl - 1) % alle) + 1}. Finger der ${Math.ceil(w.zahl / alle)}. Runde.`;
}
const SCHLUESSEL = 'Middot 1:9';
/** Lage → was dort steht; o = { w, ich (Kennung beim Server), ruhe, wer(id) } */
const LAGEN = {
  // ----- Die Tore schließen -----
  'geht-schliessen-0': () => ({ text: 'Du hast heute die Schlüssel. Geh zur Marmorplatte.', quelle: SCHLUESSEL }),
  'geht-schliessen-1': () => ({ text: 'Bring den Schlüssel zum Tor im Norden, das zum Cheil hinausgeht.', quelle: 'Middot 1:7; 1:9' }), // prettier-ignore
  'geht-schliessen-2': () => ({ text: 'Jetzt zum Tor im Süden, das in den Hof führt.', quelle: 'Middot 1:7; 1:9' }),
  'geht-schliessen-3': () => ({ text: 'Bring die Schlüssel zurück zur Platte.', quelle: SCHLUESSEL }),
  'vor-platte-0': () => ({
    text: 'Unter der Marmorplatte, eine Elle im Geviert, hängen die Schlüssel an einer Kette. Heb sie am Ring hoch.',
    he: 'הִגְבִּיהַּ אֶת הַטַּבְלָא בַּטַּבַּעַת, וְנָטַל אֶת הַמַּפְתְּחוֹת מִן הַשַּׁלְשֶׁלֶת',
    quelle: SCHLUESSEL,
    aufschrift: 'Die Platte heben',
  }),
  'vor-platte-3': () => ({
    text: 'Häng die Schlüssel an die Kette und leg die Platte darüber. Dann legst du dein Gewand darauf und schläfst dort.',
    he: 'נָתַן כְּסוּתוֹ עָלֶיהָ, יָשֵׁן לוֹ',
    quelle: SCHLUESSEL,
    aufschrift: 'Die Schlüssel zurücklegen',
  }),
  'vor-riegel-1': () => ({
    text: 'Schließ das Tor. Der Kohen tut es von innen, draußen schläft ein Levi.',
    he: 'וְנָעַל הַכֹּהֵן מִבִּפְנִים, וּבֶן לֵוִי יָשֵׁן לוֹ מִבַּחוּץ',
    quelle: SCHLUESSEL,
  }),
  'vor-riegel-2': () => ({ text: 'Schließ auch das Tor zum Hof von innen.', he: 'וְנָעַל הַכֹּהֵן מִבִּפְנִים', quelle: SCHLUESSEL }), // prettier-ignore
  'tut-platte': () => ({ text: 'Du hebst die Platte an ihrem Ring.', quelle: SCHLUESSEL }),
  'tut-riegel': () => ({ text: 'Du schließt von innen.', quelle: SCHLUESSEL }),

  // ----- Die Nacht -----
  steht: ({ ich }) =>
    AELTESTE.includes(ich)
      ? {
          text: 'Du gehörst zu den Ältesten des Beit Aw. Ihr schlaft auf den Steinstufen, und die Schlüssel des Hofs sind in eurer Hand.',
          he: 'וְזִקְנֵי בֵית אָב יְשֵׁנִים שָׁם, וּמַפְתְּחוֹת הָעֲזָרָה בְּיָדָם',
          quelle: 'Tamid 1:1; Middot 1:8',
        }
      : ich === PLATTE
        ? {
            text: 'Dein Platz ist die Marmorplatte über den Schlüsseln. Wer morgen die Asche heben will, taucht unter, ehe der Memune kommt.',
            he: 'נָתַן כְּסוּתוֹ עָלֶיהָ, יָשֵׁן לוֹ',
            quelle: 'Middot 1:9; Tamid 1:2',
          }
        : BETTEN[ich]
          ? {
              text: 'Die Nacht im Beit HaMoked. Dein Bettzeug liegt auf dem Boden. Wer morgen die Asche heben will, taucht unter, ehe der Memune kommt.',
              he: 'וּפִרְחֵי כְהֻנָּה, אִישׁ כִּסְתּוֹ בָּאָרֶץ',
              quelle: 'Tamid 1:1–2',
            }
          : {
              text: 'Du bist einer der jungen Kohanim. Am Feuer ist noch Platz. Wer morgen die Asche heben will, taucht unter, ehe der Memune kommt.',
              he: 'מִי שֶׁהוּא רוֹצֶה לִתְרוֹם אֶת הַמִּזְבֵּחַ, מַשְׁכִּים וְטוֹבֵל',
              quelle: 'Tamid 1:1–2',
            },
  liegt: ({ ich }) =>
    ich === PLATTE
      ? { text: 'Du liegst auf der Marmorplatte. Unter dir hängen die Schlüssel.', he: 'נָתַן כְּסוּתוֹ עָלֶיהָ, יָשֵׁן לוֹ', quelle: SCHLUESSEL } // prettier-ignore
      : {
          text: `Du liegst ${AELTESTE.includes(ich) ? 'auf der Steinstufe' : 'auf dem Boden'}, in deinem eigenen Gewand. Die heiligen Kleider liegen gefaltet neben deinem Kopf.`,
          he: 'לֹא הָיוּ יְשֵׁנִים בְּבִגְדֵי קֹדֶשׁ',
          quelle: 'Tamid 1:1; Joma 69a',
        },
  sitzt: ({ ruhe }) => ({
    text:
      ruhe === 'Schabbat'
        ? 'Du sitzt am Feuer. Es wurde noch vor Schabbat angezündet.'
        : 'Du sitzt am Feuer. Von ihm hat das Haus seinen Namen.',
    ...(ruhe === 'Schabbat'
      ? { he: 'וּמַאֲחִיזִין אֶת הָאוּר בִּמְדוּרַת בֵּית הַמּוֹקֵד', quelle: 'Schabbat 1:11' }
      : { quelle: 'Tamid 1:1; Bartenura zu Tamid 1:1' }),
  }),
  unterwegs: ({ ziel }) =>
    ziel === 'tauchbad'
      ? {
          text: 'Im Nordwesten geht es hinab, zum Gang unter der Bira. Auf beiden Seiten brennen Lichter.',
          he: 'וְהַנֵּרוֹת דּוֹלְקִין מִכָּאן וּמִכָּאן, עַד שֶׁהוּא מַגִּיעַ לְבֵית הַטְּבִילָה',
          quelle: 'Tamid 1:1; Middot 1:6',
        }
      : ziel === 'waermen'
        ? { text: 'Du bist untergetaucht und trägst jetzt die Priesterkleider. Wärm dich am Feuer.', he: 'וְנִתְחַמַּם כְּנֶגֶד הַמְּדוּרָה', quelle: 'Tamid 1:1' } // prettier-ignore
        : ziel === 'wache' || ziel === 'posten'
          ? { text: 'Du gehst auf die Wache, zwischen die beiden Tore.', quelle: 'Tamid 26b' }
          : ziel === 'lager'
            ? { text: 'Du gehst zu deinem Lager.', quelle: 'Tamid 1:1' }
            : { text: 'Du gehst ans Feuer.', quelle: 'Tamid 1:1' },
  taucht: () => ({
    text: 'Du tauchst unter und kommst wieder herauf.',
    he: 'אֵין אָדָם נִכְנָס לָעֲזָרָה לָעֲבוֹדָה, אֲפִלּוּ טָהוֹר, עַד שֶׁיִּטְבֹּל',
    quelle: 'Joma 3:3; Tamid 1:1–2',
  }),
  wartet: () => ({
    text: 'Du bist bereit. Wann der Memune kommt, weiß niemand genau: um den Hahnenschrei, bald davor, bald danach.',
    he: 'לֹא כָל הָעִתִּים שָׁווֹת',
    quelle: 'Tamid 1:2',
  }),
  dran: () => ({
    text: 'Er weckt dich: Du bist an der Reihe. Einer wacht, die anderen schlafen, und sie lösen einander ab.',
    quelle: 'Jachin zu Tamid 1:12; Tamid 26b',
  }),
  'wacht-nord': ({ wechseln }) => ({
    text: `Du wachst für alle. Die zwei Tore liegen einander gegenüber: Sieh nach dem Tor im Norden.${wechseln}`,
    quelle: 'Tamid 26b; Middot 1:7',
  }),
  'wacht-sued': ({ wechseln }) => ({
    text: `Du wachst für alle. Und jetzt sieh nach dem Tor im Süden, das zum Hof führt.${wechseln}`,
    quelle: 'Tamid 26b; Middot 1:7',
  }),
  'fort-von-wache': () => ({ text: 'Du hast deinen Platz zwischen den Toren verlassen. Alle anderen schlafen.', quelle: 'Tamid 26b' }), // prettier-ignore

  // ----- Der Memune -----
  klopft: () => aus('anklopfen', 'Es klopft! Der Memune steht vor dem Tor.'),
  oeffnet: () => aus('oeffnen', 'Du öffnest ihm.'),
  ruf: () => aus('oeffnen', 'Der Memune ist da.'),
  niemand: () => ({
    text: 'Niemand ist untergetaucht, und so kann hier heute niemand losen. Nächste Nacht: Steh früh auf und tauche unter.',
    he: 'מִי שֶׁהוּא רוֹצֶה לִתְרוֹם אֶת הַמִּזְבֵּחַ, מַשְׁכִּים וְטוֹבֵל',
    quelle: 'Tamid 1:2; so weit zu gehen ist Annahme',
  }),
  zusehen: () => ({
    text: 'Es lost nur, wer untergetaucht ist. Du siehst von der nördlichen Hälfte aus zu; dort ist der Boden nicht geweiht.',
    he: SAETZE.aufruf.he,
    quelle: 'Tamid 1:2; Middot 1:6; Joma 25a',
  }),
  bleibt: () => ({ text: 'Die anderen gehen in den Hof und sehen nach, ob alles an seinem Platz ist. Du bleibst im Haus.', quelle: 'Tamid 1:3; Joma 3:3' }), // prettier-ignore
  kreis: () => aus('kreis', 'Stellt euch im Kreis auf. Das erste Los ist hier, in der südlichen, geweihten Hälfte.'),
  mizneffet: () => aus('anfang-bestimmen', 'Der Memune hebt einem von euch die Kopfbedeckung ab und setzt sie ihm wieder auf. Bei ihm beginnt das Zählen.'), // prettier-ignore
  zahl: () => ({
    text: 'Auf welche Zahl einigt ihr euch? Die Mehrheit gilt.',
    he: 'וּמַסְכִּימִין עַל מִנְיָן',
    quelle: `${a('zahl-vereinbaren').quelle}; dass die Mehrheit gilt, ist Annahme`,
  }),
  gestimmt: () => ({ text: 'Du hast deine Zahl genannt. Die anderen überlegen noch.', quelle: a('zahl-vereinbaren').quelle }), // prettier-ignore
  finger: () => ({
    text: 'Einen Finger oder zwei, aber nicht den Daumen: Mit ihm könnte man unbemerkt schieben.',
    he: SAETZE.finger.he,
    de: SAETZE.finger.de,
    quelle: 'Joma 2:1; 23a',
  }),
  gewaehlt: () => ({ text: 'Gleich strecken alle zugleich ihre Finger aus.', quelle: a('finger-strecken').quelle }),
  zeigen: () => aus('finger-strecken', 'Alle strecken ihre Finger zugleich aus.'),
  zaehlen: ({ w, wer }) => ({
    text: `Er zählt die Finger, nicht die Menschen: ${w.gezaehlt} von ${w.zahl}${w.gezaehlt ? `, bei ${wer(beiWem(w, w.gezaehlt), 'dir', 'einem der Brüder')}` : ''}.`,
    quelle: 'Joma 22b; Rambam, Temidin 4:3–4',
  }),
  gewonnen: ({ w }) => ({
    text: `${rechnung(w)} Er gehört dir! Du hebst heute die Asche vom Altar.`,
    he: 'זָכָה מִי שֶׁזָּכָה',
    quelle: 'Tamid 1:2; Joma 2:2',
  }),
  verloren: ({ w, wer }) => ({
    text: `${rechnung(w)} Er gehört ${wer(w.gewinner, 'dir', 'einem deiner Brüder')}.`,
    he: 'זָכָה מִי שֶׁזָּכָה',
    quelle: 'Tamid 1:2; Joma 2:2',
  }),
  gruppen: () => ({
    text: 'Ihr teilt euch in zwei Gruppen und prüft den Hof. Mit welcher gehst du?',
    he: a('eintreten').he,
    quelle: 'Tamid 1:3',
  }),
  schluessel: () => aus('schluessel-nehmen', 'Der Memune nimmt den Schlüssel unter der Marmorplatte hervor. Gleich öffnet er das Pförtchen zum Hof.'), // prettier-ignore
  runde: ({ ziel, gruppe, ruhe, folgt }) => ({
    ...(ziel
      ? {
          text: `${folgt ? 'Deine Gruppe geht' : 'Du gehst auf eigenen Wegen. Deine Gruppe geht'} durch die Hallen ${gruppe === 'west' ? 'nach Westen herum' : 'nach Osten'} und sieht nach, ob alles an seinem Platz ist.${ruhe ? ` Heute ohne Fackel, denn es ist ${ruhe}: Es brennen Lampen vom Vorabend.` : ''}`,
          he: a(gruppe === 'west' ? 'westwaerts' : 'ostwaerts').he,
        }
      : { text: 'Hier werden die Chawitin bereitet. Die anderen kommen gleich.' }),
    quelle: ruhe ? 'Tamid 1:3; Rambam, Beit HaBechira 8:11–12' : 'Tamid 1:3; Rambam, Beit HaBechira 8:11',
  }),
  friede: () => ({ text: 'Beide Gruppen sind da, und alles ist an seinem Platz. Alle sagen:', ...GESAGT.friede }),
  gewarnt: () => ({ text: 'Du hebst die Asche. Alle warnen dich:', ...GESAGT.warnen }),
  warnt: ({ w, wer }) => ({ text: `Ihr warnt ${wer(w.gewinner, 'dich', 'ihn')}:`, ...GESAGT.warnen }),
  'geht-allein': () => ({
    ...aus('allein-gehen', 'Du gehst zum Kijor, allein und ohne Lampe. Die Nacht im Beit HaMoked ist zu Ende. Den Dienst selbst findest du unter »Ort«, Kohen.'), // prettier-ignore
    quelle: 'Tamid 1:4',
  }),
  schluss: ({ w, wer }) => ({
    text: `Niemand geht mit ${wer(w.gewinner, 'dir', 'ihm')}. Ihr wartet, bis man das Rad am Kijor hört. Gleich beginnt die nächste Nacht.`,
    he: a('allein-gehen').he,
    quelle: 'Tamid 1:4',
  }),
  antreten: () => ({ text: 'Du kommst ins Beit HaMoked.', quelle: 'Middot 1:8' }),
};
LAGEN['sitzt-getaucht'] = LAGEN.wartet;

const PLATZNAME = {
  jung: 'Junger Kohen',
  aeltester: 'Ältester des Beit Aw',
  platte: 'Mit den Schlüsseln',
};
const tut = (l) =>
  l.platz === 'platte' ? 'hat die Schlüssel' : l.platz === 'aeltester' ? 'ist einer der Ältesten' : 'ist einer der jungen Kohanim'; // prettier-ignore

function empfang(leute) {
  const ich = leute.find((l) => l.ich),
    andere = leute.filter((l) => !l.ich);
  return `Du heißt ${ich.name}. ${
    !andere.length ? 'Der Raum ist offen. Lade andere ein.'
    : andere.length === 1 ? `${andere[0].name} ist auch da.`
    : `Mit dir sind ${andere.length} andere da.`
  }`; // prettier-ignore
}

const plaetzemenue = (wahl, leute = [], jetzt = null) => {
  const von = (platz) => leute.filter((l) => l.platz === platz && !l.ich),
    viele = { jung: JUNGE.length, aeltester: AELTESTE.length, platte: 1 };
  return Object.entries(PLATZNAME).map(([platz, text]) => {
    const aktiv = jetzt?.platz === platz,
      da = von(platz),
      voll = !aktiv && da.length >= viele[platz];
    return {
      text,
      unterzeile: voll
        ? platz === 'platte'
          ? `das ist schon ${da[0].name}`
          : 'alle Plätze sind besetzt'
        : {
            jung: 'schläft auf dem Boden, wacht, taucht früh unter',
            aeltester: 'schläft auf den Steinstufen (Tamid 1:1)',
            platte: 'schließt die Tore und schläft auf der Marmorplatte (Middot 1:9)',
          }[platz],
      gruppe: jetzt ? 'Platz wechseln' : 'Einen Raum eröffnen',
      aktiv,
      gesperrt: voll,
      wahl: () => aktiv || wahl(platz, null),
    };
  });
};

/** Was der Kasten sagt und tut; siehe erzeugeGemeinsam() */
function spiele({ spiegel, gang, ruhe, heisst }) {
  const mitte = { x: MITTE[0], y: MITTE[1] },
    wer = (id, ich, sonst) => (id === spiegel.will.ich ? ich : (heisst(id) ?? sonst)),
    lokal = (id) => (id === spiegel.will.ich ? ICH : id);
  return {
    dunkel: (l) => l.lage === 'taucht' && 0.97,
    inhalt(l) {
      const m = spiegel.meins ?? {},
        w = spiegel.wache,
        t = LAGEN[l.lage]({
          ...l,
          w,
          wer,
          ruhe: ruhe(),
          ich: spiegel.will.ich,
          gruppe: m.gruppe,
          folgt: m.folgt,
          wechseln: l.knopf === 'wechseln' ? ' Deine Zeit ist um, du darfst den Nächsten wecken.' : '',
        });
      return {
        ...t,
        knopf: l.knopf,
        aufschrift: t.aufschrift ?? KNOEPFE[l.knopf],
        leise: LEISE.has(l.knopf),
        zweiter: l.zweiter,
        zweiteAufschrift: KNOEPFE[l.zweiter],
        zweiterLeise: LEISE.has(l.zweiter),
      };
    },
    tue: (was) => gang().wache(was),
    satz: (s) => GESAGT[s],
    spricht: (id, s) =>
      s === 'friede' || s === 'warnen' ? 'Alle sagen:'
      : id === ICH ? 'Du sagst:'
      : id === MEMUNE ? 'Der Memune ruft:'
      : `${heisst(id) ?? 'Einer der Kohanim'} sagt:`, // prettier-ignore
    /** Zu diesen Rufen steht im Kasten schon, was zu tun ist; über den Köpfen erscheinen sie trotzdem. */
    stumm: (e) => /^(finger|friede|warnen)$/.test(e.satz),
    ereignis(e, f) {
      if (e.art === 'sagt') {
        if (e.wer === MEMUNE) gang().blicke(f[MEMUNE]);
      } else if (e.art === 'gewonnen') gang().blicke(e.wer === ICH ? mitte : f[lokal(e.wer)]);
      else if (e.art === 'beginnt' && e.wer === MEMUNE && /mizneffet|schluessel/.test(e.was)) gang().blicke(f[MEMUNE]);
      else if (e.art === 'beginnt' && e.wer === ICH && e.was === 'finger') gang().blicke(mitte);
      else if (!/^(dran|wacht|geschlossen|getaucht)$/.test(e.art)) return false;
      return true;
    },
  };
}

/** Wer liegt, liegt unter seiner Decke; ein leeres Lager wartet als Matte auf dem Boden. */
function zeichne(netz, { figuren, ich, zeit }) {
  Object.entries(BETTEN).forEach(([id, bett], nr) => {
    const f = figuren[id === ich ? ICH : id];
    lieger(netz, {
      nr,
      bett,
      alt: AELTESTE.includes(id),
      platte: id === PLATTE,
      da: f?.tut?.was === 'liegen',
      selbst: id === ich,
      zeit,
    });
  });
}

export const MOKEDNACHT = {
  titel: 'Gemeinsame Nacht im Beit HaMoked',
  solange: 'Solange führt das Programm deine Figur.',
  einladung: {
    text: 'Du bist zur gemeinsamen Nacht im Beit HaMoked eingeladen, vom Schließen der Tore bis zum ersten Los. Du bekommst den Namen eines der vierundzwanzig Häupter der Kohanim; deinen eigenen fragt niemand, und gespeichert wird nichts von dir.',
    quelle: `Tamid 1:1–3 · Namen: ${NAMEN_QUELLE} · Mehr: ☰, Datenschutz`,
    aufschrift: 'Hineingehen',
  },
  teilen: 'Verbringe mit mir die Nacht im Beit HaMoked:',
  weiter: { 4004: 'Hier weitermachen', 4008: 'Wieder hineingehen' },
  hilfe:
    '<p>Du eröffnest einen Raum und gibst den Link weiter. Wer ihn öffnet, ist in derselben Nacht. Ohne Link findet niemand den Raum.</p>' +
    '<p>Hier schliefen nachts wirklich viele zusammen: die Ältesten des Beit Aw auf den Steinstufen, die jungen Kohanim auf dem Boden, jeder auf seinem Bettzeug, und einer auf der Marmorplatte über den Schlüsseln (Tamid 1:1; Middot 1:8–9). Es sind also alle Kohanim. Platz ist für 22; die Quellen nennen keine Zahl, sie ist Annahme.</p>' +
    '<p><b>Die Nacht dauert ungefähr sechs Minuten</b>, die Uhr läuft so lange schneller. Einer wacht, die anderen schlafen, und sie lösen einander ab (Jachin zu Tamid 1:12). Wer morgen die Asche heben will, taucht unter, ehe der Memune kommt; sind alle Mitspieler untergetaucht, kommt er bald. Ihr öffnet ihm, stellt euch in den Kreis, einigt euch auf eine Zahl, streckt die Finger aus, und wen das Zählen trifft, der gewinnt. Danach prüft ihr in zwei Gruppen den Hof.</p>' +
    '<p>Das erste Los ist hier im Beit HaMoked gezeigt, wie Mefaresch und Tiferet Jisrael (Jachin zu Tamid 1:35) die Mischna lesen. Nach dem Rambam war es in der Lischkat HaGasit; so zeigt es die Rolle »Kohen« für einen allein.</p>' +
    '<p>Es gibt kein Konto, nur feste Sätze zum Sagen, und gespeichert wird nichts von dir (☰, Datenschutz). Geht der Letzte, ist der Raum fort; tut eine halbe Stunde niemand etwas, schließt er. Reißt das Netz ab, bleibt dein Platz zwei Minuten frei. Der Server ist kostenlos und hat am Tag nur begrenzt Zeit.</p>',
  platz: 'jung',
  nummer: (l) => (l.platz === 'jung' ? JUNGE.indexOf(l.figur) : l.platz === 'aeltester' ? AELTESTE.indexOf(l.figur) : null), // prettier-ignore
  empfang,
  tut,
  kurz: (ich) => PLATZNAME[ich.platz],
  plaetzemenue,
  /** Was man gerade tun kann, auch wenn im Kasten etwas anderes steht */
  taten(spiegel, tue) {
    return SPIEGELART.moked.moeglich(...spiegel.stand).map((was) => ({
      text: KNOEPFE[was],
      gruppe: 'Was du tun kannst',
      handlung: true,
      wahl: () => tue(was),
    }));
  },
  spiele,
  zeichne,
  /** Wie weit man gehen darf; der Server rechnet ebenso (netz/raumarten.js). */
  gelaende: (g, spiegel) => mitGrenzen(g, () => bereich(spiegel.wache, !!spiegel.meins?.getaucht, spiegel.will.ich)),
  grenze: ({ wache, meins }) =>
    meins?.getaucht
      ? 'Die Tore sind noch geschlossen (Middot 1:9).'
      : PHASEN_DRAUSSEN.has(wache.phase)
        ? 'Nur wer untergetaucht ist, geht in den Hof (Joma 3:3).'
        : 'Hier beginnt der geweihte Teil: erst untertauchen (Middot 1:6; Joma 3:3).',
};
