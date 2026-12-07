#!/usr/bin/env bash
# Every picture on the KeyBeacon site is rendered here, from the same components
# the film uses — no screenshots. Writes straight into the site repo.
#
# Usage: scripts/render-site-stills.sh [assets-dir]
set -euo pipefail
cd "$(dirname "$0")/.."

SITE=${1:-$HOME/kbd/keybeacon/site/assets}
mkdir -p "$SITE"

still() {
  npx remotion still src/index.ts "$1" "$2" --log=error
}

# Floating panel, three host states (1200×832, transparent → the page draws the surface)
still KbPanelHere      "$SITE/panel-here.png"
still KbPanelElsewhere "$SITE/panel-elsewhere.png"
still KbPanelDown     "$SITE/panel-down.png"

# Compact strip, same three states (1208×168)
still KbCompactHere      "$SITE/compact-here.png"
still KbCompactElsewhere "$SITE/compact-elsewhere.png"
still KbCompactDown     "$SITE/compact-down.png"

# Menu-bar menu (884×968)
still KbMenu "$SITE/menu-bar.png"

# Keymap HUD (1720×810)
still KbHudShot "$SITE/keymap-hud.png"

echo "site stills written to $SITE"
