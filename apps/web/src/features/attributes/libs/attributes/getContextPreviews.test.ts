import { ATTR_URL_PATH } from "@openperf/shared/attributes";
import { describe, expect, it } from "vite-plus/test";

import { getContextPreviews } from "./getContextPreviews";

describe("getContextPreviews", () => {
  it("should leave out contexts that have no preview kind", () => {
    expect(
      Object.keys(getContextPreviews({ attributes: { [ATTR_URL_PATH]: "/cart" }, traceId: "t-1" })),
    ).toEqual([]);
  });
});
