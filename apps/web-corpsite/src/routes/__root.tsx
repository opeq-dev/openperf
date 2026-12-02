import { createRootRoute, HeadContent, Outlet, Scripts, useLocation } from "@tanstack/react-router";
import { RootProvider } from "fumadocs-ui/provider/tanstack";

import { SearchDialog } from "@/components/search-dialog";
import { APP_NAME, DOCS_ROUTE, PREVIEW_ROUTE } from "@/constants";
import { NotFoundPage } from "@/features/route-errors/pages";

import styles from "@/styles/index.css?url";
import previewStyles from "@/styles/preview.css?url";

const RootComponent = () => {
  const location = useLocation();

  return location.pathname.startsWith(`${PREVIEW_ROUTE}/`) ? (
    <html
      {...(location.pathname.startsWith(`${PREVIEW_ROUTE}/foundations/`)
        ? {}
        : { "data-accent": "cobalt", "data-palette": "minimal" })}
      data-theme={
        new URLSearchParams(location.searchStr).get("theme") === "light" ? "light" : "dark"
      }
      lang="en"
    >
      <head>
        <HeadContent />
      </head>
      <body>
        <Outlet />
        <Scripts />
      </body>
    </html>
  ) : (
    <html lang="en" suppressHydrationWarning={true}>
      <head>
        <HeadContent />
      </head>
      <body className="flex min-h-screen flex-col">
        <RootProvider search={{ SearchDialog }}>
          <Outlet />
        </RootProvider>
        <Scripts />
      </body>
    </html>
  );
};

export const Route = createRootRoute({
  head: ({ matches }) => ({
    links: [
      {
        rel: "stylesheet",
        href: matches.some(({ pathname }) => pathname.startsWith(`${PREVIEW_ROUTE}/`))
          ? previewStyles
          : styles,
      },
      ...(matches.some(({ pathname }) => pathname.startsWith(`${DOCS_ROUTE}/deft`))
        ? [{ rel: "preload", as: "style", href: previewStyles }]
        : []),
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
    ],
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: APP_NAME },
      { property: "og:site_name", content: APP_NAME },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RootComponent,
  notFoundComponent: NotFoundPage,
});
