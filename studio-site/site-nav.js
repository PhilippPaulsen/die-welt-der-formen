/*
 * studio-site/site-nav.js (task 140). WEBSITE-owned, not part of the generator: the way from the Studio back to the website (Start, Harmony, World, About) and the language switch.
 * tools/sync-studio.sh puts ONE line into the generated studio/index.html that loads this file (`<script src="../studio-site/site-nav.js" defer data-site-hook>`); the generator's
 * source never mentions the website. Without that line (the generator's own GitHub Pages site) nothing of this exists.
 *
 * What it does
 *  - a frameless hamburger button (three 2px lines, 18 x 14px, no ring; task 177, the website's menu button has the same drawing) in the header, at the right edge after Plus and Help: #btn-site-nav, aria-expanded / aria-controls, opens #site-nav-panel
 *    (Esc, a click outside or the button close it; the focus goes back to the button). From 375px up. Below 375px the header has no room (320 to 374px: tabs + three buttons do not
 *    fit): the same block is appended to the Help overlay instead and the button is hidden (site-nav.css).
 *  - the links follow the Studio's language (uiI18n.lang, 'de' | 'en'): EN -> index.html, harmony.html, world.html, about.html; DE -> the *_d.html pages. They are rewritten on 'langchange'.
 *  - EN | DE: a language switch = a reload of the Studio with the other ?lang= (location.assign); the autosave of the Studio survives it because core/session-store.js leaves `lang`
 *    out of the URL its snapshot is bound to (generator task 138). The hash (the tab) is kept.
 *  - task 246: the legal links (Legal notice / Privacy, Impressum / Datenschutz) as the last two lines of the block (task 275: small, one under the other; Licences / Lizenzen were dropped from the menu:
 *    the way there is About -> the footer), under EN | DE: about.html#impressum | #datenschutz (about_d.html in German), the same targets as the footer of the website pages (task 243). They follow the Studio's language like the other links ('langchange').
 *  - task 273: loads the audience counter (studio-site/count.js, a local copy of GoatCounter's count.js; page views only, endpoint die-welt-der-formen.goatcounter.com) by adding
 *    `<script data-goatcounter=... async src=.../studio-site/count.js>` to the head. The counter itself skips localhost and the browsers that switched it off with #toggle-goatcounter.
 *    Only the Studio page (index.html) loads this file; the Formorgel and the Farborgel are not counted.
 *  Reads from the generator: uiI18n.lang only. Writes nothing of its own to storage.
 * window.wofSiteNav = { links(lang), langUrl(href, lang), root } (for the test)
 */
(function () {
  'use strict';
  var script = document.currentScript || (function () { var s = document.querySelectorAll('script[data-site-hook]'); return s[s.length - 1]; })();
  var root = script && script.src ? new URL('../', script.src).href : '/';   // the website root: studio-site/ lies next to studio/

  var TEXT = {
    en: { start: 'Start', harmony: 'Harmony', world: 'World', about: 'About', studio: 'Studio', nav: 'Website', open: 'Website: Start, Harmony, World, About', lang: 'Language' },
    de: { start: 'Start', harmony: 'Harmonie', world: 'Welt', about: 'Über', studio: 'Studio', nav: 'Website', open: 'Website: Start, Harmonie, Welt, Über', lang: 'Sprache' }
  };
  var COUNT_ENDPOINT = 'https://die-welt-der-formen.goatcounter.com/count';
  var PAGES = { start: 'index', harmony: 'harmony', world: 'world', about: 'about' };
  var ORDER = ['start', 'studio', 'harmony', 'world', 'about'];

  function lang() { var l = window.uiI18n && window.uiI18n.lang; return l === 'en' ? 'en' : 'de'; }
  // [{ id, label, href | null (the Studio itself) }] in menu order
  function links(l) {
    l = l === 'en' ? 'en' : 'de';
    return ORDER.map(function (id) {
      return { id: id, label: TEXT[l][id], href: id === 'studio' ? null : root + PAGES[id] + (l === 'de' ? '_d' : '') + '.html' };
    });
  }
  // task 246: the legal links, [{ id, label, href }]; the anchors are the sections of About (about.html / about_d.html)
  var LEGAL = {
    en: { label: 'Legal', items: [['impressum', 'Legal notice'], ['datenschutz', 'Privacy']] },
    de: { label: 'Rechtliches', items: [['impressum', 'Impressum'], ['datenschutz', 'Datenschutz']] }
  };
  function legalLinks(l) {
    l = l === 'en' ? 'en' : 'de';
    return LEGAL[l].items.map(function (x) {
      return { id: x[0], label: x[1], href: root + 'about' + (l === 'de' ? '_d' : '') + '.html#' + x[0] };
    });
  }
  // the same page with the other language: ?lang= replaced or added, everything else (other parameters, the hash) kept
  function langUrl(href, l) {
    var u = new URL(href);
    u.searchParams.set('lang', l === 'en' ? 'en' : 'de');
    return u.href;
  }

  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    (kids || []).forEach(function (k) { n.appendChild(typeof k === 'string' ? document.createTextNode(k) : k); });
    return n;
  }

  // one block of links + language switch; built twice (the panel, the Help overlay), refreshed together
  var blocks = [];
  function buildBlock(id) {
    var nav = el('nav', { id: id, 'class': 'site-nav-block' });
    var ul = el('ul', {});
    var sw = el('div', { 'class': 'site-nav-lang', role: 'group' });
    var legal = el('div', { 'class': 'site-nav-legal', role: 'group' });
    nav.appendChild(ul); nav.appendChild(sw); nav.appendChild(legal);
    var b = { nav: nav, ul: ul, sw: sw, legal: legal };
    blocks.push(b);
    return b;
  }
  function refreshBlock(b) {
    var l = lang(), t = TEXT[l];
    b.nav.setAttribute('aria-label', t.nav);
    b.ul.textContent = '';
    links(l).forEach(function (x) {
      var li = el('li', {});
      if (x.href) li.appendChild(el('a', { href: x.href }, [x.label]));
      else li.appendChild(el('span', { 'aria-current': 'page' }, [x.label]));
      b.ul.appendChild(li);
    });
    b.sw.setAttribute('aria-label', t.lang);
    b.sw.textContent = '';
    ['en', 'de'].forEach(function (code) {
      var a = el('a', { href: langUrl(location.href, code), lang: code, hreflang: code }, [code.toUpperCase()]);
      if (code === l) a.setAttribute('aria-current', 'true');
      // the target is computed at the CLICK (the hash, i.e. the tab, changes while the page is open); the href is only for a middle click or "copy link"
      a.addEventListener('click', function (e) { if (e.button || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); location.assign(langUrl(location.href, code)); });
      b.sw.appendChild(a);
    });
    b.legal.setAttribute('aria-label', LEGAL[l].label);
    b.legal.textContent = '';
    legalLinks(l).forEach(function (x) { b.legal.appendChild(el('a', { href: x.href }, [x.label])); });
  }
  function refreshAll() {
    blocks.forEach(refreshBlock);
    if (button) button.setAttribute('aria-label', TEXT[lang()].open), button.setAttribute('title', TEXT[lang()].open);
  }

  var button = null, panel = null;
  function setOpen(open) {
    if (!button || !panel) return;
    panel.hidden = !open;
    button.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  // task 273: the page-view counter, once per page
  function loadCounter() {
    if (document.querySelector('script[data-goatcounter]')) return;
    var s = el('script', { 'data-goatcounter': COUNT_ENDPOINT, src: root + 'studio-site/count.js' });
    s.async = true;
    document.head.appendChild(s);
  }
  function init() {
    var header = document.querySelector('.app-header');
    if (!header || document.getElementById('btn-site-nav')) return;
    loadCounter();
    // the menu values (size, weight, colours) are shared with the website: menu.css first, then the panel's own rules
    ['menu.css', 'site-nav.css'].forEach(function (f) { document.head.appendChild(el('link', { rel: 'stylesheet', href: root + 'studio-site/' + f })); });
    // task 177: the frameless hamburger, the SAME drawing as the website's menu button (style.css .dropbtn svg): viewBox 0 0 18 14, three lines of 2px, no ring
    var svg = '<svg class="ico" width="18" height="14" viewBox="0 0 18 14" aria-hidden="true"><path d="M0 1H18M0 7H18M0 13H18"></path></svg>';
    button = el('button', { id: 'btn-site-nav', 'class': 'icon-btn site-nav-btn', type: 'button', 'aria-expanded': 'false', 'aria-controls': 'site-nav-panel' });
    button.innerHTML = svg;
    // the order on the right is Plus, Help, then this menu (the last, at the right edge): the button and its panel are appended to the header
    header.appendChild(button);
    var pb = buildBlock('site-nav-links');
    panel = el('div', { id: 'site-nav-panel', 'class': 'site-nav-panel', hidden: '' }, [pb.nav]);
    header.appendChild(panel);
    button.addEventListener('click', function () { setOpen(panel.hidden); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { setOpen(false); button.focus(); } });
    document.addEventListener('click', function (e) { if (!panel.hidden && !panel.contains(e.target) && !button.contains(e.target)) setOpen(false); });
    // below 375px: the same block inside the Help overlay (shown by CSS only there)
    var help = document.querySelector('#help-overlay .dialog-content');
    if (help) {
      var hb = buildBlock('site-nav-help-links');
      var wrap = el('div', { 'class': 'site-nav-help' }, [hb.nav]);
      var close = document.getElementById('close-help');
      help.insertBefore(wrap, close || null);
    }
    // task 275: the Help dialog (generator: max-height, scrolls inside) is taller with the menu block in it and opens scrolled to the Close button (focus), so its first lines were cut at the top edge.
    // Once per opening (the class `hidden` goes away) the dialog is put back to its top. Focus and the generator's dialog are not touched: Close keeps the focus, Tab and Enter work as before.
    var helpOv = document.getElementById('help-overlay');
    if (helpOv && typeof MutationObserver === 'function') {
      var wasHidden = helpOv.classList.contains('hidden');
      new MutationObserver(function () {
        var hidden = helpOv.classList.contains('hidden');
        if (wasHidden && !hidden) { var c = helpOv.querySelector('.dialog-content'); if (c) c.scrollTop = 0; }
        wasHidden = hidden;
      }).observe(helpOv, { attributes: true, attributeFilter: ['class'] });
    }
    refreshAll();
    document.addEventListener('langchange', refreshAll);
  }

  window.wofSiteNav = { links: links, legalLinks: legalLinks, langUrl: langUrl, root: root };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
