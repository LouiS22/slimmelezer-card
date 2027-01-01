<img src="images/icon.png" alt="SlimmeLezer Card icon" width="96">

# SlimmeLezer Card

Home Assistant dashboard card for the [SlimmeLezer](https://github.com/zuidwijk/slimmelezer) smart meter reader (P1 port, ESPHome).

*[Magyar leírás](README.md)*

![The card in light and dark themes](images/preview-en.png)

## What it shows

- **Live power:** grid import or export, with today's totals next to it.
- **Chart:** 24 hours, 7 days or 30 days, import above the zero line and export below. Point at it for exact values.
- **Phases:** current against your breaker rating and voltage within the allowed band. Warns from 80% load and when voltage leaves the band.
- **Meter readings:** with the OBIS codes shown on the meter (1.8.0, 1.8.1, 1.8.2, 2.8.0).

Values your meter does not send are left out. Tap any value to open its history. The images use sample data.

**The card is in Hungarian by default.** Set `language: en` for English, or `language: auto` to follow Home Assistant.

## Requirements

- **Home Assistant 2025.1 or newer.** Tried on 2026.2 and 2026.12 with simulated sensors. Older versions and real meters are untested so far; feedback is welcome in [Issues](https://github.com/LouiS22/slimmelezer-card/issues).
- **A working SlimmeLezer** already added through the ESPHome integration, with sensors that show values.
- **Recorder** (on by default), used for the chart and today's totals.

<!-- ha-marketplace:exclude-start -->
## Installation

### Home Assistant 2026.11 or newer (Marketplace)

[![Open in Home Assistant](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=LouiS22&repository=slimmelezer-card&category=plugin)

Or by hand:

1. Go to **Settings → Marketplace → Add from link**.
2. Enter `https://github.com/LouiS22/slimmelezer-card`. If asked for a type, pick **Dashboard**. Custom repositories need a GitHub connection; Home Assistant guides you through it.
3. Open the **SlimmeLezer Card** page and install it.
4. Reload your browser.

If you manage dashboard resources in YAML:

```yaml
lovelace:
  resources:
    - url: /local/community/slimmelezer-card/slimmelezer-card.js
      type: module
```

### Home Assistant 2026.10 or older (HACS)

1. HACS → ⋮ → **Custom repositories**.
2. Repository: `https://github.com/LouiS22/slimmelezer-card`, type: **Dashboard** → **Add**.
3. Find **SlimmeLezer Card** and select **Download**.
4. Reload your browser.

With YAML resources, the URL is `/hacsfiles/slimmelezer-card/slimmelezer-card.js`.

### Manual

1. Download `slimmelezer-card.js` from the [latest release](https://github.com/LouiS22/slimmelezer-card/releases/latest).
2. Copy it to `/config/www/`. If you just created the `www` folder, restart Home Assistant.
3. Under **Settings → Dashboards → ⋮ → Resources**, add `/local/slimmelezer-card.js` as a JavaScript module. If you can't see this menu item on an older Home Assistant, turn on advanced mode in your profile.

Remove this resource if you later switch to the Marketplace or HACS, or the old copy will load as well.
<!-- ha-marketplace:exclude-end -->

## Add the card

Edit a dashboard, add a card, and search for **SlimmeLezer**.

## Updating and removing

- **Marketplace:** new versions appear under **Settings → Updates**. Custom repositories are checked less often, about every two days; to check now, open the card's page and select **Refresh information** in the ⋮ menu. The same menu removes the card.
- **HACS:** use the card's ⋮ menu.
- **Manual:** replace the file in `/config/www/`.

Reload your browser after updating.

## Configuration

Every option is also in the visual editor. Only `type` is required.

```yaml
type: custom:slimmelezer-card
language: en
fuse: 25
```

| Key | Default | Description |
|---|---|---|
| `name` | Electricity meter | Card title |
| `language` | `hu` | `hu` (Hungarian), `en` (English) or `auto` (Home Assistant's language) |
| `device` | automatic | ESPHome device ID, if you have more than one SlimmeLezer. Pick it from a list in the editor |
| `fuse` | none | Breaker rating per phase in amps. Bars scale to it and warn from 80%. Without it the scale follows the measured values and there is no load warning |
| `range` | `24h` | Default chart range: `24h`, `7d` or `30d` |
| `voltage_min`, `voltage_max` | `207`, `253` | Allowed voltage band. Warns outside it |
| `show_chart` | `true` | Chart |
| `show_phases` | `true` | Phases and the warnings |
| `show_readings` | `true` | Meter readings |
| `entities` | automatic | Entities set by hand, see below |

Colours follow Home Assistant's energy colours. Override them in your theme with `energy-grid-consumption-color` (import) and `energy-grid-return-color` (export).

### Sensors

The card matches the end of each sensor ID, so the device can have any name. For renamed sensors, set only the ones it can't find:

```yaml
type: custom:slimmelezer-card
language: en
entities:
  power_import: sensor.my_import
  power_export: sensor.my_export
```

| `entities` key | Meaning | Matched ending |
|---|---|---|
| `power_import` | Live import | `power_consumed` |
| `power_export` | Live export | `power_produced` |
| `energy_import` | Total import (1.8.0) | `energy_consumed_luxembourg` |
| `energy_import_t1`, `energy_import_t2` | Import T1, T2 (1.8.1, 1.8.2) | `energy_consumed_tariff_1`, `_2` |
| `energy_export` | Total export (2.8.0) | `energy_produced_luxembourg` |
| `energy_export_t1`, `energy_export_t2` | Export T1, T2 (2.8.1, 2.8.2) | `energy_produced_tariff_1`, `_2` |
| `voltage_l1`, `_l2`, `_l3` | Voltage per phase | `voltage_phase_1`, `_2`, `_3` |
| `current_l1`, `_l2`, `_l3` | Current per phase | `current_phase_1`, `_2`, `_3` |
| `power_import_l1`, `_l2`, `_l3` | Import per phase | `power_consumed_phase_1`, `_2`, `_3` |
| `power_export_l1`, `_l2`, `_l3` | Export per phase | `power_produced_phase_1`, `_2`, `_3` |
| `gas` | Gas | `gas_consumed` |

The sensors named "Luxembourg" hold the 1.8.0 and 2.8.0 totals. Without them the card adds up T1 and T2. At least `power_import` or `power_export` is needed.

## Troubleshooting

| Symptom | What to do |
|---|---|
| "Custom element doesn't exist: slimmelezer-card" | Reload the browser with its cache cleared, and check that the resource is listed among the dashboard resources |
| "No SlimmeLezer sensors found" | Pick the device in the editor, or set the entities by hand |
| "Disconnected" | Home Assistant can't reach the SlimmeLezer. Check the device in the ESPHome integration |
| "No history for this period yet" | Wait a few minutes after a fresh install. If it stays empty, check that the recorder doesn't exclude the sensors. The 7 and 30 day views also need a `state_class` on the energy sensors; the stock configuration has it |
| A phase, gas or power is missing | The meter doesn't send it, or the sensor has another name. For Belgian gas meters (`gas_consumed_belgium`), set `gas` by hand |
| ≈ in front of the current | The meter doesn't send current, so the card works it out from power and voltage |
| The old card still shows after an update | Clear the browser cache, and remove an earlier `/local/slimmelezer-card.js` resource if there is one |

Still stuck? Open an [issue](https://github.com/LouiS22/slimmelezer-card/issues) with your Home Assistant and card versions, the list of SlimmeLezer sensors, and a screenshot.

## Changes and licence

See the [changelog](CHANGELOG.md). Licensed under [MIT](LICENSE).

This is a community project, not affiliated with the maker of SlimmeLezer or the Home Assistant project.
