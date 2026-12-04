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
  // Mobile menu toggle (header nav links are hidden under 768px).
  document.addEventListener('click', function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest('.mobile-toggle') : null;
    if (!b) return;
    var nav = b.closest('nav') || document.querySelector('.header-nav, .nav-links');
    if (nav) nav.classList.toggle('nav-open');
  });
})();
