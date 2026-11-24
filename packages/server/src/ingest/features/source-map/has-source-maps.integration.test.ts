import { afterAll, describe, expect, it } from "bun:test";

import { createTestDatabase, insertTestProject } from "../../../testing";
import { hasSourceMaps } from "./has-source-maps";
import { prepareSourceMap } from "./prepare-source-map";
import { saveSourceMaps } from "./save-source-maps";

const { client, database } = createTestDatabase();

afterAll(() => client.close());

describe("hasSourceMaps", () => {
  it("should tell whether a project has uploaded any source map", async () => {
    const [withMaps, withoutMaps] = [
      await insertTestProject(database),
      await insertTestProject(database),
    ];
    await saveSourceMaps({
      database,
      projectId: withMaps,
      version: "1.0.0",
      prepared: [
        prepareSourceMap({ content: new Uint8Array(1), file: "~/app.js", projectId: withMaps }),
      ],
    });

    expect(await hasSourceMaps(database, withMaps)).toBe(true);
    expect(await hasSourceMaps(database, withoutMaps)).toBe(false);
  });
});
