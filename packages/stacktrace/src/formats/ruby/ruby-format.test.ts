import { describe, expect, it } from "vite-plus/test";

import { parseStackTrace } from "../../parse-stack-trace";
import { describeFrames, readFixture } from "../../testing";

describe("ruby stack traces", () => {
  it.each([
    { fixture: "ruby/simple-26", raised: "load_order", block: "block in place" },
    { fixture: "ruby/simple-34", raised: "Object#load_order", block: "block in Object#place" },
  ])("should read the header and the callers of $fixture", async ({ fixture, raised, block }) => {
    const trace = parseStackTrace(await readFixture(fixture), "ruby");

    expect(trace.title).toBe("order 1 not found (KeyError)");
    expect(describeFrames(trace.frames).slice(0, 2)).toEqual([
      `${raised} /app/orders.rb:3 app`,
      `${block} /app/orders.rb:6 app`,
    ]);
    expect(trace.frames).toHaveLength(8);
  });

  it.each(["ruby/chained-26", "ruby/chained-34"])(
    "should read the second header of %s as the cause",
    async (fixture) => {
      const trace = parseStackTrace(await readFixture(fixture), "ruby");

      expect(trace.title).toBe("checkout failed (RuntimeError)");
      expect(trace.frames[0]).toMatchObject({ file: "/app/orders.rb", line: 17 });
      expect(trace.causes.map((cause) => [cause.title, cause.frames[0]?.line])).toEqual([
        ["order 1 not found (KeyError)", 3],
      ]);
    },
  );

  it.each([
    { fixture: "ruby/library-26", file: "/usr/lib/ruby/2.6.0/json/common.rb" },
    { fixture: "ruby/library-34", file: "/usr/local/lib/ruby/3.4.0/json/common.rb" },
  ])("should mark the standard library of $fixture as library code", async ({ fixture, file }) => {
    const frames = parseStackTrace(await readFixture(fixture), "ruby").frames;

    expect(frames.filter((frame) => !frame.inApp).map((frame) => frame.file)).toEqual([file, file]);
  });

  it("should mark an installed gem as library code", () => {
    expect(
      parseStackTrace("\tfrom /usr/local/bundle/gems/rack-3.0.0/lib/rack.rb:12:in `call'", "ruby")
        .frames[0]?.inApp,
    ).toBe(false);
  });
});
