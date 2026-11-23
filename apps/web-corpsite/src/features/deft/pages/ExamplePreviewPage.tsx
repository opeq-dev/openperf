import { getRouteApi } from "@tanstack/react-router";
import { Suspense } from "react";

import { EXAMPLES } from "@/libs/examples";

const route = getRouteApi("/preview/$");

export const ExamplePreviewPage = () => {
  const Example = EXAMPLES[route.useLoaderData().path];

  return <Suspense>{Example && <Example />}</Suspense>;
};
