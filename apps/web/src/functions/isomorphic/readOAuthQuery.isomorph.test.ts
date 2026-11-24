import { afterEach, describe, expect, it } from "bun:test";

import { runInRequest, runOnClient, setPageUrl } from "@/testing";

import { readOAuthQuery } from "./readOAuthQuery.isomorph";

afterEach(() => {
  setPageUrl("about:blank");
});

describe("readOAuthQuery", () => {
  it("should read the query of the incoming request", async () => {
    await expect(
      runInRequest({
        url: "http://localhost/oauth/consent?client_id=acme&scope=openid",
        callback: () => readOAuthQuery(),
      }),
    ).resolves.toBe("client_id=acme&scope=openid");
  });

  it("should read the query of the page in the browser", () => {
    setPageUrl("http://localhost/oauth/consent?client_id=acme&scope=openid");
    expect(runOnClient(() => readOAuthQuery())).toBe("client_id=acme&scope=openid");
  });
});
