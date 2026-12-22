#!/usr/bin/env bash
set -euo pipefail

ANTT="${ANTT_BIN:-npx -y @zeroae/antt}"

echo "=== 1. Checking core library (full kernel check, --no-cache, zero axioms) ==="
$ANTT check --no-cache src

echo "=== 2. Checking external examples consumer (--no-cache) ==="
(cd examples && $ANTT check --no-cache src)

echo "=== 3. Verifying negative controls are refused ==="
for f in negative-control/src/False*.antt; do
  base="$(basename "$f")"
  if (cd negative-control && $ANTT check "src/$base" >/dev/null 2>&1); then
    echo "FAIL: negative control was unexpectedly accepted: $f" >&2
    exit 1
  else
    echo "PASS (refused as expected): $f"
  fi
done

echo "=== All checks passed ==="
