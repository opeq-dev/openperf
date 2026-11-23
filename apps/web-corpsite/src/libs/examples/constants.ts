import { type ComponentType, lazy } from "react";

const toExamplePath = (file: string) => file.replaceAll(/^.*\/examples\/|\.tsx$/gu, "");

export const EXAMPLE_LOADERS = Object.fromEntries(
  Object.entries(import.meta.glob<{ default: ComponentType }>("../../../examples/*/*.tsx")).map(
    ([file, load]) => [toExamplePath(file), load],
  ),
);

export const EXAMPLES = Object.fromEntries(
  Object.entries(EXAMPLE_LOADERS).map(([path, load]) => [path, lazy(load)]),
);

export const EXAMPLE_SOURCES = Object.fromEntries(
  Object.entries(
    import.meta.glob<string>("../../../examples/*/*.tsx", {
      import: "default",
      query: "?raw",
    }),
  ).map(([file, load]) => [toExamplePath(file), load]),
);
