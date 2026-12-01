#!/bin/bash
# Cut and encode the Summer Kollel page videos. Run from the repo root.
set -euo pipefail
B=scrollcraft/builds/summer-kollel
OUT=public/summer-kollel
mkdir -p "$OUT"

# Background: the night-seder clip (only a 1280px WhatsApp copy exists).
# Its fullest first 7 seconds, badges cropped off, slowed, lightly denoised,
# scaled up with lanczos and sharpened, encoded at high quality. No audio.
VF="trim=0:7,setpts=1.65*(PTS-STARTPTS),fps=30,hqdn3d=1.5:1.5:3:3"
ffmpeg -v error -y -i "$B/src/bg.mp4" -an -vf "$VF,crop=1280:480:0:108,scale=1920:720:flags=lanczos,unsharp=5:5:0.6,format=yuv420p" \
  -c:v libx264 -preset slow -crf 18 -profile:v high -movflags +faststart -g 60 "$OUT/hero.mp4"
# Phone: a square from the middle.
ffmpeg -v error -y -i "$B/src/bg.mp4" -an -vf "$VF,crop=480:480:400:108,scale=810:810:flags=lanczos,unsharp=5:5:0.6,format=yuv420p" \
  -c:v libx264 -preset slow -crf 19 -movflags +faststart -g 60 "$OUT/hero-m.mp4"
ffmpeg -v error -y -ss 2 -i "$OUT/hero.mp4" -frames:v 1 -q:v 3 "$OUT/hero-poster.jpg"
ffmpeg -v error -y -ss 2 -i "$OUT/hero-m.mp4" -frames:v 1 -q:v 3 "$OUT/hero-m-poster.jpg"

# Testimonial: four soundbites, cut at pauses, short audio fades.
ffmpeg -v error -y -i "$B/src/testimonial.mp4" -filter_complex "$(cat "$B/lab/testimonial.filter")" \
  -map "[v]" -map "[a]" -c:v libx264 -preset slow -crf 27 -c:a aac -b:a 128k -movflags +faststart "$OUT/testimonial.mp4"
ffmpeg -v error -y -ss 20 -i "$OUT/testimonial.mp4" -frames:v 1 -q:v 3 "$OUT/testimonial-poster.jpg"

ls -la "$OUT"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/testimonial.mp4"
