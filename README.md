# SSG SMART HUB — repaired static web app

## Files to publish together in the existing GitHub repository
- `index.html` — website layout, styles, navigation, tool panels and metadata.
- `assets/app.js` — browser-side functionality for the eight tool categories.
- `site.webmanifest` — install metadata and launcher icons.
- `icons/icon-192.png`, `icons/icon-512.png` — PWA / Apple touch icons.
- `sw.js` — same-origin app-shell caching for basic offline shell access.
- `_headers` — Cloudflare Pages security headers and CSP.
- `robots.txt` — allows search engines to crawl public pages.
- `owner/index.html` and `assets/owner.js` — staged Owner Control Center (must be protected by Cloudflare Access before deployment).
- `docs/OWNER-ACCESS-SETUP.md` — mandatory owner-access and launch-gate instructions.
- `docs/PRE-LAUNCH-RUNBOOK.md` — controlled pre-launch, Cloudflare Pages, domain SEO and AdSense readiness runbook.

## Included functionality
- Image: resize, compress, convert, crop, manual erase/restore background editor, undo/redo, replacement color/image, PNG/JPG export.
- PDF: inspect metadata, merge up to 10 files / 80 MB / 500 pages, extract selected pages, open/print.
- Text: word/character/sentence counts, case conversion, clean spaces, copy and TXT download.
- QR: generate and download PNG.
- Color: HEX/RGB/HSL conversion.
- Creator: local template-based captions and hashtags (not AI).
- Web utilities: unit conversion, date calculations, reverse/sort/deduplicate text.
- Learning Center, About, Contact, Privacy, Terms, Disclaimer and Cookie Policy pages.
- English, Urdu and Hindi interface translations. Translation is dictionary-based; browser-generated content and some technical output remain in the language of the tool.

## Privacy and costs
- No accounts, database, analytics, advertising, paid API, server-side file upload or backend are included.
- Image and PDF files are processed in the visitor's browser.
- PDF-Lib and QRCode.js are loaded from pinned public cdnjs URLs; those two tools require internet access.
- The service worker caches only the same-origin app shell. PDF and QR libraries are not cached for offline use.
- No third-party analytics or AdSense is active in this build.

## Final source correction (27 November 2026)
- Corrected the image-dimension rejection message in `assets/app.js`: the enforced pixel-area ceiling is 24 megapixels, and the error message now also says 24 MP (not 36 MP).
- Kept the 24 MP guard, 6,000 px per-side guard, and 25 MB input-file limit unchanged.

## Deploy
Publish the complete folder structure at the repository root using Cloudflare Pages. Do not upload only `index.html`; the referenced assets, manifest, icons, service worker and `_headers` are part of this build.

## Launch items requiring the site owner / final domain
- Add the final HTTPS canonical URL, `og:url`, and a domain-specific `sitemap.xml` after the domain is selected.
- Support and intended owner identity email is `Muhammadfaizan22f@gmail.com`; complete actual email identity verification through Cloudflare Access after deployment. The public mailto link alone is not verification.
- Review privacy, cookie and terms text against the actual final hosting, analytics and advertising setup and applicable local requirements.
- Add analytics / AdSense only after the owner chooses and configures the services and required disclosures/consent.
- Complete live tests on the deployed domain, including mobile devices and CDN-dependent PDF/QR tools.

The working branch is committed to the existing GitHub repository. It has not been merged into `main` or deployed to Cloudflare. Browser test results and remaining launch checks are documented in `AUDIT-REPORT.md`.


## Staged owner workspace (not yet deployed)
The `feature/owner-control-center` branch adds `/owner/` with a local finance register, task calendar, AdSense/launch checklist, and basic same-origin file checks. The service worker bypasses this route and its script; `_headers` sets no-store/noindex response headers. **Do not merge or deploy this branch until Cloudflare Zero Trust Access is configured for `/owner/*` with an allow rule for the owner's exact verified identity.** No AdSense, analytics, Search Console, bank or payment integration is active.
## Automated quality checks
- `.github/workflows/quality-checks.yml` runs on pushes to `main` and `feature/owner-control-center`, and on pull requests targeting `main`.
- The workflow checks syntax for the public app, Owner Control Center and service worker, then validates project structure, HTML/JavaScript ID references, accessible form labels, local asset references, manifest icons, security headers, robots rules and the 22-stage owner launch checklist.
- The Playwright Chromium suite covers all eight tool categories; image resize/compression/format conversion/crop and manual background editing with undo/redo and PNG/JPG export; QR PNG output; PDF metadata, merge, extraction, invalid input/range handling and opening a PDF in a new tab; language switching; date/unit/text utilities; all six information/policy pages; owner finance/task/checklist, CSV/JSON backup and restore, persistence after reload, health checks and responsive layout; PWA service-worker install and offline homepage fallback.
- Latest complete browser/owner/PWA suite: [GitHub Actions 46466040179](https://github.com/ssgk687-art/-ssg-smart-hub/actions/runs/46466040179) — passed on commit `6cf826abda6fa81ed993f7757650b2910dc7c1f4`. It includes Pixel 7 touch-device emulation, widths 320–1440 px, Urdu RTL/Hindi LTR, owner storage persistence, privacy/support email checks and no uncaught browser errors.
- CI browser tests are automated Chromium smoke/functional checks, not full cross-device acceptance testing, formal penetration testing or a legal compliance certification. The workflow does not deploy the site.

## Owner launch progress
- The Owner Control Center includes a 22-stage launch checklist and a locally calculated progress bar.
- The percentage reflects only checklist boxes manually marked by the owner in that browser; it is not a live deployment/security/AdSense status and is not synced across devices.
