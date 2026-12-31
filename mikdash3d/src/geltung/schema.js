// Geltungsblätter: Aufbau und Prüfung. Ein Blatt sagt zu einem Thema, was damals galt, was heute gilt und was künftig
// wiederkommt, jedes mit Quelle. Reine Daten, eine Datei je Thema in src/geltung/; alle.js führt sie zusammen.
// »Heute« meint die Halacha in unserer Zeit. Wie es tatsächlich gehandhabt wird, steht getrennt davon unter »praxis«, mit
// Seite und Tag des Nachsehens. Das Projekt lehrt; es entscheidet keine Halacha und nimmt bei Streitfragen keine Partei.
import { nenntGottesnamen, quellenFehler } from '../dienste/schema.js';
import { LAGEN, ZEITEN } from '../daten/geltung.js';

/**
 * @typedef {object} Geltungsblatt
 * @property {string} id      wie der Dateiname
 * @property {string} name
 * @property {string} he
 * @property {string} bild    welche Zeit das Bild zu diesem Thema zeigt, ein Satz
 * @property {Zeit} damals
 * @property {Zeit & {stand: string, praxis?: Praxis[]}} heute  stand = Tag, an dem alles nachgesehen wurde (JJJJ-MM-TT)
 * @property {Zeit} kuenftig
 *
 * @typedef {object} Zeit
 * @property {'gilt'|'teils'|'ruht'} lage
 * @property {string} kurz    ein Satz für die Karte, höchstens KURZ Zeichen
 * @property {Punkt[]} punkte
 *
 * @typedef {object} Punkt    quelle oder annahme, wie in den Dienstblättern
 * @property {string} text
 * @property {string} [he]    Wortlaut
 * @property {string} [quelle]
 * @property {string} [annahme]
 * @property {{wer: string, sagt: string, quelle: string}[]} [meinungen] ohne Vorzug nebeneinander
 *
 * @typedef {object} Praxis
 * @property {string} text
 * @property {string} seite   wer es sagt
 * @property {string} adresse
 * @property {string} [vom]   Tag der Meldung (JJJJ-MM-TT)
 */
export const KURZ = 90;
const FELDER = {
  blatt: 'id name he bild damals heute kuenftig',
  zeit: 'lage kurz punkte',
  heute: 'lage kurz punkte stand praxis',
  punkt: 'text he quelle annahme meinungen',
  meinung: 'wer sagt quelle',
  praxis: 'text seite adresse vom',
};
const istObjekt = (x) => !!x && typeof x === 'object' && !Array.isArray(x),
  istText = (x) => typeof x === 'string' && !!x.trim(),
  istTag = (x) => /^\d{4}-\d\d-\d\d$/.test(x) && new Date(x).toISOString?.().slice(0, 10) === x;

/** Prüft ein Geltungsblatt: [{ wo, fehler }], leer = in Ordnung */
export function pruefeGeltung(b) {
  const maengel = [],
    melde = (wo, fehler) => maengel.push({ wo, fehler });
  function eintrag(o, art, wo, noetig) {
    if (!istObjekt(o)) return (melde(wo, 'fehlt'), false);
    const erlaubt = FELDER[art].split(' ');
    for (const k of Object.keys(o)) if (!erlaubt.includes(k)) melde(`${wo}.${k}`, 'dieses Feld gibt es nicht');
    for (const k of noetig.split(' ')) if (!istText(o[k])) melde(`${wo}.${k}`, 'Text fehlt');
    return true;
  }
  const liste = (o, feld, wo, mindestens) => {
    if (Array.isArray(o[feld]) && o[feld].length >= mindestens) return o[feld];
    melde(`${wo}.${feld}`, `hier stehen mindestens ${mindestens}`);
    return [];
  };
  if (!eintrag(b, 'blatt', 'blatt', 'id name he bild')) return maengel;
  for (const zeit of Object.keys(ZEITEN)) {
    const z = b[zeit];
    if (!eintrag(z, zeit === 'heute' ? 'heute' : 'zeit', zeit, 'kurz')) continue;
    if (!Object.hasOwn(LAGEN, z.lage)) melde(`${zeit}.lage`, `möglich sind: ${Object.keys(LAGEN).join(', ')}`);
    if (z.kurz?.length > KURZ) melde(`${zeit}.kurz`, `${z.kurz.length} Zeichen; auf die Karte passen ${KURZ}`);
    liste(z, 'punkte', zeit, 1).forEach((p, i) => {
      const wo = `${zeit}.punkte[${i}]`;
      if (!eintrag(p, 'punkt', wo, 'text')) return;
      if (!istText(p.quelle) && !istText(p.annahme)) melde(wo, 'ohne Quelle: nötig ist »quelle« oder »annahme«');
      const f = p.quelle !== undefined && quellenFehler(p.quelle);
      if (f) melde(`${wo}.quelle`, f);
      if (p.he !== undefined && (!/[א-ת]/.test(p.he) || /[a-z]/i.test(p.he)))
        melde(`${wo}.he`, 'hier steht hebräischer Text');
      if (p.meinungen === undefined) return;
      liste(p, 'meinungen', wo, 2).forEach((m, k) => {
        const w = `${wo}.meinungen[${k}]`;
        if (!eintrag(m, 'meinung', w, 'wer sagt quelle')) return;
        const g = quellenFehler(m.quelle);
        if (g) melde(`${w}.quelle`, g);
      });
    });
  }
  const h = b.heute;
  if (istObjekt(h)) {
    if (!istTag(h.stand)) melde('heute.stand', 'der Tag des Nachsehens fehlt (JJJJ-MM-TT)');
    if (h.praxis !== undefined)
      liste(h, 'praxis', 'heute', 1).forEach((p, i) => {
        const wo = `heute.praxis[${i}]`;
        if (!eintrag(p, 'praxis', wo, 'text seite adresse')) return;
        if (!/^https:\/\/[\w.-]+\//.test(p.adresse)) melde(`${wo}.adresse`, 'eine Adresse mit https:// ist nötig');
        if (p.vom !== undefined && (!istTag(p.vom) || p.vom > h.stand))
          melde(`${wo}.vom`, 'kein Tag vor dem Nachsehen (JJJJ-MM-TT)');
      });
  }
  if (nenntGottesnamen(JSON.stringify(b))) melde('blatt', 'der Gottesname wird nicht ausgeschrieben');
  return maengel;
}
