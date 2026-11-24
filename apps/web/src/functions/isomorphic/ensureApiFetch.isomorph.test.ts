import { afterEach, describe, expect, it, vi } from "bun:test";

import { client, ORGANIZATION_HEADER } from "@/libs/api";
import { runInRequest } from "@/testing";

import { apiOrganizationId } from "./apiOrganizationId.isomorph";
import { ensureApiFetch } from "./ensureApiFetch.isomorph";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("ensureApiFetch", () => {
  it("should send the organization of the current request with api calls", async () => {
    const fetch = vi.spyOn(globalThis, "fetch").mockImplementation(
      Object.assign(() => Promise.resolve(Response.json({ environments: [], hidden: [] })), {
        preconnect: globalThis.fetch.preconnect,
      }),
    );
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
});
