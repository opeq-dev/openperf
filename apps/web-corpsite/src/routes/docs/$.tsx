import { createFileRoute, notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";

import { APP_NAME } from "@/constants";
import { DocsPage } from "@/features/docs/pages";
import { docs } from "@/libs/collections";
import { getPageSection, source } from "@/libs/source";

const loadPage = createServerFn({ method: "GET" })
  .validator((slugs: string[]) => slugs)
  .middleware([staticFunctionMiddleware])
  .handler(async ({ data }) => {
    const page = source.getPage(data);

    if (!page) {
      throw notFound();
    }

    const shared = {
      title: page.data.title,
      description: page.data.description,
      section: getPageSection(page.url),
      pageTree: await source.serializePageTree(source.getPageTree()),
    };

    return page.type === "openapi"
      ? { ...shared, type: "openapi" as const, props: page.data.getOpenAPIPageProps() }
      : { ...shared, type: "docs" as const, path: page.path };
  });

export const Route = createFileRoute("/docs/$")({
  component: DocsPage,
  loader: async ({ params }) => {
    const data = await loadPage({ data: params._splat?.split("/") ?? [] });

    if (data.type === "docs") {
      await docs.getPage(data.path)?.preload();
    }

    return data;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.title} · ${APP_NAME}` },
          { name: "description", content: loaderData.description },
        ]
      : [],
  }),
});
