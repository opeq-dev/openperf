#!/bin/sh
set -eu

REPOSITORY="https://github.com/opeq-dev/openperf"
RELEASES_API="${OPENPERF_RELEASES_API:-https://api.github.com/repos/opeq-dev/openperf/releases?per_page=30}"
INSTALL_DIR="${OPENPERF_INSTALL_DIR:-/usr/local/bin}"
CHECKSUMS="openperf-setup-checksums.txt"

fail() {
  echo "error: $*" >&2
  exit 1
}

command -v curl >/dev/null 2>&1 || fail "curl is required"
[ "$(uname -s)" = Linux ] || fail "OpenPerf runs on a Linux server, and this is $(uname -s)"

case "$(uname -m)" in
  x86_64 | amd64) asset="openperf-setup-linux-x64" ;;
  aarch64 | arm64) asset="openperf-setup-linux-arm64" ;;
  *) fail "unsupported CPU: $(uname -m)" ;;
esac

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

if [ -n "${OPENPERF_VERSION:-}" ]; then
  base="$REPOSITORY/releases/download/v$OPENPERF_VERSION"
else
  echo "Finding the latest OpenPerf release..."
  curl -fsSL "$RELEASES_API" -o "$tmp/releases.json" || fail "could not read $RELEASES_API"

  base="$(awk -v name="/$asset\"" '
    /"tag_name":/ { stack = ($0 ~ /"v[0-9]/) }
    /"(draft|prerelease)": *true/ { stack = 0 }
    stack && /"browser_download_url":/ && index($0, name) {
      gsub(/.*"browser_download_url": *"|\/[^\/]*".*/, "")
      print
      exit
    }
  ' "$tmp/releases.json")"
  [ -n "$base" ] || fail "no release with $asset found"
fi

echo "Downloading $asset ${base##*/}..."
curl -fsSL "$base/$asset" -o "$tmp/$asset" || fail "could not download $base/$asset"
curl -fsSL "$base/$CHECKSUMS" -o "$tmp/$CHECKSUMS" || fail "could not download $base/$CHECKSUMS"

expected="$(awk -v name="$asset" '$2 == name || $2 == "*" name { print $1 }' "$tmp/$CHECKSUMS")"
if command -v sha256sum >/dev/null 2>&1; then
  actual="$(sha256sum "$tmp/$asset" | cut -d' ' -f1)"
else
  actual="$(shasum -a 256 "$tmp/$asset" | cut -d' ' -f1)"
fi
[ -n "$expected" ] || fail "$CHECKSUMS has no entry for $asset"
[ "$actual" = "$expected" ] || fail "checksum mismatch, nothing was installed"

chmod 755 "$tmp/$asset"
if [ -w "$INSTALL_DIR" ]; then
  mv "$tmp/$asset" "$INSTALL_DIR/openperf-setup"
elif command -v sudo >/dev/null 2>&1; then
  sudo mv "$tmp/$asset" "$INSTALL_DIR/openperf-setup"
else
  fail "cannot write to $INSTALL_DIR: run as root, or set OPENPERF_INSTALL_DIR"
fi
echo "Installed openperf-setup ${base##*/} to $INSTALL_DIR"

unset OPENPERF_VERSION
if (: </dev/tty) 2>/dev/null; then
  exec "$INSTALL_DIR/openperf-setup" init "$@" </dev/tty
elif [ "$#" -gt 0 ]; then
  exec "$INSTALL_DIR/openperf-setup" init "$@"
fi
echo "Next: openperf-setup init"