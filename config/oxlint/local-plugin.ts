import devkitPlugin from "@opeq-dev/devkit-oxc/plugin";
import {
  type Context,
  definePlugin,
  defineRule,
  type ESTree,
  type Options,
} from "vite-plus/lint/plugins";

const layers = new Set(["api", "components", "hooks", "libs", "pages", "providers", "widgets"]);
const defaultActionPrefixes = [
  "Accept",
  "Cancel",
  "Change",
  "Connect",
  "Create",
  "Delete",
  "Disconnect",
  "Invite",
  "Leave",
  "Reject",
  "Remove",
  "Revoke",
  "Send",
  "Set",
  "Sync",
  "Update",
  "Upload",
];

const featureModuleImports: Readonly<Record<string, readonly string[]>> = {
  access: [],
  alerting: ["errors", "integrations", "webhooks"],
  audit: [],
  errors: ["audit", "otlp"],
  ingest: ["errors", "otlp"],
  integrations: [],
  logs: ["otlp"],
  otlp: [],
  performance: ["otlp", "traces"],
  releases: ["errors"],
  traces: ["errors", "logs", "otlp"],
  webhooks: ["errors"],
};

interface Feature {
  name: string;
  root: string;
}

interface ValidateFeatureImportParams {
  context: Context;
  node: ESTree.ImportDeclaration;
  path: string;
  source: string;
}

const normalize = (value: string) => value.replaceAll("\\", "/").replaceAll(/\/{2,}/gu, "/");

const getFeature = (filename: string): Feature | null => {
  const match = normalize(filename).match(/^(.*\/apps\/web\/src\/features\/([^/]+))(?:\/|$)/u);
  return match ? { name: match[2], root: match[1] } : null;
};

const resolveRelative = (filename: string, source: string) => {
  const parts = normalize(filename).split("/").slice(0, -1);

  for (const part of normalize(source).split("/")) {
    if (part === "..") {
      parts.pop();
    } else if (part !== "." && part !== "") {
      parts.push(part);
    }
  }

  return parts.join("/");
};

const getFeaturePath = (feature: Feature, target: string) => {
  const normalized = normalize(target);
  const root = `${feature.root}/`;
  return normalized.startsWith(root) ? normalized.slice(root.length) : null;
};

const isServerImport = (path: string) => path.endsWith(".server");

const getServerModule = (path: string): null | ServerModule => {
  const match = normalize(path).match(/\/packages\/server\/src\/(platform\/)?([^/]+)\//u);
  return match?.[2] ? { name: match[2], platform: match[1] !== undefined } : null;
};

interface IsAllowedModuleImportParams {
  from: ServerModule;
  test: boolean;
  to: ServerModule;
}

interface ServerModule {
  name: string;
  platform: boolean;
}

const isAllowedModuleImport = ({ from, test, to }: IsAllowedModuleImportParams) => {
  if (from.name === to.name || from.name === "testing") {
    return true;
  }

  if (to.name === "testing") {
    return test;
  }

  if (to.platform) {
    return true;
  }

  return !from.platform && (featureModuleImports[from.name] ?? []).includes(to.name);
};

const validateFeatureImport = ({ context, node, path, source }: ValidateFeatureImportParams) => {
  if (path === "" || path === "index") {
    context.report({ node, messageId: "rootBarrelImport" });
    return;
  }

  if (path === "constants" || path === "types") {
    return;
  }

  const [layer, ...rest] = path.split("/");

  if (layers.has(layer)) {
    if (rest.length === 0 || isServerImport(path)) {
      return;
    }

    context.report({ node, data: { layer }, messageId: "deepImport" });
    return;
  }

  context.report({ node, data: { source }, messageId: "unexpectedFeatureImport" });
};

const readActionPrefixes = (options: Readonly<Options>) => {
  const option = options[0];

  if (typeof option !== "object" || option === null || Array.isArray(option)) {
    return defaultActionPrefixes;
  }

  const value = option.actionPrefixes;
  return Array.isArray(value) && value.every((item) => typeof item === "string")
    ? value
    : defaultActionPrefixes;
};

export default definePlugin({
  ...devkitPlugin,
  rules: {
    ...devkitPlugin.rules,
    "feature-layer-imports": defineRule({
      meta: {
        type: "problem",
        docs: {
          description: "Enforce feature barrels and feature-root import ownership",
        },
        messages: {
          rootBarrel: "Do not create a root feature barrel; use layer barrels instead.",
          rootBarrelImport: "Do not import a root feature barrel; use a layer barrel instead.",
          selfAlias: "Do not import the current feature through its alias; use relative imports.",
          deepImport: "Import through the {{layer}} layer barrel instead of a deep module import.",
          unexpectedFeatureImport:
            "Only layer barrels and feature-root constants.ts or types.ts can be imported: {{source}}.",
        },
      },
      create(context) {
        const feature = getFeature(context.filename);

        return {
          Program(node) {
            if (
              /\/apps\/web\/src\/features\/[^/]+\/index\.tsx?$/u.test(normalize(context.filename))
            ) {
              context.report({ node, messageId: "rootBarrel" });
            }
          },
          ImportDeclaration(node) {
            const source = node.source.value;
            const alias = source.match(/^@\/features\/([^/]+)(?:\/(.*))?$/u);

            if (alias) {
              if (feature?.name === alias[1]) {
                context.report({ node, messageId: "selfAlias" });
                return;
              }

              validateFeatureImport({ context, node, path: alias[2] ?? "", source });
              return;
            }

            if (!feature || !source.startsWith(".")) {
              return;
            }

            const importerPath = getFeaturePath(feature, context.filename);
            const path = getFeaturePath(feature, resolveRelative(context.filename, source));

            if (
              importerPath !== null &&
              path !== null &&
              importerPath.split("/")[0] === path.split("/")[0]
            ) {
              return;
            }

            if (path !== null) {
              validateFeatureImport({ context, node, path, source });
            }
          },
        };
      },
    }),
    "server-module-imports": defineRule({
      meta: {
        type: "problem",
        docs: {
          description:
            "Keep server modules layered: platform below features, feature edges declared",
        },
        messages: {
          forbidden:
            "The {{from}} server module may not import {{to}}. Platform modules import no feature, and features import only the modules listed for them in config/oxlint/local-plugin.ts.",
        },
      },
      create(context) {
        const filename = normalize(context.filename);
        const from = getServerModule(filename);

        if (!from) {
          return {};
        }

        const test = /\.(?:bench|test)\.ts$|\/libs\/testing\//u.test(filename);

        const check = (node: ESTree.Node, source: string) => {
          if (!source.startsWith(".")) {
            return;
          }

          const to = getServerModule(`${resolveRelative(filename, source)}/`);

          if (to && !isAllowedModuleImport({ from, test, to })) {
            context.report({
              node,
              data: { from: from.name, to: to.name },
              messageId: "forbidden",
            });
          }
        };

        return {
          ImportDeclaration(node) {
            check(node, node.source.value);
          },
          ExportNamedDeclaration(node) {
            if (node.source) {
              check(node, node.source.value);
            }
          },
        };
      },
    }),
    "mutation-hook-name": defineRule({
      meta: {
        type: "problem",
        docs: {
          description: "Require mutation hooks to use use<Entity><Action> naming",
        },
        schema: [
          {
            type: "object",
            properties: {
              actionPrefixes: {
                type: "array",
                items: { type: "string" },
                uniqueItems: true,
              },
            },
            additionalProperties: false,
          },
        ],
        defaultOptions: [{ actionPrefixes: defaultActionPrefixes }],
        messages: {
          actionFirst: "Mutation hook {{name}} uses action-first naming; use use<Entity><Action>.",
        },
      },
      create(context) {
        const filename = normalize(context.filename);
        const basename = filename.split("/").pop() ?? "";
        const name = basename.replace(/\.tsx?$/u, "");
        const actionPrefixes = readActionPrefixes(context.options);

        if (
          !/\/hooks\/use[^/]+\.tsx?$/u.test(filename) ||
          basename.includes(".test.") ||
          actionPrefixes.length === 0
        ) {
          return {};
        }

        const escaped = actionPrefixes.map((prefix) =>
          prefix.replaceAll(/[.*+?^${}()|[\]\\]/gu, "\\$&"),
        );
        const actionFirst = new RegExp(`^use(?:${escaped.join("|")})(?=[A-Z]|$)`, "u");

        if (!actionFirst.test(name)) {
          return {};
        }

        return {
          CallExpression(node) {
            if (node.callee.type === "Identifier" && node.callee.name === "useMutation") {
              context.report({ node, data: { name }, messageId: "actionFirst" });
            }
          },
        };
      },
    }),
  },
});
