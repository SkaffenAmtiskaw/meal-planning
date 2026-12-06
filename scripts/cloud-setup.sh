#!/bin/bash
# Sets up the `Meal Planning Routines` cloud environment, which the routines' sessions run in (see docs/services.md,
# "The Cloud Environment"). It runs as root, before Claude Code starts, and only the files it writes carry over into
# sessions. claude.ai's setup script for the environment is this one line, which finds this file in the cloned repo
# and runs it:
#
#   f=$(find / -maxdepth 5 -path /proc -prune -o -path '*/scripts/cloud-setup.sh' -print -quit); bash "${f:?setup: found no scripts/cloud-setup.sh}"
#
# If you change the line, paste it into the environment's setup script on claude.ai too. claude.ai reuses a snapshot
# of what this script installed, so a change to this file, or to the checks.yml values it reads, reaches sessions only
# once claude.ai rebuilds the snapshot (see https://code.claude.com/docs/en/cloud-environments#environment-caching).
# Editing the setup script on claude.ai rebuilds it, so for a change sessions need right away, such as a new required
# app variable, add or remove a comment line there once the change is on develop.
set -euo pipefail

# The repo's root, to install the versions its mise.toml names.
cd "$(dirname "$0")/.."
echo "setup: repo found at $(pwd)"

# mise's own download hosts aren't on the Trusted list, so it comes from npm.
npm install -g @jdxcode/mise

# mise's default backend for pnpm downloads from GitHub releases, which the GitHub proxy blocks for
# repos not attached to the session. With it off, mise installs pnpm from npm.
export MISE_DISABLE_BACKENDS=aqua
# Sessions need only node and pnpm. Without this, mise looks up the other tools' latest versions on hosts the
# session can't reach, such as GitHub, which returns a 403.
export MISE_DISABLE_TOOLS=age,rclone,http:mongodb-database-tools

mise trust mise.toml
mise install node pnpm

# Reads CI's dummy values for the app's variables from the env: block at the top of checks.yml, so they're written in
# one place (see docs/ci.md, "The App's Variables"). The awk reads only flat `KEY: value` lines.
dummies=$(awk '
  /^env:/ { in_env = 1; next }
  in_env && /^[^ #]/ { exit }
  in_env && /^  [A-Z0-9_]+: / {
    line = $0; sub(/^  /, "", line)
    key = line; sub(/:.*/, "", key)
    value = line; sub(/^[^:]*: /, "", value); gsub(/^["\047]|["\047]$/, "", value)
    print "export " key "=\047" value "\047"
  }
' .github/workflows/checks.yml)
if [ -z "$dummies" ]; then
  echo "setup: found no variables in the env: block at the top of .github/workflows/checks.yml" >&2
  exit 1
fi

# Claude Code runs this file before each Bash command (CLAUDE_ENV_FILE, set in the environment's
# variables), so the session runs mise's Node and pnpm, not the image's /opt/node22, and has the app's variables.
shims="${MISE_DATA_DIR:-$HOME/.local/share/mise}/shims"
cat > /opt/mise-session-env.sh <<EOF
export MISE_DISABLE_BACKENDS=aqua
export MISE_DISABLE_TOOLS=age,rclone,http:mongodb-database-tools
export PATH="$shims:\$PATH"
$dummies
EOF

# Warms the pnpm store for the cached snapshot. Each session installs again after its checkout.
# The install also downloads mongod for the E2E tests' database, through mongodb-memory-server's postinstall.
export PATH="$shims:$PATH"
pnpm install --frozen-lockfile || echo "setup: pnpm install failed; each session installs on its own" >&2

# pnpm test:e2e downloads Chromium itself, but not the system libraries it needs, which --with-deps installs
# through apt. Installing both here puts them in the snapshot. apt needs root, and this script runs as root.
pnpm exec playwright install --with-deps chromium || echo "setup: Chromium install failed, so sessions may lack the system libraries pnpm test:e2e needs" >&2
