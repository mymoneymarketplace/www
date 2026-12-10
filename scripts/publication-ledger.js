#!/usr/bin/env node
'use strict';

/**
 * Persistent publication accounting. No network calls or GitHub Actions needed.
 *
 * Read-only status (defaults to the actual calendar day in America/New_York):
 *   node scripts/publication-ledger.js status --date 2026-12-10 --json
 *   node scripts/publication-ledger.js --json
 *
 * Append verified deployment evidence from a JSON article record:
 *   node scripts/publication-ledger.js record --file /tmp/article-evidence.json
 * Optional --ledger <path> selects a different ledger for either command.
 * Record accepts successful deployments only. Identical records are a no-op;
 * conflicting records for an existing URL fail instead of counting an update
 * as a new publication. Status ignores any pending records in an existing file.
 * Public HTTP verification is separate from deployment success and is reported
 * separately; owner confirmation is never presented as an independent HTTP check.
 *
 * An entry uses type "article", path, url, title, actual_publication_date,
 * production_commit, deployment {status,run_id,url}, and public_verification
 * {status,http_status,canonical,verified_at,evidence}. Verified HTTP evidence
 * requires status 200, the exact canonical, a timestamp with timezone and a
 * description of the observation. Never infer a successful deployment from a PR.
 *
 * Daily deficit = max(0, yesterday's deficit + daily target - deployed articles).
 * Today's surplus can clear old deficits; it cannot prepay tomorrow's target.
 */

const fs = require('node:fs');
const path = require('node:path');

const TIMEZONE = 'America/New_York';
const ORIGIN = 'https://mymoneymarketplace.com';
const RUN_PREFIX = 'https://github.com/mymoneymarketplace/www/actions/runs/';
const DEFAULT_LEDGER = path.join(__dirname, '..', 'data', 'publication-ledger.json');
const DEPLOYMENT_STATUSES = new Set(['pending', 'queued', 'in_progress', 'success', 'failure', 'cancelled', 'skipped', 'unknown']);
const VERIFICATION_STATUSES = new Set(['not_checked', 'pending', 'verified', 'owner_confirmed', 'failed', 'unavailable']);
const PAGE_TYPES = new Set(['article', 'guide', 'calculator', 'hub', 'trust', 'maintenance', 'home']);
const NON_ARTICLE_PATHS = new Set([
  '/', '/about/', '/about-us/', '/editorial-standards/', '/disclosures/',
  '/privacy/', '/privacy-policy/', '/terms/', '/terms-of-use/',
  '/terms-and-conditions/', '/contact/', '/contact-us/', '/resources/',
  '/heloc/', '/business-loans/', '/sba-loans/', '/real-estate-financing/',
  '/credit-cards/', '/savings/', '/personal-loans/', '/calculators/',
]);

function invariant(condition, message) {
  if (!condition) throw new Error(message);
}

function assertDate(value, label = 'date') {
  invariant(typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value), `${label} must use YYYY-MM-DD`);
  const parsed = new Date(`${value}T12:00:00Z`);
  invariant(Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value, `${label} is not a valid calendar date`);
  return value;
}

function assertTimestamp(value, label) {
  invariant(typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value), `${label} must be an ISO timestamp with timezone`);
  assertDate(value.slice(0, 10), label);
  invariant(Number.isFinite(new Date(value).getTime()), `${label} is not a valid timestamp`);
}

function easternDate(now = new Date()) {
  const date = now instanceof Date ? now : new Date(now);
  invariant(Number.isFinite(date.getTime()), 'now must be a valid date or timestamp');
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: TIMEZONE, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(date);
  const part = type => parts.find(item => item.type === type).value;
  return `${part('year')}-${part('month')}-${part('day')}`;
}

function shiftDate(date, days) {
  assertDate(date);
  const value = new Date(`${date}T12:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

function validateEntry(entry, index) {
  const label = `articles[${index}]`;
  invariant(entry && typeof entry === 'object' && !Array.isArray(entry), `${label} must be an object`);
  invariant(typeof entry.path === 'string' && /^\/(?:[a-z0-9-]+\/)*$/.test(entry.path), `${label}.path must be a canonical lowercase site path with a trailing slash`);
  invariant(entry.url === ORIGIN + entry.path, `${label}.url must match its canonical site path`);
  invariant(typeof entry.title === 'string' && entry.title.trim().length > 0, `${label}.title is required`);
  invariant(PAGE_TYPES.has(entry.type), `${label}.type must identify the page type`);
  if (entry.actual_publication_date != null) assertDate(entry.actual_publication_date, `${label}.actual_publication_date`);
  if (entry.production_commit != null) invariant(/^[a-f0-9]{40}$/.test(entry.production_commit), `${label}.production_commit must be a full lowercase Git commit hash`);

  const deployment = entry.deployment;
  invariant(deployment && DEPLOYMENT_STATUSES.has(deployment.status), `${label}.deployment.status is invalid`);
  if (deployment.status === 'success') {
    assertDate(entry.actual_publication_date, `${label}.actual_publication_date`);
    invariant(typeof entry.production_commit === 'string' && /^[a-f0-9]{40}$/.test(entry.production_commit), `${label}: successful deployment requires a production commit`);
    invariant(typeof deployment.run_id === 'string' && /^\d+$/.test(deployment.run_id), `${label}: successful deployment requires a GitHub run_id string`);
    invariant(deployment.url === RUN_PREFIX + deployment.run_id, `${label}: deployment URL must identify the recorded repository run`);
  }

  const verification = entry.public_verification;
  invariant(verification && VERIFICATION_STATUSES.has(verification.status), `${label}.public_verification.status is invalid`);
  invariant(typeof verification.evidence === 'string' && verification.evidence.trim().length > 0, `${label}.public_verification.evidence is required`);
  if (verification.verified_at != null) assertTimestamp(verification.verified_at, `${label}.public_verification.verified_at`);
  if (verification.fetched_at != null) assertTimestamp(verification.fetched_at, `${label}.public_verification.fetched_at`);
  if (verification.status === 'verified') {
    invariant(deployment.status === 'success', `${label}: independent public verification requires a successful deployment record`);
    invariant(verification.http_status === 200, `${label}: verified public accessibility requires HTTP 200`);
    invariant(verification.canonical === entry.url, `${label}: verified canonical must match the article URL`);
    assertTimestamp(verification.verified_at, `${label}.public_verification.verified_at`);
    invariant(easternDate(verification.verified_at) >= entry.actual_publication_date, `${label}: verification cannot precede the actual publication date`);
  }
  return entry;
}

function validateLedger(ledger) {
  invariant(ledger && typeof ledger === 'object' && !Array.isArray(ledger), 'Ledger must be an object');
  invariant(ledger.schema_version === 1, 'Unsupported ledger schema_version');
  invariant(ledger.timezone === TIMEZONE, `Ledger timezone must be ${TIMEZONE}`);
  invariant(Number.isInteger(ledger.daily_target) && ledger.daily_target > 0, 'daily_target must be a positive integer');
  assertDate(ledger.start_date, 'start_date');
  invariant(Array.isArray(ledger.articles), 'articles must be an array');
  const paths = new Set();
  ledger.articles.forEach((entry, index) => {
    validateEntry(entry, index);
    invariant(!paths.has(entry.path), `Duplicate article URL: ${entry.url}`);
    paths.add(entry.path);
  });
  return ledger;
}

function isCountableArticle(entry) {
  return entry.type === 'article'
    && !NON_ARTICLE_PATHS.has(entry.path)
    && !entry.path.startsWith('/calculators/')
    && entry.deployment.status === 'success';
}

function computeStatus(ledger, { date, now } = {}) {
  validateLedger(ledger);
  const through = assertDate(date || easternDate(now), 'report date');
  invariant(through >= ledger.start_date, 'Report date precedes the ledger start_date');
  const counted = ledger.articles.filter(entry => isCountableArticle(entry)
    && entry.actual_publication_date >= ledger.start_date
    && entry.actual_publication_date <= through);
  const byDate = new Map();
  for (const entry of counted) {
    if (!byDate.has(entry.actual_publication_date)) byDate.set(entry.actual_publication_date, []);
    byDate.get(entry.actual_publication_date).push(entry);
  }

  const days = [];
  let deficit = 0;
  for (let day = ledger.start_date; day <= through; day = shiftDate(day, 1)) {
    const articles = byDate.get(day) || [];
    const carried = deficit;
    deficit = Math.max(0, carried + ledger.daily_target - articles.length);
    days.push({
      date: day,
      daily_target: ledger.daily_target,
      deployed_article_count: articles.length,
      carried_deficit: carried,
      remaining_daily_target: Math.max(0, ledger.daily_target - articles.length),
      outstanding_cumulative_deficit: deficit,
      surplus_not_carried_forward: Math.max(0, articles.length - carried - ledger.daily_target),
      independently_verified_count: articles.filter(item => item.public_verification.status === 'verified').length,
      owner_confirmed_count: articles.filter(item => item.public_verification.status === 'owner_confirmed').length,
      urls: articles.map(item => item.url),
    });
  }
  const today = days[days.length - 1];
  const weekStart = shiftDate(through, -6);
  const week = counted.filter(entry => entry.actual_publication_date >= weekStart);
  return {
    schema_version: 1,
    timezone: ledger.timezone,
    start_date: ledger.start_date,
    report_date: through,
    daily_target: ledger.daily_target,
    actual_deployed_article_count: today.deployed_article_count,
    remaining_daily_target: today.remaining_daily_target,
    outstanding_cumulative_deficit: deficit,
    total_deployed_articles: counted.length,
    independently_verified_articles: counted.filter(entry => entry.public_verification.status === 'verified').length,
    owner_confirmed_articles: counted.filter(entry => entry.public_verification.status === 'owner_confirmed').length,
    ignored_pending_or_non_article_records: ledger.articles.filter(entry => !isCountableArticle(entry)).length,
    last_seven_days: {
      from: weekStart,
      through,
      ledger_coverage_begins: ledger.start_date > weekStart ? ledger.start_date : weekStart,
      deployed_article_count: week.length,
      independently_verified_count: week.filter(entry => entry.public_verification.status === 'verified').length,
    },
    days,
  };
}

function stableJson(value) {
  if (Array.isArray(value)) return '[' + value.map(stableJson).join(',') + ']';
  if (value && typeof value === 'object') return '{' + Object.keys(value).sort().map(key => JSON.stringify(key) + ':' + stableJson(value[key])).join(',') + '}';
  return JSON.stringify(value);
}

function recordEntry(ledger, entry) {
  validateLedger(ledger);
  validateEntry(entry, ledger.articles.length);
  invariant(entry.deployment.status === 'success', 'record accepts completed successful deployments only');
  invariant(isCountableArticle(entry), 'Only new educational articles can be recorded toward the article target');
  const existing = ledger.articles.find(item => item.path === entry.path);
  if (existing) {
    invariant(stableJson(existing) === stableJson(entry), `Conflicting evidence for existing URL: ${entry.url}. An update is not a new publication; reconcile the existing record explicitly.`);
    return { ledger, added: false };
  }
  const updated = { ...ledger, articles: [...ledger.articles, JSON.parse(JSON.stringify(entry))] };
  validateLedger(updated);
  return { ledger: updated, added: true };
}

function parseArgs(args) {
  const result = { command: 'status', ledger: DEFAULT_LEDGER, json: false };
  const rest = [...args];
  if (rest[0] && !rest[0].startsWith('--')) result.command = rest.shift();
  invariant(['status', 'record'].includes(result.command), 'Command must be status or record');
  while (rest.length) {
    const flag = rest.shift();
    if (flag === '--json') result.json = true;
    else if (['--date', '--ledger', '--file'].includes(flag)) {
      invariant(rest.length && !rest[0].startsWith('--'), `${flag} requires a value`);
      result[flag.slice(2)] = rest.shift();
    } else throw new Error(`Unknown option: ${flag}`);
  }
  if (result.command === 'status') invariant(!result.file, '--file is only valid with record');
  if (result.command === 'record') {
    invariant(result.file, 'record requires --file with a JSON evidence record');
    invariant(!result.date, '--date is only valid with status; record uses actual_publication_date from evidence');
  }
  return result;
}

function main(args = process.argv.slice(2)) {
  const options = parseArgs(args);
  const ledgerPath = path.resolve(options.ledger);
  const ledger = JSON.parse(fs.readFileSync(ledgerPath, 'utf8'));
  if (options.command === 'record') {
    const candidate = JSON.parse(fs.readFileSync(path.resolve(options.file), 'utf8'));
    const result = recordEntry(ledger, candidate);
    if (result.added) {
      const temporary = `${ledgerPath}.${process.pid}.tmp`;
      try {
        fs.writeFileSync(temporary, JSON.stringify(result.ledger, null, 2) + '\n', { flag: 'wx' });
        fs.renameSync(temporary, ledgerPath);
      } finally {
        if (fs.existsSync(temporary)) fs.unlinkSync(temporary);
      }
    }
    const output = { added: result.added, url: candidate.url, actual_publication_date: candidate.actual_publication_date };
    console.log(options.json ? JSON.stringify(output, null, 2) : `${result.added ? 'Recorded' : 'Already recorded'}: ${candidate.url}`);
    return output;
  }
  const status = computeStatus(ledger, { date: options.date });
  if (options.json) console.log(JSON.stringify(status, null, 2));
  else {
    console.log(`Publication status for ${status.report_date} (${status.timezone})`);
    console.log(`Articles deployed today: ${status.actual_deployed_article_count}; daily target: ${status.daily_target}`);
    console.log(`Outstanding cumulative deficit: ${status.outstanding_cumulative_deficit}`);
    console.log(`Since ${status.start_date}: ${status.total_deployed_articles} deployed; ${status.independently_verified_articles} independently HTTP-verified; ${status.owner_confirmed_articles} owner-confirmed`);
    console.log(`Last seven calendar days: ${status.last_seven_days.deployed_article_count} deployed (ledger coverage begins ${status.last_seven_days.ledger_coverage_begins})`);
  }
  return status;
}

if (require.main === module) {
  try { main(); }
  catch (error) {
    console.error(`Publication ledger: ${error.message}`);
    process.exitCode = 1;
  }
}

module.exports = { TIMEZONE, ORIGIN, DEFAULT_LEDGER, easternDate, validateLedger, isCountableArticle, computeStatus, recordEntry, main };
