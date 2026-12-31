// Die Dienstblätter (src/dienste/) zum Lesen: links die Liste, rechts das Blatt mit Ablauf, Wortlaut, Stellen, Annahmen,
// Meinungen und Folgen. Der Text kommt unverändert aus den Blättern, denen auch Tagesablauf und Rollen folgen.
// Auf schmalen Schirmen steht entweder die Liste oder das Blatt. ?blatt=ola öffnet ein Blatt gleich beim Laden.
import { seitenZumBlatt } from '../daten/ausarbeitungen.js';
import { BLATTNAMEN, ZUM_DIENSTBLATT, ladeGeltung } from '../daten/geltung.js';
import { zerlege } from '../daten/quellenangabe.js';
import { neu, schreibe, setze, zeichen } from './betrachten/hilfen.js';
import { zeichneGeltung, zeichneUebersicht } from './geltungstafel.js';
import './dienstblaetter.css';

/** Kennung (= Dateiname), Name in der Liste, Laden erst beim Öffnen, dazu bei Bedarf eine eigene Tafel vor dem Ablauf */
export const BLAETTER = [
  {
    gruppe: 'Korbanot',
    blaetter: [
      ['ola', 'Ola', () => import('../dienste/ola.js')],
      ['chatat', 'Chatat', () => import('../dienste/chatat.js')],
      ['ascham', 'Ascham', () => import('../dienste/ascham.js')],
      ['schelamim', 'Schelamim', () => import('../dienste/schelamim.js')],
      ['toda', 'Toda', () => import('../dienste/toda.js')],
      ['mincha', 'Mincha', () => import('../dienste/mincha.js')],
      ['ken', 'Tauben', () => import('../dienste/ken.js')],
      ['opfer-der-pilger', 'Opfer der Pilger', () => import('../dienste/opfer-der-pilger.js')],
    ],
  },
  {
    gruppe: 'Schabbat und Rosch Chodesch',
    blaetter: [
      ['mussaf-schabbat', 'Mussaf am Schabbat', () => import('../dienste/mussaf-schabbat.js')],
      ['lechem-hapanim', 'Lechem HaPanim', () => import('../dienste/lechem-hapanim.js')],
      ['mussaf-rosch-chodesch', 'Mussaf an Rosch Chodesch', () => import('../dienste/mussaf-rosch-chodesch.js')],
    ],
  },
  {
    gruppe: 'Pessach',
    blaetter: [
      ['korban-pessach', 'Korban Pessach', () => import('../dienste/korban-pessach.js')],
      ['mussaf-pessach', 'Mussaf an Pessach', () => import('../dienste/mussaf-pessach.js')],
      ['omer', 'Omer', () => import('../dienste/omer.js')],
    ],
  },
  {
    gruppe: 'Schawuot',
    blaetter: [
      ['mussaf-schawuot', 'Mussaf an Schawuot', () => import('../dienste/mussaf-schawuot.js')],
      ['schte-halechem', 'Schte HaLechem, die zwei Brote', () => import('../dienste/schte-halechem.js')],
      ['bikkurim', 'Bikkurim', () => import('../dienste/bikkurim.js')],
    ],
  },
  {
    gruppe: 'Rosch HaSchana und Jom Kippur',
    blaetter: [
      ['mussaf-rosch-haschana', 'Mussaf an Rosch HaSchana', () => import('../dienste/mussaf-rosch-haschana.js')],
      ['schofar-rosch-haschana', 'Das Schofar im Mikdasch', () => import('../dienste/schofar-rosch-haschana.js')],
      ['awodat-jom-kippur', 'Jom Kippur, der ganze Tag', () => import('../dienste/awodat-jom-kippur.js')],
      ['jom-kippur-blut', 'Jom Kippur, das Blut im Haus', () => import('../dienste/jom-kippur-blut.js')],
    ],
  },
  {
    gruppe: 'Sukkot und Schemini Azeret',
    blaetter: [
      ['mussaf-sukkot', 'Mussaf an Sukkot', () => import('../dienste/mussaf-sukkot.js')],
      ['nisuch-hamajim', 'Nissuch HaMajim, das Wasser', () => import('../dienste/nisuch-hamajim.js')],
      ['arawa', 'Die Arawa am Altar', () => import('../dienste/arawa.js')],
      ['simchat-beit-haschoewa', 'Simchat Beit HaSchoewa', () => import('../dienste/simchat-beit-haschoewa.js')],
      ['mussaf-schemini-azeret', 'Mussaf an Schemini Azeret', () => import('../dienste/mussaf-schemini-azeret.js')],
    ],
  },
  {
    gruppe: 'Täglicher Dienst und Wege',
    blaetter: [
      ['tekiot', 'Die Tekiot des Tages', () => import('../dienste/tekiot.js')],
      ['vier-lose', 'Die vier Lose', () => import('../dienste/vier-lose.js')],
      [
        'ketoret-herstellen',
        'Ketoret herstellen',
        () => import('../dienste/ketoret-herstellen.js'),
        () => import('./ketorettafel.js'),
      ],
      ['terumat-hadeschen', 'Terumat HaDeschen', () => import('../dienste/terumat-hadeschen.js')],
      ['nachtwache', 'Nachtwache', () => import('../dienste/nachtwache.js')],
      ['nacht-im-beit-hamoked', 'Nacht im Beit HaMoked', () => import('../dienste/nacht-im-beit-hamoked.js')],
      ['pilgerweg', 'Weg des Pilgers', () => import('../dienste/pilgerweg.js')],
    ],
  },
];
/** Die Geltungsblätter stehen in derselben Liste; »geltung-« trennt sie von gleichnamigen Dienstblättern */
const GELTUNG = Object.entries(BLATTNAMEN).map(([id, name]) => [`geltung-${id}`, name]);
const ALLE = new Map([...BLAETTER.flatMap((g) => g.blaetter), ...GELTUNG].map((b) => [b[0], b]));

const gross = (t) => t[0].toUpperCase() + t.slice(1),
  punkt = (t) => (/[.!?»]$/.test(t) ? t : `${t}.`),
  liste = (x) => (x == null ? [] : [x].flat()),
  und = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} und ${l.at(-1)}` : l[0]);
export const he = (text, klasse = 'db-he') => {
  const e = neu('p', klasse, text);
  e.lang = 'he';
  e.dir = 'rtl';
  return e;
};
/** Stellen mit Verweis auf den hebräischen Text, darunter die Annahme */
export function beleg({ quelle, annahme }) {
  const e = [];
  if (quelle) {
    const p = neu('p', 'db-quelle');
    zerlege(quelle).forEach((q, i) => {
      if (i) p.append('; ');
      if (!q.adresse) return p.append(q.text);
      const a = neu('a', '', q.text);
      a.href = q.adresse;
      a.target = '_blank';
      a.rel = 'noopener';
      p.append(a);
    });
    e.push(p);
  }
  if (annahme) e.push(neu('p', 'db-annahme', neu('b', '', 'Annahme'), ` ${annahme}`));
  return e;
}
export function meinungen(l) {
  const ul = neu('ul', 'db-meinungen');
  for (const m of l)
    ul.append(
      neu(
        'li',
        '',
        neu('b', '', m.wer),
        ` ${punkt(m.sagt)}`,
        ...(m.gezeigt ? [neu('span', 'db-gezeigt', 'so gezeigt')] : []),
        ...beleg(m),
      ),
    );
  return ul;
}
/** Verweise auf die ausgearbeiteten Seiten der Sammlungen, die zu diesem Blatt gehören */
function seiten(id) {
  const ul = neu('ul', 'db-liste db-seiten');
  for (const s of seitenZumBlatt(id)) {
    const a = neu('a', '', s.titel);
    a.href = s.adresse;
    a.target = '_blank';
    a.rel = 'noopener';
    ul.append(neu('li', '', a, ` · ${s.sammlung}`));
  }
  return ul.childElementCount ? [teil('Ausgearbeitet in den Sammlungen', ul)] : [];
}
export const teil = (titel, ...inhalt) => neu('section', 'db-teil', neu('h3', '', titel), ...inhalt);

/**
 * Ein Blatt als Artikel. S = schema.js (Orte, Zeiten, Tage); tafel = eigene Teile vor dem Ablauf; geltung = Blatt mit den
 * drei Zeiten, das dazugehört
 */
export function zeichneBlatt(b, S, tafel = [], geltung = null) {
  const wer = (id) => b.rollen[id]?.name ?? id,
    nummer = new Map(b.ablauf.map((s, i) => [s.id, i + 1])),
    schritte = (l) => (l.length > 1 ? `den Schritten ${und(l)}` : `Schritt ${l[0]}`),
    um = (z) => (typeof z === 'number' ? `${String(z).replace('.', ',')}. Stunde des Tages` : (S.ZEITEN[z]?.name ?? z)),
    ort = (id) => S.ORTE[id]?.name ?? id;
  const blatt = neu('article', 'db-blatt', neu('h2', '', b.name), he(b.he, 'db-titel-he'), neu('p', 'db-kurz', b.kurz));
  blatt.append(...beleg({ quelle: b.quelle }));

  const wann = neu('ul', 'db-liste');
  for (const z of b.beginn)
    wann.append(
      neu('li', '', neu('b', '', gross(um(z.um))), z.an ? ` an: ${S.TAGE[z.an]}` : '', z.text ? `: ${punkt(z.text)}` : '', ...beleg(z)), // prettier-ignore
    );
  blatt.append(
    teil(
      'Wann',
      neu('p', '', b.tage ? `An diesen Tagen: ${und(b.tage.map((t) => S.TAGE[t]))}.` : 'An jedem Tag.'),
      wann,
    ),
  );
  if (b.voraussetzungen) {
    const ul = neu('ul', 'db-liste');
    for (const v of b.voraussetzungen) ul.append(neu('li', '', punkt(v.text), ...beleg(v)));
    blatt.append(teil('Was vorher geschehen ist', ul));
  }

  blatt.append(...tafel);

  const ol = neu('ol', 'db-ablauf');
  b.ablauf.forEach((s, i) => {
    const mit = liste(s.mit).map((id) => nummer.get(id)),
      vor = liste(s.nach).filter((id) => nummer.get(id) !== i && nummer.has(id)).map((id) => nummer.get(id)), // prettier-ignore
      ereignis = liste(s.nach).filter((id) => b.ereignisse?.[id]).map((id) => b.ereignisse[id].text), // prettier-ignore
      lage = [
        s.ort && gross(ort(s.ort)),
        mit.length && `zugleich mit ${schritte(mit)}`,
        vor.length && `nach ${schritte(vor)}`,
        ...ereignis.map((t) => `sobald: ${t}`),
        s.um !== undefined && `nicht vor: ${um(s.um)}`,
      ].filter(Boolean),
      li = neu('li', '', neu('p', 'db-wer', gross(und(liste(s.wer).map(wer)))), neu('p', 'db-tut', punkt(gross(s.tut)))); // prettier-ignore
    if (s.he) li.append(he(s.he));
    if (s.sagt)
      li.append(neu('p', 'db-sagt', 'Dabei spricht man:'), he(s.sagt.he), neu('p', 'db-de', `»${s.sagt.de}«`));
    if (lage.length) li.append(neu('p', 'db-lage', lage.join(' · ')));
    if (s.leer)
      li.append(neu('p', 'db-lage', `Dabei ist sonst niemand ${und(s.leer.map((id) => STUFE_IM[id] ?? id))}.`));
    if (s.sonst && b.folgen?.[s.sonst])
      li.append(neu('p', 'db-lage', `Fehlt es daran: »${b.folgen[s.sonst].name}«, siehe unten.`));
    li.append(...beleg(s));
    if (s.meinungen) li.append(meinungen(s.meinungen));
    ol.append(li);
  });
  blatt.append(teil('Der Ablauf', ol));
  if (b.meinungen) blatt.append(teil('Andere Meinungen', meinungen(b.meinungen)));

  const wers = neu('ul', 'db-liste');
  for (const r of Object.values(b.rollen)) {
    const li = neu('li', '', neu('b', '', gross(r.name)), ...(r.he ? [' ', heKurz(r.he)] : []));
    for (const v of r.voraussetzungen ?? []) li.append(neu('p', '', `Er ${punkt(v.text)}`), ...beleg(v));
    li.append(...beleg(r));
    if (r.meinungen) li.append(meinungen(r.meinungen));
    wers.append(li);
  }
  blatt.append(teil('Wer dabei ist', wers));

  if (b.geraete) {
    const ul = neu('ul', 'db-liste');
    for (const g of Object.values(b.geraete))
      ul.append(neu('li', '', neu('b', '', gross(g.name)), ...(g.he ? [' ', heKurz(g.he)] : []), ...beleg(g)));
    blatt.append(teil('Was man braucht', ul));
  }
  if (b.folgen) {
    const ul = neu('ul', 'db-liste');
    for (const f of Object.values(b.folgen)) {
      const li = neu('li', '', neu('b', '', f.name), neu('p', '', `${punkt(f.wann)} ${punkt(f.geschieht)}`));
      if (f.he) li.append(he(f.he));
      for (const q of f.sagt ?? []) li.append(he(q.he), neu('p', 'db-de', `»${q.de}«`));
      li.append(...beleg(f));
      if (f.meinungen) li.append(meinungen(f.meinungen));
      ul.append(li);
    }
    blatt.append(teil('Wenn etwas schiefgeht', ul));
  }
  if (geltung)
    blatt.append(
      teil('Damals · Heute · Künftig', ...zeichneUebersicht(geltung, (id) => oeffneDienstblaetter(`geltung-${id}`))),
    );
  blatt.append(...seiten(b.id));
  blatt.append(
    neu('p', 'db-schluss', `${b.dauerAnnahme ? `Zur Dauer: ${punkt(b.dauerAnnahme)} ` : ''}Zum Lernen gedacht; über die Ausführung entscheiden die Lehrer der Halacha.`), // prettier-ignore
  );
  return blatt;
}
export const heKurz = (t) => {
  const e = neu('span', 'db-he-kurz', t);
  e.lang = 'he';
  e.dir = 'rtl';
  return e;
};
/** Stufen der Heiligkeit (mikdash/kedusha.js), wie sie im Satz stehen */
const STUFE_IM = {
  heichal: 'im Heichal',
  ulam: 'im Ulam',
  'ulam-altar': 'zwischen Ulam und Altar',
  kohanim: 'im Hof der Kohanim',
  kodaschim: 'im Kodesch HaKodaschim',
};

let fenster = null;
const merkeAdresse = (id) => {
  const u = new URL(location.href);
  if (id) u.searchParams.set('blatt', id);
  else u.searchParams.delete('blatt');
  history.replaceState(history.state, '', u);
};
function baue() {
  const zu = neu('button', 'db-knopf', zeichen('kreuz')),
    zurueck = neu('button', 'db-knopf db-zurueck', zeichen('zurueck')),
    titel = neu('h1', '', 'Dienstblätter'),
    nav = neu('nav', 'db-nav'),
    feld = neu('div', 'db-feld'),
    dialog = neu('dialog', 'db ob-farben', neu('header', '', zurueck, titel, zu), neu('div', 'db-rumpf', nav, feld)),
    knoepfe = new Map();
  zu.setAttribute('aria-label', 'Dienstblätter schließen');
  zurueck.setAttribute('aria-label', 'Zurück zur Liste');
  nav.setAttribute('aria-label', 'Dienstblätter');
  feld.tabIndex = -1;
  for (const { gruppe, blaetter } of [...BLAETTER, { gruppe: 'Damals · Heute · Künftig', blaetter: GELTUNG }]) {
    nav.append(neu('h2', '', gruppe));
    for (const [id, name] of blaetter) {
      const k = neu('button', blaetter === GELTUNG ? 'db-wahl db-geltung' : 'db-wahl', name);
      k.onclick = () => zeige(id);
      knoepfe.set(id, k);
      nav.append(k);
    }
  }
  nav.append(neu('p', '', 'Jedes Blatt beschreibt einen Dienst nach den Quellen. Der Tagesablauf und die Rollen folgen ihnen. Was die Quellen offen lassen, steht als Annahme dabei. »Damals · Heute · Künftig« sagt zu jedem Thema, was heute davon gilt.')); // prettier-ignore
  zu.onclick = () => dialog.close();
  zurueck.onclick = () => zeige(null);
  dialog.addEventListener('close', () => merkeAdresse(null));
  document.body.append(dialog);
  let wunsch = null;
  async function zeige(id) {
    wunsch = id;
    dialog.classList.toggle('db-offen', !!id);
    schreibe(titel, id ? ALLE.get(id)[1] : 'Dienstblätter');
    for (const [k, e] of knoepfe) setze(e, 'aria-current', k === id ? 'page' : null);
    merkeAdresse(id);
    if (!id) return feld.replaceChildren(neu('p', 'db-leer', 'Wähle ein Blatt.'));
    try {
      const [, , laden, eigenes] = ALLE.get(id);
      const [G, S, m, t] = await Promise.all([ladeGeltung(), import('../dienste/schema.js'), laden?.(), eigenes?.()]);
      if (wunsch !== id) return;
      feld.replaceChildren(
        m
          ? zeichneBlatt(m.default, S, t?.zeichneTafel(), G.get(ZUM_DIENSTBLATT[id]))
          : zeichneGeltung(G.get(id.replace('geltung-', ''))),
      );
      feld.scrollTop = 0;
      feld.focus({ preventScroll: true });
    } catch {
      if (wunsch === id) feld.replaceChildren(neu('p', 'db-leer', 'Das Blatt lässt sich gerade nicht laden. Prüfe die Verbindung und wähle es noch einmal.')); // prettier-ignore
    }
  }
  return { dialog, zeige };
}
/** Öffnet die Leseseite; id = Kennung des Blatts, ohne sie die Liste */
export function oeffneDienstblaetter(id = null) {
  fenster ??= baue();
  if (!fenster.dialog.open) fenster.dialog.showModal();
  fenster.zeige(ALLE.has(id) ? id : null);
}
// Die Erklärung (erklaerung.js) ruft ein Blatt über dieses Ereignis auf; so bleibt die Reihenfolge der Stile, wie sie ist
document.addEventListener('dienstblatt', (e) => oeffneDienstblaetter(e.detail));
/** Menüeintrag für »☰« und die Rollen */
export const blaetterEintrag = (gruppe) => ({
  text: 'Dienstblätter lesen',
  unterzeile: 'Ola, Chatat, Ascham, Schelamim … Schritt für Schritt mit Stellen',
  gruppe,
  wahl: () => oeffneDienstblaetter(),
});
