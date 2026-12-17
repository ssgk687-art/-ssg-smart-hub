#!/usr/bin/env bash
set -euo pipefail

echo "SSG SMART HUB — Phase 1: mobile dashboard only"
npx playwright test tests/dashboard.spec.js tests/pwa.spec.js tests/pdf-studio.spec.js --workers=1
