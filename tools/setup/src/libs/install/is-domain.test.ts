import { describe, expect, it } from "bun:test";

import { isDomain } from "./is-domain";

describe("isDomain", () => {
  it.each([
    { value: "openperf.example.com", expected: true },
    { value: "perf.my-team.io", expected: true },
    { value: "https://openperf.example.com", expected: false },
    { value: "openperf.example.com/", expected: false },
    { value: "localhost", expected: false },
    { value: "203.0.113.7", expected: false },
    { value: "-bad.example.com", expected: false },
    { value: "open perf.example.com", expected: false },
    { value: "", expected: false },
  ])("should answer $expected for '$value'", ({ value, expected }) => {
    expect(isDomain(value)).toBe(expected);
  });
});
