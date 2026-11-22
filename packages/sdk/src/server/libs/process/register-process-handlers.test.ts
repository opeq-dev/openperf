import { createServer } from "node:http";
import { fileURLToPath } from "node:url";

import { afterAll, beforeAll, describe, expect, it } from "vite-plus/test";

import { EXIT_FLUSH_TIMEOUT_MS } from "../../constants";
import { listenLocally, type OtlpReceiver, runProcess, startOtlpReceiver } from "../testing";

let receiver: OtlpReceiver;

const runFixture = (scenario: string, dsn = receiver.dsn) => {
  return runProcess({
    args: [fileURLToPath(new URL("../testing/fixtures/exit.ts", import.meta.url)), scenario],
    command: process.execPath,
    env: { OPENPERF_DSN: dsn },
  });
};

describe.concurrent("registerProcessHandlers", () => {
  beforeAll(async () => {
    receiver = await startOtlpReceiver();
  });

  afterAll(() => {
    receiver.close();
  });

  it.each([
    {
      exit: "end with the signal",
      when: "the app has no handler",
      scenario: "signal",
      exited: { code: null, signal: "SIGTERM", stdout: "" },
    },
    {
      exit: "end with the signal",
      when: "only signal-exit listens besides the SDK",
      scenario: "signal-exit",
      exited: { code: null, signal: "SIGTERM", stdout: "exit hook\n" },
    },
    {
      exit: "leave the exit to the app",
      when: "the app handles SIGTERM itself",
      scenario: "app-signal-handler",
      exited: { code: 0, signal: null, stdout: "" },
    },
  ])(
    "should send buffered spans and $exit when SIGTERM arrives and $when",
    async ({ scenario, exited }) => {
      const result = await runFixture(scenario);

      const { spans } = await receiver.readExport();

      expect(result).toEqual(exited);
      expect(spans.find((span) => span.name === `before ${scenario}`)).toBeDefined();
    },
  );

  it("should exit with code 1 after a crash when the only other handler belongs to another error SDK", async () => {
    const result = await runFixture("error-handler-sdk");

    const { logErrors } = await receiver.readExport();

    expect(result).toEqual({ code: 1, signal: null, stdout: "" });
    expect(logErrors.find((error) => error.message === "crash in error-handler-sdk")).toBeDefined();
  });

  it("should record a crash and keep running when the app has its own handler", async () => {
    const result = await runFixture("app-error-handler");

    const { logErrors } = await receiver.readExport();

    expect(result).toEqual({ code: 0, signal: null, stdout: "still running\n" });
    expect(logErrors.find((error) => error.message === "crash in app-error-handler")).toMatchObject(
      { handled: false },
    );
  });

  it.each([
    { when: "the app has no handler", scenario: "crash" },
    { when: "the only other handler belongs to a domain", scenario: "domain" },
  ])("should print and send a crash and exit with code 1 when $when", async ({ scenario }) => {
    const result = await runFixture(scenario);

    const { logErrors } = await receiver.readExport();

    expect(result).toEqual({ code: 1, signal: null, stdout: `printed crash in ${scenario}\n` });
    expect(logErrors.find((error) => error.message === `crash in ${scenario}`)).toMatchObject({
      handled: false,
    });
  });

  it("should exit with code 1 once the flush timeout passes when ingest does not answer", async () => {
    const server = createServer(() => undefined);
    const url = await listenLocally(server);
    const startedAt = performance.now();

    const result = await runFixture("crash", `http://opf_test@${url.host}/ingest`);

    server.closeAllConnections();
    server.close();
    expect(result).toEqual({ code: 1, signal: null, stdout: "printed crash in crash\n" });
    expect(performance.now() - startedAt).toBeGreaterThanOrEqual(EXIT_FLUSH_TIMEOUT_MS);
  });

  it("should send errors captured in beforeExit after the first round", async () => {
    const result = await runFixture("before-exit");

    const { logErrors } = await receiver.readExport();

    expect(result).toEqual({ code: 0, signal: null, stdout: "" });
    expect(
      logErrors.filter((error) => error.message?.startsWith("late ")).map((error) => error.message),
    ).toEqual(["late 1", "late 2"]);
  });
});
