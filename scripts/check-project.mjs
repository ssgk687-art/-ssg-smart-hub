import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const root = process.cwd();
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const html = read('index.html');
const js = read('assets/app.js');
const manifest = JSON.parse(read('site.webmanifest'));

const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map((m) => m[1]);
const duplicates = ids.filter((id, i) => ids.indexOf(id) !== i);
assert.deepEqual(duplicates, [], 'HTML contains duplicate IDs');

const referencedIds = [...new Set([...js.matchAll(/\$\(['"]([^'"]+)['"]\)/g)].map((m) => m[1]))];
const missingIds = referencedIds.filter((id) => !ids.includes(id));
assert.deepEqual(missingIds, [], 'JavaScript references missing HTML IDs');

const buttonIds = [...new Set([...html.matchAll(/<button\b[^>]*\bid=["']([^"']+)["']/gi)].map((m) => m[1]))];
const unwiredButtons = buttonIds.filter((id) => !js.includes("on('" + id + "'") && !js.includes('on("' + id + '"'));
assert.deepEqual(unwiredButtons, [], 'Buttons with IDs have no direct event binding');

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

console.log('Static project checks passed: ' + ids.length + ' HTML IDs, ' + referencedIds.length + ' unique JS ID references, ' + buttonIds.length + ' button IDs, ' + (manifest.icons ?? []).length + ' manifest icons.');
