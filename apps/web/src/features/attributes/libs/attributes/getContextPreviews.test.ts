import { describe, expect, it } from "bun:test";

import { ATTR_URL_PATH } from "@openperf/shared/attributes";

import { getContextPreviews } from "./getContextPreviews";

describe("getContextPreviews", () => {
  it("should leave out contexts that have no preview kind", () => {
    expect(
      Object.keys(getContextPreviews({ attributes: { [ATTR_URL_PATH]: "/cart" }, traceId: "t-1" })),
    ).toEqual([]);
  });
});
