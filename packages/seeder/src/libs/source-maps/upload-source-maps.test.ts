import { describe, expect, it, vi } from "bun:test";

import type { S3Client } from "bun";

import { buildScenario } from "../build-scenario";
import { createUnreachableDatabase } from "../testing";
import { uploadSourceMaps } from "./upload-source-maps";

describe("uploadSourceMaps", () => {
  it("should delete an uploaded map whose record cannot be saved", async () => {
    const storage = {
      write: vi.fn<S3Client["write"]>(() => Promise.resolve(1)),
      delete: vi.fn<S3Client["delete"]>(() => Promise.resolve()),
    };
    const scenario = {
      ...buildScenario({ volume: 1, platform: "browser" }),
      releases: [{ version: "1.0.0", releaseVersion: "1.0.0", deployedAt: new Date() }],
    };

    await expect(
      uploadSourceMaps({
        database: createUnreachableDatabase(),
        projectId: crypto.randomUUID(),
        scenario,
        storage,
      }),
    ).rejects.toThrow();
    expect(storage.delete).toHaveBeenCalledWith(storage.write.mock.calls[0]?.[0]);
  });
});
