# SSG Reusable Professional App Standard

This is the shared engineering baseline for SSG SMART HUB and future SSG applications. It is a reusable standard, not a promise that one stylesheet can make every app perfect on every device. Each app must implement and verify the relevant requirements for its own features.

## 1. Responsive and adaptive experience
- Mobile-first layouts; content-driven Grid/Flex layouts; fluid widths and typography.
- Verify narrow phones (320/360 CSS px), common phones (390/412), large phones, tablets, desktop, portrait and landscape.
- No unintended horizontal page overflow, clipped controls, overlapping content or fixed-width assumptions.
- Respect viewport-fit and safe-area insets; account for mobile browser chrome with dynamic viewport units where appropriate.
- Keep touch targets comfortably usable (aim for at least 44 CSS px) and support keyboard focus.

## 2. Consistent design system
- Shared design tokens for spacing, type scale, radii, elevation, motion and breakpoints.
- Each app/tool may have its own visual identity, but uses the same spacing and interaction rules.
- Use semantic HTML, readable contrast, visible focus, reduced-motion support and accessible labels.
- Support right-to-left and long translated strings without breaking layout.

## 3. Performance and resilience
- Keep initial screens lightweight; defer non-critical code and media.
- Avoid unnecessary dependencies and paid APIs unless explicitly approved.
- Handle offline/network failures, empty states, invalid input and processing errors clearly.
- Avoid sending user files or personal content to servers unless the user has explicitly chosen that behavior and the product design requires it.

## 4. Functional quality
- Every visible control must have a working, tested action.
- Validate inputs and provide clear progress, success and error feedback.
- Preserve user work through appropriate undo, retry or recovery behavior where the feature requires it.
- Test the real user journeys, not just whether pages load.

## 5. Automated release gates
- Run functional tests on Chromium, Firefox and WebKit where supported.
- Run viewport checks at 320, 360, 390, 412 and 768 CSS px; include landscape checks.
- Detect horizontal overflow, JavaScript console errors, failed requests and broken navigation.
- Use visual regression screenshots for key pages and workflows.
- Keep tests for each app's critical features; do not treat viewport emulation as proof on every physical device.
- Do not merge a change while required checks are failing or still running.

## 6. Adoption for every future SSG app
1. Start from the shared tokens and responsive foundation.
2. Add the app's own design identity and feature-specific layouts.
3. Add accessible interactions, localization and RTL support as required.
4. Add functional and cross-viewport tests for every important workflow.
5. Review performance, privacy, security and failure states before release.

## Current implementation scope
The shared stylesheet and initial viewport regression test are being introduced into SSG SMART HUB first. The full standard above is the target checklist; requirements must be implemented and tested app by app before claiming conformance.
