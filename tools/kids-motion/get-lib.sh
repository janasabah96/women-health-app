#!/bin/sh
# Downloads the motion-tracking library and models into lib/ (about 24 MB, not kept in git).
# Pinned to 0.10.21 on purpose: 1.5.0 sends usage logs to Google, which a kids' game must not do.
set -e
cd "$(dirname "$0")"; mkdir -p lib; t=$(mktemp -d)
curl -fsSL https://registry.npmjs.org/@mediapipe/tasks-vision/-/tasks-vision-0.10.21.tgz | tar xz -C "$t"
sed '/sourceMappingURL/d' "$t/package/vision_bundle.mjs" > lib/vision.js
cp "$t/package/wasm/vision_wasm_internal.js" "$t/package/wasm/vision_wasm_internal.wasm" lib/
curl -fsSL -o lib/pose_lite.task https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task
curl -fsSL -o lib/hand.task https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task
curl -fsSL https://registry.npmjs.org/three/-/three-0.170.0.tgz | tar xz -C "$t" package/build/three.module.min.js
cp "$t/package/build/three.module.min.js" lib/three.js
rm -r "$t"; ls -l lib
