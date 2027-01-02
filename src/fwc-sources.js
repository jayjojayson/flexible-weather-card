/*
 * Flexible Weather Card - DATENQUELLEN
 * Dateiname: fwc-sources.js
 * Ermittelt je Element, woher seine Werte gerade kommen (eigener Sensor, Wetter-Entität, Online-Dienst, berechnet),
 * und zeigt sie als Liste mit Links an – im Quellenfenster der Card und im Layout-Designer.
 */
const FWC_SOURCES = (() => {
  // Online-Dienste, die die Card selbst abruft
  const ONLINE = {
    open_meteo: { name: 'Open-Meteo', url: 'https://open-meteo.com/' },
    cams: { name: 'Open-Meteo / CAMS', url: 'https://open-meteo.com/en/docs/air-quality-api' },
    dwd_alerts: { name: 'DWD / Bright Sky', url: 'https://www.dwd.de/' },
    dwd: { name: 'DWD', url: 'https://www.dwd.de/' },
    rainviewer: { name: 'RainViewer', url: 'https://www.rainviewer.com/' },
    satellite: { name: 'NASA · EUMETSAT', url: 'https://clouds.matteason.co.uk/' },
    esri: { name: 'Esri', url: 'https://www.esri.com/' },
    osm: { name: 'OpenStreetMap', url: 'https://www.openstreetmap.org/copyright' },
    carto: { name: 'CARTO', url: 'https://carto.com/' },
    windy: { name: 'Windy', url: 'https://www.windy.com/' },
    wetteronline: { name: 'WetterOnline', url: 'https://www.wetteronline.de/' },
    wetterdienst: { name: 'wetterdienst.de', url: 'https://www.wetterdienst.de/' },
  };
  const ICONS = {
    sensor: 'mdi:home-thermometer-outline', weather: 'mdi:weather-partly-cloudy', online: 'mdi:cloud-download-outline',
    sun: 'mdi:white-balance-sunny', calc: 'mdi:calculator-variant-outline', none: 'mdi:help-circle-outline',
  };
  const ORDER = ['sensor', 'weather', 'online', 'sun', 'calc', 'none'];
  // Wert, der ein Element ausmacht (steht in der Liste oben und entscheidet, was ein Klick öffnet)
  const MAIN = {
    current: 'temperature', weather3d: 'temperature', weatherman: 'temperature', earth: 'temperature', humidity: 'humidity',
    pressure: 'pressure', wind: 'wind_speed', visibility: 'visibility', uv: 'uv_index', solar: 'solar_radiation',
  };

  // Quellen eines Elements: [{ kind, key, label, name, sub, entity, url, at }] – der wichtigste Wert zuerst
  const list = (el, m, hass, t) => {
    const def = FWC_EL.TYPES[el.type];
    if (!def || !m || !hass) return [];
    const rows = [];
    const need = (def.needs && def.needs(el)) || {};
    const fields = Object.keys(need.fields || {});
    const entity = (eid, label, kind) => {
      const s = eid && hass.states[eid];
      if (!s) { rows.push({ kind: 'none', key: `none|${eid || ''}`, label, sub: eid || '' }); return; }
      const a = s.attributes || {};
      rows.push({
        kind: kind || (eid.startsWith('weather.') ? 'weather' : 'sensor'), key: eid, label, entity: eid,
        name: a.friendly_name || eid, sub: a.attribution || eid, at: s.last_updated || null,
      });
    };
    const online = (id, label, at) => rows.push({ kind: 'online', key: `online|${id}`, label, at: at || null, ...ONLINE[id] });
    const calc = label => rows.push({ kind: 'calc', key: 'calc', label, name: t('src.calc'), sub: t('src.calc_d') });
    const none = label => rows.push({ kind: 'none', key: 'none', label });
    const from = (src, label) => {
      if (src === 'online') online('open_meteo', label, m.onlineAt);
      else if (src === 'weather') entity(m.weatherId, label);
      else none(label);
    };

    // Eigene Sensoren des Elements haben Vorrang vor den Werten der Card
    const own = {};
    let detector = null;
    (def.fields || []).forEach((f) => {
      if (f.type !== 'entity' || !f.inherit || !f.inherit.sensorKey || !el[f.key]) return;
      if (el[f.key].startsWith('binary_sensor.')) { detector = el[f.key]; return; } // Regenmelder: Messwerte kommen weiter von der Card
      own[typeof f.inherit.sensorKey === 'function' ? f.inherit.sensorKey(el) : f.inherit.sensorKey] = el[f.key];
    });
    const popSrc = () => ((m.hourly || []).some(f => f.pop !== null) ? m.hourlySrc : m.dailySrc);
    const field = (f, eid, main) => {
      const label = t(`metric.${f}`);
      const o = eid || own[f];
      if (o && hass.states[o] && !['unknown', 'unavailable', ''].includes(hass.states[o].state)) { entity(o, label); return; }
      const c = m.cur[f];
      if (!c) { if (main) none(label); return; }
      if (c.src === 'sensor') entity(c.e, label);
      else from(c.src === 'forecast' ? popSrc() : c.src, label);
    };
    const daily = () => from(m.dailySrc, t('el.forecast_daily'));
    const hourly = () => from(m.hourlySrc, t('el.forecast_hourly'));
    const label = el.title || t(`el.${el.type}`);

    switch (el.type) {
      case 'sensor': if (el.entity) entity(el.entity, label); return rows;
      case 'card': { const e = el.card && (el.card.entity || (Array.isArray(el.card.entities) && (el.card.entities[0] || {}).entity)); if (e) entity(e, label); return rows; }
      case 'warnings':
        if (m.warnSource === 'ha') (m.warnIds || []).forEach(e => entity(e, label));
        else if (m.warnSource === 'online') online('dwd_alerts', label, m.warnAt);
        else none(label);
        return rows;
      case 'pollen':
        if (m.pollen && m.pollen.src === 'ha') m.pollen.types.forEach(p => entity(p.e, p.type ? t(`pollen_type.${p.type}`) : (p.name || label)));
        else if (m.pollen) online('cams', label, m.pollenAt);
        else none(label);
        return rows;
      case 'radar': {
        const de = m.loc && FWC_EL.inGermany(m.loc.lat, m.loc.lon);
        online((el.provider || 'auto') === 'auto' ? (de ? 'dwd' : 'rainviewer') : el.provider, t('src.radar'));
        online(el.map_source || 'esri', t('src.map'));
        return rows;
      }
      case 'image': {
        if (el.preset === 'windy' || el.preset === 'wetteronline') online(el.preset, label);
        else if (el.preset === 'dwd_warnings') online('dwd', label);
        else if (el.preset === 'radarfilm_de') online('wetterdienst', label);
        else if (/^https?:\/\//i.test(el.url || '')) {
          try { const u = new URL(el.url); rows.push({ kind: 'online', key: `online|${u.host}`, label, name: u.host, url: u.origin }); } catch { /* ungültige Adresse */ }
        }
        return rows;
      }
      case 'precipitation': {
        if (el.view !== 'stats') break;
        const ids = FWC_MODEL.rainSensors(hass, m.sensors, el);
        ['day', 'week', 'month', 'year'].forEach((p) => { if (ids[p]) entity(ids[p], t(`rain_period.${p}`)); });
        if (rows.length) rows.push({ kind: 'calc', key: 'ha-statistics', label: t('src.ha_stats_l'), name: t('src.ha_stats'), sub: t('src.ha_stats_d') });
        else none(label);
        return rows;
      }
      case 'report': if (el.entity) { entity(el.entity, label); return rows; } break;
      case 'value':
        FWC_EL.TYPES.value.items(el).forEach((x, i) => field(x.metric, x.entity, !i));
        return rows;
      case 'minmax': {
        const lo = el.min_entity || m.today.minE, hi = el.max_entity || m.today.maxE;
        if (lo) entity(lo, t('w.lowest'));
        if (hi) entity(hi, t('w.highest'));
        if (!lo || !hi || el.view === 'curve') daily();
        field('temperature');
        return rows;
      }
      default:
    }

    if (['sun', 'sun_times'].includes(el.type)) {
      if (m.sun && m.sun.e) entity(m.sun.e, t('src.sun_pos'), 'sun'); else if (m.sun) calc(t('src.sun_pos')); else none(t('src.sun_pos'));
    }
    if (el.type === 'moon') { if (m.moon && m.moon.e) entity(m.moon.e, t('el.moon')); if (m.loc || !rows.length) calc(t('src.moon_pos')); }
    let main = MAIN[el.type] || (el.type === 'temperature' ? el.metric || 'temperature' : null);
    if (el.type === 'precipitation' && (el.mode === 'current' || own.precipitation || (m.cur.precipitation && m.cur.precipitation.src === 'sensor'))) main = 'precipitation';
    if (main) field(main, null, true);
    if (need.condition) from(m.condSrc, t('src.condition'));
    const det = (detector && FWC_U.detector(hass, detector) && detector) || (m.rainDet && (need.condition || el.type === 'precipitation') && m.rainDet.e);
    if (det) entity(det, t('src.rain_det'));
    fields.filter(f => f !== main).forEach(f => field(f));
    if (need.daily) daily();
    if (need.hourly) hourly();
    // Was die Vorhersage der Integration nicht liefert, ergänzt Open-Meteo
    const filled = m.filled || {};
    if (need.fhum && filled.hum) online('open_meteo', t('metric.humidity'), m.onlineAt);
    if (need.fpress && filled.press) online('open_meteo', t('metric.pressure'), m.onlineAt);
    if (need.solar && filled.rad) online('open_meteo', t('metric.solar_radiation'), m.onlineAt);
    if (el.type === 'earth') {
      online('satellite', t('src.clouds'));
      if (el.show_radar !== false) online('rainviewer', t('src.radar'));
      if (el.show_wind === true) online('open_meteo', t('metric.wind_speed'), m.onlineAt);
    }
    // Vorhersage-Elemente: die Vorhersage ist der wichtigste Wert
    if (['forecast_daily', 'forecast_hourly', 'chart', 'precipitation', 'report'].includes(el.type) && !main) {
      const l = [t('el.forecast_daily'), t('el.forecast_hourly')];
      rows.sort((a, b) => (l.includes(b.label) ? 1 : 0) - (l.includes(a.label) ? 1 : 0));
    }
    return rows;
  };

  // Gleiche Quellen zusammenfassen: [{ …, labels: [] }], eigene Sensoren zuerst
  const group = (rows) => {
    const map = new Map();
    rows.forEach((r) => {
      const g = map.get(r.key);
      if (!g) { map.set(r.key, { ...r, labels: [r.label] }); return; }
      if (!g.labels.includes(r.label)) g.labels.push(r.label);
      g.at = g.at || r.at;
    });
    return [...map.values()].sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind));
  };

  const kinds = rows => ORDER.filter(k => k !== 'none' && rows.some(r => r.kind === k));

  // Liste nach Art der Quelle: Entitäten öffnen ihre Details (onEntity) bzw. den Verlauf in einem neuen Tab, Online-Dienste ihre Webseite
  const view = (groups, { t, f, onEntity = null }) => {
    const now = new Date();
    const time = (d) => {
      const at = d && FWC_U.toDate(d);
      return at ? `${FWC_U.sameDay(at, now) ? '' : `${f.weekday(at)} `}${f.time(at)}` : '';
    };
    const row = (g) => {
      // Herkunftsangabe der Wetter-Integration bzw. Erklärung bei berechneten Werten; die Entitäts-ID steht im Tooltip
      const extra = g.kind === 'calc' || (g.sub && g.sub !== g.entity) ? g.sub : '';
      const body = html`<span class="fs-tx"><b>${g.kind === 'calc' ? g.labels.join(', ') : g.name || t('src.none')}</b>
        ${g.kind === 'calc' ? '' : html`<span>${g.labels.join(', ')}</span>`}${extra ? html`<span class="fs-ex">${extra}</span>` : ''}</span>
        <time>${time(g.at)}</time>`;
      if (g.entity && onEntity) return html`<button class="fs-row" title=${g.entity} @click=${() => onEntity(g.entity)}>${body}<ha-icon icon="mdi:chevron-right"></ha-icon></button>`;
      const href = g.url || (g.entity ? `/history?entity_id=${encodeURIComponent(g.entity)}` : '');
      if (href) return html`<a class="fs-row" href=${href} target="_blank" rel="noopener noreferrer" title=${g.url || g.entity}>${body}<ha-icon icon="mdi:open-in-new"></ha-icon></a>`;
      return html`<div class="fs-row">${body}</div>`;
    };
    return html`<div class="fs-list">${ORDER.map((k) => {
      const list = groups.filter(g => g.kind === k);
      return list.length ? html`<section><h4><ha-icon class="k-${k}" .icon=${ICONS[k]}></ha-icon>${t(`src.${list.length > 1 && ['sensor', 'online'].includes(k) ? `${k}s` : k}`)}</h4>${list.map(row)}</section>` : '';
    })}</div>`;
  };

  // Erklärung der Symbole für die Einstellungen
  const legend = t => html`<div class="fs-legend">${ORDER.filter(k => k !== 'none').map(k => html`<span><ha-icon class="k-${k}" .icon=${ICONS[k]}></ha-icon>${t(`src.${k}`)}</span>`)}</div>`;

  // Kleine Symbole für eine Kachel: eines je Art der Quelle
  const badge = (rows, t) => {
    let ks = kinds(rows);
    if (ks.length > 1) ks = ks.filter(k => k !== 'calc');
    if (!ks.length) return '';
    return html`${ks.slice(0, 3).map(k => html`<ha-icon class="k-${k}" .icon=${ICONS[k]} title=${t(`src.${k}`)}></ha-icon>`)}`;
  };

  // Kurzfassung für die Zeile unten in der Card
  const summary = (groups, t) => {
    const out = [];
    const s = groups.filter(g => g.kind === 'sensor');
    if (s.length) out.push(['sensor', s.length === 1 ? s[0].name : t('src.sensors_n', { n: s.length })]);
    groups.filter(g => g.kind === 'weather' || g.kind === 'online').forEach(g => out.push([g.kind, g.name]));
    if (groups.some(g => g.kind === 'calc' || g.kind === 'sun')) out.push(['calc', t('src.calc_short')]);
    return html`${out.map(([k, n]) => html`<span class="fs-chip"><ha-icon class="k-${k}" .icon=${ICONS[k]}></ha-icon>${n}</span>`)}`;
  };

  const styles = css`
    .k-sensor { --fs-c: var(--green-color, #43a047); }
    .k-weather { --fs-c: var(--blue-color, #2196f3); }
    .k-online { --fs-c: var(--deep-purple-color, #7e6bd6); }
    .k-sun { --fs-c: var(--amber-color, #f9a825); }
    .k-calc { --fs-c: var(--blue-grey-color, #78909c); }
    .k-none { --fs-c: var(--warning-color, #ffa600); }
    .fs-list { display: flex; flex-direction: column; gap: 14px; }
    .fs-list section { display: flex; flex-direction: column; }
    .fs-list h4 { display: flex; align-items: center; gap: 7px; margin: 0; padding-bottom: 5px; border-bottom: 1px solid var(--divider-color); font-size: 12px; font-weight: 500; line-height: 1.3; color: var(--secondary-text-color); }
    .fs-list h4 ha-icon { --mdc-icon-size: 16px; color: var(--fs-c); }
    .fs-row { display: flex; align-items: center; gap: 10px; width: 100%; box-sizing: border-box; margin: 0; padding: 8px 0; border: none; background: none; text-align: left; text-decoration: none; font: inherit; color: var(--primary-text-color); }
    .fs-row + .fs-row { border-top: 1px solid color-mix(in srgb, var(--divider-color) 55%, transparent); }
    a.fs-row, button.fs-row { cursor: pointer; }
    a.fs-row:hover b, button.fs-row:hover b { color: var(--primary-color); }
    a.fs-row:focus-visible, button.fs-row:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; border-radius: 4px; }
    .fs-tx { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; line-height: 1.35; }
    .fs-tx b { font-size: 14px; font-weight: 500; overflow-wrap: anywhere; }
    .fs-tx span { font-size: 12.5px; color: var(--secondary-text-color); overflow-wrap: anywhere; }
    .fs-tx .fs-ex { font-size: 11.5px; }
    .fs-row time { flex-shrink: 0; font-size: 12px; font-variant-numeric: tabular-nums; color: var(--secondary-text-color); }
    .fs-row > ha-icon { --mdc-icon-size: 16px; flex-shrink: 0; color: var(--secondary-text-color); }
    .fs-legend { display: flex; flex-wrap: wrap; gap: 6px 16px; font-size: 12.5px; line-height: 1.3; }
    .fs-legend span { display: inline-flex; align-items: center; gap: 6px; }
    .fs-legend ha-icon { --mdc-icon-size: 16px; color: var(--fs-c); }
  `;

  // Einstellung „Quellen unten in der Karte“ (show_attribution: false | true | all)
  const lineOptions = t => [['off', t('src.line_off')], ['online', t('src.line_online')], ['all', t('src.line_all')]];
  const lineValue = c => (c.show_attribution === false ? 'off' : c.show_attribution === 'all' ? 'all' : 'online');
  const lineConfig = v => (v === 'off' ? false : v === 'all' ? 'all' : undefined);

  return { lineOptions, lineValue, lineConfig, list, group, kinds, view, legend, badge, summary, styles, ICONS };
})();
