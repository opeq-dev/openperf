import { setupI18n } from "@lingui/core";
import { describe, expect, it } from "vite-plus/test";
import { z } from "zod";

import { configureZod } from "./configureZod";

configureZod(setupI18n({ locale: "en", messages: { en: {} } }));

describe("configureZod", () => {
  it.each([
    { schema: z.string(), value: undefined, expected: "This field is required" },
    { schema: z.string(), value: 5, expected: "Enter a valid value" },
    { schema: z.string().min(1), value: "", expected: "Enter at least 1 character" },
    { schema: z.string().min(10), value: "short", expected: "Enter at least 10 characters" },
    { schema: z.string().max(3), value: "abcd", expected: "Enter no more than 3 characters" },
    { schema: z.array(z.string()).min(2), value: ["a"], expected: "Add at least 2 items" },
    { schema: z.array(z.string()).max(1), value: ["a", "b"], expected: "Add no more than 1 item" },
    { schema: z.set(z.string()).min(1), value: new Set(), expected: "Add at least 1 item" },
    { schema: z.number().min(5), value: 1, expected: "Enter a value of at least 5" },
    { schema: z.number().gt(5), value: 5, expected: "Enter a value greater than 5" },
    { schema: z.number().max(5), value: 9, expected: "Enter a value of at most 5" },
    { schema: z.number().lt(5), value: 5, expected: "Enter a value less than 5" },
    {
      schema: z.date().min(new Date(2026, 0, 2)),
      value: new Date(2026, 0, 1),
      expected: "This value is too small",
    },
    {
      schema: z.date().max(new Date(2026, 0, 1)),
      value: new Date(2026, 0, 2),
      expected: "This value is too large",
    },
    { schema: z.email(), value: "nope", expected: "Enter a valid email address" },
    { schema: z.url(), value: "nope", expected: "Enter a valid URL" },
    { schema: z.string().regex(/^a$/u), value: "b", expected: "Enter a valid value" },
    { schema: z.enum(["a", "b"]), value: "c", expected: "Choose one of the available options" },
    { schema: z.string().refine(() => false), value: "x", expected: "This value is invalid" },
    { schema: z.string().min(5, "Too short, friend"), value: "a", expected: "Too short, friend" },
  ])("should say $expected", ({ schema, value, expected }) => {
    expect(schema.safeParse(value).error?.issues[0]?.message).toBe(expected);
  });
});
