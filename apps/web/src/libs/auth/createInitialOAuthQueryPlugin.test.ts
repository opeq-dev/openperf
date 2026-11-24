import { afterEach, describe, expect, it } from "bun:test";

import { setPageUrl } from "@/testing";

import type { createInitialOAuthQueryPlugin as CreatePlugin } from "./createInitialOAuthQueryPlugin";

const consentUrl = "http://localhost/oauth/consent?client_id=c1&state=s1";

const loadPluginAt = async (url: string) => {
  setPageUrl(url);
  const loaded: { createInitialOAuthQueryPlugin: typeof CreatePlugin } = await import(
    `./createInitialOAuthQueryPlugin?${encodeURIComponent(url)}`
  );
  const onRequest = loaded.createInitialOAuthQueryPlugin().fetchPlugins.at(0)?.hooks.onRequest;

  return (request: { body: unknown; method: string }) =>
    onRequest?.({
      url: "http://localhost/api/auth/oauth2/consent",
      headers: new Headers(),
      signal: new AbortController().signal,
      ...request,
    }).body;
};

afterEach(() => {
  setPageUrl("about:blank");
});

describe("createInitialOAuthQueryPlugin", () => {
  it.each([
    { name: "a json body", body: JSON.stringify({ accept: true }), expected: { accept: true } },
    { name: "an object body", body: { accept: true }, expected: { accept: true } },
    { name: "a body that is not json", body: "accept", expected: {} },
    { name: "no body", body: undefined, expected: {} },
  ])("should add the query the oauth page opened with to $name", async ({ body, expected }) => {
    const send = await loadPluginAt(consentUrl);
    expect(JSON.parse(String(send({ method: "POST", body })))).toEqual({
      ...expected,
      oauth_query: "client_id=c1&state=s1",
    });
  });

  it("should leave a read request unchanged", async () => {
    const send = await loadPluginAt(consentUrl);
    expect(send({ method: "GET", body: undefined })).toBeUndefined();
  });

  it("should stop adding the query once the user leaves the oauth page", async () => {
    const send = await loadPluginAt(consentUrl);
    setPageUrl("http://localhost/acme/logs");
    expect(send({ method: "POST", body: "{}" })).toBe("{}");
  });

  it("should add nothing when the app did not open on an oauth page", async () => {
    const send = await loadPluginAt("http://localhost/acme/logs");
    setPageUrl(consentUrl);
    expect(send({ method: "POST", body: "{}" })).toBe("{}");
  });
});
