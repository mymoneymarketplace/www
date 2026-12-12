'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');
const {
  ORIGIN, easternDate, validateLedger, computeStatus, recordEntry,
} = require('../scripts/publication-ledger');
const currentLedger = require('../data/publication-ledger.json');
// Pin historical recovery assertions to their December 10 checkpoint; daily snapshots continue to grow.
const productionLedger = { ...currentLedger, articles: currentLedger.articles.filter(a => a.actual_publication_date && a.actual_publication_date <= '2026-12-10') };
test('the complete current production snapshot remains valid as new releases accumulate', () => {
  assert.doesNotThrow(() => validateLedger(currentLedger));
  const newestDate = currentLedger.articles.reduce((latest, a) => a.actual_publication_date && a.actual_publication_date > latest ? a.actual_publication_date : latest, currentLedger.start_date);
  const status = computeStatus(currentLedger, { date: newestDate });
  const expected = currentLedger.articles.filter(a => a.type === 'article' && a.deployment.status === 'success' && a.actual_publication_date >= currentLedger.start_date && a.actual_publication_date <= newestDate).length;
  assert.equal(status.total_deployed_articles, expected);
});

const clone = value => JSON.parse(JSON.stringify(value));
function entry(slug, date = '2026-12-07', changes = {}) {
  const pagePath = `/heloc/${slug}/`;
  return {
    type: 'article', path: pagePath, url: ORIGIN + pagePath, title: `Educational article ${slug}`,
    actual_publication_date: date, production_commit: 'a'.repeat(40),
    deployment: { status: 'success', run_id: '1', url: 'https://github.com/mymoneymarketplace/www/actions/runs/1' },
    public_verification: {
      status: 'verified', http_status: 200, canonical: ORIGIN + pagePath,
      verified_at: `${date}T18:00:00Z`, evidence: 'Test fixture: independent HTTP and canonical checks passed.',
    },
    ...changes,
  };
}
function ledger(articles = []) {
  return { schema_version: 1, timezone: 'America/New_York', daily_target: 2, start_date: '2026-12-07', articles };
}

test('actual recovery ledger carries December 9 deficit, clears it December 10, and resumes December 11 target', () => {
  const cases = [
    { date: '2026-12-09', today: 0, total: 4, deficit: 2 },
    { date: '2026-12-10', today: 4, total: 8, deficit: 0 },
    { date: '2026-12-11', today: 0, total: 8, deficit: 2 },
  ];
  for (const row of cases) {
    const status = computeStatus(productionLedger, { date: row.date });
    assert.equal(status.actual_deployed_article_count, row.today);
    assert.equal(status.total_deployed_articles, row.total);
    assert.equal(status.outstanding_cumulative_deficit, row.deficit);
  }
  const status = computeStatus(productionLedger, { date: '2026-12-10' });
  assert.deepEqual(status.days.map(day => day.deployed_article_count), [2, 2, 0, 4]);
  assert.deepEqual(status.days.map(day => day.outstanding_cumulative_deficit), [0, 0, 2, 0]);
  assert.equal(status.days[3].carried_deficit, 2);
});

test('surplus clears only existing deficits and never prepays a later daily minimum', () => {
  const input = ledger([entry('one'), entry('two'), entry('three'), entry('four')]);
  const first = computeStatus(input, { date: '2026-12-07' });
  assert.equal(first.outstanding_cumulative_deficit, 0);
  assert.equal(first.days[0].surplus_not_carried_forward, 2);
  const next = computeStatus(input, { date: '2026-12-08' });
  assert.equal(next.outstanding_cumulative_deficit, 2);
  const later = computeStatus(input, { date: '2026-12-10' });
  assert.equal(later.outstanding_cumulative_deficit, 6);
});

test('partial catch-up first covers that day and carries the remaining missed work', () => {
  const input = ledger([entry('one', '2026-12-09'), entry('two', '2026-12-09'), entry('three', '2026-12-09')]);
  const status = computeStatus(input, { date: '2026-12-09' });
  assert.equal(status.days[2].carried_deficit, 4);
  assert.equal(status.remaining_daily_target, 0);
  assert.equal(status.outstanding_cumulative_deficit, 3);
});

test('duplicate URLs are rejected instead of counting republished or updated pages twice', () => {
  const first = entry('same');
  const changedDate = { ...clone(first), actual_publication_date: '2026-12-08', public_verification: { ...first.public_verification, verified_at: '2026-12-08T18:00:00Z' } };
  assert.throws(() => validateLedger(ledger([first, changedDate])), /Duplicate article URL/);
});

test('pending, failed and cancelled deployments never count as publications', () => {
  const input = ledger(['pending', 'queued', 'in_progress', 'failure', 'cancelled'].map(status => entry(status.replace('_', '-'), null, {
    production_commit: null,
    deployment: { status, run_id: null, url: null },
    public_verification: { status: 'not_checked', http_status: null, canonical: null, verified_at: null, evidence: 'No successful production deployment yet.' },
  })));
  const status = computeStatus(input, { date: '2026-12-07' });
  assert.equal(status.actual_deployed_article_count, 0);
  assert.equal(status.outstanding_cumulative_deficit, 2);
  assert.equal(status.ignored_pending_or_non_article_records, 5);
});

test('trust pages, hubs, calculators and maintenance are excluded even if a trust template says article', () => {
  const specialPaths = ['/about/', '/editorial-standards/', '/calculators/home-equity-loan/', '/resources/', '/heloc/'];
  const excluded = specialPaths.map((pagePath, index) => {
    const item = entry('special-' + index);
    item.path = pagePath;
    item.url = ORIGIN + pagePath;
    item.public_verification.canonical = item.url;
    return item;
  });
  excluded.push(entry('maintenance', '2026-12-07', { type: 'maintenance' }));
  excluded.push(entry('custom-calculator', '2026-12-07', { type: 'calculator' }));
  const status = computeStatus(ledger([...excluded, entry('actual-article')]), { date: '2026-12-07' });
  assert.equal(status.actual_deployed_article_count, 1);
  assert.equal(status.ignored_pending_or_non_article_records, 7);
  assert.equal(status.outstanding_cumulative_deficit, 1);
});

test('successful deployment counts separately from independent HTTP verification', () => {
  const ownerConfirmed = entry('owner-confirmed', '2026-12-07', {
    public_verification: { status: 'owner_confirmed', http_status: null, canonical: null, verified_at: null, evidence: 'Owner confirmed the page is live.' },
  });
  const unavailable = entry('unavailable', '2026-12-07', {
    public_verification: { status: 'unavailable', http_status: null, canonical: null, verified_at: null, evidence: 'Public request unavailable; deployment success is separately confirmed.' },
  });
  const status = computeStatus(ledger([ownerConfirmed, unavailable]), { date: '2026-12-07' });
  assert.equal(status.actual_deployed_article_count, 2);
  assert.equal(status.independently_verified_articles, 0);
  assert.equal(status.owner_confirmed_articles, 1);
  assert.equal(status.outstanding_cumulative_deficit, 0);
});

test('Eastern midnight is respected in winter and daylight-saving time', () => {
  assert.equal(easternDate('2026-12-10T04:59:59Z'), '2026-12-09');
  assert.equal(easternDate('2026-12-10T05:00:00Z'), '2026-12-10');
  assert.equal(easternDate('2027-07-01T03:59:59Z'), '2027-06-30');
  assert.equal(easternDate('2027-07-01T04:00:00Z'), '2027-07-01');
  assert.equal(easternDate('2026-11-01T03:59:59Z'), '2026-10-31');
  assert.equal(easternDate('2026-11-01T04:00:00Z'), '2026-11-01');
  assert.equal(computeStatus(productionLedger, { now: '2026-12-10T04:59:59Z' }).report_date, '2026-12-09');
  assert.equal(computeStatus(productionLedger, { now: '2026-12-10T05:00:00Z' }).report_date, '2026-12-10');
});

test('future article dates do not count before that day and input order does not matter', () => {
  const input = ledger([entry('later', '2026-12-10'), entry('earlier', '2026-12-07')]);
  const status = computeStatus(input, { date: '2026-12-09' });
  assert.equal(status.total_deployed_articles, 1);
  assert.equal(status.outstanding_cumulative_deficit, 5);
});

test('malformed date, commit, run URL, canonical and public evidence fail closed', () => {
  const invalid = [
    item => { item.actual_publication_date = '2026-02-30'; },
    item => { item.production_commit = 'abc123'; },
    item => { item.deployment.url = 'https://github.com/another/repo/actions/runs/1'; },
    item => { item.public_verification.http_status = 404; },
    item => { item.public_verification.canonical = ORIGIN + '/heloc/other/'; },
    item => { item.public_verification.verified_at = '2026-12-07T18:00:00'; },
    item => { item.public_verification.verified_at = '2026-12-06T18:00:00Z'; },
    item => { item.public_verification.evidence = ''; },
    item => { item.url = ORIGIN + '/different/'; },
  ];
  for (const mutate of invalid) {
    const item = entry('invalid');
    mutate(item);
    assert.throws(() => validateLedger(ledger([item])));
  }
  assert.throws(() => computeStatus(ledger(), { date: '2026-12-06' }), /precedes/);
  assert.throws(() => computeStatus(ledger(), { date: '2026-12-32' }), /valid calendar date/);
  assert.throws(() => easternDate('not a timestamp'), /valid date/);
});

test('record is pure, idempotent for identical evidence and rejects conflicting duplicate evidence', () => {
  const initial = ledger();
  const item = entry('recorded');
  const result = recordEntry(initial, item);
  assert.equal(result.added, true);
  assert.equal(initial.articles.length, 0);
  assert.equal(result.ledger.articles.length, 1);
  const reordered = Object.fromEntries(Object.entries(item).reverse());
  assert.equal(recordEntry(result.ledger, reordered).added, false);
  assert.throws(() => recordEntry(result.ledger, { ...item, production_commit: 'b'.repeat(40) }), /Conflicting evidence/);
  item.title = 'Modified caller input';
  assert.equal(result.ledger.articles[0].title, 'Educational article recorded');
});

test('record rejects non-article and unfinished releases', () => {
  const pending = entry('pending', null, {
    deployment: { status: 'pending' },
    public_verification: { status: 'pending', evidence: 'Awaiting deployment.' },
  });
  assert.throws(() => recordEntry(ledger(), pending), /successful deployments only/);
  const calculator = entry('calculator', '2026-12-07', { type: 'calculator' });
  assert.throws(() => recordEntry(ledger(), calculator), /Only new educational articles/);
});

test('CLI status is read-only and record preserves an exact idempotent checkpoint', t => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'mmm-publication-ledger-'));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  const ledgerPath = path.join(directory, 'ledger.json');
  const evidencePath = path.join(directory, 'article.json');
  const script = path.resolve(__dirname, '../scripts/publication-ledger.js');
  const original = JSON.stringify(ledger(), null, 2) + '\n';
  fs.writeFileSync(ledgerPath, original);
  fs.writeFileSync(evidencePath, JSON.stringify(entry('cli')));
  const run = args => JSON.parse(execFileSync(process.execPath, [script, ...args], { encoding: 'utf8' }));
  const status = run(['status', '--ledger', ledgerPath, '--date', '2026-12-07', '--json']);
  assert.equal(status.outstanding_cumulative_deficit, 2);
  assert.equal(fs.readFileSync(ledgerPath, 'utf8'), original);
  assert.equal(run(['record', '--ledger', ledgerPath, '--file', evidencePath, '--json']).added, true);
  const saved = fs.readFileSync(ledgerPath, 'utf8');
  assert.equal(run(['record', '--ledger', ledgerPath, '--file', evidencePath, '--json']).added, false);
  assert.equal(fs.readFileSync(ledgerPath, 'utf8'), saved);
  assert.deepEqual(fs.readdirSync(directory).sort(), ['article.json', 'ledger.json']);
  const bad = spawnSync(process.execPath, [script, 'status', '--ledger', ledgerPath, '--date', '2026-12-32'], { encoding: 'utf8' });
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /valid calendar date/);
});

test('seven-day publication totals show the actual available ledger coverage', () => {
  const status = computeStatus(productionLedger, { date: '2026-12-10' });
  assert.equal(status.last_seven_days.from, '2026-12-04');
  assert.equal(status.last_seven_days.ledger_coverage_begins, '2026-12-07');
  assert.equal(status.last_seven_days.deployed_article_count, 8);
  const later = computeStatus(productionLedger, { date: '2026-12-15' });
  assert.equal(later.last_seven_days.from, '2026-12-09');
  assert.equal(later.last_seven_days.deployed_article_count, 4);
});
