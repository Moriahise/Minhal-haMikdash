// Das Menü »Reise«: womit und wohin. Rechnet die Entfernungen vom jetzigen Platz und sagt der Oberfläche, was gewählt ist.
import {
  MITTEL,
  SCHABBATWEG,
  WANDERUNGEN,
  ZIELE,
  ausserhalb,
  dauer,
  kilometer,
  planeWeg,
  schabbatort,
  weiten,
} from '../../kuenftig/hebewege.js';
import { MITTELKARTE } from '../../kuenftig/reisekarten.js';
import { LANDKARTE } from '../../kuenftig/landwegkarten.js';

const zahl = (n, k = 0) => n.toLocaleString('de-DE', { maximumFractionDigits: k, minimumFractionDigits: k });
export const strecke = (km) =>
  km < 1 ? `${zahl(Math.max(10, Math.round(km * 100) * 10))} m` : `${zahl(km, km < 10 ? 1 : 0)} km`;
export function zeitText(s) {
  const min = Math.max(1, Math.round(s / 60));
  return min < 60 ? `${min} Min.` : `${Math.floor(min / 60)} Std. ${min % 60 ? (min % 60) + ' Min.' : ''}`.trim();
}
/** Ellen zu Fuß → Sekunden */
const gehzeit = (l) => dauer(l * 1.15, 'fuss');

const ELLE_KM = 0.00048,
  WEITWEG = 45; // Kilometer; so weit zeigt das Menü Ziele zu Fuß
/**
 * wo() → { p: [x, y], name }; wahl = Einstellungen; tu = { ziel, frei, wandern, land }.
 * weite = { start() → 'hebe' | 'land', wege() → Promise, wo(N), ziel, frei, name(N, id) }: das ganze Land
 */
export const reisemenue =
  ({ wo, wahl, tu, zu, weite }) =>
  (feld) => {
    let gebiet = weite.start(),
      N = null;
    const e = (art, klasse, text) => {
        const n = document.createElement(art);
        if (klasse) n.className = klasse;
        if (text != null) n.textContent = text;
        return n;
      },
      taste = (klasse, wahlAn, text) => {
        const b = e('button', klasse, text);
        b.type = 'button';
        b.onclick = wahlAn;
        return b;
      };
    const wechsel = () => {
      const r = e('div', 'kj-gebiet');
      r.setAttribute('role', 'group');
      r.setAttribute('aria-label', 'Wo?');
      for (const [id, text] of [
        ['hebe', 'Stadt und Hebe'],
        ['land', 'Ganzes Land'],
      ]) {
        const b = taste(
          'ob-knopf',
          () => {
            gebiet = id;
            fuelle();
            feld.querySelector('.kj-gebiet [aria-pressed="true"]')?.focus();
          },
          text,
        );
        b.setAttribute('aria-pressed', id === gebiet);
        r.append(b);
      }
      return r;
    };
    /** Die Reihe der Mittel; karten: id → { name } */
    const womit = (karten, mittel) => {
      const reihe = e('div', 'kj-mittel');
      reihe.setAttribute('role', 'group');
      reihe.setAttribute('aria-label', 'Womit?');
      for (const [id, m] of Object.entries(karten)) {
        const b = taste(
          'ob-knopf',
          () => {
            wahl[gebiet === 'land' ? 'landmittel' : 'mittel'] = id;
            fuelle();
            feld.querySelector('.kj-mittel [aria-pressed="true"]')?.focus();
          },
          m.name,
        );
        b.setAttribute('aria-pressed', id === mittel);
        b.disabled = wahl.schabbat && id !== 'fuss';
        reihe.append(b);
      }
      return reihe;
    };
    const zeile = (text, unter, rechts, los) => {
      const b = taste('kj-ziel', () => (zu(), los())),
        l = e('span', 'kj-zielname', text);
      if (unter) l.append(e('small', '', unter));
      b.append(l, e('span', 'kj-weit', rechts));
      return b;
    };
    const RUHT = 'Am Schabbat ruhen alle Wagen. Zu Fuß geht es bis 2.000 Ellen über den Ort hinaus.';
    /** Straßen, Bahn und Wanderwege zwischen den Städten */
    function fuelleLand() {
      const mittel = wahl.schabbat ? 'fuss' : (wahl.landmittel ?? 'bus'),
        start = weite.wo(N),
        teile = [wechsel(), womit(LANDKARTE, mittel), e('p', 'kj-wie', wahl.schabbat ? RUHT : LANDKARTE[mittel].wie)];
      if (mittel === 'bahn') {
        teile.push(zeile('In den Zug steigen', 'Am Bahnhof fährt er in beide Richtungen', '', tu.land));
        return feld.replaceChildren(...teile);
      }
      if (mittel === 'fuss' || (['rad', 'auto'].includes(mittel) && N.anschluss(...start.p, mittel))) {
        const text = { fuss: 'Frei gehen', rad: 'Frei losfahren', auto: 'Selbst am Steuer' }[mittel];
        teile.push(zeile(text, mittel === 'fuss' ? 'Auf Straßen, Pfaden und querfeldein' : 'Du lenkst, ohne festes Ziel', '', () => weite.frei(mittel))); // prettier-ignore
      }
      teile.push(e('h3', 'kj-gruppe', 'Wohin? Start: ' + start.name));
      const weit = N.weiten(start.p, mittel),
        alle = [
          ...N.ziele.map((z) => ({ id: z.knoten, art: z.art, name: z.name, unter: z.stamm ? 'Hauptstadt von ' + z.stamm : '' })), // prettier-ignore
          // Vom Bahnhof an das Tor und umgekehrt
          ...N.staedte.filter((s) => start.id === 'tor-' + s.id && s.id !== 'jericho').map((s) => ({ id: s.id, art: 'nah', name: 'Zum Bahnhof' })), // prettier-ignore
          ...N.pfade.map((p) => ({ id: p.nach, art: 'pfad', name: p.name, unter: p.auf * 0.48 > 40 ? `${zahl(Math.round(p.auf * 0.048) * 10)} m hinauf` : '' })), // prettier-ignore
        ]
          .map((z) => ({ ...z, w: z.id !== start.id && weit(z.id) }))
          .filter((z) => z.w && z.w.l > 60)
          .filter((z) => {
            const k = N.knoten.get(z.id);
            return !wahl.schabbat || Math.hypot(k.x - start.p[0], k.y - start.p[1]) < SCHABBATWEG;
          })
          .sort((a, b) => a.w.l - b.w.l);
      let fern = 0;
      for (const [art, name] of [
        ['nah', 'Hier'],
        ['stadt', 'Städte'],
        ['ort', 'Orte am Weg'],
        ['pfad', 'Wandern'],
      ]) {
        const liste = alle.filter((z) => z.art === art),
          nah = liste.filter((z) => mittel !== 'fuss' || z.w.l * ELLE_KM < WEITWEG);
        fern += liste.length - nah.length;
        if (nah.length) teile.push(e('h4', 'kj-gruppe', name));
        for (const z of nah) {
          const fuss = mittel !== 'fuss' && z.w.zu > 60 ? `davon ${strecke(z.w.zu * ELLE_KM)} zu Fuß` : '';
          teile.push(zeile(z.name, [z.unter, fuss].filter(Boolean).join(' · '), `${strecke(z.w.l * ELLE_KM)} · ${zeitText(z.w.zeit)}`, () => weite.ziel(z.id, mittel))); // prettier-ignore
        }
      }
      if (fern) teile.push(e('p', 'kj-wie kj-fern', `${fern} weitere Ziele liegen über ${WEITWEG} km entfernt: mit Bus, Auto oder Bahn.`)); // prettier-ignore
      feld.replaceChildren(...teile);
    }
    function fuelle() {
      if (gebiet === 'land') {
        if (N) return fuelleLand();
        const warte = e('p', 'kj-wie', 'Die Straßen werden geladen …');
        warte.setAttribute('role', 'status');
        feld.replaceChildren(wechsel(), warte);
        weite.wege().then(
          (n) => ((N = n), gebiet === 'land' && warte.isConnected && fuelle()),
          () => (warte.textContent = 'Die Straßen ließen sich nicht laden. Bitte die Verbindung prüfen.'),
        );
        return;
      }
      const start = wo(),
        mittel = wahl.schabbat ? 'fuss' : (wahl.mittel ?? 'bahn'),
        teile = [wechsel(), womit(MITTEL, mittel), e('p', 'kj-wie', wahl.schabbat ? RUHT : MITTELKARTE[mittel].wie)];
      if (mittel === 'fuss' || MITTEL[mittel].selbst) {
        const text = { fuss: 'Frei gehen', rad: 'Frei losfahren', auto: 'Selbst am Steuer' }[mittel];
        teile.push(zeile(text, mittel === 'fuss' ? 'Überallhin, wo der Weg offen ist' : 'Du lenkst, ohne festes Ziel', 'ab ' + start.name, () => tu.frei(mittel))); // prettier-ignore
      }
      const vorher = teile.length;
      const weit = weiten(start.p, mittel),
        ort = wahl.schabbat && schabbatort(start.p);
      let gruppe = '';
      const reihenfolge = [...new Set(ZIELE.map((z) => z.gruppe))];
      for (const z of [...ZIELE].sort((a, b) => reihenfolge.indexOf(a.gruppe) - reihenfolge.indexOf(b.gruppe))) {
        if (Math.hypot(z.fuss[0] - start.p[0], z.fuss[1] - start.p[1]) < 60) continue;
        const w = weit(z.fuss);
        if (!w || (ort && ausserhalb(ort, z.fuss[0], z.fuss[1]) > SCHABBATWEG)) continue;
        if (z.gruppe !== gruppe) teile.push(e('h4', 'kj-gruppe', (gruppe = z.gruppe)));
        const s = dauer(w.weg, mittel) + (w.zu > 60 ? gehzeit(w.zu) : 0);
        teile.push(zeile(z.name, mittel !== 'fuss' && w.zu > 700 ? `davon ${strecke(kilometer(w.zu))} zu Fuß` : '', `${strecke(kilometer(w.weg + w.zu))} · ${zeitText(s)}`, () => tu.ziel(z.id, mittel))); // prettier-ignore
      }
      const ueber = teile.length > vorher ? 'Wohin? Ab ' + start.name : wahl.schabbat ? 'In der Nähe liegt kein weiteres Ziel' : ''; // prettier-ignore
      if (ueber) teile.splice(vorher, 0, e('h3', 'kj-gruppe', ueber));
      if (!wahl.schabbat) {
        const touren = WANDERUNGEN.filter((t) => t.mittel.includes(mittel));
        if (touren.length) teile.push(e('h4', 'kj-gruppe', mittel === 'rad' ? 'Radtouren' : 'Wanderungen'));
        for (const t of touren) {
          const l = laenge(t, mittel);
          teile.push(zeile(t.name, t.text, `${strecke(kilometer(l))} · ${zeitText(dauer(l, mittel))}`, () => tu.wandern(t.id, mittel))); // prettier-ignore
        }
      }
      feld.replaceChildren(...teile);
    }
    fuelle();
    return fuelle;
  };
const laengen = new Map();
function laenge(t, mittel) {
  const k = t.id + mittel;
  if (!laengen.has(k)) laengen.set(k, planeWeg(wegpunkte(t), mittel)?.[0].bahn.l ?? 0);
  return laengen.get(k);
}
export const wegpunkte = (t) => t.punkte ?? t.ueber.map((id) => ZIELE.find((z) => z.id === id).fuss);
