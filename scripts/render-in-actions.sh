#!/usr/bin/env bash
# Renders one project on a GitHub runner.
# Real voiceover in projects/<name>/vo.wav -> full build (picture + music/sfx mix + QC).
# Silent or missing voice -> picture only, muxed with silence, so the artifact still plays.
set -euo pipefail
P="${1:?usage: render-in-actions.sh <project folder under skills/yalla-story/projects/>}"
cd "$(dirname "$0")/../skills/yalla-story"
PROJ="projects/$P"
[ -f "$PROJ/story.js" ] || { echo "no story.js in $PROJ"; exit 2; }

HASVOICE=$(python3 - "$PROJ/vo.wav" <<'PY'
import sys, numpy as np
try:
    import soundfile as sf
    d, sr = sf.read(sys.argv[1])
    print(1 if float(np.abs(d).max()) > 1e-3 else 0)
except Exception:
    print(0)
PY
)

if [ "$HASVOICE" = "1" ]; then
  echo "voice found: full build"
  bash scripts/build.sh "$PROJ" film
else
  echo "no voiceover: rendering picture only"
  node engine/render.js "$PROJ" video
  ffmpeg -y -v error -i "$PROJ/out/picture.mp4" -f lavfi -i anullsrc=r=48000:cl=stereo \
    -shortest -c:v copy -c:a aac -b:a 128k -movflags +faststart "$PROJ/out/film.mp4"
  python3 scripts/qc.py "$PROJ/out/film.mp4" "$(realpath "$PROJ")" || true
fi
ls -la "$PROJ/out/film.mp4"
