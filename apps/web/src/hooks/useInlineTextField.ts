import { useLingui } from "@lingui/react/macro";
import { type KeyboardEvent, useEffect, useState, useSyncExternalStore } from "react";

import { createInlineTextState } from "@/libs/inline-text";

interface UseInlineTextFieldParams {
  getErrorMessage?: (error: unknown) => string;
  multiline: boolean;
  onCommit: (next: string) => Promise<unknown>;
  validate?: (next: string) => Promise<string | undefined> | string | undefined;
  value: string;
}

export const useInlineTextField = (params: UseInlineTextFieldParams) => {
  const { t } = useLingui();
  const [store] = useState(() => createInlineTextState({ value: params.value }));
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);

  useEffect(() => store.sync(params.value), [params.value, store]);

  const commit = () =>
    store.commit({
      onCommit: params.onCommit,
      validate: params.validate,
      getError: (error) => params.getErrorMessage?.(error) ?? t`Could not save changes`,
    });

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (event.nativeEvent.isComposing) {
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      store.reset();
    }

    if (event.key === "Enter" && !params.multiline) {
      event.preventDefault();
      event.currentTarget.blur();
    }
  };

  return { ...state, commit, change: store.change, handleKeyDown };
};
