// Die Nachtwache der Levi’im als gemeinsamer Raum: Sätze, Plätze und Menü. Die Hülle dazu ist gemeinsam.js, die Regeln
// stehen in kern/rollen/wachraum.js.
import { NAMEN_QUELLE } from '../../daten/wachnamen.js';
import { AUFSEHER, DABEI, GESELL, PARBAR, POSTEN, TRAEGER, postenVon, waechterId } from '../../kern/rollen/wachraum.js';
import { ICH } from '../../netz/spiegel.js';
import { TEXTE } from './folgen.js';
import { abstand } from './gemeinsam.js';
import { KNOEPFE, LAGEN, LEISE } from './wache.js';

const AUFSCHRIFT = { ...KNOEPFE, aufwachen: 'Wach werden', mitgehen: 'Mit der Runde gehen' };
/** Was hier anders ist als auf der Wache allein */
const EIGEN = {
  wacht: () => ({
    text: 'Du stehst auf deiner Wache. Der Isch Har HaBajit macht die Runde, bei jedem kommt er vorbei. Setzen darfst du dich, schlafen nicht.',
    quelle: 'Middot 1:1–2; Tamid 27a',
  }),
  schlaeft: ({ levi, knopf }) =>
    levi
      ? knopf
        ? { text: 'Du bist eingeschlafen. Noch ist er nicht da.', quelle: 'Middot 1:2; das Auffahren ist eine Annahme' }
        : TEXTE.eingenickt
      : LAGEN.schlaeft({ levi }),
  geweckt: (o) =>
    o.w.sanft
      ? o.levi
        ? {
            text: 'Du wirst geweckt. Deine Wache geht weiter.',
            quelle: 'Middot 1:2; Mitspieler strafen einander nicht',
          }
        : { text: 'Du weckst ihn, und er wacht weiter. Mitspieler strafen einander nicht.', quelle: 'Middot 1:2' }
      : LAGEN.geweckt(o),
  // ----- Am Parbar zur Gesellschaft -----
  begleitet: () => ({
    text: 'Du leistest dem Wächter am Parbar Gesellschaft, denn hier draußen ist es abgelegen. Setz dich zu ihm.',
    quelle: 'Tamid 27a; Raschi zu Sewachim 55b',
  }),
  'sitzt-dabei': () => ({ text: 'Du sitzt bei ihm und leistest ihm Gesellschaft.', quelle: 'Tamid 27a' }),
  'fort-vom-parbar': () => ({ text: 'Du hast den Wächter am Parbar allein gelassen.', quelle: 'Tamid 27a', knopf: 'zurueck' }), // prettier-ignore
  // ----- Mit der Fackel vor dem Isch Har HaBajit -----
  traegt: ({ name, ruhe }) => ({
    text: ruhe
      ? `Du gehst mit dem Isch Har HaBajit zur Wache »${name}«, ohne Fackel, denn es ist ${ruhe}.`
      : `Du gehst dem Isch Har HaBajit mit der Fackel voran, zur Wache »${name}«.`,
    quelle: ruhe ? 'Middot 1:2; Lechem Schamajim zu Middot 1:2' : 'Middot 1:2; wer die Fackeln trug, ist Annahme',
  }),
  'geht-selbst': () => ({ text: 'Du gehst auf eigenen Wegen. Der Isch Har HaBajit macht seine Runde.', quelle: 'Middot 1:2' }), // prettier-ignore
  leuchtet: () => ({ text: 'Ihr bleibt stehen. Wer wach ist, steht auf und grüßt den Isch Har HaBajit.', quelle: 'Middot 1:2' }), // prettier-ignore
  'sieht-nach': () => ({ text: 'Der Wächter steht nicht auf. Der Isch Har HaBajit sieht nach.', quelle: 'Middot 1:2' }),
  'faehrt-auf': () => ({ text: 'Der Wächter hat geschlafen und fährt auf.', quelle: 'Middot 1:2' }),
};
const PLATZNAME = {
  waechter: 'Am Parbar wachen',
  begleiter: 'Gesellschaft am Parbar',
  aufseher: 'Isch Har HaBajit',
  fackel: 'Mit den Fackeln vorangehen',
};
/** Wo jemand ist, als Teil eines Satzes: »Schallum …« */
const TUT = {
  waechter: (l) => (postenVon(l.figur) === PARBAR ? 'wacht am Parbar' : `wacht: ${POSTEN[postenVon(l.figur)].name}`),
  begleiter: () => 'sitzt am Parbar beim Wächter',
  aufseher: () => 'macht die Runde',
  fackel: () => 'geht mit auf die Runde',
};
const tut = (l) => TUT[l.platz](l);
/**
 * Was beim Eintreten gesagt wird: bei wem man ist oder, wenn man allein auf seinem Posten steht, wo die anderen sind.
 * @param f Figuren
 */
function empfang(leute, f) {
  const ich = leute.find((l) => l.ich),
    m = f[ich.id],
    weit = (l) => (f[l.id] ? Math.hypot(f[l.id].x - m.x, f[l.id].y - m.y) : Infinity),
    andere = leute.filter((l) => !l.ich).sort((a, b) => weit(a) - weit(b));
  if (!andere.length) return 'Der Raum ist offen. Lade andere ein.';
  if (weit(andere[0]) < 20) return `Du bist bei ${andere[0].name}.`;
  const mehr = andere.length > 1 ? `, ${andere.length - 1 === 1 ? 'einer ist' : `${andere.length - 1} sind`} noch da` : ''; // prettier-ignore
  return `${ich.platz === 'waechter' ? 'An diesem Posten wacht einer allein. ' : ''}${andere[0].name} ${tut(andere[0])}${mehr}.`; // prettier-ignore
}

/** @param wahl (platz, posten) => void · leute wer da ist · jetzt der eigene Eintrag daraus */
const plaetzemenue = (wahl, leute = [], jetzt = null) => {
  const am = (figur) => leute.find((l) => l.figur === figur),
    traeger = TRAEGER.map(am).filter(Boolean),
    parbar = waechterId(PARBAR);
  // Wer den Platz schon hat; ist es jemand anderes, ist er nicht zu wählen.
  const hat = { waechter: am(parbar), begleiter: am(GESELL), aufseher: am(AUFSEHER) };
  return Object.entries(PLATZNAME).map(([platz, text]) => {
    const aktiv = platz === 'waechter' ? jetzt?.figur === parbar : jetzt?.platz === platz,
      da = aktiv ? null : platz === 'fackel' ? traeger.length > 1 && traeger[0] : hat[platz];
    return {
      text,
      unterzeile: da
        ? platz === 'fackel'
          ? `das tun schon ${traeger.map((l) => l.name).join(' und ')}`
          : `das tut schon ${da.name}`
        : {
            waechter: 'draußen im Westen; nur hier wacht man nicht allein',
            begleiter: 'beim Wächter sitzen (Tamid 27a)',
            aufseher: 'du machst die Runde von Wache zu Wache',
            fackel: 'zu zweit vor dem Isch Har HaBajit (Middot 1:2)',
          }[platz],
      gruppe: jetzt ? 'Platz wechseln' : 'Einen Raum eröffnen',
      aktiv,
      gesperrt: !!da,
      wahl: () => aktiv || wahl(platz, platz === 'waechter' ? PARBAR : null),
    };
  });
};
const PLATZKURZ = { begleiter: 'Am Parbar', aufseher: PLATZNAME.aufseher, fackel: 'Auf der Runde' };
const kurz = (ich) =>
  ich.platz !== 'waechter' ? PLATZKURZ[ich.platz] : postenVon(ich.figur) === PARBAR ? 'Am Parbar' : POSTEN[postenVon(ich.figur)].name; // prettier-ignore

/** Was der Kasten sagt und tut; siehe erzeugeGemeinsam() */
function spiele({ spiegel, gang, ruhe, heisst }) {
  let wie = null, // { text, quelle, bis }: so endete der Besuch bei mir
    geschlagen = false; // hat ihn der Isch Har HaBajit des Programms geweckt?
  const levi = () => spiegel.will.ich !== AUFSEHER;
  return {
    dunkel: (l) => l.lage === 'schlaeft' && levi() && 0.93,
    inhalt(l) {
      const w = spiegel.wache,
        o = { ...l, w, levi: levi(), ruhe: ruhe(), gang: 0, name: POSTEN[w.naechster].name },
        ruhig = /^(wacht|sitzt|muede|pendelt|andere)$/.test(l.lage),
        t = wie && performance.now() < wie.bis && ruhig ? wie : (EIGEN[l.lage] ?? LAGEN[l.lage])(o),
        knopf = l.knopf ?? (t.knopf in AUFSCHRIFT ? t.knopf : null);
      return {
        ...t,
        knopf,
        aufschrift: knopf && (t.knopf && !(t.knopf in AUFSCHRIFT) ? t.knopf : AUFSCHRIFT[knopf]),
        leise: LEISE.has(knopf),
      };
    },
    tue(was) {
      if (was !== 'zurueck') return gang().wache(was);
      const p = POSTEN[postenVon(spiegel.will.ich)] ?? DABEI;
      gang().geheZu([p.x, p.y]);
    },
    spricht: (id, s) =>
      s === 'frage' ? 'Die anderen Wächter fragen:'
      : s === 'auskunft' ? 'Und man sagt:'
      : id === ICH ? 'Du sagst:'
      : `${heisst(id) ?? 'Der Wächter'} sagt:`, // prettier-ignore
    /** Frage und Antwort hört nur, wer in der Nähe der Wache ist, um die es geht. */
    hoert: (e, ich) => !!e.wer || abstand(POSTEN[spiegel.wache.naechster], ich) <= 60,
    ereignis(e, figuren) {
      if (e.art === 'sagt') {
        // Wer die Fackel trägt, steht schon halb abgewandt und soll sehen, wer da grüßt.
        if (e.satz === 'gruss' && TRAEGER.includes(spiegel.will.ich)) gang().blicke(figuren[e.wer]);
      } else if (e.art === 'vorbei' && e.wer === ICH) {
        gang().gewand(false);
        const text = e.wie === 'gegruesst' || (e.wie === 'geweckt' && !geschlagen) ? null : LAGEN['geht-weiter'](e);
        wie = text && { ...text, bis: performance.now() + 7000 };
        geschlagen = false;
      } else if (e.art === 'geweckt' && e.wer === ICH) {
        geschlagen = !e.sanft;
        if (geschlagen && !ruhe()) gang().gewand(true);
      } else if (e.art === 'kommt' && e.wer === ICH) gang().blicke(figuren.f1);
      else if (e.art === 'vor-dir' && e.wer === ICH) gang().blicke(figuren[AUFSEHER]);
      else if (e.art === 'erkannt' && [AUFSEHER, ...TRAEGER].includes(spiegel.will.ich)) gang().blicke(figuren[e.wer]);
      else return false;
      return true;
    },
  };
}

export const NACHTWACHE = {
  titel: 'Gemeinsame Nachtwache',
  solange: 'Solange wacht das Programm für dich.',
  einladung: {
    text: 'Du bist zur gemeinsamen Nachtwache eingeladen. Du bekommst den Namen eines Torhüters; deinen eigenen fragt niemand, und gespeichert wird nichts von dir.',
    quelle: `Namen: ${NAMEN_QUELLE} · Mehr: ☰, Datenschutz`,
    aufschrift: 'Mitwachen',
  },
  teilen: 'Wache mit mir im Beit HaMikdasch:',
  weiter: { 4004: 'Hier weiterwachen', 4008: 'Weiterwachen' },
  hilfe:
    '<p>Du eröffnest einen Raum und gibst den Link weiter. Wer ihn öffnet, ist in derselben Nacht. Ohne Link findet niemand den Raum.</p><p>Es gibt nur die Plätze, die überliefert sind. <b>Zu zweit</b> seid ihr am Parbar: Einer wacht, der andere sitzt zur Gesellschaft bei ihm (Tamid 27a). <b>Zu dritt</b> könnt ihr auch die Runde gehen: der Isch Har HaBajit und zwei, die mit Fackeln vorangehen (Middot 1:2; dass es zwei waren, ist Annahme). <b>Alle anderen</b> wachen jeder allein auf einem der übrigen zwanzig Posten (Middot 1:1; Rosch zu Tamid 27a), und die Runde kommt bei jedem vorbei. Mehr als 25 haben in einem Raum keinen Platz.</p><p>Jeder bekommt den Namen eines Torhüters (I Chronik 9:17; 26:1–11). Es gibt kein Konto, nur feste Sätze zum Sagen, und gespeichert wird nichts von dir (☰, Datenschutz). Geht der Letzte, ist der Raum fort; tut eine halbe Stunde niemand etwas, schließt er.</p><p>Reißt das Netz ab, bleibt dein Platz zwei Minuten frei, und du kommst von selbst zurück. Der Server ist kostenlos und hat am Tag nur begrenzt Zeit.</p><p>Alle anderen Rollen laufen wie immer nur in deinem Browser.</p>',
  platz: 'waechter',
  /** Welcher von mehreren gleichen Plätzen, für den Wiedereintritt */
  nummer: (l) => (l.platz === 'fackel' ? TRAEGER.indexOf(l.figur) : postenVon(l.figur) < 0 ? null : postenVon(l.figur)),
  empfang,
  tut,
  kurz,
  plaetzemenue,
  spiele,
};
