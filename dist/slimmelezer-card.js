/**
 * SlimmeLezer Card – Home Assistant Lovelace-kártya SlimmeLezer (P1 / ESPHome) okosmérő-olvasóhoz.
 *
 * Minimális beállítás:
 *   type: custom:slimmelezer-card
 *
 * Függőség nincs, az entitásokat magától keresi meg.
 *
 * https://github.com/LouiS22/slimmelezer-card – MIT licenc
 */
(() => {
  const VERSION = "1.1.1";
  const TAG = "slimmelezer-card";

  /* ------------------------------------------------------------------ */
  /* Entitások: kulcs -> a SlimmeLezer gyári ESPHome-konfig névvégződése  */
  /* ------------------------------------------------------------------ */
  const SUFFIX = {
    power_import: "power_consumed",
    power_export: "power_produced",
    energy_import: "energy_consumed_luxembourg", // OBIS 1.8.0 (magyar mérőknél is ez az összesített)
    energy_import_t1: "energy_consumed_tariff_1", // 1.8.1
    energy_import_t2: "energy_consumed_tariff_2", // 1.8.2
    energy_export: "energy_produced_luxembourg", // 2.8.0
    energy_export_t1: "energy_produced_tariff_1", // 2.8.1
    energy_export_t2: "energy_produced_tariff_2", // 2.8.2
    voltage_l1: "voltage_phase_1",
    voltage_l2: "voltage_phase_2",
    voltage_l3: "voltage_phase_3",
    current_l1: "current_phase_1",
    current_l2: "current_phase_2",
    current_l3: "current_phase_3",
    power_import_l1: "power_consumed_phase_1",
    power_import_l2: "power_consumed_phase_2",
    power_import_l3: "power_consumed_phase_3",
    power_export_l1: "power_produced_phase_1",
    power_export_l2: "power_produced_phase_2",
    power_export_l3: "power_produced_phase_3",
    gas: "gas_consumed",
  };
  const KEYS = Object.keys(SUFFIX);
  const PATTERNS = KEYS.map((k) => [k, new RegExp(`^sensor\\.(?:.+_)?${SUFFIX[k]}(?:_\\d+)?$`)]);

  const TEXT = {
    hu: {
      title: "Villanyóra",
      live: "Élő",
      offline: "Nincs kapcsolat",
      importing: "Vételezés",
      exporting: "Visszatáplálás",
      balanced: "Nincs hálózati forgalom",
      today: "Ma",
      imp: "Vételezés",
      exp: "Visszatáplálás",
      gas: "Gáz",
      r24h: "24 óra",
      r7d: "7 nap",
      r30d: "30 nap",
      phase: "Fázis",
      load: "Áram",
      voltage: "Feszültség",
      readings: "Mérőállás",
      total: "összesen",
      loading: "Előzmények betöltése…",
      nohistory: "Még nincs előzményadat ehhez az időszakhoz.",
      histerror: "Az előzményeket nem sikerült betölteni.",
      notfound:
        "Nem találok SlimmeLezer-szenzort. Válaszd ki az eszközt a kártya szerkesztőjében, vagy add meg kézzel legalább a „Pillanatnyi vételezés” entitást.",
      wFuse: (p, a, f, pc) => `${p}: ${a}, a ${f} A-es kismegszakító ${pc}%-a`,
      wHigh: (p, v, l) => `${p}: ${v}, a megengedett ${l} V fölött`,
      wLow: (p, v, l) => `${p}: ${v}, a megengedett ${l} V alatt`,
      chart: "Hálózati forgalom grafikonja",
    },
    en: {
      title: "Electricity meter",
      live: "Live",
      offline: "Disconnected",
      importing: "Importing",
      exporting: "Exporting",
      balanced: "No grid exchange",
      today: "Today",
      imp: "Import",
      exp: "Export",
      gas: "Gas",
      r24h: "24 h",
      r7d: "7 days",
      r30d: "30 days",
      phase: "Phase",
      load: "Current",
      voltage: "Voltage",
      readings: "Meter reading",
      total: "total",
      loading: "Loading history…",
      nohistory: "No history for this period yet.",
      histerror: "Could not load history.",
      notfound:
        "No SlimmeLezer sensors found. Pick the device in the card editor, or set at least the “Power import” entity by hand.",
      wFuse: (p, a, f, pc) => `${p}: ${a}, ${pc}% of the ${f} A breaker`,
      wHigh: (p, v, l) => `${p}: ${v}, above the ${l} V limit`,
      wLow: (p, v, l) => `${p}: ${v}, below the ${l} V limit`,
      chart: "Grid exchange chart",
    },
  };

  const EDITOR_LABELS = {
    hu: {
      name: "Cím",
      language: "Nyelv",
      lang_auto: "Home Assistant nyelve",
      h_language: "Alapértelmezett: magyar.",
      device: "SlimmeLezer eszköz",
      fuse: "Kismegszakító fázisonként",
      range: "Grafikon alapnézete",
      voltage_min: "Feszültség alsó határa",
      voltage_max: "Feszültség felső határa",
      show_chart: "Grafikon",
      show_phases: "Fázisok",
      show_readings: "Mérőállás",
      entities: "Entitások kézi megadása",
      power_import: "Pillanatnyi vételezés",
      power_export: "Pillanatnyi visszatáplálás",
      energy_import: "Vételezés összesen (1.8.0)",
      energy_import_t1: "Vételezés T1 (1.8.1)",
      energy_import_t2: "Vételezés T2 (1.8.2)",
      energy_export: "Visszatáplálás összesen (2.8.0)",
      energy_export_t1: "Visszatáplálás T1 (2.8.1)",
      energy_export_t2: "Visszatáplálás T2 (2.8.2)",
      gas: "Gáz",
      voltage: "Feszültség",
      current: "Áram",
      power_import_p: "Vételezés",
      power_export_p: "Visszatáplálás",
      h_device: "Üresen hagyva a kártya magától megkeresi.",
      h_range: "Alapértelmezett: 24 óra.",
      h_fuse: "Ha megadod, a sávok ehhez viszonyítanak, és 80% fölött figyelmeztetnek.",
    },
    en: {
      name: "Title",
      language: "Language",
      lang_auto: "Home Assistant language",
      h_language: "Default: Hungarian.",
      device: "SlimmeLezer device",
      fuse: "Breaker rating per phase",
      range: "Default chart range",
      voltage_min: "Lower voltage limit",
      voltage_max: "Upper voltage limit",
      show_chart: "Chart",
      show_phases: "Phases",
      show_readings: "Meter reading",
      entities: "Set entities by hand",
      power_import: "Power import",
      power_export: "Power export",
      energy_import: "Import total (1.8.0)",
      energy_import_t1: "Import T1 (1.8.1)",
      energy_import_t2: "Import T2 (1.8.2)",
      energy_export: "Export total (2.8.0)",
      energy_export_t1: "Export T1 (2.8.1)",
      energy_export_t2: "Export T2 (2.8.2)",
      gas: "Gas",
      voltage: "Voltage",
      current: "Current",
      power_import_p: "Import",
      power_export_p: "Export",
      h_device: "Leave empty to detect it automatically.",
      h_range: "Default: 24 h.",
      h_fuse: "If set, the bars scale to it and warn above 80%.",
    },
  };

  const HOUR = 3600e3;
  const DAY = 24 * HOUR;
  const REFRESH = 5 * 60e3;
  const SCALE = { W: 0.001, kW: 1, MW: 1000, Wh: 0.001, kWh: 1, MWh: 1000, mA: 0.001, A: 1, mV: 0.001, V: 1 };
  const UP = "M12 4l-7 7h4.5v9h5v-9H19z";
  const DOWN = "M12 20l7-7h-4.5V4h-5v9H5z";
  const WARN = "M12 2L1 21h22zm1 16h-2v-2h2zm0-4h-2V9h2z";

  const LANGUAGES = ["hu", "en", "auto"];
  /* A Home Assistant felületének nyelve (a szerkesztőhöz és a language: auto beállításhoz). */
  const haLang = (hass) =>
    String(hass?.locale?.language || hass?.language || navigator.language || "en").startsWith("hu") ? "hu" : "en";
  /* A kártya nyelve: alapból magyar. */
  const cardLang = (config, hass) => (config.language === "auto" ? haLang(hass) : config.language);

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };
  const svgEl = (tag, attrs = {}, text) => {
    const n = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    if (text !== undefined) n.textContent = text;
    return n;
  };
  const icon = (path, cls) => {
    const s = svgEl("svg", { viewBox: "0 0 24 24", class: `ico ${cls || ""}`, "aria-hidden": "true" });
    s.append(svgEl("path", { d: path }));
    return s;
  };

  /* Éjfél a Home Assistant időzónájában (nem a telefonéban). */
  const tzOffset = (ts, tz) => {
    const p = {};
    new Intl.DateTimeFormat("en-US", {
      timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric",
      hour: "numeric", minute: "numeric", second: "numeric",
    }).formatToParts(ts).forEach((x) => (p[x.type] = +x.value));
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(ts / 1000) * 1000;
  };
  const midnight = (ts, tz, daysAgo = 0) => {
    const wall = ts + tzOffset(ts, tz);
    const target = Math.floor(wall / DAY) * DAY - daysAgo * DAY;
    let out = target - tzOffset(target, tz);
    out = target - tzOffset(out, tz);
    return out;
  };

  const niceStep = (max, n) => {
    const raw = max / n;
    const mag = 10 ** Math.floor(Math.log10(raw));
    const f = raw / mag;
    return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * mag;
  };

  const CSS = `
    :host {
      --sl-import: var(--energy-grid-consumption-color, #488fc2);
      --sl-export: var(--energy-grid-return-color, #8353d1);
      --sl-ink: var(--primary-text-color, #212121);
      --sl-ink2: var(--secondary-text-color, #727272);
      --sl-line: var(--divider-color, rgba(0,0,0,.12));
      --sl-surface: var(--ha-card-background, var(--card-background-color, #fff));
      --sl-track: color-mix(in srgb, var(--sl-ink) 10%, transparent);
      --sl-warn: var(--warning-color, #ffa600);
      --sl-crit: var(--error-color, #db4437);
      display: block;
    }
    ha-card { height: 100%; box-sizing: border-box; overflow: hidden; color: var(--sl-ink); container-type: inline-size; }
    .wrap { padding: 16px; display: flex; flex-direction: column; gap: 20px; }
    [hidden] { display: none !important; }
    button { font: inherit; color: inherit; background: none; border: 0; padding: 0; margin: 0; text-align: inherit; cursor: pointer; }
    button:focus-visible, svg.plot:focus-visible { outline: 2px solid var(--primary-color, #03a9f4); outline-offset: 2px; border-radius: 6px; }
    .ico { width: 1em; height: 1em; fill: currentColor; flex: none; }
    .imp { color: var(--sl-import); } .exp { color: var(--sl-export); } .none { color: var(--sl-ink2); }

    .head { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
    .title { font-size: 16px; font-weight: 500; line-height: 24px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .status { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; color: var(--sl-ink2); white-space: nowrap; }
    .status i { width: 8px; height: 8px; border-radius: 50%; background: var(--success-color, #43a047); }
    .status.off i { background: none; box-shadow: inset 0 0 0 2px var(--sl-crit); }

    .hero { display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 12px 24px; margin-top: -8px; }
    .now { display: block; }
    .big { display: block; font-size: 46px; line-height: 1.05; font-weight: 500; letter-spacing: -.02em; white-space: nowrap; }
    .big small { font-size: 20px; font-weight: 400; letter-spacing: 0; color: var(--sl-ink2); margin-left: 6px; }
    .dir { display: flex; align-items: center; gap: 6px; margin-top: 6px; font-size: 14px; line-height: 20px; }
    .dir .ico { font-size: 18px; }
    .today { display: grid; grid-template-columns: auto auto; gap: 2px 10px; font-size: 14px; line-height: 20px; }
    .today .cap { grid-column: 1 / -1; font-size: 12px; line-height: 16px; color: var(--sl-ink2); }
    .today button { display: contents; }
    .today .k { display: inline-flex; align-items: center; gap: 4px; color: var(--sl-ink2); }
    .today .k .ico { font-size: 16px; }
    .today .v { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }

    .alerts { display: flex; flex-direction: column; gap: 6px; margin: 0; padding: 0; list-style: none; }
    .alerts li { display: flex; gap: 8px; align-items: center; font-size: 14px; line-height: 20px; padding: 8px 12px; border-radius: 8px;
      background: color-mix(in srgb, var(--c) 14%, transparent); }
    .alerts .ico { color: var(--c); font-size: 18px; }

    .bar { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px 12px; margin-bottom: 8px; }
    .legend { display: flex; gap: 14px; font-size: 12px; color: var(--sl-ink2); }
    .legend span { display: inline-flex; align-items: center; gap: 6px; }
    .legend i { width: 10px; height: 10px; border-radius: 3px; background: currentColor; }
    .legend b { font-weight: 400; color: var(--sl-ink2); }
    .seg { display: inline-flex; gap: 2px; margin-right: -8px; }
    .seg button { font-size: 12px; line-height: 16px; padding: 6px 8px; border-radius: 8px; color: var(--sl-ink2); }
    .seg button[aria-pressed="true"] { background: var(--sl-track); color: var(--sl-ink); font-weight: 500; }
    .chart { position: relative; height: 168px; }
    svg.plot { display: block; width: 100%; height: 100%; touch-action: pan-y; }
    .chart.busy svg.plot { opacity: .45; }
    .grid { stroke: var(--sl-line); stroke-width: 1; shape-rendering: crispEdges; }
    .zero { stroke: var(--sl-ink2); stroke-width: 1; shape-rendering: crispEdges; opacity: .6; }
    .tick { fill: var(--sl-ink2); font-size: 11px; font-variant-numeric: tabular-nums; }
    .l { fill: none; stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; stroke: currentColor; }
    .a { fill: currentColor; opacity: .16; stroke: none; }
    .b { fill: currentColor; } .b.dim { opacity: .4; }
    .cross { stroke: var(--sl-ink2); stroke-width: 1; }
    .dot { fill: currentColor; stroke: var(--sl-surface); stroke-width: 2; }
    .msg { position: absolute; inset: 0; display: grid; place-items: center; text-align: center; font-size: 14px; color: var(--sl-ink2); padding: 0 24px; pointer-events: none; }
    .tip { position: absolute; top: 0; left: 0; pointer-events: none; background: var(--sl-surface); border: 1px solid var(--sl-line);
      border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,.18); padding: 6px 10px; font-size: 12px; line-height: 18px; white-space: nowrap; z-index: 1; }
    .tip .t { color: var(--sl-ink2); }
    .tip .r { display: flex; align-items: center; gap: 6px; }
    .tip .r i { width: 8px; height: 8px; border-radius: 2px; background: currentColor; }
    .tip .r b { color: var(--sl-ink); font-weight: 500; font-variant-numeric: tabular-nums; }

    .phases { display: grid; grid-template-columns: auto minmax(60px, 1fr) auto auto minmax(56px, .55fr) auto; align-items: center; column-gap: 10px; row-gap: 4px; font-size: 14px; }
    .phases.nopower { grid-template-columns: auto minmax(60px, 1fr) auto minmax(56px, .55fr) auto; }
    .phases .ph { display: contents; }
    .phases .cap { font-size: 12px; line-height: 16px; color: var(--sl-ink2); white-space: nowrap; }
    .phases .c1 { grid-column: 2 / -3; } .phases .c2 { grid-column: -3 / -1; }
    .phases .num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
    .phases button { min-height: 28px; display: flex; align-items: center; width: 100%; }
    .phases button.num { justify-content: flex-end; }
    .phases .pw { color: var(--sl-ink2); }
    .phases .lab { font-weight: 500; }
    .track { position: relative; display: block; width: 100%; height: 8px; border-radius: 4px; background: var(--sl-track); overflow: hidden; }
    .fill { position: absolute; inset: 0 auto 0 0; background: currentColor; border-radius: 0 4px 4px 0; transition: width .4s ease; }
    .volt { position: relative; display: block; width: 100%; height: 12px; }
    .volt::before { content: ""; position: absolute; left: 0; right: 0; top: 5px; height: 2px; border-radius: 1px; background: var(--sl-track); }
    .volt .ok { position: absolute; top: 5px; height: 2px; background: var(--sl-ink2); opacity: .7; }
    .volt .mid { position: absolute; left: 50%; top: 2px; width: 1px; height: 8px; background: var(--sl-ink2); }
    .volt .pin { position: absolute; top: 1px; width: 10px; height: 10px; margin-left: -5px; border-radius: 50%; background: var(--sl-ink);
      box-shadow: 0 0 0 2px var(--sl-surface); transition: left .4s ease; }
    .volt .pin.bad { background: var(--sl-crit); }

    .readings { border-top: 1px solid var(--sl-line); padding-top: 14px; display: grid; grid-template-columns: auto 1fr auto; column-gap: 12px; font-size: 14px; }
    .readings .cap { grid-column: 1 / -1; font-size: 12px; line-height: 16px; color: var(--sl-ink2); margin-bottom: 4px; }
    .readings button { display: grid; grid-column: 1 / -1; grid-template-columns: subgrid; align-items: baseline; line-height: 20px; padding: 4px 0; }
    .readings .code { color: var(--sl-ink2); font-variant-numeric: tabular-nums; }
    .readings .val { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
    .readings .val span { color: var(--sl-ink2); }
    .empty { font-size: 14px; line-height: 20px; color: var(--sl-ink2); margin: 0; }

    @container (max-width: 380px) {
      .phases { column-gap: 8px; }
      .phases .pw { display: none; }
      .phases, .phases.nopower { grid-template-columns: auto minmax(48px, 1fr) auto minmax(44px, .55fr) auto; }
      .big { font-size: 40px; }
    }
    @media (prefers-reduced-motion: reduce) { .fill, .volt .pin { transition: none; } }
  `;

  class SlimmelezerCard extends HTMLElement {
    static getStubConfig() {
      return {};
    }

    static getConfigForm() {
      const lang = haLang(document.querySelector("home-assistant")?.hass);
      const L = EDITOR_LABELS[lang];
      const ent = (name, device_class) => ({
        name,
        selector: { entity: { filter: [{ domain: "sensor", ...(device_class ? { device_class } : {}) }] } },
      });
      const phase = (n) => [
        ent(`voltage_l${n}`, "voltage"),
        ent(`current_l${n}`, "current"),
        ent(`power_import_l${n}`, "power"),
        ent(`power_export_l${n}`, "power"),
      ];
      const num = (name, min, max, unit) => ({
        name, selector: { number: { min, max, mode: "box", unit_of_measurement: unit } },
      });
      return {
        schema: [
          { name: "name", selector: { text: {} } },
          { name: "device", selector: { device: { filter: [{ integration: "esphome" }] } } },
          {
            type: "grid", name: "", flatten: true, schema: [
              {
                name: "language",
                selector: {
                  select: {
                    mode: "list",
                    options: [
                      { value: "hu", label: "Magyar" },
                      { value: "en", label: "English" },
                      { value: "auto", label: L.lang_auto },
                    ],
                  },
                },
              },
              {
                name: "range",
                selector: {
                  select: {
                    mode: "list",
                    options: ["24h", "7d", "30d"].map((v) => ({ value: v, label: TEXT[lang][`r${v}`] })),
                  },
                },
              },
            ],
          },
          num("fuse", 1, 200, "A"),
          {
            type: "grid", name: "", flatten: true, schema: [
              num("voltage_min", 90, 260, "V"),
              num("voltage_max", 90, 280, "V"),
            ],
          },
          {
            type: "grid", name: "", flatten: true, column_min_width: "120px",
            schema: ["show_chart", "show_phases", "show_readings"].map((name) => ({
              name, default: true, selector: { boolean: {} },
            })),
          },
          {
            type: "expandable", name: "entities", title: L.entities, schema: [
              ent("power_import", "power"), ent("power_export", "power"),
              ent("energy_import", "energy"), ent("energy_import_t1", "energy"), ent("energy_import_t2", "energy"),
              ent("energy_export", "energy"), ent("energy_export_t1", "energy"), ent("energy_export_t2", "energy"),
              ent("gas"), ...phase(1), ...phase(2), ...phase(3),
            ],
          },
        ],
        computeLabel: (s) => {
          const m = /^(voltage|current|power_import|power_export)_l([123])$/.exec(s.name);
          if (m) return `L${m[2]} – ${L[m[1].startsWith("power") ? `${m[1]}_p` : m[1]]}`;
          return L[s.name];
        },
        computeHelper: (s) => L[`h_${s.name}`],
      };
    }

    constructor() {
      super();
      this.attachShadow({ mode: "open" });
      this._range = "24h";
      this._cache = {};
      this._ent = {};
    }

    setConfig(config) {
      if (!config) throw new Error("Invalid configuration");
      const c = {
        language: "hu", voltage_min: 207, voltage_max: 253, range: "24h",
        show_chart: true, show_phases: true, show_readings: true,
        // A szerkesztőben kiürített mező ne írja felül az alapértéket.
        ...Object.fromEntries(Object.entries(config).filter(([, v]) => v !== undefined && v !== null && v !== "")),
      };
      if (!LANGUAGES.includes(c.language)) throw new Error('language: "hu", "en" vagy "auto" lehet');
      if (!["24h", "7d", "30d"].includes(c.range)) throw new Error('range: "24h", "7d" vagy "30d" lehet');
      if (!(Number(c.voltage_min) < Number(c.voltage_max))) throw new Error("voltage_min < voltage_max kell legyen");
      if (c.entities && typeof c.entities !== "object") throw new Error("entities: kulcs-érték párok kellenek");
      if (!this._config || this._config.range !== c.range) this._range = c.range;
      this._config = c;
      this._cache = {};
      this._entReg = undefined;
      this._sig = undefined;
      if (this._hass) this._start();
    }

    set hass(hass) {
      const first = !this._hass;
      this._hass = hass;
      if (!this._config) return;
      if (first || cardLang(this._config, hass) !== this._lang) return this._start();
      this._resolve();
      this._update();
    }

    connectedCallback() {
      this._timer = setInterval(() => this._load(true), REFRESH);
      this._ro = new ResizeObserver(() => this._drawChart());
      if (this._els?.chart) this._ro.observe(this._els.chart);
      if (this._hass && this._config) this._load();
    }

    disconnectedCallback() {
      clearInterval(this._timer);
      this._ro?.disconnect();
    }

    getCardSize() {
      const c = this._config || {};
      return 3 + (c.show_chart ? 4 : 0) + (c.show_phases ? 3 : 0) + (c.show_readings ? 3 : 0);
    }

    getGridOptions() {
      return { columns: 12, min_columns: 6 };
    }

    /* ---------------- adatok ---------------- */

    _start() {
      this._lang = cardLang(this._config, this._hass);
      this._t = TEXT[this._lang];
      this._tz = this._hass.config?.time_zone || Intl.DateTimeFormat().resolvedOptions().timeZone;
      this._sig = undefined;
      this._resolve();
      this._skeleton();
      this._update();
      this._load();
    }

    _resolve() {
      const h = this._hass;
      const manual = Object.fromEntries(Object.entries(this._config.entities || {}).filter(([k, v]) => v && SUFFIX[k]));
      const count = Object.keys(h.states).length;
      if (this._entReg === h.entities && this._entCount === count) return;
      this._entReg = h.entities;
      this._entCount = count;

      const groups = new Map();
      for (const id of Object.keys(h.states)) {
        if (!id.startsWith("sensor.")) continue;
        const hit = PATTERNS.find(([, re]) => re.test(id));
        if (!hit) continue;
        const reg = h.entities?.[id];
        if (this._config.device && reg?.device_id !== this._config.device) continue;
        const gid = reg?.device_id || "-";
        const g = groups.get(gid) || { ids: {}, score: 0 };
        if (!g.ids[hit[0]]) {
          g.ids[hit[0]] = id;
          g.score += 1 + (reg?.platform === "esphome" ? 0.5 : 0) + (/slimme/i.test(id) ? 0.5 : 0);
        }
        groups.set(gid, g);
      }
      const best = [...groups.values()].sort((a, b) => b.score - a.score)[0];
      const next = { ...(best?.ids || {}), ...manual };
      if (JSON.stringify(next) !== JSON.stringify(this._ent)) {
        this._ent = next;
        this._cache = {};
        this._sig = undefined;
        if (this._els) this._load();
      }
    }

    _raw(key) {
      return this._hass.states[this._ent[key]];
    }

    /* Érték kW / kWh / A / V egységben, vagy undefined. */
    _num(key) {
      const s = this._raw(key);
      if (!s || s.state === "" || s.state === "unknown" || s.state === "unavailable") return undefined;
      const v = Number(s.state);
      return Number.isFinite(v) ? v * (SCALE[s.attributes.unit_of_measurement] ?? 1) : undefined;
    }

    /* Az "unknown" azt jelenti, hogy a mérő nem küldi ezt az adatot; az "unavailable" csak kapcsolatszakadás. */
    _has(key) {
      const s = this._raw(key);
      return !!s && s.state !== "unknown" && s.state !== "";
    }

    _energyKeys(dir) {
      const total = this._num(`energy_${dir}`);
      if (total > 0) return [`energy_${dir}`];
      const t = ["t1", "t2"].map((x) => `energy_${dir}_${x}`).filter((k) => this._has(k));
      return t.length ? t : this._has(`energy_${dir}`) ? [`energy_${dir}`] : [];
    }

    _fmt(v, digits, min = digits) {
      const nf = this._hass.locale?.number_format;
      const loc = { comma_decimal: "en-US", decimal_comma: "de", space_comma: "fr", quote_decimal: "de-CH" }[nf] || this._lang;
      return new Intl.NumberFormat(nf === "system" ? undefined : loc, {
        maximumFractionDigits: digits, minimumFractionDigits: min, useGrouping: nf !== "none",
      }).format(v);
    }
    _power(kw) {
      const [v, unit] = Math.abs(kw) < 0.9995 ? [this._fmt(Math.round(kw * 1000), 0), "W"] : [this._fmt(kw, 2), "kW"];
      return [v.replace("-", "\u2212"), unit];
    }
    _powerText(kw) {
      return this._power(kw).join("\u00a0");
    }
    _kwh(v) {
      return `${this._fmt(v, v < 100 ? 1 : 0)}\u00a0kWh`;
    }

    async _load(force = false) {
      if (!this._hass?.callWS || !this._config || !this.isConnected) return;
      const cache = this._cache;
      if (force) cache.stale = true;
      await Promise.all([this._loadToday(cache, force), this._loadRange(cache, this._range, force)]);
    }

    _stats(ids, start, period, types) {
      return this._hass.callWS({
        type: "recorder/statistics_during_period",
        start_time: new Date(start).toISOString(),
        statistic_ids: ids, period, types,
        units: { energy: "kWh", power: "kW" },
      });
    }

    async _loadToday(cache, force) {
      const now = Date.now();
      if (!force && cache.today && now - cache.today.at < REFRESH) return;
      const imp = this._energyKeys("import");
      const exp = this._energyKeys("export");
      const keys = [...imp, ...exp, ...(this._has("gas") ? ["gas"] : [])];
      if (!keys.length) return;
      const from = midnight(now, this._tz);
      try {
        const res = await this._stats(keys.map((k) => this._ent[k]), from, "5minute", ["change", "state"]);
        if (cache !== this._cache) return;
        const by = {};
        for (const k of keys) {
          const rows = res[this._ent[k]];
          if (rows?.length) {
            by[k] = { sum: rows.reduce((a, r) => a + (r.change || 0), 0), last: rows[rows.length - 1].state };
          }
        }
        cache.today = { at: now, from, imp, exp, by };
        this._sig = undefined;
        this._update();
      } catch (e) {
        console.warn(TAG, e);
      }
    }

    /* Mai összeg = statisztika éjfél óta + ami az utolsó 5 perces lezárás óta jött. */
    _today(kind) {
      const c = this._cache.today;
      if (!c || midnight(Date.now(), this._tz) !== c.from) return undefined;
      const keys = kind === "gas" ? ["gas"] : c[kind];
      let sum;
      for (const k of keys) {
        const r = c.by[k];
        if (!r) continue;
        const live = this._num(k);
        sum = (sum || 0) + r.sum + (live !== undefined && r.last != null ? Math.max(0, live - r.last) : 0);
      }
      return sum;
    }

    async _loadRange(cache, range, force) {
      if (!this._config.show_chart) return;
      const now = Date.now();
      if (!force && cache[range] && now - cache[range].at < REFRESH) return this._drawChart();
      this._busy(true);
      try {
        const data = range === "24h" ? await this._load24h(now) : await this._loadDays(now, range === "7d" ? 7 : 30);
        if (cache !== this._cache) return;
        cache[range] = { at: now, ...data };
      } catch (e) {
        console.warn(TAG, e);
        if (cache === this._cache && !cache[range]) cache[range] = { at: 0, error: true };
      }
      if (range === this._range) {
        this._busy(false);
        this._drawChart();
      }
    }

    async _load24h(now) {
      const from = now - DAY;
      const ids = ["power_import", "power_export"].filter((k) => this._ent[k]);
      const res = ids.length ? await this._stats(ids.map((k) => this._ent[k]), from, "5minute", ["mean"]) : {};
      const out = { imp: [], exp: [] };
      const missing = [];
      for (const k of ids) {
        const rows = res[this._ent[k]] || [];
        if (rows.length > 1) {
          out[k === "power_import" ? "imp" : "exp"] = rows
            .filter((r) => r.mean != null)
            .map((r) => ({ t: +new Date(r.start) + 150e3, v: Math.max(0, r.mean) }));
        } else missing.push(k);
      }
      if (missing.length) {
        // Nincs state_class -> nincs statisztika: a nyers előzményekből számolunk 5 perces átlagot.
        const hist = await this._hass.callWS({
          type: "history/history_during_period",
          start_time: new Date(from).toISOString(), end_time: new Date(now).toISOString(),
          entity_ids: missing.map((k) => this._ent[k]),
          minimal_response: true, no_attributes: true, significant_changes_only: false,
        });
        for (const k of missing) {
          const f = SCALE[this._raw(k)?.attributes.unit_of_measurement] ?? 1;
          out[k === "power_import" ? "imp" : "exp"] = this._bucket(hist[this._ent[k]] || [], from, now, f);
        }
      }
      return { from, to: now, ...out };
    }

    _bucket(states, from, to, factor) {
      const step = 300e3;
      const n = Math.ceil((to - from) / step);
      const sum = new Float64Array(n);
      const dur = new Float64Array(n);
      states.forEach((s, i) => {
        const v = Number(s.s);
        if (s.s === "" || !Number.isFinite(v)) return;
        let a = Math.max(from, (s.lu ?? s.lc) * 1000);
        const b = Math.min(to, i + 1 < states.length ? (states[i + 1].lu ?? states[i + 1].lc) * 1000 : to);
        while (a < b) {
          const j = Math.min(n - 1, Math.floor((a - from) / step));
          const end = Math.min(b, from + (j + 1) * step);
          if (end <= a) break;
          sum[j] += v * factor * (end - a);
          dur[j] += end - a;
          a = end;
        }
      });
      const out = [];
      for (let j = 0; j < n; j++) if (dur[j]) out.push({ t: from + (j + 0.5) * step, v: Math.max(0, sum[j] / dur[j]) });
      return out;
    }

    async _loadDays(now, n) {
      const imp = this._energyKeys("import");
      const exp = this._energyKeys("export");
      const keys = [...imp, ...exp];
      const from = midnight(now, this._tz, n - 1);
      const res = keys.length ? await this._stats(keys.map((k) => this._ent[k]), from, "day", ["change"]) : {};
      const days = [];
      for (let i = n - 1; i >= 0; i--) days.push({ t: midnight(now, this._tz, i), imp: undefined, exp: undefined });
      const put = (ks, f) => ks.forEach((k) => (res[this._ent[k]] || []).forEach((r) => {
        const t = +new Date(r.start);
        const d = days.find((x) => Math.abs(x.t - t) < 2 * HOUR);
        if (d && r.change != null) d[f] = (d[f] || 0) + Math.max(0, r.change);
      }));
      put(imp, "imp");
      put(exp, "exp");
      return { days };
    }

    /* ---------------- felület ---------------- */

    _more(key) {
      const entityId = this._ent[key];
      if (entityId) this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
    }

    _skeleton() {
      const t = this._t;
      const c = this._config;
      const E = (this._els = {});
      this._ro?.disconnect();
      const card = el("ha-card");
      const wrap = el("div", "wrap");
      const style = el("style");
      style.textContent = CSS;

      const head = el("div", "head");
      E.title = el("div", "title", c.name || t.title);
      E.status = el("div", "status");
      E.status.append(el("i"), (E.statusText = el("span")));
      head.append(E.title, E.status);

      E.empty = el("p", "empty", t.notfound);

      E.hero = el("div", "hero");
      E.now = el("button", "now");
      E.now.type = "button";
      E.big = el("span", "big");
      E.dir = el("span", "dir");
      E.now.append(E.big, E.dir);
      E.now.onclick = () => this._more(this._net() < 0 ? "power_export" : "power_import");
      E.today = el("div", "today");
      E.hero.append(E.now, E.today);

      E.alerts = el("ul", "alerts");
      E.alerts.setAttribute("role", "status");

      E.chartBox = el("section");
      const bar = el("div", "bar");
      E.legend = el("div", "legend");
      const seg = el("div", "seg");
      E.seg = ["24h", "7d", "30d"].map((r) => {
        const b = el("button", "", t[`r${r}`]);
        b.type = "button";
        b.setAttribute("aria-pressed", String(r === this._range));
        b.onclick = () => {
          this._range = r;
          E.seg.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
          this._hideTip();
          this._loadRange(this._cache, r, false);
        };
        seg.append(b);
        return b;
      });
      bar.append(E.legend, seg);
      E.chart = el("div", "chart");
      E.svg = svgEl("svg", { class: "plot", tabindex: "0", role: "img", "aria-label": t.chart });
      E.msg = el("div", "msg", t.loading);
      E.tip = el("div", "tip");
      E.tip.hidden = true;
      E.tip.setAttribute("aria-live", "polite");
      E.chart.append(E.svg, E.msg, E.tip);
      E.chartBox.append(bar, E.chart);
      E.svg.addEventListener("pointermove", (e) => this._hover(e.clientX - E.svg.getBoundingClientRect().left));
      E.svg.addEventListener("pointerdown", (e) => this._hover(e.clientX - E.svg.getBoundingClientRect().left));
      E.svg.addEventListener("pointerleave", () => this._hideTip());
      E.svg.addEventListener("blur", () => this._hideTip());
      E.svg.addEventListener("keydown", (e) => {
        if (e.key === "Escape") return this._hideTip();
        const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
        if (!d || !this._plot?.pts.length) return;
        e.preventDefault();
        const n = this._plot.pts.length;
        const stride = n > 60 ? 6 : 1;
        this._tipIndex(Math.max(0, Math.min(n - 1, (this._tipAt ?? n) + d * stride)));
      });

      E.phases = el("div", "phases");
      E.readings = el("div", "readings");
      wrap.append(head, E.empty, E.hero, E.alerts, E.chartBox, E.phases, E.readings);
      card.append(wrap);
      this.shadowRoot.replaceChildren(style, card);
      this._ro?.observe(E.chart);
    }

    _net() {
      return (this._num("power_import") || 0) - (this._num("power_export") || 0);
    }

    _update() {
      if (!this._els) return;
      const sig = KEYS.map((k) => { const s = this._raw(k); return s ? s.state : ""; }).join("|");
      if (sig === this._sig) return;
      this._sig = sig;

      const E = this._els;
      const t = this._t;
      const c = this._config;
      const found = !!(this._raw("power_import") || this._raw("power_export"));
      E.empty.hidden = found;
      E.status.hidden = E.hero.hidden = !found;
      E.chartBox.hidden = !found || !c.show_chart;
      E.phases.hidden = !found || !c.show_phases;
      E.readings.hidden = !found || !c.show_readings;
      E.alerts.hidden = true;
      if (!found) return;

      const online = this._num("power_import") !== undefined || this._num("power_export") !== undefined;
      E.status.classList.toggle("off", !online);
      E.statusText.textContent = online ? t.live : t.offline;

      const net = this._net();
      const dir = !online ? "" : Math.abs(net) < 0.0005 ? "none" : net > 0 ? "imp" : "exp";
      const [val, unit] = online ? this._power(Math.abs(net)) : ["–", "kW"];
      E.big.replaceChildren(document.createTextNode(val), el("small", "", unit));
      E.dir.replaceChildren();
      if (dir) {
        if (dir !== "none") E.dir.append(icon(dir === "imp" ? DOWN : UP, dir));
        E.dir.append(document.createTextNode({ imp: t.importing, exp: t.exporting, none: t.balanced }[dir]));
      }

      this._drawToday();
      const alerts = c.show_phases ? this._drawPhases() : [];
      E.alerts.hidden = !alerts.length;
      E.alerts.replaceChildren(...alerts.map((a) => {
        const li = el("li");
        li.style.setProperty("--c", `var(--sl-${a.level})`);
        li.append(icon(WARN), el("span", "", a.text));
        return li;
      }));
      if (c.show_readings) this._drawReadings();
      if (c.show_chart) this._drawChart();
    }

    _drawToday() {
      const { today } = this._els;
      const t = this._t;
      today.replaceChildren();
      const rows = [];
      const imp = this._today("imp");
      const exp = this._today("exp");
      const gas = this._today("gas");
      if (imp !== undefined) rows.push([DOWN, "imp", t.imp, this._kwh(imp), this._cache.today.imp[0]]);
      if (exp !== undefined && (exp > 0 || this._num(this._cache.today.exp[0]) > 0)) {
        rows.push([UP, "exp", t.exp, this._kwh(exp), this._cache.today.exp[0]]);
      }
      if (gas !== undefined && this._num("gas") > 0) {
        rows.push([null, "", t.gas, `${this._fmt(gas, 2)}\u00a0${this._raw("gas").attributes.unit_of_measurement || "m³"}`, "gas"]);
      }
      if (!rows.length) return;
      today.append(el("div", "cap", t.today));
      for (const [ic, cls, label, v, key] of rows) {
        const b = el("button");
        b.type = "button";
        const k = el("span", "k");
        if (ic) k.append(icon(ic, cls));
        k.append(document.createTextNode(label));
        b.append(k, el("span", "v", v));
        b.onclick = () => this._more(key);
        today.append(b);
      }
    }

    _drawPhases() {
      const { phases } = this._els;
      const c = this._config;
      const t = this._t;
      const alerts = [];
      const rows = [1, 2, 3].map((n) => {
        const k = (x) => `${x}_l${n}`;
        if (!this._has(k("voltage")) && !this._has(k("current")) && !this._has(k("power_import"))) return null;
        const v = this._num(k("voltage"));
        const pi = this._num(k("power_import"));
        const pe = this._num(k("power_export"));
        const p = pi === undefined && pe === undefined ? undefined : (pi || 0) - (pe || 0);
        let a = this._num(k("current"));
        const calc = a === undefined && p !== undefined && v > 0;
        if (calc) a = Math.abs(p * 1000) / v;
        if (a !== undefined) a = Math.abs(a);
        return { n, v, p, a, calc, key: this._has(k("current")) ? k("current") : k("power_import"), vkey: k("voltage"), pkey: p < 0 ? k("power_export") : k("power_import") };
      }).filter(Boolean);
      phases.hidden = !rows.length;
      if (!rows.length) return alerts;

      const fuse = Number(c.fuse) > 0 ? Number(c.fuse) : 0;
      const peak = Math.max(...rows.map((r) => r.a || 0));
      const max = fuse || [10, 16, 20, 25, 32, 40, 63, 80, 100].find((x) => x >= peak) || peak;
      const hasP = rows.some((r) => r.p !== undefined);
      const hasV = rows.some((r) => this._has(r.vkey));
      const lo = Number(c.voltage_min);
      const hi = Number(c.voltage_max);
      const pad = (hi - lo) * 0.15;
      const pos = (v) => Math.max(0, Math.min(100, ((v - lo + pad) / (hi - lo + 2 * pad)) * 100));

      phases.classList.toggle("nopower", !hasP);
      phases.replaceChildren();
      const cell = (cls, text) => el("span", cls, text);
      const btn = (cls, key, label) => {
        const b = el("button", cls);
        b.type = "button";
        b.setAttribute("aria-label", label);
        b.onclick = () => this._more(key);
        return b;
      };
      phases.append(
        cell("cap c1", `${t.load} (0–${this._fmt(max, 0)}\u00a0A)`),
        cell("cap c2", hasV ? `${lo}–${hi}\u00a0V` : ""),
      );

      for (const r of rows) {
        const name = `L${r.n}`;
        const aTxt = r.a === undefined ? "–" : `${r.calc ? "≈" : ""}${this._fmt(r.a, 1)}\u00a0A`;
        const vTxt = r.v === undefined ? "–" : `${this._fmt(r.v, 0)}\u00a0V`;
        const dir = r.p === undefined || r.p === 0 ? "none" : r.p > 0 ? "imp" : "exp";

        const load = btn("", r.key, `${name} ${t.load} ${aTxt}`);
        const track = el("span", "track");
        const fill = el("span", `fill ${dir}`);
        fill.style.width = `${Math.min(100, ((r.a || 0) / max) * 100)}%`;
        track.append(fill);
        load.append(track);

        const an = btn("num", r.key, `${name} ${aTxt}`);
        an.textContent = aTxt;
        const parts = [cell("lab", name), load, an];
        if (hasP) {
          const pn = btn("num pw", r.pkey, `${name} ${r.p === undefined ? "–" : this._powerText(r.p)}`);
          pn.textContent = r.p === undefined ? "–" : this._powerText(r.p);
          parts.push(pn);
        }

        const scale = btn("", r.vkey, `${name} ${t.voltage} ${vTxt}`);
        const bad = r.v !== undefined && (r.v < lo || r.v > hi);
        if (hasV) {
          const s = el("span", "volt");
          const ok = el("span", "ok");
          ok.style.left = `${pos(lo)}%`;
          ok.style.width = `${pos(hi) - pos(lo)}%`;
          s.append(ok, el("span", "mid"));
          if (r.v !== undefined) {
            const pin = el("span", `pin${bad ? " bad" : ""}`);
            pin.style.left = `${pos(r.v)}%`;
            s.append(pin);
          }
          scale.append(s);
        }
        const vn = btn("num", r.vkey, `${name} ${vTxt}`);
        vn.textContent = hasV ? vTxt : "";
        parts.push(scale, vn);
        phases.append(...parts);

        if (fuse && r.a / fuse >= 0.8) {
          alerts.push({ level: r.a >= fuse ? "crit" : "warn", text: t.wFuse(name, aTxt, this._fmt(fuse, 0), Math.round((r.a / fuse) * 100)) });
        }
        if (bad) {
          const vt = `${this._fmt(r.v, 1)}\u00a0V`;
          alerts.push({ level: "crit", text: r.v > hi ? t.wHigh(name, vt, hi) : t.wLow(name, vt, lo) });
        }
      }
      return alerts;
    }

    _drawReadings() {
      const { readings } = this._els;
      const t = this._t;
      readings.replaceChildren();
      const defs = [
        ["energy_import", "1.8.0", `${t.imp} ${t.total}`],
        ["energy_import_t1", "1.8.1", `${t.imp} T1`],
        ["energy_import_t2", "1.8.2", `${t.imp} T2`],
        ["energy_export", "2.8.0", `${t.exp} ${t.total}`],
        ["energy_export_t1", "2.8.1", `${t.exp} T1`],
        ["energy_export_t2", "2.8.2", `${t.exp} T2`],
        ["gas", "", t.gas],
      ];
      // Nulla állású regisztert nem mutatunk: azt a mérő nem használja.
      const rows = defs.filter(([k]) => this._num(k) > 0);
      readings.hidden = !rows.length;
      if (!rows.length) return;
      readings.append(el("div", "cap", t.readings));
      for (const [key, code, label] of rows) {
        const b = el("button");
        b.type = "button";
        b.onclick = () => this._more(key);
        const txt = this._fmt(this._num(key), 3);
        const m = /^(.*)([.,]\d{3})$/.exec(txt);
        const unit = key === "gas" ? this._raw(key).attributes.unit_of_measurement || "m³" : "kWh";
        const val = el("span", "val", m ? m[1] : txt);
        val.append(el("span", "", `${m ? m[2] : ""}\u00a0${unit}`));
        b.append(el("span", "code", code), el("span", "", label), val);
        readings.append(b);
      }
    }

    /* ---------------- grafikon ---------------- */

    _busy(on) {
      const E = this._els;
      if (!E) return;
      E.chart.classList.toggle("busy", on);
      if (on && !this._plot) {
        E.msg.hidden = false;
        E.msg.textContent = this._t.loading;
      }
    }

    _date(ts, opts) {
      return new Intl.DateTimeFormat(this._lang, { timeZone: this._tz, ...opts }).format(ts);
    }

    _drawChart() {
      const E = this._els;
      const W = E?.chart.clientWidth;
      const H = E?.chart.clientHeight;
      if (!W || !H) return;
      const data = this._cache[this._range];
      if (!data) return;
      const t = this._t;
      const is24 = this._range === "24h";

      let pts;
      if (data.error) pts = [];
      else if (is24) {
        const m = new Map();
        data.imp.forEach((p) => m.set(p.t, { t: p.t, imp: p.v }));
        data.exp.forEach((p) => {
          // A két sor mintái azonos 5 perces rácson vannak.
          const o = m.get(p.t) || { t: p.t };
          o.exp = p.v;
          m.set(p.t, o);
        });
        pts = [...m.values()].sort((a, b) => a.t - b.t);
        const i = this._num("power_import");
        const e = this._num("power_export");
        if (pts.length && (i !== undefined || e !== undefined)) {
          pts.push({ t: Date.now(), imp: i, exp: e, live: true });
        }
      } else {
        pts = data.days.map((d) => ({ ...d }));
        const last = pts[pts.length - 1];
        last.imp = this._today("imp") ?? last.imp;
        last.exp = this._today("exp") ?? last.exp;
        last.live = true;
        if (!pts.some((p) => p.imp !== undefined || p.exp !== undefined)) pts = [];
      }

      E.svg.replaceChildren();
      E.svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      E.msg.hidden = pts.length > 0;
      E.msg.textContent = data.error ? t.histerror : t.nohistory;
      const maxUp = Math.max(0, ...pts.map((p) => p.imp || 0));
      const maxDn = Math.max(0, ...pts.map((p) => p.exp || 0));
      const hasExp = maxDn > 0;
      this._drawLegend(hasExp);
      this._plot = null;
      if (!pts.length) return;

      const unit = is24 ? "kW" : "kWh";
      const step = niceStep(Math.max(maxUp + maxDn, is24 ? 0.3 : 1), 5);
      const up = Math.max(1, Math.ceil(maxUp / step - 1e-9)) * step;
      const dn = hasExp ? Math.ceil(maxDn / step - 1e-9) * step : 0;
      const dec = step >= 1 ? 0 : step >= 0.1 ? 1 : 2;
      const labels = [];
      for (let v = up; v >= -dn - step / 2; v -= step) labels.push(Math.abs(v) < step / 1e6 ? 0 : v);
      const tickText = (v, i) => `${this._fmt(Math.abs(v), dec)}${i === 0 ? ` ${unit}` : ""}`;
      const L = 10 + Math.max(...labels.map((v, i) => tickText(v, i).length)) * 6.2;
      const T = 8;
      const B = H - 20;
      const R = W - 6;
      const y = (v) => T + ((up - v) / (up + dn)) * (B - T);

      labels.forEach((v, i) => {
        E.svg.append(svgEl("line", { x1: L, x2: R, y1: Math.round(y(v)) + 0.5, y2: Math.round(y(v)) + 0.5, class: v === 0 ? "zero" : "grid" }));
        E.svg.append(svgEl("text", { x: L - 6, y: y(v) + 4, "text-anchor": "end", class: "tick" }, tickText(v, i)));
      });

      let x;
      if (is24) {
        const to = pts[pts.length - 1].t;
        const from = to - DAY;
        pts = pts.filter((p) => p.t >= from);
        x = (p) => L + ((p.t - from) / DAY) * (R - L);
        const hrs = W < 330 ? 6 : 4;
        const base = midnight(to, this._tz, 1);
        for (let k = 0; k <= 48 / hrs; k++) {
          const ts = midnight(to, this._tz, k * hrs >= 24 ? 0 : 1) + ((k * hrs) % 24) * HOUR;
          if (ts < from || ts > to || ts < base || k === 48 / hrs) continue;
          const px = L + ((ts - from) / DAY) * (R - L);
          if (px < L + 12 || px > R - 14) continue;
          E.svg.append(svgEl("text", { x: px, y: H - 4, "text-anchor": "middle", class: "tick" },
            this._date(ts, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" })));
        }
        const series = (f, sign, cls) => {
          const runs = [];
          let run = [];
          for (const p of pts) {
            if (p[f] === undefined) continue;
            if (run.length && p.t - run[run.length - 1].t > 16 * 60e3) { runs.push(run); run = []; }
            run.push(p);
          }
          if (run.length) runs.push(run);
          const g = svgEl("g", { class: cls });
          for (const r of runs) {
            const xy = r.map((p) => `${x(p).toFixed(1)},${y(sign * p[f]).toFixed(1)}`);
            g.append(svgEl("path", { class: "a", d: `M${x(r[0]).toFixed(1)},${y(0)}L${xy.join("L")}L${x(r[r.length - 1]).toFixed(1)},${y(0)}Z` }));
            // Vonal csak ott, ahol van forgalom, hogy a nullvonalat ne fesse át.
            let d = "";
            let pen = false;
            r.forEach((p, i) => {
              const on = p[f] > 0.0005 || r[i - 1]?.[f] > 0.0005 || r[i + 1]?.[f] > 0.0005;
              if (on) d += (pen ? "L" : "M") + xy[i];
              pen = on;
            });
            if (d) g.append(svgEl("path", { class: "l", d }));
          }
          E.svg.append(g);
        };
        series("imp", 1, "imp");
        if (hasExp) series("exp", -1, "exp");
        const last = pts[pts.length - 1];
        if (last?.live) {
          const net = (last.imp || 0) - (last.exp || 0);
          const g = svgEl("g", { class: net < 0 ? "exp" : "imp" });
          g.append(svgEl("circle", { class: "dot", cx: x(last), cy: y(net), r: 5 }));
          E.svg.append(g);
        }
      } else {
        const band = (R - L) / pts.length;
        const bw = Math.min(24, Math.max(3, band - Math.max(2, band * 0.35)));
        x = (p) => L + (pts.indexOf(p) + 0.5) * band;
        const every = pts.length > 7 ? (W < 380 ? 7 : 5) : 1;
        pts.forEach((p, i) => {
          const cx = x(p);
          const draw = (v, sign, cls) => {
            if (!v) return;
            const h = Math.abs(y(sign * v) - y(0)) - 1;
            if (h < 0.5) return;
            const r = Math.min(4, bw / 2, h);
            const y0 = y(0) - sign * 1;
            const y1 = y0 - sign * h;
            const l = cx - bw / 2;
            const s = sign;
            const g = svgEl("g", { class: cls });
            g.append(svgEl("path", {
              class: "b",
              d: `M${l},${y0}V${y1 + s * r}Q${l},${y1} ${l + r},${y1}H${l + bw - r}Q${l + bw},${y1} ${l + bw},${y1 + s * r}V${y0}Z`,
            }));
            E.svg.append(g);
          };
          draw(p.imp, 1, "imp");
          draw(p.exp, -1, "exp");
          if ((pts.length - 1 - i) % every === 0) {
            const txt = pts.length > 7
              ? this._date(p.t, { month: "numeric", day: "numeric" })
              : p.live ? t.today : this._date(p.t, { weekday: "short" });
            if (cx > L + 4) E.svg.append(svgEl("text", { x: Math.min(cx, R - 12), y: H - 4, "text-anchor": "middle", class: "tick" }, txt));
          }
        });
      }

      const cross = svgEl("g", { class: "hover" });
      E.svg.append(cross);
      this._plot = { pts, x, y, T, B, W, is24, hasExp, cross };
      if (this._tipAt !== undefined && !E.tip.hidden) this._tipIndex(Math.min(this._tipAt, pts.length - 1));
    }

    _drawLegend(hasExp) {
      const { legend } = this._els;
      const mk = (cls, text) => {
        const s = el("span", cls);
        s.append(el("i"), el("b", "", text));
        return s;
      };
      legend.replaceChildren(mk("imp", this._t.imp), ...(hasExp ? [mk("exp", this._t.exp)] : []));
    }

    _hover(px) {
      const p = this._plot;
      if (!p) return;
      let best = 0;
      let d = Infinity;
      p.pts.forEach((q, i) => {
        const dd = Math.abs(p.x(q) - px);
        if (dd < d) { d = dd; best = i; }
      });
      this._tipIndex(best);
    }

    _tipIndex(i) {
      const p = this._plot;
      const E = this._els;
      const q = p?.pts[i];
      if (!q) return;
      this._tipAt = i;
      const cx = p.x(q);
      p.cross.replaceChildren();
      p.cross.append(svgEl("line", { class: "cross", x1: cx, x2: cx, y1: p.T, y2: p.B }));
      const rows = [["imp", this._t.imp, 1], ...(p.hasExp ? [["exp", this._t.exp, -1]] : [])];
      const time = p.is24
        ? this._date(q.t, { weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
        : this._date(q.t, { month: "long", day: "numeric", weekday: "short" });
      E.tip.replaceChildren(el("div", "t", time));
      for (const [f, label, sign] of rows) {
        if (q[f] === undefined) continue;
        if (p.is24 && q[f] > 0.0005) {
          const g = svgEl("g", { class: f });
          g.append(svgEl("circle", { class: "dot", cx, cy: p.y(sign * q[f]), r: 5 }));
          p.cross.append(g);
        }
        const r = el("div", `r ${f}`);
        r.append(el("i"), el("b", "", `${label} ${p.is24 ? this._powerText(q[f]) : this._kwh(q[f])}`));
        E.tip.append(r);
      }
      E.tip.hidden = false;
      const w = E.tip.offsetWidth;
      const left = cx + 12 + w > p.W ? cx - 12 - w : cx + 12;
      E.tip.style.transform = `translate(${Math.max(0, left)}px, 0)`;
    }

    _hideTip() {
      this._tipAt = undefined;
      if (this._els) this._els.tip.hidden = true;
      this._plot?.cross.replaceChildren();
    }
  }

  if (!customElements.get(TAG)) customElements.define(TAG, SlimmelezerCard);
  window.customCards = window.customCards || [];
  if (!window.customCards.some((c) => c.type === TAG)) {
    window.customCards.push({
      type: TAG,
      name: "SlimmeLezer",
      description: "Okosmérő: pillanatnyi teljesítmény, fázisok, feszültség, napi forgalom és mérőállás.",
      preview: true,
      documentationURL: "https://github.com/LouiS22/slimmelezer-card",
      getEntitySuggestion: (hass, entityId) =>
        PATTERNS.slice(0, 2).some(([, re]) => re.test(entityId)) && hass.entities?.[entityId]?.platform === "esphome"
          ? { config: { type: `custom:${TAG}` } }
          : null,
    });
  }
  console.info(`%c SLIMMELEZER-CARD %c ${VERSION} `, "background:#488fc2;color:#fff", "");
})();
