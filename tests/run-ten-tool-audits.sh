#!/usr/bin/env bash
set -euo pipefail

echo "SSG SMART HUB — Mobile A-to-Z tool audit"
npx playwright test tests/dashboard.spec.js tests/pwa.spec.js tests/pdf-studio.spec.js tests/qr-studio.spec.js tests/agriculture-studio.spec.js tests/news-studio.spec.js tests/creator-studio.spec.js tests/planner.spec.js tests/business-writer.spec.js tests/resume-builder.spec.js tests/idea-generator.spec.js --workers=1
