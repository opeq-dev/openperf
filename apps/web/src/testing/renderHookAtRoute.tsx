import type { QueryClient } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { render, waitFor } from "@testing-library/react";

import type { OrganizationValue } from "@/providers/organization-provider";

import { createTestProviders } from "./createTestProviders";

interface RenderHookAtRouteParams<Result> {
  context?: Record<string, unknown>;
  organization?: null | OrganizationValue;
  path: string;
  seed?: (queryClient: QueryClient) => void;
  url: string;
  useHook: () => Result;
}

export const renderHookAtRoute = async <Result,>(params: RenderHookAtRouteParams<Result>) => {
  const { queryClient, wrapper } = createTestProviders(params.organization ?? null);
  const result: { current?: Result } = {};

  const Probe = () => {
    result.current = params.useHook();
    return null;
  };

  const rootRoute = createRootRoute();
  const router = createRouter({
    defaultNotFoundComponent: () => null,
    routeTree: rootRoute.addChildren([
      createRoute({ getParentRoute: () => rootRoute, path: params.path, component: Probe }),
    ]),
    history: createMemoryHistory({ initialEntries: [params.url] }),
    context: params.context ?? {},
  });

  params.seed?.(queryClient);
  render(<RouterProvider router={router} />, { wrapper });
  await waitFor(() => {
    if (!("current" in result)) {
      throw new Error("The hook has not rendered yet");
    }
  });

  return { queryClient, result, router };
};
