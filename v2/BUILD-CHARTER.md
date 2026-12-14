# SSG SMART HUB — Clean V2 Build Charter

## Direction
V2 is a clean rebuild, not a repair branch for the legacy tool implementations. The legacy app remains untouched while V2 is built and verified independently. No legacy tool implementation or legacy test suite is an acceptance dependency for V2.

## Product standard
Every tool must be a useful, polished mobile workspace with a complete user workflow, real input/output, clear progress and error feedback, accessible touch controls, and new version-specific tests. A visually attractive placeholder is not acceptable.

## Product constraints
- Mobile-first phone interface; no desktop product layout.
- Free core functionality; no paid API, paid AI, account, login, user database, or SSG-server file upload.
- Process user files locally in the browser wherever feasible.
- Do not describe manual editing as AI automation.
- Keep homepage and dashboard free of ads and interruptions.
- Do not mark a tool complete until its own V2 tests pass and actual output files are checked.

## Approved product areas
1. Image Creator — manual photo cutout, erase/restore, background replacement, text/layers and export.
2. PDF Studio — validate, preview, merge, split/extract, reorder, rotate, compress where technically safe, and image-to-PDF export.
3. QR Studio — create, decode/verify and scan uploaded QR images.
4. Agriculture & Farmers — practical, localized farmer information and calculators with clear source/limits.
5. News & Information — useful categorized information with source and freshness labels.
6. Creator Studio — practical creation workspace with editable outputs.
7. 7-Day Planner — usable editable planning and export.
8. Business Writer — structured editable business documents.
9. Resume Builder — guided editable resume and print/export.
10. Idea Generator — structured idea exploration with editable results.
11. Video Cutter — genuine local video preview, trim range and export workflow; no fake export buttons.
12. Audio Cutter — waveform/preview, trim range and real local export.

## Build order
First establish the V2 shell, shared visual language, navigation, language-ready labels, privacy/error states and new test harness. Then build Image Creator, PDF Studio, and the remaining tools in the order above. Audio and video are explicit additions to the previous ten-tool inventory.

## Acceptance
Each tool receives a new V2-specific test suite based on its own behavior. Test real files and exported outputs, mobile viewport/touch interactions, invalid inputs, cancellation, and error recovery. Automated browser emulation is not physical Android certification.
