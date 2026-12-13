#!/usr/bin/env bash
set -euo pipefail

RAW_OUT="${1:-_site}"
ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"

if [[ -z "$RAW_OUT" ]]; then
  echo "Error: output directory cannot be empty." >&2
  exit 1
fi

OUT_DIR="$(python3 -c 'import os, sys; print(os.path.realpath(sys.argv[1]))' "$RAW_OUT")"
REAL_ROOT="$(python3 -c 'import os, sys; print(os.path.realpath(sys.argv[1]))' "$ROOT_DIR")"
REAL_HOME="$(python3 -c 'import os, sys; print(os.path.realpath(sys.argv[1]))' "${HOME:-/}")"

case "$OUT_DIR" in
  "$REAL_ROOT"/*|/tmp/*)
    ;;
  *)
    echo "Error: refusing to clean unsafe OUT_DIR=$OUT_DIR (must be strictly inside $REAL_ROOT or /tmp)." >&2
    exit 1
    ;;
esac

if [[ "$OUT_DIR" == "/" || "$OUT_DIR" == "$REAL_HOME" || "$OUT_DIR" == "$REAL_ROOT" ]]; then
  echo "Error: refusing to remove protected path $OUT_DIR." >&2
  exit 1
fi

rm -rf "$OUT_DIR"
mkdir -p "$OUT_DIR"

cp "$REAL_ROOT/.nojekyll" "$OUT_DIR/"
if [[ -f "$REAL_ROOT/CNAME" ]]; then
  cp "$REAL_ROOT/CNAME" "$OUT_DIR/"
fi
cp "$REAL_ROOT/index.html" "$OUT_DIR/"
cp "$REAL_ROOT/slide.html" "$OUT_DIR/"
cp "$REAL_ROOT/workshop.config.js" "$OUT_DIR/"
cp "$REAL_ROOT/README.md" "$OUT_DIR/"
cp -R "$REAL_ROOT/assets" "$OUT_DIR/assets"
cp -R "$REAL_ROOT/img" "$OUT_DIR/img"
cp -R "$REAL_ROOT/samples" "$OUT_DIR/samples"

for legacy_html in \
  track1.html track2.html track3.html track4.html track5.html \
  slide_v2.html slide_track1_v2.html slide_track2_v2.html \
  slide_track3_v2.html slide_track4_v2.html slide_track5_v2.html; do
  if [[ -f "$REAL_ROOT/$legacy_html" ]]; then
    cp "$REAL_ROOT/$legacy_html" "$OUT_DIR/"
  fi
done

node -e '
const fs = require("fs");
const path = require("path");
const root = path.resolve(process.argv[1]);
const out = path.resolve(process.argv[2]);
const cfg = require(path.join(root, "workshop.config.js"));

function copySafe(relFile) {
  const src = path.resolve(root, relFile);
  const dst = path.resolve(out, relFile);
  if (!src.startsWith(root + path.sep) || !dst.startsWith(out + path.sep)) {
    throw new Error("Blocked path outside workspace: " + relFile);
  }
  fs.copyFileSync(src, dst);
}

const lines = ["- [홈](README.md)"];
for (const t of cfg.tracks) {
  if (!t.enabled) continue;
  copySafe(t.file);
  lines.push("- [" + t.label + "](" + t.file + ")");
}
if (cfg.showInstructorGuide) {
  const guide = "INSTRUCTOR_GUIDE.md";
  if (fs.existsSync(path.join(root, guide))) {
    copySafe(guide);
    lines.push("- [운영자 가이드](INSTRUCTOR_GUIDE.md)");
  }
}
fs.writeFileSync(path.join(out, "_sidebar.md"), lines.join("\n") + "\n", "utf8");
' "$REAL_ROOT" "$OUT_DIR"

echo "Staged runtime portal to $OUT_DIR"
