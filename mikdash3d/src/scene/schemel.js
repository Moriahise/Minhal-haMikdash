/** Dreibeiniger Schemel unter dem, der sitzt (setzen dürfen sich Wächter und Begleiter: Tamid 27a); d = Blickrichtung */
export function schemel(m, x, y, z, d) {
  const hinten = 0.12,
    mx = x - Math.sin(d) * hinten,
    my = y - Math.cos(d) * hinten;
  m.cylinder(mx, my, z + 0.8, 0.4, 0.12, '#96734a', 14, 0.4);
  for (let i = 0; i < 3; i++) {
    const w = d + Math.PI + (i * 2 * Math.PI) / 3,
      [s, c] = [Math.sin(w), Math.cos(w)];
    m.beam([mx + s * 0.36, z, my + c * 0.36], [mx + s * 0.24, z + 0.82, my + c * 0.24], 0.09, '#7b5c39');
  }
}
