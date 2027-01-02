# Elemente

Jeder Baustein der Card ist ein **Element**. Du platzierst Elemente im [Layout-Designer](../README.md#the-layout-designer) (oder in YAML unter `elements:`). Diese Seite erklärt, was jedes Element zeigt, woher seine Daten kommen und welche Optionen es hat.

- [Optionen aller Elemente](#optionen-aller-elemente)
- **Aktuell:** [Titel & Datum](#header--titel--datum) · [Aktuelles Wetter](#current--aktuelles-wetter) · [3D Wetter](#weather3d--3d-wetter) · [Wettermännchen](#weatherman--wettermännchen) · [3D Erde](#earth--3d-erde) · [Wetterwarnungen](#warnings--wetterwarnungen)
- **Messwerte:** [Temperatur](#temperature--temperatur) · [Min / Max heute](#minmax--min--max-heute) · [Luftfeuchte](#humidity--luftfeuchte) · [Luftdruck](#pressure--luftdruck) · [Windkompass](#wind--windkompass) · [Sichtweite](#visibility--sichtweite) · [Niederschlag](#precipitation--niederschlag) · [UV-Index](#uv--uv-index) · [Solarstrahlung](#solar--solarstrahlung) · [Pollenflug](#pollen--pollenflug) · [Wetterbericht](#report--wetterbericht) · [Messwert](#value--messwert)
- **Sonne & Mond:** [Sonnenstand 3D](#sun--sonnenstand-3d) · [Sonnenauf- & -untergang](#sun_times--sonnenauf----untergang) · [Mond](#moon--mond)
- **Vorhersage:** [Tagesvorhersage](#forecast_daily--tagesvorhersage) · [Stundenvorhersage](#forecast_hourly--stundenvorhersage) · [Temp.- & Luftfeuchteverlauf](#chart--temp---luftfeuchteverlauf) · [Regenradar](#radar--regenradar)
- **Sonstiges:** [Entität](#sensor--entität) · [Bild / iFrame](#image--bild--iframe) · [HA-Karte](#card--ha-karte)

> **Woher kommen die Werte?** Jedes Element nimmt die erste Quelle, die einen Wert hat: eigene Entität → `sensors:` der Card → deine Wetter-Entität → Open-Meteo (online). Details unter [Datenquellen](../README.md#data-sources).
>
> **Größen** sind in Rasterzellen angegeben (Spalten × Zeilen). Die Elemente passen ihren Inhalt an den Platz an, den sie bekommen – du kannst sie also beliebig kleiner oder größer ziehen.

---

## Optionen aller Elemente

| Option | Beschreibung |
| --- | --- |
| `id`, `type` | Eindeutige ID und Elementtyp (setzt der Designer) |
| `x`, `y`, `w`, `h` | Position und Größe in Rasterzellen |
| `show_title` / `title` | Beschriftung des Elements anzeigen / eigenen Text verwenden |
| `style` | `tile` (gefüllte Kachel), `outline` (Rahmen), `flat` (ohne Hintergrund), `accent` (mit Akzentfarbe getönt), `none` |
| `color` | Akzentfarbe des Elements |
| `radius` | Eckenradius in px (überschreibt `element_radius` der Card) |
| `tap_action` | Aktion bei Klick – jede Home-Assistant-Aktion (`more-info`, `toggle`, `navigate`, `url`, `perform-action`, `assist`, `none`). Ohne diese Option öffnet ein Klick die Details der Entität des Elements |
| `double_tap_action` | Aktion bei Doppelklick. Nur wenn sie gesetzt ist, wartet ein einfacher Klick kurz auf einen zweiten |
| `hold_action` | Aktion bei langem Klick (eine halbe Sekunde halten) |
| `action_entity` | Entität für die Aktionen, falls es eine andere als die des Elements sein soll – z. B. ein Licht für `toggle`. Ohne `tap_action` öffnet ein Klick ihre Details |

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

---

## `header` – Titel & Datum

Eine Überschrift für die Card: Titel mit Datum und Uhrzeit. Auf Wunsch rechts das aktuelle Wettersymbol mit Temperatur.

**Uhr** (`view: clock`): die Uhrzeit groß und leicht, daneben Titel und Datum, darunter eine Linie für den ganzen Tag – das Tageslicht zwischen Sonnenauf- und -untergang ist hervorgehoben, der Punkt zeigt die aktuelle Uhrzeit. Ist die Uhrzeit abgeschaltet, steht dort der Tag des Monats.

**Standardgröße:** 6×1

| Option | Standard | Beschreibung |
| --- | --- | --- |
| `view` | `title` | `title` (Titel mit Datum und Uhrzeit) oder `clock` (große Uhr mit Tageslinie) |
| `text` | *(Name deiner Home-Assistant-Installation)* | Eigener Titel. Bleibt das Feld leer, nimmt die Card den Namen aus *Einstellungen → System → Allgemein → Name* – steht dort ein technischer Name (z. B. der Hostname), trage hier einfach deinen Ort ein |
| `show_date` | `true` | Datum anzeigen |
| `show_time` | `true` | Uhrzeit anzeigen |
| `show_condition` | `false` | Wettersymbol und Temperatur anzeigen |
| `align` | `left` | `left` / `center` / `right` |

---

## `current` – Aktuelles Wetter

Das große „Jetzt“-Element: Temperatur, Wetterzustand, gefühlte Temperatur, Tief / Hoch des Tages und eine Zeile mit Details (Luftfeuchte, Wind, Regenwahrscheinlichkeit).

**Standardgröße:** 6×3 · **Daten:** Wetter-Entität oder `sensors.temperature`; Tief / Hoch aus `sensors.temperature_min` / `temperature_max`, aus den Entitäten eines `minmax`-Elements, sonst aus der Vorhersage.

| Option | Standard | Beschreibung |
| --- | --- | --- |
| `display` | `icon` | `icon` = animiertes Wettersymbol · `scene` = das ganze Element wird zur **animierten Wetterszene** (siehe unten) |
| `entity` | *(Wetter-Entität)* | Eigener Temperatursensor |
| `show_condition` | `true` | Wetterzustand als Text anzeigen |
| `show_feels_like` | `true` | Gefühlte Temperatur anzeigen |
| `show_minmax` | `true` | Tief / Hoch des Tages anzeigen |
| `show_details` | `true` | Luftfeuchte, Wind und Regenwahrscheinlichkeit anzeigen |
| `temp_colors` | `false` | Temperatur nach ihrem Wert einfärben |
| `animated` | `true` | Symbol animieren |

**Wetterszene** (`display: scene`): ein Himmel passend zum aktuellen Wetter und zur Tageszeit – realistische Wolken (einmal erzeugt und danach nur bewegt, das schont den Browser), Sonne mit Strahlen, Mond in seiner echten Phase, Sterne, Regen, Schnee, Hagel, Blitze, Nebel und Wind. Steht die Sonne nah am Horizont (Sonnenauf- / -untergang), wird der Himmel warm lila-rosa-orange mit sanftem Leuchten; die Sonne bleibt an ihrem Platz. Wolken und Wettereffekte liegen *hinter* dem Text.

```yaml
- type: current
  display: scene
  x: 0
  y: 0
  w: 6
  h: 3
```

---

## `weather3d` – 3D Wetter

Ein animiertes **3D-Diorama** des aktuellen Wetters mit allen wichtigen Werten – die Szene bleibt ruhig und flach, nichts kippt mit Maus oder Finger.

Was du siehst:

- **Himmel** passend zu Wetter und Tageszeit (warme Farben bei Sonnenauf- und -untergang), mit Sonne (Strahlen) oder Mond (echte Phase) und nachts Sternen. Himmel, Sterne und Sonne / Mond stehen still (Sonne / Mond immer rechts vom Windrad); nur Wolken, Insel und Wetter bewegen sich davor. Die Wetterszene im Hintergrund lässt sich abschalten (`show_scene`).
- **Wolken in mehreren Ebenen** (dieselben realistischen Wolken wie in der Wetterszene), bei Regen und Sturm eine dunkle Wolkendecke. Die Szene bleibt dezent und läuft nach unten weich aus (wie im Element *Temperatur*), damit Insel und Karten im Mittelpunkt stehen.
- **Regen, Hagel und Schnee** fallen *in* die 3D-Szene – nahe Tropfen sind größer und schneller als ferne. Ringe auf dem Teich bei Regen, Blitze mit Lichtschein bei Gewitter.
- **Nebel** hängt über dem See und zwischen den Bäumen.
- **Schwebende Insel** mit natürlichem See (unregelmäßiges Ufer, Steine, Schilf), Kiefern, runden Bäumen, Büschen und einem markanten **Windrad**. Der Rotor dreht sich umso schneller, je stärker der echte Wind weht, und das Windrad steht im Wind. Bei Windstille (0 km/h) bleibt der Rotor stehen, die Windrichtung zeigt das Windrad weiter an. Ab einer frischen Brise **wiegen sich die Bäume** – je stärker der Wind, desto weiter.
- **Mehr Leben auf der Insel:** ein **Windsack** hinter der Hütte, links vom Windrad, der bei Flaute herunterhängt, bei Sturm waagerecht steht und mit dem Wind zeigt · eine kleine **Hütte am See**, deren Fenster nach Sonnenuntergang, bei Gewitter und an ganz bedeckten Tagen (≥ 95 % Bewölkung) leuchten und deren Schornstein bei Kälte raucht (der Rauch treibt mit dem Wind) · ein rotes **Flugbefeuerungslicht**, das nachts am Windrad blinkt · **Pfützen** mit Regenringen, wenn es regnet oder der Boden noch nass ist · ein **Schneemann** bei Schnee · **Blätter**, die bei Sturm über die Insel wirbeln · **Bodennebel** über Wiese und See · ein **Blitzeinschlag** neben dem Windrad, der die Insel erhellt · **Enten** auf dem See und **Vögel** am Himmel bei schönem Wetter, **Schmetterlinge** an warmen Tagen · ein **Regenbogen**, wenn während oder kurz nach Regen die Sonne scheint.
- **Jahreszeiten:** Die Laubbäume blühen im Frühling, sind im Sommer grün (der Rasen ist dann etwas trockener), färben sich im Herbst gelb-rot und sind im Winter kahl (Kiefern bleiben grün). Automatisch nach Datum (Südhalbkugel umgekehrt) oder fest mit `season`.
- **Der See friert zu** bei Temperaturen unter 0 °C – helles Eis mit Rissen und Schneeverwehungen.
- **Der Boden zeigt das Wetter:** verschneit bei Schnee oder Frost, nass und dunkel bei Regen, trocken und gelblich bei Dürre / Hitze, gefrorener Boden im Winter (Bodenfrost) und nachts dunkler.
- **Glaskarten** mit den Werten: die große Temperatur (nach Temperatur eingefärbt), Wetterzustand, gefühlte Temperatur, Tief / Hoch und eine Karte pro Wert. Jede Karte ist nur ganz leicht in ihrer Farbe getönt (kein farbiger Rand), Werte und Beschriftungen werden immer so verkleinert, dass sie in ihrer Karte bleiben.

**Startansicht:** Ein *3D Wetter*, das du im Designer hinzufügst, beginnt als aufgeräumte Dashboard-Grafik – die Insel mit Windrad, die Temperatur oben links sowie Wind, Luftfeuchte und Luftdruck unter der Insel (`wind_object: turbine`, `show_values: true`, Temperaturfeld und alle Wertekarten aus). Schalte ein, was du möchtest; die Standardwerte in der Tabelle gelten für YAML-Konfigurationen ohne diese Optionen.

**Standardgröße:** 6×5 (minimum 3×3). In kleinen Elementen werden weniger Karten gezeigt, damit nichts gedrängt wirkt. Schaltest du das Temperaturfeld und alle Wertekarten ab, füllt die Insel das ganze Element.

| Option | Standard | Beschreibung |
| --- | --- | --- |
| `entity` | *(`sensors.temperature` der Card / Wetter-Entität)* | Eigener Temperatursensor. Bleibt das Feld leer, wird automatisch der Sensor aus dem Card-Editor verwendet |
| `rain_entity` | *(`sensors.precipitation` der Card)* | Eigener Regensensor oder Regenmelder. Ein Sensor für die **Regenstärke** (mm/h) lässt es in der Szene regnen, sobald er Regen misst, auch wenn die Wetterdaten noch trocken melden. Ein Sensor für die **Menge** (z. B. Regen heute in mm) liefert die angezeigte Menge und nassen Boden bis drei Stunden nach dem letzten Regen. Ein **Regenmelder** (`binary_sensor`, nass / trocken) entscheidet, ob es in der Szene regnet; Menge und Stärke kommen dann weiter vom Niederschlagssensor der Card oder aus den Wetterdaten. Leer = die Sensoren aus dem Karten-Editor |
| `show_scene` | `true` | Wetterszene (Himmel, Wolken, Sonne / Mond) im Hintergrund |
| `show_landscape` | `true` | Insel mit Bäumen, See und Windrad (aus = nur Himmel, Wolken und Wetter) |
| `show_values` | `false` | **Werte in der Grafik:** Die Temperatur steht frei oben links (nur wenn das Temperaturfeld aus ist), *Wind* (Pfeil in Windrichtung), *Luftfeuchte* und *Luftdruck* in einer freien Zeile unter der Insel – ohne Linien und Kästen, die Insel behält ihre Größe und Sonne / Mond bleiben frei. Werte, die schon als Karte zu sehen sind, werden nicht wiederholt. Ideal, wenn du nur die Insel nutzt (Temperaturfeld und alle Karten aus) |
| `show_rain` | `false` | Regen in der Zeile mit den Werten (braucht `show_values`). Automatisch an, wenn du eine `rain_entity` einträgst |
| `wind_object` | `both` | Windrad und / oder Windsack auf der Insel: `both`, `turbine`, `windsock` |
| `season` | `auto` | Jahreszeit der Bäume: `auto` (nach Datum), `spring`, `summer`, `autumn`, `winter` |
| `show_temp` | `true` | Großes Temperaturfeld (aus = nur die Wertekarten) |
| `show_condition` | `true` | Wetterzustand als Text anzeigen |
| `show_feels_like` | `true` | Gefühlte Temperatur anzeigen |
| `show_minmax` | `true` | Tief / Hoch des Tages anzeigen |
| `temp_colors` | `true` | Große Temperatur nach ihrem Wert einfärben |
| `show_wind` | `true` | Karte *Wind* – Pfeil in Windrichtung, nach Stärke eingefärbt, Geschwindigkeit, Böen und Richtung |
| `show_humidity` | `true` | Karte *Luftfeuchte* |
| `show_pressure` | `true` | Karte *Luftdruck* (immer in hPa) |
| `show_precip` | `true` | Karte *Niederschlag* – Wahrscheinlichkeit und Menge (gemessen von deinem Sensor, sonst die Vorhersage für heute) |
| `show_uv` | `true` | Karte *UV-Index* mit Einstufung |
| `show_sun` | `true` | Karte *Sonnenauf- / -untergang* |
| `show_visibility` | `false` | Karte *Sichtweite* |
| `show_dew_point` | `false` | Karte *Taupunkt* |
| `show_clouds` | `false` | Karte *Bewölkung* |
| `animated` | `true` | Animationen (ziehende Wolken, Regen, wiegende Bäume, Rotor). Aus = Standbild |

> **Tipp:** Ab 7 Karten werden sie in drei Spalten angezeigt. Die Karten nutzen zuerst deine eigenen Sensoren (`sensors:` im Card-Editor), dann die Wetter-Entität, dann Open-Meteo – wie jedes andere Element.

```yaml
- type: weather3d
  show_visibility: true
  show_dew_point: true
  x: 0
  y: 0
  w: 6
  h: 5
```

---

## `weatherman` – Wettermännchen

Eine kleine **Figur, die sich passend zum Wetter anzieht** – in derselben Szene wie das *3D Wetter* (Himmel, Wolken, Regen, Schnee, Nebel, Blitz, Regenbogen) und mit denselben Werten. Statt auf der Insel steht die Figur auf einer kleinen runden Wiese.

Was die Figur trägt:

- **Die Kleidung folgt der Temperatur** – standardmäßig der *gefühlten* Temperatur (`dress_by`):
  - ab 26 °C: Top, kurze Hose, Sandalen – in der Sonne mit **Sonnenhut**, **Sonnenbrille** und einem **Eis** in der Hand
  - 19–26 °C: T-Shirt und kurze Hose, in der Sonne **Basecap** und **Sonnenbrille**
  - 13–19 °C: Pullover und Jeans
  - 7–13 °C: offene Jacke über dem Hemd
  - 1–7 °C: Mantel, **Schal** und **Mütze**, Winterstiefel
  - unter 1 °C: Daunenjacke, Schal, Mütze mit **Bommel**, **Handschuhe** und Winterstiefel
  - unter 10 °C immer eine **Mütze**, bei Wind über 20 km/h unter 14 °C ein **Schal**, der im Wind weht – und auch die **Haare** wehen (Basecap und Sonnenhut bleiben bei Wind zu Hause)
- **Hohe Regenwahrscheinlichkeit** (ab 60 %), solange es noch trocken ist: ein **geschlossener Regenschirm** in der Hand.
- **Regen, Hagel und Gewitter:** Die Figur hält einen **Regenschirm** (er neigt sich mit dem Wind) und trägt gelbe **Gummistiefel**, wenn es nicht zu kalt ist. Bei **Schnee** trägt sie mindestens den Mantel.
- **Der Boden folgt dem Wetter** wie bei der Insel: verschneit, gefroren, trocken und gelblich bei Hitze, nass mit **Pfützen** bei Regen, nachts dunkler – im Frühling und Sommer mit **Blumen**.
- **Animationen** (`animated`): Die Figur blinzelt, **winkt** ab und zu bei schönem Wetter, der Schirm wiegt sich im Regen, der Schal flattert, bei Hitze läuft ein **Schweißtropfen** herunter und bei Frost sieht man den **Atem** – mit einem kurzen Zittern ab und zu.
- Als Figur wählst du einen **Mann**, eine **Frau** oder einen **Wetterfrosch** (`figure`).
- **Gesichtsausdruck** (`show_mood`): lachend, wenn es trocken und unter 10 °C ist oder ab 19 °C die Sonne scheint, traurig bei Schmuddelwetter (Regen unter 10 °C), skeptisch bei Gewitter, sonst freundlich. Ausgeschaltet schaut die Figur immer fröhlich.
- Alles andere funktioniert wie beim *3D Wetter*: Wetterszene, Temperaturfeld, Glaskarten und die Werte in der Grafik (`show_values`).

**Wetterfrosch:** Der Frosch trägt dieselbe Kleidung wie die anderen Figuren, nur ohne Kopfbedeckung – Mütze, Basecap und Sonnenhut passen nicht zwischen seine Augen. Eine Anspielung auf den alten Volksglauben, dass ein quakender Frosch Regen ankündigt: Bei Regen bläht sich seine Schallblase auf (animiert).

**Startansicht:** Ein *Wettermännchen*, das du im Designer hinzufügst, beginnt mit der Figur, der Temperatur oben links sowie Wind, Luftfeuchte und Luftdruck unter der Figur (`show_values: true`, Temperaturfeld und alle Wertekarten aus). Die Standardwerte in der Tabelle gelten für YAML-Konfigurationen ohne diese Optionen.

**Standardgröße:** 6×5 (minimum 2×3). Schaltest du das Temperaturfeld und alle Wertekarten ab, füllt die Figur das ganze Element.

| Option | Standard | Beschreibung |
| --- | --- | --- |
| `entity` | *(`sensors.temperature` der Card / Wetter-Entität)* | Eigener Temperatursensor. Bleibt das Feld leer, wird automatisch der Sensor aus dem Card-Editor verwendet |
| `rain_entity` | *(`sensors.precipitation` der Card)* | Eigener Regensensor oder Regenmelder. Ein Sensor für die **Regenstärke** (mm/h) lässt es in der Szene regnen, sobald er Regen misst, auch wenn die Wetterdaten noch trocken melden. Ein Sensor für die **Menge** (z. B. Regen heute in mm) liefert die angezeigte Menge und nassen Boden bis drei Stunden nach dem letzten Regen. Ein **Regenmelder** (`binary_sensor`, nass / trocken) entscheidet, ob es in der Szene regnet; Menge und Stärke kommen dann weiter vom Niederschlagssensor der Card oder aus den Wetterdaten. Leer = die Sensoren aus dem Karten-Editor |
| `figure` | `man` | Figur: `man` (Mann), `woman` (Frau) oder `frog` (Wetterfrosch) |
| `show_mood` | `true` | Gesichtsausdruck passend zum Wetter (lachend, freundlich, traurig, skeptisch). Aus = immer ein fröhliches Gesicht |
| `dress_by` | `apparent_temperature` | Die Kleidung richtet sich nach der gefühlten (`apparent_temperature`) oder der gemessenen Temperatur (`temperature`) |
| `show_scene` | `true` | Wetterszene (Himmel, Wolken, Sonne / Mond) im Hintergrund |
| `show_values` | `false` | **Werte in der Grafik:** Temperatur oben links (nur wenn das Temperaturfeld aus ist) sowie *Wind*, *Luftfeuchte* und *Luftdruck* in einer freien Zeile unter der Figur |
| `show_rain` | `false` | Regen in der Zeile mit den Werten (braucht `show_values`). Automatisch an, wenn du eine `rain_entity` einträgst |
| `show_temp` | `true` | Großes Temperaturfeld (aus = nur die Wertekarten) |
| `show_condition` | `true` | Wetterzustand als Text anzeigen |
| `show_feels_like` | `true` | Gefühlte Temperatur anzeigen |
| `show_minmax` | `true` | Tief / Hoch des Tages anzeigen |
| `temp_colors` | `true` | Große Temperatur nach ihrem Wert einfärben |
| `show_wind` | `true` | Karte *Wind* |
| `show_humidity` | `true` | Karte *Luftfeuchte* |
| `show_pressure` | `true` | Karte *Luftdruck* |
| `show_precip` | `true` | Karte *Niederschlag* |
| `show_uv` | `true` | Karte *UV-Index* |
| `show_sun` | `true` | Karte *Sonnenauf- / -untergang* |
| `show_visibility` | `false` | Karte *Sichtweite* |
| `show_dew_point` | `false` | Karte *Taupunkt* |
| `show_clouds` | `false` | Karte *Bewölkung* |
| `animated` | `true` | Animationen der Figur und des Wetters. Aus = Standbild |

```yaml
- type: weatherman
  figure: woman
  show_temp: false
  show_wind: false
  show_humidity: false
  show_pressure: false
  show_precip: false
  show_uv: false
  show_sun: false
  show_values: true
  x: 0
  y: 0
  w: 3
  h: 5
```

---

## `earth` – 3D Erde

Eine Erdkugel wie aus dem Wettersatelliten: echte Wolkenbilder von Wettersatelliten, die Tag-/Nachtgrenze am aktuellen Sonnenstand mit Stadtlichtern auf der Nachtseite, Niederschlag aus dem Regenradar und eine Markierung an deinem Standort. Die Kugel kann sich langsam drehen oder immer auf deinen Standort schauen.

**Standardgröße:** 6×6 · **Daten (online):** Wolken- und Erdbilder von [Live Cloud Maps](https://github.com/matteason/live-cloud-maps) (Wolken: EUMETSAT, alle 3 Stunden neu; Erde: NASA Blue Marble / Earth at Night), Niederschlag von RainViewer (nur wo es Regenradar gibt – vor allem Europa, Nordamerika, Teile Asiens und Australien), optional Wind von Open-Meteo. Standort aus der Card / Home Assistant.

| Option | Standard | Beschreibung |
| --- | --- | --- |
| `view` | `rotate` | `rotate` – die Erde dreht sich langsam; `home` – feste Ansicht mit deinem Standort in der Mitte |
| `speed` | `medium` | Drehgeschwindigkeit: `slow` (3 min pro Umdrehung) / `medium` (90 s) / `fast` (40 s) |
| `zoom` | `100` | Größe der Kugel in % (60–450). Über 100 % schaust du näher auf die Region um deinen Standort (mit `view: home`); ab 250 % wird das Regenradar feiner geladen |
| `show_radar` | `true` | Niederschlag aus dem Regenradar auf der Kugel (Regen blau/grün, Schnee hell) |
| `show_wind` | `false` | **Windströme** als zusätzliche Ebene: animierte Luftströmungen mit Richtung und Stärke (blass weiß = schwach, heller = stärker, gelb ab 54 km/h, orange ab 79 km/h; auf der Tagseite mit dünnem dunklem Rand, damit sie über Wolken sichtbar bleiben). Daten: Windvorhersage von Open-Meteo 10 m über dem Boden an 423 Rasterpunkten (ganze Erde + feiner um deine Region), höchstens alle 6 Stunden geladen und im Browser gespeichert – Grenzen und Datenschutz siehe [README](../README.md#3d-earth--where-the-data-comes-from). Mit `animated: false` werden die Ströme als ruhende Linien gezeichnet |
| `show_night` | `true` | Tag-/Nachtgrenze mit Stadtlichtern auf der Nachtseite – Wolken, Küsten und Land bleiben wie im Mondlicht schwach sichtbar; aus = ganze Erde im Tageslicht |
| `show_marker` | `true` | Pulsierender Punkt an deinem Standort |
| `show_stars` | `true` | Sternenhimmel als Hintergrund; aus = Kachelhintergrund deines Themes |
| `interactive` | `true` | Kugel mit der Maus (in alle Richtungen) oder mit dem Finger (links / rechts, damit das Dashboard weiter scrollbar bleibt) drehen. Nach dem Loslassen dreht sie noch etwas nach; mit `view: home` dreht sie nach 8 Sekunden zurück zu deinem Standort, eine drehende Erde läuft einfach von der neuen Position weiter |
| `show_temp` | `true` | Aktuelle Temperatur oben links |
| `show_condition` | `true` | Wetterzustand unter der Temperatur |
| `show_values` | `false` | Luftdruck, Wind (mit Richtung) und Luftfeuchte unten links |
| `quality` | `normal` | Größe der Bilder: `low` (1024 px, für schwache Geräte) / `normal` (bis 2048 px) / `high` (bis 4096 px, für große oder gezoomte Ansichten). Die Card lädt nur so viel, wie die angezeigte Größe braucht |
| `animated` | `true` | Drehung und pulsierende Markierung |
| `day_image` / `night_image` | *(online)* | Eigene Bilder (equirektangular, 2:1) statt der Online-Bilder – z. B. Kopien in deinem `www`-Ordner |

**Gut zu wissen**
- Die Kugel wird per WebGL auf dem Grafikchip gezeichnet, beim Drehen mit etwa 30 Bildern pro Sekunde. Sie pausiert, sobald die Card nicht zu sehen ist (andere Dashboard-Ansicht, Browser-Tab im Hintergrund, weggescrollt). Mit `view: home` (und ohne Windströme) gibt es gar keine Animation – das Bild wird nur einmal pro Minute neu gezeichnet, wenn die Tag-/Nachtgrenze weiterwandert. Animierte Windströme kosten etwa 1 ms pro Bild.
- Satelliten können Wind nicht sehen. Der Wind auf der Kugel (`show_wind`) kommt deshalb aus einem Wettermodell (Open-Meteo-Vorhersage für die aktuelle Stunde), nicht aus den Satellitenbildern; den aktuellen Wert deiner Station zeigt `show_values`.
- Die Wolken sind **echte Satellitenbilder** (beobachtet, bis zu 3 Stunden alt) – keine Vorhersage. Der Regen ist das gemessene Radar der letzten Minuten. Die Kugel zeigt also, was wirklich da ist, auch wenn die Vorhersage etwas anderes sagt. An den Polen lassen die Satelliten kleine Lücken.
- Ohne WebGL wird eine einfache, flach schattierte Kugel gezeigt.

```yaml
- type: earth
  view: home
  zoom: 160
  show_values: true
  show_wind: true
  x: 0
  y: 0
  w: 6
  h: 6
```

---

## `warnings` – Wetterwarnungen

Zeigt die aktiven Wetterwarnungen. Ein farbiges Abzeichen in der Überschrift zeigt, wie viele Warnungen aktiv sind (Farbe = höchste Warnstufe).

**Karten** (`view: cards`): jede Warnung als Karte in ihrer Warnfarbe mit großem Symbol, vier Feldern für die Warnstufe und einem Balken, der zeigt, wie viel des Warnzeitraums schon vorbei ist. Ein Klick öffnet wie bisher den ganzen Text.

**Betroffene Gebiete und Link:** Liefert die Quelle sie mit, zeigt eine Warnung ihre Region, die betroffenen Gebiete, einen Knopf *Mehr Informationen* und den Absender. Die Card liest die Attribute `region`, `affected_areas` und `more_info_url` (auch `web`, `url` …). Für **NINA** wählst du die Binärsensoren (*Warnung 1*, *Warnung 2* …) als Warn-Entitäten: Seit Home Assistant 2026.11 enthalten sie diese Angaben nicht mehr als Attribute. Die Card holt sie deshalb aus den zugehörigen NINA-Sensoren und lädt den vollen Text mit der Aktion `nina.get_details`.

**Standardgröße:** 6×2 · **Daten:** DWD Weather Warnings (wird automatisch erkannt), NINA, Meteoalarm oder eigene Binärsensoren. Ohne Entität werden die DWD-Warnungen online über Bright Sky geladen (nur Deutschland).

| Option | Standard | Beschreibung |
| --- | --- | --- |
| `view` | `list` | `list` (kompakte Liste) oder `cards` (Karten mit Warnstufe und Zeitbalken) |
| `entities` | *(automatisch)* | Warn-Sensoren / Binärsensoren |
| `online` | `true` | DWD-Warnungen online laden, wenn es keine Entität gibt |
| `max` | `3` | Höchstzahl angezeigter Warnungen |
| `expanded` | `false` | Die vollständige Beschreibung jeder Warnung anzeigen |
| `hide_when_empty` | `false` | Element ausblenden, solange es keine Warnung gibt |
| `show_region` | `true` | Namen der Region anzeigen |
| `show_areas` | `true` | Betroffene Gebiete anzeigen: in der zugeklappten Warnung die ersten, in der aufgeklappten alle |
| `show_link` | `true` | Link mit mehr Informationen in der aufgeklappten Warnung anzeigen |

Ein Klick auf eine Warnung öffnet ihren vollständigen Text. Passt der Text nicht, wächst das Element, bis alles zu lesen ist: Die Elemente darunter rutschen nach unten, Elemente daneben behalten ihre Größe; ein weiterer Klick schließt sie wieder. So kann das Element flach bleiben – z. B. 6×1 oder 6×2 für die Zeile *Keine Wetterwarnungen* – und zeigt lange Warnungen trotzdem vollständig.

---

## `temperature` – Temperatur

Die Temperatur als großer Wert mit optionalem **Thermometer**.

**Ring** (`view: ring`): derselbe Ring wie bei Luftfeuchte und Luftdruck, als Farbskala von −20 bis 40 °C (einstellbar). Der Bereich zwischen Tiefst- und Höchstwert von heute leuchtet kräftig, der Zeiger zeigt die aktuelle Temperatur; daneben eine kurze Einstufung von *Frostig* bis *Heiß*.

**Standardgröße:** 2×2

| Option | Standard | Beschreibung |
| --- | --- | --- |
| `view` | `thermometer` | `thermometer` (großer Wert mit Thermometer) oder `ring` (Farbskala als Ring) |
| `entity` | *(Wetter-Entität / `sensors.temperature`)* | Eigener Sensor |
| `metric` | `temperature` | `temperature` / `apparent_temperature` (gefühlt) / `dew_point` (Taupunkt) |
| `show_feels_like` | `true` | Gefühlte Temperatur darunter anzeigen |
| `temp_colors` | `true` | Wert nach seiner Temperatur einfärben |
| `show_thermometer` | `true` | Thermometer anzeigen. Füllstand **und** Farbe folgen der Temperatur (Skala −15 … 40 °C, einstellbar) |
| `scale_min`, `scale_max` | *(automatisch)* | Unteres und oberes Ende der Temperaturskala für Thermometer und Ring, in der Einheit des Werts. Leer = `temp_min` / `temp_max` der Card. Ohne jede Angabe wächst die Skala von selbst mit, wenn ein Wert darüber oder darunter liegt, z. B. ein Boiler mit 50 °C |
| `decimals` | `1` | Nachkommastellen (0–2) |
| `show_scene` | `false` | Füllt den Hintergrund mit der animierten **Wetterszene** (wie in *Aktuelles Wetter*). Die Anordnung der Werte bleibt gleich |
| `show_label` | `true` | Ring: Einstufung anzeigen (*Frostig* … *Heiß*) |
| `show_minmax` | `true` | Höchst- und Tiefstwert von heute anzeigen (im Ring: Bereich von Tiefst- bis Höchstwert hervorheben) |

---

## `minmax` – Min / Max heute

Tiefst- und Höchsttemperatur von heute, auf Wunsch mit der aktuellen Temperatur dazwischen markiert.

**Tageskurve** (`view: curve`): statt des Balkens der Temperaturverlauf des Tages in den Temperaturfarben, mit der aktuellen Temperatur auf der Kurve. Liefert die Wetterintegration nur die kommenden Stunden, zeigt die Kurve die nächsten 24 Stunden (ab 3 Zeilen mit Uhrzeiten). Ohne Stundenwerte bleibt der Balken.

**Standardgröße:** 3×1 · **Daten:** `min_entity` / `max_entity` (z. B. deine eigenen Min-/Max-Sensoren), sonst die Vorhersage. Ab 2 Zeilen werden die Uhrzeiten von Tief und Hoch angezeigt.

| Option | Standard | Beschreibung |
| --- | --- | --- |
| `view` | `bar` | `bar` (Spanne als Balken) oder `curve` (Temperaturverlauf des Tages) |
| `min_entity` | *(`sensors.temperature_min`)* | Sensor für das heutige Tief – jeder `sensor` / `input_number` ist auswählbar |
| `max_entity` | *(`sensors.temperature_max`)* | Sensor für das heutige Hoch |
| `entity` | *(Wetter-Entität)* | Sensor für die aktuelle Temperatur |
| `show_current` | `true` | Aktuelle Temperatur markieren |
| `show_label` | `true` | Beschriftung anzeigen |
| `show_times` | `true` | Uhrzeiten von Tief und Hoch anzeigen (braucht ein größeres Element) |

> Setzt du hier `min_entity` / `max_entity` (oder im Card-Editor `sensors.temperature_min` / `temperature_max`), nutzt das Element *Aktuelles Wetter* dieselben Werte.

---

## `humidity` – Luftfeuchte

Relative Luftfeuchte als Ringanzeige mit Einstufung (trocken … feucht) und dem Taupunkt.

**Standardgröße:** 2×2

| Option | Standard | Beschreibung |
| --- | --- | --- |
| `entity` | *(automatisch)* | Eigener Feuchtesensor |
| `show_dew_point` | `true` | Taupunkt anzeigen |
| `show_comfort` | `true` | Einstufung anzeigen (trocken … feucht) |
| `view` | `ring` | `ring` = Ringanzeige · `column` = **Säulenansicht wie *Niederschlag*** – Messsäule, großer Wert, Luftfeuchte in % (Taupunkt als Zusatzwert, Komfort-Einstufung, stündliche Feuchtebalken). Stellst du *Niederschlag*, *Wind*, *Luftfeuchte* und *Luftdruck* nebeneinander, sehen alle gleich aus |
| `hours` | `12` | Säulenansicht: Anzahl der Stunden für die Balken (3 – 24) |
| `show_bars` | `true` | Säulenansicht: Stundenbalken anzeigen |
| `show_gauge` | `true` | Säulenansicht: Messsäule anzeigen |

---

## `pressure` – Luftdruck

Der Luftdruck auf einer Ringanzeige im gleichen Stil und in gleicher Größe wie *Luftfeuchte* – farbige Zonen (Tief … Hoch), Skalenstriche und ein Zeiger, der Wert in der Mitte. Daneben (breit) oder darunter (hoch): die Einstufung und die Abweichung vom Normaldruck (1013 hPa). Luftfeuchte und Luftdruck nebeneinander wirken so wie ein Paar.

**Standardgröße:** 2×2

| Option | Standard | Beschreibung |
| --- | --- | --- |
| `entity` | *(automatisch)* | Eigener Drucksensor |
| `min` / `max` | `960` / `1060` | Skala der Anzeige in hPa |
| `show_label` | `true` | Einstufung als Text anzeigen |
| `show_normal` | `true` | Abweichung vom Normaldruck anzeigen, z. B. *Normal +3 hPa* |
| `view` | `ring` | `ring` = Ringanzeige · `column` = **Säulenansicht wie *Niederschlag*** – Messsäule, großer Wert, Luftdruck (Tendenz der nächsten 3 Stunden als Zusatzwert, Wetter-Einstufung und Abweichung vom Normaldruck, stündliche Druckbalken). Stellst du *Niederschlag*, *Wind*, *Luftfeuchte* und *Luftdruck* nebeneinander, sehen alle gleich aus |
| `hours` | `12` | Säulenansicht: Anzahl der Stunden für die Balken (3 – 24) |
| `show_bars` | `true` | Säulenansicht: Stundenbalken anzeigen |
| `show_gauge` | `true` | Säulenansicht: Messsäule anzeigen |

---

## `wind` – Windkompass

Ein Kompass mit Windrichtung, der Geschwindigkeit in der Mitte, Böen und der Beaufort-Skala.

**Windsack** (`view: windsock`): ein rot-weißer Windsack an einem Mast. Wie in der Luftfahrt steht jeder Streifen für etwa 3 kn – bei 15 kn (etwa 28 km/h) ist er ganz gestreckt, bei Flaute hängt er schlaff herab. Er zeigt dorthin, wohin der Wind weht, ein Kompass am Boden zeigt die genaue Richtung, und animiert flattert er, während Windstreifen vorbeiziehen.

**Standardgröße:** 3×3

| Option | Standard | Beschreibung |
| --- | --- | --- |
| `view` | `compass` | `compass` (Kompass) oder `windsock` (Windsack) |
| `entity` | *(automatisch)* | Eigener Sensor für die Windgeschwindigkeit |
| `direction_entity` | *(automatisch)* | Eigener Sensor für die Windrichtung (Grad) |
| `gust_entity` | *(automatisch)* | Eigener Böen-Sensor |
| `show_gust` | `true` | Böen anzeigen |
| `show_beaufort` | `true` | Beaufort-Stufe und Beschreibung anzeigen |
| `show_details` | `true` | Details an der Seite anzeigen |

---

## `visibility` – Sichtweite

Sichtweite in km / mi.

**Entfernungsskala** (`view: scale`, Standard): Wahrzeichen in ihrer echten Entfernung auf einer logarithmischen Skala von 50 m bis 60 km – eine Person, ein Haus, ein Baum, ein Kirchturm, ein Windrad, Hügel und Berge. Alles in Sichtweite leuchtet in der Farbe der Einstufung (Rot bei dichtem Nebel bis Blau bei ausgezeichneter Sicht), eine leuchtende Markierung zeigt die Grenze, dahinter verschwinden die Wahrzeichen unscharf im treibenden Dunst. Auch bei Nebel farbig und gut lesbar.

**Landschaft** (`view: landscape`): die bisherige Darstellung – eine Landschaft, die umso mehr im Dunst verschwindet, je kürzer die Sicht ist.

**Farbige Darstellung** (`colorful: true`, Schalter *Farbige Darstellung* im Designer): beide Ansichten in natürlichen Farben – Himmel, Sonne, Wolken, Wiese, Hügel und Wahrzeichen. Der Himmel folgt der Sichtweite: warmes Licht bei Nebel, kräftiges Blau bei klarer Luft; nachts mit Mond und beleuchteten Fenstern. Größere Kacheln der Entfernungsskala sagen auch, wie weit man sieht, z. B. *Sicht bis zu den Hügeln*. Standardmäßig aus.

**Standardgröße:** 3×2 · **Daten:** Wetter-Entität, eigener Sensor oder Open-Meteo (viele Integrationen liefern den Wert nicht).

| Option | Standard | Beschreibung |
| --- | --- | --- |
| `entity` | *(automatisch)* | Eigener Sichtweiten-Sensor |
| `view` | `scale` | `scale` (Entfernungsskala mit Wahrzeichen) oder `landscape` (Landschaft im Dunst) |
| `colorful` | `false` | Natürliche Farben mit Himmel, Sonne bzw. Mond und Wiese, für beide Ansichten |
| `show_label` | `true` | Beschriftung anzeigen |
| `animated` | `true` | Animation (Windrad, Lichtschein und Dunst bzw. treibender Dunst) |

---

## `precipitation` – Niederschlag

Die Regenmenge als **Regenmesser** mit Wellen, die Regenwahrscheinlichkeit und kleine Balken für die nächsten Stunden.

**Regenverlauf** (`view: rainline`): sagt auf einen Blick, wann es regnet – *Regen ab 18:00*, *Regen bis 15:00* oder *Kein Regen in den nächsten 12 Std.* Darunter der Regen der nächsten Stunden als Wasserlinie; genau dort, wo es regnet, fallen Tropfen, bei Schnee Flocken.

**Auswertung** (`view: stats`): Regen heute, diese Woche, diesen Monat und dieses Jahr nebeneinander. Das Wasser im Messrohr zeigt den laufenden Zeitraum, die Marke den vorigen (gestern, Vorwoche, Vormonat, Vorjahr). Ein Klick auf ein Feld zeigt darunter die Balken der letzten 14 Tage, 8 Wochen oder 12 Monate mit ihrem Durchschnitt oder das laufende Jahr Monat für Monat neben dem Vorjahr.

Ein Sensor für die Menge reicht, z. B. Regen heute: Fehlende Zeiträume, den Vergleich und die Balken berechnet die Card aus der Langzeitstatistik von Home Assistant. Dafür braucht der Sensor eine `state_class`. Ohne Statistik zeigen die Felder die Werte deiner Sensoren. Die Balken erscheinen ab etwa 4 Zeilen Höhe (halbe Breite: 5); empfohlene Größe 6×4.

**Standardgröße:** 3×2

| Option | Standard | Beschreibung |
| --- | --- | --- |
| `view` | `gauge` | `gauge` (Regenmesser), `rainline` (Verlauf der nächsten Stunden) oder `stats` (Auswertung) |
| `view_switch` | `false` | Umschalter oben rechts im Element zwischen Regenmesser (oder Regenverlauf) und Auswertung. Nach dem Neuladen der Seite ist wieder die mit `view` eingestellte Darstellung zu sehen |
| `switch_view` | `gauge` | Mit `view: stats` und `view_switch`: die zweite Darstellung, `gauge` oder `rainline` |
| `entity` | *(automatisch)* | Eigener Niederschlagssensor (z. B. Regenmesser). Leer = der Niederschlagssensor aus dem Karten-Editor. Am besten passt ein Sensor mit der Menge von heute – ein Gesamtzähler zeigt seinen Gesamtwert |
| `mode` | `today` | `today` = Summe von heute · `current` = aktuelle Intensität |
| `hours` | `12` | Anzahl der Stunden im Balkendiagramm (3–24) |
| `show_bars` | `true` | Stundenbalken anzeigen (Deckkraft = Regenwahrscheinlichkeit) |
| `show_gauge` | `true` | Regenmesser anzeigen |
| `animated` | `true` | Regenverlauf: Tropfen fallen lassen (aus = Standbild) |
| `day_entity`, `week_entity`, `month_entity`, `year_entity` | *(automatisch)* | Auswertung: eigene Sensoren für die Menge eines Zeitraums. Leer = `rain_day`, `rain_week`, `rain_month`, `rain_year` der Card, sonst berechnet |
| `period` | `month` | Auswertung: zuerst gezeigte Balken – `day`, `week`, `month` oder `year` |
| `show_compare` | `true` | Auswertung: mit dem vorigen Zeitraum vergleichen und den Durchschnitt zeigen |
| `show_chart` | `true` | Auswertung: Balken anzeigen |

---

## `uv` – UV-Index

UV-Index mit Farbskala, einem Hinweis („Sonnenschutz nötig“) und dem heutigen Höchstwert.

**Sonnenstrahlen** (`view: rays`): eine Sonne mit zwölf Strahlen – jeder Strahl steht für eine UV-Stufe und leuchtet in deren Farbe. Die Strahlen bis zum Höchstwert von heute sind angedeutet.

**Standardgröße:** 3×2

| Option | Standard | Beschreibung |
| --- | --- | --- |
| `view` | `bar` | `bar` (Farbskala) oder `rays` (Sonne mit einem Strahl je UV-Stufe) |
| `entity` | *(automatisch)* | Eigener UV-Sensor |
| `show_hint` | `true` | Schutzhinweis anzeigen |
| `show_max` | `true` | Höchstwert von heute anzeigen |

---

## `solar` – Solarstrahlung

Die aktuelle Sonneneinstrahlung in W/m², die Tageskurve und die Tagessumme.

**Solarmodul** (`view: panel`): die Zellen eines Solarmoduls füllen sich mit der Strahlung (Anteil an `max`), darunter der Tag in Stundenbalken, die aktuelle Stunde ist hervorgehoben.

**Standardgröße:** 3×2 · **Daten:** dein Sensor (`sensors.solar_radiation`) oder Open-Meteo.

| Option | Standard | Beschreibung |
| --- | --- | --- |
| `view` | `sun` | `sun` (Sonne mit Tageskurve) oder `panel` (Solarmodul mit Stundenbalken) |
| `entity` | *(automatisch)* | Eigener Strahlungssensor |
| `show_curve` | `true` | Tageskurve anzeigen |
| `show_sum` | `true` | Tagessumme anzeigen |
| `max` | `1000` | Obergrenze der Skala in W/m² |
| `animated` | `true` | Solarmodul: Lichtreflex, der über das Modul wandert |

---

## `pollen` – Pollenflug

Die Pollenbelastung je Pflanze als 4-stufiger Balken, nach Belastung sortiert, mit einer Einstufung als Text.

**Ringe** (`view: rings`): jede Pollenart als Symbol in einem Ring mit vier Abschnitten – je mehr davon leuchten, desto höher die Belastung. Der kleine Punkt zeigt die Stufe von morgen.

**Standardgröße:** 3×3 · **Daten:** deine Pollensensoren (z. B. DWD Pollenflug) oder online über die Luftqualitäts-API von Open-Meteo (CAMS, nur Europa).

| Option | Standard | Beschreibung |
| --- | --- | --- |
| `view` | `list` | `list` (Liste mit Balken) oder `rings` (Symbole in Ringen) |
| `entities` | *(keine)* | Deine Pollensensoren |
| `online` | `true` | Online-Daten nutzen, wenn es keine Sensoren gibt |
| `hide_zero` | `true` | Pflanzen ohne Belastung ausblenden |
| `show_tomorrow` | `true` | Belastung für morgen anzeigen (falls vorhanden) |
| `hide_when_empty` | `false` | Element ausblenden, wenn heute und morgen kein Pollenflug gemeldet ist – die Elemente darunter rücken nach oben (wie bei den Wetterwarnungen) |

---

## `report` – Wetterbericht

Ein Wetterbericht als Text, mit Reitern für heute, morgen und übermorgen.

**Karten** (`view: cards`): aus den Knöpfen für die Tage werden kleine Tageskarten mit Wettersymbol, Höchst- und Tiefstwert, die Schlagzeile ist größer.

**Standardgröße:** 6×4 · **Daten:** ein Textsensor (z. B. der Wetterbericht-Sensor des DWD, Attribut `data`); ohne Sensor wird der Text **aus der Vorhersage erzeugt**.

| Option | Standard | Beschreibung |
| --- | --- | --- |
| `view` | `text` | `text` (Text mit Tagesknöpfen) oder `cards` (Tageskarten mit Symbol und Temperaturen) |
| `entity` | *(keine)* | Textsensor |
| `attribute` | `data` | Attribut, das den Text enthält |
| `range` | `today` | `today` / `tomorrow` / `day3` / `all` |
| `length` | `long` | `short` oder `long` (5–7 Sätze) |
| `show_tabs` | `true` | Tages-Reiter anzeigen |
| `show_headline` | `true` | Überschrift anzeigen |
| `show_meta` | `true` | Infozeile unter dem Text anzeigen |

---

## `value` – Messwert

Eine Zahl mit Symbol – ideal für kleine Zusatzwerte neben den großen Elementen. Mit dem **+** neben *Messwert* im Designer fügst du weitere Werte in dieselbe Kachel ein; sie stehen nebeneinander (in schmalen Kacheln zweispaltig ohne Symbole).

**Ring** (`view: ring`): das Symbol sitzt in einem kleinen Ring, der zeigt, wo der Wert auf seiner Skala liegt – in denselben Farben wie in den großen Elementen. Bei der Windrichtung zeigt ein Pfeil auf dem Kreis, woher der Wind kommt. In einer 1×1-Kachel steht der Wert im Ring.

**Standardgröße:** 2×1

| Option | Standard | Beschreibung |
| --- | --- | --- |
| `view` | `row` | `row` (Symbol und Wert) oder `ring` (Symbol im Ring mit Skala) |
| `metric` | `humidity` | Welcher Wert angezeigt wird (Temperatur, Luftfeuchte, Luftdruck, Windgeschwindigkeit, Böen, UV-Index, Bewölkung, …) |
| `entity` | *(automatisch)* | Eigener Sensor |
| `icon` | *(automatisch)* | Eigenes Symbol, z. B. `mdi:water` |
| `decimals` | *(automatisch)* | Nachkommastellen (0–3) |
| `temp_colors` | `false` | Wert nach Temperatur einfärben (bei Temperaturwerten) |
| `values` | *(keine)* | **Weitere Messwerte** in derselben Kachel – eine Liste aus `metric` (und optional `entity`, `icon`, `name`). Im Designer: **+** neben *Messwert* fügt einen hinzu, **×** entfernt ihn. `decimals` und `temp_colors` gelten für alle Werte |

```yaml
- type: value
  metric: humidity
  values:
    - metric: dew_point
    - metric: pressure
  temp_colors: true
  x: 0
  y: 0
  w: 6
  h: 1
```

---

## `sun` – Sonnenstand 3D

Eine 3D-Himmelskuppel mit der Bahn der Sonne (und nachts dem Mond), basierend auf meiner *Sun Position Card*. Wolken, Regen, Schnee und Blitze des aktuellen Wetters können in der Kuppel angezeigt werden.

**Horizont** (`view: horizon`): die Höhe der Sonne über 24 Stunden mit dem Horizont als Linie. Der Hintergrund zeigt Nacht, Dämmerung und Tageslicht, die Sonne steht auf ihrer aktuellen Höhe; dazu Auf- und Untergang, der Höchststand des Tages und die gepunktete Bahn des Mondes. Funktioniert auch bei Mitternachtssonne und Polarnacht.

**Standardgröße:** 6×4 · **Daten:** `sun.sun` (oder `sun_entity`), sonst aus deinem HA-Standort berechnet.

| Option | Standard | Beschreibung |
| --- | --- | --- |
| `view` | `dome` | `dome` (3D-Kuppel) oder `horizon` (Sonnenhöhe über den Tag). `show_track`, `weather_overlay`, `show_island` und `show_values` gehören zur Kuppel |
| `show_times` | `true` | Uhrzeiten von Sonnenauf- und -untergang anzeigen |
| `show_track` | `true` | Bahn der Sonne anzeigen |
| `show_moon` | `true` | Nachts den Mond anzeigen |
| `weather_overlay` | `true` | Wettereffekte anzeigen (Wolken, Regen, …) |
| `show_info` | `false` | Höhe und Azimut anzeigen |
| `show_island` | `false` | Den Boden der Kuppel mit der **3D-Insel** aus *3D Wetter* füllen – grüner Rasen (oder Schnee, Frost, Dürre) über den ganzen Boden mit Bäumen, See, Haus, Windrad / Windsack darauf, mit allen Wetterdetails (Haus, Windrad / Windsack, Bäume, Jahreszeiten, Schnee, Frost …). Wolken und Regen zeigt die Kuppel selbst |
| `wind_object` | `both` | Mit Insel: Windrad, Windsack oder beides |
| `show_values` | `false` | Wetterwerte in den freien oberen Ecken neben der Kuppel – Temperatur oben links, Luftdruck, Wind (Pfeil in Windrichtung) und Luftfeuchte oben rechts. Die Kuppel behält ihre Größe |
| `season` | `auto` | Mit Insel: Jahreszeit der Bäume |

---

## `sun_times` – Sonnenauf- & -untergang

Ein kleiner Sonnenbogen mit Sonnenaufgang, Sonnenuntergang, Tageslänge und verbleibendem Tageslicht. Nachts zeigt eine blasse Sonne am Horizont, wo die Sonne als Nächstes aufgeht (hier kein Mond – der Mond hat sein eigenes Element).

**Tagesuhr** (`view: dial`): ein Zifferblatt für den ganzen Tag – Mittag oben, Mitternacht unten; gelb ist das Tageslicht, orange die Dämmerung, blau die Nacht. Die Sonne (nachts der Mond) wandert mit der Uhrzeit um das Zifferblatt.

**Standardgröße:** 3×2

| Option | Standard | Beschreibung |
| --- | --- | --- |
| `view` | `arc` | `arc` (Sonnenbogen) oder `dial` (Tagesuhr). `sun_size` und `animate_sun` gehören zum Bogen |
| `show_day_length` | `true` | Tageslänge anzeigen |
| `show_remaining` | `true` | Verbleibendes Tageslicht anzeigen |
| `sun_size` | `100` | Größe der Sonne auf dem Bogen in % (50 – 250) |
| `animate_sun` | `false` | Sonne animieren (drehende Strahlen, pulsierendes Leuchten) |

---

## `moon` – Mond

Der Mond in seiner echten Phase mit Beleuchtung, Mondauf- / -untergang und dem nächsten Voll- / Neumond.

**Mondwoche** (`view: week`): der Mond von heute groß in der Mitte, daneben drei Tage davor und danach, darunter ein Balken mit der aktuellen Stelle im Mondzyklus von Neumond zu Neumond (Vollmond in der Mitte).

**Standardgröße:** 3×2 · **Daten:** `sensor.moon_phase` (oder `moon_entity`) für die Phase; Beleuchtung und Uhrzeiten werden berechnet.

| Option | Standard | Beschreibung |
| --- | --- | --- |
| `view` | `phase` | `phase` (aktuelle Phase) oder `week` (sieben Tage und Mondzyklus) |
| `entity` | `sensor.moon_phase` | Mondphasen-Sensor |
| `show_times` | `true` | Mondaufgang und -untergang anzeigen |
| `show_next` | `true` | Nächsten Voll- / Neumond anzeigen |

---

## `forecast_daily` – Tagesvorhersage

Die Vorhersage für die nächsten Tage. Zwei Ansichten:

- **Liste** – eine Zeile pro Tag: Symbol, Regenwahrscheinlichkeit, Tief, ein Temperaturbalken, Hoch.
- **Spalten** – eine Spalte pro Tag mit **Temperaturkurve**, optionaler Feuchtekurve, Regenbalken, Regenwahrscheinlichkeit und einer Windzeile. Die Kurve wechselt mit der Temperatur ihre Farbe (siehe [Farbskalen](color-scales.md)), so ist ein Anstieg von −1 °C auf 4 °C sofort zu sehen.

**Wischen:** Die Card lädt bis zu **16 Tage**. `days` ist die Zahl der gleichzeitig sichtbaren Tage – wische nach links / rechts (oder ziehe mit der Maus), um die folgenden Tage zu sehen. Keine Scrollbalken, nichts einzuschalten.

**Standardgröße:** 6×4

| Option | Standard | Beschreibung |
| --- | --- | --- |
| `days` | `5` | Gleichzeitig sichtbare Tage (2–16). Weitere Tage erreichst du durch Wischen |
| `variant` | `auto` | `list` / `columns` / `auto` (Liste in kompakten Elementen, Spalten in breiten, flachen Elementen) |
| `show_precip` | `true` | Regenwahrscheinlichkeit anzeigen |
| `show_bars` | `true` | *Liste:* Temperaturbalken anzeigen |
| `show_temp_line` | `false` | *Spalten:* Temperaturkurve anzeigen |
| `show_humidity_line` | `false` | *Spalten:* Feuchtekurve anzeigen |
| `animate_low` | `false` | *Spalten:* Die gestrichelte Linie der Tiefstwerte läuft wie ein Zug (braucht `show_temp_line`) |
| `show_rain_bars` | `true` | *Spalten:* Regenbalken anzeigen |
| `show_pop` | `true` | *Spalten:* Regenwahrscheinlichkeit anzeigen (braucht `show_precip`) |
| `show_wind` | `false` | *Spalten:* Windzeile anzeigen – ein Pfeil in Windrichtung, nach Windstärke eingefärbt, mit der Geschwindigkeit |
| `animated` | `false` | Wettersymbole animieren |

> Bei vielen sichtbaren Tagen (mehr als 10 / 13) wechselt die Card automatisch zu einer dichteren Anordnung und blendet die Windwerte aus.

```yaml
- type: forecast_daily
  variant: columns
  days: 7
  show_temp_line: true
  animate_low: true
  show_wind: true
  x: 0
  y: 4
  w: 6
  h: 5
```

---

## `forecast_hourly` – Stundenvorhersage

Die nächsten Stunden als Reihe aus Symbolen und Temperaturen. Mit `show_chart` wird daraus ein Temperaturdiagramm wie bei der Tagesvorhersage.

**Wischen:** Es werden bis zu **48 Stunden** geladen, `hours` ist die Zahl der sichtbaren Stunden – wische, um spätere Stunden zu sehen.

**Standardgröße:** 6×2

| Option | Standard | Beschreibung |
| --- | --- | --- |
| `hours` | `12` | Gleichzeitig sichtbare Stunden (3–48) |
| `step` | `1` | Jede n-te Stunde anzeigen (1–6) |
| `show_precip` | `true` | Regenwahrscheinlichkeit anzeigen |
| `show_chart` | `false` | Temperaturkurve anzeigen (nach Temperatur eingefärbt) |
| `show_humidity_line` | `false` | *Mit Diagramm:* Feuchtekurve |
| `show_rain_bars` | `true` | *Mit Diagramm:* Regenbalken |
| `show_pop` | `true` | *Mit Diagramm:* Regenwahrscheinlichkeit (braucht `show_precip`) |
| `show_wind` | `false` | *Mit Diagramm:* Windzeile |
| `show_sun_events` | `false` | Sonnenaufgang und -untergang mit Uhrzeit einblenden – die Uhrzeit ersetzt die nächstliegende Stunde, der Stundenrhythmus bleibt (wie bei der Weather-Forecast-Karte) |
| `animated` | `false` | Wettersymbole animieren |

---

## `chart` – Temp.- & Luftfeuchteverlauf

Ein Liniendiagramm der Temperatur (auf Wunsch mit Luftfeuchte) über die nächsten Stunden oder Tage, mit Regenbalken und einer „Jetzt“-Markierung.

**Wischen:** Das Diagramm enthält bis zu 48 Stunden (oder 16 Tage); `range` ist der sichtbare Ausschnitt.

**Sonnenauf- und -untergang** (`show_sun_events`): Die Uhrzeit von Sonnenauf- und -untergang ersetzt die nächstliegende Stundenangabe an der Zeitachse – hervorgehoben in dunklem Orange. Die übrigen Beschriftungen behalten ihren Rhythmus.

**Säulen** (`view: pillars`): eine Säule je Stunde in der Farbe ihrer Temperatur, die aktuelle Stunde ist umrandet; Regen erscheint als blauer Fuß. Mit `range: daily` reicht jede Säule vom Tiefst- bis zum Höchstwert des Tages. Die Luftfeuchte bleibt eine Linie.

**Standardgröße:** 6×3

| Option | Standard | Beschreibung |
| --- | --- | --- |
| `view` | `line` | `line` (Kurve) oder `pillars` (eine Säule je Stunde / Tag) |
| `series` | `temperature` | `temperature` oder `temperature_humidity` |
| `range` | `24` | Sichtbarer Ausschnitt: `12` / `24` / `48` Stunden oder `daily` (Tage) |
| `show_precip` | `true` | Regenbalken anzeigen |
| `show_values` | `true` | Werte im Diagramm anzeigen |
| `show_now` | `true` | „Jetzt“ markieren |
| `show_sun_events` | `false` | Sonnenaufgang und -untergang einblenden – die Uhrzeit ersetzt die nächstliegende Stundenangabe an der Zeitachse (nur bei 12 / 24 / 48 Stunden) |

---

## `radar` – Regenradar

Ein animierter Radarfilm über einer Karte, mit deinem Standort in der Mitte.

**Radarschirm** (`view: scope`): die Karte als runder Radarschirm mit deinem Standort in der Mitte, beschrifteten Entfernungsringen (km oder mi, passend zum Zoom) und Himmelsrichtungen. Der umlaufende Strahl richtet sich nach der Animationseinstellung der Card.

**Standardgröße:** 6×5 · **Daten:** DWD-Radar (Deutschland) oder RainViewer (weltweit, max. Zoom 7). Grundkarte: Esri (ohne Schlüssel), OpenStreetMap oder CARTO (eigener kostenloser API-Schlüssel).

| Option | Standard | Beschreibung |
| --- | --- | --- |
| `view` | `map` | `map` (Karte) oder `scope` (runder Radarschirm mit Entfernungsringen) |
| `provider` | `auto` | `auto` / `dwd` / `rainviewer` |
| `zoom` | `7` | Kartenzoom (4–10) |
| `frames` | `7` | Anzahl der Radarbilder |
| `speed` | `600` | Zeit pro Bild in ms |
| `map_style` | `auto` | `auto` (folgt dem HA-Theme) / `light` / `dark` |
| `map_source` | `esri` | `esri` / `osm` / `carto` |
| `map_key` | *(keiner)* | CARTO-API-Schlüssel (nur für `carto`, [hier anfordern](https://carto.com/basemaps/apikey/)) |
| `show_labels` | `true` | Ortsnamen über dem Radar |
| `show_marker` | `true` | Markierung deines Standorts |
| `show_time` | `true` | Uhrzeit des angezeigten Bildes |

---

## `sensor` – Entität

Eine kleine Kachel für jede beliebige Home-Assistant-Entität (Schalter, Licht, Sensor, …).

**Taste** (`view: button`): Name und Zustand wie ein moderner Schalter – Symbol und Kachel leuchten, solange die Entität an ist, und schaltbare Entitäten zeigen einen kleinen Schieber. In größeren Kacheln steht das Symbol oben und der Text unten.

**Standardgröße:** 2×1

| Option | Standard | Beschreibung |
| --- | --- | --- |
| `view` | `row` | `row` (Symbol mit Name und Zustand) oder `button` (Taste mit Schalter) |
| `entity` | *(keine)* | Die Entität |
| `name` | *(Name der Entität)* | Eigener Name |
| `icon` | *(Symbol der Entität)* | Eigenes Symbol |
| `tap` | `auto` | `auto` (Umschalten bei Schaltern / Lichtern, sonst more-info) / `more-info` / `toggle` / `none` |

---

## `image` – Bild / iFrame

Zeigt ein Bild (regelmäßig aktualisiert) oder bettet eine Webseite ein. Viele Wetterseiten gibt es als **Vorlagen**:

| Vorlage | Was sie zeigt |
| --- | --- |
| `windy` | Windy-Wetterkarte – auf deinen Standort zentriert, Ebene wählbar mit `overlay` |
| `wetteronline` | WetterOnline-Regenradar – auf deinen Standort zentriert |
| `radarfilm_de` | Radarfilm für Deutschland von wetterdienst.de (GIF, lädt alle 5 Minuten neu) |
| `dwd_warnings` | DWD-Warnkarte (`SchilderPD.jpg`) – ersetze das `PD` im Dateinamen durch das Kürzel deiner Region |
| `custom` | Deine eigene `url` |

**Standardgröße:** 6×4

| Option | Standard | Beschreibung |
| --- | --- | --- |
| `preset` | `custom` | Siehe Tabelle oben |
| `overlay` | `temp` | *Windy:* `temp` / `rain` / `wind` / `clouds` / `pressure` |
| `zoom` | `6` (Windy) / `8` (WetterOnline) | *Windy / WetterOnline:* Kartenzoom (3–12) |
| `url` | *(keine)* | Adresse des Bildes oder der Seite (`custom` und die statischen Vorlagen) |
| `mode` | `auto` | `auto` (Bilddateien als Bild, alles andere als iFrame) / `image` / `iframe` |
| `fit` | `cover` | `cover` (füllen) oder `contain` (ganz zeigen) |
| `refresh` | `0` | Alle n Sekunden neu laden (0 = nie) |

> **Gut zu wissen:** Manche Webseiten erlauben nicht, in einem iFrame eingebettet zu werden. Nimm dann die Bildadresse der Seite.

```yaml
- type: image
  preset: windy
  overlay: rain
  zoom: 6
  x: 0
  y: 9
  w: 6
  h: 5
```

---

## `card` – HA-Karte

Bettet eine beliebige andere Lovelace-Card in das Layout ein (z. B. einen Graphen, einen Button oder eine Kamera-Card).

**Standardgröße:** 6×4

| Option | Beschreibung |
| --- | --- |
| `card` | Die Konfiguration der eingebetteten Card (YAML) |

```yaml
- type: card
  card:
    type: history-graph
    entities:
      - sensor.balcony_temperature
  x: 0
  y: 14
  w: 6
  h: 4
```
