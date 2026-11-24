import { renderHook } from "@testing-library/react";

import type { OrganizationValue } from "@/providers/organization-provider";

import { createTestProviders } from "./createTestProviders";

interface RenderHookWithProvidersOptions {
  organization?: null | OrganizationValue;
}

export const renderHookWithProviders = <Result,>(
  hook: () => Result,
  options: RenderHookWithProvidersOptions = {},
) => {
  const { queryClient, wrapper } = createTestProviders(options.organization ?? null);

  return { queryClient, ...renderHook(hook, { wrapper }) };
};
