import { defineRule } from "vite-plus/lint/plugins";

export const noExportStar = defineRule({
  meta: {
    type: "problem",
    docs: {
      description: "Barrels must re-export named symbols; `export *` is not allowed.",
    },
  },
  create(context) {
    return {
      ExportAllDeclaration(node) {
        context.report({
          node,
          message: "`export *` is not allowed; re-export named symbols (types with `export type`).",
        });
      },
    };
  },
});
