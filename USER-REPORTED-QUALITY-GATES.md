# SSG SMART HUB — User-Reported Quality Gates

Updated: 9 December 2026

The owner’s hands-on assessment is currently **20/100**. Automated browser tests are useful evidence, but they do not override real user experience or certify professional quality.

## Required outcomes

1. **Dashboard:** all ten approved tools remain visible as compact, consistent tiles. Desktop uses a compact multi-column grid; mobile uses a two-column layout with minimal scrolling. Do not let two oversized cards dominate the home screen.
2. **Language:** English, Urdu and Hindi must update the dashboard, tool titles, labels, placeholders, settings, topic tabs, guidance, generated drafts, validation messages and download-ready text. Urdu must use RTL layout and readable high-contrast text in both themes.
3. **Image Tools:** show a clear, large image-upload area first; place compact settings and action buttons below it. Resize, compress, convert and crop must export real files. The manual background editor must visibly present upload, erase, restore, replacement background, colour, undo/redo and export controls. Do not describe manual brushing as automatic AI background removal.
4. **PDF Tools:** validate real PDF files; read metadata; merge at least two PDFs; extract requested pages; open/print; and combine multiple JPG/PNG/WebP photos into one downloadable multi-page PDF. Show file limits and useful errors.
5. **QR Tools:** generated codes must stay within the result panel. Provide PNG download, decode/verify the generated code against the exact entered text, and scan an uploaded QR image to reveal its actual content. Never claim a QR code was verified unless decoding succeeded.
6. **Other tools:** Creator Studio, 7-Day Planner, Business Writer, Resume Builder, Idea Generator, Agriculture and News must produce useful, editable outputs or clearly explain the tool's real limits. Every visible button must have a real action and feedback.
7. **Navigation and appearance:** opening and closing workspaces must work; browser Back must return correctly; mobile menu must close by toggle and browser Back; light and dark themes must keep all text readable.

## Verification policy

- Run full Desktop Chromium and Mobile Chromium suites after changes.
- Verify output files, not only that buttons were clicked.
- Keep separate checks for real Android PWA use, QR scanning with a phone camera, external links and actual CDN/network availability.
- Do not mark the app 100% complete based only on automated emulation. Physical-device checks and launch gates remain separate.
