/**
 * vegetable-garden-card / vegetable-garden-mini-card: the vegetable garden bed by bed, illustrated. The season calendar
 * of the crops sown or planted (sow, grow, harvest month by month), the care to do (a to-do list of Home Assistant) and
 * the harvest log, with the beds drawn in the header as they grow.
 * https://github.com/juju35/ha-vegetable-garden-card
 */

// The badge's icon (its colour is the state's).
const VG_ICON = "mdi:sprout";
// The open items of the to-do list are fetched again every 10 minutes (and when the list changes).
const VG_REFRESH = 10 * 60 * 1000;
const VG_DAY = 24 * 3.6e6;
// One loop of the banner's animation (s): the drops fall from the watering can.
const VG_LOOP = 1.6;

// The Intl formats, made once per language and options (a render formats many numbers and dates).
const vgIntlCache = new Map();
const vgIntl = (Kind, lang, opts) => {
  const key = `${Kind.name}|${lang}|${JSON.stringify(opts)}`;
  if (!vgIntlCache.has(key)) vgIntlCache.set(key, new Kind(lang, opts));
  return vgIntlCache.get(key);
};

// ── Banner ───────────────────────────────────────────────────────────────────
// The illustrated header's scene: 230 × 80, drawn to the banner's right edge. A picket fence and a sunflower behind,
// three raised plank beds (the first three beds of the config), each showing its first crop as it grows this month —
// bare soil, sprouts, young plants, then grown plants bearing their colour: fruiting plants in their cages, root crops'
// tops, lettuce-like heads — with a plant label, and the watering can. A dry bed's soil is lighter; when the garden
// needs watering, drops fall from the can. By night (the dark theme) the scene is dimmed.
const vgScene = ({ night, beds, water, animate, uid }) => {
  const g = (id, a, b) => `<linearGradient id="${id}${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  let s = `<defs>${g("vp", "#a8774a", "#86583a")}${g("vs", "#5c3d25", "#4a3020")}${g("vd", "#a88864", "#8f7050")}${g("vc", "#c9d1da", "#8e98a5")}</defs>`;
  // The picket fence, with its two rails.
  s += '<path d="M0 54 H230 M0 62 H230" stroke="#cdb48e" stroke-width="1.6"/>';
  for (let x = 4; x < 228; x += 13) s += `<path d="M${x} 70 V50 L${x + 2} 47.5 L${x + 4} 50 V70 Z" fill="#e8dcc6" stroke="#cdb48e" stroke-width=".5"/>`;
  // The sunflower.
  s += '<path d="M14 80 V36" stroke="#5c8f3a" stroke-width="1.6"/><path d="M14 58 q-6 -2 -8 -6 q6 0 8 4 M14 50 q6 -2 8 -6 q-6 0 -8 4" fill="#6aa63f"/>';
  for (let a = 0; a < 360; a += 30) s += `<ellipse cx="14" cy="30" rx="2" ry="5" fill="#f2c230" transform="rotate(${a} 14 36)"/>`;
  s += '<circle cx="14" cy="36" r="4" fill="#7a4a1c"/><circle cx="14" cy="36" r="2.2" fill="#5a3412"/>';
  // A bed: its planks, its soil (lighter when dry), its corner posts, then its crop.
  const bed = (x, b) => {
    const w = 56;
    let r = `<ellipse cx="${x + w / 2}" cy="80.4" rx="30" ry="1.8" fill="#1d2a1a" opacity=".2"/>`;
    r += `<rect x="${x}" y="68" width="${w}" height="12" rx="1" fill="url(#vp${uid})"/><path d="M${x} 74 H${x + w}" stroke="#6e4a2e" stroke-width=".7"/>`;
    r += `<rect x="${x + 1.5}" y="66.5" width="${w - 3}" height="3" rx="1.2" fill="url(#${b?.dry ? "vd" : "vs"}${uid})"/>`;
    r += `<rect x="${x - 1}" y="66.5" width="3" height="14" fill="#7a4f30"/><rect x="${x + w - 2}" y="66.5" width="3" height="14" fill="#7a4f30"/>`;
    if (!b?.crop) return r;
    const { kind, color } = b.crop;
    const phase = b.phase;
    if (phase === ".") return r;
    // Sprouts: a few small shoots, whatever the crop.
    if (phase === "s") {
      for (let k = 0; k < 6; k++) {
        const px = x + 6 + k * 9;
        r += `<path d="M${px} 66.5 q-2 -3 -3 -4 M${px} 66.5 q2 -3 3 -4" stroke="#7fbf4a" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
      }
      return r;
    }
    const grown = phase === "h";
    if (kind === "fruit") {
      for (const px of [x + 12, x + 30, x + 46]) {
        const top = grown ? 40 : 50;
        r += `<path d="M${px - 5} 67 L${px - 4} ${top} M${px + 5} 67 L${px + 4} ${top} M${px - 4.5} 58 H${px + 4.5}" stroke="#a9b2bd" stroke-width=".7"/>`;
        const n = grown ? 5 : 3;
        for (let k = 0; k < n; k++) {
          const cy = top + 4 + k * 4.5;
          r += `<ellipse cx="${px + (k % 2 ? 3 : -3)}" cy="${cy}" rx="4.2" ry="2.4" fill="${k % 2 ? "#5c9e3e" : "#4c8a34"}" transform="rotate(${k % 2 ? 25 : -25} ${px} ${cy})"/>`;
        }
        if (grown)
          r += `<circle cx="${px - 2}" cy="52" r="2.6" fill="${color}"/><circle cx="${px + 3}" cy="57" r="2.4" fill="${color}"/><circle cx="${px - 1}" cy="61" r="2.1" fill="${color}" opacity=".8"/><circle cx="${px - 2.6}" cy="51.2" r=".7" fill="#fff" opacity=".6"/>`;
      }
    } else if (kind === "root") {
      const h = grown ? 12 : 7;
      for (let px = x + 7; px < x + w - 4; px += 7) {
        r += `<path d="M${px} 66.5 q-3 -${h / 2} -5 -${h - 2} M${px} 66.5 q0 -${h / 2} 0 -${h} M${px} 66.5 q3 -${h / 2} 5 -${h - 2}" stroke="#6aa63f" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
        if (grown) r += `<path d="M${px - 1.6} 66.5 Q${px} 70 ${px + 1.6} 66.5 Z" fill="${color}"/>`;
      }
    } else {
      const rad = grown ? 6 : 3.5;
      for (const px of [x + 10, x + 24, x + 38, x + 50]) {
        r += `<circle cx="${px}" cy="${67 - rad}" r="${rad}" fill="${color}"/><path d="M${px - rad} ${67 - rad} q${rad / 3} -${rad - 1} ${rad} -${rad - 1} q${(rad * 2) / 3} 0 ${rad} ${rad - 1}" fill="#b4e07c" opacity=".7"/>`;
        if (grown) r += `<circle cx="${px}" cy="${66 - rad}" r="${rad / 2}" fill="#b4e07c"/>`;
      }
    }
    return r;
  };
  const xs = [28, 90, 152];
  xs.forEach((x, i) => {
    s += bed(x, beds[i]);
  });
  // A plant label in front of each planted bed.
  xs.forEach((x, i) => {
    if (beds[i]?.crop) s += `<rect x="${x + 50}" y="60" width="5" height="3" rx=".5" fill="#f4f1ea"/><rect x="${x + 52}" y="63" width="1" height="4" fill="#d9cfbf"/>`;
  });
  // The watering can, and its drops when the garden needs watering.
  s += `<g transform="translate(212 70)"><path d="M-6 10 V0 Q-6 -2 -4 -2 H4 Q6 -2 6 0 V10 Z" fill="url(#vc${uid})"/><path d="M6 2 L14 -6" stroke="#8e98a5" stroke-width="2"/><rect x="12" y="-9" width="5" height="4" rx="1" fill="#8e98a5" transform="rotate(45 14 -7)"/><path d="M-6 1 Q-11 4 -6 8" stroke="#8e98a5" stroke-width="1.6" fill="none"/><path d="M-4 -2 Q0 -8 4 -2" stroke="#8e98a5" stroke-width="1.4" fill="none"/></g>`;
  s += [6, 24, 222].map((x) => `<path d="M${x} 80 l-2 -5 M${x} 80 l0 -6 M${x} 80 l2.5 -5" stroke="#5f9a3a" stroke-width="1.2" stroke-linecap="round"/>`).join("");
  if (night) s += '<rect width="230" height="80" fill="#0b1426" opacity=".42"/>';
  if (water) {
    const drop = (dx, delay) => {
      const fall = animate
        ? `<animateTransform attributeName="transform" type="translate" values="0 0;0 14" dur="${VG_LOOP}s" begin="${delay}s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="${VG_LOOP}s" begin="${delay}s" repeatCount="indefinite"/>`
        : "";
      return `<path class="drop" d="M${dx} 64 q1.4 2.2 0 3 q-1.4 -.8 0 -3 Z" fill="#4f9bd6">${fall}</path>`;
    };
    s += drop(224, 0) + drop(227, -VG_LOOP / 3) + drop(230, (-2 * VG_LOOP) / 3);
  }
  return s;
};

// The hills behind, edge to edge (the banner's sky is its background).
const vgHills = (night) =>
  `<path d="M0 58 Q40 48 90 54 T190 50 T290 53 T400 48 V80 H0 Z" fill="${night ? "#1f3346" : "#cfe1c4"}"/><path d="M0 66 Q60 58 130 63 T260 61 T400 62 V80 H0 Z" fill="${night ? "#1a2c3c" : "#b9d6a8"}"/>`;

// The status pill's place, decided by measurement after each render and each new width (the same rule on every
// card): on the title row, right after the title, only when the whole title and the pill's whole label fit there;
// otherwise on its own line under the subtitle (clamped to one line). When the label is still cut there, or the text
// block leaves the banner or runs over its ground strip, the pill keeps its dot alone, on the title row (its label
// stays in title and aria-label). A card of 200 px or less shows the dot alone anyway (CSS), beside the title.
// A text's whole width (px, fractional), cut or not: its text measured by a range, which neither the ellipsis nor the
// box clips — scrollWidth and clientWidth are whole pixels, so a text cut by less than one went unseen.
const vgTextWidth = (el) => {
  let w = 0;
  try {
    const range = el.ownerDocument.createRange();
    range.selectNodeContents(el);
    w = range.getBoundingClientRect().width;
  } catch {
    // No range (an old engine): the box's measures below.
  }
  return Math.max(w, el.scrollWidth > el.clientWidth ? el.scrollWidth : el.getBoundingClientRect().width);
};
const vgPlacePill = (head, row, ground) => {
  if (!head) return;
  head.removeAttribute("data-wrap");
  head.removeAttribute("data-dot");
  const pill = row.querySelector(":scope > .bpill, :scope > .pill");
  const text = pill?.querySelector(".bpt, .pt");
  if (!text?.getBoundingClientRect || text.getBoundingClientRect().width <= 1) return;
  const name = row.querySelector(".title");
  const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
  const title = name ? vgTextWidth(name) + gap : 0;
  if (title + pill.getBoundingClientRect().width <= row.getBoundingClientRect().width + 0.05) return;
  head.setAttribute("data-wrap", "");
  const box = row.parentElement.getBoundingClientRect();
  const frame = head.getBoundingClientRect();
  const out = ground && (box.bottom > ground.getBoundingClientRect().top + 0.5 || box.top < frame.top - 0.5);
  if (vgTextWidth(text) > text.getBoundingClientRect().width + 0.05 || out) {
    head.removeAttribute("data-wrap");
    head.setAttribute("data-dot", "");
  }
};

// ── Card ─────────────────────────────────────────────────────────────────────
class VegetableGardenCard extends RcCard {
  static tag = "vegetable-garden-card";
  static i18n = VG_I18N;
  static defaults = {
    illustration: true,
    illustration_theme: "auto",
    show_subtitle: true,
    show_calendar: true,
    show_todo: true,
    show_harvest: true,
    animations: true,
    dry_below: 30,
    hemisphere: "north",
  };

  // Three beds to start with, and the garden's to-do list and harvest entity when the home has them.
  static getStubConfig(hass) {
    const config = { beds: [{ name: "Bed 1", crops: ["tomato"] }, { name: "Bed 2", crops: ["carrot"] }, { name: "Bed 3", crops: ["lettuce"] }] };
    if (!hass) return config;
    const todo = vgFind(hass, {}, ["todo"], VG_GARDEN);
    return todo ? { ...config, todo } : config;
  }

  getCardSize() {
    return 7;
  }

  connectedCallback() {
    super.connectedCallback?.();
    this._timer ??= setInterval(() => this._fetch(), VG_REFRESH);
    // A new width: the status pill is fitted again (in the next frame, and only for a new width).
    if (typeof ResizeObserver !== "function") return;
    this._resize ??= new ResizeObserver((entries) => {
      // The exact width: a CSS breakpoint crossed by a fraction of a pixel changes the header too.
      const w = entries.at(-1).contentRect.width;
      if (w === this._fitWidth) return;
      this._fitWidth = w;
      cancelAnimationFrame(this._fitFrame);
      this._fitFrame = requestAnimationFrame(() => this._fitPill());
    });
    this._resize.observe(this);
  }

  disconnectedCallback() {
    super.disconnectedCallback?.();
    clearInterval(this._timer);
    this._timer = undefined;
    this._resize?.disconnect();
    this._fitWidth = undefined;
    if (this._fitFrame) cancelAnimationFrame(this._fitFrame);
    this._unsub?.();
    this._unsub = null;
    this._subId = null;
  }

  // The to-do list followed live (todo/item/subscribe): every change — an item added, renamed, ticked, its due date
  // moved — redraws the card. False when the connection cannot subscribe: the list is then fetched (see _fetch).
  _subscribe(id) {
    if (this._subId === id) return true;
    const conn = this._hass?.connection;
    if (this._noSub || !conn?.subscribeMessage) return false;
    this._unsub?.();
    this._subId = id;
    let p;
    try {
      p = Promise.resolve(
        conn.subscribeMessage(
          (ev) => {
            if (this._subId !== id) return;
            this._todo = { id, items: (ev?.items || []).filter((i) => i && i.status !== "completed"), live: true };
            this._sig = null;
            this._render();
          },
          { type: "todo/item/subscribe", entity_id: id },
        ),
      );
    } catch {
      p = Promise.reject();
    }
    this._unsub = () => p.then((u) => typeof u === "function" && u()).catch(() => {});
    p.catch(() => {
      // An older Home Assistant: no subscription, the list is fetched instead.
      if (this._subId !== id) return;
      this._subId = null;
      this._unsub = null;
      this._noSub = true;
      this._sig = null;
      this._render();
    });
    return true;
  }

  // The to-do list: `todo`, else found in `area` or by its name, looked for again only when the registry changes.
  _todoId() {
    const c = this._config;
    if (c.todo) return c.todo;
    return rcMemo((this._memo ||= {}), "todo", [this._hass.entities, c.area], () => vgFind(this._hass, c, ["todo"], VG_GARDEN));
  }

  _harvestId() {
    const c = this._config;
    if (c.harvest) return c.harvest;
    return rcMemo((this._memo ||= {}), "harvest", [this._hass.entities, c.area], () => vgFind(this._hass, c, ["sensor", "input_number", "counter", "number"], VG_HARVEST));
  }

  // The open items of the to-do list, from Home Assistant.
  async _fetch() {
    const h = this._hass;
    const id = this._todoId();
    if (!h?.callWS || !id || this._busy || this._subId === id) return;
    this._busy = true;
    const key = h.states[id]?.state;
    try {
      const r = await Promise.resolve(h.callWS({ type: "todo/item/list", entity_id: id })).catch(() => null);
      const items = (r?.items || []).filter((i) => i && i.status !== "completed");
      this._todo = { id, key, items, at: Date.now() };
    } finally {
      this._busy = false;
    }
    this._sig = null;
    this._render();
  }

  _fmt(v, digits) {
    try {
      return vgIntl(Intl.NumberFormat, this._lang(), { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v);
    } catch {
      return v.toFixed(digits);
    }
  }

  _date(t) {
    try {
      return vgIntl(Intl.DateTimeFormat, this._lang(), { month: "short", day: "numeric", timeZone: rcZone(this._hass) }).format(new Date(t));
    } catch {
      return new Date(t).toDateString();
    }
  }

  // The narrow name of each month (J F M A…), in the card's language.
  _months() {
    return Array.from({ length: 12 }, (_, i) => {
      try {
        return vgIntl(Intl.DateTimeFormat, this._lang(), { month: "narrow" }).format(new Date(2026, i, 15));
      } catch {
        return "JFMAMJJASOND"[i];
      }
    });
  }

  _cropName(crop) {
    return crop.name || this._t(`crop_${crop.key}`);
  }

  // The beds, their crops this month, the to-do items and the harvest.
  _collect() {
    const h = this._hass;
    const c = this._config;
    const now = Date.now();
    const month = rcParts(now, rcZone(h)).mo;
    const south = c.hemisphere === "south";
    const dryBelow = Number(c.dry_below ?? 30);
    const beds = (Array.isArray(c.beds) ? c.beds : []).map((b, i) => {
      const list = (Array.isArray(b?.crops) ? b.crops : b?.crops ? [b.crops] : [])
        .map((x) => {
          const crop = vgCrop(c, typeof x === "string" ? x : x?.crop);
          if (!crop) return null;
          if (typeof x === "object" && x?.name) crop.name = x.name;
          return { ...crop, phase: vgPhase(crop.months, month, south) };
        })
        .filter(Boolean);
      const moisture = b?.moisture ? vgNum(h.states[b.moisture]) : null;
      return {
        name: b?.name || this._t("bed_n", { n: i + 1 }),
        crops: list,
        crop: list[0] || null,
        phase: list[0]?.phase || ".",
        moisture,
        moistureId: b?.moisture || null,
        dry: moisture != null && moisture < dryBelow,
        ready: list.some((x) => x.phase === "h"),
      };
    });
    // The calendar: each crop once, in the order of the beds.
    const seen = new Set();
    const crops = [];
    for (const b of beds)
      for (const x of b.crops)
        if (!seen.has(x.key)) {
          seen.add(x.key);
          crops.push(x);
        }
    const todoId = this._todoId();
    const t = this._todo;
    // Followed live where the connection can subscribe; else fetched at first, every VG_REFRESH, and when the list
    // changes (its state is the count of open items).
    const live = !!todoId && this._subscribe(todoId);
    if (todoId && !live && h.callWS && !this._busy && (!t || t.id !== todoId || t.key !== h.states[todoId]?.state)) this._fetch();
    const items = t && t.id === todoId ? [...t.items] : [];
    items.sort((a, b) => (a.due ? new Date(a.due).getTime() : Infinity) - (b.due ? new Date(b.due).getTime() : Infinity));
    const harvestId = this._harvestId();
    const hs = harvestId ? h.states[harvestId] : undefined;
    const lastSt = c.last_harvest ? h.states[c.last_harvest] : undefined;
    const bestSt = c.best_bed ? h.states[c.best_bed] : undefined;
    const water = beds.some((b) => b.dry);
    const ready = beds.filter((b) => b.ready).length;
    const inSeason = beds.some((b) => b.crops.some((x) => x.phase !== "."));
    let state;
    if (!beds.length) state = "none";
    else if (water) state = "water";
    else if (ready) state = "harvest";
    else if (inSeason) state = "growing";
    else state = "rest";
    const text = (st) => (st && !["unavailable", "unknown", ""].includes(st.state) ? st.state : null);
    return {
      none: state === "none",
      state,
      name: c.title || this._t("title"),
      beds,
      crops,
      month,
      south,
      water,
      ready,
      todoId: c.show_todo === false ? null : todoId,
      items,
      harvestId: c.show_harvest === false ? null : harvestId,
      harvest: vgNum(hs),
      harvestUnit: hs?.attributes?.unit_of_measurement || "kg",
      last: text(lastSt),
      lastId: c.last_harvest || null,
      best: text(bestSt),
      bestId: c.best_bed || null,
      now,
    };
  }

  _dark() {
    return !!this._hass.themes?.darkMode;
  }

  // The banner's night: forced by `illustration_theme`, else Home Assistant's dark theme alone.
  _night() {
    const theme = this._config.illustration_theme;
    if (theme === "night" || theme === "day") return theme === "night";
    return this._dark();
  }

  _animate() {
    if (this._config.animations === false) return false;
    try {
      return !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    } catch {
      return true;
    }
  }

  // Unique per card: the SVG ids of several cards on one page never clash.
  _id() {
    this._uid ||= Math.random().toString(36).slice(2, 8);
    return this._uid;
  }

  _status(m) {
    return this._t(`st_${m.state}`);
  }

  // The illustrated header: the badge (the sprout, in the state's colour), the title and `sub` on the sky at the left,
  // the beds at the right, a 10 px strip of grass edge to edge.
  _banner(m, sub, pill = "") {
    const c = this._config;
    const nav = c.navigation_path;
    const night = this._night();
    const scene = vgScene({ night, beds: m.beds.slice(0, 3), water: m.water, animate: this._animate(), uid: this._id() });
    const chip = pill ? `<span class="bpill" title="${rcEsc(pill)}" aria-label="${rcEsc(pill)}"><span class="bdot"></span><span class="bpt">${rcEsc(pill)}</span></span>` : "";
    return `
      <div class="banner${night ? " night" : ""}">
        <svg class="hills" viewBox="0 0 400 80" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">${vgHills(night)}</svg>
        <div class="head${nav ? " nav" : ""}"${nav ? ' role="link" tabindex="0"' : ""}>
          <div class="badge"><ha-icon icon="${VG_ICON}"></ha-icon></div>
          <div class="tt"><div class="trow"><div class="title">${rcEsc(m.name)}</div>${chip}</div>${sub}</div>
        </div>
        <svg class="room" viewBox="0 0 230 80" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">${scene}</svg>
        <div class="ground"></div>
      </div>`;
  }

  // A pill on a line of its own leaves it for a moment to be measured: the card keeps the height it had before the
  // drawing meanwhile, or a page scrolled to its end would move up.
  _fitPill() {
    const { style } = this;
    if (style) style.minHeight = `${this._fitHeight || 0}px`;
    // The mini card's zoom button takes its room on the title's row: there before the pill is measured.
    this._addZoom?.();
    this._measurePill();
    if (!style) return;
    style.minHeight = "";
    this._fitHeight = this.offsetHeight;
  }

  // The status pill's place, on the banner and on the classic header (see vgPlacePill).
  _measurePill() {
    for (const row of this.shadowRoot?.querySelectorAll?.(".trow") || []) {
      const banner = row.closest(".banner");
      vgPlacePill(banner || row.closest(".head"), row, banner?.querySelector(".ground"));
    }
  }

  // "3 beds · 1 ready".
  _sub(m) {
    if (m.none) return "";
    const beds = this._tn("beds", m.beds.length, { n: this._fmt(m.beds.length, 0) });
    return m.ready ? `${beds} · ${this._tn("ready", m.ready, { n: this._fmt(m.ready, 0) })}` : beds;
  }

  _section(title, inner, right = "") {
    return `<div class="sec"><div class="sh"><span>${rcEsc(title)}</span>${right}</div>${inner}</div>`;
  }

  // The season calendar: a row per crop, a cell per month (sow, grow, harvest), this month marked.
  _calendar(m) {
    if (this._config.show_calendar === false || !m.crops.length) return "";
    const months = this._months();
    const head = `<div class="cr hd"><span></span><div class="cm">${months.map((x, i) => `<span class="${i === m.month ? "now" : ""}">${rcEsc(x)}</span>`).join("")}</div></div>`;
    const rows = m.crops
      .map((x) => {
        const cells = months.map((_, i) => `<span class="p-${vgPhase(x.months, i, m.south).replace(".", "n")}${i === m.month ? " now" : ""}"></span>`).join("");
        return `<div class="cr"><span class="cn">${rcEsc(this._cropName(x))}</span><div class="cm">${cells}</div></div>`;
      })
      .join("");
    const legend = `<div class="lg">${["s", "g", "h"].map((p) => `<span><i class="p-${p}"></i>${rcEsc(this._t(`ph_${p}`))}</span>`).join("")}</div>`;
    return this._section(this._t("calendar"), head + rows + legend);
  }

  // When an item is due: late, today, tomorrow, this week, or its date.
  _due(due, now) {
    if (!due) return "";
    // A day alone ("2026-07-15", an all-day item) is that day here, not midnight UTC.
    const ymd = /^(\d{4})-(\d{2})-(\d{2})$/.exec(due);
    const tz = rcZone(this._hass);
    const d = ymd ? new Date(rcWall(Number(ymd[1]), Number(ymd[2]) - 1, Number(ymd[3]), 0, 0, tz)) : new Date(due);
    if (Number.isNaN(d.getTime())) return "";
    const n = Math.round((rcDayStart(d.getTime(), tz) - rcDayStart(now, tz)) / VG_DAY);
    if (n < 0) return this._t("due_late");
    if (n === 0) return this._t("due_today");
    if (n === 1) return this._t("due_tomorrow");
    if (n < 7) return this._t("due_week");
    return this._date(d.getTime());
  }

  // The care to do: the open items of the to-do list, the soonest due first; the box ticks an item done.
  _todoBox(m) {
    if (!m.todoId) return "";
    const rows = m.items.slice(0, 6).map((i) => {
      const due = this._due(i.due, m.now);
      const late = due === this._t("due_late");
      return `<div class="td"><button class="ck" data-uid="${rcEsc(i.uid)}" title="${rcEsc(this._t("mark_done"))}" aria-label="${rcEsc(`${this._t("mark_done")}: ${i.summary}`)}"></button><span class="ts">${rcEsc(i.summary)}</span>${due ? `<span class="tdd${late ? " late" : ""}">${rcEsc(due)}</span>` : ""}</div>`;
    });
    const more = m.items.length > 6 ? `<div class="hint">${rcEsc(this._t("more", { n: this._fmt(m.items.length - 6, 0) }))}</div>` : "";
    const list = rows.length ? rows.join("") + more : `<div class="hint">${rcEsc(this._t("no_todo"))}</div>`;
    return this._section(this._t("todo"), list, `<button class="lk" data-id="${rcEsc(m.todoId)}">${rcEsc(this._t("open_list"))}</button>`);
  }

  // The harvest log of the season: the harvest so far, the last harvest, the best bed.
  _harvestBox(m) {
    if (!m.harvestId) return "";
    const stat = (label, value, id, cls = "") => `<button class="st${cls}"${id ? ` data-id="${rcEsc(id)}"` : ""}><span class="sl">${rcEsc(this._t(label))}</span><span class="sv">${rcEsc(value)}</span></button>`;
    const total = m.harvest == null ? "—" : `${this._fmt(m.harvest, m.harvest < 100 ? 1 : 0)} ${m.harvestUnit}`;
    const stats = [stat("this_season", total, m.harvestId, " ok"), m.last && stat("last_harvest", m.last, m.lastId), m.best && stat("best_bed", m.best, m.bestId)].filter(Boolean).join("");
    const year = rcParts(m.now, rcZone(this._hass)).y;
    return `${this._section(this._t("harvest_log", { y: year }), `<div class="sts">${stats}</div>`)}<div class="acts"><button class="btn" data-id="${rcEsc(m.harvestId)}"><ha-icon icon="mdi:basket-outline"></ha-icon><span>${rcEsc(this._t("log_harvest"))}</span></button></div>`;
  }

  _draw(m) {
    const c = this._config;
    const status = this._status(m);
    const parts = [
      m.state,
      m.beds.map((b) => [b.name, b.crops.map((x) => [x.key, x.phase, x.name]), b.moisture, b.dry]),
      m.items.map((i) => [i.uid, i.summary, i.due]),
      m.harvest,
      m.harvestUnit,
      m.last,
      m.best,
      m.todoId,
      m.harvestId,
      rcDayStart(m.now, rcZone(this._hass)),
      this._night(),
      this._dark(),
    ];
    if (!this._changed(parts)) return;
    const sub = this._sub(m);
    const subHtml = c.show_subtitle !== false && sub ? `<div class="subt">${rcEsc(sub)}</div>` : "";
    const head =
      c.illustration !== false
        ? this._banner(m, subHtml, m.none ? "" : status)
        : `<div class="head${c.navigation_path ? " nav" : ""}"${c.navigation_path ? ' role="link" tabindex="0"' : ""}>
            <div class="badge"><ha-icon icon="${VG_ICON}"></ha-icon></div>
            <div class="tt"><div class="trow"><div class="title">${rcEsc(m.name)}</div>${m.none ? "" : `<span class="pill" title="${rcEsc(status)}" aria-label="${rcEsc(status)}"><span class="pt">${rcEsc(status)}</span></span>`}</div>${subHtml}</div>
          </div>`;
    const dk = this._dark() ? " dk" : "";
    if (m.none) {
      if (this._paint(m.state, `${head}<div class="box hint">${rcEsc(this._t("no_beds"))}</div>`, "", dk)) this._fitPill();
      return;
    }
    if (this._paint(m.state, head + this._calendar(m) + this._todoBox(m) + this._harvestBox(m), "", dk)) this._fitPill();
  }

  _bindAfter(root) {
    for (const b of root.querySelectorAll("[data-id]") || []) b.addEventListener("click", () => rcMoreInfo(this, b.dataset.id));
    // Ticking an item marks it done in the to-do list; it leaves the card at once.
    for (const b of root.querySelectorAll(".ck[data-uid]") || [])
      b.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const id = this._todoId();
        if (!id) return;
        rcCall(this._hass, "todo", "update_item", { entity_id: id, item: b.dataset.uid, status: "completed" });
        if (this._todo) this._todo = { ...this._todo, items: this._todo.items.filter((i) => i.uid !== b.dataset.uid) };
        this._sig = null;
        this._render();
      });
  }

  static styles = `
    :host { --vg-sow: #6b9be0; --vg-grow: #7fbf5a; --vg-harvest: #e0a13a; }
    ha-card.lvl-water { --c: #1c7ed6; }
    ha-card.lvl-harvest, ha-card.lvl-growing { --c: #2f9e44; }
    ha-card.lvl-rest, ha-card.lvl-none { --c: var(--rc-idle); }
    .tt { flex: 1 1 0; min-width: 5ch; display: flex; flex-direction: column; }
    .tt .title { flex: none; }
    .subt { font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    :host([hide-title]) .head .tt { visibility: hidden; }
    .box { margin-top: 10px; border-radius: 10px; padding: 10px 12px; background: var(--secondary-background-color, rgba(127,127,127,.08)); }
    .hint { font-size: 13px; color: var(--secondary-text-color); }
    .sec { margin-top: 12px; }
    .sh { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin: 0 2px 8px; font-size: 11px; font-weight: 600;
          letter-spacing: .06em; text-transform: uppercase; color: var(--secondary-text-color); }
    .sh > span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .cr { display: grid; grid-template-columns: minmax(56px, 26%) minmax(0, 1fr); align-items: center; gap: 8px; margin-bottom: 6px; }
    .cn { font-size: 12px; font-weight: 600; color: var(--primary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .cm { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 2px; }
    .cm > span { height: 10px; border-radius: 3px; background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent); }
    .cm > span.now { box-shadow: 0 0 0 1.5px var(--primary-text-color); }
    .hd .cm > span { height: auto; background: none; box-shadow: none; text-align: center; font-size: 10px; color: var(--secondary-text-color); }
    .hd .cm > span.now { color: var(--primary-text-color); font-weight: 700; }
    .p-s { background: var(--vg-sow) !important; } .p-g { background: var(--vg-grow) !important; } .p-h { background: var(--vg-harvest) !important; }
    .lg { display: flex; flex-wrap: wrap; gap: 4px 14px; margin-top: 4px; font-size: 12px; color: var(--secondary-text-color); }
    .lg i { display: inline-block; width: 10px; height: 10px; border-radius: 3px; vertical-align: -1px; margin-right: 4px; }
    .td { display: flex; align-items: center; gap: 10px; padding: 5px 2px; font-size: 13px; color: var(--primary-text-color); min-width: 0; }
    .ck { all: unset; cursor: pointer; flex: none; width: 16px; height: 16px; border-radius: 4px; box-sizing: border-box;
          border: 1.5px solid color-mix(in srgb, var(--primary-text-color) 40%, transparent); }
    .ck:hover { background: color-mix(in srgb, var(--c) 8%, transparent); border-color: var(--c); }
    .ts { flex: 1 1 auto; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .tdd { flex: none; font-size: 12px; color: var(--secondary-text-color); }
    .tdd.late { color: var(--rc-alert); font-weight: 500; }
    .lk { all: unset; cursor: pointer; font-size: 11px; font-weight: 500; letter-spacing: 0; text-transform: none; color: var(--secondary-text-color); }
    .lk:hover { color: var(--primary-text-color); }
    .sts { display: flex; gap: 8px; }
    .st { all: unset; flex: 1 1 0; min-width: 0; box-sizing: border-box; padding: 8px 10px; border-radius: 10px; display: flex; flex-direction: column; gap: 2px;
          background: var(--secondary-background-color, rgba(127,127,127,.08)); }
    .st[data-id] { cursor: pointer; }
    .sl { font-size: 11px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .sv { font-size: 15px; font-weight: 600; color: var(--primary-text-color); overflow-wrap: anywhere; }
    .st.ok .sv { color: color-mix(in srgb, #2f9e44 70%, var(--primary-text-color)); }
    .acts { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
    .btn { all: unset; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; min-height: 34px; padding: 0 14px; box-sizing: border-box;
           border-radius: 999px; border: 1px solid color-mix(in srgb, var(--primary-text-color) 18%, transparent);
           font-size: 13px; font-weight: 500; color: var(--primary-text-color); }
    .btn ha-icon { --mdc-icon-size: 16px; color: var(--c); }
    .btn:hover { background: color-mix(in srgb, var(--c) 8%, transparent); }
    .btn:focus-visible, .st:focus-visible, .ck:focus-visible, .lk:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
    @container (max-width: 340px) { .cr { grid-template-columns: minmax(48px, 30%) minmax(0, 1fr); } .sts { flex-wrap: wrap; } .st { flex-basis: 40%; } }
    /* Illustrated header (banner): 90 px, edge to edge, the title on the sky, the beds at the right, a 10 px strip of
       grass at the bottom. The badge's icon is in the state's colour, grey at rest, by day and night. */
    .banner { position: relative; display: flex; height: 90px; margin: -12px -12px 0; overflow: hidden;
              background: linear-gradient(#cfe2f4, #f1f6fa);
              --bt: #0d2a45; --bs: #3b5b78; --ic: color-mix(in srgb, var(--c) 85%, #10283f); --sw: min(230px, 62%); }
    .banner.night { background: linear-gradient(#0d1729, #22344f); --bt: #fff; --bs: rgba(255,255,255,.78); --ic: color-mix(in srgb, var(--c) 72%, #fff); }
    .lvl-rest .banner, .lvl-none .banner { --ic: #6b7680; }
    .lvl-rest .banner.night, .lvl-none .banner.night { --ic: #a7b0b8; }
    .banner .hills { position: absolute; left: 0; right: 0; bottom: 10px; width: 100%; height: 80px; }
    .banner .head { position: relative; z-index: 1; flex: 1; min-width: 0; height: 80px; box-sizing: border-box;
                    padding: 0 calc(var(--sw) + 4px) 0 14px; flex-wrap: nowrap; }
    .banner .head::after { content: none; }
    .banner .badge { position: relative; color: var(--ic); background: rgba(255,255,255,.62); box-shadow: inset 0 0 0 1px rgba(13,42,69,.12); }
    .banner.night .badge { background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.14); }
    .banner .title { color: var(--bt); }
    .banner .subt { color: var(--bs); font-size: 13px; }
    .banner .room { position: absolute; right: 0; bottom: 10px; width: var(--sw); height: calc(80px * var(--sk, 1)); }
    .banner .ground { position: absolute; left: 0; right: 0; bottom: 0; height: 10px; background: #7aa84f; box-shadow: inset 0 2px 0 #94c36a; }
    .banner.night .ground { background: #24402c; box-shadow: inset 0 2px 0 #34573c; }
    /* The mini card's expand / collapse button: 24 px, frosted, 5 px from the banner's top right corner. */
    .banner .zoom { position: absolute; z-index: 2; top: 5px; right: 5px; width: 24px; height: 24px; margin: 0; color: #33506b;
                    background: rgba(255,255,255,.55); box-shadow: inset 0 0 0 1px rgba(255,255,255,.7); backdrop-filter: blur(4px); }
    .banner.night .zoom { color: #fff; background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.2); }
    .banner .zoom:hover { background: rgba(255,255,255,.75); color: #33506b; }
    .banner.night .zoom:hover { background: rgba(255,255,255,.22); color: #fff; }
    .banner .tt { min-width: 0; flex: 1 1 auto; }
    /* Status pill right after the title (see vgPlacePill). */
    .trow { display: flex; align-items: center; gap: 8px; min-width: 0; }
    .trow > .title { flex: 0 1 auto; min-width: 0; }
    .trow > .bpill, .trow > .pill { flex: none; max-width: none; }
    :host([hide-title]) .trow .title { visibility: hidden; }
    .head:has(.trow) { flex-wrap: nowrap; }
    .head:has(.trow)::after { content: none; }
    .bpill { display: inline-flex; align-items: center; gap: 4px; min-width: 0; box-sizing: border-box; overflow: hidden;
             white-space: nowrap; padding: 1px 8px; border-radius: 12px; font-size: 11px; font-weight: 500; line-height: 16px;
             background: color-mix(in srgb, var(--c) 18%, rgba(255,255,255,.78)); color: color-mix(in srgb, var(--c) 45%, #0d2a45); }
    .banner.night .bpill { background: color-mix(in srgb, var(--c) 30%, rgba(8,18,38,.55)); color: color-mix(in srgb, var(--c) 35%, #ffffff); }
    .bdot { width: 7px; height: 7px; border-radius: 50%; background: var(--c); flex: none; }
    .bpt { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
    [data-wrap] .trow { display: contents; }
    [data-wrap] .trow > .bpill, [data-wrap] .trow > .pill { order: 9; align-self: flex-start; max-width: 100%; margin-top: 3px; }
    .banner[data-wrap] .trow > .bpill { max-width: calc(100cqw - 80px); }
    [data-wrap] .subt { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    [data-dot] .bpill { padding: 0; background: none; }
    [data-dot] .bpt, [data-dot] .trow > .pill .pt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
    [data-dot] .trow > .pill { padding: 0; width: 18px; height: 18px; justify-content: center; background: none; }
    [data-dot] .trow > .pill::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--c); }
    @container (max-width: 200px) {
      .bpill { padding: 0; background: none; }
      .bpt, .trow > .pill .pt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
      .trow > .pill { padding: 0; width: 18px; height: 18px; justify-content: center; background: none; }
      .trow > .pill::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--c); }
    }
    /* The mini card: the banner alone, its readings as chips on the sky. */
    ha-card.bn { padding: 0; }
    ha-card.bn > .banner { margin: 0; --sw: min(230px, 50%); }
    /* Narrower cards: the garden is drawn smaller (75 %, 62 %, then 50 % of its height, its left part cropped). */
    @container (max-width: 420px) { .banner, ha-card.bn > .banner { --sw: 172px; --sk: .75; } }
    @container (max-width: 340px) { .banner, ha-card.bn > .banner { --sw: 130px; --sk: .62; } }
    @container (max-width: 260px) { .banner, ha-card.bn > .banner { --sw: 80px; --sk: .5; } }
    /* The chips that do not fit wrap to a second line, hidden: never a chip cut to "R…". */
    .banner .rs { display: flex; flex-wrap: wrap; gap: 4px; height: 20px; margin: 3px 0 0 -2px; min-width: 0; overflow: hidden; }
    .banner .r { flex: none; line-height: 20px; padding: 0 7px; color: var(--bt); background: rgba(255,255,255,.62); }
    .banner.night .r { background: rgba(10,20,40,.4); }
    @media (prefers-reduced-motion: reduce) { .drop { display: none; } }
  `;
}

// ── Editor ───────────────────────────────────────────────────────────────────
const vgSchema = (booleans) => (lang) => [
  { name: "title", selector: { text: {} } },
  { name: "area", selector: { area: {} } },
  { name: "navigation_path", selector: { navigation: {} } },
  { name: "todo", selector: { entity: { domain: "todo" } } },
  { name: "harvest", selector: { entity: { domain: ["sensor", "input_number", "counter", "number"] } } },
  { name: "last_harvest", selector: { entity: {} } },
  { name: "best_bed", selector: { entity: {} } },
  { name: "dry_below", selector: { number: { min: 0, max: 100, step: 1, mode: "box", unit_of_measurement: "%" } } },
  {
    name: "hemisphere",
    selector: { select: { mode: "dropdown", options: ["north", "south"].map((value) => ({ value, label: rcT(VG_I18N, lang, `ed_hemisphere_${value}`) })) } },
  },
  ...rcBooleans(...booleans),
  {
    name: "illustration_theme",
    selector: { select: { mode: "dropdown", options: ["auto", "day", "night"].map((value) => ({ value, label: rcT(VG_I18N, lang, `ed_theme_${value}`) })) } },
  },
  ...rcAdvanced(VG_I18N, lang, "language"),
];

const VG_HELPERS = ["title", "area", "todo", "harvest", "last_harvest", "best_bed", "dry_below", "zoom", "language"];

const VegetableGardenCardEditor = rcEditor({
  card: VegetableGardenCard,
  helpers: VG_HELPERS,
  schema: vgSchema(["show_title", "show_subtitle", "illustration", "show_calendar", "show_todo", "show_harvest", "animations"]),
});

rcRegister(VegetableGardenCard, VegetableGardenCardEditor, "Vegetable Garden Card", "The vegetable garden bed by bed, illustrated: the season calendar, the care to do and the harvest log");

// ── Mini card ────────────────────────────────────────────────────────────────
// The garden on two lines: the banner, the beds, those ready to harvest and the watering as chips; the zoom button
// opens the full card in place.
class VegetableGardenMiniCard extends rcMini(VegetableGardenCard, "vegetable-garden-mini-card", "") {
  getCardSize() {
    return this._zoomed ? super.getCardSize() : 1;
  }

  _drawMini(m) {
    const night = this._night();
    if (!this._changed(["mini", m.state, m.beds.map((b) => [b.crops.map((x) => [x.key, x.phase]), b.dry]), m.ready, night, this._dark()])) return;
    const status = this._status(m);
    const chip = (text, id = "") => `<button class="r"${id ? ` data-id="${rcEsc(id)}"` : ""} title="${rcEsc(text)}"><span>${rcEsc(text)}</span></button>`;
    const dry = m.beds.find((b) => b.dry);
    const chips = m.none
      ? chip(this._t("no_beds"))
      : [
          chip(this._tn("beds", m.beds.length, { n: this._fmt(m.beds.length, 0) })),
          m.ready && chip(this._tn("ready", m.ready, { n: this._fmt(m.ready, 0) })),
          dry && chip(this._t("st_water"), dry.moistureId),
        ]
          .filter(Boolean)
          .join("");
    const c = this._config;
    // `illustration: false`: the plain mini card, like the full card's plain header.
    const banner = c.illustration !== false;
    const drawn = banner
      ? this._fill(`lvl-${m.state} bn${this._dark() ? " dk" : ""}`, this._banner(m, chips ? `<div class="rs">${chips}</div>` : "", m.none ? "" : status))
      : this._paintMini({ level: m.state, icon: VG_ICON, status: m.none ? "" : status, chips, cls: this._dark() ? " dk" : "", bindChips: false, title: m.name });
    if (!drawn) return;
    const root = this.shadowRoot;
    if (banner && c.navigation_path) rcBindNav(root.querySelector(".head"), c.navigation_path);
    for (const el of root.querySelectorAll(".r[data-id]")) if (el.dataset.id) el.addEventListener("click", () => rcMoreInfo(this, el.dataset.id));
    this._fitPill();
  }
}

const VegetableGardenMiniCardEditor = rcEditor({
  card: VegetableGardenMiniCard,
  helpers: VG_HELPERS,
  schema: vgSchema(["show_title", "show_subtitle", "illustration", "show_calendar", "show_todo", "show_harvest", "animations", "zoom"]),
});

rcRegister(VegetableGardenMiniCard, VegetableGardenMiniCardEditor, "Vegetable Garden Mini Card", "The vegetable garden on two lines: its beds, those ready to harvest and the watering, with a zoom to the full card");
