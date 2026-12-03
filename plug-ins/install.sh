#!/usr/bin/env bash
# Fetch pinned upstream tools without running their install scripts.
set -euo pipefail
base=$(cd -- "$(dirname -- "$0")" && pwd)
while read -r repo rev required; do
  name=${repo##*/}
  out="$base/$name"
  if [[ -f "$out/.installed-$rev" && -f "$out/$required" ]]; then
    continue
  fi
  if [[ -e "$out" ]]; then
    printf 'Move %s aside before installing pinned %s.\n' "$out" "$rev" >&2
    exit 1
  fi
  stage=$(mktemp -d "$base/.install-$name.XXXXXX")
  trap 'rm -rf -- "$stage"' EXIT
  curl --fail --silent --show-error --location --retry 2 \
    "https://codeload.github.com/$repo/tar.gz/$rev" | tar -xz --strip-components=1 -C "$stage"
  test -f "$stage/LICENSE" && test -f "$stage/$required" || {
    printf 'Incomplete upstream archive for %s.\n' "$repo" >&2
    exit 1
  }
  touch "$stage/.installed-$rev"
  mv -T -- "$stage" "$out"
  trap - EXIT
done <<'PINS'
heygen-com/hyperframes 15fdd4225cb30f691b3289c6daf729fe6f20f7c6 skills/hyperframes/SKILL.md
Tejashmakwana/motionmaxxing 8c8ec0f2a6f6c9a0da15cd24f7b1298ab298368c runtime/motion.js
PINS
