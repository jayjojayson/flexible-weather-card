---
name: Add or improve a translation
about: Translate the Flexible Weather Card into your language or complete an existing translation
title: 'Translation: <language>'
labels: ''
assignees: ''

---

**Language:** <!-- e.g. Français (fr), Italiano (it), Nederlands (nl) -->

**New language or improvement of an existing one?** <!-- new / improvement -->

---

Thank you for helping to translate the card! 🌍

All texts of the card live in one JSON file per language in [`src/translations/`](https://github.com/jayjojayson/flexible-weather-card/tree/main/src/translations):

| File | Language | Status |
| --- | --- | --- |
| [`en.json`](https://github.com/jayjojayson/flexible-weather-card/blob/main/src/translations/en.json) | English | complete – **the template for every language** |
| [`de.json`](https://github.com/jayjojayson/flexible-weather-card/blob/main/src/translations/de.json) | Deutsch | complete |
| [`fr.json`](https://github.com/jayjojayson/flexible-weather-card/blob/main/src/translations/fr.json) | Français | in progress |

Texts that are missing in a language are taken from English automatically – **you don't have to translate everything at once.**

### How to translate

**Best way – pull request:**
1. Fork the repository.
2. New language: copy `en.json` to `<code>.json` (the two-letter language code of Home Assistant, e.g. `it.json`) and set `_meta.code`, `_meta.name` (name of the language in that language) and `_meta.contributors` (your GitHub name).
   Existing language: open its file, e.g. `fr.json`.
3. Translate the texts (right side only, never the keys). `node build.js --missing <code>` lists everything that is still missing, with the English original.
4. Run `node build.js` – it checks the file and shows how complete your language is.
5. Open a pull request.

**Without git:** download [`en.json`](https://raw.githubusercontent.com/jayjojayson/flexible-weather-card/main/src/translations/en.json) (or the file of your language), translate it in any text editor and attach it to this issue (rename it to `.txt` if GitHub doesn't accept `.json`). I will add it for you.

### Rules

- Placeholders in curly braces stay as they are, only their position may change: `"Pleine lune dans {n} j"`.
- Lists (weekdays, compass directions, Beaufort, …) keep the same number of entries in the same order.
- Keep texts short – many labels are shown in small tiles.
- Numbers, dates and times need no translation, the browser formats them.

All details: [translation guide](https://github.com/jayjojayson/flexible-weather-card/blob/main/src/translations/README.md)

---

<!-- Optional: notes, questions or terms you were not sure about -->
