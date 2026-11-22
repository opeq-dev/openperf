import { describe, expect, it } from "vite-plus/test";

import { unwrapProperty } from "./unwrap-property";
import { wrapProperty } from "./wrap-property";

const createTarget = () => ({ read: (): string => "original" });

const readOther = () => "other";

describe("unwrapProperty", () => {
  it("should restore the original function when its own wrapper is on top", () => {
    const target = createTarget();
    const { read } = target;
    wrapProperty({ name: "read", target, wrapper: () => () => "wrapped" });

    unwrapProperty({ name: "read", target });

    expect(target.read).toBe(read);
  });

  it("should leave the property alone when another wrapper replaced its own", () => {
    const target = createTarget();
    wrapProperty({ name: "read", target, wrapper: () => () => "wrapped" });
    target.read = readOther;

    unwrapProperty({ name: "read", target });

    expect(target.read).toBe(readOther);
  });
});
