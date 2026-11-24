#!/usr/bin/env bash
set -euo pipefail

root=$(git rev-parse --show-toplevel)
sdk="$root/packages/sdk"
out="$sdk/THIRD_PARTY_LICENSES.md"

shopt -s nullglob
maps=("$sdk"/dist/*.map "$sdk"/dist/*/*.map)
if [ ${#maps[@]} -eq 0 ]; then
  echo "No sourcemaps in packages/sdk/dist. Run: bun run --cwd packages/sdk build" >&2
  exit 1
fi

packages=$(cat "${maps[@]}" \
  | grep -oE 'node_modules/\.bun/[^/"]+/node_modules/(@[^/"]+/)?[^/"]+' \
  | sort -u \
  | awk -F 'node_modules/' '{ print $NF "\t" $0 }' \
  | sort \
  | cut -f2)

{
  echo "@openperf/sdk bundles the following third-party code into dist."
  while read -r path; do
    dir="$root/$path"
    license=$(ls "$dir" | grep -iE '^(licen[cs]e|copying)(\.[a-z]+)?$' | sort | head -1 || true)
    if [ -z "$license" ]; then
      echo "No license file in $dir" >&2
      exit 1
    fi
    printf '\n## %s %s\n\n' "$(jq -r .name "$dir/package.json")" "$(jq -r .version "$dir/package.json")"
    awk 'NF { for (; blank > 0; blank--) print ""; print; next } { blank++ }' "$dir/$license"
  done <<< "$packages"
} > "$out"

cd "$root"
bun run oxfmt packages/sdk/THIRD_PARTY_LICENSES.md > /dev/null

echo "Bundled packages:"
sed -E 's#.*/node_modules/##' <<< "$packages"
