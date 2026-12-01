#!/bin/sh
# Calls a routine's /fire endpoint with the request body on stdin. The workflows that start a routine run it
# (.github/workflows). See docs/ci.md, "Routines".
# Usage: <body> | sh scripts/fire.sh
# Reads from the environment:
#   ROUTINE_URL     the routine's /fire URL
#   ROUTINE_TOKEN   the routine's bearer token
# Exits non-zero, with the error the call got back in its output, if the call fails.
set -eu

# No --retry: /fire doesn't dedupe, so a retry could start two sessions.
curl --fail-with-body --silent --show-error -X POST "$ROUTINE_URL" \
  -H "Authorization: Bearer $ROUTINE_TOKEN" \
  -H "anthropic-beta: experimental-cc-routine-2026-04-01" \
  -H "anthropic-version: 2023-06-01" \
  -H "Content-Type: application/json" \
  --data-binary @-
