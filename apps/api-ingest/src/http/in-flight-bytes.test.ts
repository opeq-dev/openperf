import { describe, expect, it } from "bun:test";

import { InFlightBytes } from "./in-flight-bytes";

const postWithLength = (length?: number) =>
  new Request("http://localhost/v1/logs", {
    method: "POST",
    headers: length === undefined ? {} : { "content-length": String(length) },
  });

describe("InFlightBytes", () => {
  it("should allow all requests when the limit is zero", () => {
    const guard = new InFlightBytes(0);
    const reservation = guard.reserve(postWithLength(999_999));

    expect(reservation).not.toBeNull();
    expect(reservation?.adjust(999_999)).toBe(true);
    reservation?.release();
  });

  it("should reserve content-length immediately so concurrent requests cannot overshoot", () => {
    const guard = new InFlightBytes(100);
    const first = guard.reserve(postWithLength(80));

    expect(first).not.toBeNull();
    expect(guard.reserve(postWithLength(30))).toBeNull();

    first?.release();
    first?.release();

    expect(guard.reserve(postWithLength(100))).not.toBeNull();
  });

  it("should reject on adjust when an uncompressed body expands past the budget and free on release", () => {
    const guard = new InFlightBytes(100);
    const first = guard.reserve(postWithLength(40));
    const second = guard.reserve(postWithLength());

    expect(first).not.toBeNull();
    expect(second).not.toBeNull();
    expect(second?.adjust(70)).toBe(false);

    second?.release();
    first?.release();

    const third = guard.reserve(postWithLength(100));
    expect(third).not.toBeNull();
    expect(third?.adjust(100)).toBe(true);
    expect(guard.reserve(postWithLength())).toBeNull();
    third?.release();
    expect(third?.adjust(10)).toBe(false);
  });
});
