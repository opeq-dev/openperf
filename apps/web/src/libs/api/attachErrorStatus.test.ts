import { describe, expect, it } from "vite-plus/test";

import { attachErrorStatus } from "./attachErrorStatus";

describe("attachErrorStatus", () => {
  it("should stamp an api error with the response status", () => {
    expect(
      attachErrorStatus(
        { code: "TRACE_NOT_FOUND", message: "missing" },
        new Response(null, { status: 404 }),
      ),
    ).toEqual({ code: "TRACE_NOT_FOUND", message: "missing", status: 404 });
  });

  it("should leave a network failure without a response untouched", () => {
    const error = new TypeError("Failed to fetch");
    expect(attachErrorStatus(error, undefined)).toBe(error);
  });

  it("should leave a body that is not an api error untouched", () => {
    expect(attachErrorStatus("Bad gateway", new Response(null, { status: 502 }))).toBe(
      "Bad gateway",
    );
  });
});
