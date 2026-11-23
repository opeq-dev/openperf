import { getRouteApi } from "@tanstack/react-router";
import { Suspense } from "react";

import { ApiContent, DocsContent } from "../widgets";

const route = getRouteApi("/docs/_layout/$");

export const DocsPage = () => {
  const page = route.useLoaderData();

  return page.type === "openapi" ? (
    <ApiContent page={page.props} section={page.section} title={page.title} />
  ) : (
    <Suspense>
      <DocsContent path={page.path} section={page.section} />
    </Suspense>
  );
};
