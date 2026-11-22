import { describe, expect, it } from "vite-plus/test";

import { wrapProperty } from "./wrap-property";

const read = (): string => "original";

describe("wrapProperty", () => {
  it("should leave a frozen target as it is instead of throwing", () => {
    const target = Object.freeze({ read });

    wrapProperty({ name: "read", target, wrapper: () => () => "wrapped" });

    expect(target.read).toBe(read);
  });
});
