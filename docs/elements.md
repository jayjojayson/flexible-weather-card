# Elements

Every piece of the card is an **element**. You place elements in the [layout designer](../README.md#the-layout-designer) (or in YAML under `elements:`). This page explains what each element shows, where its data comes from and which options it has.

- [Options every element has](#options-every-element-has)
- **Current:** [Title & date](#header--title--date) · [Current weather](#current--current-weather) · [3D weather](#weather3d--3d-weather) · [Weather buddy](#weatherman--weather-buddy) · [3D earth](#earth--3d-earth) · [Weather warnings](#warnings--weather-warnings)
- **Measurements:** [Temperature](#temperature) · [Min / max today](#minmax--min--max-today) · [Humidity](#humidity) · [Air pressure](#pressure--air-pressure) · [Wind compass](#wind--wind-compass) · [Visibility](#visibility) · [Precipitation](#precipitation) · [UV index](#uv--uv-index) · [Solar radiation](#solar--solar-radiation) · [Pollen](#pollen) · [Weather report](#report--weather-report) · [Single value](#value--single-value)
- **Sun & moon:** [Sun position 3D](#sun--sun-position-3d) · [Sunrise & sunset](#sun_times--sunrise--sunset) · [Moon](#moon)
- **Forecast:** [Daily forecast](#forecast_daily--daily-forecast) · [Hourly forecast](#forecast_hourly--hourly-forecast) · [Temperature & humidity trend](#chart--temperature--humidity-trend) · [Rain radar](#radar--rain-radar)
- **Other:** [Any entity](#sensor--any-entity) · [Image / iFrame](#image--image--iframe) · [Any Lovelace card](#card--any-lovelace-card)

> **Where do the values come from?** Every element uses the first source that has a value: its own entity → the card's `sensors:` → your weather entity → Open-Meteo (online). Details in [Data sources](../README.md#data-sources).
>
> **Sizes** are given in grid cells (columns × rows). The elements adapt their content to the space they get, so you can make them smaller or larger as you like.

---

## Options every element has

| Option | Description |
| --- | --- |
| `id`, `type` | Unique id and element type (set by the designer) |
| `x`, `y`, `w`, `h` | Position and size in grid cells |
| `show_title` / `title` | Show the label of the element / use your own text |
| `style` | `tile` (filled tile), `outline`, `flat` (no background), `accent` (tinted with the accent color), `none` |
| `color` | Accent color of the element |
| `radius` | Corner radius in px (overrides the card's `element_radius`) |
| `tap_action` | Action on tap – any Home Assistant action (`more-info`, `toggle`, `navigate`, `url`, `perform-action`, `assist`, `none`). Without it, a tap opens the details of the element's entity |
| `double_tap_action` | Action on double tap. Only if it is set, a single tap waits briefly for a second one |
| `hold_action` | Action on hold (press for half a second) |
| `action_entity` | Entity for the actions, if it should be a different one than the entity of the element – e.g. a light for `toggle`. Without `tap_action` a tap opens its details |

### Interactions

Every element can have its own actions, like the cards of Home Assistant: on **tap**, **double tap** and **hold**. In the designer select an element and open the box *Interactions* at the end of the right pane. It uses the action editor of Home Assistant – open the details, switch, navigate to another dashboard, open a URL, run an action (e.g. a script or a scene) or start Assist. Optionally choose an **entity for the actions**, if it should not be the entity of the element.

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
  action_entity: light.terrace   # used by toggle and more-info
```

Without own actions everything stays as before: a tap opens the details of the element. In *3D weather* and *Weather buddy* every value opens its own details, as long as neither `tap_action` nor `action_entity` is set. For *Image / iFrame* and *HA card* the embedded content no longer reacts to taps itself as soon as an action is set up.

---

## `header` – Title & date

A heading for the card: title plus date and time. Optionally shows the current weather icon and temperature on the right.

**Clock** (`view: clock`): the time large and light, the title and date next to it, and below a line for the whole day – daylight is highlighted between sunrise and sunset, the dot shows the current time. With the time switched off, the day of the month takes its place.

**Default size:** 6×1

| Option | Default | Description |
| --- | --- | --- |
| `view` | `title` | `title` (title with date and time) or `clock` (large clock with day line) |
| `text` | *(name of your Home Assistant installation)* | Own title. If empty, the card uses the name from *Settings → System → General → Name* – if your installation has a technical name there (e.g. the host name), simply enter your place here |
| `show_date` | `true` | Show the date |
| `show_time` | `true` | Show the time |
| `show_condition` | `false` | Show the weather icon and temperature |
| `align` | `left` | `left` / `center` / `right` |

---

## `current` – Current weather

The big "now" element: temperature, condition, feels-like temperature, low / high of the day and a row of details (humidity, wind, rain probability).

**Default size:** 6×3 · **Data:** weather entity or `sensors.temperature`; low / high from `sensors.temperature_min` / `temperature_max`, from the entities of a `minmax` element, otherwise from the forecast.

| Option | Default | Description |
| --- | --- | --- |
| `display` | `icon` | `icon` = animated weather icon · `scene` = the whole element becomes an **animated weather scene** (see below) |
| `entity` | *(weather entity)* | Own temperature sensor |
| `show_condition` | `true` | Show the condition as text |
| `show_feels_like` | `true` | Show the feels-like temperature |
| `show_minmax` | `true` | Show low / high of the day |
| `show_details` | `true` | Show humidity, wind and rain probability |
| `temp_colors` | `false` | Color the temperature by its value |
| `animated` | `true` | Animate the icon |

**Weather scene** (`display: scene`): a sky that matches the current weather and time of day – realistic clouds (generated once and only moved afterwards, so it stays light on the browser), sun with rays, moon in its real phase, stars, rain, snow, hail, lightning, fog and wind. While the sun is close to the horizon (sunrise / sunset), the sky turns warm purple-pink-orange with a soft glow; the sun stays in its place. Clouds and weather effects are drawn *behind* the text.

```yaml
- type: current
  display: scene
  x: 0
  y: 0
  w: 6
  h: 3
```

---

## `weather3d` – 3D weather

An animated **3D diorama** of the current weather with all important values – the scene stays calm and flat, no tilting with mouse or finger.

What you see:

- **Sky** that matches the weather and the time of day (warm sunrise / sunset colors when the sun is close to the horizon), with sun (rays) or moon (real phase) and stars at night. Sky, stars and sun / moon stand still (the sun / moon always sits right of the wind turbine); only clouds, island and weather move in front of them. The weather scene in the background can be switched off (`show_scene`).
- **Clouds in several depths** (the same realistic clouds as the weather scene), a dark cloud deck for rain and storm. The scene is kept subtle and fades out softly towards the bottom (like in the *Temperature* element), so the island and the cards stay in focus.
- **Rain, hail and snow** fall *into* the 3D scene – drops close to you are bigger and faster than far ones. Ripples on the pond when it rains, lightning with flash for thunderstorms.
- **Fog** hangs over the lake and between the trees.
- **Floating island** with a natural lake (irregular shore, stones, reeds), pines, round trees, bushes and a prominent **wind turbine**. The rotor turns the faster the stronger the real wind blows and the turbine faces the wind direction. In calm air (0 km/h) the rotor stands still, the turbine keeps showing the wind direction. From a fresh breeze on, the **trees sway** back and forth – the stronger the wind, the wider.
- **More life on the island:** a **windsock** behind the hut, left of the wind turbine, that hangs down in calm air, stands out straight in a storm and points with the wind · a small **hut at the lake** whose windows glow after sunset, in thunderstorms and on fully overcast days (≥ 95 % cloud cover) and whose chimney smokes when it is cold (the smoke drifts with the wind) · a red **aviation light** blinking on the wind turbine at night · **puddles** with rain rings when it rains or the ground is still wet · a **snowman** when there is snow · **leaves** whirling across the island in a storm · **ground fog** over the meadow and the lake · a **lightning strike** next to the wind turbine that lights up the island · **ducks** on the lake and **birds** in the sky in nice weather, **butterflies** on warm days · a **rainbow** when the sun shines during or right after rain.
- **Seasons:** the deciduous trees blossom in spring, are green in summer (the lawn looks a bit drier then), turn yellow-red in autumn and are bare in winter (pines stay green). Set automatically from the date (southern hemisphere reversed) or fixed with `season`.
- **The lake freezes** at temperatures below 0 °C – light ice with cracks and snow drifts.
- **The ground shows the weather:** snow-covered when it snows or is freezing, wet and dark in rain, dry and yellowish in drought / heat, frozen soil in winter (ground frost) and darker at night.
- **Glass cards** with the values: the big temperature (colored by temperature), condition, feels like, low / high and one card per value. Each card is only tinted very lightly with its color (no colored border), and values and labels always shrink to stay inside their card.

**Start view:** a *3D weather* element you add in the designer starts as a clean dashboard graphic – the island with the wind turbine, the temperature at the top left and wind, humidity and air pressure below the island (`wind_object: turbine`, `show_values: true`, temperature field and all value cards off). Switch on whatever you like; the defaults in the table below apply to YAML configurations without these options.

**Default size:** 6×5 (minimum 3×3). In small elements fewer cards are shown, so nothing gets cramped. If you switch off the temperature field and all value cards, the island fills the whole element.

| Option | Default | Description |
| --- | --- | --- |
| `entity` | *(`sensors.temperature` of the card / weather entity)* | Own temperature sensor. The sensor from the card editor is used automatically if you leave this empty |
| `rain_entity` | *(`sensors.precipitation` of the card)* | Own rain sensor or rain detector. A sensor for the **rain rate** (mm/h) lets it rain in the scene as soon as it measures rain, even if the weather data still says dry. A sensor for the **amount** (e.g. rain today in mm) delivers the amount shown and wet ground for three hours after the last rain. A **rain detector** (`binary_sensor`, wet / dry) decides whether it rains in the scene; amount and strength then still come from the precipitation sensor of the card or the weather data. Empty = the sensors from the card editor |
| `show_scene` | `true` | Weather scene (sky, clouds, sun / moon) in the background |
| `show_landscape` | `true` | Island with trees, lake and wind turbine (off = only sky, clouds and weather) |
| `show_values` | `false` | **Values in the graphic:** the temperature stands free at the top left (only if the temperature field is off) and *wind* (arrow in wind direction), *humidity* and *air pressure* in one free row below the island – no lines, no boxes, the island keeps its size and the sun / moon stays free. Values that are already shown as cards are not repeated. Ideal if you only use the island (switch off the temperature field and all cards) |
| `show_rain` | `false` | Rain in the row with the values (needs `show_values`). On automatically if you set a `rain_entity` |
| `wind_object` | `both` | Wind turbine and / or windsock on the island: `both`, `turbine`, `windsock` |
| `season` | `auto` | Season of the trees: `auto` (from the date), `spring`, `summer`, `autumn`, `winter` |
| `show_temp` | `true` | Big temperature field (off = only the value cards) |
| `show_condition` | `true` | Show the condition as text |
| `show_feels_like` | `true` | Show the feels-like temperature |
| `show_minmax` | `true` | Show low / high of the day |
| `temp_colors` | `true` | Color the big temperature by its value |
| `show_wind` | `true` | Card *Wind* – arrow in wind direction, colored by strength, speed, gusts and direction |
| `show_humidity` | `true` | Card *Humidity* |
| `show_pressure` | `true` | Card *Air pressure* (always in hPa) |
| `show_precip` | `true` | Card *Precipitation* – probability and amount (measured by your sensor, otherwise the forecast for today) |
| `show_uv` | `true` | Card *UV index* with rating |
| `show_sun` | `true` | Card *Sunrise / sunset* |
| `show_visibility` | `false` | Card *Visibility* |
| `show_dew_point` | `false` | Card *Dew point* |
| `show_clouds` | `false` | Card *Cloud cover* |
| `animated` | `true` | Animations (drifting clouds, rain, swaying trees, rotor). Off = still image |

> **Tip:** with 7 or more cards they are shown in three columns. The cards use your own sensors (`sensors:` in the card editor) first, then the weather entity, then Open-Meteo – like every other element.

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

## `weatherman` – Weather buddy

A little **figure that dresses for the weather** – in the same scene as the *3D weather* (sky, clouds, rain, snow, fog, lightning, rainbow) and with the same values. Instead of the island the figure stands on a small round meadow.

What the figure wears:

- **Clothes follow the temperature** – by default the *feels-like* temperature (`dress_by`):
  - from 26 °C: tank top, shorts, sandals – with **sun hat**, **sunglasses** and an **ice cream** in the sun
  - 19–26 °C: T-shirt and shorts, **cap** and **sunglasses** in the sun
  - 13–19 °C: sweater and jeans
  - 7–13 °C: open jacket over a shirt
  - 1–7 °C: coat, **scarf** and **beanie**, winter boots
  - below 1 °C: down jacket, scarf, beanie with **pompom**, **gloves** and winter boots
  - below 10 °C always a **beanie**, with wind over 20 km/h below 14 °C a **scarf** that blows in the wind – and the **hair** blows too (cap and sun hat stay at home in the wind)
- **High chance of rain** (60 % or more) while it is still dry: a **closed umbrella** in the hand.
- **Rain, hail and thunderstorms:** the figure holds an **umbrella** (it tilts with the wind) and wears yellow **rubber boots** when it is not too cold. With **snow** the figure wears at least the coat.
- **The ground follows the weather** like on the island: snow-covered, frosty, dry and yellowish in heat, wet with **puddles** in rain, darker at night – with **flowers** in spring and summer.
- **Animations** (`animated`): the figure blinks, **waves** now and then in nice weather, the umbrella sways in the rain, the scarf flutters, a **drop of sweat** runs down in the heat and its **breath** is visible in frost – with a little shiver now and then.
- Choose a **man**, a **woman** or a **weather frog** as figure (`figure`).
- **Facial expression** (`show_mood`): laughing when it is dry and below 10 °C or sunny from 19 °C, sad in drizzly weather (rain below 10 °C), sceptical in thunderstorms, friendly otherwise. Switched off, the figure always looks happy.
- Everything else works like in the *3D weather*: weather scene, temperature field, glass cards and the values in the graphic (`show_values`).

**Weather frog:** the frog wears the same clothes as the other figures, only without hats – they don't fit between its eyes. A nod to the old folk belief that a croaking frog announces rain: when it rains, its vocal sac inflates (animated).

**Start view:** a *Weather buddy* you add in the designer starts with the figure, the temperature at the top left and wind, humidity and air pressure below the figure (`show_values: true`, temperature field and all value cards off). The defaults in the table below apply to YAML configurations without these options.

**Default size:** 6×5 (minimum 2×3). If you switch off the temperature field and all value cards, the figure fills the whole element.

| Option | Default | Description |
| --- | --- | --- |
| `entity` | *(`sensors.temperature` of the card / weather entity)* | Own temperature sensor. The sensor from the card editor is used automatically if you leave this empty |
| `rain_entity` | *(`sensors.precipitation` of the card)* | Own rain sensor or rain detector. A sensor for the **rain rate** (mm/h) lets it rain in the scene as soon as it measures rain, even if the weather data still says dry. A sensor for the **amount** (e.g. rain today in mm) delivers the amount shown and wet ground for three hours after the last rain. A **rain detector** (`binary_sensor`, wet / dry) decides whether it rains in the scene; amount and strength then still come from the precipitation sensor of the card or the weather data. Empty = the sensors from the card editor |
| `figure` | `man` | Figure: `man`, `woman` or `frog` (weather frog) |
| `show_mood` | `true` | Facial expression to match the weather (laughing, friendly, sad, sceptical). Off = always a happy face |
| `dress_by` | `apparent_temperature` | Clothes follow the `apparent_temperature` (feels like) or the measured `temperature` |
| `show_scene` | `true` | Weather scene (sky, clouds, sun / moon) in the background |
| `show_values` | `false` | **Values in the graphic:** temperature at the top left (only if the temperature field is off) and *wind*, *humidity* and *air pressure* in one free row below the figure |
| `show_rain` | `false` | Rain in the row with the values (needs `show_values`). On automatically if you set a `rain_entity` |
| `show_temp` | `true` | Big temperature field (off = only the value cards) |
| `show_condition` | `true` | Show the condition as text |
| `show_feels_like` | `true` | Show the feels-like temperature |
| `show_minmax` | `true` | Show low / high of the day |
| `temp_colors` | `true` | Color the big temperature by its value |
| `show_wind` | `true` | Card *Wind* |
| `show_humidity` | `true` | Card *Humidity* |
| `show_pressure` | `true` | Card *Air pressure* |
| `show_precip` | `true` | Card *Precipitation* |
| `show_uv` | `true` | Card *UV index* |
| `show_sun` | `true` | Card *Sunrise / sunset* |
| `show_visibility` | `false` | Card *Visibility* |
| `show_dew_point` | `false` | Card *Dew point* |
| `show_clouds` | `false` | Card *Cloud cover* |
| `animated` | `true` | Animations of the figure and the weather. Off = still image |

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

## `earth` – 3D earth

<img src="../images/earth-day-night.png" alt="3D earth with clouds, day/night line and rain radar" width="520">

A globe like a weather satellite view: real cloud pictures from weather satellites, the day/night line at the current position of the sun with city lights on the night side, precipitation from the rain radar and a marker at your location. The globe can turn slowly or look at your location all the time.

**Default size:** 6×6 · **Data (online):** cloud and earth pictures from [Live Cloud Maps](https://github.com/matteason/live-cloud-maps) (clouds: EUMETSAT, renewed every 3 hours; earth: NASA Blue Marble / Earth at Night), precipitation from RainViewer (only where rain radar exists – mainly Europe, North America, parts of Asia and Australia), optional wind from Open-Meteo. Location from the card / Home Assistant.

| Option | Default | Description |
| --- | --- | --- |
| `view` | `rotate` | `rotate` – the earth turns slowly; `home` – fixed view centered on your location |
| `speed` | `medium` | Rotation speed: `slow` (3 min per turn) / `medium` (90 s) / `fast` (40 s) |
| `zoom` | `100` | Size of the globe in % (60–450). Above 100 % you look closer at the region around your location (with `view: home`); from 250 % the rain radar is loaded in a finer resolution |
| `show_radar` | `true` | Precipitation from the rain radar on the globe (rain blue/green, snow light) |
| `show_wind` | `false` | **Wind streams** as an extra layer: animated air currents showing direction and speed (faint white = light, brighter = stronger, yellow from 54 km/h, orange from 79 km/h; on the day side with a thin dark edge so they stay visible over clouds). Data: Open-Meteo wind forecast 10 m above ground on 423 grid points (whole earth + finer around your region), loaded at most every 6 hours and kept in the browser – see [README](../README.md#3d-earth--where-the-data-comes-from) for limits and privacy. With `animated: false` the streams are drawn as still lines |
| `show_night` | `true` | Day/night line with city lights on the night side – clouds, coasts and land stay faintly visible like in moonlight; off = whole earth in daylight |
| `show_marker` | `true` | Pulsing dot at your location |
| `show_stars` | `true` | Starry sky as background; off = the tile background of your theme |
| `interactive` | `true` | Turn the globe with the mouse (in all directions) or with a finger (left / right, so the dashboard can still be scrolled). After letting go it keeps turning a little; with `view: home` it turns back to your location after 8 seconds, a turning earth simply continues from the new position |
| `show_temp` | `true` | Current temperature at the top left |
| `show_condition` | `true` | Condition text below the temperature |
| `show_values` | `false` | Air pressure, wind (with direction) and humidity at the bottom left |
| `quality` | `normal` | Size of the pictures: `low` (1024 px, for weak devices) / `normal` (up to 2048 px) / `high` (up to 4096 px, for large or zoomed views). The card only loads as much as the shown size needs |
| `animated` | `true` | Rotation and pulsing marker |
| `day_image` / `night_image` | *(online)* | Own pictures (equirectangular, 2:1) instead of the online ones – e.g. copies in your `www` folder |

**Good to know**
- The globe is drawn with WebGL on the graphics chip, about 30 frames per second while turning. It pauses as soon as the card is not visible (other dashboard view, browser tab in the background, scrolled away). With `view: home` (and without wind streams) there is no animation at all – the picture is only redrawn once a minute, when the day/night line moves on. Animated wind streams cost about 1 ms per frame.
- Satellites cannot see wind. Wind on the globe (`show_wind`) therefore comes from a weather model (Open-Meteo forecast for the current hour), not from the satellite pictures; the current value of your station is shown with `show_values`.
- The clouds are **real satellite pictures** (observed, up to 3 hours old) – not the forecast. The rain is the measured radar of the last minutes. So the globe shows what is really there, also when the forecast says something else. At the poles the satellites leave small gaps.
- Without WebGL a simple flat-shaded globe is shown.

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

## `warnings` – Weather warnings

Shows the active weather warnings. A colored badge in the heading shows how many warnings are active (color = highest severity).

**Cards** (`view: cards`): every warning as a card in its warning color with a large icon, four fields for the warning level and a bar that shows how much of the warning period has passed. A click opens the full text as before.

**Affected areas and link:** if the source provides them, a warning shows its region, the affected areas, a button *More information* and the sender. The card reads the attributes `region`, `affected_areas` and `more_info_url` (also `web`, `url` …). For **NINA**, select the binary sensors (*Warning 1*, *Warning 2* …) as warning entities: since Home Assistant 2026.11 they no longer carry these details as attributes, so the card takes them from the NINA sensors that belong to them and loads the full text with the action `nina.get_details`.

**Default size:** 6×2 · **Data:** DWD Weather Warnings (detected automatically), NINA, Meteoalarm or your own binary sensors. Without an entity the DWD warnings are loaded online via Bright Sky (Germany only).

| Option | Default | Description |
| --- | --- | --- |
| `view` | `list` | `list` (compact list) or `cards` (cards with warning level and time bar) |
| `entities` | *(automatic)* | Warning sensors / binary sensors |
| `online` | `true` | Load DWD warnings online if there is no entity |
| `max` | `3` | Maximum number of warnings shown |
| `expanded` | `false` | Show the full description of each warning |
| `hide_when_empty` | `false` | Hide the element while there is no warning |
| `show_region` | `true` | Show the region name |
| `show_areas` | `true` | Show the affected areas: the first ones in the closed warning, all of them in the opened one |
| `show_link` | `true` | Show the link with more information in the opened warning |

Click a warning to open its full text. If the text doesn't fit, the element grows until everything can be read: the elements below it move down, elements next to it keep their size; click again to close it. So the element can stay flat – e.g. 6×1 or 6×2 for the line *No weather warnings* – and still shows long warnings completely.

---

## `temperature`

The temperature as a large value with an optional **thermometer**.

**Ring** (`view: ring`): the same ring as humidity and air pressure, as a color scale from −20 to 40 °C (adjustable). The range between today's low and high is shown in full color, the pointer marks the current temperature; next to it a short rating from *Frosty* to *Hot*.

**Default size:** 2×2

| Option | Default | Description |
| --- | --- | --- |
| `view` | `thermometer` | `thermometer` (large value with thermometer) or `ring` (color scale as a ring) |
| `entity` | *(weather entity / `sensors.temperature`)* | Own sensor |
| `metric` | `temperature` | `temperature` / `apparent_temperature` (feels like) / `dew_point` |
| `show_feels_like` | `true` | Show the feels-like temperature below |
| `temp_colors` | `true` | Color the value by its temperature |
| `show_thermometer` | `true` | Show the thermometer. Its fill level **and** color follow the temperature (scale −15 … 40 °C, adjustable) |
| `scale_min`, `scale_max` | *(automatic)* | Lower and upper end of the temperature scale for thermometer and ring, in the unit of the value. Empty = `temp_min` / `temp_max` of the card. Without any setting the scale grows by itself if a value is above or below it, e.g. a boiler at 50 °C |
| `decimals` | `1` | Decimal places (0–2) |
| `show_scene` | `false` | Fills the background with the animated **weather scene** (like in *Current weather*). The layout of the values stays the same |
| `show_label` | `true` | Ring: show the rating (*Frosty* … *Hot*) |
| `show_minmax` | `true` | Show today's high and low (in the ring: highlight the range from low to high) |

---

## `minmax` – Min / max today

Today's lowest and highest temperature, optionally with the current temperature marked in between.

**Day curve** (`view: curve`): instead of the bar, the temperature curve of the day in the temperature colors, with the current temperature on the curve. If the weather integration only delivers the coming hours, the curve shows the next 24 hours (from 3 rows on with times). Without hourly values the bar stays.

**Default size:** 3×1 · **Data:** `min_entity` / `max_entity` (e.g. your own min / max sensors), otherwise the forecast. From 2 rows on, the times of the low and the high are shown.

| Option | Default | Description |
| --- | --- | --- |
| `view` | `bar` | `bar` (range as a bar) or `curve` (temperature curve of the day) |
| `min_entity` | *(`sensors.temperature_min`)* | Sensor for today's low – any `sensor` / `input_number` is selectable |
| `max_entity` | *(`sensors.temperature_max`)* | Sensor for today's high |
| `entity` | *(weather entity)* | Sensor for the current temperature |
| `show_current` | `true` | Mark the current temperature |
| `show_label` | `true` | Show the label |
| `show_times` | `true` | Show the times of low and high (needs a larger element) |

> If you set `min_entity` / `max_entity` here (or `sensors.temperature_min` / `temperature_max` in the card editor), the *Current weather* element uses the same values.

---

## `humidity`

Relative humidity as a ring gauge with a rating (dry … humid) and the dew point.

**Default size:** 2×2

| Option | Default | Description |
| --- | --- | --- |
| `entity` | *(automatic)* | Own humidity sensor |
| `show_dew_point` | `true` | Show the dew point |
| `show_comfort` | `true` | Show a rating (dry … humid) |
| `view` | `ring` | `ring` = ring gauge · `column` = **column view like *Precipitation*** – gauge column, big value, humidity in % (dew point as extra value, comfort rating, hourly humidity bars). Put *Precipitation*, *Wind*, *Humidity* and *Air pressure* side by side and they all share the same look |
| `hours` | `12` | Column view: number of hours for the bars (3 – 24) |
| `show_bars` | `true` | Column view: show the hourly bars |
| `show_gauge` | `true` | Column view: show the gauge column |

---

## `pressure` – Air pressure

Air pressure on a ring gauge in the same style and size as *Humidity* – colored zones (low … high pressure), scale ticks and a pointer, the value in the middle. Next to it (wide) or below it (tall): the rating and the difference to normal pressure (1013 hPa). Humidity and air pressure side by side now look like a pair.

**Default size:** 2×2

| Option | Default | Description |
| --- | --- | --- |
| `entity` | *(automatic)* | Own pressure sensor |
| `min` / `max` | `960` / `1060` | Scale of the gauge in hPa |
| `show_label` | `true` | Show the text rating |
| `show_normal` | `true` | Show the difference to normal pressure, e.g. *Normal +3 hPa* |
| `view` | `ring` | `ring` = ring gauge · `column` = **column view like *Precipitation*** – gauge column, big value, air pressure (trend of the next 3 hours as extra value, weather rating and difference to normal pressure, hourly pressure bars). Put *Precipitation*, *Wind*, *Humidity* and *Air pressure* side by side and they all share the same look |
| `hours` | `12` | Column view: number of hours for the bars (3 – 24) |
| `show_bars` | `true` | Column view: show the hourly bars |
| `show_gauge` | `true` | Column view: show the gauge column |

---

## `wind` – Wind compass

A compass with the wind direction, speed in the middle, gusts and the Beaufort scale.

**Windsock** (`view: windsock`): a red-and-white windsock on a mast. As in aviation every stripe stands for about 3 kn – at 15 kn (about 28 km/h) it is fully stretched, in calm air it hangs limp. It points where the wind blows to, a compass on the ground shows the exact direction, and animated it flutters while wind streaks flow past.

**Default size:** 3×3

| Option | Default | Description |
| --- | --- | --- |
| `view` | `compass` | `compass` or `windsock` |
| `entity` | *(automatic)* | Own wind speed sensor |
| `direction_entity` | *(automatic)* | Own wind direction sensor (degrees) |
| `gust_entity` | *(automatic)* | Own gust sensor |
| `show_gust` | `true` | Show gusts |
| `show_beaufort` | `true` | Show the Beaufort scale and description |
| `show_details` | `true` | Show the side details |

---

## `visibility`

Visibility in km / mi.

**Distance scale** (`view: scale`, default): landmarks at their real distance on a logarithmic scale from 50 m to 60 km – a person, a house, a tree, a church tower, a wind turbine, hills and mountains. Everything within the visibility lights up in the color of the rating (red in dense fog to blue in excellent visibility), a glowing marker shows the limit, and behind it the landmarks fade blurred into drifting haze. Colorful and easy to read even in fog.

**Landscape** (`view: landscape`): the previous display – a landscape that fades into haze the shorter the visibility is.

**Colorful display** (`colorful: true`, switch *Colorful display* in the designer): both displays in natural colors – sky, sun, clouds, meadow, hills and landmarks. The sky follows the visibility: warm light in fog, bright blue in clear air; at night with moon and lit windows. Larger tiles of the distance scale also say how far you can see, e.g. *View to the hills*. Off by default.

**Default size:** 3×2 · **Data:** weather entity, own sensor or Open-Meteo (many integrations don't provide it).

| Option | Default | Description |
| --- | --- | --- |
| `entity` | *(automatic)* | Own visibility sensor |
| `view` | `scale` | `scale` (distance scale with landmarks) or `landscape` (landscape in the haze) |
| `colorful` | `false` | Natural colors with sky, sun or moon and meadow, for both displays |
| `show_label` | `true` | Show the label |
| `animated` | `true` | Animation (wind turbine, light and haze or drifting haze) |

---

## `precipitation`

Rain amount as a **rain gauge** with waves, the rain probability and little bars for the next hours.

**Rain timeline** (`view: rainline`): says at a glance when it rains – *Rain from 6 PM*, *Rain until 3 PM* or *No rain for the next 12 h*. Below, the rain of the next hours as a water line; drops fall exactly where it rains, snowflakes where it snows.

**Statistics** (`view: stats`): rain today, this week, this month and this year side by side. The water in each gauge shows the current period, the mark shows the previous one (yesterday, last week, last month, last year). Tap a field and the bars below show the last 14 days, 8 weeks or 12 months with their average, or this year month by month next to last year.

One sensor for the amount is enough, e.g. rain today: the card calculates missing periods, the comparison and the bars from the long-term statistics of Home Assistant. For this the sensor needs a `state_class`. Without statistics, the fields show the values of your sensors. The bars appear from a height of about 4 rows (half width: 5); recommended size 6×4.

**Default size:** 3×2

| Option | Default | Description |
| --- | --- | --- |
| `view` | `gauge` | `gauge` (rain gauge), `rainline` (course of the next hours) or `stats` (statistics) |
| `view_switch` | `false` | Button at the top right of the element to switch between rain gauge (or timeline) and statistics. After reloading the page, the display set with `view` is shown again |
| `switch_view` | `gauge` | With `view: stats` and `view_switch`: the other display, `gauge` or `rainline` |
| `entity` | *(automatic)* | Own precipitation sensor (e.g. rain gauge). If empty, the precipitation sensor from the card editor is used. A sensor for today's amount fits best – a total counter shows its total |
| `mode` | `today` | `today` = sum of today · `current` = current intensity |
| `hours` | `12` | Number of hours in the bar chart (3–24) |
| `show_bars` | `true` | Show the hourly bars (opacity = rain probability) |
| `show_gauge` | `true` | Show the rain gauge |
| `animated` | `true` | Rain timeline: let the drops fall (off = still image) |
| `day_entity`, `week_entity`, `month_entity`, `year_entity` | *(automatic)* | Statistics: own sensors for the amount of a period. Empty = `rain_day`, `rain_week`, `rain_month`, `rain_year` of the card, otherwise calculated |
| `period` | `month` | Statistics: bars shown first – `day`, `week`, `month` or `year` |
| `show_compare` | `true` | Statistics: compare with the previous period and show the average |
| `show_chart` | `true` | Statistics: show the bars |

---

## `uv` – UV index

UV index with color scale, a hint ("Sun protection needed") and today's maximum.

**Sun rays** (`view: rays`): a sun with twelve rays – every ray stands for one UV level and lights up in the color of its level. The rays up to today's maximum are hinted at.

**Default size:** 3×2

| Option | Default | Description |
| --- | --- | --- |
| `view` | `bar` | `bar` (color scale) or `rays` (sun with one ray per UV level) |
| `entity` | *(automatic)* | Own UV sensor |
| `show_hint` | `true` | Show the protection hint |
| `show_max` | `true` | Show the maximum of today |

---

## `solar` – Solar radiation

Current solar radiation in W/m², the curve of the day and the day total.

**Solar panel** (`view: panel`): the cells of a solar panel fill up with the radiation (share of `max`), below the day in hourly bars with the current hour highlighted.

**Default size:** 3×2 · **Data:** your sensor (`sensors.solar_radiation`) or Open-Meteo.

| Option | Default | Description |
| --- | --- | --- |
| `view` | `sun` | `sun` (sun with day curve) or `panel` (solar panel with hourly bars) |
| `entity` | *(automatic)* | Own radiation sensor |
| `show_curve` | `true` | Show the curve of the day |
| `show_sum` | `true` | Show the day total |
| `max` | `1000` | Top of the scale in W/m² |
| `animated` | `true` | Solar panel: reflection moving over the panel |

---

## `pollen`

Pollen load per plant as a 4-step bar, sorted by load, with a rating text.

**Rings** (`view: rings`): every type of pollen as an icon in a ring with four segments – the more segments light up, the higher the load. The small dot shows tomorrow's level.

**Default size:** 3×3 · **Data:** your pollen sensors (e.g. DWD Pollenflug) or online via the Open-Meteo air quality API (CAMS, Europe only).

| Option | Default | Description |
| --- | --- | --- |
| `view` | `list` | `list` (list with bars) or `rings` (icons in rings) |
| `entities` | *(none)* | Your pollen sensors |
| `online` | `true` | Use online data if there are no sensors |
| `hide_zero` | `true` | Hide plants without load |
| `show_tomorrow` | `true` | Show the load for tomorrow (if available) |
| `hide_when_empty` | `false` | Hide the element when no pollen is reported for today and tomorrow – the elements below move up (like the weather warnings) |

---

## `report` – Weather report

A weather report as text, with tabs for today, tomorrow and the day after.

**Cards** (`view: cards`): the buttons for the days become small day cards with weather icon, high and low, and the headline is larger.

**Default size:** 6×4 · **Data:** a text sensor (e.g. the DWD weather report sensor, attribute `data`); without a sensor the text is **generated from the forecast**.

| Option | Default | Description |
| --- | --- | --- |
| `view` | `text` | `text` (text with day buttons) or `cards` (day cards with icon and temperatures) |
| `entity` | *(none)* | Text sensor |
| `attribute` | `data` | Attribute that contains the text |
| `range` | `today` | `today` / `tomorrow` / `day3` / `all` |
| `length` | `long` | `short` or `long` (5–7 sentences) |
| `show_tabs` | `true` | Show the day tabs |
| `show_headline` | `true` | Show the headline |
| `show_meta` | `true` | Show the info line below the text |

---

## `value` – Single value

One number with an icon – ideal for small extra values next to the big elements. With the **+** next to *Measurement* in the designer you add more values to the same tile; they stand side by side (in narrow tiles in two columns without icons).

**Ring** (`view: ring`): the icon sits in a small ring that shows where the value lies on its scale, in the same colors as the large elements. For the wind direction an arrow on the circle shows where the wind comes from. In a 1×1 tile the value stands in the ring.

**Default size:** 2×1

| Option | Default | Description |
| --- | --- | --- |
| `view` | `row` | `row` (icon and value) or `ring` (icon in a ring with scale) |
| `metric` | `humidity` | Which value to show (temperature, humidity, pressure, wind speed, gusts, UV index, cloud cover, …) |
| `entity` | *(automatic)* | Own sensor |
| `icon` | *(automatic)* | Own icon, e.g. `mdi:water` |
| `decimals` | *(automatic)* | Decimal places (0–3) |
| `temp_colors` | `false` | Color the value by temperature (for temperature metrics) |
| `values` | *(none)* | **More values** in the same tile – a list of `metric` (and optional `entity`, `icon`, `name`). In the designer: **+** next to *Measurement* adds one, **×** removes it. `decimals` and `temp_colors` apply to all values |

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

## `sun` – Sun position 3D

A 3D sky dome with the path of the sun (and the moon at night), based on my *Sun Position Card*. Clouds, rain, snow and lightning of the current weather can be shown inside the dome.

**Horizon** (`view: horizon`): the height of the sun over 24 hours with the horizon as a line. The background shows night, twilight and daylight, the sun stands at its current height; with sunrise, sunset, the highest point of the day and the dotted path of the moon. Also works with midnight sun and polar night.

**Default size:** 6×4 · **Data:** `sun.sun` (or `sun_entity`), otherwise calculated from your HA location.

| Option | Default | Description |
| --- | --- | --- |
| `view` | `dome` | `dome` (3D dome) or `horizon` (height of the sun over the day). `show_track`, `weather_overlay`, `show_island` and `show_values` belong to the dome |
| `show_times` | `true` | Show sunrise / sunset times |
| `show_track` | `true` | Show the path of the sun |
| `show_moon` | `true` | Show the moon at night |
| `weather_overlay` | `true` | Show weather effects (clouds, rain, …) |
| `show_info` | `false` | Show elevation and azimuth |
| `show_island` | `false` | Fill the ground of the dome with the **3D island** from *3D weather* – green lawn (or snow, frost, drought) over the whole ground with trees, lake, house, wind turbine / windsock standing on it, with all its weather details (house, wind turbine / windsock, trees, seasons, snow, frost …). Clouds and rain are shown by the dome itself |
| `wind_object` | `both` | With island: wind turbine, windsock or both |
| `show_values` | `false` | Weather values in the free top corners next to the dome – temperature top left, air pressure, wind (arrow in wind direction) and humidity top right. The dome keeps its size |
| `season` | `auto` | With island: season of the trees |

---

## `sun_times` – Sunrise & sunset

A small sun arc with sunrise, sunset, day length and remaining daylight. At night a faint sun at the horizon shows where the sun will come up next (no moon here – the moon has its own element).

**24-hour clock** (`view: dial`): a dial for the whole day – noon at the top, midnight at the bottom; yellow is daylight, orange twilight, blue night. The sun (at night the moon) moves around the dial with the time.

**Default size:** 3×2

| Option | Default | Description |
| --- | --- | --- |
| `view` | `arc` | `arc` (arc of the sun) or `dial` (24-hour clock). `sun_size` and `animate_sun` belong to the arc |
| `show_day_length` | `true` | Show the length of the day |
| `show_remaining` | `true` | Show the remaining daylight |
| `sun_size` | `100` | Size of the sun on the arc in % (50 – 250) |
| `animate_sun` | `false` | Animate the sun (rotating rays, pulsing glow) |

---

## `moon`

The moon in its real phase with illumination, moonrise / moonset and the next full / new moon.

**Moon week** (`view: week`): today's moon large in the middle, three days before and after next to it, and below a bar with the current place in the lunar cycle from new moon to new moon (full moon in the middle).

**Default size:** 3×2 · **Data:** `sensor.moon_phase` (or `moon_entity`) for the phase; illumination and times are calculated.

| Option | Default | Description |
| --- | --- | --- |
| `view` | `phase` | `phase` (current phase) or `week` (seven days and lunar cycle) |
| `entity` | `sensor.moon_phase` | Moon phase sensor |
| `show_times` | `true` | Show moonrise and moonset |
| `show_next` | `true` | Show the next full / new moon |

---

## `forecast_daily` – Daily forecast

The forecast for the next days. Two views:

- **List** – one row per day: icon, rain probability, low, a temperature bar, high.
- **Columns** – one column per day with a **temperature curve**, optional humidity curve, rain bars, rain probability and a wind row. The curve changes color with the temperature (see [Color scales](color-scales.md)), so a rise from −1 °C to 4 °C is visible at once.

**Swipe:** the card loads up to **16 days**. `days` is the number of days that are visible at once – wipe left / right (or drag with the mouse) to see the following days. No scrollbars, nothing to switch on.

**Default size:** 6×4

| Option | Default | Description |
| --- | --- | --- |
| `days` | `5` | Days visible at once (2–16). More days are reached by swiping |
| `variant` | `auto` | `list` / `columns` / `auto` (list in compact elements, columns in wide, flat elements) |
| `show_precip` | `true` | Show the rain probability |
| `show_bars` | `true` | *List:* show the temperature bars |
| `show_temp_line` | `false` | *Columns:* show the temperature curve |
| `show_humidity_line` | `false` | *Columns:* show a humidity curve |
| `animate_low` | `false` | *Columns:* the dashed low-temperature line runs like a train (needs `show_temp_line`) |
| `show_rain_bars` | `true` | *Columns:* show the rain bars |
| `show_pop` | `true` | *Columns:* show the rain probability (needs `show_precip`) |
| `show_wind` | `false` | *Columns:* show a wind row – an arrow in the wind direction, colored by wind strength, with the speed |
| `animated` | `false` | Animate the weather icons |

> With many visible days (more than 10 / 13) the card automatically switches to a denser layout and hides the wind values.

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

## `forecast_hourly` – Hourly forecast

The next hours as a row of icons and temperatures. With `show_chart` it becomes a temperature chart like the daily forecast.

**Swipe:** up to **48 hours** are loaded, `hours` is the number of visible hours – wipe to see later hours.

**Default size:** 6×2

| Option | Default | Description |
| --- | --- | --- |
| `hours` | `12` | Hours visible at once (3–48) |
| `step` | `1` | Show every n-th hour (1–6) |
| `show_precip` | `true` | Show the rain probability |
| `show_chart` | `false` | Show the temperature curve (temperature-colored) |
| `show_humidity_line` | `false` | *With chart:* humidity curve |
| `show_rain_bars` | `true` | *With chart:* rain bars |
| `show_pop` | `true` | *With chart:* rain probability (needs `show_precip`) |
| `show_wind` | `false` | *With chart:* wind row |
| `show_sun_events` | `false` | Show sunrise and sunset with the time – it takes the place of the nearest hour, so the hourly rhythm stays (like the Weather Forecast card) |
| `animated` | `false` | Animate the weather icons |

---

## `chart` – Temperature & humidity trend

A line chart of the temperature (optionally with humidity) over the next hours or days, with rain bars and a "now" marker.

**Swipe:** the chart holds up to 48 hours (or 16 days); `range` is the visible window.

**Sunrise and sunset** (`show_sun_events`): the time of sunrise and sunset replaces the nearest hour label on the time axis – highlighted in dark orange. The other labels keep their rhythm.

**Pillars** (`view: pillars`): one pillar per hour in the color of its temperature, the current hour is outlined; rain appears as a blue foot. With `range: daily` every pillar reaches from the low to the high of the day. Humidity stays a line.

**Default size:** 6×3

| Option | Default | Description |
| --- | --- | --- |
| `view` | `line` | `line` (curve) or `pillars` (one pillar per hour / day) |
| `series` | `temperature` | `temperature` or `temperature_humidity` |
| `range` | `24` | Visible window: `12` / `24` / `48` hours or `daily` (days) |
| `show_precip` | `true` | Show rain bars |
| `show_values` | `true` | Show the values in the chart |
| `show_now` | `true` | Mark "now" |
| `show_sun_events` | `false` | Show sunrise and sunset – the time replaces the nearest hour label on the time axis (only for 12 / 24 / 48 hours) |

---

## `radar` – Rain radar

An animated radar loop over a map, centered on your location.

**Radar screen** (`view: scope`): the map as a round radar screen with your location in the center, distance rings with labels (km or mi, matching the zoom) and points of the compass. The rotating beam follows the animation setting of the card.

**Default size:** 6×5 · **Data:** DWD radar (Germany) or RainViewer (worldwide, max. zoom 7). Base map: Esri (no key needed), OpenStreetMap or CARTO (own free API key).

| Option | Default | Description |
| --- | --- | --- |
| `view` | `map` | `map` (map) or `scope` (round radar screen with distance rings) |
| `provider` | `auto` | `auto` / `dwd` / `rainviewer` |
| `zoom` | `7` | Map zoom (4–10) |
| `frames` | `7` | Number of radar images |
| `speed` | `600` | Time per image in ms |
| `map_style` | `auto` | `auto` (follows the HA theme) / `light` / `dark` |
| `map_source` | `esri` | `esri` / `osm` / `carto` |
| `map_key` | *(none)* | CARTO API key (only for `carto`, [request here](https://carto.com/basemaps/apikey/)) |
| `show_labels` | `true` | Place names above the radar |
| `show_marker` | `true` | Marker for your location |
| `show_time` | `true` | Time of the shown image |

---

## `sensor` – Any entity

A small tile for any Home Assistant entity (switch, light, sensor, …).

**Button** (`view: button`): name and state like a modern switch – the icon and the tile light up while the entity is on, and entities that can be switched show a small toggle. Larger tiles place the icon at the top and the text at the bottom.

**Default size:** 2×1

| Option | Default | Description |
| --- | --- | --- |
| `view` | `row` | `row` (icon with name and state) or `button` (button with switch) |
| `entity` | *(none)* | The entity |
| `name` | *(entity name)* | Own name |
| `icon` | *(entity icon)* | Own icon |
| `tap` | `auto` | `auto` (toggle for switches / lights, otherwise more-info) / `more-info` / `toggle` / `none` |

---

## `image` – Image / iFrame

Shows a picture (updated regularly) or embeds a web page. Many weather pages are available as **presets**:

| Preset | What it shows |
| --- | --- |
| `windy` | Windy weather map – centered on your location, layer selectable with `overlay` |
| `wetteronline` | WetterOnline rain radar – centered on your location |
| `radarfilm_de` | Radar loop for Germany from wetterdienst.de (GIF, reloads every 5 minutes) |
| `dwd_warnings` | DWD warning map (`SchilderPD.jpg`) – replace the `PD` in the file name with the code of your region |
| `custom` | Your own `url` |

**Default size:** 6×4

| Option | Default | Description |
| --- | --- | --- |
| `preset` | `custom` | See table above |
| `overlay` | `temp` | *Windy:* `temp` / `rain` / `wind` / `clouds` / `pressure` |
| `zoom` | `6` (Windy) / `8` (WetterOnline) | *Windy / WetterOnline:* map zoom (3–12) |
| `url` | *(none)* | Image or page address (`custom` and the static presets) |
| `mode` | `auto` | `auto` (image files are shown as image, everything else as iFrame) / `image` / `iframe` |
| `fit` | `cover` | `cover` (fill) or `contain` (show completely) |
| `refresh` | `0` | Reload every n seconds (0 = never) |

> **Good to know:** some websites do not allow being embedded in an iFrame. In that case use the picture URL of the page instead.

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

## `card` – Any Lovelace card

Embeds any other Lovelace card inside the layout (e.g. a graph, a button or a camera card).

**Default size:** 6×4

| Option | Description |
| --- | --- |
| `card` | The configuration of the embedded card (YAML) |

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
