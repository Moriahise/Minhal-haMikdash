// Welche Dienste und Rollen man im dritten Tempel selbst tut, und ihre Schritte als eine Folge von Karten. Dieselben Karten zeigt
// auch »Künftiges Jerusalem«; die Texte stammen aus daten/mitdienen.js (Zweiter Tempel), die Orte folgen Jecheskel.
import { DIENST, GANZE_TAGE, MITDIENEN, naechsterTag } from '../../daten/mitdienen.js';
import { addDays, tagesplan } from '../../simulation/kalender.js';
import { EIGENE } from '../../kuenftig/eigen.js';
import { MIKWENNAMEN } from '../../kuenftig/mikwennamen.js';

const code = (iso, ...was) => was.some((c) => tagesplan(iso).fest.code.includes(c));
const feiertag = (iso) => code(iso, 'shabbat') || tagesplan(iso).fest.yomTov;

// ---------- Was es nur hier gibt ----------
const BROTE = ['Das Brot des Dankopfers', 'Das Brot des Nasir', 'Die Menachot', 'Die Chawitin des Hohepriesters', 'Lechem HaPanim', 'Die zwei Brote zu Schawuot']; // prettier-ignore
/** id → Name und Regeln wie in daten/mitdienen.js; lade() holt die Karten */
export const EIGENES = [
  {
    id: 'pilger',
    name: 'Der Weg des Pilgers',
    zusatz: 'vom Gehege über Mikwe und Nordtor bis zum Mahl, und durch das Südtor hinaus',
    beginn: 'zu Hause, beim Aussuchen des Tieres',
    he: 'עֲלִיָּה לָרֶגֶל',
    gesperrt: (iso) => DIENST.get('altardienst').gesperrt(iso),
  },
  {
    id: 'levi-wache',
    name: 'Levi auf Wache',
    zusatz: 'am Tor bei Tag, in der Nacht und am Morgen',
    beginn: 'am Tor, mit denen, die hereinkommen',
    he: 'מִשְׁמֶרֶת הַלְוִיִּם',
    gesperrt: () => null,
  },
  {
    id: 'kohenwache',
    name: 'Kohen auf Wache',
    zusatz: 'im inneren Hof und in der heiligen Kammer',
    beginn: 'am Abend im inneren Hof',
    he: 'מִשְׁמֶרֶת הַכֹּהֲנִים',
    gesperrt: () => null,
  },
  {
    id: 'vorhof',
    name: 'Pilger · Durch den äußeren Hof',
    zusatz: 'Torhaus, verschlossenes Osttor, Säulenhalle, die dreißig Kammern und das Mahl darin',
    beginn: 'vor dem Nordtor, bei den sieben Stufen',
    he: 'הֶחָצֵר הַחִיצוֹנָה',
    gesperrt: (iso) => (code(iso, 'yk') ? 'An Jom Kippur isst und trinkt niemand (Wajikra 23:27)' : null),
  },
  {
    id: 'hofkueche',
    name: 'Diener des Hauses · Küche des Volkes',
    zusatz: 'Teile trennen, Feuer machen, kochen, austeilen, den Kessel ausreiben',
    beginn: 'am Eingang der Küche im Südosten',
    he: 'בֵּית הַמְבַשְּׁלִים',
    gesperrt: (iso) => (code(iso, 'shabbat', 'yk') ? 'Am Schabbat und an Jom Kippur kocht man nicht (Schemot 35:3)' : null), // prettier-ignore
  },
  {
    id: 'torwache-aussen',
    name: 'Levi · Am äußeren Tor',
    zusatz: 'wer hineindarf, wer wartet und warum: rein und unrein, Gast und Ger',
    beginn: 'im Südtor am Morgen',
    he: 'שׁוֹעֲרֵי הַבַּיִת',
    gesperrt: () => null,
  },
  {
    id: 'torhueter',
    name: 'Levi · Torhüter am inneren Osttor',
    zusatz: 'es öffnet sich am Schabbat und am Neumond',
    beginn: 'beim Öffnen am Morgen',
    he: 'שׁוֹמְרֵי הַשַּׁעַר',
    gesperrt: (iso) =>
      code(iso, 'shabbat', 'rc')
        ? null
        : 'Sechs Werktage bleibt das innere Osttor geschlossen; am Schabbat und am Neumond öffnet es sich (Jecheskel 46:1)',
  },
  {
    id: 'gericht',
    name: 'Schüler im Gericht',
    zusatz: 'von den Dreien im Ort über die Dreiundzwanzig im Tor bis zum Beit Din auf dem Berg',
    beginn: 'bei den Dreien im Ort',
    he: 'תַּלְמִיד בַּדִּין',
    gesperrt: (iso) => (feiertag(iso) ? 'Am Schabbat und an Feiertagen sitzt kein Gericht (Beitza 5:2)' : null),
  },
  {
    id: 'brote',
    name: 'Kohen · Die Brote backen',
    zusatz: 'Toda, Nasir, Menachot, Chawitin, Lechem HaPanim und die zwei Brote',
    beginn: 'mit den vierzig Broten des Dankopfers',
    he: 'לֶחֶם',
    gesperrt: (iso) => (feiertag(iso) ? 'Gebacken wird am Werktag; die zwölf Brote verdrängen den Schabbat nicht (Menachot 11:2)' : null), // prettier-ignore
    KAPITEL: BROTE.map((name, i) => ({ nr: i + 1, name })),
  },
  {
    id: 'mikwen',
    name: 'Rundgang durch die Mikwen',
    zusatz: 'die zwei des Kohen Gadol, die der Kohanim, des Mezora, auf dem Ölberg und der Pilger',
    beginn: 'auf der Mauer am Südtor, an Jom Kippur',
    he: 'בָּתֵּי טְבִילָה',
    rundgang: true,
    hinweis:
      'Tippe auf einen Schritt, und du stehst dort. Das Untertauchen selbst wird nicht gezeigt: Dann ist es dunkel.',
    gesperrt: () => null,
    KAPITEL: MIKWENNAMEN.map((m) => ({ nr: m.nr, name: m.name, he: m.he })),
  },
  {
    id: 'messrute',
    name: 'Mit der Messrute durch das Haus',
    zusatz: 'Halt für Halt dem Propheten nach, und du misst selbst',
    beginn: 'bei den vier Tischen aus Stein',
    he: 'קְנֵה הַמִּדָּה',
    gesperrt: () => null,
  },
].map((d) => ({
  eigenes: true,
  hinweis: 'Tippe auf einen Schritt, und du stehst dort. Die Häkchen bleiben auf diesem Gerät.',
  grenzen:
    'Uhrzeiten, Plätze und Personen sind Annahmen, wo die Quelle sie nicht nennt. Was Annahme ist, steht beim Schritt.',
  titel: d.name,
  KAPITEL: EIGENE[d.id]?.KAPITEL ?? [],
  ...d,
  speicher: 'minhal_3d_drittes_' + d.id,
}));
/** Was der dritte Tempel anders zeigt, hat Vorrang: Torhüter und Wache der Kohanim folgen hier Jecheskel */
const ERSETZT = new Set(['torhueter', 'kohenwache', 'brote-backen']);
export const ALLE = new Map([
  ...[...GANZE_TAGE, ...MITDIENEN.filter((d) => !ERSETZT.has(d.id))].map((d) => [
    d.id,
    { ...d, speicher: d.speicher.replace('minhal_3d_', 'minhal_3d_drittes_') },
  ]),
  ...EIGENES.map((d) => [d.id, d]),
]);
export const naechster = (d, iso) => {
  if (!d.eigenes) return naechsterTag(d, iso);
  for (let i = 1, tag = iso; i <= 800; i++) if (!d.gesperrt((tag = addDays(tag, 1)))) return tag;
  return null;
};

// ---------- Die Schritte ----------
/** { karte, kapitel, stunde } für jeden Schritt; stunde = Sekunde des Tages oder null */
const mit = (karten, kapitel, von = 0) => karten.map((k) => ({ karte: k, kapitel: (k.teil?.nr ?? 1) + von, stunde: k.stunde?.() ?? null })); // prettier-ignore

/**
 * Lädt einen Dienst für einen Tag.
 * @returns { kapitel: [{ nr, name, he }], schritte: [{ karte, kapitel, stunde }], schluss: { text, he, de, quelle } }
 */
export async function ladeSchritte(id, iso) {
  if (id === 'brote') return brote();
  if (id === 'messrute') return messrute();
  if (id === 'mikwen') return mikwen();
  const { opferkarten } = await import('../../kuenftig/opferkarten.js');
  if (EIGENE[id]) {
    const e = EIGENE[id];
    return { kapitel: e.KAPITEL, schritte: mit(opferkarten(id)), schluss: e.SCHLUSS };
  }
  const d = DIENST.get(id),
    { kapitelAm, schlussAm } = await import('../../daten/mitdienen.js'),
    aus = { kapitel: kapitelAm(d, iso), schluss: schlussAm(d, iso) };
  if (id === 'tamid') return { ...aus, schritte: await tamid(iso, opferkarten(id, iso)) };
  if (!d.ganzerTag) return { ...aus, schritte: mit(opferkarten(id, iso)) };
  return { ...aus, schritte: await ganzerTag(d, iso, opferkarten) };
}
/** Der Fahrplan mit dem eigenen Opfer: wahl = { opfer, art, frau, tor }, tag = der Tag des Opfers; alle = auch die Punkte, die entfallen */
export async function ladeFahrplan(wahl, tag) {
  const { opferkarten } = await import('../../kuenftig/opferkarten.js'),
    { opferdienst } = await import('../../kuenftig/opfer.js'),
    { planname } = await import('../../kuenftig/fahrplan.js'),
    { dienst, alle } = opferdienst(planname(wahl), tag);
  return { kapitel: dienst.KAPITEL, schritte: mit(opferkarten(planname(wahl), tag)), schluss: dienst.SCHLUSS, alle };
}
/** Das Tamid: Schritte mit eigenem Platz in diesem Haus (dienst.js), dazwischen die übrigen aus dem Tageslauf */
async function tamid(iso, aus) {
  const { DIENSTBLICKE } = await import('../../kuenftig/dienstkarten.js'),
    eigene = new Map(DIENSTBLICKE.map((b) => [b.id.slice(6), b]));
  // Der Weg mit dem Blut gehört hier schon zum nächsten Schritt
  return aus
    .filter((k) => k.schritt !== 'holacha')
    .map((k) => {
      const b = eigene.get(k.schritt);
      return {
        karte: b ? { ...k, ...b, schritt: k.schritt, punkte: b.punkte, dienst: b.dienst, he: b.he ?? k.he } : k,
        kapitel: k.teil?.nr ?? 1,
        stunde: k.stunde(),
      };
    });
}
/** Ein ganzer Tag: dieselben Dienste hintereinander, dazwischen die Schritte, die es nur an diesem Tag gibt */
async function ganzerTag(d, iso, opferkarten) {
  const schritte = d.schritteAm(iso),
    eigene = opferkarten(d.id, iso),
    faecher = new Map(),
    aus = [],
    gesehen = new Set();
  for (const [n, s] of schritte.entries()) {
    let [her, sid] = s.kennung?.includes('/') ? s.kennung.split('/') : [null, s.id];
    if (/^(nachtposten|nachtrunde)$/.test(s.id)) her = 'levi-wache';
    // Die Wachen stehen in diesem Haus an anderen Orten: Dort gelten die Schritte nach Jecheskel
    if (her === 'torhueter' || her === 'levi-wache' || her === 'kohenwache') {
      const art = her === 'torhueter' ? (code(iso, 'shabbat', 'rc') ? 'torhueter' : 'levi-wache') : her;
      if (gesehen.has(art)) continue;
      gesehen.add(art);
      aus.push(...opferkarten(art).map((karte) => ({ karte, kapitel: s.kapitel, stunde: null })));
      continue;
    }
    if (her === 'tamid' && sid === 'holacha') continue;
    if (her && !faecher.has(her)) {
      const karten = opferkarten(her, iso);
      faecher.set(her, her === 'tamid' ? await tamid(iso, karten) : mit(karten));
    }
    const fund = her && faecher.get(her).find((q) => q.karte.schritt === sid);
    aus.push({ karte: fund?.karte ?? eigene[n], kapitel: s.kapitel, stunde: eigene[n].stunde() });
  }
  return aus;
}
async function brote() {
  const { BROTBLICKE } = await import('../../kuenftig/brotekarten.js'),
    kapitel = [],
    schritte = BROTBLICKE.map((karte) => {
      if (karte.kapitel) kapitel.push({ nr: kapitel.length + 1, name: karte.kapitel[0], he: karte.he });
      return { karte, kapitel: kapitel.length, stunde: null };
    });
  return { kapitel, schritte, schluss: { text: BROTBLICKE.at(-1).schluss ?? 'Alle Brote sind gebacken.', quelle: BROTBLICKE.at(-1).punkte[0][2] } }; // prettier-ignore
}
async function mikwen() {
  const { MIKWENBLICKE } = await import('../../kuenftig/mikwenkarten.js');
  return {
    kapitel: MIKWENNAMEN,
    schritte: MIKWENBLICKE.map((karte) => ({ karte, kapitel: karte.kapitel, stunde: null })),
    schluss: { text: 'Du warst an allen sechs Mikwen. Ohne sie geht niemand zum Dienst und kein Pilger hinauf.', he: 'אֵין אָדָם נִכְנָס לָעֲזָרָה לַעֲבוֹדָה, אֲפִלּוּ טָהוֹר, עַד שֶׁיִּטְבֹּל', de: 'Niemand geht zum Dienst in den Hof, auch kein Reiner, ehe er untergetaucht ist.', quelle: 'Joma 3:3' }, // prettier-ignore
  };
}
async function messrute() {
  const { RUTEBLICKE } = await import('../../kuenftig/rutekarten.js');
  return {
    kapitel: [{ nr: 1, name: 'Dem Propheten nach', he: 'וַיְבִיאֵנִי' }],
    schritte: RUTEBLICKE.map((karte) => ({ karte, kapitel: 1, stunde: null })),
    schluss: { text: 'Du bist den Weg des Propheten gegangen und hast das Haus gemessen.', de: 'Und er hatte die Maße des inneren Hauses vollendet.', quelle: 'Jecheskel 42:15' }, // prettier-ignore
  };
}

// ---------- Vom Dienst des Tages zur Rolle ----------
const ZU = [
  [/^Nachtwache/, 'kohenwache'],
  [/Nachtwachen/, 'levi-wache'],
  [/^(Payis 3|Haktarat Ketoret)/, 'ketoret-morgen'],
  [/^Birkat Kohanim/, 'segen'],
  [/Shir shel Yom/, 'saenger'],
  [/^Korbanot Yachid/, 'altardienst'],
  [/Werkstätten/, 'ketoret-herstellen'],
  [/^(Tamid|Darbringung) · Nachmittag/, 'tamid-nachmittag'],
  [/^Ketoret & Menora/, 'ketoret-nachmittag'],
  [/^Nisuch HaMayim/, 'nisuch-hamajim'],
  [/^Millui HeChavit/, 'goldenes-fass'],
  [/^Lechem HaPanim/, 'lechem-hapanim'],
  [/^Simchat Beit/, 'beit-haschoewa'],
  [/^Arava/, 'arawa'],
  [/^Korban Pesach/, 'pessach-jisrael'],
  [/^Ketzirat HaOmer/, 'omer-schnitt'],
  [/Omer/, 'omer-darbringung'],
  [/Shtei HaLechem/, 'schte-halechem'],
  [/^Tekiat Schofar/, 'schofar-rosch-haschana'],
  [/^Erev Shabbat/, 'chazozrot'],
  [/^Bikkurim/, 'bikkurim'],
  [/^Goral|^Vidui|^Ketoret lifnai|^Haza|^Shechitat Se|^Kriat HaTorah/, 'segan-jom-kippur'],
  [
    /^(Vor Tages|Kiddush|Sidur|Payis|'Barkai|Bringen des Tamid|Dishun|Shechitat HaTamid|Hatavat|Kriat Shma|Ha'ala'at)/,
    'tamid',
  ],
];
/** Welche Rolle zu einem Dienst des Tages gehört, oder null */
export function rolleZu(e, iso) {
  const moeglich = (id) => (id && ALLE.get(id) && !ALLE.get(id).gesperrt(iso) ? id : null);
  if (/^Musaf/.test(e.title))
    return MITDIENEN.find((d) => d.id.startsWith('mussaf-') && !d.gesperrt(iso) && !(d.id === 'mussaf-schabbat' && code(iso, 'sukkot', 'pesach')))?.id ?? null; // prettier-ignore
  return moeglich(ZU.find(([m]) => m.test(e.title))?.[1]);
}
