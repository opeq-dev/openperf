import { renderHook } from "@testing-library/react";

import { createTestProviders } from "./createTestProviders";

export const renderHookWithProviders = <Result,>(hook: () => Result) => {
  const { queryClient, wrapper } = createTestProviders();

  return { queryClient, ...renderHook(hook, { wrapper }) };
};
