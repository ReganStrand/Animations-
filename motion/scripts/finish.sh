#!/usr/bin/env bash
# Render and finish the Quiet Modern pieces.
#   out/title-card.mp4        H.264 delivery/preview (graded: halation + grain)
#   out/title-card-master.mov ProRes 422 HQ master of the same, for Resolve
#   out/lower-third.mov       ProRes 4444 with alpha, drop straight onto a Resolve timeline
#   out/lower-third-preview.mp4  the lower third over black, for quick review
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p out

npx remotion render TitleCard out/title-raw.mov --codec=prores --prores-profile=hq --log=error

# Film finish, applied after the type so the type sits *in* the image rather than on top of it:
#  1. light temporal denoise to clean residual path-tracing noise from the plate
#  2. halation: bright areas bloom warm, the way film's red layer scatters around highlights
#  3. luma-only grain, regenerated every frame
FINISH="hqdn3d=1.5:1.2:4:3,split[base][hl];\
[hl]lutyuv=y='if(gt(val,150),(val-150)*2.4,0)':u=128:v=128,gblur=sigma=18,\
colorchannelmixer=rr=1.0:gg=0.5:bb=0.22[glow];\
[base][glow]blend=all_mode=screen:all_opacity=0.4,format=yuv422p10le,noise=c0s=6:c0f=t+u"

ffmpeg -loglevel error -y -i out/title-raw.mov -filter_complex "$FINISH" \
  -c:v prores_ks -profile:v 3 -pix_fmt yuv422p10le out/title-card-master.mov
ffmpeg -loglevel error -y -i out/title-card-master.mov \
  -c:v libx264 -preset slow -crf 14 -pix_fmt yuv420p -movflags +faststart out/title-card.mp4
rm -f out/title-raw.mov

npx remotion render LowerThird out/lower-third.mov --codec=prores --prores-profile=4444 \
  --pixel-format=yuva444p10le --image-format=png --log=error
ffmpeg -loglevel error -y -f lavfi -i color=c=0x0A0A0B:s=1920x1080:r=24 -i out/lower-third.mov \
  -filter_complex "[0][1]overlay=shortest=1" -c:v libx264 -crf 16 -pix_fmt yuv420p out/lower-third-preview.mp4

ffprobe -v error -select_streams v:0 -show_entries stream=pix_fmt -of csv=p=0 out/lower-third.mov \
  | grep -q "yuva" && echo "lower-third.mov: alpha OK" || { echo "lower-third.mov has no alpha" >&2; exit 1; }
ls -lh out/
