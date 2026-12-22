/**
 * tools/test-ansichten.cjs: the ten views of the start page's gallery (ansichten/, assets/ansichten/). node tools/test-ansichten.cjs
 * Images complete, square, under 150 KB; order 1..10; captions and alt texts DE/EN exactly as approved. The sessions' loading and the loader's question: tools/test-presets.cjs, section 11.
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
let checks = 0, failures = 0;
const check = (name, ok, detail) => { checks++; if (!ok) failures++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail !== undefined ? '  [' + detail + ']' : ''}`); };
const views = JSON.parse(fs.readFileSync(path.join(ROOT, 'ansichten', 'manifest.json'), 'utf8')).views;

const APPROVED = [
    ['dreieck-linie', 'Eine Linie zwischen zwei Knoten, gedreht und gespiegelt.', 'One line between two nodes, rotated and reflected.'],
    ['dreieck-flaeche', 'Die Flächen dazwischen, in Grautönen.', 'The areas in between, in grays.'],
    ['dreieck-farbe', 'Dieselben Flächen in Farben.', 'The same areas in color.'],
    ['dreieck-netz', 'Dasselbe Muster, verformt: ein Netz.', 'The same pattern, distorted into a net.'],
    ['quadrat-flaeche', 'Drei Linien im Quadrat, schwarz und weiß.', 'Three lines in a square, black and white.'],
    ['quadrat-netz', 'Mit Farben, auf einem anderen Netz.', 'In color, on a different net.'],
    ['sechseck-flaeche', 'Linien im Sechseck: nur gedreht, nicht gespiegelt.', 'Lines in the hexagon: rotated only, not reflected.'],
    ['sechseck-netz', 'Farbe und Netz im Sechseck.', 'Color and net in the hexagon.'],
    ['quadrat-farben', 'Eine Linie im Quadrat, farbig.', 'One line in a square, in color.'],
    ['quadrat-truchet', 'Dieselbe Kachel, anders gesetzt: Truchet.', 'The same tile, placed differently: Truchet.'],
];

check('ten views, order 1 to 10, slugs ansicht-01 ... ansicht-10 in the approved sequence', views.length === 10 && views.every((v, i) => v.order === i + 1 && v.slug === `ansicht-${String(i + 1).padStart(2, '0')}-${APPROVED[i][0]}`));
views.forEach((v, i) => {
    const [, de, en] = APPROVED[i] || [];
    check(`${v.slug}: caption DE and EN as approved`, v.caption.de === de && v.caption.en === en);
    check(`${v.slug}: alt text DE and EN, one sentence of at most 12 words`, ['de', 'en'].every(l => { const a = v.alt[l] || ''; return a.endsWith('.') && !/[.!?].+[.!?]$/.test(a) && a.split(/\s+/).length <= 12; }), `${v.alt.de} | ${v.alt.en}`);
    check(`${v.slug}: title and description DE/EN, session file exists`, ['de', 'en'].every(l => v.title[l] && v.description[l]) && fs.existsSync(path.join(ROOT, 'ansichten', v.file)));
    const webp = fs.readFileSync(path.join(ROOT, 'assets', 'ansichten', v.image)), png = fs.readFileSync(path.join(ROOT, 'assets', 'ansichten', v.og));
    // lossless WebP: RIFF....WEBP, a VP8L chunk (with VP8X in front when metadata is kept); its header holds width-1 and height-1 in 14 bits each
    const at = webp.indexOf('VP8L'), bits = at > 0 ? webp.readUInt32LE(at + 9) : 0;
    const w = (bits & 0x3fff) + 1, h = ((bits >>> 14) & 0x3fff) + 1;
    check(`${v.slug}: lossless WebP, 1200 x 1200, under 150 KB, with the licence note`, webp.slice(0, 4).toString() === 'RIFF' && at > 0 && webp[at + 8] === 0x2f && w === 1200 && h === 1200 && webp.length < 150 * 1024 && webp.includes('Credit welcome'), `${w}x${h}, ${webp.length} B`);
    check(`${v.slug}: PNG 600 x 600 for link previews, under 150 KB, with the licence note`, png.slice(0, 8).toString('hex') === '89504e470d0a1a0a' && png.readUInt32BE(16) === 600 && png.readUInt32BE(20) === 600 && png.length < 150 * 1024 && png.includes('Credit welcome'), png.length + ' B');
});
console.log(`\n${checks - failures}/${checks} checks passed`);
process.exit(failures ? 1 : 0);
