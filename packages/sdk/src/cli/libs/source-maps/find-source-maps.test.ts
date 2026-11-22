import { mkdir, mkdtemp, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterAll, beforeAll, describe, expect, it } from "vite-plus/test";

import { findSourceMaps } from "./find-source-maps";

let root: string;

describe("findSourceMaps", () => {
  beforeAll(async () => {
    root = await mkdtemp(join(tmpdir(), "openperf-source-maps-"));
    await mkdir(join(root, "dist", "assets"), { recursive: true });
    await mkdir(join(root, "dist", "node_modules", "dep"), { recursive: true });
    await mkdir(join(root, "shared"));
    await writeFile(join(root, "dist", "assets", "app.js.map"), "{}");
    await writeFile(join(root, "shared", "vendor.js.map"), "{}");
    await symlink(
      join(root, "shared", "vendor.js.map"),
      join(root, "dist", "assets", "vendor.js.map"),
    );
    await writeFile(join(root, "dist", "node_modules", "dep", "index.js.map"), "{}");
  });

  afterAll(async () => {
    await rm(root, { force: true, recursive: true });
  });

  it("should find maps and linked maps outside node_modules", async () => {
    const files = await findSourceMaps(join(root, "dist"));

    expect(files.map((file) => file.path)).toEqual(["assets/app.js.map", "assets/vendor.js.map"]);
  });
});
