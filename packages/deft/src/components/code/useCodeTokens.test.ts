import { beforeAll, describe, expect, it } from "bun:test";

import { renderHook, waitFor } from "@testing-library/react";

import { highlightCode } from "./highlightCode";
import type { CodeLanguage } from "./types";
import { useCodeTokens } from "./useCodeTokens";

interface CodeProps {
  code: string;
  language: CodeLanguage | undefined;
}

const readText = (tokens: ReturnType<typeof useCodeTokens>) => {
  return tokens?.map((line) => line.map((token) => token.content).join(""));
};

describe("useCodeTokens", () => {
  beforeAll(async () => {
    await Promise.all([
      highlightCode('const id = "a";\nreturn id;', "typescript"),
      highlightCode("SELECT 1", "sql"),
    ]);
  }, 30_000);

  it("should highlight the code line by line once the language loads", async () => {
    const { result } = renderHook(() => useCodeTokens('const id = "a";\nreturn id;', "typescript"));

    expect(result.current).toBeNull();

    await waitFor(() => {
      expect(readText(result.current)).toEqual(['const id = "a";', "return id;"]);
    });
  });

  it("should not highlight code without a language", async () => {
    const { result } = renderHook(() => useCodeTokens("SELECT 1", undefined));

    await Bun.sleep(50);

    expect(result.current).toBeNull();
  });

  it("should drop the tokens of the previous code until the new code is highlighted", async () => {
    const { rerender, result } = renderHook(
      ({ code, language }: CodeProps) => {
        return useCodeTokens(code, language);
      },
      { initialProps: { code: "SELECT 1", language: "sql" } },
    );

    await waitFor(() => {
      expect(readText(result.current)).toEqual(["SELECT 1"]);
    });

    rerender({ code: "SELECT 2", language: "sql" });

    expect(result.current).toBeNull();

    await waitFor(() => {
      expect(readText(result.current)).toEqual(["SELECT 2"]);
    });

    rerender({ code: "SELECT 2", language: undefined });

    expect(result.current).toBeNull();
  });
});
