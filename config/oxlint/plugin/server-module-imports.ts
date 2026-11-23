import { dirname, resolve } from "node:path";

import { defineRule, type ESTree } from "vite-plus/lint/plugins";

const featureModuleImports: Record<string, string[]> = {
  access: [],
  alerting: ["errors", "integrations", "webhooks"],
  audit: [],
  errors: ["audit", "otlp"],
  ingest: ["errors", "otlp", "replays"],
  integrations: [],
  logs: ["otlp"],
  otlp: [],
  performance: ["otlp", "traces"],
  releases: ["errors"],
  replays: ["errors", "logs", "otlp"],
  traces: ["errors", "logs", "otlp"],
  webhooks: ["errors"],
};

const getServerModule = (path: string) => {
  const match = path.match(/\/packages\/server\/src\/(platform\/)?([^/]+)\//u);
  return match ? { name: match[2], platform: match[1] !== undefined } : null;
};

export const serverModuleImports = defineRule({
  meta: {
    type: "problem",
    docs: {
      description: "Keep server modules layered: platform below features, feature edges declared",
    },
    messages: {
      forbidden:
        "The {{from}} server module may not import {{to}}. Platform modules import no feature, and features import only the modules listed for them in config/oxlint/plugin/server-module-imports.ts.",
    },
  },
  create(context) {
    const from = getServerModule(context.filename);

    if (!from) {
      return {};
    }

    const test = /\.(?:bench|test)\.ts$|\/libs\/testing\//u.test(context.filename);

    const isAllowed = (to: { name: string; platform: boolean }) => {
      if (from.name === to.name || from.name === "testing") {
        return true;
      }

      if (to.name === "testing") {
        return test;
      }

      return (
        to.platform || (!from.platform && (featureModuleImports[from.name] ?? []).includes(to.name))
      );
    };

    const check = (node: ESTree.ExportNamedDeclaration | ESTree.ImportDeclaration) => {
      const source = node.source?.value;
      const to = source?.startsWith(".")
        ? getServerModule(`${resolve(dirname(context.filename), source)}/`)
        : null;

      if (to && !isAllowed(to)) {
        context.report({ node, messageId: "forbidden", data: { from: from.name, to: to.name } });
      }
    };

    return { ExportNamedDeclaration: check, ImportDeclaration: check };
  },
});
