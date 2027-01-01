// In der Synagoge am Berg: die 71 Bilder des Beit Din Gadol ansehen und die Aufnahmen aus dem Projekt Azara hören.
import { ABSCHNITTE, GESANG, HERKUNFT, wochenabschnitt } from '../../kuenftig/aufnahmen.js';
import { ERSTER, NAMEN, REIHE, SPALTEN, TAFELN, ZEILEN, blickZu } from '../../kuenftig/rat.js';

/** dazu(text, tu) fügt einen Knopf an; neu = Karte neu schreiben */
export function erzeugeAzara({ el, szene, neu }) {
  let bild = null; // Platz in der Reihe
  const tafel = el('div', 'kj-bildnis');
  function waehle(i) {
    const S = szene.saal;
    if (!S?.rat) return;
    bild = i == null ? null : (i + TAFELN.length) % TAFELN.length;
    S.rat.waehle(bild);
    if (bild != null) szene.wendeZu(blickZu(TAFELN[bild], [szene.geher.x, szene.geher.y, szene.geher.fest ?? 0]));
    neu();
  }
  /** Das gewählte Bild groß, mit Name und Würde */
  function bildnis(dazu) {
    if (bild == null) {
      dazu('Die Bilder ansehen', () => waehle(ERSTER));
      return [];
    }
    const nr = REIHE[bild],
      [name, wuerde] = NAMEN[nr],
      foto = el('div', 'kj-foto');
    foto.setAttribute('role', 'img');
    foto.setAttribute('aria-label', `Bild: ${name}`);
    foto.style.backgroundImage = `url(${import.meta.env.BASE_URL}bilder/beit-din.webp)`;
    foto.style.backgroundSize = `${SPALTEN * 100}% ${ZEILEN * 100}%`;
    foto.style.backgroundPosition = `${((nr % SPALTEN) / (SPALTEN - 1)) * 100}% ${(Math.floor(nr / SPALTEN) / (ZEILEN - 1)) * 100}%`; // prettier-ignore
    const text = el('div');
    text.append(el('strong', '', name), el('span', '', wuerde), el('span', 'kj-leise', `Platz ${bild + 1} von 71`));
    tafel.replaceChildren(foto, text);
    dazu('Nächstes Bild', () => waehle(bild + 1));
    dazu('Voriges Bild', () => waehle(bild - 1));
    return [tafel];
  }

  // ---------- Hören ----------
  const ton = new Audio();
  ton.preload = 'none';
  let spielt = null, // { name, von, url }
    lage = 'aus', // laedt, an, pause, fehler
    nr = null;
  const wahl = el('select', 'kj-wahl'),
    stand = el('p', 'kj-tipp kj-hoeren');
  wahl.setAttribute('aria-label', 'Abschnitt der Tora');
  ABSCHNITTE.forEach((a, i) => {
    const o = el('option', '', a.name);
    o.value = i;
    wahl.append(o);
  });
  wahl.onchange = () => {
    nr = +wahl.value;
    neu();
  };
  const zeit = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  function melde() {
    if (!spielt) return stand.replaceChildren();
    const link = el('a', '', spielt.von[0]);
    Object.assign(link, { href: spielt.von[1], target: '_blank', rel: 'noopener' });
    const wie = { laedt: 'wird geladen', an: zeit(ton.currentTime), pause: 'angehalten', fehler: 'Die Aufnahme ist gerade nicht erreichbar', aus: 'zu Ende' }[lage]; // prettier-ignore
    stand.replaceChildren(`${spielt.name}${spielt.wer ? ', gelesen von ' + spielt.wer : ''} · ${wie}. Quelle: `, link);
  }
  const setze = (neue) => {
    const anders = lage !== neue;
    lage = neue;
    melde();
    if (anders) neu();
  };
  ton.onplaying = () => setze('an');
  ton.ontimeupdate = () => lage === 'an' && melde();
  ton.onended = () => setze('aus');
  ton.onerror = () => spielt && setze('fehler');
  function spiele(was) {
    spielt = was;
    ton.src = was.url;
    lage = 'laedt';
    ton.play().catch((e) => e.name !== 'AbortError' && setze('fehler'));
    melde();
    neu();
  }
  function still() {
    if (!spielt) return;
    spielt = null;
    lage = 'aus';
    ton.pause();
    ton.removeAttribute('src');
    ton.load();
    melde();
  }
  function hoeren(dazu) {
    const woche = wochenabschnitt();
    nr ??= woche[0];
    wahl.value = nr;
    const a = ABSCHNITTE[nr],
      dran = woche.includes(nr);
    if (spielt && (lage === 'an' || lage === 'laedt')) dazu('Anhalten', () => (ton.pause(), setze('pause')));
    if (spielt && lage === 'pause') dazu('Weiter hören', () => ton.play().catch(() => setze('fehler')));
    if (a.kurz) dazu(`${a.name}: kurz`, () => spiele({ name: a.name, url: a.kurz, von: HERKUNFT.azara }));
    dazu(`${a.name}: ganz`, () => spiele({ name: a.name, wer: 'Abe Zami', url: a.ganz, von: HERKUNFT.pizmonim }));
    for (const g of GESANG) dazu(g.name, () => spiele({ name: g.name, url: g.url, von: HERKUNFT.azara }));
    melde();
    return [el('p', 'kj-tipp', dran ? `Diese Woche: ${woche.map((i) => ABSCHNITTE[i].name).join(' und ')}` : 'Ein anderer Abschnitt als diese Woche'), wahl, ...(spielt ? [stand] : [])]; // prettier-ignore
  }
  return {
    /** Was zusätzlich auf der Karte steht */
    tafel: (b, dazu) => (b.id === 'saal-rat' ? bildnis(dazu) : b.id === 'saal-klang' ? hoeren(dazu) : []),
    waehle,
    /** An einen anderen Ort gegangen */
    weg(b) {
      if (b?.id !== 'saal-klang') still();
      if (b?.id !== 'saal-rat' && bild != null) {
        bild = null;
        szene.saal?.rat?.waehle(null);
      }
    },
  };
}
