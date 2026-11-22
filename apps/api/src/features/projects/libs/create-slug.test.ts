import { describe, expect, it } from "vite-plus/test";

import { createSlug } from "./create-slug";

const suffix = /-[0-9a-z]{6}$/u;

const getBase = (value: string) => createSlug(value).replace(suffix, "");

describe("createSlug", () => {
  it("should end every slug with a random six character suffix", () => {
    expect(createSlug("Acme")).toMatch(suffix);
    expect(createSlug("Acme")).not.toBe(createSlug("Acme"));
  });

  it("should lowercase the name and join words with single dashes", () => {
    expect(getBase("  My  Cool__Project! ")).toBe("my-cool-project");
  });

  it("should strip accents from latin letters", () => {
    expect(getBase("Café Crème")).toBe("cafe-creme");
  });

  it("should fall back to workspace when nothing usable remains", () => {
    expect(getBase("Проект 🚀")).toBe("workspace");
  });

  it("should cap the base at 48 characters", () => {
    expect(getBase("a".repeat(100))).toHaveLength(48);
  });

  it("should not leave a double dash when the cap lands on a separator", () => {
    expect(createSlug(`${"a".repeat(47)} b`)).toMatch(new RegExp(`^a{47}-[0-9a-z]{6}$`, "u"));
  });
});
