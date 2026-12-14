#!/usr/bin/env bash
# DIST-002: package the lab build as a self-contained macOS app: dist/ZeusLab.app
# The app holds only our program and its libraries. Player resources (their own
# Zeus + Poseidon installation and the eZeus runtime files) stay outside the app;
# per-user data (saves, settings, research logs) goes to
#   ~/Library/Application Support/ZeusLab
# Run build.sh first. Usage: bash package-mac.sh
set -euo pipefail
LAB="$(cd "$(dirname "$0")" && pwd)"
BIN="$LAB/Game/eZeus/Bin"
VERSION="0.1.0-local"
APP="$LAB/dist/ZeusLab.app"

[ -x "$BIN/eZeus" ] || { echo "Build first: bash build.sh"; exit 1; }
rm -rf "$APP"; mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"
cp "$BIN/eZeus" "$APP/Contents/MacOS/eZeus"
cp -R "$BIN/libs" "$APP/Contents/MacOS/libs"
cp "$LAB/app/ZeusLab" "$APP/Contents/MacOS/ZeusLab"
chmod +x "$APP/Contents/MacOS/ZeusLab" "$APP/Contents/MacOS/eZeus"
cp "$LAB/source/LICENSE.md" "$APP/Contents/Resources/LICENSE-eZeus-GPL3.md"
git -C "$LAB/source" log --oneline -1 > "$APP/Contents/Resources/source-commit.txt"

cat > "$APP/Contents/Info.plist" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>CFBundleName</key><string>ZeusLab</string>
  <key>CFBundleDisplayName</key><string>ZeusLab</string>
  <key>CFBundleIdentifier</key><string>com.fomoestate.zeuslab</string>
  <key>CFBundleVersion</key><string>$VERSION</string>
  <key>CFBundleShortVersionString</key><string>$VERSION</string>
  <key>CFBundleExecutable</key><string>ZeusLab</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>LSMinimumSystemVersion</key><string>12.0</string>
  <key>LSArchitecturePriority</key><array><string>arm64</string></array>
  <key>NSHighResolutionCapable</key><true/>
</dict></plist>
EOF

# Ad-hoc signature (no Developer ID available): runs on this Mac; other Macs need
# the right-click > Open step or a notarised build (see README, "Distribution").
for f in "$APP"/Contents/MacOS/libs/*.dylib "$APP/Contents/MacOS/eZeus"; do codesign -f -s - "$f" 2>/dev/null; done
codesign -f -s - "$APP" 2>/dev/null
codesign --verify --deep --strict "$APP" && echo "Signature OK (ad-hoc)"

# Self-containment check: nothing outside the app or macOS may be referenced.
if otool -L "$APP/Contents/MacOS/eZeus" "$APP"/Contents/MacOS/libs/*.dylib | grep -E "^\s+/" | grep -vE "/usr/lib/|/System/"; then
  echo "App references external libraries (above)"; exit 1
fi
if strings "$APP/Contents/MacOS/eZeus" | grep -q "$HOME"; then
  echo "Warning: program contains a path from this development machine"; fi
echo "Built $APP ($(du -sh "$APP" | cut -f1))"
