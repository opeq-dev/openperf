import { afterEach, describe, expect, it, onTestFinished, vi } from "bun:test";

import { client, ORGANIZATION_HEADER } from "@/libs/api";
import { runInRequest, runOnClient } from "@/testing";

import { apiOrganizationId } from "./apiOrganizationId.isomorph";
import { ensureApiFetch } from "./ensureApiFetch.isomorph";

afterEach(() => {
  vi.restoreAllMocks();
});

const mockApi = () =>
  vi.spyOn(globalThis, "fetch").mockImplementation(
    Object.assign(() => Promise.resolve(Response.json({ environments: [], hidden: [] })), {
      preconnect: globalThis.fetch.preconnect,
    }),
  );

const resetClientFetch = () => {
  const { fetch } = client.getConfig();
  client.setConfig({ fetch: undefined });
  onTestFinished(() => {
    client.setConfig({ fetch });
  });
};

describe("ensureApiFetch", () => {
  it("should send the organization of the current request with api calls", async () => {
    const fetch = mockApi();
    await ensureApiFetch();
    await runInRequest({
      callback: async () => {
        apiOrganizationId.write("org-acme");
        await client.get({ url: "/api/v1/environments" });
      },
    });
    const [request] = fetch.mock.calls.map(([input]) => input);
    expect(request instanceof Request && request.headers.get(ORGANIZATION_HEADER)).toBe("org-acme");
  });

  it("should send the organization currently chosen in the browser", async () => {
    resetClientFetch();
    const fetch = mockApi();
    await runOnClient(async () => {
      await ensureApiFetch();
      apiOrganizationId.write("org-acme");
      await client.get({ url: "/api/v1/environments" });
      apiOrganizationId.write("org-beta");
      await client.get({ url: "/api/v1/environments" });
    });
    expect(
      fetch.mock.calls.map(
        ([input]) => input instanceof Request && input.headers.get(ORGANIZATION_HEADER),
      ),
    ).toEqual(["org-acme", "org-beta"]);
  });

  it("should keep the fetch already installed in the browser", async () => {
    resetClientFetch();
    const installed = Object.assign(() => Promise.resolve(Response.json({})), {
      preconnect: globalThis.fetch.preconnect,
    });
    client.setConfig({ fetch: installed });
    await runOnClient(() => ensureApiFetch());
    expect(client.getConfig().fetch).toBe(installed);
  });
});
