import { defineRule } from "vite-plus/lint/plugins";

const actionFirst = new RegExp(
  `^use(?:${[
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
  ].join("|")})(?=[A-Z]|$)`,
  "u",
);

export const mutationHookName = defineRule({
  meta: {
    type: "problem",
    docs: {
      description: "Require mutation hooks to use use<Entity><Action> naming",
    },
    messages: {
      actionFirst: "Mutation hook {{name}} uses action-first naming; use use<Entity><Action>.",
    },
  },
  create(context) {
    const name = context.filename.match(/\/hooks\/(use[^/.]+)\.tsx?$/u)?.[1];

    if (!name || !actionFirst.test(name)) {
      return {};
    }

    return {
      CallExpression(node) {
        if (node.callee.type === "Identifier" && node.callee.name === "useMutation") {
          context.report({ node, messageId: "actionFirst", data: { name } });
        }
      },
    };
  },
});
