#!/usr/bin/env bash
set -euo pipefail
base=$1
mkdir -p "$base"
while read -r repo rev; do
  out="$base/${repo##*/}"
  if [[ -f "$out/.installed-$rev" ]]; then continue; fi
  mkdir -p "$out"
  curl -fLs "https://codeload.github.com/$repo/tar.gz/$rev" | tar xz -C "$out" --strip-components=1
  touch "$out/.installed-$rev"
done <<'PINS'
heygen-com/hyperframes 15fdd4225cb30f691b3289c6daf729fe6f20f7c6
Tejashmakwana/motionmaxxing 8c8ec0f2a6f6c9a0da15cd24f7b1298ab298368c
PINS
