import { describe, expect, it } from "vite-plus/test";

import { buildTestAlertMessage, createFetchMock } from "../../../integrations/libs/testing";
import { buildTestDeliveryRow, createTestIntegrations } from "../../libs/testing";
import type { DeliveryConfig } from "../../types";
import { sendDelivery } from "./send-delivery";

const message = buildTestAlertMessage();

const email = { RESEND_API_KEY: "re_test", EMAIL_FROM: "alerts@openperf.test" };

const buildConfig = (overrides: Partial<DeliveryConfig> = {}): DeliveryConfig => ({
  appOrigin: "https://app.test",
  email,
  integrations: createTestIntegrations().integrations,
  ...overrides,
});

const emailRow = (alertEmailEnabled: boolean) => {
  const row = buildTestDeliveryRow({
    integration: null,
    user: { email: "dev@acme.test", alertEmailEnabled },
  });
  return { ...row, delivery: { ...row.delivery, channel: "email" as const, integrationId: null } };
};

describe("sendDelivery", () => {
  it("should email a subscriber once per delivery with alert emails turned on", async () => {
    const fetch = createFetchMock(new Response("{}"));
    await expect(
      sendDelivery({ config: buildConfig(), row: emailRow(true), message, fetch }),
    ).resolves.toBeNull();
    const init = fetch.mock.calls[0]?.[1];
    expect(new Headers(init?.headers).get("idempotency-key")).toBe("alert-delivery-delivery-1");
    expect(JSON.parse(await new Response(init?.body).text())).toMatchObject({
      to: "dev@acme.test",
    });
  });

  it("should skip a subscriber who turned alert emails off", async () => {
    const fetch = createFetchMock(new Response("{}"));
    await expect(
      sendDelivery({ config: buildConfig(), row: emailRow(false), message, fetch }),
    ).resolves.toBe("Email alerts are turned off");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("should skip an email when the server has no email provider", async () => {
    await expect(
      sendDelivery({ config: buildConfig({ email: {} }), row: emailRow(true), message }),
    ).resolves.toBe("Email is not configured");
  });

  it("should skip a delivery whose integration was removed", async () => {
    await expect(
      sendDelivery({
        config: buildConfig(),
        row: buildTestDeliveryRow({ integration: null }),
        message,
      }),
    ).resolves.toBe("Integration is disconnected");
  });
});
