import { afterEach, describe, expect, it, vi } from "bun:test";

import { renderHook, waitFor } from "@testing-library/react";

import { toastManager } from "../components/toast";
import { useCopy } from "./useCopy";

describe("useCopy", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should copy the text and then show the toast", async () => {
    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    const add = vi.spyOn(toastManager, "add").mockReturnValue("toast");
    const { result } = renderHook(() => useCopy());

    result.current("opf_secret", { description: "Paste it into your app", title: "DSN copied" });

    await waitFor(() => {
      expect(add).toHaveBeenCalledWith({
        description: "Paste it into your app",
        title: "DSN copied",
      });
    });
    expect(writeText).toHaveBeenCalledWith("opf_secret");
  });
});
