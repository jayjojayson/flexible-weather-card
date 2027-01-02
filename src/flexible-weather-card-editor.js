/*
 * Flexible Weather Card - EDITOR FILE
 * Dateiname: flexible-weather-card-editor.js
 * Version: 2.2
 * Karten-Editor (HA-Formular) für Datenquellen und Grundeinstellungen.
 * Das Layout selbst wird im Layout-Designer (Popup) per Drag & Drop gestaltet.
 */

// Texte: src/translations/<sprache>.json, Abschnitt "editor"
const FWC_E_I18N = fwcSection('editor');

const FWC_SENSOR_CLASSES = {
  // Min/Max oft als Systemvariable/Template ohne device_class
  temperature: 'temperature', apparent_temperature: 'temperature', dew_point: 'temperature', temperature_min: null, temperature_max: null,
  humidity: 'humidity', pressure: ['pressure', 'atmospheric_pressure'], wind_speed: 'wind_speed', wind_gust: 'wind_speed', wind_bearing: null,
  precipitation: ['precipitation', 'precipitation_intensity'], rain_day: 'precipitation', rain_week: 'precipitation', rain_month: 'precipitation', rain_year: 'precipitation',
  precipitation_probability: null, rain_detector: 'moisture', solar_radiation: 'irradiance', uv_index: null, visibility: 'distance', cloud_coverage: null,
};
// Sensoren nach Thema: zuerst nur der Hauptsensor, die übrigen folgen, sobald er eingetragen ist
const FWC_SENSOR_TOPICS = [
  ['temperature', 'apparent_temperature', 'dew_point', 'temperature_min', 'temperature_max'],
  ['humidity'], ['pressure'],
  ['wind_speed', 'wind_gust', 'wind_bearing'],
  ['precipitation', 'rain_day', 'rain_week', 'rain_month', 'rain_year', 'precipitation_probability'],
  ['rain_detector'],
  ['solar_radiation', 'uv_index'],
  ['visibility', 'cloud_coverage'],
];
const FWC_WARN_EXTRA = ['warning_region_entity', 'warning_areas_entity', 'warning_url_entity'];

class FlexibleWeatherCardEditor extends LitElement {
  static get properties() {
    return {
      hass: { attribute: false },
      lovelace: { attribute: false },
      _config: { state: true },
      _designerOpen: { state: true },
      _allFields: { state: true },
    };
  }

  setConfig(config) {
    this._config = fwcMigrate(JSON.parse(JSON.stringify(config || {})));
  }

  get _lang() { return fwcLang(this.hass, this._config); }

  _e(key, vars) {
    const d = FWC_E_I18N[this._lang] || FWC_E_I18N.en;
    let v = d[key] || FWC_E_I18N.en[key] || key;
    if (vars) Object.keys(vars).forEach(k => { v = v.replace(`{${k}}`, vars[k]); });
    return v;
  }

  _fire(config) {
    this._config = config;
    fireEvent(this, 'config-changed', { config });
  }

  // Leere Werte entfernen, damit die YAML schlank bleibt
  _clean(c) {
    const out = { ...c };
    Object.keys(out).forEach((k) => { if (out[k] === '' || out[k] === null || out[k] === undefined) delete out[k]; });
    if (out.sensors) {
      const s = {};
      Object.keys(out.sensors).forEach((k) => { if (out.sensors[k]) s[k] = out.sensors[k]; });
      if (Object.keys(s).length) out.sensors = s; else delete out.sensors;
    }
    if (out.location) {
      const l = {};
      ['latitude', 'longitude'].forEach((k) => { if (out.location[k] !== undefined && out.location[k] !== '' && out.location[k] !== null) l[k] = Number(out.location[k]); });
      if (Object.keys(l).length) out.location = l; else delete out.location;
    }
    if (Array.isArray(out.warning_entities) && !out.warning_entities.length) delete out.warning_entities;
    if (out.language === 'auto') delete out.language;
    ['online_fallback', 'warnings_online', 'show_attribution', 'animations'].forEach((k) => { if (out[k] === true) delete out[k]; });
    if (out.show_sources !== true) delete out.show_sources;
    return out;
  }

  _schema() {
    const c = this._config || {}, cs = c.sensors || {};
    const field = (k) => {
      const dc = FWC_SENSOR_CLASSES[k];
      // passende Sensoren auch ohne device_class (über Einheit/Name), z. B. Homematic-Regenzähler oder CCU-Systemvariablen
      const domain = k === 'rain_detector' ? ['binary_sensor'] : ['sensor', 'input_number'];
      const inc = FWC_U.sensorChoices(this.hass, dc, domain, cs[k]);
      return { name: k, selector: { entity: { filter: { domain }, ...(inc ? { include_entities: inc } : {}) } } };
    };
    const sensors = FWC_SENSOR_TOPICS.flatMap(([main, ...more]) => [field(main), ...this._followers(main, more).map(field)]);
    sensors.push({ name: 'all_fields', selector: { boolean: {} } });
    const warn = c.warning_entities && c.warning_entities.length;
    const warnMore = warn || FWC_WARN_EXTRA.some(k => c[k]);
    return [
      { name: 'weather_entity', selector: { entity: { filter: { domain: 'weather' } } } },
      { name: 'online_fallback', selector: { boolean: {} } },
      { type: 'expandable', name: 'sensors', title: this._e('sensors'), icon: 'mdi:home-thermometer-outline', schema: sensors },
      {
        type: 'expandable', name: 'warn_group', flatten: true, title: this._e('warnings'), icon: 'mdi:alert-outline',
        schema: [
          { name: 'warning_entities', selector: { entity: { multiple: true, filter: { domain: ['sensor', 'binary_sensor'] } } } },
          ...(warnMore ? FWC_WARN_EXTRA.map(name => ({ name, selector: { entity: { filter: { domain: ['sensor', 'input_text'] } } } })) : []),
          ...(warn ? [] : [{ name: 'warnings_online', selector: { boolean: {} } }]),
        ],
      },
      {
        type: 'expandable', name: 'astro_group', flatten: true, title: this._e('astro'), icon: 'mdi:weather-sunset',
        schema: [
          { name: 'sun_entity', selector: { entity: { filter: { domain: 'sun' } } } },
          { name: 'moon_entity', selector: { entity: { filter: { domain: 'sensor' } } } },
        ],
      },
      {
        type: 'expandable', name: 'location', title: this._e('location'), icon: 'mdi:map-marker-outline',
        schema: [{ type: 'grid', name: '', schema: [
          { name: 'latitude', selector: { number: { min: -90, max: 90, step: 0.0001, mode: 'box' } } },
          { name: 'longitude', selector: { number: { min: -180, max: 180, step: 0.0001, mode: 'box' } } },
        ] }],
      },
      {
        type: 'expandable', name: 'display_group', flatten: true, title: this._e('display'), icon: 'mdi:cog-outline',
        schema: [
          { name: 'language', selector: { select: { mode: 'dropdown', options: [{ value: 'auto', label: this._e('lang_auto') }, ...FWC_LANG_OPTIONS] } } },
          { name: 'element_radius', selector: { number: { min: 0, max: 40, step: 1, mode: 'box', unit_of_measurement: 'px' } } },
          { name: 'font_scale', selector: { number: { min: 0.8, max: 1.3, step: 0.05, mode: 'slider' } } },
          { type: 'grid', name: '', schema: [
            { name: 'temp_min', selector: { number: { min: -100, max: 1000, step: 1, mode: 'box', unit_of_measurement: this._tempUnit() } } },
            { name: 'temp_max', selector: { number: { min: -100, max: 1000, step: 1, mode: 'box', unit_of_measurement: this._tempUnit() } } },
          ] },
          { name: 'animations', selector: { boolean: {} } },
        ],
      },
    ];
  }

  _tempUnit() { return ((this.hass && this.hass.config && this.hass.config.unit_system) || {}).temperature || '°C'; }

  // Folgefelder eines Themas: sichtbar, sobald der Hauptsensor eingetragen ist. Schon belegte Felder bleiben immer sichtbar
  _followers(main, more) {
    const s = (this._config && this._config.sensors) || {};
    return more.filter((k) => {
      if (this._allFields || s[k]) return true;
      if (!s[main]) return false;
      // „Regen heute“ nur anbieten, wenn der Hauptsensor die momentane Stärke (mm/h) misst und keine Menge
      if (k !== 'rain_day') return true;
      const x = this.hass.states[s.precipitation];
      return !!x && FWC_U.rainRate(1, x.attributes.unit_of_measurement, x.attributes.device_class) !== null;
    });
  }

  // Kurzer Hinweis unter dem Feld: welche Felder noch folgen und wann die Zusatzsensoren der Warnungen nötig sind
  _helper = (s) => {
    const topic = FWC_SENSOR_TOPICS.find(t => t[0] === s.name);
    if (topic && topic.length > 1 && !((this._config || {}).sensors || {})[s.name]) {
      const shown = this._followers(topic[0], topic.slice(1));
      const rest = topic.slice(1).filter(k => !shown.includes(k) && k !== 'rain_day');
      if (rest.length) return this._e('follows', { f: rest.map(k => this._e(`sh_${k}`)).join(', ') });
    }
    if (s.name === 'warning_entities' && !((this._config || {}).warning_entities || []).length) return this._e('warn_follows');
    if (s.name === FWC_WARN_EXTRA[0]) return this._e('warn_extra_d');
    if (s.name === 'temp_min') return this._e('temp_scale_d');
    return undefined;
  };

  _label = (s) => {
    if (FWC_SENSOR_CLASSES[s.name] !== undefined) return this._e(`s_${s.name}`);
    return this._e(s.name);
  };

  _formData() {
    const c = this._config;
    return {
      ...c,
      online_fallback: c.online_fallback !== false,
      warnings_online: c.warnings_online !== false,
      animations: c.animations !== false,
      language: c.language || 'auto',
      sensors: { ...(c.sensors || {}), all_fields: !!this._allFields },
      location: c.location || {},
    };
  }

  _valueChanged(ev) {
    ev.stopPropagation();
    const v = { ...(ev.detail.value || {}) };
    if (v.sensors) {
      // „Alle Sensorfelder“ gilt nur für die Ansicht im Editor und wird nicht gespeichert
      const { all_fields: all, ...own } = v.sensors;
      v.sensors = own;
      if (!!all !== !!this._allFields) { this._allFields = !!all; return; }
    }
    const next = this._clean({ ...this._config, ...v });
    // abgeschaltete Standard-Optionen explizit speichern
    ['online_fallback', 'warnings_online', 'animations'].forEach((k) => { if (v[k] === false) next[k] = false; });
    this._fire(next);
  }

  // Datenquellen in der Karte: Zeile unten (Aus / Nur online / Alle) und Symbol je Kachel
  _renderSourceOptions() {
    const c = this._config;
    const t = fwcT(this._lang);
    const cur = FWC_SOURCES.lineValue(c);
    const set = patch => this._fire(this._clean({ ...c, ...patch }));
    return html`<div class="src-opts">
      <div class="so-row"><span>${t('src.line')}</span>
        <div class="seg">${FWC_SOURCES.lineOptions(t).map(([v, l]) => html`<button class="${v === cur ? 'on' : ''}" aria-pressed=${v === cur ? 'true' : 'false'} @click=${() => set({ show_attribution: FWC_SOURCES.lineConfig(v) })}>${l}</button>`)}</div></div>
      <label class="so-row"><span>${t('src.badge')}</span><input type="checkbox" .checked=${c.show_sources === true} @change=${e => set({ show_sources: e.target.checked || undefined })}><i class="knob"></i></label>
      <div class="so-hint">${t('src.badge_d')}</div>
      ${FWC_SOURCES.legend(t)}
      <div class="so-hint so-tip">${t('src.hint')}</div>
    </div>`;
  }

  _designerChanged(ev) {
    ev.stopPropagation();
    const cfg = ev.detail && ev.detail.config;
    if (!cfg) return;
    this._fire({ ...cfg, type: this._config.type || cfg.type });
  }

  _renderMiniMap() {
    const els = this._config.elements || [];
    const cols = Number(this._config.columns) || FWC_DEFAULTS.columns;
    const rows = Math.max(1, FWC_LAYOUT.rows(els));
    if (!els.length) return html`<div class="mini empty"><ha-icon icon="mdi:view-grid-plus-outline"></ha-icon></div>`;
    return html`<div class="mini" style="grid-template-columns:repeat(${cols},1fr);grid-template-rows:repeat(${rows},minmax(5px,1fr));aspect-ratio:${cols}/${Math.max(rows * 0.9, 1)}">
      ${els.map(e => html`<div class="mini-el" title=${fwcT(this._lang)(`el.${e.type}`)} style="grid-column:${e.x + 1}/span ${e.w};grid-row:${e.y + 1}/span ${e.h}">
        ${e.h >= 2 && e.w >= 2 ? html`<ha-icon .icon=${(FWC_EL.TYPES[e.type] || {}).icon}></ha-icon>` : ''}</div>`)}
    </div>`;
  }

  render() {
    if (!this.hass || !this._config) return html``;
    const c = this._config;
    const els = c.elements || [];
    let info = '';
    if (!c.weather_entity) info = c.online_fallback === false ? this._e('info_offline') : this._e('info_online');
    return html`
      <div class="editor">
        <div class="designer-box">
          <div class="db-text">
            <div class="db-title"><ha-icon icon="mdi:view-dashboard-edit-outline"></ha-icon>${this._e('layout')}</div>
            <div class="db-hint">${this._e('designer_hint')}</div>
            <div class="db-meta">${els.length ? `${this._e('elements', { n: els.length })} · ${this._e('columns', { n: Number(c.columns) || FWC_DEFAULTS.columns })}` : this._e('no_layout')}</div>
            <button class="db-btn" @click=${() => { this._designerOpen = true; }}><ha-icon icon="mdi:drag-variant"></ha-icon>${this._e('open_designer')}</button>
          </div>
          ${this._renderMiniMap()}
        </div>

        <div class="section-title"><ha-icon icon="mdi:database-outline"></ha-icon>${this._e('sources')}</div>
        <ha-form .hass=${this.hass} .data=${this._formData()} .schema=${this._schema()} .computeLabel=${this._label} .computeHelper=${this._helper} @value-changed=${this._valueChanged}></ha-form>
        ${this._renderSourceOptions()}
        ${info ? html`<div class="info"><ha-icon icon="mdi:information-outline"></ha-icon><span>${info}</span></div>` : ''}

        ${this._designerOpen ? html`<flexible-weather-card-designer .hass=${this.hass} .cardConfig=${this._config}
          @fwc-config-changed=${this._designerChanged} @designer-closed=${() => { this._designerOpen = false; }}></flexible-weather-card-designer>` : ''}

        <div class="version-footer">
          <a href="https://github.com/jayjojayson/flexible-weather-card" target="_blank" rel="noopener noreferrer">🌤️ Flexible Weather Card ${CARD_VERSION}</a>
        </div>
      </div>
    `;
  }

  static get styles() {
    return [FWC_SOURCES.styles, css`
      .editor { display: flex; flex-direction: column; gap: 12px; padding-bottom: 8px; }
      .designer-box {
        display: flex; gap: 16px; align-items: stretch; padding: 16px; border-radius: 16px;
        background: linear-gradient(135deg, color-mix(in srgb, var(--primary-color) 16%, transparent), color-mix(in srgb, var(--primary-color) 4%, transparent));
        border: 1px solid color-mix(in srgb, var(--primary-color) 35%, transparent);
      }
      .db-text { flex: 1; display: flex; flex-direction: column; gap: 6px; min-width: 0; }
      .db-title { display: flex; align-items: center; gap: 8px; font-weight: 600; font-size: 16px; }
      .db-title ha-icon { color: var(--primary-color); }
      .db-hint { font-size: 13px; color: var(--secondary-text-color); line-height: 1.4; }
      .db-meta { font-size: 12px; color: var(--secondary-text-color); }
      .db-btn {
        margin-top: 6px; align-self: flex-start; display: inline-flex; align-items: center; gap: 8px; border: none; cursor: pointer;
        background: var(--primary-color); color: var(--text-primary-color, #fff); font: inherit; font-weight: 600; font-size: 14px;
        padding: 10px 16px; border-radius: 12px; box-shadow: 0 2px 8px color-mix(in srgb, var(--primary-color) 40%, transparent); transition: transform .15s, box-shadow .15s;
      }
      .db-btn:hover { transform: translateY(-1px); box-shadow: 0 6px 16px color-mix(in srgb, var(--primary-color) 45%, transparent); }
      .mini { width: 120px; flex-shrink: 0; display: grid; gap: 3px; align-self: center; max-height: 170px; overflow: hidden; }
      .mini.empty { height: 90px; display: flex; align-items: center; justify-content: center; border: 2px dashed color-mix(in srgb, var(--primary-color) 40%, transparent); border-radius: 10px; color: var(--primary-color); }
      .mini.empty ha-icon { --mdc-icon-size: 34px; }
      .mini-el { background: color-mix(in srgb, var(--primary-color) 30%, var(--card-background-color, #fff)); border-radius: 3px; display: flex; align-items: center; justify-content: center; min-height: 5px; color: var(--primary-color); --mdc-icon-size: 12px; }
      .section-title { display: flex; align-items: center; gap: 8px; font-weight: 600; font-size: 15px; margin-top: 8px; }
      .section-title ha-icon { color: var(--primary-color); --mdc-icon-size: 20px; }
      .src-opts { display: flex; flex-direction: column; gap: 10px; padding: 12px 14px; border: 1px solid var(--divider-color); border-radius: 8px; font-size: 14px; }
      .so-row { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px 12px; }
      .so-row > span { flex: 1 1 160px; }
      .so-hint { font-size: 12px; line-height: 1.4; color: var(--secondary-text-color); }
      .so-tip { padding-top: 10px; border-top: 1px solid var(--divider-color); }
      .src-opts > .so-hint:not(.so-tip) { margin-top: -4px; }
      .seg { display: flex; border: 1px solid var(--divider-color); border-radius: 6px; overflow: hidden; }
      .seg button { padding: 8px 14px; border: none; background: none; color: inherit; font: inherit; font-size: 13px; cursor: pointer; }
      .seg button + button { border-left: 1px solid var(--divider-color); }
      .seg button.on { background: color-mix(in srgb, var(--primary-color) 20%, transparent); color: var(--primary-color); font-weight: 600; }
      label.so-row { position: relative; cursor: pointer; }
      label.so-row input { position: absolute; opacity: 0; width: 0; height: 0; }
      .knob { width: 38px; height: 22px; border-radius: 11px; background: var(--disabled-color, #9e9e9e); position: relative; transition: background .2s; flex-shrink: 0; }
      .knob::after { content: ''; position: absolute; left: 3px; top: 3px; width: 16px; height: 16px; border-radius: 50%; background: #fff; transition: transform .2s; }
      input:checked + .knob { background: var(--primary-color); }
      input:checked + .knob::after { transform: translateX(16px); }
      input:focus-visible + .knob { outline: 2px solid var(--primary-color); outline-offset: 2px; }
      .info { display: flex; gap: 8px; align-items: flex-start; font-size: 13px; color: var(--secondary-text-color); padding: 10px 12px; border-radius: 10px;
        background: color-mix(in srgb, var(--info-color, #039be5) 10%, transparent); }
      .info ha-icon { color: var(--info-color, #039be5); --mdc-icon-size: 18px; flex-shrink: 0; }
      .version-footer { text-align: center; margin-top: 8px; font-size: 12px; }
      .version-footer a { color: var(--secondary-text-color); text-decoration: none; }
      .version-footer a:hover { color: var(--primary-color); }
      @media (max-width: 450px) { .mini { display: none; } }
    `];
  }
}

if (!customElements.get('flexible-weather-card-editor')) customElements.define('flexible-weather-card-editor', FlexibleWeatherCardEditor);
