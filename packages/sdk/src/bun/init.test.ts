import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { type OtlpReceiver, runProcess, startOtlpReceiver } from "../server/libs/testing";

let receiver: OtlpReceiver;

const toPath = (path: string) => fileURLToPath(new URL(path, import.meta.url));

const runBun = (args: string[]) => {
  return runProcess({
    args: ["--preload", toPath("libs/testing/fixtures/instrument.ts"), ...args],
    command: process.execPath,
    env: { OPENPERF_DSN: receiver.dsn },
  });
};

const rejectFixture = toPath("../server/libs/testing/fixtures/reject.mjs");

describe.concurrent("init", () => {
  beforeAll(async () => {
    receiver = await startOtlpReceiver();
  });

  afterAll(() => {
    receiver.close();
  });

  it("should trace an ESM app started with --preload end to end", async () => {
    const { code } = await runBun([toPath("libs/testing/fixtures/app.ts")]);

    const { logErrors, spans } = await receiver.readExport();
    const client = spans.find((span) => span.kind === "client" && span.urlPath === "/users/1");
    const server = spans.find((span) => span.kind === "server" && span.urlPath === "/users/1");

    expect(code).toBe(0);
    expect(server).toMatchObject({
      httpRoute: "/users/:id",
      name: "GET /users/:id",
      parentSpanId: client?.spanId,
      traceId: client?.traceId,
    });
    expect(server?.resourceAttributes).toMatchObject({ "process.runtime.name": "bun" });
    expect(
      spans.filter(
        (span) =>
          span.kind === "internal" &&
          span.name.startsWith("request handler") &&
          span.httpRoute === "/users/:id",
      ),
    ).toHaveLength(1);
    expect(logErrors.find((error) => error.message === "profile is incomplete")).toMatchObject({
      transaction: "GET /users/:id",
    });
  });

  it("should record one server span per request after bun --hot runs the app again", async () => {
    const dir = await mkdtemp(join(tmpdir(), "openperf-hot-"));
    try {
      const app = join(dir, "app.ts");
      await writeFile(app, `import ${JSON.stringify(toPath("libs/testing/fixtures/hot.ts"))};\n`);

      await runBun(["--hot", app]);

      const { spans } = await receiver.readExport();

      expect(
        spans.filter((span) => span.urlPath === "/hot" && span.kind === "server"),
      ).toHaveLength(1);
    } finally {
      await rm(dir, { force: true, recursive: true });
    }
  });

  it("should record an unhandled rejection and keep running with exit code 1", async () => {
    const result = await runBun([rejectFixture, "queue failed"]);

    const { logErrors } = await receiver.readExport();

    expect(result).toEqual({ code: 1, signal: null, stdout: "alive\n" });
    expect(logErrors.find((error) => error.message === "queue failed")).toMatchObject({
      handled: false,
    });
  });

  it("should record an unhandled rejection and leave the exit code to the app when it has its own handler", async () => {
    const result = await runBun([rejectFixture, "cache failed", "own-handler"]);

    const { logErrors } = await receiver.readExport();

    expect(result).toEqual({ code: 0, signal: null, stdout: "alive\n" });
    expect(logErrors.find((error) => error.message === "cache failed")).toMatchObject({
      handled: false,
    });
  });

  it("should send every unhandled rejection that Bun reports after a beforeExit", async () => {
    const result = await runBun([rejectFixture, "shutdown failed", "before-exit"]);

    const { logErrors } = await receiver.readExport();

    expect(result).toEqual({ code: 1, signal: null, stdout: "alive\n" });
    expect(
      logErrors
        .filter((error) => error.message?.startsWith("shutdown failed"))
        .map(({ handled, message }) => ({ handled, message })),
    ).toEqual([
      { handled: false, message: "shutdown failed 1" },
      { handled: false, message: "shutdown failed 2" },
    ]);
  });

  it("should leave unhandled rejections to the uncaught exception handler when the mode is set by a flag", async () => {
    const { code } = await runBun([
      "--unhandled-rejections=throw",
      rejectFixture,
      "mailer failed",
      "keep-alive",
    ]);

    const { logErrors } = await receiver.readExport();

    expect(code).toBe(1);
    expect(logErrors.filter((error) => error.message === "mailer failed")).toHaveLength(1);
  });
});
