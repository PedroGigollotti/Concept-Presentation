/* The stack of page buttons (page-stack.css). Two jobs:
   1. Over a light part of the page, put the dark layer under each glass button (.dim), so its words stay readable.
   2. On a wide screen, give each band's content room beside the stack (--wm, the content's own width) and keep the
      Books pages' full-width bar full width after its column moves right. */
(function () {
  var stack = document.querySelector('.page-stack');
  if (!stack) return;
  var wide = window.matchMedia('(min-width:1100px)');

  function bgOf(el) {
    for (; el && el !== document.documentElement; el = el.parentElement) {
      if (el.tagName === 'IMG' || el.tagName === 'VIDEO') return null;
      var cs = getComputedStyle(el);
      var m = cs.backgroundColor.match(/[\d.]+/g);
      if (m && (m.length < 4 || +m[3] > 0.5)) return m;
      if (cs.backgroundImage !== 'none') return null;
    }
    var b = getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g);
    return b && (b.length < 4 || +b[3] > 0) ? b : ['255', '255', '255'];
  }
  function light(m) {
    if (!m) return false;
    return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255 > 0.45;
  }
  function dim() {
    stack.querySelectorAll('.ps-link,.ps-lang').forEach(function (b) {
      var r = b.getBoundingClientRect();
      if (!r.width) return;
      var under = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2)
        .filter(function (e) { return !stack.contains(e); })[0];
      b.classList.toggle('dim', light(bgOf(under)));
    });
  }
  function room() {
    document.querySelectorAll('section .wrap, footer .wrap, .wrap').forEach(function (w) {
      w.style.removeProperty('--wm');
      var mw = parseFloat(getComputedStyle(w).maxWidth);
      if (mw) w.style.setProperty('--wm', mw + 'px');
    });
    var top = document.querySelector('.topnav');
    if (top) {
      top.style.marginLeft = '';
      if (wide.matches) {
        var p = top.parentElement, r = p.getBoundingClientRect();
        top.style.marginLeft = -(r.left + parseFloat(getComputedStyle(p).paddingLeft)) + 'px';
      }
    }
  }
  var queued = false;
  function soon() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; dim(); });
  }
  room(); dim();
  requestAnimationFrame(function () { stack.classList.add('ready'); });
  window.addEventListener('scroll', soon, { passive: true });
  window.addEventListener('resize', function () { room(); soon(); });
  window.addEventListener('load', function () { room(); dim(); });
})();

/* WhatsApp button (Pedro, 17 Dec 2026: "o simbolo do whatsapp no site para contato que clica e fala com a gente").
   Round button at the bottom right of every page that loads this file. It opens a chat with the Concept number
   (+55 11 99184-8735, Concept only, never Pedro's personal number) with a first line in the page's language. */
(function () {
  if (document.querySelector('.wa-float')) return;
  var NUMBER = '5511991848735';
  var T = {
    en: { label: 'Chat on WhatsApp', text: "Hi! I found Concept on your website, and I'd like to know more." },
    pt: { label: 'Conversar no WhatsApp', text: 'Olá! Vim pelo site da Concept e quero saber mais.' },
    it: { label: 'Chatta su WhatsApp', text: 'Ciao! Ho trovato Concept sul vostro sito e vorrei saperne di più.' }
  };
  function lang() {
    var l = (document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
    return T[l] ? l : 'en';
  }
  var a = document.createElement('a');
  a.className = 'wa-float';
  a.target = '_blank';
  a.rel = 'noopener';
  a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>';
  function refresh() {
    var t = T[lang()];
    a.href = 'https://wa.me/' + NUMBER + '?text=' + encodeURIComponent(t.text);
    a.setAttribute('aria-label', t.label);
    a.title = t.label;
  }
  refresh();
  /* the home pages switch language without a reload: follow <html lang> */
  new MutationObserver(refresh).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  a.addEventListener('pointerdown', refresh);
  document.body.appendChild(a);
})();
