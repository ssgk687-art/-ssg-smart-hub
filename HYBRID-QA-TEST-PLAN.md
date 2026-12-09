# SSG SMART HUB — Hybrid QA & Release Test Plan

**Purpose:** Build repeatable evidence before every release and reduce avoidable defects on the owner's Android phone. This plan supplements the existing 10-tool tests; it does not replace real-device sign-off.

## Source of truth and release discipline
- Main is the only release source of truth. Every QA branch starts from a recorded main SHA.
- Preserve a clean baseline report before changing tests or application code.
- Test a candidate branch separately. Never mix test-harness defects with app defects.
- Merge only after required jobs pass on the exact candidate SHA; rerun the full gate on resulting main.
- A skipped required test, missing artifact, stale commit, or unknown status is not a pass.

## Test layers

### A. Static and startup checks
- JavaScript syntax, required assets, manifest and service-worker syntax.
- App boot, no uncaught page errors, no unexpected failed network requests.
- External CDN dependencies report clear errors when unavailable.

### B. Core tool regression — desktop + Android-sized Chromium
Run all ten tool suites in a deterministic sequence:
1. Image Tools: upload, preview, resize, compression, conversion, crop, invalid crop, manual editor, undo/redo, exports; inspect actual output dimensions/type and non-empty downloaded bytes.
2. PDF Tools: metadata, merge order/page count, extraction order/deduplication, invalid input, file/page/size limits, photo-to-PDF, open/print.
3. QR Tools: generate, constrain output size, PNG export, decode exact payload, scan uploaded QR.
4–10. Agriculture, News, Creator Studio, Planner, Business Writer, Resume Builder and Idea Generator: all visible controls, validation, language-aware output and meaningful results.
- Run cross-tool navigation, dashboard search, browser Back, menu, themes, PWA and regression checks.

### C. Cross-browser compatibility
- Chromium desktop and Android-sized viewport: full ten-tool suites.
- Firefox desktop: ten-tool navigation and critical workflow smoke tests.
- WebKit desktop and iPhone-sized viewport: ten-tool navigation, language/RTL, touch layout, critical Image/PDF/QR flows.
- Check horizontal overflow, visible/focusable controls, browser Back and file/download support. Unsupported APIs must be reported, not silently skipped.

### D. Language and accessibility
- English, Urdu and Hindi across dashboard and tool workspaces.
- Urdu must set lang=ur and dir=rtl; verify labels, placeholders, controls, generated text, validation and navigation.
- Keyboard focus, semantic labels, contrast in light/dark themes, zoom and narrow viewport layout.

### E. PWA and live-host checks
- Manifest, valid 192/512 icons, service worker registration/update, cache versioning.
- HTTPS, response headers, cache behavior, install prompt/installation, standalone launch and offline shell.
- Verify actual deployed host separately from local test server.

### F. Physical Android release gate
Automated emulation cannot certify the owner's real phone. Before public release, perform one consolidated physical check:
- Install/update from final HTTPS URL; launch from home screen.
- Test menu, browser Back, tool open/close, touch, scrolling, keyboard and screen rotation.
- Select real gallery images and local PDFs; process, save/share and reopen outputs.
- Verify QR with the phone camera and confirm live external links/CDNs.
- Confirm no layout overflow, stuck panels, broken downloads or untranslated screens.

## Failure classification (mandatory)
Every failure is labelled as one of:
1. Application defect — product behavior or output is wrong.
2. Test-harness defect — selector, timing, browser automation or invalid assertion is wrong.
3. Environment/dependency defect — runner, CDN, network, browser install or permissions failed.
4. Unsupported browser capability — feature is not supported; verify a clear user-facing fallback.

Keep screenshots, traces, console/page errors and failed request details. Do not remove assertions or mark tests skipped merely to make a run green. Fix related issues in one batch and rerun the affected suite plus the full release gate.

## Release decision
- PASS: all required jobs completed on the exact candidate SHA; zero unresolved failures; artifacts available; no required checks skipped.
- CONDITIONAL: automation passed but physical Android/live-host gate remains outstanding.
- BLOCKED: any unresolved application, test, or environment failure prevents reliable evidence.
- A high automated confidence target is useful, but 99% guaranteed behavior on every phone cannot be promised. Device models, Android versions, browsers, file providers and network conditions vary. The goal is to maximize coverage and keep one final, short real-phone check.

## Reporting requirements
Each run records branch, commit SHA, workflow URL, date, browser/project, passed/failed/skipped totals, failure classification, artifacts, and release decision. The QA portal at /qa/ links to live public workflow evidence; if GitHub API is unavailable, it must show status as unavailable rather than pass.
