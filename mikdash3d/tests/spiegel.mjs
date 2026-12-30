// Der Spiegel auf dem Gerät gegen einen Raum mit verzögerter Leitung (npm run test:spiegel): Die eigene Figur geht sofort,
// der Server ist derselben Meinung, die anderen bewegen sich ohne Rucken. Läuft ohne Netz und ohne Browser.
import { GEHEN } from '../src/kern/kern.js';
import { erzeugeGelaende } from '../src/kern/gelaende.js';
import { ausweichen, baueWege } from '../src/kern/wege.js';
import { bereich, mitGrenzen } from '../src/kern/rollen/mokedraum.js';
import { AUFSEHER, POSTEN } from '../src/kern/rollen/wachraum.js';
import { TORSTAND } from '../src/mikdash/tore.js';
import { SERVER, codeAusAdresse, einladung, serveradresse } from '../src/netz/adresse.js';
import { FASSUNG, neuerCode } from '../src/netz/protokoll.js';
import { erzeugeRaum } from '../src/netz/raum.js';
import { ICH, erzeugeSpiegel } from '../src/netz/spiegel.js';
import { SPIEGELART } from '../src/netz/spiegelarten.js';

let zahl = 0,
  fehler = 0;
const pruefe = (name, ja, mehr = '') => {
  zahl++;
  if (ja) return;
  fehler++;
  console.log('FEHLT', name, JSON.stringify(mehr)?.slice(0, 300));
};
const welten = new Map();
const welt = (tore) => {
  if (!welten.has(tore)) {
    const g = erzeugeGelaende({ kammern: 'mischna', simcha: false, torOffen: TORSTAND[tore] });
    let w;
    for (const bau = baueWege(g); !w;) w = bau.next().value;
    welten.set(tore, { g, w: { weg: (a, b) => w.weg(a, b), ausweichen } });
  }
  return welten.get(tore);
};
/** Wie weit man im Beit HaMoked gehen darf, wie in erleben/raumart-moked.js */
const imHaus = (g, spiegel) => mitGrenzen(g, () => bereich(spiegel.wache, !!spiegel.meins?.getaucht, spiegel.will.ich));
/** @param stau alle so viele Sekunden bleibt vom Server so lange (ms) alles hängen und kommt dann auf einmal: ein verlorenes Paket
 *  @param hin, zurueck Laufzeit in ms; streut = wie viel sie schwankt (die Reihenfolge bleibt, wie bei WebSocket) */
function probe({ hin = 40, zurueck = 40, streut = 0, stau = 0, alle = 3, art = 'wache', nacht } = {}) {
  let t = 0,
    saat = 7;
  const zufall = () => (saat = (saat * 16807) % 2147483647) / 2147483647;
  const raum = erzeugeRaum({ code: neuerCode(), art, nacht, iso: '2026-06-10', jetzt: 0, startwert: 5 }),
    leute = [];
  const post = []; // { um, tu }
  function lege(schlange, weg, tu) {
    const hing = stau && !schlange.auf && t % (alle * 1000) < stau ? stau - (t % (alle * 1000)) : 0;
    schlange.um = Math.max(schlange.um, t + weg + hing + zufall() * streut);
    post.push({ um: schlange.um, tu });
  }
  const p = {
    raum,
    leute,
    dazu(platz, posten = null) {
      const g = { kern: null, frueh: 0, ereignisse: [], bilder: [] },
        [auf, ab] = [{ um: 0, auf: true }, { um: 0 }];
      g.spiegel = erzeugeSpiegel({ art: SPIEGELART[art], sende: (b) => lege(auf, hin, () => g.weg.nimm(JSON.stringify(b), t)), jetzt: () => t }); // prettier-ignore
      g.weg = raum.verbinde({ schliesse: (c) => (g.zu = c), sende: (x) => lege(ab, zurueck, () => x !== 'q' && g.spiegel.nimm(JSON.parse(x))) }, 0); // prettier-ignore
      lege(auf, hin, () => g.weg.nimm(JSON.stringify(['da', FASSUNG, null, platz, posten]), t));
      g.ich = () => g.kern.zustand.figuren[ICH];
      g.dort = () => raum.kern.zustand.figuren[g.spiegel.will.ich];
      leute.push(g);
      return g;
    },
    laufe(s, je = () => {}) {
      for (let i = 0; i < s * 20; i++) {
        t += 50;
        raum.takt(t);
        for (let k = 0; k < post.length;) post[k].um <= t ? post.splice(k, 1)[0].tu() : k++;
        for (const g of leute) {
          if (!g.kern && g.spiegel.will)
            g.kern = g.spiegel.kern({
              gelaende: (o) => (art === 'moked' ? imHaus(welt(o).g, g.spiegel) : welt(o).g),
              wege: (o) => welt(o).w,
            });
          if (!g.kern) continue;
          if (i % 200 === 0) g.weg.lebt(t);
          const vor = Object.fromEntries(Object.values(g.kern.zustand.figuren).map((f) => [f.id, [f.x, f.y]]));
          g.ereignisse.push(...g.kern.schritt());
          g.weite = Object.fromEntries(Object.values(g.kern.zustand.figuren).map((f) => [f.id, vor[f.id] ? Math.hypot(f.x - vor[f.id][0], f.y - vor[f.id][1]) : 0])); // prettier-ignore
        }
        if (je(i) === true) return true;
      }
      return false;
    },
  };
  return p;
}
const weit = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

for (const [name, netz] of [
  ['schnell', { hin: 15, zurueck: 15 }],
  ['gewöhnlich', { hin: 40, zurueck: 40, streut: 30 }],
  ['Telefon unterwegs', { hin: 120, zurueck: 120, streut: 120 }],
]) {
  const p = probe(netz),
    a = p.dazu('waechter', 4),
    b = p.dazu('waechter', 5);
  p.laufe(3);
  pruefe(`${name}: beide sind da`, a.kern && b.kern);
  const start = { ...a.ich() },
    P = POSTEN[4];
  // Hin und her mit ständig wechselnder Richtung, wie mit der Maus
  let groesster = 0,
    ruck = 0,
    ruckAndere = 0;
  a.kern.befehl({ art: 'gehe', wer: ICH, vx: GEHEN, vy: 0, d: 1.5 });
  p.laufe(0.1);
  pruefe(`${name}: man geht sofort los`, weit(a.ich(), start) > 0.05, weit(a.ich(), start));
  p.laufe(14, (i) => {
    const w = i * 0.05 + 1.5;
    a.kern.befehl({ art: 'gehe', wer: ICH, vx: Math.sin(w) * GEHEN, vy: Math.cos(w) * GEHEN, d: w });
    groesster = Math.max(groesster, a.spiegel.rest);
    ruck = Math.max(ruck, a.weite[ICH]);
    ruckAndere = Math.max(ruckAndere, b.weite[a.spiegel.will.ich] ?? 0);
  });
  pruefe(`${name}: der Server ist fast derselben Meinung`, groesster < 0.9, groesster);
  pruefe(`${name}: kein Ruck bei der eigenen Figur`, ruck < 0.26, ruck);
  pruefe(`${name}: der andere geht ohne Ruck`, ruckAndere > 0.05 && ruckAndere < 0.32, ruckAndere);
  a.kern.befehl({ art: 'halt', wer: ICH });
  p.laufe(3);
  pruefe(`${name}: am Ende stehen beide Rechnungen am selben Ort`, weit(a.ich(), a.dort()) < 0.06, weit(a.ich(), a.dort())); // prettier-ignore
  pruefe(`${name}: und beim anderen auch`, weit(b.kern.zustand.figuren.w4, a.dort()) < 0.02);
  // Antippen, quer um Mauern
  a.kern.befehl({ art: 'geheZu', wer: ICH, ziel: [P.x, P.y] });
  p.laufe(40, () => !a.ich().auftrag);
  p.laufe(2);
  pruefe(`${name}: angetippt und angekommen`, weit(a.ich(), P) < 0.7 && weit(a.ich(), a.dort()) < 0.06, [weit(a.ich(), P), weit(a.ich(), a.dort())]); // prettier-ignore
  // Gegen eine Mauer
  a.kern.befehl({ art: 'gehe', wer: ICH, vx: -5, vy: 5, d: 0 });
  p.laufe(5);
  a.kern.befehl({ art: 'halt', wer: ICH });
  p.laufe(3);
  pruefe(`${name}: auch an der Mauer einig`, weit(a.ich(), a.dort()) < 0.06, weit(a.ich(), a.dort()));
}
// ---------- Das Netz stockt immer wieder ----------
{
  const p = probe({ hin: 60, zurueck: 60, streut: 40, stau: 450, alle: 3 }),
    a = p.dazu('waechter', 4),
    b = p.dazu('waechter', 5);
  p.laufe(3);
  const geht = (i) => a.kern.befehl({ art: 'gehe', wer: ICH, vx: Math.sin(i * 0.05) * GEHEN, vy: Math.cos(i * 0.05) * GEHEN, d: i * 0.05 }); // prettier-ignore
  p.laufe(7, geht); // so lange darf er sich darauf einstellen
  let steht = 0,
    ruck = 0,
    meiner = 0;
  p.laufe(12, (i) => {
    geht(i + 140);
    const w = b.weite[a.spiegel.will.ich];
    if (w < 0.05) steht++;
    ruck = Math.max(ruck, w);
    meiner = Math.max(meiner, a.weite[ICH]);
  });
  pruefe('stockt: die anderen gehen fast immer weiter', steht <= 6, steht);
  pruefe('stockt: ohne Sprung', ruck < 0.45, ruck);
  pruefe('stockt: man selbst merkt nichts', meiner < 0.26, meiner);
  pruefe('stockt: dafür etwas weiter zurück', b.spiegel.verzug > 6 && b.spiegel.verzug <= 14, b.spiegel.verzug);
  pruefe('stockt: die Uhr stimmt trotzdem', Math.abs(b.spiegel.uhr - p.raum.uhr) * 3600 < 0.6, (b.spiegel.uhr - p.raum.uhr) * 3600); // prettier-ignore
}
// ---------- Wie viele Nachrichten ----------
{
  const p = probe(),
    a = p.dazu('waechter', 4);
  let n = 0;
  p.laufe(2);
  const nimm = a.weg.nimm;
  a.weg.nimm = (...x) => (n++, nimm(...x));
  p.laufe(10, (i) => void a.kern.befehl({ art: 'gehe', wer: ICH, vx: Math.sin(i / 9), vy: Math.cos(i / 9), d: i / 9 }));
  pruefe('wer sich dreht, sendet höchstens fünfmal in der Sekunde', n >= 30 && n <= 55, n);
  n = 0;
  p.laufe(10, () => void a.kern.befehl({ art: 'gehe', wer: ICH, vx: 0.4, vy: 0, d: 1.5 }));
  pruefe('wer geradeaus geht, alle zwei Sekunden', n >= 4 && n <= 7, n);
  pruefe('und bleibt dabei nicht stehen', a.dort().vx > 0.3, a.dort().vx);
  n = 0;
  p.laufe(10, () => void a.kern.befehl({ art: 'halt', wer: ICH }));
  pruefe('wer steht, schweigt', n <= 1, n);
  for (let i = 0; i < 20; i++) a.kern.befehl({ art: 'wache', wer: ICH, was: 'setzen' });
  p.laufe(1);
  pruefe('ein Knopf zählt einmal', n <= 2 && a.ich().tut?.was === 'sitzen' && a.dort().tut?.was === 'sitzen', [n, a.ich().tut]); // prettier-ignore
  pruefe('und die Lage kommt vom Raum', a.spiegel.lage.lage === 'sitzt' && a.spiegel.lage.knopf === 'aufstehen', a.spiegel.lage); // prettier-ignore
  p.laufe(0.5);
  a.kern.befehl({ art: 'wache', wer: ICH, was: 'aufstehen' });
  p.laufe(3);
  pruefe('aufgestanden', !a.ich().tut && a.spiegel.lage.lage === 'wacht', a.spiegel.lage);
  a.spiegel.schaue(a.ich().d + 2);
  p.laufe(1);
  pruefe('die anderen sehen, wohin man schaut', Math.abs(a.dort().d - a.ich().d) < 0.05, [a.dort().d, a.ich().d]);
}
// ---------- Vom Server geführt: hinter den Fackeln her ----------
{
  const p = probe({ hin: 40, zurueck: 40, streut: 30 }),
    c = p.dazu('aufseher'),
    b = p.dazu('waechter', 3);
  p.laufe(2);
  pruefe('der Aufseher sieht die Aufforderung', c.spiegel.lage.knopf === 'folgen', c.spiegel.lage);
  const ab = { ...c.ich() };
  c.kern.befehl({ art: 'wache', wer: ICH, was: 'folgen' });
  let ruck = 0,
    hin = 0;
  p.laufe(5, (i) => {
    if (i < 10) return;
    ruck = Math.max(ruck, c.weite[ICH]);
    if (c.ich().auftrag?.art === 'geheZu') hin++;
  });
  pruefe('er geht mit, ohne Ruck', weit(ab, c.ich()) > 4 && ruck < 0.32, [weit(ab, c.ich()), ruck]);
  pruefe('und der Blick geht mit', hin > 40, hin);
  c.kern.befehl({ art: 'gehe', wer: ICH, vx: 0, vy: GEHEN, d: 0 });
  ruck = 0;
  p.laufe(2, () => void (ruck = Math.max(ruck, c.weite[ICH])));
  pruefe('wer selbst geht, führt wieder selbst', !p.raum.kern.zustand.wache.folgt && ruck < 0.4, ruck);
  c.kern.befehl({ art: 'halt', wer: ICH });
  p.laufe(2);
  pruefe('danach einig', weit(c.ich(), c.dort()) < 0.06, weit(c.ich(), c.dort()));
  c.kern.befehl({ art: 'wache', wer: ICH, was: 'zur-naechsten' });
  p.laufe(30, () => c.spiegel.lage.lage !== 'gehen');
  pruefe('zur nächsten Wache versetzt', weit(c.ich(), c.dort()) < 1.5 && c.dort().id === AUFSEHER, weit(c.ich(), c.dort())); // prettier-ignore
  // Mit der Fackel voran
  const t = p.dazu('fackel');
  p.laufe(3);
  const los = { ...t.ich() };
  ruck = 0;
  c.kern.befehl({ art: 'wache', wer: ICH, was: 'folgen' });
  p.laufe(6, (i) => void (i > 10 && (ruck = Math.max(ruck, t.weite[ICH]))));
  pruefe('der Fackelträger geht von selbst mit, ohne Ruck', weit(los, t.ich()) > 4 && ruck < 0.32 && t.spiegel.lage.lage === 'traegt', [weit(los, t.ich()), ruck, t.spiegel.lage]); // prettier-ignore
  t.kern.befehl({ art: 'gehe', wer: ICH, vx: 0, vy: GEHEN, d: 0 });
  p.laufe(1);
  t.kern.befehl({ art: 'halt', wer: ICH });
  p.laufe(2);
  pruefe('bis er selbst geht', t.spiegel.lage.lage === 'geht-selbst' && weit(t.ich(), t.dort()) < 0.1, [t.spiegel.lage, weit(t.ich(), t.dort())]); // prettier-ignore
  t.spiegel.wechsle('begleiter');
  p.laufe(1);
  t.weg?.fort?.();
  // Platz wechseln
  c.spiegel.wechsle('waechter', 9);
  p.laufe(1);
  pruefe('Platz wechseln versetzt einen', c.spiegel.will.ich === 'w9' && weit(c.ich(), POSTEN[9]) < 0.5, c.spiegel.will.ich); // prettier-ignore
  pruefe('die alte Figur bleibt sichtbar, die eigene nicht doppelt', !!c.kern.zustand.figuren[AUFSEHER] && !c.kern.zustand.figuren.w9); // prettier-ignore
  b.spiegel.sage('schalom');
  p.laufe(1);
  pruefe(
    'man hört die anderen',
    c.ereignisse.some((e) => e.art === 'sagt' && e.wer === 'w3' && e.satz === 'schalom'),
  );
  pruefe(
    'sich selbst erkennt man',
    b.ereignisse.some((e) => e.art === 'sagt' && e.wer === ICH),
  );
  pruefe('die Uhr läuft mit dem Raum', Math.abs(b.spiegel.uhr - p.raum.uhr) * 3600 < 0.4, (b.spiegel.uhr - p.raum.uhr) * 3600); // prettier-ignore
  pruefe('wer da ist', b.spiegel.leute.length === 2 && b.spiegel.leute.filter((l) => l.ich).length === 1);
}
// ---------- Auf und ab gehen ----------
{
  const p = probe(),
    a = p.dazu('waechter', 4);
  p.laufe(2);
  a.kern.befehl({ art: 'wache', wer: ICH, was: 'pendeln' });
  let hoechstens = 0;
  p.laufe(6, () => void (hoechstens = Math.max(hoechstens, weit(a.ich(), POSTEN[4]))));
  pruefe('auf und ab gehen zeigt der Server', hoechstens > 1.5 || a.spiegel.lage.lage !== 'pendelt', [hoechstens, a.spiegel.lage]); // prettier-ignore
}
// ---------- Angekündigt, aber noch ohne Ort ----------
{
  const p = probe(),
    a = p.dazu('waechter', 4);
  p.laufe(2);
  const nr = p.raum.kern.zustand.nr;
  a.spiegel.nimm(['f', 900, 'b77', { rolle: 'leviguard', mensch: true }]);
  a.spiegel.nimm(['l', [...a.spiegel.leute.map((l) => [l.figur, l.name, l.platz]), ['b77', 'Akuw', 'begleiter']]]);
  a.kern.schritt(); // ein Bild genau dazwischen
  pruefe('wer noch keinen Ort hat, ist noch nicht zu sehen', !a.kern.zustand.figuren.b77);
  a.spiegel.nimm(['b', nr + 1, [900, 17600, 38000, 0, 0], []]);
  const f = a.kern.zustand.figuren.b77;
  pruefe('dann steht er gleich am rechten Ort', f?.x === 176 && f.y === 380, f);
  a.kern.schritt();
  a.spiegel.nimm(['f', 900, 'b77', null]);
  a.kern.schritt();
  pruefe('und geht wieder', !a.kern.zustand.figuren.b77);
}
// ---------- Beit HaMoked ----------
for (const [netz, o] of [
  ['gut', {}],
  ['schlecht', { hin: 150, zurueck: 150, streut: 80 }],
]) {
  // prettier-ignore
  const p = probe({ art: 'moked', nacht: 100, ...o }),
    a = p.dazu('jung'),
    b = p.dazu('aeltester'),
    lagen = [];
  let weitab = 0,
    sprung = 0;
  p.laufe(330, (i) => {
    if (!a.kern) return;
    const { lage, knopf } = a.spiegel.lage;
    if (lagen.at(-1) !== lage) lagen.push(lage);
    if (i % 12 === 0) {
      const { wache, meins } = a.spiegel;
      if (wache.phase === 'nacht' && !meins.getaucht && !meins.ziel && ['steht', 'liegt', 'sitzt'].includes(lage))
        a.kern.befehl({ art: 'wache', wer: ICH, was: 'tauchen' });
      else if (knopf && !['wartet', 'dran'].includes(lage)) a.kern.befehl({ art: 'wache', wer: ICH, was: knopf });
    }
    const [f, g] = [a.ich(), a.dort()];
    if (f && g && !g.auftrag && !f.auftrag && !g.verborgen) weitab = Math.max(weitab, p.raum.kern.zustand.nr % 40 ? 0 : Math.hypot(f.x - g.x, f.y - g.y)); // prettier-ignore
    if (a.weite?.[ICH] > 1.5) sprung++;
    return lage === 'schluss' || lage === 'geht-allein';
  });
  pruefe(`${netz}: die ganze Nacht kommt auf dem Gerät an`, ['taucht', 'kreis', 'zahl', 'finger', 'zaehlen', 'runde', 'friede'].every((l) => lagen.includes(l)), lagen); // prettier-ignore
  pruefe(`${netz}: ich stehe dort, wo der Server mich hat`, weitab < 1.5, weitab);
  pruefe(`${netz}: und springe höchstens, wo man versetzt wird`, sprung <= 6, sprung);
  pruefe(`${netz}: der andere sieht mich`, !!b.kern.zustand.figuren[a.spiegel.will.ich]);
}
// ---------- Adresse ----------
{
  const von = (href) => new URL(href);
  pruefe('auf der echten Seite gilt nur die eingetragene Adresse', serveradresse(von('https://moriahise.github.io/x/?server=ws://127.0.0.1:1')) === serveradresse(von('https://moriahise.github.io/x/'))); // prettier-ignore
  pruefe('beim Entwickeln nur der eigene Rechner', serveradresse(von('http://127.0.0.1:5199/?server=ws://127.0.0.1:8787')) === 'ws://127.0.0.1:8787' && serveradresse(von('http://localhost/?server=wss://example.org')) === SERVER); // prettier-ignore
  const code = neuerCode(),
    link = einladung(
      code,
      'wache',
      von('https://moriahise.github.io/Minhal-haMikdash/3d/?ansicht=betrachten&messen=1#x'),
    );
  pruefe('Einladung und zurück', codeAusAdresse(new URL(link).hash)?.code === code && link.includes('/3d/?ansicht=erleben#raum='), link); // prettier-ignore
  const nacht = einladung(code, 'moked', von('https://moriahise.github.io/Minhal-haMikdash/3d/'));
  pruefe('die Nacht im Beit HaMoked hat ihre eigene', codeAusAdresse(new URL(nacht).hash)?.art === 'moked' && codeAusAdresse(new URL(link).hash)?.art === 'wache', nacht); // prettier-ignore
  pruefe('Unsinn ist keine Einladung', !codeAusAdresse('#raum=<b>') && !codeAusAdresse(''));
}
console.log(`Spiegel: ${zahl} Prüfungen, ${fehler} Fehler`);
process.exit(fehler ? 1 : 0);
