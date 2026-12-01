#!/bin/bash
# Cut and encode the Summer Kollel page videos. Run from the repo root.
set -euo pipefail
B=scrollcraft/builds/summer-kollel
OUT=public/summer-kollel
mkdir -p "$OUT"

# Background: crop off the burned-in badge/label strip, 30fps, no audio.
ffmpeg -v error -y -i "$B/src/bg.mp4" -an -vf "crop=1280:480:0:108,setpts=1.65*PTS,fps=30,format=yuv420p" \
  -c:v libx264 -preset slow -crf 22 -movflags +faststart -g 60 "$OUT/hero.mp4"
# Phone: a square crop from the middle.
ffmpeg -v error -y -i "$B/src/bg.mp4" -an -vf "crop=480:480:400:108,setpts=1.65*PTS,fps=30,format=yuv420p" \
  -c:v libx264 -preset slow -crf 22 -movflags +faststart -g 60 "$OUT/hero-m.mp4"
ffmpeg -v error -y -ss 4 -i "$OUT/hero.mp4" -frames:v 1 -q:v 4 "$OUT/hero-poster.jpg"
ffmpeg -v error -y -ss 4 -i "$OUT/hero-m.mp4" -frames:v 1 -q:v 4 "$OUT/hero-m-poster.jpg"

# Testimonial: four soundbites, cut at pauses, short audio fades.
ffmpeg -v error -y -i "$B/src/testimonial.mp4" -filter_complex "$(cat "$B/lab/testimonial.filter")" \
  -map "[v]" -map "[a]" -c:v libx264 -preset slow -crf 27 -c:a aac -b:a 128k -movflags +faststart "$OUT/testimonial.mp4"
ffmpeg -v error -y -ss 20 -i "$OUT/testimonial.mp4" -frames:v 1 -q:v 3 "$OUT/testimonial-poster.jpg"

ls -la "$OUT"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/testimonial.mp4"
