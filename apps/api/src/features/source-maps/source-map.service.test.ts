import { afterAll, describe, expect, it, onTestFinished, vi } from "bun:test";

import { Logger } from "@nestjs/common";
import { createDatabase } from "@openperf/server/postgres";
import { S3Client } from "bun";

import { AuditService } from "../../common/audit";
import { ClickhouseConnection } from "../../common/stores";
import { createTestEnvironment } from "../../testing";
import { SourceMapService } from "./source-map.service";

const { client, database } = createDatabase({ url: "postgresql://test:test@127.0.0.1:1/test" });

afterAll(() => client.close());

describe("SourceMapService", () => {
  it("should try to delete the written maps and keep the save error when saving them fails", async () => {
    const warn = vi.spyOn(Logger.prototype, "warn").mockImplementation(() => undefined);
    onTestFinished(() => warn.mockRestore());
    const storage = new S3Client({
      bucket: "source-maps",
      endpoint: "http://127.0.0.1:1",
      accessKeyId: "test",
      secretAccessKey: "test",
    });
    const write = vi.spyOn(storage, "write").mockResolvedValue(0);
    const remove = vi.spyOn(storage, "delete");
    const error = await new SourceMapService(
      database,
      storage,
      new AuditService(new ClickhouseConnection(createTestEnvironment())),
    )
      .upload({
        projectId: "p1",
        version: "1.0.0",
        urlPrefix: "~/",
        files: [
          {
            filename: "app.js.map",
            content: Buffer.from(
              JSON.stringify({ version: 3, sources: ["app.ts"], names: [], mappings: "AAAA" }),
            ),
          },
        ],
      })
      .catch((caught: unknown) => caught);

    expect(error).toMatchObject({ code: "ERR_POSTGRES_CONNECTION_REFUSED" });
    expect(remove.mock.calls).toEqual([[write.mock.calls[0]?.[0] ?? ""]]);
    expect(warn).toHaveBeenCalledWith(
      expect.objectContaining({ err: expect.any(Error) }),
      "Could not delete a replaced source map",
    );
  });
});
