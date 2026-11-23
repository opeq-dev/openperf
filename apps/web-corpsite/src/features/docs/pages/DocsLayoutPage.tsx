import { getRouteApi, Outlet } from "@tanstack/react-router";
import { useFumadocsLoader } from "fumadocs-core/source/client";
import { DocsLayout } from "fumadocs-ui/layouts/docs";

import { getBaseLayoutOptions } from "@/libs/layout";

const route = getRouteApi("/docs/_layout");

export const DocsLayoutPage = () => {
  const { pageTree } = useFumadocsLoader(route.useLoaderData());

  return (
    <DocsLayout {...getBaseLayoutOptions()} tree={pageTree}>
      <Outlet />
    </DocsLayout>
  );
};
