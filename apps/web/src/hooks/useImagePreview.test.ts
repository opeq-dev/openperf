import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act } from "@testing-library/react";

import { renderHookWithProviders } from "@/testing";

import { useImagePreview } from "./useImagePreview";

const errors = { type: "Use PNG or JPEG", size: "Use an image up to 1 KB" };

const renderPreview = () => {
  const add = vi.spyOn(toastManager, "add").mockReturnValue("toast");
  const urls = ["blob:first", "blob:second"];
  vi.spyOn(URL, "createObjectURL").mockImplementation(() => urls.shift() ?? "blob:other");
  const revoke = vi.spyOn(URL, "revokeObjectURL").mockReturnValue(undefined);
  const rendered = renderHookWithProviders(() =>
    useImagePreview({ src: "/logo.png", accept: ["image/png"], maxBytes: 1024, errors }),
  );
  return { add, revoke, ...rendered };
};

const image = (type: string, size: number) => new File([new Uint8Array(size)], "logo", { type });

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useImagePreview", () => {
  it("should preview an accepted image instead of the current one", () => {
    const { result } = renderPreview();
    const file = image("image/png", 10);
    let selected: File | undefined;
    act(() => {
      selected = result.current.selectFile(file);
    });
    expect(selected).toBe(file);
    expect(result.current.image).toBe("blob:first");
  });

  it.each([
    {
      name: "an unsupported format",
      file: image("image/gif", 10),
      title: "Unsupported image format",
      description: errors.type,
    },
    {
      name: "a file over the size limit",
      file: image("image/png", 2048),
      title: "Image is too large",
      description: errors.size,
    },
  ])("should reject $name with a toast", ({ file, title, description }) => {
    const { add, result } = renderPreview();
    let selected: File | undefined = file;
    act(() => {
      selected = result.current.selectFile(file);
    });
    expect(selected).toBeUndefined();
    expect(result.current.image).toBe("/logo.png");
    expect(add).toHaveBeenCalledWith({ id: "image-picker", title, description, type: "danger" });
  });

  it("should ignore an empty selection", () => {
    const { add, result } = renderPreview();
    expect(result.current.selectFile()).toBeUndefined();
    expect(add).not.toHaveBeenCalled();
  });

  it("should hide the image once removed and bring it back on reset", () => {
    const { result } = renderPreview();
    act(() => result.current.removeImage());
    expect(result.current.image).toBeUndefined();
    act(() => result.current.resetImage());
    expect(result.current.image).toBe("/logo.png");
  });

  it("should release the previous preview when another image is picked", () => {
    const { result, revoke } = renderPreview();
    act(() => {
      result.current.selectFile(image("image/png", 10));
    });
    act(() => {
      result.current.selectFile(image("image/png", 10));
    });
    expect(revoke.mock.calls).toEqual([["blob:first"]]);
  });

  it("should warn when a picked image cannot be read", () => {
    const { add, result } = renderPreview();
    act(() => {
      result.current.selectFile(image("image/png", 10));
    });
    act(() => result.current.handleError());
    expect(result.current.failedSrc).toBe("blob:first");
    expect(add).toHaveBeenLastCalledWith(
      expect.objectContaining({ title: "Could not read this image" }),
    );
  });

  it("should mark the saved image as failed without a toast", () => {
    const { add, result } = renderPreview();
    act(() => result.current.handleError());
    expect(result.current.failedSrc).toBe("/logo.png");
    expect(add).not.toHaveBeenCalled();
  });
});
