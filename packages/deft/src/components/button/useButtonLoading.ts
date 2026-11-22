import { useRef, useState } from "react";

import type { ButtonProps } from "./types";

export interface UseButtonLoadingParams extends Pick<
  ButtonProps,
  "disabled" | "loading" | "onClick"
> {}

export const useButtonLoading = ({ disabled, loading, onClick }: UseButtonLoadingParams) => {
  const [asyncLoading, setAsyncLoading] = useState(false);
  const pending = useRef(false);
  const computedLoading = loading ?? asyncLoading;
  const computedDisabled = disabled === true || computedLoading;

  const onPromisedClick: ButtonProps["onClick"] = (event) => {
    if (computedDisabled || pending.current) {
      return undefined;
    }

    const result = onClick?.(event);

    if (result instanceof Promise) {
      const reset = () => {
        pending.current = false;
        setAsyncLoading(false);
      };

      pending.current = true;
      setAsyncLoading(true);
      void result.then(reset, reset);
    }

    return result;
  };

  return { loading: computedLoading, onClick: onPromisedClick };
};
