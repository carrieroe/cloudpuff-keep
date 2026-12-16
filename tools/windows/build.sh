#!/bin/sh
# Builds dist/CloudpuffKeep.exe on Linux with Mono's C# compiler (used by blue-ci-cd.yml).
# Usage: sh tools/windows/build.sh [version]     for example 1.2.3 or v1.2.3
set -eu
cd "$(dirname "$0")/../.."
version="${1:-0.0.0}"; version="${version#v}"; version="${version%%-*}"
echo "$version" | grep -Eq '^[0-9]+\.[0-9]+\.[0-9]+$' || { echo "Not a version like 1.2.3: $version" >&2; exit 1; }
mkdir -p dist
src="$(mktemp -d)/Launcher.cs"
sed "s/Version(\"[0-9.]*\")/Version(\"$version.0\")/" tools/windows/Launcher.cs > "$src"
set -- /resource:index.html,game/index.html /resource:icon.png,game/icon.png
for f in js/*.js; do set -- "$@" "/resource:$f,game/$f"; done
# Compile against the real .NET Framework 4.5 API. Mono's own libraries have extra methods that
# Windows lacks, and using one would only fail on the player's computer.
api=/usr/lib/mono/4.5-api
test -f "$api/mscorlib.dll"
csc /nologo /noconfig /nostdlib+ /target:winexe /optimize+ /platform:anycpu /out:dist/CloudpuffKeep.exe \
  /win32icon:tools/windows/icon.ico /reference:"$api/mscorlib.dll" /reference:"$api/System.dll" \
  /reference:"$api/System.Windows.Forms.dll" "$@" "$src"
# Refuse to ship something that is not a Windows executable.
od -An -tx1 -N 2 dist/CloudpuffKeep.exe | grep -q '4d 5a'
ls -l dist/CloudpuffKeep.exe
