/* My Money Marketplace calculators: pure calculation + validation module.
 * Loaded by the calculator pages (window.MMMCalc) and by tests/calculators.test.js
 * (module.exports), so the tested code is exactly the code the pages run.
 * All money values are USD; rates are annual percentages (e.g. 8.5 = 8.5%).
 * No visitor input is sent anywhere.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MMMCalc = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /** Monthly payment that fully amortizes `principal` over `months` at `annualRatePct`. */
  function amortizingPayment(principal, annualRatePct, months) {
    var i = annualRatePct / 100 / 12;
    if (months <= 0) return NaN;
    if (i === 0) return principal / months;
    return principal * i / (1 - Math.pow(1 + i, -months));
  }

  /* Field rules: [min, max, required]. Values outside -> error message. */
  function check(values, rules) {
    var errors = {}, out = {};
    Object.keys(rules).forEach(function (k) {
      var r = rules[k], raw = values[k];
      var s = raw === undefined || raw === null ? '' : String(raw).replace(/[$,%\s]/g, '');
      if (s === '') { errors[k] = 'Enter a number.'; return; }
      var n = Number(s);
      if (!isFinite(n)) { errors[k] = 'Enter a valid number.'; return; }
      if (n < r[0]) { errors[k] = r[0] === 0 ? 'Cannot be negative.' : 'Must be at least ' + r[0] + '.'; return; }
      if (n > r[1]) { errors[k] = 'Must be ' + r[1].toLocaleString('en-US') + ' or less.'; return; }
      out[k] = n;
    });
    return { ok: Object.keys(errors).length === 0, errors: errors, values: out };
  }

  var HELOC_RULES = {
    homeValue: [1000, 100000000], mortgageBalance: [0, 100000000], cltvPct: [50, 100],
    draw: [0, 100000000], ratePct: [0, 30], repayYears: [1, 30]
  };
  /** HELOC estimate. Returns {ok, errors} or {ok:true, ...results}. */
  function heloc(input) {
    var v = check(input, HELOC_RULES);
    if (!v.ok) return { ok: false, errors: v.errors };
    var x = v.values;
    var maxLine = x.homeValue * x.cltvPct / 100 - x.mortgageBalance;
    var equity = x.homeValue - x.mortgageBalance;
    var interestOnly = x.draw * x.ratePct / 100 / 12;
    var repayment = x.draw > 0 ? amortizingPayment(x.draw, x.ratePct, x.repayYears * 12) : 0;
    return {
      ok: true,
      equity: equity,
      maxLine: Math.max(0, maxLine),
      rawLine: maxLine,
      interestOnly: interestOnly,
      repayment: repayment,
      paymentIncrease: repayment - interestOnly,
      cltvNow: x.mortgageBalance / x.homeValue * 100,
      cltvAfterDraw: (x.mortgageBalance + x.draw) / x.homeValue * 100,
      drawExceedsLine: x.draw > Math.max(0, maxLine),
      inputs: x
    };
  }

  var DSCR_RULES = {
    rent: [1, 10000000], loan: [1000, 100000000], ratePct: [0, 30], amortYears: [0, 40],
    taxesYearly: [0, 10000000], insuranceYearly: [0, 10000000], hoaMonthly: [0, 1000000], target: [0.5, 3]
  };
  /** DSCR estimate. amortYears 0 = interest-only. */
  function dscr(input) {
    var v = check(input, DSCR_RULES);
    if (!v.ok) return { ok: false, errors: v.errors };
    var x = v.values;
    var io = x.amortYears === 0;
    if (!io && (x.amortYears < 1 || x.amortYears !== Math.round(x.amortYears))) return { ok: false, errors: { amortYears: 'Use a whole number of years (1 to 40), or 0 for interest-only.' } };
    if (io && x.ratePct === 0) return { ok: false, errors: { ratePct: 'An interest-only payment needs a rate above 0%.' } };
    var pi = io ? x.loan * x.ratePct / 100 / 12 : amortizingPayment(x.loan, x.ratePct, x.amortYears * 12);
    var escrow = x.taxesYearly / 12 + x.insuranceYearly / 12 + x.hoaMonthly;
    var pitia = pi + escrow;
    var ratio = x.rent / pitia;
    var perDollar = io ? x.ratePct / 100 / 12 : amortizingPayment(1, x.ratePct, x.amortYears * 12);
    var maxPI = x.rent / x.target - escrow;
    var maxLoan = perDollar > 0 && maxPI > 0 ? maxPI / perDollar : 0;
    return {
      ok: true, principalInterest: pi, escrow: escrow, pitia: pitia, dscr: ratio,
      meetsTarget: ratio >= x.target, cashFlow: x.rent - pitia, maxLoan: maxLoan,
      interestOnly: io, inputs: x
    };
  }

  function money(n) {
    if (!isFinite(n)) return '–';
    var r = Math.round(n);
    return (r < 0 ? '-$' : '$') + Math.abs(r).toLocaleString('en-US');
  }

  return { amortizingPayment: amortizingPayment, heloc: heloc, dscr: dscr, check: check, money: money,
    HELOC_RULES: HELOC_RULES, DSCR_RULES: DSCR_RULES };
});
