#!/usr/bin/env bash
# WEB-014: prepare the engine source shared by the native and web builds.
# If source/ is missing (fresh checkout), clone upstream eZeus at the pinned
# commit and apply patches/*.patch. If source/ exists, refresh patches/ from its
# "lab" branch commits. Used by build.sh and build-web.sh.
set -euo pipefail
LAB="$(cd "$(dirname "$0")" && pwd)"
SRC="$LAB/source"
UPSTREAM=https://github.com/MaurycyLiebner/eZeus.git
BASE=4a520211138e59215c1bfde768a80faa9f37e49b   # upstream commit the patches apply to

if [ ! -d "$SRC/.git" ]; then
  echo "source/ missing: cloning upstream eZeus at ${BASE:0:7} and applying patches/"
  git clone -q "$UPSTREAM" "$SRC"
  git -C "$SRC" checkout -q -b lab "$BASE"
  git -C "$SRC" -c user.name="ZeusLab" -c user.email="zeuslab@localhost" am -q "$LAB"/patches/*.patch
else
  rm -f "$LAB"/patches/*.patch
  git -C "$SRC" format-patch -q -o "$LAB/patches" "$BASE..lab"
fi
