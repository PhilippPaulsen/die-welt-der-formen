# Presets (`/p/<slug>/`)

Source of truth: the generator repo, `presets/` (manifest, session files; exports in `presets/quellen/`, texts in `tools/presets/presets-table.json`, rebuilt by `tools/presets/build-presets.js`). Here, `tools/sync-studio.sh` (v4) copies `presets/manifest.json` and `presets/*.session.json` into `studio/presets/`.

Website part (task 163):
- `node tools/build-presets.cjs` writes `p/<slug>/index.html` for every slug and every old slug of `manifest.redirects` (`--check` only compares). The stubs are committed; run it after every sync that changes the manifest.
- `p/preset-loader.js` (shared by the stubs): fetch the session file, put it into this tab's autosave slot (`wof:session`) under the Studio URL `studio/?preset=<slug>[&mode=][&lang=]`, go there. The Studio restores it through its unchanged restore path. Existing work in the tab (a line or a layer that is not an untouched preset: equal to any manifest preset after removing `savedAt`, `symmetryCategory`, `symmetryFold` and a null/default-gray `facePalette`): a choice first (keep / open preset); opening stores the old autosave in `wof:session:before-preset` before anything is replaced.
- `404.html`: the first site-wide 404 page (GitHub Pages serves it for any unknown path; for `/p/...` the text says the preset does not exist).
- `noindex` in every stub and in 404.html. `robots.txt` keeps only `Disallow: /studio/` (no `Disallow: /p/`: a disallowed URL hides the noindex). At the soft launch remove the `noindex` lines (stubs: in `tools/build-presets.cjs`) and the `/studio/` rule.
- Tests: `node tools/test-presets.cjs` (stubs, 404, robots, contract with the synced Studio session code, no loss of an existing autosave).
- Renaming a slug: add `"old": "new"` to `redirects` in the generator manifest (via the table), sync, rebuild.

## Start page gallery (tasks 169 to 171, ten views since 12/2026)
- Source: `ansichten/manifest.json` (website-owned, NOT part of the Studio copy): per view slug, order, session file, image, title, description, caption DE/EN, alt DE/EN. The preset manifest's `gallery` blocks no longer feed the start page (they still give the old stubs their og:image:alt).
- Session files `ansichten/<slug>.session.json`: the text the Studio itself writes after restoring the view (savedAt 0). Needed so that the loader recognises an untouched view and does not ask. After a Studio sync check this again (tools/test-presets.cjs section 11 and a browser run).
- Images `assets/ansichten/<slug>.webp` (lossless, 1200 x 1200) and `<slug>.png` (600 x 600, og:image), both under 150 KB, with the licence note in their metadata.
- A new or changed view: session file, images, manifest entry, `node tools/build-presets.cjs` (p/<slug>/ stubs), `node tools/build-start.cjs` (gallery), a real autosave in `tools/fixtures/ansichten-autosave/`.
- `p/preset-loader.js`: a view's data-file is `../../ansichten/<slug>.session.json` (relative to studio/presets/); "unchanged" compares against both manifests.
- `node tools/build-start.cjs` writes the gallery (static HTML, readable without JavaScript, slides under each other) between the markers in `index_d.html` and `index.html`; `--check` compares. `gallery.css` / `gallery.js` (no autoplay; arrows, arrow keys, swipe by scroll-snap, all endless: hidden copies of the last and first slide at the ends, the strip jumps to the original once it rests; sideways only) are linked from the two start pages only.
- The frame sits where the Studio canvas sits (`tools/gallery-position-pins.json`).
- Tests: `node tools/test-ansichten.cjs`, `node tools/test-gallery.cjs`, `node tools/test-presets.cjs`, `node tools/test-start-page.cjs`.
