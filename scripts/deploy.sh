#!/usr/bin/env bash
set -euo pipefail

destination="${1:?usage: scripts/deploy.sh <dev|prod> <version>}"
version="${2:?usage: scripts/deploy.sh <dev|prod> <version>}"

kamal registry login -c config/deploy/api.yml -d "$destination" --skip-local

for service in api ingest; do
  kamal app exec -c "config/deploy/$service.yml" -d "$destination" --primary --version "$version" \
    "bun dist/db/migrate.js"
done

for service in api ingest mcp worker-errors worker-jobs web; do
  kamal deploy -c "config/deploy/$service.yml" -d "$destination" --skip-push --version "$version"
done
