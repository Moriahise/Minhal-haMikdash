// Die Nachtwache zum Mitspielen: sagt in einem Satz, was gerade geschieht, nennt die Quelle und bietet den einen Knopf an,
// der weiterführt. Was wann geschieht, entscheidet der Kern (kern/rollen/wache.js); hier stehen nur Worte und Bedienung.
import blatt, { SAETZE } from '../../dienste/nachtwache.js';
import { GAENGE, ICH, POSTEN, lageDerWache } from '../../kern/rollen/wache.js';
import { neu, schreibe, setze } from '../betrachten/hilfen.js';
import { TEXTE, erzeugeFolge, erzeugeSchleier } from './folgen.js';

const q = (id) => blatt.ablauf.find((s) => s.id === id);
const KNOEPFE = {
  setzen: 'Hinsetzen',
  aufstehen: 'Aufstehen',
  gruessen: '»Schalom« sagen',
  weiter: 'Weiter wachen',
  pendeln: 'Auf und ab gehen',
  zurueck: 'Zurück auf den Posten',
  ueberspringen: 'Überspringen',
  folgen: 'Den Fackeln folgen',
  'zur-naechsten': 'Zur nächsten Wache',
  nachsehen: 'Im Licht nachsehen',
  wecken: 'Mit dem Stab wecken',
  beenden: 'Wache beenden',
};
/** Leise Knöpfe: Man darf, muss aber nicht. */
const LEISE = new Set(['setzen', 'ueberspringen']);

/** Lage → was dort steht; o = { nah, name, w, levi, ruhe, wie, gang } */
const LAGEN = {
  antreten: () => ({ text: 'Du trittst deine Wache an.', quelle: 'Middot 1:1' }),
  // ----- Levi -----
  wacht: ({ gang }) => ({
    text:
      gang > 1
        ? 'Du wachst weiter. Bald kommt der Isch Har HaBajit wieder vorbei.'
        : 'Du stehst auf deiner Wache. In der Nacht kommt der Isch Har HaBajit vorbei. Setzen darfst du dich, schlafen nicht.',
    quelle: 'Middot 1:1–2; Tamid 27a',
  }),
  sitzt: () => ({
    text: 'Du sitzt. Das ist erlaubt, nur wird man dabei schneller müde.',
    he: q('wachen').he,
    quelle: 'Tamid 27a',
  }),
  muede: () => ({ text: 'Dir werden die Augen schwer.', quelle: 'Tamid 27a' }),
  pendelt: () => ({ text: 'Du gehst auf und ab und wirst wieder munter.', quelle: 'Annahme' }),
  kommt: ({ ruhe }) => ({
    text: ruhe
      ? `Der Isch Har HaBajit kommt auf seiner Runde näher, ohne Fackeln, denn es ist ${ruhe}.`
      : 'Fackeln! Der Isch Har HaBajit kommt auf seiner Runde näher.',
    quelle: ruhe ? 'Middot 1:2; Lechem Schamajim zu Middot 1:2' : 'Middot 1:2',
  }),
  'vor-dir': () => ({ text: 'Der Isch Har HaBajit steht vor dir und wartet auf deinen Gruß.', quelle: 'Middot 1:2' }),
  'vor-dir-sitzend': () => ({
    text: 'Der Isch Har HaBajit steht vor dir. Steh auf und grüße ihn!',
    quelle: 'Middot 1:2',
    knopf: 'Aufstehen und »Schalom« sagen',
  }),
  'steht-auf': () => ({ text: 'Du stehst vor ihm auf.', quelle: 'Middot 1:2' }),
  gegruesst: () => ({ text: 'Er nickt und geht weiter zur nächsten Wache.', quelle: 'Middot 1:2' }),
  'geht-weiter': ({ wie }) =>
    wie === 'geweckt'
      ? TEXTE.danach
      : wie === 'gestanden'
        ? {
            text: 'Du bist aufgestanden, also hast du nicht geschlafen. Er geht weiter.',
            quelle: 'Jachin zu Middot 1:15',
          }
        : wie === 'leer'
          ? { text: 'Er fand deinen Posten leer und ist weitergegangen.', quelle: 'Annahme' }
          : { text: 'Er geht weiter zur nächsten Wache.', quelle: 'Middot 1:2' },
  vorbei: (o) =>
    o.wie && o.wie !== 'gegruesst'
      ? LAGEN['geht-weiter'](o)
      : {
          text: `Die ganze Nacht geht er von Wache zu Wache. Er war ${['', 'einmal', 'zweimal', 'dreimal'][o.gang]} bei dir.`,
          quelle: 'Rambam, Beit HaBechira 8:10',
        },
  fort: () => ({ text: 'Du hast deinen Posten verlassen.', quelle: 'Middot 1:1', knopf: 'zurueck' }),
  andere: () => ({ text: 'In der Nähe wurde ein Wächter schlafend gefunden.', quelle: 'Middot 1:2' }),
  schlaeft: ({ levi }) =>
    levi
      ? TEXTE.eingenickt
      : { text: 'Er schläft.', he: 'נִכָּר שֶׁהוּא יָשֵׁן, חוֹבְטוֹ בְּמַקְלוֹ', quelle: 'Middot 1:2; Rambam, Beit HaBechira 8:10' },
  geweckt: ({ levi, ruhe }) =>
    levi
      ? TEXTE[ruhe ? 'geweckt_schabbat' : 'geweckt']
      : {
          text: ruhe
            ? 'Der Wächter fährt auf und wacht weiter.'
            : 'Der Wächter fährt auf und wacht weiter. Du dürftest sein Gewand verbrennen, musst es aber nicht.',
          quelle: 'Middot 1:2',
        },
  morgen: ({ w }) => ({
    text: `Der Morgen graut, deine Wache ist zu Ende. ${w.schliefen ? 'Bleib in der nächsten Nacht wach!' : 'Du hast die ganze Nacht gewacht.'}`,
    quelle: 'Rambam, Beit HaBechira 8:2; 8:8',
    knopf: 'beenden',
  }),
  // ----- Isch Har HaBajit -----
  gehen: ({ name, nah, ruhe, w }) => ({
    text: `${w.besucht ? 'Weiter' : 'Du machst die Runde'} zur Wache »${name}«${nah > 45 ? `, noch ${Math.round(nah / 10) * 10} Ellen` : ''}.`,
    quelle: ruhe ? 'Middot 1:2; Lechem Schamajim zu Middot 1:2' : 'Middot 1:2; Rambam, Beit HaBechira 8:10',
    ...(ruhe && nah <= 45 && !w.folgt && { knopf: 'Den Begleitern folgen' }),
  }),
  'vor-ihm': () => ({ text: 'Du bleibst stehen. Wer wach ist, steht auf und grüßt dich.', quelle: 'Middot 1:2' }),
  gruesst: () => ({ text: 'Er steht vor dir und grüßt: Er ist wach.', quelle: 'Middot 1:2' }),
  still: () => ({ text: 'Er steht nicht auf und sagt nichts.', quelle: 'Middot 1:2; Jachin zu Middot 1:15' }),
  runde: ({ w }) => ({
    text: `Du warst bei allen ${POSTEN.length} Wachen der Levi’im. ${w.geweckt ? `${w.geweckt === 1 ? 'Einer hat' : `${w.geweckt} haben`} geschlafen.` : 'Alle waren wach.'}`,
    quelle: 'Middot 1:1–2',
    knopf: 'beenden',
  }),
};

/**
 * @param o.gang aus gehen.js, mit den Regeln der Wache im Kern
 * @param o.ruhe Name des Tages, an dem keine Fackel getragen wird (Schabbat, Jom Kippur), sonst null
 * @param o.uhr (anteil) => void: stellt die Zeit der Nacht, 0 = Beginn, 1 = Morgengrauen
 * @param o.beende () => void
 */
export function erzeugeWachspiel({ eltern, gang, rolle, ruhe, uhr, beende }) {
  const levi = rolle === 'levi',
    text = neu('span', 'er-was'),
    he = neu('span', 'er-spruch'),
    de = neu('span', 'er-deutsch'),
    quelle = neu('small', 'er-quelle'),
    frist = neu('i', 'er-frist'),
    kasten = neu('div', 'er-kasten', text, he, de, quelle, frist),
    tat = neu('button', 'er-tat'),
    feld = neu('div', 'er-aufgabe', kasten, tat);
  he.lang = 'he';
  he.dir = 'rtl';
  kasten.setAttribute('role', 'status');
  frist.setAttribute('aria-hidden', 'true');
  eltern.append(feld);
  eltern.classList.add('er-rolle');
  const schleier = erzeugeSchleier(eltern),
    folge = erzeugeFolge({ schleier, gewand: gang.gewand, schabbat: !!ruhe, ich: ICH });
  let wie = '', // so endete der letzte Besuch
    spruch = null, // { satz, bis }
    kommando = null,
    gewechselt = 0; // wann der Knopf zuletzt etwas anderes wurde

  function tue() {
    // Wer im selben Augenblick tippt, in dem der Knopf wechselt, meinte den alten.
    if (!kommando || performance.now() - gewechselt < 250) return;
    const was = kommando;
    if (was === 'beenden') return beende();
    const los = () => (gang.wache(was), zeige());
    if (was === 'zurueck') {
      const p = POSTEN[gang.zustand.wache.posten];
      gang.geheZu([p.x, p.y]);
    } else if (was === 'weiter' || was === 'zur-naechsten') {
      if (kommando) schleier.blende(los);
      kommando = null;
      setze(tat, 'disabled', '');
      return;
    } else los();
    zeige();
  }
  tat.onclick = tue;
  const taste = (e) => {
    if (e.code !== 'Enter' && e.code !== 'Space') return;
    if (
      e.repeat ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.target.closest?.('button, a, input, select, dialog, .ob-menue')
    )
      return;
    e.preventDefault();
    tue();
  };
  window.addEventListener('keydown', taste, true);

  function zeige() {
    const z = gang.zustand,
      w = z.wache,
      l = lageDerWache(z);
    if (!w) return;
    const t = LAGEN[l.lage]({ ...l, w, levi, ruhe, wie, gang: w.gang, name: POSTEN[w.naechster].name }),
      satz = spruch && performance.now() < spruch.bis ? SAETZE[spruch.satz] : null,
      k = l.knopf ?? (t.knopf in KNOEPFE ? t.knopf : null);
    schreibe(text, satz ? { gruss: levi && spruch.wer === ICH ? 'Du sagst:' : 'Der Wächter sagt:', frage: 'Die anderen Wächter fragen:', auskunft: 'Und man sagt:' }[spruch.satz] : t.text); // prettier-ignore
    schreibe(he, satz ? satz.he : (t.he ?? ''));
    schreibe(de, satz ? `»${satz.de}«` : '');
    schreibe(quelle, satz ? satz.quelle : t.quelle);
    he.hidden = !he.textContent;
    de.hidden = !satz;
    frist.hidden = l.frist == null;
    if (l.frist != null) frist.style.transform = `scaleX(${l.frist.toFixed(3)})`;
    if (k !== kommando) {
      kommando = k;
      gewechselt = performance.now();
    }
    tat.hidden = !k;
    setze(tat, 'disabled', null);
    if (k) schreibe(tat, t.knopf && !(t.knopf in KNOEPFE) ? t.knopf : KNOEPFE[k]);
    tat.classList.toggle('er-leise', LEISE.has(k));
    setze(feld, 'data-lage', l.lage);
    setze(eltern, 'style', `--bt-karte:${feld.offsetHeight}px`);
  }

  return {
    ereignis(e) {
      folge.ereignis(e);
      if (e.art === 'sagt')
        spruch = { satz: e.satz, wer: e.wer, bis: performance.now() + (e.satz === 'gruss' ? 3400 : 5200) };
      else if (e.art === 'vorbei' && (e.wer === ICH || !levi)) wie = e.wie;
      else if (e.art === 'gang') uhr((e.nr - 1) / GAENGE);
      else if (e.art === 'posten') uhr((gang.zustand.wache.besucht / POSTEN.length) * 0.95);
      else if (e.art === 'morgen' || e.art === 'runde') uhr(1);
      else if (e.art === 'kommt') gang.blicke(gang.zustand.figuren.f1);
      else if (e.art === 'vor-dir') gang.blicke(gang.zustand.figuren.isch);
      else if (e.art === 'erkannt') gang.blicke(gang.zustand.figuren[e.wer]);
      else return;
      if (e.art === 'vorbei' || e.art === 'gang') spruch = null;
      zeige();
    },
    zeige,
    entferne() {
      window.removeEventListener('keydown', taste, true);
      schleier.entferne();
      feld.remove();
      eltern.classList.remove('er-rolle');
      setze(eltern, 'style', null);
    },
  };
}
