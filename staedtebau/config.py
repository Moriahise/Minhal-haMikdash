"""Standorte, Entwurfsparameter und Planungsannahmen (alle Richtwerte offen
gelegt; jede Änderung ändert die Pläne und wird über PLAN_VERSION sichtbar)."""
from __future__ import annotations

PLAN_VERSION = "1.1.0"
PIXEL_M = 10
FENSTER_PX = 480            # 4,8 x 4,8 km Planausschnitt
EPSG = 32636                # UTM 36N für alle Standorte

# --- Davidische Orte: Neugründung NEBEN dem Bodendenkmal -------------------
# Koordinaten der antiken Stätte aus Wikidata; die Ruine selbst bleibt als
# archäologischer Park unbebaut (Kernzone + Pufferzone).
DAVIDISCH = [
    {"id": "schaarajim", "name": "Scha'arajim", "he": "שַׁעֲרַיִם", "antik": "Khirbet Qeiyafa",
     "lon": 34.9575, "lat": 31.6963, "kern_m": 260, "ziel_ew": 24000, "regen_mm": 480,
     "bezug": "1 Sam 17,52 – befestigte Stadt über dem Ela-Tal, um 1000 v. Chr. datiert; "
              "die Gleichsetzung mit Scha'arajim und die Zuweisung an Davids Königtum "
              "(Garfinkel) sind in der Forschung umstritten."},
    {"id": "adullam", "name": "Adullam", "he": "עֲדֻלָּם", "antik": "Khirbet esh-Sheikh Madhkur",
     "lon": 35.003056, "lat": 31.654722, "kern_m": 280, "ziel_ew": 16000, "regen_mm": 500,
     "bezug": "1 Sam 22,1 – Höhle Adullam, Zuflucht Davids; 2 Sam 23,13."},
    {"id": "gat", "name": "Gat", "he": "גַּת", "antik": "Tell es-Safi / Tel Zafit",
     "lon": 34.846694, "lat": 31.699375, "kern_m": 450, "ziel_ew": 20000, "regen_mm": 430,
     "bezug": "1 Sam 21,11; 27,2–4 – David bei Achisch, König von Gat."},
    {"id": "ziklag", "name": "Ziklag", "he": "צִקְלַג", "antik": "Khirbet a-Ra'i (Kandidat)",
     "lon": 34.819278, "lat": 31.590988, "kern_m": 220, "ziel_ew": 18000, "regen_mm": 400,
     "bezug": "1 Sam 27,6; 30 – von Achisch an David gegeben. Die Lage ist ungeklärt "
              "(Vorschläge u. a. Khirbet a-Ra'i, Tel Sera', Tel Halif); hier als Arbeitsannahme."},
    {"id": "beerscheba", "name": "Be'er Scheva ha-Atika", "he": "בְּאֵר שֶׁבַע", "antik": "Tel Be'er Sheva",
     "lon": 34.840833, "lat": 31.244722, "kern_m": 300, "ziel_ew": 20000, "regen_mm": 200,
     "bezug": "2 Sam 24,2.7 – Südgrenze der Volkszählung Davids („von Dan bis Beerscheba“)."},
    {"id": "engedi", "name": "En Gedi", "he": "עֵין גֶּדִי", "antik": "Tel Goren",
     "lon": 35.388469, "lat": 31.45999, "kern_m": 200, "ziel_ew": 6000, "regen_mm": 70,
     "bezug": "1 Sam 24,1 – Bergfesten von En Gedi. Naturschutzgebiet und Steilstufe "
              "begrenzen die Bebaubarkeit stark."},
]

# --- Davidische Orte in Judäa und Samaria (Westjordanland) -------------------
# Auf Wunsch des Auftraggebers aufgenommen. Status, Eigentum und bestehende
# Nutzung sind dort nicht geprüft; jeder Plan trägt diesen Hinweis.
# Hebron (Tel Rumeida) ist bewusst nicht enthalten: Der Tell liegt mitten in der
# bestehenden Großstadt; im Umkreis gibt es kein freies Land für eine Neugründung.
HINWEIS_JS = ("Der Standort liegt in Judäa und Samaria (Westjordanland). Der völker- und "
              "planungsrechtliche Status (Gebiete A/B/C), Eigentumsverhältnisse und bestehende "
              "Nutzungen sind nicht geprüft; bestehende Ortschaften bleiben im Entwurf unangetastet.")
DAVIDISCH += [
    {"id": "keila", "name": "Keila", "he": "קְעִילָה", "antik": "Khirbet Qila",
     "lon": 35.003044, "lat": 31.616294, "kern_m": 220, "ziel_ew": 15000, "regen_mm": 480,
     "bezug": "1 Sam 23,1–13 – David befreit Keila von den Philistern.", "hinweis": HINWEIS_JS},
    {"id": "sif", "name": "Sif", "he": "זִיף", "antik": "Tel Zif",
     "lon": 35.13514, "lat": 31.47475, "kern_m": 220, "ziel_ew": 14000, "regen_mm": 350,
     "bezug": "1 Sam 23,14–24; 26,1–2 – David in der Wüste Sif.", "hinweis": HINWEIS_JS},
    {"id": "maon", "name": "Maon", "he": "מָעוֹן", "antik": "Khirbet Ma'in",
     "lon": 35.133839, "lat": 31.409448, "kern_m": 220, "ziel_ew": 12000, "regen_mm": 300,
     "bezug": "1 Sam 23,24–25; 25,2 – Wüste Maon; Nabal und Abigajil im benachbarten Karmel "
              "(Khirbet al-Karmil, 1,5 km nördlich).", "hinweis": HINWEIS_JS},
    {"id": "tekoa", "name": "Tekoa", "he": "תְּקוֹעַ", "antik": "Khirbet Tuqu'",
     "lon": 35.21129, "lat": 31.63285, "kern_m": 220, "ziel_ew": 12000, "regen_mm": 350,
     "bezug": "2 Sam 14,2 – die kluge Frau aus Tekoa; 2 Sam 23,26 – Ira aus Tekoa, einer der Helden Davids.",
     "hinweis": HINWEIS_JS},
    {"id": "baal_hazor", "name": "Baal-Hazor", "he": "בַּעַל חָצוֹר", "antik": "Tell Asur (Berg Hazor)",
     "lon": 35.28361, "lat": 31.98, "kern_m": 250, "ziel_ew": 10000, "regen_mm": 650,
     "bezug": "2 Sam 13,23 – Schafschur Absaloms bei Baal-Hazor in Samaria; höchster Berg des "
              "samarischen Berglands (1.016 m).", "hinweis": HINWEIS_JS},
]

# --- Zwei Städte nach Bildern des Auftraggebers -------------------------------
# Eigenes Leitbild: ein großer Bau in der Mitte, dafür ein weiterer Kern und eine
# breitere Hauptachse. such_px: größeres Suchfenster, weil um beide Stätten wenig
# freies Land liegt; hangfuss_m: bevorzugter Abstand zur Felswand; richtung: nur auf
# dieser Seite der Stätte (Grad, 0 = Osten, 90 = Norden).
# Jericho: »Verflucht sei, wer diese Stadt baut« (Jehoschua 6,26). Baraita: weder
# Jericho unter dem Namen einer anderen Stadt noch eine andere Stadt unter dem Namen
# Jericho (Sanhedrin 113a; Tosefta Sanhedrin 14). Darum bleibt der alte Hügel frei,
# und die neue Stadt trägt nur den Namen der Ebene (Dewarim 34,3) als Arbeitstitel.
DAVIDISCH += [
    {"id": "jericho", "name": "Bik'at Jericho (Arbeitstitel)", "he": "בִּקְעַת יְרֵחוֹ", "antik": "Tell es-Sultan",
     "lon": 35.4442, "lat": 31.8712, "kern_m": 260, "ziel_ew": 16000, "regen_mm": 160,
     "such_px": 1200, "max_m": 5600, "hangfuss_m": 800, "richtung": (90, 130),
     "leitbild": {"art": "palmen", "kern_m": 200, "achse_m": 46, "achse_grad": 263, "garten_m": 240,
                  "geschosse_max": 3},
     "bezug": "2 Sam 10,5 – David: »Bleibt in Jericho, bis euer Bart wächst«; Dewarim 34,3 – die Ebene von Jericho, "
              "die Palmenstadt. Der alte Hügel bleibt unbebaut, und die neue Stadt heißt nicht Jericho "
              "(Jehoschua 6,26; Sanhedrin 113a).", "hinweis": HINWEIS_JS},
    {"id": "massada", "name": "Massada", "he": "מְצָדָה", "antik": "Massada, Bergfestung",
     "lon": 35.3537, "lat": 31.3157, "kern_m": 650, "ziel_ew": 14000, "regen_mm": 45,
     "such_px": 760, "min_m": 1900, "max_m": 2900, "hangfuss_m": 700, "richtung": (20, 100), "zufahrt_ost": True,
     "leitbild": {"art": "terrassen", "kern_m": 200, "achse_m": 28, "kreisel_band": 2, "achse_gegen_ruine": True,
                  # Die Synagoge auf der obersten Terrasse (65 m) überragt jedes Haus (Orach Chajim 150:2)
                  "boden_max_m": 42},
     "bezug": "1 Sam 24,1 – David in den Bergfesten von En Gedi. Ob eine davon Massada war, ist nicht belegt. "
              "Die Festung selbst (Nationalpark, Welterbe) bleibt unberührt.",
     "hinweis": "Die Daten enthalten den Nationalpark, nicht aber das große Naturschutzgebiet Wüste Juda. "
                "Ob hier gebaut werden dürfte, ist nicht geprüft."},
]

# --- Hauptstädte der Stammesanteile (Jecheskel 48) -----------------------------
# Jecheskel nennt nur eine Stadt mit Namen (48,35). Dass jeder Anteil eine Hauptstadt
# bekommt, ist eine Vorgabe des Auftraggebers; die Auswahl der Orte ist ein Vorschlag:
# ein Ort der Schrift mit bekannter Stätte im Streifen, möglichst mit Bezug zu David.
# Drei Anteile haben schon eine Stadt (Baal-Hazor, Beerscheba, Arava). richtung hält die
# neue Stadt innerhalb ihres Streifens. osm: eigener Extrakt für Orte außerhalb Israels.
HINWEIS_AUSLAND = ("Der Standort liegt heute {}. Der Entwurf folgt allein den Grenzen der Weissagung (Jecheskel 47–48) "
                   "und sagt nichts über heutige Staaten, Eigentum oder Status; bestehende Orte bleiben im Entwurf "
                   "unangetastet. Naturschutz und Baurecht sind nicht geprüft.")
_LIBANON, _SINAI = HINWEIS_AUSLAND.format("im Libanon"), HINWEIS_AUSLAND.format("in Ägypten (Sinai)")
DAVIDISCH += [
    {"id": "lewo_chamat", "name": "Lewo Chamat", "he": "לְבוֹא חֲמָת", "antik": "Labweh (wahrscheinlich)",
     "lon": 36.352392, "lat": 34.197317, "kern_m": 300, "ziel_ew": 18000, "regen_mm": 280, "osm": "lebanon",
     "such_px": 1000, "max_m": 4000,
     "bezug": "1 Chr 13,5 – David versammelt ganz Israel bis Lewo Chamat; Jecheskel 47,20 und 48,1 – Nordgrenze. "
              "Hauptstadt im Anteil Dan. Die Gleichsetzung mit Labweh ist wahrscheinlich, nicht sicher.",
     "hinweis": _LIBANON},
    {"id": "berotai", "name": "Berotai", "he": "בֵּרֹתַי", "antik": "Brital (Vorschlag)",
     "lon": 36.150833, "lat": 33.935278, "kern_m": 300, "ziel_ew": 18000, "regen_mm": 450, "osm": "lebanon",
     "such_px": 1000, "max_m": 4000,
     "bezug": "2 Sam 8,8 – David nimmt Erz aus Betach und Berotai; Jecheskel 47,16 – Berota an der Nordgrenze. "
              "Hauptstadt im Anteil Ascher. Die Lage bei Brital (Bereitan) ist ein Vorschlag der Forschung.",
     "hinweis": _LIBANON},
    {"id": "neu_naftali", "name": "Ir Naftali (Arbeitstitel)", "he": "עִיר נַפְתָּלִי", "antik": "Kamid el-Loz (Kumidi)",
     "lon": 35.818611, "lat": 33.618333, "kern_m": 350, "ziel_ew": 18000, "regen_mm": 600, "osm": "lebanon",
     "such_px": 1000, "max_m": 4000,
     "bezug": "Hauptstadt im Anteil Naftali (Jecheskel 48,3–4). Kumidi ist als Stadt der Bronzezeit ausgegraben, in der "
              "Schrift aber nicht genannt; darum trägt die neue Stadt den Namen des Stammes.",
     "hinweis": _LIBANON},
    {"id": "awel_bet_maacha", "name": "Awel Bet Maacha", "he": "אָבֵל בֵּית מַעֲכָה", "antik": "Tell Abil el-Qameh",
     "lon": 35.581007, "lat": 33.258051, "kern_m": 300, "ziel_ew": 18000, "regen_mm": 700, "osm": "lebanon",
     "such_px": 900, "max_m": 3500, "richtung": (180, 360),
     "bezug": "2 Sam 20,14–22 – die kluge Frau rettet die Stadt, »eine Stadt und Mutter in Israel« (20,19). "
              "Hauptstadt im Anteil Menasche."},
    {"id": "chazor", "name": "Chazor", "he": "חָצוֹר", "antik": "Tel Chazor",
     "lon": 35.569167, "lat": 33.018333, "kern_m": 550, "ziel_ew": 20000, "regen_mm": 500,
     "such_px": 900, "max_m": 3500, "richtung": (190, 350),
     "bezug": "Jehoschua 11,10 – einst das Haupt aller jener Königreiche; 1 Kön 9,15 – von Schlomo ausgebaut. "
              "Hauptstadt im Anteil Efrajim. Die Grabung (Welterbe) bleibt unbebaut."},
    {"id": "jisreel", "name": "Jisreel", "he": "יִזְרְעֶאל", "antik": "Tel Jisreel",
     "lon": 35.327953, "lat": 32.557853, "kern_m": 350, "ziel_ew": 20000, "regen_mm": 430,
     "such_px": 900, "max_m": 3500,
     "bezug": "1 Sam 29,1 – Israel lagert an der Quelle bei Jisreel, David wird dort zurückgeschickt; "
              "Hoschea 2,2.24–25 – »groß ist der Tag von Jisreel«. Hauptstadt im Anteil Reuven."},
    {"id": "jerachmeel", "name": "Ir ha-Jerachmeeli (Arbeitstitel)", "he": "עִיר הַיְּרַחְמְאֵלִי",
     "antik": "Tel Jerucham (Tel Rachma)",
     "lon": 34.904636, "lat": 30.985131, "kern_m": 250, "ziel_ew": 15000, "regen_mm": 110,
     "such_px": 900, "max_m": 3500, "richtung": (180, 360),
     "bezug": "1 Sam 27,10; 30,29 – David sendet von der Beute an die Städte des Jerachmeeli. "
              "Hauptstadt im Anteil Jissachar. Die Verbindung mit Jerucham stützt sich nur auf den Klang des Namens."},
    {"id": "kadesch", "name": "Kadesch Barnea", "he": "קָדֵשׁ בַּרְנֵעַ", "antik": "Tell el-Qudeirat",
     "lon": 34.422222, "lat": 30.648333, "kern_m": 300, "ziel_ew": 12000, "regen_mm": 60, "osm": "egypt",
     "such_px": 900, "max_m": 3500, "richtung": (0, 180),
     "bezug": "Jecheskel 48,28 – die Grenze Gads geht bis zu den Wassern von Meriwat Kadesch; Bemidbar 34,4. "
              "Hauptstadt im Anteil Gad.",
     "hinweis": _SINAI},
]
# Von Norden nach Süden (48,1–7; 48,23–28)
HAUPTSTAEDTE = {"Dan": "lewo_chamat", "Ascher": "berotai", "Naftali": "neu_naftali", "Menasche": "awel_bet_maacha",
                "Efrajim": "chazor", "Reuven": "jisreel", "Jehuda": "baal_hazor", "Binjamin": "beerscheba",
                "Schimon": "ramot_negev", "Jissachar": "jerachmeel", "Sevulun": "neu_arava", "Gad": "kadesch"}

# --- Suchräume für völlig neue Städte (Standort wird berechnet) ------------
SUCHRAEUME = [
    {"id": "neu_negev_nord", "name": "Ir David ha-Negev (Arbeitstitel)", "he": "עִיר דָּוִד הַנֶּגֶב",
     "bbox": (34.86, 31.26, 35.08, 31.40), "ziel_ew": 30000, "regen_mm": 230,
     "bezug": "Neugründung im nördlichen Negev zwischen Beerscheba und Arad."},
    {"id": "neu_lachisch", "name": "Kirjat Lachisch (Arbeitstitel)", "he": "קִרְיַת לָכִישׁ",
     "bbox": (34.72, 31.48, 34.92, 31.60), "ziel_ew": 28000, "regen_mm": 380,
     "bezug": "Neugründung im Lachisch-Hügelland der südlichen Schefela."},
    {"id": "neu_arava", "name": "Neve Arava (Arbeitstitel)", "he": "נְוֵה עֲרָבָה",
     "bbox": (35.08, 30.78, 35.26, 30.98), "ziel_ew": 12000, "regen_mm": 45,
     "bezug": "Oasenstadt in der nördlichen Arava mit vollständigem Wasserkreislauf."},
    {"id": "ramot_negev", "name": "Ramot Negev (Arbeitstitel)", "he": "רָמוֹת נֶגֶב",
     "bbox": (34.655, 31.012, 34.80, 31.115), "ziel_ew": 15000, "regen_mm": 100,
     "bezug": "1 Sam 30,27 – David sendet von der Beute auch nach Ramot Negev; der alte Ort ist nicht gefunden. "
              "Hauptstadt im Anteil Schimon. In der Nähe wird der Brunnen Rechowot vermutet (Bereschit 26,22); "
              "dort ist aber alles Land geschützt oder gesperrt."},
]

GRUENDUNGSFOLGE = ["schaarajim", "neu_negev_nord", "adullam", "keila", "gat",
                   "neu_lachisch", "sif", "ziklag", "maon", "beerscheba", "tekoa",
                   "neu_arava", "baal_hazor", "engedi", "jericho", "massada",
                   "jisreel", "chazor", "awel_bet_maacha", "ramot_negev", "jerachmeel",
                   "neu_naftali", "berotai", "lewo_chamat", "kadesch"]

# --- Geländeregeln ----------------------------------------------------------
HANG_TABU = 30.0            # % – darüber keine Bebauung
HANG_TERRASSE = 15.0        # % – darüber nur Terrassenbauweise
WADI_EINZUG_KM2 = 0.30      # ab diesem Einzugsgebiet gilt eine Rinne als Wadi
WADI_PUFFER_M = 40
DENKMAL_PUFFER_M = 150
FUNDSTELLE_RADIUS_M = 120   # jede weitere katalogisierte Fundstelle (aus Seker)
VERDACHT_RADIUS_M = 60      # Seker-Kandidaten mit hohem Index: Vorerkundung

# --- Stadtgeometrie ---------------------------------------------------------
HOEHEN_GEWICHT = 5.0        # 1 m Höhenunterschied zählt wie 5 m Weg -> Ringe folgen dem Hang
KERN_RADIUS = 95.0
RING_ABSTAND = 72.0
MAX_RINGE = 17
HAUPTACHSEN = 6
STRASSE = {"ring": 12, "hauptring": 18, "radial": 8, "achse": 16}

# Zone -> (GRZ, Geschosse, Wohnanteil, Gebäudelänge, Gebäudetiefe)
ZONEN = {
    "misch": (0.45, 5, 0.65, 36, 14),
    "wohnen_hoch": (0.38, 4, 1.0, 30, 13),
    "wohnen_mittel": (0.34, 3, 1.0, 24, 12),
    "wohnen_niedrig": (0.30, 2, 1.0, 14, 11),
    "gewerbe": (0.40, 3, 0.0, 48, 22),
    "gemeinbedarf": (0.28, 2, 0.0, 40, 18),
}
ZONEN_NAME = {
    "zentrum": "Zentrum / Stadtplatz", "misch": "Arkadenring (Mischnutzung)",
    "wohnen_hoch": "Wohnen, Terrassenhäuser (4 G.)", "wohnen_mittel": "Wohnen, Stadthäuser (3 G.)",
    "wohnen_niedrig": "Wohnen, Hofhäuser (2 G.)", "gewerbe": "Gewerbe / Technologie",
    "gemeinbedarf": "Quartierszentrum (Schule, Synagoge, Mikwe)", "park": "Quartierspark",
    "gruen": "Landschaftsraum", "wald": "Wald (Bestand)", "archaeologie": "Archäologischer Park",
    "bestand": "Bestehende Bebauung",
}

# --- Planungsannahmen (Richtwerte, keine Normen) ----------------------------
ANNAHMEN = {
    "haushalt_personen": 3.4, "bgf_je_we_m2": 110, "bgf_je_arbeitsplatz_m2": 35,
    "wasser_m3_je_ew_jahr": 90, "abwasser_rueckgewinnung": 0.65, "abfluss_beiwert": 0.7,
    "strom_kwh_je_ew_jahr": 4500, "pv_kwh_je_kwp": 1700, "pv_m2_je_kwp": 5.5,
    "dach_nutzbar": 0.5, "freiraum_ziel_m2_je_ew": 10, "ew_je_grundschule": 4500,
    "ew_je_kita_gruppe": 700, "ew_je_synagoge": 1500, "erwerbsquote": 0.42,
}
