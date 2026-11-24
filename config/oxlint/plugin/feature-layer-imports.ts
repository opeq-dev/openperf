import { dirname, relative, resolve } from "node:path";

import { defineRule, type ESTree } from "@oxlint/plugins";

const layers = new Set(["api", "components", "hooks", "libs", "pages", "providers", "widgets"]);

const getImportProblem = (path: string, isTestCode: boolean) => {
  const [layer, ...rest] = path.split("/");

  if (path === "" || path === "index") {
    return "rootBarrelImport";
  }

  if (!layers.has(layer) && !(isTestCode && layer === "testing")) {
    return path === "constants" || path === "types" ? null : "unexpectedFeatureImport";
  }

  return rest.length === 0 || path.endsWith(".server") ? null : "deepImport";
};

export const featureLayerImports = defineRule({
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
    const match = context.filename.match(/^(.*\/apps\/web\/src\/features\/([^/]+))\/(.*)$/u);
    const isTestCode = /(?:\.test\.tsx?|\/testing\/.*)$/u.test(context.filename);

    const check = (node: ESTree.ImportDeclaration, path: string) => {
      const messageId = getImportProblem(path, isTestCode);

      if (messageId) {
        context.report({
          node,
          messageId,
          data: { layer: path.split("/")[0], source: node.source.value },
        });
      }
    };

    return {
      Program(node) {
        if (match && /^index\.tsx?$/u.test(match[3])) {
          context.report({ node, messageId: "rootBarrel" });
        }
      },
      ImportDeclaration(node) {
        const source = node.source.value;
        const alias = source.match(/^@\/features\/([^/]+)\/?(.*)$/u);

        if (alias && alias[1] === match?.[2]) {
          context.report({ node, messageId: "selfAlias" });
        } else if (alias) {
          check(node, alias[2]);
        } else if (match && source.startsWith(".")) {
          const path = relative(match[1], resolve(dirname(context.filename), source));

          if (!path.startsWith("..") && path.split("/")[0] !== match[3].split("/")[0]) {
            check(node, path);
          }
        }
      },
    };
  },
});
