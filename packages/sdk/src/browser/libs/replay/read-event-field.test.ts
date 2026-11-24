import { describe, expect, it } from "bun:test";

import { readEventField } from "./read-event-field";

describe("readEventField", () => {
  it.each([null, "load"])("should read nothing from an event whose data is %p", (data) => {
    expect(readEventField({ data, timestamp: 1000, type: 4 }, "href")).toBeUndefined();
  });
});
