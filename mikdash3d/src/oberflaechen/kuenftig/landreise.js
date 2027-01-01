// Unterwegs auf den Straßen und Wegen des ganzen Landes: hinstellen, losfahren, ankommen, und die Knöpfe an jedem Platz.
// Die Wege rechnet kuenftig/landwege.js; geladen wird erst, wenn jemand ins Land will.
import { PFADE } from '../../kuenftig/landwege.js';
import { HAUPTSTADT } from '../../kuenftig/land.js';
import { SCHABBATWEG } from '../../kuenftig/hebewege.js';
import { WEGBLICKE } from '../../kuenftig/landwegkarten.js';

const KARTE = new Map(WEGBLICKE.filter((b) => b.knoten).map((b) => [b.knoten, b.id]));
/** So nah am Platz gehört man dazu */
const NAH = 300;

/** hier: { szene, wahl, blick(), geh(id), hole(karte, laden), aufbruch(...), sage(text), schreibe(), bereit() } */
export function erzeugeLandreise({ szene, wahl, blick, geh, hole, aufbruch, sage, schreibe, strecke }) {
  const netz = () => szene.bahn?.wege ?? null;
  /** Steht oder fährt man gerade auf Straßen und Wegen? */
  const da = () => szene.stand.welt === 'ort' && szene.bahn?.lage().modus === 'weg';
  const ort = () => szene.bahn.vomHaus(szene.geher.x, szene.geher.y);
  const platzname = (N, id) => {
    const stadt = id.replace('tor-', ''),
      s = N.staedte.find((q) => q.id === stadt);
    if (id.startsWith('ziel-')) return WEGBLICKE.find((b) => b.knoten === id)?.name ?? PFADE[id.slice(5)];
    if (!s) return N.namen(id);
    if (id.startsWith('tor-')) return (s.id === 'jericho' ? 'Vor der ' : 'Vor dem Tor von ') + s.name;
    return s.id === 'jericho' ? 'Straße zur ' + s.name : 'Am Bahnhof von ' + s.name;
  };
  /** Wovon eine Reise ausgeht: { p: [x, y], id, name } */
  function wo(N) {
    if (da()) {
      const p = ort(),
        n = N.naechster(...p);
      return { p, id: n.d < 60 ? n.k.id : null, name: n.d < NAH ? platzname(N, n.k.id) : 'hier' };
    }
    const b = blick(),
      halt = b.bahn && szene.stand.welt === 'ort' ? (szene.bahn?.lage().halt ?? szene.bahn?.lage().vor) : null,
      stamm = b.stamm ?? b.feld ?? halt?.stamm,
      kennt = (id) => (N.knoten.has(id) ? id : null),
      id = b.knoten ?? (halt && halt.art !== 'feld' && kennt(halt.id)) ?? null,
      k = N.knoten.get(
        id || (b.stadt && kennt('tor-' + b.stadt)) || (stamm && kennt(HAUPTSTADT[stamm])) || 'tor-stadt',
      ),
      o = N.platz(k.id);
    return { p: [o.x, o.y], id: k.id, name: platzname(N, k.id) };
  }
  /** Die Karte zum Platz: der Ort selbst, das Ende eines Pfades, sonst »Straßen durch das Land« */
  const karteZu = (id) => WEGBLICKE.find((b) => b.id === KARTE.get(id)) ?? WEGBLICKE[0];
  function stelle(o, karte) {
    wahl.blick = karte.id;
    szene.baeume(1);
    szene.zeige(szene.bahn.aufWeg(o), true);
    szene.stand.dort = true;
  }
  /** An einen Platz: id des Knotens, sonst das Stadttor von Jerusalem */
  async function hin(b, id) {
    if (!(await hole(b, () => szene.lade('bahn')))) return false;
    const N = netz(),
      k = [id, b.knoten, 'tor-stadt'].find((q) => q && N.knoten.has(q));
    stelle(N.platz(k), karteZu(k));
    return true;
  }
  async function bereit(name) {
    const start = da() ? null : wo(await szene.wege());
    return start ? hin({ ...karteZu(start.id), name }, start.id) : true;
  }
  const zuWeit = (N, id) => {
    const [x, y] = ort(),
      k = N.knoten.get(id);
    return Math.hypot(k.x - x, k.y - y) > SCHABBATWEG;
  };
  async function starte(id, mittel) {
    if (wahl.schabbat && mittel !== 'fuss') return sage('Am Schabbat ruhen alle Wagen (Dewarim 5:14)');
    if (!(await bereit('Das Land'))) return;
    const N = netz(),
      name = PFADE[id.slice(5)] ?? (N.knoten.has('tor-' + id) ? platzname(N, id) : N.namen(id));
    if (wahl.schabbat && zuWeit(N, id)) return sage('Am Schabbat ist das zu weit: höchstens 2.000 Ellen über den Ort hinaus (Rambam Schabbat 27:1–2)'); // prettier-ignore
    const z = N.naechster(...ort());
    if (z.k.id === id && z.d < 45) return sage('Du bist schon hier: ' + name);
    const etappen = N.plane(ort(), id, mittel);
    N.setze(etappen?.[0].bahn.ort(0).h ?? null);
    aufbruch(etappen, { name }, { land: id, name });
  }
  /** Selbst am Steuer, ab der nächsten Straße */
  async function frei(mittel) {
    if (!(await bereit('Das Land'))) return;
    if (mittel === 'fuss') return schreibe();
    const N = netz(),
      a = N.anschluss(...ort(), mittel);
    if (!a) return sage('Von hier führt keine Straße weg.');
    // Ein Stück vor dem Platz, in Richtung des längeren Wegs, auf der rechten Spur
    const vor = a.s < a.L.LAENGE / 2 ? 1 : -1,
      s = Math.max(60, Math.min(a.L.LAENGE - 60, a.s)),
      o = a.L.ort(s),
      b = (mittel === 'rad' ? 10.5 : 4) * vor;
    N.setze(o.h);
    aufbruch({ mittel }, { x: o.x - o.ty * b, y: o.y + o.tx * b, w: o.w + Math.PI / 2 + (vor < 0 ? Math.PI : 0) }, { lenkt: true }); // prettier-ignore
  }
  /** Nach der Reise: am Ziel auf den Platz, sonst dort, wo man ausgestiegen ist */
  function angekommen(o, ziel) {
    const N = netz();
    if (ziel?.land) return stelle(N.platz(ziel.land), karteZu(ziel.land));
    // Vom Fahrzeug auf den Gehweg
    const a = N.anschluss(o.x, o.y, 'fuss');
    let p = { ...o, h: o.h ?? a?.h ?? null };
    if (a && a.L.art === 'strasse' && a.d < 16 && !N.knotenBei(o.x, o.y, 42).length) {
      const q = a.L.ort(a.s),
        b = 13.6 * (a.b < 0 ? -1 : 1);
      p = { x: q.x - q.ty * b, y: q.y + q.tx * b, w: o.w, h: q.h };
    }
    stelle(p, naheKarte() ?? WEGBLICKE[0]);
  }
  const naheKarte = () => {
    const n = netz()?.naechster(...ort());
    return n && n.d < NAH ? karteZu(n.k.id) : null;
  };
  /** Knöpfe am Platz: in die Stadt, zum Zug, zum Tor, auf die Pfade */
  function knoepfe(dazu) {
    const N = netz();
    if (!N || !da()) return;
    const n = N.naechster(...ort()),
      id = n.d < NAH ? n.k.id : null,
      s = id && N.staedte.find((q) => q.id === id.replace('tor-', '')),
      nah = (k) => !wahl.schabbat || !zuWeit(N, k);
    if (s) {
      if (id.startsWith('tor-')) {
        dazu(s.id === 'stadt' ? 'Nach Jerusalem hinein' : 'In die Stadt', () => geh(s.id));
        if (s.id !== 'jericho' && nah(s.id)) dazu('Zu Fuß zum Bahnhof', () => starte(s.id, 'fuss'));
      } else {
        if (s.id !== 'jericho') dazu('Zum Zug', () => geh('bahn@' + s.id));
        if (nah('tor-' + s.id)) dazu('Zu Fuß zum Stadttor', () => starte('tor-' + s.id, 'fuss'));
      }
    }
    if (!id) {
      const a = N.anschluss(...ort(), 'fuss');
      if (a?.L.art === 'pfad' && !wahl.schabbat) {
        dazu('Weiter bis zum Ende', () => starte(a.L.nach, 'fuss'));
        dazu('Zurück zur Straße', () => starte(a.L.von, 'fuss'));
      }
      return;
    }
    for (const p of N.pfade) {
      if (p.von === id && nah(p.nach)) dazu(p.name, () => starte(p.nach, 'fuss'));
      if (p.nach === id && nah(p.von)) dazu('Zurück zur Straße', () => starte(p.von, 'fuss'));
    }
  }
  let stand = '';
  /** Jedes Bild: Kommt man an einen Platz, wechseln Text und Knöpfe. Gibt die Zeile unter dem Text zurück. */
  function bild() {
    const N = netz(),
      n = N.naechster(...ort()),
      nah = n.d < NAH,
      a = N.anschluss(...ort(), 'fuss'),
      neu = [nah ? n.k.id : '', a?.L.art, wahl.schabbat].join();
    if (neu !== stand) {
      stand = neu;
      wahl.blick = (nah ? karteZu(n.k.id) : WEGBLICKE[0]).id;
      schreibe();
    }
    if (a?.L.art !== 'pfad' || a.d > 12 || nah) return '';
    return `${PFADE[a.L.nach.slice(5)]}: noch ${strecke((a.L.LAENGE - a.s) * 0.00048)}`;
  }
  /** Überschrift zu Fuß */
  function titel() {
    const N = netz(),
      n = N.naechster(...ort());
    if (n.d < NAH) return platzname(N, n.k.id);
    const a = N.anschluss(...ort(), 'fuss');
    return a?.L.art === 'pfad' ? PFADE[a.L.nach.slice(5)] : a ? 'An der Straße' : 'Im offenen Land';
  }
  return { da, wo, hin, starte, frei, angekommen, knoepfe, bild, titel, platzname };
}
