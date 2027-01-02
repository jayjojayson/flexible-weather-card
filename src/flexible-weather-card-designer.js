/*
 * Flexible Weather Card - LAYOUT DESIGNER
 * Dateiname: flexible-weather-card-designer.js
 * Modales Fenster (aus dem Karten-Editor geöffnet): Elemente aus der Palette per Drag & Drop
 * auf das Raster ziehen, verschieben, Größe ändern, Eigenschaften bearbeiten.
 * Aufbau angelehnt an den House Designer der Power Flux Card.
 * Jede Änderung geht als "fwc-config-changed" ({ config }) an den Editor.
 */

// Texte: src/translations/<sprache>.json, Abschnitte "designer" und "fields"
const FWC_D_I18N = fwcSection('designer');

// Beschriftungen der Element-Eigenschaften (f.*) und Auswahlwerte (o.*)
const FWC_F_I18N = fwcSection('fields');

(() => {
  const clone = (o) => JSON.parse(JSON.stringify(o || {}));
  const L = FWC_LAYOUT;
  // Card-Konfiguration ohne Raster- und Kachel-Einstellungen (die bringt die Vorlage mit)
  const withoutLook = (cfg) => {
    const c = { ...cfg };
    ['row_height', 'gap', 'padding', 'design_width', 'tile_style', 'card_style'].forEach((k) => { delete c[k]; });
    return c;
  };
  // Zeilen einer Vorlage
  const rowsOf = n => Math.max(...FWC_TEMPLATES[n].els.map(e => e[2] + e[4]));
  const WIDTHS = { s: 360, m: 480, l: 640, xl: 900, xxl: 1280, x3: 1600 };
  const WIDTH_ICONS = { s: 'mdi:cellphone', m: 'mdi:tablet', l: 'mdi:monitor', xl: 'mdi:monitor-screenshot', xxl: 'mdi:monitor-dashboard', x3: 'mdi:television' };
  const ZOOMS = [0.25, 0.33, 0.5, 0.6, 0.67, 0.75, 0.8, 0.9, 1, 1.1, 1.25, 1.5];
  const widthKey = (px) => {
    const n = Number(px);
    if (!n) return null;
    return Object.keys(WIDTHS).reduce((a, b) => (Math.abs(WIDTHS[b] - n) < Math.abs(WIDTHS[a] - n) ? b : a), 'm');
  };
  // Interaktionen wie bei HA-Karten
  const ACTIONS = ['tap_action', 'double_tap_action', 'hold_action'];

  class FlexibleWeatherCardDesigner extends LitElement {
    static get properties() {
      return {
        hass: { attribute: false },
        cardConfig: { attribute: false },
        _cfg: { state: true },
        _sel: { state: true },
        _preview: { state: true },
        _dragId: { state: true },
        _pghost: { state: true },
        _histLen: { state: true },
        _step: { state: true },
        _width: { state: true },
        _zoom: { state: true },
        _canvasW: { state: true },
        _search: { state: true },
        _tpl: { state: true },
        _tplSize: { state: true },
        _tplTag: { state: true },
        _yamlError: { state: true },
        _folds: { state: true },
      };
    }

    constructor() {
      super();
      this._history = [];
      this._histLen = 0;
      this._sel = null;
      this._preview = null;
      this._folds = [];
      this._width = 'm';
      this._zoom = 'fit';
      try { const z = localStorage.getItem('fwc-designer-zoom'); if (z) this._zoom = z === 'fit' ? 'fit' : Number(z) || 'fit'; } catch { /* kein Speicher */ }
      this._canvasW = 0;
      this._onWheel = this._onWheel.bind(this);
      this._search = '';
      this._tpl = '';
      this._tplSize = 'all';
      this._tplTag = 'all';
      this._tplLive = new Set(); // Vorlagen mit fertiger Vorschau
      this._tplCfg = new Map();
      this._onWinMove = this._onWinMove.bind(this);
      this._onWinUp = this._onWinUp.bind(this);
    }

    /* --- Sprache ---------------------------------------------------------------------------- */
    get _lang() { return fwcLang(this.hass, this.cardConfig); }
    _d(key, vars) {
      const dict = FWC_D_I18N[this._lang] || FWC_D_I18N.en;
      let v = dict[key] !== undefined ? dict[key] : (FWC_D_I18N.en[key] !== undefined ? FWC_D_I18N.en[key] : key);
      if (vars) Object.keys(vars).forEach(k => { v = v.replace(`{${k}}`, vars[k]); });
      return v;
    }
    _f(key) {
      const d = FWC_F_I18N[this._lang] || FWC_F_I18N.en;
      const k = key.replace(/^f\./, '');
      return d.f[k] || FWC_F_I18N.en.f[k] || k;
    }
    _o(field, value) {
      if (field === 'metric' || field === 'temp_metric') return this._t(`metric.${value}`);
      if (field === 'period') return this._t(`rain_tab.${value}`);
      const d = FWC_F_I18N[this._lang] || FWC_F_I18N.en;
      return d.o[value] || FWC_F_I18N.en.o[value] || String(value);
    }
    get _t() { return fwcT(this._lang); }

    /* --- Lebenszyklus ----------------------------------------------------------------------- */
    willUpdate() {
      if (this._cfg === undefined && this.cardConfig) {
        const c = fwcMigrate(clone(this.cardConfig));
        c.columns = Number(c.columns) || FWC_DEFAULTS.columns;
        c.elements = (c.elements || []).map(e => L.normalize({ ...e, id: e.id || `${e.type}_${FWC_U.uid().slice(0, 4)}` }, c.columns));
        this._cfg = c;
        // zuletzt verwendete Vorschaubreite der Card wieder verwenden
        if (c.design_width) this._width = widthKey(c.design_width) || this._width;
        else if (c.columns > 6) this._width = 'xl';
        this._step = c.elements.length ? 'edit' : 'templates';
      }
      // Interaktionen und Datenquellen: für jedes neu gewählte Element zuerst zugeklappt
      if (this._folds.length && !this._folds.every(x => x.startsWith(`${this._sel}|`))) this._folds = [];
      if (this.hass && this.hass.themes && this.hass.themes.darkMode === false) this.setAttribute('data-light', '');
      else this.removeAttribute('data-light');
    }

    firstUpdated() {
      const dlg = this.renderRoot.querySelector('dialog');
      if (dlg && typeof dlg.showModal === 'function') {
        try { dlg.showModal(); } catch { dlg.setAttribute('open', ''); }
      } else if (dlg) dlg.setAttribute('open', '');
      if (window.innerWidth < 560 && !(this._cfg && this._cfg.design_width)) this._width = 's';
    }

    updated() {
      if (this._step === 'templates') this._tplObserve();
      // Breite der Arbeitsfläche messen (für „Einpassen“) und Strg + Mausrad zum Zoomen
      const cv = this.renderRoot.querySelector('.canvas');
      if (cv && cv !== this._cvEl) {
        if (this._cvRo) this._cvRo.disconnect();
        if (this._cvEl) this._cvEl.removeEventListener('wheel', this._onWheel);
        this._cvEl = cv;
        cv.addEventListener('wheel', this._onWheel, { passive: false });
        if (typeof ResizeObserver !== 'undefined') {
          // Breite ohne Rücksicht auf den Scrollbalken messen (Rahmenbreite − Innenabstand − fester Platz für den Balken):
          // sonst schaltet „Einpassen“ den Balken ein und aus – die Vorschau wird abwechselnd kleiner und größer (Flackern)
          this._cvRo = new ResizeObserver((en) => {
            const b = en[0].borderBoxSize && en[0].borderBoxSize[0];
            const cs = getComputedStyle(cv);
            const w = Math.round((b ? b.inlineSize : cv.offsetWidth) - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0) - 16);
            if (w !== this._canvasW) this._canvasW = w;
          });
          this._cvRo.observe(cv);
        }
      }
    }

    disconnectedCallback() {
      super.disconnectedCallback();
      if (this._cvRo) { this._cvRo.disconnect(); this._cvRo = null; }
      if (this._tplIo) { this._tplIo.disconnect(); this._tplIo = null; }
      if (this._tplRo) { this._tplRo.disconnect(); this._tplRo = null; this._tplBox = null; }
      if (this._cvEl) { this._cvEl.removeEventListener('wheel', this._onWheel); this._cvEl = null; }
      window.removeEventListener('pointermove', this._onWinMove);
      window.removeEventListener('pointerup', this._onWinUp);
      window.removeEventListener('pointercancel', this._onWinUp);
    }

    /* --- Zustand ---------------------------------------------------------------------------- */
    get _cols() { return Math.max(1, Number(this._cfg.columns) || FWC_DEFAULTS.columns); }
    get _els() { return this._cfg.elements || []; }
    _el(id) { return this._els.find(e => e.id === id); }

    _snapshot() { return JSON.stringify(this._cfg); }

    _commit(cfg, history = true) {
      if (history) {
        this._history.push(this._snapshot());
        if (this._history.length > 80) this._history.shift();
        this._histLen = this._history.length;
      }
      this._cfg = cfg;
      this.dispatchEvent(new CustomEvent('fwc-config-changed', { detail: { config: clone(cfg) }, bubbles: true, composed: true }));
    }

    _setElements(elements, history = true) {
      this._commit({ ...this._cfg, elements }, history);
    }

    _patchCfg(patch, history = true) {
      const c = { ...this._cfg, ...patch };
      Object.keys(patch).forEach((k) => { if (patch[k] === undefined || patch[k] === '') delete c[k]; });
      this._commit(c, history);
    }

    _patchEl(id, patch, history = true) {
      const els = this._els.map((e) => {
        if (e.id !== id) return e;
        const n = { ...e, ...patch };
        Object.keys(patch).forEach((k) => { if (patch[k] === undefined || patch[k] === '' || (Array.isArray(patch[k]) && !patch[k].length)) delete n[k]; });
        return n;
      });
      const geo = ['x', 'y', 'w', 'h'].some(k => k in patch);
      this._setElements(geo ? L.resolve(els, id, this._cols) : els, history);
    }

    _undo() {
      if (!this._history.length) return;
      this._cfg = JSON.parse(this._history.pop());
      this._histLen = this._history.length;
      if (this._sel && !this._el(this._sel)) this._sel = null;
      this._commit(this._cfg, false);
    }

    _close() {
      const dlg = this.renderRoot.querySelector('dialog');
      if (dlg && dlg.open && typeof dlg.close === 'function') dlg.close();
      this.dispatchEvent(new CustomEvent('designer-closed', { bubbles: true, composed: true }));
    }

    /* --- Vorschaubreite & Zoom -------------------------------------------------------------- */
    _setWidth(w) {
      this._width = w;
      // Breite in der Card merken: wird beim nächsten Öffnen wieder verwendet und dient als Bezug für die Darstellung
      if (this._cfg && Number(this._cfg.design_width) !== WIDTHS[w]) this._patchCfg({ design_width: WIDTHS[w] }, false);
    }
    get _fitZoom() {
      const w = WIDTHS[this._width] || WIDTHS.m;
      const avail = (this._canvasW || 0) - 8;
      return avail > 100 ? Math.min(1, avail / w) : 1;
    }
    get _zoomVal() { return this._zoom === 'fit' ? this._fitZoom : FWC_U.clamp(Number(this._zoom) || 1, 0.25, 1.5); }
    _setZoom(z) {
      this._zoom = z;
      try { localStorage.setItem('fwc-designer-zoom', String(z)); } catch { /* kein Speicher */ }
    }
    _stepZoom(dir) {
      const cur = this._zoomVal;
      const next = dir > 0 ? ZOOMS.find(z => z > cur + 0.001) : [...ZOOMS].reverse().find(z => z < cur - 0.001);
      if (next) this._setZoom(next);
    }
    _onWheel(ev) {
      if (!(ev.ctrlKey || ev.metaKey) || this._step === 'templates') return;
      ev.preventDefault();
      const now = Date.now();
      if (this._wheelAt && now - this._wheelAt < 90) return;
      this._wheelAt = now;
      this._stepZoom(ev.deltaY < 0 ? 1 : -1);
    }

    /* --- Aktionen --------------------------------------------------------------------------- */
    _add(type, pos) {
      const el = FWC_EL.create(type, this._cols, (FWC_EL.TYPES[type] || {}).start);
      const spot = pos || L.freeSpot(this._els, el.w, el.h, this._cols);
      el.x = spot.x; el.y = spot.y;
      this._setElements(L.resolve([...this._els, el], el.id, this._cols));
      this._sel = el.id;
      this.updateComplete.then(() => this._scrollToSel());
    }

    _duplicate(id) {
      const src = this._el(id);
      if (!src) return;
      const el = { ...clone(src), id: `${src.type}_${FWC_U.uid().slice(0, 4)}`, y: src.y + src.h };
      this._setElements(L.resolve([...this._els, el], el.id, this._cols));
      this._sel = el.id;
      this.updateComplete.then(() => this._scrollToSel());
    }

    _delete(id) {
      this._setElements(this._els.filter(e => e.id !== id));
      if (this._sel === id) this._sel = null;
    }

    // Spaltenzahl ändern: Positionen und Breiten proportional umrechnen
    _setColumns(n) {
      n = Math.max(1, Math.min(24, Math.round(n)));
      const old = this._cols;
      if (n === old) return;
      const f = n / old;
      const scaled = this._els.map((e) => {
        const def = FWC_EL.TYPES[e.type] || { minW: 1 };
        const w = Math.max(Math.min(def.minW || 1, n), Math.min(n, Math.round(e.w * f)));
        return { ...e, x: Math.min(n - w, Math.round(e.x * f)), w };
      });
      const sorted = [...scaled].sort((a, b) => (a.y - b.y) || (a.x - b.x));
      let out = sorted;
      sorted.forEach((e) => { out = L.resolve(out, e.id, n); });
      this._commit({ ...this._cfg, columns: n, elements: L.compact(out, n) });
    }

    _applyTemplate(name) {
      if (name === 'empty') this._setElements([]);
      else {
        // Raster und Aussehen kommen aus der Vorlage, Werte einer vorherigen Vorlage werden zurückgesetzt
        const own = fwcTemplateCfg(name);
        this._commit({ ...withoutLook(this._cfg), ...own, elements: L.compact(fwcTemplate(name).map(e => L.normalize(e, own.columns)), own.columns) });
        this._width = own.design_width ? widthKey(own.design_width) || this._width : own.columns <= 3 ? 's' : window.innerWidth < 560 ? 's' : 'm';
      }
      this._sel = null;
      this._step = 'edit';
    }

    _scrollToSel() {
      const card = this._card();
      const cell = card && card.shadowRoot && card.shadowRoot.querySelector(`[data-fwc-cell="${this._sel}"]`);
      if (cell && cell.scrollIntoView) cell.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }

    /* --- Geometrie -------------------------------------------------------------------------- */
    _card() { return this.renderRoot.querySelector('flexible-weather-card'); }

    _geom() {
      const card = this._card();
      const grid = card && card.shadowRoot && card.shadowRoot.querySelector('.fwc-grid');
      if (!grid) return null;
      const r = grid.getBoundingClientRect();
      const cols = this._cols;
      // Zoom der Vorschau: sichtbare Größe / Layoutgröße
      const z = grid.offsetWidth ? r.width / grid.offsetWidth : 1;
      const gap = Math.max(0, Number(this._cfg.gap ?? FWC_DEFAULTS.gap)) * z;
      const rowH = Math.max(20, Number(this._cfg.row_height) || FWC_DEFAULTS.row_height) * z;
      const colW = (r.width - gap * (cols - 1)) / cols;
      return { r, cols, gap, rowH, colW };
    }

    _cellAt(ev, g) {
      const x = ev.clientX - g.r.left;
      const y = ev.clientY - g.r.top;
      return {
        cx: Math.floor((x + g.gap / 2) / (g.colW + g.gap)),
        cy: Math.floor((y + g.gap / 2) / (g.rowH + g.gap)),
        inside: x >= -12 && y >= -12 && x <= g.r.width + 12 && y <= g.r.height + 12,
      };
    }

    /* --- Ziehen auf der Arbeitsfläche ------------------------------------------------------- */
    _onCanvasDown(ev) {
      if (ev.button !== undefined && ev.button !== 0) return;
      const path = ev.composedPath();
      const handle = path.find(n => n && n.dataset && n.dataset.fwcHandle);
      const cover = path.find(n => n && n.dataset && n.dataset.fwcId);
      const g = this._geom();
      if (!g) return;
      if (!handle && !cover) {
        // Klick ins Leere: Auswahl aufheben
        this._sel = null;
        return;
      }
      ev.preventDefault();
      const id = handle ? handle.dataset.fwcHandle : cover.dataset.fwcId;
      const el = this._el(id);
      if (!el) return;
      this._sel = id;
      // Griffpunkt in Pixeln relativ zur linken oberen Ecke des Elements (bzw. zur rechten unteren beim Vergrößern)
      const sx = g.colW + g.gap, sy = g.rowH + g.gap;
      const px = ev.clientX - g.r.left, py = ev.clientY - g.r.top;
      this._drag = {
        kind: handle ? 'resize' : 'move', id, x0: ev.clientX, y0: ev.clientY, moved: false,
        grabX: handle ? px - (el.x + el.w) * sx : px - el.x * sx,
        grabY: handle ? py - (el.y + el.h) * sy : py - el.y * sy,
        cur: handle ? { x: el.x + el.w, y: el.y + el.h } : { x: el.x, y: el.y },
        base: clone(this._els), last: null,
      };
      this._listen();
      const canvas = this.renderRoot.querySelector('.canvas');
      if (canvas) canvas.focus({ preventScroll: true });
    }

    _listen() {
      window.addEventListener('pointermove', this._onWinMove);
      window.addEventListener('pointerup', this._onWinUp);
      window.addEventListener('pointercancel', this._onWinUp);
    }

    _autoScroll(ev) {
      const canvas = this.renderRoot.querySelector('.canvas');
      if (!canvas) return;
      const r = canvas.getBoundingClientRect();
      if (ev.clientY < r.top + 40) canvas.scrollTop -= 14;
      else if (ev.clientY > r.bottom - 40) canvas.scrollTop += 14;
    }

    _onWinMove(ev) {
      const d = this._drag;
      const p = this._pdrag;
      if (p) { this._movePalette(ev); return; }
      if (!d) return;
      if (!d.moved && Math.hypot(ev.clientX - d.x0, ev.clientY - d.y0) < 5) return;
      d.moved = true;
      this._dragId = d.id;
      this._autoScroll(ev);
      const g = this._geom();
      if (!g) return;
      const el = d.base.find(e => e.id === d.id);
      const def = FWC_EL.TYPES[el.type] || { minW: 1, minH: 1 };
      // Position in (Bruchteilen von) Rasterzellen; ein neues Feld gilt erst, wenn man deutlich über die Mitte hinaus
      // gezogen hat (Hysterese) – so springt das Element an Kanten nicht hin und her
      const sx = g.colW + g.gap, sy = g.rowH + g.gap;
      const rawX = (ev.clientX - g.r.left - d.grabX) / sx, rawY = (ev.clientY - g.r.top - d.grabY) / sy;
      const snap = (raw, prev) => (Math.abs(raw - prev) < 0.68 ? prev : Math.round(raw));
      d.cur = { x: snap(rawX, d.cur.x), y: snap(rawY, d.cur.y) };
      let next;
      let swap = null;
      if (d.kind === 'move') {
        next = { x: FWC_U.clamp(d.cur.x, 0, g.cols - el.w), y: Math.max(0, d.cur.y), w: el.w, h: el.h };
        // Gleich großes Element getroffen -> Plätze tauschen statt nach unten schieben
        const hit = d.base.filter(e => e.id !== d.id && L.overlap(e, next));
        if (hit.length === 1 && hit[0].w === el.w && hit[0].h === el.h && (hit[0].x !== el.x || hit[0].y !== el.y)) {
          const o = hit[0];
          const covered = Math.max(0, Math.min(o.x + o.w, next.x + next.w) - Math.max(o.x, next.x)) * Math.max(0, Math.min(o.y + o.h, next.y + next.h) - Math.max(o.y, next.y));
          if (covered >= (o.w * o.h) / 2) { next = { ...next, x: o.x, y: o.y }; swap = { id: o.id, x: el.x, y: el.y }; }
        }
      } else {
        next = {
          x: el.x, y: el.y,
          w: FWC_U.clamp(d.cur.x - el.x, Math.min(def.minW || 1, g.cols - el.x), g.cols - el.x),
          h: Math.max(def.minH || 1, d.cur.y - el.y),
        };
      }
      const key = `${next.x}|${next.y}|${next.w}|${next.h}|${swap ? swap.id : ''}`;
      if (key === d.last) return;
      d.last = key;
      const moved = d.base.map((e) => {
        if (e.id === d.id) return { ...e, ...next };
        if (swap && e.id === swap.id) return { ...e, x: swap.x, y: swap.y };
        return e;
      });
      this._preview = L.resolve(moved, d.id, g.cols);
    }

    _onWinUp() {
      window.removeEventListener('pointermove', this._onWinMove);
      window.removeEventListener('pointerup', this._onWinUp);
      window.removeEventListener('pointercancel', this._onWinUp);
      if (this._pdrag) { this._dropPalette(); return; }
      const d = this._drag;
      this._drag = null;
      this._dragId = null;
      if (d && d.moved && this._preview) this._setElements(this._preview);
      this._preview = null;
    }

    /* --- Ziehen aus der Palette ------------------------------------------------------------- */
    _onPaletteDown(ev, type) {
      if (ev.button !== undefined && ev.button !== 0) return;
      ev.preventDefault();
      this._pdrag = { type, x0: ev.clientX, y0: ev.clientY, moved: false, base: clone(this._els), el: FWC_EL.create(type, this._cols, (FWC_EL.TYPES[type] || {}).start), last: null };
      this._listen();
    }

    _movePalette(ev) {
      const p = this._pdrag;
      if (!p.moved && Math.hypot(ev.clientX - p.x0, ev.clientY - p.y0) < 6) return;
      p.moved = true;
      const g = this._geom();
      const c = g ? this._cellAt(ev, g) : null;
      const over = !!c && c.inside;
      this._pghost = { type: p.type, x: ev.clientX, y: ev.clientY, over };
      if (over) {
        this._autoScroll(ev);
        const w = Math.min(p.el.w, g.cols);
        const x = FWC_U.clamp(c.cx - Math.floor(w / 2), 0, g.cols - w);
        const y = Math.max(0, c.cy);
        const key = `${x}|${y}`;
        if (key !== p.last) {
          p.last = key;
          this._preview = L.resolve([...p.base, { ...p.el, x, y, w }], p.el.id, g.cols);
          this._dragId = p.el.id;
        }
      } else if (p.last) {
        p.last = null;
        this._preview = null;
        this._dragId = null;
      }
    }

    _dropPalette() {
      const p = this._pdrag;
      this._pdrag = null;
      this._pghost = null;
      this._dragId = null;
      if (!p.moved) { this._preview = null; this._add(p.type); return; }
      if (this._preview) {
        this._setElements(this._preview);
        this._sel = p.el.id;
      }
      this._preview = null;
    }

    /* --- Tastatur --------------------------------------------------------------------------- */
    _onKey(ev) {
      const t = ev.composedPath()[0] || {};
      // Auch Listen und Knöpfe innerhalb der HA-Felder (eigenes Shadow DOM) zählen als Eingabe – sonst würde Entf das Element löschen
      const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName) || t.isContentEditable
        || ev.composedPath().some(n => ['HA-SELECTOR', 'HA-YAML-EDITOR', 'HA-CODE-EDITOR'].includes(n.tagName));
      if (typing) { ev.stopPropagation(); return; }
      const mod = ev.ctrlKey || ev.metaKey;
      const el = this._sel && this._el(this._sel);
      const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      if (mod && (ev.key === '+' || ev.key === '=' || ev.key === '-' || ev.key === '0')) {
        ev.preventDefault();
        if (ev.key === '0') this._setZoom('fit'); else this._stepZoom(ev.key === '-' ? -1 : 1);
      } else if (mod && (ev.key === 'z' || ev.key === 'Z')) { ev.preventDefault(); this._undo(); } else if (el && arrows[ev.key]) {
        ev.preventDefault();
        const [dx, dy] = arrows[ev.key];
        const def = FWC_EL.TYPES[el.type] || {};
        if (ev.shiftKey) this._patchEl(el.id, { w: FWC_U.clamp(el.w + dx, def.minW || 1, this._cols - el.x), h: Math.max(def.minH || 1, el.h + dy) });
        else this._patchEl(el.id, { x: FWC_U.clamp(el.x + dx, 0, this._cols - el.w), y: Math.max(0, el.y + dy) });
      } else if (el && (ev.key === 'Delete' || ev.key === 'Backspace')) { ev.preventDefault(); this._delete(el.id); } else if (el && mod && (ev.key === 'd' || ev.key === 'D')) { ev.preventDefault(); this._duplicate(el.id); }
      ev.stopPropagation();
    }

    _onCancel(ev) {
      ev.preventDefault();
      if (this._step === 'templates' && this._els.length) { this._step = 'edit'; return; }
      if (this._sel) { this._sel = null; return; }
      this._close();
    }

    /* --- Rendern: Felder ------------------------------------------------------------------- */
    _toggle(label, checked, onChange) {
      return html`<label class="toggle"><span>${label}</span><input type="checkbox" .checked=${!!checked} @change=${e => onChange(e.target.checked)}><span class="knob"></span></label>`;
    }

    _number(label, value, min, max, step, onChange, unit = '') {
      const set = (v) => { const n = Number(v); if (isFinite(n)) onChange(FWC_U.clamp(n, min, max)); };
      return html`<div class="field"><span>${label}</span>
        <div class="num">
          <button class="nb" @click=${() => set((Number(value) || 0) - step)} ?disabled=${Number(value) <= min}><ha-icon icon="mdi:minus"></ha-icon></button>
          <input type="number" .value=${String(value ?? '')} min=${min} max=${max} step=${step} @change=${e => set(e.target.value)}>
          ${unit ? html`<em>${unit}</em>` : ''}
          <button class="nb" @click=${() => set((Number(value) || 0) + step)} ?disabled=${Number(value) >= max}><ha-icon icon="mdi:plus"></ha-icon></button>
        </div></div>`;
    }

    _scaleField(label, lo, hi, auto, f, set, reset) {
      const box = (k, v, t) => html`<label><small>${t}</small><input type="number" step="1" min=${f.min} max=${f.max} .value=${v === undefined || v === null ? '' : String(v)} placeholder="–"
        @change=${(e) => { const x = e.target.value.trim(); set(k, x === '' || !Number.isFinite(Number(x)) ? undefined : Number(x)); }}></label>`;
      return html`<div class="field"><span>${label}</span><div class="scale-row">${box(0, lo, this._d('from'))}${box(1, hi, this._d('to'))}
        <button class="btn small ${auto ? 'on' : ''}" @click=${reset}>${this._d('auto')}</button></div></div>`;
    }

    _seg(options, value, onChange, small = false) {
      return html`<div class="seg ${small ? 'small' : ''}">${options.map(([v, label]) => html`<button class="${v === value ? 'on' : ''}" @click=${() => onChange(v)}>${label}</button>`)}</div>`;
    }

    _entityField(label, value, onChange, filter = {}, multiple = false, inherited = null) {
      const sel = customElements.get('ha-selector');
      const f = {};
      if (filter.domain) f.domain = filter.domain;
      // device_class nicht als harten Filter: passende Sensoren auch ohne device_class (Einheit/Name) anbieten
      const inc = filter.device_class ? FWC_U.sensorChoices(this.hass, filter.device_class, filter.domain || ['sensor', 'input_number'], value) : null;
      const selector = { entity: { ...(Object.keys(f).length ? { filter: f } : {}), ...(inc ? { include_entities: inc } : {}), ...(multiple ? { multiple: true } : {}) } };
      const empty = !value || (Array.isArray(value) && !value.length);
      const shown = empty && inherited && (!Array.isArray(inherited) || inherited.length) ? inherited : value;
      const inh = empty && shown && shown !== value;
      return html`<div class="field ${inh ? 'inherited' : ''}"><span>${label}</span>
        ${sel ? html`<ha-selector .hass=${this.hass} .selector=${selector} .value=${shown || (multiple ? [] : '')} @value-changed=${(e) => { e.stopPropagation(); onChange(e.detail.value); }}></ha-selector>`
        : html`<input type="text" .value=${multiple ? (value || []).join(', ') : (value || '')} placeholder="sensor.…" @change=${(e) => {
          const v = e.target.value.trim();
          onChange(multiple ? v.split(',').map(s => s.trim()).filter(Boolean) : v);
        }}>`}
        ${inh ? html`<em class="hint"><ha-icon icon="mdi:link-variant"></ha-icon>${this._d(filter.inheritAuto ? 'inherited_auto' : 'inherited')}</em>` : ''}
      </div>`;
    }

    _renderField(el, f) {
      const label = this._f(f.label);
      const val = el[f.key];
      const set = (v) => this._patchEl(el.id, { [f.key]: v, ...(f.apply ? f.apply(v, el) : {}) });
      switch (f.type) {
        case 'entity': return this._entityField(label, val, v => set(v || undefined), f, false, f.inherit ? f.inherit(el, this._cfg, this.hass) : null);
        case 'entities': return this._entityField(label, val, v => set(Array.isArray(v) && v.length ? v : undefined), f, true, f.inherit ? f.inherit(el, this._cfg, this.hass) : null);
        case 'bool': return this._toggle(label, val === undefined ? (typeof f.def === 'function' ? f.def(el) : f.def !== false) : val, v => set(v));
        case 'range': {
          // Skala von … bis …: leer = Einstellung der Card bzw. automatisch
          const [a, b] = f.keys, auto = el[a] === undefined && el[b] === undefined, c = this._cfg || {};
          return this._scaleField(label, el[a] ?? c[f.card[0]], el[b] ?? c[f.card[1]], auto, f, (k, v) => this._patchEl(el.id, { [f.keys[k]]: v }), () => this._patchEl(el.id, { [a]: undefined, [b]: undefined }));
        }
        case 'number': return this._number(label, val ?? f.def ?? '', f.min, f.max, f.step || 1, v => set(v), f.unit);
        case 'select': {
          const opts = f.options.map(o => [o, this._o(f.key === 'metric' && el.type === 'temperature' ? 'temp_metric' : f.key, o)]);
          const cur = val ?? f.def;
          if (f.more) {
            // Auswahl mit „+“ rechts: weiteren Wert in dieselbe Kachel aufnehmen
            const add = () => {
              const list = Array.isArray(el[f.more]) ? el[f.more] : [];
              const used = new Set([cur, ...list.map(x => x.metric)]);
              this._patchEl(el.id, { [f.more]: [...list, { metric: f.options.find(o => !used.has(o)) || f.options[0] }] });
            };
            return html`<div class="field"><span>${label}</span><div class="sel-more">
              <select @change=${e => set(e.target.value)}>${opts.map(([v, l]) => html`<option value=${v} ?selected=${v === cur}>${l}</option>`)}</select>
              <button class="more-btn" title=${this._f('f.add_value')} aria-label=${this._f('f.add_value')} @click=${add}><ha-icon icon="mdi:plus"></ha-icon></button>
            </div></div>`;
          }
          // Ansichten und kurze Auswahlen als Knopfleiste: bis 3 Möglichkeiten immer (lange Texte brechen um), bei 4 nur mit kurzen Texten
          if (opts.length <= 3 || (opts.length <= 4 && opts.every(o => String(o[1]).length < 14))) return html`<div class="field"><span>${label}</span>${this._seg(opts, cur, v => set(v), true)}</div>`;
          return html`<div class="field"><span>${label}</span><select @change=${e => set(e.target.value)}>${opts.map(([v, l]) => html`<option value=${v} ?selected=${v === cur}>${l}</option>`)}</select></div>`;
        }
        case 'values': {
          // weitere Messwerte: je Zeile Auswahl, Entfernen-Knopf und optional ein eigener Sensor
          const list = Array.isArray(val) ? val : [];
          if (!list.length) return '';
          const put = (i, patch) => {
            const next = list.map((x, j) => (j === i ? { ...x, ...patch } : x)).map(x => Object.fromEntries(Object.entries(x).filter(([, v]) => v !== undefined && v !== '')));
            set(next);
          };
          const del = (i) => { const next = list.filter((_, j) => j !== i); set(next.length ? next : undefined); };
          return html`<div class="more-list">${list.map((it, i) => html`<div class="more-item">
            <div class="field"><span>${this._f('f.value_n').replace('{n}', i + 2)}</span><div class="sel-more">
              <select @change=${e => put(i, { metric: e.target.value })}>${f.options.map(o => html`<option value=${o} ?selected=${o === it.metric}>${this._o('metric', o)}</option>`)}</select>
              <button class="more-btn del" title=${this._f('f.remove_value')} aria-label=${this._f('f.remove_value')} @click=${() => del(i)}><ha-icon icon="mdi:close"></ha-icon></button>
            </div></div>
            ${this._entityField(this._f('f.value_entity'), it.entity, v => put(i, { entity: v || undefined }), { domain: f.domain }, false, ((this._cfg && this._cfg.sensors) || {})[it.metric] || null)}
          </div>`)}</div>`;
        }
        case 'hint': return html`<div class="field"><em class="hint"><ha-icon icon="mdi:information-outline"></ha-icon>${label}</em></div>`;
        case 'text': return html`<div class="field"><span>${label}</span><input type="text" .value=${val || ''} placeholder=${f.placeholder || ''} @change=${e => set(e.target.value.trim() || undefined)}></div>`;
        case 'yaml': {
          const ed = customElements.get('ha-yaml-editor');
          return html`<div class="field"><span>${label}</span>
            ${ed ? html`<ha-yaml-editor .hass=${this.hass} .defaultValue=${val || {}} @value-changed=${(e) => {
              e.stopPropagation();
              if (e.detail.isValid === false) { this._yamlError = true; return; }
              this._yamlError = false;
              const v = e.detail.value;
              if (v && typeof v === 'object' && v.type) set(v);
            }}></ha-yaml-editor>`
            : html`<textarea rows="8" .value=${val ? JSON.stringify(val, null, 2) : ''} @change=${(e) => {
              try { const v = JSON.parse(e.target.value); this._yamlError = false; set(v); } catch { this._yamlError = true; }
            }}></textarea>`}
            <em class="hint">${this._yamlError ? this._d('invalid_yaml') : this._d('yaml_hint')}</em></div>`;
        }
        default: return '';
      }
    }

    /* --- Rendern: Eigenschaften ------------------------------------------------------------- */
    _renderCardProps() {
      const c = this._cfg;
      const els = this._els;
      return html`
        <div class="sub-box">
          <div class="sub-title"><ha-icon icon="mdi:grid"></ha-icon>${this._d('grid')}</div>
          ${this._number(this._d('columns'), this._cols, 1, 24, 1, v => this._setColumns(v))}
          <div class="two">
            ${this._number(this._d('row_height'), c.row_height ?? FWC_DEFAULTS.row_height, 32, 120, 4, v => this._patchCfg({ row_height: v === FWC_DEFAULTS.row_height ? undefined : v }), 'px')}
            ${this._number(this._d('gap'), c.gap ?? FWC_DEFAULTS.gap, 0, 32, 2, v => this._patchCfg({ gap: v === FWC_DEFAULTS.gap ? undefined : v }), 'px')}
          </div>
          ${this._number(this._d('padding'), c.padding ?? FWC_DEFAULTS.padding, 0, 32, 2, v => this._patchCfg({ padding: v === FWC_DEFAULTS.padding ? undefined : v }), 'px')}
        </div>
        <div class="sub-box">
          <div class="sub-title"><ha-icon icon="mdi:palette-outline"></ha-icon>${this._d('appearance')}</div>
          <div class="field"><span>${this._d('tile_style')}</span>
            ${this._seg([['tile', this._d('style_tile')], ['outline', this._d('style_outline')], ['flat', this._d('style_flat')]], c.tile_style || 'tile', v => this._patchCfg({ tile_style: v === 'tile' ? undefined : v }), true)}</div>
          <div class="field"><span>${this._d('background')}</span>
            ${this._seg([['card', this._d('bg_card')], ['transparent', this._d('bg_transparent')]], c.card_style || 'card', v => this._patchCfg({ card_style: v === 'card' ? undefined : v }), true)}</div>
          <div class="field"><span>${this._d('radius_all')}</span>
            <div class="color-row">${this._number('', c.element_radius ?? '', 0, 40, 2, v => this._patchCfg({ element_radius: v }), 'px')}
            <button class="btn small ${c.element_radius === undefined ? 'on' : ''}" @click=${() => this._patchCfg({ element_radius: undefined })}>${this._d('auto')}</button></div></div>
          <div class="field"><span>${this._d('font_scale')} <em>${Math.round((c.font_scale || 1) * 100)} %</em></span>
            <input type="range" min="0.8" max="1.3" step="0.05" .value=${String(c.font_scale || 1)} @change=${e => this._patchCfg({ font_scale: Number(e.target.value) === 1 ? undefined : Number(e.target.value) })}></div>
          ${this._scaleField(this._f('f.temp_scale'), c.temp_min, c.temp_max, c.temp_min === undefined && c.temp_max === undefined, { min: -100, max: 1000 }, (k, v) => this._patchCfg({ [['temp_min', 'temp_max'][k]]: v }), () => this._patchCfg({ temp_min: undefined, temp_max: undefined }))}
          ${this._toggle(this._d('tile_glow'), c.tile_glow !== false, v => this._patchCfg({ tile_glow: v ? undefined : false }))}
          ${this._toggle(this._d('animations'), c.animations !== false, v => this._patchCfg({ animations: v ? undefined : false }))}
          ${this._toggle(this._d('keep_proportions'), c.keep_proportions !== false, v => this._patchCfg({ keep_proportions: v ? undefined : false }))}
          <div class="note">${this._d('keep_proportions_d', { w: WIDTHS[this._width] })}</div>
        </div>
        <div class="sub-box">
          <div class="sub-title"><ha-icon icon="mdi:database-outline"></ha-icon>${this._t('src.title')}</div>
          <div class="field"><span>${this._t('src.line')}</span>
            ${this._seg(FWC_SOURCES.lineOptions(this._t), FWC_SOURCES.lineValue(c), v => this._patchCfg({ show_attribution: FWC_SOURCES.lineConfig(v) }), true)}</div>
          ${this._toggle(this._t('src.badge'), c.show_sources === true, v => this._patchCfg({ show_sources: v || undefined }))}
          <div class="note">${this._t('src.badge_d')}</div>
          ${FWC_SOURCES.legend(this._t)}
          <div class="note src-tip">${this._t('src.hint')}</div>
        </div>
        <div class="sub-box">
          <div class="sub-title"><ha-icon icon="mdi:layers-outline"></ha-icon>${this._d('layers')}</div>
          ${els.length ? html`<div class="layers">${[...els].sort((a, b) => (a.y - b.y) || (a.x - b.x)).map((e) => {
            const def = FWC_EL.TYPES[e.type] || { icon: 'mdi:help' };
            return html`<div class="layer" @click=${() => { this._sel = e.id; this.updateComplete.then(() => this._scrollToSel()); }}>
              <ha-icon .icon=${def.icon}></ha-icon><span>${e.title || this._t(`el.${e.type}`)}</span><em>${e.w}×${e.h}</em>
              <button class="icon-btn" title=${this._d('delete')} @click=${(ev) => { ev.stopPropagation(); this._delete(e.id); }}><ha-icon icon="mdi:close"></ha-icon></button>
            </div>`;
          })}</div>` : html`<p class="muted small">${this._d('no_elements')}</p>`}
        </div>
        ${this._renderKeys()}`;
    }

    _renderKeys() {
      const k = (...keys) => html`<span class="keys">${keys.map((x, i) => html`${i ? html`<span class="plus">+</span>` : ''}<kbd>${x}</kbd>`)}</span>`;
      return html`<div class="sub-box keys-box">
        <div class="sub-title"><ha-icon icon="mdi:keyboard-outline"></ha-icon>${this._d('keys')}</div>
        <div class="key-list">
          ${k('←', '→', '↑', '↓')}<span>${this._d('key_move')}</span>
          ${k('⇧', '←↑→↓')}<span>${this._d('key_resize')}</span>
          ${k('Ctrl', 'D')}<span>${this._d('key_dup')}</span>
          ${k('Entf')}<span>${this._d('key_delete')}</span>
          ${k('Ctrl', 'Z')}<span>${this._d('key_undo')}</span>
          ${k('Esc')}<span>${this._d('key_esc')}</span>
        </div></div>`;
    }

    // Aufklappbare Box am Ende der Eigenschaften, für jedes neu gewählte Element zuerst zugeklappt
    _fold(el, key, icon, title, extra, body) {
      const id = `${el.id}|${key}`;
      const open = this._folds.includes(id);
      const toggle = () => {
        this._folds = open ? this._folds.filter(x => x !== id) : [...this._folds, id];
        if (!open) this.updateComplete.then(() => { const b = this.renderRoot.querySelector(`.fold[data-k="${key}"]`); if (b) b.scrollIntoView({ block: 'start', behavior: 'smooth' }); });
      };
      return html`<div class="sub-box fold ${open ? 'open' : ''}" data-k=${key}>
        <button class="sub-title" aria-expanded=${open ? 'true' : 'false'} @click=${toggle}>
          <ha-icon .icon=${icon}></ha-icon><span>${title}</span>${extra}<ha-icon class="chev" icon="mdi:chevron-down"></ha-icon>
        </button>
        ${open ? body() : ''}
      </div>`;
    }

    // Datenquellen des Elements: je Quelle eine Zeile mit den Werten, die sie liefert, und einem Link dorthin
    _renderSources(el) {
      const card = this._card();
      if (!card || !card._model) return '';
      const rows = FWC_SOURCES.list(el, card._model, this.hass, this._t);
      if (!rows.length) return '';
      return this._fold(el, 'src', 'mdi:database-outline', this._t('src.title'), html`<span class="fold-ic">${FWC_SOURCES.badge(rows, this._t)}</span>`,
        () => html`<div class="fold-in">${FWC_SOURCES.view(FWC_SOURCES.group(rows), { t: this._t, f: fwcFormatters(this.hass, this._lang) })}</div>`);
    }

    _renderElProps(el) {
      const def = FWC_EL.TYPES[el.type];
      if (!def) return html`<p class="muted">${el.type}</p>`;
      const cols = this._cols;
      const hasTitle = def.titled !== false || def.ownTitle;
      const styleOpts = [['', this._d('style_default')], ['tile', this._d('style_tile')], ['outline', this._d('style_outline')], ['flat', this._d('style_flat')], ['accent', this._d('style_accent')], ['none', this._d('style_none')]];
      return html`
        <div class="props-head">
          <div class="chip"><ha-icon .icon=${def.icon}></ha-icon></div>
          <div><div class="ph-title">${this._t(`el.${el.type}`)}</div><div class="muted small">${this._t(`eldesc.${el.type}`)}</div></div>
        </div>
        <div class="sub-box">
          <div class="sub-title"><ha-icon icon="mdi:arrow-expand-all"></ha-icon>${this._d('position')}</div>
          <div class="two">
            ${this._number(this._d('x'), el.x + 1, 1, cols - el.w + 1, 1, v => this._patchEl(el.id, { x: v - 1 }))}
            ${this._number(this._d('y'), el.y + 1, 1, 99, 1, v => this._patchEl(el.id, { y: v - 1 }))}
            ${this._number(this._d('w'), el.w, Math.min(def.minW || 1, cols), cols - el.x, 1, v => this._patchEl(el.id, { w: v }))}
            ${this._number(this._d('h'), el.h, def.minH || 1, 24, 1, v => this._patchEl(el.id, { h: v }))}
          </div>
        </div>
        ${(def.fields || []).length ? html`<div class="sub-box">
          <div class="sub-title"><ha-icon icon="mdi:tune-variant"></ha-icon>${this._d('options')}</div>
          ${def.fields.filter(f => !f.visible || f.visible(el)).map(f => this._renderField(el, f))}
        </div>` : ''}
        <div class="sub-box">
          <div class="sub-title"><ha-icon icon="mdi:palette-outline"></ha-icon>${this._d('appearance')}</div>
          ${hasTitle ? html`
            ${this._toggle(this._d('show_title'), FWC_EL.showTitle(el, def) || (def.ownTitle && el.show_title !== false), v => this._patchEl(el.id, { show_title: v }))}
            <div class="field"><span>${this._d('title_text')}</span><input type="text" .value=${el.title || ''} placeholder=${def.label ? def.label(el, { t: this._t }) : this._t(`el.${el.type}`)} @change=${e => this._patchEl(el.id, { title: e.target.value.trim() || undefined })}></div>` : ''}
          <div class="field"><span>${this._d('style')}</span>
            <select @change=${e => this._patchEl(el.id, { style: e.target.value || undefined })}>${styleOpts.map(([v, l]) => html`<option value=${v} ?selected=${(el.style || '') === v}>${l}</option>`)}</select></div>
          <div class="field"><span>${this._d('radius')}</span>
            <div class="color-row">${this._number('', el.radius ?? '', 0, 40, 2, v => this._patchEl(el.id, { radius: v }), 'px')}
            <button class="btn small ${el.radius === undefined ? 'on' : ''}" @click=${() => this._patchEl(el.id, { radius: undefined })}>${this._d('auto')}</button></div></div>
          <div class="field"><span>${this._d('accent')}</span>
            <div class="color-row">
              <input type="color" .value=${/^#[0-9a-f]{6}$/i.test(el.color || '') ? el.color : '#03a9f4'} @change=${e => this._patchEl(el.id, { color: e.target.value })}>
              <button class="btn small ${el.color ? '' : 'on'}" @click=${() => this._patchEl(el.id, { color: undefined })}>${this._d('auto')}</button>
            </div></div>
        </div>
        ${this._renderActions(el, def)}
        ${this._renderSources(el)}`;
    }

    // Interaktionen: Klick, Doppelklick und langer Klick mit dem Aktions-Editor von Home Assistant
    _renderActions(el, def) {
      const used = ACTIONS.filter(k => el[k]).length + (el.action_entity ? 1 : 0);
      return this._fold(el, 'act', 'mdi:gesture-tap', this._d('interactions'), used ? html`<b title=${this._d('act_used', { n: used })}>${used}</b>` : '', () => this._renderActionFields(el, def));
    }

    _renderActionFields(el, def) {
      const card = this._card();
      const own = def.entity && card && card._model ? def.entity(el, card._model) : null;
      const eid = el.action_entity || own || undefined;
      const std = card ? card._tapMode({ ...el, tap_action: undefined }, def) : 'more-info';
      const set = (key, v) => {
        const val = v && typeof v === 'object' && v.action ? v : undefined;
        // Tippen in einem Textfeld (z. B. URL) ergibt nur einen Schritt für „Rückgängig“
        const k = `${el.id}|${key}|${val ? val.action : ''}`, now = Date.now();
        const more = this._actKey === k && now - this._actAt < 2000;
        this._actKey = k; this._actAt = now;
        this._patchEl(el.id, { [key]: val }, !more);
      };
      return html`
        <p class="note">${this._d('act_hint')}</p>
        ${this._entityField(this._d('action_entity'), el.action_entity, v => this._patchEl(el.id, { action_entity: v || undefined }))}
        ${own && !el.action_entity ? html`<p class="note">${this._d('act_own', { e: own })}</p>` : ''}
        ${ACTIONS.map(key => html`<div class="field"><span>${this._d(key)}</span>
          <ha-selector .hass=${this.hass} .selector=${{ ui_action: { default_action: key !== 'tap_action' || (std !== 'toggle' && !eid) ? 'none' : std } }} .value=${el[key]}
            .context=${{ entity_id: eid }} .required=${false} @value-changed=${(e) => { e.stopPropagation(); set(key, e.detail.value); }}></ha-selector></div>`)}
        ${def.embed ? html`<p class="note">${this._d('act_embed')}</p>` : ''}`;
    }

    /* --- Rendern: Palette, Vorlagen, Arbeitsfläche ------------------------------------------ */
    _renderPalette() {
      const q = this._search.trim().toLowerCase();
      const match = (type) => !q || `${this._t(`el.${type}`)} ${this._t(`eldesc.${type}`)} ${type}`.toLowerCase().includes(q);
      return html`
        <div class="pane-title">${this._d('palette')}<span>${this._d('palette_hint')}</span></div>
        <div class="search"><ha-icon icon="mdi:magnify"></ha-icon><input type="text" .value=${this._search} placeholder=${this._d('search')} @input=${e => { this._search = e.target.value; }}></div>
        ${FWC_EL.GROUPS.map((g) => {
          const types = FWC_EL.ORDER.filter(t => FWC_EL.TYPES[t].group === g && match(t));
          if (!types.length) return '';
          return html`<div class="pal-group">${this._t(`group.${g}`)}</div>
            <div class="pal-list">${types.map(type => html`<div class="pal-item" title=${this._t(`eldesc.${type}`)} @pointerdown=${e => this._onPaletteDown(e, type)}>
              <span class="pal-ic"><ha-icon .icon=${FWC_EL.TYPES[type].icon}></ha-icon></span>
              <span class="pal-txt"><b>${this._t(`el.${type}`)}</b><small>${this._t(`eldesc.${type}`)}</small></span>
            </div>`)}</div>`;
        })}`;
    }

    /* --- Vorlagen ---------------------------------------------------------------------------- */
    // Vorschauen erst erzeugen, wenn sie in Sicht kommen (die Bibliothek enthält über 50 Karten), und auf die Breite der Kachel verkleinern
    _tplObserve() {
      const box = this.renderRoot.querySelector('.tpl-scroll');
      if (!box) return;
      if (!this._tplIo && typeof IntersectionObserver !== 'undefined') {
        this._tplIo = new IntersectionObserver((es) => {
          const seen = es.filter(e => e.isIntersecting);
          seen.forEach((e) => { this._tplLive.add(e.target.dataset.tpl); this._tplIo.unobserve(e.target); });
          if (seen.length) this.requestUpdate();
        }, { rootMargin: '250px' });
      }
      if (box !== this._tplBox) {
        this._tplBox = box;
        if (this._tplRo) this._tplRo.disconnect();
        if (typeof ResizeObserver !== 'undefined') { this._tplRo = new ResizeObserver(() => this._tplFit()); this._tplRo.observe(box); }
      }
      box.querySelectorAll('.tpl-prev').forEach((el) => {
        if (this._tplLive.has(el.dataset.tpl)) return;
        if (this._tplIo) this._tplIo.observe(el); else { this._tplLive.add(el.dataset.tpl); this.requestUpdate(); }
      });
      this._tplFit();
    }

    _tplFit() {
      this.renderRoot.querySelectorAll('.tpl-zoom').forEach((el) => {
        const w = el.parentElement.clientWidth, z = String(Math.min(1, w / Number(el.dataset.w)).toFixed(4));
        if (w && el.style.zoom !== z) el.style.zoom = z;
      });
    }

    _renderTplPreview(n) {
      const t = FWC_TEMPLATES[n];
      const own = fwcTemplateCfg(n);
      const rows = rowsOf(n);
      const width = t.width || 460, rh = own.row_height || FWC_DEFAULTS.row_height, gap = own.gap || FWC_DEFAULTS.gap;
      const height = rows * (rh + gap) + FWC_DEFAULTS.padding * 2;
      if (!this._tplLive.has(n)) {
        // Platzhalter mit der Anordnung der Elemente in derselben Größe
        return html`<div class="tpl-ph" style="aspect-ratio:${width}/${height};grid-template-columns:repeat(${own.columns},1fr);grid-template-rows:repeat(${rows},1fr)">${t.els.map(([, x, y, w, h]) => html`<i style="grid-area:${y + 1}/${x + 1}/span ${h}/span ${w}"></i>`)}</div>`;
      }
      if (!this._tplCfg.has(n)) this._tplCfg.set(n, { ...withoutLook(this._cfg), ...own, design_width: undefined, animations: false, show_attribution: false, elements: fwcTemplate(n) });
      return html`<div class="tpl-zoom" data-w=${width} style="width:${width}px"><flexible-weather-card .hass=${this.hass} .config=${this._tplCfg.get(n)}></flexible-weather-card></div>`;
    }

    _renderTemplates() {
      const size = this._tplSize, tag = this._tplTag;
      const all = Object.keys(FWC_TEMPLATES);
      const hit = (n, s, t) => (s === 'all' || FWC_TEMPLATES[n].size === s) && (t === 'all' || FWC_TEMPLATES[n].tags.includes(t));
      const ICONS = { all: 'mdi:view-grid-outline', small: 'mdi:card-outline', medium: 'mdi:cards-outline', large: 'mdi:card-text-outline', dashboard: 'mdi:view-dashboard-outline' };
      const pickSize = (s) => { this._tplSize = s; if (tag !== 'all' && !all.some(n => hit(n, s, tag))) this._tplTag = 'all'; };
      const card = n => html`<button class="tpl-card ${this._tpl === n ? 'on' : ''}" title=${this._d('use_tpl')} @click=${() => { this._tpl = n; }} @dblclick=${() => this._applyTemplate(n)}>
          <div class="tpl-prev ${rowsOf(n) > 14 ? 'long' : ''}" data-tpl=${n}>${this._renderTplPreview(n)}</div>
          <div class="tpl-name">${this._d(`tpl_${n}`)}<span>${this._d(`tpl_${n}_d`)}</span></div>
        </button>`;
      return html`<div class="tpl-step"><div class="tpl-scroll">
        <h2>${this._d('tpl_title')}</h2>
        <p class="muted">${this._d('tpl_hint')}</p>
        <div class="tpl-filter">
          <div class="tpl-tabs">${['all', ...FWC_TPL_SIZES].map(s => html`<button class="${size === s ? 'on' : ''}" @click=${() => pickSize(s)}><ha-icon icon=${ICONS[s]}></ha-icon>${this._d(`tpl_size_${s}`)}<em>${all.filter(n => hit(n, s, 'all')).length}</em></button>`)}</div>
          <div class="tpl-tags">${['all', ...FWC_TPL_TAGS].filter(t => t === 'all' || all.some(n => hit(n, size, t))).map(t => html`<button class="${tag === t ? 'on' : ''}" @click=${() => { this._tplTag = t; }}>${this._d(`tpl_tag_${t}`)}</button>`)}</div>
        </div>
        ${FWC_TPL_SIZES.filter(s => size === 'all' || size === s).map((s) => {
          const names = all.filter(n => hit(n, s, tag));
          return names.length ? html`<div class="tpl-sec">${this._d(`tpl_size_${s}`)}<span>${this._d(`tpl_size_${s}_d`)}</span></div><div class="tpl-grid ${s}">${names.map(card)}</div>` : '';
        })}</div>
        <div class="btn-row center tpl-foot">
          ${this._els.length ? html`<button class="btn" @click=${() => { this._step = 'edit'; }}><ha-icon icon="mdi:arrow-left"></ha-icon>${this._d('back')}</button>` : ''}
          <button class="btn" @click=${() => this._applyTemplate('empty')}><ha-icon icon="mdi:view-grid-plus-outline"></ha-icon>${this._d('tpl_empty')}</button>
          <button class="btn primary" ?disabled=${!this._tpl} @click=${() => this._applyTemplate(this._tpl)}>${this._d('use_tpl')}${this._tpl ? html`: ${this._d(`tpl_${this._tpl}`)}` : ''}<ha-icon icon="mdi:arrow-right"></ha-icon></button>
        </div>
      </div>`;
    }

    _renderEdit() {
      const sel = this._sel && this._el(this._sel);
      const rows = L.rows(this._els);
      let hint = this._d('hint_select');
      if (this._pdrag && this._pdrag.moved) hint = this._d('hint_palette');
      else if (this._drag && this._drag.moved) hint = this._d('hint_drag');
      else if (this._cols > 6 && WIDTHS[this._width] < 600) hint = this._d('hint_mobile');
      const width = WIDTHS[this._width] || WIDTHS.m;
      return html`
        <div class="workspace">
          <aside class="palette">${this._renderPalette()}</aside>
          <section class="canvas" tabindex="0" @pointerdown=${this._onCanvasDown}>
            <div class="stage" style="width:${width}px;zoom:${this._zoomVal}">
              <flexible-weather-card design-mode .hass=${this.hass} .config=${this._cfg} .previewElements=${this._preview}
                .selectedId=${this._sel} .dragId=${this._dragId}></flexible-weather-card>
              ${!this._els.length && !this._preview ? html`<div class="canvas-empty"><ha-icon icon="mdi:drag-variant"></ha-icon>${this._d('empty_canvas')}</div>` : ''}
            </div>
          </section>
          <aside class="props">
            <div class="props-top ${sel ? 'el' : ''}">
              <div class="pane-title">${sel ? this._d('props') : this._d('card')}
                <span>${sel ? html`<a class="link" @click=${() => { this._sel = null; }}>← ${this._d('card')}</a>` : html`${this._d('elements_count', { n: this._els.length })} · ${this._d('rows_count', { n: rows })}`}</span></div>
              ${sel ? html`<div class="tools">
                <button class="tool" title=${this._d('duplicate')} aria-label=${this._d('duplicate')} @click=${() => this._duplicate(sel.id)}><ha-icon icon="mdi:content-copy"></ha-icon></button>
                <button class="tool danger" title=${this._d('delete')} aria-label=${this._d('delete')} @click=${() => this._delete(sel.id)}><ha-icon icon="mdi:delete-outline"></ha-icon></button>
              </div>` : ''}
            </div>
            ${sel ? this._renderElProps(sel) : this._renderCardProps()}
          </aside>
        </div>
        <div class="hintbar"><ha-icon icon="mdi:information-outline"></ha-icon><span>${hint}</span></div>`;
    }

    render() {
      if (!this._cfg) return html``;
      const edit = this._step !== 'templates';
      return html`
        <dialog @cancel=${this._onCancel} @keydown=${this._onKey} @close=${e => e.stopPropagation()}>
          <div class="frame">
            <header>
              <div class="title"><ha-icon icon="mdi:view-dashboard-edit-outline"></ha-icon>${this._d('title')}</div>
              <div class="head-actions">
                ${edit ? html`
                  <div class="seg width-seg" title=${this._d('preview_width')}>
                    ${Object.keys(WIDTHS).map(w => html`<button class="${this._width === w ? 'on' : ''}" @click=${() => this._setWidth(w)}>
                      <ha-icon .icon=${WIDTH_ICONS[w]}></ha-icon><span>${WIDTHS[w]}</span></button>`)}
                  </div>
                  <div class="seg zoom-seg" title=${this._d('zoom_hint')}>
                    <button @click=${() => this._stepZoom(-1)} title=${this._d('zoom_out')}><ha-icon icon="mdi:magnify-minus-outline"></ha-icon></button>
                    <button class="zv" @click=${() => this._setZoom(1)} title="100 %">${Math.round(this._zoomVal * 100)} %</button>
                    <button @click=${() => this._stepZoom(1)} title=${this._d('zoom_in')}><ha-icon icon="mdi:magnify-plus-outline"></ha-icon></button>
                    <button class="${this._zoom === 'fit' ? 'on' : ''}" @click=${() => this._setZoom('fit')} title=${this._d('zoom_fit')}><ha-icon icon="mdi:fit-to-screen-outline"></ha-icon></button>
                  </div>
                  <button class="btn ghost" @click=${() => { this._step = 'templates'; }}><ha-icon icon="mdi:view-dashboard-variant-outline"></ha-icon><span class="lbl">${this._d('templates')}</span></button>
                  <button class="btn ghost" ?disabled=${!this._histLen} @click=${() => this._undo()}><ha-icon icon="mdi:undo"></ha-icon><span class="lbl">${this._d('undo')}</span></button>` : ''}
                <button class="btn primary" @click=${() => this._close()}><ha-icon icon="mdi:check"></ha-icon>${this._d('done')}</button>
              </div>
            </header>
            ${edit ? this._renderEdit() : this._renderTemplates()}
          </div>
          ${this._pghost ? html`<div class="drag-ghost ${this._pghost.over ? 'over' : ''}" style="left:${this._pghost.x}px;top:${this._pghost.y}px">
            <ha-icon .icon=${FWC_EL.TYPES[this._pghost.type].icon}></ha-icon><span>${this._t(`el.${this._pghost.type}`)}</span></div>` : ''}
        </dialog>`;
    }

    static get styles() {
      return [FWC_SOURCES.styles, css`
        :host {
          --ed-bg: var(--card-background-color, #1c1c1c);
          --ed-pane: color-mix(in srgb, var(--primary-text-color, #fff) 4%, var(--ed-bg));
          --ed-canvas: color-mix(in srgb, var(--primary-text-color, #fff) 2%, var(--primary-background-color, #111));
          --ed-line: var(--divider-color, rgba(255, 255, 255, 0.12));
          --ed-accent: var(--primary-color, #03a9f4);
        }
        dialog {
          padding: 0; border: none; border-radius: 18px; color: var(--primary-text-color);
          background: var(--ed-bg); width: min(1480px, 97vw); height: min(960px, 95vh); max-width: none; max-height: none;
          box-shadow: 0 24px 80px rgba(0, 0, 0, 0.5); overflow: hidden; font-family: var(--ha-font-family-body, var(--paper-font-body1_-_font-family, Roboto, sans-serif));
        }
        dialog:not([open]) { display: none; }
        dialog[open]:not(:modal) { position: fixed; inset: 2.5vh 1.5vw; margin: auto; z-index: 10000; }
        dialog::backdrop { background: rgba(0, 0, 0, 0.6); backdrop-filter: blur(3px); }
        .frame { display: flex; flex-direction: column; height: 100%; }
        header { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 18px; border-bottom: 1px solid var(--ed-line); flex-wrap: wrap; }
        .title { display: flex; align-items: center; gap: 10px; font-size: 18px; font-weight: 600; }
        .title ha-icon { color: var(--ed-accent); --mdc-icon-size: 22px; }
        .head-actions { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
        ha-icon { --mdc-icon-size: 18px; }

        .btn, .seg button {
          display: inline-flex; align-items: center; gap: 6px; border: 1px solid var(--ed-line); background: var(--ed-pane);
          color: var(--primary-text-color); border-radius: 10px; padding: 7px 12px; font: inherit; font-size: 13px; cursor: pointer;
          transition: background .15s, border-color .15s, color .15s; white-space: nowrap;
        }
        .btn:hover, .seg button:hover { border-color: var(--ed-accent); }
        .btn:disabled { opacity: .4; cursor: default; border-color: var(--ed-line); }
        .btn.primary { background: var(--ed-accent); border-color: var(--ed-accent); color: var(--text-primary-color, #fff); font-weight: 600; }
        .btn.ghost { background: transparent; }
        .btn.danger { color: var(--error-color, #ef4444); }
        .btn.danger:hover { border-color: var(--error-color, #ef4444); }
        .btn.small { padding: 5px 10px; }
        .btn.on { border-color: var(--ed-accent); color: var(--ed-accent); }
        .seg { display: inline-flex; border-radius: 10px; overflow: hidden; border: 1px solid var(--ed-line); }
        .seg button { border: none; border-radius: 0; background: transparent; }
        .seg button + button { border-left: 1px solid var(--ed-line); }
        .seg button.on { background: color-mix(in srgb, var(--ed-accent) 18%, transparent); color: var(--ed-accent); font-weight: 600; }
        .seg.small { display: flex; }
        .seg.small button { padding: 6px 8px; flex: 1 1 0; min-width: 0; justify-content: center; font-size: 12.5px; white-space: normal; text-align: center; line-height: 1.25; }
        .width-seg button { padding: 6px 9px; font-size: 12px; }
        .width-seg button span { font-variant-numeric: tabular-nums; }
        .zoom-seg button { padding: 6px 8px; font-size: 12px; }
        .zoom-seg .zv { min-width: 52px; justify-content: center; font-variant-numeric: tabular-nums; }

        .workspace { flex: 1; min-height: 0; display: grid; grid-template-columns: 250px 1fr 320px; }
        .palette, .props { background: var(--ed-pane); overflow-y: auto; padding: 14px; scrollbar-width: thin; }
        .palette { border-right: 1px solid var(--ed-line); }
        .props { border-left: 1px solid var(--ed-line); }
        .pane-title { font-size: 12px; font-weight: 700; letter-spacing: .8px; text-transform: uppercase; opacity: .75; margin-bottom: 12px; display: flex; flex-direction: column; gap: 2px; }
        .pane-title span { text-transform: none; letter-spacing: 0; font-weight: 400; font-size: 12px; opacity: .85; }
        /* Kopf der Eigenschaften: bleibt beim Scrollen stehen, damit Duplizieren und Löschen immer erreichbar sind */
        .props-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 12px; }
        .props-top .pane-title { margin-bottom: 0; min-width: 0; }
        .props-top.el { position: sticky; top: -14px; z-index: 5; margin: -14px -14px 6px; padding: 12px 14px 8px;
          background: linear-gradient(var(--ed-pane), var(--ed-pane)), var(--primary-background-color, #111); }
        .tools { display: flex; gap: 6px; flex-shrink: 0; }
        .tool { width: 36px; height: 36px; padding: 0; border-radius: 10px; border: 1px solid var(--ed-line); background: var(--ed-bg); color: var(--primary-text-color);
          cursor: pointer; display: flex; align-items: center; justify-content: center; transition: border-color .15s; }
        .tool:hover { border-color: var(--ed-accent); }
        .tool ha-icon { --mdc-icon-size: 18px; }
        .tool.danger { color: var(--error-color, #ef4444); }
        .tool.danger:hover { border-color: var(--error-color, #ef4444); }
        .link { color: var(--ed-accent); cursor: pointer; }
        .search { display: flex; align-items: center; gap: 6px; border: 1px solid var(--ed-line); border-radius: 10px; padding: 0 10px; background: var(--ed-bg); margin-bottom: 10px; }
        .search input { flex: 1; border: none; background: transparent; color: inherit; font: inherit; font-size: 13px; padding: 8px 0; outline: none; min-width: 0; }
        .search ha-icon { color: var(--secondary-text-color); }
        .pal-group { font-size: 11px; font-weight: 700; letter-spacing: .7px; text-transform: uppercase; color: var(--secondary-text-color); margin: 14px 2px 6px; }
        .pal-list { display: grid; grid-template-columns: minmax(0, 1fr); gap: 6px; }
        .pal-item { display: flex; align-items: center; gap: 10px; padding: 7px 9px; border-radius: 12px; border: 1px solid var(--ed-line);
          background: var(--ed-bg); cursor: grab; user-select: none; touch-action: none; font-size: 13px; transition: border-color .15s, transform .15s; min-width: 0; overflow: hidden; }
        .pal-item:hover { border-color: var(--ed-accent); transform: translateX(2px); }
        .pal-item:active { cursor: grabbing; }
        .pal-ic { width: 32px; height: 32px; border-radius: 9px; flex-shrink: 0; display: flex; align-items: center; justify-content: center;
          background: color-mix(in srgb, var(--ed-accent) 14%, transparent); color: var(--ed-accent); }
        .pal-txt { display: flex; flex-direction: column; min-width: 0; }
        .pal-txt b { font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .pal-txt small { font-size: 11px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

        .canvas { position: relative; overflow: auto; padding: 28px 24px 60px; background: var(--ed-canvas); outline: none;
          background-image: radial-gradient(color-mix(in srgb, var(--primary-text-color) 10%, transparent) 1px, transparent 1px); background-size: 18px 18px; }
        .stage { position: relative; margin: 0 auto; transition: width .25s; }
        .canvas { scrollbar-width: thin; scrollbar-gutter: stable; }
        .stage flexible-weather-card { display: block; }
        .canvas-empty { position: absolute; left: 0; right: 0; top: 110px; text-align: center; color: var(--secondary-text-color); font-size: 14px; pointer-events: none;
          display: flex; flex-direction: column; align-items: center; gap: 8px; }
        .canvas-empty ha-icon { --mdc-icon-size: 34px; color: var(--ed-accent); }

        .sel-more { display: flex; gap: 6px; align-items: stretch; min-width: 0; }
        .sel-more select { flex: 1; min-width: 0; }
        .more-btn { flex-shrink: 0; width: 36px; border-radius: 9px; border: 1px solid var(--ed-line); background: var(--ed-bg); color: var(--ed-accent); cursor: pointer; display: flex; align-items: center; justify-content: center; padding: 0; }
        .more-btn:hover { border-color: var(--ed-accent); }
        .more-btn.del { color: var(--secondary-text-color); }
        .more-btn ha-icon { --mdc-icon-size: 18px; }
        .more-list { display: flex; flex-direction: column; gap: 8px; margin-bottom: 12px; }
        .more-item { padding: 10px 10px 0; border: 1px solid var(--ed-line); border-radius: 10px; }
        .more-item .field:last-child { margin-bottom: 10px; }
        .sub-box { margin-top: 12px; padding: 10px 12px 4px; border: 1px solid var(--ed-line); border-radius: 12px; background: var(--ed-bg); }
        .sub-title { display: flex; align-items: center; gap: 6px; font-size: 11px; font-weight: 700; letter-spacing: .7px; text-transform: uppercase; opacity: .8; margin-bottom: 10px; }
        .sub-title ha-icon { --mdc-icon-size: 15px; color: var(--ed-accent); }
        /* aufklappbare Box (Interaktionen) */
        .fold { padding: 0; scroll-margin-top: 64px; }
        .fold > .field, .fold > .note { margin-left: 12px; margin-right: 12px; }
        .fold > .note { margin-top: 0; }
        .scale-row { display: flex; align-items: flex-end; gap: 8px; } .scale-row label { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; } .scale-row small { font-size: 11px; color: var(--secondary-text-color); }
        .scale-row input { width: 100%; box-sizing: border-box; padding: 9px 10px; border: 1px solid var(--divider-color); border-radius: 10px; background: transparent; color: inherit; font: inherit; font-size: 14px; }
        .scale-row input:focus { outline: none; border-color: var(--primary-color); } .scale-row .btn { margin-bottom: 3px; }
        .fold-in { padding: 2px 12px 8px; }
        .fold-ic { display: inline-flex; gap: 4px; }
        .sub-title .fold-ic ha-icon { --mdc-icon-size: 14px; color: var(--fs-c); }
        button.sub-title { width: 100%; margin: 0; padding: 11px 12px; border: none; background: transparent; color: inherit; font-family: inherit; text-align: left; cursor: pointer; border-radius: 12px; }
        button.sub-title:hover { opacity: 1; }
        button.sub-title:focus-visible { outline: 2px solid var(--ed-accent); outline-offset: -2px; }
        button.sub-title b { min-width: 18px; padding: 1px 5px; box-sizing: border-box; border-radius: 9px; background: var(--ed-accent); color: var(--text-primary-color, #fff); font-size: 10.5px; letter-spacing: 0; text-align: center; }
        .sub-title .chev { margin-left: auto; --mdc-icon-size: 18px; transition: transform .2s; }
        .fold.open .chev { transform: rotate(180deg); }
        .field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 12px; font-size: 12px; color: var(--secondary-text-color); min-width: 0; }
        .field > span { display: flex; justify-content: space-between; }
        .field em { font-style: normal; color: var(--primary-text-color); }
        .field em.hint { color: var(--secondary-text-color); font-size: 11.5px; }
        .note { color: var(--secondary-text-color); font-size: 11.5px; line-height: 1.4; margin: -4px 0 10px; }
        .field select, .field input[type="text"], .field textarea {
          font: inherit; font-size: 14px; color: var(--primary-text-color); background: var(--ed-bg); border: 1px solid var(--ed-line);
          border-radius: 10px; padding: 8px 10px; outline: none; width: 100%; box-sizing: border-box;
        }
        .field textarea { font-family: monospace; font-size: 12px; resize: vertical; }
        .field select:focus, .field input[type="text"]:focus { border-color: var(--ed-accent); }
        .field input[type="range"] { width: 100%; accent-color: var(--ed-accent); }
        .field ha-selector { display: block; }
        .two { display: grid; grid-template-columns: 1fr 1fr; column-gap: 8px; }
        .num { display: flex; align-items: center; border: 1px solid var(--ed-line); border-radius: 10px; background: var(--ed-bg); overflow: hidden; }
        .num input { flex: 1; min-width: 0; width: 100%; border: none; background: transparent; color: var(--primary-text-color); font: inherit; font-size: 14px; text-align: center; padding: 7px 0; outline: none; -moz-appearance: textfield; }
        .num input::-webkit-outer-spin-button, .num input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
        .num em { font-size: 11px; color: var(--secondary-text-color); padding-right: 4px; }
        .nb { border: none; background: transparent; color: var(--secondary-text-color); width: 30px; height: 32px; cursor: pointer; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .nb:hover:not(:disabled) { color: var(--ed-accent); background: color-mix(in srgb, var(--ed-accent) 10%, transparent); }
        .nb:disabled { opacity: .3; cursor: default; }
        .nb ha-icon { --mdc-icon-size: 16px; }
        .toggle { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 13px; cursor: pointer; user-select: none; margin-bottom: 12px; }
        .toggle input { display: none; }
        .toggle .knob { width: 34px; height: 20px; border-radius: 10px; background: var(--ed-line); position: relative; transition: background .2s; flex-shrink: 0; }
        .toggle .knob::after { content: ""; position: absolute; top: 3px; left: 3px; width: 14px; height: 14px; border-radius: 50%; background: #fff; transition: left .2s; box-shadow: 0 1px 2px rgba(0,0,0,.3); }
        .toggle input:checked + .knob { background: var(--ed-accent); }
        .toggle input:checked + .knob::after { left: 17px; }
        .color-row { display: flex; gap: 8px; align-items: center; }
        .color-row > .field { flex: 1; margin-bottom: 0; }
        .color-row > .field > span:empty { display: none; }
        .field.inherited ha-selector, .field.inherited input { opacity: .7; }
        .field em.hint ha-icon { --mdc-icon-size: 13px; margin-right: 4px; vertical-align: -2px; color: var(--ed-accent); }
        .color-row input[type="color"] { width: 44px; height: 34px; border: 1px solid var(--ed-line); border-radius: 8px; background: none; padding: 2px; cursor: pointer; }
        .btn-row { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
        .btn-row.center { justify-content: center; }
        .muted { color: var(--secondary-text-color); }
        .small { font-size: 12px; }
        .props-head { display: flex; align-items: center; gap: 12px; }
        .chip { width: 46px; height: 46px; border-radius: 12px; background: color-mix(in srgb, var(--ed-accent) 14%, var(--ed-bg)); color: var(--ed-accent); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .chip ha-icon { --mdc-icon-size: 24px; }
        .ph-title { font-weight: 600; font-size: 15px; }
        .fs-legend { margin: 8px 0 10px; }
        .layers { display: flex; flex-direction: column; gap: 4px; margin-bottom: 8px; }
        .layer { display: flex; align-items: center; gap: 8px; padding: 6px 6px 6px 8px; border-radius: 8px; cursor: pointer; font-size: 13px; }
        .layer:hover { background: color-mix(in srgb, var(--ed-accent) 10%, transparent); }
        .layer ha-icon { color: var(--ed-accent); --mdc-icon-size: 16px; }
        .layer span { flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .layer em { font-style: normal; font-size: 11px; color: var(--secondary-text-color); font-variant-numeric: tabular-nums; }
        .icon-btn { border: none; background: transparent; color: var(--secondary-text-color); cursor: pointer; width: 24px; height: 24px; border-radius: 6px; display: flex; align-items: center; justify-content: center; }
        .icon-btn:hover { color: var(--error-color, #ef4444); background: color-mix(in srgb, var(--error-color, #ef4444) 10%, transparent); }
        .icon-btn ha-icon { --mdc-icon-size: 15px; color: inherit; }
        .key-list { display: grid; grid-template-columns: max-content 1fr; gap: 6px 10px; align-items: center; margin-bottom: 8px; font-size: 12px; color: var(--secondary-text-color); }
        .keys { display: flex; align-items: center; gap: 3px; white-space: nowrap; }
        .keys .plus { opacity: .6; font-size: 11px; }
        kbd { font: 600 11px/1 var(--ha-font-family-body, Roboto, sans-serif); color: var(--primary-text-color); background: var(--ed-pane);
          border: 1px solid var(--ed-line); border-bottom-width: 2px; border-radius: 5px; padding: 3px 5px; min-width: 10px; text-align: center; }

        .hintbar { display: flex; align-items: center; gap: 8px; padding: 9px 18px; font-size: 12.5px; color: var(--secondary-text-color); border-top: 1px solid var(--ed-line); }
        .hintbar ha-icon { --mdc-icon-size: 16px; color: var(--ed-accent); flex-shrink: 0; }

        .tpl-step { flex: 1; min-height: 0; display: flex; flex-direction: column; background: var(--ed-canvas); }
        .tpl-scroll { flex: 1; min-height: 0; overflow-y: auto; padding: 18px 28px 26px; text-align: center; }
        .tpl-foot { margin: 0; padding: 12px 18px; border-top: 1px solid var(--ed-line); background: var(--ed-pane); }
        .tpl-step h2 { margin: 6px 0 6px; font-size: 22px; font-weight: 600; }
        .tpl-filter { position: sticky; top: -18px; z-index: 5; display: flex; flex-direction: column; align-items: center; gap: 10px; margin: 14px -28px 0; padding: 12px 16px; background: color-mix(in srgb, var(--ed-canvas) 92%, transparent); backdrop-filter: blur(8px); }
        .tpl-tabs, .tpl-tags { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; }
        .tpl-tabs button, .tpl-tags button { display: inline-flex; align-items: center; gap: 6px; border: 1px solid var(--ed-line); background: var(--ed-pane); color: inherit; font: inherit; cursor: pointer; transition: background-color .15s, border-color .15s; }
        .tpl-tabs button { padding: 8px 14px; border-radius: 12px; font-size: 14px; font-weight: 500; } .tpl-tabs ha-icon { --mdc-icon-size: 18px; } .tpl-tabs em { font-style: normal; font-size: 12px; opacity: .65; }
        .tpl-tags button { padding: 4px 12px; border-radius: 999px; font-size: 12.5px; color: var(--secondary-text-color); }
        .tpl-tabs button:hover, .tpl-tags button:hover { border-color: color-mix(in srgb, var(--ed-accent) 60%, var(--ed-line)); }
        .tpl-tabs button.on { background: var(--ed-accent); border-color: var(--ed-accent); color: var(--text-primary-color, #fff); }
        .tpl-tags button.on { background: color-mix(in srgb, var(--ed-accent) 20%, var(--ed-pane)); border-color: var(--ed-accent); color: var(--primary-text-color); }
        .tpl-sec { max-width: 1500px; margin: 26px auto 0; text-align: left; font-size: 17px; font-weight: 600; } .tpl-sec span { margin-left: 10px; font-size: 13px; font-weight: 400; color: var(--secondary-text-color); }
        @media (max-width: 700px) { .tpl-scroll { padding: 14px 14px 20px; } .tpl-filter { top: -14px; align-items: stretch; margin: 10px -14px 0; padding: 8px 0; gap: 7px; } .tpl-tabs, .tpl-tags { flex-wrap: nowrap; justify-content: flex-start; overflow-x: auto; scrollbar-width: none; padding: 0 14px; } .tpl-tabs button, .tpl-tags button { flex-shrink: 0; white-space: nowrap; } .tpl-foot { flex-wrap: wrap; } }
        /* mehrspaltiger Fluss, damit kurze und lange Vorschauen ohne Lücken untereinander passen */
        .tpl-grid { columns: 290px; column-gap: 16px; max-width: 1500px; margin: 12px auto 0; } .tpl-grid.dashboard { columns: 430px; } .tpl-grid.small { columns: 270px; }
        .tpl-card { width: 100%; break-inside: avoid; margin: 0 0 16px; box-sizing: border-box; border: 2px solid var(--ed-line); border-radius: 16px; background: var(--ed-pane); padding: 12px; cursor: pointer; color: inherit; font: inherit;
          transition: border-color .15s, box-shadow .15s; text-align: left; display: inline-flex; flex-direction: column; gap: 10px; }
        .tpl-card:hover { border-color: color-mix(in srgb, var(--ed-accent) 60%, var(--ed-line)); }
        .tpl-card.on { border-color: var(--ed-accent); box-shadow: 0 0 0 4px color-mix(in srgb, var(--ed-accent) 20%, transparent); }
        .tpl-prev { pointer-events: none; overflow: hidden; border-radius: 12px; position: relative; container-type: inline-size; max-height: 560px; }
        /* Vorschau in echter Breite aufgebaut und verkleinert – so sieht die Card später wirklich aus */
        .tpl-zoom { margin: 0 auto; }
        .tpl-prev.long { -webkit-mask-image: linear-gradient(to bottom, #000 86%, transparent); mask-image: linear-gradient(to bottom, #000 86%, transparent); }
        .tpl-ph { display: grid; gap: 4px; padding: 6px; border-radius: 12px; border: 1px solid var(--ed-line); box-sizing: border-box; } .tpl-ph i { border-radius: 5px; background: color-mix(in srgb, var(--primary-text-color) 7%, transparent); }
        .tpl-name { font-weight: 600; font-size: 15px; display: flex; flex-direction: column; gap: 2px; }
        .tpl-name span { font-weight: 400; font-size: 12.5px; color: var(--secondary-text-color); }

        .drag-ghost { position: fixed; z-index: 10; pointer-events: none; transform: translate(-50%, -50%); display: flex; align-items: center; gap: 8px;
          padding: 8px 12px; border-radius: 12px; background: var(--ed-accent); color: var(--text-primary-color, #fff); font-size: 13px; font-weight: 600;
          box-shadow: 0 10px 26px rgba(0, 0, 0, .35); opacity: .95; white-space: nowrap; }
        .drag-ghost.over { opacity: .55; transform: translate(-50%, -150%) scale(.9); }

        @media (max-width: 1100px) {
          .workspace { grid-template-columns: 210px 1fr 280px; }
          .head-actions .lbl { display: none; }
        }
        @media (max-width: 900px) {
          dialog { width: 100vw; height: 100vh; border-radius: 0; max-height: 100vh; }
          .workspace { grid-template-columns: 1fr; grid-template-rows: auto 1fr auto; }
          .palette { border-right: none; border-bottom: 1px solid var(--ed-line); padding: 8px 10px; display: flex; gap: 8px; overflow-x: auto; overflow-y: hidden; }
          .palette .pane-title, .palette .search, .pal-group { display: none; }
          .pal-list { display: flex; gap: 6px; }
          .pal-item { flex-direction: column; gap: 4px; font-size: 11px; padding: 6px 8px; min-width: 78px; text-align: center; }
          .pal-txt small { display: none; }
          .props { border-left: none; border-top: 1px solid var(--ed-line); max-height: 40vh; }
          .canvas { padding: 16px 8px 40px; }
          .width-seg { display: none; }
          header { padding: 10px 12px; }
          .hintbar { display: none; }
        }
      `];
    }
  }

  if (!customElements.get('flexible-weather-card-designer')) customElements.define('flexible-weather-card-designer', FlexibleWeatherCardDesigner);
})();
