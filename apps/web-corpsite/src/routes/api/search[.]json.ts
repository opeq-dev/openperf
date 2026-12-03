import { createFileRoute } from "@tanstack/react-router";
import { createFromSource } from "fumadocs-core/search/server";

import { buildSearchIndex, source } from "@/libs/source";

const server = createFromSource(source, { buildIndex: buildSearchIndex, language: "english" });

export const Route = createFileRoute("/api/search.json")({
  server: {
    handlers: {
      GET: async () => server.staticGET(),
    },
  },
});
