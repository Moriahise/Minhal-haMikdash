# Plan: Vom Lernmodell zum begehbaren Mikdash

Stand: 25. Dezember 2026. Die Arbeitspakete für die Agenten stehen in [`AUFTRAEGE.md`](AUFTRAEGE.md).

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

|     | Etappe                            | Danach kannst du                                                                              |
| --- | --------------------------------- | --------------------------------------------------------------------------------------------- |
| 1   | **Neue Oberfläche und Echtzeit**  | alles über Aufklappmenüs im Vollbild bedienen; in Echtzeit zusehen; auf deinen Geräten messen |
| 2   | **Kern, Hindernisse, Testpilger** | frei zu Fuß durch das Mikdash gehen, ohne durch Mauern zu laufen                              |
| 3   | **Erste Rolle: Nachtwache**       | als Levi Wache stehen; der Isch Har HaBajit kommt mit Fackeln                                 |
| 4   | **Realismus**                     | sehen und hören: Fackellicht, Schatten, Gesichter, Stoffe, Tiere, eingerichtete Kammern       |
| 5   | **Weitere Rollen, Zugang, Opfer** | Pilger, Kohen, Sänger, Torhüter; ein ganzer Tag aus einer Rolle                               |
| 6   | **Gemeinsam online**              | mit eingeladenen Personen dieselbe Nachtwache erleben                                         |
| 7   | **Ausbau**                        | Feste, Jerusalem und Land zu Fuß, weitere Quellenansichten                                    |
| 8   | **Welt des künftigen Tempels**    | Haus, Stadt mit zwölf Toren, Wasser und Land nach Jecheskel begehen; neue Städte und Synagoge |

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
Malbim zu Jecheskel, »Zurat HaBajit« (Autor des Tosafot Jom Tow) und »Mischkenei Eljon« (Ramchal).

Dienste gibt es dort nur, soweit Quellen sie tragen. Die Opfer in 45:18–25 weichen von der Tora ab, und die Gemara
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

**Reihenfolge in Etappe 8:** Weltenwahl und Quellenstufen · Haus und Höfe nach Jecheskel · Stadt mit zwölf Toren · Wasser und
Land mit den Anteilen der Stämme (47–48) · eine Stadt der Blaupause als Probe, dann die übrigen · Synagoge.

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

GitHub Pages liefert nur Dateien aus. Für gemeinsames Spielen kommt ein kleiner Server hinzu, auf dem derselbe Kern läuft;
er kostet laufend Geld und braucht Pflege. Anbieter und Preis vergleichen wir erst zu Etappe 6. Vorschlag für den Anfang:
Räume nur per Einladungslink, keine Konten, keine gespeicherten Personendaten, vorgegebene Sätze statt freiem Chat.
Damit entfallen zunächst die meisten Fragen zu Datenschutz, Kindern und Moderation.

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

| Frage                                                                 | Vorschlag                                                                                              | Nötig vor |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | --------- |
| Wie genau zeigen wir Schechita und Blutdienst? Bisher nur angedeutet. | Alle Schritte, Orte, Geräte und Handgriffe vollständig; der Schnitt und das Blut selbst nur angedeutet | Etappe 5  |
| Soll der Kohen Gadol an Jom Kippur spielbar sein?                     | Nein, nur begleiten. Kodesch HaKodaschim bleibt verhüllt, der Name wird nie gesprochen                 | Etappe 5  |
| Darf jeder jede Rolle wählen?                                         | Ja, als Lernrolle; was die Rolle durfte, richtet sich nach der Halacha                                 | Etappe 5  |
| Welche Meinung gilt, wenn Quellen sich widersprechen?                 | Mischna mit Rambam; andere umschaltbar und benannt                                                     | Etappe 5  |
| Server: Anbieter, Budget, wer darf mitspielen?                        | Einladungslink ohne Konto                                                                              | Etappe 6  |
| Künftiger Tempel: Aron, Jachin und Boas zeigen?                       | Nur nennen und erklären; der Aron bleibt hinter der Parochet                                           | Etappe 8  |
| Welche Aufnahmen und Porträts aus Azara dürfen mit?                   | Nur mit geklärten Rechten; sonst Verweis auf Azara                                                     | Etappe 8  |
