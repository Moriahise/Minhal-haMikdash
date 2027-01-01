# Plan: Vom Lernmodell zum begehbaren Mikdash

Stand: 26. Dezember 2026. Die Arbeitspakete für die Agenten stehen in [`AUFTRAEGE.md`](AUFTRAEGE.md).

## Ziel

1. Eine einfache Oberfläche, zwischen mehreren Ansichten umschaltbar.
2. Eine Zeit, die so schnell läuft wie in Wirklichkeit.
3. Rollen aus der Ich-Perspektive: Pilger, Levi, Kohen und weitere.
4. Realistischer: Licht, Menschen, Tiere, Geräusche, Abläufe, Wachen, Opfer, Folgen von Fehlern.
5. Flüssig auf dem Telefon und auf dem PC.
6. Später: mehrere Menschen online in verschiedenen Rollen.
7. Offen für Erweiterungen, ohne jedes Mal umzubauen.

Vorrang vor allem hat die Treue zu Mischna, Talmud und Halacha. Wo die Quellen schweigen, steht „Annahme“ dabei.

## Was wir aus dem Manhattan-Projekt übernehmen

| Dort                                                   | Hier                                                    |
| ------------------------------------------------------ | ------------------------------------------------------- |
| Sehr kleine Aufgaben, z. B. ein Agent nur für Bäume    | Ein Agent je Dienst, Raum oder Gerät                    |
| Virtueller Testfahrer sucht Stellen zum Steckenbleiben | „Testpilger“ geht jeden Weg und spielt jede Rolle durch |
| Eigene Agenten nur für „mach es schneller“             | Eigene Leistungsrunde am Ende jeder Etappe              |
| Echte Daten für Straßen und Bäume                      | Maße aus Middot, Abläufe aus Tamid, Joma, Sewachim      |
| Fertige Texturen, Bewegungen, Töne anderer             | Ebenso, nur mit freier Lizenz und Nachweis              |

Zwei Dinge machen wir anders. Dort waren die Fußgänger die Schwachstelle; hier sind die Menschen die Hauptsache.
Und jede Szene braucht zusätzlich eine Quellenprüfung. Über Dauer, Kosten und Nacharbeit sagt der Bericht nichts;
hundert Agenten sind deshalb kein Ziel. Wir beginnen mit zwei bis vier gleichzeitig.

## Wo wir stehen (gemessen)

|                    | Heute                                                                 | Folge                                   |
| ------------------ | --------------------------------------------------------------------- | --------------------------------------- |
| Bedienung          | rund 155 Bedienelemente auf der Startseite                            | unübersichtlich                         |
| Platz              | 3D beginnt am PC (1300 breit) bei 646, am Telefon bei 729 Bildpunkten | am Telefon anfangs gar kein 3D zu sehen |
| Zeit               | langsamste Stufe: ein Tag in 3 Minuten, also 480-fach                 | keine Echtzeit                          |
| Figuren            | jede Bewegung wird aus der Uhr berechnet, Figuren merken sich nichts  | niemand kann eine Figur übernehmen      |
| Wände              | nur Bodenhöhen bekannt, keine Hindernisse                             | man könnte durch Mauern gehen           |
| Ablauf und Anzeige | `engine.js` greift 65-mal direkt in die Seite                         | läuft nicht auf einem Server            |
| Laden              | 6,5 MB beim ersten Aufruf                                             | gut, soll nicht stark wachsen           |
| Geschwindigkeit    | nur ohne echte Grafikkarte gemessen                                   | Messung auf echten Geräten fehlt        |

Gut nutzbar bleiben: das Maßmodell nach Middot, der hebräische Kalender, der Tagesablauf, die Figuren, die
Grafikautomatik, die Musik und alle Prüfungen.

## Bedienung: das Bild füllt den Schirm, alles andere klappt auf

![Betrachten am PC](entwuerfe/betrachten.webp)

- Das 3D-Bild füllt den ganzen Bildschirm. Darüber liegt eine schmale Leiste: **Ansicht ▾, Ort ▾, Dienst ▾, Zeit ▾, ♫, ☰**.
- Es ist immer nur ein Menü offen. Nach der Auswahl schließt es sich.
- Auf dem Telefon liegen vier große Knöpfe unten; das Menü schiebt sich von unten herauf ([Entwurf](entwuerfe/telefon-zeit.webp)).
- Erklärungen: zwei Zeilen im Bild, der ganze Text mit Quellen erst nach „Mehr“.
- Seltenes (Kammern nach Mischna oder Rambam, Grafik, Sicherung) steht unter ☰.

| Ansicht             | Für wen            | Inhalt                                           |
| ------------------- | ------------------ | ------------------------------------------------ |
| **Betrachten**      | alle, Startansicht | freie Kamera, Orte, Dienste                      |
| **Erleben**         | Rollenspiel        | Ich-Perspektive, eine Aufgabe, ein Knopf         |
| **Lernen**          | Unterricht         | Schritt für Schritt mit Quellen und Meinungen    |
| **Land und Themen** | wie heute          | Jerusalem, Land, Bikkurim, Neumond, Para Aduma … |
| **Verwaltung**      | Betrieb            | Vorräte, Mengen, Chronik, Jahreslauf             |

Nichts fällt weg: Alles Heutige bleibt in „Land und Themen“, „Verwaltung“ oder ☰ erreichbar.

## Zeit

| Stufe                                              | Ein Tag dauert |
| -------------------------------------------------- | -------------- |
| **Echtzeit**                                       | 24 Stunden     |
| Ruhig (10-fach)                                    | 2,4 Stunden    |
| Beobachten, Tageslauf, Jahreslauf, Jahresüberblick | wie heute      |

Dazu zwei Knöpfe: **Jetzt in Jerusalem** (echte Uhrzeit, läuft mit) und **Zum nächsten Dienst**, damit in Echtzeit
niemand Stunden wartet. Die Dauer der Handlungen ist meist nicht überliefert und bleibt gekennzeichnete Annahme; feste
Punkte gibt es, etwa das Nachmittags-Tamid zwischen 8½ und 9½ Tagesstunden (Pesachim 5:1).

## Der Umbau darunter

```
Dienstblätter (Daten)          Rolle, Schritt, Ort, Gerät, Dauer, Quelle, Meinung, Folge bei Fehler
        ↓
Kern (reine Rechnung)          Zeit, Figuren, Aufgaben, Zugang, Ereignisse – ohne Seite, ohne Grafik
        ↓ Zustand                       ↑ Befehle: gehen, nehmen, grüßen …
Darstellung (Three.js)         Oberflächen (Betrachten, Erleben, Lernen …)
```

- **Eine Figur weiß, wer sie steuert:** das Programm, der Spieler vor dem Gerät oder später jemand online. Sonst ändert
  sich nichts. Deshalb muss der Online-Betrieb nicht nachträglich hineingebaut werden.
- **Ein neuer Dienst ist eine Datei**, kein neuer Programmteil. Ein Prüfprogramm weist ihn ohne Quelle zurück.
- **Alt und neu laufen nebeneinander.** Dienst für Dienst zieht um, die Seite bleibt immer benutzbar.

## Etappen

Jede Etappe endet mit etwas, das du auf der Seite ausprobieren kannst, und mit deiner Freigabe für `main`.

|     | Etappe                            | Danach kannst du                                                                                                                                    |
| --- | --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Neue Oberfläche und Echtzeit**  | alles über Aufklappmenüs im Vollbild bedienen; in Echtzeit zusehen; auf deinen Geräten messen                                                       |
| 2   | **Kern, Hindernisse, Testpilger** | frei zu Fuß durch das Mikdash gehen, ohne durch Mauern zu laufen                                                                                    |
| 3   | **Erste Rolle: Nachtwache**       | als Levi Wache stehen; der Isch Har HaBajit kommt mit Fackeln                                                                                       |
| 4   | **Realismus**                     | sehen und hören: Fackellicht, Schatten, Gesichter, Stoffe, Tiere, eingerichtete Kammern                                                             |
| 5   | **Weitere Rollen, Zugang, Opfer** | Pilger, Kohen, Sänger, Torhüter, Maamad; ein ganzer Tag aus einer Rolle                                                                             |
| 6   | **Gemeinsam online**              | mit eingeladenen Personen dieselbe Nachtwache erleben                                                                                               |
| 7   | **Volk, Recht und Land**          | Gerichte, Zufluchtsstadt, Schmita und Jowel, Hakhel mit dem König, Heer, Hochzeit, Feste; jeweils damals, heute, künftig; Jerusalem und Land zu Fuß |
| 8   | **Welt des künftigen Tempels**    | Haus, Stadt mit zwölf Toren, Wasser und Land nach Jecheskel begehen; neue Städte und Synagoge                                                       |

**Warum zuerst die Nachtwache?** Sie enthält alles, was du willst, im Kleinen: Sicherheit, Aufgabe, Fehler und Folge.
Nachts sind wenige Figuren unterwegs, also läuft es am ehesten flüssig. Und zwei Menschen können sie später zusammen spielen.

![Nachtwache aus der Sicht eines Levi](entwuerfe/erleben-nachtwache.webp)

Der Hintergrund ist die heutige Ansicht, Leiste und Knopf sind Entwurf.

## Zwei Welten: Zweiter Tempel und künftiger Tempel

Entschieden am 25. Dezember 2026: Der Zweite Tempel nach Middot bleibt, wie er ist. Der künftige Tempel kommt als eigene
Welt dazu, mit Haus, Stadt und Land. Oben in der Leiste wählt man die Welt; nichts wird vermischt.

**Was in der künftigen Welt gilt, der Reihe nach:**

1. Was bei Jecheskel 40–48 ausdrücklich steht.
2. Wo Jecheskel schweigt: was vom Zweiten Tempel überliefert ist (Middot, Tamid, Joma, Rambam). Auch beim Bau des Zweiten
   Tempels nahm man beides zusammen: den Bau Schlomos und einiges aus Jecheskel (Beit HaBechira 1:4).
3. Wo auch das fehlt: der Erste Tempel (I Melachim 6–8; II Diwrei HaJamim 2–7).
4. Alles Übrige ist Annahme und so beschriftet.

Jedes Bauteil trägt sichtbar seine Stufe: **Jecheskel · Zweiter Tempel · Erster Tempel · Annahme**. Widersprechen sich die
Erklärer, sind ihre Meinungen genannt und, wo es sich zeigen lässt, umschaltbar. Herangezogen werden Raschi, Radak und
Malbim zu Jecheskel, »Zurat Beit HaMikdasch« (vom Verfasser des Tosafot Jom Tow) und »Mischkenei Eljon« (Ramchal). Das erste
liegt frei lesbar bei Sefaria unter dem Titel »The Third Beit HaMikdash« und ist für Stadt und Land gelesen (Kapitel 75–83);
das zweite ist noch zu finden.

Dienste gibt es dort nur, soweit Quellen sie tragen. Rollen und Opfer aus dem Zweiten Tempel kommen in Paket 8.8 hinüber (entschieden am 1. Januar 2027); dort bleiben sie unverändert erhalten. Die Opfer in 45:18–25 weichen von der Tora ab, und die Gemara
überlässt ihre Auslegung Elijahu (Menachot 45a): Sie werden als Text erklärt, nicht vorgeführt. Kodesch HaKodaschim bleibt
verhüllt.

**Schon nachgelesen:**

| Frage                      | Quelle                                                                                                                                                                  |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Reihenfolge der Stadttore  | Malbim 48:31: rundherum ab der Nordwestecke. Norden Reuven, Jehuda, Levi · Osten Josef, Binjamin, Dan · Süden Schimon, Jissachar, Sevulun · Westen Gad, Ascher, Naftali |
| Maß der Stadt              | Raschi und Malbim 48:30: 4.500 Ruten je Seite, die Rute zu sechs Ellen, also 27.000 Ellen oder 13½ Mil                                                                  |
| Äußerer Bereich (42:15–20) | Meinungen: Metzudat David rechnet 500 Ruten, Radak 500 Ellen                                                                                                            |
| Lage der Stadt             | im Streifen von 5.000 neben den Anteilen von Kohanim und Leviim (48:15); das Heiligtum liegt nicht in der Stadt                                                         |

**Was schon da ist und mitkommt:**

- aus Fassung 13.1 (in `/3d/` bereits übernommen): sechs Tempeltore nach Jecheskel, das geschlossene äußere Osttor (44:1–3),
  das Wasser nach Osten (47), die Stadtmauer mit zwölf Toren, die Straße der Stämme und der Palast als Entwurf. Umriss und
  Größe sind dort stark verkleinert; die neue Welt baut sie in wahrer Größe
- aus der [Blaupause](https://moriahise.github.io/Minhal-haMikdash/blaupause/): 14 Städte mit echtem Gelände, elf mit
  Namen aus der Zeit Davids und drei Neugründungen. Jede wird ein eigener Ort zum Begehen. Sie sind eine Konzeptstudie und
  stehen nicht bei Jecheskel; das steht dabei
- [Azara, die Synagoge](https://moriahise.github.io/azara/): wird das Innere der Hauptsynagoge, die jede Stadt der Blaupause
  schon am Platz hat. Zuerst als Tür mit Verweis, danach der Raum selbst

### Feste Vorgaben für Stadt und Land

Festgelegt vom Auftraggeber am 31. Dezember 2026. Sie gelten für die Städte der Blaupause, die heute geplant werden, und für das
künftige Jerusalem und das Land.

1. **Energie:** kein Strom und keine Wärme aus Erdöl, Gas oder Kohle. Strom liefern die Dächer und Felder mit Sonne und Wind,
   Speicher tragen durch die Nacht.
2. **Verkehr:** Vom Auto bis zum Fahrrad fährt alles elektrisch oder mit einem besseren sauberen Antrieb, den es später gibt.
3. **Bauweise:** nach der [Blaupause](https://moriahise.github.io/Minhal-haMikdash/blaupause/): Platz, Ringe, Achsen, nach außen
   niedrigere Häuser, alles Tägliche in Gehweite.
4. **Land:** die Aufteilung der Karte zu Jecheskel 45:1–8 und 47:13–48:35. Von Norden: Dan, Ascher, Naftali, Menasche, Efrajim,
   Reuven, Jehuda · Hebe mit Kohanim und Heiligtum, Leviim, Stadt · Binjamin, Schimon, Jissachar, Sevulun, Gad.
5. **Reihenfolge:** zuerst die ganze Hebe: Tempel, Schiloach, Übergang für die rote Kuh, Wohngebiete der Leviim und Kohanim,
   Stadt. Danach das Land Israel.

Die Quellen schreiben keine Technik vor; 1 und 2 sind Bauregeln dieses Projekts und so beschriftet. Zu ihnen passt, dass
Jerusalem keine Brennöfen duldete, »wegen des Rauchs« (Bawa Kamma 82b; Beit HaBechira 7:14), und dass die Welt ihren Gang geht
(Melachim 12:1). Wo die Blaupause und die Halacha für Jerusalem auseinandergehen, gilt die Halacha: keine Gärten und Bäume in der
Stadt außer dem Rosengarten, keine Vorsprünge über der Straße, die Synagoge höher als alle Häuser (Tefilla 11:2).

**Überschlag für Jerusalem** (`src/kuenftig/plan.js`, alles Annahme): rund 2,3 Millionen Menschen, 12,4 TWh im Jahr mit Verkehr.
Die Dächer decken ein Drittel, der Rest braucht rund 58 km² Sonnenfeld im Land, dazu Speicher für rund 20 GWh.

**Reihenfolge in Etappe 8:** Stadt mit zwölf Toren und Karte des Landes (gebaut, 8.1 und 8.2) · die Hebe
mit Berg, Schiloach, Übergang und Städten der Leviim und Kohanim (gebaut, 8.3) · Haus und Höfe nach Jecheskel ·
Wasser und Land zu Fuß (Relief und zwölf Hauptstädte gebaut, 8.5 a; der Strom zu Fuß gebaut, 8.5 b; Bahn zwischen den Hauptstädten gebaut, 8.5 c; frei unterwegs in der Hebe gebaut, 8.5 d; Straßen und Wanderwege im ganzen Land gebaut, 8.5 e) · die Städte der Blaupause (gebaut, 8.4) · Synagoge.

## Rollen, Zugang und Folgen

Rollen in dieser Reihenfolge: Levi als Wächter und Isch Har HaBajit (Middot 1:1–2) · Pilger (Middot 2:2; Berachot 9:5) ·
Kohen mit Los und Terumat HaDeschen (Joma 2:1–2; Tamid 1) · Sänger (Arachin 2; Tamid 7:3) · Torhüter ·
wer ein Korban bringt · Beauftragte des Hauses (Schekalim 5:1) · Kohen Gadol zuletzt, falls überhaupt (siehe Entscheidungen).

**Zugang** nach den Stufen der Heiligkeit (Kelim 1:8–9): Tempelberg, Chel, Ezrat Naschim, Ezrat Jisrael, Ezrat Kohanim,
zwischen Ulam und Altar, Heichal, Kodesch HaKodaschim. Der Kern prüft bei jedem Schritt Rolle, Reinheit und Anlass.

**Folgen** zeigen wir abgestuft:

| Fall                               | Quelle                                                                                       | Darstellung                                          |
| ---------------------------------- | -------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| Wächter schläft                    | Schlag mit dem Stab; der Aufseher durfte das Gewand verbrennen (Middot 1:2)                  | als Szene, maßvoll                                   |
| Pilger mit Stab oder Schuhen       | Berachot 9:5                                                                                 | wird am Tor angehalten (wer ihn anhält, ist Annahme) |
| Levi übernimmt fremden Dienst      | Rambam, Klei HaMikdasch 3:9–11                                                               | Dienst bricht ab, Quelle wird erklärt                |
| Nicht-Kohen verrichtet Avoda       | Dienst ungültig, Tod durch den Himmel (Rambam, Biat HaMikdasch 9:1; Meinungen Sanhedrin 9:6) | nur Text                                             |
| Eintritt oder Dienst in Unreinheit | Makkot 3:2; Sanhedrin 9:6                                                                    | nur Text                                             |

Kein Spieler bestraft einen anderen. Folgen kommen immer vom Programm und stets mit Quelle.

## Volk, Recht und Land: was dazukommt

Auftrag vom 26. Dezember 2026: Gerichte und Strafen, Schmita und Jowel, Verlobung und Hochzeit, König und Würdenträger,
Ordnungshüter und Heer mit dem Kohen für den Krieg, Zufluchtsstädte; dazu alles, was sonst noch fehlt, und jeweils, was davon
heute wirklich gilt. Daraus wird Etappe 7; die Pakete stehen in [`AUFTRAEGE.md`](AUFTRAEGE.md).

### Jedes Thema bekommt drei Zeiten: Damals · Heute · Künftig

Viele dieser Gesetze galten schon im Zweiten Tempel nicht mehr oder nur zum Teil. Wer sie dort einfach hineinstellt, zeigt
etwas Falsches. Deshalb trägt jedes Thema ein **Geltungsblatt**: wann es galt, was heute gilt, was künftig wiederkommt, jedes
mit Quelle. Auf der Erklärkarte wählt man **Damals · Heute · Künftig**. »Heute« heißt: die Halacha in unserer Zeit und daneben, klar
getrennt, wie es tatsächlich gehandhabt wird, mit Datum. Das Projekt lehrt; es entscheidet keine Halacha.

| Thema                       | Damals                                                                                                                                                                                                                                                                               | Heute                                                                                                                                                                        | Künftig                                                                                                     |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| **Gerichte**                | drei Richter in jedem Ort, 23 im Stadttor ab 120 Einwohnern, zwei Gerichte zu 23 an den Toren des Mikdasch, 71 in der Lischkat HaGasit (Rambam, Sanhedrin 1:3–4; Mischna Sanhedrin 1; 11:2)                                                                                          | Die Kette der Semicha ist unterbrochen. Ein Beit Din aus dreien richtet Schulden, Ketubba, Erbe und Schäden im Auftrag der Früheren (Gittin 88b; Choschen Mischpat 1:1)      | »Ich gebe dir Richter zurück wie zu Anfang« (Jeschajahu 1:26), zuerst in Tiberias (Rambam, Sanhedrin 14:12) |
| **Schläge (Makkot)**        | höchstens **39**, vorher nach Kraft geschätzt und durch drei teilbar; danach ist er »dein Bruder« (Makkot 3:10–15)                                                                                                                                                                   | keine: Dafür braucht es drei Richter mit Semicha (Rambam, Sanhedrin 16:2)                                                                                                    | mit den Gerichten                                                                                           |
| **Todesstrafen**            | nur nach 23 Richtern, zwei Zeugen und Warnung; ein Gericht, das einmal in sieben, nach anderen in siebzig Jahren hinrichtet, heißt verderbend (Makkot 1:10)                                                                                                                          | keine; sie endeten vierzig Jahre vor der Zerstörung (Rambam, Sanhedrin 14:11–13)                                                                                             | nur mit Mikdasch und Sanhedrin                                                                              |
| **Zufluchtsstädte**         | sechs und dazu 42 Städte der Levi’im; Wege 32 Ellen breit, Schilder »Miklat« (Rambam, Rozeach 8). Mit dem Ersten Tempel hörten die Levitenstädte auf (Sota 48b)                                                                                                                      | keine; es urteilen staatliche Gerichte                                                                                                                                       | drei weitere, also neun (Rambam, Rozeach 8:4)                                                               |
| **Schmita**                 | das Land ruht im siebten Jahr, die Früchte sind für alle; Schulden verfallen (Wajikra 25; Dewarim 15)                                                                                                                                                                                | gilt im Land weiter (Rambam, Schmita 4:25). Nächste: **5789**, ab 20. September 2028. Praxis: Ozar Beit Din, Heter Mechira und strengere Wege. Schulden: Prosbul nach Hillel | voll nach der Tora (Rambam, Melachim 11:1)                                                                  |
| **Jowel**                   | das fünfzigste Jahr: Schofar an Jom Kippur, Freiheit, Felder kehren heim. Es galt nur, solange alle Stämme an ihrem Ort wohnten; im Zweiten Tempel nicht mehr (Rambam, Schmita 10:8)                                                                                                 | gilt nicht                                                                                                                                                                   | kommt wieder (Rambam, Melachim 11:1)                                                                        |
| **Verlobung und Hochzeit**  | Kidduschin und Chuppa lagen oft weit auseinander; sieben Tage Freude; die Töchter Jerusalems tanzen in geliehenem Weiß (Rambam, Ischut 10; Taanit 4:8)                                                                                                                               | beides an einem Tag: Ring, Ketubba, Chuppa, sieben Berachot. In Israel sind Ehe und Scheidung von Juden Sache der Rabbinatsgerichte (Gesetz von 1953)                        | wie heute; die Freude in den Straßen Jerusalems (Jirmejahu 33:10–11)                                        |
| **König und Würdenträger**  | König nach Gericht der 71 und Prophet; Nassi, Aw Beit Din, Kohen Gadol, Segan, Beauftragte (Rambam, Melachim 1–4; Schekalim 5). Königliches Hakhel (Sota 7:8)                                                                                                                        | kein König; Staat und Gemeinden. »Das Gesetz des Reichs ist Gesetz« (Gittin 10b) in seinen Grenzen                                                                           | der König aus dem Haus Davids (Rambam, Melachim 11:1)                                                       |
| **Ordnungshüter**           | Schotrim mit Stab und Riemen vor den Richtern; sie prüfen Waagen, Maße und Preise (Rambam, Sanhedrin 1:1; Geneiwa 8:20)                                                                                                                                                              | staatliche Polizei und Eichamt; das Verbot falscher Maße gilt weiter                                                                                                         | mit den Gerichten                                                                                           |
| **Heer**                    | Pflichtkrieg und Kriegserlaubnis der 71; erst Frieden anbieten; vier dürfen heim (Rambam, Melachim 5–7; Sota 8)                                                                                                                                                                      | staatliche Armee; Halacha zu Lebensrettung, Schabbat und Hilfe gegen Angreifer (Rambam, Melachim 5:1)                                                                        | Frieden: »kein Volk hebt das Schwert« (Jeschajahu 2:4)                                                      |
| **Der Kohen für den Krieg** | nicht der Kohen Gadol selbst, sondern ein eigens gesalbter Kohen, der **Meschuach Milchama** (Rambam, Melachim 7:1). Der Kohen Gadol befragt Urim weTumim für den König (Joma 7:5). Im Zweiten Tempel fehlte das Salböl, und die Urim antworteten nicht (Rambam, Beit HaBechira 4:1) | keiner                                                                                                                                                                       | mit Salböl und Urim weTumim                                                                                 |

### Was sonst noch fehlt

Beim Durchgehen kam dazu:

- **Lebensweg:** Brit Mila (Schabbat 19), Pidjon HaBen mit fünf Selaim (Bechorot 8:7), Schule ab Jehoschua ben Gamla
  (Bawa Batra 21a), Trauer (Moed Katan 3), Aufnahme von Gerim (Keritot 9a), Get und Chaliza (Gittin; Jewamot)
- **Arme und Arbeit:** Ecke des Feldes, Kuppa und Tamchui (Pea 1; 8:7), die stille Kammer (Schekalim 5:6), Lohn am selben Tag
  (Bawa Mezia 9:11–12)
- **Gaben vom Land:** Teruma, Maasrot und das Bekenntnis (Maasser Scheni 5:10); heute im Land weiter, Teruma nur in
  winziger Menge (Jore Dea 331:19)
- **Reinheit und Gelübde:** wer Zaraat hatte (Negaim 14), Nasir (Nasir 6), Sota nur als Text (Sota 1)
- **Not und Gemeinschaft:** Fasttage bei Dürre (Taanit 2), Feuerzeichen und Boten zum Neumond (Rosch HaSchana 2:2–4)
- **Völker:** Ger Toschaw und die sieben Gebote der Kinder Noachs (Rambam, Melachim 8:10–11)

### Was gezeigt wird und was nicht

Das Gericht zeigen wir ganz: Sitzordnung, Zeugen, Fragen, Abstimmung, Urteil. Schläge und Todesstrafen werden **nicht
vorgeführt**; Zahl, Schätzung und Sinn stehen im Text. Kein Spieler straft einen anderen. Vom Krieg zeigen wir Aufgebot, Rede
und Heimkehr, kein Töten. Hochzeit und Kinder: würdig und bekleidet. Zu strittigen Fragen von heute nennen wir die Meinungen
und nehmen keine Partei.

## Geräte, Wasser, Mikwen und Ketoret

Auftrag vom 26. Dezember 2026. Grundsatz: **Alles hat seinen Platz, und man sieht es dort.** Wer ein Gerät nimmt, dessen
Platz ist leer; wer es zurückbringt, bei dem liegt es wieder da. Wasser, Blut und Wein fließen sichtbar ab.

### Alle Mikwen

Maß für alle: eine Elle im Geviert, drei Ellen Wasser, vierzig Sea (Joma 31a).

| Mikwe                      | Wer und wann                                                                                                    | Quelle                       | Heute im Modell                 |
| -------------------------- | --------------------------------------------------------------------------------------------------------------- | ---------------------------- | ------------------------------- |
| **Auf dem Dach der Parwa** | der Kohen Gadol an Jom Kippur, vier der fünf Tewilot; ein Leinentuch schirmt ihn ab, danach trocknet er sich ab | Middot 5:3; Joma 3:3–6       | fertig                          |
| **Über dem Wassertor**     | der Kohen Gadol, die erste Tewila des Tages; nicht geheiligter Ort, neben seiner Kammer                         | Joma 31a; 19a                | fertig                          |
| **Unter dem Beit HaMoked** | Kohanim in der Nacht und vor dem Dienst; Gang mit Lichtern, Feuer zum Aufwärmen; die Tür verschlossen: besetzt  | Tamid 1:1–2; Middot 1:6, 1:9 | fertig                          |
| **Lischkat HaMezoraim**    | wer von Zaraat rein wird, am achten Tag, vor dem Tor Nikanor                                                    | Negaim 14:8; Middot 2:5      | fertig                          |
| **Auf dem Ölberg**         | der Kohen, der die Para Aduma verbrennt                                                                         | Para 3:7                     | fertig                          |
| **In der Stadt**           | alle, die hinaufgehen; auch Geräte, mit getrenntem Weg hinab und hinauf; die unrein gewordene Parochet          | Joma 3:3; Schekalim 8:2, 8:4 | fertig; genaue Lage ist Annahme |

Gezeigt werden Weg, Becken, Wasser, Stufen, Tuch und Gewänder. Das Untertauchen selbst bleibt verhüllt.

Seit 5.3 d sind alle sechs begehbar (☰ Ort → Mikwen), auch über die beiden Treppen, und in »Betrachten« zu sehen. Auf der
Seite stehen außerdem drei Tafeln ohne eigenen Ort: Parochet, Meer Schlomos, Geräte. Einzelheiten und Annahmen in
[`QUELLEN.md`](QUELLEN.md), »Mikwen«.

### Der Kijor

- **Wasser rinnt** aus den zwölf Hähnen, sobald ein Kohen sich heiligt, und läuft am Boden ab; zwölf können zugleich waschen
  (Joma 3:10; 37a). Mit dem Rad des Ben Katin senkt man den Kijor zur Nacht ins Wasser und
  hebt ihn am Morgen, damit das Wasser nicht über Nacht untauglich wird (Joma 37a; Rambam, Biat HaMikdasch 5:14).
- **Haltung:** rechte Hand auf dem rechten Fuß, linke auf dem linken, gebückt. Nach einer Meinung hilft ihm
  ein Bruder dabei (Sewachim 19b).
- **Sitzgelegenheiten:** Hier sagen die Quellen Nein. Der Talmud fragt genau das, »er soll sich doch setzen und
  heiligen«, und antwortet: Der Dienst geschieht im Stehen (Sewachim 19b; Rambam, Biat HaMikdasch 5:16). In der Asara sitzt
  niemand außer den Königen aus dem Haus Davids (Joma 25a; Rambam, Beit HaBechira 7:6). **Entschieden am 27. Dezember 2026: am Kijor kein
  Sitzplatz.** Sitzplätze gibt es dort, wo sie belegt sind, also auf den Steinabsätzen im Beit HaMoked, wo der Kohen nach der Tewila bei seinen Brüdern sitzt (Tamid 1:1),
  und in der nicht geheiligten Hälfte der Lischkat HaGasit (Joma 25a).
- **Handtücher:** Nach der Tewila sind sie belegt (Tamid 1:1; Joma 3:4), also liegen sie an jeder Mikwe. Am Kijor habe ich
  noch keine Stelle gefunden; dort kommen sie nur als gekennzeichnete Annahme.

### Ketoret: die Zubereitung

**Umgesetzt mit Paket 5.5 b;** was belegt und was Annahme ist, steht in [`QUELLEN.md`](QUELLEN.md), »Das Ketoret herstellen«.

Grundlage sind deine Seiten »Die Ketoret des Beit HaMikdasch« (`ketoret.html`) und »Quellen« (`quellen.html`), geliefert am 26. Dezember 2026, dazu Karte I-3 »Ketoret HaSamim«. Herstellung und täglicher Dienst sind am Urtext nachgelesen und stimmen:
Keritot 6a–b, Jeruschalmi Joma 4:5, Rambam, Klei HaMikdasch 2 und Temidin 3. Die Szene folgt den zehn Schritten der Seite:

| Schritt | Was man sieht                                                                                                                                                     | Quelle                 |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| 1       | Zutaten und Geräte gehören dem Heiligtum; gearbeitet wird in der Asara                                                                                            | Rambam 2:6             |
| 2       | **Wiegen, zusammen 368 Mane:** Zori, Ziporen, Chelbena, Lewona je 70; Mor, Kezia, Schibolet Nerd, Karkom je 16; Koscht 12, Kilufa 3, Kinamon 9                    | Keritot 6a; Rambam 2:3 |
| 3       | Ziporen mit neun Kab Borit Karschina abreiben, »damit sie schön wird«                                                                                             | Keritot 6a; Rambam 2:5 |
| 4       | Ziporen in 21 Kab Wein aus Kafrisin einlegen, »damit sie kräftig wird«; sonst alter, starker Weißwein                                                             | Keritot 6a; Rambam 2:5 |
| 5       | Jedes Gewürz für sich sehr fein stoßen, dabei der Ruf »hadek hejtew, hejtew hadek«: Die Stimme tut den Gewürzen gut                                               | Keritot 6b; Rambam 2:5 |
| 6       | Alle elf mischen                                                                                                                                                  | Rambam 2:5             |
| 7       | Ein Viertel Kab Salz aus Sedom, etwas Kipat HaJarden und Maale Aschan; **kein Honig**. Dass dies nach dem Mischen kommt, ist Folgerung und wird so gekennzeichnet | Rambam 2:2–3, 2:8      |
| 8       | 365 Mane für die Tage, drei für Jom Kippur beiseite                                                                                                               | Keritot 6a; Rambam 2:3 |
| 9       | Zweimal im Jahr zurück in den Mörser; im Sommer ausgebreitet, in der Regenzeit gehäuft                                                                            | Keritot 6b; Rambam 2:7 |
| 10      | Am Tag vor Jom Kippur die drei Mane noch einmal, »fein vom Feinen«                                                                                                | Keritot 6b; Rambam 2:3 |

- **Ort:** Die Arbeit geschieht im Heiligen (Rambam 2:6); »in der Asara mischten sie« (Raschi zu Keritot 6a). Das Beit Awtinas war aber ein Obergemach am Tor (Tamid 1:1; Rambam,
  Beit HaBechira 8:5), und Obergemächer sind nicht geheiligt (Pessachim 85b; Rambam, Beit HaBechira 6:7). Deshalb stehen Waage
  und Mörser auf dem Boden der Asara; die genaue Stelle ist Annahme. Der heutige Kartentext zum Beit Awtinas wird angepasst.
- **Welche Pflanze?** Grundlage ist deine Seite `gewuerze.html` mit ihrer Einteilung einig, meist einig, strittig. In den
  Schalen liegt die verbreitete Deutung, als solche gekennzeichnet; die Karte nennt die Meinungen. Die folgende Tabelle gibt nur
  wieder, was ich am Urtext nachgelesen habe:

| Gewürz         | Meinungen, am Urtext geprüft                                                                                                                                               |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Zori           | Harz vom Kataf (Rabban Schimon ben Gamliel, Keritot 6a; Raschi; Ramban zu Schemot 30:34); das Holz des Balsambaums (Rambam 2:4)                                            |
| Ziporen        | was man zum Räuchern nimmt (Rambam 2:4); »eine Klaue, die aus dem Meer kommt« (Ramban zu 30:34); der Talmud zählt sie zu dem, was aus dem Boden wächst (Keritot 6b)        |
| Chelbena       | Galbanum (Raschi); wie schwarzer Honig, von Bäumen in griechischen Städten (Rambam 2:4). Sie riecht schlecht und gehört dazu, wie die Übertreter zur Gemeinde (Keritot 6b) |
| Mor            | Moschus (Rambam 1:3; Rav Saadia nach Ibn Esra zu 30:23); Raawad lehnt das ab; Myrrhe, ein Harz (Ramban zu 30:23)                                                           |
| Schibolet Nerd | Sunbul (Rambam 2:4); sieht aus wie eine Ähre (Raschi zu 30:34)                                                                                                             |
| Karkom         | Safran (Rambam 2:4)                                                                                                                                                        |
| Kinamon        | Rinde (Raschi); Adlerholz (Rambam 2:4); ein duftendes Gras (Ramban zu 30:23)                                                                                               |
| Kilufa         | eine Zimtart (Rambam 2:4); ein Gewürz mit Namen Kinamon (Raschi zu Keritot 6a)                                                                                             |
| Kipat HaJarden | Ambra (Rambam 2:4); ein Kraut am Ufer des Jarden (Raschi zu Keritot 6a)                                                                                                    |

- **Noch nicht am Urtext geprüft** und deshalb vorerst nicht im Modell: Rav Hai Gaon zu Kinamon, Rav Saadia zu Nataf und Narde,
  Septuaginta und Josephus zu Kezia, die heutigen Vorschläge zu Ziporen, Koscht und Maale Aschan.
- **Damals · Heute · Künftig** nach deiner Startseite: damals Herstellung und Dienst; heute lernen und die Worte sagen
  (»Mein Gebet stehe vor Dir wie Ketoret«, Tehillim 141:2); künftig die elf Gewürze verbindlich bestimmen und wieder darbringen.
- **Nicht übernommen** werden Räuchermischungen und Parfums deiner Seite; sie sind eigene Kompositionen und kein Teil des Dienstes.
- **Haus Awtinas:** Es hielt geheim, wie der Rauch gerade aufsteigt, »wie ein Stab«. Meister aus Alexandria konnten mischen,
  aber das nicht. Den Grund erklärte das Haus selbst: damit niemand es für Götzendienst nutzt (Joma 38a). Welches Kraut es war,
  sagt die Karte offen: Das weiß man nicht.
- **Bild der 368 Felder:** Das Schaubild deiner Seite wird zur Lehrtafel, ein Feld je Mane. Antippen zeigt das Gewürz, »Nach
  Tagen« zeigt das Jahr.
- **Verbot:** Wer sie in diesem Verhältnis herstellt, um daran zu riechen, dem droht Karet, auch bei einem Teil der Menge
  (Schemot 30:37–38; Rambam 2:9). Wer sie zum Lernen macht, ist straffrei (Rambam 2:10); ob es erlaubt ist, fragt man einen Rav.
  Die Rolle ist deshalb Zusehen und Helfen im Bild, ohne Umrechnung auf heutige Mengen. Der Hinweis steht immer dabei.
- **Der tägliche Dienst** (Los der Neuen, Kaf und Basach, Glut in Silber und dann in Gold, Magrefa, »Hakter!«, alle ziehen sich
  zurück) ist mit 5.3 c umgesetzt, als Rolle »Tamid am Morgen«. Das Streuen geschieht sanft, »wie einer, der feines Mehl siebt« (Rambam, Temidin 3:8).
- **Künftiger Tempel:** Rezeptur und Dienst bleiben gleich. Offen sind Pflanzen, Gewicht, das Kraut und die Gestalt des Altars
  (Etappe 8); sie werden als offen gezeigt.

### Geräte an ihrem Platz

**Umgesetzt mit Paket 5.3 b** (27. Dezember 2026); die letzte Spalte zeigt den Stand davor. Regeln und Annahmen stehen in
[`QUELLEN.md`](QUELLEN.md), »Geräte, Kijor und Kanal« und »Der Fahrplan mit einem Opfer«.

| Platz                           | Was dort liegt                                                                                   | Quelle                   | Heute im Modell                                            |
| ------------------------------- | ------------------------------------------------------------------------------------------------ | ------------------------ | ---------------------------------------------------------- |
| **Winkel westlich der Rampe**   | die silberne Schaufel (Machta) für die Asche                                                     | Tamid 1:4                | **fehlt am Platz**, erst in der Hand und dort klein        |
| **Silbertisch neben der Rampe** | die Geräte des Dienstes: Misrakim, Krüge für Wein und Öl, Schalen, goldener Becher für das Tamid | Schekalim 6:4; Tamid 3:4 | Tisch ist da, aber leer                                    |
| **Marmortisch neben der Rampe** | die Glieder                                                                                      | Schekalim 6:4            | Tisch ist da                                               |
| **Lischkat HaKelim**            | 93 Geräte aus Silber und Gold; am Morgen herausgetragen                                          | Tamid 3:4                | 93 da, aber nicht herausgetragen und nicht einzeln benannt |
| **Altar**                       | Schaufeln, Haken, Pfannen, Töpfe für die Asche; der große Pesachter                              | Schemot 27:3; Tamid 5:5  | nur in der Hand                                            |
| **Heichal**                     | Teni und Kus für Asche und Lampen; Kaf mit Basach für das Ketoret; goldene Machta                | Tamid 3:6; 5:4–5         | nur in der Hand                                            |
| **Schlachthaus**                | acht Marmortische, Säulen und Haken; Messer                                                      | Schekalim 6:4; Tamid 3:5 | Tische und Haken da                                        |
| **Kammer der Chawitin**         | Pfannen und Mehl                                                                                 | Tamid 1:3                | Herd und Tisch da, Pfannen zu prüfen                       |

Zu jedem Gerät kommt eine Karte: Name, Stoff, Maß, wofür, Quelle. Form und Größe, die keine Quelle nennt, stehen als Annahme.

### Rinnen und Abfluss

- **Blut und Wein:** vom Jesod durch zwei Löcher an der Südwestecke in die Amma, den Kanal, und hinaus zum Nachal Kidron
  (Middot 3:2; Joma 5:6). Die Löcher sind gebaut, aber winzig; Kanal und Ausfluss fehlen.
- **Wasser und Wein an Sukkot:** zwei silberne Schalen mit je einem Loch, das für Wein weiter, damit beide zugleich leer werden
  (Sukka 4:9).
- **Kijor und Lischkat HaMadichin:** Das Wasser läuft in einer Rinne ab. In der Kammer gibt es sie, am Kijor noch nicht.
- **Erew Pessach:** Die Kohanim spülen den Boden der Asara (Pessachim 5:8). Solange geschlachtet wird, ist der Abfluss
  verstopft (Pessachim 65b).
- **Blick unter den Boden:** Ein Schalter zeigt den Kanal bis zum Kidron. Seinen Verlauf nennt keine Quelle, deshalb gekennzeichnet.
  Der Straßenkanal im Tyropoion-Tal ist eine andere Anlage; das hält auch deine Baukarte 32 fest.

### Deine Ausarbeitungen als Grundlage

Einstieg ist [shekhina.org](https://shekhina.org). Karten im Modell verlinken auf die passende Seite dort. Wo deine
Quellenprüfung eine Stelle als unbelegt führt, übernehmen wir sie nicht.

| Thema                    | Ausarbeitung                                                                                                                                                                |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ketoret: Herstellung     | deine Seiten `index.html`, `ketoret.html`, `quellen.html` und `gewuerze.html`; verlinkt wird, sobald ihre Adresse feststeht                                                 |
| Ketoret                  | [Nigunei HaMo'adim](https://moriahise.github.io/Nigunei-HaMo-adim-veSeder-Ha-Avodot/): Rosch HaSchana I-3, Jom Kippur II-1                                                  |
| Mikwen und Kammern       | dieselbe Sammlung: Mischmarot 17 (Beit HaMoked) und 19 (sechs Kammern); [Ge'ulla Mikdasch](https://moriahise.github.io/Ge-ulla-Mikdasch/): Mikwaot, Para Aduma, Tumat Kelim |
| Kijor, Asche, Blut, Wein | [Korbanot baMikdash](https://moriahise.github.io/korbanot-bamikdash/): Schacharit I–XVI und Haschlamot                                                                      |
| Künftiger Tempel, Wasser | [Beit haMikdash haShlishi](https://moriahise.github.io/Beit-haMikdash-haShlishi/): 42 Baukarten mit offenen Punkten; Karten 25–32 für Gichon, Schiloach und Abfluss         |

## Festopfer: alle Feste mit ihrem Ablauf

Auftrag vom 27. Dezember 2026: **Alle Festopfer werden gemacht, jedes mit seinem Ablauf.** Grundlage ist dein
Festopfer-Katalog mit 95 Positionen und 312 Zuordnungen zu deinen Liederseiten; beide Dateien liegen in
[`unterlagen/`](unterlagen/). Er wird Punkt für Punkt abgearbeitet, und jede Karte im Modell verlinkt auf deine passende Seite.

**Abgleich mit dem Modell:** Die Tierzahlen aller Feste stimmen schon mit dem Katalog überein, Tag für Tag auch an Sukkot. An
Jom Kippur zählte das Modell den Widder des Volkes doppelt; berichtigt auf 15 Tiere (Rambam, Awodat Jom HaKippurim 1:1; Joma
70b). **Zu sehen** ist der Mussaf an Schabbat und Rosch Chodesch ganz, Tier für Tier (Teil a, fertig am 28. Dezember 2026), dazu
Pessach mit Omer und Pessach Scheni (Teil b, fertig am 28. Dezember 2026). Die Teile c bis f sind am 28. und 29. Dezember 2026 dazugekommen; damit ist jedes Fest mit seinem Ablauf zu sehen.

**Teil a im Einzelnen:** Der Ablauf steht in `mikdash/mussaf.js` und nimmt die Tiere aus dem Tagesplan; die Feste b bis e geben ihm
nur noch ihre Zahlen. Vier Rollen zum Mitspielen (`daten/mussaf.js`): Mussaf am Schabbat (zwölf Schritte), Lechem HaPanim
(sechs), Mussaf an Rosch Chodesch (zwölf), die silbernen Trompeten (jeden Tag, am Mussaf mit neun Tönen mehr). Drei
Dienstblätter. Karten und Blätter verweisen auf deine Seiten (`daten/ausarbeitungen.js`). Belegtes und Annahmen stehen in
[`QUELLEN.md`](QUELLEN.md), »Der Mussaf an Schabbat und Rosch Chodesch«.

**Teil b im Einzelnen:** Drei Gruppen bringen am 14. Nissan ihr Pessach (`mikdash/pessach.js`), bei geschlossenen Toren, mit
Schechita, zwei Reihen mit Silber und einer mit Gold, Blut am Jesod, Aufhängen, Enthäuten, Fettteilen, Hallel und dem Spülen des
Hofs; an Pessach Scheni ist es eine. Der Omer (`mikdash/omer.js`) beginnt auf dem Gerstenfeld im Tal des Kidron
(`mikdash/feld.js`), geht nachts im Hof weiter und endet mit der Handvoll auf dem Feuer und seinem Lamm. Der Mussaf kommt an allen
sieben Tagen. Fünf Rollen (`daten/pessach.js`): der Kohen in der Reihe (neun Schritte), ein Jisrael mit seinem Pessach (sechs),
der Mussaf (zwölf), ein Bote des Beit Din beim Schnitt (sechs), der Kohen des Omer (neunzehn). Drei Dienstblätter. Die Chagiga
des 14. Nissan steht mit ihren Bedingungen im Dienstblatt; zum Selbergehen gibt es sie seit Teil f als Fahrplan. Belegtes und
Annahmen: [`QUELLEN.md`](QUELLEN.md), »Pessach, Omer und Pessach Scheni«.

**Teil c im Einzelnen:** Am Tag vor Schawuot backt man die zwei Brote (`mikdash/schawuot.js`): im Chel reiben, stoßen, mahlen und
durch zwölf Siebe geben, säuern und kneten, in der Kammer am Beit HaMoked backen, eines nach dem anderen. Am Fest kommt erst der
Mussaf, dann für sich die Gruppe zu den Broten (`mikdash/mussaf.js`). Der Kohen schwingt die Brote auf zwei lebenden Lämmern und
nach der Schechita noch einmal mit Brust und Schenkel; der Kohen Gadol nimmt eines, vierundzwanzig Mischmarot teilen das andere.
Am ersten Werktag danach zieht der Zug mit den Bikkurim herauf, mit Ochse, Flöte, Gruß am Tor, Lesung und Tenufa. Vier Rollen
(`daten/schawuot.js`): der Mussaf (zwölf Schritte), das Backen (acht), Schte HaLechem (acht), ein Jisrael mit seinem Korb
(sieben). Drei Dienstblätter. Belegtes und Annahmen: [`QUELLEN.md`](QUELLEN.md), »Schawuot und Bikkurim«.

**Teil d im Einzelnen:** An Sukkot opfern die vierundzwanzig Wachen die siebzig Stiere, die Widder und die Lämmer nebeneinander, jede
ihr Tier; am achten Tag steht ein Stier allein. Am Werktag schöpft ein Kohen am Schiloach drei Log in den goldenen Krug, am
Schabbat aus dem goldenen Fass am Wassertor. Wasser und Wein fließen zugleich durch die zwei silbernen Schalen
(`mikdash/sukkot.js`). Die Arawa steht rings um den Altar, einmal am Tag geht man herum, am siebten Tag siebenmal. In den Nächten
tanzt man bis zum Hahnenruf. Die Tekiot zählen wie beim Rambam: 21 am gewöhnlichen Tag, 42 an Chol HaMoed, 48 am Rüsttag des
Schabbat in Sukkot. Am Rüsttag dieses Schabbat füllt man am Schiloach das goldene Fass und trägt es zugedeckt an einer Stange in die
Kammer; vor jeder Nacht des Wasserschöpfens steigen acht junge Kohanim mit Öl auf die Leitern der Leuchter. Neu sind sechs Rollen (`daten/sukkot.js`), sieben weitere Orte für die Trompeten, sechs Dienstblätter und zwei
Orte, der Schiloach und das Haus der Tekia. Belegtes und Annahmen: [`QUELLEN.md`](QUELLEN.md), »Sukkot und Schemini Azeret«.

**Schiloach an seinem Ort:** Der Teich liegt jetzt rund 630 Meter südlich der Mauer und gut hundert Meter tiefer. Eine Straße mit
Stufen führt von ihm zur Treppe am östlichen Chulda-Tor; man kann sie ganz gehen (`mikdash/schiloach.js`, `kern/wege.js`).

**Für später notiert:** die Häuser zu beiden Seiten der Straße, sobald es die Stadt gibt; in der Welt des künftigen Tempels der Strom
unter der Schwelle (Jecheskel 47; Middot 2:6). Ebenso die Heiligung des Neumonds mit den Zeugen in Bet Jaasek (Rosch HaSchana 2:5–7), sobald es die Stadt
gibt.

**Teil e im Einzelnen:** An Rosch HaSchana folgt der Mussaf des Tages auf den von Rosch Chodesch, am Schabbat sind es drei
(`mikdash/mussaf.js`). Danach steht vor Nikanor einer mit dem Schofar zwischen zwei silbernen Trompeten und bläst dreimal Tekia, Terua,
Tekia (`mikdash/neujahr.js`). An Jom Kippur tut der Kohen Gadol den ganzen Dienst selbst, von der ersten Tewila bis zu den Lampen,
fünfzehn Tiere in der Reihenfolge des Rambam (`mikdash/kippur.js`, `simulation/kippurtag.js`). Man begleitet ihn in drei Rollen: der Kohen
an seiner Seite (sechs Schritte), der Segan (vier) und der Beauftragte mit dem Bock (vier); an Rosch HaSchana kommen der Mussaf (zwölf) und das
Schofar (vier) dazu. Drei neue Dienstblätter. Belegtes und Annahmen: [`QUELLEN.md`](QUELLEN.md), »Rosch HaSchana« und »Jom Kippur«.

**Teil f im Einzelnen** (fertig am 29. Dezember 2026): Vier Fahrpläne zum Abhaken unter »Mit einem Opfer«, »Opfer der Pilger«
(`daten/fahrplan-regel.js`): Olat Re’ija (60 Punkte), Schalme Chagiga (66), Schalme Simcha (66, für eine Frau 65) und die Chagiga des 14. Nissan (63). Man wählt das Fest und den Tag; nachholen kann man an Pessach und Schawuot bis zum siebten, an Sukkot bis zum achten
Tag, am Schabbat nie. Das Kind geht an der Hand des Vaters mit, vier Kohanim zeigen den goldenen Tisch mit den Broten, vor dem
Mahl lädt man den Leviten, den Fremden, die Waise und die Witwe ein. An Pessach liegen Mazzot auf dem Tisch, an Sukkot sitzt man in
der Sukka. Ein Dienstblatt (`opfer-der-pilger`). Im Tagesablauf heißen die Opfer der Einzelnen an den Wallfahrtsfesten jetzt so; an
Rosch HaSchana entfallen sie. Belegtes und Annahmen: [`QUELLEN.md`](QUELLEN.md), »Die Opfer der Pilger«.

### Regeln für jeden Mussaf

- **Reihenfolge:** Tamid, dann Schabbat, dann Rosch Chodesch, dann das Fest (Sewachim 10:1; Rambam, Temidin 9:2). Das Blut der
  Chatat vor dem der Ola, die Glieder der Ola vor den Fettstücken der Chatat (Sewachim 10:2).
- **Jedes Tier einzeln:** Schechita im Norden, Blut nach seiner Art, enthäuten, zerlegen. Die Glieder des Mussaf liegen östlich
  auf der unteren Hälfte der Rampe, die von Rosch Chodesch oben zwischen den Hörnern (Rambam, Temidin 6:3).
- **Begleitopfer:** zum Lamm 1 Issaron Mehl und je ein viertel Hin Öl und Wein, zum Widder 2 und ein drittel, zum Stier 3 und ein
  halbes (Bamidbar 15:4–10). Beim Omer-Lamm 2 Issaron, aber nur ein viertel Hin Wein (Rambam, Maasse HaKorbanot 2:5).
- **Gesang und Trompeten:** neun Tekiot zusätzlich, auch wenn drei Mussafim zusammenfallen (Rambam, Klei HaMikdasch 7:5). An
  zwölf Tagen im Jahr spielt die Flöte vor dem Altar (Arachin 2:3).
- **Wer dient:** An den Festen teilen sich alle 24 Wachen in den Dienst (Sukka 5:6–7).

### Die Feste

| Teil | Fest                            | Was dazukommt                                                                                                                                                                        | Quelle                                                |
| ---- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| a    | **Schabbat und Rosch Chodesch** | der Mussaf als wirklicher Ablauf, Tier für Tier: 2 Lämmer; 2 Stiere, 1 Widder, 7 Lämmer, 1 Bock als Chatat. Darauf bauen alle Feste auf                                              | Bamidbar 28:9–15; Rambam, Temidin 6–7                 |
| b    | **Pessach**                     | 14. Nissan: Korban Pessach in drei Gruppen mit Hallel, dazu unter Bedingungen die Chagiga; sieben Tage Mussaf; Schnitt und Darbringung des Omer mit seinem Lamm; **Pessach Scheni**  | Pessachim 5; 6:3; 9:3; Menachot 10; Bamidbar 9; 28    |
| c    | **Schawuot**                    | zwei getrennte Gruppen: der Mussaf und die Opfer zu den zwei Broten, zusammen 24 Tiere; Tenufa der Brote mit den zwei Lämmern der Schelamim; Bikkurim als Zug                        | Wajikra 23:15–21; Bamidbar 28:26–31; Menachot 4–5; 11 |
| d    | **Sukkot und Schemini Azeret**  | siebzig Stiere, von 13 auf 7, verteilt auf die Wachen; Wasserguss, Arawa, Freude am Beit HaSchoewa; am achten Tag eigener Mussaf mit einem Stier und neuem Los                       | Bamidbar 29:12–38; Sukka 4–5                          |
| e    | **Rosch HaSchana, Jom Kippur**  | drei Mussafim übereinander; Jom Kippur: 15 Tiere, die zwei Böcke mit Los, Blutdienst im Haus (Kodesch HaKodaschim bleibt verhüllt), der Bock für Asasel nur bis zum Weg in die Wüste | Bamidbar 29:1–11; Wajikra 16; Joma 3–7                |
| f    | **Opfer der Pilger**            | Ola fürs Erscheinen, Chagiga und Freudenopfer als eigene Fahrpläne zum Abhaken; Nachholen bis zum achten Tag                                                                         | Chagiga 1; Dewarim 16:16–17; Rambam, Chagiga 1–2      |

### Was der Katalog auseinanderhält und wir auch

- Mehrere Lieder zu einem Opfer sind keine zusätzlichen Tiere.
- An Schawuot gibt es zwei Böcke als Chatat, einen vom Mussaf und einen zu den Broten.
- An Jom Kippur gibt es drei Böcke in drei Rollen; der für Asasel ist kein Altaropfer.
- Hoschana Rabba ist der siebte Tag von Sukkot, kein zusätzlicher Opfertag.
- Schofar, Lulaw, Hakhel, Regengebet und Hakafot sind keine Opfer; sie stehen als eigene Handlungen dabei.
- Chanukka, Purim und Fasttage haben keinen eigenen Mussaf.

## Realismus: was möglich ist und was nicht

Möglich sind deutlich bessere Menschen, weiches Licht, Fackeln, die Mauern erhellen, Stoffe, Rauch, Schritte, Hall und
eingerichtete Kammern. Filmqualität auf jedem Telefon ist im Browser nicht erreichbar; die Automatik wählt weiter je
Gerät. Vorgeschlagene Grenzen, die jede Etappe einhalten muss:

|                                          | Telefon (mittlere Klasse) | PC             |
| ---------------------------------------- | ------------------------- | -------------- |
| Bilder je Sekunde in der Ich-Perspektive | mindestens 30             | 60             |
| 95 % aller Bilder schneller als          | 40 ms                     | 20 ms          |
| Laden bis zum ersten Bild                | höchstens 5 MB            | höchstens 8 MB |

## Online

GitHub Pages liefert nur Dateien aus. Für gemeinsames Spielen kommt ein kleiner Server hinzu, auf dem derselbe Kern läuft.
Bilder, Figuren und Töne bleiben auf GitHub Pages; der Server schickt nur Orte, Handlungen und den Stand der Runde.
**Vorgabe vom 30. Dezember 2026: Er darf nichts kosten.** Räume gibt es nur per Einladungslink, keine Konten, keine
gespeicherten Personendaten, vorgegebene Sätze statt freiem Chat. Damit entfallen zunächst die meisten Fragen zu
Datenschutz, Kindern und Moderation.

### Wie viele Personen in einem Raum?

**In der Nachtwache höchstens 25, denn so viele Plätze nennen die Quellen** (siehe »Wie es gerechnet wird«); im Beit HaMoked 22, dort
nennen sie keine Zahl. Gemessen wurde vorher mit mehr; Technik
ist also nicht die Grenze.

Gemessen am 30. Dezember 2026 mit `npm run lastprobe`: Jeder simulierte Mensch geht die halbe Zeit umher, wendet sich zweimal
in der Sekunde und drückt die Knöpfe der Wache. Server und Menschen liefen auf demselben Rechner; die Laufzeit durchs Internet
kommt also noch hinzu. Alle Bilder kamen alle 100 ms an, 99 % spätestens nach 125 ms, niemand wurde getrennt.

| Personen | Rechenzeit eines Kerns (Node / Cloudflare) | Speicher (Node) | gesendet insgesamt | je Gerät | Nachrichten an den Server |
| -------- | ------------------------------------------ | --------------- | ------------------ | -------- | ------------------------- |
| 8        | – / 1,8 %                                  | –               | 0,1 Mbit/s         | 1 kB/s   | 10 je Sekunde             |
| 50       | 3,7 % / 3,8 %                              | 87 MB           | 3 Mbit/s           | 7 kB/s   | 60 je Sekunde             |
| 100      | 4,6 % / 6,3 %                              | 93 MB           | 10 Mbit/s          | 12 kB/s  | 110 je Sekunde            |
| 150      | 6,1 % / 8,7 %                              | 96 MB           | 24 Mbit/s          | 20 kB/s  | 180 je Sekunde            |

Rechnen und Speicher sind also kein Hindernis, eng wird zuerst das Netz. »Cloudflare« heißt hier: dessen Laufzeitumgebung
`workerd` auf unserem Rechner, nicht das wirkliche Rechenzentrum.

**Zeichnen** (Paket 6.2, gemessen in der Stufe »Schnell«, alle stehen und gehen dicht beieinander am Tor Nikanor). Die
Rechenzeit gilt für unseren Rechner; ein echtes Telefon steht noch aus:

| Personen im Raum | Figuren insgesamt | Dreiecke je Bild | Rechenzeit je Bild | zum Vergleich, allein bei Tag |
| ---------------- | ----------------- | ---------------- | ------------------ | ----------------------------- |
| 1                | 24                | 304 000          | 6 ms               |                               |
| 8                | 31                | 329 000          | 9 ms               | Werktag im Hof: 439 000       |
| 50               | 73                | 578 000          | 8 ms               | Pessach im Hof: 534 000       |
| 100              | 123               | 715 000          | 9 ms               |                               |

Acht Personen zeichnen sich also leichter als ein gewöhnlicher Vormittag im Hof, fünfzig etwa so schwer wie Pessach. Ein
Gerät, das den Tag flüssig zeigt, sollte daher auch eine Nacht mit dreißig bis fünfzig Personen schaffen.

### Anbieter

Angaben aus den Unterlagen der Anbieter, nachgesehen am 30. Dezember 2026.

|                       | Cloudflare Durable Objects                                                                      | Oracle Always Free                                                                         | eigener Rechner                      |
| --------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------ |
| umsonst               | 100.000 Anfragen am Tag, 20 eingehende Nachrichten zählen als eine; 13.000 GB-s Laufzeit am Tag | 2 ARM-Kerne, 12 GB, 10 TB ausgehend im Monat                                               | alles                                |
| heißt für uns, am Tag | ein Raum rund um die Uhr mit 8 Personen; mit 50 etwa 9, mit 100 etwa 5, mit 150 etwa 3 Stunden  | rund um die Uhr, auch mit 150                                                              | solange er läuft                     |
| wird es zu viel       | Fehlermeldung bis Mitternacht UTC, keine Rechnung                                               | –                                                                                          | –                                    |
| Anmeldung             | ohne Kreditkarte                                                                                | mit Kreditkarte zur Prüfung                                                                | keine                                |
| Haken                 | Tagesgrenze                                                                                     | Maschinen, die sieben Tage kaum etwas tun, kann Oracle zurücknehmen; genau so liefe unsere | Rechner und Anschluss müssen reichen |
| Pflege                | keine; Adresse und Verschlüsselung sind dabei                                                   | Linux, Updates, eigene Adresse, Zertifikat                                                 | wie Oracle, dazu ein Tunnel          |

Quellen: Cloudflare [Preise](https://developers.cloudflare.com/durable-objects/platform/pricing/),
[Grenzen](https://developers.cloudflare.com/durable-objects/platform/limits/), [Anmeldung](https://workers.cloudflare.com/plans),
[Rechnen nur in der EU](https://developers.cloudflare.com/durable-objects/reference/data-location/);
Oracle [Always Free](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm),
[Fragen zur Anmeldung](https://www.oracle.com/cloud/free/faq/).

**Empfehlung: Cloudflare**, weil der Anfang mit zwei und acht Personen ist und dort nichts zu pflegen und nichts zu bezahlen
ist. Der Raum (`src/netz/raum.js`) kennt keinen Anbieter; beide Anschlüsse in `server/` sind klein und bestehen dieselben
Prüfungen. Ein Umzug zu Oracle bleibt jederzeit möglich, wenn regelmäßig hundert Personen zusammenkommen.

### Schlechtes Netz

Nachgestellt mit `werkzeuge/schlechtesnetz.mjs` (langsam, ruckelig, Lücken, Funkloch), geprüft mit `npm run test:leitung`,
`test:spiegel` und `test:gemeinsam`:

- **Funkloch:** Der Browser merkt es oft erst nach Minuten. Der Raum schickt aber mindestens jede Sekunde etwas: Nach 2,5 Sekunden
  Stille steht »das Netz stockt« da, nach 8 baut die Seite von selbst neu auf. Zwei Minuten lang wartet der Platz.
- **Verlorene Pakete** halten alles Folgende auf. Bei Lücken von 0,45 Sekunden alle 3 Sekunden standen die anderen vorher in 32
  von 240 Schritten still und sprangen über eine Elle; jetzt sieht man sie bis zu 0,7 Sekunden später, dafür in Bewegung (höchstens
  6 Schritte Stillstand, kein Sprung über eine halbe Elle). Die eigene Figur merkt nichts davon.
- **Geht es nicht,** steht im Kasten, warum, und ein Knopf versucht es erneut. Alles andere läuft ohne Server weiter.

### Schutz der kostenlosen Menge

Bei Cloudflare zählt jede Sekunde, in der ein Raum offen ist, und wird die Menge überschritten, geht bis Mitternacht UTC nichts mehr
([Preise](https://developers.cloudflare.com/durable-objects/platform/pricing/)). Darum wacht ein Pförtner (`server/pfoertner.mjs`):

| Grenze                                 | Wert               | danach                                            |
| -------------------------------------- | ------------------ | ------------------------------------------------- |
| Räume zugleich                         | 10                 | »Gerade sind alle Räume besetzt«                  |
| von derselben Internetadresse eröffnet | 4                  | Hinweis, einem beizutreten                        |
| Verbindungen je Adresse und Minute     | 60                 | eine Minute warten                                |
| Raumminuten am Tag                     | 1500 von rund 1690 | ab neun Zehnteln kein neuer Raum, am Ende Schluss |
| Anfragen am Tag                        | 90.000 von 100.000 | ebenso                                            |
| niemand im Raum tut etwas              | 30 Minuten         | Raum schließt, »Weiterwachen« öffnet ihn wieder   |

Die Zahlen stehen in `server/wrangler.jsonc`. **Was bleibt:** Wer mit einem eigenen Programm von vielen Adressen aus angreift, kann die
Tagesmenge trotzdem aufbrauchen. Dann ruht die gemeinsame Nachtwache bis Mitternacht UTC; Kosten entstehen im kostenlosen Tarif
nicht, und der Rest der Seite merkt nichts.

### Wie es gerechnet wird

- **Es gibt nur Plätze, die in den Quellen stehen,** zusammen 25. Alle Figuren sind immer da; wer eintritt, übernimmt eine, und wer
  geht oder verloren geht, gibt sie dem Programm zurück. Sein Platz bleibt zwei Minuten für ihn frei.

  | Platz                                                      | Menschen | Quelle                                                      |
  | ---------------------------------------------------------- | -------- | ----------------------------------------------------------- |
  | Am Parbar: einer wacht, einer sitzt zur Gesellschaft dabei | 2        | Tamid 27a; der Ort nach Raschi zu Sewachim 55b              |
  | Auf der Runde: Isch Har HaBajit, vor ihm die Fackeln       | 3        | Middot 1:2; dass zwei sie tragen und wer, ist Annahme       |
  | Die übrigen zwanzig Posten                                 | je 1     | Middot 1:1; »an jedem Ort einer allein«: Rosch zu Tamid 27a |

- Wer einen Raum eröffnet, wacht am Parbar; der Erste, den er einlädt, sitzt bei ihm. Macht jemand die Runde, tragen die nächsten
  zwei die Fackeln. Alle anderen bekommen einen eigenen Posten und erfahren, wo die anderen sind. »Wer da ist« nennt nur den Ort:
  Niemand verlässt seinen Posten, um einen anderen zu besuchen.
- Der Parbar ist der Posten hinter dem Haus des Kapporet: Sewachim 55b bezieht »zwei am Parbar« auf die kleine Öffnung dort, und
  Raschi sagt, dort hätten die zwei gestanden. Andere Meinungen (Ralbag, Metzudat David, Malbim; Rambam: überall Gruppen) stehen im
  Dienstblatt.
- Die Mitspieler heißen wie die Torhüter in I Chronik 9 und 26; einen eigenen Namen gibt niemand ein.
- **Kein Spieler straft einen anderen.** Ein Mensch als Isch Har HaBajit weckt einen eingeschlafenen Menschen nur.
- Das Gerät schickt Wünsche, nie Orte; der Raum rechnet mit denselben Mauern und Toren wie das Spiel allein.
- Nachrichten sind auf 160 Zeichen und 24 in der Sekunde begrenzt; wer nicht aufhört, wird getrennt. Verbinden kann man sich
  aus dem Browser nur von unserer Seite aus.

### Die Nacht im Beit HaMoked

Die zweite Art von Raum (`src/kern/rollen/mokedraum.js`; Dienstblatt »Nacht im Beit HaMoked«). Welche Art ein Raum ist, steht im Link:
`#raum=…` ist die Nachtwache, `#moked=…` die Nacht im Beit HaMoked. Beide laufen auf demselben Server; was sie unterscheidet, steht in
`src/netz/raumarten.js` (Server), `src/netz/spiegelarten.js` (Gerät) und `src/oberflaechen/erleben/raumart-….js` (Worte und Menüs).

| Platz                            | Menschen | Quelle                                                          |
| -------------------------------- | -------- | --------------------------------------------------------------- |
| Junger Kohen, schläft am Boden   | 17       | Tamid 1:1; Middot 1:8; die Zahl ist Annahme                     |
| Ältester des Beit Aw, auf Stufen | 4        | Tamid 1:1; Middot 1:8; die Zahl ist Annahme                     |
| Der mit den Schlüsseln           | 1        | Middot 1:9: hebt die Platte, schließt von innen, schläft darauf |

- Die Nacht dauert ungefähr sechs Minuten, die Uhr geht so lange schneller; vom Klopfen an geht sie wie sonst. Sind alle Menschen
  untergetaucht, kommt der Memune bald: Wann genau, wusste ohnehin niemand (Tamid 1:2). An den Festen und an Jom Kippur früher (Joma 1:8).
- Einer wacht zwischen den zwei Toren (Abaje, Tamid 26b); abgelöst wird »von Stunde zu Stunde« (Jachin zu Tamid 1:12). Wer nicht
  will, muss nicht: Dann wacht einer vom Programm. Bestraft wird niemand.
- Ehe er untergetaucht ist, betritt niemand den geweihten Teil (Middot 1:6; Joma 3:3); wer nicht untertaucht, lost nicht mit.
- Das Los ist hier im Haus (Mefaresch, Piskei Tosafot, Jachin); die Rolle »Kohen« für einen allein zeigt es nach Rambam in der Gasit.
- Tauchbad und Kleiderwechsel werden nicht gezeigt. Was mit einem geschieht, der in der Nacht unrein wird (Tamid 1:1), steht nur als Text im
  Dienstblatt.
- Am Schabbat und an Jom Kippur trägt niemand Fackeln (Rambam, Beit HaBechira 8:12).

Gerechnet mit 22 Menschen: ein Schritt höchstens wenige Millisekunden, je Gerät im Mittel 0,5 bis 2 kB in der Sekunde.

## So arbeiten die Agenten

1. **Leitung** (diese Sitzung) vergibt Pakete, führt zusammen und achtet darauf, dass keine zwei dieselbe Datei ändern.
2. **Bau-Agent** erledigt genau ein Paket in einer eigenen Kopie des Projekts.
3. **Quellen-Agent** vergleicht jedes Dienstblatt mit dem hebräischen Text. Er hat es nicht selbst geschrieben.
4. **Testpilger** und alle Prüfungen laufen. Danach sieht die Leitung sich die Bilder an.
5. **Leistungs-Agent** macht am Ende der Etappe nur eines: schneller.

Agenten verbrauchen dein Nutzungskontingent. Nach Etappe 1 wissen wir aus Erfahrung, wie viel ein Paket kostet, und
entscheiden dann, ob mehr zugleich sinnvoll sind. Agenten ersetzen keinen Gelehrten: Ich empfehle, die Dienstblätter vor
Etappe 5 einem Rav oder Kenner von Kodaschim vorzulegen.

## Der Grundgedanke: vom Punkt zum Kreis

Die Welt liegt um das Land, das Land um Jerusalem, Jerusalem um das Beit HaMikdasch, dieses um den Heichal, den Aron und
den Even HaSchetija (Tanchuma, Kedoschim 10; Joma 54b). Daraus folgt eine Regel für den ganzen Aufbau: **Der Ort
bestimmt, wer hier stehen und was hier geschehen darf** (Kelim 1:6–9). Rollen, Wachen, Zugang und Folgen hängen deshalb an
einer einzigen Ortstabelle (`src/mikdash/kedusha.js`). Herleitung und Rechenproben: [`ORT_DER_WELT.md`](ORT_DER_WELT.md).

## Entscheidungen, die bei dir liegen

Für den Start von Etappe 1 brauche ich davon noch keine. Ohne andere Antwort gilt der Vorschlag.

| Frage                                                 | Vorschlag                                                                                                                                                                          | Nötig vor   |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| Wie genau zeigen wir Schechita und Blutdienst?        | **Entschieden am 26. Dezember 2026:** wirklicher Ablauf, auch Schnitt, Sprengen an beide Seiten der Ecke, Bestreichen der Hörner, Schwingen, Mehl und Wein; würdig, ohne Schaulust | Etappe 5    |
| Sitzgelegenheiten am Kijor?                           | Nein, weil man dort im Stehen heiligt (Sewachim 19b) und in der Asara nicht sitzt (Joma 25a); dafür im Beit HaMoked. **Entschieden am 27. Dezember 2026: kein Sitzplatz**          | Paket 5.3 b |
| Soll der Kohen Gadol an Jom Kippur spielbar sein?     | Nein, nur begleiten. Kodesch HaKodaschim bleibt verhüllt, der Name wird nie gesprochen                                                                                             | Etappe 5    |
| Darf jeder jede Rolle wählen?                         | Ja, als Lernrolle; was die Rolle durfte, richtet sich nach der Halacha                                                                                                             | Etappe 5    |
| Welche Meinung gilt, wenn Quellen sich widersprechen? | Mischna mit Rambam; andere umschaltbar und benannt                                                                                                                                 | Etappe 5    |
| Erst Volk und Recht (7) oder erst Online (6)?         | **Entschieden am 30. Dezember 2026: 6 zuerst**                                                                                                                                     | Etappe 6    |
| Strafen und Krieg zeigen?                             | Gericht ganz, Schläge, Hinrichtung und Töten nur als Text                                                                                                                          | Etappe 7    |
| Server: Anbieter, Budget, wer darf mitspielen?        | **Budget entschieden: kostenlos.** Einladungslink ohne Konto; Anbieter: Cloudflare vorgeschlagen, siehe »Online«                                                                   | Etappe 6    |
| Künftiger Tempel: Aron, Jachin und Boas zeigen?       | Nur nennen und erklären; der Aron bleibt hinter der Parochet                                                                                                                       | Etappe 8    |
| Welche Aufnahmen und Porträts aus Azara dürfen mit?   | Nur mit geklärten Rechten; sonst Verweis auf Azara                                                                                                                                 | Etappe 8    |
