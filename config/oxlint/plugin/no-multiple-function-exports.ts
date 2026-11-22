import { defineRule, type ESTree } from "vite-plus/lint/plugins";

const isFunction = (node: ESTree.Node | null | undefined): node is ESTree.Node =>
  node?.type === "ArrowFunctionExpression" ||
  node?.type === "FunctionExpression" ||
  node?.type === "FunctionDeclaration";

export const noMultipleFunctionExports = defineRule({
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Each file must export exactly one function; other exports belong in files named after them.",
    },
  },
  create(context) {
    if (/\/index\.ts$|\.test\.ts$/u.test(context.filename)) {
      return {};
    }

    let exported = false;

    const track = (node: ESTree.Node) => {
      if (exported) {
        context.report({
          node,
          message:
            "Each file must export exactly one function; move the other export(s) to files named after them.",
        });
      }

      exported = true;
    };

    return {
      ExportNamedDeclaration({ declaration }) {
        const candidates =
          declaration?.type === "VariableDeclaration"
            ? declaration.declarations.map((declarator) => declarator.init)
            : [declaration];

        candidates.forEach((candidate) => {
          if (isFunction(candidate)) {
            track(candidate);
          }
        });
      },
      ExportDefaultDeclaration({ declaration }) {
        if (isFunction(declaration)) {
          track(declaration);
        }
      },
    };
  },
});
