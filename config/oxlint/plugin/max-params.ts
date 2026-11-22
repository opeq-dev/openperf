import { defineRule, type ESTree } from "vite-plus/lint/plugins";

export const maxParams = defineRule({
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Allow at most two parameters; constructors and functions whose every parameter is decorator-injected are exempt.",
    },
  },
  create(context) {
    const check = (node: ESTree.ArrowFunctionExpression | ESTree.Function) => {
      if (node.params.length > 2) {
        context.report({
          node,
          message: `Function has too many parameters (${node.params.length}). Maximum allowed is 2.`,
        });
      }
    };

    return {
      ArrowFunctionExpression: check,
      FunctionDeclaration: check,
      FunctionExpression(node) {
        const isConstructor =
          node.parent.type === "MethodDefinition" && node.parent.kind === "constructor";

        if (!isConstructor && !node.params.every((param) => param.decorators?.length)) {
          check(node);
        }
      },
    };
  },
});
