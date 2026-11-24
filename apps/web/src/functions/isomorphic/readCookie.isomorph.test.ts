import { afterEach, describe, expect, it } from "bun:test";

import { runInRequest, runOnClient, setPageUrl } from "@/testing";

import { readCookie } from "./readCookie.isomorph";

afterEach(() => {
  document.cookie = "theme=; max-age=0";
  setPageUrl("about:blank");
});

describe("readCookie", () => {
  it("should read the cookie of the incoming request", async () => {
    await expect(
      runInRequest({ headers: { cookie: "theme=dark" }, callback: () => readCookie("theme") }),
    ).resolves.toBe("dark");
  });

  it("should read the cookie of the page in the browser", () => {
    setPageUrl("http://localhost/");
    document.cookie = "theme=dark";
    expect(runOnClient(() => readCookie("theme"))).toBe("dark");
  });
});
