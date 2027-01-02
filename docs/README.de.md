
[![hacs_badge](https://img.shields.io/badge/HACS-Custom-orange.svg)](https://github.com/hacs/integration)
[![HACS validation](https://img.shields.io/github/actions/workflow/status/jayjojayson/flexible-weather-card/validate.yml?label=HACS%20Validation)](https://github.com/jayjojayson/flexible-weather-card/actions?query=workflow%3Avalidate)
![Downloads](https://img.shields.io/github/downloads/jayjojayson/flexible-weather-card/total?label=Downloads&color=blue) 
[![GitHub release](https://img.shields.io/github/release/jayjojayson/flexible-weather-card?include_prereleases=&sort=semver&color=blue)](https://github.com/jayjojayson/flexible-weather-card/releases/)
[![README EN](https://img.shields.io/badge/README-English-blue?logo=readme&logoColor=white)](../README.md)
[![Support](https://img.shields.io/badge/%20-Support%20Me-steelblue?style=flat&logo=paypal&logoColor=white)](https://www.paypal.me/quadFlyerFW)
![stars](https://img.shields.io/github/stars/jayjojayson/flexible-weather-card)


---

# 🌤️ Flexible Weather Card

Die **Flexible Weather Card** ist eine frei gestaltbare Wetter-Card für Home Assistant. Statt eines festen Layouts bekommst du einen **Layout-Designer** in einem Popup-Fenster: Zieh die Wetterelemente, die du möchtest, aus einer Palette auf ein Raster, verschiebe sie, ändere ihre Größe und stell jedes Element einzeln ein – ganz ohne YAML.

Die Card nutzt die Wetter-Integrationen, die du in Home Assistant schon hast (z. B. DWD, Met.no, OpenWeatherMap, Sonne, Mond, DWD-Wetterwarnungen, Meteoalarm). Fehlt etwas, kann sie die Daten stattdessen aus dem Internet laden (Open-Meteo für das Wetter, Bright Sky für DWD-Warnungen) – oder sie berechnet sie (Sonnen- und Mondstand).

Deutsch, Englisch und Französisch sind enthalten – siehe [Übersetzungen](#übersetzungen).

Wenn dir die Card gefällt, freue ich mich über einen Stern ⭐. 🤗

**📖 Dokumentation:** [**Online-Dokumentation**](https://jayjojayson.github.io/flexible-weather-card/de.html) ([English](https://jayjojayson.github.io/flexible-weather-card/)) · [Elemente](elements.de.md) · [Farbskalen](color-scales.md) (englisch) · [Changelog](CHANGELOG.de.md) · [Installation](#installation) · [Layout-Designer](#der-layout-designer) · [Konfiguration](#konfiguration) · [Fehlerbehebung](#fehlerbehebung) · [Übersetzungen](#übersetzungen)

### ✨ Neu in v2.9
- **Regen-Auswertung** – das Element *Niederschlag* zeigt Regen heute, diese Woche, diesen Monat und dieses Jahr, im Vergleich zum vorigen Zeitraum und mit Balken zum Durchblättern. Per Umschalter oben rechts wechselst du zwischen Regenmesser und Auswertung
- **Warnungen mit Gebieten und Link** – Region, betroffene Gebiete, Absender und ein Knopf zur offiziellen Seite; NINA funktioniert auch ab Home Assistant 2026.11 wieder
- **Eigene Temperaturskala** – Minimum und Maximum für Thermometer und Ring festlegen, für die ganze Card oder je Element
- **Aufgeräumter Karten-Editor** – Sensoren nach Themen sortiert, weitere Felder folgen erst bei Bedarf

### ✨ Neu in v2.8
- **Regensensor für 3D Wetter und Wettermännchen** – den eigenen Sensor direkt im Element wählen; misst ein Sensor für die Regenstärke Regen, regnet es sofort auch in der Szene
- **Regenmelder (nass / trocken)** – im Karten-Editor eintragen, und die ganze Card weiß, ob es gerade regnet
- **Regen in der Grafik** – der gemessene Regen neben Wind, Luftfeuchte und Luftdruck
- **Aufgeräumter Designer** – die Datenquellen stehen jetzt in einer aufklappbaren Box ganz am Ende der Eigenschaften

### ✨ Neu in v2.7
- **16 neue Ansichten** – fast jedes Element hat jetzt ein zweites Aussehen, im Designer über zwei Knöpfe (*Darstellung*) wählbar: *Titel & Datum* als Uhr, *Temperatur*, *Pollenflug* und *Messwert* als Ringe, *Min / Max* als Tageskurve, *Niederschlag* als Regenverlauf („Regen ab 18:00“), *UV-Index* als Sonne mit zwölf Strahlen, *Solarstrahlung* als Solarmodul, *Sonnenstand* als Horizont, *Sonnenauf- & -untergang* als Tagesuhr, *Mond* als Mondwoche, der *Verlauf* als Säulen, *Warnungen* und *Wetterbericht* als Karten, das *Regenradar* als runder Radarschirm und die *Entität* als Taste
- **66 Vorlagen** – sortiert nach Größe (klein, mittel, groß, Dashboards) und Thema, mit Live-Vorschau
- **Sichtweite in Farbe** – ein neuer Schalter macht aus Entfernungsskala und Landschaft eine farbige Szene mit Himmel, Sonne bzw. Mond und Wiese
- **Interaktionen für jedes Element** – eigene Aktionen für Klick, Doppelklick und langen Klick, z. B. ein anderes Dashboard öffnen, ein Licht schalten oder ein Skript starten
- **Datenquellen auf einen Blick** – sieh für jeden Wert, ob er vom eigenen Sensor, von der Wetter-Entität oder einem Online-Dienst kommt, mit Link zur Quelle
- **Frischere Standardansichten** – zarter Schein in der Farbe des Werts, Höchst- und Tiefstwert bei der Temperatur, Windsektor, Farbband in der Stundenvorhersage und mehr
- **Deine Layouts bleiben, wie sie sind** – Anordnung, Größen und Optionen ändern sich nicht; der Schein lässt sich abschalten
- **Fehlerbehebungen** – unter anderem für Vorhersagen, die sich nicht abonnieren lassen, und mehrere Werte in einer flachen Kachel

Alles im Detail: [CHANGELOG.de.md](CHANGELOG.de.md)

## Screenshots

<img width="100%" src="img/de/dashboard-views.png" alt="Dashboard mit den neuen Ansichten"><br><sub><b>Neue Ansichten in v2.7</b> – Uhr, Ringe, Sonnenstrahlen, Regenverlauf, Solarmodul, Säulen, Horizont und Mondwoche in einem Dashboard</sub>

<table>
  <tr>
    <td width="50%"><img width="100%" src="../images/earth-globe.png" alt="3D Erde: Kugel mit Satellitenwolken, Tag und Nacht"><br><sub><b>3D Erde</b> – echte Satellitenwolken, Tag-/Nachtgrenze und Stadtlichter</sub></td>
    <td width="50%"><img width="100%" src="../images/earth-zoom-night.png" alt="3D Erde nachts herangezoomt mit Regenradar"><br><sub><b>3D Erde, herangezoomt</b> – Regenradar über Europa bei Nacht, dein Standort markiert</sub></td>
  </tr>
  <tr>
    <td width="50%"><img width="100%" src="../images/earth-wind.png" alt="3D Erde mit Windströmen"><br><sub><b>3D Erde mit Windströmen</b> – Luftströmungen mit Richtung und Stärke (heller / gelb / orange = stärker; Beispieldaten)</sub></td>
    <td width="50%"></td>
  </tr>
  <tr>
    <td><img width="100%" src="../images/weather3d-sunny.png" alt="3D Wetter an einem sonnigen Tag"><br><sub><b>3D Wetter</b> – sonnig, Sonnenstrahlen drehen sich langsam</sub></td>
    <td><img width="100%" src="../images/weather3d-rain.png" alt="3D Wetter bei Regen in der Dämmerung"><br><sub><b>3D Wetter</b> – Regen bei Sonnenuntergang, Pfützen, Licht im Haus</sub></td>
  </tr>
  <tr>
    <td><img width="100%" src="../images/weather3d-evening.png" alt="3D Wetter am Abend mit Windsack"><br><sub><b>3D Wetter</b> – Abend mit Windsack, Herbstbäume</sub></td>
    <td><img width="100%" src="../images/sun-dome.png" alt="Sonnenstand 3D mit Insel"><br><sub><b>Sonnenstand 3D</b> – Sonnenbahn in der Kuppel mit der 3D-Insel und Wetterwerten</sub></td>
  </tr>
  <tr>
    <td><img width="100%" src="../images/current-weather.png" alt="Aktuelles Wetter als Wetterszene"><br><sub><b>Aktuelles Wetter</b> als animierte Wetterszene</sub></td>
    <td><img width="100%" src="../images/hourly-forecast.png" alt="Stundenvorhersage"><br><sub><b>Stundenvorhersage</b> mit Temperaturkurve, Regen und Wind</sub></td>
  </tr>
  <tr>
    <td><img width="100%" src="../images/weatherman.png" alt="Wettermännchen in der Wetterszene"><br><sub><b>Wettermännchen</b> – zieht sich nach der (gefühlten) Temperatur an, in der Wetterszene mit Werten</sub></td>
    <td><img width="100%" src="../images/wind-windsock.png" alt="Wind als Windsack"><br><sub><b>Wind als Windsack</b> – vom Wind gestreckt, Kompass am Boden</sub></td>
  </tr>
  <tr>
    <td colspan="2"><img width="100%" src="../images/weatherman-rules.png" alt="Wettermännchen: Mütze, Schal und Haare im Wind, traurig bei Schmuddelwetter, geschlossener Schirm"><br><sub><b>Wettermännchen</b> – Mütze und Lachen unter 10 °C, Schal und Haare wehen im Wind, Schmuddelwetter macht traurig, geschlossener Schirm, wenn Regen wahrscheinlich ist</sub></td>
  </tr>
  <tr>
    <td><img width="100%" src="../images/hourly-sun.png" alt="Stundenvorhersage mit Sonnenauf- und -untergang"><br><sub><b>Stundenvorhersage</b> mit Sonnenauf- und -untergang – die Uhrzeit ersetzt die nächstliegende Stunde</sub></td>
    <td width="50%"><img width="100%" src="../images/visibility-scale.png" alt="Sichtweite als Entfernungsskala"><br><sub><b>Sichtweite als Entfernungsskala</b> – Wahrzeichen leuchten bis zur Sichtgrenze, dahinter verschwinden sie im Dunst</sub></td>
  </tr>
  <tr>
    <td colspan="2"><img width="100%" src="img/de/visibility-color.png" alt="Sichtweite mit eingeschalteter farbiger Darstellung"><br><sub><b>Sichtweite in Farbe</b> – der Schalter <i>Farbige Darstellung</i> bringt Himmel, Sonne und Wahrzeichen in natürlichen Farben in beide Ansichten</sub></td>
  </tr>
</table>

<table>
  <tr>
    <td width="36%"><img width="100%" src="../images/card-standard.png" alt="Vorlage Standard"><br><sub>Vorlage <b>Standard</b></sub></td>
    <td width="36%"><img width="100%" src="../images/card-detailed.png" alt="Vorlage Ausführlich"><br><sub>Vorlage <b>Ausführlich</b></sub></td>
    <td width="28%"><img width="100%" src="../images/card-compact.png" alt="Vorlage Kompakt"><br><sub>Vorlage <b>Kompakt</b></sub></td>
  </tr>
</table>

<img src="../images/designer.png" alt="Der Layout-Designer">
<sub><b>Layout-Designer</b> – Elemente aus der Palette auf das Raster ziehen, die Größe ändern und rechts jede Option einstellen, mit Live-Vorschau</sub>

## Funktionen
- ### 🧩 **Layout-Designer** – Popup-Fenster mit Drag & Drop, Größenänderung, Live-Vorschau, Rückgängig, Vorlagen und Tastenkürzeln
- ### 🌡️ **28 Wetterelemente** – Temperatur, Min/Max, Luftfeuchte, Luftdruck, Windkompass, Sichtweite, Niederschlag, UV, Solarstrahlung, Pollenflug, Wetterbericht, 3D-Sonnenkuppel, Sonnenauf-/-untergang, Mond, Tages- & Stundenvorhersage, Temp.- & Luftfeuchteverlauf, Regenradar, 3D Erde, Wettermännchen, Warnungen und mehr
- ### 🏠 **Nutzt deine HA-Integrationen** – Wetter-Entität, eigene Sensoren, `sun.sun`, Mondsensor, DWD-Warnungen, Meteoalarm
- ### 🌍 **Online-Ersatz** – fehlende Werte kommen von Open-Meteo (kostenlos, ohne API-Schlüssel); Warnungen vom DWD über Bright Sky
- ### 🛰️ **Regenradar** – animiertes Radar der letzten Stunde (DWD in Deutschland, RainViewer weltweit)
- ### 📰 **Wetterbericht** – DWD-Textbericht aus deinem HA-Sensor oder automatisch aus der Vorhersage erzeugt
- ### ☀️ **3D-Sonnenkuppel** – Sonnen- und Mondbahn aus der [Sun Position Card](https://github.com/jayjojayson/sun-position-card), mit animierten Wettereffekten
- ### 🎞️ **Animierte Wettersymbole** – Sonne, Wolken, Regen, Schnee, Gewitter, Nebel, Wind
- ### 🧊 **3D Wetter** – ein Diorama mit Wolken in mehreren Ebenen, Regen, Hagel und Schnee, die in die Szene fallen, Nebel am See und einer schwebenden Insel mit wiegenden Bäumen und einem Windrad, das sich mit dem echten Wind dreht – der Boden zeigt Regen, Trockenheit, Schnee und Frost
- ### 🧍 **Wettermännchen** – eine Figur in der Wetterszene, die trägt, was zur (gefühlten) Temperatur passt, mit Schirm bei Regen, Sonnenbrille in der Sonne und Schal und Mütze bei Kälte – als Mann, Frau oder Wetterfrosch
- ### 🌍 **3D Erde** – eine Erdkugel mit echten Satellitenwolken, Tag und Nacht mit Stadtlichtern, Regenradar und deinem Standort – langsam drehend oder fest auf dein Zuhause gerichtet
- ### 🌦️ **Echte Wetterszene** – das aktuelle Wetter als animierter Himmel: realistische, selbst schattierte Wolken (einmal erzeugt, danach nur bewegt), Sonne mit Strahlen, Mond in seiner echten Phase, Sterne, Regen, Schnee, Hagel, Blitze, Nebel und Wind
- ### 📈 **Nach Temperatur eingefärbte Kurven** – Vorhersage- und Verlaufslinien wechseln ihre Farbe fließend mit der Temperatur; optional animierte Tiefstwert-Linie, Windzeile und Stundendiagramm
- ### 👆 **Wischen** – Tagesvorhersage, Stundenvorhersage und Verlaufsdiagramm lassen sich mit dem Finger (oder durch Ziehen mit der Maus) seitlich verschieben, um weitere Tage / Stunden zu sehen – ohne Scrollbalken, ohne Einstellung (`swipe: false` in YAML schaltet es ab)
- ### 📐 **Freies Raster** – beliebig viele Spalten, Zeilen und Abstände; die Elemente passen sich automatisch ihrer Größe an
- ### 🎨 **Folgt deinem HA-Theme** – nutzt die Theme-Variablen von Home Assistant (hell & dunkel), unterstützt die Sections-Ansicht
- ### 🔁 **Alte Konfigurationen funktionieren weiter** – v1-Konfigurationen werden automatisch in das neue Layout umgewandelt

---

## Installation

### HACS (empfohlen)

- Füge dieses Repository in HACS hinzu. Nutze dafür den folgenden Link.

 [![Open your Home Assistant instance and open a repository inside the Home Assistant Community Store.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=jayjojayson&repository=flexible-weather-card&category=plugin)

- Die „Flexible Weather Card“ ist jetzt in HACS verfügbar. Klicke auf „HERUNTERLADEN“.
- Die Ressource wird automatisch zu deiner Lovelace-Konfiguration hinzugefügt.

<details>
  <summary> <b>Manuelle Installation über HACS</b></summary>  

1.  Öffne HACS in Home Assistant.
2.  Klicke oben rechts auf die drei Punkte.
3.  Wähle „Benutzerdefinierte Repositories“.
4.  Trage die URL `https://github.com/jayjojayson/flexible-weather-card` ein und wähle als Typ „Dashboard“ (früher „Lovelace“).
5.  Klicke auf „HINZUFÜGEN“.
6.  Die „Flexible Weather Card“ ist jetzt in HACS verfügbar. Klicke auf „HERUNTERLADEN“.
7.  Die Ressource wird automatisch zu deiner Lovelace-Konfiguration hinzugefügt.
</details>

<details>
  <summary> <b>Manuelle Installation in HA</b></summary>  

### Manuelle Installation

1.  Lade die `flexible-weather-card.js` aus dem [neuesten Release](https://github.com/jayjojayson/flexible-weather-card/releases) herunter.
2.  Lege die Datei in `config/www/community/flexible-weather-card/` ab.
3.  Füge die Ressource über die Home-Assistant-Oberfläche hinzu:
    a. Öffne „Einstellungen“ → „Dashboards“.
    b. Klicke oben rechts auf die drei Punkte und wähle „Ressourcen“.
    c. Klicke auf „+ RESSOURCE HINZUFÜGEN“.
    d. Trage `/local/community/flexible-weather-card/flexible-weather-card.js` als URL ein und wähle „JavaScript-Modul“ als Ressourcentyp.
    e. Klicke auf „ERSTELLEN“.
4.  Starte Home Assistant neu.
</details>

---

## Der Layout-Designer

Füge die Card einem Dashboard hinzu und öffne den Card-Editor. Ganz oben findest du den Knopf **„Layout-Designer öffnen“**.

1. **Vorlage wählen** – die Bibliothek enthält **66 Vorlagen**, sortiert nach Größe (klein, mittel, groß, Dashboards) und nach Thema filterbar (Vorhersage, Regen, Sonne & Mond, Garten & Energie, 3D …), alle als Live-Vorschau mit deinen eigenen Daten. Oder mit einem leeren Raster beginnen. Dashboards füllen die ganze Breite einer Seite (meist 12 Spalten, gestaltet für 1280 px); auf dem Handy erscheinen sie automatisch zweispaltig. Siehe [alle Vorlagen](#vorlagen).
2. **Elemente ziehen** – aus der Palette links auf das Raster, oder antippen, um sie unten anzuhängen.
3. **Verschieben** durch Ziehen. Legst du ein Element auf ein anderes gleicher Größe, tauschen beide die Plätze; sonst rutschen die Elemente darunter nach unten.
4. **Größe ändern** mit dem Griff in der unteren rechten Ecke des ausgewählten Elements.
5. **Eigenschaften bearbeiten** rechts: Position & Größe, Optionen des Elements, Beschriftung, Stil und Akzentfarbe. **Duplizieren** und **Löschen** sitzen oben rechts und bleiben beim Scrollen sichtbar. Ganz unten legt die aufklappbare Box **Interaktionen** fest, was bei Klick, Doppelklick und langem Klick passiert, und die Box **Datenquellen** zeigt, woher die Werte kommen.
6. Ohne Auswahl zeigt die rechte Seite die **Card-Einstellungen**: Spalten, Zeilenhöhe, Abstand, Innenabstand, Kachelstil, Hintergrund, Schriftgröße, Animationen und die Liste aller Elemente.

Die Vorschaubreite lässt sich zwischen 360 / 480 / 640 / 900 / 1280 / 1600 px umschalten, um zu prüfen, wie die Card auf dem Handy oder auf einem großen Bildschirm aussieht. Die Card merkt sich die gewählte Breite (`design_width`), und der Designer öffnet beim nächsten Mal damit. Große Vorschauen lassen sich in der Kopfzeile **zoomen** (− / + / *Einpassen*) oder mit **Strg + Mausrad** (Strg + / − / 0), so siehst du die ganze Card ohne Scrollen.

> **Volle Breite auf großen Bildschirmen:** Entwirf die Card in der Breite, die du nutzt (z. B. 1280 für ein Dashboard in voller Breite) – oder schmaler: Mit `keep_proportions` (Standard) wächst die Card auf breiteren Bildschirmen proportional mit und behält das Aussehen aus dem Designer. Für mehr Elemente nebeneinander kannst du bis zu 24 Spalten nutzen.

| Tastenkürzel | Aktion |
| --- | --- |
| `←` `→` `↑` `↓` | Ausgewähltes Element um eine Zelle verschieben |
| `Shift` + Pfeile | Größe des ausgewählten Elements ändern |
| `Strg` + `D` | Duplizieren |
| `Entf` / `Backspace` | Löschen |
| `Strg` + `Z` | Rückgängig |
| `Esc` | Auswahl aufheben / Designer schließen |

---

### Vorlagen

Im Designer öffnet der Knopf *Vorlagen* oben die Bibliothek. Eine Vorlage ersetzt das aktuelle Layout – mit *Rückgängig* kommt es zurück. Spalten und Aussehen bringt die Vorlage mit, deine Wetter-Entität und Sensoren bleiben erhalten.

<img src="img/de/designer-templates.png" alt="Vorlagen">

| Größe | Vorlagen |
| --- | --- |
| **Klein** (23) – einzelne Themen, ideal zwischen anderen Karten | *Wetterszene*, *Aktuelles Wetter*, *Uhr & Stunden*, *Zwei Ringe*, *Sechs Messwerte*, *Nächste Stunden*, *5 Tage*, *Tageskurve*, *Temperatursäulen*, *Wann regnet es?*, *Kompass & Windsack*, *Luft*, *Sichtweite*, *Wetterwarnungen*, *Sonne & Mond klein*, *Horizont*, *Mondwoche*, *Solar & UV*, *Pollen*, *Mini-Wetterszene*, *Mini Temperatur & Regen*, *Mini-Messwerte*, *Mini-Wetterfrosch* |
| **Mittel** (20) – mehrere Elemente zu einem Thema | *Kompakt*, *Mein Tag*, *Meine Woche*, *Ringe*, *3D-Insel*, *Wettermännchen*, *Wetterfrosch*, *3D Erde*, *Regen-Check*, *Wind & Luftdruck*, *Wetterbericht*, *Verläufe*, *Sonne & Mond*, *Himmel*, *Garten*, *Solarenergie*, *Gesundheit*, *Ausflug*, *Unterwegs*, *Kontur* |
| **Groß** (12) – komplette Wetterkarten | *Standard*, *Modern*, *Ausführlich*, *3D Wetter ausführlich*, *Familie*, *Wetterstation*, *Vorhersage ausführlich*, *Sturm & Warnungen*, *Garten ausführlich*, *Sonne & Mond ausführlich*, *3D-Welt*, *Ruhig* |
| **Dashboards** (11) – ganze Seiten über die volle Breite, auf dem Handy zweispaltig | *Modernes Dashboard*, *Dashboard-Seite*, *Wanddisplay*, *3D-Dashboard*, *Radarzentrale*, *Wetterstation-Seite*, *Sternwarte*, *Garten-Dashboard*, *Familien-Dashboard*, *Tablet*, *Minimal* |

## Datenquellen

Die Card holt jeden Wert aus der ersten Quelle, die ihn hat:

1. **Eigener Sensor** des Elements (z. B. ein Temperatursensor auf dem Balkon)
2. **Eigene Sensoren** der Card (`sensors:` – ersetzen die Wetter-Entität für die ganze Card)
3. **Eigener Sensor eines anderen Elements** – ist kein Card-Sensor gesetzt, nutzen alle anderen Elemente der Card den Sensor, den du einem Element gegeben hast (z. B. deinen Feuchtesensor im Element *Luftfeuchte*). So zeigen *3D Wetter*, *Aktuelles Wetter* und die Feuchtekachel immer denselben Wert
4. **Wetter-Entität** (`weather_entity`) – aktuelle Werte und die Vorhersage (über `weather/subscribe_forecast`)
5. **Open-Meteo** (online, wenn `online_fallback` nicht `false` ist) – nur für Werte, die noch fehlen, z. B. Sichtweite oder die Stundenvorhersage, wenn deine Wetter-Entität sie nicht liefert. Ohne Wetter-Entität kommen alle Wetterdaten von Open-Meteo.

| Daten | Quelle |
| --- | --- |
| Sonnenstand, Sonnenauf- / -untergang | `sun.sun` (oder `sun_entity`), sonst aus deinem HA-Standort berechnet |
| Mondphase, Beleuchtung, Mondauf- / -untergang | `sensor.moon_phase` (oder `moon_entity`) für die Phase, der Rest wird berechnet |
| Wetterwarnungen | `warning_entities`, sonst werden Sensoren von DWD Weather Warnings automatisch erkannt; Binärsensoren von NINA und Meteoalarm werden unterstützt. Ohne Entität: DWD-Warnungen online über Bright Sky (nur Deutschland) |
| Regen jetzt (ja / nein) | `sensors.rain_detector` oder der Regenmelder eines Elements, sonst die Wetter-Entität. *Nass*: Es regnet überall, wo das aktuelle Wetter gezeigt wird (bis 0,5 °C Schnee). *Trocken*: kein Regen, auch wenn die Wetterdaten welchen melden; Schnee und Hagel bleiben. Ist der Melder nicht verfügbar, gelten die Wetterdaten |
| Solarstrahlung | `sensors.solar_radiation` oder Sensor des Elements, sonst Open-Meteo (aktueller Wert, Tageskurve, Tagessumme) |
| Tief / Hoch heute | `sensors.temperature_min` / `sensors.temperature_max`, sonst die Entitäten eines `minmax`-Elements, sonst die Vorhersage – genutzt von *Aktuelles Wetter* und *Min / Max heute* |
| Pollenflug | Deine Pollensensoren (z. B. DWD Pollenflug, Index 0–3) oder online über die Luftqualitäts-API von Open-Meteo (CAMS, nur Europa) |
| Wetterbericht | Ein Textsensor (z. B. der Wetterbericht-Sensor des DWD, Attribut `data`), sonst aus der Vorhersage erzeugt |
| 3D Erde | Immer online: Satellitenbilder von [Live Cloud Maps](https://github.com/matteason/live-cloud-maps), Regenradar von RainViewer und optional Windströme von Open-Meteo – Details im nächsten Abschnitt |
| Regenradar | DWD-Radar (GeoServer, Deutschland) oder RainViewer (weltweit, max. Zoom 7, letzte 2 Stunden). Grundkarte: Esri Canvas hell/dunkel (ohne Schlüssel, Ortsnamen als eigene Ebene über dem Radar), alternativ OpenStreetMap oder CARTO mit eigenem kostenlosen API-Schlüssel (`map_key`, [hier anfordern](https://carto.com/basemaps/apikey/)) |

Entitäten, die du im Card-Editor setzt (eigene Sensoren, Sonne, Mond, Warnungen), zeigt der Designer als Entität des Elements mit dem Hinweis *„Aus den Karteneinstellungen“*, solange das Element keine eigene Entität hat.

**Aufgeräumter Karten-Editor:** Die Sensoren sind nach Themen sortiert. Zuerst siehst du nur den Hauptsensor jedes Themas; ist er eingetragen, folgen die passenden Felder, z. B. Woche, Monat und Jahr nach dem Regensensor. Bereits ausgefüllte Felder bleiben immer sichtbar, und *Alle Sensorfelder anzeigen* öffnet alles auf einmal.

**Sensorauswahl:** Card-Editor und Designer bieten in den Sensorfeldern passende Sensoren an – nach Geräteklasse (`device_class`), aber auch Sensoren ohne Geräteklasse, die über ihre Einheit (mm, hPa, km/h, °C …) und beim Niederschlag auch über ihren Namen (Regen, Rain, Niederschlag …) erkannt werden, z. B. Homematic-IP-Regenzähler, CCU-Systemvariablen, Template-, MQTT- oder ESPHome-Sensoren. Wird gar nichts Passendes gefunden, stehen alle Sensoren zur Auswahl.

Online-Daten werden 15 Minuten zwischengespeichert (Warnungen: 10 Minuten) und von allen Cards gemeinsam genutzt.

### Woher die Daten kommen

Die Card zeigt für jeden Wert, woher er gerade kommt: von einem **eigenen Sensor**, der **Wetter-Entität**, einem **Online-Dienst** oder aus einer **Berechnung**.

- **Klick auf ein Element:** Kommt der wichtigste Wert von einer Entität, öffnen sich wie gewohnt deren Details. Kommt er von einem Online-Dienst, öffnet sich das Fenster *Datenquellen* mit einem Link zum Dienst.
- **Zeile unten in der Karte** (`show_attribution`): *Aus*, *Nur online* (Standard) oder *Alle*. Ein Klick auf die Zeile listet alle Quellen der Karte auf – mit den Werten, die sie liefern, dem Stand der Daten und einem Link zur Entität bzw. zur Webseite.
- **Quellen-Symbol in den Kacheln** (`show_sources: true`): ein kleines Symbol je Art der Quelle – Haus = eigener Sensor, Wetter = Wetter-Entität, Wolke = Online-Dienst. Ein Klick öffnet die Quellen dieses Elements. Standardmäßig aus.
- **Layout-Designer:** Wähle ein Element und öffne ganz am Ende des rechten Bereichs die Box *Datenquellen*. Sie listet die Quellen mit Links auf.

Beide Einstellungen findest du im Karten-Editor unter den Datenquellen und in den Karten-Einstellungen des Designers.

<img src="img/de/data-sources.png" alt="Karte mit Quellen-Symbolen und dem Fenster mit den Datenquellen">

### 3D Erde – woher die Daten kommen

Das Element *3D Erde* ist das einzige Element, das **immer** das Internet braucht: Die Kugel besteht aus Bildern, die dein Browser herunterlädt. Alles andere (Drehen, Tag-/Nachtgrenze, Markierung) wird in deinem Browser berechnet.

| Was du siehst | Woher es kommt | Wie aktuell |
| --- | --- | --- |
| Erde bei Tag mit Wolken | `earth.jpg` von [Live Cloud Maps](https://github.com/matteason/live-cloud-maps): Wolkenbild von Wettersatelliten (Daten: **EUMETSAT**) auf dem NASA-Bild *Blue Marble* der Erde | neues Bild alle 3 Stunden (8-mal am Tag) |
| Erde bei Nacht mit Stadtlichtern | `earth-night.jpg` von Live Cloud Maps: dieselben Wolken auf dem NASA-Bild *Earth at Night* | alle 3 Stunden |
| Regen und Schnee | [RainViewer](https://www.rainviewer.com/) – Zusammenschnitt der nationalen Wetterradare, neuestes Bild. Die Card fragt alle 5 Minuten, welches Bild das neueste ist, und lädt es dann als Weltkarte aus kleinen Kacheln (16 Kacheln, ab 250 % Zoom 64 Kacheln in feinerer Auflösung) | RainViewer erneuert das Radar alle 5 Minuten |
| Tag-/Nachtgrenze | aus Datum und Uhrzeit berechnet (Sonnenstand) | immer aktuell |
| Windströme (optional, `show_wind`) | Vorhersage-API von [Open-Meteo](https://open-meteo.com/) – Windgeschwindigkeit und -richtung 10 m über dem Boden auf einem Raster von **423 Punkten** (306 Punkte alle 10° × 20° um die ganze Erde plus 117 Punkte alle 4° × 5° um deine Region). Zwischen den Punkten und zwischen den Stunden rechnet die Card selbst; die bewegten Linien entstehen in deinem Browser | die Wettermodelle werden mehrmals am Tag aktualisiert; die Card lädt das Raster **höchstens alle 6 Stunden** (12 Stunden im Voraus) und folgt dem Wind Stunde für Stunde |
| Dein Standort (Markierung, Ansicht) | der Standort deiner Home-Assistant-Instanz oder `location:` der Card | – |

**Adressen, von denen der Browser lädt:**
- `https://clouds.matteason.co.uk/images/<size>/earth.jpg` und `…/earth-night.jpg` – `<size>` ist 1024x512, 2048x1024 oder 4096x2048. Die Card nimmt das kleinste Bild, das für die angezeigte Größe der Kugel scharf genug ist (`quality`: `low` max. 1024, `normal` max. 2048 – ab 200 % Zoom 4096 –, `high` max. 4096).
- `https://api.rainviewer.com/public/weather-maps.json` (Liste der neuesten Radarbilder) und `https://tilecache.rainviewer.com/…` (die Radarkacheln).
- Nur mit `show_wind: true`: `https://api.open-meteo.com/v1/forecast?latitude=…&longitude=…&hourly=wind_speed_10m,wind_direction_10m…` – 3 Anfragen mit je bis zu 150 Rasterpunkten.

**Was übertragen wird – Datenschutz:** Satellitenbilder und Radarkacheln sind für alle Nutzer gleich – dafür sendet die Card **nicht deinen Standort** und auch sonst keine Daten über dich; dein Standort wird nur in deinem Browser genutzt, um die Kugel zu drehen und die Markierung zu setzen. **Ausnahme Windströme:** Das feinere Regionalraster wird um deinen Standort gelegt (auf 2° gerundet, also ein Ausschnitt von etwa 32° × 60°, in Mitteleuropa grob 3.500 × 4.000 km). Open-Meteo kann an den Koordinaten der Anfrage also grob erkennen, in welcher Region du bist – aber nie deinen genauen Standort. Das globale Raster ist für alle gleich. Die Server sehen nur, was jede Web-Anfrage zeigt (IP-Adresse, Browser). Bilder werden nur geladen, solange das Element angezeigt wird, und bleiben im Browser-Cache; die Satellitenbilder werden höchstens alle 3 Stunden neu geladen.

**Lizenzen und Quellenangaben:** Live Cloud Maps stellt seine Bilder gemeinfrei zur Verfügung (CC0 1.0). Die Wolkendaten stammen von EUMETSAT, das um den Hinweis *„Contains modified EUMETSAT data“* bittet. Die NASA-Bilder der Erde sind gemeinfrei (Werke der US-Regierung). Die kostenlose API von RainViewer darf für private und Bildungszwecke mit sichtbarer Quellenangabe genutzt werden. Die Winddaten von Open-Meteo stehen unter CC BY 4.0; die kostenlose API ist für nicht-kommerzielle Nutzung. Die Kugel zeigt deshalb immer *NASA · EUMETSAT · RainViewer* (und mit Windströmen *· Open-Meteo*) in der Ecke.

**Gut zu wissen**
- Die Wolken sind **beobachtet**, keine Vorhersage – die Kugel zeigt, was die Satelliten gesehen haben, bis zu 3 Stunden zurück. Der Regen ist das gemessene Radar der letzten Minuten.
- Satelliten sehen die Polargebiete nicht; Live Cloud Maps füllt sie mit einem gespiegelten Streifen. Ab und zu verpasst ein Satellit einen Bereich, das zeigt sich als kleine Lücke.
- Regenradar gibt es nur, wo Länder Wetterradare betreiben (vor allem Europa, Nordamerika, Teile Asiens und Australien) – über den Ozeanen wird kein Regen gezeigt.
- Live Cloud Maps ist ein kostenloses privates Projekt ohne Garantie. Ist es nicht erreichbar, zeigt die Kugel *„Satellitenbild nicht erreichbar“*. Du kannst die Bilder selbst bereitstellen (z. B. per Automation alle 3 Stunden in deinen `www`-Ordner laden) und mit `day_image` / `night_image` nutzen.
- Windströme sind eine **Vorhersage** (Wettermodelle, aktuelle Stunde), keine Messung – anders als Wolken und Regen. Die Geschwindigkeit zeigen Helligkeit und Farbe: blass weiß = schwacher Wind, heller = stärker, gelb ab 15 m/s (54 km/h, stürmisch), orange ab 22 m/s (79 km/h, Sturm). Auf der Tagseite bekommt jede Linie einen dünnen dunklen Rand, damit die Ströme über hellen Wolken, Schnee und Wüsten sichtbar bleiben.
- **Grenzen der kostenlosen Open-Meteo-API:** 10.000 Aufrufe pro Tag, 5.000 pro Stunde, 600 pro Minute. Eine Anfrage mit vielen Punkten zählt wie viele Aufrufe – ein Wind-Update (423 Punkte) zählt also etwa als 423 Aufrufe. Die Card speichert die Daten im Browser (`localStorage`) und lädt sie erst nach 6 Stunden neu, ein Gerät braucht also höchstens etwa 1.700 pro Tag; alle Erdkugeln eines Dashboards teilen sich dieselben Daten. Nach einem Fehler (z. B. *429 – zu viele Anfragen*) wartet die Card 3 Stunden (bei anderen Fehlern 30 Minuten) und hält diese Pause auch nach dem Neuladen der Seite ein. Die Ebene ist **standardmäßig aus** – zeigen viele Geräte bei dir zu Hause die Windströme, oder nutzen andere Integrationen Open-Meteo über denselben Internetanschluss, kann das gemeinsame Limit erreicht werden.
- Werbeblocker, Pi-hole oder eine Firewall müssen `clouds.matteason.co.uk`, `api.rainviewer.com` und `tilecache.rainviewer.com` erlauben (mit Windströmen auch `api.open-meteo.com`).
- Die Kugel wird per WebGL auf dem Grafikchip gezeichnet. Sie bewegt sich nur, solange sie sich dreht und sichtbar ist; ohne WebGL wird eine einfache Kugel gezeigt.

---

## Elemente

Die Card besteht aus **28 Elementen**. Jedes Element ist ausführlich erklärt – mit allen Optionen, Standardwerten und Beispielen – in der **[Elementreferenz](elements.de.md)**. Überblick:

| Gruppe | Typ | Element | Was es zeigt |
| --- | --- | --- | --- |
| Aktuell | [`header`](elements.de.md#header--titel--datum) | Titel & Datum | Überschrift mit Datum, Uhrzeit und optionalem Wettersymbol – oder eine **große Uhr** mit Tageslinie |
| Aktuell | [`current`](elements.de.md#current--aktuelles-wetter) | Aktuelles Wetter | Temperatur, Zustand, gefühlt, Tief / Hoch, Details – optional als animierte **Wetterszene** |
| Aktuell | [`weather3d`](elements.de.md#weather3d--3d-wetter) | 3D Wetter | Animiertes 3D-Diorama (Insel, Wolken, Regen, Schnee, …) mit allen Werten auf Glaskarten |
| Aktuell | [`weatherman`](elements.de.md#weatherman--wettermännchen) | Wettermännchen | Mann, Frau oder Wetterfrosch, der sich passend zum Wetter anzieht (Temperatur, Regen, Sonne, Schnee), in der Wetterszene des 3D Wetters, mit denselben Werten |
| Aktuell | [`earth`](elements.de.md#earth--3d-erde) | 3D Erde | Erdkugel mit echten Satellitenwolken, Tag-/Nachtgrenze mit Stadtlichtern, Regenradar und deinem Standort – drehend oder fest |
| Aktuell | [`warnings`](elements.de.md#warnings--wetterwarnungen) | Wetterwarnungen | Aktive Warnungen (DWD, Meteoalarm) – als Liste oder **Karten** |
| Messwerte | [`temperature`](elements.de.md#temperature--temperatur) | Temperatur | Wert mit **Thermometer** oder als **Ring**, optional auf der animierten **Wetterszene** |
| Messwerte | [`minmax`](elements.de.md#minmax--min--max-heute) | Min / Max heute | Tiefst- und Höchstwert des Tages mit Uhrzeit – als Balken oder **Tageskurve** |
| Messwerte | [`humidity`](elements.de.md#humidity--luftfeuchte) | Luftfeuchte | Ringanzeige, Einstufung, Taupunkt |
| Messwerte | [`pressure`](elements.de.md#pressure--luftdruck) | Luftdruck | Anzeige mit farbigen Zonen |
| Messwerte | [`wind`](elements.de.md#wind--windkompass) | Windkompass | Richtung, Geschwindigkeit, Böen, Beaufort – als Kompass oder Windsack |
| Messwerte | [`visibility`](elements.de.md#visibility--sichtweite) | Sichtweite | Entfernungsskala mit Wahrzeichen – oder Landschaft, die im Dunst verschwindet |
| Messwerte | [`precipitation`](elements.de.md#precipitation--niederschlag) | Niederschlag | Regenmesser, Wahrscheinlichkeit, Stundenbalken – oder ein **Regenverlauf** mit fallenden Tropfen |
| Messwerte | [`uv`](elements.de.md#uv--uv-index) | UV-Index | Wert, Skala, Schutzhinweis – oder eine **Sonne mit zwölf Strahlen** |
| Messwerte | [`solar`](elements.de.md#solar--solarstrahlung) | Solarstrahlung | W/m², Tageskurve, Tagessumme – oder ein **Solarmodul**, das sich füllt |
| Messwerte | [`pollen`](elements.de.md#pollen--pollenflug) | Pollenflug | Belastung je Pflanze – als Liste oder **Ringe** |
| Messwerte | [`report`](elements.de.md#report--wetterbericht) | Wetterbericht | Textbericht (DWD oder erzeugt) – mit Tagesknöpfen oder **Tageskarten** |
| Messwerte | [`value`](elements.de.md#value--messwert) | Messwert | Eine Zahl mit Symbol (auch mehrere Werte in einer Kachel) – oder das Symbol im **Ring** mit Skala |
| Sonne & Mond | [`sun`](elements.de.md#sun--sonnenstand-3d) | Sonnenstand 3D | Himmelskuppel mit Sonnen- / Mondbahn und Wettereffekten – oder die Sonne über dem **Horizont** |
| Sonne & Mond | [`sun_times`](elements.de.md#sun_times--sonnenauf----untergang) | Sonnenauf- & -untergang | Sonnenbogen, Tageslänge, verbleibendes Tageslicht – oder eine **Tagesuhr** |
| Sonne & Mond | [`moon`](elements.de.md#moon--mond) | Mond | Phase, Beleuchtung, Mondauf- / -untergang – oder die **Mondwoche** |
| Vorhersage | [`forecast_daily`](elements.de.md#forecast_daily--tagesvorhersage) | Tagesvorhersage | Liste oder Spalten mit Kurven, Regen, Wind – **Wischen** bis 16 Tage |
| Vorhersage | [`forecast_hourly`](elements.de.md#forecast_hourly--stundenvorhersage) | Stundenvorhersage | Stunden als Reihe oder Diagramm – **Wischen** bis 48 h |
| Vorhersage | [`chart`](elements.de.md#chart--temp---luftfeuchteverlauf) | Temp.- & Luftfeuchteverlauf | Kurve oder **Säulen** mit Regen – **wischbar** |
| Vorhersage | [`radar`](elements.de.md#radar--regenradar) | Regenradar | Animierter Radarfilm auf der Karte – oder als runder **Radarschirm** mit Entfernungsringen |
| Sonstiges | [`sensor`](elements.de.md#sensor--entität) | Entität | Kachel für jede HA-Entität – als Zeile oder **Taste** mit Schalter |
| Sonstiges | [`image`](elements.de.md#image--bild--iframe) | Bild / iFrame | Bild oder Webseite, mit Vorlagen (Windy, WetterOnline, …) |
| Sonstiges | [`card`](elements.de.md#card--ha-karte) | HA-Karte | Bettet eine andere Card ein |

Optionen, die jedes Element versteht: `id`, `type`, `x`, `y`, `w`, `h` (Rasterposition in Zellen), `show_title`, `title`, `style` (`tile` / `outline` / `flat` / `accent` / `none`), `color` (Akzentfarbe), `radius` (Eckenradius in px) und die Aktionen `tap_action`, `double_tap_action`, `hold_action` und `action_entity` (siehe [Interaktionen](#interaktionen)).

### Interaktionen

Jedes Element kann eigene Aktionen haben, wie die Karten von Home Assistant: bei **Klick**, **Doppelklick** und **langem Klick**. Wähle im Designer ein Element und öffne am Ende des rechten Bereichs die Box *Interaktionen*. Sie nutzt den Aktions-Editor von Home Assistant – Details öffnen, umschalten, zu einem anderen Dashboard navigieren, eine URL öffnen, eine Aktion ausführen (z. B. ein Skript oder eine Szene) oder Assist starten. Auf Wunsch wählst du eine **Entität für die Aktionen**, falls es nicht die des Elements sein soll.

```yaml
- type: temperature
  tap_action:
    action: navigate
    navigation_path: /lovelace/garden
  double_tap_action:
    action: perform-action
    perform_action: script.turn_on
    target:
      entity_id: script.watering
  hold_action:
    action: toggle
  action_entity: light.terrace   # gilt für toggle und more-info
```

Ohne eigene Aktionen bleibt alles wie bisher: Ein Klick öffnet die Details des Elements. Bei *3D Wetter* und *Wettermännchen* öffnet jeder Wert seine eigenen Details, solange weder `tap_action` noch `action_entity` gesetzt ist. Bei *Bild / iFrame* und *HA-Karte* reagiert der eingebettete Inhalt nicht mehr selbst auf Klicks, sobald eine Aktion eingerichtet ist.

### Wischen

*Tagesvorhersage*, *Stundenvorhersage* und *Temp.- & Luftfeuchteverlauf* laden mehr Daten, als sie zeigen (16 Tage / 48 Stunden). Wische mit dem Finger zur Seite – oder ziehe mit der Maus –, um die folgenden Tage oder Stunden zu sehen. Es gibt nichts einzuschalten und keine Scrollbalken. Die Option `days` / `hours` / `range` bestimmt, wie viel auf einmal sichtbar ist. Wenn du kein Wischen möchtest, setze `swipe: false` am Element in YAML.

---

## Konfiguration

Die Card lässt sich komplett über den visuellen Editor und den Layout-Designer einstellen. Du kannst sie auch in YAML konfigurieren:

### Card-Optionen

| Name | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `type` | `string` | | `custom:flexible-weather-card` |
| `weather_entity` | `string` | | Wetter-Entität, z. B. `weather.home` |
| `online_fallback` | `boolean` | `true` | Fehlende Werte von Open-Meteo laden |
| `sensors` | `map` | | Eigene Sensoren für `temperature`, `temperature_min`, `temperature_max`, `apparent_temperature`, `dew_point`, `humidity`, `pressure`, `wind_speed`, `wind_gust`, `wind_bearing`, `visibility`, `uv_index`, `cloud_coverage`, `precipitation`, `precipitation_probability`, `solar_radiation`, `rain_day`, `rain_week`, `rain_month`, `rain_year` (Regenmengen für die Auswertung), dazu `rain_detector` (Regenmelder nass / trocken, ein `binary_sensor`) |
| `sun_entity` | `string` | `sun.sun` | Sonnen-Entität |
| `moon_entity` | `string` | `sensor.moon_phase` | Mondphasen-Sensor |
| `warning_entities` | `list` | automatisch | Warn-Sensoren (DWD Weather Warnings, NINA, Meteoalarm, eigene Binärsensoren) |
| `warning_region_entity`, `warning_areas_entity`, `warning_url_entity` | `string` |  | Eigene Sensoren für Region, betroffene Gebiete und Link, falls dein Warnsensor sie nicht liefert. Sie gelten nur, wenn genau einer aktiven Warnung diese Angabe fehlt |
| `warnings_online` | `boolean` | `true` | DWD-Warnungen über Bright Sky, wenn es keine Warn-Entität gibt |
| `location` | `map` | HA-Standort | `latitude` / `longitude` für Online-Daten und Berechnungen |
| `language` | `string` | HA-Sprache | `de`, `en`, `fr` … – jede Sprache in [`src/translations/`](../src/translations/) |
| `columns` | `number` | `6` | Anzahl der Rasterspalten (1 – 24) |
| `row_height` | `number` | `56` | Höhe einer Rasterzeile in px (wie das HA-Sections-Raster) |
| `gap` | `number` | `8` | Abstand zwischen den Elementen in px |
| `padding` | `number` | `12` | Innenabstand der Card in px |
| `tile_style` | `string` | `tile` | Standardstil aller Elemente: `tile`, `outline`, `flat` |
| `card_style` | `string` | | `transparent` entfernt den Card-Hintergrund (z. B. in anderen Cards) |
| `font_scale` | `number` | `1` | Skaliert alle Schriften (0,8 – 1,3) |
| `element_radius` | `number` | Theme | Eckenradius aller Elemente in px (der eigene `radius` eines Elements hat Vorrang) |
| `temp_min`, `temp_max` | `number` | automatisch | Temperaturskala für alle Thermometer und Ringe (eigene Werte `scale_min` / `scale_max` eines Elements haben Vorrang) |
| `tile_glow` | `boolean` | `true` | Zarter Schein in der Farbe des Werts hinter den Messwert-Kacheln (Temperatur, Luftfeuchte, Wind, …). `false` = schlichte Kacheln wie bisher |
| `animations` | `boolean` | `true` | Animierte Symbole und Effekte |
| `respect_reduced_motion` | `boolean` | `true` | Animationen automatisch abschalten, wenn am Gerät *Bewegung reduzieren* eingeschaltet ist |
| `mobile_layout` | `boolean` | `true` | Cards mit mehr als 6 Spalten (z. B. eine ganze Dashboard-Seite) werden auf dem Handy in **höchstens zwei Spalten** umgebaut: breite Elemente nutzen die volle Breite, kleine stehen paarweise, in der Reihenfolge des Rasters. `false` = Raster beibehalten |
| `mobile_breakpoint` | `number` | `600` | Card-Breite in px, unter der das Handy-Layout genutzt wird |
| `design_width` | `number` | | Im Designer gewählte Vorschaubreite (360 – 1600 px). Wird automatisch gespeichert; der Designer öffnet wieder damit |
| `keep_proportions` | `boolean` | `true` | Ist die Card breiter als `design_width` (z. B. *Volle Breite* auf einem großen Bildschirm), wächst sie proportional mit – Zeilen, Abstände und Schrift skalieren mit –, damit sie aussieht wie im Designer, statt in die Breite gezogen zu werden. `false` = nur die Breite strecken (altes Verhalten) |
| `show_attribution` | `boolean` / `all` | `true` | Datenquellen unten in der Card: `true` = nur Online-Dienste, `all` = alle Quellen, `false` = aus. Ein Klick auf die Zeile zeigt, woher jeder Wert kommt |
| `show_sources` | `boolean` | `false` | Kleines Symbol in jeder Kachel für die Art der Quelle (eigener Sensor, Wetter-Entität, Online-Dienst). Ein Klick öffnet die Quellen des Elements |
| `elements` | `list` | | Die Elemente des Layouts (siehe oben) |

### Einfaches Beispiel

```yaml
type: custom:flexible-weather-card
weather_entity: weather.home
elements:
  - type: header
    x: 0
    y: 0
    w: 6
    h: 1
  - type: current
    x: 0
    y: 1
    w: 6
    h: 3
  - type: forecast_daily
    x: 0
    y: 4
    w: 6
    h: 4
```

### Erweitertes Beispiel

```yaml
type: custom:flexible-weather-card
weather_entity: weather.dwd_berlin
sensors:
  temperature: sensor.balcony_temperature
  humidity: sensor.balcony_humidity
warning_entities:
  - sensor.berlin_current_warning_level
columns: 6
elements:
  - type: current
    x: 0
    y: 0
    w: 6
    h: 3
  - type: warnings
    x: 0
    y: 3
    w: 6
    h: 2
    hide_when_empty: true
  - type: wind
    x: 0
    y: 5
    w: 3
    h: 3
  - type: pressure
    x: 3
    y: 5
    w: 3
    h: 3
  - type: sun
    x: 0
    y: 8
    w: 6
    h: 4
  - type: chart
    x: 0
    y: 12
    w: 6
    h: 3
    range: "24"
  - type: image
    x: 0
    y: 15
    w: 6
    h: 4
    url: https://www.dwd.de/DWD/wetter/radar/radfilm_ber_akt.gif
    refresh: 300
```

### Bild-Vorlagen
Das Element *Bild / iFrame* hat Vorlagen für Windy, WetterOnline, den Radarfilm von wetterdienst.de und die DWD-Warnkarte – siehe [Elementreferenz](elements.de.md#image--bild--iframe).

```yaml
  - type: image
    preset: windy
    overlay: rain
    zoom: 6
```

### Umstieg von v1

Alte Konfigurationen (`weather_source`, `temp_entity`, `entities`, `iframes`, `cards`, …) werden beim Laden der Card automatisch in Elemente umgewandelt. Sobald du die Card im Editor speicherst, wird das neue Format geschrieben.

---

## Fehlerbehebung

| Problem | Lösung |
| --- | --- |
| Die Card meldet, dass es keine Daten gibt | Wähle im Card-Editor eine `weather_entity` – oder lass das Feld leer, dann werden die Daten online von Open-Meteo geladen (braucht den Standort deiner HA-Instanz oder `location:`). |
| Mein Sensor erscheint nicht in der Auswahl („Keine Elemente verfügbar“) | Die Auswahl erkennt Sensoren an der Geräteklasse, der Einheit und beim Niederschlag am Namen. Hat dein Sensor nichts davon (z. B. eine CCU-Systemvariable ohne Einheit), trag im Sensor oder in HA eine Einheit ein – oder setze ihn in YAML (`sensors:` bzw. `entity:` am Element). Lade die Seite nach einem Update der Card neu (`Strg` + `F5`). |
| Mein eigener Min-/Max-Sensor lässt sich nicht auswählen | Im Card-Editor (*Tiefstwert heute* / *Höchstwert heute*) und im Element *Min / Max heute* werden alle `sensor`- und `input_number`-Entitäten angeboten. Lade die Seite nach einem Update der Card neu (`Strg` + `F5`). |
| *Aktuelles Wetter* zeigt andere Tief-/Hochwerte als mein Sensor | Setze die Sensoren im Card-Editor (`sensors.temperature_min` / `temperature_max`) oder als `min_entity` / `max_entity` eines Elements *Min / Max heute*. |
| Der Titel zeigt einen seltsamen Namen | Ohne eigenen Titel nimmt *Titel & Datum* den Namen deiner Home-Assistant-Installation (*Einstellungen → System → Allgemein → Name*). Trag im Element einen eigenen Titel ein oder benenne die Installation um. |
| Ein iFrame bleibt leer | Manche Webseiten verbieten das Einbetten. Nimm eine Vorlage oder die Bildadresse der Seite (`mode: image`). |
| Das Regenradar zeigt keine Karte | Nimm die Standardkarte von Esri. Für CARTO brauchst du einen eigenen kostenlosen API-Schlüssel in `map_key`. |
| Kein Wischen möglich | Das Element zeigt schon alle Tage / Stunden. Vergrößere das Element oder verringere `days` / `hours`, damit es mehr Daten als sichtbar gibt. Wischen lässt sich mit `swipe: false` abschalten. |
| Die Card ändert sich nach einem Update nicht | Browser-Cache leeren (`Strg` + `F5`), in der HA-Companion-App den Frontend-Cache in den Einstellungen zurücksetzen. |
| Fehlende Werte (Sichtweite, Pollen, …) | Viele Integrationen liefern sie nicht. Die Card lädt sie von Open-Meteo – die Quelle steht unten in der Card (`show_attribution`). |
| *3D Erde* zeigt *„Satellitenbild nicht erreichbar“* | Der Browser kann die Bilder nicht laden. Prüfe Werbeblocker / Pi-hole / Firewall für `clouds.matteason.co.uk` oder nutze eigene Bilder (`day_image` / `night_image`), siehe [3D Erde – woher die Daten kommen](#3d-erde--woher-die-daten-kommen). |
| *3D Erde* zeigt keinen Regen | Regenradar gibt es nur über Land mit Wetterradaren, und `api.rainviewer.com` / `tilecache.rainviewer.com` müssen erreichbar sein. |
| *3D Erde* zeigt keine Windströme | `show_wind` muss an sein und `api.open-meteo.com` erreichbar. Nach *zu vielen Anfragen* (429) pausiert die Card 3 Stunden. |
| *3D Erde* lässt sich nicht drehen | Im Layout-Designer ist das Drehen aus (damit du das Element verschieben kannst), ebenso mit `interactive: false`. Mit dem Finger dreht sich die Kugel nach links / rechts, damit das Dashboard weiter nach oben und unten scrollbar bleibt. |

---

## Gestaltung

Die Card nutzt die Theme-Variablen von Home Assistant (`--ha-card-background`, `--ha-card-border-radius`, `--primary-text-color`, `--secondary-text-color`, `--divider-color`, `--primary-color`, `--rgb-primary-text-color` und die HA-Farbvariablen wie `--blue-color`, `--teal-color`, `--orange-color`). Zusätzliche Variablen der Card:

| Variable | Beschreibung |
| --- | --- |
| `--fwc-tile-background` | Hintergrund der Element-Kacheln |
| `--fwc-sun-time` | Farbe der Uhrzeit von Sonnenauf- und -untergang in Stundenvorhersage und Verlauf (Standard: dunkles Orange) |

### CSS-Elemente, die du mit UIX ansprechen kannst

| Selektor | Beschreibung |
| --- | --- |
| `ha-card` | Die ganze Card |
| `.fwc-grid` | Das Layout-Raster |
| `.fwc-el` | Jedes Element (Kachel) |
| `.fwc-el.t-<type>` | Element eines Typs, z. B. `.fwc-el.t-wind` |
| `.fwc-head` | Beschriftungszeile eines Elements |
| `.cur-temp` | Große Temperatur im aktuellen Wetter |
| `.fwc-attrib` | Zeile mit der Datenquelle unten |

```yaml
type: custom:flexible-weather-card
weather_entity: weather.home
uix:
  style: |
    .fwc-el.t-current {
      background: linear-gradient(135deg, rgba(3,169,244,.25), transparent);
    }
    .cur-temp {
      color: dodgerblue;
    }
```

Die Gestaltung nutzt [UI eXtension (UIX)](https://uix.lf.technology/) – den Nachfolger von card-mod, das nicht mehr weiterentwickelt wird. Installiere es wie im [UIX-Schnellstart](https://uix.lf.technology/quick-start) beschrieben.

> **Du nutzt noch card-mod?** Dieselben Styles funktionieren mit dem alten Schlüssel `card_mod:` statt `uix:`. UIX versteht `card_mod:` ebenfalls, bestehende Konfigurationen funktionieren also nach dem Umstieg auf UIX weiter – sind beide gesetzt, gilt `uix:`.

## Übersetzungen

Die Card gibt es auf **Deutsch**, **Englisch** und **Französisch**. Alle Texte stehen in einer JSON-Datei pro Sprache in [`src/translations/`](../src/translations/) – was in einer Sprache fehlt, kommt automatisch aus dem Englischen. `node build.js --missing fr` listet die noch fehlenden Texte auf, und die [Anleitung zum Übersetzen](../src/translations/README.md) erklärt, wie du eine Sprache verbesserst oder eine neue hinzufügst. Pull Requests sind herzlich willkommen!

| Sprache | Datei | Mitwirkende |
| --- | --- | --- |
| English | `en.json` | [@jayjojayson](https://github.com/jayjojayson) |
| Deutsch | `de.json` | [@jayjojayson](https://github.com/jayjojayson) |
| Français | `fr.json` | [@jmbrenot](https://github.com/jmbrenot) |

---

## Entwicklung

Die Quellen liegen in `src/`, `build.js` bündelt sie zu `dist/flexible-weather-card.js` (das macht der GitHub-Workflow bei jedem Push in `src/` automatisch):

| Datei | Inhalt |
| --- | --- |
| `src/translations/*.json` | Alle Texte, eine Datei pro Sprache (siehe [Übersetzungen](#übersetzungen)) |
| `src/fwc-core.js` | Sprachauswahl, Formatierung, Einheiten, Astronomie, Online-Daten, Datenmodell, Raster-Logik |
| `src/fwc-earth.js` | Die 3D Erde (WebGL-Kugel, Satellitenbilder, Radar-Mosaik, Drehen) |
| `src/fwc-views.js` | Die zweiten Ansichten der Elemente (ab v2.7) mit ihren Styles |
| `src/fwc-elements.js` | Animierte Symbole, 3D-Kuppel und alle Elemente mit ihren Styles |
| `src/fwc-sources.js` | Ermittelt, woher die Werte eines Elements kommen, Liste der Datenquellen |
| `src/fwc-templates.js` | Die Vorlagenbibliothek des Designers |
| `src/flexible-weather-card.js` | Die Card |
| `src/flexible-weather-card-editor.js` | Der Card-Editor |
| `src/flexible-weather-card-designer.js` | Der Layout-Designer (Popup) |

```bash
node build.js
```

Die Dokumentation liegt in `docs/` ([Elementreferenz](elements.de.md), [Farbskalen](color-scales.md), diese README und der [deutsche Changelog](CHANGELOG.de.md)) und in `CHANGELOG.md`. Wenn du eine Option eines Elements hinzufügst oder änderst, aktualisiere bitte auch `docs/elements.md` / `docs/elements.de.md` und die Changelogs.

## Quellen und Dank

- Wetter-, Solar- und Pollendaten: [Open-Meteo](https://open-meteo.com/) (CC BY 4.0, Pollen: CAMS) · DWD-Warnungen über [Bright Sky](https://brightsky.dev/)
- Regenradar: [DWD GeoServer](https://maps.dwd.de/) · [RainViewer](https://www.rainviewer.com/) · Kartenkacheln © Esri, HERE, Garmin, © [OpenStreetMap](https://www.openstreetmap.org/copyright)-Mitwirkende (optional © CARTO)
- 3D Erde: Satellitenbilder von [Live Cloud Maps](https://github.com/matteason/live-cloud-maps) von Matt Eason (CC0) – enthält veränderte EUMETSAT-Daten; Erdbilder NASA *Blue Marble* und *Earth at Night*; Niederschlag von [RainViewer](https://www.rainviewer.com/); Windströme von [Open-Meteo](https://open-meteo.com/) (CC BY 4.0)
- 3D-Sonnenkuppel und Wettereffekte aus meiner [Sun Position Card](https://github.com/jayjojayson/sun-position-card)
- Französische Übersetzung: [@jmbrenot](https://github.com/jmbrenot)
