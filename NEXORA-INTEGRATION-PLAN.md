# NEXORA integration roadmap

## Project decision
- Continue in the existing repository: ssgk687-art/-ssg-smart-hub.
- Preserve the current SSG SMART HUB implementation and its browser-side, no-account foundation.
- NEXORA capabilities are to be integrated into this existing web app; do not create a separate repository or second website.
- Product/brand naming remains undecided. Do not rename the live product or change its domain until the owner approves.
- Keep all work on the integration branch until reviewed and tested. The main branch remains unchanged.

## Safety and product constraints
- Create and preserve a pre-integration backup.
- No mandatory user accounts, database, user wallet, server-side user-file uploads, or paid APIs without explicit owner approval.
- Prefer local browser processing and static hosting.
- Keep English, Urdu, and Hindi support.
- Keep the experience responsive and PWA-compatible.
- Do not represent template-based content as AI-generated.
- Do not add fake live listings, fake prices, fake availability, or fabricated affiliate offers.
- Clearly disclose affiliate and sponsored content.
- Add only features with a clear user need; defer low-interest/high-maintenance modules.

## Existing SSG capabilities to preserve
- Image tools: resize, compress, convert, crop, manual background editor.
- PDF tools: information, merge, extract, open/print.
- Text tools: counts, case conversion, cleanup, copy/download.
- QR code generation and download.
- Color conversion.
- Creator captions and hashtags (template-based, not AI).
- Web utilities: unit conversion, date calculations, text transforms.
- Learning Center and policy/contact pages.
- Existing language support, security headers, manifest, icons, and service worker.

## NEXORA integration candidates (validate against the owner's original NEXORA brief before full implementation)
1. Social Creator Studio: platform-specific post ideas, captions, hashtags, bios, content calendars, thumbnail/design guidance, reusable templates. Local/template features first; no claim of AI generation.
2. Creator resources: post formats, sizing guides, creative checklists, and downloadable templates.
3. Smart utilities expansion: practical tools selected by user demand and testability.
4. Learning and discovery: concise, maintained guides about digital skills and technology.
5. Shopping/affiliate discovery: only approved partner feeds or verified links; clearly labeled affiliate links and no invented prices.
6. Business directory/promotion: defer until moderation, listing freshness, consent, and abuse controls are designed.
7. Jobs/courses: link to authoritative sources; no scraped or stale job promises.
8. Food/grocery and travel deals: defer until reliable partner data and update process exist.
9. Agriculture information: defer until region-specific, trusted sources and maintenance are available.

## Proposed delivery sequence
### Phase 0 — Repository baseline and protection
- Confirm repository permissions, default branch, current tree and existing test evidence.
- Create a timestamped backup branch from the exact current main commit.
- Create a separate integration work branch.
- Record file hashes/SHAs and baseline test evidence.

### Phase 1 — Product scope and architecture
- Compare the original NEXORA brief with this roadmap.
- Prioritize by user demand, cost, feasibility, privacy, and maintenance burden.
- Keep features modular and avoid destabilizing existing tools.
- Decide naming only after owner review.

### Phase 2 — Core integration
- Improve Social Creator Studio with clearly labeled deterministic/template tools.
- Add high-value creator resources and practical smart utilities.
- Add discovery/learning content only when sources and update ownership are clear.
- Preserve current SSG tool behavior and translations.

### Phase 3 — Quality and launch readiness
- Add automated tests for every new module and regression tests for all existing tools.
- Validate accessibility, mobile layout, language switching, CSP, PWA, offline shell, CDN dependencies, and privacy claims.
- Deploy to a preview before merging to main.
- Owner reviews preview and approves final branding/domain/monetization setup.

## Current verified baseline (repository records)
- Existing repository is public and connected GitHub permissions report push access.
- Existing project includes index.html, assets/app.js, PWA manifest, service worker, icons, _headers, documentation, and a previous browser test report.
- The committed browser test record documents 48 PASS / 0 FAIL from a prior Chromium run; it is historical evidence, not a new run for this integration.
- Previous audit documents pending live deployment, real-device checks, CDN-dependent PDF/QR tests, final domain/canonical metadata, and final policy review.

## Important
This roadmap is a working plan, not a claim that all modules are implemented. No live deployment or merge to main has been performed by this commit.
