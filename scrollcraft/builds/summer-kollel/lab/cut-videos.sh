#!/bin/bash
# Cut and encode the Summer Kollel page videos. Run from the repo root.
set -euo pipefail
B=scrollcraft/builds/summer-kollel
OUT=public/summer-kollel
mkdir -p "$OUT"

# The header is a photo now (lab/hero-photo.py), not a video.

# Testimonial: four soundbites, cut at pauses, short audio fades.
ffmpeg -v error -y -i "$B/src/testimonial.mp4" -filter_complex "$(cat "$B/lab/testimonial.filter")" \
  -map "[v]" -map "[a]" -c:v libx264 -preset slow -crf 27 -c:a aac -b:a 128k -movflags +faststart "$OUT/testimonial.mp4"
ffmpeg -v error -y -ss 20 -i "$OUT/testimonial.mp4" -frames:v 1 -q:v 3 "$OUT/testimonial-poster.jpg"

ls -la "$OUT"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/testimonial.mp4"
