import { fileURLToPath } from "node:url";

import { afterAll, beforeAll, describe, expect, it } from "vite-plus/test";

import { type OtlpReceiver, runProcess, startOtlpReceiver } from "../../../server/libs/testing";

const toPath = (path: string) => fileURLToPath(new URL(path, import.meta.url));

let receiver: OtlpReceiver;

describe("BunServeInstrumentation with unhandled errors", () => {
  beforeAll(async () => {
    receiver = await startOtlpReceiver();
    await runProcess({
      args: [
        "--preload",
        toPath("../testing/fixtures/instrument.ts"),
        toPath("../testing/fixtures/serve-errors.ts"),
      ],
      command: process.execPath,
      env: { OPENPERF_DSN: receiver.dsn },
    });
  });

  afterAll(() => {
    receiver.close();
  });

  it.each([
    {
      when: "a route throws and the server has no error handler",
      path: "/unhandled",
      message: "no error handler",
    },
    { when: "an event stream fails", path: "/events/broken", message: "stream broke" },
    { when: "the error handler throws", path: "/refunds", message: "error handler broke" },
    { when: "the error handler rejects", path: "/credits", message: "error handler rejected" },
  ])("should fail the span with the error when $when", async ({ path, message }) => {
    const { spanErrors, spans } = await receiver.readExport();
    const span = spans.find((item) => item.urlPath === path && item.kind === "server");

    expect(span).toMatchObject({ status: "error" });
    expect(spanErrors.filter((item) => item.spanId === span?.spanId)).toContainEqual(
      expect.objectContaining({ handled: false, message }),
    );
  });
});
