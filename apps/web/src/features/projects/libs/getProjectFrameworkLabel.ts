import type { I18n } from "@lingui/core";
import { msg } from "@lingui/core/macro";

import type { ProjectFramework } from "@/libs/api";

const projectFrameworkLabels: Record<Exclude<ProjectFramework, "other">, string> = {
  nextjs: "Next.js",
  nuxt: "Nuxt",
  remix: "Remix / React Router",
  sveltekit: "SvelteKit",
  astro: "Astro",
  react: "React",
  vue: "Vue",
  angular: "Angular",
  svelte: "Svelte",
  express: "Express",
  fastify: "Fastify",
  nestjs: "NestJS",
  hono: "Hono",
  koa: "Koa",
  elysia: "Elysia",
};

export const getProjectFrameworkLabel = (framework: ProjectFramework, i18n: I18n) =>
  framework === "other" ? i18n._(msg`Other`) : projectFrameworkLabels[framework];
