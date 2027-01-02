# Changelog

[English version](../CHANGELOG.md)

## v2.9

### Neu: Regen-Auswertung
- *Niederschlag* hat eine dritte Darstellung **Auswertung** (`view: stats`): Regen heute, diese Woche, diesen Monat und dieses Jahr nebeneinander. Jedes Messrohr zeigt den laufenden Zeitraum als Wasser und den vorigen als Marke.
- Ein Klick auf ein Feld zeigt die Balken der letzten 14 Tage, 8 Wochen oder 12 Monate mit ihrem Durchschnitt oder das laufende Jahr Monat für Monat neben dem Vorjahr.
- **Umschalter in der Card** (`view_switch`): Oben rechts wechselst du zwischen Regenmesser oder Regenverlauf und der Auswertung. Er steht neben den Symbolen der Datenquellen und verdeckt nichts.
- Neue Standard-Sensoren **Regen heute / diese Woche / dieser Monat / dieses Jahr** im Karten-Editor (`sensors.rain_day`, `rain_week`, `rain_month`, `rain_year`), auch direkt im Element.
- Ein Sensor für die Menge reicht: Fehlende Zeiträume, Vergleich und Balken werden aus der Langzeitstatistik von Home Assistant berechnet.

### Wetterwarnungen
- Warnungen zeigen jetzt **Region, betroffene Gebiete, Absender und einen Link** mit mehr Informationen (`show_areas`, `show_link`). Ausgewertet werden die Attribute `region`, `affected_areas`, `more_info_url` und `web`.
- **NINA:** Seit Home Assistant 2026.11 enthalten die Binärsensoren die Angaben nicht mehr als Attribute, die Card zeigte diese Warnungen deshalb nicht mehr an. Jetzt holt sie sie aus den NINA-Sensoren und mit der Aktion `nina.get_details`.
- Eigener Abschnitt **Wetterwarnungen** im Karten-Editor, mit optionalen Sensoren für Region, Gebiete und Link.

### Temperaturskala
- **Minimum und Maximum** für Thermometer und Ring: für die ganze Card (`temp_min`, `temp_max`) oder je Element (`scale_min`, `scale_max`).
- Ohne Angabe wächst die Skala von selbst mit, wenn ein Wert darüber oder darunter liegt, z. B. bei 50 °C.

### Karten-Editor
- Die Sensoren sind nach Themen sortiert. Die passenden Felder folgen, sobald der Hauptsensor eines Themas eingetragen ist; *Alle Sensorfelder anzeigen* öffnet alles auf einmal.

### Fehlerbehebungen
- Meteoalarm: Gelbe Warnungen wurden orange und orange rot dargestellt.
- Thermometer: Bei °F war die Skala in °C beschriftet.

## v2.8

### Neu: Regenmelder (nass / trocken)
- Neuer Standard-Sensor **Regenmelder** im Karten-Editor (`sensors.rain_detector`, ein `binary_sensor`). Er gilt für alle Elemente, die das aktuelle Wetter zeigen: *Aktuelles Wetter*, *3D Wetter*, *Wettermännchen*, *Sonnenstand*, *Titel & Datum* und den *Wetterbericht*.
- **Nass:** Es regnet, auch wenn die Wetterdaten noch trocken melden (bis 0,5 °C schneit es). **Trocken:** kein Regen, auch wenn die Wetterdaten welchen melden; Schnee und Hagel bleiben. Ist der Melder nicht verfügbar, gelten wie bisher die Wetterdaten.
- *Niederschlag* zeigt *Nass* / *Trocken* neben der Menge. Ohne messenden Sensor zeigt das auch *Regen in der Grafik*.
- Bei *3D Wetter* und *Wettermännchen* lässt sich der Melder auch direkt im Element wählen. Ist im Karten-Editor keiner eingetragen, gilt er dann für die ganze Card.

### 3D Wetter und Wettermännchen: eigener Regensensor
- Neue Option **Regensensor oder Regenmelder** (`rain_entity`) bei beiden Elementen. Leer = die Sensoren aus dem Karten-Editor, wie bei der Temperatur.
- Ein Sensor für die **Regenstärke** (mm/h) lässt es jetzt in der Szene regnen, sobald er Regen misst – das Wettermännchen spannt den Schirm auf –, auch wenn die Wetterdaten noch trocken melden. Bis 0,5 °C schneit es. Das gilt auch für den Sensor aus dem Karten-Editor.
- Die Karte *Niederschlag* zeigt die **gemessene Menge** deines Sensors. Bisher stand dort immer die Vorhersage für heute, auch mit eigenem Sensor.
- **Regen in der Grafik** (`show_rain`): der gemessene Wert neben Wind, Luftfeuchte und Luftdruck. Automatisch an, wenn das Element einen eigenen Regensensor hat, sonst aus.

### Designer
- Die **Datenquellen** eines Elements stehen jetzt in einer aufklappbaren Box ganz am Ende der Eigenschaften, unter *Interaktionen*, und sind zuerst zugeklappt. Die Einstellungen des Elements stehen wieder oben.

### Fehlerbehebungen
- *3D Wetter* und *Wettermännchen*: Ein Sensor für die Tagesmenge (z. B. Regen heute) wurde wie die momentane Regenstärke behandelt. Die Stärke des Regens folgte dadurch der Tagesmenge, und der Boden blieb den ganzen Tag nass. Jetzt trocknet der Boden drei Stunden nach dem letzten Regen ab.

## v2.7

### Neue Ansichten
Fast jedes Element hat jetzt eine **zweite Ansicht**. Im Designer wählt man sie über zwei Knöpfe (*Darstellung*), in YAML mit `view`. Überall bleibt die bisherige Ansicht der Standard, bestehende Karten behalten also ihre Ansichten.

- *Titel & Datum*: **Uhr** (`view: clock`) – große Uhrzeit, daneben Titel und Datum, darunter eine Tageslinie mit hervorgehobenem Tageslicht.
- *Temperatur*: **Ring** (`view: ring`) – Farbskala von −20 bis 40 °C im Ring von Luftfeuchte und Luftdruck, der Bereich von heute hervorgehoben, mit einer Einstufung von *Frostig* bis *Heiß*. Neue Optionen `show_label` und `show_minmax` für den Ring.
- *Min / Max heute*: **Tageskurve** (`view: curve`) – der Temperaturverlauf statt des Balkens, mit der aktuellen Temperatur auf der Kurve.
- *Niederschlag*: **Regenverlauf** (`view: rainline`) – *Regen ab 18:00*, *Regen bis 15:00* oder *Kein Regen in den nächsten 12 Std.*, darunter der Regen der nächsten Stunden als Wasserlinie; wo es regnet (oder schneit), fallen Tropfen (oder Flocken). Schalter *Animation* (`animated`).
- *UV-Index*: **Sonnenstrahlen** (`view: rays`) – eine Sonne mit zwölf Strahlen, einer je UV-Stufe, der Höchstwert von heute ist angedeutet.
- *Solarstrahlung*: **Solarmodul** (`view: panel`) – die Zellen füllen sich mit der Strahlung, darunter der Tag in Stundenbalken. Schalter *Animation* (`animated`).
- *Pollenflug*: **Ringe** (`view: rings`) – jede Pollenart als Symbol in einem Ring mit vier Abschnitten, ein Punkt für morgen.
- *Messwert*: **Ring** (`view: ring`) – das Symbol in einem kleinen Ring, der zeigt, wo der Wert auf seiner Skala liegt; auch für mehrere Werte in einer Kachel.
- *Sonnenstand 3D*: **Horizont** (`view: horizon`) – Sonnenhöhe über 24 Stunden mit Nacht, Dämmerung und Tageslicht, Auf- und Untergang, Höchststand und der Bahn des Mondes.
- *Sonnenauf- & -untergang*: **Tagesuhr** (`view: dial`) – Zifferblatt mit Tag, Dämmerung und Nacht, die Sonne (oder der Mond) wandert mit der Uhrzeit.
- *Mond*: **Mondwoche** (`view: week`) – heute groß in der Mitte, drei Tage davor und danach, dazu die Stelle im Mondzyklus.
- *Temp.- & Luftfeuchteverlauf*: **Säulen** (`view: pillars`) – eine Säule je Stunde in ihrer Temperaturfarbe, bei Tagen vom Tiefst- bis zum Höchstwert.
- *Wetterwarnungen*: **Karten** (`view: cards`) – großes Symbol, vier Felder für die Warnstufe und ein Balken für die verstrichene Zeit.
- *Wetterbericht*: **Karten** (`view: cards`) – Tageskarten mit Wettersymbol, Höchst- und Tiefstwert statt einfacher Knöpfe.
- *Regenradar*: **Radarschirm** (`view: scope`) – rund, mit beschrifteten Entfernungsringen (km oder mi), Himmelsrichtungen und umlaufendem Strahl.
- *Entität*: **Taste** (`view: button`) – leuchtet, solange die Entität an ist, mit kleinem Schieber für schaltbare Entitäten.

### Sichtweite in Farbe
- Neuer Schalter **Farbige Darstellung** (`colorful: true`) beim Element *Sichtweite*: Entfernungsskala und Landschaft bekommen Himmel, Sonne, Wolken, Wiese, Hügel und Wahrzeichen in natürlichen Farben. Der Himmel folgt der Sichtweite (warmes Licht bei Nebel, kräftiges Blau bei klarer Luft), nachts mit Mond und beleuchteten Fenstern; größere Kacheln sagen, wie weit man sieht (*Sicht bis zu den Hügeln*). Standardmäßig aus – **bestehende Karten behalten ihre bisherige Anzeige**. Die neuen Vorlagen nutzen ihn eingeschaltet.

### Interaktionen
- Jedes Element kann eigene Aktionen für **Klick**, **Doppelklick** und **langen Klick** haben (`tap_action`, `double_tap_action`, `hold_action`) – mit dem Aktions-Editor von Home Assistant, in der neuen aufklappbaren Box *Interaktionen* am Ende der Eigenschaften. Bisher ging nur `tap_action`, und nur per YAML.
- **Entität für die Aktionen** (`action_entity`): Verknüpfe eine beliebige Entität mit einem Element, z. B. ein Licht mit der Temperatur. Das klappt auch bei Elementen ohne eigene Entität.
- Ohne eigene Aktionen ändert sich nichts: Ein Klick öffnet weiterhin die Details des Elements.

### Designer
- **Duplizieren** und **Löschen** sitzen jetzt oben rechts in den Eigenschaften und bleiben beim Scrollen sichtbar – bisher standen sie ganz unten.

### Datenquellen auf einen Blick ([#4](https://github.com/jayjojayson/flexible-weather-card/issues/4))
- **Klick öffnet die Quelle:** Kommt der wichtigste Wert eines Elements von einem Online-Dienst, öffnet ein Klick das neue Fenster *Datenquellen* mit einem Link zum Dienst – bisher passierte nichts, oder die Wetter-Entität öffnete sich. Elemente mit eigenem Sensor öffnen weiterhin dessen Details.
- Die **Zeile unten in der Karte** (`show_attribution`) kennt jetzt *Aus*, *Nur online* (Standard) und *Alle*. Ein Klick listet alle Quellen der Karte auf, mit den Werten, die sie liefern, dem Stand der Daten und einem Link zur Entität bzw. zur Webseite. Auch online geladene Pollendaten werden dort jetzt genannt.
- **Quellen-Symbol in den Kacheln** (`show_sources: true`): kleine Symbole für eigenen Sensor, Wetter-Entität und Online-Dienst; ein Klick öffnet die Quellen des Elements. Standardmäßig aus.
- **Layout-Designer:** Der rechte Bereich listet jede Quelle des gewählten Elements mit ihren Werten und einem Link auf, statt nur eine Quelle zu nennen.
- Die Einstellungen stehen im Karten-Editor direkt unter den Datenquellen und in den Karten-Einstellungen des Designers.

### Aufgefrischte Standardansichten
Die bekannten Ansichten bekommen mehr Farbe und Inhalt. Anordnung, Größen und Optionen bestehender Karten bleiben gleich.

- **Zarter Schein** in der Farbe des Werts hinter den Messwert-Kacheln. Abschaltbar in den Karten-Einstellungen des Designers (*Zarter Farbschein in den Kacheln*, `tile_glow: false`).
- *Temperatur*: Höchst- und Tiefstwert von heute unter der gefühlten Temperatur (`show_minmax`).
- *Luftfeuchte*: Farbverlauf entlang des Rings. *Luftdruck*: Der aktuelle Bereich hebt sich ab.
- *Windkompass*: Sektor, aus dem der Wind kommt; Böen und Windstärke in den Ecken, wenn neben dem Kompass kein Platz ist.
- *Niederschlag*: abgerundete Balken mit dem Spitzenwert. *UV-Index*: Höchstwert von heute auf der Skala markiert, größere Kacheln mit Zahlen. *Solarstrahlung*: Balken mit dem Anteil am Höchstwert in flachen Kacheln.
- *Stundenvorhersage*: Temperatur als Farbband, die aktuelle Stunde hervorgehoben. *Wetterbericht*: Wettersymbol neben der Schlagzeile. *Pollenflug*, *Sonnenauf- & -untergang* und *Mond*: feinere Farben, Sterne um den Mond.

### Vorlagenbibliothek
- **66 Vorlagen** statt 6: 23 kleine, 20 mittlere und 12 große Karten sowie 11 Dashboards, sortiert nach Größe und nach Thema filterbar (Aktuell, Vorhersage, Messwerte, Regen, Wind, Sonne & Mond, Garten & Energie, 3D).
- Live-Vorschau in echten Proportionen mit den eigenen Daten; sie entsteht erst, wenn sie beim Blättern in Sicht kommt.
- Eine Vorlage bringt jetzt ihre eigenen Spalten und ihr Aussehen mit. *Rückgängig* stellt das vorherige Layout wieder her.

### Fehlerbehebungen
- *Sichtweite*, Landschaft: Bei eingeschalteter Animation wurde der Dunst immer fast in voller Stärke gezeichnet – das Bild wirkte selbst bei sehr guter Sicht grau.
- *3D Wetter*: Das Windrad drehte sich auch bei 0 km/h weiter. Bei Windstille steht der Rotor jetzt still, die Windrichtung zeigt das Windrad weiter an. Das gilt auch für die 3D-Insel im *Sonnenstand 3D*.
- Designer: `Entf` konnte das ausgewählte Element löschen, wenn eine Liste oder ein Knopf in einem Home-Assistant-Feld den Fokus hatte.
- *Luftfeuchte*, Säulenansicht: Die Skalenzahl „100“ war abgeschnitten.
- *Tagesvorhersage* in der Darstellung *Automatisch*: Die Zeilen waren oben zusammengedrängt, die halbe Kachel blieb leer.
- Vorhersage: Ließ sich eine Vorhersage nicht abonnieren, wartete die Card endlos darauf. Jetzt weicht sie auf Open-Meteo aus (wenn der Online-Abruf an ist). Verspätete Antworten der vorherigen Wetter-Entität werden nach einem Wechsel ignoriert.
- *Messwert* mit mehreren Werten in einer nur eine Zeile hohen Kachel: Alle Werte stehen jetzt nebeneinander – vorher wurden weitere Zeilen abgeschnitten.
- *Messwert*: Die Solarstrahlung hat jetzt ein eigenes Symbol statt des Info-Symbols.
- *Temp.- & Luftfeuchteverlauf*: In flachen Kacheln mit Überschrift war der oberste Wert abgeschnitten.
- *Regenradar*: Im 12-Stunden-Format brach die Uhrzeit in eine zweite Zeile um.
- Sonne im hohen Norden: Geht die Sonne im Sommer erst nach Mitternacht unter, wurde die Tageslänge falsch berechnet.
- *Luftdruck*: Das Wort *Normal* lässt sich jetzt übersetzen.

### Intern
- Neue Quelldatei `src/fwc-views.js` mit den neuen Ansichten. Ungenutzter Code entfernt (eine Symboltabelle, ungenutzte Exporte und Variablen); die Codeprüfung meldet keine Warnungen mehr.
- Übersetzungen: 224 neue Texte auf Englisch, Deutsch und Französisch; drei gleiche Beschriftungen (`gauge_view`, `wind_view`, `vis_view`) zu `view` zusammengefasst.

### Dokumentation
- Online-Doku, Elementreferenz und READMEs beschreiben alle neuen Ansichten, mit Screenshots auf Englisch und Deutsch (hell und dunkel).

## v2.6

### Elemente
- *3D Wetter* und *Wettermännchen*: **jeder Wert ist anklickbar** – das Temperaturfeld, die Wertekarten (Wind, Luftfeuchte, Luftdruck, Niederschlag, UV, Sonne, Sichtweite, Taupunkt, Bewölkung) und die frei in der Grafik angezeigten Werte öffnen jeweils die Detailansicht ihres eigenen Sensors (die Sonnenkarte öffnet `sun.sun`). Werte ohne eigenen Sensor öffnen die Wetter-Entität. Ein Klick auf den Rest der Grafik öffnet wie bisher die Wetter-Entität. Nicht im Designer und nicht, wenn das Element eine eigene `tap_action` hat.
- *Sichtweite*: zweite Darstellung **Entfernungsskala** (`view: scale`) – Wahrzeichen in ihrer echten Entfernung auf einer logarithmischen Skala von 50 m bis 60 km (Person, Haus, Baum, Kirchturm, Windrad, Hügel, Berge). Alles in Sichtweite leuchtet in der Farbe der Einstufung, von Rot bei dichtem Nebel bis Blau bei ausgezeichneter Sicht; eine leuchtende Markierung zeigt die Grenze, dahinter verschwinden die Wahrzeichen unscharf im treibenden Dunst. Die Entfernungsskala ist die **neue Standardansicht**; die bisherige Landschaft gibt es weiter als `view: landscape`. Neuer Schalter **Animation** (`animated`), um die Animation des Elements abzuschalten.
- Designer: Optionen mit bis zu drei Möglichkeiten (z. B. *Darstellung*) erscheinen immer als Knöpfe statt als Klappliste – lange Beschriftungen brechen um. Der Schalter für die Animation von *3D Wetter*, *Wettermännchen*, *3D Erde* und *Sichtweite* heißt jetzt *Animation* statt *Animiertes Symbol*.

### Übersetzungen
- **Alle Texte in eigenen Dateien:** Die Texte der Card, des Card-Editors, des Layout-Designers und des automatischen Wetterberichts stehen nicht mehr im Code, sondern in einer JSON-Datei pro Sprache – `src/translations/en.json`, `de.json`, `fr.json`. Englisch ist die vollständige Vorlage; was in einer Sprache fehlt oder leer ist, kommt automatisch aus dem Englischen, eine Übersetzung kann also Schritt für Schritt wachsen. `build.js` prüft die Dateien, zeigt, wie vollständig jede Sprache ist, und schreibt sie ins Bundle; `node build.js --missing <code>` listet die fehlenden Texte einer Sprache auf. Eine [Anleitung zum Übersetzen](../src/translations/README.md) erklärt, wie man eine Sprache verbessert oder eine neue hinzufügt.
- **Französisch** – vollständige französische Übersetzung von [@jmbrenot](https://github.com/jmbrenot): erste Texte für Wetterzustände, *Aktuelles Wetter* und *Mond* (Pull Request #2), danach alle Texte der Card, des Card-Editors, des Layout-Designers und des Wetterberichts (Pull Request #3).
- **Sprachauswahl:** Der Card-Editor zeigt jetzt alle vorhandenen Sprachen automatisch (vorher nur Deutsch und Englisch). Mit *Wie Home Assistant* nutzt die Card die Sprache des HA-Profils, wenn es dafür eine Übersetzung gibt.
- *Wetterbericht*: Der erzeugte Bericht baut seine Sätze jetzt aus Textvorlagen mit Platzhaltern (`card.report_text`) statt aus Code, so lässt er sich wie alles andere übersetzen. Die Texte auf Deutsch und Englisch sind unverändert.
- DWD-Warnungen online (Bright Sky): In anderen Sprachen als Deutsch wird der englische Warntext genutzt.
- *Wetterbericht*: Jeder Satz beginnt jetzt mit einem Großbuchstaben – auch wenn er mit einem kleingeschriebenen Wort anfängt, z. B. französischen Wochentagen, oder im Kurzbericht (*Chance of rain …*, *Wind from …*).
- *3D Wetter*: Die Wertekarte für Sonnenauf- / -untergang hieß immer *Sun* / *Sonne* – sie wird jetzt wie alle anderen Texte übersetzt (z. B. *Soleil*).

## v2.5

### Neues Element
- **Wettermännchen** (`weatherman`) – eine Figur, die sich passend zum Wetter anzieht, in derselben Szene wie das *3D Wetter* (Himmel, Wolken, Regen, Schnee, Nebel, Blitze, Regenbogen) und mit demselben Temperaturfeld, denselben Glaskarten und Werten in der Grafik. Die Kleidung folgt der gefühlten Temperatur (oder der gemessenen, `dress_by`): Top und Shorts mit Sonnenhut, Sonnenbrille und Eis bei Hitze, T-Shirt und Cap, Pullover, offene Jacke, Mantel mit Schal und Mütze, Daunenjacke mit Bommelmütze und Handschuhen bei Frost. Bei Regen, Hagel und Gewitter hält die Figur einen Schirm, der sich mit dem Wind neigt, und trägt Gummistiefel. Sie steht auf einer kleinen Wiese, die Schnee, Frost, Trockenheit, Pfützen und Blumen zeigt. Animiert (Blinzeln, Winken bei schönem Wetter, schwingender Schirm, flatternder Schal, Schweiß bei Hitze, Atemwolke bei Frost) oder als Standbild. Figur `man`, `woman` oder `frog`: Der **Wetterfrosch** trägt dieselbe Kleidung, nur ohne Kopfbedeckung, und quakt bei Regen wie im alten Volksglauben (die Schallblase bläht sich auf). Ein neu hinzugefügtes Element startet mit der Figur, oben links der Temperatur und Wind, Luftfeuchte und Luftdruck unter der Figur.
- Das *Wettermännchen* folgt den Regeln klassischer Wetteranzeigen: Mütze unter 10 °C, Schal und Haare wehen im Wind (über 20 km/h, unter 14 °C), ein geschlossener Schirm, wenn Regen wahrscheinlich ist (60 % oder mehr), und ein Gesichtsausdruck passend zum Wetter – lachend, freundlich, traurig bei Schmuddelwetter (Regen unter 10 °C), skeptisch bei Gewitter. Der Gesichtsausdruck lässt sich abschalten (`show_mood`), dann schaut die Figur immer fröhlich.

### Elemente
- *Wind*: zweite Darstellung **Windsack** (`view: windsock`) – ein rot-weißer Windsack an einem Mast; jeder Streifen steht für etwa 3 kn, bei 15 kn ist er ganz gestreckt, bei Flaute hängt er schlaff. Er zeigt dorthin, wohin der Wind weht, ein Kompass am Boden zeigt die genaue Richtung; animiert flattert er, und Windstreifen ziehen vorbei.
- *Stundenvorhersage*: **Sonnenauf- und -untergang** mit Uhrzeit, wie bei der Weather-Forecast-Karte (`show_sun_events`) – in der Liste und im Diagramm. Die Uhrzeit ersetzt die nächstliegende Stunde, der Stundenrhythmus bleibt also erhalten (z. B. 14 · 15 · 15:53 · 17). Die Uhrzeit ist in einem dunklen Orange hervorgehoben, das im hellen und dunklen Modus gut lesbar bleibt (änderbar über die CSS-Variable `--fwc-sun-time`).
- *Temp.- & Luftfeuchteverlauf*: dieselbe Option **Sonnenauf- und -untergang** (`show_sun_events`) für 12 / 24 / 48 Stunden – die Uhrzeit ersetzt die nächstliegende Stundenangabe an der Zeitachse.
- *Pollenflug*: **ausblenden, wenn kein Pollenflug ist** (`hide_when_empty`) – wie bei den Wetterwarnungen verschwindet das Element, und die Elemente darunter rücken nach oben, wenn für heute und morgen kein Pollenflug gemeldet ist.
- *Titel & Datum*: Editor und Doku sagen jetzt, woher der Standardtitel kommt – vom Namen der Home-Assistant-Installation (*Einstellungen → System → Allgemein → Name*).

### Fehlerbehebungen
- **Sensorauswahl:** Im Card-Editor und im Designer zeigen die Sensorlisten nicht mehr nur Sensoren mit passender `device_class`. Sensoren ohne Geräteklasse – z. B. Homematic-IP-Regenzähler, CCU-Systemvariablen, Template-, MQTT- oder ESPHome-Sensoren – werden jetzt ebenfalls angeboten und über ihre Einheit (mm, hPa, km/h, °C …) und beim Niederschlag auch über ihren Namen (Rain, Regen, Niederschlag …) erkannt. Vorher konnte die Liste für *Niederschlag* leer bleiben („Keine Elemente verfügbar“). Passt gar nichts, werden alle Sensoren angeboten.
- *Niederschlag*: Das Element nutzt den Niederschlagssensor aus dem Card-Editor (`sensors.precipitation`) jetzt auch im Modus *Heute* – vorher wurde er im Designer nur als übernommen angezeigt, während das Element die Menge aus der Vorhersage zeigte.

### Dokumentation
- Die [Online-Dokumentation](https://jayjojayson.github.io/flexible-weather-card/de.html) erklärt jetzt das neue Element und die Optionen der v2.5 mit Screenshots auf Deutsch und Englisch (hell und dunkel): *Wettermännchen* (Mann, Frau, Frosch, Regeln), der Windsack bei verschiedenen Windstärken, Stundenvorhersage und Temp.- & Luftfeuchteverlauf mit Sonnenauf- und -untergang (Liste und Diagramm), *Pollenflug* mit und ohne Pollen sowie ein neuer Screenshot des Layout-Designers mit dem *Wettermännchen* in der Elementliste.
- Die Startseite der Dokumentation zeigt drei Screenshots des Layout-Designers mit unterschiedlichen Aufbauten der Card im Bildwechsel (Wettermännchen, 3D-Wetterinsel, Dashboard).
- Neu: deutsche README (`docs/README.de.md`) und dieser deutsche Changelog (`docs/CHANGELOG.de.md`).

### Intern
- *3D Wetter* und *Wettermännchen* teilen sich eine Render-Funktion – das *3D Wetter* sieht genauso aus wie vorher.

## v2.4

### Elemente
- *Messwert*: **mehrere Werte in einer Kachel** – das neue **+** neben *Messgröße* im Designer fügt weitere Werte hinzu (z. B. Luftfeuchte, Taupunkt und Luftdruck nebeneinander), **×** entfernt sie. Jeder Wert kann einen eigenen Sensor haben. In schmalen Kacheln rücken die Werte ohne Symbole in zwei Spalten (`values`).
- *3D Wetter*: Ein neu hinzugefügtes Element startet jetzt als aufgeräumte Dashboard-Grafik – Insel mit Windrad, oben links die Temperatur und Wind, Luftfeuchte und Luftdruck unter der Insel; Temperaturfeld und Wertekarten sind aus und lassen sich nach Belieben einschalten. Bestehende Cards und die Vorlagen bleiben unverändert.
- *3D Wetter*: Die Werte unter der Insel (`show_values`) nutzen jetzt die Textfarbe des Themes – vorher waren sie weiß und in hellen Themes schlecht lesbar.
- *3D Wetter*: Die Oberseite der Insel hat jetzt eckige 90°-Ecken wie ihre Seiten – die abgerundeten Ecken ließen kleine dunkle Lücken an den Kanten.

## v2.3

### Fehlerbehebungen
- Designer: Bei breiten Vorschaubreiten (z. B. 1280 px) mit Zoom *Einpassen* flackert die Vorschau nicht mehr. Das passierte, wenn die Card ungefähr so hoch wie die Arbeitsfläche war (zum Beispiel nach dem Ändern des Innenabstands): Der Scrollbalken erschien, die Vorschau wurde kleiner, der Scrollbalken verschwand wieder und so weiter. Der Zoom hängt nicht mehr vom Scrollbalken ab. Alle Innenabstände (0–32 px) sind nutzbar.
- *Stundenvorhersage*: Mit 12-Stunden-Uhr (z. B. Englisch) wurden die Stunden abgeschnitten („10 …“) – AM / PM steht jetzt klein hinter der Zahl, so passt *10 AM* in schmale Spalten.
- 3D Erde: Die Windströme sind auch auf der Tagseite gut sichtbar – dort bekommt jede Linie einen dünnen dunklen Rand und kräftigeres Gelb / Orange, damit sie sich von hellen Wolken, Schnee und Wüsten abhebt. Die Nachtseite bleibt wie bisher.

### Dokumentation
- Neue **HTML-Dokumentation** auf Englisch und Deutsch (`docs/index.html`, `docs/de.html`, auch auf GitHub Pages): Funktionen, Installation, Layout-Designer, Konfiguration, Datenquellen und jedes Element mit Screenshots, Erklärung und allen Einstellungen, mit Suche. Standardmäßig hell; dunkler Modus und Sprache lassen sich oben rechts umschalten – auch die Screenshots wechseln zwischen hell und dunkel (die Wahl wird gemerkt; deutsche Browser öffnen beim ersten Besuch die deutsche Seite).
- Neue deutsche Elementreferenz `docs/elements.de.md`.
- Gestaltungsbeispiele nutzen jetzt **UIX** (UI eXtension, den Nachfolger von card-mod); card-mod funktioniert weiter mit dem alten Schlüssel `card_mod:`.
- README: HACS-Badge auf *Custom* geändert – die Card wird in HACS als benutzerdefiniertes Repository installiert (noch nicht in der Standardliste).

## v2.2

### Aktuelles Wetter
- Neue Darstellung **Wetterszene** (`display: scene`): animierter Himmel mit realistischen, selbst schattierten Wolken, Sonne mit Strahlen, Mond in seiner echten Phase, Sterne, Regen, Schnee, Hagel, Blitze, Nebel und Wind.
- Tief / Hoch nutzen jetzt deine eigenen Sensoren, wenn du sie setzt (`sensors.temperature_min` / `temperature_max` im Card-Editor oder `min_entity` / `max_entity` eines Elements *Min / Max heute*). Ohne Sensoren wird wie bisher die Vorhersage genutzt.

### 3D und Szenen
- Neues Element **3D Erde** (`earth`, Gruppe *Aktuell*): eine Erdkugel wie der Blick eines Wettersatelliten – echte Satellitenwolken (EUMETSAT über Live Cloud Maps, alle 3 Stunden), Tag-/Nachtgrenze am echten Sonnenstand mit Stadtlichtern auf der Nachtseite, Niederschlag aus dem Regenradar (RainViewer) und eine pulsierende Markierung an deinem Standort. Die Erde dreht sich langsam (3 Geschwindigkeiten) oder schaut ständig auf deinen Standort und lässt sich mit Maus oder Finger drehen (mit etwas Schwung; die feste Ansicht dreht nach 8 s zurück zu deinem Standort); Zoom 60–450 % (feineres Radar ab 250 %), Sternenhimmel, Temperatur und Werte (Luftdruck, Wind, Luftfeuchte) optional. Gezeichnet per WebGL auf dem Grafikchip, etwa 30 Bilder pro Sekunde nur während des Drehens und pausiert, sobald sie nicht sichtbar ist; die Bildgröße folgt der angezeigten Größe (`quality`). Einfacher Ersatz ohne WebGL.
- 3D Erde: neuer Schalter **Windströme** (`show_wind`, standardmäßig aus) – animierte Luftströmungen über der Kugel mit Richtung und Stärke (heller, gelb ab 54 km/h, orange ab 79 km/h), auch beim Drehen, Zoomen oder Drehen per Hand. Windvorhersage von Open-Meteo auf 423 Rasterpunkten (ganze Erde alle 10° × 20°, um deine Region alle 4° × 5°), höchstens alle 6 Stunden geladen, im Browser gespeichert und von allen Erdkugeln geteilt; nach einem Fehler (429) pausiert die Card 3 Stunden, auch über ein Neuladen der Seite hinweg. Mit `animated: false` werden die Ströme als stehende Linien gezeichnet.
- 3D Wetter: eine größere, gut sichtbare Pfütze vorne links neben dem See bei Regen (schräg gedreht, damit die Pfützen nicht wie eine Reihe wirken); alle Pfützen haben jetzt unregelmäßige, natürliche Formen statt Ovalen; Pfützen spiegeln den Himmel deutlicher.
- 3D Wetter: Regen fällt ruhiger und folgt dem aktuellen Niederschlag – leichter Regen (< 1 mm) weniger, kürzere und langsamere Tropfen, starker Regen (≥ 4 mm oder *Starkregen*) mehr, längere und schnellere Tropfen; ohne Wert mäßiger Regen.
- Online-Daten: Warten mehrere Cards auf dieselben Online-Daten, werden alle aktualisiert, sobald sie da sind (vorher nur die Card, die die Anfrage gestartet hat).
- Neues Element **3D Wetter** (`weather3d`, Gruppe *Aktuell*): animiertes 3D-Diorama – Wolken in mehreren Ebenen, Regen / Hagel / Schnee, die in die Szene fallen, Blitze, Nebel am See und eine schwebende Insel mit See, Bäumen und einem Windrad (Drehzahl und Richtung des Rotors folgen dem echten Wind, Bäume wiegen sich bei starkem Wind). Der Boden zeigt Regen, Trockenheit, Schnee und Bodenfrost. Glaskarten mit leichter Tönung zeigen alle Werte (Wind, Luftfeuchte, Luftdruck, Niederschlag, UV, Sonnenauf- / -untergang, Sichtweite, Taupunkt, Bewölkung) und halten ihren Text immer innen. Wetterszene, Insel und Temperaturfeld lassen sich ein- / ausschalten; bleibt nur die Insel, füllt sie das ganze Element. Nutzt den Temperatursensor aus dem Card-Editor.
- Neue Option **Wetterszene** (`show_scene`) für das Element *Temperatur*: füllt den Hintergrund mit der animierten Wetterszene.
- Designer: den ungenutzten Menüeintrag *Lücken schließen* und seinen Code entfernt.
- 3D Wetter: neuer Schalter **Werte in der Grafik** (`show_values`) – Temperatur frei oben links und Wind, Luftfeuchte und Luftdruck in einer freien Zeile unter der Insel, ohne Linien oder Kästen. Die Insel behält ihre Größe und Sonne / Mond bleiben frei – so ergibt die Insel allein eine schöne Dashboard-Grafik.
- Card: Auf Bildschirmen, die breiter sind als die Designer-Vorschau (z. B. *Volle Breite* in HA), wächst die Card jetzt **proportional** (Zeilen, Abstände, Schrift) und sieht aus wie im Designer, statt in die Breite gezogen zu werden (`design_width`, `keep_proportions`).
- Designer: neue Vorschaubreiten 1280 und 1600 px, **Zoom** (− / + / Einpassen, Strg + Mausrad, Strg + / − / 0), die gewählte Vorschaubreite merkt sich die Card; bis zu 24 Spalten.
- *Luftdruck*: neue Ringanzeige im Stil von *Luftfeuchte* (farbige Zonen, Striche, Zeiger, Wert in der Mitte), die den Platz besser nutzt; Einstufung und Abweichung vom Normaldruck daneben / darunter (`show_normal`). Beide Elemente passen jetzt nebeneinander zusammen.
- Designer: Ziehen und Größe ändern flackern nicht mehr an der Kante zwischen zwei Zeilen / Spalten – eine neue Zelle wird erst genommen, wenn du deutlich über ihre Mitte ziehst, so lassen sich Elemente direkt nebeneinander setzen, ohne zu springen.
- 3D Wetter: ein natürlicher See mit unregelmäßigem Ufer, flachem Rand, tieferer Mitte, Steinen und Schilf (das Schilf wiegt sich im Wind, der See schrumpft bei Trockenheit und friert im Winter zu); mit der Wetterszene schweben die Wolken höher über der Insel.
- 3D-Wetterinsel: Windsack (hängt bei Flaute, steht gerade bei Sturm, zeigt mit dem Wind), Hütte am See mit leuchtenden Fenstern und rauchendem Schornstein, blinkendes Flugwarnlicht bei Nacht, Pfützen, Schneemann, wirbelnde Blätter bei Sturm, Bodennebel, Blitzeinschlag mit Lichtblitz, Enten / Vögel / Schmetterlinge bei schönem Wetter, Regenbogen nach Regen, Bäume wechseln mit den Jahreszeiten (`season`, im Sommer etwas trockenerer Rasen) und der See friert unter 0 °C zu. Windrad, Windsack oder beides wählbar (`wind_object`). Die Insel steht still (kein Schweben / Schaukeln mehr).
- Leistung: Animationen pausieren, solange die Card außerhalb des sichtbaren Bereichs ist; das 3D Wetter zeichnet Regen / Schnee / Hagel als wenige Ebenen statt vieler einzelner Tropfen, Bäume als eine Fläche, Rauch, Blätter, Vögel und Schmetterlinge laufen auf der GPU, und die Sonnenstrahlen der Wetterszenen drehen sich nicht mehr – viel flüssiger auf Tablets. Animationen beachten die Geräteeinstellung *Bewegung reduzieren* (`respect_reduced_motion`).
- *Luftfeuchte* und *Luftdruck*: zweite Ansicht **Säule** (`view: column`) im Stil von *Niederschlag* – Messsäule, großer Wert, Zusatzwert (Taupunkt / Luftdrucktrend über 3 Stunden), Einstufung und Stundenbalken. Den stündlichen Luftdruck liefert die Wetter-Integration oder Open-Meteo.
- 3D Wetter: Windrad und Windsack nutzen jetzt Kartenrichtungen (Norden = oben, wie der Windpfeil) – Wind von unten links lässt den Windsack nach oben rechts zeigen.
- Fehlerbehebungen: Das Windrad hat eine echte Gondel (langer Körper mit Nabe) – bei Wind aus Osten oder Westen siehst du es von der Seite und erkennst, woher der Wind kommt; die Säulenansicht von *Luftfeuchte* / *Luftdruck* (und *Niederschlag*) behält ihre Balken in zweizeiligen Elementen und passt in schmale Elemente; *Mond* läuft auf kleinen Bildschirmen (Tablet) nicht mehr über; *Sonnenauf- / -untergang* zeigt die Tageslänge über dem Bogen, damit die Uhrzeiten Platz haben.
- *Sonnenauf- / -untergang*: einstellbare Sonnengröße (`sun_size`) und optionale Sonnenanimation (`animate_sun`).
- Aktuelles Wetter (Szenen-Darstellung) und Temperaturszene: dieselbe Stimmung bei Sonnenauf- und -untergang – warmer Himmel und Leuchten, leicht orange Sonne.
- 3D Wetter: Stimmung bei Sonnenauf- und -untergang – warmer Himmel, Leuchten am Horizont und Abendlicht, solange die Sonne nah am Horizont steht.
- *Sonnenstand 3D*: optionale **3D-Insel**, die den Boden der Kuppel füllt (`show_island`, mit Wahl Windrad / Windsack und Jahreszeit), und optionale Wetterwerte in den oberen Ecken (`show_values`: Temperatur, Luftdruck, Wind, Luftfeuchte).
- 3D Wetter: Die Sonnenstrahlen drehen sich wieder langsam statt des pulsierenden Leuchtens – auf einer eigenen GPU-Ebene, das kostet fast nichts; Vögel fliegen bei schönem Wetter nur noch ab und zu in unregelmäßigen Abständen durch.
- Regen, Hagel und Schnee fallen in allen Animationen ruhiger und langsamer (Wetterszene, 3D Wetter, Symbole).
- Sensoren: Der eigene Sensor eines Elements (z. B. in *Luftfeuchte*) wird von der ganzen Card genutzt, wenn kein Card-Sensor gesetzt ist – Reihenfolge je Wert: Card-Sensor > Element-Sensor > HA-Wetter-Integration > Open-Meteo.
- Handys: Cards mit mehr als 6 Spalten werden unter 600 px automatisch in höchstens zwei Spalten umgebaut (`mobile_layout`, `mobile_breakpoint`).
- Designer: zwei neue Vorlagen – **3D Wetter ausführlich** (3D-Diorama mit Wetterszene, allen Werten und Vorhersagen) und **Dashboard-Seite** (eine komplette Seite für die volle Breite, 12 Spalten – Wetterkarte, Warnkarte, 3D-Insel, Vorhersage, Wetterbericht, Diagramm, Regenradar und alle Werte).
- 3D Wetter: Aufbau von 7–9 Wertekarten in schmalen Elementen (unter etwa 330 px) korrigiert, bei dem die Karten unten herausliefen.
- *Temperatur*: Die Wetterszene kann als Hintergrund genutzt werden (`show_scene`), der Aufbau der Werte bleibt unverändert.

### Vorhersagen und Diagramme
- **Wischen**: *Tagesvorhersage* (bis 16 Tage), *Stundenvorhersage* (bis 48 Stunden) und *Temp.- & Luftfeuchteverlauf* lassen sich mit dem Finger seitlich wischen oder mit der Maus ziehen. Nichts einzuschalten, keine Scrollbalken.
- **Nach Temperatur eingefärbte Kurven** in *Tagesvorhersage*, *Stundenvorhersage* und im Verlaufsdiagramm. Feinere Farbstufen um 0 °C. Siehe [Farbskalen](color-scales.md) (englisch).
- *Tagesvorhersage*: animierte Tiefstwert-Linie (`animate_low`), Windzeile mit Pfeil und nach Windstärke gefärbter Geschwindigkeit (`show_wind`), Regenwahrscheinlichkeit ausblendbar (`show_pop`), Tiefstwert-Linie in Grau.
- *Stundenvorhersage*: optionales Temperaturdiagramm (`show_chart`) mit Feuchtekurve, Regenbalken, Regenwahrscheinlichkeit und Windzeile.
- Temperaturbeschriftungen in der Spaltenansicht stehen nie mehr in der Kurve.

### Elemente
- *Temperatur*: **Thermometer**, dessen Füllstand und Farbe der Temperatur folgen (`show_thermometer`).
- *Bild / iFrame*: **Vorlagen** für Windy, WetterOnline, den Radarfilm von wetterdienst.de und die DWD-Warnkarte. Windy und WetterOnline sind auf deinen Standort zentriert.
- *Sonnenauf- & -untergang*: nachts eine blasse Sonne am Horizont statt des Mondes.
- *Min / Max heute*: Die Sensorfelder zeigen alle Sensoren (keine Filterung mehr nach Geräteklasse).
- Wetterwarnungen: Eine aufgeklappte Warnung lässt das Element wachsen, bis der ganze Text lesbar ist – die Elemente darunter rücken nach unten, Elemente daneben behalten ihre Größe; ein flaches Element (z. B. nur für *Keine Wetterwarnungen*) zeigt lange Warnungen jetzt vollständig. Der farbige Balken links an jeder Warnung wurde entfernt – der farbige Hintergrund genügt.

### Fehlerbehebungen und Aufräumen im Code
- *Aktuelles Wetter*: In schmalen Elementen (z. B. auf dem Tablet) werden *gefühlt*, Tief / Hoch und die Details (Luftfeuchte, Wind, Regenwahrscheinlichkeit) nicht mehr ausgeblendet – sie rücken unter die Temperatur. Mit der Symbol-Darstellung beginnt dieser Aufbau schon unter 300 px, damit die Temperatur *gefühlt* nicht mehr überdeckt.
- Card-Editor: Die eigenen Sensoren für **gefühlte Temperatur**, **Taupunkt** und **Luftfeuchte** fehlten in der Liste (ein Kommentar im Code hatte sie verschluckt) – sie lassen sich wieder auswählen.
- *Min / Max heute* mit eigenen Sensoren (`min_entity` / `max_entity`): Die Card zeichnet jetzt neu, sobald sich diese Sensoren ändern (vorher erst beim nächsten anderen Update).
- Designer: Die Spaltenanzahl nimmt wie angeboten bis zu 24 Spalten an (vorher auf 12 begrenzt).
- Online-Daten: Nach einer fehlgeschlagenen Anfrage versucht es die Card wie vorgesehen nach 5 Minuten erneut (vorher erst nach der normalen Aktualisierungszeit).
- Ein Fehler in einem Element (Hintergrund oder Kopfzeile) kann nicht mehr die ganze Card leer lassen – nur dieses Element zeigt einen Hinweis.
- Leistung: Zahlen-/Datumsformatierer und die automatische Suche nach Warn-Entitäten werden wiederverwendet, statt bei jedem Home-Assistant-Update neu erstellt zu werden; die Insel in *Sonnenstand 3D* baut keinen versteckten Regen, keine Vögel und Wolken mehr; die Zwischenspeicher der Szenen sind begrenzt, so bleibt der Speicher auf Wand-Tablets auch nach vielen Dashboard-Wechseln stabil; eingebettete Cards gelöschter Elemente werden freigegeben.
- Ungenutzten Code, Styles und Texte entfernt.

### Dokumentation
- Neue [Elementreferenz](elements.de.md) und [Farbskalen](color-scales.md) (englisch).

## v2.1

- Regenradar: Esri-Grundkarte als Standard (kein Schlüssel nötig), Ortsnamen als eigene Ebene über dem Radar; OpenStreetMap und CARTO (mit eigenem API-Schlüssel) als Alternativen.
- Schriftgröße (`font_scale`) wirkt für alle Elemente.
- Designer: *Lücken schließen* korrigiert.
- Mehrere kleinere Fehlerbehebungen im Designer und in den Elementen.

## v2.0

Kompletter Neubau: Die Card ist jetzt ein **frei gestaltbares Layout**.

- Layout-Designer mit Drag & Drop, Größenänderung, Rückgängig, Vorlagen und Tastenkürzeln.
- 25 Elemente, Daten aus deinen Home-Assistant-Integrationen mit **Open-Meteo** als Ersatz (DWD-Warnungen über Bright Sky).
- Regenradar, Wetterbericht, 3D-Sonnenkuppel, animierte Wettersymbole, Pollenflug, Solarstrahlung.
- Alte v1-Konfigurationen werden automatisch umgewandelt.
