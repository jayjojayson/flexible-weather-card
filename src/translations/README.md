# Translations

All texts of the Flexible Weather Card – the card itself, the card editor, the layout designer and the automatic weather report – live in one JSON file per language in this folder:

| File | Language | Status |
| --- | --- | --- |
| `en.json` | English | complete – the **reference** for all other languages |
| `de.json` | Deutsch | complete |
| `fr.json` | Français | started by [@jmbrenot](https://github.com/jmbrenot) – contributions welcome |

**Anything that is missing (or empty) in a language is taken from English automatically.** So a translation can grow step by step – every translated text shows up in the card right away, the rest stays English.

## Improve an existing translation

1. See which texts are still missing:

   ```bash
   node build.js --missing fr
   ```

   This prints every missing text as `key = "English text"`, for example `card.el.header = "Title & date"`. The key tells you where the text belongs in the JSON file (`card` → `el` → `header`).

2. Add the translations to the language file at the same place as in `en.json`, e.g. in `fr.json`:

   ```json
   "card": {
     "el": {
       "header": "Titre et date"
     }
   }
   ```

3. Run `node build.js`. It checks the JSON, shows how complete every language is and builds `dist/flexible-weather-card.js`:

   ```
     de: 672 / 672 texts (100 %)
     en: 672 / 672 texts (100 %)
     fr: 31 / 672 texts (4 %)
   ```

   Keys that don't exist in `en.json` are reported as *unknown keys* – usually a typo.

4. Open a pull request with your language file. You don't have to translate everything at once.

## Add a new language

1. Copy `en.json` to `<code>.json` – the two-letter language code of Home Assistant, e.g. `it.json`, `nl.json`, `es.json`.
2. Set `_meta.code`, `_meta.name` (the name of the language in that language, e.g. `Italiano`) and add yourself to `_meta.contributors`.
3. Translate as much as you like. Texts you don't translate can stay English or be deleted – both fall back to English.
4. Run `node build.js`. The new language appears automatically in the card editor (*Language*) and is used when the Home Assistant profile has this language.

## Rules for the texts

- **Placeholders** in curly braces stay as they are, only their position in the sentence may change: `"Pleine lune dans {n} j"`, `"Aktuell sind es {t}, es ist {a}."`.
- **Lists** (e.g. `weekday_names`, `compass`, `beaufort`, `report_text.wind`) must keep the same number of entries in the same order.
- Keep texts short – many labels are shown in small tiles. Look at the German or English text for the length.
- Don't translate the keys (left side), only the texts (right side).
- `card.report_text` holds the sentence parts of the automatic weather report. `{when}`, `{amount}` and `{frost}` are filled with the matching `…_when`, `…_amount` and `night_frost` texts (or left empty).
- Numbers, dates and times are formatted by the browser in the language of your Home Assistant profile – they need no translation.

## Sections of a language file

| Section | Where the texts are shown |
| --- | --- |
| `card` | The card: conditions, element names, values, ratings, moon phases, pollen, warnings, weather report (`report_text`) |
| `editor` | The card editor (data sources, own sensors, general settings) |
| `designer` | The layout designer (toolbar, templates, card settings, hints) |
| `fields` | Options of the elements in the designer: labels (`f`) and choices (`o`) |

---

## Übersetzen (Deutsch, kurz)

Alle Texte stehen in einer JSON-Datei pro Sprache in diesem Ordner, `en.json` ist die vollständige Vorlage. Fehlende oder leere Texte nimmt die Card automatisch aus dem Englischen, eine Übersetzung kann also Schritt für Schritt wachsen. `node build.js --missing <code>` listet alle noch fehlenden Texte einer Sprache auf, `node build.js` prüft die Dateien und zeigt, wie vollständig jede Sprache ist. Für eine neue Sprache `en.json` nach `<code>.json` kopieren (z. B. `it.json`), `_meta` anpassen und übersetzen – sie erscheint dann automatisch in der Sprachauswahl der Card. Platzhalter wie `{n}` bleiben stehen, Listen behalten Anzahl und Reihenfolge.
