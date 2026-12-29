// Prüft den Fahrplan des Pilgers ohne Bild: Sind alle Punkte da und belegt, ist jede Station zu Fuß erreichbar, führt jedes
// Häkchen zum nächsten Punkt, und liegen die Stunden richtig? Für alle acht Opfer
// und die vier der Pilger an den Wallfahrtsfesten, Mann und Frau.
// Start: node tests/fahrplan.mjs   (NUR=ola,pessach prüft nur diese)
import {
  OPFER,
  PHASEN,
  PHASEN_PESSACH,
  PUNKTE,
  PUNKTE_PESSACH,
  fahrplanFuer,
  phasenFuer,
} from '../src/daten/fahrplan.js';
import { MERKMALE_REGEL, REGELOPFER } from '../src/daten/fahrplan-regel.js';
import { nenntGottesnamen, quellenFehler } from '../src/dienste/schema.js';
import { erzeugeGelaende } from '../src/kern/gelaende.js';
import { SCHRITT, erzeugeKern } from '../src/kern/kern.js';
import { ICH, STATIONEN, erzeugeFahrplan, istFern } from '../src/kern/rollen/fahrplan.js';
import { imHof } from '../src/kern/unterkunft.js';
import { ausweichen, baueWege } from '../src/kern/wege.js';
import { haelt, zugangsstufe } from '../src/kern/zugang.js';
import { setSTATE } from '../src/simulation/kalender.js';
import { REGALIM, regeltage, ruesttag, tagChagiga14, werktagDanach } from '../src/simulation/regeltage.js';

setSTATE({ settings: { refShabbat: '2026-01-03', refMishmar: 0 } }); // der Kalender ohne Seite: die Vorgaben genügen

let gut = 0;
const maengel = [];
const pruefe = (ok, was) => (ok ? gut++ : maengel.push(was));

// Re’ija und Chagiga bringt nur ein Mann (Chagiga 1:1; Rambam, Chagiga 2:1)
const ALLE = [...OPFER, ...REGELOPFER],
  wer2 = (o) => (o.nurMann ? [false] : [false, true]);

// ---------- Inhalt ----------
pruefe(PUNKTE.length === 63, `63 Punkte, nicht ${PUNKTE.length}`);
pruefe(PUNKTE_PESSACH.length === 44, `44 Punkte zu Pessach, nicht ${PUNKTE_PESSACH.length}`);
for (const [liste, phasen] of [
  [PUNKTE, PHASEN],
  [PUNKTE_PESSACH, PHASEN_PESSACH],
  ...['mincha', 'ken', ...REGELOPFER.map((o) => o.id)].map((opfer) => [fahrplanFuer({ opfer }), phasenFuer(opfer)]),
]) {
  const ids = liste.map((p) => p.id);
  pruefe(new Set(ids).size === ids.length, 'Kennungen doppelt');
  const folge = liste.map((p) => phasen.findIndex((x) => x.id === p.phase));
  pruefe(folge.every((n, i) => n >= 0 && (!i || n >= folge[i - 1])), 'Phasen nicht der Reihe nach'); // prettier-ignore
  for (const p of liste) pruefe(STATIONEN.has(p.ort), `${p.id}: Station »${p.ort}« gibt es nicht`);
}
for (const o of ALLE) {
  pruefe(
    o.tabelle.length === (OPFER.includes(o) ? 8 : MERKMALE_REGEL.length) && !quellenFehler(o.quelle),
    `${o.id}: Tabelle oder Quelle`,
  );
  for (const frau of wer2(o))
    for (const art of o.tiere)
      for (const p of fahrplanFuer({ opfer: o.id, art, frau })) {
        const wer = `${o.id}/${art}/${frau ? 'Frau' : 'Mann'}/${p.id}`;
        pruefe(p.titel && p.text && p.he, `${wer}: Text fehlt`);
        const f = quellenFehler(p.quelle);
        pruefe(!f, `${wer}: ${f}`);
        pruefe(p.gilt || p.grund?.length > 10, `${wer}: entfällt ohne Grund`);
        pruefe(![p.text, p.he, p.he2, p.annahme].some((t) => t && nenntGottesnamen(t, true)), `${wer}: Gottesname`);
        pruefe(p.text.length < 230, `${wer}: ${p.text.length} Zeichen sind zu lang`);
      }
}
const punkt = (id, wahl) => fahrplanFuer(wahl).find((p) => p.id === id);
// Was für welches Opfer gilt (Menachot 9:6–8; 5:6; Sewachim 5)
for (const [id, wahl, soll] of [
  ['aufstuetzen', { opfer: 'ola' }, true],
  ['aufstuetzen', { opfer: 'ola', frau: true }, false],
  ['widui', { opfer: 'chatat' }, true],
  ['widui', { opfer: 'schelamim' }, false],
  ['schewach', { opfer: 'toda' }, true],
  ['brote', { opfer: 'toda' }, true],
  ['brote', { opfer: 'schelamim' }, false],
  ['tenufa', { opfer: 'schelamim' }, true],
  ['tenufa', { opfer: 'ascham' }, false],
  ['nisuch', { opfer: 'ola' }, true],
  ['nisuch', { opfer: 'chatat' }, false],
  ['achila', { opfer: 'toda' }, true],
  ['achila', { opfer: 'ola' }, false],
  // Was man bei welcher Mincha tut (Menachot 6:3–4; Rambam, Maasse HaKorbanot 13:5–8)
  ['m-lischa', { opfer: 'mincha', art: 'solet' }, false],
  ['m-petita', { opfer: 'mincha', art: 'machawat' }, true],
  ['m-belila', { opfer: 'mincha', art: 'rekikin' }, false],
  ['m-belila', { opfer: 'mincha', art: 'challot' }, true],
  ['m-jezika', { opfer: 'mincha', art: 'challot' }, false],
  ['m-jezika', { opfer: 'mincha', art: 'rekikin' }, true],
  // Die Opfer der Pilger: Re'ija ist eine Ola, Chagiga und Simcha sind Schelamim
  ['tenufa', { opfer: 'chagiga' }, true],
  ['achila', { opfer: 'simcha' }, true],
  ['aufstuetzen', { opfer: 'reija' }, true],
])
  pruefe(punkt(id, wahl).gilt === soll, `${id} bei ${JSON.stringify(wahl)} soll ${soll ? 'gelten' : 'entfallen'}`);

for (const id of ['tenufa', 'achila'])
  pruefe(punkt(id, { opfer: 'reija' })?.gilt !== true, `${id} gilt nicht für die Ola des Erscheinens`);

// ---------- Die Tage der Pilger ----------
// Pessach und Schawuot sieben Tage, Sukkot acht (Chagiga 1:6; Rambam, Chagiga 1:4–7); nie am Schabbat (1:8)
const wochentag = (iso) => new Date(`${iso}T12:00:00Z`).getUTCDay();
for (let jahr = 2026; jahr < 2040; jahr++)
  for (const { id } of REGALIM) {
    const { regel, tage } = regeltage(`${jahr}-01-15`, id);
    pruefe(regel === id && tage.length === (id === 'sukkot' ? 8 : 7), `${id} ${jahr}: ${tage.length} Tage`);
    pruefe(
      tage.filter((t) => t.zu).length === tage.filter((t) => wochentag(t.iso) === 6).length,
      `${id} ${jahr}: Sperre`,
    );
    for (const t of tage) {
      pruefe(!!t.zu === (wochentag(t.iso) === 6), `${t.iso}: Schabbat ${t.zu ? 'fälschlich ' : 'nicht '}gesperrt`);
      if (t.zu) continue;
      pruefe(ruesttag(t.iso) < 0 && ruesttag(t.iso) >= -3, `${t.iso}: Rüsttag ${ruesttag(t.iso)}`);
      for (const n of [1, 2]) pruefe(werktagDanach(t.iso, n) >= n, `${t.iso}: ${n} Tage danach`);
    }
    const vierzehn = tagChagiga14(`${jahr}-01-15`);
    pruefe(wochentag(vierzehn) !== 6, `Chagiga am Schabbat, ${vierzehn}`);
  }

// ---------- Der Weg ----------
const gelaende = erzeugeGelaende({ kammern: 'mischna' }),
  bau = baueWege(gelaende);
let netz;
while (!netz) netz = bau.next().value;
const nur = process.env.NUR?.split(',');
const kernFuer = (wahl) => {
  const regeln = erzeugeFahrplan(wahl);
  const kern = erzeugeKern({
    gelaende: regeln.gelaende(gelaende),
    wege: regeln.wege({ weg: (a, b) => netz.weg(a, b), ausweichen }),
    figuren: regeln.figuren,
    regeln: [regeln.regel],
    befehle: regeln.befehle,
  });
  return { regeln, kern, tue: (was, wert) => kern.befehl({ art: 'fahrplan', wer: ICH, was, wert }) };
};
for (const o of ALLE)
  for (const frau of wer2(o)) {
    if (nur && !nur.includes(o.id)) continue;
    const wer = `${o.id} · ${frau ? 'Frau' : 'Mann'}`,
      { regeln, kern, tue } = kernFuer({ opfer: o.id, art: o.tiere.at(-1), frau }),
      mensch = { herkunft: 'jisrael', frau, anlass: 'korban' },
      besucht = [];
    let ende = false,
      sekunden = 0;
    kern.schritt();
    for (let runde = 0; runde < 70 && !ende; runde++) {
      const f = () => kern.zustand.fahrplan;
      const p = regeln.punkte[f().nr];
      besucht.push(p.id);
      const ich = kern.zustand.figuren[ICH];
      pruefe(f().phase === 'da', `${wer}: bei ${p.id} nicht angekommen`);
      // Kein Platz liegt dort, wo dieser Mensch nicht stehen darf (Kelim 1:8–9).
      for (const [, [x, y]] of regeln.plaetze(f().nr)) {
        const [a, b] = kern.gelaende.frei(x, y);
        pruefe(Math.hypot(a - x, b - y) < 1, `${wer}: ${p.id} steht in einem Hindernis (${x}, ${y})`);
        if (!imHof(y)) pruefe(!haelt(mensch, zugangsstufe(a, b)), `${wer}: ${p.id} liegt auf einer verbotenen Stufe`);
      }
      if (ich.tut) kern.laufe(9);
      const letzter = regeln.plaetze(f().nr).length - 1;
      if (letzter) tue('platz', letzter); // wie nach einer Szene an mehreren Ecken
      tue('erledigt');
      ende = kern.schritt().some((e) => e.art === 'ende');
      if (ende) break;
      if (istFern(kern.zustand, regeln.punkte)) {
        tue('voraus');
        kern.schritt();
      }
      // Den Rest geht man; mehr als 90 Ellen sind es nie.
      let n = 0;
      while (f().phase !== 'da' && n++ < 60 / SCHRITT)
        for (const e of kern.schritt()) if (/keinWeg|haengt|abgelehnt|angehalten/.test(e.art)) pruefe(false, `${wer}: auf dem Weg zu ${regeln.punkte[f().nr].id}: ${JSON.stringify(e)}`); // prettier-ignore
      sekunden += n * SCHRITT;
    }
    const soll = regeln.punkte.filter((p) => p.gilt).map((p) => p.id);
    pruefe(ende, `${wer}: kommt nicht ans Ende`);
    pruefe(String(besucht) === String(soll), `${wer}: besucht ${besucht.length} statt ${soll.length} Punkte`);
    console.log(`${wer}: ${besucht.length} Punkte, ${Math.round(sekunden)} s zu Fuß`);
  }

// ---------- Liste und Häkchen ----------
{
  const { regeln, kern, tue } = kernFuer({ opfer: 'chatat', art: 'goat', getan: ['anlass', 'art'], nr: 2 }),
    nr = (id) => regeln.punkte.findIndex((p) => p.id === id),
    f = () => kern.zustand.fahrplan;
  kern.schritt();
  pruefe(f().nr === 2 && f().getan.anlass, 'gemerkter Stand wird nicht übernommen');
  tue('haken', nr('tahara'));
  kern.schritt();
  pruefe(f().getan.tahara && f().nr === 2, 'Ankreuzen in der Liste soll nicht weiterführen');
  tue('haken', nr('brote'));
  pruefe(kern.schritt().some((e) => e.art === 'abgelehnt'), 'Entfallener Punkt lässt sich abhaken'); // prettier-ignore
  tue('zu', nr('zerika'));
  kern.schritt();
  pruefe(f().nr === nr('zerika') && f().phase === 'geht', 'Antippen eines Punktes führt nicht hin');
  tue('voraus');
  kern.laufe(12);
  pruefe(f().phase === 'da', 'Sprung zu einem Punkt kommt nicht an');
  tue('platz', 3);
  kern.schritt();
  pruefe(f().platz === 3, 'zweiter Platz eines Punktes');
  tue('erledigt');
  kern.schritt();
  pruefe(regeln.punkte[f().nr].id === 'hafschat', 'nach der Zerika folgt die Hafschat');
  // Vor der Tevila kommt niemand durch das Tor Nikanor (Joma 3:3).
  tue('zu', nr('nashim'));
  kern.schritt();
  tue('voraus');
  kern.laufe(8);
  Object.assign(kern.zustand.figuren[ICH], { x: 196, y: 67.5, auftrag: null });
  kern.zustand.fahrplan.phase = 'da';
  kern.befehl({ wer: ICH, art: 'geheZu', ziel: [181.5, 67.5] });
  const halt = kern.laufe(9).find((e) => e.art === 'angehalten');
  pruefe(halt?.regel === 'ungetaucht', 'Ungetaucht in den Hof Jisraels');
}
pruefe(phasenFuer('pessach').length === 4 && phasenFuer('ola').length === 7, 'Phasen');

for (const m of [...new Set(maengel)].slice(0, 40)) console.log('✗', m);
console.log(`${gut} Prüfungen gut, ${maengel.length} Mängel`);
process.exit(maengel.length ? 1 : 0);
