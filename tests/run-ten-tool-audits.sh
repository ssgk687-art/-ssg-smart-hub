#!/usr/bin/env bash
set -euo pipefail

echo "SSG SMART HUB — Cross-browser and device-profile A-to-Z audit"
npm run test:compat -- tests/dashboard.spec.js tests/pwa.spec.js tests/pdf-studio.spec.js tests/qr-studio.spec.js tests/agriculture-studio.spec.js tests/news-studio.spec.js tests/creator-studio.spec.js tests/planner.spec.js tests/business-writer.spec.js tests/resume-builder.spec.js tests/idea-generator.spec.js tests/responsive-system.spec.js tests/global-theme-single-workspace.spec.js
