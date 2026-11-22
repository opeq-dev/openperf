import { SeverityNumber } from "@opentelemetry/api";
import { describe, expect, it } from "vite-plus/test";

import { readSeverity } from "./severity";

describe("readSeverity", () => {
  it.each([
    { number: SeverityNumber.TRACE, expected: "trace" },
    { number: SeverityNumber.DEBUG4, expected: "debug" },
    { number: SeverityNumber.INFO, expected: "info" },
    { number: SeverityNumber.WARN2, expected: "warn" },
    { number: SeverityNumber.ERROR, expected: "error" },
    { number: SeverityNumber.FATAL4, expected: "fatal" },
  ])("should map severity number $number to $expected", ({ number, expected }) => {
    expect(readSeverity(number, "info")).toEqual({ severity: expected, severityNumber: number });
  });

  it("should prefer the severity number over the text", () => {
    expect(readSeverity(SeverityNumber.ERROR, "debug").severity).toBe("error");
  });

  it.each([
    { text: "WARNING", expected: "warn" },
    { text: "err", expected: "error" },
    { text: "Critical", expected: "fatal" },
  ])("should map the $text alias to $expected", ({ text, expected }) => {
    expect(readSeverity(undefined, text).severity).toBe(expected);
  });

  it.each([0, 25])("should fall back to the text for the out-of-range number %i", (number) => {
    expect(readSeverity(number, "debug")).toEqual({
      severity: "debug",
      severityNumber: SeverityNumber.DEBUG,
    });
  });

  it("should default to info when neither number nor text is known", () => {
    expect(readSeverity(undefined, "verbose").severity).toBe("info");
    expect(readSeverity(undefined, undefined).severity).toBe("info");
  });
});
