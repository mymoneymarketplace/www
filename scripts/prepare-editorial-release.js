#!/usr/bin/env node
'use strict';

// Deterministic build preparation only: no git writes, merge, deployment or live claims.
// Usage: node scripts/prepare-editorial-release.js --request data/releases/current.json --baseline-ref origin/main
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const V = require('./lib/release-validation');

function command(root, executable, args, options = {}) {
    // A fresh calculator test subprocess must not inherit node:test's worker marker.
    const childEnv = { ...process.env }; delete childEnv.NODE_TEST_CONTEXT;
    const result = spawnSync(executable, args, { cwd: root, encoding: 'utf8', timeout: 90000, maxBuffer: 64 * 1024 * 1024, env: childEnv, ...options });
    if (options.encoding !== null) {
        if (result.stdout) process.stdout.write(result.stdout);
        if (result.stderr) process.stderr.write(result.stderr);
    }
    if (result.error) throw new Error(`${path.basename(executable)} ${args[0] || ''}: ${result.error.message}`);
    if (result.status !== 0) {
        const detail = result.stderr ? result.stderr.toString().trim().slice(-1800) : '';
        throw new Error(`${path.basename(executable)} ${args[0] || ''} exited with status ${result.status}${detail ? ': ' + detail : ''}`);
    }
    return result.stdout;
}
function auditSnapshot(root) {
    const reportPath = path.join(root, 'data/content-audit-report.md');
    const previous = fs.existsSync(reportPath) ? fs.readFileSync(reportPath) : null;
    try {
        command(root, process.execPath, ['scripts/content-audit.js']);
        return V.auditFindings(fs.readFileSync(reportPath, 'utf8'));
    } finally {
        // The report embeds a clock time. Keep it out of deterministic release changes.
        if (previous) fs.writeFileSync(reportPath, previous);
        else if (fs.existsSync(reportPath)) fs.unlinkSync(reportPath);
    }
}
function productionAudit(root, ref) {
    V.invariant(typeof ref === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9/._~^-]*$/.test(ref), 'Invalid baseline git reference');
    const listing = command(root, 'git', ['ls-tree', '-r', '--name-only', ref], { encoding: null }).toString('utf8').split('\n');
    const files = listing.filter(f => f.endsWith('.html') || ['scripts/content-audit.js', 'scripts/audit-module.js', 'data/industry-data.json'].includes(f));
    V.invariant(files.includes('scripts/content-audit.js') && files.includes('scripts/audit-module.js'), 'Production baseline is missing existing content-audit scripts');
    const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'mmm-release-baseline-'));
    try {
        const archive = command(root, 'git', ['archive', '--format=tar', ref, '--', ...files], { encoding: null });
        command(temp, 'tar', ['-xf', '-', '-C', temp], { input: archive, encoding: null });
        return auditSnapshot(temp);
    } finally { fs.rmSync(temp, { recursive: true, force: true }); }
}
function writeStatus(root, status) {
    const file = path.join(root, 'data/release-build-status.json');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const data = JSON.stringify(status, null, 2) + '\n';
    if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== data) fs.writeFileSync(file, data);
}
function runRelease({ root = path.resolve(__dirname, '..'), requestFile, baselineRef, today = V.easternDate() } = {}) {
    const status = { schema_version: 1, request_id: null, request_file: requestFile || null, publication_date: null, result: 'failed', article_count: 0, calculator_count: 0, trust_page_count: 0, sitemap_count: 0, checks: [], errors: [] };
    let phase = 'request-validation';
    try {
        V.invariant(typeof requestFile === 'string' && /^data\/releases\/[a-zA-Z0-9._-]+\.json$/.test(requestFile), '--request must identify data/releases/<id>.json');
        const request = JSON.parse(fs.readFileSync(V.inside(root, requestFile), 'utf8'));
        status.request_id = request.id || null; status.publication_date = request.publication_date || null;
        const selected = V.validateRequest(root, request, today);
        status.checks.push('request-and-source-validation');
        phase = 'baseline-audit';
        const before = baselineRef ? productionAudit(root, baselineRef) : auditSnapshot(root);
        status.audit = { baseline_ref: baselineRef || null, baseline_findings: before.length, after_findings: null, new_blocking_findings: [] };
        for (const script of ['build-editorial.js', 'apply-design-system.js', 'build-404.js', 'build-sitemap.js']) {
            phase = script; command(root, process.execPath, ['scripts/' + script]); status.checks.push(script);
        }
        phase = 'calculator-tests';
        // Do not call npm test here: its release tests exercise this orchestration too.
        command(root, process.execPath, ['--test', 'tests/calculators.test.js']); status.checks.push('calculator-tests');
        phase = 'content-audit';
        const after = auditSnapshot(root);
        const blocking = V.newBlockingFindings(before, after, baselineRef ? [] : selected.filter(s => s.article).map(s => s.page.path));
        status.audit.after_findings = after.length; status.audit.new_blocking_findings = blocking;
        V.invariant(blocking.length === 0, `New blocking content findings: ${blocking.map(f => `${f.severity} ${f.page} (${f.check}): ${f.finding}`).join('; ')}`);
        status.checks.push('content-audit-no-new-critical-or-high');
        phase = 'rendered-release-validation';
        const rendered = V.validateRendered(root, selected);
        status.sitemap_count = rendered.sitemap_count; status.discovery = rendered.discovery;
        status.checks.push('rendered-metadata-discovery-and-sitemap');
        status.article_count = selected.filter(s => s.article).length;
        status.calculator_count = selected.filter(s => s.calculator).length;
        status.trust_page_count = selected.filter(s => !s.article && !s.calculator).length;
        status.result = 'passed';
    } catch (error) {
        status.errors.push({ phase, message: error.message });
        try { status.sitemap_count = V.sitemapUrls(root).length; } catch { /* Preserve the failure that stopped the build. */ }
    }
    writeStatus(root, status);
    return status;
}

if (require.main === module) {
    const args = process.argv.slice(2), options = {};
    try {
        for (let i = 0; i < args.length; i++) {
            if (args[i] === '--help') { console.log('Usage: node scripts/prepare-editorial-release.js --request data/releases/current.json [--baseline-ref origin/main]'); process.exit(0); }
            V.invariant(['--request', '--baseline-ref'].includes(args[i]) && args[i + 1] && !args[i + 1].startsWith('--'), `Unknown or incomplete option: ${args[i]}`);
            options[args[i] === '--request' ? 'requestFile' : 'baselineRef'] = args[++i];
        }
        const status = runRelease(options);
        console.log(JSON.stringify(status)); process.exitCode = status.result === 'passed' ? 0 : 1;
    } catch (error) { console.error(error.message); process.exitCode = 1; }
}
module.exports = { runRelease };
