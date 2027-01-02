/*
 * Flexible Weather Card - WEITERE ANSICHTEN
 * Dateiname: fwc-views.js
 * Zweite Ansichten der Wetterelemente (ab v2.7). Jede Ansicht wird über die Option "view" des Elements gewählt; ohne diese
 * Option bleibt die bisherige Darstellung. Gemeinsame Gestaltung: Ringe wie bei Luftfeuchte und Luftdruck, Farbe nach dem Wert
 * (--vc), ein zarter Schein in dieser Farbe und viel Ruhe drumherum – so passen die Ansichten untereinander zusammen.
 */
const FWC_VIEWS = (H) => {
  const { raw, iconSvg, tempC, tFmt, pick, moonShape, remember, HUM_STOPS } = H;
  const U = FWC_U, A = FWC_ASTRO, n1 = U.n1;

  /* --- Gemeinsame Bausteine -------------------------------------------------------------------- */
  // Punkt auf einem Kreis um (50, 50): 0° = oben, im Uhrzeigersinn
  const polar = (deg, r) => [50 + Math.sin(deg * A.RAD) * r, 50 - Math.cos(deg * A.RAD) * r];
  const arc = (from, to, r) => {
    const a = polar(from, r), b = polar(to, r);
    return `M ${n1(a[0])} ${n1(a[1])} A ${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${n1(b[0])} ${n1(b[1])}`;
  };
  // 270°-Ring wie bei Luftfeuchte und Luftdruck: Anteil 0–1 -> Winkel
  const ringDeg = f => -135 + 270 * U.clamp(f, 0, 1);
  // Zeiger am Ring (gleiche Form wie beim Luftdruck)
  const pointer = (deg, r) => {
    const a = polar(deg - 6, r + 7.5), b = polar(deg, r - 5.5), c = polar(deg + 6, r + 7.5);
    return `<path d="M ${n1(a[0])} ${n1(a[1])} L ${n1(b[0])} ${n1(b[1])} L ${n1(c[0])} ${n1(c[1])} Z" fill="var(--primary-text-color)" stroke="var(--fwc-tile-solid)" stroke-width="1.2" stroke-linejoin="round"/>`;
  };
  // Schein in der Farbe des Werts, liegt hinter dem ganzen Element
  const glow = color => html`<div class="nv-glow" style="--vc:${color}"></div>`;
  // Anteil des Tages (0–1) nach Ortszeit
  const dayFrac = d => (d.getHours() * 60 + d.getMinutes()) / 1440;
  // Lage eines Zeitpunkts gegenüber heute 0 Uhr in Tagen (im hohen Norden geht die Sonne erst nach Mitternacht unter: > 1)
  const dayPos = (d, now) => (d - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5;
  // Sonnen- und Mondhöhe über den heutigen Kalendertag, alle 10 Minuten (einmal je Tag und Ort berechnet)
  const trackCache = new Map();
  const dayTrack = (m) => {
    const d = m.now, key = `${m.loc.lat}|${m.loc.lon}|${d.toDateString()}`;
    let t = trackCache.get(key);
    if (!t) {
      t = { sun: [], moon: [] };
      for (let i = 0; i <= 144; i++) {
        const x = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, i * 10);
        t.sun.push(A.sunPosition(x, m.loc.lat, m.loc.lon).alt);
        t.moon.push(A.moonPosition(x, m.loc.lat, m.loc.lon).alt);
      }
      remember(trackCache, key, t, 6);
    }
    return t;
  };
  const altAt = (list, f) => {
    const p = U.clamp(f, 0, 1) * 144, i = Math.min(143, Math.floor(p));
    return U.lerp(list[i], list[i + 1], p - i);
  };
  // Tagesanteile, an denen die Höhe h0 über- bzw. unterschritten wird
  const crossAt = (list, h0, up) => {
    for (let i = 0; i < 144; i++) {
      const a = list[i] - h0, b = list[i + 1] - h0;
      if (up ? a < 0 && b >= 0 : a >= 0 && b < 0) return (i + a / (a - b)) / 144;
    }
    return null;
  };

  // Gefüllter Ring mit Farbverlauf und hellem Endpunkt (f = Anteil, col = Farbe zu einem Anteil)
  const ringFill = (f, col) => {
    const end = ringDeg(f);
    let g = '';
    for (let a = -135; a < end - 0.1; a += 6) g += `<path d="${arc(a, Math.min(end, a + 6.5), 40)}" stroke="${col((Math.min(end, a + 3) + 135) / 270)}"/>`;
    const p = polar(end, 40), q = polar(-135, 40);
    return `<g fill="none" stroke-width="9">${g}</g><circle cx="${n1(q[0])}" cy="${n1(q[1])}" r="4.5" fill="${col(0)}"/><circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="4.5" fill="${col(f)}"/><circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="2.3" fill="#fff"/>`;
  };

  /* --- Titel & Datum: Uhr ---------------------------------------------------------------------- */
  const header = (el, m, ctx) => {
    const title = el.text || (ctx.hass.config && ctx.hass.config.location_name) || ctx.t('el.header');
    const ts = el.show_time !== false ? ctx.f.time(m.now) : String(m.now.getDate());
    const ap = /^(\d{1,2}:\d{2})\s?([^\d\s:]{1,4})$/.exec(ts);
    const t = m.cur.temperature;
    const rise = m.sun && m.sun.rise, set = m.sun && m.sun.set;
    // Tageslinie: 0–24 Uhr, Tageslicht hervorgehoben, Punkt = jetzt
    let r = rise ? U.clamp(dayPos(rise, m.now), 0, 1) * 100 : null, s = set ? U.clamp(dayPos(set, m.now), 0, 1) * 100 : null;
    if (r === null && s === null && m.loc && dayTrack(m).sun[72] > 0) { r = 0; s = 100; } // Mitternachtssonne
    return html`<div class="nck a-${el.align || 'left'}">
      <div class="nck-row">
        <div class="nck-time">${ap ? html`${ap[1]}<small>${ap[2]}</small>` : ts}</div>
        <div class="nck-txt"><div class="nck-title">${title}</div>${el.show_date !== false ? html`<div class="nck-date">${ctx.f.date(m.now)}</div>` : ''}</div>
        ${el.show_condition && m.condition ? html`<div class="hdr-cond">${raw(iconSvg(m.condition, m.isDay, false))}<span>${t ? tFmt(ctx, t.v, 0) : ''}</span></div>` : ''}
      </div>
      <div class="nck-day">${r !== null && s !== null && s > r ? html`<i style="left:${n1(r)}%;width:${n1(s - r)}%"></i>` : ''}<b style="left:${n1(dayFrac(m.now) * 100)}%"></b></div>
    </div>`;
  };

  /* --- Temperatur: Ring ------------------------------------------------------------------------ */
  const temperature = (el, m, ctx, t, range) => {
    const [T0, T1] = range;
    const c = tempC(t), metric = el.metric || 'temperature';
    const colors = el.temp_colors !== false;
    const color = colors ? U.tempColor(c) : 'var(--fwc-accent)';
    const frac = x => U.clamp((x - T0) / (T1 - T0), 0, 1);
    // Tagesbereich (Tiefst- bis Höchstwert) kräftig, der Rest der Skala nur angedeutet
    const day = el.show_minmax !== false && metric === 'temperature' && U.isNum(m.today.min) && U.isNum(m.today.max);
    const lo = day ? Math.min(U.toC(m.today.min, m.units.temperature), c) : null;
    const hi = day ? Math.max(U.toC(m.today.max, m.units.temperature), c) : null;
    const d0 = day ? ringDeg(frac(lo)) - 1.5 : -135, d1 = day ? ringDeg(frac(hi)) + 1.5 : ringDeg(frac(c));
    const seg = (from, to, op) => {
      let s = '';
      for (let a = from; a < to - 0.1; a += 5) {
        const b = Math.min(to, a + 5), v = T0 + (((a + b) / 2 + 135) / 270) * (T1 - T0);
        s += `<path d="${arc(a, Math.min(to, b + 0.4), 40)}" stroke="${colors ? U.tempColor(v) : 'var(--fwc-accent)'}"/>`;
      }
      return `<g fill="none" stroke-width="9" opacity="${op}">${s}</g>`;
    };
    const cap = (deg) => {
      const p = polar(deg, 40), v = T0 + ((deg + 135) / 270) * (T1 - T0);
      return `<circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="4.5" fill="${colors ? U.tempColor(v) : 'var(--fwc-accent)'}"/>`;
    };
    const val = ctx.f.num(t.v, pick(el.decimals, 1));
    const fsz = String(val).length > 4 ? 19 : 22;
    const ring = `<svg viewBox="0 0 100 100" class="ring" aria-hidden="true">
      <path d="${arc(-135, 135, 40)}" fill="none" stroke="currentColor" stroke-opacity=".1" stroke-width="9" stroke-linecap="round"/>
      ${seg(-135, 135, 0.22)}${cap(d0)}${cap(d1)}${seg(d0, d1, 1)}${pointer(ringDeg(frac(c)), 40)}
      <text x="50" y="${n1(48 + fsz * 0.34)}" text-anchor="middle" class="ring-val" style="font-size:${fsz}px;fill:${color}">${U.esc(val)}</text>
      <text x="50" y="${n1(50 + fsz * 0.34 + 13)}" text-anchor="middle" class="ring-u" style="font-size:10px">${U.esc(t.u)}</text>
      ${day ? `<text x="50" y="93" text-anchor="middle" class="nv-rng lg">${U.esc(tFmt(ctx, m.today.min, 0))} · ${U.esc(tFmt(ctx, m.today.max, 0))}</text>` : ''}
    </svg>`;
    const li = c < 0 ? 0 : c < 8 ? 1 : c < 15 ? 2 : c < 21 ? 3 : c < 27 ? 4 : 5;
    const fl = m.cur.apparent_temperature;
    return html`<div class="gauge">
      ${raw(ring, 'gauge-gfx')}
      <div class="gauge-info">
        ${el.show_label !== false && metric !== 'dew_point' ? html`<div class="gi-main nv-cat" style="--vc:${color}">${ctx.t('temp_level')[li]}</div>` : ''}
        ${el.show_feels_like !== false && fl && metric === 'temperature' ? html`<div class="gi-sub">${ctx.t('w.feels_like')} ${tFmt(ctx, fl.v, 0)}</div>` : ''}
        ${day ? html`<div class="gi-sub nv-out">${tFmt(ctx, m.today.min, 0)} · ${tFmt(ctx, m.today.max, 0)}</div>` : ''}
      </div>
    </div>`;
  };

  /* --- Min / Max: Tageskurve ------------------------------------------------------------------- */
  // Stunden des heutigen Tages; liefert die Wetterquelle nur noch wenige davon, die nächsten 24 Stunden
  const dayHours = (m) => {
    const all = (m.hourlyAll || []).filter(f => U.isNum(f.temp));
    const day = all.filter(f => U.sameDay(f.t, m.now));
    return day.length >= 18 ? day : all.filter(f => f.t.getTime() > m.now.getTime() - 36e5).slice(0, 25);
  };
  // Kurve für die Mitte des Min/Max-Elements (null, wenn es keine Stundenwerte gibt – dann bleibt der Balken)
  const minmaxCurve = (el, m, ctx, t, unit) => {
    const hrs = dayHours(m);
    if (hrs.length < 4) return null;
    const vals = hrs.map(f => f.temp);
    let lo = Math.min(...vals), hi = Math.max(...vals);
    if (hi - lo < 2) { const c = (hi + lo) / 2; lo = c - 1; hi = c + 1; }
    const t0 = hrs[0].t.getTime(), t1 = hrs[hrs.length - 1].t.getTime();
    const X = x => U.clamp((x - t0) / (t1 - t0), 0, 1) * 100;
    const Y = v => 90 - ((v - lo) / (hi - lo)) * 78;
    const line = U.smoothPath(hrs.map(f => [X(f.t.getTime()), Y(f.temp)]));
    const gid = `fwc-mc-${String(ctx.uid)}-${U.esc(el.id)}`;
    let stops = '';
    for (let i = 0; i <= 8; i++) stops += `<stop offset="${n1(i * 12.5)}%" stop-color="${U.tempColor(U.toC(hi - (hi - lo) * i / 8, unit))}"/>`;
    const svg = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id="${gid}" x1="0" y1="12" x2="0" y2="90" gradientUnits="userSpaceOnUse">${stops}</linearGradient>
        <linearGradient id="${gid}-m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
        <mask id="${gid}-k"><rect width="100" height="100" fill="url(#${gid}-m)"/></mask></defs>
      <path d="${line} L 100 100 L 0 100 Z" fill="url(#${gid})" mask="url(#${gid}-k)"/>
      <path d="${line}" fill="none" stroke="url(#${gid})" stroke-width="3" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
    // Punkt „jetzt“ auf der Kurve
    const now = m.now.getTime();
    let k = hrs.findIndex(f => f.t.getTime() > now);
    if (k < 1) k = 1;
    const a = hrs[k - 1], b = hrs[k];
    const cy = Y(U.lerp(a.temp, b.temp, U.clamp((now - a.t.getTime()) / (b.t.getTime() - a.t.getTime()), 0, 1)));
    const nx = X(now);
    return html`<span class="mc">${raw(svg)}${el.show_current !== false && t ? html`<i style="left:${n1(nx)}%;top:${n1(cy)}%"><em class="${nx < 12 ? 'l' : nx > 88 ? 'r' : ''} ${cy < 34 ? 'b' : ''}">${tFmt(ctx, t.v, 1)}</em></i>` : ''}
      <span class="mc-x">${[0, 0.25, 0.5, 0.75, 1].map(f => html`<small>${ctx.f.hour(hrs[Math.round(f * (hrs.length - 1))].t)}</small>`)}</span></span>`;
  };

  /* --- Niederschlag: Regenverlauf --------------------------------------------------------------- */
  // Regen als Wasserlinie über die nächsten Stunden, darüber fallen dort Tropfen (oder Flocken), wo es regnet (schneit)
  const rainLine = (el, m, ctx, o) => {
    const { hours, unit, amount, au, pop } = o;
    const mm = hours.map(f => U.precToMm(f.precip || 0, unit));
    const snowy = f => /snow/.test(f.cond || '');
    const wet = mm.map(v => v >= 0.1);
    const i0 = wet.indexOf(true);
    let txt = ctx.t('w.dry_hours', { n: hours.length });
    if (i0 >= 0) {
      const kind = snowy(hours[i0]) ? 'snow' : 'rain';
      const end = i0 === 0 ? wet.indexOf(false) : -1;
      txt = i0 > 0 ? ctx.t(`w.${kind}_from`, { t: ctx.f.hour(hours[i0].t) })
        : end > 0 ? ctx.t(`w.${kind}_until`, { t: ctx.f.hour(hours[end].t) }) : ctx.t(`w.${kind}_through`, { n: hours.length });
    }
    let chart = '';
    if (el.show_bars !== false && hours.length > 2) {
      const max = Math.max(1.5, ...mm);
      const X = i => (i / (hours.length - 1)) * 100;
      const Y = v => 95 - (v / max) * 63;
      const line = U.smoothPath(mm.map((v, i) => [X(i), Y(v)]), 0.35);
      const im = mm.indexOf(Math.max(...mm));
      const anim = ctx.anim && el.animated !== false;
      const drops = [];
      mm.forEach((v, i) => {
        if (!wet[i]) return;
        const n = v > 1.5 ? 5 : v > 0.5 ? 3 : 2;
        for (let k = 0; k < n; k++) {
          const x = U.clamp(X(i) + ((k + 0.5) / n - 0.5) * (100 / hours.length), 0.5, 99.5);
          drops.push(html`<i class="${snowy(hours[i]) ? 'sn' : ''}" style="left:${n1(x)}%;height:${n1(Math.max(8, Y(v) - 4))}%;--d:-${n1(((i * 7 + k * 5) % 10) / 5)}s"></i>`);
        }
      });
      const mid = Math.floor((hours.length - 1) / 2);
      chart = html`<div class="nrl-plot ${anim ? 'anim' : ''}"><div class="nrl-drops">${drops}</div>
          ${raw(`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="fwc-nrl-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#42a5f5" stop-opacity=".75"/><stop offset="1" stop-color="#42a5f5" stop-opacity=".12"/></linearGradient></defs>
            <path d="${line} L 100 100 L 0 100 Z" fill="url(#fwc-nrl-g)"/><path d="${line}" fill="none" stroke="#42a5f5" stroke-width="2.4" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`)}
          ${mm[im] >= 0.1 ? html`<span class="nrl-max" style="left:${n1(U.clamp(X(im), 9, 91))}%;top:${n1(Y(mm[im]))}%">${ctx.f.num(hours[im].precip, 1)} ${unit}</span>` : ''}</div>
        <div class="nrl-x"><span>${ctx.t('w.now')}</span><span>${ctx.f.hour(hours[mid].t)}</span><span>${ctx.f.hour(hours[hours.length - 1].t)}</span></div>`;
    }
    return html`<div class="nrl">
      <div class="nrl-top">
        <div class="nrl-l"><div class="pr-val">${amount !== null ? ctx.f.num(amount, amount < 10 ? 1 : 0) : '–'}<span class="u">${amount !== null ? au : ''}</span></div>
          <div class="nrl-sub">${el.mode === 'current' ? ctx.t('w.now') : ctx.t('w.today_sum')}${m.rainDet ? ` · ${ctx.t(m.rainDet.v ? 'rain_wet' : 'rain_dry')}` : ''}</div></div>
        <div class="nrl-r">${hours.length ? html`<div class="nrl-txt">${txt}</div>` : ''}
          ${pop ? html`<div class="nrl-pop"><ha-icon icon="mdi:umbrella-outline"></ha-icon>${ctx.f.num(pop.v, 0)} %</div>` : ''}</div>
      </div>
      ${chart}
    </div>`;
  };

  /* --- Niederschlag: Auswertung -------------------------------------------------------------------- */
  // Vier Messrohre (Tag, Woche, Monat, Jahr): Das Wasser zeigt den laufenden Zeitraum, die Marke den vorigen. Ein Klick wählt
  // den Zeitraum für die Balken darunter.
  const RAIN_REF = { day: 10, week: 30, month: 70, year: 700 };
  const rainStats = (el, m, ctx, r) => {
    if (!r) return html`<div class="fwc-empty"><ha-icon icon="mdi:water-plus-outline"></ha-icon><span>${ctx.t('w.rain_no_sensor')}</span></div>`;
    const P = ['day', 'week', 'month', 'year'].filter(p => r.periods[p]);
    if (!P.length) return html`<div class="fwc-empty"><ha-icon icon="mdi:water-off-outline"></ha-icon><span>${ctx.t('w.no_data')}</span></div>`;
    const key = `${el.id}|rain`;
    const want = (ctx.ui && ctx.ui.get(key)) || el.period || 'month';
    const sel = P.includes(want) ? want : P[P.length - 1];
    const u = m.units.precipitation, cmp = el.show_compare !== false, inch = /^in/i.test(u);
    const num = (v) => { const x = r.toUnit(v); return ctx.f.num(x, inch ? 2 : x < 100 ? 1 : 0); };
    const pickP = (e, p) => { e.stopPropagation(); if (ctx.ui) ctx.ui.set(key, p); };
    const chartOn = el.show_chart !== false && !!r.stats;
    const tiles = P.map((p) => {
      const { v, prev, since } = r.periods[p];
      const top = Math.max(v, prev || 0, prev === null ? RAIN_REF[p] : RAIN_REF[p] / 10) * 1.08;
      const note = since ? html`<em>${ctx.t('w.since', { d: ctx.f.dayMonth(since) })}</em>` : cmp && prev !== null ? html`<em>${ctx.t(`rain_prev.${p}`)}</em><span>${num(prev)}</span>` : '';
      return html`<button class="nrb-t ${p === sel ? 'on' : ''}" aria-pressed=${p === sel ? 'true' : 'false'} @click=${e => (chartOn ? pickP(e, p) : ctx.moreInfo && ctx.moreInfo(e, el, r.periods[p].e || r.ids.day || r.stats))}>
        <span class="nrb-x"><span class="nrb-n">${ctx.t(`rain_period.${p}`)}</span><b>${num(v)}<small>${u}</small></b></span>
        <span class="nrb-tube"><i style="height:${n1(v > 0 ? Math.max(5, (v / top) * 100) : 0)}%"></i>${cmp && prev !== null ? html`<u style="bottom:${n1((prev / top) * 100)}%"></u>` : ''}</span>
        ${note ? html`<span class="nrb-p">${note}</span>` : ''}
      </button>`;
    });

    // Balken: die letzten 14 Tage, 8 Wochen oder 12 Monate; beim Jahr Monat für Monat neben dem Vorjahr
    let chart = '';
    if (chartOn) {
      const year = sel === 'year';
      const y0 = new Date(m.now.getFullYear(), 0, 1);
      const count = { day: 14, week: 8, month: 12, year: 12 }[sel];
      const rows = Array.from({ length: count }, (_, i) => {
        if (!year) return { ...r.bucket(sel, i - count + 1), cur: i === count - 1 };
        const off = i - m.now.getMonth();
        return { ...r.bucket('month', off), from: new Date(y0.getFullYear(), i, 1), v: off > 0 ? null : r.bucket('month', off).v, old: r.bucket('month', off - 12).v, cur: !off };
      });
      const max = Math.max(...rows.map(x => Math.max(x.v || 0, (cmp && x.old) || 0)), 0.1);
      const full = rows.filter(x => x.v !== null && !x.cur && !x.part);
      const avg = cmp && !year && full.length >= 3 ? full.reduce((a, x) => a + x.v, 0) / full.length : null;
      const best = rows.reduce((a, x) => ((x.v || 0) > ((a && a.v) || 0) ? x : a), null);
      const name = d => (sel === 'day' ? ctx.f.dayMonth(d) : sel === 'week' ? `${ctx.f.dayMonth(d)} – ${ctx.f.dayMonth(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 6))}` : ctx.f.monthLong(d));
      const lbl = d => (sel === 'day' ? ctx.f.weekday(d).slice(0, 2) : sel === 'week' ? ctx.f.dayMonth(d) : ctx.f.month(d).slice(0, 3));
      const bar = (v, c) => (v === null ? (year ? html`<i class="gap"></i>` : '') : html`<i class="${c}" style="height:${n1(v > 0 ? Math.max(2, (v / max) * 100) : 0)}%"></i>`);
      chart = html`<div class="nrb-c ${year ? 'two' : ''} c${count}">
        <div class="nrb-h"><span>${year ? html`<u></u>${y0.getFullYear()}${cmp ? html`<u class="old"></u>${y0.getFullYear() - 1}` : ''}` : ctx.t(`rain_range.${sel}`)}</span>${best ? html`<span class="nrb-best"><ha-icon icon="mdi:arrow-up-thin"></ha-icon>${num(best.v)} ${u} · ${name(best.from)}</span>` : ''}</div>
        <div class="nrb-plot">${avg !== null ? html`<div class="nrb-avg" style="bottom:${n1((avg / max) * 100)}%"><span>Ø ${num(avg)}</span></div>` : ''}
          ${rows.map(x => html`<span class="nrb-b ${x.cur ? 'now' : ''} ${x.v === null && !year ? 'na' : ''}" title="${name(x.from)}: ${x.v === null ? '–' : `${num(x.v)} ${u}`}${year && x.old !== null ? ` (${y0.getFullYear() - 1}: ${num(x.old)} ${u})` : ''}">${year && cmp ? bar(x.old, 'old') : ''}${bar(x.v, '')}</span>`)}</div>
        <div class="nrb-ax">${rows.map(x => html`<span class="${x.cur ? 'now' : ''}">${lbl(x.from)}</span>`)}</div>
      </div>`;
    }
    return html`<div class="nrst n${P.length} ${chart ? 'ch' : ''} ${ctx.anim ? 'anim' : ''}"><div class="nrb-g">${tiles}</div>${chart}</div>`;
  };

  /* --- UV-Index: Sonne ------------------------------------------------------------------------- */
  // Jeder der zwölf Strahlen steht für eine UV-Stufe; die Strahlen bis zum Tageshöchstwert sind angedeutet
  const uvSun = (el, m, ctx, v, ci) => {
    const color = U.uvColor(v), max = U.isNum(m.today.uv) ? Math.max(m.today.uv, v) : v;
    let rays = '';
    for (let i = 0; i < 12; i++) {
      const p = polar(i * 30, 31), q = polar(i * 30, 43), full = U.clamp(v - i, 0, 1);
      const L = (op, c) => `<line x1="${n1(p[0])}" y1="${n1(p[1])}" x2="${n1(q[0])}" y2="${n1(q[1])}" stroke="${c}" stroke-opacity="${n1(op)}"/>`;
      rays += L(0.12, 'currentColor');
      if (full >= 0.25) rays += L(0.4 + 0.6 * full, U.uvColor(i + 0.7));
      else if (el.show_max !== false && max > i + 0.25) rays += L(0.35, U.uvColor(i + 0.7));
    }
    const val = ctx.f.num(v, v < 10 ? 1 : 0);
    const svg = `<svg viewBox="0 0 100 100" class="ring" aria-hidden="true"><g stroke-width="7.4" stroke-linecap="round">${rays}</g>
      <circle cx="50" cy="50" r="22" fill="${color}" fill-opacity=".16" stroke="${color}" stroke-opacity=".5" stroke-width="1.4"/>
      <text x="50" y="56.6" text-anchor="middle" class="ring-val" style="font-size:19px">${U.esc(val)}</text></svg>`;
    return html`<div class="gauge nuv">
      ${raw(svg, 'gauge-gfx')}
      <div class="gauge-info">
        <div class="gi-main nv-cat" style="--vc:${color}">${ctx.t('uv')[ci]}</div>
        ${el.show_hint !== false ? html`<div class="gi-sub">${ctx.t('uv_hint')[ci]}</div>` : ''}
        ${el.show_max !== false && U.isNum(m.today.uv) ? html`<div class="gi-sub">${ctx.t('w.max_today')}: <b>${ctx.f.num(m.today.uv, 0)}</b></div>` : ''}
      </div>
    </div>`;
  };

  /* --- Solarstrahlung: Solarmodul --------------------------------------------------------------- */
  // Die Zellen des Moduls füllen sich mit der Strahlung (Anteil am eingestellten Höchstwert), darunter der Tag in Stundenbalken
  const solarPanel = (el, m, ctx, o) => {
    const { v, w, fr, ci, curve, sum, max } = o;
    const COLS = 6, ROWS = 4, lit = fr * COLS * ROWS;
    let cells = '';
    for (let i = 0; i < COLS * ROWS; i++) {
      // Reihenfolge: spaltenweise von links unten, damit die Fläche wie ein Füllstand wächst
      const cx = Math.floor(i / ROWS), cy = ROWS - 1 - (i % ROWS), f = U.clamp(lit - i, 0, 1);
      const x = 3 + cx * 15.8, y = 3 + cy * 13.2;
      cells += `<rect x="${n1(x)}" y="${n1(y)}" width="14" height="11.6" rx="1.8" fill="#1e3a5f"/>`;
      if (f > 0.05) cells += `<rect x="${n1(x)}" y="${n1(y)}" width="14" height="11.6" rx="1.8" fill="${U.scale([[0, '#ffa000'], [3, '#ffd54f']], 3 - cy)}" fill-opacity="${n1(f)}"/>`;
      cells += `<path d="M${n1(x + 7)} ${n1(y + 0.6)}v10.4M${n1(x + 0.6)} ${n1(y + 5.8)}h12.8" stroke="#fff" stroke-opacity=".2" stroke-width=".6"/>`;
    }
    const anim = ctx.anim && el.animated !== false && fr > 0.03;
    const cid = `fwc-spn-${U.esc(el.id)}`;
    const svg = `<svg viewBox="0 0 112 70" class="nsp-svg" aria-hidden="true"><defs><clipPath id="${cid}"><rect x="1" y="1" width="97" height="55" rx="3.5"/></clipPath>
        <linearGradient id="${cid}-g"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
      <path d="M44 56 L40 68 M66 56 L70 68 M32 68.5 H78" stroke="currentColor" stroke-opacity=".4" stroke-width="2.4" stroke-linecap="round" fill="none"/>
      <g transform="matrix(1 0 -.2 1 12 0)"><rect x="1" y="1" width="97" height="55" rx="3.5" fill="#16293f" stroke="#8fa3b8" stroke-opacity=".7" stroke-width="1.4"/>${cells}
        ${anim ? `<g clip-path="url(#${cid})"><rect class="nsp-shine" x="-34" y="0" width="30" height="57" fill="url(#${cid}-g)"/></g>` : ''}</g></svg>`;
    let bars = '';
    if (el.show_curve !== false && curve.length > 2) {
      const cmax = Math.max(max * 0.4, ...curve.map(f => f.rad));
      const day = curve.filter(f => f.rad > 0);
      const h = m.now.getHours();
      bars = html`<div class="nsp-bars">${(day.length ? day : curve).map(f => html`<i class="${f.t.getHours() === h ? 'now' : f.t.getHours() < h ? 'past' : ''}" style="height:${Math.max(5, (f.rad / cmax) * 100).toFixed(0)}%" title="${ctx.f.hour(f.t)}: ${ctx.f.num(f.rad, 0)} W/m²"></i>`)}</div>`;
    }
    return html`<div class="nsp">
      <div class="nsp-top">${raw(svg)}
        <div class="sol-txt"><div class="sol-val">${v ? ctx.f.num(w, 0) : '–'}<span class="u">W/m²</span></div>
          <div class="sol-cat">${ctx.t('solar')[ci]}</div>
          ${sum !== null ? html`<div class="sol-cat nsp-sum">${ctx.t('w.day_sum')} <b>${ctx.f.num(sum, 1)} kWh/m²</b></div>` : ''}</div></div>
      ${bars}
    </div>`;
  };

  /* --- Pollenflug: Ringe ----------------------------------------------------------------------- */
  // rows: { name, icon, level, levelT, color, colorT, text, title }
  const pollenRings = (el, ctx, rows) => {
    const n = rows.length;
    return html`<div class="npo ${n > 3 ? 'many' : ''}" style="--n:${n};--n2:${Math.ceil(n / 2)};--n3:${Math.ceil(n / 3)}">${rows.map((p) => {
      let segs = '';
      for (let i = 0; i < 4; i++) segs += `<path d="${arc(i * 90 + 9, i * 90 + 81, 43)}" fill="none" stroke="${i < p.level ? p.color : 'currentColor'}" stroke-opacity="${i < p.level ? 1 : 0.14}" stroke-width="8" stroke-linecap="round"/>`;
      return html`<div class="npo-it" title=${p.title} style="--vc:${p.level ? p.color : 'var(--secondary-text-color)'}">
        <span class="npo-ring">${raw(`<svg viewBox="0 0 100 100" aria-hidden="true">${segs}</svg>`)}<ha-icon .icon=${p.icon}></ha-icon>${p.colorT ? html`<em title=${ctx.t('w.tomorrow')} style="background:${p.colorT}"></em>` : ''}</span>
        <span class="npo-name">${p.name}</span><span class="npo-lvl">${p.text}</span>
      </div>`;
    })}</div>`;
  };

  /* --- Messwert: Ring -------------------------------------------------------------------------- */
  // Anteil und Farbe je Messwert – dieselben Farben wie in den großen Elementen
  const VIS_STOPS = [[0, '#e5484d'], [0.35, '#ffa94d'], [0.6, '#f5c542'], [0.8, '#7bc96f'], [1, '#4c9eff']];
  const metricRing = (metric, val, range) => {
    const { v, u } = val;
    if (['temperature', 'apparent_temperature', 'dew_point'].includes(metric)) { const c = U.toC(v, u); return [(c - range[0]) / (range[1] - range[0]), U.tempColor(c)]; }
    switch (metric) {
      case 'humidity': return [v / 100, U.scale(HUM_STOPS, v)];
      case 'pressure': { const p = U.pressToHpa(v, u); return [(p - 960) / 100, U.scale([[980, '#5c6bc0'], [1000, '#29b6f6'], [1013, '#66bb6a'], [1028, '#ffca28'], [1040, '#ffa726']], p)]; }
      case 'wind_speed': case 'wind_gust': { const ms = U.windToMs(v, u); return [ms / 28, U.windColor(ms)]; }
      case 'visibility': { const f = U.clamp(Math.log(Math.max(0.05, U.lenToKm(v, u)) / 0.05) / Math.log(1200), 0, 1); return [f, U.scale(VIS_STOPS, f)]; }
      case 'uv_index': return [v / 11, U.uvColor(v)];
      case 'precipitation': return [U.precToMm(v, u) / 20, '#42a5f5'];
      case 'precipitation_probability': return [v / 100, '#42a5f5'];
      case 'cloud_coverage': return [v / 100, '#90a4ae'];
      case 'solar_radiation': return [v / 1000, '#ffb300'];
      case 'ozone': return [(v - 200) / 300, '#9575cd'];
      default: return [null, 'var(--fwc-accent)'];
    }
  };
  const valueRing = (metric, val, icon, name, txt, unit, range) => {
    let g = '', color = 'var(--fwc-accent)';
    if (val && metric === 'wind_bearing') {
      // Windrichtung: Pfeil auf dem Kreis zeigt, woher der Wind kommt
      g = `<g transform="rotate(${n1(val.v)} 50 50)"><path d="M50 22 L40 3 L50 8 L60 3 Z" fill="var(--fwc-accent)"/></g>`;
    } else if (val) {
      const [f, c] = metricRing(metric, val, range);
      color = c;
      if (f !== null) g = `<path d="${arc(-135, Math.max(-134, ringDeg(f)), 43)}" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"/>`;
    }
    const base = metric === 'wind_bearing' ? '<circle cx="50" cy="50" r="43" fill="none" stroke="currentColor" stroke-opacity=".14" stroke-width="5"/>'
      : `<path d="${arc(-135, 135, 43)}" fill="none" stroke="currentColor" stroke-opacity=".14" stroke-width="9" stroke-linecap="round"/>`;
    return html`<div class="tile-row nvr" style="--vc:${color}">
      <span class="nvr-ring">${raw(`<svg viewBox="0 0 100 100" aria-hidden="true">${base}${g}</svg>`)}<ha-icon .icon=${icon}></ha-icon><b>${txt}</b></span>
      <span class="tile-txt"><span class="tile-name">${name}</span><span class="tile-val">${txt}${unit ? html`<span class="u">${unit}</span>` : ''}</span></span>
    </div>`;
  };

  /* --- Entität: Taste -------------------------------------------------------------------------- */
  const sensorButton = (icon, name, state, active, toggles) => html`<div class="nbt ${active ? 'on' : ''}">
    <div class="nbt-bg"></div>
    <span class="nbt-ic">${icon}</span>
    <span class="nbt-txt"><b>${name}</b><small>${state}</small></span>
    ${toggles ? html`<span class="nbt-sw"><i></i></span>` : ''}
  </div>`;

  /* --- Sonnenstand: Horizont --------------------------------------------------------------------- */
  // Höhe der Sonne über 24 Stunden; der Hintergrund zeigt Nacht, Dämmerung und Tag
  const sunHorizon = (el, m, ctx) => {
    const tr = dayTrack(m), s = m.sun;
    const HZ = 60; // Horizont in % der Höhe
    // flache Winterbögen bleiben sichtbar, hohe Sommerbögen passen trotzdem hinein
    const Y = (alt) => { const f = (alt / (Math.abs(alt) + 32)) * 1.5; return HZ - f * (alt >= 0 ? 50 : 34); };
    const path = list => list.map((a, i) => (i % 2 ? '' : `${i ? 'L' : 'M'}${(i / 1.44).toFixed(2)} ${Y(a).toFixed(2)}`)).join('');
    const nowF = dayFrac(m.now), alt = U.isNum(s.el) ? s.el : altAt(tr.sun, nowF);
    const rf = crossAt(tr.sun, -0.833, true), sf = crossAt(tr.sun, -0.833, false);
    const P = f => (f * 100).toFixed(1);
    // Farbverlauf entlang des Tages nach der Sonnenhöhe: Nacht -> Dämmerung -> Tag (gilt auch für Mitternachtssonne und Polarnacht)
    const grad = (night, twi, day) => Array.from({ length: 37 }, (_, i) => [i / 36, U.scale([[-10, night], [-3, twi], [0, twi], [6, day]], tr.sun[i * 4])]);
    const curve = grad('#5c6bc0', '#ff8a65', '#ffb300'), sky = grad('#3f51b5', '#ff8a65', '#4fb3f6');
    const uid = `fwc-hz-${String(ctx.uid)}-${U.esc(el.id)}`;
    const line = path(tr.sun);
    const svg = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id="${uid}" x1="0" x2="100" y1="0" y2="0" gradientUnits="userSpaceOnUse">${curve.map(([o, c]) => `<stop offset="${P(o)}%" stop-color="${c}"/>`).join('')}</linearGradient>
        <clipPath id="${uid}-a"><rect width="100" height="${HZ}"/></clipPath><clipPath id="${uid}-p"><rect width="${P(nowF)}" height="100"/></clipPath></defs>
      <path d="${line} L100 ${HZ} L0 ${HZ} Z" clip-path="url(#${uid}-a)" fill="#ffb300" fill-opacity=".16"/>
      ${el.show_moon !== false ? `<path d="${path(tr.moon)}" fill="none" stroke="currentColor" stroke-opacity=".28" stroke-width="1.2" stroke-dasharray="1.5 5" stroke-linecap="round" vector-effect="non-scaling-stroke"/>` : ''}
      <path d="${line}" fill="none" stroke="url(#${uid})" stroke-opacity=".38" stroke-width="2.4" vector-effect="non-scaling-stroke"/>
      <path d="${line}" clip-path="url(#${uid}-p)" fill="none" stroke="url(#${uid})" stroke-width="3" vector-effect="non-scaling-stroke"/>
      <line x1="0" x2="100" y1="${HZ}" y2="${HZ}" stroke="currentColor" stroke-opacity=".35" stroke-width="1.2" vector-effect="non-scaling-stroke"/></svg>`;
    const noonI = tr.sun.reduce((b, a, i) => (a > tr.sun[b] ? i : b), 0);
    const moonAlt = altAt(tr.moon, nowF);
    const close = rf !== null && sf !== null && Math.abs(rf - sf) < 0.24; // kurzer Tag bzw. kurze Nacht: Zeiten versetzt
    const time = (f, d, up) => (f === null || !d ? '' : html`<span class="nhz-t ${close && up === rf > sf ? 'top' : ''}" style="left:${P(U.clamp(f, 0.12, 0.88))}%;top:${HZ}%"><ha-icon icon="mdi:weather-sunset-${up ? 'up' : 'down'}"></ha-icon>${ctx.f.time(d)}</span>`);
    return html`<div class="nhz ${el.show_info ? 'info' : ''}">
      <div class="nhz-plot">
        <div class="nhz-sky" style="background:linear-gradient(to right, ${sky.map(([o, c]) => `${c} ${P(o)}%`).join(', ')})"></div>
        ${raw(svg)}
        ${el.show_moon !== false && m.moon && moonAlt > 0 ? html`<span class="nhz-moon" style="left:${P(nowF)}%;top:${n1(Y(moonAlt))}%">${raw(`<svg viewBox="0 0 24 24" aria-hidden="true">${moonShape('', 12, 12, 10.5, m.moon.elong, m.loc.lat < 0)}</svg>`)}</span>` : ''}
        <i class="nhz-sun ${alt > -0.833 ? 'up' : ''}" style="left:${P(nowF)}%;top:${n1(Y(alt))}%"></i>
        ${tr.sun[noonI] > 0 ? html`<span class="nhz-noon ${Math.abs(noonI / 144 - nowF) < 0.06 ? 'hi' : ''}" style="left:${P(noonI / 144)}%;top:${n1(Y(tr.sun[noonI]))}%">${ctx.f.num(tr.sun[noonI], 0)}°</span>` : ''}
        ${el.show_times !== false ? html`${time(rf, s.rise, true)}${time(sf, s.set, false)}` : ''}
      </div>
      <div class="nhz-x">${[0, 6, 12, 18, 24].map(h => html`<span style="left:${n1(h / 0.24)}%">${ctx.f.hour(new Date(2024, 0, 1, h % 24)).replace(/:00(?=\s|$)/, '')}</span>`)}</div>
      ${el.show_info ? html`<div class="dome-info"><span>${ctx.t('w.elevation')} <b>${ctx.f.num(alt, 1)}°</b></span>${U.isNum(s.az) ? html`<span>${ctx.t('w.azimuth')} <b>${ctx.f.num(s.az, 0)}°</b></span>` : ''}</div>` : ''}
    </div>`;
  };

  /* --- Sonnenzeiten: Tagesuhr -------------------------------------------------------------------- */
  // 24-Stunden-Zifferblatt: Mittag oben, Mitternacht unten; gelb = Tag, orange = Dämmerung, blau = Nacht
  const sunDial = (el, m, ctx) => {
    const s = m.sun, now = m.now.getTime();
    const D = f => f * 360 - 180;
    // Abschnitte des Tages: Wechsel bei Auf-/Untergang und bei 6° unter dem Horizont (bürgerliche Dämmerung)
    const r0 = s.rise ? dayPos(s.rise, m.now) : null, s0 = s.set ? dayPos(s.set, m.now) : null;
    let parts = [[r0, s0, 'day']];
    if (m.loc) {
      const tr = dayTrack(m);
      const at = [0, 1, r0, s0 === null ? null : s0 % 1, crossAt(tr.sun, -6, true), crossAt(tr.sun, -6, false)].filter(f => f !== null && f >= 0 && f <= 1).sort((a, b) => a - b);
      parts = at.slice(1).map((b, i) => { const alt = altAt(tr.sun, (at[i] + b) / 2); return [at[i], b, alt > -0.833 ? 'day' : alt > -6 ? 'twi' : '']; }).filter(p => p[2] && p[1] - p[0] > 0.001);
    }
    const isDay = s.rise && s.set ? now >= s.rise.getTime() && now <= s.set.getTime() : s.el > -0.833;
    const clock = d => (d ? ctx.f.time(d) : '–');
    let ticks = '';
    for (let h = 0; h < 24; h++) {
      const a = polar(D(h / 24), 33), b = polar(D(h / 24), h % 6 ? 31.4 : 29.5);
      ticks += `<line x1="${n1(a[0])}" y1="${n1(a[1])}" x2="${n1(b[0])}" y2="${n1(b[1])}" stroke-opacity="${h % 6 ? 0.25 : 0.6}"/>`;
    }
    const p = polar(D(dayFrac(m.now)), 40);
    const dayLen = s.rise && s.set ? s.set - s.rise : isDay ? 864e5 : 0, rest = isDay && s.set ? s.set - now : null;
    const mark = isDay ? `<circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="11" fill="url(#fwc-g-sunglow)"/><circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="6.6" fill="url(#fwc-g-sun)" stroke="var(--fwc-tile-solid)" stroke-width="1.6"/>`
      : `<circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="6.4" fill="#e6ecfa" stroke="var(--fwc-tile-solid)" stroke-width="1.6"/><circle cx="${n1(p[0] + 2)}" cy="${n1(p[1] - 1.4)}" r="4.4" fill="#5c6bc0"/>`;
    const svg = `<svg viewBox="0 0 100 100" class="ring" aria-hidden="true">
      <circle cx="50" cy="50" r="40" fill="none" stroke="#5c6bc0" stroke-opacity=".38" stroke-width="9"/>
      ${parts.map(([a, b, k]) => `<path d="${arc(D(a), D(Math.min(b + 0.001, a + 0.999)), 40)}" fill="none" stroke="${k === 'day' ? '#ffc83d' : '#ff8a65'}" stroke-opacity="${k === 'day' ? 1 : 0.75}" stroke-width="9"/>`).join('')}
      <g stroke="currentColor" stroke-width="1.1">${ticks}</g>
      <text x="50" y="27.4" text-anchor="middle" class="tick-l lg" dy="6.5">12</text><text x="50" y="70" text-anchor="middle" class="tick-l lg">0</text>
      ${mark}
      <g class="ndl-n"><text x="50" y="${el.show_day_length !== false ? 51 : 55}" text-anchor="middle" class="ring-val" style="font-size:${ctx.f.time(m.now).length > 5 ? 11.5 : 15}px">${U.esc(ctx.f.time(m.now))}</text></g>
      <g class="ndl-s"><text x="50" y="47.5" text-anchor="middle" class="ring-val" style="font-size:14px">${U.esc(clock(s.rise).replace(/\s.*$/, ''))}</text><text x="50" y="63.5" text-anchor="middle" class="ring-val" style="font-size:14px">${U.esc(clock(s.set).replace(/\s.*$/, ''))}</text></g>
      ${el.show_day_length !== false ? `<text x="50" y="60.5" text-anchor="middle" class="nv-rng ndl-n">${U.esc(ctx.f.duration(dayLen))}</text>` : ''}
    </svg>`;
    return html`<div class="gauge ndl">
      ${raw(svg, 'gauge-gfx')}
      <div class="gauge-info">
        <div class="ndl-t"><ha-icon icon="mdi:weather-sunset-up"></ha-icon><b>${clock(s.rise)}</b></div>
        <div class="ndl-t"><ha-icon icon="mdi:weather-sunset-down"></ha-icon><b>${clock(s.set)}</b></div>
        ${el.show_day_length !== false ? html`<div class="gi-sub nv-out">${ctx.f.duration(dayLen)}</div>` : ''}
        ${el.show_remaining !== false && rest ? html`<div class="gi-sub ndl-r">${ctx.t('w.remaining')} ${ctx.f.duration(rest)}</div>` : ''}
      </div>
    </div>`;
  };

  /* --- Mond: Mondwoche ---------------------------------------------------------------------------- */
  // Heute in der Mitte, je drei Tage davor und danach; darunter die Stelle im Mondzyklus
  const moonWeek = (el, m, ctx, o) => {
    const mo = m.moon, south = m.loc && m.loc.lat < 0;
    const cells = [-3, -2, -1, 0, 1, 2, 3].map((d) => {
      const t = new Date(m.now); t.setDate(t.getDate() + d);
      const e = d ? A.moonElongation(t) : mo.elong;
      return html`<span class="nmw-d ${d ? '' : 'on'} ${Math.abs(d) === 3 ? 'far' : ''}">${raw(`<svg viewBox="0 0 60 60" aria-hidden="true">${d ? '' : '<circle cx="30" cy="30" r="30" fill="url(#fwc-g-moonglow)" opacity=".8"/>'}${moonShape('', 30, 30, 24, e, south)}</svg>`)}<small>${d ? ctx.f.weekday(t) : ctx.t('w.today')}</small></span>`;
    });
    const f = mo.elong / 360;
    return html`<div class="nmw">
      <div class="nmw-row">${cells}</div>
      <div class="nmw-txt"><b>${ctx.t(`moon.${o.phase}`)}</b><span>${ctx.f.num(mo.illum * 100, 0)} %</span>
        ${el.show_times !== false && (mo.rise || mo.set) ? html`<span class="nmw-t">${mo.rise ? html`<ha-icon icon="mdi:arrow-up-thin"></ha-icon>${ctx.f.time(mo.rise)}` : ''}${mo.set ? html`<ha-icon icon="mdi:arrow-down-thin"></ha-icon>${ctx.f.time(mo.set)}` : ''}</span>` : ''}</div>
      ${el.show_next !== false ? html`<div class="nmw-cy"><span class="nmw-bar"><u style="width:${n1(f * 100)}%"></u><i style="left:50%"></i><b style="left:${n1(f * 100)}%"></b></span><small>${o.next}</small></div>` : ''}
    </div>`;
  };

  /* --- Verlauf: Säulen ------------------------------------------------------------------------------ */
  // Eine Säule je Stunde (bzw. Tiefst- bis Höchstwert je Tag); der blaue Fuß zeigt den Niederschlag
  const chartPillars = (el, ctx, o) => {
    const { data, X, Y, unit, daily, rain, nowI } = o;
    const w = (100 / data.length) * 0.66;
    return data.map((p, i) => {
      const top = Y(p.temp), bot = daily && U.isNum(p.low) ? Math.max(Y(p.low), top + 6) : 100;
      const c = U.tempColor(U.toC(p.temp, unit)), c2 = daily && U.isNum(p.low) ? U.tempColor(U.toC(p.low, unit)) : `color-mix(in srgb, ${c} 22%, transparent)`;
      const r = rain(p);
      return html`<i class="npl ${daily ? 'day' : ''} ${i === nowI ? 'now' : ''}" style="left:${n1(X(i))}%;top:${n1(top)}%;height:${n1(bot - top)}%;width:${w.toFixed(2)}%;background:linear-gradient(to bottom, ${c}, ${c2})"></i>
        ${r > 0 ? html`<i class="npl rain ${daily ? 'day' : ''}" style="left:${n1(X(i))}%;bottom:0;height:${n1(Math.max(2.5, r * 20))}%;width:${w.toFixed(2)}%"></i>` : ''}`;
    });
  };

  /* --- Wetterwarnungen: Karten (Zusätze zur Liste) --------------------------------------------------- */
  // Stufenanzeige (vier Felder) und Zeitbalken: wie weit die Warnung fortgeschritten ist
  const warnExtras = (w, m, level) => {
    const s = U.toDate(w.start), e = U.toDate(w.end), now = m.now.getTime();
    const f = s && e && e > s ? U.clamp((now - s) / (e - s), 0, 1) : null;
    return html`<div class="nwc">
      <span class="nwc-lv">${[1, 2, 3, 4].map(i => html`<i class="${i <= level ? 'on' : ''}"></i>`)}</span>
      ${f !== null ? html`<span class="nwc-bar"><i style="width:${n1(f * 100)}%"></i></span>` : ''}
    </div>`;
  };

  /* --- Wetterbericht: Tageskarten --------------------------------------------------------------------- */
  const reportTab = (m, ctx, key, label) => {
    const idx = { today: 0, tomorrow: 1, day3: 2 }[key];
    const t = new Date(m.now); t.setDate(t.getDate() + (idx || 0));
    const d = idx === undefined ? null : m.daily.find(f => U.sameDay(f.t, t));
    return html`<span class="nrp-ic">${d ? raw(iconSvg(d.cond, true, false)) : html`<ha-icon icon="${idx === undefined ? 'mdi:text-long' : 'mdi:calendar-blank-outline'}"></ha-icon>`}</span>
      <span class="nrp-l"><b>${label}</b>${d ? html`<small>${tFmt(ctx, d.temp, 0)}${U.isNum(d.low) ? html` <u>${tFmt(ctx, d.low, 0)}</u>` : ''}</small>` : ''}</span>`;
  };

  /* --- Regenradar: Radarschirm (Entfernungsringe) ------------------------------------------------------ */
  // kmS = Kantenlänge des Kartenausschnitts in km, k = Kartenbreite im Verhältnis zum Durchmesser des Schirms
  const radarScope = (ctx, kmS, k, imperial, anim) => {
    const unit = imperial ? 'mi' : 'km', u = imperial ? 1.609344 : 1;
    const R = kmS / (2 * k) / u; // Reichweite vom Standort bis zum Rand
    const step = [2, 5, 10, 25, 50, 100, 200, 500, 1000].filter(s => s <= R / 1.9).pop() || 1;
    let rings = '', labels = '';
    for (let d = step; d < R * 0.97; d += step) {
      const p = (d / R) * 50;
      rings += `<circle cx="50" cy="50" r="${n1(p)}"/>`;
      labels += `<span style="left:${n1(50 + p * 0.707)}%;top:${n1(50 - p * 0.707)}%">${d} ${unit}</span>`;
    }
    const comp = ctx.t('compass');
    return `<div class="nrs-over"><svg viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width=".35" stroke-opacity=".5">${rings}<path d="M50 3 V97 M3 50 H97" stroke-dasharray="1 1.6"/></g></svg>
      ${anim ? '<div class="nrs-sweep"></div>' : ''}<div class="nrs-lab">${labels}</div>
      <b style="left:50%;top:3%">${U.esc(comp[0])}</b><b style="left:97%;top:50%">${U.esc(comp[4])}</b><b style="left:50%;top:97%">${U.esc(comp[8])}</b><b style="left:3%;top:50%">${U.esc(comp[12])}</b></div>`;
  };

  const styles = css`
    /* --- Weitere Ansichten (v2.7) ------------------------------------------------------------- */
    .nv-glow { position: absolute; inset: 0; pointer-events: none; border-radius: inherit;
      background: radial-gradient(120% 95% at 50% 100%, color-mix(in srgb, var(--vc) 13%, transparent), transparent 72%); }
    .style-none > .nv-glow, .style-flat > .nv-glow { display: none; }
    .nv-glow ~ .fwc-head { position: relative; }
    .nv-cat { color: color-mix(in srgb, var(--vc) 72%, var(--primary-text-color)); font-weight: 600; }
    .nv-rng { font-size: 7.4px; fill: var(--secondary-text-color); font-variant-numeric: tabular-nums; }
    /* kleine Schrift im Ring nur, wenn der Ring groß genug ist – sonst steht der Wert daneben */
    .nv-out, .lg { display: none; }
    @container (min-height: 170px) { .lg { display: inline; } }
    @container (max-height: 169px) { .ndl .nv-rng { display: none; } }
    @container (max-height: 169px) and (min-aspect-ratio: 7/5) and (min-height: 80px) { .nv-out { display: block; } }
    @container (max-aspect-ratio: 7/5) { .nuv .ring { height: min(66cqh, 94cqw); } }
    .gi-sub b { color: var(--primary-text-color); font-weight: 500; }

    /* Titel als Uhr */
    .nck { display: flex; flex-direction: column; justify-content: center; gap: clamp(3px, 8cqh, 10px); height: 100%; }
    .nck-row { display: flex; align-items: center; gap: clamp(10px, 3cqw, 18px); min-width: 0; }
    .nck.a-center .nck-row { justify-content: center; } .nck.a-right .nck-row { flex-direction: row-reverse; text-align: right; }
    .nck-time { font-size: calc(clamp(22px, min(60cqh, 14cqw), 60px) * var(--fwc-scale, 1)); font-weight: 300; line-height: 1; letter-spacing: -.02em; font-variant-numeric: tabular-nums; white-space: nowrap; flex-shrink: 0; }
    .nck-time small { font-size: .42em; margin-left: .15em; font-weight: 400; color: var(--secondary-text-color); }
    .nck-txt { min-width: 0; flex: 1; } .nck.a-center .nck-txt { flex: 0 1 auto; }
    .nck-title { font-size: calc(clamp(13px, 27cqh, 20px) * var(--fwc-scale, 1)); font-weight: 500; line-height: 1.2; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .nck-date { font-size: calc(clamp(11px, 21cqh, 14px) * var(--fwc-scale, 1)); color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .nck-day { position: relative; height: 3px; border-radius: 2px; flex-shrink: 0; background: color-mix(in srgb, #5c6bc0 34%, transparent); }
    .nck-day i { position: absolute; top: 0; bottom: 0; border-radius: 2px; background: linear-gradient(90deg, #ff8a65, #ffc83d 25%, #ffc83d 75%, #ff8a65); }
    .nck-day b { position: absolute; top: 50%; width: 9px; height: 9px; border-radius: 50%; transform: translate(-50%, -50%); background: var(--primary-text-color); border: 2px solid var(--fwc-tile-solid); box-sizing: border-box; }
    @container (max-width: 240px) { .nck-date { display: none; } .nck .hdr-cond { display: none; } }
    @container (max-width: 130px) { .nck-txt { display: none; } }

    .tring { height: 100%; }

    /* Min / Max als Tageskurve */
    .mm.cv { align-items: center; }
    .mc { position: relative; flex: 1; align-self: stretch; min-width: 40px; }
    .mc svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
    .mc i { position: absolute; width: 11px; height: 11px; border-radius: 50%; transform: translate(-50%, -50%); background: var(--primary-text-color); border: 2px solid var(--fwc-tile-solid); box-sizing: border-box; }
    .mc em, .mc-x { display: none; }
    @container (min-height: 150px) { .mm.cv .mc { margin-bottom: 18px; } .mc-x { position: absolute; left: 0; right: 0; top: calc(100% + 4px); display: flex; justify-content: space-between; font-weight: 400; color: var(--secondary-text-color); } .mc-x small { font-size: calc(10.5px * var(--fwc-scale, 1)); } }
    @container (min-height: 96px) {
      .mm.cv { grid-template-rows: auto minmax(0, 1fr); align-content: stretch; row-gap: 6px; }
      .mm.cv .mc { grid-area: bar; }
      .mm.cv .mc i { width: 13px; height: 13px; }
      .mc em { display: block; position: absolute; bottom: calc(100% + 4px); left: 50%; transform: translateX(-50%); font-style: normal; white-space: nowrap; font-size: calc(12px * var(--fwc-scale, 1)); font-weight: 600;
        padding: 1px 6px; border-radius: 8px; background: var(--fwc-tile-solid); color: var(--primary-text-color); box-shadow: 0 1px 4px rgba(0, 0, 0, .2); }
      .mc em.b { bottom: auto; top: calc(100% + 4px); } .mc em.l { left: 0; transform: none; } .mc em.r { left: auto; right: 0; transform: none; }
    }

    /* Regenverlauf */
    .nrst { --rb: #42a5f5; display: flex; flex-direction: column; gap: 10px; height: 100%; container-type: size; }
    .nrb-g { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; flex: 1 1 0; min-height: 0; }
    .nrst.n3 .nrb-g { grid-template-columns: repeat(3, minmax(0, 1fr)); } .nrst.n2 .nrb-g { grid-template-columns: repeat(2, minmax(0, 1fr)); } .nrst.n1 .nrb-g { grid-template-columns: minmax(0, 1fr); }
    .nrb-t { all: unset; box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr) 9px; grid-template-rows: minmax(0, 1fr) auto; gap: 3px 5px; align-content: center; min-width: 0; min-height: 0; padding: 7px 9px 6px; border-radius: 7px; cursor: pointer; overflow: hidden;
      background: color-mix(in srgb, var(--primary-text-color) 5%, transparent); border: 1px solid transparent; transition: background .2s, border-color .2s; }
    .nrb-t:hover { background: color-mix(in srgb, var(--rb) 11%, transparent); } .nrb-t:focus-visible { outline: 2px solid var(--rb); outline-offset: -2px; }
    .nrst.ch .nrb-t.on { background: color-mix(in srgb, var(--rb) 15%, transparent); border-color: color-mix(in srgb, var(--rb) 55%, transparent); }
    .nrb-x { min-width: 0; display: flex; flex-direction: column; justify-content: center; gap: 1px; }
    .nrb-p { grid-column: 1 / -1; display: flex; justify-content: space-between; gap: 4px; min-width: 0; font-variant-numeric: tabular-nums; } .nrb-p em { font-style: normal; min-width: 0; overflow: hidden; text-overflow: ellipsis; } .nrb-p span { flex-shrink: 0; color: var(--primary-text-color); }
    .nrb-n, .nrb-p { font-size: calc(11px * var(--fwc-scale, 1)); line-height: 1.25; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .nrb-x b { font-size: calc(clamp(15px, min(5cqw, 17cqh), 25px) * var(--fwc-scale, 1)); font-weight: 600; line-height: 1.15; white-space: nowrap; font-variant-numeric: tabular-nums; letter-spacing: -.01em; }
    .nrb-p { font-size: calc(clamp(9.5px, 2.5cqw, 11.5px) * var(--fwc-scale, 1)); }
    .nrb-x b small { font-size: max(.5em, 9px); font-weight: 500; margin-left: .2em; color: var(--secondary-text-color); }
    .nrb-tube { position: relative; max-height: 90px; align-self: stretch; margin-top: auto; height: 100%; border-radius: 5px; background: color-mix(in srgb, var(--primary-text-color) 11%, transparent); }
    .nrb-tube i { position: absolute; left: 0; right: 0; bottom: 0; border-radius: 5px; background: linear-gradient(to bottom, #6cc4ff, #1e88e5); }
    .nrst.anim .nrb-tube i { transition: height .8s cubic-bezier(.2, .8, .3, 1); }
    .nrb-tube u { position: absolute; left: -3px; right: -3px; height: 2px; margin-bottom: -1px; border-radius: 1px; background: var(--primary-text-color); box-shadow: 0 0 0 1px var(--fwc-tile-solid, var(--card-background-color)); }
    .nrb-c { flex: 1.35 1 0; min-height: 0; display: flex; flex-direction: column; }
    .nrb-h { display: flex; justify-content: space-between; gap: 8px; font-size: calc(11.5px * var(--fwc-scale, 1)); line-height: 1.3; color: var(--secondary-text-color); white-space: nowrap; margin-bottom: 7px; }
    .nrb-h u { display: inline-block; width: 8px; height: 8px; margin-right: 4px; border-radius: 2px; background: #42a5f5; } .nrb-h u.old { margin-left: 10px; background: color-mix(in srgb, var(--primary-text-color) 28%, transparent); }
    .nrb-b i.gap { background: none !important; }
    .nrb-h > span:first-child { font-weight: 500; color: var(--primary-text-color); } .nrb-best { display: inline-flex; align-items: center; min-width: 0; overflow: hidden; text-overflow: ellipsis; } .nrb-best ha-icon { --mdc-icon-size: 1.2em; color: var(--rb); }
    .nrb-plot { position: relative; flex: 1; min-height: 20px; display: flex; align-items: flex-end; gap: 4px; border-bottom: 1px solid var(--divider-color); }
    .nrb-b { position: relative; flex: 1 1 0; min-width: 0; height: 100%; display: flex; align-items: flex-end; justify-content: center; gap: 2px; }
    .nrb-b i { flex: 1 1 0; max-width: 26px; border-radius: 3px 3px 0 0; background: color-mix(in srgb, var(--rb) 50%, transparent); }
    .nrb-b.now i:not(.old) { background: linear-gradient(to bottom, #6cc4ff, #1e88e5); } .nrb-c.two .nrb-b i:not(.old) { background: linear-gradient(to bottom, #6cc4ff, #1e88e5); }
    .nrb-b i.old { background: color-mix(in srgb, var(--primary-text-color) 20%, transparent); }
    .nrb-b.na::after { content: ''; position: absolute; left: 50%; bottom: 3px; width: 3px; height: 3px; margin-left: -1.5px; border-radius: 50%; background: var(--divider-color); }
    .nrb-avg { position: absolute; left: 0; right: 0; height: 0; border-top: 1px dashed color-mix(in srgb, var(--primary-text-color) 45%, transparent); z-index: 1; pointer-events: none; }
    .nrb-avg span { position: absolute; left: 0; bottom: 1px; font-size: calc(10px * var(--fwc-scale, 1)); line-height: 1.2; padding: 0 4px; border-radius: 3px; color: var(--primary-text-color); background: color-mix(in srgb, var(--fwc-tile-solid, var(--card-background-color)) 78%, transparent); font-variant-numeric: tabular-nums; }
    .nrb-ax { display: flex; gap: 4px; margin-top: 3px; font-size: calc(10.5px * var(--fwc-scale, 1)); line-height: 1.2; color: var(--secondary-text-color); }
    .nrb-ax span { flex: 1 1 0; min-width: 0; text-align: center; white-space: nowrap; overflow: hidden; } .nrb-ax .now { font-weight: 600; color: var(--primary-text-color); }
    @container (max-width: 330px) { .nrst:not(.n1) .nrb-g, .nrst.n3 .nrb-g { grid-template-columns: repeat(2, minmax(0, 1fr)); } .nrb-g { flex: 1.5 1 0; } .nrb-x b { font-size: calc(clamp(14px, min(8cqw, 11cqh), 22px) * var(--fwc-scale, 1)); } .nrb-p { font-size: calc(10.5px * var(--fwc-scale, 1)); }
      .nrb-plot, .nrb-ax { gap: 2px; } .nrb-c.c14 .nrb-ax span:nth-child(odd), .nrb-c.c12 .nrb-ax span:nth-child(even) { visibility: hidden; } .nrb-c.c12 .nrb-ax span, .nrb-c.c14 .nrb-ax span { overflow: visible; } .nrb-best { display: none; } }
    @container (max-width: 330px) and (max-height: 235px) { .nrb-c { display: none; } .nrst.ch .nrb-t.on { background: color-mix(in srgb, var(--primary-text-color) 5%, transparent); border-color: transparent; } }
    /* sehr klein: vier schlichte Zeilen statt Kacheln */
    @container (max-width: 330px) and (max-height: 105px) { .nrst:not(.n1) .nrb-g, .nrst.n3 .nrb-g { grid-template-columns: minmax(0, 1fr); gap: 2px; } .nrb-p, .nrb-tube { display: none; } .nrb-t { grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, 1fr); padding: 0 6px; border-radius: 4px; }
      .nrb-x { flex-direction: row; align-items: center; justify-content: space-between; } .nrb-x b { font-size: calc(13px * var(--fwc-scale, 1)); } }
    @container (min-width: 331px) and (max-height: 145px) { .nrb-c { display: none; } .nrst.ch .nrb-t.on { background: color-mix(in srgb, var(--primary-text-color) 5%, transparent); border-color: transparent; } }
    @container (max-height: 62px) { .nrb-p { display: none; } .nrb-t { padding: 3px 7px; } }
    .nrl { display: flex; flex-direction: column; height: 100%; container-type: size; }
    .nrl-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; min-width: 0; flex-shrink: 0; }
    .nrl .pr-val { font-size: calc(clamp(18px, 26cqh, 32px) * var(--fwc-scale, 1)); }
    .nrl-sub { white-space: nowrap; font-size: calc(11.5px * var(--fwc-scale, 1)); color: var(--secondary-text-color); }
    .nrl-r { min-width: 0; text-align: right; display: flex; flex-direction: column; align-items: flex-end; gap: 1px; }
    .nrl-txt { font-weight: 600; font-size: calc(clamp(12px, 14cqh, 15px) * var(--fwc-scale, 1)); line-height: 1.25; color: color-mix(in srgb, #42a5f5 72%, var(--primary-text-color)); }
    .nrl-pop { display: inline-flex; align-items: center; gap: 3px; font-size: calc(12px * var(--fwc-scale, 1)); color: var(--secondary-text-color); white-space: nowrap; }
    .nrl-pop ha-icon { --mdc-icon-size: 1.15em; }
    .nrl-plot { position: relative; flex: 1; min-height: 0; margin-top: 4px; }
    .nrl-plot svg { position: absolute; inset: 0; width: 100%; height: 100%; }
    .nrl-drops i { position: absolute; top: 0; width: 1.6px; overflow: hidden; }
    .nrl-drops i::before { content: ''; position: absolute; left: 0; top: 45%; width: 1.6px; height: 7px; border-radius: 1px; background: #42a5f5; opacity: .55; }
    .nrl-drops i.sn { width: 4px; } .nrl-drops i.sn::before { width: 4px; height: 4px; border-radius: 50%; background: #90caf9; }
    .nrl-plot.anim .nrl-drops i::before { animation: fwc-nrl 1.5s linear var(--d) infinite; }
    .nrl-plot.anim .nrl-drops i.sn::before { animation-duration: 3.6s; }
    @keyframes fwc-nrl { from { top: -8px; opacity: 0; } 20%, 80% { opacity: .75; } to { top: 100%; opacity: 0; } }
    .nrl-max { position: absolute; transform: translate(-50%, -125%); white-space: nowrap; font-size: calc(11px * var(--fwc-scale, 1)); font-weight: 600; font-variant-numeric: tabular-nums; padding: 0 5px; border-radius: 7px; background: color-mix(in srgb, var(--fwc-tile-solid) 82%, transparent); }
    .nrl-x { display: flex; justify-content: space-between; flex-shrink: 0; font-size: calc(10.5px * var(--fwc-scale, 1)); color: var(--secondary-text-color); border-top: 1px solid var(--divider-color); padding-top: 2px; }
    @container (max-height: 92px) { .nrl-x, .nrl-max { display: none; } .nrl-plot { border-bottom: 1px solid var(--divider-color); } }
    @container (max-width: 180px) { .nrl-pop { display: none; } }

    /* Solarmodul */
    .nsp { display: flex; flex-direction: column; justify-content: center; height: 100%; gap: 6px; container-type: size; }
    .nsp-top { display: flex; align-items: center; gap: clamp(8px, 4cqw, 16px); min-width: 0; flex-shrink: 0; }
    .nsp-svg { height: min(74px, 62cqh, 30cqw); width: auto; flex-shrink: 0; color: var(--primary-text-color); overflow: visible; }
    .nsp .sol-val { font-size: calc(clamp(18px, 26cqh, 32px) * var(--fwc-scale, 1)); }
    .nsp-sum b { white-space: nowrap; }
    .nsp-shine { animation: fwc-nsp 6s ease-in-out infinite; }
    @keyframes fwc-nsp { 0%, 35% { transform: translateX(0); } 75%, 100% { transform: translateX(140px); } }
    .nsp-bars { flex: 1 1 40px; max-height: 96px; min-height: 0; display: flex; align-items: flex-end; gap: 3px; }
    .nsp-bars i { flex: 1; min-width: 2px; max-width: 44px; border-radius: 3px; background: linear-gradient(to bottom, #ffc83d, #ffa000); opacity: .85; }
    .nsp-bars i.past { opacity: .35; } .nsp-bars i.now { opacity: 1; box-shadow: 0 0 0 1.5px var(--fwc-tile-solid), 0 0 0 2.5px #ffc83d; }
    @container (max-height: 95px) { .nsp-bars { display: none; } .nsp-svg { height: min(90cqh, 32cqw); } }
    @container (max-width: 180px) { .nsp-sum { display: none; } }
    @container (max-height: 48px) { .nsp-sum { display: none; } .nsp .sol-val { font-size: calc(18px * var(--fwc-scale, 1)); } }

    /* Pollen als Ringe */
    .npo { --c: var(--n); --rh: 54cqh; display: grid; grid-template-columns: repeat(var(--c), minmax(0, 1fr)); gap: 6px 4px; align-content: space-evenly; height: 100%; container-type: size; overflow: hidden; }
    .npo-it { display: flex; flex-direction: column; align-items: center; min-width: 0; line-height: 1.2; }
    .npo-ring { position: relative; width: clamp(30px, min(var(--rh), 62cqw / var(--c)), 72px); aspect-ratio: 1; display: flex; align-items: center; justify-content: center; color: var(--primary-text-color); }
    .npo-ring svg { position: absolute; inset: 0; width: 100%; height: 100%; }
    .npo-ring ha-icon { --mdc-icon-size: 46%; width: 46%; height: 46%; color: color-mix(in srgb, var(--vc) 80%, var(--primary-text-color)); }
    .npo-ring em { position: absolute; right: -6px; top: -4px; width: 9px; height: 9px; border-radius: 50%; border: 2px solid var(--fwc-tile-solid); }
    .npo-name { max-width: 100%; margin-top: 3px; font-size: calc(12px * var(--fwc-scale, 1)); font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .npo-lvl { max-width: 100%; font-size: calc(11px * var(--fwc-scale, 1)); color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

    @container (max-aspect-ratio: 5/2) { .npo.many { --c: var(--n2); --rh: 27cqh; } }
    @container (max-aspect-ratio: 1/1) { .npo.many { --c: var(--n3); --rh: 17cqh; } }
    @container (max-width: 130px) { .npo.npo { --c: 1; --rh: 30px; } .npo-it { flex-direction: row; gap: 7px; } .npo-lvl { display: none; } .npo-name { margin: 0; } }
    @container (max-height: 80px) { .npo-lvl { display: none; } }
    @container (max-height: 46px) { .npo-name { display: none; } .npo { --rh: 92cqh; } }

    /* Messwert im Ring */
    .nvr-ring { position: relative; width: clamp(34px, 100cqh, 44px); aspect-ratio: 1; flex-shrink: 0; display: flex; align-items: center; justify-content: center; color: var(--primary-text-color); }
    .nvr-ring svg { position: absolute; inset: 0; width: 100%; height: 100%; }
    .nvr-ring ha-icon { --mdc-icon-size: 19px; color: var(--vc); }
    .nvr-ring b { display: none; font-size: calc(12.5px * var(--fwc-scale, 1)); font-weight: 600; font-variant-numeric: tabular-nums; letter-spacing: -.02em; }
    .vals .nvr-ring { width: 34px; } .vals .nvr-ring ha-icon { --mdc-icon-size: 16px; }
    @container (min-height: 90px) { .fwc-body > .nvr { flex-direction: column; justify-content: center; text-align: center; gap: 6px; } .fwc-body > .nvr .tile-txt { align-items: center; max-width: 100%; }
      .fwc-body > .nvr .nvr-ring { width: min(56cqh, 60cqw, 96px); } .fwc-body > .nvr .nvr-ring ha-icon { --mdc-icon-size: clamp(20px, 24cqh, 38px); } }
    @container (max-width: 90px) and (max-height: 89px) { .nvr { justify-content: center; } .nvr .tile-txt, .nvr-ring ha-icon { display: none; } .nvr .nvr-ring { width: min(100cqh, 100cqw, 46px); } .nvr-ring b { display: block; } }

    /* Entität als Taste */
    .nbt { display: flex; align-items: center; gap: 10px; height: 100%; min-width: 0; --bc: var(--state-active-color, var(--amber-color, #ffc107)); }
    .nbt-bg { position: absolute; inset: -40px; pointer-events: none; transition: background-color .25s; }
    .nbt.on .nbt-bg { background: color-mix(in srgb, var(--bc) 17%, transparent); }
    .style-none .nbt-bg, .style-flat .nbt-bg { display: none; }
    .nbt-ic { position: relative; width: 38px; height: 38px; border-radius: 13px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; transition: background-color .25s, color .25s;
      background: color-mix(in srgb, var(--primary-text-color) 9%, transparent); color: var(--secondary-text-color); }
    .nbt-ic ha-icon, .nbt-ic ha-state-icon { --mdc-icon-size: 22px; }
    .nbt.on .nbt-ic { background: var(--bc); color: #2b2100; }
    .nbt-txt { position: relative; flex: 1; min-width: 0; display: flex; flex-direction: column; line-height: 1.25; }
    .nbt-txt b, .nbt-txt small { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .nbt-txt b { font-weight: 500; font-size: calc(14px * var(--fwc-scale, 1)); } .nbt-txt small { font-size: calc(12px * var(--fwc-scale, 1)); color: var(--secondary-text-color); }
    .nbt-sw { position: relative; width: 34px; height: 20px; border-radius: 10px; flex-shrink: 0; background: color-mix(in srgb, var(--primary-text-color) 18%, transparent); transition: background-color .25s; }
    .nbt-sw i { position: absolute; left: 3px; top: 3px; width: 14px; height: 14px; border-radius: 50%; background: #fff; box-shadow: 0 1px 2px rgba(0, 0, 0, .3); transition: left .25s; }
    .nbt.on .nbt-sw { background: var(--bc); } .nbt.on .nbt-sw i { left: 17px; }
    @container (max-width: 150px) { .nbt-sw { display: none; } }
    @container (max-width: 90px) and (max-height: 79px) { .nbt-txt { display: none; } .nbt { justify-content: center; } }
    @container (min-height: 80px) {
      .nbt { display: grid; grid-template-columns: auto 1fr; grid-template-rows: auto 1fr; align-items: start; gap: 6px; }
      .nbt-ic { width: clamp(38px, 40cqh, 56px); height: clamp(38px, 40cqh, 56px); } .nbt-ic ha-icon, .nbt-ic ha-state-icon { --mdc-icon-size: clamp(22px, 23cqh, 32px); }
      .nbt-sw { grid-column: 2; grid-row: 1; justify-self: end; } .nbt-txt { grid-column: 1 / -1; grid-row: 2; align-self: end; }
      .nbt-txt b { font-size: calc(clamp(14px, 14cqh, 17px) * var(--fwc-scale, 1)); }
    }

    /* Sonnenstand als Horizont */
    .nhz { display: flex; flex-direction: column; height: 100%; min-height: 0; }
    .nhz-plot { position: relative; flex: 1; min-height: 0; border-radius: 10px; overflow: hidden; }
    .nhz-sky { position: absolute; inset: 0; opacity: .17; }
    .nhz-plot svg { position: absolute; inset: 0; width: 100%; height: 100%; color: var(--primary-text-color); }
    .nhz-sun { position: absolute; width: 14px; height: 14px; border-radius: 50%; transform: translate(-50%, -50%); box-sizing: border-box; border: 2.5px solid #7986cb; background: var(--fwc-tile-solid); }
    .nhz-sun.up { width: 22px; height: 22px; border: 0; background: radial-gradient(circle at 40% 38%, #fff6c2, #ffd54a 50%, #ffa000); box-shadow: 0 0 14px 5px rgba(255, 193, 7, .5); }
    .nhz-moon { position: absolute; width: 22px; height: 22px; transform: translate(-50%, -50%); }
    .nhz-noon { position: absolute; transform: translate(-50%, -150%); font-size: calc(11px * var(--fwc-scale, 1)); font-weight: 600; color: var(--secondary-text-color); }
    .nhz-noon.hi { transform: translate(18px, -60%); } .nhz-t.top { transform: translate(-50%, calc(-100% - 5px)); }
    .nhz-t { position: absolute; transform: translate(-50%, 6px); display: inline-flex; align-items: center; gap: 3px; white-space: nowrap; font-size: calc(clamp(12px, 6cqh, 15px) * var(--fwc-scale, 1)); font-weight: 500; font-variant-numeric: tabular-nums; }
    .nhz-t ha-icon { --mdc-icon-size: 1.25em; color: #ff8a65; }
    .nhz-x { position: relative; height: 16px; flex-shrink: 0; font-size: calc(10.5px * var(--fwc-scale, 1)); color: var(--secondary-text-color); }
    .nhz-x span { position: absolute; top: 3px; transform: translateX(-50%); white-space: nowrap; } .nhz-x span:first-child { transform: none; } .nhz-x span:last-child { transform: translateX(-100%); }
    .nhz .dome-info { justify-content: center; padding-top: 2px; }

    /* Sonnenzeiten als Tagesuhr */
    .ndl .gauge-info { display: flex; flex-direction: column; gap: clamp(2px, 4cqh, 8px); }
    .ndl-t { display: flex; align-items: center; gap: 5px; font-size: calc(clamp(13px, 11cqh, 18px) * var(--fwc-scale, 1)); white-space: nowrap; }
    .ndl-t b { font-weight: 500; font-variant-numeric: tabular-nums; } .ndl-t ha-icon { --mdc-icon-size: 1.3em; color: var(--fwc-accent); }
    .ndl-s { display: none; }
    @container (max-aspect-ratio: 7/5) { .ndl .gauge-info { flex-direction: row; gap: clamp(6px, 4cqw, 12px); } .ndl-t { gap: 3px; font-size: calc(clamp(11px, min(11cqh, 6.4cqw), 18px) * var(--fwc-scale, 1)); } .ndl .gi-sub { display: none; } }
    @container (max-height: 120px) and (max-aspect-ratio: 7/5) { .ndl .gauge-info, .ndl-n { display: none; } .ndl-s { display: inline; } }

    /* Mondwoche */
    .nmw { display: flex; flex-direction: column; justify-content: space-evenly; height: 100%; gap: 3px; container-type: size; }
    .nmw-row { display: flex; align-items: flex-end; justify-content: space-between; min-height: 0; }
    .nmw-d { display: flex; flex-direction: column; align-items: center; gap: 2px; flex: 1; min-width: 0; opacity: .62; }
    .nmw-d svg { width: min(28cqh, 11cqw, 44px); height: auto; overflow: visible; }
    .nmw-d small { font-size: calc(10.5px * var(--fwc-scale, 1)); color: var(--secondary-text-color); white-space: nowrap; }
    .nmw-d.on { opacity: 1; flex: 1.7; } .nmw-d.on svg { width: min(50cqh, 22cqw, 84px); } .nmw-d.on small { color: var(--primary-text-color); font-weight: 600; } .nmw-d.far { opacity: .38; }
    .nmw-txt { display: flex; align-items: baseline; justify-content: center; gap: 8px; min-width: 0; white-space: nowrap; font-size: calc(clamp(11.5px, 12cqh, 14px) * var(--fwc-scale, 1)); color: var(--secondary-text-color); font-variant-numeric: tabular-nums; }
    .nmw-txt b { font-weight: 600; color: var(--primary-text-color); overflow: hidden; text-overflow: ellipsis; } .nmw-t ha-icon { --mdc-icon-size: 1.1em; vertical-align: -.18em; }
    .nmw-cy { display: flex; align-items: center; gap: 10px; font-size: calc(11px * var(--fwc-scale, 1)); color: var(--secondary-text-color); white-space: nowrap; }
    .nmw-bar { position: relative; flex: 1; height: 4px; border-radius: 2px; background: color-mix(in srgb, var(--primary-text-color) 12%, transparent); }
    .nmw-bar u { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 2px; background: linear-gradient(90deg, #7986cb55, #cfd8f5); }
    .nmw-bar i { position: absolute; top: -2px; width: 8px; height: 8px; margin-left: -4px; border-radius: 50%; background: #d9b95c; }
    .nmw-bar b { position: absolute; top: 50%; width: 10px; height: 10px; border-radius: 50%; transform: translate(-50%, -50%); background: var(--primary-text-color); border: 2px solid var(--fwc-tile-solid); box-sizing: border-box; }
    @container (max-height: 105px) { .nmw-cy { display: none; } }
    @container (max-width: 250px) { .nmw-t { display: none; } }
    @container (max-width: 190px) { .nmw-d.far { display: none; } .nmw-d svg { width: min(28cqh, 14cqw); } .nmw-d.on svg { width: min(50cqh, 29cqw); } }
    @container (max-height: 60px) { .nmw-txt { display: none; } }

    /* Verlauf als Säulen */
    .npl { position: absolute; transform: translateX(-50%); max-width: 26px; min-width: 3px; border-radius: 6px 6px 2px 2px; opacity: .8; }
    .npl.day { border-radius: 9px; opacity: .92; } .npl.now { opacity: 1; box-shadow: 0 0 0 1.5px var(--primary-text-color); }
    .npl.rain { background: var(--fwc-rain, #42a5f5); border-radius: 3px 3px 2px 2px; opacity: .9; }

    .ch.pl .ch-v.first { transform: translate(-32%, -135%); }
    .ch.pl.day .ch-x > span { transform: translateX(-50%); }

    /* Warnungen als Karten */
    .wn.cards { gap: 8px; }
    .wn.cards .wn-it { align-items: flex-start; gap: 12px; padding: 10px 12px; border-radius: 14px; background: linear-gradient(115deg, color-mix(in srgb, var(--wc) 34%, transparent), color-mix(in srgb, var(--wc) 9%, transparent)); }
    .wn.cards .wn-ic { width: 38px; height: 38px; margin: 0; border-radius: 12px; display: flex; align-items: center; justify-content: center; filter: none; background: var(--wc); color: #1d1d1d; }
    .wn.cards .wn-h { font-weight: 600; }
    .nwc { display: flex; align-items: center; gap: 10px; margin-top: 6px; }
    .nwc-lv { display: flex; gap: 3px; } .nwc-lv i { width: 14px; height: 5px; border-radius: 3px; background: color-mix(in srgb, var(--primary-text-color) 16%, transparent); } .nwc-lv i.on { background: var(--wc); }
    .nwc-bar { position: relative; flex: 1; height: 5px; border-radius: 3px; overflow: hidden; background: color-mix(in srgb, var(--primary-text-color) 12%, transparent); }
    .nwc-bar i { position: absolute; left: 0; top: 0; bottom: 0; background: color-mix(in srgb, var(--wc) 70%, var(--primary-text-color)); }
    @container (max-height: 60px) { .nwc { display: none; } .wn.cards .wn-it { padding: 2px 6px; align-items: center; } .wn.cards .wn-ic { width: 28px; height: 28px; border-radius: 9px; --mdc-icon-size: 18px; } .wn.cards .wn-h { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } }

    /* Wetterbericht mit Tageskarten */
    .rep.cards .rep-tabs { gap: 6px; }
    .rep.cards .rep-tabs button { flex: 1 1 0; min-width: max-content; display: flex; align-items: center; justify-content: center; gap: 7px; padding: 6px 10px; border-radius: 12px; border-color: transparent; background: color-mix(in srgb, var(--primary-text-color) 6%, transparent); text-align: left; }
    .rep.cards .rep-tabs button.on { background: color-mix(in srgb, var(--fwc-accent) 20%, transparent); border-color: color-mix(in srgb, var(--fwc-accent) 55%, transparent); }
    .nrp-ic { display: flex; width: 26px; justify-content: center; } .nrp-ic svg { width: 26px; height: 26px; overflow: visible; } .nrp-ic ha-icon { --mdc-icon-size: 20px; }
    .nrp-l { display: flex; flex-direction: column; line-height: 1.2; } .nrp-l b { font-weight: 500; }
    .nrp-l small { font-size: 1em; color: var(--primary-text-color); font-variant-numeric: tabular-nums; } .nrp-l u { text-decoration: none; color: var(--secondary-text-color); }
    .rep.cards .rep-head { font-size: calc(clamp(15px, 7.5cqh, 21px) * var(--fwc-scale, 1)); }
    @container (max-width: 360px) { .rep.cards .nrp-ic { display: none; } .rep.cards .rep-tabs button { padding: 5px 8px; } }

    /* Radar als Radarschirm */
    .rad.scope { background: transparent; }
    .nrs { position: absolute; left: 50%; top: 50%; width: calc(min(100cqw, 100cqh) - 12px); aspect-ratio: 1; transform: translate(-50%, -50%); border-radius: 50%; overflow: hidden;
      background: color-mix(in srgb, var(--primary-text-color) 8%, var(--fwc-tile-solid)); box-shadow: 0 0 0 1.5px color-mix(in srgb, var(--primary-text-color) 28%, transparent), 0 4px 18px rgba(0, 0, 0, .25); }
    .nrs-over { position: absolute; inset: 0; color: var(--nrs-c); pointer-events: none; }
    .nrs.dark { --nrs-c: #fff; --nrs-b: rgba(0, 0, 0, .5); } .nrs.light { --nrs-c: #263238; --nrs-b: rgba(255, 255, 255, .72); }
    .nrs-over svg { position: absolute; inset: 0; width: 100%; height: 100%; }
    .nrs-over > b { position: absolute; transform: translate(-50%, -50%); font-size: calc(11px * var(--fwc-scale, 1)); font-weight: 600; } .nrs-over > b:nth-of-type(1) { margin-top: 6px; } .nrs-over > b:nth-of-type(2) { margin-left: -6px; } .nrs-over > b:nth-of-type(3) { margin-top: -6px; } .nrs-over > b:nth-of-type(4) { margin-left: 6px; }
    .nrs-lab span { position: absolute; transform: translate(-50%, -50%); font-size: calc(9.5px * var(--fwc-scale, 1)); line-height: 1.3; padding: 0 4px; border-radius: 5px; background: var(--nrs-b); white-space: nowrap; }
    .nrs-sweep { position: absolute; inset: 0; border-radius: 50%; background: conic-gradient(from 0deg, transparent 78%, color-mix(in srgb, var(--fwc-accent) 38%, transparent)); animation: fwc-spin 7s linear infinite; }
    @container (max-height: 170px) { .nrs-lab span:not(:last-child) { display: none; } }
    .rad.scope .rad-attr { border-radius: 6px; font-size: 8.5px; }
  `;

  return {
    glow, ringFill, header, temperature, minmaxCurve, rainLine, uvSun, solarPanel, pollenRings, valueRing, metricRing, sensorButton, sunHorizon, sunDial, moonWeek,
    rainStats, chartPillars, warnExtras, reportTab, radarScope, styles,
  };
};
