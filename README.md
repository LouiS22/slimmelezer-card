<img src="images/icon.png" alt="SlimmeLezer Card ikon" width="96">

# SlimmeLezer Card

Home Assistant-kártya a [SlimmeLezer](https://github.com/zuidwijk/slimmelezer) okosmérő-olvasóhoz (P1 port, ESPHome).

*Home Assistant dashboard card for the SlimmeLezer P1 smart meter reader. **[Read this in English](README.en.md)**.*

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

- Ha az olvasó nem elérhető, a fejlécben „Nincs kapcsolat” jelenik meg.

A képek mintaadatokkal készültek.

## Előfeltételek

- **Home Assistant 2025.1 vagy újabb.** Kipróbálva 2026.2-n és 2026.12-n, szimulált szenzorokkal. Régebbi verzión és valódi mérőn még nem volt tesztelve, a visszajelzést az [Issues](https://github.com/LouiS22/slimmelezer-card/issues) oldalon várjuk.
- **Működő SlimmeLezer**, amely az ESPHome-integrációval már szerepel a Home Assistantban, és a szenzorai értéket mutatnak.
- **Recorder** (alapból bekapcsolva): a grafikonhoz és a mai összesítéshez kell.

E.ON-mérőnél az ESPHome [DSMR-leírása](https://esphome.io/components/sensor/dsmr.html) szerint a `crc_check` értékét `false`-ra kell állítani a SlimmeLezer konfigurációjában.

<!-- ha-marketplace:exclude-start -->
## Telepítés

### Home Assistant 2026.11 vagy újabb (Marketplace)

A HACS a 2026.11-es verziótól Marketplace néven a Home Assistant része.

[![Megnyitás a Home Assistantban](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=LouiS22&repository=slimmelezer-card&category=plugin)

Vagy kézzel:

1. **Beállítások → Marketplace → Hozzáadás hivatkozásból**.
2. Hivatkozás: `https://github.com/LouiS22/slimmelezer-card`. Ha a típust is kéri, válaszd az **Irányítópult** lehetőséget. Egyéni tárolóhoz GitHub-kapcsolat kell, a Home Assistant végigvezet rajta.
3. Nyisd meg a **SlimmeLezer Card** oldalát, és telepítsd.
4. Frissítsd a böngészőt, és add hozzá a kártyát egy irányítópulthoz.

Ha az irányítópult-erőforrásokat YAML-ban kezeled, vedd fel kézzel:

```yaml
lovelace:
  resources:
    - url: /local/community/slimmelezer-card/slimmelezer-card.js
      type: module
```

### Home Assistant 2026.10 vagy régebbi (HACS)

1. HACS → jobb felső ⋮ → **Custom repositories**.
2. Repository: `https://github.com/LouiS22/slimmelezer-card`, Type: **Dashboard** → **Add**.
3. Keresd meg a **SlimmeLezer Card** kártyát, majd **Download**.
4. Frissítsd a böngészőt, és add hozzá a kártyát egy irányítópulthoz.

YAML-ban kezelt erőforrásoknál az URL: `/hacsfiles/slimmelezer-card/slimmelezer-card.js`.

### Kézi telepítés

1. Töltsd le a `slimmelezer-card.js` fájlt a [legújabb kiadásból](https://github.com/LouiS22/slimmelezer-card/releases/latest).
2. Másold a `/config/www/` mappába. Ha a `www` mappát most hoztad létre, indítsd újra a Home Assistantot.
3. **Beállítások → Irányítópultok → ⋮ → Erőforrások**: vedd fel a `/local/slimmelezer-card.js` címet JavaScript-modulként. Ha régebbi Home Assistanton nem látod ezt a menüpontot, kapcsold be a profilodban a haladó módot.

Ha később Marketplace-re vagy HACS-ra váltasz, töröld ezt az erőforrást, különben a régi változat is betöltődik.
<!-- ha-marketplace:exclude-end -->

## A kártya hozzáadása

Az irányítópult szerkesztésekor válaszd a **Kártya hozzáadása** lehetőséget, és keresd meg a **SlimmeLezer** kártyát. A szenzorokat magától megtalálja, csak a kismegszakító értékét érdemes megadnod.

## Frissítés és eltávolítás

- **Marketplace:** az új verzió a **Beállítások → Frissítések** alatt jelenik meg. Az egyéni tárolókat a Home Assistant ritkábban, nagyjából kétnaponta ellenőrzi; ha nem akarsz várni, a kártya oldalán a ⋮ menüben válaszd az **Információk frissítése** pontot. Eltávolítani ugyanebben a menüben tudod.
- **HACS:** a kártya ⋮ menüjében frissítheted és távolíthatod el.
- **Kézi telepítés:** cseréld le a fájlt a `/config/www/` mappában.

Frissítés után töltsd újra a böngészőt. A változásokat a [kiadási jegyzék](CHANGELOG.md) sorolja fel.

## Beállítás

Minden beállítás elérhető a vizuális szerkesztőben is.

<img src="images/editor.png" alt="A kártya vizuális szerkesztője" width="518">

Vagy YAML-ban, minden beállítással:

```yaml
type: custom:slimmelezer-card
name: Villanyóra
language: hu
fuse: 25
range: 24h
voltage_min: 207
voltage_max: 253
show_chart: true
show_phases: true
show_readings: true
```

Csak a `type` kötelező.

| Kulcs | Alapérték | Leírás |
|---|---|---|
| `name` | Villanyóra | A kártya címe |
| `language` | `hu` | A kártya nyelve: `hu` (magyar), `en` (angol) vagy `auto` (a Home Assistant nyelve) |
| `device` | automatikus | Az ESPHome-eszköz azonosítója, ha több SlimmeLezered van. A szerkesztőben listából választható |
| `fuse` | nincs | Kismegszakító fázisonként, amperben. Az áramsávok ehhez viszonyítanak, és 80%-tól figyelmeztetnek. Nélküle a skála a mért értékhez igazodik, és nincs terhelési figyelmeztetés |
| `range` | `24h` | A grafikon alapnézete: `24h`, `7d` vagy `30d` |
| `voltage_min`, `voltage_max` | `207`, `253` | Megengedett feszültségsáv voltban. Ezen kívül figyelmeztet |
| `show_chart` | `true` | Grafikon |
| `show_phases` | `true` | Fázisok és a figyelmeztetések |
| `show_readings` | `true` | Mérőállás |
| `entities` | automatikus | Entitások kézi megadása, lásd lent |

A színek a Home Assistant energia-színeit követik, a témádban ezekkel írhatók felül: `energy-grid-consumption-color` (vételezés) és `energy-grid-return-color` (visszatáplálás).

### Szenzorok

A kártya a szenzor azonosítójának végét figyeli, ezért az eszköz neve bármi lehet. Átnevezett szenzoroknál add meg kézzel azt, amelyiket nem találja; a többit továbbra is magától keresi:

```yaml
type: custom:slimmelezer-card
entities:
  power_import: sensor.sajat_vetelezes
  power_export: sensor.sajat_visszataplalas
```

| `entities` kulcs | Mit jelent | Keresett végződés |
|---|---|---|
| `power_import` | Pillanatnyi vételezés | `power_consumed` |
| `power_export` | Pillanatnyi visszatáplálás | `power_produced` |
| `energy_import` | Vételezés összesen (1.8.0) | `energy_consumed_luxembourg` |
| `energy_import_t1`, `energy_import_t2` | Vételezés T1, T2 (1.8.1, 1.8.2) | `energy_consumed_tariff_1`, `_2` |
| `energy_export` | Visszatáplálás összesen (2.8.0) | `energy_produced_luxembourg` |
| `energy_export_t1`, `energy_export_t2` | Visszatáplálás T1, T2 (2.8.1, 2.8.2) | `energy_produced_tariff_1`, `_2` |
| `voltage_l1`, `_l2`, `_l3` | Feszültség fázisonként | `voltage_phase_1`, `_2`, `_3` |
| `current_l1`, `_l2`, `_l3` | Áram fázisonként | `current_phase_1`, `_2`, `_3` |
| `power_import_l1`, `_l2`, `_l3` | Vételezés fázisonként | `power_consumed_phase_1`, `_2`, `_3` |
| `power_export_l1`, `_l2`, `_l3` | Visszatáplálás fázisonként | `power_produced_phase_1`, `_2`, `_3` |
| `gas` | Gáz | `gas_consumed` |

A „Luxembourg” nevű szenzorok az összesített 1.8.0 és 2.8.0 mérőállást adják, ezért magyar mérőnél is ezeket használja a kártya. Ha nincsenek, a T1 és T2 összegével számol. A működéshez legalább a `power_import` vagy a `power_export` kell.

## Hibaelhárítás

| Jelenség | Megoldás |
|---|---|
| „Custom element doesn't exist: slimmelezer-card” | Töltsd újra a böngészőt a gyorsítótár törlésével, és ellenőrizd, hogy az erőforrás szerepel-e az irányítópult erőforrásai között |
| „Nem találok SlimmeLezer-szenzort” | Válaszd ki az eszközt a szerkesztőben, vagy add meg az entitásokat kézzel |
| „Nincs kapcsolat” | A SlimmeLezer nem elérhető a Home Assistantból. Ellenőrizd az eszközt az ESPHome-integrációnál |
| „Még nincs előzményadat” | Friss telepítés után várj néhány percet. Ha később is üres, ellenőrizd, hogy a recorder nem zárja-e ki a szenzorokat. A 7 és 30 napos nézethez az energiaszenzoroknak `state_class` is kell; a gyári konfigurációban ez megvan |
| Hiányzik egy fázis, a gáz vagy a teljesítmény | A mérő nem küldi ezt az adatot, vagy a szenzor neve eltér. Belga gázmérőnél (`gas_consumed_belgium`) add meg a `gas` kulcsot kézzel |
| Az áram előtt ≈ jel áll | A mérő nem küld áramértéket, ezért a kártya a teljesítményből és a feszültségből számolja |
| A frissítés után is a régi kártya látszik | Töröld a böngésző gyorsítótárát, és a korábbi `/local/slimmelezer-card.js` erőforrást, ha maradt ilyen |

Ha ez nem segít, nyiss egy [hibajegyet](https://github.com/LouiS22/slimmelezer-card/issues), és írd meg a Home Assistant és a kártya verzióját, a SlimmeLezer szenzorainak listáját, és mellékelj egy képernyőképet.

## Változások

Lásd: [CHANGELOG.md](CHANGELOG.md).

## Licenc

[MIT](LICENSE)

Közösségi projekt, nem áll kapcsolatban a SlimmeLezer gyártójával és a Home Assistant projekttel.
