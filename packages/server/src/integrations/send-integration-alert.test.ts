import { describe, expect, it } from "vite-plus/test";

import { createIntegrations } from "./create-integrations";
import { buildTestAlertMessage } from "./libs/testing";
import { sendIntegrationAlert } from "./send-integration-alert";

describe("sendIntegrationAlert", () => {
  it("should reject a provider that is not configured on the server", async () => {
    await expect(
      sendIntegrationAlert({
        integrations: createIntegrations({ env: {} }),
        integration: { provider: "slack", credentials: "sealed" },
        message: buildTestAlertMessage(),
      }),
    ).rejects.toMatchObject({ kind: "rejected", message: "slack is not configured" });
  });
});
