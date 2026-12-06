import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const checks = [];
const check = (name, ok, detail = '') => checks.push({ name, ok: Boolean(ok), detail });

const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(root, p));

for (const file of ['index.html', 'assets/app.js', 'site.webmanifest', 'sw.js', '_headers', 'robots.txt', 'icons/icon-192.png', 'icons/icon-512.png']) {
  check(`Required file: ${file}`, exists(file));
}

let html = '', js = '', manifest = {}, headers = '';
try { html = read('index.html'); check('HTML file readable', true); } catch (e) { check('HTML file readable', false, e.message); }
try { js = read('assets/app.js'); check('App JavaScript readable', true); } catch (e) { check('App JavaScript readable', false, e.message); }
try { manifest = JSON.parse(read('site.webmanifest')); check('Web manifest is valid JSON', true); } catch (e) { check('Web manifest is valid JSON', false, e.message); }
try { headers = read('_headers'); check('Security headers file readable', true); } catch (e) { check('Security headers file readable', false, e.message); }

if (html) {
  const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map(m => m[1]);
  const duplicates = ids.filter((id, i) => ids.indexOf(id) !== i);
  check('HTML IDs are unique', duplicates.length === 0, duplicates.join(', '));

  for (const asset of ['/assets/app.js', '/site.webmanifest']) {
    check(`HTML references ${asset}`, html.includes(asset));
  }
  check('Service worker registration is present in app JavaScript', js.includes("serviceWorker.register('/sw.js')"));

  const categories = ['image', 'pdf', 'text', 'qr', 'color', 'creator', 'web', 'learning'];
  for (const category of categories) {
    check(`Category exists: ${category}`, html.includes(`data-tool="${category}"`) || html.includes(`id="tool-${category}"`));
  }

  check('No account signup or login form is advertised', !/\b(sign\s*up|create\s+account|log\s*in)\b/i.test(html));
  check('Support email is published on Contact page', html.includes('mailto:Muhammadfaizan22@gmail.com'));
  for (const page of ['contact', 'privacy', 'terms', 'disclaimer', 'cookies']) check(`Legal/support page exists: ${page}`, html.includes(`id="page-${page}"`));
  check('No placeholder canonical URL published', !/<link[^>]+rel=["']canonical["'][^>]+href=["']https?:\/\//i.test(html) || /OWNER SETUP REQUIRED/i.test(html));
}

if (js) {
  const syntax = spawnSync(process.execPath, ['--check', path.join(root, 'assets/app.js')], { encoding: 'utf8' });
  check('App JavaScript syntax', syntax.status === 0, (syntax.stderr || syntax.stdout || '').trim());

  const referencedIds = new Set([...js.matchAll(/\$\(['"]([^'"]+)['"]\)/g)].map(m => m[1]));
  const htmlIds = new Set([...html.matchAll(/\bid=["']([^"']+)["']/g)].map(m => m[1]));
  const missing = [...referencedIds].filter(id => !htmlIds.has(id));
  check('JavaScript element references exist in HTML', missing.length === 0, missing.slice(0, 30).join(', '));

  check('Image file-size limit remains enforced', /25\s*\*\s*1024\s*\*\s*1024/.test(js));
  check('Image pixel-area limit remains enforced', /24000000/.test(js));
  check('Manual background editor remains present', /Manual brush background editor/.test(js));
  check('PDF input header validation remains present', /%PDF-/.test(js));
  check('QR input length validation remains present', /2000/.test(js));
  check('No server upload endpoint is referenced', !/fetch\s*\([^)]*(upload|api\/files)/i.test(js));
}

if (exists('sw.js')) {
  const syntax = spawnSync(process.execPath, ['--check', path.join(root, 'sw.js')], { encoding: 'utf8' });
  check('Service worker syntax', syntax.status === 0, (syntax.stderr || syntax.stdout || '').trim());
  const sw = read('sw.js');
  check('Service worker bypasses private owner dashboard', sw.includes("url.pathname.startsWith('/owner/')") && sw.includes("url.pathname === '/assets/owner.js'"));
  const sw = read('sw.js');
  for (const asset of ['/index.html', '/site.webmanifest', '/assets/app.js', '/icons/icon-192.png', '/icons/icon-512.png']) {
    check(`Offline shell includes ${asset}`, sw.includes(asset));
  }
}

if (manifest && Object.keys(manifest).length) {
  check('PWA display mode is standalone', manifest.display === 'standalone');
  check('PWA scope and start URL are root', manifest.scope === '/' && manifest.start_url === '/');
  check('PWA defines 192 and 512 icons', Array.isArray(manifest.icons) && manifest.icons.some(x => x.sizes === '192x192') && manifest.icons.some(x => x.sizes === '512x512'));
}

if (headers) {
  for (const header of ['X-Content-Type-Options: nosniff', 'X-Frame-Options: DENY', 'Content-Security-Policy:', 'Referrer-Policy:']) {
    check(`Security header: ${header}`, headers.includes(header));
  }
}

const passed = checks.filter(x => x.ok).length;
const failed = checks.length - passed;
console.log(`SSG SMART HUB QA: ${passed} PASS / ${failed} FAIL / ${checks.length} TOTAL`);
for (const item of checks) console.log(`${item.ok ? 'PASS' : 'FAIL'}  ${item.name}${item.detail ? ' — ' + item.detail : ''}`);
if (failed) process.exitCode = 1;
