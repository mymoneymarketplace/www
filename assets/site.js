/* mymoneymarketplace.com shared site script.
 * Outbound click tracking for affiliated brands + card partners, recorded as
 * Microsoft Clarity custom events (Clarity project xmyn125cca is the site's
 * only analytics layer; there is no GA property -- do not add a placeholder).
 * Events: outbound_nationalheloc, outbound_lendmate, outbound_fundrock,
 *         outbound_cardratings. Session tag: outbound_brand=<brand>.
 */
(function () {
  var BRANDS = {
    'nationalheloc.com': 'nationalheloc',
    'lendmatecapital.com': 'lendmate',
    'fundrockcapital.com': 'fundrock',
    'cardratings.com': 'cardratings'
  };
  function brandFor(href) {
    try {
      var host = new URL(href, location.href).hostname.replace(/^www\./, '');
      for (var h in BRANDS) { if (host === h || host.slice(-h.length - 1) === '.' + h) return BRANDS[h]; }
    } catch (e) {}
    return null;
  }
  function track(brand, a) {
    if (typeof window.clarity !== 'function') return;
    try {
      window.clarity('event', 'outbound_' + brand);
      window.clarity('set', 'outbound_brand', brand);
      var cta = a.getAttribute('data-cta');
      if (cta) window.clarity('set', 'outbound_cta', cta);
      window.clarity('set', 'outbound_page', location.pathname);
    } catch (e) {}
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
    if (!a) return;
    var brand = brandFor(a.getAttribute('href'));
    if (brand) track(brand, a);
  }, true);
  // Global header (scripts/lib/chrome.js): mobile drawer + dropdown panels.
  var header = document.querySelector('.mmm-header');
  if (header) {
    var btn = header.querySelector('.mmm-menu-btn');
    var mq = window.matchMedia('(max-width: 1024px)');
    var setOpen = function (open) {
      header.classList.toggle('is-open', open);
      if (btn) { btn.setAttribute('aria-expanded', open ? 'true' : 'false'); btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); }
      document.documentElement.style.overflow = open ? 'hidden' : '';
    };
    if (btn) btn.addEventListener('click', function () { setOpen(!header.classList.contains('is-open')); });
    header.addEventListener('click', function (ev) {
      var link = ev.target.closest && ev.target.closest('.mmm-nav__link');
      if (!link || !mq.matches) return;
      // On small screens the first tap expands the section's links instead of navigating.
      var item = link.parentNode;
      var open = !item.classList.contains('is-open');
      ev.preventDefault();
      item.classList.toggle('is-open', open);
      link.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Escape') return;
      if (header.classList.contains('is-open')) { setOpen(false); if (btn) btn.focus(); }
      var a = document.activeElement;
      if (a && a.closest && a.closest('.mmm-nav__panel')) { var l = a.closest('.mmm-nav__item').querySelector('.mmm-nav__link'); l.focus(); a.blur && l.focus(); }
    });
    if (mq.addEventListener) mq.addEventListener('change', function () { setOpen(false); });
  }
})();
