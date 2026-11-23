import { createFileRoute } from "@tanstack/react-router";

import { NotFoundPage } from "@/features/route-errors/pages";

export const Route = createFileRoute("/404")({
  head: () => ({
    meta: [{ name: "robots", content: "noindex" }],
  }),
  component: NotFoundPage,
});
