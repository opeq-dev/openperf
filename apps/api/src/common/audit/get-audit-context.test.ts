import { describe, expect, it } from "vite-plus/test";

import { buildTestRequest } from "../../testing";
import { getAuditContext } from "./get-audit-context";

describe("getAuditContext", () => {
  it("should attribute an API token request to the token with the api source", async () => {
    expect(
      getAuditContext(
        await buildTestRequest({
          headers: { "user-agent": "ci" },
          apiToken: {
            id: "token-1",
            name: "deploys",
            organizationId: "org-1",
            scope: "write",
          },
        }),
      ),
    ).toMatchObject({
      organizationId: "org-1",
      actor: { type: "api_token", id: "token-1", label: "deploys" },
      source: "api",
      userAgent: "ci",
    });
  });

  it("should attribute a session request to the user with the web source", async () => {
    expect(
      getAuditContext(
        await buildTestRequest({
          organizationId: "org-1",
          session: { user: { id: "user-1", email: "user@openperf.test" } },
        }),
      ),
    ).toMatchObject({
      organizationId: "org-1",
      actor: { type: "user", id: "user-1", label: "user@openperf.test" },
      source: "web",
    });
  });
});
