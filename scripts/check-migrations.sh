#!/usr/bin/env bash
# R-MIG: fails when a pull request adds destructive SQL to a migration, or edits a merged migration.
# Usage: scripts/check-migrations.sh <base-ref>   (CI passes origin/main)
# DESTRUCTIVE_OK=true (the PR has the destructive-migration label) allows destructive SQL, never edits.
set -euo pipefail

base="${1:?usage: check-migrations.sh <base-ref>}"
dir="packages/db/prisma/migrations"
failed=0

# R-MIG-7: a merged migration is never edited, renamed or deleted; fix it with a new one.
changed=$(git diff --name-only --diff-filter=MDR "$base...HEAD" -- "$dir" || true)
if [ -n "$changed" ]; then
  echo "R-MIG-7: merged migrations were changed. Add a new migration instead:"
  echo "$changed" | sed 's/^/  /'
  failed=1
fi

# Statements that can lose data (R-MIG-4). One statement per line, comments removed, upper case.
destructive='^(DROP (TABLE|COLUMN|SCHEMA|TYPE|VIEW)|TRUNCATE|ALTER TABLE .* DROP (COLUMN|CONSTRAINT)|ALTER TABLE .* ALTER (COLUMN )?.* TYPE |ALTER TYPE .* (RENAME|DROP))'

statements() {
  sed -e 's/--.*$//' "$1" | tr '\n' ' ' | sed -e 's#/\*[^*]*\*/##g' | tr ';' '\n' \
    | sed -e 's/^[[:space:]]*//' -e 's/[[:space:]]\{1,\}/ /g' | tr '[:lower:]' '[:upper:]' | grep -v '^$' || true
}

added=$(git diff --name-only --diff-filter=A "$base...HEAD" -- "$dir" | grep 'migration\.sql$' || true)
for file in $added; do
  hits=$(statements "$file" | grep -E "$destructive|^DELETE FROM|^UPDATE " | grep -vE '^(DELETE|UPDATE) .* WHERE ' || true)
  if [ -n "$hits" ]; then
    echo "R-MIG-4: $file contains SQL that can lose data:"
    printf '%s\n' "$hits" | cut -c1-160 | sed 's/^/  /'
    if [ "${DESTRUCTIVE_OK:-false}" = "true" ]; then
      echo "  Allowed: the PR has the destructive-migration label (R-MIG-5)."
    else
      failed=1
    fi
  fi
done

if [ "$failed" -eq 1 ]; then
  echo "See docs/engineering/rules.md, R-MIG. Removing data is human-only, in a PR labelled destructive-migration."
  exit 1
fi
echo "Migrations OK: ${added:-no new migrations}" | tr '\n' ' '
echo
