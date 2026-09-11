# Bacteriology Unit — Urine Culture & Sensitivity Assistant

A browser-only tool for creating Egyptian-style urine culture and antibiotic sensitivity reports.

## Features

- Searchable organism and antibiotic fields with automatic trade-name lookup.
- Editable Sensitive, Intermediate, and Resistant sections.
- Printable A4 paper preview matching the reference report layout.
- Client-side Word (`.docx`) export.
- Local browser storage for the report template and laboratory database.
- No Python, server, build step, account, or external database required.

## Run locally

Open `index.html` in a modern browser.

## Deploy

This is a static site. Upload the project files to Cloudflare Pages, GitHub Pages, Netlify, or any static host. No build command is needed.

## Files

- `index.html` — application interface and report preview.
- `style.css` — application and print styling.
- `app.js` — form logic, autocomplete, local storage, and report generation flow.
- `docx_builder.js` — in-browser `.docx` ZIP/OpenXML builder with the embedded report template.
- `header_logo.png` — report header artwork.

## Data and privacy

Drafts and database edits stay in the current browser's local storage. They are not shared between devices or uploaded by this app. If real patient information is used, deploy the site behind appropriate access controls.
