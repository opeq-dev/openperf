import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { lingui } from "@lingui/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { fumadocsMdx } from "fumadocs-mdx/vite";
import {
  createFileSystemGeneratorCache,
  createGenerator,
  remarkAutoTypeTable,
} from "fumadocs-typescript";
import { defineConfig } from "vite";

const typeTableGenerator = createGenerator({
  cache: createFileSystemGeneratorCache("node_modules/.cache/fumadocs-typescript"),
});

const toSlug = (value: string) =>
  value
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/gu, "-")
    .replaceAll(/^-|-$/gu, "");

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const readOpenApiUrls = () => {
  const raw: unknown = JSON.parse(
    readFileSync(join(import.meta.dirname, "../web/openapi.json"), "utf8"),
  );
  const paths = isRecord(raw) && isRecord(raw.paths) ? raw.paths : {};

  return Object.entries(paths)
    .filter(([path]) => !path.startsWith("/api/auth/"))
    .flatMap(([, item]) => (isRecord(item) ? Object.values(item) : []))
    .filter((item) => isRecord(item))
    .flatMap((operation) => {
      const summary = typeof operation.summary === "string" ? operation.summary : null;
      const tag =
        Array.isArray(operation.tags) && typeof operation.tags[0] === "string"
          ? operation.tags[0]
          : null;

      return summary && tag ? [`/docs/api/${toSlug(tag)}/${toSlug(summary)}`] : [];
    });
};

const collectPrerenderPages = () => {
  const docsDirectory = join(import.meta.dirname, "content/docs");
  const examplesDirectory = join(import.meta.dirname, "examples");

  const docUrls = [
    ...readdirSync(docsDirectory, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.name.endsWith(".mdx"))
      .map((entry) => {
        const relative = join(entry.parentPath, entry.name).slice(docsDirectory.length + 1, -4);
        const segments = relative
          .split("/")
          .filter((segment) => !segment.startsWith("(") && segment !== "index");
        return ["/docs", ...segments].join("/");
      }),
    ...readOpenApiUrls(),
  ];

  const meta: unknown = JSON.parse(readFileSync(join(docsDirectory, "meta.json"), "utf8"));
  const sections =
    isRecord(meta) && Array.isArray(meta.pages)
      ? meta.pages.filter((page): page is string => typeof page === "string")
      : [];

  const sectionLlms = sections.map((section) => {
    const path = section.startsWith("(") ? "/docs/llms-full.txt" : `/docs/${section}/llms-full.txt`;
    return { path, prerender: { outputPath: path }, sitemap: { exclude: true } };
  });

  const previewPages = readdirSync(examplesDirectory, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.name.endsWith(".tsx"))
    .map((entry) => {
      const slug = `${entry.parentPath.slice(examplesDirectory.length + 1)}/${entry.name.slice(0, -4)}`;
      return { path: `/preview/${slug}`, sitemap: { exclude: true } };
    });

  return [
    { path: "/" },
    { path: "/404", prerender: { outputPath: "/404.html" }, sitemap: { exclude: true } },
    {
      path: "/api/search.json",
      prerender: { outputPath: "/api/search.json" },
      sitemap: { exclude: true },
    },
    { path: "/llms.txt", prerender: { outputPath: "/llms.txt" }, sitemap: { exclude: true } },
    {
      path: "/llms-full.txt",
      prerender: { outputPath: "/llms-full.txt" },
      sitemap: { exclude: true },
    },
    ...sectionLlms,
    ...docUrls.flatMap((url) => [
      { path: url },
      { path: `${url}.md`, prerender: { outputPath: `${url}.md` }, sitemap: { exclude: true } },
    ]),
    ...previewPages,
  ];
};

export default defineConfig(({ command }) => ({
  plugins: [
    fumadocsMdx({
      globalOptions: {
        mdxOptions: {
          remarkPlugins: [[remarkAutoTypeTable, { generator: typeTableGenerator }]],
        },
      },
    }),
    tailwindcss(),
    tanstackStart({
      pages: command === "build" ? collectPrerenderPages() : [],
      prerender: {
        enabled: command === "build",
        crawlLinks: false,
      },
      sitemap: {
        enabled: command === "build",
        host: "https://openperf.app",
        outputPath: "sitemap.xml",
      },
    }),
    lingui({ cwd: import.meta.dirname, macroTransform: true }),
    react(),
  ],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  preview: {
    host: "127.0.0.1",
  },
  server: {
    host: "127.0.0.1",
    port: 4300,
    strictPort: true,
  },
}));
