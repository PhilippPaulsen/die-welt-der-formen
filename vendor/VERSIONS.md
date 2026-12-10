# vendor/ - third-party code served from this repository

| File | Version | Licence | SHA-256 |
|---|---|---|---|
| `observablehq-runtime-4.28.0.js` | @observablehq/runtime 4.28.0, `dist/runtime.js` (ES module; contains the standard library) | ISC (`observablehq-runtime-LICENSE.txt`) | `e3e555a4688fe7336b7bed72e58ecf261e9496e18d1d492fb443a1f8d1ddb91e` |
| `marked-0.3.12.min.js` | marked 0.3.12, `marked.min.js` | MIT (`marked-LICENSE.txt`) | `fb396bdc7fd07201ced045f8b489eac118f267d1194d55dfb97189685a16c82b` |
| `htl-0.3.1.min.js` | htl 0.3.1, `dist/htl.min.js` | ISC (`htl-LICENSE.txt`) | `87517615f7162564c1faf09ed4a06384d15584bb2e1b4fe5153025d35afbee0d` |

Licence texts (taken unchanged from the npm packages):

| File | From | SHA-256 |
|---|---|---|
| `observablehq-runtime-LICENSE.txt` | `package/LICENSE` of `@observablehq/runtime@4.28.0` | `0589cf454fe8d1b1a65d9ddb7cacf23648a984a1acf6fa0b5036eb0e6c9a07da` |
| `marked-LICENSE.txt` | `package/LICENSE` of `marked@0.3.12` | `6ab3a4a6a465cf7dc4185d0befb57a8b6a3227f7425a1f2a7336b682139e421a` |
| `htl-LICENSE.txt` | `package/LICENSE` of `htl@0.3.1` | `f5f76da401192cb85b52b3bf3b54c490b3f701a79e33902dcc7af5c1b238d1f8` |

- Source: the npm tarballs `@observablehq/runtime@4.28.0`, `marked@0.3.12` and `htl@0.3.1` (`npm pack`). The three JavaScript files are byte-identical to what the CDN delivered on 2026-12-10 (`https://cdn.jsdelivr.net/npm/@observablehq/runtime@4/dist/runtime.js`, `.../marked@0.3.12/marked.min.js`, `.../htl@0.3.1/dist/htl.min.js`; compared with `cmp`, SHA-256 of the npm files above).
- Tarball SHA-256: runtime `8fb22f9c416cc16ecc3764e99da26c4d49a23a15334ea21488f24b8e382747ca`, marked `c136761704eb92039893c19ea327c5ca2ca9446bc8995b07b455f191c970ca35`, htl `815e9a287278df03f782934e361be479589d25b3c07fe012bae82db1e8e8f373`.
- Check: `shasum -a 256 vendor/*.js vendor/*-LICENSE.txt`
- Used by `harmony.html`, `harmony_d.html`, `world.html`, `world_d.html`, `about.html`, `about_d.html`. Each page imports the runtime and gives it a `Library` whose resolver maps the standard library's package names to these files (see the inline module of each page). An unknown name throws; there is no fallback to a CDN.
- The notebooks use only the built-ins `md` (marked), `html` and `htl`. `about*.html` need only the runtime and marked; the others also need htl.
- Do not swap a version without checking the rendering of all six pages; the resolver keys are the exact `name@version/path` strings of the runtime's standard library.
- `studio/vendor/` is a different directory (generated copy of the generator, p5.js); `tools/sync-studio.sh` touches only `studio/`.
