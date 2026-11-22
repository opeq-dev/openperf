import { type Context, defineRule, type ESTree } from "vite-plus/lint/plugins";

const classNamePattern = /className(?:s)?$/iu;
const passThroughTypes = new Set([
  "ArrayExpression",
  "ConditionalExpression",
  "JSXExpressionContainer",
  "LogicalExpression",
  "ObjectExpression",
  "ParenthesizedExpression",
  "Property",
  "TSAsExpression",
  "TSSatisfiesExpression",
]);
const splitMessage =
  "Put each Tailwind class with a variant or arbitrary value in its own string; simple classes may share one.";

const isComplexClass = (token: string) => /[[(:]/u.test(token);

const splitTokens = (value: string) => value.split(/\s+/u).filter(Boolean);

const toClassLiteral = (value: string) => (value.includes('"') ? `'${value}'` : `"${value}"`);

const isStringLiteral = (node: ESTree.Node): node is ESTree.StringLiteral =>
  node.type === "Literal" && typeof node.value === "string";

const isClassName = (node: ESTree.Node) =>
  (node.type === "Identifier" || node.type === "JSXIdentifier") && classNamePattern.test(node.name);

const getClassContext = (node: ESTree.Node): "class" | "tv" | null => {
  const { parent } = node;

  if (parent?.type === "CallExpression") {
    const { callee } = parent;

    if (callee === node || callee.type !== "Identifier" || !["cn", "tv"].includes(callee.name)) {
      return null;
    }

    return callee.name === "tv" ? "tv" : "class";
  }

  if (parent?.type === "JSXAttribute") {
    return isClassName(parent.name) ? "class" : null;
  }

  if (parent?.type === "VariableDeclarator") {
    return parent.init === node && isClassName(parent.id) ? "class" : null;
  }

  if (
    !parent ||
    (parent.type === "Property" && parent.key === node) ||
    (parent.type === "ConditionalExpression" && parent.test === node)
  ) {
    return null;
  }

  return passThroughTypes.has(parent.type) ? getClassContext(parent) : null;
};

interface CheckClassStringParams {
  context: Context;
  node: ESTree.Node;
  value: string;
}

const checkClassString = ({ context, node, value }: CheckClassStringParams) => {
  const classContext = getClassContext(node);
  const tokens = splitTokens(value);
  const complex = tokens.filter((token) => isComplexClass(token));

  if (!classContext || tokens.length < 2 || complex.length === 0) {
    return;
  }

  const parts = [tokens.filter((token) => !isComplexClass(token)).join(" "), ...complex]
    .filter(Boolean)
    .map((part) => toClassLiteral(part));
  const parentType = node.parent?.type;
  const canWrap = parentType === "Property" && classContext === "tv";

  if (!canWrap && parentType !== "ArrayExpression" && parentType !== "CallExpression") {
    context.report({ node, message: splitMessage });
    return;
  }

  context.report({
    node,
    message: splitMessage,
    fix: (fixer) => fixer.replaceText(node, canWrap ? `[${parts.join(", ")}]` : parts.join(", ")),
  });
};

const checkCnArguments = (context: Context, node: ESTree.CallExpression) => {
  const { sourceCode } = context;
  const { arguments: args } = node;
  const [argument] = args;

  if (args.length === 1 && argument?.type === "ArrayExpression") {
    const first = argument.elements[0];
    const last = argument.elements.at(-1);
    const elements =
      first && last
        ? sourceCode.text.slice(sourceCode.getRange(first)[0], sourceCode.getRange(last)[1])
        : null;

    context.report({
      node: argument,
      message: "Pass classes to `cn` as arguments, not as an array.",
      fix: elements === null ? undefined : (fixer) => fixer.replaceText(argument, elements),
    });
    return;
  }

  const literals = args.filter((arg) => isStringLiteral(arg));
  const simple = new Set<ESTree.Node>(
    literals.filter(
      (literal) => !splitTokens(literal.value).some((token) => isComplexClass(token)),
    ),
  );
  const [head] = literals;
  const [first, second] = simple;

  if (!head || !first || (!second && first === head)) {
    return;
  }

  const merged = toClassLiteral(
    literals
      .filter((literal) => simple.has(literal))
      .flatMap((literal) => splitTokens(literal.value))
      .join(" "),
  );

  context.report({
    node: second ?? first,
    message:
      "Put the simple Tailwind classes of `cn` in one string, before the classes with a variant or arbitrary value.",
    fix: (fixer) =>
      fixer.replaceTextRange(
        [sourceCode.getRange(args[0] ?? head)[0], sourceCode.getRange(args.at(-1) ?? head)[1]],
        args
          .flatMap((arg) => {
            if (arg === head) {
              return simple.has(head) ? [merged] : [merged, sourceCode.getText(arg)];
            }

            return simple.has(arg) ? [] : [sourceCode.getText(arg)];
          })
          .join(", "),
      ),
  });
};

export const splitTailwindClasses = defineRule({
  meta: {
    type: "layout",
    fixable: "code",
    docs: {
      description:
        "Tailwind classes with a variant or arbitrary value must sit alone in their own string.",
    },
  },
  create(context) {
    return {
      Literal(node) {
        if (typeof node.value === "string") {
          checkClassString({ context, node, value: node.value });
        }
      },
      TemplateLiteral(node) {
        if (node.parent.type === "TaggedTemplateExpression" || !getClassContext(node)) {
          return;
        }

        if (node.expressions.length > 0) {
          context.report({ node, message: "Compose Tailwind classes with `cn(…)`." });
        } else {
          const [quasi] = node.quasis;
          checkClassString({ context, node, value: quasi?.value.cooked ?? quasi?.value.raw ?? "" });
        }
      },
      CallExpression(node) {
        if (node.callee.type === "Identifier" && node.callee.name === "cn") {
          checkCnArguments(context, node);
        }
      },
    };
  },
});
