#!/usr/bin/env bash
set -euo pipefail

echo "Checking JavaScript syntax before browser tests."
node --check assets/app.js
node --check assets/ssg-expansion.js

# Core tool suites run on Chromium desktop and Android-sized mobile.
# Firefox and WebKit are covered by the dedicated cross-browser smoke gate.
FAILURES=0

run_suite() {
  local label="$1"
  shift
  echo "::group::${label}"
  echo "Running ${label} on Desktop Chromium + Pixel 7 emulation."
  if npx playwright test "$@" --project=desktop-chromium --project=mobile-chromium --workers=1; then
    echo "PASS: ${label}"
  else
    echo "FAIL: ${label}"
    FAILURES=$((FAILURES + 1))
  fi
  echo "::endgroup::"
}

run_suite "01/10 — Image Tools" tests/integration.spec.js --grep "Image|image resize|Manual Background Editor"
run_suite "01/10 — Image Editor controls, filters, brush, captions and exports" tests/image-editor-upgrade.spec.js tests/image-editor-color-brush.spec.js
run_suite "02/10 — PDF Tools" tests/integration.spec.js --grep "PDF"
run_suite "03/10 — QR Tools" tests/integration.spec.js --grep "QR"
run_suite "04/10 — Agriculture & Farmers" tests/agriculture-farmers.spec.js
run_suite "05/10 — News & Information" tests/news-information.spec.js
run_suite "06/10 — Creator Studio" tests/creator-studio.spec.js
run_suite "07/10 — 7-Day Planner" tests/planner.spec.js
run_suite "08/10 — Business Writer" tests/business-writer.spec.js
run_suite "09/10 — Resume Builder" tests/resume-builder.spec.js
run_suite "10/10 — Idea Generator" tests/idea-generator.spec.js
run_suite "Ten-tool open/close and dashboard search sweep" tests/ten-tool-navigation-audit.spec.js
run_suite "Main Dashboard — ten entry points, search and navigation" tests/dashboard.spec.js
run_suite "Cross-tool integration regression" tests/integration.spec.js
run_suite "Dashboard desktop/mobile visual preview" tests/dashboard-preview.spec.js
run_suite "User-reported issues regression" tests/user-reported-issues.spec.js

if [ "$FAILURES" -gt 0 ]; then
  echo "AUDIT FINISHED WITH ${FAILURES} FAILING SUITE(S). See the test report and traces."
  exit 1
fi
echo "ALL TEN TOOL AUDITS AND CHROMIUM REGRESSION SUITES PASSED."