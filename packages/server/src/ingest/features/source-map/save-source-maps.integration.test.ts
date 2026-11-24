import { afterAll, describe, expect, it } from "bun:test";

import { createTestDatabase, insertTestProject } from "../../../testing";
import { findSourceMaps } from "./find-source-maps";
import { prepareSourceMap } from "./prepare-source-map";
import { saveSourceMaps } from "./save-source-maps";

const { client, database } = createTestDatabase();

afterAll(() => client.close());

const prepare = (projectId: string, file: string) =>
  prepareSourceMap({ content: new TextEncoder().encode(file), file, projectId });

describe("saveSourceMaps", () => {
  it("should store new maps and replace the map of a file uploaded again", async () => {
    const projectId = await insertTestProject(database);
    const first = await saveSourceMaps({
      database,
      projectId,
      version: "1.0.0",
      prepared: [prepare(projectId, "~/app.js"), prepare(projectId, "~/vendor.js")],
    });
    const replacement = prepare(projectId, "~/app.js");
    const second = await saveSourceMaps({
      database,
      projectId,
      version: "1.0.0",
      prepared: [replacement],
    });

    expect(first.replaced).toEqual([]);
    expect(second.replaced).toEqual([
      first.rows.find((row) => row.file === "~/app.js")?.storageKey ?? "",
    ]);
    expect(
      (
        await findSourceMaps(database, {
          projectId,
          version: "1.0.0",
          files: ["~/app.js", "~/vendor.js"],
        })
      ).toSorted((left, right) => left.file.localeCompare(right.file)),
    ).toEqual([
      { file: "~/app.js", storageKey: replacement.storageKey },
      {
        file: "~/vendor.js",
        storageKey: first.rows.find((row) => row.file === "~/vendor.js")?.storageKey ?? "",
      },
    ]);
  });
});
