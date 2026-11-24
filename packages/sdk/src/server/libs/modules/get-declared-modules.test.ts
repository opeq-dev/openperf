import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { getDeclaredModules } from "./get-declared-modules";

let root: string;

const writeManifest = async (directory: string) => {
  await mkdir(directory, { recursive: true });
  await writeFile(
    join(directory, "package.json"),
    JSON.stringify({ dependencies: { express: "5.3.0" }, devDependencies: { pg: "8.16.0" } }),
  );
};

describe("getDeclaredModules", () => {
  beforeAll(async () => {
    root = await mkdtemp(join(tmpdir(), "openperf-declared-modules-"));
    await mkdir(join(root, "monorepo", "node_modules"), { recursive: true });
    await writeManifest(join(root, "monorepo", "apps", "api"));
    await writeManifest(join(root, "bundle"));
    await Promise.all(
      [
        { directory: "broken", manifest: "{oops" },
        { directory: "scalar", manifest: "null" },
      ].map(async ({ directory, manifest }) => {
        await mkdir(join(root, "monorepo", "apps", "api", "dist", directory), { recursive: true });
        await writeFile(
          join(root, "monorepo", "apps", "api", "dist", directory, "package.json"),
          manifest,
        );
      }),
    );
    await writeFile(
      join(root, "monorepo", "apps", "api", "dist", "package.json"),
      '{"type":"module"}',
    );
  });

  afterAll(async () => {
    await rm(root, { force: true, recursive: true });
  });

  it("should keep built-in modules and the packages the app declares", () => {
    expect(
      getDeclaredModules({
        names: ["express", "http", "pg", "restify"],
        root: join(root, "monorepo", "apps", "api", "src"),
      }),
    ).toEqual(["express", "http", "pg"]);
  });

  it.each([
    { what: "unreadable", directory: "broken" },
    { what: "not an object", directory: "scalar" },
  ])(
    "should read the packages declared above a nested package.json and one that is $what",
    ({ directory }) => {
      expect(
        getDeclaredModules({
          names: ["express", "http", "pg"],
          root: join(root, "monorepo", "apps", "api", "dist", directory),
        }),
      ).toEqual(["express", "http", "pg"]);
    },
  );

  it("should keep only built-in modules when the app has no node_modules", () => {
    expect(getDeclaredModules({ names: ["express", "http"], root: join(root, "bundle") })).toEqual([
      "http",
    ]);
  });
});
