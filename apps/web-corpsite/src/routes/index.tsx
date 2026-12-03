import { createFileRoute } from "@tanstack/react-router";

import { APP_NAME, SITE_ORIGIN } from "@/constants";
import { HomePage } from "@/features/home/pages";

export const Route = createFileRoute("/")({
  head: () => ({
    links: [{ rel: "canonical", href: `${SITE_ORIGIN}/` }],
    meta: [
      { title: `${APP_NAME} — Compact self-hosted observability` },
      {
        name: "description",
        content:
          "Errors, traces, logs and performance in one dashboard. Open source, OpenTelemetry-native, and built to run on your own infrastructure.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE_ORIGIN}/` },
      { property: "og:title", content: `${APP_NAME} — Compact self-hosted observability` },
      {
        property: "og:description",
        content:
          "Errors, traces, logs and performance in one dashboard. Open source, OpenTelemetry-native, and built to run on your own infrastructure.",
      },
    ],
  }),
  component: HomePage,
});
