import { describe, expect, it, vi } from "bun:test";

import { render, renderHook } from "@testing-library/react";

import {
  useWaterfallRowRegistration,
  type UseWaterfallRowRegistrationParams,
} from "./useWaterfallRowRegistration";

const Row = (props: UseWaterfallRowRegistrationParams) => {
  const ref = useWaterfallRowRegistration(props);
  return <div ref={ref} />;
};

const createRegisterRow = () => {
  const unregister = vi.fn<() => void>();
  const registerRow = vi.fn<UseWaterfallRowRegistrationParams["registerRow"]>(() => unregister);
  return { registerRow, unregister };
};

describe("useWaterfallRowRegistration", () => {
  it("should register the row element under its id and unregister it when the id changes or the row unmounts", () => {
    const { registerRow, unregister } = createRegisterRow();
    const { container, rerender, unmount } = render(<Row id="a" registerRow={registerRow} />);
    const row = container.querySelector("div");

    if (!row) {
      throw new Error("Expected the waterfall row");
    }

    rerender(<Row id="b" registerRow={registerRow} />);

    expect(registerRow.mock.calls).toEqual([
      ["a", row],
      ["b", row],
    ]);
    expect(unregister).toHaveBeenCalledOnce();

    unmount();

    expect(unregister).toHaveBeenCalledTimes(2);
  });

  it("should not register anything when the ref is not attached", () => {
    const { registerRow, unregister } = createRegisterRow();
    const { unmount } = renderHook(() => useWaterfallRowRegistration({ id: "a", registerRow }));

    unmount();

    expect(registerRow).not.toHaveBeenCalled();
    expect(unregister).not.toHaveBeenCalled();
  });
});
