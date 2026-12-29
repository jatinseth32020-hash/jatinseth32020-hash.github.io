#!/usr/bin/env bash
set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

"$CHROME" \
  --headless=new \
  --disable-gpu \
  --no-sandbox \
  --print-to-pdf="$ROOT_DIR/Jatin_Seth_Resume_2026.pdf" \
  --no-pdf-header-footer \
  --virtual-time-budget=5000 \
  "file://$ROOT_DIR/resume.html"

echo "Built: $ROOT_DIR/Jatin_Seth_Resume_2026.pdf"
