import { afterAll, beforeAll, describe, expect, it } from "bun:test";

import { startSpan } from "../core";
import { initServer } from "./init-server";
import { type OtlpReceiver, startOtlpReceiver } from "./libs/testing";

let receiver: OtlpReceiver;
const originalResourceAttributes = Bun.env.OTEL_RESOURCE_ATTRIBUTES;

describe("initServer when OTEL_RESOURCE_ATTRIBUTES describes the deployment too", () => {
  beforeAll(async () => {
    Bun.env.OTEL_RESOURCE_ATTRIBUTES =
      "deployment.environment.name=prod,service.version=0f3c2a1,team=payments";
    receiver = await startOtlpReceiver();

    initServer({
      env: {},
      instrumentations: () => [],
      options: {
        dsn: receiver.dsn,
        environment: "production",
        release: "1.2.0",
      },
    });
  });

  afterAll(() => {
    if (originalResourceAttributes === undefined) {
      delete Bun.env.OTEL_RESOURCE_ATTRIBUTES;
    } else {
      Bun.env.OTEL_RESOURCE_ATTRIBUTES = originalResourceAttributes;
    }
    receiver.close();
  });

  it("should keep the values passed to init and the SDK attributes on the resource", async () => {
    startSpan({ name: "charge" }, () => undefined);

    const { spans } = await receiver.readExport();
    const span = spans.find((item) => item.name === "charge");

    expect(span).toMatchObject({ environment: "production" });
    expect(span?.resourceAttributes).toMatchObject({
      "service.version": "1.2.0",
      team: "payments",
      "telemetry.sdk.language": "nodejs",
    });
  });
});
