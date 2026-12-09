#!/usr/bin/env bash
# Populate the recorded source trees; optionally install the shared render runtime.
set -euo pipefail
root=$(cd -- "$(dirname -- "$0")/.." && pwd)
case "${*:-}" in
  ''|--runtime) ;;
  *) printf 'Usage: bash plug-ins/install.sh [--runtime]\n' >&2; exit 2 ;;
esac
cd "$root"
git submodule update --init --checkout --depth 1 --jobs 2 -- plug-ins/hyperframes plug-ins/motionmaxxing plug-ins/lemo-opuscar
if [[ ${1:-} == --runtime ]]; then
  npm ci --prefix "$root/plug-ins/toolkit" --no-audit --no-fund
  bash "$root/plug-ins/lemo-opuscar-setup.sh"
fi
