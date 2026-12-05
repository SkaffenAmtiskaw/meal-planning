#!/bin/sh
set -e

target="${1:-src}"
pnpm vitest run "$target" --coverage --coverage.include "$(sh scripts/glob-escape.sh "$target")" --reporter=agent
