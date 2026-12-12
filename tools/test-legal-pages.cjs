// Guard (task 243): Impressum, Datenschutz, Lizenzen live as sections below the notebook of about.html / about_d.html (anchors #impressum, #datenschutz, #lizenzen);
// every page of the website has a footer with the three links to them (8 main pages, 404.html, the /p/ stubs).
//   node tools/test-legal-pages.cjs
// The approved wording is in tools/fixtures/legal-texte-243.json (the draft with the agreed edits; one entry per heading, paragraph or list item).
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');
let failures = 0, checks = 0;
const check = (name, ok, detail) => { checks++; if (!ok) failures++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  [' + detail + ']' : ''}`); };
const stripComments = s => s.replace(/<!--[\s\S]*?-->/g, '');
const decode = s => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'");

const fixture = JSON.parse(read('tools/fixtures/legal-texte-243.json'));
const ABOUT = { en: 'about.html', de: 'about_d.html' };
const IDS = ['impressum', 'datenschutz', 'lizenzen'];
const LABEL = { en: ['Legal notice', 'Privacy', 'Licences'], de: ['Impressum', 'Datenschutz', 'Lizenzen'] };
const MAIN = [['index', 'en'], ['about', 'en'], ['harmony', 'en'], ['world', 'en'], ['index_d', 'de'], ['about_d', 'de'], ['harmony_d', 'de'], ['world_d', 'de']];

function legalBlock(html) {
    const m = html.match(/<div class="legal content"[^>]*>([\s\S]*?)\n  <\/div>/);
    return m ? m[1] : null;
}
function blocks(body) {
    return [...stripComments(body).matchAll(/<(h2|h3|p|li)[^>]*>([\s\S]*?)<\/\1>/g)]
        .map(x => decode(x[2].replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim());
}

// ---- 1. the sections in about.html / about_d.html
const ALLOWED_HREF = [
    /^mailto:paulsen@phlip\.site$/,
    /^https:\/\/github\.com\/PhilippPaulsen$/,
    /^https:\/\/github\.com\/PhilippPaulsen\/(world_of_forms_generator|SpaceHarmony)(\/blob\/main\/THIRD_PARTY_LICENSES\.md)?$/,
    /^https:\/\/github\.com\/PhilippPaulsen\/die-welt-der-formen\/blob\/main\/THIRD_PARTY_LICENSES\.md$/,
    /^https:\/\/creativecommons\.org\/licenses\/by\/4\.0\/deed\.(de|en)$/,
    /^https:\/\/docs\.github\.com\/site-policy\/privacy-policies\/github-general-privacy-statement$/,
    /^https:\/\/www\.phlip\.site$/,
];
for (const lang of ['en', 'de']) {
    const f = ABOUT[lang], html = read(f), body = legalBlock(html);
    check(`${f}: a block .legal.content with lang="${lang}" exists`, !!body && new RegExp(`<div class="legal content" id="legal" lang="${lang}">`).test(html));
    if (!body) continue;
    const ids = [...stripComments(body).matchAll(/<section id="([^"]+)"/g)].map(m => m[1]);
    check(`${f}: sections #impressum, #datenschutz, #lizenzen in this order`, ids.join() === IDS.join(), ids.join());
    const iNb = html.indexOf('<main id="notebook"></main>'), iLegal = html.indexOf('<div class="legal content"'), iMod = html.indexOf('<script type="module">');
    check(`${f}: the notebook container is empty and untouched, the legal block follows it and comes before the module script`, iNb > 0 && iNb < iLegal && iLegal < iMod);
    const got = blocks(body), want = fixture[lang];
    const firstDiff = got.findIndex((g, i) => g !== want[i]);
    check(`${f}: wording equals the approved text (${want.length} blocks)`, got.length === want.length && firstDiff === -1, got.length !== want.length ? `${got.length} vs ${want.length}` : `block ${firstDiff}: ${(got[firstDiff] || '').slice(0, 60)}`);
    const text = got.join('\n');
    check(`${f}: no placeholder in square brackets, no trademark line`, !/\[[^\]]*\]/.test(text) && !/FlipForm/.test(text));
    const visible = stripComments(body);
    const hrefs = [...visible.matchAll(/href="([^"]+)"/g)].map(m => m[1]);
    const bad = hrefs.filter(h => !ALLOWED_HREF.some(r => r.test(h)));
    check(`${f}: every link is on the list (mailto, GitHub profile, THIRD_PARTY_LICENSES.md of the website, CC BY deed, GitHub privacy statement, phlip.site)`, bad.length === 0, bad.join(', '));
    check(`${f}: the e-mail address is a mailto: link (Impressum and Datenschutz)`, (visible.match(/href="mailto:paulsen@phlip\.site"/g) || []).length === 2);
    check(`${f}: the generator and SpaceHarmony repositories are linked, each with its THIRD_PARTY_LICENSES.md (confirmed public)`, ['world_of_forms_generator', 'SpaceHarmony'].every(r => visible.includes(`href="https://github.com/PhilippPaulsen/${r}"`) && visible.includes(`href="https://github.com/PhilippPaulsen/${r}/blob/main/THIRD_PARTY_LICENSES.md"`)) && !/<!--[\s\S]*More repositories/.test(body));
    check(`${f}: no <script>, <img>, <iframe> or src= inside the legal block`, !/<script|<img|<iframe|\ssrc=/i.test(visible));
}

// ---- 2. the footer on every page
const footerLinks = html => {
    const m = html.match(/<footer[^>]*>([\s\S]*?)<\/footer>/); if (!m) return null;
    return [...m[1].matchAll(/<a href="([^"]+)">([^<]*)<\/a>/g)].map(x => [x[1], x[2]]);
};
for (const [name, lang] of MAIN) {
    const html = read(`${name}.html`), links = footerLinks(html);
    const want = IDS.map((id, i) => [`${ABOUT[lang]}#${id}`, LABEL[lang][i]]);
    check(`${name}.html: footer with ${LABEL[lang].join(' | ')} -> ${ABOUT[lang]}#...`, !!links && JSON.stringify(links) === JSON.stringify(want), links ? links.map(l => l.join('=')).join(' ') : 'no footer');
    const menu = (html.match(/<div class="dropdown-content">([\s\S]*?)<\/div>/) || [])[1] || '';
    check(`${name}.html: the menu is unchanged (5 entries, no legal link)`, (menu.match(/<a /g) || []).length === 5 && !/impressum|datenschutz|lizenzen/i.test(menu));
}
// every footer fragment exists as an id in the matching About page
for (const lang of ['en', 'de']) {
    const html = read(ABOUT[lang]);
    check(`${ABOUT[lang]}: the three footer anchors exist as ids`, IDS.every(id => html.includes(`<section id="${id}">`)));
}

// 404.html: German links by default, English with ?lang=en (the script switches the targets), absolute paths
{
    const html = read('404.html'), links = footerLinks(html);
    check('404.html: footer with Impressum | Datenschutz | Lizenzen -> /about_d.html#... (German default)', !!links && JSON.stringify(links) === JSON.stringify(IDS.map((id, i) => [`/about_d.html#${id}`, LABEL.de[i]])));
    check('404.html: with ?lang=en the script points the links to /about.html#... and the English labels', /var page = en \? '\/about\.html' : '\/about_d\.html'/.test(html) && /\['Legal notice', 'Privacy', 'Licences'\]/.test(html));
    check('404.html: still noindex', /<meta name="robots" content="noindex">/.test(html));
}
// the /p/ stubs (generated by tools/build-presets.cjs)
{
    const dirs = fs.readdirSync(path.join(ROOT, 'p'), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name);
    const bad = [], noindex = [];
    for (const d of dirs) {
        const html = read(`p/${d}/index.html`), links = footerLinks(html);
        const want = IDS.map((id, i) => [`../../about_d.html#${id}`, LABEL.de[i]]);
        if (!links || JSON.stringify(links) !== JSON.stringify(want) || !/\.\.\/\.\.\/about\.html#/.test(html)) bad.push(d);
        if (!/<meta name="robots" content="noindex">/.test(html)) noindex.push(d);
    }
    check(`/p/ stubs (${dirs.length}): footer with the three links (German default, English with ?lang=en)`, dirs.length > 0 && bad.length === 0, bad.join(', '));
    check('/p/ stubs: still noindex', noindex.length === 0, noindex.join(', '));
}

// ---- 3. nothing from outside
{
    const pages = [...MAIN.map(([n]) => `${n}.html`), '404.html'];
    for (const d of fs.readdirSync(path.join(ROOT, 'p'), { withFileTypes: true })) if (d.isDirectory()) pages.push(`p/${d.name}/index.html`);
    const hosts = new Set();
    for (const f of pages) {
        const html = stripComments(read(f));
        for (const m of html.matchAll(/<(?:script|img|iframe|source|link)\b[^>]*\s(?:src|href)="(https?:\/\/[^"/]+)/g)) hosts.add(m[1].replace(/^https?:\/\//, ''));
    }
    const extra = [...hosts].filter(h => h !== 'bachmann-paulsen.de' && h !== 'www.die-welt-der-formen.de');
    check('all pages: scripts, images, stylesheets, preloads only from the font host and the own domain (canonical, og)', extra.length === 0, extra.join(', '));
    const scriptsOf = h => [...stripComments(h).matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>|<script\b[^>]*\ssrc="[^"]*"/g)].map(m => m[0]).join('\n');
    // task 273: the ONE counting script is the local copy of GoatCounter's count.js with the endpoint of the own account; no other counter, none on 404.html
    const COUNT_RE = /<script data-goatcounter="https:\/\/die-welt-der-formen\.goatcounter\.com\/count" async src="((?:\.\.\/)*)studio-site\/count\.js"><\/script>/g;
    const wrong = pages.filter(f => {
        const n = (stripComments(read(f)).match(COUNT_RE) || []).length;
        return f === '404.html' ? n !== 0 : n !== 1;
    });
    check('the audience counter (local studio-site/count.js, own endpoint) is on every main page and every /p/ stub exactly once, and not on 404.html', wrong.length === 0, wrong.join(', '));
    check('no other counter in the pages: of all <script> tags only that one names goatcounter, and no tag, style or inline script outside the privacy text does (the privacy text of About may name it)', pages.every(f => {
        const h = stripComments(read(f)), tags = h.match(/<script\b[^>]*>/g) || [], withGc = tags.filter(t => /goatcounter/i.test(t));
        const outside = h.replace(/<div class="legal content"[\s\S]*?\n  <\/div>/, '').replace(/<script data-goatcounter="[^"]*" async src="[^"]*"><\/script>/g, '');
        return withGc.length === (f === '404.html' ? 0 : 1) && !/goatcounter/i.test(outside);
    }));
    check('no analytics, tracking or cookie code in the scripts of the pages (the visible privacy text may say the word)', !pages.some(f => /gtag|googletagmanager|analytics|matomo|plausible|document\.cookie/i.test(scriptsOf(read(f)))));
}

// ---- 4. robots.txt, sitemap, noindex: unchanged
check('robots.txt unchanged (only Disallow: /studio/)', read('robots.txt').replace(/\r/g, '').trim() === 'User-agent: *\nDisallow: /studio/');
check('no sitemap file (nothing to extend)', !fs.existsSync(path.join(ROOT, 'sitemap.xml')) && !/sitemap/i.test(read('robots.txt')));
for (const [name] of MAIN) check(`${name}.html: no noindex added`, !/name="robots"/.test(read(`${name}.html`)));

// ---- 5. no flash: the block and the footer are only invisible (visibility) while JavaScript waits for the notebook; without JavaScript they are visible
{
    const css = read('style.css').replace(/\/\*[\s\S]*?\*\//g, '');
    check('style.css: .legal-wait hides .legal and .site-footer by visibility only', /html\.legal-wait \.legal\s*\{\s*visibility:\s*hidden;\s*\}/.test(css) && /html\.legal-wait \.site-footer\s*\{\s*visibility:\s*hidden;\s*\}/.test(css));
    check('style.css: .legal is 14px, .legal / .site-footer are never display:none', /\.legal\s*\{[^}]*font-size:\s*14px/.test(css) && !/\.(legal|site-footer)[^{]*\{[^}]*display:\s*none/.test(css));
    for (const f of ['about', 'about_d', 'harmony', 'harmony_d', 'world', 'world_d']) {
        const html = read(`${f}.html`);
        const head = html.slice(0, html.indexOf('</head>'));
        check(`${f}.html: the head script sets legal-wait and defines wofLegalReveal with a timer; the module reveals when every cell has settled`,
            /classList\.add\('legal-wait'\)/.test(head) && /window\.wofLegalReveal = function/.test(head) && /setTimeout\(window\.wofLegalReveal, 8000\)/.test(head)
            && /runtime\.module\(define, name => \{/.test(html) && /window\.wofLegalReveal\(\)/.test(html) && /rejected: \(e, n\) => \{ o\.rejected\(e, n\); fin\(\); \}/.test(html));
    }
}

console.log(`\n${checks - failures}/${checks} PASS`);
process.exit(failures ? 1 : 0);
