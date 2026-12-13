#!/usr/bin/env bash
set -euo pipefail

echo "SSG SMART HUB — Phase 1: mobile dashboard only"
node --check tests/dashboard-runtime.js 2>/dev/null || true
npx playwright test tests/dashboard.spec.js --workers=1
