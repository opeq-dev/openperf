import { DrizzleQueryError } from "drizzle-orm";
import { describe, expect, it } from "vite-plus/test";

import { assignLogContext } from "./assign-log-context";
import { recordLogs } from "./libs/testing";
import { logger } from "./logger";
import { withLogContext } from "./with-log-context";

describe("logger", () => {
  it("should redact the query values and row details of a logged error", () => {
    const readLogs = recordLogs();
    const failure = Object.assign(
      new DrizzleQueryError('insert into "users" ("email") values ($1)', ["ada@example.com"]),
      { detail: "Key (email)=(ada@example.com) already exists." },
    );

    logger.error({ err: failure }, "Insert failed");

    expect(readLogs()[0]).toMatchObject({ err: { params: "[REDACTED]", detail: "[REDACTED]" } });
    expect(JSON.stringify(readLogs())).not.toContain("ada@example.com");
  });

  it("should add the log context to records written inside it", async () => {
    const readLogs = recordLogs();

    await withLogContext({ requestId: "r1" }, async () => {
      await Promise.resolve();
      assignLogContext({ projectId: "p1" });
      logger.child({ module: "ingest-deduplication" }).warn("Duplicate check failed");
    });
    logger.info("Outside");

    const [inside, outside] = readLogs();

    expect(inside).toMatchObject({
      module: "ingest-deduplication",
      requestId: "r1",
      projectId: "p1",
    });
    expect(outside).not.toHaveProperty("requestId");
  });
});
