---
name: update-sdk-licenses
description: Regenerate packages/sdk/THIRD_PARTY_LICENSES.md and keep the onlyBundle list in packages/sdk/tsdown.config.ts in sync. Use when an SDK dependency is added, removed or bumped, when the SDK build fails because a dependency is bundled but not listed in onlyBundle, or when asked to update the SDK third-party licenses.
---

# Update SDK third-party licenses

`packages/sdk/THIRD_PARTY_LICENSES.md` ships in the npm package and holds the verbatim license of every third-party package the SDK bundles into `dist`. Each section is `## <name> <version>` followed by the package's license file. The file is generated, never edited by hand.

`deps.onlyBundle` in the node entry of `packages/sdk/tsdown.config.ts` lists the same packages. The build fails when it bundles a package that is not listed, so both must change together. The `cli/bin` and `browser` entries use `onlyBundle: []` and must bundle nothing.

## Steps

1. Build the SDK from the repo root: `bun run --cwd packages/sdk build`.
2. If the build fails on an unlisted bundled dependency:
   - Decide whether it should be bundled at all. A runtime dependency in `packages/sdk/package.json` `dependencies` stays external; only devDependencies and their transitive deps (and `alwaysBundle` subpaths) end up in `dist`. If the import is accidental, fix the source instead.
   - Check its license before adding it. Permissive licenses (MIT, ISC, BSD, Apache-2.0, BlueOak-1.0.0) are fine. Stop and ask the user about copyleft (GPL, LGPL, AGPL, MPL, EPL), unknown or missing licenses.
   - Add it to `onlyBundle`, keeping the list sorted, and rebuild.
3. Run `.claude/skills/update-sdk-licenses/generate.sh` from the repo root. It reads the bundled packages from the `dist` sourcemaps, writes the file with each package's license, and formats it with `oxfmt`. It prints the bundled packages.
4. Compare the printed packages with `onlyBundle`. Remove entries that are no longer bundled.
5. If the script stops with "No license file", the package keeps its license elsewhere (README section, `license` field only). Do not invent text: show the user what you found and ask how to proceed.
6. Review `git diff packages/sdk/THIRD_PARTY_LICENSES.md packages/sdk/tsdown.config.ts`. Expect only version bumps, new or removed sections, and license text changes from upstream. Flag a license type change to the user.
7. Run `bun run check`.

Commit only when the user asks, as `fix(sdk): …` or `chore(sdk): …`.
