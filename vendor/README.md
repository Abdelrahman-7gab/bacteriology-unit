# Vendored libraries

Copied into the repo so the preview works without an internet connection. They are only used to draw the preview on screen. The Word file comes from `docx_builder.js` and does not use them.

| File | Version | Source | License | SHA-256 |
|---|---|---|---|---|
| `jszip.min.js` | 3.10.1 | https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js | MIT or GPLv3 | `acc7e41455a80765b5fd9c7ee1b8078a6d160bbbca455aeae854de65c947d59e` |
| `docx-preview.min.js` | 0.3.5 | https://cdn.jsdelivr.net/npm/docx-preview@0.3.5/dist/docx-preview.min.js | Apache-2.0 | `cf0201bc615152efd395ca61f88780a5d1ad12eddaa583d45ab0c4e405b98fdc` |

`docx-preview` needs `JSZip` as a global, so `jszip.min.js` must load first.

To upgrade, download the new file from the same URL with the new version number, check the preview against a few real reports, and update this table.
