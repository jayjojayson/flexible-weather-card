/*
 * Flexible Weather Card - VORLAGEN
 * Dateiname: fwc-templates.js
 * Vorlagenbibliothek für den Layout-Designer, sortiert nach Größe (small, medium, large, dashboard) und Themen (tags).
 * Neue Vorlage: hier eintragen und in src/translations/*.json unter "designer" die Texte tpl_<name> und tpl_<name>_d ergänzen.
 *   size  Größe der Card      tags  Themen für den Filter
 *   cols  Spalten (Standard 6) width Breite der Vorschau in px (Standard 460)
 *   cfg   Karten-Einstellungen, die die Vorlage mitbringt
 *   els   Elemente: [Typ, x, y, Breite, Höhe, { Optionen }]
 */
// Startansicht der 3D-Elemente: Werte frei in der Grafik statt auf Karten
const FWC_TPL_FREE = { show_temp: false, show_wind: false, show_humidity: false, show_pressure: false, show_precip: false, show_uv: false, show_sun: false, show_values: true };
const FWC_TPL_CLOCK = { view: 'clock', show_condition: true };
const FWC_TPL_HIDE = { view: 'cards', hide_when_empty: true };

const FWC_TEMPLATES = {
  /* --- Kleine Cards ---------------------------------------------------------------------------- */
  s_scene: { size: 'small', tags: ['now'], els: [['current', 0, 0, 6, 2, { display: 'scene' }]] },
  s_now: { size: 'small', tags: ['now'], els: [['current', 0, 0, 6, 2]] },
  s_clock: { size: 'small', tags: ['now'], els: [['header', 0, 0, 6, 1, FWC_TPL_CLOCK], ['forecast_hourly', 0, 1, 6, 2]] },
  s_rings: { size: 'small', tags: ['now', 'values'], els: [['temperature', 0, 0, 3, 2, { view: 'ring' }], ['humidity', 3, 0, 3, 2]] },
  s_values: { size: 'small', tags: ['values'], els: [
    ['value', 0, 0, 2, 1, { view: 'ring', metric: 'temperature', temp_colors: true }], ['value', 2, 0, 2, 1, { view: 'ring' }], ['value', 4, 0, 2, 1, { view: 'ring', metric: 'pressure' }],
    ['value', 0, 1, 2, 1, { view: 'ring', metric: 'wind_speed' }], ['value', 2, 1, 2, 1, { view: 'ring', metric: 'uv_index' }], ['value', 4, 1, 2, 1, { view: 'ring', metric: 'cloud_coverage' }]] },
  s_hours: { size: 'small', tags: ['forecast'], els: [['forecast_hourly', 0, 0, 6, 2, { show_sun_events: true }]] },
  s_days: { size: 'small', tags: ['forecast'], els: [['forecast_daily', 0, 0, 6, 3, { variant: 'columns', days: 5 }]] },
  s_curve: { size: 'small', tags: ['now', 'forecast'], els: [['minmax', 0, 0, 6, 2, { view: 'curve' }]] },
  s_pillars: { size: 'small', tags: ['forecast'], els: [['chart', 0, 0, 6, 3, { view: 'pillars' }]] },
  s_rain: { size: 'small', tags: ['rain', 'forecast'], els: [['precipitation', 0, 0, 6, 3, { view: 'rainline' }]] },
  s_wind: { size: 'small', tags: ['wind'], els: [['wind', 0, 0, 3, 3], ['wind', 3, 0, 3, 3, { view: 'windsock' }]] },
  s_air: { size: 'small', tags: ['values'], els: [['humidity', 0, 0, 3, 3], ['pressure', 3, 0, 3, 3]] },
  s_visibility: { size: 'small', tags: ['now', 'values'], els: [['visibility', 0, 0, 6, 2, { colorful: true }]] },
  s_warnings: { size: 'small', tags: ['now', 'rain'], els: [['warnings', 0, 0, 6, 2, { view: 'cards' }]] },
  s_sunmoon: { size: 'small', tags: ['sun'], els: [['sun_times', 0, 0, 3, 2, { view: 'dial' }], ['moon', 3, 0, 3, 2]] },
  s_horizon: { size: 'small', tags: ['sun'], els: [['sun', 0, 0, 6, 3, { view: 'horizon' }]] },
  s_moonweek: { size: 'small', tags: ['sun'], els: [['moon', 0, 0, 6, 3, { view: 'week' }]] },
  s_solar: { size: 'small', tags: ['garden', 'sun'], els: [['solar', 0, 0, 3, 3, { view: 'panel' }], ['uv', 3, 0, 3, 3, { view: 'rays' }]] },
  s_pollen: { size: 'small', tags: ['garden'], els: [['pollen', 0, 0, 6, 2, { view: 'rings' }]] },
  // halbe Breite (3 Spalten) – zwei davon passen nebeneinander
  s_half_scene: { size: 'small', tags: ['now'], cols: 3, width: 250, els: [['current', 0, 0, 3, 2, { display: 'scene', show_details: false }]] },
  s_half_ring: { size: 'small', tags: ['now'], cols: 3, width: 250, els: [['temperature', 0, 0, 3, 2, { view: 'ring' }], ['precipitation', 0, 2, 3, 2, { view: 'rainline' }]] },
  s_half_values: { size: 'small', tags: ['values'], cols: 3, width: 250, els: [['value', 0, 0, 3, 1, { view: 'ring', metric: 'temperature' }], ['value', 0, 1, 3, 1, { view: 'ring' }], ['value', 0, 2, 3, 1, { view: 'ring', metric: 'wind_speed' }], ['value', 0, 3, 3, 1, { view: 'ring', metric: 'pressure' }]] },
  s_half_frog: { size: 'small', tags: ['now', '3d'], cols: 3, width: 250, els: [['weatherman', 0, 0, 3, 4, { ...FWC_TPL_FREE, figure: 'frog' }]] },

  /* --- Mittlere Cards -------------------------------------------------------------------------- */
  compact: { size: 'medium', tags: ['now', 'forecast'], els: [
      ['current', 0, 0, 6, 2, { show_details: false }],
      ['forecast_daily', 0, 2, 6, 2, { variant: 'columns', days: 5 }],
  ] },
  m_today: { size: 'medium', tags: ['now', 'forecast'], els: [['current', 0, 0, 6, 3, { display: 'scene' }], ['forecast_hourly', 0, 3, 6, 2], ['minmax', 0, 5, 6, 2, { view: 'curve' }]] },
  m_week: { size: 'medium', tags: ['forecast'], els: [['header', 0, 0, 6, 1, FWC_TPL_CLOCK], ['forecast_daily', 0, 1, 6, 5, { variant: 'list', days: 7 }], ['chart', 0, 6, 6, 3, { view: 'pillars', range: 'daily' }]] },
  m_rings: { size: 'medium', tags: ['now', 'values'], els: [['header', 0, 0, 6, 1, { view: 'clock' }], ['temperature', 0, 1, 3, 3, { view: 'ring' }], ['humidity', 3, 1, 3, 3], ['pressure', 0, 4, 3, 3], ['uv', 3, 4, 3, 3, { view: 'rays' }]] },
  m_weather3d: { size: 'medium', tags: ['3d', 'now'], els: [['weather3d', 0, 0, 6, 6, { wind_object: 'turbine', ...FWC_TPL_FREE }], ['forecast_hourly', 0, 6, 6, 2]] },
  m_buddy: { size: 'medium', tags: ['3d', 'now'], els: [['weatherman', 0, 0, 6, 5, { ...FWC_TPL_FREE }], ['forecast_daily', 0, 5, 6, 3, { variant: 'columns', days: 5 }]] },
  m_frog: { size: 'medium', tags: ['3d', 'now', 'rain'], els: [['weatherman', 0, 0, 6, 5, { ...FWC_TPL_FREE, figure: 'frog' }], ['precipitation', 0, 5, 6, 3, { view: 'rainline' }]] },
  m_earth: { size: 'medium', tags: ['3d'], els: [['earth', 0, 0, 6, 6]] },
  m_rain: { size: 'medium', tags: ['rain'], els: [['warnings', 0, 0, 6, 2, FWC_TPL_HIDE], ['precipitation', 0, 2, 6, 3, { view: 'rainline' }], ['radar', 0, 5, 6, 5, { view: 'scope' }]] },
  m_wind: { size: 'medium', tags: ['wind'], els: [['wind', 0, 0, 3, 3], ['wind', 3, 0, 3, 3, { view: 'windsock' }], ['value', 0, 3, 3, 1, { view: 'ring', metric: 'wind_gust' }], ['value', 3, 3, 3, 1, { view: 'ring', metric: 'wind_bearing' }], ['pressure', 0, 4, 3, 3, { view: 'column' }], ['visibility', 3, 4, 3, 3, { colorful: true }]] },
  m_report: { size: 'medium', tags: ['forecast'], els: [['current', 0, 0, 6, 2, { show_details: false }], ['report', 0, 2, 6, 5, { view: 'cards' }]] },
  m_trend: { size: 'medium', tags: ['forecast'], els: [['chart', 0, 0, 6, 3, { series: 'temperature_humidity' }], ['chart', 0, 3, 6, 3, { view: 'pillars', range: 'daily' }]] },
  astro: { size: 'medium', tags: ['sun'], els: [
      ['header', 0, 0, 6, 1],
      ['sun', 0, 1, 6, 4],
      ['sun_times', 0, 5, 3, 2],
      ['moon', 3, 5, 3, 2],
  ] },
  m_sky: { size: 'medium', tags: ['sun'], els: [['sun', 0, 0, 6, 3, { view: 'horizon' }], ['sun_times', 0, 3, 3, 3, { view: 'dial' }], ['uv', 3, 3, 3, 3, { view: 'rays' }], ['moon', 0, 6, 6, 3, { view: 'week' }]] },
  m_garden: { size: 'medium', tags: ['garden', 'rain'], els: [['minmax', 0, 0, 6, 2, { view: 'curve' }], ['precipitation', 0, 2, 6, 3, { view: 'rainline', hours: 24 }], ['solar', 0, 5, 3, 3, { view: 'panel' }], ['pollen', 3, 5, 3, 3, { view: 'rings' }]] },
  m_energy: { size: 'medium', tags: ['garden', 'sun'], els: [['solar', 0, 0, 6, 3], ['sun', 0, 3, 6, 3, { view: 'horizon' }], ['value', 0, 6, 3, 1, { view: 'ring', metric: 'cloud_coverage' }], ['value', 3, 6, 3, 1, { view: 'ring', metric: 'uv_index' }]] },
  m_health: { size: 'medium', tags: ['garden', 'values'], els: [['temperature', 0, 0, 3, 2, { metric: 'apparent_temperature', view: 'ring' }], ['humidity', 3, 0, 3, 2], ['pollen', 0, 2, 6, 2, { view: 'rings' }], ['uv', 0, 4, 6, 2]] },
  m_trip: { size: 'medium', tags: ['now', 'rain', 'wind'], els: [['current', 0, 0, 6, 2, { display: 'scene' }], ['precipitation', 0, 2, 6, 3, { view: 'rainline' }], ['wind', 0, 5, 3, 3, { view: 'windsock' }], ['sun_times', 3, 5, 3, 3, { view: 'dial' }]] },
  m_drive: { size: 'medium', tags: ['now', 'rain'], els: [['warnings', 0, 0, 6, 2, FWC_TPL_HIDE], ['visibility', 0, 2, 6, 2, { colorful: true }], ['temperature', 0, 4, 3, 2], ['precipitation', 3, 4, 3, 2], ['forecast_hourly', 0, 6, 6, 2]] },
  m_outline: { size: 'medium', tags: ['now', 'forecast'], cfg: { tile_style: 'outline' }, els: [['header', 0, 0, 6, 1, { show_condition: true }], ['temperature', 0, 1, 3, 2], ['humidity', 3, 1, 3, 2], ['chart', 0, 3, 6, 3], ['forecast_daily', 0, 6, 6, 3, { variant: 'columns', days: 5 }]] },

  /* --- Große Cards ------------------------------------------------------------------------------ */
  standard: { size: 'large', tags: ['now', 'forecast'], els: [
      ['header', 0, 0, 6, 1],
      ['current', 0, 1, 6, 3],
      ['warnings', 0, 4, 6, 1, { hide_when_empty: true }],
      ['wind', 0, 5, 3, 3],
      ['humidity', 3, 5, 3, 3],
      ['chart', 0, 8, 6, 3],
      ['forecast_daily', 0, 11, 6, 4, { days: 5, variant: 'list' }],
  ] },
  l_modern: { size: 'large', tags: ['now', 'values', 'forecast'], els: [
    ['header', 0, 0, 6, 1, FWC_TPL_CLOCK], ['warnings', 0, 1, 6, 2, FWC_TPL_HIDE], ['temperature', 0, 3, 3, 3, { view: 'ring' }], ['humidity', 3, 3, 3, 3], ['precipitation', 0, 6, 6, 3, { view: 'rainline' }],
    ['uv', 0, 9, 3, 3, { view: 'rays' }], ['sun_times', 3, 9, 3, 3, { view: 'dial' }], ['chart', 0, 12, 6, 3, { view: 'pillars' }], ['forecast_daily', 0, 15, 6, 4, { variant: 'list', days: 5 }]] },
  detailed: { size: 'large', tags: ['now', 'values', 'forecast', 'sun'], els: [
      ['header', 0, 0, 6, 1, { show_condition: false }],
      ['current', 0, 1, 6, 3],
      ['warnings', 0, 4, 6, 2],
      ['minmax', 0, 6, 6, 1],
      ['wind', 0, 7, 3, 3],
      ['pressure', 3, 7, 3, 3],
      ['humidity', 0, 10, 2, 2],
      ['uv', 2, 10, 4, 2],
      ['visibility', 0, 12, 3, 2, { colorful: true }],
      ['precipitation', 3, 12, 3, 2],
      ['sun', 0, 14, 6, 4, { show_title: false }],
      ['sun_times', 0, 18, 3, 2],
      ['moon', 3, 18, 3, 2],
      ['chart', 0, 20, 6, 3],
      ['forecast_hourly', 0, 23, 6, 2],
      ['forecast_daily', 0, 25, 6, 4, { days: 6, variant: 'list' }],
  ] },
  weather3d: { size: 'large', tags: ['3d', 'forecast'], els: [
      ['weather3d', 0, 0, 6, 6, { show_scene: true, show_visibility: true, show_dew_point: true, show_clouds: true }],
      ['warnings', 0, 6, 6, 1, { hide_when_empty: true }],
      ['forecast_hourly', 0, 7, 6, 2],
      ['chart', 0, 9, 6, 3],
      ['forecast_daily', 0, 12, 6, 4, { days: 5, variant: 'list' }],
  ] },
  l_family: { size: 'large', tags: ['3d', 'now', 'forecast'], els: [
    ['header', 0, 0, 6, 1, FWC_TPL_CLOCK], ['weatherman', 0, 1, 6, 5, { ...FWC_TPL_FREE, figure: 'woman' }], ['forecast_hourly', 0, 6, 6, 2], ['precipitation', 0, 8, 6, 3, { view: 'rainline' }], ['report', 0, 11, 6, 5, { view: 'cards' }]] },
  l_station: { size: 'large', tags: ['values'], els: [
    ['temperature', 0, 0, 3, 3, { view: 'ring' }], ['humidity', 3, 0, 3, 3], ['pressure', 0, 3, 3, 3], ['wind', 3, 3, 3, 3], ['precipitation', 0, 6, 3, 3], ['solar', 3, 6, 3, 3, { view: 'panel' }], ['uv', 0, 9, 3, 2], ['visibility', 3, 9, 3, 2, { colorful: true }],
    ['value', 0, 11, 2, 1, { view: 'ring', metric: 'dew_point' }], ['value', 2, 11, 2, 1, { view: 'ring', metric: 'wind_gust' }], ['value', 4, 11, 2, 1, { view: 'ring', metric: 'cloud_coverage' }]] },
  l_forecast: { size: 'large', tags: ['forecast'], els: [
    ['current', 0, 0, 6, 2, { display: 'scene' }], ['forecast_hourly', 0, 2, 6, 4, { show_chart: true }], ['forecast_daily', 0, 6, 6, 5, { variant: 'columns', days: 7, show_temp_line: true }], ['chart', 0, 11, 6, 3, { view: 'pillars', range: '48' }], ['report', 0, 14, 6, 4, { view: 'cards' }]] },
  l_storm: { size: 'large', tags: ['rain', 'wind'], els: [
    ['warnings', 0, 0, 6, 3, { view: 'cards' }], ['radar', 0, 3, 6, 5], ['precipitation', 0, 8, 6, 3, { view: 'rainline' }], ['wind', 0, 11, 3, 3], ['pressure', 3, 11, 3, 3, { view: 'column' }], ['visibility', 0, 14, 6, 2, { colorful: true }]] },
  l_garden: { size: 'large', tags: ['garden', 'rain', 'sun'], els: [
    ['current', 0, 0, 6, 2, { display: 'scene' }], ['minmax', 0, 2, 6, 2, { view: 'curve' }], ['precipitation', 0, 4, 6, 3, { view: 'rainline', hours: 24 }], ['solar', 0, 7, 3, 3, { view: 'panel' }], ['uv', 3, 7, 3, 3, { view: 'rays' }],
    ['pollen', 0, 10, 6, 2, { view: 'rings' }], ['wind', 0, 12, 3, 3, { view: 'windsock' }], ['humidity', 3, 12, 3, 3, { view: 'column' }], ['sun', 0, 15, 6, 3, { view: 'horizon' }]] },
  l_astro: { size: 'large', tags: ['sun', '3d'], els: [
    ['sun', 0, 0, 6, 5, { show_island: true, show_values: true }], ['sun', 0, 5, 6, 3, { view: 'horizon' }], ['sun_times', 0, 8, 3, 3, { view: 'dial' }], ['uv', 3, 8, 3, 3, { view: 'rays' }], ['moon', 0, 11, 6, 3, { view: 'week' }]] },
  l_world: { size: 'large', tags: ['3d', 'forecast'], els: [['earth', 0, 0, 6, 6, { show_wind: true }], ['weather3d', 0, 6, 6, 5, { wind_object: 'turbine', ...FWC_TPL_FREE }], ['forecast_daily', 0, 11, 6, 3, { variant: 'columns', days: 5 }]] },
  l_quiet: { size: 'large', tags: ['now', 'forecast'], cfg: { tile_style: 'flat' }, els: [
    ['header', 0, 0, 6, 1, { view: 'clock' }], ['current', 0, 1, 6, 3], ['minmax', 0, 4, 6, 1], ['forecast_hourly', 0, 5, 6, 2], ['chart', 0, 7, 6, 3], ['forecast_daily', 0, 10, 6, 4, { variant: 'list', days: 5 }]] },

  /* --- Dashboards (volle Breite, auf dem Handy automatisch zweispaltig) --------------------------- */
  d_modern: { size: 'dashboard', tags: ['now', 'values', 'forecast'], cols: 12, width: 1280, cfg: { design_width: 1280 }, els: [
    ['header', 0, 0, 12, 1, FWC_TPL_CLOCK], ['temperature', 0, 1, 3, 3, { view: 'ring' }], ['humidity', 3, 1, 3, 3], ['uv', 6, 1, 3, 3, { view: 'rays' }], ['sun_times', 9, 1, 3, 3, { view: 'dial' }],
    ['precipitation', 0, 4, 6, 3, { view: 'rainline' }], ['solar', 6, 4, 3, 3, { view: 'panel' }], ['pollen', 9, 4, 3, 3, { view: 'rings' }], ['chart', 0, 7, 6, 3, { view: 'pillars' }], ['sun', 6, 7, 6, 3, { view: 'horizon' }],
    ['minmax', 0, 10, 4, 2, { view: 'curve' }], ['moon', 4, 10, 4, 2, { view: 'week' }], ['visibility', 8, 10, 4, 2, { colorful: true }],
    ['value', 0, 12, 3, 1, { view: 'ring', metric: 'pressure' }], ['value', 3, 12, 3, 1, { view: 'ring', metric: 'wind_speed' }], ['value', 6, 12, 3, 1, { view: 'ring', metric: 'wind_gust' }], ['value', 9, 12, 3, 1, { view: 'ring', metric: 'cloud_coverage' }]] },
  dashboard: { size: 'dashboard', tags: ['now', 'values', 'forecast'], cols: 12, width: 1280, cfg: { row_height: 52, gap: 7, design_width: 1280 }, els: [
      ['image', 0, 0, 5, 6, { preset: 'windy', overlay: 'temp', mode: 'auto', fit: 'cover', zoom: 6 }],
      ['current', 5, 0, 3, 2, { display: 'scene', show_details: false }],
      ['image', 8, 0, 4, 6, { preset: 'dwd_warnings', fit: 'cover' }],
      ['humidity', 5, 2, 3, 3, { show_title: false }],
      ['pressure', 5, 5, 3, 3, { show_title: false }],
      ['sun_times', 0, 6, 2, 2, { show_title: false }],
      ['moon', 2, 6, 3, 2, { show_title: false }],
      ['warnings', 8, 6, 4, 2],
      ['weather3d', 0, 8, 3, 5, { show_temp: false, show_wind: false, show_humidity: false, show_pressure: false, show_precip: false, show_uv: false, show_sun: false, show_values: true }],
      ['forecast_daily', 3, 8, 5, 5, { variant: 'columns', days: 8, show_temp_line: true, animate_low: true, show_pop: false, show_humidity_line: false }],
      ['report', 8, 8, 4, 5, { range: 'today', length: 'long', show_title: false }],
      ['chart', 0, 13, 12, 2, { range: '48', show_title: false, show_now: true, show_values: true, show_precip: true }],
      ['image', 0, 15, 6, 6, { preset: 'wetteronline', mode: 'auto', zoom: 8 }],
      ['precipitation', 6, 15, 3, 3, { mode: 'today' }],
      ['uv', 9, 15, 3, 3],
      ['wind', 6, 18, 3, 3],
      ['solar', 9, 18, 3, 3],
  ] },
  d_wall: { size: 'dashboard', tags: ['now', 'forecast'], cols: 12, width: 1280, cfg: { design_width: 1280 }, els: [
    ['header', 0, 0, 7, 2, { view: 'clock' }], ['current', 7, 0, 5, 3, { display: 'scene' }], ['forecast_hourly', 0, 2, 7, 3], ['warnings', 7, 3, 5, 2, { view: 'cards' }],
    ['forecast_daily', 0, 5, 7, 5, { variant: 'columns', days: 7 }], ['precipitation', 7, 5, 5, 3, { view: 'rainline' }], ['sun_times', 7, 8, 5, 2, { view: 'dial' }]] },
  d_3d: { size: 'dashboard', tags: ['3d', 'now', 'forecast'], cols: 12, width: 1280, cfg: { design_width: 1280 }, els: [
    ['weather3d', 0, 0, 7, 8, { show_scene: true, show_visibility: true, show_dew_point: true, show_clouds: true }], ['header', 7, 0, 5, 1, { view: 'clock' }], ['warnings', 7, 1, 5, 2, { view: 'cards' }], ['sun', 7, 3, 5, 5, { show_island: true }],
    ['forecast_hourly', 0, 8, 7, 2], ['forecast_daily', 7, 8, 5, 5, { variant: 'list', days: 5 }], ['chart', 0, 10, 7, 3, { view: 'pillars' }]] },
  d_radar: { size: 'dashboard', tags: ['rain', 'wind'], cols: 12, width: 1280, cfg: { design_width: 1280 }, els: [
    ['radar', 0, 0, 7, 9], ['current', 7, 0, 5, 2, { display: 'scene' }], ['warnings', 7, 2, 5, 3, { view: 'cards' }], ['precipitation', 7, 5, 5, 4, { view: 'rainline' }],
    ['wind', 0, 9, 3, 3], ['pressure', 3, 9, 3, 3], ['visibility', 6, 9, 3, 3, { colorful: true }], ['humidity', 9, 9, 3, 3]] },
  d_station: { size: 'dashboard', tags: ['values'], cols: 12, width: 1280, cfg: { design_width: 1280 }, els: [
    ['header', 0, 0, 12, 1, { view: 'clock' }], ['temperature', 0, 1, 3, 3, { view: 'ring' }], ['humidity', 3, 1, 3, 3], ['pressure', 6, 1, 3, 3], ['wind', 9, 1, 3, 3],
    ['precipitation', 0, 4, 3, 3], ['uv', 3, 4, 3, 3, { view: 'rays' }], ['solar', 6, 4, 3, 3, { view: 'panel' }], ['visibility', 9, 4, 3, 3, { colorful: true }], ['minmax', 0, 7, 6, 3, { view: 'curve' }], ['chart', 6, 7, 6, 3, { series: 'temperature_humidity' }],
    ['value', 0, 10, 3, 1, { view: 'ring', metric: 'dew_point' }], ['value', 3, 10, 3, 1, { view: 'ring', metric: 'apparent_temperature' }], ['value', 6, 10, 3, 1, { view: 'ring', metric: 'wind_gust' }], ['value', 9, 10, 3, 1, { view: 'ring', metric: 'cloud_coverage' }]] },
  d_astro: { size: 'dashboard', tags: ['sun', '3d'], cols: 12, width: 1280, cfg: { design_width: 1280 }, els: [
    ['sun', 0, 0, 7, 7, { show_island: true, show_values: true, show_title: false }], ['earth', 7, 0, 5, 7], ['sun', 0, 7, 6, 4, { view: 'horizon', show_info: true }], ['moon', 6, 7, 6, 4, { view: 'week' }],
    ['sun_times', 0, 11, 4, 3, { view: 'dial' }], ['uv', 4, 11, 4, 3, { view: 'rays' }], ['solar', 8, 11, 4, 3, { view: 'panel' }]] },
  d_garden: { size: 'dashboard', tags: ['garden', 'rain', 'sun'], cols: 12, width: 1280, cfg: { design_width: 1280 }, els: [
    ['current', 0, 0, 5, 3, { display: 'scene' }], ['minmax', 5, 0, 7, 3, { view: 'curve' }], ['precipitation', 0, 3, 7, 3, { view: 'rainline', hours: 24 }], ['solar', 7, 3, 5, 3, { view: 'panel' }],
    ['pollen', 0, 6, 4, 3, { view: 'rings' }], ['uv', 4, 6, 4, 3, { view: 'rays' }], ['wind', 8, 6, 4, 3, { view: 'windsock' }], ['sun', 0, 9, 6, 3, { view: 'horizon' }], ['forecast_daily', 6, 9, 6, 3, { variant: 'columns', days: 7 }]] },
  d_family: { size: 'dashboard', tags: ['3d', 'now', 'forecast'], cols: 12, width: 1280, cfg: { design_width: 1280 }, els: [
    ['weatherman', 0, 0, 5, 6, { ...FWC_TPL_FREE }], ['header', 5, 0, 7, 1, { view: 'clock' }], ['report', 5, 1, 7, 5, { view: 'cards' }], ['forecast_hourly', 0, 6, 12, 2, { hours: 18 }],
    ['forecast_daily', 0, 8, 7, 4, { variant: 'columns', days: 7 }], ['precipitation', 7, 8, 5, 4, { view: 'rainline' }]] },
  d_tablet: { size: 'dashboard', tags: ['now', 'forecast', 'values'], cols: 8, width: 860, cfg: { design_width: 900 }, els: [
    ['header', 0, 0, 8, 1, FWC_TPL_CLOCK], ['current', 0, 1, 5, 3, { display: 'scene' }], ['temperature', 5, 1, 3, 3, { view: 'ring' }], ['forecast_hourly', 0, 4, 8, 2], ['precipitation', 0, 6, 5, 3, { view: 'rainline' }], ['humidity', 5, 6, 3, 3],
    ['forecast_daily', 0, 9, 5, 4, { variant: 'list', days: 5 }], ['sun_times', 5, 9, 3, 2, { view: 'dial' }], ['moon', 5, 11, 3, 2]] },
  d_minimal: { size: 'dashboard', tags: ['now', 'forecast'], cols: 12, width: 1280, cfg: { design_width: 1280, tile_style: 'flat', card_style: 'transparent' }, els: [
    ['header', 0, 0, 6, 2, { view: 'clock' }], ['current', 6, 0, 6, 2], ['forecast_hourly', 0, 2, 12, 2, { hours: 18 }], ['chart', 0, 4, 12, 3, { range: '48' }], ['forecast_daily', 0, 7, 12, 4, { variant: 'columns', days: 7 }]] },
};
const FWC_TPL_SIZES = ['small', 'medium', 'large', 'dashboard'];
const FWC_TPL_TAGS = ['now', 'forecast', 'values', 'rain', 'wind', 'sun', 'garden', '3d'];

// Elemente einer Vorlage als Card-Konfiguration
const fwcTemplate = name => ((FWC_TEMPLATES[name] || {}).els || []).map(([type, x, y, w, h, o], i) => ({ type, x, y, w, h, ...o, id: `${type}_${i + 1}` }));
// Karten-Einstellungen einer Vorlage (Spalten und Aussehen)
const fwcTemplateCfg = name => ({ columns: (FWC_TEMPLATES[name] || {}).cols || 6, ...((FWC_TEMPLATES[name] || {}).cfg || {}) });
