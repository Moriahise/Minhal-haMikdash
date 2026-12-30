// Namen für die Mitspieler der Nachtwache. Niemand gibt einen eigenen Namen ein; jeder bekommt den eines Torhüters aus den
// Reihen der Levi’im, wie das Buch der Chronik sie aufzählt (I Chronik 9:17; 26:1–11).
export const NAMEN = [
  ...['Schallum', 'Akuw', 'Talmon', 'Achiman'],
  ...['Secharja', 'Jediael', 'Sewadja', 'Jatniel', 'Elam', 'Jehochanan', 'Eljehoejnai'],
  ...['Schmaja', 'Jehosawad', 'Joach', 'Sachar', 'Netanel', 'Ammiel', 'Jissachar', 'Peulletai'],
  ...['Otni', 'Refael', 'Owed', 'Elsawad', 'Elihu', 'Semachja', 'Schimri', 'Chilkija', 'Tewalja'],
];
export const NAMEN_QUELLE = 'I Chronik 9:17; 26:1–11';
/** Der n-te Name; sind alle vergeben, zählt man weiter: »Schallum 2« */
export const name = (n) => NAMEN[n % NAMEN.length] + (n < NAMEN.length ? '' : ` ${Math.floor(n / NAMEN.length) + 1}`);
