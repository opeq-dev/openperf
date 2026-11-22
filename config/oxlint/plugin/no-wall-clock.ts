import { defineRule, type ESTree } from "vite-plus/lint/plugins";

export const noWallClock = defineRule({
  meta: {
    type: "problem",
    docs: {
      description:
        "Render code must not read the clock; derive time in a lib helper that takes `now`.",
    },
  },
  create(context) {
    const check = (node: ESTree.CallExpression | ESTree.NewExpression) => {
      const callee = context.sourceCode.getText(node.callee);

      if (callee === "Date.now" || (callee === "Date" && node.arguments.length === 0)) {
        context.report({
          node,
          message:
            "Do not read the clock here (`Date.now()`, `new Date()`); use `useTimeWindow` or a lib helper that takes `now`.",
        });
      }
    };

    return { CallExpression: check, NewExpression: check };
  },
});
