import type { I18n } from "@lingui/core";
import { I18nProvider } from "@lingui/react";
import { Toast, Tooltip } from "@openperf/deft";
import type { QueryClient } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
  redirect,
  Scripts,
  useRouteContext,
} from "@tanstack/react-router";
import type { ReactNode } from "react";

import { NotFoundPage, RouteErrorPage } from "@/features/route-errors/pages";
import { ensureApiFetch, readPublicEnv } from "@/functions/isomorphic";
import { buildSignInHref, isSignInPath, sessionQueryOptions } from "@/libs/auth";
import { toThemeColors } from "@/libs/preferences";
import { PUBLIC_ENV_GLOBAL } from "@/libs/public-env";
import { AuthProvider } from "@/providers/auth-provider";
import { PreferencesProvider, usePreferences } from "@/providers/preferences-provider";

import styles from "@/styles.css?url";

interface RootDocumentProps {
  children: ReactNode;
}

interface RouterContext {
  i18n: I18n;
  queryClient: QueryClient;
}

const RootDocument = ({ children }: RootDocumentProps) => {
  const { i18n } = useRouteContext({ from: "__root__" });
  const { preferences } = usePreferences();
  const themeColors = toThemeColors(preferences);

  return (
    <html
      data-accent={preferences.accent}
      data-palette="minimal"
      data-reduce-motion={preferences.reduceMotion ? "" : undefined}
      data-theme={preferences.theme}
      lang={i18n.locale}
    >
      <head>
        <HeadContent />
        <meta
          content={themeColors.light}
          media="(prefers-color-scheme: light)"
          name="theme-color"
        />
        <meta content={themeColors.dark} media="(prefers-color-scheme: dark)" name="theme-color" />
      </head>
      <body>
        <I18nProvider i18n={i18n}>
          <Tooltip.Provider>
            <Toast.Provider>
              <div className="isolate">{children}</div>
            </Toast.Provider>
          </Tooltip.Provider>
        </I18nProvider>
        <Scripts />
      </body>
    </html>
  );
};

interface RootShellProps {
  children: ReactNode;
}

const RootShell = ({ children }: RootShellProps) => (
  <PreferencesProvider>
    <RootDocument>{children}</RootDocument>
  </PreferencesProvider>
);

const RootComponent = () => (
  <AuthProvider>
    <Outlet />
  </AuthProvider>
);

export const Route = createRootRouteWithContext<RouterContext>()({
  beforeLoad: async ({ context, location }) => {
    await ensureApiFetch();

    const session = await context.queryClient.query({
      ...sessionQueryOptions(),
      staleTime: "static",
    });

    if (!session && !isSignInPath(location.pathname)) {
      throw redirect({ href: buildSignInHref(location) });
    }

    return { session };
  },
  head: () => ({
    scripts: [
      {
        children: `window.${PUBLIC_ENV_GLOBAL}=${JSON.stringify(readPublicEnv()).replaceAll("<", "\\u003c")}`,
      },
    ],
    links: [
      { rel: "stylesheet", href: styles },
      { rel: "icon", href: "/favicon.ico", sizes: "32x32" },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      { rel: "manifest", href: "/manifest.webmanifest" },
    ],
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "OpenPerf" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  errorComponent: RouteErrorPage,
  notFoundComponent: NotFoundPage,
});
