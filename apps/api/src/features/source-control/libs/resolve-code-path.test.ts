import { describe, expect, it } from "bun:test";

import { resolveCodePath } from "./resolve-code-path";

const all = { id: "all", stackRoot: "", sourceRoot: "" };
const app = { id: "app", stackRoot: "/srv/app/", sourceRoot: "services/api" };
const web = { id: "web", stackRoot: "webpack://web/", sourceRoot: "apps/web/" };
const mappings = [all, app, web];

describe("resolveCodePath", () => {
  it("should map the file through the mapping with the longest matching stack root", () => {
    expect(resolveCodePath({ mappings, file: "/srv/app/src/orders.ts" })).toEqual({
      mapping: app,
      path: "services/api/src/orders.ts",
    });
  });

  it("should drop dot segments and duplicate slashes between the roots", () => {
    expect(resolveCodePath({ mappings, file: "webpack://web/./src//cart.tsx" })?.path).toBe(
      "apps/web/src/cart.tsx",
    );
  });

  it("should fall back to the empty stack root for files outside every other root", () => {
    expect(resolveCodePath({ mappings, file: "src/index.ts" })).toEqual({
      mapping: all,
      path: "src/index.ts",
    });
  });

  it("should map nothing when no stack root matches", () => {
    expect(resolveCodePath({ mappings: mappings.slice(1), file: "/opt/other.ts" })).toBeNull();
  });
});
