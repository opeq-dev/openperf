import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { diag } from "@opentelemetry/api";
import { afterAll, beforeAll, describe, expect, it, vi } from "vite-plus/test";

import { warmUpModules } from "./warm-up-modules";

let root: string;

const writeModule = async (name: string, source: string) => {
  await mkdir(join(root, "node_modules", name), { recursive: true });
  await writeFile(join(root, "node_modules", name, "index.js"), source);
};

describe("warmUpModules", () => {
  beforeAll(async () => {
    root = await mkdtemp(join(tmpdir(), "openperf-warm-up-"));
    await writeModule("loaded", "globalThis.openperfWarmUpLoaded = true;");
    await writeModule("broken", "throw new Error('missing peer');");
  });

  afterAll(async () => {
    await rm(root, { force: true, recursive: true });
  });

  it("should load installed modules and skip missing ones without a warning", () => {
    const warn = vi.spyOn(diag, "warn");

    warmUpModules({ names: ["missing", "loaded"], root });

    expect(Reflect.get(globalThis, "openperfWarmUpLoaded")).toBe(true);
    expect(warn).not.toHaveBeenCalled();
  });

  it("should warn and keep going when a module fails to load", () => {
    const warn = vi.spyOn(diag, "warn");

    expect(() => warmUpModules({ names: ["broken", "loaded"], root })).not.toThrow();
    expect(warn).toHaveBeenCalledWith(
      "OpenPerf could not load broken to instrument it",
      expect.any(Error),
    );
  });
});
