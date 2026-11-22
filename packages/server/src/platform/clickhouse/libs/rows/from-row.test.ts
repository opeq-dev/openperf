import { describe, expect, it } from "vite-plus/test";
import { z } from "zod";

import { fromRow } from "./from-row";

describe("fromRow", () => {
  it("should read snake_case columns and empty strings as null only for nullable fields", () => {
    expect(
      fromRow(z.object({ serviceName: z.string(), traceId: z.string().nullable() }), {
        service_name: "",
        trace_id: "",
      }),
    ).toEqual({ serviceName: "", traceId: null });
  });
});
