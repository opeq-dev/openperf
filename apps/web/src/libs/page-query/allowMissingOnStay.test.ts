import { describe, expect, it } from "bun:test";

import { allowMissingOnStay } from "./allowMissingOnStay";

const notFound = { code: "HTTP_404", message: "missing" };

describe("allowMissingOnStay", () => {
  it("should swallow a not found error while staying on the page", () => {
    expect(allowMissingOnStay("stay")(notFound)).toBeUndefined();
  });

  it.each([
    { name: "a not found error when entering the page", cause: "enter" as const, error: notFound },
    { name: "a not found error while preloading", cause: "preload" as const, error: notFound },
    {
      name: "another error while staying on the page",
      cause: "stay" as const,
      error: { code: "HTTP_500", message: "boom" },
    },
  ])("should rethrow $name", ({ cause, error }) => {
    expect(() => allowMissingOnStay(cause)(error)).toThrow(expect.objectContaining(error));
  });
});
