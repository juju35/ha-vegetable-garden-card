// ── Crops ────────────────────────────────────────────────────────────────────
// The crop catalogue for a temperate climate of the northern hemisphere: what each month is for, from January to
// December (`s` sow or plant, `g` grow, `h` harvest, `.` nothing), how it grows (`fruit`: a plant bearing fruits, in a
// cage; `root`: tops over the soil; `leaf`: a head) and the colour of what is harvested.
export const VG_CROPS = {
  tomato: { months: "..ssgghhh...", kind: "fruit", color: "#d6463e" },
  carrot: { months: "..sssgghhhh.", kind: "root", color: "#e87a26" },
  lettuce: { months: ".sssghhhhh..", kind: "leaf", color: "#8cc95a" },
  courgette: { months: "...ssghhh...", kind: "fruit", color: "#3f8f3a" },
  bean: { months: "....ssghhh..", kind: "fruit", color: "#6aa63f" },
  pea: { months: ".sssgghh....", kind: "fruit", color: "#7fbf4a" },
  radish: { months: "..sshhhhhh..", kind: "root", color: "#d94c6a" },
  potato: { months: "...ssgghhh..", kind: "root", color: "#c9a46a" },
  onion: { months: "..ssggghh...", kind: "root", color: "#c98a4a" },
  garlic: { months: "ggggghh..ssg", kind: "root", color: "#e9e1d0" },
  leek: { months: "hhsssggghhhh", kind: "root", color: "#7fbf5a" },
  spinach: { months: "..sshh..sshh", kind: "leaf", color: "#3f8f3a" },
  pepper: { months: ".ssggghhhh..", kind: "fruit", color: "#e0552a" },
  cucumber: { months: "...ssghhh...", kind: "fruit", color: "#4c9a3a" },
  pumpkin: { months: "...ssggghh..", kind: "fruit", color: "#e8892a" },
  strawberry: { months: "gggghhh.ssgg", kind: "fruit", color: "#e23b4a" },
  beetroot: { months: "..sssgghhh..", kind: "root", color: "#8b2a4a" },
  cabbage: { months: "..ssggghhhh.", kind: "leaf", color: "#9cc96a" },
};
export const VG_KINDS = ["fruit", "root", "leaf"];

// A crop of the catalogue, or of `crops_override` (custom months, kind, colour, name; a new key adds a crop).
export const vgCrop = (config, key) => {
  const own = config.crops_override?.[key];
  const base = VG_CROPS[key];
  if (!own && !base) return null;
  const months = typeof own?.months === "string" && own.months.length === 12 ? own.months : (base?.months ?? "............");
  return {
    key,
    months,
    kind: VG_KINDS.includes(own?.kind) ? own.kind : (base?.kind ?? "leaf"),
    color: own?.color || base?.color || "#7fbf4a",
    name: own?.name || null,
  };
};

// What a month (0–11) is for a crop: `s`, `g`, `h` or `.`; the southern hemisphere is six months later.
export const vgPhase = (months, month, south) => months[(month + (south ? 6 : 0)) % 12] || ".";

// A number state, or null.
export const vgNum = (st) => {
  if (!st || ["unavailable", "unknown", ""].includes(st.state)) return null;
  const v = Number(st.state);
  return Number.isFinite(v) ? v : null;
};

// The area of an entity: its own, else its device's.
export const vgArea = (hass, id) => {
  const e = hass.entities?.[id];
  return e?.area_id || hass.devices?.[e?.device_id]?.area_id || null;
};

// The garden's words in the languages of the cards, for the entities found without being set.
export const VG_GARDEN = /garden|jardin|potager|garten|huerto|huerta|orto|moestuin|ogr[oó]d|grădin|have|trädgård|kert|záhrad|zahrad|vrt|dārz|κήπ|огород|город|градин|башт/i;
export const VG_HARVEST = /harvest|r[ée]colte|ernte|cosecha|raccolt|oogst|zbi[oó]r|recolt|høst|skörd|termés|úroda|sklizeň|pridelek|raža|συγκομιδ|урожа|берба|реколт/i;

// The to-do list and the harvest entity, when not set: the first in `area`, else the first whose name is the garden's.
export const vgFind = (hass, config, domains, words) => {
  const ids = Object.keys(hass.states || {}).filter((id) => domains.includes(id.split(".")[0]));
  const label = (id) => `${id} ${hass.states[id]?.attributes?.friendly_name || ""}`;
  if (config.area) {
    const inArea = ids.filter((id) => vgArea(hass, id) === config.area);
    return inArea.find((id) => words.test(label(id))) || inArea[0] || null;
  }
  return ids.find((id) => words.test(label(id))) || null;
};

