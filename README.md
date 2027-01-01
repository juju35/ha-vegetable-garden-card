# ha-vegetable-garden-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-vegetable-garden-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-vegetable-garden-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-vegetable-garden-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-vegetable-garden-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-vegetable-garden-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-vegetable-garden-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-vegetable-garden-card)](https://github.com/juju35/ha-vegetable-garden-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-vegetable-garden-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-vegetable-garden-card/main/images/icon.svg" alt="Vegetable Garden Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-vegetable-garden-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

An illustrated Lovelace card for the **vegetable garden**, bed by bed: the season calendar of what is sown or planted, the care to do and the harvest log, under the raised beds drawn as they grow.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-vegetable-garden-card&category=plugin)

| Card | Type | What it shows |
|---|---|---|
| [Vegetable garden](#screenshots) | `custom:vegetable-garden-card` | The season calendar of the crops (sow, grow, harvest month by month), the care to do from a to-do list and the harvest log, under the beds drawn in the header. |
| [Vegetable garden mini](#vegetable-garden-mini) | `custom:vegetable-garden-mini-card` | The garden on two lines — the beds, those ready to harvest, the watering — with a zoom to the full card. |

| A bed to water | Harvest time |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-vegetable-garden-card/main/screenshots/vegetable-garden-water.png" alt="A bed to water" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-vegetable-garden-card/main/screenshots/vegetable-garden-harvest.png" alt="Harvest time" width="400"> |

## Features

- **Season calendar**: a row per crop of the beds, twelve months coloured *sow*, *grow* or *harvest*, this month marked
- **Crop catalogue**: tomato, carrot, lettuce, courgette, bean, pea, radish, potato, onion, garlic, leek, spinach, pepper, cucumber, pumpkin, strawberry, beetroot, cabbage — with their months for a temperate climate; `crops_override` changes the months of a crop or adds your own, `hemisphere: south` shifts the year by six months
- **The care to do**: the open items of a Home Assistant **to-do list** (`todo`), the soonest due first, *late*, *today*, *tomorrow*, *this week* or their date; tick an item to mark it done. The list is followed live: an item added, renamed, ticked or moved elsewhere shows at once
- **Harvest log**: the harvest of the season (`harvest`, a sensor, a counter or a number, in kg), the last harvest and the best bed; *Log a harvest* opens the harvest entity to update it
- **Watering**: a soil moisture sensor per bed (`moisture`); a bed under `dry_below` (30 % by default) turns the card to *Water today*
- **Status**: *Water today*, *Harvest time* (a crop of a bed is in its harvest month), *Growing* or *Resting* (nothing in season); the subtitle counts the beds and those ready to harvest
- **Illustrated header**: a picket fence, a sunflower and three raised plank beds, each with its first crop as it grows this month — bare soil, sprouts, young plants, then grown plants: fruiting plants in their cages bearing their colour, root crops' tops, lettuce-like heads —, the soil of a dry bed lighter and drops falling from the watering can when watering is due; the dark theme dims the garden
- **Mini card**: the banner, the beds, those ready to harvest and the watering as chips; its zoom button opens the full card in place
- **Found for you**: the garden's to-do list and harvest entity in `area`, else by their name
- Visual editor for both cards, light and dark themes, 22 languages, no external dependency

## Supported integrations

The cards build on Home Assistant's own entities:

| Integration | What the cards show |
|---|---|
| [To-do list](https://www.home-assistant.io/integrations/todo/) (built in: Local To-do, Google Tasks, CalDAV…) | The care to do, ticked from the card |
| [Plant](https://www.home-assistant.io/integrations/plant/), [Xiaomi BLE](https://www.home-assistant.io/integrations/xiaomi_ble/), [ESPHome](https://www.home-assistant.io/integrations/esphome/), [ZHA](https://www.home-assistant.io/integrations/zha/) (built in) | The soil moisture of each bed |
| [Counter](https://www.home-assistant.io/integrations/counter/), [Input number](https://www.home-assistant.io/integrations/input_number/), [Template](https://www.home-assistant.io/integrations/template/) (built in) | The harvest of the season |

## Prerequisites

Home Assistant 2024.8 or newer. A to-do list, moisture sensors and a harvest entity are optional: without them, the card shows the season calendar of your beds.

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-vegetable-garden-card&category=plugin)

Then click **Install** and restart Home Assistant.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-vegetable-garden-card` — Type: **Dashboard**
3. Open **Vegetable Garden Card** and click **Install**
4. Clear your browser cache and refresh

The Marketplace registers the dashboard resource for you: `/local/community/ha-vegetable-garden-card/ha-vegetable-garden-card.js`.

### Manual

1. Download `ha-vegetable-garden-card.js` and the `ha-vegetable-garden-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-vegetable-garden-card/releases/latest)
2. Copy them all to `/config/www/` (without the translation files, the cards show in English)
3. Go to **Settings → Dashboards → Resources** → Add resource:
   - URL: `/local/ha-vegetable-garden-card.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

The beds are set in YAML; every other option is in the visual editor.

```yaml
type: custom:vegetable-garden-card
beds:
  - name: Bed 1
    crops: [tomato]
    moisture: sensor.bed_1_soil_moisture
  - name: Bed 2
    crops: [carrot, radish]
    moisture: sensor.bed_2_soil_moisture
  - name: Bed 3
    crops:
      - crop: lettuce
        name: Oak leaf lettuce
todo: todo.garden
harvest: sensor.garden_harvest
last_harvest: input_text.last_harvest

# Cherry tomatoes a month later, and a crop of your own
type: custom:vegetable-garden-card
beds:
  - name: Greenhouse bed
    crops: [tomato, okra]
crops_override:
  tomato:
    months: "...ssgghhh.."
    name: Cherry tomatoes
  okra:
    months: "....ssghhh.."
    kind: fruit
    color: "#5c9e3e"
    name: Okra

# Two lines on a phone dashboard
type: custom:vegetable-garden-mini-card
beds:
  - name: Bed 1
    crops: [courgette]
```

| Option | Type | Default | Description |
|---|---|---|---|
| `beds` | list | | YAML only. Both: the beds, each `name`, `crops` (crop keys, or `{ crop, name }`) and an optional soil `moisture` sensor; the first three are drawn in the header |
| `crops_override` | object | | YAML only. Both: per crop key, `months` (twelve characters from January: `s` sow, `g` grow, `h` harvest, `.` nothing), `kind` (`fruit`, `root` or `leaf`, how it is drawn), `color` and `name`; a new key adds a crop |
| `title` | string | `Vegetable Garden` | Card title |
| `area` | string | | Both: where to find the to-do list and the harvest entity when they are not set |
| `todo` | string | found | Both: the to-do list of the care to do |
| `harvest` | string | found | Both: the harvest of the season (kg) |
| `last_harvest` | string | | Both: what was picked last (any entity, its state shown) |
| `best_bed` | string | | Both: the bed that gave the most (any entity, its state shown) |
| `dry_below` | number | `30` | Both: a bed's soil moisture (%) under which it needs watering |
| `hemisphere` | string | `north` | Both: `south` shifts the crop calendar by six months |
| `show_title` | boolean | `true` | Both: show the title |
| `show_subtitle` | boolean | `true` | Both: the beds and those ready under the title |
| `show_calendar` | boolean | `true` | Both: the season calendar |
| `show_todo` | boolean | `true` | Both: the care to do |
| `show_harvest` | boolean | `true` | Both: the harvest log |
| `navigation_path` | string | | Both: a tap on the header opens this dashboard path |
| `illustration` | boolean | `true` | Both: the illustrated header (`false`: the classic header) |
| `illustration_theme` | string | `auto` | Both: `auto` (follows the Home Assistant theme: night with a dark theme, day with a light theme), `day` or `night` |
| `animations` | boolean | `true` | Both: drops fall from the watering can when watering is due. `false` stops everything that moves in this card, its transitions too |
| `zoom` | boolean | `true` | Mini card: the zoom button |
| `language` | string | Home Assistant's | Advanced: one of the [languages](#translations) |

Crop keys: `tomato`, `carrot`, `lettuce`, `courgette`, `bean`, `pea`, `radish`, `potato`, `onion`, `garlic`, `leek`, `spinach`, `pepper`, `cucumber`, `pumpkin`, `strawberry`, `beetroot`, `cabbage`.

## Screenshots

| A bed to water | Harvest time |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-vegetable-garden-card/main/screenshots/vegetable-garden-water.png" alt="A bed to water" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-vegetable-garden-card/main/screenshots/vegetable-garden-harvest.png" alt="Harvest time" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-vegetable-garden-card/main/screenshots/vegetable-garden-water-dark.png" alt="A bed to water, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-vegetable-garden-card/main/screenshots/vegetable-garden-harvest-dark.png" alt="Harvest time, dark" width="400"> |

| Growing | Resting | Narrow |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-vegetable-garden-card/main/screenshots/vegetable-garden-growing.png" alt="Growing" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-vegetable-garden-card/main/screenshots/vegetable-garden-rest.png" alt="Resting" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-vegetable-garden-card/main/screenshots/vegetable-garden-narrow.png" alt="Narrow" width="300"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-vegetable-garden-card/main/screenshots/vegetable-garden-growing-dark.png" alt="Growing, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-vegetable-garden-card/main/screenshots/vegetable-garden-rest-dark.png" alt="Resting, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-vegetable-garden-card/main/screenshots/vegetable-garden-narrow-dark.png" alt="Narrow, dark" width="300"> |

### Animations

**Watering**: when a bed is dry, drops fall from the watering can (still with `animations: false`, or when the system asks for reduced motion).

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-vegetable-garden-card/main/screenshots/vegetable-garden-watering.gif" alt="Watering animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-vegetable-garden-card/main/screenshots/vegetable-garden-watering-dark.gif" alt="Watering animation, dark" width="400"> |

### Vegetable garden mini

| A bed to water | Harvest time | Zoomed in |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-vegetable-garden-card/main/screenshots/vegetable-garden-mini-water.png" alt="Mini, a bed to water" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-vegetable-garden-card/main/screenshots/vegetable-garden-mini-harvest.png" alt="Mini, harvest time" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-vegetable-garden-card/main/screenshots/vegetable-garden-mini-zoom.png" alt="Mini, zoomed in" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-vegetable-garden-card/main/screenshots/vegetable-garden-mini-water-dark.png" alt="Mini, a bed to water, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-vegetable-garden-card/main/screenshots/vegetable-garden-mini-harvest-dark.png" alt="Mini, harvest time, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-vegetable-garden-card/main/screenshots/vegetable-garden-mini-zoom-dark.png" alt="Mini, zoomed in, dark" width="400"> |

## How it works

- **Calendar**: each crop of the beds once, in the order of the beds; this month's phase of each crop comes from its twelve months (the catalogue, or `crops_override`), six months later with `hemisphere: south`
- **Header**: the first three beds, each drawing its first crop at this month's phase; a bed with nothing in season shows bare soil
- **Status**: a bed whose `moisture` is under `dry_below` → *Water today*; else a bed with a crop in its harvest month → *Harvest time*; else a crop in season → *Growing*; else *Resting*
- **To-do list**: `todo`, else the to-do list in `area`, else the first one named like a garden (*garden*, *potager*, *jardin*, *Garten*…); its open items come from Home Assistant (`todo/item/list`), fetched at first, every 10 minutes and whenever the list changes; ticking one calls `todo.update_item` with `status: completed`
- **Harvest**: `harvest`, else the sensor, counter or number in `area` (or anywhere) named like a harvest (*harvest*, *récolte*, *Ernte*…)
- **Tap** a harvest figure or *Open the list* to open the entity

## Development

```bash
npm install
npm run build        # stamps the version of package.json into dist/ha-vegetable-garden-card.js
npm run check        # builds and checks the bundle (run in CI)
npm test             # unit tests
npm run screenshots  # renders the cards with a mock garden into screenshots/ (and the GIFs, needs ffmpeg)
```

The source is split into ES modules under `src/shared/` (entry `src/shared/index.js`) and the card in `src/vegetable-garden-card.js`; `npm run build` assembles them (`scripts/bundle.mjs`) into the single file the Marketplace serves. The **Screenshots** workflow renders the captures on each pull request and commits them to its branch.

`dist/` is not committed: `npm run build` creates it locally, CI builds it on every push, and the release workflow attaches the built files to the release, which is where the Marketplace installs them from.

### Releasing

1. Bump `version` in `package.json` and run `npm install` (so that `package-lock.json` follows)
2. Add a `## <version> - <date>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-vegetable-garden-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it builds the card, creates the tag and the GitHub release with the changelog sections as notes, and attaches `ha-vegetable-garden-card.js` and its translation files

## Translations

The cards follow the language of Home Assistant. Currently supported:

| Language | Code |
|---|---|
| Français | `fr` |
| English | `en` |
| Deutsch | `de` |
| Español | `es` |
| Српски | `sr` |
| Srpski (latinica) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (Portugal) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Contributions for additional languages are welcome!

## License

[MIT](https://github.com/juju35/ha-vegetable-garden-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
