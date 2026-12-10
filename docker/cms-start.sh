#!/bin/sh
# Starts the deployed editor from apps/cms (uploads are stored relative to it).
# The seed step applies the migrations and, on a brand-new database only, adds the brief's facts.
set -e
cd /app/apps/cms
pnpm seed:if-empty
exec pnpm start
