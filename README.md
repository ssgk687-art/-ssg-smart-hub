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
- `docs/AUTOMATED-QUALITY-COMPATIBILITY-POLICY.md` — internal quality and compatibility policy.

## Automated quality and compatibility

The complete Playwright suite is configured to run against eight browser/device profiles:

- Chromium desktop
- Chromium with Pixel 7 Android profile
- Chromium with iPad tablet profile
- Firefox desktop
- Firefox narrow mobile viewport
- WebKit desktop
- WebKit with iPhone 13 profile
- WebKit with iPad tablet profile

The shared suites include dashboard layout and navigation, all ten languages, tool entry points, responsive narrow widths, and PWA/offline behavior. GitHub Actions runs the suite on every push to `main`, every pull request targeting `main`, and weekly. Failed runs retain Playwright reports, traces, screenshots and video, and update one tracking issue.

The previous ten-tool Desktop + Mobile Chromium regression passed in [GitHub Actions run #213](https://github.com/ssgk687-art/-ssg-smart-hub/actions/runs/48179330830), at commit `332fc6039c9d54669977a8f6bf0ee2d0f999e915`. The expanded cross-browser run is being validated separately; do not treat the configuration change itself as a passing test result.

These browser/device profiles are automated emulations, not certification of every physical handset. Routine owner-by-owner phone testing should not be the normal QA process; reserve real-device checks for hardware-specific behavior that browser automation cannot represent.

The current workflow provides automated compatibility tests, failure evidence and tracking. It does not yet run an autonomous AI code-repair agent. AI-generated fixes must be reviewed and pass the complete regression suite before being treated as verified. No paid AI/API dependency has been added.

## Hosting and launch limitations

- `_headers` uses Cloudflare Pages syntax and is not applied by GitHub Pages. Verify response security headers on the final hosting provider; the HTML meta CSP is not a substitute for all HTTP response headers.
- PDF-Lib and QRCode.js depend on pinned public CDN resources and require internet access; these libraries are not fully available offline.
- Browser emulation cannot fully reproduce physical Android/iOS permission prompts, file picker/download behavior, vendor OS changes or hardware-specific limits.
- Add the final HTTPS canonical URL, `og:url` and sitemap only after the final domain is selected.
- Review the public support contact and Privacy, Terms, Disclaimer and Cookie Policy pages against the final hosting and service configuration before launch.
- No premium subscription or Ads Off entitlement is implemented. Do not describe it as an available feature.

## Deploy

Publish the complete repository root, preserving its folder structure, on the selected static hosting provider. Do not upload only `index.html`; the referenced assets, manifest, icons, service worker and configuration files are required.

## Backups

A pre-documentation backup branch was created before this README and audit-record refresh:
`backup-before-audit-docs-update-2026-12-09`.
