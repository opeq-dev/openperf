import { recordLogs } from "@openperf/server/logging/testing";
import { describe, expect, it } from "vite-plus/test";

import { authLogger } from "./auth-logger";

describe("authLogger", () => {
  it("should log a better-auth error with its details", () => {
    const readLogs = recordLogs();

    authLogger.log("error", "Failed to run background task:", new Error("db down"), { attempt: 1 });

    expect(readLogs()).toMatchObject([
      {
        level: "error",
        module: "auth",
        msg: "Failed to run background task:",
        err: { message: "db down" },
        details: [{ attempt: 1 }],
      },
    ]);
  });

  it("should log an error passed as the message", () => {
    const readLogs = recordLogs();

    authLogger.log("error", new Error("db down"));

    expect(readLogs()).toMatchObject([
      {
        msg: "db down",
        err: { message: "db down" },
      },
    ]);
  });
});
