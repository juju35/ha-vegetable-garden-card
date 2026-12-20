// Renders the vegetable garden cards with a mock garden and saves the README screenshots.
// Usage: npm install && npm run build && node scripts/screenshots/vegetable-garden.mjs
// Captures (each with its -dark twin): vegetable-garden-water, vegetable-garden-harvest, vegetable-garden-growing,
// vegetable-garden-rest, vegetable-garden-narrow, vegetable-garden-mini-water, vegetable-garden-mini-harvest,
// vegetable-garden-mini-zoom.
import { pair, shoot } from "./harness.mjs";
import { pageScript, setup } from "./mock.mjs";

// Stills: animations: false stills the drops, so a capture only changes when the card does.
const still = (file, s) => pair(file, { ...s, config: { animations: false, ...s.config } });
const scenes = ["water", "harvest", "growing", "rest"].flatMap((scene) => still(scene, { scene }));
await shoot({ prefix: "vegetable-garden", tag: "vegetable-garden-card", shots: [...scenes, ...still("narrow", { scene: "harvest", width: 300 })], setup, ws: pageScript() });
await shoot({
  prefix: "vegetable-garden-mini",
  tag: "vegetable-garden-mini-card",
  shots: [...still("water", { scene: "water" }), ...still("harvest", { scene: "harvest" }), ...still("zoom", { scene: "harvest", open: ".zoom" })],
  setup,
  ws: pageScript(),
});
