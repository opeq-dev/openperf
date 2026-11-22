import { describe, expect, it } from "vite-plus/test";

import { unwrapAuthResult } from "./unwrapAuthResult";

describe("unwrapAuthResult", () => {
  it("should return the data of a successful call", () => {
    expect(unwrapAuthResult({ data: { id: "1" }, error: null })).toEqual({ id: "1" });
  });

  it("should throw the server message, code and status of a failed call", () => {
    expect(() =>
      unwrapAuthResult({
        data: null,
        error: {
          code: "SLUG_TAKEN",
          message: "Slug is taken",
          status: 400,
          statusText: "Bad Request",
        },
      }),
    ).toThrow(
      expect.objectContaining({ message: "Slug is taken", code: "SLUG_TAKEN", status: 400 }),
    );
  });

  it("should throw when a successful call returns no data", () => {
    expect(() => unwrapAuthResult({ data: null, error: null })).toThrow("no data");
  });

  it("should fall back to the status text when the server sends no message", () => {
    expect(() => unwrapAuthResult({ data: null, error: { statusText: "Forbidden" } })).toThrow(
      "Forbidden",
    );
  });
});
