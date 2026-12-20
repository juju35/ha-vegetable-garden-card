// A mock Home Assistant with a vegetable garden: three beds with soil moisture sensors, a to-do list of the garden's care
// (callWS answering todo/item/list) and the season's harvest in kg.
export const st = (entity_id, state, attributes = {}) => ({ entity_id, state, attributes, last_changed: "2026-01-01T00:00:00Z" });

export const DAY = 24 * 3.6e6;

// A day alone, as an all-day to-do item has it, in the local time zone.
export const ymd = (t) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export const ITEMS = (now) => [
  { uid: "a", summary: "Thin the carrots", status: "needs_action", due: ymd(now + 3 * DAY) },
  { uid: "b", summary: "Water bed 2", status: "needs_action", due: ymd(now) },
  { uid: "c", summary: "Sow radishes", status: "needs_action", due: ymd(now + 20 * DAY) },
  { uid: "d", summary: "Weed the paths", status: "completed" },
];

export const makeHass = ({ now = Date.now(), moisture = ["45", "22", "50"], ws = true, items, ...overrides } = {}) => {
  const hass = {
    language: "en",
    locale: { language: "en" },
    themes: { darkMode: false },
    areas: { garden: { area_id: "garden", name: "Garden" } },
    devices: { probe2: { area_id: "garden" } },
    entities: {
      "todo.garden": { platform: "local_todo", area_id: "garden" },
      "todo.shopping": { platform: "shopping_list" },
      "sensor.garden_harvest": { platform: "template", area_id: "garden" },
      "sensor.bed_1_moisture": { platform: "xiaomi_ble", device_id: "probe1" },
      "sensor.bed_2_moisture": { platform: "xiaomi_ble", device_id: "probe2" },
      "sensor.bed_3_moisture": { platform: "xiaomi_ble", device_id: "probe3" },
    },
    states: {
      "todo.garden": st("todo.garden", "3", { friendly_name: "Garden" }),
      "todo.shopping": st("todo.shopping", "2", { friendly_name: "Shopping list" }),
      "sensor.garden_harvest": st("sensor.garden_harvest", "18.4", { unit_of_measurement: "kg", friendly_name: "Garden harvest" }),
      "input_text.last_harvest": st("input_text.last_harvest", "Lettuce · 3 heads"),
      "sensor.bed_1_moisture": st("sensor.bed_1_moisture", moisture[0], { unit_of_measurement: "%", device_class: "moisture" }),
      "sensor.bed_2_moisture": st("sensor.bed_2_moisture", moisture[1], { unit_of_measurement: "%", device_class: "moisture" }),
      "sensor.bed_3_moisture": st("sensor.bed_3_moisture", moisture[2], { unit_of_measurement: "%", device_class: "moisture" }),
    },
    calls: [],
    ws: [],
    callService(domain, service, data) {
      this.calls.push([domain, service, data]);
    },
    ...overrides,
  };
  if (ws)
    hass.callWS = async (msg) => {
      hass.ws.push(msg);
      if (msg.type !== "todo/item/list") return null;
      return { items: msg.entity_id === "todo.garden" ? (items ?? ITEMS(now)) : [] };
    };
  return hass;
};

export const BEDS = [
  { name: "Bed 1", crops: ["tomato"], moisture: "sensor.bed_1_moisture" },
  { name: "Bed 2", crops: ["carrot", "radish"], moisture: "sensor.bed_2_moisture" },
  { name: "Bed 3", crops: ["lettuce"], moisture: "sensor.bed_3_moisture" },
];
