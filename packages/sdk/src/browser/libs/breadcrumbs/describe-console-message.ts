import { MAX_CONSOLE_MESSAGE_LENGTH, MAX_DESCRIBE_DEPTH } from "./constants";

const GETTER = Symbol("getter");

const readOwn = (target: object, key: number | string): unknown => {
  const descriptor = Object.getOwnPropertyDescriptor(target, key);
  return descriptor?.get || descriptor?.set ? GETTER : descriptor?.value;
};

export const describeConsoleMessage = (args: unknown[]): string => {
  let budget = MAX_CONSOLE_MESSAGE_LENGTH;

  const take = (text: string) => {
    budget -= text.length;
    return text;
  };

  const describe = (value: unknown, depth: number): string => {
    if (budget <= 0) {
      return "…";
    }

    if (typeof value === "string") {
      return take(depth === 0 ? value.slice(0, budget) : JSON.stringify(value.slice(0, budget)));
    }

    if (value === GETTER) {
      return take("[Getter]");
    }

    if (typeof value === "function") {
      return take("[Function]");
    }

    if (typeof value !== "object" || value === null) {
      return take(String(value));
    }

    if (value instanceof Error) {
      return take(`${value.name}: ${value.message}`.slice(0, budget));
    }

    if (ArrayBuffer.isView(value)) {
      return take(
        `${value.constructor.name}(${"length" in value ? String(value.length) : value.byteLength})`,
      );
    }

    if (Array.isArray(value)) {
      return depth >= MAX_DESCRIBE_DEPTH
        ? take("[Array]")
        : `[${Array.from(
            {
              length: Math.min(
                Number(Object.getOwnPropertyDescriptor(value, "length")?.value),
                budget,
              ),
            },
            (_, index) => (budget > 0 ? describe(readOwn(value, index), depth + 1) : ""),
          )
            .filter(Boolean)
            .join(take(","))}]`;
    }

    return depth >= MAX_DESCRIBE_DEPTH
      ? take("[Object]")
      : `{${Object.keys(value)
          .slice(0, budget)
          .map((key) => {
            return budget > 0
              ? `${take(JSON.stringify(key))}:${describe(readOwn(value, key), depth + 1)}`
              : "";
          })
          .filter(Boolean)
          .join(take(","))}}`;
  };

  return args
    .map((arg) => {
      try {
        return describe(arg, 0);
      } catch {
        return take("[unserializable]");
      }
    })
    .join(" ")
    .slice(0, MAX_CONSOLE_MESSAGE_LENGTH);
};
