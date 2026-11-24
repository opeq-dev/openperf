import { describe, expect, it } from "bun:test";

import { readEventField } from "./readEventField";

describe("readEventField", () => {
  it("should read a field of the event data", () => {
    expect(readEventField({ type: 4, timestamp: 0, data: { href: "/" } }, "href")).toBe("/");
  });

  it.each([null, "text"])("should read nothing from the event data %p", (data) => {
    expect(readEventField({ type: 4, timestamp: 0, data }, "href")).toBeUndefined();
  });
});
