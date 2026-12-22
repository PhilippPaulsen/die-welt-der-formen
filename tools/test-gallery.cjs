/**
 * tools/test-gallery.cjs (task 171): the gallery of the two start pages. node tools/test-gallery.cjs
 * endless strip (run in a small stand-in DOM), sideways-only swiping, built = committed, order and texts from ansichten/manifest.json, complete without JavaScript, images (size, shape), the controls' values against the synced Studio, the position pins, links relative.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.join(__dirname, '..');
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');
let checks = 0, failures = 0;
const check = (name, ok, detail) => { checks++; if (!ok) failures++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail !== undefined ? '  [' + detail + ']' : ''}`); };
const J = JSON.stringify;
const B = require('./build-start.cjs');
const gal = JSON.parse(read('ansichten/manifest.json')).views.slice().sort((a, b) => a.order - b.order);

console.log('== built = committed, from the manifest ==');
const built = B.build();
check('index_d.html and index.html are exactly what tools/build-start.cjs builds', Object.entries(built).every(([f, t]) => read(f) === t));
check('the gallery has ten views in order 1 to 10', gal.length === 10 && gal.every((v, i) => v.order === i + 1));
for (const [file, lang] of [['index_d.html', 'de'], ['index.html', 'en']]) {
    const h = read(file);
    const region = h.slice(h.indexOf('gallery:begin'), h.indexOf('gallery:end'));
    const slides = [...region.matchAll(/<figure class="g-slide" id="g(\d+)" data-href="([^"]+)"[^>]*aria-label="([^"]+)">([\s\S]*?)<\/figure>/g)];
    check(`${file}: ten slides, ids g1..g10, in the manifest's order`, slides.length === 10 && slides.every((m, i) => m[1] === String(i + 1) && m[2] === `p/${gal[i].slug}/?lang=${lang}`));
    check(`${file}: every slide carries its image (the manifest's file), alt text and caption in ${lang.toUpperCase()}`, slides.every((m, i) => m[4].includes(`src="assets/ansichten/${gal[i].image}"`) && m[4].includes(`alt="${gal[i].alt[lang].replace(/"/g, '&quot;')}"`) && m[4].includes(`<figcaption><span>${gal[i].caption[lang]}</span>`)));
    check(`${file}: the slide labels read "n ${lang === 'de' ? 'von' : 'of'} 10"`, slides.every((m, i) => m[3] === `${i + 1} ${lang === 'de' ? 'von' : 'of'} 10`));
    check(`${file}: the first image is not lazy, the others are; every image has width and height 1200`, !/loading="lazy"/.test(slides[0][4]) && slides.slice(1).every(m => /loading="lazy"/.test(m[4])) && slides.every(m => /width="1200" height="1200"/.test(m[4])));
    check(`${file}: each slide has the open icon: a link with aria-label and title "${lang === 'de' ? 'Preset im Studio öffnen' : 'Open preset in the Studio'}" to p/<slug>/?lang=${lang}`, slides.every((m, i) => m[4].includes(`class="icon-btn g-open" href="p/${gal[i].slug}/?lang=${lang}" aria-label="${lang === 'de' ? 'Preset im Studio öffnen' : 'Open preset in the Studio'}" title=`)));
    check(`${file}: links are relative (no localhost, no absolute URL) and carry ?lang=${lang}`, !/localhost|https?:\/\//.test(region.replace(/xmlns="[^"]*"/g, '')) && [...region.matchAll(/href="([^"]+)"/g)].every(m => m[1] === `p/${m[1].split('/')[1]}/?lang=${lang}`));
    check(`${file}: complete without JavaScript: the region has the slides, the captions and the links in the HTML, and no <script>`, slides.length === 10 && !/<script/.test(region));
    check(`${file}: the strip can be focused and labelled, the section is a labelled carousel`, /<section class="gallery" aria-roledescription="[^"]+" aria-label="[^"]+">/.test(region) && /<div class="g-viewport" tabindex="0" role="group" aria-label="[^"]+">/.test(region));
    check(`${file}: no id twice`, (() => { const ids = [...h.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]); return new Set(ids).size === ids.length; })());
}

console.log('== images ==');
check('assets/ansichten/ holds every gallery image (size and format: tools/test-ansichten.cjs)', gal.every(v => fs.existsSync(path.join(ROOT, 'assets', 'ansichten', v.image)) && fs.existsSync(path.join(ROOT, 'assets', 'ansichten', v.og))));

console.log('== controls and position against the Studio ==');
const css = read('gallery.css'), js = read('gallery.js'), sCss = read('studio/style.css'), sHtml = read('studio/index.html');
check('Studio: --target 36px (48px on a coarse pointer), --radius 6px, canvas max 560px, gutter 16px, hover #f0f0f0', /--target: 48px;/.test(sCss) && /--target: 36px;/.test(sCss) && /--radius: 6px;/.test(sCss) && /--canvas-max: 560px;/.test(sCss) && /--gutter: 16px;/.test(sCss) && /--hover-bg: #f0f0f0;/.test(sCss + sHtml));
check('gallery.css uses the same values: 36px / 48px (coarse), radius 6px, hover #f0f0f0, frame min(560px, 100vw - 32px)', /--g-target: 36px/.test(css) && /pointer: coarse\) \{ :root \{ --g-target: 48px/.test(css) && /--g-radius: 6px/.test(css) && /--g-hover: #f0f0f0/.test(css) && /--g-cv: min\(560px, calc\(100vw - 32px\)\)/.test(css));
check('the Studio stepper chevron is M6 15 L12 9 L18 15; gallery.js draws it turned (left M15 6 L9 12 L15 18, right M9 6 L15 12 L9 18) with the Studio icon line (1.75, round, 18px)', sHtml.includes('M6 15 L12 9 L18 15') && js.includes('M15 6 L9 12 L15 18') && js.includes('M9 6 L15 12 L9 18') && /\.gallery \.ico \{[^}]*stroke-width: 1\.75[^}]*stroke-linecap: round[^}]*width: 18px; height: 18px/.test(css) && /\.ico \{[^}]*stroke-width: 1\.75/.test(sCss));
check('the controls have no visible border (transparent) but the 1px box of the Studio icon button, no autoplay in gallery.js', /\.gallery \.icon-btn \{[^}]*border: 1px solid transparent/.test(css) && !/setInterval|autoplay/i.test(js.replace(/\/\/.*$/gm, '')));   // comments stripped: the file says "No autoplay" in a comment
check('reduced motion: smooth scrolling only without prefers-reduced-motion; keyboard: left/right on the strip; the invisible live text "n von m" exists', /prefers-reduced-motion: no-preference\) \{ \.g-viewport \{ scroll-behavior: smooth/.test(css) && /ArrowLeft/.test(js) && /ArrowRight/.test(js) && /aria-live="polite"/.test(js));
check('invisible slides are out of the tab order and hidden from screen readers (tabIndex -1, aria-hidden); the slides\' caption links (the bar has the one open link) are never tabbable', /tabIndex = k === idx \? 0 : -1/.test(js) && /aria-hidden/.test(js) && /figcaption a'\), function \(a\) \{ a\.tabIndex = -1/.test(js));
check('the caption has no vertical offset (Safari is the reference, task 175): no top / position: relative on .g-text', !/\.g-text \{[^}]*((?<![-\w])top:|position: relative)/.test(css));
check('the phone caption is centred on the buttons by their size, not by a fixed number (padding-top from --g-target)', /padding-top: calc\(\(var\(--g-target\) - 1\.4em\) \/ 2\)/.test(css));
const pins = JSON.parse(read('tools/gallery-position-pins.json'));
check('position pins: the gallery frame sits exactly where the Studio canvas sits: the same x, y and width on desktop AND on the phone (task 176: the phone bar is 40 px like the Studio header)', J(pins.gallery.desktop) === J(pins.studio.desktop) && J(pins.gallery.phone) === J(pins.studio.phone) && pins.studio.phone.y === 48);
check('the CSS puts the frame there: .gallery margin-top 14px (desktop) / -28px (phone) under the .content padding (the phone bar is 40 px); text column 560px', /\.gallery \{ margin: 14px 0 0/.test(css) && /\(max-width: 767px\) \{ \.gallery \{ margin-top: -28px/.test(css) && /\.start-page \.content \{ max-width: 560px/.test(css));

console.log('== swiping: sideways only ==');
check('the strip is no vertical scroller: .g-viewport has overflow-x: auto AND overflow-y: hidden (the image moved up and down on the iPhone)', /\.g-viewport \{[^}]*overflow-x: auto; overflow-y: hidden;/.test(css));
check('the hidden slide captions sit at top: 0 (at their static place under the image they made the strip 1px taller than itself)', /\.js \.g-slide figcaption \{ position: absolute; top: 0; left: 0;/.test(css));
check('vertical swipes stay with the page: no touchmove handler, no preventDefault on touch, no touch-action rule; the touch listeners are passive', !/touchmove/.test(js) && !/touch-action/.test(css) && (js.match(/passive: true/g) || []).length === 2);

console.log('== endless strip (gallery.js in a stand-in DOM) ==');
for (const lang of ['de', 'en']) {
    const W = 343, of = lang === 'de' ? 'von' : 'of';
    const el = (extra) => Object.assign({ on: {}, attrs: {}, classList: { add() {} }, addEventListener(k, f) { this.on[k] = f; }, setAttribute(k, v) { this.attrs[k] = v; }, removeAttribute(k) { delete this.attrs[k]; }, getAttribute(k) { return this.attrs[k]; } }, extra);
    const slide = i => {
        const frame = el({}), link = el({}), img = el({}), cap = el({ textContent: gal[i].caption[lang] });
        const s = el({ i, frame, attrs: { id: 'g' + (i + 1), 'data-href': 'p/' + gal[i].slug + '/' }, querySelector: q => q === '.g-frame' ? frame : q === 'img' ? img : cap, querySelectorAll: () => [frame, link] });
        s.cloneNode = () => { const c = slide(i); c.clone = true; return c; };
        return s;
    };
    const slides = gal.map((v, i) => slide(i)), strip = slides.slice(), bar = {}, timers = [];
    const part = q => bar[q] || (bar[q] = el({}));
    const vp = el({ clientWidth: W, scrollLeft: 0, insertBefore(c) { strip.unshift(c); }, appendChild(c) { strip.push(c); }, scrollTo(o) { this.scrollLeft = o.left; }, after() {} });
    const g = el({ querySelector: () => vp, querySelectorAll: q => q === '.g-slide' ? slides : [] });
    const window = el({});
    vm.runInNewContext(js, { window, document: { documentElement: { lang, classList: { add() {} } }, querySelector: () => g, createElement: () => el({ querySelector: part }) }, setTimeout: f => timers.push(f), clearTimeout: () => { timers.length = 0; } });
    const rest = () => { vp.on.scroll(); timers.splice(0).forEach(f => f()); };
    const click = q => { bar[q].on.click(); rest(); };
    const key = k => { vp.on.keydown({ key: k, preventDefault() {} }); rest(); };
    const swipe = d => { vp.on.touchstart(); vp.scrollLeft += d * W; vp.on.scroll(); vp.on.touchend(); rest(); };
    const is = n => vp.scrollLeft === n * W && bar['.g-sr'].textContent === n + ' ' + of + ' 10' && bar['.g-text'].textContent === gal[n - 1].caption[lang] && bar['.g-open'].href === 'p/' + gal[n - 1].slug + '/' && slides.every((s, k) => s.attrs['aria-hidden'] === String(k !== n - 1) && s.frame.tabIndex === (k === n - 1 ? 0 : -1));
    check(`${lang}: a copy of the last slide before the first and of the first after the last, without id, hidden from screen readers and the tab order`, strip.length === 12 && strip[0].i === 9 && strip[11].i === 0 && [strip[0], strip[11]].every(c => c.clone && !c.attrs.id && c.attrs['aria-hidden'] === 'true' && c.querySelectorAll().every(a => a.tabIndex === -1)) && is(1));
    click('.g-prev'); const a = is(10); click('.g-next'); const b = is(1);
    check(`${lang}: arrows: back from the first gives the last, on from the last gives the first ("10 ${of} 10", "1 ${of} 10")`, a && b);
    key('ArrowLeft'); const c = is(10); key('ArrowRight'); const d = is(1);
    check(`${lang}: arrow keys wrap the same way`, c && d);
    swipe(-1); const e = is(10); swipe(1); const f = is(1);
    check(`${lang}: swiping wraps the same way`, e && f);
    let round = true; for (let k = 2; k <= 21; k++) { click('.g-next'); round = round && is((k - 1) % 10 + 1); }
    for (let k = 20; k >= 1; k--) { click('.g-prev'); round = round && is((k - 1) % 10 + 1); }
    check(`${lang}: two rounds forward and back: strip, count, caption, link and hidden state stay in step`, round);
    bar['.g-prev'].on.click(); bar['.g-prev'].on.click(); rest();
    const h = is(9); bar['.g-next'].on.click(); bar['.g-next'].on.click(); rest();
    check(`${lang}: two presses before the strip has come to rest, across the end`, h && is(1));
}

console.log('== the sheet the user sees without images or script ==');
for (const [file, lang] of [['index_d.html', 'de'], ['index.html', 'en']]) {
    const h = read(file);
    const last = [...h.matchAll(/<p>([\s\S]*?)<\/p>/g)].pop()[1];
    check(`${file}: the way into the Studio is in the page text itself (the word "Studio" in the last sentence of the last paragraph is the link, studio/?lang=${lang}) and in the menu`, new RegExp(`<a class="studio-link" href="studio/\\?lang=${lang}">Studio</a>[^<]*\\.\\s*$`).test(last) && h.includes(`<a href="studio/?lang=${lang}">Studio</a>`));
}
check('robots.txt unchanged (only /studio/ is disallowed)', read('robots.txt').trim() === 'User-agent: *\nDisallow: /studio/');
check('no font file or @font-face in gallery.css / gallery.js / the start pages (the font comes from style.css as before)', !/@font-face|\.woff|font-family/.test(css + js));
console.log(`\n${checks - failures}/${checks} checks passed`);
process.exit(failures ? 1 : 0);
