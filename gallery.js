// gallery.js (task 171). The start page's gallery. The HTML holds the slides only (complete and readable without JavaScript); this adds the strip behaviour, the controls under it and ONE caption
// area that follows the slide. Arrows, left/right on the focused strip, swipe/scroll natively (CSS scroll-snap). No autoplay. The strings come from <html lang>.
// Endless: one hidden copy of the last slide stands before the first, one of the first behind the last. The strip scrolls onto a copy like onto any slide and, once it rests there, jumps to
// the original (same picture, so nothing is seen). Position 0..n+1 in the strip, idx 0..n-1 is the slide that is shown and announced.
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var g = document.querySelector('.gallery'); if (!g) return;
  var L = { de: { of: 'von', prev: 'Voriges Bild', next: 'Nächstes Bild', open: 'Preset im Studio öffnen' }, en: { of: 'of', prev: 'Previous image', next: 'Next image', open: 'Open preset in the Studio' } }[document.documentElement.lang === 'en' ? 'en' : 'de'];
  var vp = g.querySelector('.g-viewport'), slides = [].slice.call(g.querySelectorAll('.g-slide')), idx = 0;
  var n = slides.length, pos = 1, touching = false;
  function copyOf(s) {
    var c = s.cloneNode(true);
    c.removeAttribute('id'); c.classList.add('g-clone'); c.setAttribute('aria-hidden', 'true');
    [].forEach.call(c.querySelectorAll('a'), function (a) { a.tabIndex = -1; });
    c.querySelector('img').removeAttribute('loading');
    return c;
  }
  if (n > 1) { vp.insertBefore(copyOf(slides[n - 1]), slides[0]); vp.appendChild(copyOf(slides[0])); } else pos = 0;
  function width() { return vp.clientWidth; }
  function jump(left) { vp.scrollTo({ left: left, behavior: 'instant' }); }
  // the Studio stepper's chevron (M6 15 L12 9 L18 15) turned to the left and to the right; the open icon is drawn in the same line style (24 grid, 1.75 line, round ends)
  var ICON = { l: '<path d="M15 6 L9 12 L15 18"/>', r: '<path d="M9 6 L15 12 L9 18"/>', o: '<path d="M10 5 H5 V19 H19 V14"/><path d="M14 5 H19 V10"/><path d="M19 5 L11 13"/>' };
  function svg(p) { return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>'; }
  var bar = document.createElement('div'); bar.className = 'g-bar';
  bar.innerHTML = '<p class="g-text"></p><div class="g-btns"><button class="icon-btn g-prev" type="button" aria-label="' + L.prev + '" title="' + L.prev + '">' + svg(ICON.l) + '</button><button class="icon-btn g-next" type="button" aria-label="' + L.next + '" title="' + L.next + '">' + svg(ICON.r) + '</button><a class="icon-btn g-open" href="#" aria-label="' + L.open + '" title="' + L.open + '">' + svg(ICON.o) + '</a></div><span class="g-sr" aria-live="polite"></span>';
  vp.after(bar);
  var prev = bar.querySelector('.g-prev'), next = bar.querySelector('.g-next'), sr = bar.querySelector('.g-sr'), text = bar.querySelector('.g-text'), open = bar.querySelector('.g-open');
  function show(i) {
    idx = i;
    var s = slides[idx];
    sr.textContent = (idx + 1) + ' ' + L.of + ' ' + n;
    text.textContent = s.querySelector('figcaption span').textContent;
    open.href = s.getAttribute('data-href');
    slides.forEach(function (sl, k) { sl.querySelector('.g-frame').tabIndex = k === idx ? 0 : -1; sl.setAttribute('aria-hidden', k === idx ? 'false' : 'true'); });
    // the slides' own captions are read by screen readers only (their open links are replaced by the one in the bar): never in the tab order
    [].forEach.call(g.querySelectorAll('.g-slide figcaption a'), function (a) { a.tabIndex = -1; });
  }
  // the slide that stands at a strip position (the copies stand for the other end)
  function at(p) { return n > 1 ? (p - 1 + n) % n : 0; }
  // a strip position on a copy -> the position of its original; `keep` carries an offset between two slides along (a second press before the first scroll has ended)
  function home(keep) {
    if (n < 2 || (pos > 0 && pos < n + 1)) return;
    var shift = pos === 0 ? n : -n;
    pos += shift;
    jump(keep ? vp.scrollLeft + shift * width() : pos * width());
  }
  function step(d) {
    home(true);
    pos += d;
    vp.scrollTo({ left: pos * width() });
    show(at(pos));
  }
  prev.addEventListener('click', function () { step(-1); });
  next.addEventListener('click', function () { step(1); });
  vp.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); } else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); } });
  // a swipe or a scroll: take the position once the strip rests on a slide (and no finger is on it)
  var t;
  function settle() {
    var w = width(); if (!w || touching) return;
    var p = Math.round(vp.scrollLeft / w);
    if (Math.abs(vp.scrollLeft - p * w) > 2) return;
    pos = p; show(at(p)); home(false);
  }
  function later() { clearTimeout(t); t = setTimeout(settle, 80); }
  vp.addEventListener('scroll', later);
  // a finger that comes down while the strip still rests on a copy: to the original first, so that the swipe can go on
  vp.addEventListener('touchstart', function () { settle(); touching = true; }, { passive: true });
  ['touchend', 'touchcancel'].forEach(function (k) { vp.addEventListener(k, function () { touching = false; later(); }, { passive: true }); });
  // only when the width changes: on the iPhone `resize` also fires when the toolbar folds away during a vertical scroll
  var seen = width();
  window.addEventListener('resize', function () { if (width() !== seen) { seen = width(); jump(pos * seen); } });
  jump(pos * width());
  show(0);
})();
