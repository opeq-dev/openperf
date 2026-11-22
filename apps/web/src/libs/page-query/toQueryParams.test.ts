import { describe, expect, it } from "vite-plus/test";

import { toQueryParams } from "./toQueryParams";

describe("toQueryParams", () => {
  it("should pass selected values and treat an explicit empty selection as no filter", () => {
    expect(
      toQueryParams<{ level?: string[]; status?: string[] }>({
        fields: [
          { kind: "multi", name: "status", label: "Status", defaultValues: ["unresolved"] },
          { kind: "multi", name: "level", label: "Level" },
        ],
        search: { status: [], level: ["error"] },
        window: { from: "a", to: "b" },
      }),
    ).toEqual({ from: "a", to: "b", level: ["error"] });
  });
});
