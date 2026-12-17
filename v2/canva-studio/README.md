# SSG SMART HUB — Design Studio (new independent module)

This is a separate Canva-style editor prototype inside the repository. It does not replace or modify the existing Image Creator.

## Open
Serve the repository root with any static web server, then visit `/v2/canva-studio/`.

## Current working capabilities
- Mobile-first editor layout with tool rail, contextual panel and design canvas.
- Preset and custom canvas dimensions.
- Local multi-image import (JPG/PNG/WebP); images are not uploaded.
- Editable text objects (font, size, color) and shape objects.
- Select and finger/mouse drag objects on canvas.
- Object list, delete, bring forward/send backward.
- Background color, zoom, undo/redo and PNG export.
- Keyboard shortcuts: Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z, Delete/Backspace.

## Next engineering milestones
1. Add robust automated Playwright coverage for mobile and desktop.
2. Add crop/resize handles, rotation, opacity, image filters and per-object properties.
3. Add project save/open format, templates and richer element library.
4. Add accessible keyboard focus and localization.
5. Add integration adapter for the SSG SMART HUB tool router after independent QA.

All image processing remains in the browser. AI-powered features and paid APIs are deliberately not included.
