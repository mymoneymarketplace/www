module.exports = {
    path: '/calculators/',
    type: 'hub',
    title: 'Financial Calculators: Home Equity & Rental Loans',
    metaDesc: 'Free calculators for HELOC borrowing capacity, fixed home equity loan payments and costs, and rental property debt service coverage.',
    kicker: 'Financial Calculators',
    h1: 'Financial Calculators',
    dek: 'Free tools to estimate what you can borrow and whether a deal works, before you talk to a lender. Every result is an estimate, not a loan offer.',
    crumbs: [['Resources', '/resources/'], ['Calculators', null]],
    published: '2026-12-04',
    modified: '2026-12-10',
    sections: [{ id: 'tools', title: 'Borrowing calculators', desc: 'Pick a tool. Every result is an estimate built from your own inputs, not a loan offer.', cols: 3, items: [
        { href: '/calculators/heloc/', kicker: 'Home equity', title: 'HELOC Calculator', desc: 'How much home equity can you borrow? Estimate your maximum line from home value, mortgage balance and CLTV limit, plus draw and repayment payments.' },
        { href: '/calculators/home-equity-loan/', kicker: 'Home equity', title: 'Home Equity Loan Payment Calculator', desc: 'Estimate fixed monthly payments, full-term interest, upfront costs and the first year of principal repayment.' },
        { href: '/calculators/dscr/', kicker: 'Rental property', title: 'DSCR Calculator', desc: 'Check a rental property’s debt service coverage ratio and the largest loan the rent supports at your target DSCR.' },
    ] }, { id: 'how', title: 'How to use these calculators', html: `<div class="prose"><p>Each calculator uses the same core formula lenders use, with inputs you control. Results depend on your assumptions, especially the interest rate, which is why each tool lets you change it. Lenders base real decisions on an appraisal, verified income or rent, credit and their own guidelines.</p>
<p>Want the context behind the numbers? Read the <a href="/heloc/">HELOC guide</a> or the <a href="/real-estate-financing/">real estate investor financing guide</a>.</p></div>`, items: [] }],
};

module.exports.sections.find(s=>s.id==='how').html += '<p>Rental investors can also use the <a href="/real-estate-financing/dscr-loans/">DSCR rental property loan guide</a> to interpret the estimate.</p>';

module.exports.title='Financial Calculators: Home Equity, Business and Rental';
module.exports.metaDesc='Estimate home equity borrowing, fixed home equity and business loan payments, and rental property debt service coverage.';
module.exports.sections.find(s=>s.id==='tools').items.push({"href":"/calculators/business-loan-payment/","kicker":"Business financing","title":"Business Loan Payment Calculator","desc":"Estimate fixed monthly principal and interest, total payments and interest."});
module.exports.modified='2026-12-25';
