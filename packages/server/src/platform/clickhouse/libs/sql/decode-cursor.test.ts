import { describe, expect, it } from "vite-plus/test";

import { decodeCursor } from "./decode-cursor";
import { encodeCursor } from "./encode-cursor";

const toCursor = (payload: unknown) => Buffer.from(JSON.stringify(payload)).toString("base64url");

describe("decodeCursor", () => {
  it("should read back the position that was encoded", () => {
    expect(decodeCursor(encodeCursor({ us: 1_794_000_000_000_000n, id: "a" }))).toEqual({
      us: 1_794_000_000_000_000n,
      id: "a",
    });
  });

  it.each([
    ["past the range of a timestamp", "9".repeat(30)],
    ["negative", "-1"],
    ["not a number", "soon"],
    ["empty", ""],
  ])("should reject a cursor whose time is %s", (_, us) => {
    expect(() => decodeCursor(toCursor({ us, id: "a" }))).toThrow("Invalid cursor");
  });

  it("should reject a cursor that is not an encoded position", () => {
    expect(() => decodeCursor("nope")).toThrow("Invalid cursor");
  });
});
