# SSG SMART HUB — Revised Build Roadmap

## Governing decision
Build and certify the complete app foundation and shared systems before implementing any of the ten public tools. Tool implementation is the final major build phase. Keep main as the source of truth, mobile-first, and preserve a backup before risky structural changes.

## Phase 1 — Shared foundation
- Ten-language localization framework and native language selector.
- Correct language direction, script rendering, accessible labels, persistence, and fallback behavior.
- Shared design tokens, responsive mobile shell, navigation, reusable page layout and error/empty/loading states.
- Privacy-first browser processing; no public accounts, database, user wallet, paid APIs or SSG server file uploads.

## Phase 2 — Complete app-wide features (before tools)
- Dashboard, global navigation, search/filter shell, About, help/support and policy pages.
- PWA installability, offline shell, reliable cache versioning and update notification/refresh flow.
- Automatic cleanup: bounded app cache, stale-cache removal, safe temporary browser object URL cleanup, and storage safeguards.
- Global accessibility, performance, security headers/CSP, metadata/SEO, and mobile responsiveness.
- Centralized error handling, diagnostics, and privacy-safe operational status only where explicitly approved.
- Feature settings and language settings shared across every page.
- Public social links and other approved non-tool app sections.
- Advertising stays off the dashboard; no ads or paid integrations without explicit approval.

## Phase 3 — System integration and stability
- Integrate every core feature with the shared shell, localization and common design system.
- Run mobile browser regression after each feature batch; fix failures before adding more.
- Verify offline/online transitions, cache upgrades, safe cleanup, navigation, RTL/LTR and all ten languages.
- Complete A-to-Z security, accessibility, performance, privacy and PWA checks.
- Freeze the foundation only after the full core-feature suite passes.

## Phase 4 — Ten tools (last)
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

Implement one at a time in this order. Every tool must use the shared shell, localization, error handling and design system. Test each tool in isolation and in the full app before marking it complete.

## Phase 5 — Final release certification
- Full mobile-first regression of all core features and all ten tools.
- PWA install/update/offline checks, privacy/security/accessibility/performance audit.
- Only after automated tests pass: user's final real Android phone installation and acceptance check.

## Release gates
- Code is not complete until automated mobile tests pass and the change is committed to main.
- Do not build tools during Phases 1–3.
- Do not activate paid APIs, AI services, ads, analytics, subscriptions or payment systems without explicit approval.
- Do not delete working files without a verified backup and a passing replacement.
