#!/usr/bin/env bash
# Run this script after exporting SUPABASE_DB_URL
# Example:
# export SUPABASE_DB_URL="postgres://user:pass@host:5432/dbname"
# ./scripts/run_migrations.sh

set -euo pipefail

if [ -z "${SUPABASE_DB_URL:-}" ]; then
  echo "Please export SUPABASE_DB_URL with your Postgres connection string"
  exit 1
fi

ROOT_DIR="$(dirname "${BASH_SOURCE[0]}")/.."
SCHEMA_FILE="$ROOT_DIR/DATABASE_SCHEMA.sql"
MIGRATIONS_FILE="$ROOT_DIR/DATABASE_MIGRATIONS.sql"

if [ ! -f "$SCHEMA_FILE" ]; then
  echo "Missing $SCHEMA_FILE"
  exit 1
fi
if [ ! -f "$MIGRATIONS_FILE" ]; then
  echo "Missing $MIGRATIONS_FILE"
  exit 1
fi

echo "Applying schema: $SCHEMA_FILE"
psql "$SUPABASE_DB_URL" -f "$SCHEMA_FILE"

echo "Applying migrations: $MIGRATIONS_FILE"
psql "$SUPABASE_DB_URL" -f "$MIGRATIONS_FILE"

echo "Schema and migrations applied successfully."
