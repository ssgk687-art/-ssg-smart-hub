# SSG SMART HUB — Automated Quality and Compatibility Policy

## Goal

Build and verify the public application so the owner does not need to perform routine device-by-device testing. The normal owner action is a final acceptance review after the automated quality gates pass.

## Automated browser and device-profile coverage

The Playwright suite runs the same application tests against:

- Chromium desktop
- Chromium with Pixel 7 Android profile
- Chromium with iPad tablet profile
- Firefox desktop
- Firefox at a narrow mobile viewport with touch enabled
- WebKit desktop
- WebKit with iPhone 13 profile
- WebKit with iPad tablet profile

Existing responsive tests also check narrow widths (including 320 px), dashboard navigation, all ten languages, tool entry points, and PWA/offline behavior. The complete suite runs on every push to `main`, every pull request targeting `main`, and a weekly scheduled maintenance run. Failed runs retain screenshots, traces, video, and HTML reports and update one tracking issue.

## Quality gate and repair discipline

1. A code change must pass the full configured browser/profile regression suite.
2. A failure is a failed quality gate, not a reason to ask the owner to find the bug.
3. Use the failing test, browser trace, screenshot, and logs to diagnose and correct the implementation.
4. Rerun the affected test and the complete regression suite after a fix.
5. Never label a build as verified or release an unverified AI-generated change.
6. Do not add a paid AI/API dependency or expose test controls in the public app without explicit owner approval.

The current workflow provides automated multi-browser testing, evidence capture, and failure tracking. It does not yet run an autonomous AI code-repair agent: that requires a separately approved and securely provisioned model integration. The workflow must not pretend to repair code when it has only reported a failure.

## Runtime compatibility requirements

The production app should adapt based on browser capabilities, not handset brand or model names. Tool implementations should progressively enhance where supported and provide safe fallbacks where not. This includes responsive layouts, touch and keyboard input, file selection, downloads, clipboard, storage, service workers, offline behavior, and resource-aware processing. Feature-specific tests should cover each supported capability.

## Honest coverage boundary

Playwright profiles simulate browser engines, screen dimensions, touch, and selected device characteristics. They do not reproduce every physical handset, vendor OS modification, hardware decoder, memory limit, permission prompt, or app-install flow. Therefore this system substantially reduces routine owner testing, but it cannot honestly certify every physical device with 100% certainty. A real-device check should be exceptional and used only when an issue cannot be represented in browser automation.

## Scope protection

Keep this quality system internal to development and CI. Do not add a public testing mode, test dashboard, user-facing diagnostics panel, or extra tool to the SSG SMART HUB product. Preserve the existing ten-tool app and do not reopen completed tools without a regression or an explicit owner request.
