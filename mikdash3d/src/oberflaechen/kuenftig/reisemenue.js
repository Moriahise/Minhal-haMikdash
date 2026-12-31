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

const zahl = (n, k = 0) => n.toLocaleString('de-DE', { maximumFractionDigits: k, minimumFractionDigits: k });
export const strecke = (km) =>
  km < 1 ? `${zahl(Math.max(10, Math.round(km * 100) * 10))} m` : `${zahl(km, km < 10 ? 1 : 0)} km`;
export function zeitText(s) {
  const min = Math.max(1, Math.round(s / 60));
  return min < 60 ? `${min} Min.` : `${Math.floor(min / 60)} Std. ${min % 60 ? (min % 60) + ' Min.' : ''}`.trim();
}
/** Ellen zu Fuß → Sekunden */
const gehzeit = (l) => dauer(l * 1.15, 'fuss');

/** wo() → { p: [x, y], name }; wahl = Einstellungen; tu = { ziel, frei, wandern, land, karte } */
export const reisemenue =
  ({ wo, wahl, tu, zu }) =>
  (feld) => {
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
    function fuelle() {
      const start = wo(),
        mittel = wahl.schabbat ? 'fuss' : (wahl.mittel ?? 'bahn'),
        reihe = e('div', 'kj-mittel');
      reihe.setAttribute('role', 'group');
      reihe.setAttribute('aria-label', 'Womit?');
      for (const [id, m] of Object.entries(MITTEL)) {
        const b = taste('ob-knopf', () => {
        wahl.mittel = id;
        fuelle();
        feld.querySelector('[aria-pressed="true"]')?.focus();
      }, m.name); // prettier-ignore
        b.setAttribute('aria-pressed', id === mittel);
        b.disabled = wahl.schabbat && id !== 'fuss';
        reihe.append(b);
      }
      const teile = [
        reihe,
        e('p', 'kj-wie', wahl.schabbat ? 'Am Schabbat ruhen alle Wagen. Zu Fuß geht es bis 2.000 Ellen über den Ort hinaus.' : MITTELKARTE[mittel].wie), // prettier-ignore
      ];
      const zeile = (text, unter, rechts, los) => {
        const b = taste('kj-ziel', () => (zu(), los())),
          l = e('span', 'kj-zielname', text);
        if (unter) l.append(e('small', '', unter));
        b.append(l, e('span', 'kj-weit', rechts));
        return b;
      };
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
        teile.push(e('h4', 'kj-gruppe', 'Durch das Land'));
        teile.push(zeile('Zug zu den Hauptstädten', 'Vom Bahnhof von Jerusalem', '', tu.land));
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
