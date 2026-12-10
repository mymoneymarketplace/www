/* Fixed home equity loan estimate. The same pure calculation runs in tests and
 * in the browser. Existing HELOC and DSCR calculations remain in finance.js. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./finance'));
  else {
    root.MMMHomeEquityLoan = factory(root.MMMCalc);
    if (root.document) root.MMMHomeEquityLoan.bind(root.document);
  }
})(typeof window !== 'undefined' ? window : this, function (Finance) {
  'use strict';

  var fields = { amount: 'hel-amount', ratePct: 'hel-rate', termYears: 'hel-term', closingCosts: 'hel-fees' };
  var outputIds = ['hel-payment', 'hel-interest', 'hel-total', 'hel-cost', 'hel-first-principal', 'hel-first-interest', 'hel-balance'];

  function parseNumber(raw, kind, optional) {
    if (raw == null || String(raw).trim() === '') return optional ? 0 : NaN;
    if (typeof raw === 'number') return Number.isFinite(raw) ? raw : NaN;
    if (typeof raw !== 'string') return NaN;
    var value = raw.trim();
    if (kind === 'money') value = value.replace(/^\$\s*/, '');
    if (kind === 'rate') value = value.replace(/\s*%$/, '');
    // Accept ordinary decimal input and correctly grouped US thousands only.
    // Reject exponent notation, hex, repeated signs and partially numeric text.
    if (!/^[+-]?(?:(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d*)?|\.\d+)$/.test(value)) return NaN;
    return Number(value.replace(/,/g, ''));
  }

  function calculate(input) {
    input = input || {};
    var x = {
      amount: parseNumber(input.amount, 'money', false),
      ratePct: parseNumber(input.ratePct, 'rate', false),
      termYears: parseNumber(input.termYears, 'years', false),
      closingCosts: parseNumber(input.closingCosts, 'money', true),
    };
    var errors = {};
    if (!Number.isFinite(x.amount) || x.amount < 1 || x.amount > 10000000) errors.amount = 'Enter a loan amount from $1 to $10,000,000.';
    if (!Number.isFinite(x.ratePct) || x.ratePct < 0 || x.ratePct > 30) errors.ratePct = 'Enter an annual interest rate from 0% to 30%.';
    if (!Number.isInteger(x.termYears) || x.termYears < 1 || x.termYears > 40) errors.termYears = 'Enter a whole number of years from 1 to 40.';
    if (!Number.isFinite(x.closingCosts) || x.closingCosts < 0 || x.closingCosts > 1000000) errors.closingCosts = 'Enter upfront costs from $0 to $1,000,000, or leave blank.';
    if (Object.keys(errors).length) return { ok: false, errors: errors };

    var months = x.termYears * 12;
    var monthlyRate = x.ratePct / 1200;
    var payment = Finance.amortizingPayment(x.amount, x.ratePct, months);
    // The shared formula loses precision when 1 + monthlyRate approaches 1.
    // This mathematically equivalent expression keeps tiny positive rates stable.
    if (monthlyRate > 0 && x.ratePct < 0.0001) {
      payment = x.amount * monthlyRate / -Math.expm1(-months * Math.log1p(monthlyRate));
    }
    var totalPayments = payment * months;
    var totalInterest = Math.max(0, totalPayments - x.amount);
    var balance = x.amount, firstYearPrincipal = 0, firstYearInterest = 0;
    for (var month = 0; month < Math.min(months, 12); month++) {
      var interest = balance * monthlyRate;
      var principal = Math.min(balance, Math.max(0, payment - interest));
      firstYearInterest += interest;
      firstYearPrincipal += principal;
      balance = Math.max(0, balance - principal);
    }
    return {
      ok: true, inputs: x, months: months, monthlyPayment: payment,
      totalPayments: totalPayments, totalInterest: totalInterest,
      totalBorrowingCost: totalInterest + x.closingCosts,
      totalOutlay: totalPayments + x.closingCosts,
      firstYearPrincipal: firstYearPrincipal, firstYearInterest: firstYearInterest,
      balanceAfterFirstYear: balance,
    };
  }

  function money(value) {
    return Number.isFinite(value) ? value.toLocaleString('en-US', {
      style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2,
    }) : '–';
  }

  function bind(doc) {
    var form = doc.getElementById('home-equity-loan-calc');
    if (!form || form.getAttribute('data-calculator-bound') === 'true') return;
    form.setAttribute('data-calculator-bound', 'true');
    function update() {
      var input = {};
      Object.keys(fields).forEach(function (key) { input[key] = doc.getElementById(fields[key]).value; });
      var result = calculate(input);
      Object.keys(fields).forEach(function (key) {
        var field = doc.getElementById(fields[key]);
        var error = result.ok ? '' : (result.errors[key] || '');
        doc.getElementById(fields[key] + '-err').textContent = error;
        field.setAttribute('aria-invalid', error ? 'true' : 'false');
        field.closest('.input').classList.toggle('is-invalid', !!error);
      });
      var note = doc.getElementById('hel-note');
      if (!result.ok) {
        outputIds.forEach(function (id) { doc.getElementById(id).textContent = '–'; });
        note.textContent = 'Check the highlighted fields to see your estimate.';
        note.className = 'calc__note is-warn';
        return;
      }
      var values = [result.monthlyPayment, result.totalInterest, result.totalPayments,
        result.totalBorrowingCost, result.firstYearPrincipal, result.firstYearInterest, result.balanceAfterFirstYear];
      outputIds.forEach(function (id, index) { doc.getElementById(id).textContent = money(values[index]); });
      note.className = 'calc__note';
      note.textContent = result.months + ' scheduled monthly payments. Upfront costs of ' + money(result.inputs.closingCosts) + ' are paid separately and do not increase the loan balance.';
    }
    form.addEventListener('input', update);
    form.addEventListener('change', update);
    form.addEventListener('submit', function (event) { event.preventDefault(); });
    form.addEventListener('reset', function () { setTimeout(update, 0); });
    update();
    return update;
  }

  return { calculate: calculate, bind: bind, money: money };
});
