import { afterAll, describe, expect, it } from "bun:test";

import { createTestDatabase, insertTestProject } from "../../../testing";
import { findSourceMaps } from "./find-source-maps";
import { prepareSourceMap } from "./prepare-source-map";
import { saveSourceMaps } from "./save-source-maps";

const { client, database } = createTestDatabase();

afterAll(() => client.close());

describe("findSourceMaps", () => {
  it("should find the maps of the requested files in one version of the project", async () => {
    const projectId = await insertTestProject(database);
    const save = (version: string, file: string) =>
      saveSourceMaps({
        database,
        projectId,
        version,
        prepared: [prepareSourceMap({ content: new Uint8Array(1), file, projectId })],
      });
    const { rows } = await save("1.0.0", "~/app.js");
    await save("1.0.0", "~/vendor.js");
    await save("2.0.0", "~/app.js");

    expect(
      await findSourceMaps(database, { projectId, version: "1.0.0", files: ["~/app.js"] }),
    ).toEqual([{ file: "~/app.js", storageKey: rows[0]?.storageKey ?? "" }]);
  });
});
