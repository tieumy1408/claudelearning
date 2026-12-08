#!/bin/sh
# One command: «Apple Secrets» (44 s). Run from anywhere; LIB defaults to the library root two folders up (films/apple-sketch/).
# Needs: sh plugin/skills/lemo-opuscar/scripts/setup.sh deps voice music ; fonts/Caveat-*.ttf (Google Fonts, OFL).
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-$(cd "$HERE/../.." && pwd)}
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
PY="$LIB/.venv/bin/python"
cd "$LIB"
[ -f "$HERE/glyphs.json" ] || "$PY" "$HERE/tools/skeleton.py"
NEED=""; for i in 01 02 03 04 05 06 07 08; do [ -f "$HERE/voice/v$i.wav" ] || NEED=1; done
[ -z "$NEED" ] || "$PY" core/tts/tts.py "$HERE/voice/lines.json" "$HERE/voice"
"$PY" core/tts/asr_check.py "$HERE/voice/lines.json" "$HERE/voice" --lang en
"$PY" "$HERE/tools/cues.py"
"$PY" "$HERE/tools/assemble.py"
node core/render/events.mjs "$HERE"
node core/render/video.mjs "$HERE" --fps 24 --workers "${WORKERS:-4}" --out "$HERE/out/video.mp4"
"$PY" "$HERE/mix.py"
# ffmpeg 7+: the library's master; ffmpeg 6: this film's stand-in (same -14 LUFS target)
if [ "$(ffmpeg -version | sed -n '1s/^ffmpeg version n\{0,1\}\([0-9]*\).*/\1/p')" -ge 7 ] 2>/dev/null; then
  sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/apple-secrets.mp4" 24 1
else
  sh "$HERE/master.sh" "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/apple-secrets.mp4"
fi
node core/render/readcheck.mjs "$HERE"
node core/render/still.mjs "$HERE" 43.5 --q clean=1 --out "$HERE/out/stills" > /dev/null
ffmpeg -v error -y -i "$HERE/out/stills/t_43.5.jpg" -q:v 4 "$HERE/poster.jpg"
echo "done: $HERE/apple-secrets.mp4"
