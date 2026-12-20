// The mock garden of the screenshots and animations: three raised beds with soil moisture probes, a to-do list of the
// garden's care and the season's harvest. The clock is fixed (mid-July), so that a capture only changes when the card does.
const st = (entity_id, state, attributes = {}) => ({ entity_id, state, attributes, last_changed: "2026-07-14T00:00:00Z" });

const NOW = new Date(2026, 6, 15, 10, 0).getTime();
const day = (offset) => {
  const d = new Date(2026, 6, 15 + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

// `scene`: water (a dry bed: water today), harvest (everything watered, crops to pick), growing (roots still growing),
// rest (nothing in season).
const SCENES = {
  water: { moisture: ["46", "21", "52"], beds: [["tomato"], ["carrot", "radish"], ["lettuce", "courgette"]] },
  harvest: { moisture: ["46", "38", "52"], beds: [["tomato"], ["carrot", "radish"], ["lettuce", "courgette"]] },
  growing: { moisture: ["46", "38", "52"], beds: [["leek"], ["carrot"], ["pumpkin"]] },
  rest: { moisture: ["46", "38", "52"], beds: [["spinach"], ["spinach"], []] },
};

export const pageScript = () => `(() => {
  const N = ${NOW};
  const R = Date;
  window.Date = class extends R {
    constructor(...a) { super(...(a.length ? a : [N])); }
    static now() { return N; }
  };
  window.__ws = async function (msg) {
    return msg.type === "todo/item/list" ? { items: this.__ws?.items ?? [] } : null;
  };
})();`;

export const setup = (s) => {
  const v = SCENES[s.scene] || SCENES.water;
  const ids = [1, 2, 3].map((n) => `sensor.bed_${n}_moisture`);
  const states = {
    "todo.garden": st("todo.garden", "3", { friendly_name: "Garden" }),
    "sensor.garden_harvest": st("sensor.garden_harvest", "18.4", { unit_of_measurement: "kg", friendly_name: "Garden harvest", state_class: "total" }),
    "input_text.last_harvest": st("input_text.last_harvest", "Lettuce · 3 heads", { friendly_name: "Last harvest" }),
    "input_text.best_bed": st("input_text.best_bed", "Bed 1", { friendly_name: "Best bed" }),
  };
  ids.forEach((id, i) => {
    states[id] = st(id, v.moisture[i], { unit_of_measurement: "%", device_class: "moisture", friendly_name: `Bed ${i + 1} moisture` });
  });
  const items = [
    { uid: "1", summary: "Water bed 2", status: "needs_action", due: day(0) },
    { uid: "2", summary: "Thin the carrots", status: "needs_action", due: day(3) },
    { uid: "3", summary: "Sow radishes", status: "needs_action", due: day(31) },
  ];
  return {
    hass: {
      language: "en",
      locale: { language: "en" },
      entities: Object.fromEntries(Object.keys(states).map((id) => [id, { entity_id: id, platform: "template" }])),
      states,
      __ws: { items },
    },
    config: {
      beds: v.beds.map((crops, i) => ({ name: `Bed ${i + 1}`, crops, moisture: ids[i] })),
      todo: "todo.garden",
      harvest: "sensor.garden_harvest",
      last_harvest: "input_text.last_harvest",
      best_bed: "input_text.best_bed",
      ...s.config,
    },
    open: s.open,
  };
};
