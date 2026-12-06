#!/usr/bin/env bash
# Packs dist/ for a Cloudflare static upload (Workers assets): every screen gets its own
# <route>/index.html copy of the app page, so opening or reloading /cycle, /welcome… works
# without server rewrites. Run after `npx expo export -p web --output-dir dist`.
set -euo pipefail
cd "$(dirname "$0")/.."
out=build-cloudflare
rm -rf "$out" girlycare-cloudflare.zip
cp -r dist "$out"
rm -f "$out/_redirects"
for f in src/app/*.tsx; do
  r=$(basename "$f" .tsx)
  case "$r" in index|+*|_*) continue ;; esac
  mkdir -p "$out/$r" && cp dist/index.html "$out/$r/index.html"
done
cp dist/index.html "$out/404.html"
(cd "$out" && zip -qr ../girlycare-cloudflare.zip .)
echo "girlycare-cloudflare.zip ready"
