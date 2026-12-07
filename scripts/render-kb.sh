#!/usr/bin/env bash
# Render: KeyBeacon picture from Remotion (muted), soundtrack muxed by ffmpeg,
# then verified by check-sync.py (lag <= 1 ms, true peak <= -1 dBTP).
#
# Uses .venv/bin/python when present (numpy/scipy/soundfile live there) and falls
# back to imageio-ffmpeg's static binary when no system ffmpeg is installed.
#
# Usage: scripts/render-kb.sh <out.mp4> [composition]
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=${1:-out/keybeacon.mp4}
COMP=${2:-KBLaunch}
PY=${PYTHON:-python3}
if [[ -x .venv/bin/python ]]; then PY=.venv/bin/python; fi
FFMPEG=${FFMPEG:-ffmpeg}
if ! command -v "$FFMPEG" >/dev/null 2>&1; then
  FFMPEG=$("$PY" -c 'import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())')
fi
export FFMPEG
npx tsx scripts/export-kb-cues.ts
"$PY" scripts/kb-soundtrack.py
TMP=$(mktemp -d /tmp/kbrenderXXXXXX)
trap 'rm -rf "$TMP"' EXIT
npx remotion render "$COMP" "$TMP/picture.mp4" --muted --crf=14 --x264-preset=slow --log=error
"$FFMPEG" -loglevel error -y -i "$TMP/picture.mp4" -i public/audio/kb-soundtrack.wav \
  -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -movflags +faststart -shortest "$OUT"
"$PY" scripts/check-sync.py "$OUT" public/audio/kb-soundtrack.wav
