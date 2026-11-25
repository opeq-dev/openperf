import { describe, expect, it } from "bun:test";

import { Scratch } from "./scratch";

const fill = (scratch: Scratch, text: string) => {
  const view = scratch.take(Buffer.byteLength(text));
  view.write(text);
  return view;
};

describe("Scratch", () => {
  it("should hand out the space of one buffer piece by piece", () => {
    const scratch = new Scratch(64);
    const first = scratch.take(8);
    scratch.reset();
    scratch.take(4);
    expect(scratch.take(4).buffer).toBe(first.buffer);
  });

  it("should grow to its limit once the first buffer is too small", () => {
    const scratch = new Scratch(64);
    scratch.take(8);
    expect(scratch.take(8).buffer.byteLength).toBe(64);
  });

  it("should hold a piece larger than its limit", () => {
    const scratch = new Scratch(8);
    scratch.take(4);
    expect(scratch.take(100)).toHaveLength(100);
  });

  it("should join its pieces in place without the bytes between them", () => {
    const scratch = new Scratch(64);
    const whole = fill(scratch, "head:one|head:two|head:three");
    const joined = scratch.join([whole.subarray(5, 8), whole.subarray(14, 17), whole.subarray(23)]);
    expect(joined.toString()).toBe("onetwothree");
    expect(joined.buffer).toBe(whole.buffer);
  });

  it("should join pieces of an older buffer into a new one", () => {
    const scratch = new Scratch(64);
    const old = fill(scratch, "one");
    const current = fill(scratch, "two");
    const joined = scratch.join([old, current]);
    expect(joined.toString()).toBe("onetwo");
    expect(joined.buffer).not.toBe(current.buffer);
  });

  it("should join pieces given out of order into a new buffer", () => {
    const scratch = new Scratch(64);
    const whole = fill(scratch, "onetwo");
    expect(scratch.join([whole.subarray(3), whole.subarray(0, 3)]).toString()).toBe("twoone");
  });

  it("should join no pieces into an empty body", () => {
    expect(new Scratch(64).join([])).toHaveLength(0);
  });
});
