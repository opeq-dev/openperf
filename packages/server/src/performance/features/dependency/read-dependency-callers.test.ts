import { describe, expect, it } from "vite-plus/test";

import { createReadStub } from "../../libs/testing";
import { readDependencyCallers } from "./read-dependency-callers";

const readCaller = (fields: Record<string, unknown>) =>
  readDependencyCallers({
    read: createReadStub(() => [
      {
        caller: "GET /cart",
        caller_op: "http.server",
        caller_platform: "server",
        calls: "10",
        ...fields,
      },
    ]).read,
    where: { sql: "1", parameters: {} },
  });

describe("readDependencyCallers", () => {
  it("should average calls per traced transaction", async () => {
    expect((await readCaller({ traces: "4" }))[0]?.perTransaction).toBe(2.5);
  });

  it("should avoid dividing by zero when no trace was counted", async () => {
    expect((await readCaller({ traces: "0", caller_platform: "tv" }))[0]).toMatchObject({
      perTransaction: 0,
      platform: "unknown",
    });
  });
});
