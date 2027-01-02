# Changelog

[Deutsche Version](docs/CHANGELOG.de.md)

## v2.9

### New: rain statistics
- *Precipitation* has a third display **Statistics** (`view: stats`): rain today, this week, this month and this year side by side. Each gauge shows the current period as water and the previous one as a mark.
- Tap a field to see the bars of the last 14 days, 8 weeks or 12 months with their average, or this year month by month next to last year.
- **Switch in the card** (`view_switch`): a button at the top right changes between rain gauge or rain timeline and the statistics. It sits next to the data source symbols and covers nothing.
- New standard sensors **Rain today / this week / this month / this year** in the card editor (`sensors.rain_day`, `rain_week`, `rain_month`, `rain_year`), also directly in the element.
- One sensor for the amount is enough: missing periods, comparison and bars are calculated from the long-term statistics of Home Assistant.

### Weather warnings
- Warnings now show **region, affected areas, sender and a link** with more information (`show_areas`, `show_link`). The attributes `region`, `affected_areas`, `more_info_url` and `web` are used.
- **NINA:** since Home Assistant 2026.11 the binary sensors no longer carry the details as attributes, so the card did not show these warnings any more. It now takes them from the NINA sensors and the action `nina.get_details`.
- Own section **Weather warnings** in the card editor, with optional sensors for region, areas and link.

### Temperature scale
- **Minimum and maximum** for thermometer and ring: for the whole card (`temp_min`, `temp_max`) or per element (`scale_min`, `scale_max`).
- Without a setting the scale grows by itself if a value is above or below it, e.g. 50 °C.

### Card editor
- Sensors are sorted by topic. The matching fields follow once the main sensor of a topic is set; *Show all sensor fields* opens everything at once.

### Fixes
- Meteoalarm: yellow warnings were shown in orange and orange ones in red.
- Thermometer: with °F the scale was labeled in °C.

## v2.8

### New: rain detector (wet / dry)
- New standard sensor **Rain detector** in the card editor (`sensors.rain_detector`, a `binary_sensor`). It applies to all elements that show the current weather: *Current weather*, *3D weather*, *Weather buddy*, *Sun position*, *Title & date* and the *Weather report*.
- **Wet:** it rains, even if the weather data still says dry (snow at 0.5 °C or below). **Dry:** no rain, even if the weather data reports some; snow and hail stay. If the detector is unavailable, the weather data applies as before.
- *Precipitation* shows *Wet* / *Dry* next to the amount. Without a measuring sensor, *Rain in the graphic* shows it too.
- In *3D weather* and *Weather buddy* the detector can also be chosen directly in the element. Without a detector in the card editor it then applies to the whole card.

### 3D weather and Weather buddy: own rain sensor
- New option **Rain sensor or rain detector** (`rain_entity`) for both elements. Empty = the sensors from the card editor, as with the temperature.
- A sensor for the **rain rate** (mm/h) now makes it rain in the scene as soon as it measures rain – the Weather buddy opens the umbrella – even if the weather data still says dry. At 0.5 °C or below it snows. This also works with the sensor from the card editor.
- The card *Precipitation* shows the **measured amount** of your sensor. Before, it always showed the forecast for today, even with an own sensor.
- **Rain in the graphic** (`show_rain`): the measured value next to wind, humidity and air pressure. On automatically if the element has its own rain sensor, otherwise off.

### Designer
- The **data sources** of an element are now in a fold-out box at the very end of the properties, below *Interactions*, and closed at first. The settings of the element are at the top again.

### Fixes
- *3D weather* and *Weather buddy*: a sensor for the daily amount (e.g. rain today) was treated like the current rain rate. The strength of the rain therefore followed the daily amount, and the ground stayed wet all day. Now the ground dries three hours after the last rain.

## v2.7

### New displays
Almost every element now has a **second display**. In the designer it is selected with two buttons (*Display*), in YAML with `view`. The previous display stays the default everywhere, so existing cards keep their displays.

- *Title & date*: **clock** (`view: clock`) – large time with title and date next to it and a line for the day with the daylight highlighted.
- *Temperature*: **ring** (`view: ring`) – color scale from −20 to 40 °C in the ring of humidity and air pressure, today's range highlighted, with a rating from *Frosty* to *Hot*. New options `show_label` and `show_minmax` for the ring.
- *Min / max today*: **day curve** (`view: curve`) – the temperature curve instead of the bar, with the current temperature on the curve.
- *Precipitation*: **rain timeline** (`view: rainline`) – *Rain from 6 PM*, *Rain until 3 PM* or *No rain for the next 12 h*, below the rain of the next hours as a water line; drops (or snowflakes) fall where it rains (or snows). Switch *Animation* (`animated`).
- *UV index*: **sun rays** (`view: rays`) – a sun with twelve rays, one per UV level, today's maximum hinted at.
- *Solar radiation*: **solar panel** (`view: panel`) – the cells fill up with the radiation, below the day in hourly bars. Switch *Animation* (`animated`).
- *Pollen*: **rings** (`view: rings`) – every type of pollen as an icon in a ring with four segments, a dot for tomorrow.
- *Single value*: **ring** (`view: ring`) – the icon in a small ring that shows where the value lies on its scale; also for several values in one tile.
- *Sun position 3D*: **horizon** (`view: horizon`) – height of the sun over 24 hours with night, twilight and daylight, sunrise, sunset, highest point and the path of the moon.
- *Sunrise & sunset*: **24-hour clock** (`view: dial`) – dial with day, twilight and night, the sun (or moon) moves with the time.
- *Moon*: **moon week** (`view: week`) – today large in the middle, three days before and after, and the place in the lunar cycle.
- *Temperature & humidity trend*: **pillars** (`view: pillars`) – one pillar per hour in its temperature color, for days from low to high.
- *Weather warnings*: **cards** (`view: cards`) – large icon, four fields for the warning level and a bar for the elapsed time.
- *Weather report*: **cards** (`view: cards`) – day cards with weather icon, high and low instead of plain buttons.
- *Rain radar*: **radar screen** (`view: scope`) – round, with labeled distance rings (km or mi), points of the compass and a rotating beam.
- *Any entity*: **button** (`view: button`) – lights up while the entity is on, with a small toggle for entities that can be switched.

### Visibility in color
- New switch **Colorful display** (`colorful: true`) for the *Visibility* element: the distance scale and the landscape get sky, sun, clouds, meadow, hills and landmarks in natural colors. The sky follows the visibility (warm light in fog, bright blue in clear air), at night with moon and lit windows; larger tiles say how far you can see (*View to the hills*). Off by default – **existing cards keep their previous display**. The new templates use it switched on.

### Interactions
- Every element can have its own actions for **tap**, **double tap** and **hold** (`tap_action`, `double_tap_action`, `hold_action`) – with the action editor of Home Assistant, in the new fold-out box *Interactions* at the end of the properties. Before, only `tap_action` was possible, and only in YAML.
- **Entity for the actions** (`action_entity`): link any entity with an element, e.g. a light to the temperature. This also works for elements without an entity of their own.
- Without own actions nothing changes: a tap still opens the details of the element.

### Designer
- **Duplicate** and **delete** are now at the top right of the properties and stay visible while scrolling – before, they were at the very bottom.

### Data sources at a glance ([#4](https://github.com/jayjojayson/flexible-weather-card/issues/4))
- **Tap opens the source:** if the main value of an element comes from an online service, a tap opens the new window *Data sources* with a link to the service – before, nothing happened or the weather entity opened. Elements with an own sensor still open its details.
- The **line at the bottom** (`show_attribution`) can now be *Off*, *Online only* (default) or *All*. A tap lists all sources of the card with the values they deliver, the time of the data and a link to the entity or the website. Online pollen data is now named there too.
- **Source icon in the tiles** (`show_sources: true`): small icons for own sensor, weather entity and online service; a tap opens the sources of the element. Off by default.
- **Layout designer:** the right pane lists every source of the selected element with its values and a link, instead of only naming one source.
- The settings are in the card editor directly below the data sources and in the card settings of the designer.

### Refreshed standard displays
The familiar displays get more color and content. Layout, sizes and options of existing cards stay the same.

- **Soft glow** in the color of the value behind the measurement tiles. Can be switched off in the card settings of the designer (*Soft color glow in the tiles*, `tile_glow: false`).
- *Temperature*: today's high and low below the feels-like temperature (`show_minmax`).
- *Humidity*: color gradient along the ring. *Air pressure*: the current zone stands out.
- *Wind compass*: sector the wind comes from; gusts and Beaufort in the corners when there is no room next to the compass.
- *Precipitation*: rounded bars with the peak value. *UV index*: today's maximum marked on the scale, larger tiles with numbers. *Solar radiation*: bar with the share of the maximum in flat tiles.
- *Hourly forecast*: temperature as a color band, the current hour highlighted. *Weather report*: weather icon next to the headline. *Pollen*, *Sunrise & sunset* and *Moon*: finer colors, stars around the moon.

### Template library
- **66 templates** instead of 6: 23 small, 20 medium and 12 large cards and 11 dashboards, sorted by size and filterable by topic (current, forecast, measurements, rain, wind, sun & moon, garden & energy, 3D).
- Live previews in the real proportions with your own data; they are only created when they scroll into view.
- A template now brings its own columns and look. *Undo* restores the previous layout.

### Fixes
- *Visibility*, landscape: with animation on, the haze was always drawn at almost full strength – the picture looked gray even in very good visibility.
- *3D weather*: the wind turbine kept turning at 0 km/h. In calm air the rotor now stands still, the turbine keeps showing the wind direction. This also applies to the 3D island in *Sun position 3D*.
- Designer: pressing `Del` while a list or button inside a Home Assistant field had the focus could delete the selected element.
- *Humidity*, column display: the scale number “100” was cut off.
- *Daily forecast* in the *Automatic* display: the rows were squeezed together at the top, half of the tile stayed empty.
- Forecast: if subscribing to a forecast failed, the card kept waiting for it. It now falls back to Open-Meteo (if the online fallback is on). Late answers of the previous weather entity are ignored after a change.
- *Single value* with several values in a tile that is only one row high: the values are now all next to each other – before, further rows were cut off.
- *Single value*: solar radiation now has its own icon instead of the info icon.
- *Temperature & humidity trend*: in flat tiles with a heading the topmost value was cut off.
- *Rain radar*: in the 12-hour format the time wrapped into a second line.
- Sun in the far north: when the sun sets after midnight in summer, the day length was calculated incorrectly.
- *Air pressure*: the word *Normal* can now be translated.

### Internal
- New source file `src/fwc-views.js` with the new displays. Unused code removed (an icon table, unused exports and variables); the code check now reports no more warnings.
- Translations: 224 new texts in English, German and French; three identical labels (`gauge_view`, `wind_view`, `vis_view`) merged into `view`.

### Documentation
- Online documentation, element reference and READMEs describe all new displays, with screenshots in English and German (light and dark).

## v2.6

### Elements
- *3D weather* and *Weather buddy*: **every value can be clicked** – the temperature field, the value cards (wind, humidity, air pressure, precipitation, UV, sun, visibility, dew point, cloud cover) and the values shown freely in the graphic each open the detail view of their own sensor (the sun card opens `sun.sun`). Values without their own sensor open the weather entity. A click on the rest of the graphic still opens the weather entity. Not in the designer, and not when the element has its own `tap_action`.
- *Visibility*: second display **distance scale** (`view: scale`) – landmarks at their real distance on a logarithmic scale from 50 m to 60 km (person, house, tree, church tower, wind turbine, hills, mountains). Everything within the visibility lights up in the color of the rating, from red in dense fog to blue in excellent visibility; a glowing marker shows the limit, and behind it the landmarks fade blurred into drifting haze. The distance scale is the **new default**; the previous landscape stays available as `view: landscape`. New switch **Animation** (`animated`) to turn the animation of the element off.
- Designer: options with up to three choices (e.g. *Display*) are always shown as buttons instead of a drop-down list – long labels wrap. The switch for the animation of *3D weather*, *Weather buddy*, *3D earth* and *Visibility* is now called *Animation* instead of *Animated icon*.

### Translations
- **All texts in their own files:** the texts of the card, the card editor, the layout designer and the automatic weather report moved out of the code into one JSON file per language – `src/translations/en.json`, `de.json`, `fr.json`. English is the complete reference; whatever is missing or empty in a language is taken from English automatically, so a translation can grow step by step. `build.js` checks the files, shows how complete every language is and writes them into the bundle; `node build.js --missing <code>` lists the missing texts of a language. A [translation guide](src/translations/README.md) explains how to improve a language or add a new one.
- **French** – complete French translation by [@jmbrenot](https://github.com/jmbrenot): first texts for weather conditions, *Current weather* and *Moon* (pull request #2), then all texts of the card, the card editor, the layout designer and the weather report (pull request #3).
- **Language selection:** the card editor now lists every available language automatically (before only German and English). With *Like Home Assistant* the card uses the language of the HA profile if a translation exists.
- *Weather report*: the generated report now builds its sentences from text templates with placeholders (`card.report_text`) instead of code, so it can be translated like everything else. The texts in German and English are unchanged.
- DWD warnings online (Bright Sky): in languages other than German the English warning text is used.
- *Weather report*: every sentence now starts with a capital letter – also when it begins with a word written in lower case, e.g. French weekdays, or in the short report (*Chance of rain …*, *Wind from …*).
- *3D weather*: the value card for sunrise / sunset was always *Sun* / *Sonne* – it is now translated like all other texts (e.g. *Soleil*).

## v2.5

### New element
- **Weather buddy** (`weatherman`) – a figure that dresses for the weather, in the same scene as the *3D weather* (sky, clouds, rain, snow, fog, lightning, rainbow) and with the same temperature field, glass cards and values in the graphic. The clothes follow the feels-like temperature (or the measured one, `dress_by`): tank top and shorts with sun hat, sunglasses and ice cream in the heat, T-shirt and cap, sweater, open jacket, coat with scarf and beanie, down jacket with pompom hat and gloves in frost. In rain, hail and thunderstorms the figure holds an umbrella that tilts with the wind and wears rubber boots. It stands on a small meadow that shows snow, frost, drought, puddles and flowers. Animated (blinking, waving in nice weather, umbrella swaying, scarf fluttering, sweat in the heat, breath in frost) or as a still image. Figure `man`, `woman` or `frog`: the **weather frog** wears the same clothes, only without hats, and croaks in the rain like in the old folk belief (vocal sac inflates). A newly added element starts with the figure, the temperature at the top left and wind, humidity and air pressure below the figure.
- *Weather buddy* follows the rules of classic weather displays: beanie below 10 °C, scarf and hair blowing in the wind (over 20 km/h, below 14 °C), a closed umbrella when rain is likely (60 % or more) and a facial expression to match the weather – laughing, friendly, sad in drizzly weather (rain below 10 °C), sceptical in thunderstorms. The expression can be switched off (`show_mood`), then the figure always looks happy.

### Elements
- *Wind*: second display **windsock** (`view: windsock`) – a red-and-white windsock on a mast; every stripe stands for about 3 kn, at 15 kn it is fully stretched, in calm air it hangs limp. It points where the wind blows to, a compass on the ground shows the exact direction; animated it flutters and wind streaks flow past.
- *Hourly forecast*: **sunrise and sunset** with the time, like the Weather Forecast card (`show_sun_events`) – in the list and in the chart. The time takes the place of the nearest hour, so the hourly rhythm stays (e.g. 14 · 15 · 15:53 · 17). The time is highlighted in a dark orange that stays readable in light and dark mode (can be changed with the CSS variable `--fwc-sun-time`).
- *Temperature & humidity trend*: the same option **sunrise and sunset** (`show_sun_events`) for 12 / 24 / 48 hours – the time replaces the nearest hour label on the time axis.
- *Pollen*: **hide when there is no pollen** (`hide_when_empty`) – like the weather warnings, the element disappears and the elements below move up when no pollen is reported for today and tomorrow.
- *Title & date*: the editor and the docs now say where the default title comes from – the name of the Home Assistant installation (*Settings → System → General → Name*).

### Fixes
- **Sensor selection:** in the card editor and the designer the sensor lists no longer show only sensors with a matching `device_class`. Sensors without a device class – e.g. Homematic IP rain counters, CCU system variables, template, MQTT or ESPHome sensors – are now offered too, recognised by their unit (mm, hPa, km/h, °C …) and for precipitation also by their name (rain, Regen, Niederschlag …). Before, the list for *Precipitation* could stay empty ("No items available"). If nothing fits, all sensors are offered.
- *Precipitation*: the element now uses the precipitation sensor from the card editor (`sensors.precipitation`) also in the *Today* mode – before, it was only shown as inherited in the designer, while the element showed the amount from the forecast.

### Documentation
- The [online documentation](https://jayjojayson.github.io/flexible-weather-card/) now covers the new element and the v2.5 options with screenshots in English and German (light and dark): *Weather buddy* (man, woman, frog, rules), the windsock at different wind speeds, the hourly forecast and the temperature & humidity trend with sunrise and sunset (list and chart), *Pollen* with and without pollen, and a new screenshot of the layout designer with the *Weather buddy* in the element list.
- New: German README (`docs/README.de.md`) and German changelog (`docs/CHANGELOG.de.md`); the README has a badge for the German version.
- The start page of the documentation shows three screenshots of the layout designer with different card layouts in a slideshow (weather buddy, 3D weather island, dashboard).

### Internal
- *3D weather* and *Weather buddy* share one render function – the *3D weather* looks exactly as before.

## v2.4

### Elements
- *Single value*: **more values in one tile** – the new **+** next to *Measurement* in the designer adds further values (e.g. humidity, dew point and air pressure side by side), **×** removes them. Each value can have its own sensor. In narrow tiles the values move into two columns without icons (`values`).
- *3D weather*: a newly added element now starts as a clean dashboard graphic – island with wind turbine, temperature at the top left and wind, humidity and air pressure below the island; the temperature field and the value cards are off and can be switched on as you like. Existing cards and the templates stay unchanged.
- *3D weather*: the values below the island (`show_values`) now use the text color of the theme – before they were white and hard to read in light themes.
- *3D weather*: the top of the island now has square 90° corners like its sides – the rounded corners left small dark gaps at the edges.

## v2.3

### Fixes
- Designer: at wide preview widths (e.g. 1280 px) with *Fit* zoom the preview no longer flickers. It happened when the card was just about as high as the work area (for example after changing the padding): the scrollbar appeared, the preview got smaller, the scrollbar disappeared again and so on. The zoom no longer depends on the scrollbar. All padding values (0–32 px) can be used.
- *Hourly forecast*: with the 12-hour clock (e.g. English) the hours were cut off (“10 …”) – AM / PM is now written small after the number, so *10 AM* fits into narrow columns.
- 3D earth: wind streams are clearly visible on the day side too – there every line gets a thin dark edge and stronger yellow / orange, so it stands out over bright clouds, snow and deserts. The night side stays as before.

### Documentation
- New **HTML documentation** in English and German (`docs/index.html`, `docs/de.html`, also on GitHub Pages): features, installation, layout designer, configuration, data sources and every element with screenshots, explanation and all settings, with search. Light mode by default, dark mode and language can be switched at the top right – the screenshots switch between light and dark too (the choice is remembered; German browsers open the German page on the first visit).
- New German element reference `docs/elements.de.md`.
- Styling examples now use **UIX** (UI eXtension, the successor of card-mod); card-mod still works with the old key `card_mod:`.
- README: HACS badge changed to *Custom* – the card is installed as a custom repository in HACS (not yet in the default list).

## v2.2

### Current weather
- New display **Weather scene** (`display: scene`): animated sky with realistic, self-shaded clouds, sun with rays, moon in its real phase, stars, rain, snow, hail, lightning, fog and wind.
- Low / high now use your own sensors when you set them (`sensors.temperature_min` / `temperature_max` in the card editor or `min_entity` / `max_entity` of a *Min / max today* element). Without sensors the forecast is used as before.

### 3D and scenes
- New element **3D earth** (`earth`, group *Current*): a globe like a weather satellite view – real satellite clouds (EUMETSAT via Live Cloud Maps, every 3 hours), day/night line at the real position of the sun with city lights on the night side, precipitation from the rain radar (RainViewer) and a pulsing marker at your location. The earth turns slowly (3 speeds) or looks at your location all the time and can be turned with the mouse or a finger (with a little swing; the fixed view turns back to your location after 8 s); zoom 60–450 % (finer radar from 250 %), starry sky, temperature and values (pressure, wind, humidity) optional. Drawn with WebGL on the graphics chip, about 30 frames per second only while turning and paused as soon as it is not visible; the picture size follows the shown size (`quality`). Simple fallback without WebGL.
- 3D earth: new switch **Wind streams** (`show_wind`, off by default) – animated air currents over the globe showing direction and speed (brighter, yellow from 54 km/h, orange from 79 km/h), also while turning, zoomed or turned by hand. Wind forecast from Open-Meteo on 423 grid points (whole earth every 10° × 20°, around your region every 4° × 5°), loaded at most every 6 hours, kept in the browser and shared by all globes; after an error (429) the card pauses 3 hours, also across page reloads. With `animated: false` the streams are drawn as still lines.
- 3D weather: a larger, clearly visible puddle at the front left next to the lake when it rains (turned at an angle so the puddles don't look like a row); all puddles now have irregular, natural shapes instead of ovals; puddles reflect the sky more clearly.
- 3D weather: rain falls more calmly and follows the current precipitation – light rain (< 1 mm) fewer, shorter and slower drops, heavy rain (≥ 4 mm or *pouring*) more, longer and faster drops; without a value moderate rain.
- Online data: when several cards wait for the same online data, all of them are updated as soon as it arrives (before only the card that started the request).
- New element **3D weather** (`weather3d`, group *Current*): animated 3D diorama – clouds in several depths, rain / hail / snow falling into the scene, lightning, fog at the lake, and a floating island with lake, trees and a wind turbine (rotor speed and direction follow the real wind, trees sway in strong wind). The ground shows rain, drought, snow and ground frost. Glass cards with a light tint show all values (wind, humidity, pressure, precipitation, UV, sunrise / sunset, visibility, dew point, cloud cover) and always keep their text inside. Weather scene, island and temperature field can be switched on / off; with only the island left it fills the whole element. Uses the temperature sensor from the card editor.
- New option **Weather scene** (`show_scene`) for the *Temperature* element: fills the background with the animated weather scene.
- Designer: removed the unused *Close gaps* menu entry and its code.
- 3D weather: new switch **Values in the graphic** (`show_values`) – temperature free at the top left and wind, humidity and air pressure in one free row below the island, without lines or boxes. The island keeps its size and the sun / moon stays free – so the island alone makes a nice dashboard graphic.
- Card: on screens wider than the designer preview (e.g. *Full width* in HA) the card now grows **proportionally** (rows, gaps, text) and looks like in the designer instead of being stretched (`design_width`, `keep_proportions`).
- Designer: new preview widths 1280 and 1600 px, **zoom** (− / + / Fit, Ctrl + mouse wheel, Ctrl + / − / 0), the chosen preview width is remembered by the card; up to 24 columns.
- *Air pressure*: new ring gauge in the style of *Humidity* (colored zones, ticks, pointer, value in the middle) that uses the space better; rating and difference to normal pressure next to / below it (`show_normal`). Both elements now match side by side.
- Designer: dragging and resizing no longer flicker at the edge between two rows / columns – a new cell is only taken once you drag clearly past its middle, so elements can be placed right next to each other without jumping.
- 3D weather: a natural lake with an irregular shore, shallow edge, deeper middle, stones and reeds (reeds sway in the wind, the lake shrinks in drought and freezes in winter); with the weather scene the clouds float higher above the island.
- 3D weather island: windsock (droops in calm air, straight in a storm, points with the wind), hut at the lake with glowing windows and smoking chimney, blinking aviation light at night, puddles, snowman, whirling leaves in a storm, ground fog, lightning strike with flash, ducks / birds / butterflies in nice weather, rainbow after rain, trees change with the seasons (`season`, slightly drier lawn in summer) and the lake freezes below 0 °C. Wind turbine, windsock or both selectable (`wind_object`). The island stands still (no more floating / swaying).
- Performance: animations pause while the card is outside the visible area; the 3D weather renders rain / snow / hail as a few layers instead of many single drops, trees as one plane, smoke, leaves, birds and butterflies run on the GPU, and the sun rays of the weather scenes no longer rotate – much smoother on tablets. Animations respect the device setting *reduce motion* (`respect_reduced_motion`).
- *Humidity* and *Air pressure*: second view **Column** (`view: column`) in the style of *Precipitation* – gauge column, big value, extra value (dew point / 3-hour pressure trend), rating and hourly bars. Hourly pressure comes from the weather integration or Open-Meteo.
- 3D weather: wind turbine and windsock now use map directions (north = up, like the wind arrow) – wind from the lower left makes the windsock point to the upper right.
- Fixes: the wind turbine has a real nacelle (long body with hub) – with wind from east or west you see it from the side and can tell where the wind comes from; column view of *Humidity* / *Air pressure* (and *Precipitation*) keeps its bars in 2-row elements and fits narrow elements; *Moon* no longer overflows on small screens (tablet); *Sunrise / sunset* shows the day length above the arc so the times have room.
- *Sunrise / sunset*: adjustable sun size (`sun_size`) and optional sun animation (`animate_sun`).
- Current weather (scene display) and temperature scene: the same sunrise / sunset atmosphere – warm sky and glow, slightly orange sun.
- 3D weather: sunrise / sunset atmosphere – warm sky, glow at the horizon and evening light while the sun is close to the horizon.
- *Sun position 3D*: optional **3D island** filling the ground of the dome (`show_island`, with wind turbine / windsock choice and season) and optional weather values in the top corners (`show_values`: temperature, air pressure, wind, humidity).
- 3D weather: the sun rays turn slowly again instead of the pulsing glow – on their own GPU layer, so it costs almost nothing; birds in nice weather only fly through now and then at irregular times.
- Rain, hail and snow fall calmer and slower in all animations (weather scene, 3D weather, icons).
- Sensors: an element's own sensor (e.g. in *Humidity*) is used by the whole card if no card sensor is set – order per value: card sensor > element sensor > HA weather integration > Open-Meteo.
- Phones: cards with more than 6 columns are automatically rearranged into at most two columns below 600 px (`mobile_layout`, `mobile_breakpoint`).
- Designer: two new templates – **3D weather detailed** (3D diorama with weather scene, all values and forecasts) and **Dashboard page** (a complete page for the full width, 12 columns – weather map, warning map, 3D island, forecast, weather report, chart, rain radar and all values).
- 3D weather: fixed the layout of 7–9 value cards in narrow elements (under about 330 px), where the cards ran out at the bottom.
- *Temperature*: the weather scene can be used as background (`show_scene`), the layout of the values stays unchanged.

### Forecasts and charts
- **Swipe**: *Daily forecast* (up to 16 days), *Hourly forecast* (up to 48 hours) and *Temperature & humidity trend* can be swiped sideways with the finger or dragged with the mouse. Nothing to switch on, no scrollbars.
- **Temperature-colored curves** in *Daily forecast*, *Hourly forecast* and the trend chart. Finer color steps around 0 °C. See [Color scales](docs/color-scales.md).
- *Daily forecast*: animated low line (`animate_low`), wind row with arrow and speed colored by wind strength (`show_wind`), rain probability can be hidden (`show_pop`), low line in gray.
- *Hourly forecast*: optional temperature chart (`show_chart`) with humidity curve, rain bars, rain probability and wind row.
- Temperature labels in the column view are never drawn inside the curve any more.

### Elements
- *Temperature*: **thermometer** whose fill level and color follow the temperature (`show_thermometer`).
- *Image / iFrame*: **presets** for Windy, WetterOnline, the radar loop of wetterdienst.de and the DWD warning map. Windy and WetterOnline are centered on your location.
- *Sunrise & sunset*: at night a faint sun at the horizon instead of the moon.
- *Min / max today*: the sensor fields show all sensors (no more filtering by device class).
- Weather warnings: an opened warning makes the element grow until the whole text can be read – the elements below it move down, elements next to it keep their size; a flat element (e.g. only for *No weather warnings*) now shows long warnings completely. The colored bar on the left of each warning was removed – the colored background is enough.

### Fixes and code cleanup
- *Current weather*: on narrow elements (e.g. on a tablet) *feels like*, high / low and the details (humidity, wind, precipitation probability) are no longer hidden – they move below the temperature. With the icon display this layout already starts below 300 px, so the temperature no longer overlaps *feels like*.
- Card editor: the own sensors for **feels like**, **dew point** and **humidity** were missing from the list (a comment in the code had swallowed them) – they can be selected again.
- *Min / max today* with own sensors (`min_entity` / `max_entity`): the card now redraws as soon as these sensors change (before, only on the next other update).
- Designer: the column count accepts up to 24 columns as offered (it was cut to 12 before).
- Online data: after a failed request the card tries again after 5 minutes as intended (before only after the normal refresh time).
- An error inside an element (background or header) can no longer leave the whole card empty – only that element shows a notice.
- Performance: number/date formatters and the automatic search for warning entities are reused instead of being rebuilt on every Home Assistant update; the island in *Sun position 3D* no longer builds hidden rain, birds and clouds; caches of the scenes are limited, so memory stays stable on wall tablets after many dashboard changes; embedded cards of deleted elements are released.
- Removed unused code, styles and texts.

### Documentation
- New [element reference](docs/elements.md) and [color scales](docs/color-scales.md).

## v2.1

- Rain radar: Esri base map as the default (no key needed), place names as separate layer above the radar; OpenStreetMap and CARTO (with your own API key) as alternatives.
- Font scale (`font_scale`) works for all elements.
- Designer: *Close gaps* fixed.
- Several smaller fixes in the designer and elements.

## v2.0

Complete rebuild: the card is now a **freely designable layout**.

- Layout designer with drag & drop, resizing, undo, templates and keyboard shortcuts.
- 25 elements, data from your Home Assistant integrations with an **Open-Meteo** fallback (DWD warnings via Bright Sky).
- Rain radar, weather report, 3D sun dome, animated weather icons, pollen, solar radiation.
- Old v1 configurations are converted automatically.
