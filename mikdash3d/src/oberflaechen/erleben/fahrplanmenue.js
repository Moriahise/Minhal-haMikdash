// Die Seiten »Mit einem Opfer« im Menü: welches Opfer, wer es bringt, an welchem Fest und Tag. Der Zweite Tempel (index.js) und der
// dritte (../erleben3) benutzen dieselben; im dritten wählt man dazu, von welcher Seite man kommt (Jecheskel 46:9).
import { MERKMALE, OPFER, OPFERART } from '../../daten/fahrplan.js';
import { MERKMALE_REGEL, REGEL, REGELOPFER } from '../../daten/fahrplan-regel.js';
import { sim, toast } from '../../simulation/engine.js';
import { REGALIM, regeltage, tagChagiga14 } from '../../simulation/regeltage.js';
import { neu, unterseite } from '../betrachten/hilfen.js';
import { blaetterEintrag } from '../dienstblaetter.js';

/** Der gemerkte Stand: { opfer, art, frau, nr, getan: [Kennungen], selbst, tag (nur bei den Opfern der Pilger) } oder null */
export function gemerktAus(speicher) {
  try {
    const w = JSON.parse(localStorage.getItem(speicher)),
      o = OPFERART.get(w?.opfer);
    if (!o || !Array.isArray(w.getan)) return null;
    return { ...w, art: o.tiere.includes(w.art) ? w.art : o.tiere[0], nr: Number.isInteger(w.nr) ? w.nr : 0 };
  } catch {
    return null;
  }
}
/** »Die Opfer im Vergleich«: aufklappbare Tafel am Ende der Liste */
export function vergleichstafel(opfer) {
  const [arten, merkmale] = REGEL.has(opfer) ? [REGELOPFER, MERKMALE_REGEL] : [OPFER, MERKMALE];
  const tafel = neu('table', ''),
    zeile = (art, erste, zellen) => {
      const tr = neu('tr', '', neu('th', '', erste), ...zellen.map((c, i) => neu(art, arten[i].id === opfer ? 'er-fp-dieses' : '', c))); // prettier-ignore
      return tr;
    };
  tafel.append(
    neu(
      'thead',
      '',
      zeile(
        'th',
        '',
        arten.map((o) => o.name),
      ),
    ),
    neu('tbody', '', ...merkmale.map((m, i) => zeile('td', m, arten.map((o) => o.tabelle[i]))), zeile('td', 'Quelle', arten.map((o) => o.quelle))), // prettier-ignore
  );
  return neu('details', '', neu('summary', '', 'Die Opfer im Vergleich'), neu('div', 'er-fp-tafel', tafel)); // prettier-ignore
}

const alsDatum = (iso, wie = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('de', { ...wie, timeZone: 'UTC' });

/**
 * @param o.beginne ({ opfer, art, frau, selbst, tag, tor? }) => Tag des Opfers
 * @param o.tore [[Kennung, Name, Unterzeile]] oder null: Von wo kommt man?
 * @param o.dazu (gehe) => weitere Einträge ganz oben
 */
export function erzeugeFahrplanmenue({ speicher, beginne, tore = null, dazu = () => [] }) {
  const gemerkt = () => gemerktAus(speicher);
  let bringt = null, // 'mann' | 'frau', bis man das Opfer wählt
    kommt = null, // durch welches Tor, ebenso
    festwahl = {}; // { regel, tag }, sonst das nächste Fest und sein erster offener Tag
  const alsFrau = () => (bringt ? bringt === 'frau' : !!gemerkt()?.frau),
    durch = () => kommt ?? tore?.find(([id]) => id === gemerkt()?.tor)?.[0] ?? tore?.[0][0];

  const weitermachen = (passt) => {
    const w = gemerkt();
    return w && passt(w.opfer) && (w.nr > 0 || w.getan.length)
      ? [
          {
            text: 'Weitermachen',
            unterzeile: `${OPFERART.get(w.opfer).name}, ${w.getan.length} Punkte abgehakt`,
            gruppe: 'Dein Fahrplan',
            handlung: true,
            wahl: () => beginne(w),
          },
        ]
      : [];
  };
  const werBringt = () => [
    ...[
      ['mann', 'Ein Mann'],
      ['frau', 'Eine Frau'],
    ].map(([id, text]) => ({
      text,
      unterzeile: id === 'frau' ? 'ohne Semicha; die Tenufa macht der Kohen' : null,
      gruppe: 'Wer bringt es?',
      aktiv: (id === 'frau') === alsFrau(),
      bleibtOffen: true,
      wahl: () => (bringt = id),
    })),
    ...(tore ?? []).map(([id, text, unterzeile]) => ({
      text,
      unterzeile,
      gruppe: 'Von wo kommst du?',
      aktiv: id === durch(),
      bleibtOffen: true,
      wahl: () => (kommt = id),
    })),
  ];
  function bringeDar(opfer, tag) {
    const o = OPFERART.get(opfer);
    tag = beginne({ opfer, art: o.tiere[0], frau: alsFrau(), selbst: gemerkt()?.selbst, tag, ...(tore && { tor: durch() }) }); // prettier-ignore
    bringt = kommt = null;
    toast(`Dein Tag im Mikdasch: ${alsDatum(tag)}.`);
  }
  /** Die Opfer der Pilger: erst das Fest und der Tag, dann das Opfer. Schabbat ist gesperrt, mit dem Grund. */
  const festtag = () => {
    const { regel, tage } = regeltage(sim.iso, festwahl.regel),
      offen = tage.filter((t) => !t.zu);
    return { regel, tage, gewaehlt: offen.find((t) => t.iso === festwahl.tag) ?? offen.find((t) => t.iso >= sim.iso) ?? offen.at(-1) }; // prettier-ignore
  };
  const wochentag = (iso) => alsDatum(iso, { weekday: 'long' }).replace('Samstag', 'Schabbat'),
    tagesname = (t) => `${t.datum}, ${wochentag(t.iso)}`,
    tageswort = (t) =>
      t.zu ??
      (t.tag === 1
        ? 'der erste Tag, wie es am besten ist'
        : t.tag === 8
          ? 'Schemini Azeret: der letzte Tag zum Nachholen'
          : 'nachholen');
  function wahlRegeltag(gehe) {
    const { regel, tage, gewaehlt } = festtag();
    return tage.map((t) => ({
      text: tagesname(t),
      unterzeile: tageswort(t),
      gruppe: null,
      gesperrt: !!t.zu,
      aktiv: t === gewaehlt,
      bleibtOffen: true,
      wahl: () => {
        festwahl = { regel, tag: t.iso };
        gehe('regel');
      },
    }));
  }
  function wahlRegel(gehe) {
    const { regel, gewaehlt } = festtag(),
      kurz = { weekday: 'long', day: 'numeric', month: 'long' };
    return [
      ...weitermachen((o) => REGEL.has(o)),
      ...REGALIM.map((r) => ({
        text: r.name,
        unterzeile: `ab ${alsDatum(regeltage(sim.iso, r.id).erster, { day: 'numeric', month: 'long', year: 'numeric' })}`,
        gruppe: 'Zu welchem Fest?',
        aktiv: r.id === regel,
        bleibtOffen: true,
        wahl: () => (festwahl = { regel: r.id }),
      })),
      { ...unterseite(tagesname(gewaehlt), '', gehe, 'regeltag', 'An welchem Tag?'), unterzeile: tageswort(gewaehlt) },
      ...werBringt(),
      ...REGELOPFER.map((o) => {
        const vierzehn = o.id === 'chagiga14',
          zu = alsFrau() && o.nurMann;
        return {
          text: `${o.name} · ${o.deutsch}`,
          unterzeile: zu || (vierzehn ? `${o.kurz}; ${alsDatum(tagChagiga14(sim.iso), kurz)}` : o.kurz),
          gruppe: 'Welches Opfer?',
          gesperrt: !!zu,
          handlung: true,
          wahl: () => bringeDar(o.id, vierzehn ? undefined : gewaehlt.iso),
        };
      }),
      blaetterEintrag('Vorher nachlesen'),
    ];
  }
  function wahlFahrplan(gehe) {
    return [
      ...weitermachen(() => true),
      ...dazu(gehe),
      {
        ...unterseite('Opfer der Pilger', '', gehe, 'regel', 'An den Wallfahrtsfesten'),
        unterzeile: 'Re’ija, Chagiga und Freude an Pessach, Schawuot und Sukkot; mit Nachholen',
      },
      ...werBringt(),
      ...OPFER.map((o) => ({
        text: `${o.name} · ${o.deutsch}`,
        unterzeile: o.kurz,
        gruppe: 'Welches Opfer?',
        handlung: true,
        wahl: () => bringeDar(o.id),
      })),
      blaetterEintrag('Vorher nachlesen'),
    ];
  }
  return {
    seiten: {
      fahrplan: { titel: () => 'Mit einem Opfer', inhalt: wahlFahrplan },
      regel: { titel: () => 'Opfer der Pilger', zurueck: 'fahrplan', inhalt: wahlRegel },
      regeltag: { titel: () => 'An welchem Tag?', zurueck: 'regel', inhalt: wahlRegeltag },
    },
  };
}
