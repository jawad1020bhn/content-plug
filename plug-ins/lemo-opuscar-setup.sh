#!/usr/bin/env bash
# Install the Lemo Opuscar core runtime inside this repository.
#
# Lemo's package markers are matched so `setup.sh` recognises the install, while
# its Playwright download is replaced by the repository's @sparticuz/chromium
# build: this sandbox cannot reach cdn.playwright.dev. The wrapper also enables
# the bundled SwiftShader Vulkan driver, so Canvas 2D and WebGL styles run headless.
set -euo pipefail
root=$(cd -- "$(dirname -- "$0")/.." && pwd)
lib="$root/plug-ins/lemo-opuscar"
toolkit="$root/plug-ins/toolkit"

if [[ ! -f "$lib/AGENTS.md" ]]; then
  git -C "$root" submodule update --init --checkout --depth 1 -- plug-ins/lemo-opuscar
fi
if [[ ! -f "$toolkit/node_modules/@sparticuz/chromium/bin/chromium.br" ]]; then
  npm ci --prefix "$toolkit" --no-audit --no-fund
fi
command -v node >/dev/null || { echo "node 20+ is required" >&2; exit 1; }
command -v python3 >/dev/null || { echo "python 3.11+ is required" >&2; exit 1; }
python3 -c 'import sys; raise SystemExit(sys.version_info < (3, 11))' || {
  echo "python 3.11+ is required" >&2; exit 1;
}

npm ci --prefix "$lib" --no-audit --no-fund
if [[ ! -x "$lib/.venv/bin/python" ]]; then
  python3 -m venv "$lib/.venv"
fi
"$lib/.venv/bin/python" -m pip install --quiet --disable-pip-version-check -r "$lib/requirements.txt"

# Match the content markers written by Lemo's setup.sh, so it recognises this
# installation and does not try to install a second copy or a browser.
(
  cd "$lib"
  cat package.json package-lock.json | cksum | cut -d' ' -f1 > node_modules/.lemo-ok
  req_sig=$(cat requirements.txt | cksum | cut -d' ' -f1)
  py_ver=$(.venv/bin/python -V 2>&1 | cut -d. -f1,2)
  printf '%s-%s\n' "$req_sig" "$py_ver" > .venv/.lemo-core
)

# Inflate the browser and its bundled software graphics stack into Lemo's
# ignored node_modules tree. No network access is needed here.
LIB="$lib" TOOLKIT="$toolkit" node - <<'JS'
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { execFileSync } = require('child_process');
const bin = path.join(process.env.TOOLKIT, 'node_modules/@sparticuz/chromium/bin');
const out = path.join(process.env.LIB, 'node_modules/.local-browser');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'chrome'), zlib.brotliDecompressSync(fs.readFileSync(path.join(bin, 'chromium.br'))), { mode: 0o755 });
for (const name of ['al2023.tar.br', 'swiftshader.tar.br', 'fonts.tar.br']) {
  const tar = zlib.brotliDecompressSync(fs.readFileSync(path.join(bin, name)));
  execFileSync('tar', ['-xf', '-', '-C', out], { input: tar, stdio: ['pipe', 'inherit', 'inherit'] });
}
JS

cat > "$lib/node_modules/.local-browser/fonts-local.conf" <<EOF
<?xml version="1.0"?>
<!DOCTYPE fontconfig SYSTEM "fonts.dtd">
<fontconfig>
  <dir>$lib/node_modules/.local-browser/fonts</dir>
  <cachedir>/tmp/lemo-fonts-cache</cachedir>
</fontconfig>
EOF
cat > "$lib/node_modules/.local-browser/chrome-headless-shell" <<'SH'
#!/bin/sh
# Lemo Opuscar's local Chrome/headless-shell, using the repository's
# @sparticuz/chromium build and its bundled SwiftShader Vulkan driver.
DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
export LD_LIBRARY_PATH="$DIR:$DIR/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
export VK_ICD_FILENAMES="$DIR/vk_swiftshader_icd.json"
export FONTCONFIG_PATH="$DIR"
export FONTCONFIG_FILE="fonts-local.conf"
exec "$DIR/chrome" \
  --use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader \
  --in-process-gpu --no-zygote "$@"
SH
chmod +x "$lib/node_modules/.local-browser/chrome-headless-shell"

# Seed Playwright's cache with local launchers. This makes Lemo's documented
# `sh plugin/skills/lemo-opuscar/scripts/setup.sh deps` a harmless no-op for the
# browser step instead of attempting the blocked CDN download.
read -r chromium_rev ffmpeg_rev < <(node - "$lib" <<'JS'
const path = require('path');
const browsers = require(path.join(process.argv[2], 'node_modules/playwright-core/browsers.json')).browsers;
const rev = name => browsers.find(b => b.name === name)?.revision;
console.log(rev('chromium-headless-shell'), rev('ffmpeg'));
JS
)
cache="${PLAYWRIGHT_BROWSERS_PATH:-$HOME/.cache/ms-playwright}"
mkdir -p "$cache/chromium_headless_shell-$chromium_rev/chrome-headless-shell-linux64" "$cache/ffmpeg-$ffmpeg_rev"
cat > "$cache/chromium_headless_shell-$chromium_rev/chrome-headless-shell-linux64/chrome-headless-shell" <<SH
#!/bin/sh
exec "$lib/node_modules/.local-browser/chrome-headless-shell" "\$@"
SH
cat > "$cache/ffmpeg-$ffmpeg_rev/ffmpeg-linux" <<SH
#!/bin/sh
if [ -x "$root/.venv/bin/ffmpeg" ]; then exec "$root/.venv/bin/ffmpeg" "\$@"; fi
exec ffmpeg "\$@"
SH
chmod +x "$cache/chromium_headless_shell-$chromium_rev/chrome-headless-shell-linux64/chrome-headless-shell" \
  "$cache/ffmpeg-$ffmpeg_rev/ffmpeg-linux"
touch "$cache/chromium_headless_shell-$chromium_rev/INSTALLATION_COMPLETE" \
  "$cache/ffmpeg-$ffmpeg_rev/INSTALLATION_COMPLETE"

printf 'Lemo Opuscar core ready: %s\n' "$lib"
printf 'Browser: PLAYWRIGHT_CHROME=%s\n' "$lib/node_modules/.local-browser/chrome-headless-shell"
printf 'LIB=%s\n' "$lib"