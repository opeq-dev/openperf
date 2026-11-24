import { describe, expect, it } from "bun:test";

import { runInRequest } from "@/testing";

import { readTimeZone } from "./readTimeZone";

describe("readTimeZone", () => {
  it.each([
    {
      name: "return the canonical name of a known time zone",
      cookie: "tz=europe/berlin",
      expected: "Europe/Berlin",
    },
    { name: "ignore an unknown time zone", cookie: "tz=Mars/Olympus", expected: undefined },
    { name: "return nothing without a cookie", cookie: "", expected: undefined },
  ])("should $name", async ({ cookie, expected }) => {
    await expect(
      runInRequest({ headers: { cookie }, callback: () => readTimeZone() }),
    ).resolves.toBe(expected);
  });
});
