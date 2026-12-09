#!/bin/sh
# One command: «Apple Secrets», Vietnamese / English vocabulary cut (~99 s). Run from anywhere; LIB defaults to the library root
# two folders up (films/apple-vocab/). Needs: sh plugin/skills/lemo-opuscar/scripts/setup.sh deps voice music;
# fonts/ Caveat-Bold, Caveat-Medium, PatrickHand-Regular (Google Fonts, OFL); internet for the Vietnamese voice (edge-tts).
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-$(cd "$HERE/../.." && pwd)}
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
PY="$LIB/.venv/bin/python"
cd "$LIB"
[ -f "$HERE/glyphs.json" ] || "$PY" "$HERE/tools/skeleton.py"
# voices: English (Kokoro, offline; key words cut free of Kokoro's opening 'uh'), Vietnamese (edge-tts, online)
[ -f "$HERE/voice/en/e01.wav" ] || { "$PY" core/tts/tts.py "$HERE/voice/en/lines.json" "$HERE/voice/en"; "$PY" "$HERE/tools/words.py"; }
[ -f "$HERE/voice/vi/n01.wav" ] || "$PY" "$HERE/tools/tts_vi.py"
"$PY" "$HERE/tools/cues.py"
"$PY" "$HERE/tools/assemble.py"
node core/render/events.mjs "$HERE"
node core/render/video.mjs "$HERE" --fps 24 --workers "${WORKERS:-4}" --out "$HERE/out/video.mp4"
"$PY" "$HERE/mix.py"
if [ "$(ffmpeg -version | sed -n '1s/^ffmpeg version n\{0,1\}\([0-9]*\).*/\1/p')" -ge 7 ] 2>/dev/null; then
  sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/apple-vocab.mp4" 24 1
else
  sh "$HERE/master.sh" "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/apple-vocab.mp4"
fi
node core/render/readcheck.mjs "$HERE"
node core/render/still.mjs "$HERE" 98.5 --q clean=1 --out "$HERE/out/stills" > /dev/null
ffmpeg -v error -y -i "$HERE/out/stills/t_98.5.jpg" -q:v 4 "$HERE/poster.jpg"
echo "done: $HERE/apple-vocab.mp4"
