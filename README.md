# Bacteriology Unit — Urine Culture & Sensitivity Assistant

A browser-only tool for creating Egyptian-style urine culture and antibiotic sensitivity reports.

## Features

- One screen: the form on the left, a live preview of the actual Word file on the right, with a warning when the report runs past one A4 page.
- Each antibiotic list (Sensitive, Intermediate, Resistant) has its own search field. Type a generic or trade name, then press Enter or click a match.
- Intermediate and Resistant stay in A to Z order. Adding a drug that is already in another list moves it.
- The report being written is saved as a draft in the browser, so a refresh doesn't lose it.
- Client-side Word (`.docx`) export and printing.
- Laboratory database and stationery screens, saved in the browser.
- No server, build step, account or external database. The preview works offline.

## Run locally

Open `index.html` in a modern browser, or serve the folder with any static server, for example `npm run serve`.

## Deploy

The site runs as static assets on the Cloudflare Worker `bacteriology-unit`, at bacteriology.abdelrahman-hegab.com and microbiology.abdelrahman-hegab.com. There is no build step:

```
npm install
npx wrangler login   # once per computer
npm test
npm run deploy       # wrangler deploy
```

`wrangler.jsonc` publishes the project root, and `.assetsignore` keeps everything that is not part of the site (README, package files, tests, the type file) from being published. Add a new non-site file there too. `_headers` sets the Content Security Policy and the other security headers.

Keep the site on the same address as before. Saved antibiotics, organisms and stationery live in the browser and belong to the site's address, so a new domain or subdomain would start from the built-in lists.

## Tests

The Word file is used for real lab reports, so its output is locked by tests. Node 20 or newer:

```
npm test        # Word output, report data, search and saved-data loading
npm install     # once, for the type check
npm run check   # type check of js/report.js, js/search.js and js/storage.js
```

`tests/fixtures/reports.json` holds 18 sample reports: Arabic and English names, empty and long lists, special characters, and custom stationery. `tests/fixtures/golden.json` holds the SHA-256 of the Word file each one produced with the `docx_builder.js` in use at the lab (commit `ce16e84`). Any change to the exported bytes fails the test. If a layout change is intended, check the new files in Word, then run `node tests/update-golden.mjs` and commit the new hashes.

## Files

- `index.html` — the page.
- `css/` — `tokens.css` (colours, type, spacing), `base.css` (reset), `app.css` (screens and print).
- `js/data.js` — built-in antibiotics, organisms and stationery.
- `js/report.js` — builds the report data the Word builder reads. Its shape must not change.
- `js/search.js` — antibiotic and organism search.
- `js/storage.js` — loading and saving browser data, database import and export.
- `js/ui.js` — DOM helpers, toast, confirm dialog, combobox.
- `js/editor.js`, `js/database.js`, `js/stationery.js` — the three screens.
- `js/main.js` — start-up, screen switching and keyboard shortcuts.
- `docx_builder.js` — in-browser `.docx` builder with the embedded report template. Do not edit it without updating the golden hashes on purpose.
- `vendor/` — JSZip and docx-preview, used only to draw the preview. See `vendor/README.md`.
- `wrangler.jsonc`, `.assetsignore`, `_headers` — deploying, and what is published.

These are plain scripts, not ES modules, so opening `index.html` straight from disk still works.

## Keyboard

- `Enter` adds the highlighted antibiotic.
- `Alt+S`, `Alt+I`, `Alt+R` jump to the Sensitive, Intermediate or Resistant search field. They also work with an Arabic keyboard layout.
- `Ctrl+S` exports Word and `Ctrl+P` prints.

## Data and privacy

Drafts and database edits stay in the current browser's local storage. They are not shared between devices or uploaded by this app. If real patient information is used, deploy the site behind appropriate access controls.
