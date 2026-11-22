import { afterAll, describe, expect, it } from "vite-plus/test";

import { bindTestRequest, createTestApp, createTestTenants } from "../../testing";

const app = await createTestApp();

afterAll(() => app.close());

const { owner, outsider, teammate } = await createTestTenants({ app, role: "member" });

const listOrganizations = async (cookie: string) => {
  const response = await bindTestRequest({ app, headers: { cookie } })({
    url: "/api/v1/mcp-settings/organizations",
  });

  return response.json();
};

describe("mcp settings", () => {
  it("should keep the MCP server off until an admin turns it on", async () => {
    expect((await owner.request({ url: "/api/v1/mcp-settings" })).json()).toEqual({
      enabled: false,
    });
  });

  it("should turn the MCP server on for one organization only", async () => {
    const updated = await owner.request({
      method: "PATCH",
      url: "/api/v1/mcp-settings",
      payload: { enabled: true },
    });
    expect(updated.json()).toEqual({ enabled: true });
    expect((await owner.request({ url: "/api/v1/mcp-settings" })).json()).toEqual({
      enabled: true,
    });
    expect((await outsider.request({ url: "/api/v1/mcp-settings" })).json()).toEqual({
      enabled: false,
    });
  });

  it("should list the MCP switch of every organization the user belongs to", async () => {
    await owner.request({
      method: "PATCH",
      url: "/api/v1/mcp-settings",
      payload: { enabled: true },
    });
    expect(await listOrganizations(teammate.cookie)).toEqual([
      { organizationId: owner.organizationId, mcpEnabled: true },
    ]);
    expect(await listOrganizations(outsider.cookie)).toEqual([
      { organizationId: outsider.organizationId, mcpEnabled: false },
    ]);
  });
});
