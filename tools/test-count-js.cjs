/*
 * tools/test-count-js.cjs - task 273: studio-site/count.js is GoatCounter's counting script, kept as a local copy (ISC, header kept, not changed). The SHA-256 below is pinned:
 * an exchange is a deliberate commit (see THIRD_PARTY_LICENSES.md): read the difference, replace the file, change the hash here and in the licence table, check the privacy text.
 *   node tools/test-count-js.cjs
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const ROOT = path.join(__dirname, '..');
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');
let failures = 0, checks = 0;
const check = (name, ok, detail) => { checks++; if (!ok) failures++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail !== undefined ? '  [' + detail + ']' : ''}`); };

const SHA256 = '792b7abd26c1fb6ae62906833e09a301251e2641816e69e4f95aba518f3fe3f0';
const F = 'studio-site/count.js';
const buf = fs.readFileSync(path.join(ROOT, F)), src = buf.toString('utf8');
const sha = crypto.createHash('sha256').update(buf).digest('hex');
check('count.js is the pinned file (SHA-256)', sha === SHA256, sha.slice(0, 12));
check('the ISC header is kept (the first two lines)', src.startsWith('// GoatCounter: https://www.goatcounter.com\n// This file is released under the ISC license: https://opensource.org/licenses/ISC\n'));
check('it sets no cookie and writes storage only for #toggle-goatcounter (skipgc); it reads nothing else from storage', !/document\.cookie/.test(src) && (src.match(/localStorage\.setItem\(/g) || []).length === 1 && /localStorage\.setItem\('skipgc', 't'\)/.test(src) && !/sessionStorage/.test(src));
check('it skips localhost, private addresses and file: (allow_local is not set anywhere in the pages) and the browsers that switched it off', /allow_local && location\.hostname\.match/.test(src) && /skipgc/.test(src));
check('it contains no host of its own: the endpoint comes from the data-goatcounter attribute', !/https?:\/\/(?!www\.goatcounter\.com|opensource\.org\/licenses\/ISC)/.test(src));
const pages = ['index', 'index_d', 'about', 'about_d', 'harmony', 'harmony_d', 'world', 'world_d'].map(f => f + '.html');
check('no page sets allow_local, no_events or other goatcounter settings (data-goatcounter-settings)', pages.every(f => !/goatcounter-settings|allow_local/.test(read(f))));
const lic = read('THIRD_PARTY_LICENSES.md');
check('THIRD_PARTY_LICENSES.md lists studio-site/count.js with its SHA-256 prefix and the ISC licence', lic.includes('studio-site/count.js') && lic.includes(SHA256.slice(0, 8)) && /ISC/.test(lic.slice(lic.indexOf('GoatCounter count.js'))));
check('count.js lies outside studio/ (never touched by the sync)', !fs.existsSync(path.join(ROOT, 'studio/studio-site')) && fs.existsSync(path.join(ROOT, F)));
console.log(`\n${checks - failures}/${checks} checks passed`);
console.log(failures === 0 ? 'PASS' : 'FAIL');
process.exit(failures === 0 ? 0 : 1);
