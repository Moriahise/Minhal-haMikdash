// Zu Besuch bei einer Mikwe: Der Kasten sagt, wo man ist und was man tut, und zeigt die Stelle dazu. Wohin man geht, wer
// da ist und ob das Tuch hängt, entscheidet der Kern (kern/rollen/mikwen.js); die Worte stehen in daten/mikwen.js.
// Beim Untertauchen und Umkleiden ist das Bild dunkel, und man hört nur das Wasser.
import { MIKWE, MIKWEN } from '../../daten/mikwen.js';
import { ICH } from '../../kern/rollen/mikwen.js';
import { zeichneGewaender, zeichneTuch } from '../../mikdash/mikwen.js';
import { neu, schreibe } from '../betrachten/hilfen.js';
import { erzeugeAufgabe } from './aufgabe.js';

export function erzeugeMikwenspiel({ eltern, gang, id, ton, naechste, beende }) {
  const m = MIKWE.get(id),
    folgt = MIKWEN[(MIKWEN.indexOf(m) + 1) % MIKWEN.length],
    kopf = neu('small', 'er-quelle er-mikwe'),
    kasten = erzeugeAufgabe({ eltern, tue, kopf }),
    z = () => gang.zustand.mikwe;
  for (const s of m.schritte) if (s.klang) ton?.halteBereit(s.klang);
  function tue(was) {
    const s = m.schritte[z().nr];
    if (was === 'naechste') return kasten.blende(naechste);
    if (was === 'beenden') return beende();
    if (was === 'voraus') return kasten.blende(() => gang.mikwe('voraus'));
    if (was !== 'weiter') return gang.mikwe(was);
    if (!s.dunkel) {
      if (s.klang) ton?.einmal(s.klang, hier());
      return gang.mikwe('weiter');
    }
    setTimeout(() => ton?.einmal(s.klang, hier()), 700);
    kasten.blende(() => gang.mikwe('weiter', true), 1.4);
  }
  function hier() {
    const f = gang.zustand.figuren[ICH];
    return { x: f.x, y: f.y, z: f.z };
  }
  function zeige() {
    if (!z()) return;
    const { nr, phase, folgt: von } = z(),
      s = m.schritte[nr];
    schreibe(kopf, `${m.name} · ${nr + 1} von ${m.schritte.length}${nr ? '' : ` · ${m.du}`}`);
    if (phase === 'geht')
      return kasten.zeige({
        lage: von ? 'geht' : 'abseits',
        text: von ? 'Du gehst weiter.' : 'Sieh dich um. Wenn du magst, geht es hier weiter.',
        quelle: s.quelle,
        knopf: von ? 'voraus' : 'folgen',
        aufschrift: von ? 'Gleich dort sein' : 'Weitergehen',
        leise: von,
      });
    const letzter = nr === m.schritte.length - 1;
    kasten.zeige({
      lage: letzter ? 'ende' : 'da',
      text: s.text,
      he: s.he,
      de: s.de,
      quelle: s.annahme ? `${s.quelle} · Annahme: ${s.annahme}` : s.quelle,
      knopf: letzter ? 'naechste' : 'weiter',
      aufschrift: letzter ? `Weiter: ${folgt.name}` : s.knopf,
      zweiter: letzter ? 'beenden' : null,
      zweiteAufschrift: 'Beenden',
      zweiterLeise: true,
    });
  }
  return {
    zeige,
    ereignis(e) {
      if (e.art === 'da') gang.richte(e.d, e.neige);
      if (/^(da|schritt|ende)$/.test(e.art)) zeige();
    },
    entferne: () => kasten.entferne(),
  };
}

/** Das Tuch und die Gewänder, wie sie beim jetzigen Schritt sind; zu = wie weit das Tuch zugezogen ist, wird fortgeführt */
export function erzeugeMikwenbild(id, kammern) {
  let zu = 0,
    vorher = null;
  return (netz, szene, zeit) => {
    if (!szene || !/parwa|majim/.test(id)) return;
    const dt = vorher === null ? 0 : Math.min(0.1, Math.max(0, zeit - vorher));
    vorher = zeit;
    zu = Math.max(0, Math.min(1, zu + (szene.tuch ? dt : -dt) * 0.6));
    zeichneTuch(netz, id, kammern, zu);
    if (szene.gewand) zeichneGewaender(netz, id, kammern, szene.gewand);
  };
}
