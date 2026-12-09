#!/bin/sh
# Stand-in for core/render/mux.sh on machines with ffmpeg 6 (mux.sh asks for ffmpeg 7+).
# Two-pass loudnorm to -14 LUFS / true peak -1.5 dB, a light film grain, AAC 192k; prints the measured loudness of the result.
# usage: sh master.sh video.mp4 mix.wav out.mp4
set -e
V="$1"; A="$2"; O="$3"; T="$O.tmp.mp4"
M=$(ffmpeg -hide_banner -nostats -i "$A" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/{/,/}/p')
g() { echo "$M" | grep "\"$1\"" | sed 's/.*: "\(.*\)".*/\1/'; }
LN="loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true"
ffmpeg -v error -y -i "$V" -i "$A" -map 0:v -map 1:a \
  -vf "noise=alls=2:allf=t,format=yuv420p" -c:v libx264 -preset medium -crf 21 -r 24 \
  -af "$LN,aresample=48000,alimiter=limit=0.84:level=false" -c:a aac -b:a 192k -shortest -movflags +faststart "$T"
mv "$T" "$O"
ffmpeg -hide_banner -nostats -i "$O" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I:|LRA:|Peak:)" | tail -3
echo "$O"
