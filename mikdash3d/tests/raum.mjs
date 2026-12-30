// Der Raum der gemeinsamen Nachtwache ohne Netz (npm run test:raum): eintreten, wachen, einschlafen, wecken, Verbindung
// verlieren, wiederkommen, Missbrauch. Die Zeit läuft hier so schnell, wie gerechnet wird.
import { NAMEN } from '../src/daten/wachnamen.js';
import { AUFSEHER, GESELL, PARBAR, POSTEN, WORTE, lageImRaum, waechterId } from '../src/kern/rollen/wachraum.js';
import { FASSUNG, istCode, neuerCode } from '../src/netz/protokoll.js';
import { GRENZEN, erzeugeRaum } from '../src/netz/raum.js';
import { nenntGottesnamen } from '../src/dienste/schema.js';

let zahl = 0,
  fehler = 0;
const pruefe = (name, ja, mehr = '') => {
  zahl++;
  if (ja) return;
  fehler++;
  console.log('FEHLT', name, typeof mehr === 'string' ? mehr : JSON.stringify(mehr).slice(0, 400));
};
const ISO = '2026-06-10';
/** Ein Raum mit eigener Uhr und Teilnehmern, die alles mitlesen */
function probe(o = {}) {
  let jetzt = 0;
  const raum = erzeugeRaum({ code: neuerCode(), iso: ISO, jetzt, startwert: 5, ...o });
  const leute = [];
  const p = {
    raum,
    leute,
    get jetzt() {
      return jetzt;
    },
    dazu(platz = 'waechter', posten = null, schluessel = null) {
      const t = { post: [], zu: null, z: null, puls: true };
      t.weg = raum.verbinde({ sende: (x) => lies(t, x), schliesse: (code) => (t.zu = code) }, jetzt);
      t.sage = (...b) => t.weg?.nimm(JSON.stringify(b), jetzt);
      t.sage('da', FASSUNG, schluessel, platz, posten);
      leute.push(t);
      return t;
    },
    laufe(sekunden, je = () => {}) {
      for (let i = 0; i < sekunden * 20; i++) {
        jetzt += 50;
        if (i % 200 === 0) for (const t of leute) if (t.puls && !t.zu) t.weg?.nimm('p', jetzt);
        raum.takt(jetzt);
        if (je(i) === true) return true;
      }
      return false;
    },
  };
  return p;
}
/** Baut aus den Nachrichten denselben Zustand auf, den ein Gerät hätte */
function lies(t, text) {
  if (text === 'q') return (t.puls_ = true);
  const b = JSON.parse(text);
  t.post.push(b);
  if (b[0] === 'will') {
    const w = b[1];
    t.z = { nr: w.nr, ich: w.ich, figuren: {}, wache: w.wache && { ...w.wache, je: {} }, leute: w.leute, tore: w.tore };
    t.namen = new Map();
    for (const [i, id, fest, x, y, z, d] of w.figuren) {
      t.namen.set(i, id);
      t.z.figuren[id] = { id, ...fest, x: x / 100, y: y / 100, z: z / 100, d: d / 100 };
    }
    t.schluessel = w.schluessel;
    if (w.meins) t.z.wache.je[w.ich] = w.meins;
    return;
  }
  const z = t.z;
  if (!z) return b[0] === 'nein' ? undefined : (t.zufrueh = b);
  if (b[0] === 'b') {
    z.nr = b[1];
    for (let i = 0; i < b[2].length; i += 5) {
      const f = z.figuren[t.namen.get(b[2][i])];
      if (!f) t.unbekannt = b[2][i];
      else [f.x, f.y, f.z, f.d] = b[2].slice(i + 1, i + 5).map((v) => v / 100);
    }
    for (let i = 0; i < b[3].length; i += 3) if (t.namen.get(b[3][i]) === z.ich) t.quittiert = b[3][i + 1];
  } else if (b[0] === 'f') {
    const [, i, id, fest] = b;
    t.namen.set(i, id);
    if (!fest) delete z.figuren[id];
    else {
      const { x = 0, y = 0, z: h = 0, d = 0 } = z.figuren[id] ?? {};
      z.figuren[id] = { id, ...fest, x, y, z: h, d };
    }
  } else if (b[0] === 'n') z.wache = { ...b[1], je: z.wache?.je ?? {} };
  else if (b[0] === 'm') b[1] ? (z.wache.je[z.ich] = b[1]) : delete z.wache.je[z.ich];
  else if (b[0] === 'l') z.leute = b[1];
  else if (b[0] === 't') z.tore = b[1];
}
const ereignisse = (t, art) => t.post.filter((b) => b[0] === 'e').flatMap((b) => b[1]).filter((e) => e.art === art); // prettier-ignore
const lage = (t) => lageImRaum(t.z, t.z.ich);
/** Wer so spielt, drückt den Knopf, der gerade dasteht, und ist immer wach */
const wach = (t) => {
  const { knopf } = lage(t);
  if (knopf && knopf !== 'setzen') t.sage('w', knopf);
};
const gleich = (p, t) =>
  Object.values(p.raum.kern.zustand.figuren).filter((f) => {
    const g = t.z.figuren[f.id];
    return !g || Math.hypot(f.x - g.x, f.y - g.y) > 0.5 || f.rolle !== g.rolle || f.tut?.was !== g.tut?.was;
  });

/** NUR=Gehen,Einschlafen prüft nur diese Abschnitte */
const NUR = process.env.NUR?.split(',');
function abschnitt(name, tu) {
  if (NUR && !NUR.some((n) => name.startsWith(n))) return;
  const ab = performance.now();
  tu();
  if (process.env.ZEIT) console.log(name, Math.round(performance.now() - ab), 'ms');
}

abschnitt('Eintreten', () => {
  const p = probe(),
    a = p.dazu('waechter'),
    b = p.dazu('waechter', 10),
    c = p.dazu('aufseher'),
    d = p.dazu('begleiter', 10);
  p.laufe(1);
  pruefe(
    'jeder ist willkommen',
    [a, b, c, d].every((t) => t.z),
    p.leute.map((t) => t.post[0]?.[0]),
  );
  pruefe('mit Wunsch dort', b.z.ich === 'w10' && c.z.ich === AUFSEHER && d.z.ich === GESELL);
  pruefe(
    'nichts kommt vor dem Willkommen',
    p.leute.every((t) => !t.zufrueh),
    p.leute.map((t) => t.zufrueh),
  );
  pruefe('jeder hat einen Namen, keiner denselben', new Set(a.z.leute.map((l) => l[1])).size === 4 && a.z.leute.every((l) => NAMEN.includes(l[1])), a.z.leute); // prettier-ignore
  pruefe(
    'alle sehen dieselben Leute',
    p.leute.every((t) => JSON.stringify(t.z.leute) === JSON.stringify(a.z.leute)),
  );
  const e = p.dazu('aufseher'),
    f = p.dazu('waechter', 10);
  p.laufe(1);
  pruefe('zwei Aufseher gibt es nicht', e.post[0][0] === 'nein' && e.z.ich !== AUFSEHER, e.post[0]);
  pruefe('ein besetzter Posten bleibt besetzt', f.post[0][0] === 'nein' && f.z.ich !== 'w10', f.z.ich); // prettier-ignore
  p.laufe(20);
  for (const t of p.leute) pruefe('das Bild beim Gerät gleicht dem Raum', !gleich(p, t).length, gleich(p, t));
  pruefe('alle Schlüssel sind verschieden', new Set(p.leute.map((t) => t.schluessel)).size === p.leute.length);
  pruefe('niemand sieht fremde Schlüssel', p.leute.every((t) => p.leute.every((u) => u === t || !JSON.stringify(t.post).includes(u.schluessel)))); // prettier-ignore
});
const PLATZ = (t) => t.z.leute.find((l) => l[0] === t.z.ich)[2];
abschnitt('Plätze nach den Quellen', () => {
  const p = probe(),
    wo = (t) => p.raum.kern.zustand.figuren[t.z.ich],
    weit = (s, t) => Math.hypot(wo(s).x - wo(t).x, wo(s).y - wo(t).y),
    // Nichts zwischen den Augen, und beide auf demselben Boden
    sieht = (s, t) => {
      const [a, b] = [wo(s), wo(t)];
      for (let u = 0.2; u < 0.85; u += 0.05)
        if (p.raum.kern.gelaende.stoesst(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u, a.z + (b.z - a.z) * u + 3, { r: 0.05, h: 0.1 })) return false; // prettier-ignore
      return Math.abs(a.z - b.z) < 2;
    };
  pruefe('der Parbar ist der Posten hinter dem Haus des Kapporet (Sewachim 55b, Raschi)', POSTEN[PARBAR]?.id === 'hinter-kapporet'); // prettier-ignore
  const a = p.dazu();
  p.laufe(4);
  pruefe('wer eröffnet, wacht am Parbar', a.z.ich === waechterId(PARBAR), a.z.ich);
  pruefe('bei ihm sitzt einer zur Gesellschaft, solange das kein Mensch tut (Tamid 27a)', a.z.figuren[GESELL].tut?.was === 'sitzen' && !a.z.figuren[GESELL].mensch, a.z.figuren[GESELL]); // prettier-ignore
  const b = p.dazu();
  p.laufe(1);
  pruefe('wer eingeladen ist, übernimmt diesen Platz', b.z.ich === GESELL && PLATZ(b) === 'begleiter', b.z.ich);
  pruefe('sie sehen einander', weit(a, b) < 5 && sieht(a, b), weit(a, b));
  pruefe('und er schaut ihn an', Math.abs(Math.sin(wo(b).d - Math.atan2(wo(a).x - wo(b).x, wo(a).y - wo(b).y))) < 0.1);
  const c = p.dazu(),
    d = p.dazu();
  p.laufe(1);
  const abstand = POSTEN.flatMap((q, i) => POSTEN.slice(i + 1).map((r) => Math.hypot(q.x - r.x, q.y - r.y)));
  pruefe('der Dritte und der Vierte haben eigene Posten', [c, d].every((t) => PLATZ(t) === 'waechter') && c.z.ich !== d.z.ich); // prettier-ignore
  pruefe('dort ist jeder allein (Rosch zu Tamid 27a)', weit(a, c) > 10 && weit(c, d) >= Math.min(...abstand), [weit(a, c), weit(c, d)]); // prettier-ignore
  c.sage('r', 'begleiter');
  c.sage('r', 'begleiter', d.z.ich);
  p.laufe(0.3);
  pruefe('ein Dritter setzt sich nicht dazu, auch nicht an einem anderen Posten', PLATZ(c) === 'waechter' && c.post.filter((n) => n[0] === 'nein').length === 2, c.z.ich); // prettier-ignore
  b.weg.fort();
  p.laufe(6);
  pruefe('ist er fort, sitzt dort wieder das Programm', a.z.figuren[GESELL].tut?.was === 'sitzen');
  const e = p.dazu();
  p.laufe(1);
  pruefe('sein Platz wartet auf ihn', PLATZ(e) === 'waechter', e.z.ich);
  const f = p.dazu('waechter', null, b.schluessel);
  p.laufe(1);
  pruefe('und er kommt dorthin zurück', f.z.ich === GESELL, f.z.ich);
  // Wer als Gesellschaft eröffnet: Der Nächste wacht bei ihm.
  const q = probe(),
    g = q.dazu('begleiter');
  q.laufe(1);
  const h = q.dazu();
  q.laufe(1);
  pruefe('andersherum geht es auch', g.z.ich === GESELL && h.z.ich === waechterId(PARBAR), [g.z.ich, h.z.ich]);
});
abschnitt('Zu dritt auf der Runde', () => {
  const p = probe(),
    c = p.dazu('aufseher');
  p.laufe(1);
  const a = p.dazu(),
    b = p.dazu(),
    d = p.dazu();
  p.laufe(1);
  const z = p.raum.kern.zustand,
    weit = (s, t) => Math.hypot(z.figuren[s].x - z.figuren[t].x, z.figuren[s].y - z.figuren[t].y);
  pruefe('mit einem Menschen als Isch Har HaBajit tragen die nächsten zwei die Fackeln', a.z.ich === 'f1' && b.z.ich === 'f2' && PLATZ(a) === 'fackel', [a.z.ich, b.z.ich]); // prettier-ignore
  pruefe('mehr als zwei nicht', PLATZ(d) === 'waechter', d.z.ich);
  d.sage('r', 'fackel');
  p.laufe(0.3);
  pruefe('und das sagt der Raum auch', PLATZ(d) === 'waechter' && d.post.some((n) => n[0] === 'nein' && /Fackeln/.test(n[1]))); // prettier-ignore
  let fern = 0;
  p.laufe(60 * 6, (i) => {
    if (i % 9 === 0) (lage(c).knopf === 'zur-naechsten' ? c.sage('w', 'folgen') : wach(c), wach(d));
    if (i > 200) fern = Math.max(fern, weit('f1', AUFSEHER), weit('f2', AUFSEHER));
  });
  pruefe('sie gehen von selbst mit und laufen nicht davon', fern < 16 && ereignisse(a, 'vorbei').length >= 3, [fern, ereignisse(a, 'vorbei').length]); // prettier-ignore
  a.sage('g', 1, 0, -2.8, 0);
  p.laufe(3);
  pruefe('wer selbst geht, geht selbst', lage(a).lage === 'geht-selbst' && a.z.wache.je.f1.folgt === 0, lage(a));
  a.sage('g', 2, 0, -2.8, 0);
  p.laufe(5);
  a.sage('g', 3, 0, -2.8, 0);
  p.laufe(5);
  a.sage('h', 4);
  p.laufe(0.5);
  a.sage('w', 'mitgehen');
  p.laufe(3);
  pruefe('und schließt mit einem Knopf wieder auf', weit('f1', AUFSEHER) < 16 && a.z.wache.je.f1.folgt === 1, weit('f1', AUFSEHER)); // prettier-ignore
  const { naechster, folgt } = z.wache,
    { x, y } = z.figuren[AUFSEHER];
  a.sage('w', 'zur-naechsten');
  a.sage('w', 'folgen');
  p.laufe(0.3);
  pruefe('die Runde führt der Isch Har HaBajit, nicht der Fackelträger', z.wache.naechster === naechster && z.wache.folgt === folgt && Math.hypot(z.figuren[AUFSEHER].x - x, z.figuren[AUFSEHER].y - y) < 2); // prettier-ignore
  // Führt ihn das Programm, kommt man mit ihm von Wache zu Wache.
  c.weg.fort();
  p.laufe(1);
  const vorher = ereignisse(a, 'vorbei').length;
  p.laufe(60 * 5, (i) => void (i % 9 || wach(a)));
  pruefe('auch hinter dem Programm her geht es von Wache zu Wache', ereignisse(a, 'vorbei').length - vorher >= 4 && weit('f1', AUFSEHER) < 16, [ereignisse(a, 'vorbei').length - vorher, weit('f1', AUFSEHER)]); // prettier-ignore
  pruefe('niemand hängt fest', !p.leute.some((t) => ereignisse(t, 'keinWeg').length));
});
abschnitt('Gehen', () => {
  const p = probe(),
    a = p.dazu(),
    b = p.dazu('begleiter');
  p.laufe(1);
  const f = () => p.raum.kern.zustand.figuren[a.z.ich],
    x = f().x;
  a.sage('g', 1, 2.8, 0, Math.PI / 2);
  p.laufe(2);
  pruefe('wer geht, kommt voran', f().x - x > 4, [x, f().x]);
  pruefe('der andere sieht es', Math.abs(b.z.figuren[a.z.ich].x - f().x) < 0.5);
  pruefe('der Befehl ist quittiert', a.quittiert === 1, String(a.quittiert));
  a.sage('h', 2);
  p.laufe(1);
  const steht = f().x;
  p.laufe(1);
  pruefe('und bleibt stehen', Math.abs(f().x - steht) < 0.01 && a.quittiert === 2);
  a.sage('g', 3, 999, 0, 0);
  p.laufe(1);
  pruefe('niemand rennt schneller als erlaubt', Math.hypot(f().vx, f().vy) < 5.9, [f().vx, f().vy]);
  p.laufe(GRENZEN.gehtWeiter + 2);
  pruefe('ohne neuen Befehl bleibt man stehen', Math.hypot(f().vx, f().vy) < 0.01, [f().vx, f().vy]);
  a.sage('z', 4, POSTEN[3].x, POSTEN[3].y);
  p.laufe(12);
  pruefe('ein angetippter Ort wird erreicht', Math.hypot(f().x - POSTEN[3].x, f().y - POSTEN[3].y) < 1.5 || f().auftrag, [f().x, f().y]); // prettier-ignore
});
abschnitt('Niemand tut etwas', () => {
  const p = probe({ grenzen: { ruht: 60 } }),
    a = p.dazu('waechter', 3),
    b = p.dazu('waechter', 4);
  p.laufe(50);
  a.sage('w', 'setzen');
  p.laufe(50);
  pruefe('solange einer etwas tut, bleibt der Raum offen', !a.zu && !b.zu, [a.zu, b.zu]);
  p.laufe(20);
  pruefe('dann schließt er, mit Grund', a.zu === 4008 && b.zu === 4008 && p.raum.zahl === 0, [a.zu, b.zu]);
  pruefe('und wartet auf niemanden mehr', !p.raum.kehrtWer);
  const c = p.dazu('waechter', 5);
  p.laufe(2);
  c.weg.fort();
  pruefe('reißt eine Verbindung ab, wartet er', p.raum.kehrtWer && p.raum.zahl === 0);
  p.laufe(GRENZEN.wiederkehr + 2);
  pruefe('zwei Minuten', !p.raum.kehrtWer);
});
abschnitt('Eine Nacht mit dreien, die wach bleiben', () => {
  const p = probe(),
    leute = [p.dazu('waechter', 3), p.dazu('waechter', 4), p.dazu('waechter', 16)];
  p.laufe(1);
  p.laufe(60 * 25, (i) => void (i % 9 || leute.forEach(wach)));
  for (const t of leute) {
    const nr = +t.z.ich.slice(1),
      besuche = ereignisse(t, 'vorbei').filter((e) => e.nr === nr);
    pruefe(`Posten ${nr}: in 25 Minuten mehrmals besucht`, besuche.length >= 3, besuche);
    pruefe(
      `Posten ${nr}: immer wach und gegrüßt`,
      besuche.every((e) => e.wie === 'gegruesst'),
      besuche,
    );
    pruefe(`Posten ${nr}: nie eingeschlafen`, !ereignisse(t, 'schlaeft-ein').some((e) => e.wer === t.z.ich));
    pruefe(`Posten ${nr}: wird gewarnt, ehe er kommt`, ereignisse(t, 'kommt').filter((e) => e.wer === t.z.ich).length >= besuche.length); // prettier-ignore
  }
  pruefe('niemand hängt fest', !p.leute.some((t) => ereignisse(t, 'keinWeg').length));
});
abschnitt('Ganze Runde ohne Menschen auf Wache', () => {
  const p = probe(),
    a = p.dazu('begleiter', 0);
  p.laufe(60 * 40, () => ereignisse(a, 'runde').length > 0);
  const alle = ereignisse(a, 'vorbei'),
    geweckt = ereignisse(a, 'geweckt').length;
  pruefe('alle einundzwanzig werden der Reihe nach besucht', alle.slice(0, 21).map((e) => e.nr).join() === POSTEN.map((_, i) => i).join(), alle.map((e) => e.nr)); // prettier-ignore
  pruefe('mancher schlief, die meisten waren wach', geweckt > 0 && geweckt < 11, String(geweckt));
  pruefe(
    'jeder Besuch endet mit Gruß oder Wecken',
    alle.every((e) => ['gegruesst', 'geweckt'].includes(e.wie)),
    alle,
  );
});
abschnitt('Einschlafen', () => {
  const p = probe(),
    a = p.dazu('waechter', 3);
  p.laufe(1);
  const schlief = p.laufe(600, () => ereignisse(a, 'schlaeft-ein').length > 0);
  pruefe('wer nichts tut, schläft ein', schlief && lage(a).lage === 'schlaeft', lage(a));
  a.sage('w', 'aufwachen');
  p.laufe(0.5);
  pruefe('nicht sofort wieder wach', lage(a).lage === 'schlaeft' && lage(a).knopf === null, lage(a));
  const geweckt = p.laufe(600, () => ereignisse(a, 'geweckt').some((e) => e.wer === 'w3'));
  pruefe('der Isch Har HaBajit findet und weckt ihn', geweckt && ereignisse(a, 'geweckt').at(-1).sanft === false);
  p.laufe(20);
  pruefe('man hört die Frage und die Antwort (Middot 1:2)', ['frage', 'auskunft'].every((s) => ereignisse(a, 'sagt').some((e) => e.satz === s))); // prettier-ignore
  p.laufe(600, () => lage(a).knopf === 'aufwachen');
  a.sage('w', 'aufwachen');
  p.laufe(6);
  pruefe('von selbst auffahren geht später', lage(a).lage !== 'schlaeft', lage(a));
});
abschnitt('Ein Mensch als Isch Har HaBajit', () => {
  const p = probe(),
    c = p.dazu('aufseher'),
    a = p.dazu('waechter', 2),
    b = p.dazu('waechter', 5);
  p.laufe(1);
  p.raum.kern.zustand.figuren.w5.tut = null;
  let stab = 0;
  p.laufe(60 * 20, (i) => {
    if (i % 9) return;
    wach(a); // b schläft ein
    wach(c);
    const { wache, figuren } = p.raum.kern.zustand;
    if (wache.phase === 'weckt' && wache.naechster === 5 && figuren[AUFSEHER].tut?.was === 'stab') stab++;
    return ereignisse(b, 'geweckt').some((e) => e.wer === 'w5');
  });
  const wach5 = ereignisse(b, 'geweckt').find((e) => e.wer === 'w5');
  pruefe('ein Mensch führt die Runde', ereignisse(c, 'vorbei').length >= 4, ereignisse(c, 'vorbei'));
  pruefe(
    'wer wach ist, grüßt ihn',
    ereignisse(c, 'vorbei').some((e) => e.nr === 2 && e.wie === 'gegruesst'),
  );
  pruefe('den Schlafenden weckt er bloß; niemand straft einen anderen Spieler', wach5?.sanft === true && !stab, { wach5, stab }); // prettier-ignore
  a.sage('w', 'wecken');
  a.sage('w', 'zur-naechsten');
  const vorher = p.raum.kern.zustand.wache.naechster;
  p.laufe(0.5);
  pruefe('ein Wächter führt die Runde nicht', p.raum.kern.zustand.wache.naechster === vorher);
  c.weg.fort();
  p.laufe(1);
  pruefe('geht er, führt das Programm weiter', p.raum.kern.zustand.figuren[AUFSEHER].steuert === 'programm');
  const n = ereignisse(a, 'vorbei').length;
  p.laufe(200);
  pruefe('und die Runde stockt nicht', ereignisse(a, 'vorbei').length > n);
});
abschnitt('Verbindung weg und wieder da', () => {
  const p = probe(),
    a = p.dazu('waechter', 7),
    b = p.dazu('waechter', 3);
  p.laufe(1);
  const name = a.z.leute.find((l) => l[0] === 'w7')[1];
  a.sage('g', 1, 0, 2.8, 0);
  p.laufe(4);
  a.weg.fort();
  p.laufe(20);
  const f = p.raum.kern.zustand.figuren.w7;
  pruefe('das Programm übernimmt und geht zum Posten zurück', f.steuert === 'programm' && Math.hypot(f.x - POSTEN[7].x, f.y - POSTEN[7].y) < 1.5, [f.x, f.y]); // prettier-ignore
  const c = p.dazu('waechter', 7);
  p.laufe(1);
  pruefe('der Platz bleibt eine Weile frei', c.z.ich !== 'w7' && c.post[0][0] === 'nein');
  const d = p.dazu('waechter', null, a.schluessel);
  p.laufe(1);
  pruefe('wer wiederkommt, steht wieder dort und heißt wie vorher', d.z.ich === 'w7' && d.z.leute.find((l) => l[0] === 'w7')[1] === name, d.z.leute); // prettier-ignore
  const e = p.dazu('waechter', null, a.schluessel);
  p.laufe(1);
  pruefe('ein zweites Fenster übernimmt', d.zu === 4004 && e.z.ich === 'w7' && p.raum.zahl === 3, [d.zu, e.z.ich, p.raum.zahl]); // prettier-ignore
  b.puls = false;
  p.laufe(GRENZEN.stille + 12);
  pruefe('wer verstummt, wird getrennt', b.zu === 4003 && p.raum.zahl === 2);
  p.laufe(GRENZEN.wiederkehr + 5);
  const g = p.dazu('waechter', 3);
  p.laufe(1);
  pruefe('nach zwei Minuten ist der Platz wieder frei', g.z.ich === 'w3');
});
abschnitt('Platz wechseln, Worte', () => {
  const p = probe(),
    a = p.dazu('waechter', 3),
    b = p.dazu('begleiter', 3);
  p.laufe(1);
  const fig = b.z.ich;
  b.sage('r', 'aufseher');
  p.laufe(1);
  pruefe('Platz wechseln', b.z.ich === AUFSEHER && fig === GESELL && !a.z.figuren[fig].mensch);
  b.sage('r', 'waechter', 3);
  p.laufe(1);
  pruefe('auf einen besetzten nicht', b.z.ich === AUFSEHER && b.post.at(-1) && b.post.some((x) => x[0] === 'nein'));
  a.sage('s', 'schalom');
  p.laufe(1);
  pruefe(
    'ein Satz kommt an',
    ereignisse(b, 'sagt').some((e) => e.wer === 'w3' && e.satz === 'schalom'),
  );
  const n = ereignisse(b, 'sagt').length;
  a.sage('s', 'irgendetwas anderes');
  a.sage('s', '__proto__');
  p.laufe(2);
  pruefe('freie Worte nicht', ereignisse(b, 'sagt').length === n);
  for (let i = 0; i < 9; i++) a.sage('s', 'wach');
  p.laufe(1);
  pruefe('und nicht ohne Pause', ereignisse(b, 'sagt').length === n + 1, ereignisse(b, 'sagt'));
  pruefe('kein Satz nennt den Namen', !Object.values(WORTE).some((w) => nenntGottesnamen(w.he, true) || nenntGottesnamen(w.de, true))); // prettier-ignore
});
abschnitt('Missbrauch', () => {
  const p = probe({ grenzen: { leute: 5 } }),
    a = p.dazu('waechter', 3);
  p.laufe(1);
  const vorher = JSON.stringify(Object.keys(p.raum.kern.zustand.figuren));
  for (const s of [
    '',
    '{',
    'null',
    '7',
    '"da"',
    '[]',
    '[null]',
    '["g"]',
    '["g",1,null,2,3]',
    '["z",1,1e999,3]',
    '["w",{"a":1}]',
    '["r","koenig",3]',
    '["r","waechter",-4]',
    '["x"]',
    '["g",1,1,1,"a"]',
    '["' + 'x'.repeat(400) + '"]',
  ]) {
    // prettier-ignore
    a.weg.nimm(s, p.jetzt);
    p.laufe(0.1);
  }
  pruefe('Unsinn ändert nichts', JSON.stringify(Object.keys(p.raum.kern.zustand.figuren)) === vorher && a.z);
  for (let i = 0; i < 30; i++) a.weg.nimm('{', p.jetzt);
  pruefe('und wer nicht aufhört, fliegt', a.zu === 4005, String(a.zu));
  const b = p.dazu('waechter', 3);
  p.laufe(1);
  for (let i = 0; i < 500; i++) b.sage('g', i, 1, 1, 1);
  pruefe('eine Flut wird abgestellt', b.zu === 4002, String(b.zu));
  let c_ = 0;
  const c = p.raum.verbinde({ sende() {}, schliesse: (k) => (c_ = k) }, p.jetzt);
  c.nimm(JSON.stringify(['w', 'setzen']), p.jetzt);
  pruefe('erst eintreten, dann reden', c_ === 4005, String(c_));
  const q = probe({ grenzen: { leute: 2 } });
  q.dazu();
  q.dazu();
  let voll = 0;
  pruefe('voll ist voll', q.raum.verbinde({ sende() {}, schliesse: (k) => (voll = k) }, 0) === null && voll === 4001);
  const alt = q.raum && probe();
  let zu = 0;
  alt.raum.verbinde({ sende() {}, schliesse: (k) => (zu = k) }, 0).nimm(JSON.stringify(['da', 0, null, 'waechter', null]), 0); // prettier-ignore
  pruefe('eine alte Fassung wird abgewiesen', zu === 4000);
  const codes = Array.from({ length: 2000 }, neuerCode);
  pruefe('Einladungen: gültig und verschieden', codes.every(istCode) && new Set(codes).size === 2000 && !istCode('ABC') && !istCode(null)); // prettier-ignore
});
abschnitt('Schabbat, Morgen, lange Pause', () => {
  const p = probe({ iso: '2026-06-13', stunde: 4.2 }),
    a = p.dazu();
  p.laufe(1);
  pruefe('am Schabbat trägt niemand eine Fackel', !a.z.figuren.f1.prop && !a.z.figuren.f2.prop);
  p.laufe(1500, (i) => ereignisse(a, 'morgen').length > 0);
  p.laufe(2);
  pruefe('es wird Morgen, und eine neue Nacht beginnt', ereignisse(a, 'morgen').length === 1 && p.raum.iso === '2026-06-14' && p.raum.uhr < 0.6, [p.raum.iso, p.raum.uhr]); // prettier-ignore
  pruefe('nach Schabbat wieder mit Fackeln', a.z.figuren.f1.prop === 'fackel');
  const nr = p.raum.kern.zustand.nr;
  p.raum.takt(p.jetzt + 3600e3);
  pruefe('eine Stunde Stillstand wird nicht nachgerechnet', p.raum.kern.zustand.nr - nr < 3);
});
abschnitt('Fünfundzwanzig', () => {
  const p = probe();
  for (let i = 0; i < 25; i++) p.dazu();
  p.laufe(3);
  const plaetze = p.leute.map((t) => t.z.ich);
  pruefe('jeder hat einen eigenen Platz', new Set(plaetze).size === 25 && plaetze.filter((i) => /^w/.test(i)).length === 21, plaetze.join()); // prettier-ignore
  pruefe('und mehr gibt es nicht', p.dazu().zu === 4001 && Object.keys(p.raum.kern.zustand.figuren).length === 25);
  const G = p.raum.kern.gelaende,
    f = Object.values(p.raum.kern.zustand.figuren);
  pruefe('keiner steht in einer Mauer', f.every((q) => !G.stoesst(q.x, q.y, q.z)), f.filter((q) => G.stoesst(q.x, q.y, q.z)).map((q) => q.id)); // prettier-ignore
  const [a] = p.leute.splice(3, 1);
  a.weg.fort();
  p.laufe(1);
  const b = p.dazu();
  pruefe('wartet der letzte Platz auf jemanden, ist der Raum voll', b.zu === 4001 && !b.z && p.raum.zahl === 24, b.zu);
  const c = p.dazu('waechter', null, a.schluessel);
  p.laufe(1);
  pruefe('und wer zurückkommt, hat ihn noch', c.z?.ich === a.z.ich, c.zu);
});
console.log(`Raum: ${zahl} Prüfungen, ${fehler} Fehler`);
process.exit(fehler ? 1 : 0);
