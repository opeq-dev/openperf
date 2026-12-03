import { createFileRoute, notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";

import { APP_NAME, DOCS_ROUTE, LOADER_STALE_TIME, SITE_ORIGIN } from "@/constants";
import { DocsPage } from "@/features/docs/pages";
import { docs } from "@/libs/collections";
import { getPageSection, source } from "@/libs/source";

const loadApiPage = createServerFn({ method: "GET" })
  .validator((slugs: string[]) => slugs)
  .middleware([staticFunctionMiddleware])
  .handler(({ data }) => {
    const page = source.getPage(data);

    if (page?.type !== "openapi") {
      throw notFound();
    }

    return {
      type: "openapi" as const,
      title: page.data.title,
      description: page.data.description,
      section: getPageSection(page.url),
      props: page.data.getOpenAPIPageProps(),
    };
  });

export const Route = createFileRoute("/docs/_layout/$")({
  component: DocsPage,
  loader: async ({ params, parentMatchPromise }) => {
    const slugs = params._splat?.split("/").filter(Boolean) ?? [];
    const entry = (await parentMatchPromise).loaderData?.pages[[DOCS_ROUTE, ...slugs].join("/")];

    if (!entry) {
      return loadApiPage({ data: slugs });
    }

    const page = docs.getPage(entry.path);

    if (!page) {
      throw notFound();
    }

    await page.preload();

    return {
      type: "docs" as const,
      title: page.title,
      description: page.description,
      ...entry,
    };
  },
  staleTime: LOADER_STALE_TIME,
  head: ({ loaderData, match }) => ({
    links: [{ rel: "canonical", href: `${SITE_ORIGIN}${match.pathname}` }],
    meta: loaderData
      ? [
          { title: `${loaderData.title} · ${APP_NAME}` },
          { name: "description", content: loaderData.description },
          { property: "og:type", content: "article" },
          { property: "og:url", content: `${SITE_ORIGIN}${match.pathname}` },
          { property: "og:title", content: loaderData.title },
          { property: "og:description", content: loaderData.description },
        ]
      : [],
  }),
});
