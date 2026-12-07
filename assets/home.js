/* Homepage enhancements (body.t-home only). Loaded deferred after /assets/calc/finance.js.
 * Everything here is optional: without it the page shows the server-rendered estimate,
 * every discovery panel and every financing section as ordinary HTML.
 *  - header: translucent state once the page scrolls
 *  - estimator: live HELOC estimate via MMMCalc.heloc (same function as /calculators/heloc/),
 *    number ticker (~280ms, restarts from the shown value, never queues)
 *  - discovery tabs: WAI-ARIA tabs with a sliding indicator
 *  - financing: sticky visual follows the section in view (IntersectionObserver, desktop only)
 *  - resources: topic groups are <details>, static on desktop, collapsible on phones
 */
(function () {
  if (!document.body.classList.contains('t-home')) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var calc = window.MMMCalc;

  /* Header */
  var header = document.querySelector('.mmm-header');
  if (header) {
    var ticking = false;
    var onScroll = function () {
      ticking = false;
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
    onScroll();
  }

  /* Estimator */
  var est = document.getElementById('estimator');
  if (est && calc) {
    var money = calc.money;
    var num = function (s) { var n = parseFloat(String(s).replace(/[^0-9.]/g, '')); return isFinite(n) ? n : NaN; };
    var inputs = est.querySelectorAll('input[data-k]');
    var ranges = est.querySelectorAll('.hx-range[data-for]');
    var cltv = est.querySelector('#hx-cltv');
    var out = function (k) { return est.querySelector('[data-out="' + k + '"]'); };
    var lineEl = out('line'), shown = num(lineEl.textContent), raf = 0;
    var bars = { owed: est.querySelector('.hx-bar__owed'), line: est.querySelector('.hx-bar__line') };

    var tick = function (to) {
      cancelAnimationFrame(raf);
      if (reduce.matches || !isFinite(shown) || !isFinite(to)) { shown = to; lineEl.textContent = isFinite(to) ? money(to) : '–'; return; }
      var from = shown, t0 = performance.now(), dur = 280;
      var step = function (now) {
        var p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
        shown = from + (to - from) * e;
        lineEl.textContent = money(p === 1 ? to : shown);
        if (p < 1) raf = requestAnimationFrame(step); else shown = to;
      };
      raf = requestAnimationFrame(step);
    };
    var update = function () {
      var v = {};
      for (var i = 0; i < inputs.length; i++) v[inputs[i].getAttribute('data-k')] = num(inputs[i].value);
      out('cltv').textContent = v.cltvPct + '%';
      var r = calc.heloc({ homeValue: v.homeValue, mortgageBalance: v.mortgageBalance, cltvPct: v.cltvPct, draw: 0, ratePct: 0, repayYears: 10 });
      if (!r.ok) { tick(NaN); out('line2').textContent = '–'; return; }
      tick(r.maxLine);
      out('owed').textContent = money(v.mortgageBalance);
      out('line2').textContent = money(r.maxLine);
      out('kept').textContent = money(v.homeValue - Math.max(v.mortgageBalance, v.homeValue * v.cltvPct / 100));
      var owedPct = Math.min(100, v.mortgageBalance / v.homeValue * 100);
      bars.owed.style.width = owedPct + '%';
      bars.line.style.width = Math.min(100 - owedPct, r.maxLine / v.homeValue * 100) + '%';
    };
    var fmt = function (n) { return isFinite(n) ? Math.round(n).toLocaleString('en-US') : ''; };
    for (var j = 0; j < ranges.length; j++) {
      (function (range) {
        var field = document.getElementById(range.getAttribute('data-for'));
        range.addEventListener('input', function () { field.value = fmt(+range.value); update(); });
        field.addEventListener('input', function () {
          var n = num(field.value);
          if (isFinite(n)) range.value = Math.min(+range.max, Math.max(+range.min, n));
          update();
        });
        field.addEventListener('blur', function () { var n = num(field.value); if (isFinite(n)) field.value = fmt(n); });
      })(ranges[j]);
    }
    if (cltv) cltv.addEventListener('input', update);
  }

  /* Discovery tabs */
  var disc = document.getElementById('discover');
  if (disc) {
    var tabs = [].slice.call(disc.querySelectorAll('[role="tab"]'));
    var ind = disc.querySelector('.hx-tabs__ind');
    var list = disc.querySelector('.hx-tabs');
    var place = function (t) {
      if (!ind || !t) return;
      ind.style.transform = 'translateX(' + t.offsetLeft + 'px) scaleX(' + t.offsetWidth + ')';
    };
    var select = function (t, focus) {
      tabs.forEach(function (x) {
        var on = x === t;
        x.setAttribute('aria-selected', on ? 'true' : 'false');
        x.tabIndex = on ? 0 : -1;
        var p = document.getElementById(x.getAttribute('aria-controls'));
        if (p) p.classList.toggle('is-active', on);
      });
      place(t);
      if (focus) t.focus();
      if (list && t.scrollIntoView && list.scrollWidth > list.clientWidth) t.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduce.matches ? 'auto' : 'smooth' });
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, n = tabs.length, to = null;
        if (k === 'ArrowRight') to = tabs[(i + 1) % n];
        else if (k === 'ArrowLeft') to = tabs[(i - 1 + n) % n];
        else if (k === 'Home') to = tabs[0];
        else if (k === 'End') to = tabs[n - 1];
        if (to) { e.preventDefault(); select(to, true); }
      });
    });
    var current = function () { return disc.querySelector('[aria-selected="true"]'); };
    place(current());
    window.addEventListener('resize', function () { place(current()); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { place(current()); });
  }

  /* Resource groups: <details> collapsed on small screens (inline script in the page),
     always open and static on wider screens, opened when a link targets something inside */
  var accs = [].slice.call(document.querySelectorAll('#resources .hx-acc'));
  if (accs.length) {
    var small = window.matchMedia('(max-width: 760px)');
    accs.forEach(function (d) {
      d.querySelector('summary').addEventListener('click', function (e) { if (!small.matches) e.preventDefault(); });
    });
    var openAll = function () { if (!small.matches) accs.forEach(function (d) { d.open = true; }); };
    if (small.addEventListener) small.addEventListener('change', openAll); else if (small.addListener) small.addListener(openAll);
    var openTarget = function () {
      var t = location.hash && document.getElementById(location.hash.slice(1));
      var d = t && (t.closest ? t.closest('.hx-acc') || t.querySelector('.hx-acc') : null);
      if (d) d.open = true;
    };
    window.addEventListener('hashchange', openTarget);
    openTarget();
  }

  /* Financing: sticky visual follows the step in view (desktop) */
  var fin = document.getElementById('financing');
  if (fin && 'IntersectionObserver' in window) {
    var steps = [].slice.call(fin.querySelectorAll('.hx-fin__step'));
    var frames = fin.querySelectorAll('.hx-fin__frame');
    var dots = fin.querySelectorAll('.hx-fin__dots li');
    var setActive = function (i) {
      steps.forEach(function (s, k) { s.classList.toggle('is-active', k === i); });
      for (var k = 0; k < frames.length; k++) { frames[k].classList.toggle('is-active', k === i); if (dots[k]) dots[k].classList.toggle('is-active', k === i); }
    };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) setActive(+en.target.getAttribute('data-i')); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(function (s) { io.observe(s); });
  }
})();
