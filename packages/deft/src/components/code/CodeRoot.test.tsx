import { afterEach, describe, expect, it, vi } from "bun:test";

import { setupI18n } from "@lingui/core";
import { I18nProvider } from "@lingui/react";
import { fireEvent, render, waitFor } from "@testing-library/react";

import { Code } from "./CodeRoot";

const i18n = setupI18n({ locale: "en", messages: { en: {} } });

const renderCode = (code: string) =>
  render(
    <I18nProvider i18n={i18n}>
      <Code code={code} language="typescript" />
    </I18nProvider>,
  );

describe("Code", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should copy the code without line numbers and confirm it when the button is pressed", async () => {
    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    const { getByRole } = renderCode("const value = 12;\n\nconsole.log(value);");

    fireEvent.click(getByRole("button", { name: "Copy" }));

    await waitFor(() => {
      expect(getByRole("button").getAttribute("aria-label")).toBe("Copied");
    });
    expect(writeText).toHaveBeenCalledWith("const value = 12;\n\nconsole.log(value);");
  });

  it("should offer to copy again after the confirmation times out", async () => {
    vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    const { getByRole } = renderCode("mkdir example");

    fireEvent.click(getByRole("button", { name: "Copy" }));
    await waitFor(() => {
      expect(getByRole("button").getAttribute("aria-label")).toBe("Copied");
    });

    await waitFor(
      () => {
        expect(getByRole("button").getAttribute("aria-label")).toBe("Copy");
      },
      { timeout: 2500 },
    );
  });
});
