import { describe, expect, it } from "vite-plus/test";
import { z } from "zod";

import { toRow } from "./to-row";

const schema = z.object({ projectId: z.string(), traceId: z.string().nullable() });

describe("toRow", () => {
  it("should write snake_case columns and null values as empty strings", () => {
    expect(toRow(schema, { projectId: "p", traceId: null })).toStrictEqual({
      project_id: "p",
      trace_id: "",
    });
  });

  it("should drop keys missing from the schema", () => {
    expect(
      toRow(schema, Object.assign({ projectId: "p", traceId: "t" }, { extra: 1 })),
    ).not.toHaveProperty("extra");
  });
});
