import { defineRule, type ESTree } from "vite-plus/lint/plugins";

const isMethod = (member: ESTree.ClassElement): member is ESTree.MethodDefinition =>
  (member.type === "MethodDefinition" || member.type === "TSAbstractMethodDefinition") &&
  member.kind !== "constructor";

const isPrivate = (member: ESTree.MethodDefinition) =>
  member.accessibility === "private" ||
  member.accessibility === "protected" ||
  member.key.type === "PrivateIdentifier";

export const privateMethodsFirst = defineRule({
  meta: {
    type: "layout",
    fixable: "code",
    docs: {
      description: "Private and protected methods must be declared before public ones.",
    },
  },
  create(context) {
    const { sourceCode } = context;

    const getSlot = (member: ESTree.MethodDefinition): [number, number] => {
      const starts = [member, ...member.decorators, ...sourceCode.getCommentsBefore(member)].map(
        (node) => sourceCode.getRange(node)[0],
      );
      return [Math.min(...starts), sourceCode.getRange(member)[1]];
    };

    return {
      ClassBody(node) {
        const methods = node.body.filter(isMethod);
        const sorted = [
          ...methods.filter((member) => isPrivate(member)),
          ...methods.filter((member) => !isPrivate(member)),
        ];
        const misplaced = methods.find(
          (member, index) => isPrivate(member) && member !== sorted[index],
        );

        if (!misplaced) {
          return;
        }

        context.report({
          node: misplaced,
          message: "Private methods must be declared before public ones.",
          fix: (fixer) =>
            methods.flatMap((member, index) => {
              const target = sorted[index];
              return target && target !== member
                ? [
                    fixer.replaceTextRange(
                      getSlot(member),
                      sourceCode.text.slice(...getSlot(target)),
                    ),
                  ]
                : [];
            }),
        });
      },
    };
  },
});
