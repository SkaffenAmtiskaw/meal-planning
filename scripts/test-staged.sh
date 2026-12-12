#!/bin/bash
set -e

# Measure coverage for each staged file, and for the source file beside each
# test that `vitest related` runs for them, since a change can drop coverage
# in a file that uses it. vitest.config.ts exclude patterns still apply, so test/index/config
# files passed here are silently dropped from the coverage report.
measured=$( { printf '%s\n' "$@"; node scripts/relatedSources.ts "$@"; } | sort -u)

include_args=()
while IFS= read -r f; do
  include_args+=("--coverage.include=$(sh scripts/glob-escape.sh "$f")")
done <<< "$measured"

pnpm vitest related --run --coverage "${include_args[@]}" --reporter=dot "$@"
