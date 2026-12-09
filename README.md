# SSG SMART HUB

SSG SMART HUB is a static, browser-based tools and learning app. The public Main Dashboard contains these ten approved tools:

1. Image Tools
2. PDF Tools
3. QR Tools
4. Agriculture & Farmers
5. News & Information
6. Creator Studio
7. 7-Day Planner
8. Business Writer
9. Resume Builder
10. Idea Generator

The current ten-tool Desktop + Mobile Chromium regression passed: [GitHub Actions run #213](https://github.com/ssgk687-art/-ssg-smart-hub/actions/runs/48179330830). The tested commit is `332fc6039c9d54669977a8f6bf0ee2d0f999e915`. This is automated browser-emulation evidence, not physical-device certification.

## App architecture and privacy

- No public user accounts, login/signup, user database, user wallet, paid API or SSG application-server file uploads.
- Image and PDF files are processed in the visitor's browser.
- No active AdSense, advertising, analytics, payment processor or subscription system is included.
- Keep advertising off the homepage/dashboard and Owner Dashboard. Any future approved ads must be separate, noninterruptive placements inside individual tool pages only.
- The private Owner Control project remains separate from this public repository.

## Main app files

- `index.html` — app shell, styles, navigation and metadata.
- `assets/app.js` and `assets/ssg-expansion.js` — browser-side tool and dashboard functionality.
- `site.webmanifest` and `icons/` — PWA install metadata and icons.
- `sw.js` — same-origin app-shell service worker.
- `_headers` — hosting-specific security header configuration (Cloudflare Pages syntax).
- `robots.txt` — crawler instructions.
- `tests/` — Playwright browser tests.

## Verified automated coverage

Run #213 passed all ten tool suites in sequence, followed by the ten-tool open/close and dashboard-search sweep, dashboard tests, integration tests and dashboard-preview tests. The workflow ran Desktop Chromium and Mobile Chromium. See [A-TO-Z-AUDIT-REPORT.md](./A-TO-Z-AUDIT-REPORT.md) and [TOOL-VERIFICATION-TRACKER.md](./TOOL-VERIFICATION-TRACKER.md) for the evidence and remaining gates.

The PDF dashboard search was corrected so natural phrases including `merge pdf` are recognized. GitHub Pages deployment for the tested commit also completed successfully: [deployment run #171](https://github.com/ssgk687-art/-ssg-smart-hub/actions/runs/48179330026).

## Hosting and launch limitations

- `_headers` uses Cloudflare Pages syntax and is not applied by GitHub Pages. Verify response security headers on the final hosting provider; the HTML meta CSP is not a substitute for all HTTP response headers.
- PDF-Lib and QRCode.js depend on pinned public CDN resources and require internet access; these libraries are not fully available offline.
- Physical Android PWA installation, actual file picker/download behavior, Firefox, Safari and iOS still require separate real-device/browser checks.
- Add the final HTTPS canonical URL, `og:url` and sitemap only after the final domain is selected.
- Review the public support contact and Privacy, Terms, Disclaimer and Cookie Policy pages against the final hosting and service configuration before launch.
- No premium subscription or Ads Off entitlement is implemented. Do not describe it as an available feature.

## Deploy

Publish the complete repository root, preserving its folder structure, on the selected static hosting provider. Do not upload only `index.html`; the referenced assets, manifest, icons, service worker and configuration files are required.

## Backups

A pre-documentation backup branch was created before this README and audit-record refresh:
`backup-before-audit-docs-update-2026-12-09`.
