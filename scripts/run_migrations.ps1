# PowerShell script to apply DATABASE_SCHEMA.sql and DATABASE_MIGRATIONS.sql to a Postgres DB
# Usage:
#   $env:SUPABASE_DB_URL = "postgres://user:pass@host:port/db"
#   .\run_migrations.ps1

if (-not $env:SUPABASE_DB_URL) {
  Write-Error "Please set SUPABASE_DB_URL environment variable to your Postgres connection string. Example:`n$env:SUPABASE_DB_URL = 'postgres://user:pass@host:5432/dbname'"
  exit 1
}

$rootDir = Join-Path $PSScriptRoot '..'
$schemaFile = Join-Path $rootDir 'DATABASE_SCHEMA.sql'
$migrationsFile = Join-Path $rootDir 'DATABASE_MIGRATIONS.sql'

if (-not (Test-Path $schemaFile)) { Write-Error "Missing $schemaFile"; exit 1 }
if (-not (Test-Path $migrationsFile)) { Write-Error "Missing $migrationsFile"; exit 1 }

if (-not (Get-Command psql -ErrorAction SilentlyContinue)) {
  Write-Error "psql is not installed or not in PATH. Install PostgreSQL client tools or add psql to your PATH."
  exit 1
}

Write-Host "Applying schema: $schemaFile"
psql $env:SUPABASE_DB_URL -f $schemaFile
if ($LASTEXITCODE -ne 0) { Write-Error "Schema apply failed (exit $LASTEXITCODE)"; exit $LASTEXITCODE }

Write-Host "Applying migrations: $migrationsFile"
psql $env:SUPABASE_DB_URL -f $migrationsFile
if ($LASTEXITCODE -ne 0) { Write-Error "Migrations apply failed (exit $LASTEXITCODE)"; exit $LASTEXITCODE }

Write-Host "Schema and migrations applied successfully."