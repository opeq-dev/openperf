import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";

import { LOADER_STALE_TIME } from "@/constants";
import { DocsLayoutPage } from "@/features/docs/pages";
import { getPageSection, source } from "@/libs/source";

const loadNavigation = createServerFn({ method: "GET" })
  .middleware([staticFunctionMiddleware])
  .handler(async () => {
    return {
      pageTree: await source.serializePageTree(source.getPageTree()),
      pages: Object.fromEntries(
        source
          .getPages()
          .filter((page) => page.type !== "openapi")
          .map((page) => [page.url, { path: page.path, section: getPageSection(page.url) }]),
      ),
    };
  });

export const Route = createFileRoute("/docs/_layout")({
  component: DocsLayoutPage,
  loader: async () => loadNavigation(),
  staleTime: LOADER_STALE_TIME,
});
