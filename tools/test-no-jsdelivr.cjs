// Guard (task 242): the six notebook pages (harmony, world, about; EN and DE) load nothing from a CDN.
// The Observable runtime, marked and htl are served from vendor/ (pinned, see vendor/VERSIONS.md); the standard library is resolved by a
// resolver in the inline module of each page that THROWS for every name it does not know (no fallback to the network).
//   node tools/test-no-jsdelivr.cjs
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const ROOT = path.join(__dirname, '..');
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');
let failures = 0, checks = 0;
const check = (name, ok, detail) => { checks++; if (!ok) failures++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  [' + detail + ']' : ''}`); };
const sha = rel => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex');

const PAGES = ['harmony', 'harmony_d', 'world', 'world_d', 'about', 'about_d'].map(n => `${n}.html`);
const RUNTIME = 'vendor/observablehq-runtime-4.28.0.js';
const KEYS = {
    'marked@0.3.12/marked.min.js': './vendor/marked-0.3.12.min.js',
    'htl@0.3.1/dist/htl.min.js': './vendor/htl-0.3.1.min.js',
};
const FILES = [
    RUNTIME, 'vendor/marked-0.3.12.min.js', 'vendor/htl-0.3.1.min.js',
    'vendor/observablehq-runtime-LICENSE.txt', 'vendor/marked-LICENSE.txt', 'vendor/htl-LICENSE.txt',
];

// 1. the files exist and match the SHA-256 in vendor/VERSIONS.md
const versions = read('vendor/VERSIONS.md');
for (const f of FILES) {
    const exists = fs.existsSync(path.join(ROOT, f));
    check(`${f} exists and is not empty`, exists && fs.statSync(path.join(ROOT, f)).size > 0);
    if (exists) check(`${f}: SHA-256 is listed in vendor/VERSIONS.md`, versions.includes(sha(f)), sha(f).slice(0, 12));
}
check('THIRD_PARTY_LICENSES.md names runtime 4.28.0, marked 0.3.12 and htl 0.3.1 as shipped',
    (() => { const t = read('THIRD_PARTY_LICENSES.md'); return t.includes('vendor/observablehq-runtime-4.28.0.js') && t.includes('vendor/marked-0.3.12.min.js') && t.includes('vendor/htl-0.3.1.min.js'); })());

// 2. the pages
for (const p of PAGES) {
    const html = read(p);
    check(`${p}: no jsdelivr, unpkg or cdnjs`, !/jsdelivr|unpkg|cdnjs/i.test(html));
    check(`${p}: no <script src> from another host`, !/<script[^>]*\ssrc=["'](https?:)?\/\//i.test(html));
    check(`${p}: no <script type="module" src> in <head> (the import is enough)`, !/<head>[\s\S]*<script[^>]*\ssrc=[\s\S]*<\/head>/i.test(html));
    check(`${p}: imports Runtime, Inspector, Library from ./${RUNTIME}`,
        html.includes(`import { Runtime, Inspector, Library } from "./${RUNTIME}";`));
    check(`${p}: new Runtime(new Library(resolver)), not the default Library`, /new Runtime\(new Library\(name =>/.test(html) && !/new Runtime\(\)/.test(html));
    const m = html.match(/const LOCAL = \{([\s\S]*?)\};/);
    const found = {};
    if (m) for (const e of m[1].matchAll(/"([^"]+)":\s*"([^"]+)"/g)) found[e[1]] = e[2];
    check(`${p}: the resolver table is exactly marked@0.3.12 and htl@0.3.1 from vendor/`, JSON.stringify(found) === JSON.stringify(KEYS), Object.keys(found).join(', '));
    check(`${p}: the resolver throws for an unknown name (no fallback)`, /hasOwnProperty\.call\(LOCAL, name\)\)\s*throw new Error\(/.test(html));
}

// 3. the notebooks use only the built-ins the local resolver can serve: md (marked), html, htl.
//    Anything else (d3, Plot, require, FileAttachment ...) would need another package in vendor/.
const OK_DEPS = new Set(['md', 'html', 'htl']);
for (const n of ['harmony', 'harmony_d', 'world', 'world_d', 'about', 'about_d']) {
    const js = read(`notebooks/${n}.js`);
    const deps = new Set();
    for (const m of js.matchAll(/\.define\((\[[^\]]*\])/g)) for (const d of m[1].match(/"[^"]+"/g) || []) deps.add(d.slice(1, -1));
    const extra = [...deps].filter(d => !OK_DEPS.has(d));
    check(`notebooks/${n}.js: only the built-ins md, html, htl`, extra.length === 0, extra.join(', '));
    check(`notebooks/${n}.js: no require(), import or FileAttachment`, !/\brequire\(|^import |FileAttachment/m.test(js));
}

console.log(`\n${checks - failures}/${checks} PASS`);
process.exit(failures ? 1 : 0);
