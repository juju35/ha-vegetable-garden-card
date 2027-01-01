# Changelog

## 1.0.4 - 2027-01-01

### Fixes
- **`animations: false`** stops everything that moves in the card: its transitions too, and what still moved outside the illustrated header. Its states and its buttons stay.

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.

## 1.0.3 - 2026-12-27

### Fixes
- With the classic header (`illustration: false`), a page scrolled to its end no longer moves up when the card is drawn again.
- When a value changes, the card is updated in place instead of being written again: hover, focus, scroll and animations are kept.

## 1.0.2 - 2026-12-27

### Performance
- The card is no longer written again when an update changes nothing it shows, such as a sensor's last decimals.

## 1.0.1 - 2026-12-26

### Fixes
- The dashboard no longer jumps back up when the card is drawn again.

## 1.0.0 - 2026-12-20

### Features
- **Vegetable Garden Card** (`custom:vegetable-garden-card`): the vegetable garden bed by bed, illustrated. The **season calendar** of the crops of the beds — a row per crop, twelve months coloured *sow*, *grow* or *harvest*, this month marked —, from a catalogue of eighteen crops for a temperate climate (`crops_override` for your own months or crops, `hemisphere: south`); the **care to do** from a Home Assistant to-do list, followed live, the soonest due first, ticked from the card; the **harvest log** of the season, the last harvest and the best bed, with *Log a harvest*. The status says *Water today* (a bed's soil moisture under `dry_below`), *Harvest time*, *Growing* or *Resting*.
- **Illustrated header**: a picket fence, a sunflower and the first three beds drawn with their first crop as it grows this month — sprouts, young plants, then fruiting plants in their cages, root crops or heads bearing their colour —, a dry bed's soil lighter, drops falling from the watering can when watering is due, dimmed with a dark theme.
- **Vegetable Garden Mini Card** (`custom:vegetable-garden-mini-card`): the garden on two lines — the beds, those ready to harvest, the watering — with a zoom button to the full card.
- The to-do list and the harvest entity found in `area` or by their name; a visual editor for both cards; light previews in the card picker; 22 languages.
