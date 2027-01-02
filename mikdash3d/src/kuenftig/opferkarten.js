// Die Karten der Opfer und Feste im künftigen Haus. Die Texte sind die des Zweiten Tempels (daten/mitdienen.js); hier kommt dazu, wo der
// Schritt nach Jecheskel geschieht, und was dort anders ist. Wird erst geladen, wenn man zu einem Opfer geht (oberflaechen/kuenftig/index.js).
import { FOLGE, OPFER, kennung } from './opferliste.js';
import { bodenFuer, opferdienst, rueck } from './opfer.js';
import { DIENST, kapitelAm, schlussAm } from '../daten/mitdienen.js';
import { GIPFEL } from './hebe.js';
import { nachWelt, versperrt } from './jecheskel.js';
import { findeWeg } from './weg.js';

// ---------- Was hier anders heißt ----------
const ERSATZ = [
  [/An den Haken der Zwergsäulen, wie am Morgen\./, 'An den Haken, wie am Morgen.'],
  [/an die Haken der Zwergsäulen/g, 'an die Haken'],
  [/zu den eisernen Haken an den Säulen/, 'zu den Haken'],
  [/Marmortischen zwischen den Säulen/, 'Tischen'],
  [/in der Esrat Naschim/gi, 'im äußeren Hof'],
  [/die ganze Esrat Naschim/, 'der ganze äußere Hof'],
  [/liegen an den Ringen in zwei Reihen/, 'liegen in zwei Reihen'],
  [/an den Ring geführt/, 'an den Platz der Schechita geführt'],
  [/am Ring\b/, 'am Platz der Schechita'],
  [/am zweiten Ring/, 'am Platz der Schechita'],
  [/Darum bläst man heute am Wassertor nicht/, 'Darum bläst man heute am Tor nicht'],
];
/** dienst/schritt → was statt des Textes im Zweiten Tempel gilt */
// prettier-ignore
const ANDERS = {
  'tamid/los': { text: 'Ihr steht im Kreis. Der Memune ruft euch zum Los: Dreizehn bekommen heute einen Dienst.' },
  'tamid/barkai': { annahme: 'dass man auf der äußeren Mauer im Osten steht' },
  'tamid/lamm': { text: 'Das Lamm für das Tamid wartet am Nordtor. Wer das Tamid gewonnen hat, führt es selbst.' },
  'tamid/geraete': { text: 'Ihr holt die silbernen und goldenen Geräte und stellt sie auf den silbernen Tisch.' },
  'tag-kohen/erstes-los': { text: 'Wer untergetaucht ist, steht im Kreis. Einer von euch wird die Asche heben.' },
  'tag-saenger/lehrjahre': { text: 'Vor der Kammer der Sänger lernen die Jungen. Einer ist heute fünfundzwanzig geworden und möchte auf den Duchan.' },
  'tag-maamad/maamad-tor': { text: 'Du stehst vor dem inneren Nordtor, und seine Flügel öffnen sich. Du bist kein Kohen und kein Levi, und doch hast du hier heute einen Dienst.' },
  'tag-maamad/maamad-zweites-lamm': { text: 'Es ist Nachmittag, und du stehst wieder an deinem Platz. Drüben schächtet man das zweite Lamm.' },
  'saenger/ruf': { text: 'Du stehst an der Kammer der Sänger, neben dem Nordtor des inneren Hofes. Gleich wirft man die Magrefa.' },
  'segen/ruf': { text: 'Du wartest im Süden des inneren Hofes. Gleich wirft man zwischen Ulam und Altar die Magrefa.' },
  'schofar-rosch-haschana/schofar-horn': {
    text: 'Du stehst am inneren Osttor, links und rechts je einer mit einer silbernen Trompete. Das Volk ist im äußeren Hof.',
    annahme: 'der Platz am inneren Osttor, dass es nach dem Mussaf geschieht und dass ein Kohen das Schofar bläst',
  },
  'segan-jom-kippur/segan-rolle': { text: 'Im äußeren Hof. Der Chasan gab die Rolle dem Haupt der Versammlung, der gab sie dir. Der Kohen Gadol steht auf, um sie zu empfangen.' },
  'helfer-jom-kippur/an-der-stange': { annahme: 'der Weg durch das Nordtor; das Beit HaDeschen liegt nördlich der Stadt (Joma 68a)' },
  'isch-iti/geleit': { annahme: 'dass man durch das Nordtor hinausgeht' },
  'isch-iti/speise-wasser': { text: 'Vor dir liegt der Weg zum Tor und dann nach Osten. An jeder Hütte wird man dir sagen: »Hier ist Speise, hier ist Wasser«, obwohl heute alle fasten.' },
  'beit-haschoewa/leuchter-oel': { text: 'Im äußeren Hof stehen goldene Leuchter, jeder mit vier Schalen und vier Leitern. Dein Krug ist schwer.' },
  'beit-haschoewa/leuchter-schale': { text: 'Oben angekommen. Vor dir die Schale des Leuchters, unter dir der äußere Hof.' },
  'beit-haschoewa/leuchter-licht': { text: 'Gleich brennen die Dochte. Fromme und Männer der Tat werden mit Fackeln tanzen, die Levi’im spielen auf den Stufen.' },
  'pessach-reihe/schale-fuellen': { text: 'Ein Jisrael schächtet sein Tier vor dir. Schächten darf jeder; ab hier gehört der Dienst den Kohanim.' },
};
/**
 * Was Jecheskel an diesen Tagen selbst darbringen lässt (45:18–25; 46:4–7). Gezeigt werden die Zahlen der Tora: Nach dem Rambam
 * gelten die des Propheten der Einweihung und nicht für alle Zeiten, und Rabbi Jochanan überlässt ihre Deutung Elijahu.
 */
// prettier-ignore
const BEI_JECHESKEL = {
  'mussaf-schabbat': ['»Am Tag des Schabbat sechs fehlerlose Lämmer und ein fehlerloser Widder«, bringt der Nassi.', 'Jecheskel 46:4'],
  'mussaf-rosch-chodesch': ['»Am Tag des Neumonds ein junger Stier … sechs Lämmer und ein Widder.« Die Tora nennt zwei Stiere und sieben Lämmer. Daraus lernt die Gemara: Wer nicht alle findet, bringt, was er hat.', 'Jecheskel 46:6; Bamidbar 28:11; Menachot 45a'],
  'mussaf-pessach': ['»Sieben Stiere und sieben Widder … täglich, sieben Tage lang, und einen Ziegenbock als Chatat.«', 'Jecheskel 45:23'],
  'mussaf-sukkot': ['»Im siebten Monat, am fünfzehnten Tag, am Fest, bringt er dasselbe, sieben Tage lang.«', 'Jecheskel 45:25'],
};
// prettier-ignore
const EINWEIHUNG = ['weise', 'Die Zahlen in Jecheskel gelten der Einweihung des dritten Hauses, »für alle Zeiten« gelten die der Tora. So entscheidet der Rambam, und so wird es hier gezeigt. Rabbi Jochanan sagt über einen dieser Abschnitte: »Elijahu wird ihn einst deuten.«', 'Rambam, Maasse HaKorbanot 2:14–15; Menachot 45a'];
function ersetze(text) {
  if (!text) return text;
  return ERSATZ.reduce((t, [von, nach]) => t.replace(von, nach), text);
}
/**
 * Was bei einer Handlung erklingt: Name, Sekunde und wo im Zweiten Tempel, so wie es der Tageslauf dort meldet (KLAENGE in
 * mikdash/szene.js). Die Magrefa wirft man zwischen Ulam und Altar (Tamid 5:6).
 */
// prettier-ignore
const KLANG = {
  'chazozrot/tore': ['tekiot', 0.6, 182.4, 62.5, 16.5],
  'chazozrot/marmortisch': ['tekiot', 0.6, 138.6, 109, 21],
  'chazozrot/perek': ['tekiot', 0.4, 171.3, 68.7, 19],
  'chazozrot/dritter-perek': ['tekiot', 0.4, 171.3, 68.7, 19],
  'tamid-nachmittag/tekia': ['tekiot', 0.6, 138.6, 109, 21],
  'tamid-nachmittag/lied': ['tekiot', 0.4, 171.3, 68.7, 19],
  'saenger/perek': ['tekiot', 0.4, 171.3, 68.7, 19],
  'nisuch-hamajim/wasser-giessen': ['tekiot', 2.6, 136.6, 83.6, 27.8],
  'schofar-rosch-haschana/reihe-malchujot': ['schofar', 0.3, 201, 67.5, 16.5],
  'schofar-rosch-haschana/reihe-sichronot': ['schofar', 0.3, 201, 67.5, 16.5],
  'schofar-rosch-haschana/reihe-schofarot': ['schofar', 0.3, 201, 67.5, 16.5],
  'ketoret-morgen/magrefa': ['magrefa', 1],
  'ketoret-nachmittag/magrefa': ['magrefa', 1],
  'saenger/ruf': ['magrefa', 1.2],
  'segen/ruf': ['magrefa', 1.2],
};
/** Beim Fahrplan hört man im Dunkeln das Wasser, sonst nur die Trompeten beim Pessach (Pessachim 5:5) */
const planklang = (s) => (s.roh.dunkel ? ['wasser', 0.3, ...s.platz] : s.id === 'p-chazozrot' ? ['tekiot', 0.6, 182.4, 52.6, 16.5] : null); // prettier-ignore
const MAGREFA = [-25, 12, 10.5];
const satz = (t) => ((t = t.trim()), t[0].toUpperCase() + t.slice(1) + (/[.!?«]$/.test(t) ? '' : '.'));
/** Woher ein Satz kommt: aus der Tora, aus Jecheskel, von Propheten, aus den Schriften, aus Mischna und Gemara oder von den Weisen danach */
export function stufeVon(quelle) {
  const erste = quelle.replace(/^I+ /, '').split(/[ ,;]/)[0];
  if (/^(Bereschit|Schemot|Wajikra|Bamidbar|Devarim)$/.test(erste) && !/^Wajikra Rabba/.test(quelle)) return 'tora';
  if (erste === 'Jecheskel') return 'vers';
  if (/^(Jeschajahu|Jirmejahu|Secharja|Malachi|Schmuel|Melachim|Hoschea|Amos|Micha)$/.test(erste)) return 'prophet';
  if (/^(Tehillim|Mischlei|Esra|Nechemja|Daniel|Diwrei|Chronik)$/.test(erste)) return 'schrift';
  return /^(Rambam|Raschi|Bartenura|Tosafot|Rema|Ramban|Radak|Malbim|Metzudat|Sifrei|Wajikra)$/.test(erste)
    ? 'weise'
    : 'haus2';
}

/** Alle Karten eines Dienstes, in der Folge des Tages; tag = ein bestimmter Tag statt dessen aus opferliste.js */
export function opferkarten(id, tag = null) {
  const { dienst, schritte, iso, stunde } = opferdienst(id, tag),
    { name, gruppe } = OPFER.find((o) => o.id === id) ?? { name: dienst.name, gruppe: '' },
    amTag = DIENST.get(id) === dienst,
    kapitel = amTag ? kapitelAm(dienst, iso) : dienst.KAPITEL,
    SCHLUSS = amTag ? schlussAm(dienst, iso) : dienst.SCHLUSS,
    i = FOLGE.indexOf(id),
    danach = OPFER[i + 1]?.gruppe === gruppe ? FOLGE[i + 1] : null;
  const nachbar = (s) => s && { id: kennung(id, s.nr && s.id), name: s.roh.titel };
  return schritte.map((s, n) => {
    const { roh } = s,
      herkunft = roh.kennung?.includes('/') ? roh.kennung : `${id}/${s.id}`,
      anders = ANDERS[herkunft] ?? {},
      teil = kapitel?.find((k) => k.nr === roh.kapitel),
      frage = roh.frage,
      letzter = n === schritte.length - 1;
    const annahme = anders.annahme ?? ersetze(roh.annahme);
    const punkte = [
      [stufeVon(roh.quelle), s.plan ? roh.text : roh.de ? `»${roh.de.replace(/^»|«$/g, '')}«` : frage || !roh.dabei ? roh.spruch : ersetze(roh.dabei), roh.quelle], // prettier-ignore
      ...(letzter && SCHLUSS?.quelle && !s.plan ? [[stufeVon(SCHLUSS.quelle), `»${(SCHLUSS.de ?? SCHLUSS.he).replace(/^»|«$/g, '')}«`, SCHLUSS.quelle]] : []), // prettier-ignore
      ...(!n && BEI_JECHESKEL[id] ? [['vers', ...BEI_JECHESKEL[id]], EINWEIHUNG] : []),
      ...(annahme ? [['annahme', satz(annahme)]] : []),
    ];
    const karte = {
      id: kennung(id, n && s.id),
      gruppe,
      name: roh.titel,
      he: roh.he ?? roh.spruch,
      unterzeile: `${name}${teil && kapitel.length > 1 ? ' · ' + teil.name : ''} · ${n + 1} von ${schritte.length}`,
      ...(!n && { kapitel: [name, dienst.titel] }),
      tipp: anders.text ?? ersetze(roh.text),
      tat: roh.tat ?? (s.plan ? null : 'Jetzt tun'),
      dabei: ersetze(roh.dabei),
      frage: frage && { ...frage, falsch: ersetze(frage.falsch), text: ersetze(frage.text) },
      weiter: nachbar(schritte[n + 1]) ?? (danach && { id: kennung(danach), name: OPFER.find((o) => o.id === danach).name }), // prettier-ignore
      zurueck: nachbar(schritte[n - 1]),
      schluss: letzter ? ersetze(SCHLUSS?.text) : null,
      vonvorn: letzter ? kennung(id) : null,
      hinaus: ['pilger', 'omer-schnitt', 'gericht'].includes(id) ? ['Zum Berg des Hauses', 'berg'] : ['Hinaus in den Hof', 'innenhof'], // prettier-ignore
      // Für »Erleben« im dritten Tempel (oberflaechen/erleben3)
      schritt: s.id,
      teil,
      spruch: roh.spruch,
      de: roh.de,
      quelle: roh.quelle,
      annahme: annahme ? satz(annahme) : null,
      nr: n,
      stunde: () => stunde(n),
      abend: roh.abend ?? ['beit-haschoewa', 'omer-schnitt'].includes(id),
      // Der Fahrplan: Tag und Stunden, in denen der Punkt möglich ist, und warum er an diesem Ort geschieht
      ...(s.plan && { plan: true, zeit: s.wann, hier: s.ort.hier, dunkel: roh.dunkel, waehlt: roh.waehlt, dauer: s.dauer }), // prettier-ignore
    };
    // Wo man steht, rechnet erst, wer hingeht: Jeder Schritt braucht dafür den ganzen Tag
    let ort = null;
    const rechne = () => (ort ??= ortskarte(s, schritte[n - 1]));
    Object.defineProperty(karte, 'punkte', { enumerable: true, get: () => [punkte[0], s.ort.hier, ...punkte.slice(1)] }); // prettier-ignore
    Object.defineProperty(karte, 'dienst', { enumerable: true, get: rechne });
    const laut = s.plan ? planklang(s) : KLANG[herkunft];
    if (laut) Object.defineProperty(karte, 'klang', { enumerable: true, get: () => [laut[0], laut[1], laut[2] ? rueck(s.ort, ...laut.slice(2)) : MAGREFA] }); // prettier-ignore
    return karte;
  });
  function ortskarte(s, vorher) {
    if (s.plan) return plankarte(s, vorher);
    const [x, y, h] = s.steht,
      [a, b] = nachWelt(x, y),
      weit = vorher ? Math.hypot(x - vorher.steht[0], y - vorher.steht[1]) : Infinity;
    return {
      art: 'opfer-' + id + (tag ? '@' + tag : ''),
      nr: s.nr,
      fuss: { x: a, y: b, w: s.w, neigung: s.neigung, fest: GIPFEL + h },
      zug: [],
      // Ein paar Ellen geht man, sonst steht man gleich dort: Dazwischen vergeht im Tageslauf oft viel Zeit
      sprung: weit > 9 || Math.abs(h - vorher.steht[2]) > 0.3,
    };
  }
  /** Beim Fahrplan geht man von Platz zu Platz durch die Tore; weit weg oder zu anderer Stunde steht man gleich dort */
  function plankarte(s, vorher) {
    const [x, y, h] = s.steht,
      [a, b] = nachWelt(x, y),
      aus = { art: `opfer-${id}${tag ? '@' + tag : ''}`, nr: s.nr, fuss: { x: a, y: b, w: s.w, neigung: s.neigung, fest: GIPFEL + h } }, // prettier-ignore
      von = vorher?.plaetze.at(-1)[1],
      nah = von && !s.hof && !vorher.hof && s.wann.iso === vorher.wann.iso && s.wann.von === vorher.wann.von;
    const zug = nah ? fussweg(von, s.steht) : s.hof && vorher?.hof && s.wann === vorher.wann ? [] : null;
    return { ...aus, zug: zug ?? [], sprung: !zug };
  }
}
/** Der Weg von a nach b auf dem Blatt des Hauses, in kurzen Stücken mit der Höhe des Bodens; null, wenn er weiter als hundert Ellen ist */
export function fussweg(a, b) {
  const weit = Math.hypot(a[0] - b[0], a[1] - b[1]);
  if (weit < 1) return [];
  if (weit > 100) return null;
  const frei = (x, y) => !versperrt(x, y, 0.45),
    weg = findeWeg(frei, a.slice(0, 2), b.slice(0, 2));
  if (!weg || Math.hypot(weg.at(-1)[0] - b[0], weg.at(-1)[1] - b[1]) > 1.5) return null;
  const aus = [];
  let lang = 0,
    [x0, y0] = a;
  for (const [x, y] of [...weg, b]) {
    const l = Math.hypot(x - x0, y - y0),
      n = Math.ceil(l / 1.2);
    for (let i = 1; i <= n; i++) {
      const [u, v] = [x0 + ((x - x0) * i) / n, y0 + ((y - y0) * i) / n];
      aus.push([...nachWelt(u, v), GIPFEL + bodenFuer(u, v)]);
    }
    lang += l;
    [x0, y0] = [x, y];
  }
  return lang > 130 ? null : aus.slice(0, -1);
}
