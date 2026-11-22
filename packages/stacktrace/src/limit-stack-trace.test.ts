import { describe, expect, it } from "vite-plus/test";

import { limitStackTrace } from "./limit-stack-trace";
import { parseStackTrace } from "./parse-stack-trace";
import { readFixture } from "./testing";

const limit = (stack: string, language?: string) => {
  return limitStackTrace({
    stack,
    language,
    maxCauses: 5,
    maxLines: 40_000,
    headLines: 50,
    tailLines: 200,
  }).stack;
};

const sectionOf = (title: string, frames: number) => {
  return [
    title,
    ...Array.from(
      { length: frames },
      (_, index) => `    at ${title} (/app/src/${title}.ts:${index + 1}:1)`,
    ),
  ].join("\n");
};

describe("limitStackTrace", () => {
  it("should keep the first 50 and the last 200 lines of a longer stack", () => {
    const lines = limit(
      Array.from({ length: 300 }, (_, index) => `line ${index}`).join("\n"),
    ).split("\n");

    expect(lines).toHaveLength(250);
    expect([lines[0], lines[49], lines[50], lines[249]]).toEqual([
      "line 0",
      "line 49",
      "line 100",
      "line 299",
    ]);
  });

  it("should keep every line of a stack of 250 lines", () => {
    const stack = Array.from({ length: 250 }, (_, index) => `line ${index}`).join("\n");

    expect(limit(stack)).toBe(stack);
  });

  it("should cut each line to 1024 characters", () => {
    expect(limit(`Error: x\n${"a".repeat(2000)}`)).toBe(`Error: x\n${"a".repeat(1024)}`);
  });

  it("should keep an error and its causes whole when only their sum is over the limit", () => {
    const stack = [sectionOf("main", 150), sectionOf("first", 150), sectionOf("second", 150)].join(
      "\nCaused by: ",
    );

    expect(limit(stack)).toBe(stack);
  });

  it("should cut a long cause without touching the error above it", () => {
    const sections = limit(
      [sectionOf("main", 60), sectionOf("cause", 300)].join("\nCaused by: "),
    ).split("\nCaused by: ");

    expect(sections[0]).toBe(sectionOf("main", 60));
    expect(sections[1]?.split("\n")).toHaveLength(250);
    expect(sections[1]?.split("\n")[0]).toBe("cause");
  });

  it("should keep the first five causes of a longer chain", () => {
    const sections = ["main", "c1", "c2", "c3", "c4", "c5", "c6", "c7"].map((title) => {
      return sectionOf(title, 1);
    });

    expect(limit(sections.join("\nCaused by: "))).toBe(sections.slice(0, 6).join("\nCaused by: "));
  });

  it("should parse the stack it returns", () => {
    const limited = limitStackTrace({
      stack: [
        sectionOf("main", 300),
        ...["c1", "c2", "c3", "c4", "c5", "c6"].map((title) => sectionOf(title, 300)),
      ].join("\nCaused by: "),
      language: "nodejs",
      maxCauses: 5,
      maxLines: 40_000,
      headLines: 50,
      tailLines: 200,
    });

    expect(limited.trace.causes).toHaveLength(5);
    expect(limited.trace).toEqual(parseStackTrace(limited.stack, "nodejs"));
  });

  it("should parse the stack it returns when it cut a line that starts a cause", () => {
    const limited = limitStackTrace({
      stack: [
        sectionOf("main", 200),
        `Caused by: ${"a".repeat(2000)}`,
        sectionOf("cause", 100),
      ].join("\n"),
      language: "nodejs",
      maxCauses: 5,
      maxLines: 40_000,
      headLines: 50,
      tailLines: 200,
    });

    expect(limited.stack.split("\n")).toHaveLength(250);
    expect(limited.trace.causes).toHaveLength(1);
    expect(limited.trace).toEqual(parseStackTrace(limited.stack, "nodejs"));
  });

  it("should read only the frames it keeps of a jvm chain that shares frames", () => {
    const { trace } = limitStackTrace({
      stack: [
        "java.lang.RuntimeException: boom",
        ...Array.from(
          { length: 2000 },
          (_, index) => `\tat com.shop.Order.step${index}(Order.java:${index})`,
        ),
        ...Array.from(
          { length: 1000 },
          (_, index) => `Caused by: java.lang.Error: c${index}\n\t... 9999 more`,
        ),
      ].join("\n"),
      language: "java",
      maxCauses: 5,
      maxLines: 40_000,
      headLines: 50,
      tailLines: 200,
    });

    expect([trace.frames.length, ...trace.causes.map((cause) => cause.frames.length)]).toEqual([
      249, 249, 249, 249, 249, 249,
    ]);
  });

  it("should keep the same lines of a stack that is longer than the line limit", () => {
    const stack = sectionOf("main", 5000);

    expect(
      limitStackTrace({
        stack,
        language: "nodejs",
        maxCauses: 5,
        maxLines: 1000,
        headLines: 50,
        tailLines: 200,
      }),
    ).toEqual(
      limitStackTrace({
        stack,
        language: "nodejs",
        maxCauses: 5,
        maxLines: 40_000,
        headLines: 50,
        tailLines: 200,
      }),
    );
  });

  it("should keep the error of a python chain, which is printed last", async () => {
    const stack = await readFixture("python/chained");
    const limited = limitStackTrace({
      stack,
      language: "python",
      maxCauses: 0,
      maxLines: 40_000,
      headLines: 50,
      tailLines: 200,
    }).stack;

    expect(parseStackTrace(limited, "python")).toEqual({
      ...parseStackTrace(stack, "python"),
      causes: [],
    });
  });
});
