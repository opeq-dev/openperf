import { useLayoutEffect, useRef } from "react";

export interface UseWaterfallRowRegistrationParams {
  id: string;
  registerRow: (id: string, element: HTMLDivElement) => () => void;
}

export const useWaterfallRowRegistration = ({
  id,
  registerRow,
}: UseWaterfallRowRegistrationParams) => {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = ref.current;

    return element ? registerRow(id, element) : () => {};
  }, [id, registerRow]);

  return ref;
};
