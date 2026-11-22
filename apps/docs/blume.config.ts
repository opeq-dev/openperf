import { fileURLToPath } from "node:url";

import { lingui } from "@lingui/vite-plugin";
import { defineConfig } from "blume";
import { cn } from "cn/vite";
import type { Plugin } from "vite";

import { getExampleMarkdown } from "./src/getExampleMarkdown";

const workspace = fileURLToPath(new URL("../..", import.meta.url));

export default defineConfig({
  title: "OpenPerf",
  deployment: { site: "https://docs.openperf.app" },
  description:
    "OpenPerf error and performance monitoring: how to connect and use it, the Deft design system and development.",
  logo: { image: "/logo.svg", text: "OpenPerf" },
  github: { owner: "opeq-dev", repo: "openperf", dir: "apps/docs" },
  footer: {
    copyright: `© ${new Date().getFullYear()} OpenPerf`,
    links: [
      { label: "openperf.app", href: "https://openperf.app" },
      { label: "Changelog", href: "https://openperf.app/changelog" },
    ],
  },
  theme: {
    accent: { light: "#4a5fa1", dark: "#9cb6ff" },
    background: { light: "#f8fafe", dark: "#040e28" },
    radius: "md",
    fonts: {
      display: {
        name: "OpenMono",
        fallback: "mono",
        variants: [{ src: "./fonts/OpenMono-Bold.woff2", weight: 700 }],
      },
      body: "manrope",
      mono: {
        name: "Nordwand Mono",
        variants: [
          { src: "./fonts/NordwandMono-Regular.woff2", weight: 400 },
          { src: "./fonts/NordwandMono-Medium.woff2", weight: 500 },
          { src: "./fonts/NordwandMono-SemiBold.woff2", weight: 600 },
        ],
      },
    },
  },
  seo: {
    og: {
      logo: "/og-logo.svg",
      palette: {
        accent: "#9cb6ff",
        background: "#040e28",
        foreground: "#e3eaf9",
        muted: "#abb4c7",
        border: "#1c2b4e",
      },
    },
  },
  redirects: [
    { from: "/self-hosting", to: "/", status: 302 },
    { from: "/self-hosting/services/mcp", to: "/mcp", status: 302 },
  ],
  navigation: {
    sidebar: { display: "group" },
    tabs: [
      { label: "Docs", path: "/" },
      { label: "Deft UI", path: "/deft" },
      { label: "Development", path: "/development" },
    ],
  },
  agents: {
    markdownComponents: {
      Component: ({ props }) =>
        typeof props.path === "string" ? getExampleMarkdown(props.path) : null,
    },
  },
  integrations: [
    {
      name: "deft",
      hooks: {
        "astro:config:setup": ({ updateConfig }) => {
          updateConfig({
            vite: {
              plugins: [
                {
                  name: "deft-code-splitting",
                  apply: "build",
                  outputOptions(options) {
                    return this.environment.name === "client"
                      ? {
                          ...options,
                          codeSplitting: {
                            groups: [
                              {
                                name: "base-ui",
                                test: /node_modules[\\/]@base-ui[\\/]/u,
                                entriesAware: true,
                              },
                              {
                                name: "deft",
                                test: /packages[\\/]deft[\\/]src[\\/]/u,
                                entriesAware: true,
                              },
                            ],
                          },
                        }
                      : null;
                  },
                } satisfies Plugin,
                ...lingui({ cwd: import.meta.dirname, macroTransform: true }),
                cn({
                  cwd: workspace,
                  content: ["packages/deft/src/**/*.{ts,tsx}"],
                  css: "packages/deft/src/styles/index.css",
                  out: "packages/deft/src/libs/tailwind/cnTables.gen.ts",
                }),
              ] as never,
            },
          });
        },
      },
    },
  ],
  examples: { css: "examples/theme.css" },
});
