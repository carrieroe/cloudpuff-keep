#!/bin/sh
# Builds dist/cloudpuff-keep-linux.tar.gz (used by blue-ci-cd.yml).
# Usage: sh tools/linux/build.sh [version]
set -eu
cd "$(dirname "$0")/../.."
name="cloudpuff-keep-${1:-dev}"
stage="$(mktemp -d)"
mkdir -p dist "$stage/$name/game"
cp -r index.html icon.png js "$stage/$name/game/"
cp README.md "$stage/$name/"
cp tools/linux/cloudpuff-keep "$stage/$name/cloudpuff-keep"
chmod 755 "$stage/$name/cloudpuff-keep"
tar -C "$stage" -czf dist/cloudpuff-keep-linux.tar.gz "$name"
tar -tzf dist/cloudpuff-keep-linux.tar.gz
