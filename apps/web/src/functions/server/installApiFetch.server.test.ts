import { afterEach, describe, expect, it, vi } from "bun:test";

import { client, ORGANIZATION_HEADER } from "@/libs/api";
import { runInRequest } from "@/testing";

import { apiOrganizationId } from "../isomorphic/apiOrganizationId.isomorph";
import { installServerApiFetch } from "./installApiFetch.server";

afterEach(() => {
  vi.restoreAllMocks();
});

const mockApi = () =>
  vi.spyOn(globalThis, "fetch").mockImplementation(
    Object.assign(() => Promise.resolve(Response.json({})), {
      preconnect: globalThis.fetch.preconnect,
    }),
  );

const getServerFetch = () => {
  installServerApiFetch();
  const serverFetch = client.getConfig().fetch;

  if (!serverFetch) {
    throw new Error("The server fetch is not installed");
  }

  return serverFetch;
};

describe("installServerApiFetch", () => {
  it("should forward the client address chain and the organization of the incoming request", async () => {
    const fetch = mockApi();
    const serverFetch = getServerFetch();
    await runInRequest({
      headers: { "x-forwarded-for": "203.0.113.7" },
      callback: () => {
        apiOrganizationId.write("org-acme");
        return serverFetch(new Request("http://api.test/api/v1/projects"));
      },
    });
    const [request] = fetch.mock.calls.map(([input]) => input);
    expect(
      request instanceof Request && {
        forwardedFor: request.headers.get("x-forwarded-for"),
        organizationId: request.headers.get(ORGANIZATION_HEADER),
      },
    ).toEqual({ forwardedFor: "203.0.113.7", organizationId: "org-acme" });
  });

  it("should leave the request alone when it has nothing to forward", async () => {
    const fetch = mockApi();
    const serverFetch = getServerFetch();
    await runInRequest({
      callback: () => serverFetch(new Request("http://api.test/api/v1/projects")),
    });
    const [request] = fetch.mock.calls.map(([input]) => input);
    expect(
      request instanceof Request && [
        request.headers.get("x-forwarded-for"),
        request.headers.get(ORGANIZATION_HEADER),
      ],
    ).toEqual([null, null]);
  });

  it("should pass a request made outside a server request straight through", async () => {
    const fetch = mockApi();
    const request = new Request("http://api.test/api/v1/projects");
    await getServerFetch()(request);
    expect(fetch.mock.calls).toEqual([[request, undefined]]);
  });

  it("should not replace the configured fetch when installed again", () => {
    const serverFetch = getServerFetch();
    const replaced = Object.assign(() => Promise.resolve(Response.json({})), {
      preconnect: globalThis.fetch.preconnect,
    });
    client.setConfig({ fetch: replaced });
    installServerApiFetch();
    expect(client.getConfig().fetch).toBe(replaced);
    client.setConfig({ fetch: serverFetch });
  });
});
