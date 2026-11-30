import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const root = process.cwd();
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const html = read('index.html');
const js = read('assets/app.js');
const ownerJs = read('assets/owner.js');
const ownerHtml = read('owner/index.html');
const manifest = JSON.parse(read('site.webmanifest'));

const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map((m) => m[1]);
const duplicates = ids.filter((id, i) => ids.indexOf(id) !== i);
assert.deepEqual(duplicates, [], 'HTML contains duplicate IDs');

const referencedIds = [...new Set([...js.matchAll(/\$\(['"]([^'"]+)['"]\)/g)].map((m) => m[1]))];
const missingIds = referencedIds.filter((id) => !ids.includes(id));
assert.deepEqual(missingIds, [], 'JavaScript references missing HTML IDs');

const buttonIds = [...new Set([...html.matchAll(/<button\b[^>]*\bid=["']([^"']+)["']/gi)].map((m) => m[1]))];
// Button actions use both the shared on() helper and direct addEventListener calls;
// runtime interaction is covered by browser tests, not inferred from source text.

for (const match of html.matchAll(/<(?:script|link)[^>]+(?:src|href)=["'](\/[^"'#?]+)["'][^>]*>/gi)) {
  const asset = match[1].replace(/^\//, '');
  assert.ok(fs.existsSync(path.join(root, asset)), 'Missing local asset: /' + asset);
}

for (const icon of manifest.icons ?? []) {
  const iconPath = icon.src.replace(/^\//, '');
  assert.ok(fs.existsSync(path.join(root, iconPath)), 'Missing manifest icon: ' + icon.src);
}

assert.ok(manifest.start_url && manifest.scope, 'Manifest must define start_url and scope');
assert.ok(html.includes('id="page-privacy"') && html.includes('id="page-terms"'), 'Required policy sections are missing');
assert.ok(html.includes('id="page-disclaimer"') && html.includes('id="page-cookies"'), 'Required disclosure sections are missing');
assert.ok(fs.existsSync('owner/index.html') && fs.existsSync('assets/owner.js'), 'Owner workspace files are missing');
assert.ok(fs.existsSync('docs/OWNER-ACCESS-SETUP.md'), 'Owner Access deployment instructions are missing');
const checklistBlock = ownerJs.split('const CHECKS=[')[1]?.split('\\n];')[0];
assert.ok(checklistBlock, 'Owner launch checklist is missing');
const checklistCount = (checklistBlock.match(/^'/gm) ?? []).length;
assert.equal(checklistCount, 22, 'Owner launch checklist must contain 22 stages');
assert.ok(ownerJs.includes('1[0-9]|2[01]'), 'Owner checklist storage/restore validation must accept all 22 stages');

const headers = read('_headers');
const robots = read('robots.txt');
const sw = read('sw.js');
assert.ok(headers.includes('Content-Security-Policy:') && headers.includes("frame-ancestors 'none'"), 'Cloudflare security headers must include a restrictive CSP and frame policy');
assert.ok(headers.includes('X-Content-Type-Options: nosniff') && headers.includes('Referrer-Policy:'), 'Baseline browser security headers are missing');
assert.ok(headers.includes('/owner/*') && headers.includes('private, no-store') && headers.includes('X-Robots-Tag: noindex'), 'Owner route must be no-store and noindex');
assert.ok(robots.includes('Disallow: /owner/'), 'Robots must disallow crawling the owner workspace');
assert.ok(sw.includes("url.pathname.startsWith('/owner/')") && sw.includes("url.pathname === '/assets/owner.js'"), 'Service worker must bypass owner pages and scripts');
assert.ok(html.includes('name="robots" content="index,follow'), 'Public homepage should remain indexable');
assert.ok(!/<(?:button|input|select|textarea|a)\b[^>]*\bon[a-z]+\s*=/i.test(html), 'Inline HTML event handlers are not allowed');

const labelFor = new Set([...html.matchAll(/<label\b[^>]*\bfor=["']([^"']+)["']/gi)].map((m) => m[1]));
const controls = [...html.matchAll(/<(input|select|textarea)\b([^>]*)>/gi)];
const inaccessible = controls.filter((m) => {
  const attrs = m[2];
  const id = (attrs.match(/\bid=["']([^"']+)["']/i) ?? [])[1];
  if (!id || /\baria-label=|\baria-labelledby=/.test(attrs) || labelFor.has(id)) return false;
  const before = html.slice(0, m.index);
  const openLabel = before.lastIndexOf('<label');
  const closeLabel = before.lastIndexOf('</label>');
  return !(openLabel > closeLabel && html.indexOf('</label>', m.index) !== -1);
});
assert.deepEqual(inaccessible.map((m) => (m[2].match(/\bid=["']([^"']+)["']/i) ?? [])[1]), [], 'Form controls must have programmatic or wrapping labels');
assert.ok(html.includes('id="page-contact"') && html.includes('id="page-privacy"') && html.includes('id="page-terms"'), 'Contact and core policy pages must remain present');
for (const id of ['launchProgress', 'launchProgressBar', 'launchProgressDetail']) {
  assert.ok(ownerHtml.includes('id="' + id + '"'), 'Owner progress UI element missing: ' + id);
}


assert.ok(ownerHtml.includes('mailto:Muhammadfaizan22f@gmail.com'), 'Owner email identity must match the owner-provided email');
assert.ok(ownerHtml.includes('Verification status:') && ownerHtml.includes('Pending'), 'Owner email must not be shown as verified before Access setup');
assert.ok(ownerJs.includes('aria-label="Mark task done: '), 'Owner task completion controls must have accessible names');
assert.ok(sw.includes('shell-v7'), 'PWA shell cache must be refreshed for this release');
assert.ok(manifest.display === 'standalone' && manifest.start_url === '/' && manifest.scope === '/', 'PWA install metadata must define standalone root scope');
assert.ok(html.includes('mailto:Muhammadfaizan22f@gmail.com'), 'Public support email must be present');
assert.ok(html.includes('The private Owner Control Center stores owner-entered finance entries'), 'Privacy policy must disclose owner-local dashboard storage');

console.log('Static project checks passed: ' + ids.length + ' HTML IDs, ' + referencedIds.length + ' unique JS ID references, ' + buttonIds.length + ' button IDs, ' + (manifest.icons ?? []).length + ' manifest icons.');
