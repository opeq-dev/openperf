import { loader } from "fumadocs-core/source";

import { DOCS_ROUTE } from "@/constants";
import { docs } from "@/libs/collections";
import { resolveIcon } from "@/libs/icons";
import { openapi } from "@/libs/openapi";

const API_GROUPS = [
  { title: "Telemetry", folders: ["errors", "traces", "logs", "replays", "performance"] },
  {
    title: "Releases & builds",
    folders: ["releases", "release-health", "source-maps", "code-mappings"],
  },
  { title: "Alerting & integrations", folders: ["alert-rules", "integrations", "webhooks"] },
  {
    title: "Workspace",
    folders: [
      "projects",
      "environments",
      "api-tokens",
      "mcp-settings",
      "organizations",
      "users",
      "audit-log",
      "health",
    ],
  },
] as const;

const toSlug = (title: string) =>
  title
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/gu, "-")
    .replaceAll(/^-|-$/gu, "");

const toApiPages = (folders: string[]) => {
  const grouped = API_GROUPS.flatMap((group) => [`---${group.title}---`].concat(group.folders));
  const ungrouped = folders.filter((folder) => !grouped.includes(folder));

  return ["index", ...grouped, ...(ungrouped.length > 0 ? ["---Other---", ...ungrouped] : [])];
};

const apiSource = await openapi.staticSource({
  baseDir: "api",
  groupBy: "tag",
  meta: { folderStyle: "folder" },
  name: (output: { info: { title: string } }) => toSlug(output.info.title),
});

const apiMeta = apiSource.files.find((file) => file.path === "api/meta.json");

if (apiMeta?.type === "meta") {
  Object.assign(apiMeta.data, {
    title: "API",
    root: true,
    pages: toApiPages(apiMeta.data.pages ?? []),
  });
}

export const source = loader(
  { docs: docs.toFumadocsSource(), openapi: apiSource },
  { baseUrl: DOCS_ROUTE, icon: resolveIcon, plugins: [openapi.loaderPlugin()] },
);
