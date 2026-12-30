// Namen für die Mitspieler im Beit HaMoked. Niemand gibt einen eigenen Namen ein; jeder bekommt den eines der
// vierundzwanzig Häupter, nach denen die Mischmarot der Kohanim heißen (I Chronik 24:7–18).
export const NAMEN = [
  ...['Jehojariw', 'Jedaja', 'Charim', 'Seorim', 'Malkija', 'Mijamin', 'Hakoz', 'Awija'],
  ...['Jeschua', 'Schechanja', 'Eljaschiw', 'Jakim', 'Chuppa', 'Jeschewaw', 'Bilga', 'Immer'],
  ...['Chesir', 'Happizez', 'Petachja', 'Jecheskel', 'Jachin', 'Gamul', 'Delaja', 'Maasjahu'],
];
export const NAMEN_QUELLE = 'I Chronik 24:7–18';
export const name = (n) => NAMEN[n % NAMEN.length] + (n < NAMEN.length ? '' : ` ${Math.floor(n / NAMEN.length) + 1}`);
