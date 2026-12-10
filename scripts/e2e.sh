#!/usr/bin/env bash
# Builds the real site against a freshly seeded test database and checks the output.
# The test CMS runs as a production build on port 3002, so a dev CMS on 3001 can keep running.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
set -a; [ -f .env ] && . ./.env; set +a

PORT=3002
export DATABASE_URI="$DATABASE_URI_TEST"
export CMS_URL="http://127.0.0.1:$PORT"
export REBUILD_WEBHOOK_URL=""
LOG="$(mktemp -t atlantic-e2e-cms.XXXXXX.log)"

docker compose -f compose.dev.yaml up -d --wait db >/dev/null
docker compose -f compose.dev.yaml exec -T db psql -U postgres -q -c "DROP DATABASE IF EXISTS atlanticsystems_test WITH (FORCE)" -c "CREATE DATABASE atlanticsystems_test"

# Production mode on a fresh database: the committed migrations build the schema
# (no dev push), which also proves the migrations work.
export NODE_ENV=production
pnpm --filter cms seed
pnpm --filter cms exec cross-env NODE_OPTIONS=--no-deprecation payload run src/seed/e2e-fixture.ts
pnpm --filter cms build >/dev/null

(cd apps/cms && exec pnpm exec next start --port "$PORT") >"$LOG" 2>&1 &
CMS_PID=$!
trap 'kill $CMS_PID 2>/dev/null || true; wait $CMS_PID 2>/dev/null || true' EXIT

for _ in $(seq 1 120); do
  if curl -sf -o /dev/null "$CMS_URL/api/globals/site-settings"; then break; fi
  if ! kill -0 $CMS_PID 2>/dev/null; then echo "test CMS exited:"; tail -20 "$LOG"; exit 1; fi
  sleep 1
done
curl -sf -o /dev/null "$CMS_URL/api/globals/site-settings" || { echo "test CMS did not start:"; tail -20 "$LOG"; exit 1; }

unset NODE_ENV
pnpm --filter web build
pnpm --filter web test:e2e
