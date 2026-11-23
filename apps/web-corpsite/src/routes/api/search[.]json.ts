import { createFileRoute } from "@tanstack/react-router";
import { createFromSource } from "fumadocs-core/search/server";

import { source } from "@/libs/source";

const server = createFromSource(source, { language: "english" });

export const Route = createFileRoute("/api/search.json")({
  server: {
    handlers: {
      GET: async () => server.staticGET(),
    },
  },
});
