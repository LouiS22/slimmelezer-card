<img src="images/icon.png" alt="SlimmeLezer Card ikon" width="96">

# SlimmeLezer Card

Home Assistant-kártya a [SlimmeLezer](https://github.com/zuidwijk/slimmelezer) okosmérő-olvasóhoz (P1 port, ESPHome).

*Home Assistant dashboard card for the SlimmeLezer P1 smart meter reader. [English summary](#english) below.*

![A kártya világos és sötét témában](images/preview.png)

## Mit mutat

### Pillanatnyi teljesítmény és előzmények

Nagy számmal látszik, hogy éppen mennyit vételezel vagy táplálsz vissza, mellette a mai összesítés. A grafikon 24 órát, 7 napot vagy 30 napot mutat: a vételezés a nullvonal fölött, a visszatáplálás alatta. Az egérrel vagy ujjal rámutatva a pontos értékek is megjelennek.

![Heti és havi grafikon](images/charts.png)

### Fázisok és figyelmeztetések

Az áramot a kismegszakítóhoz, a feszültséget a megengedett sávhoz (alapból 207–253 V) viszonyítja. 80%-os terheléstől és a sávon kívüli feszültségnél figyelmeztet.

<img src="images/phases.png" alt="Fázisonkénti áram és feszültség, figyelmeztetésekkel" width="468">

### Mérőállás

A mérő kijelzőjén is látható OBIS-kódokkal (1.8.0, 1.8.1, 1.8.2, 2.8.0), így könnyű bediktálni.

<img src="images/readings.png" alt="Mérőállások OBIS-kódokkal" width="468">

### Még ezt tudja

- A szenzorokat a gyári ESPHome-nevek alapján magától megtalálja.
- Amit a mérő nem küld (például gáz vagy fázisonkénti teljesítmény), azt kihagyja.
- Bármelyik értékre koppintva megnyílik az előzménye.
- Követi a Home Assistant témáját.
- Magyarul és angolul is használható, az alapértelmezett a magyar.

A képek mintaadatokkal készültek.

## Telepítés HACS-szal

[![Megnyitás a HACS-ban](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=LouiS22&repository=slimmelezer-card&category=plugin)

Vagy kézzel:

1. HACS → jobb felső ⋮ → **Custom repositories**.
2. Repository: `https://github.com/LouiS22/slimmelezer-card`, Type: **Dashboard** → **Add**.
3. Keresd meg a **SlimmeLezer Card** kártyát, majd **Download**.
4. Frissítsd a böngészőt, és add hozzá a kártyát egy irányítópulthoz.

Ha az irányítópult-erőforrásokat YAML-ban kezeled, vedd fel kézzel:

```yaml
lovelace:
  resources:
    - url: /hacsfiles/slimmelezer-card/slimmelezer-card.js
      type: module
```

## Telepítés HACS nélkül

Másold a `dist/slimmelezer-card.js` fájlt a `/config/www/` mappába, és vedd fel erőforrásként: `/local/slimmelezer-card.js`, JavaScript-modul.

## Beállítás

Minden beállítás elérhető a vizuális szerkesztőben is.

<img src="images/editor.png" alt="A kártya vizuális szerkesztője" width="518">

Vagy YAML-ban:

```yaml
type: custom:slimmelezer-card
fuse: 25
```

| Kulcs | Alapérték | Leírás |
|---|---|---|
| `name` | Villanyóra | A kártya címe |
| `language` | `hu` | A kártya nyelve: `hu` (magyar), `en` (angol) vagy `auto` (a Home Assistant nyelve) |
| `device` | automatikus | Az ESPHome-eszköz azonosítója, ha több van |
| `fuse` | nincs | Kismegszakító fázisonként, A. Nélküle nincs terhelési figyelmeztetés |
| `range` | `24h` | A grafikon alapnézete: `24h`, `7d` vagy `30d` |
| `voltage_min`, `voltage_max` | `207`, `253` | Megengedett feszültségsáv, V |
| `show_chart`, `show_phases`, `show_readings` | `true` | Az egyes részek ki- és bekapcsolása |
| `entities` | automatikus | Entitások kézi megadása |

Átnevezett szenzoroknál:

```yaml
type: custom:slimmelezer-card
entities:
  power_import: sensor.sajat_vetelezes
  power_export: sensor.sajat_visszataplalas
```

Az `entities` kulcsai: `power_import`, `power_export`, `energy_import`, `energy_import_t1`, `energy_import_t2`, `energy_export`, `energy_export_t1`, `energy_export_t2`, `gas`, valamint fázisonként (`_l1`, `_l2`, `_l3`) `voltage`, `current`, `power_import`, `power_export`, például `voltage_l1`.

## Új verzió kiadása

1. Írd le a változásokat a [CHANGELOG.md](CHANGELOG.md) elejére, `## 1.2.0 – dátum` formájú címmel.
2. Írd át a `VERSION` értékét a `dist/slimmelezer-card.js` fájlban ugyanerre a számra.
3. Töltsd fel mindkettőt a `main` ágra. A Release munkafolyamat elkészíti a kiadást, a HACS pedig felajánlja a frissítést.

## English

Shows live grid power, today's totals, a 24 h / 7 day / 30 day chart, per-phase current and voltage with warnings, and meter readings. Sensors are detected from the stock SlimmeLezer ESPHome names. The card is in Hungarian by default; set `language: en` for English, or `language: auto` to follow Home Assistant.

Install: HACS → ⋮ → **Custom repositories** → `https://github.com/LouiS22/slimmelezer-card`, type **Dashboard** → **Download**. Then add this to a dashboard:

```yaml
type: custom:slimmelezer-card
language: en
```

Set `fuse` to your per-phase breaker rating in amps to enable load warnings.

## Változások

Lásd: [CHANGELOG.md](CHANGELOG.md).

## Licenc

[MIT](LICENSE)
