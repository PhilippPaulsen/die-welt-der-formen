# Third-party licences

The code of this repository is under the MIT licence (`LICENSE`). This file lists the third-party code it ships or loads.
Stand: 2026-12-10 (Task 223). Entries marked **zu prüfen** are not yet fully backed or still have an open question.

## Shipped in this repository

| Name | Version | Licence | Source / URL | Licence text |
|---|---|---|---|---|
| p5.js | 1.9.0 (`studio/vendor/p5-1.9.0.js`, non-minified `lib/p5.js`; **one line modified**, task 247: the translation download is switched off, see `studio/vendor/VERSIONS.md`) | LGPL-2.1 | https://github.com/processing/p5.js, file from https://cdn.jsdelivr.net/npm/p5@1.9.0/lib/p5.js | `studio/vendor/p5-LICENSE.txt` |
| p5.js | 1.11.2 (`notebooks/p5.min.js`, minified `lib/p5.min.js`) | LGPL-2.1 | https://cdn.jsdelivr.net/npm/p5@1.11.2/lib/p5.min.js | `notebooks/p5-LICENSE.txt` |
| Observable notebook template | – | ISC-style (Observable, Inc., 2021) | https://observablehq.com (notebook export) | `LICENSE.txt` |
| @observablehq/runtime | 4.28.0 (`vendor/observablehq-runtime-4.28.0.js`, `dist/runtime.js`) | ISC | https://github.com/observablehq/runtime, npm tarball `@observablehq/runtime@4.28.0` | `vendor/observablehq-runtime-LICENSE.txt` |
| marked | 0.3.12 (`vendor/marked-0.3.12.min.js`, `marked.min.js`) | MIT | https://github.com/chjj/marked, npm tarball `marked@0.3.12` | `vendor/marked-LICENSE.txt` |
| htl | 0.3.1 (`vendor/htl-0.3.1.min.js`, `dist/htl.min.js`) | ISC | https://github.com/observablehq/htl, npm tarball `htl@0.3.1` | `vendor/htl-LICENSE.txt` |
| GoatCounter count.js | `studio-site/count.js` (task 273, 2026-12-12; 9213 bytes, SHA-256 `792b7abd…e3f0`; byte-identical to https://gc.zgo.at/count.js on that day; the file has no version number) | ISC (header of the file: "released under the ISC license"); the GoatCounter application as a whole is under a modified EUPL 1.2 and is **not** part of this repository | https://github.com/arp242/goatcounter, https://gc.zgo.at/count.js | the file's own header (two comment lines, kept unchanged); **zu prüfen:** the file carries no copyright line and the repository holds no separate ISC text for it |

- **p5.js 1.9.0:** the licence text is byte-identical to `license.txt` in the npm package `p5@1.9.0` (SHA-256 `eb2f25f8…6cb6`, compared on 2026-12-10). `studio/` is a generated copy of `world_of_forms_generator` (see `studio/vendor/VERSIONS.md`).
- **p5.js 1.11.2 – zu prüfen:** `notebooks/p5.min.js` is byte-identical to `lib/p5.min.js` of `p5@1.11.2` (SHA-256 `2ee031e7…06a1`), npm names the licence `LGPL-2.1`, and `license.txt` of `p5@1.11.2` is byte-identical to `notebooks/p5-LICENSE.txt` (all compared on 2026-12-10). Open: the file is not loaded by any page; `tools/test-start-page.cjs` only checks that it exists. Whether it is still needed is to be decided.
- **Observable runtime, marked, htl (task 242):** the three files in `vendor/` are byte-identical to the npm packages `@observablehq/runtime@4.28.0`, `marked@0.3.12` and `htl@0.3.1` and to what jsDelivr delivered on 2026-12-10; SHA-256 and tarball hashes are in `vendor/VERSIONS.md`; the licence texts are the unchanged `LICENSE` files of the packages. The notebook pages load them from here, not from a CDN. marked 0.3.12 is old; it is pinned on purpose (the rendering must not change) and only renders the texts in `notebooks/*.js`, never user input. Open security notes of marked versions before 0.3.19 are listed in `reports/242.md`.
- **GoatCounter count.js (task 273):** loaded by the pages and, via `studio-site/site-nav.js`, by the Studio as a local file; it sends page views to `https://die-welt-der-formen.goatcounter.com/count` (endpoint in the `data-goatcounter` attribute). It is not changed. **Exchange only deliberately, in a commit of its own:** fetch the new file from https://gc.zgo.at/count.js, read the difference to the old one (cookies, storage, new request targets?), replace `studio-site/count.js`, update the SHA-256 in `tools/test-count-js.cjs` and in the row above, check the privacy text (About), run the tests.
- `LICENSE.txt` came with the Observable notebook template (commit `a73f103`). It covers the template, not this project; the project licence is `LICENSE`.

## Loaded at runtime, not in this repository

| Name | Version | Licence | Source / URL | Note |
|---|---|---|---|---|
| p5.js translations | resolved by p5 1.9.0 | part of p5.js (LGPL-2.1) | https://cdn.jsdelivr.net/npm/p5/translations/ | **no longer requested** (task 247, 2026-12-12): switched off in `studio/vendor/p5-1.9.0.js`; p5's console messages stay English. `notebooks/p5.min.js` (1.11.2) still contains the URL string but no page loads that file |

## npm (`package-lock.json`)

These packages come from the Observable notebook export (`peerDependencies`). The website loads the runtime from the CDN (above), not from `node_modules`; **zu prüfen** whether they are used at all. Licences as recorded in the lockfile.

| Name | Version | Licence | Source / URL |
|---|---|---|---|
| @observablehq/inspector | 5.0.1 | ISC | https://www.npmjs.com/package/@observablehq/inspector/v/5.0.1 |
| @observablehq/runtime | 5.9.9 | ISC | https://www.npmjs.com/package/@observablehq/runtime/v/5.9.9 |
| @observablehq/stdlib | 5.8.8 | ISC | https://www.npmjs.com/package/@observablehq/stdlib/v/5.8.8 |
| commander | 7.2.0 | MIT | https://www.npmjs.com/package/commander/v/7.2.0 |
| d3-array | 3.2.4 | ISC | https://www.npmjs.com/package/d3-array/v/3.2.4 |
| d3-dsv | 3.0.1 | ISC | https://www.npmjs.com/package/d3-dsv/v/3.0.1 |
| d3-require | 1.3.0 | ISC | https://www.npmjs.com/package/d3-require/v/1.3.0 |
| iconv-lite | 0.6.3 | MIT | https://www.npmjs.com/package/iconv-lite/v/0.6.3 |
| internmap | 2.0.3 | ISC | https://www.npmjs.com/package/internmap/v/2.0.3 |
| isoformat | 0.2.1 | ISC | https://www.npmjs.com/package/isoformat/v/0.2.1 |
| rw | 1.3.3 | BSD-3-Clause | https://www.npmjs.com/package/rw/v/1.3.3 |
| safer-buffer | 2.1.2 | MIT | https://www.npmjs.com/package/safer-buffer/v/2.1.2 |

## Not covered by the MIT licence

- Typeface Suisse Int'l: commercially licensed, not part of this repository (see `README.md`, section Typeface).
