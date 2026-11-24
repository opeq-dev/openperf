import { describe, expect, it, vi } from "bun:test";

import { act, fireEvent, render } from "@testing-library/react";

import { useButtonLoading, type UseButtonLoadingParams } from "./useButtonLoading";

const LoadingButton = (props: UseButtonLoadingParams) => {
  const { loading, onClick } = useButtonLoading(props);
  return <button aria-busy={loading} aria-label="Save" onClick={onClick} type="button" />;
};

const renderButton = (props: UseButtonLoadingParams) => {
  const { getByRole } = render(<LoadingButton {...props} />);
  return getByRole("button");
};

describe("useButtonLoading", () => {
  it("should show loading and ignore clicks until the returned promise resolves", async () => {
    const { promise, resolve } = Promise.withResolvers<undefined>();
    const onClick = vi.fn<() => Promise<undefined>>(() => promise);
    const button = renderButton({ onClick });

    fireEvent.click(button);
    fireEvent.click(button);

    expect(button.getAttribute("aria-busy")).toBe("true");
    expect(onClick).toHaveBeenCalledOnce();

    await act(async () => {
      resolve(undefined);
      await promise;
    });

    expect(button.getAttribute("aria-busy")).toBe("false");

    await act(async () => {
      fireEvent.click(button);
      await promise;
    });

    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it("should stop loading when the returned promise rejects", async () => {
    const { promise, reject } = Promise.withResolvers<undefined>();
    const button = renderButton({ onClick: () => promise });

    fireEvent.click(button);

    await act(async () => {
      reject(new Error("save failed"));
      await promise.catch(() => undefined);
    });

    expect(button.getAttribute("aria-busy")).toBe("false");
  });

  it("should not show loading when the handler returns no promise", () => {
    const onClick = vi.fn<() => void>();
    const button = renderButton({ onClick });

    fireEvent.click(button);
    fireEvent.click(button);

    expect(button.getAttribute("aria-busy")).toBe("false");
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it.each([
    { when: "it is disabled", props: { disabled: true } },
    { when: "it is loading", props: { loading: true } },
  ])("should ignore clicks when $when", ({ props }) => {
    const onClick = vi.fn<() => void>();
    const button = renderButton({ ...props, onClick });

    fireEvent.click(button);

    expect(onClick).not.toHaveBeenCalled();
  });
});
