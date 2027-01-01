# Kiadási jegyzék

## 1.1.3 – 2027-01-01

### Dokumentáció

- A Marketplace-ben a kártya oldalán már nem jelennek meg a telepítési lépések, mert ott a Telepítés gomb is látszik.
- A haladó mód bekapcsolása már csak a régebbi Home Assistantoknál szerepel.

A kártya működése nem változott.

## 1.1.2 – 2026-12-31

### Dokumentáció

- Új fejezetek: előfeltételek, frissítés és eltávolítás, hibaelhárítás.
- Teljes táblázat a felismert szenzorokról és az `entities` kulcsairól.
- Minden beállítás részletes leírása, teljes YAML-példával.
- Önálló, teljes angol leírás: [README.en.md](https://github.com/LouiS22/slimmelezer-card/blob/main/README.en.md).

A kártya működése nem változott.

### In English

- Documentation only: requirements, updating, troubleshooting, a full sensor table, and a complete [English README](https://github.com/LouiS22/slimmelezer-card/blob/main/README.en.md). No functional changes.

## 1.1.1 – 2026-12-29

### Javítva

- A telepítési útmutató a Home Assistant 2026.11-gyel érkezett Marketplace-hez igazodik; a régebbi, HACS-os lépések is megmaradtak.

### Tudnivalók

- A kártya működése nem változott. Home Assistant 2026.12.4-en is tesztelve, szimulált szenzorokkal.

### In English

- Installation instructions updated for the Marketplace built into Home Assistant 2026.11. No functional changes. Also tested on Home Assistant 2026.12.4 with simulated sensors.

## 1.1.0 – 2026-12-26

### Új

- Választható nyelv a szerkesztőben vagy a `language` beállítással: `hu` (magyar), `en` (angol) vagy `auto` (a Home Assistant nyelve).
- Saját ikon a repó leírásában.

### Változott

- A szerkesztőben a grafikon alapnézete rádiógombokkal választható.
- Az alapértelmezett nyelv a magyar. Eddig a kártya a Home Assistant nyelvét követte; ha ezt szeretnéd megtartani, állítsd be: `language: auto`.

### In English

- New `language` option: `hu`, `en` or `auto`. The card is now in Hungarian by default; set `language: en` for English or `language: auto` to follow Home Assistant as before.

## 1.0.0 – 2026-12-26

Az első kiadás.

### Funkciók

- Pillanatnyi vételezés vagy visszatáplálás, mai összesítéssel (áram és gáz).
- Grafikon 24 órás, 7 napos és 30 napos nézettel, rámutatásra pontos értékekkel.
- Fázisonkénti áram, teljesítmény és feszültség.
- Figyelmeztetés a kismegszakító 80%-os terhelésétől és a megengedett sávon kívüli feszültségnél.
- Mérőállások OBIS-kódokkal.
- Automatikus szenzorfelismerés a gyári SlimmeLezer ESPHome-nevek alapján, kézi felülírással.
- Vizuális szerkesztő, magyar és angol nyelv, világos és sötét téma.
- Telepítés HACS-szal.

### Tudnivalók

- Home Assistant 2026.2-n tesztelve, szimulált szenzorokkal. Valódi SlimmeLezeren még nem volt próbálva; a tapasztalatokat az [Issues](https://github.com/LouiS22/slimmelezer-card/issues) oldalon várjuk.
- A terhelési figyelmeztetéshez meg kell adni a `fuse` értékét.

### In English

First release: live grid power with today's totals, 24 h / 7 day / 30 day chart, per-phase current and voltage with warnings, meter readings, automatic sensor detection, visual editor, Hungarian and English. Tested on Home Assistant 2026.2 with simulated sensors.
