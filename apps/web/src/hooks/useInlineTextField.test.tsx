import { describe, expect, it, vi } from "bun:test";

import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";

import { createTestProviders } from "@/testing";

import { useInlineTextField } from "./useInlineTextField";

interface FieldProps {
  getErrorMessage?: (error: unknown) => string;
  multiline?: boolean;
  onCommit: (next: string) => Promise<unknown>;
  value: string;
}

const Field = ({ multiline = false, ...params }: FieldProps) => {
  const field = useInlineTextField({ ...params, multiline });

  return (
    <>
      <input
        aria-label="Name"
        onBlur={() => void field.commit()}
        onChange={(event) => field.change(event.target.value)}
        onKeyDown={field.handleKeyDown}
        value={field.draft}
      />
      <output>{field.error}</output>
    </>
  );
};

const renderField = (props: Partial<FieldProps> = {}) => {
  const onCommit = vi.fn<(next: string) => Promise<unknown>>(() => Promise.resolve());
  const { wrapper } = createTestProviders();
  const fieldProps = { onCommit, value: "Before", ...props };
  const rendered = render(<Field {...fieldProps} />, { wrapper });
  const input = screen.getByRole<HTMLInputElement>("textbox", { name: "Name" });
  input.focus();
  return {
    input,
    onCommit: fieldProps.onCommit,
    rerender: (value: string) => rendered.rerender(<Field {...fieldProps} value={value} />),
  };
};

describe("useInlineTextField", () => {
  it("should save the edit when Enter leaves a single-line field", async () => {
    const { input, onCommit } = renderField();
    fireEvent.change(input, { target: { value: " After " } });
    fireEvent.keyDown(input, { key: "Enter" });
    await waitFor(() => expect(onCommit).toHaveBeenCalledWith("After"));
  });

  it("should keep a multiline field focused on Enter", () => {
    const { input, onCommit } = renderField({ multiline: true });
    fireEvent.change(input, { target: { value: "After" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(document.activeElement).toBe(input);
    expect(onCommit).not.toHaveBeenCalled();
  });

  it("should restore the saved value on Escape", () => {
    const { input } = renderField();
    fireEvent.change(input, { target: { value: "After" } });
    fireEvent.keyDown(input, { key: "Escape" });
    expect(input.value).toBe("Before");
  });

  it("should ignore keys while an input method is composing", () => {
    const { input } = renderField();
    fireEvent.change(input, { target: { value: "After" } });
    fireEvent.keyDown(input, { key: "Escape", isComposing: true });
    expect(input.value).toBe("After");
  });

  it.each([
    { name: "a generic message", getErrorMessage: undefined, expected: "Could not save changes" },
    {
      name: "the mapped message",
      getErrorMessage: () => "Name is taken",
      expected: "Name is taken",
    },
  ])("should show $name when saving fails", async ({ getErrorMessage, expected }) => {
    const { input } = renderField({
      getErrorMessage,
      onCommit: () => Promise.reject(new Error("offline")),
    });
    fireEvent.change(input, { target: { value: "After" } });
    act(() => input.blur());
    expect(await screen.findByText(expected)).toBeTruthy();
  });

  it("should follow a new saved value while the field is untouched", () => {
    const { input, rerender } = renderField();
    rerender("Renamed elsewhere");
    expect(input.value).toBe("Renamed elsewhere");
  });
});
