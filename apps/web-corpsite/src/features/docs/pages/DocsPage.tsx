import { getRouteApi } from "@tanstack/react-router";
import { useFumadocsLoader } from "fumadocs-core/source/client";
import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { Suspense } from "react";

import { getBaseLayoutOptions } from "@/libs/layout";

import { ApiContent, DocsContent } from "../widgets";

const route = getRouteApi("/docs/$");

export const DocsPage = () => {
  const page = useFumadocsLoader(route.useLoaderData());

  return (
    <DocsLayout {...getBaseLayoutOptions()} tree={page.pageTree}>
      {page.type === "openapi" ? (
        <ApiContent page={page.props} section={page.section} title={page.title} />
      ) : (
        <Suspense>
          <DocsContent path={page.path} section={page.section} />
        </Suspense>
      )}
    </DocsLayout>
  );
};
