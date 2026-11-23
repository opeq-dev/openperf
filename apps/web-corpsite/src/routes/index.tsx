import { createFileRoute } from "@tanstack/react-router";

import { APP_NAME } from "@/constants";
import { HomePage } from "@/features/home/pages";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: `${APP_NAME} — Compact self-hosted observability` },
      {
        name: "description",
        content:
          "Errors, traces, logs and performance in one dashboard. Open source, OpenTelemetry-native, and built to run on your own infrastructure.",
      },
    ],
  }),
  component: HomePage,
});
