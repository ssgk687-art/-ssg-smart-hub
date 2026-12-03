# SSG SMART HUB — QA Test Ledger

Last recorded run: 2026-12-03
Repository: ssgk687-art/-ssg-smart-hub
QA branch: qa/github-pages-pwa-paths-2026-12-03
Workflow run: 47135365368
Workflow job: 144355877272
Test commit: 984af7b3ceaca7d77a29f133f058d67bd4a095f5

## Latest result

- Automated Playwright + Chromium checks: **33 PASS / 0 FAIL**
- Browser page errors and console errors captured by the suite: **0**
- Evidence artifact: ssg-smart-hub-browser-qa (artifact ID 15739728541)
- Test script: tests/browser-qa.cjs

## Coverage confirmed in this run

- Homepage HTTP response and title; all eight category cards; app JavaScript initialization.
- Text tool opens and statistics update; uppercase, lowercase, clean, reverse, sort-lines, and remove-duplicates.
- Image tool: synthetic PNG upload/preview; resize to 2x2; JPEG compression; WebP conversion; crop to 1x1; manual background editor source image loads.
- QR generation creates a canvas or image.
- Color picker updates HEX and RGB.
- Creator caption and hashtag generation.
- Unit conversion (1 km to 1000 m) and date difference (10 days).
- Learning Center opens and guide list is present.
- PDF missing-file validation for info/merge/extract; generated valid PDF metadata read; merge of two PDFs produces a download; extraction produces a download.
- Urdu and Hindi language options can be selected.
- Mobile navigation opens; desktop category grid renders.
- Manifest resolves; relative scope/start_url are ./; 192px and 512px icons return HTTP 200; app script resolves.

## Known limitations / not yet certified

- The image fixture is a tiny synthetic PNG. It confirms core canvas processing paths, not broad compatibility with large, animated, transparent, or unusual real-world images.
- Manual background editor test confirms source image loads; it does not yet verify every brush/erase/restore/export interaction.
- PDF checks use a generated one-page PDF and verify metadata, merge/extract operations and download events; complex, encrypted, scanned, large, or malformed PDFs are not covered.
- PWA install prompt/Android home-screen installation and true offline reload/cache behavior have **not** yet been certified on a real Android device.
- Live GitHub Pages deployment must be checked separately from the local preview used by this workflow.
- Accessibility, full keyboard navigation, exhaustive button coverage, security headers/CSP in the deployed environment, and network audit proving selected files never leave the browser remain open checks.\n- Branding review: current header still uses a simple text-based SSG mark; a polished final logo/app icon review is still required before release.

## Re-test policy

1. Keep this ledger on the QA branch and append each dated run, commit, workflow ID, pass/fail count, coverage changes, and unresolved defects.
2. After a code change, run the tests for the changed feature first.
3. Run the full regression suite before any release candidate.
4. Do not repeat unchanged passed checks without a reason; retain prior evidence and record which checks were reused.
5. Never mark the app 100% or release-ready while any required item above remains open.
6. Do not merge the QA branch into main or publish a final release without the user's explicit approval.

## History

### 2026-12-03 — run 47135365368
- Commit: 984af7b3ceaca7d77a29f133f058d67bd4a095f5
- Result: 33 PASS / 0 FAIL
- Resolved earlier test-harness issues: actual newline fixtures for multiline text tests and desktop viewport for language selector.
- No uncaught browser errors.
