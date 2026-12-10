'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { calculate, bind } = require('../assets/calc/home-equity-loan');

const example = { amount: 60000, ratePct: 8, termYears: 15, closingCosts: 1500 };
function near(actual, expected, tolerance = 0.000001) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} differs from ${expected}`);
}

test('known fixed loan payment and complete repayment cost agree', () => {
  const r = calculate({ amount: 100000, ratePct: 6, termYears: 30, closingCosts: 2000 });
  assert.equal(r.ok, true);
  near(r.monthlyPayment, 599.5505251527569);
  near(r.totalPayments, 215838.1890549925);
  near(r.totalInterest, 115838.1890549925);
  near(r.totalBorrowingCost, 117838.1890549925);
  near(r.totalOutlay, 217838.1890549925);
  near(r.firstYearPrincipal + r.balanceAfterFirstYear, 100000);
  near(r.firstYearPrincipal + r.firstYearInterest, r.monthlyPayment * 12);
});

test('zero interest divides principal equally and preserves separately paid fees', () => {
  const r = calculate({ ...example, ratePct: 0 });
  near(r.monthlyPayment, 60000 / 180);
  near(r.totalPayments, 60000);
  assert.equal(r.totalInterest, 0);
  assert.equal(r.totalBorrowingCost, 1500);
  near(r.firstYearPrincipal, 4000);
  assert.equal(r.firstYearInterest, 0);
  near(r.balanceAfterFirstYear, 56000);
});

test('upfront fees alter cost but do not alter principal or payments', () => {
  const withoutFees = calculate({ ...example, closingCosts: '' });
  const withFees = calculate(example);
  assert.equal(withoutFees.ok, true);
  assert.equal(withoutFees.inputs.closingCosts, 0);
  assert.equal(withFees.monthlyPayment, withoutFees.monthlyPayment);
  assert.equal(withFees.totalPayments, withoutFees.totalPayments);
  near(withFees.totalBorrowingCost - withoutFees.totalBorrowingCost, 1500);
});

test('longer term lowers payment but increases total interest at the same positive rate', () => {
  const shorter = calculate({ ...example, termYears: 10 });
  const longer = calculate({ ...example, termYears: 20 });
  assert.ok(longer.monthlyPayment < shorter.monthlyPayment);
  assert.ok(longer.totalInterest > shorter.totalInterest);
});

test('formatted inputs parse and tiny positive rates stay finite', () => {
  const formatted = calculate({ amount: '$60,000.00', ratePct: '8%', termYears: '15', closingCosts: '$1,500' });
  assert.equal(formatted.ok, true);
  near(formatted.monthlyPayment, calculate(example).monthlyPayment);
  const tiny = calculate({ ...example, ratePct: 0.000000000001 });
  assert.equal(tiny.ok, true);
  for (const [key, value] of Object.entries(tiny)) {
    if (typeof value === 'number') assert.equal(Number.isFinite(value), true, key);
  }
  near(tiny.monthlyPayment, 60000 / 180, 0.000001);
});

test('invalid fields return errors without stale or nonfinite results', () => {
  const cases = [
    ['amount', ''], ['amount', '10,00'], ['amount', '1e3'], ['amount', '0xFF'],
    ['amount', 0], ['amount', -10], ['amount', 10000001], ['amount', Infinity],
    ['ratePct', 'no'], ['ratePct', -1], ['ratePct', 31], ['ratePct', NaN],
    ['termYears', 0], ['termYears', 1.5], ['termYears', 41],
    ['closingCosts', 'wrong'], ['closingCosts', -1], ['closingCosts', 1000001],
  ];
  for (const [field, value] of cases) {
    const r = calculate({ ...example, [field]: value });
    assert.equal(r.ok, false, `${field}: ${value}`);
    assert.ok(r.errors[field]);
    assert.equal(Object.hasOwn(r, 'monthlyPayment'), false);
  }
});

test('one-year schedule finishes the balance and supported upper bounds remain finite', () => {
  const oneYear = calculate({ ...example, termYears: 1 });
  near(oneYear.balanceAfterFirstYear, 0);
  near(oneYear.firstYearPrincipal, example.amount);
  near(oneYear.firstYearInterest, oneYear.totalInterest);
  const maximum = calculate({ amount: 10000000, ratePct: 30, termYears: 40, closingCosts: 1000000 });
  assert.equal(maximum.ok, true);
  assert.equal(Number.isFinite(maximum.totalBorrowingCost), true);
});

function fakeDocument() {
  const nodes = {}, handlers = {};
  const defaults = { 'hel-amount': '60,000', 'hel-rate': '8', 'hel-term': '15', 'hel-fees': '1,500' };
  function node(id) {
    if (!nodes[id]) {
      const attrs = {};
      nodes[id] = {
        value: defaults[id] || '', textContent: '', className: '',
        getAttribute: key => attrs[key], setAttribute: (key, value) => { attrs[key] = value; },
        closest: () => ({ classList: { toggle() {} } }),
        addEventListener: (event, callback) => { (handlers[event] || (handlers[event] = [])).push(callback); },
      };
    }
    return nodes[id];
  }
  return { getElementById: node, nodes, handlers, defaults };
}

test('browser binding clears all stale outputs on invalid input and reset restores the example', async () => {
  const doc = fakeDocument();
  bind(doc);
  const initial = doc.nodes['hel-payment'].textContent;
  assert.match(initial, /^\$[\d,.]+$/);
  doc.nodes['hel-amount'].value = 'not a loan';
  doc.handlers.input[0]();
  for (const id of ['hel-payment', 'hel-interest', 'hel-total', 'hel-cost', 'hel-first-principal', 'hel-first-interest', 'hel-balance']) {
    assert.equal(doc.nodes[id].textContent, '–', id);
  }
  assert.equal(doc.nodes['hel-amount'].getAttribute('aria-invalid'), 'true');
  assert.match(doc.nodes['hel-note'].textContent, /highlighted/);
  doc.handlers.reset[0]();
  Object.entries(doc.defaults).forEach(([id, value]) => { doc.nodes[id].value = value; });
  await new Promise(resolve => setTimeout(resolve, 10));
  assert.equal(doc.nodes['hel-payment'].textContent, initial);
  assert.equal(doc.nodes['hel-amount'].getAttribute('aria-invalid'), 'false');
  let prevented = false;
  doc.handlers.submit[0]({ preventDefault() { prevented = true; } });
  assert.equal(prevented, true);
  bind(doc);
  assert.equal(doc.handlers.input.length, 1);
});
