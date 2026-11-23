import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vite-plus/test";

const EXAMPLES_DIRECTORY = join(import.meta.dirname, "../../../examples");

const embedded = readdirSync(join(import.meta.dirname, "../../../content/docs/deft"), {
  recursive: true,
  withFileTypes: true,
})
  .filter((entry) => entry.name.endsWith(".mdx"))
  .flatMap((entry) => {
    return [
      ...readFileSync(join(entry.parentPath, entry.name), "utf8").matchAll(
        /<Example path="([^"]+)"[^>]*\/>/gu,
      ),
    ].map(([, path = ""]) => path);
  });

const existing = readdirSync(EXAMPLES_DIRECTORY, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.name.endsWith(".tsx"))
  .map(
    (entry) =>
      `${entry.parentPath.slice(EXAMPLES_DIRECTORY.length + 1)}/${entry.name.slice(0, -4)}`,
  );

describe("Deft examples", () => {
  it("should embed only examples that exist", () => {
    expect(embedded.filter((path) => !existing.includes(path))).toEqual([]);
  });

  it("should embed every example exactly once", () => {
    expect(
      existing.filter((path) => embedded.filter((item) => item === path).length !== 1),
    ).toEqual([]);
  });
});
