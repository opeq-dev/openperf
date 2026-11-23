import { createFileRoute, notFound } from "@tanstack/react-router";

import { ExamplePreviewPage } from "@/features/deft/pages";
import { EXAMPLES } from "@/libs/examples";

export const Route = createFileRoute("/preview/$")({
  component: ExamplePreviewPage,
  loader: ({ params }) => {
    if (!Object.hasOwn(EXAMPLES, params._splat ?? "")) {
      throw notFound();
    }

    return { path: params._splat ?? "" };
  },
  notFoundComponent: () => null,
});
