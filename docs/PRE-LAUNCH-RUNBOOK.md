# SSG SMART HUB — Pre-launch and domain activation runbook

This is the controlled release procedure for the existing static project. Keep all work on `feature/owner-control-center` until the owner explicitly approves the release. Do not purchase a domain, merge to `main`, deploy publicly, or submit an AdSense application as part of this checklist.

## A. Work that can be completed before a domain is purchased

- Keep the public site static: no accounts, database, server-side file uploads, paid APIs, advertising scripts, or analytics until separately approved.
- Run the GitHub Actions quality workflow after every source change. Require syntax, structure, accessibility-label and Chromium browser smoke checks to pass.
- Review the eight tool categories, public navigation, language switching (English, Urdu and Hindi), policy pages, mobile layout, and file-processing limits.
- Use the owner-provided support/owner identity email `Muhammadfaizan22f@gmail.com` consistently in Contact, Footer, Privacy Policy and the staged Owner Control Center.
- Treat email verification as pending until the owner completes Cloudflare Access email sign-in after deployment; publishing a mailto link does not verify ownership.
- Do not add canonical URLs, `og:url`, or a sitemap with a guessed or placeholder hostname.
- Keep the Owner Control Center out of public deployment until Cloudflare Access is configured and verified.

## B. Cloudflare Pages configuration — when the owner authorizes deployment

Use the existing GitHub repository `ssgk687-art/-ssg-smart-hub`; do not create a replacement repository.

1. Connect the existing repository in Cloudflare Pages.
2. Select the production branch only after the owner authorizes the release and the reviewed changes have been approved for `main`.
3. This is a plain static HTML/CSS/JavaScript project. Do not configure a framework build command or install a server runtime. Publish the repository-root site files as the static output.
4. Verify the deployment contains `index.html`, `assets/`, `icons/`, `site.webmanifest`, `sw.js`, `_headers`, and `robots.txt`.
5. Before opening public access to any owner route, configure Cloudflare Zero Trust Access as described in `OWNER-ACCESS-SETUP.md`.
6. Verify HTTPS, response headers, CSP, caching, service-worker registration and offline shell behavior on the deployed preview.
7. Test PDF-Lib and QRCode.js on the deployed hostname; both are pinned CDN dependencies and require network access.
8. Test the deployed site on Android Chrome, iOS Safari, desktop Chrome, Firefox and Safari where available. Record failures and rerun the suite after fixes.

## C. Final domain-dependent SEO work

Only after the owner purchases and confirms the final domain:

- Set the canonical URL and Open Graph URL to the exact HTTPS homepage.
- Create a sitemap with absolute URLs using the final hostname.
- Add the sitemap location to `robots.txt`.
- Verify redirects and the preferred HTTPS hostname; avoid duplicate indexable host variants.
- Check page titles, descriptions, social metadata, mobile rendering and indexability.
- Add the verified property to Google Search Console and submit the sitemap.

## D. Privacy, consent and AdSense readiness

Before applying to AdSense:

- Re-review Privacy Policy, Cookie Policy, Terms, Disclaimer and Contact details against the actual deployed hosting and enabled third-party services.
- If analytics, advertising, consent tools, forms or embedded services are enabled, update disclosures and consent handling before they are activated.
- Ensure the public site has useful, original, accessible content and working navigation. A policy page or passing code test alone does not guarantee AdSense approval.
- Apply only from the owner's account after the owner reviews and approves the final public site. Google alone decides approval.

## E. Mandatory release gate

A release is not considered ready until all applicable items are verified:

- Latest GitHub Actions run is successful for the exact release commit.
- Browser smoke tests pass, including image output, PDF metadata/merge/extraction, QR PNG output, all eight tool categories, policy navigation and mobile-width overflow.
- No unresolved critical or high-severity security issues remain.
- Cloudflare Access blocks unauthenticated requests to `/owner/*` and allows only the owner's verified identity.
- Live HTTPS, CSP/security headers, cache rules, service worker and CDN-dependent tools pass on the final hostname.
- Real-device/browser acceptance checks are recorded.
- Final domain-specific SEO and policy review is complete.
- Owner gives explicit approval for merge, public deployment and any third-party service activation.

## F. Owner workspace limitations

The Owner Control Center is a browser-local convenience dashboard, not a secure server-side admin console. Finance entries, tasks and checklist ticks remain in that browser's local storage; they are not encrypted or synced. Do not store passwords, bank details, API keys or other secrets there. Cloudflare Access is mandatory protection for the route, not a substitute for secure backend authorization.
