#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const root = path.join(process.cwd(), 'test-diagnostics');
const rawDir = path.join(root, 'raw');
fs.mkdirSync(rawDir, { recursive: true });

function flattenSuites(suites, out = []) {
  for (const suite of suites || []) {
    for (const spec of suite.specs || []) {
      for (const test of spec.tests || []) {
        const results = test.results || [];
        const failed = results.filter(r => r.status === 'failed' || r.status === 'timedOut' || (r.errors || []).length);
        for (const result of failed) {
          const errors = [...(result.errors || []), ...(result.error ? [result.error] : [])];
          const message = errors.map(e => e.message || e.value || '').filter(Boolean).join('\n') || result.status || 'Unknown failure';
          out.push({
            title: spec.title || test.title || 'Untitled test',
            file: spec.file || suite.file || 'unknown',
            line: spec.line || null,
            project: test.projectName || result.projectName || 'mobile-chromium',
            status: result.status || test.status || 'failed',
            durationMs: result.duration || 0,
            message: message.slice(0, 5000)
          });
        }
      }
    }
  }
  return out;
}

function classify(item) {
  const s = (item.message + ' ' + item.status).toLowerCase();
  if (/timeout|timed out|exceeded.*ms/.test(s)) return 'TIMEOUT / HANG';
  if (/strict mode violation|locator\(|waiting for.*locator|not visible|not enabled|intercepts pointer events/.test(s)) return 'SELECTOR / UI INTERACTION';
  if (/expect\(|tohave|tobe|assertion|expected:|received:/.test(s)) return 'ASSERTION / WRONG OUTPUT';
  if (/net::|failed to fetch|network|http.*(4|5)\d\d/.test(s)) return 'NETWORK / RESOURCE';
  if (/pageerror|uncaught|typeerror|referenceerror|syntaxerror/.test(s)) return 'JAVASCRIPT RUNTIME';
  return 'OTHER — NEEDS TRACE REVIEW';
}

const files = fs.readdirSync(rawDir).filter(f => f.endsWith('.json')).sort();
const failures = [];
let suiteCount = 0;
for (const file of files) {
  const full = path.join(rawDir, file);
  try {
    const report = JSON.parse(fs.readFileSync(full, 'utf8'));
    suiteCount++;
    flattenSuites(report.suites, failures);
  } catch (error) {
    failures.push({
      title: 'Invalid or incomplete Playwright JSON report',
      file,
      line: null,
      project: 'runner',
      status: 'report-error',
      durationMs: 0,
      message: String(error.message || error)
    });
  }
}

const groups = new Map();
for (const item of failures) {
  const category = classify(item);
  const normalized = item.message.toLowerCase().replace(/\b\d+(?:\.\d+)?\b/g, '#').replace(/\s+/g, ' ').trim().slice(0, 700);
  const fingerprint = crypto.createHash('sha256').update([item.file, item.title, category, normalized].join('|')).digest('hex').slice(0, 12);
  const existing = groups.get(fingerprint);
  if (existing) existing.occurrences++;
  else groups.set(fingerprint, { fingerprint, category, title: item.title, file: item.file, line: item.line, project: item.project, status: item.status, occurrences: 1, message: item.message });
}

const ordered = [...groups.values()].sort((a,b) => b.occurrences-a.occurrences || a.category.localeCompare(b.category));
const counts = {};
for (const item of ordered) counts[item.category] = (counts[item.category] || 0) + item.occurrences;

const lines = [
  '### Failure diagnosis',
  '',
  `- Playwright result files: ${suiteCount}`,
  `- Failed test cases: ${failures.length}`,
  `- Unique failure fingerprints: ${groups.size}`,
  '- Duplicate fingerprints are grouped so the same root symptom is not debugged repeatedly.',
  '',
  '| Type | Repeats | Test | Fingerprint |',
  '|---|---:|---|---|'
];
for (const item of ordered) lines.push(`| ${item.category} | ${item.occurrences} | ${item.title.replace(/\|/g,'\\|')} | \`${item.fingerprint}\` |`);
if (!ordered.length) lines.push('| None | 0 | No failed test cases found in structured reports | — |');
lines.push('', '#### Evidence and next action', '');
for (const item of ordered) {
  lines.push(`**${item.fingerprint} — ${item.category}**`);
  lines.push(`- Test: ${item.file}${item.line ? ':' + item.line : ''} — ${item.title}`);
  lines.push(`- Status: ${item.status}; repeated ${item.occurrences} time(s) in this audit`);
  lines.push(`- Evidence: ${item.message.split('\n')[0].slice(0,500)}`);
  if (item.category === 'TIMEOUT / HANG') lines.push('- Next check: inspect trace/screenshot to determine whether navigation, a click, or output generation is waiting indefinitely.');
  else if (item.category === 'SELECTOR / UI INTERACTION') lines.push('- Next check: verify the real mobile element, visibility, overlay and accessible selector.');
  else if (item.category === 'ASSERTION / WRONG OUTPUT') lines.push('- Next check: compare actual output with the expected language/content and fix the product behavior, not the assertion alone.');
  else if (item.category === 'NETWORK / RESOURCE') lines.push('- Next check: identify the failed request and decide whether it is required or should have an offline/local fallback.');
  else if (item.category === 'JAVASCRIPT RUNTIME') lines.push('- Next check: inspect the browser console/trace and repair the first runtime exception.');
  else lines.push('- Next check: inspect the attached Playwright trace and screenshot before changing code.');
  lines.push('');
}
lines.push('This report diagnoses and groups evidence; it does not automatically modify application code or mark a failed feature as fixed.');

const markdown = lines.join('\n');
fs.writeFileSync(path.join(root, 'summary.md'), markdown + '\n');
fs.writeFileSync(path.join(root, 'failures.json'), JSON.stringify({ suiteCount, failedTests: failures.length, uniqueFingerprints: groups.size, counts, failures: ordered }, null, 2) + '\n');
console.log(markdown);
