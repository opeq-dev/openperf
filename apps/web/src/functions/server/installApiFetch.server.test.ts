import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "bun:test";

import { getResponseHeaders } from "@tanstack/react-start/server";

import { client, ORGANIZATION_HEADER } from "@/libs/api";
import { runInRequest } from "@/testing";

import { nativeFetchGlobals } from "../../../../../tools/testing/preload-dom";
import { apiOrganizationId } from "../isomorphic/apiOrganizationId.isomorph";
import { installServerApiFetch } from "./installApiFetch.server";

const originalFetch = client.getConfig().fetch;
const domFetchGlobals = {
  AbortSignal: globalThis.AbortSignal,
  Headers: globalThis.Headers,
  Request: globalThis.Request,
  Response: globalThis.Response,
};

beforeAll(() => {
  Object.assign(globalThis, nativeFetchGlobals);
});

afterAll(() => {
  Object.assign(globalThis, domFetchGlobals);
  client.setConfig({ fetch: originalFetch });
});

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
  it("should forward the cookies, the client address chain and the organization of the incoming request", async () => {
    const fetch = mockApi();
    const serverFetch = getServerFetch();
    await runInRequest({
      headers: { cookie: "session=abc", "x-forwarded-for": "203.0.113.7" },
      callback: () => {
        apiOrganizationId.write("org-acme");
        return serverFetch(new Request("http://api.test/api/v1/projects"));
      },
    });
    const [request] = fetch.mock.calls.map(([input]) => input);
    expect(
      request instanceof Request && {
        cookie: request.headers.get("cookie"),
        forwardedFor: request.headers.get("x-forwarded-for"),
        organizationId: request.headers.get(ORGANIZATION_HEADER),
      },
    ).toEqual({ cookie: "session=abc", forwardedFor: "203.0.113.7", organizationId: "org-acme" });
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
        request.headers.get("cookie"),
        request.headers.get("x-forwarded-for"),
        request.headers.get(ORGANIZATION_HEADER),
      ],
    ).toEqual([null, null, null]);
  });

  it("should pass the cookies the api sets on to the browser", async () => {
    const headers = new Headers();
    headers.append("set-cookie", "session=abc; Path=/");
    headers.append("set-cookie", "theme=dark; Path=/");
    vi.spyOn(globalThis, "fetch").mockImplementation(
      Object.assign(() => Promise.resolve(new Response(null, { headers })), {
        preconnect: globalThis.fetch.preconnect,
      }),
    );
    const serverFetch = getServerFetch();
    await expect(
      runInRequest({
        callback: async () => {
          await serverFetch(new Request("http://api.test/api/auth/sign-in"));
          return getResponseHeaders().getSetCookie();
        },
      }),
    ).resolves.toEqual(["session=abc; Path=/", "theme=dark; Path=/"]);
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
