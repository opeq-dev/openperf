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

interface RenderHookInRouterParams<Result> {
  organization?: null | OrganizationValue;
  path: string;
  seed?: (queryClient: QueryClient) => void;
  url: string;
  useHook: () => Result;
}

export const renderHookInRouter = async <Result,>(params: RenderHookInRouterParams<Result>) => {
  const { queryClient, wrapper } = createTestProviders(params.organization ?? null);
  const result: { current?: Result } = {};

  const Probe = () => {
    result.current = params.useHook();
    return null;
  };

  const rootRoute = createRootRoute();
  const organizationRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/$organizationSlug",
  });
  const appRoute = createRoute({ getParentRoute: () => organizationRoute, id: "_app" });
  const pageRoute = createRoute({
    getParentRoute: () => appRoute,
    path: params.path,
    component: Probe,
  });

  const router = createRouter({
    defaultNotFoundComponent: () => null,
    routeTree: rootRoute.addChildren([
      organizationRoute.addChildren([appRoute.addChildren([pageRoute])]),
    ]),
    history: createMemoryHistory({ initialEntries: [params.url] }),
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
