// Calculator tests: exercise the exact module the pages load (/assets/calc/finance.js)
// against independently computed expected values (see comments; computed by hand
// with the standard annuity formula P = L*i/(1-(1+i)^-n) in a separate tool).
// Run: node --test tests/
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../assets/calc/finance.js');
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} ±${tol}`);

test('amortizing payment: textbook cases', () => {
    near(C.amortizingPayment(100000, 6, 360), 599.55, 0.01, '100k 6% 30y');   // standard table value
    near(C.amortizingPayment(200000, 5, 180), 1581.59, 0.01, '200k 5% 15y');
    near(C.amortizingPayment(12000, 0, 12), 1000, 1e-9, 'zero rate divides evenly');
});

test('HELOC: page default example', () => {
    const r = C.heloc({ homeValue: '500,000', mortgageBalance: '250,000', cltvPct: '80', draw: '50,000', ratePct: '8.5', repayYears: '20' });
    assert.equal(r.ok, true);
    assert.equal(r.maxLine, 150000);              // 500,000 x 0.80 - 250,000
    assert.equal(r.equity, 250000);
    near(r.interestOnly, 354.17, 0.01, 'IO');     // 50,000 x 0.085 / 12
    near(r.repayment, 433.91, 0.01, 'amort 20y'); // annuity 50k, 8.5%/12, 240 months
    near(r.cltvNow, 50, 1e-9, 'cltv now');
    near(r.cltvAfterDraw, 60, 1e-9, 'cltv after');
    assert.equal(r.drawExceedsLine, false);
});

test('HELOC: no room under the CLTV limit is reported, not negative', () => {
    const r = C.heloc({ homeValue: 300000, mortgageBalance: 280000, cltvPct: 80, draw: 10000, ratePct: 9, repayYears: 10 });
    assert.equal(r.ok, true);
    assert.equal(r.maxLine, 0);
    assert.equal(r.rawLine, -40000);
    assert.equal(r.drawExceedsLine, true);
});

test('HELOC: zero draw gives zero payments', () => {
    const r = C.heloc({ homeValue: 400000, mortgageBalance: 0, cltvPct: 85, draw: 0, ratePct: 8, repayYears: 15 });
    assert.equal(r.maxLine, 340000);
    assert.equal(r.interestOnly, 0);
    assert.equal(r.repayment, 0);
});

test('HELOC: invalid inputs are rejected with messages, no numbers', () => {
    for (const [field, value] of [['homeValue', ''], ['homeValue', 'abc'], ['mortgageBalance', '-5'], ['ratePct', '45'], ['draw', 'Infinity'], ['homeValue', 'NaN']]) {
        const inp = { homeValue: 500000, mortgageBalance: 250000, cltvPct: 80, draw: 50000, ratePct: 8.5, repayYears: 20, [field]: value };
        const r = C.heloc(inp);
        assert.equal(r.ok, false, `${field}=${value} should fail`);
        assert.ok(r.errors[field], `${field} error message`);
        assert.equal(r.maxLine, undefined);
    }
});

test('DSCR: page default example', () => {
    const r = C.dscr({ rent: '2,600', loan: '280,000', ratePct: '7.5', amortYears: '30', taxesYearly: '4,200', insuranceYearly: '1,800', hoaMonthly: '0', target: '1.25' });
    assert.equal(r.ok, true);
    near(r.principalInterest, 1957.80, 0.01, 'P&I');  // annuity 280k, 7.5%/12, 360
    near(r.escrow, 500, 1e-9, 'escrow');             // 4200/12 + 1800/12
    near(r.pitia, 2457.80, 0.01, 'PITIA');
    near(r.dscr, 1.0578, 0.0001, 'DSCR');            // 2600 / 2457.80
    assert.equal(r.meetsTarget, false);
    near(r.maxLoan, 225968, 1, 'max loan at 1.25');  // (2600/1.25 - 500) / payment-per-dollar
});

test('DSCR: interest-only', () => {
    const r = C.dscr({ rent: 3000, loan: 300000, ratePct: 8, amortYears: 0, taxesYearly: 3600, insuranceYearly: 1200, hoaMonthly: 100, target: 1 });
    near(r.principalInterest, 2000, 1e-9, 'IO payment'); // 300000 x .08 / 12
    near(r.pitia, 2500, 1e-9, 'PITIA');                  // 2000 + 300 + 100 + 100
    near(r.dscr, 1.2, 1e-12, 'DSCR');
    near(r.maxLoan, 375000, 1e-6, 'max loan');           // (3000 - 500) / (0.08/12)
});

test('DSCR: invalid inputs rejected', () => {
    const r = C.dscr({ rent: 0, loan: 280000, ratePct: 7.5, amortYears: 30, taxesYearly: 0, insuranceYearly: 0, hoaMonthly: 0, target: 1.25 });
    assert.equal(r.ok, false);
    assert.ok(r.errors.rent);
    const r2 = C.dscr({ rent: 2000, loan: 280000, ratePct: '', amortYears: 30, taxesYearly: 0, insuranceYearly: 0, hoaMonthly: 0, target: 1.25 });
    assert.equal(r2.ok, false); assert.ok(r2.errors.ratePct);
});

test('money formatting', () => {
    assert.equal(C.money(150000), '$150,000');
    assert.equal(C.money(-1234.6), '-$1,235');
    assert.equal(C.money(NaN), '–');
});

test('DSCR: degenerate terms rejected (fractional amortization, 0% interest-only)', () => {
    const base = { rent: 2600, loan: 280000, ratePct: 7.5, taxesYearly: 0, insuranceYearly: 0, hoaMonthly: 0, target: 1.25 };
    const r = C.dscr({ ...base, amortYears: 0.01 });
    assert.equal(r.ok, false); assert.ok(r.errors.amortYears);
    const r2 = C.dscr({ ...base, amortYears: 0, ratePct: 0 });
    assert.equal(r2.ok, false); assert.ok(r2.errors.ratePct);
});

const BusinessPayment = require('../assets/calc/business-loan-payment.js');
test('Business payment: fixed and zero-rate fixtures',()=>{const x=BusinessPayment.calculate({amount:'60,000',rate:'12',term:'24'});assert.equal(x.ok,true);assert.equal(BusinessPayment.money(x.monthlyPayment),'$2,824.41');assert.equal(BusinessPayment.money(x.totalPayments),'$67,785.80');assert.equal(BusinessPayment.money(x.totalInterest),'$7,785.80');const y=BusinessPayment.calculate({amount:12000,rate:0,term:12});assert.equal(y.monthlyPayment,1000);assert.equal(y.totalInterest,0);const z=BusinessPayment.calculate({amount:60000,rate:0,term:24});assert.equal(z.monthlyPayment,2500);assert.equal(z.totalPayments,60000);assert.equal(z.totalInterest,0);});
test('Business payment: invalid and fractional terms',()=>{for(const [k,v] of [['amount','abc'],['amount',0],['term',0],['term',1.5],['rate','Infinity'],['rate','-1'],['amount','12,34']]){const x=BusinessPayment.calculate({amount:60000,rate:12,term:24,[k]:v});assert.equal(x.ok,false);assert.ok(x.errors[k]);}});
