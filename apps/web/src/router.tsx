import { createRouter } from "@tanstack/react-router";
import { setupRouterSsrQueryIntegration } from "@tanstack/react-router-ssr-query";
import { getGlobalStartContext } from "@tanstack/react-start";

import { apiOrganizationId, readLocale } from "@/functions/isomorphic";
import { configureZod, createI18n } from "@/libs/i18n";
import { createQueryClient } from "@/libs/react-query";

import { routeTree } from "./routeTree.gen";

export const getRouter = async () => {
  const i18n = await createI18n(readLocale());
  const queryClient = createQueryClient(i18n);

  if (!import.meta.env.SSR) {
    configureZod(i18n);
  }

  const router = createRouter({
    routeTree,
    scrollRestoration: true,
    ssr: { nonce: getGlobalStartContext()?.nonce },
    defaultViewTransition: {
      types: ({ fromLocation, toLocation }) => {
        const from = fromLocation?.pathname.split("/")[2] === "settings";
        const to = toLocation.pathname.split("/")[2] === "settings";

        if (
          !fromLocation ||
          fromLocation.pathname === toLocation.pathname ||
          document.documentElement.hasAttribute("data-reduce-motion") ||
          window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
          return false;
        }

        if (from && to) {
          return ["page"];
        }

        if (from === to) {
          return false;
        }

        return [to ? "settings-enter" : "settings-leave"];
      },
    },
    context: { queryClient, i18n },
    dehydrate: () => ({ organizationId: apiOrganizationId.read() }),
    hydrate: (dehydrated) => {
      if (dehydrated.organizationId) {
        apiOrganizationId.write(dehydrated.organizationId);
      }
    },
  });

  setupRouterSsrQueryIntegration({ router, queryClient });
  return router;
};

declare module "@tanstack/history" {
  interface HistoryState {
    email?: string;
  }
}

declare module "@tanstack/react-router" {
  interface Register {
    router: Awaited<ReturnType<typeof getRouter>>;
  }
}

declare module "@tanstack/react-start" {
  interface Register {
    server: { requestContext: { nonce: string } };
  }
}
