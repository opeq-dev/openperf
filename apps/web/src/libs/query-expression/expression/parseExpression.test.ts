import { describe, expect, it } from "vite-plus/test";

import { getExpressionValues } from "./getExpressionValues";
import { parseExpression } from "./parseExpression";
import { testFields } from "./testFields.fixture";

const read = (text: string) =>
  getExpressionValues({ fields: testFields, parts: parseExpression({ text, fields: testFields }) });

describe("parseExpression", () => {
  it("should read text and list filters", () => {
    expect(read('message:"timeout retry" level:error,warning')).toEqual({
      message: "timeout retry",
      projectIds: [],
      level: ["error", "warning"],
      release: [],
    });
  });

  it("should match keys and values case-insensitively", () => {
    expect(read("LEVEL:Error ProjectIds:P2")).toMatchObject({
      level: ["error"],
      projectIds: ["p2"],
    });
  });

  it("should ignore a repeated filter with the same key", () => {
    expect(read("level:error level:warning,error").level).toEqual(["error"]);
  });

  it("should mark only the repeated filter as a duplicate", () => {
    expect(
      parseExpression({ text: "level:error level:info", fields: testFields })
        .filter((part) => part.kind === "filter")
        .map((part) => part.kind === "filter" && part.duplicate),
    ).toEqual([false, true]);
  });

  it("should drop unknown values of a closed field", () => {
    expect(read("level:err").level).toEqual([]);
  });

  it("should keep unknown values of a custom field", () => {
    expect(read("release:2.0.0").release).toEqual(["2.0.0"]);
  });

  it("should mark a term with an unknown key", () => {
    expect(parseExpression({ text: "foo:bar", fields: testFields })).toEqual([
      { kind: "unknown", start: 0, end: 7, keyEnd: 3 },
    ]);
  });

  it("should read the whole rest of a text filter as one value", () => {
    expect(read("message:http://host,a level:info")).toMatchObject({
      message: "http://host,a",
      level: ["info"],
    });
  });

  it("should leave free text out of the values", () => {
    expect(read("timeout level:info")).toMatchObject({ message: "", level: ["info"] });
  });

  it("should read quoted values with spaces and commas", () => {
    expect(read('release:"1.0 beta","a,b" message:"two words"')).toMatchObject({
      release: ["1.0 beta", "a,b"],
      message: "two words",
    });
  });

  it("should cover every character of the text with parts", () => {
    const text = '  level:error  "a b" x ';
    const parts = parseExpression({ text, fields: testFields });

    expect(parts.map((part) => text.slice(part.start, part.end)).join("")).toBe(text);
  });

  it("should mark invalid and empty values", () => {
    const [part] = parseExpression({ text: "level:nope,", fields: testFields });

    expect(part?.kind === "filter" && part.values.map((value) => value.status)).toEqual([
      "invalid",
      "empty",
    ]);
  });
});
