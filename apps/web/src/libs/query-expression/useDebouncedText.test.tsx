import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";

import { useDebouncedText } from "./useDebouncedText";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

const renderText = (
  value = "",
  options: Pick<Parameters<typeof useDebouncedText>[0], "normalize" | "validate"> = {},
) => {
  const onCommit = vi.fn<(next: string) => void>();
  const rendered = renderHook(
    (props: { value: string }) =>
      useDebouncedText({ value: props.value, onCommit, delayMs: 100, ...options }),
    { initialProps: { value } },
  );

  return { onCommit, ...rendered };
};

describe("useDebouncedText", () => {
  it("should commit only the last draft once typing pauses", () => {
    const { onCommit, result } = renderText();
    act(() => result.current.setDraft("c"));
    act(() => {
      vi.advanceTimersByTime(50);
    });
    act(() => result.current.setDraft("ch"));
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(onCommit.mock.calls).toEqual([["ch"]]);
  });

  it("should not commit a draft that went back to the committed text", () => {
    const { onCommit, result } = renderText("checkout");
    act(() => result.current.setDraft("check"));
    act(() => result.current.setDraft("checkout"));
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(onCommit).not.toHaveBeenCalled();
  });

  it("should take an outside value over the pending draft", () => {
    const { onCommit, result, rerender } = renderText();
    act(() => result.current.setDraft("typing"));
    rerender({ value: "from url" });
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(result.current.draft).toBe("from url");
    expect(onCommit).not.toHaveBeenCalled();
  });

  it("should reset the draft without committing it", () => {
    const { onCommit, result } = renderText("old");
    act(() => result.current.reset("new"));
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(result.current.draft).toBe("new");
    expect(onCommit).not.toHaveBeenCalled();
  });

  it("should not commit a draft that normalizes to the committed text", () => {
    const { onCommit, result } = renderText("a b", {
      normalize: (text) => text.trim().split(/\s+/u).join(" "),
    });
    act(() => result.current.setDraft("a   b "));
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(result.current.draft).toBe("a   b ");
    expect(onCommit).not.toHaveBeenCalled();
  });

  it("should not commit an invalid draft and commit once it is fixed", () => {
    const { onCommit, result } = renderText("", { validate: (text) => !text.includes("!") });
    act(() => result.current.setDraft("bad!"));
    act(() => result.current.flush());
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(onCommit).not.toHaveBeenCalled();
    act(() => result.current.setDraft("good"));
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(onCommit.mock.calls).toEqual([["good"]]);
  });

  it("should commit the pending draft at once when flushed", () => {
    const { onCommit, result } = renderText();
    act(() => result.current.setDraft("now"));
    act(() => result.current.flush());
    expect(onCommit.mock.calls).toEqual([["now"]]);
  });
});
