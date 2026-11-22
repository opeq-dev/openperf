import type { S3Client } from "bun";
import { describe, expect, it, vi } from "vite-plus/test";

import type { ClickhouseConnection, Row } from "../../../platform/clickhouse";
import { cleanupProject } from "./cleanup-project";

const createClickhouse = () => ({
  read: vi.fn<(sql: string) => Promise<Row[]>>(() =>
    Promise.resolve([{ name: "logs" }, { name: "spans" }]),
  ),
  command: vi.fn<ClickhouseConnection["command"]>(() => Promise.resolve()),
});

describe("cleanupProject", () => {
  it("should delete the source maps and the telemetry of the project", async () => {
    const clickhouse = createClickhouse();
    const storage = {
      list: vi.fn<S3Client["list"]>(() =>
        Promise.resolve({ contents: [{ key: "source-maps/p1/a.map" }] }),
      ),
      delete: vi.fn<S3Client["delete"]>(() => Promise.resolve()),
    };

    await cleanupProject({ clickhouse, storage, projectId: "p1" });

    expect(storage.list).toHaveBeenCalledWith({ prefix: "source-maps/p1/" });
    expect(storage.delete).toHaveBeenCalledWith("source-maps/p1/a.map");
    expect(clickhouse.command).toHaveBeenCalledTimes(2);
    expect(clickhouse.command).toHaveBeenCalledWith(expect.stringContaining("`spans`"), {
      projectId: "p1",
    });
  });

  it("should delete the telemetry when no object storage is configured", async () => {
    const clickhouse = createClickhouse();
    await cleanupProject({ clickhouse, storage: null, projectId: "p1" });
    expect(clickhouse.command).toHaveBeenCalledTimes(2);
  });
});
