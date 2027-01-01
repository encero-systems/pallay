#!/bin/bash
set -euo pipefail
: "${INCAN_HOME:?}" "${OUT:?}"
cd "$(dirname "$0")/publisher"
oven="$INCAN_HOME/bin/oven"
test "$("$oven" --version)" = "oven 0.6.0-dev.17"
mkdir -p "$OUT/runner"
"$oven" build src/main.incn "$OUT/runner" --locked
exec "$OUT/runner/publisher"
