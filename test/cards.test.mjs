import assert from "node:assert/strict";
import { test } from "node:test";
import { BEDS, DAY, makeHass } from "./hass.mjs";
import { fakeNode, load } from "./load.mjs";

// Mid-July: tomatoes, radishes and lettuce are picked, carrots still grow.
const NOW = new Date(2026, 6, 15, 10, 0).getTime();
const vg = load({ now: NOW });
const { cards } = vg;
const json = (v) => JSON.parse(JSON.stringify(v));
const settle = () => new Promise((r) => setTimeout(r, 0));

// A card whose shadow root answers every selector with fake nodes; the to-do list fetched (callWS) before the test.
const make = async (tag, config, hass = makeHass({ now: NOW })) => {
  const card = new cards[tag]();
  card.attachShadow();
  card.setConfig({ type: `custom:${tag}`, ...config });
  card.hass = hass;
  await settle();
  await settle();
  return card;
};
const html = (card) => card.shadowRoot.innerHTML;

test("both cards are registered, with their editors and a picker entry", () => {
  for (const tag of ["vegetable-garden-card", "vegetable-garden-mini-card"]) {
    assert.ok(vg.customElements.get(tag), tag);
    assert.ok(vg.customElements.get(`${tag}-editor`), `${tag}-editor`);
  }
  assert.deepEqual(json(vg.window.customCards.map((c) => c.type)), ["vegetable-garden-card", "vegetable-garden-mini-card"]);
  assert.ok(vg.window.customCards.every((c) => c.preview === true));
});

test("the crop catalogue: twelve months each, sow / grow / harvest, the southern hemisphere six months later", () => {
  for (const [key, c] of Object.entries(vg.VG_CROPS)) {
    assert.equal(c.months.length, 12, key);
    assert.match(c.months, /^[sgh.]+$/, key);
    assert.ok(c.months.includes("h"), `${key} is harvested`);
  }
  assert.equal(vg.vgPhase(vg.VG_CROPS.tomato.months, 7, false), "h", "tomatoes in August");
  assert.equal(vg.vgPhase(vg.VG_CROPS.tomato.months, 1, true), "h", "tomatoes in February down south");
  assert.equal(vg.vgPhase(vg.VG_CROPS.garlic.months, 10, false), "s", "garlic planted in November");
  const own = vg.vgCrop({ crops_override: { tomato: { months: "....ssgghh..", name: "Cherry tomatoes" }, okra: { months: ".....ssghhh.", kind: "fruit" } } }, "tomato");
  assert.equal(own.months, "....ssgghh..");
  assert.equal(own.name, "Cherry tomatoes");
  assert.equal(vg.vgCrop({ crops_override: { okra: { months: ".....ssghhh.", kind: "fruit" } } }, "okra").kind, "fruit", "a new crop");
  assert.equal(vg.vgCrop({}, "durian"), null);
});

test("a dry bed comes first: water today, with the beds and those ready in the subtitle", async () => {
  const card = await make("vegetable-garden-card", { beds: BEDS });
  const m = card._collect();
  assert.equal(m.state, "water");
  assert.equal(m.ready, 3);
  assert.deepEqual(json(m.beds.map((b) => b.dry)), [false, true, false]);
  assert.match(html(card), /lvl-water/);
  assert.match(html(card), /Water today/);
  assert.match(html(card), /3 beds · 3 ready/);
});

test("watered beds: harvest time; out of season: resting; no beds: a hint", async () => {
  const wet = makeHass({ now: NOW, moisture: ["45", "40", "50"] });
  assert.equal((await make("vegetable-garden-card", { beds: BEDS }, wet))._collect().state, "harvest");
  const growing = await make("vegetable-garden-card", { beds: [{ name: "Roots", crops: ["carrot"] }] }, wet);
  assert.equal(growing._collect().state, "growing");
  const winter = load({ now: new Date(2026, 11, 10).getTime() });
  const w = new winter.cards["vegetable-garden-card"]();
  w.attachShadow();
  w.setConfig({ beds: [{ name: "Bed 1", crops: ["tomato", "lettuce"] }] });
  w.hass = makeHass({ now: new Date(2026, 11, 10).getTime(), ws: false });
  assert.equal(w._collect().state, "rest");
  const none = await make("vegetable-garden-card", {});
  assert.equal(none._collect().state, "none");
  assert.match(html(none), /Add your beds in YAML/);
});

test("the season calendar: a row per crop, each month coloured, this month marked", async () => {
  const card = await make("vegetable-garden-card", { beds: BEDS });
  const h = html(card);
  for (const name of ["Tomatoes", "Carrots", "Radishes", "Lettuce"]) assert.ok(h.includes(`<span class="cn">${name}</span>`), name);
  assert.equal((h.match(/class="cr"/g) || []).length, 4);
  // Tomatoes: harvested in July, this month.
  assert.match(h, /<span class="p-h now"><\/span>/);
  assert.match(h, /Sow.*Grow.*Harvest/s);
  const off = await make("vegetable-garden-card", { beds: BEDS, show_calendar: false });
  assert.doesNotMatch(html(off), /class="cr"/);
});

test("the to-do list: open items only, the soonest due first, ticking one completes it", async () => {
  const hass = makeHass({ now: NOW });
  const card = await make("vegetable-garden-card", { beds: BEDS }, hass);
  assert.ok(hass.ws.some((m) => m.type === "todo/item/list" && m.entity_id === "todo.garden"), "found in the garden's area");
  const h = html(card);
  const order = ["Water bed 2", "Thin the carrots", "Sow radishes"].map((t) => h.indexOf(t));
  assert.ok(order.every((i) => i > 0) && order[0] < order[1] && order[1] < order[2], "sorted by due date");
  assert.doesNotMatch(h, /Weed the paths/, "completed items are left out");
  assert.match(h, /today/);
  assert.match(h, /this week/);
  // The checkbox of "Water bed 2".
  const box = { ...fakeNode(), dataset: { uid: "b" } };
  card._bindAfter({ querySelectorAll: (s) => (s.startsWith(".ck") ? [box] : []) });
  box.listeners.click({ stopPropagation() {} });
  assert.deepEqual(json(hass.calls.at(-1)), ["todo", "update_item", { entity_id: "todo.garden", item: "b", status: "completed" }]);
  assert.doesNotMatch(html(card), /Water bed 2/, "gone at once");
});

test("the to-do list is fetched again when it changes", async () => {
  const hass = makeHass({ now: NOW });
  const card = await make("vegetable-garden-card", { beds: BEDS }, hass);
  const before = hass.ws.length;
  card.hass = { ...hass, states: { ...hass.states, "todo.garden": { ...hass.states["todo.garden"], state: "4" } } };
  await settle();
  assert.equal(hass.ws.length, before + 1);
});

test("the to-do list is followed live where the connection subscribes, and unsubscribed when the card leaves", async () => {
  const hass = makeHass({ now: NOW });
  let push;
  let unsubscribed = 0;
  const subs = [];
  hass.connection = {
    subscribeMessage(cb, msg) {
      subs.push(msg);
      push = cb;
      return Promise.resolve(() => unsubscribed++);
    },
  };
  const card = await make("vegetable-garden-card", { beds: BEDS }, hass);
  assert.deepEqual(json(subs), [{ type: "todo/item/subscribe", entity_id: "todo.garden" }]);
  assert.ok(!hass.ws.some((m) => m.type === "todo/item/list"), "no fetch while subscribed");
  push({ items: [{ uid: "x", summary: "Stake the beans", status: "needs_action" }, { uid: "y", summary: "Done", status: "completed" }] });
  assert.match(html(card), /Stake the beans/);
  assert.doesNotMatch(html(card), />Done</);
  // A renamed item, the count unchanged: drawn again.
  push({ items: [{ uid: "x", summary: "Stake the peas", status: "needs_action" }] });
  assert.match(html(card), /Stake the peas/);
  card.disconnectedCallback();
  await settle();
  assert.equal(unsubscribed, 1);
});

test("an older Home Assistant that cannot subscribe: the list is fetched instead", async () => {
  const hass = makeHass({ now: NOW });
  hass.connection = { subscribeMessage: () => Promise.reject(new Error("unknown command")) };
  await make("vegetable-garden-card", { beds: BEDS }, hass);
  await settle();
  assert.ok(hass.ws.some((m) => m.type === "todo/item/list" && m.entity_id === "todo.garden"));
});

test("due labels: late, today, tomorrow, this week, then a date", async () => {
  const card = await make("vegetable-garden-card", { beds: BEDS });
  assert.equal(card._due(new Date(NOW - DAY).toISOString(), NOW), "late");
  assert.equal(card._due(new Date(NOW).toISOString(), NOW), "today");
  assert.equal(card._due(new Date(NOW + DAY).toISOString(), NOW), "tomorrow");
  assert.equal(card._due(new Date(NOW + 4 * DAY).toISOString(), NOW), "this week");
  assert.equal(card._due(new Date(NOW + 30 * DAY).toISOString(), NOW), "Aug 14");
  assert.equal(card._due("", NOW), "");
});

test("the harvest log: the season's harvest found by its name, the last harvest, the button opens it", async () => {
  const card = await make("vegetable-garden-card", { beds: BEDS, last_harvest: "input_text.last_harvest" });
  const m = card._collect();
  assert.equal(m.harvestId, "sensor.garden_harvest");
  const h = html(card);
  assert.match(h, /Harvest log · 2026/);
  assert.match(h, /18\.4 kg/);
  assert.match(h, /Lettuce · 3 heads/);
  assert.match(h, /class="btn" data-id="sensor.garden_harvest"/);
  const off = await make("vegetable-garden-card", { beds: BEDS, show_harvest: false });
  assert.doesNotMatch(html(off), /Harvest log/);
});

test("no filled button: outlined at rest, a light tint on hover", () => {
  const css = cards["vegetable-garden-card"].styles;
  const btn = css.match(/\.btn \{[^}]*\}/)[0];
  assert.match(btn, /border: 1px solid color-mix\(in srgb, var\(--primary-text-color\) 18%, transparent\)/);
  assert.doesNotMatch(btn, /background:/);
  assert.match(css, /\.btn:hover \{ background: color-mix\(in srgb, var\(--c\) 8%, transparent\); \}/);
  assert.match(btn, /font-size: 13px/);
});

test("the scene: the beds' crops as they grow, dry soil lighter, drops when watering is due", async () => {
  const card = await make("vegetable-garden-card", { beds: BEDS });
  const h = html(card);
  assert.match(h, /class="drop"/);
  assert.match(h, /url\(#vd/, "the dry bed");
  assert.match(h, /fill="#d6463e"/, "ripe tomatoes");
  const wet = await make("vegetable-garden-card", { beds: BEDS }, makeHass({ now: NOW, moisture: ["45", "40", "50"] }));
  assert.doesNotMatch(html(wet), /class="drop"/);
  const night = await make("vegetable-garden-card", { beds: BEDS, illustration_theme: "night" });
  assert.match(html(night), /banner night/);
});

test("the stub config draws three beds and finds the garden's to-do list", () => {
  const stub = json(cards["vegetable-garden-card"].getStubConfig(makeHass({ now: NOW })));
  assert.equal(stub.beds.length, 3);
  assert.equal(stub.todo, "todo.garden");
  assert.equal(vg.vgFind(makeHass({ now: NOW }), {}, ["todo"], /garden/i), "todo.garden");
});

test("the mini card: beds, ready and watering as chips, the zoom button to the full card", async () => {
  const card = await make("vegetable-garden-mini-card", { beds: BEDS });
  const h = html(card);
  assert.match(h, /ha-card class="lvl-water bn/);
  assert.match(h, /<span>3 beds<\/span>/);
  assert.match(h, /<span>3 ready<\/span>/);
  assert.match(h, /data-id="sensor.bed_2_moisture"/);
  assert.equal(card.getCardSize(), 1);
});

test("the editor: the card's options, the mini card's zoom", () => {
  const schema = (tag) => {
    const ed = new (vg.customElements.get(`${tag}-editor`))();
    ed.setConfig({ beds: BEDS });
    ed.hass = makeHass({ now: NOW });
    const names = [];
    const walk = (list) => {
      for (const f of list) {
        names.push(f.name);
        if (f.schema) walk(f.schema);
      }
    };
    walk(ed._form.schema);
    return names;
  };
  const full = schema("vegetable-garden-card");
  for (const n of ["title", "area", "todo", "harvest", "last_harvest", "best_bed", "dry_below", "hemisphere", "show_calendar", "show_todo", "show_harvest", "illustration_theme", "language"]) assert.ok(full.includes(n), n);
  assert.ok(!full.includes("zoom"));
  assert.ok(schema("vegetable-garden-mini-card").includes("zoom"));
});

test("every language has every text, and a Slavic plural for the beds", async () => {
  const en = Object.keys(vg.VG_I18N.en);
  for (const [lang, table] of Object.entries(vg.VG_I18N)) assert.deepEqual(en.filter((k) => !(k in table)), [], lang);
  assert.equal(Object.keys(vg.VG_I18N).length, 22);
  const card = await make("vegetable-garden-card", { beds: BEDS, language: "ru" });
  assert.equal(card._tn("beds", 1), "1 грядка");
  assert.equal(card._tn("beds", 3), "3 грядки");
  assert.equal(card._tn("beds", 5), "5 грядок");
});
