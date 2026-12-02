# Vendored libraries

Copied into the repo so the preview works without an internet connection. They are only used to draw the preview on screen. The Word file comes from `docx_builder.js` and does not use them.

| File | Version | Source | License | SHA-256 |
|---|---|---|---|---|
| `jszip.min.js` | 3.10.2 | npm `jszip@3.10.2`, `dist/jszip.min.js` | MIT or GPLv3 | `7f839b2d4688b845c105ebf5d2f9803075f91ea0fe72bdaac176c3a04dd3d2c1` |
| `docx-preview.min.js` | 0.4.1 | npm `docx-preview@0.4.1`, `dist/docx-preview.min.js` | Apache-2.0 | `c4a133c65a112799e35b143c572dfff9e923a3bf39b5fd3b07a06aa0f8f530c2` |

`docx-preview` needs `JSZip` as a global, so `jszip.min.js` must load first.

To upgrade, take the file from the npm package (`npm pack <name>@<version>`, then `package/dist/` in the tarball), check the preview against a few real reports, and update this table.
