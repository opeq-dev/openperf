import { afterAll, beforeAll, describe, expect, it } from "vite-plus/test";

import { captureException, setTag, setUser, startSpan } from "../core";
import { initServer } from "./init-server";
import { type OtlpReceiver, startOtlpReceiver } from "./libs/testing";

let receiver: OtlpReceiver;

describe("initServer when traces are not sampled", () => {
  beforeAll(async () => {
    receiver = await startOtlpReceiver();

    initServer({
      env: {},
      instrumentations: () => [],
      options: { dsn: receiver.dsn, tracesSampleRate: 0 },
    });
  });

  afterAll(() => {
    receiver.close();
  });

  it("should keep the user and tags inside the span when the span is not sampled", async () => {
    startSpan({ name: "charge" }, () => {
      setUser({ id: "user-1" });
      setTag("plan", "pro");
      captureException(new Error("inside"));
    });
    captureException(new Error("outside"));

    const { logErrors, spans } = await receiver.readExport();

    expect(spans).toEqual([]);
    expect(logErrors.find((error) => error.message === "inside")).toMatchObject({
      attributes: { plan: "pro" },
      userId: "user-1",
    });
    expect(logErrors.find((error) => error.message === "outside")).toMatchObject({
      userId: null,
    });
    expect(logErrors.find((error) => error.message === "outside")?.attributes).not.toHaveProperty(
      "plan",
    );
  });
});
